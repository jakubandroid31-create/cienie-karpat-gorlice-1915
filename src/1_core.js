'use strict';
/* ==========================================================
   CIENIE KARPAT: GORLICE 1915 – rdzeń, ustawienia, dźwięk
   ========================================================== */
const SRC_HTML = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
const REPO_URL = 'https://github.com/__REPO__';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const TAU = Math.PI * 2, D2R = Math.PI / 180;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
const fmtTime = s => { s = Math.floor(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const Store = {
  get(k, d) { try { const v = localStorage.getItem('ck1915_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ck1915_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('ck1915_' + k); } catch (e) { } }
};
const DEF_SETTINGS = { music: 0.55, sfx: 0.8, camSpeed: 1, control: 'auto', edge: true, res: 'auto', uiScale: 1, quality: 'high', fps: 60, cones: false, haptics: true, orient: 'auto', showFps: false, invertPan: false };
const Settings = Object.assign({}, DEF_SETTINGS, Store.get('settings', {}));
const saveSettings = () => Store.set('settings', Settings);
const Progress = Object.assign({ unlocked: 0, done: {}, best: {}, testAll: false, diff: 1, last: 0 }, Store.get('progress', {}));
const saveProgress = () => Store.set('progress', Progress);
const isTouchDev = () => Settings.control === 'touch' || (Settings.control === 'auto' && (matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer:fine)').matches));
const vibrate = ms => { if (Settings.haptics && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } };

/* ---------------- Proceduralny silnik dźwięku (Web Audio) ---------------- */
const Snd = {
  ctx: null, mode: 'menu', step: 0, nextT: 0, lastStep: 0,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.connect(c.destination);
    this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -16; this.comp.connect(this.master);
    this.mus = c.createGain(); this.mus.connect(this.comp);
    this.fx = c.createGain(); this.fx.connect(this.comp);
    const len = c.sampleRate * 2.4 | 0, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .3; this.rev.connect(rg); rg.connect(this.comp);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.noiseBuf = nb;
    this.applyVol(); this.nextT = c.currentTime + .15;
    setInterval(() => this.sched(), 40);
  },
  applyVol() { if (!this.ctx) return; this.mus.gain.value = Settings.music * .55; this.fx.gain.value = Settings.sfx; },
  setMode(m) { this.mode = m; },
  tone(t, f, dur, o = {}) {
    const c = this.ctx, osc = c.createOscillator(); osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    if (o.det) osc.detune.value = o.det;
    const g = c.createGain(), v = o.vol || .2; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let n = osc; if (o.filt) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.filt; fl.Q.value = o.q || 1; osc.connect(fl); n = fl; }
    n.connect(g); g.connect(o.dest || this.mus);
    if (o.rev) { const s = c.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(this.rev); }
    osc.start(t); osc.stop(t + dur + .05);
  },
  noise(t, dur, o = {}) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const fl = c.createBiquadFilter(); fl.type = o.type || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1000, t); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + dur); fl.Q.value = o.q || 1;
    const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || .2, t + (o.att || .002)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(o.dest || this.fx);
    if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(this.rev); }
    s.start(t, Math.random() * 1.5); s.stop(t + dur + .05);
  },
  sched() {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    const m = this.mode;
    if (m === 'off' || Settings.music <= 0) { this.nextT = c.currentTime + .1; return; }
    const bpm = m === 'alarm' ? 138 : m === 'menu' ? 70 : 86, sd = 60 / bpm / 4;
    if (this.nextT < c.currentTime) this.nextT = c.currentTime + .05;
    while (this.nextT < c.currentTime + .18) { this.playStep(this.step, this.nextT, m, sd); this.nextT += sd; this.step++; }
  },
  playStep(s, t, m, sd) {
    const bar = Math.floor(s / 16) % 4, st = s % 16;
    const prog = [73.42, 73.42, 58.27, 55.0], root = prog[bar];
    if (m === 'menu') {
      if (st === 0) this.pad(t, root * 2, sd * 16, .03, bar === 3);
      if (st === 0 || st === 10) this.bass(t, root, .16, sd * 3);
      if (bar === 3 && st >= 11) this.snare(t, .02 + (st - 11) * .006);
      if (st === 6 && bar % 2 === 1) this.tone(t, root * 6, sd * 8, { type: 'triangle', vol: .018, att: .3, rev: .7 });
      return;
    }
    if (m === 'stealth') {
      if ([0, 3, 6, 8, 11, 14].includes(st)) this.bass(t, st === 14 ? root * 1.189 : root, .19, sd * 1.7);
      if (st === 4 || st === 12) this.snare(t, .03);
      if (bar === 3 && st >= 12) this.snare(t, .025 + (st - 12) * .01);
      if (st === 0 && bar % 2 === 0) this.pad(t, root * 4, sd * 32, .022, true);
      if (st === 8 && bar === 1) this.tone(t, root * 8 * 1.059, sd * 7, { type: 'triangle', vol: .022, att: .25, rev: .6 });
      if (st === 10 && bar === 3) this.tone(t, root * 3, sd * 5, { type: 'sine', vol: .05, att: .02, rev: .3 });
    } else {
      if (st % 2 === 0) this.bass(t, st === 14 ? root * 1.335 : st === 6 ? root * 1.189 : root, .24, sd * 1.25);
      if ([0, 2, 3, 4, 6, 8, 10, 11, 12, 14].includes(st)) this.snare(t, st % 4 === 0 ? .085 : .045);
      if (st === 0 || st === 8) this.timp(t, root);
      if (st === 0) [1, 1.189, 1.414].forEach(r => this.tone(t, root * 4 * r, sd * 3, { type: 'sawtooth', vol: .035, filt: 1500, att: .01 }));
      if (st === 12 && bar % 2) [1, 1.189, 1.498].forEach(r => this.tone(t, root * 4 * r, sd * 2, { type: 'sawtooth', vol: .03, filt: 1300 }));
    }
  },
  bass(t, f, v, d) { this.tone(t, f, d, { type: 'sawtooth', vol: v * .45, filt: 360, q: 5, att: .004 }); this.tone(t, f / 2, d, { type: 'sine', vol: v * .6, att: .004 }); },
  snare(t, v) { this.noise(t, .11, { vol: v, type: 'highpass', f: 1800, dest: this.mus }); this.tone(t, 190, .06, { type: 'triangle', vol: v * .5 }); },
  timp(t, f) { this.tone(t, f * 1.5, .9, { vol: .32, f2: f * 1.25, att: .003, rev: .3 }); },
  pad(t, f, d, v, diss) {
    [1, 1.5, diss ? 1.059 : 2].forEach(r => {
      this.tone(t, f * r, d, { type: 'sawtooth', vol: v, att: d * .4, filt: 900, rev: .6 });
      this.tone(t, f * r, d, { type: 'sawtooth', vol: v * .7, att: d * .45, filt: 800, det: 9 });
    });
  },
  sfx(name, vol = 1) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime, F = this.fx;
    switch (name) {
      case 'step': this.noise(t, .07, { vol: .045 * vol, type: 'lowpass', f: 500 }); break;
      case 'whistle': this.tone(t, 1150, .45, { vol: .13, f2: 1900, dest: F }); this.tone(t + .48, 1900, .35, { vol: .11, f2: 1050, dest: F }); break;
      case 'stone': this.noise(t + .35, .07, { vol: .25, f: 900, q: 3 }); this.noise(t + .45, .05, { vol: .15, f: 1200, q: 3 }); break;
      case 'knife': this.noise(t, .14, { vol: .3, type: 'highpass', f: 3000, f2: 7000 }); this.noise(t + .05, .1, { vol: .25, type: 'lowpass', f: 400 }); break;
      case 'silenced': this.noise(t, .12, { vol: .38, f: 700, q: .7 }); this.tone(t, 130, .12, { vol: .25, dest: F, f2: 60 }); break;
      case 'shot': this.noise(t, .4, { vol: .7, type: 'lowpass', f: 2600, f2: 300, rev: .5 }); this.tone(t, 95, .25, { vol: .45, dest: F, f2: 40 }); break;
      case 'mg': for (let i = 0; i < 6; i++) this.noise(t + i * .075, .09, { vol: .42, type: 'lowpass', f: 2200, f2: 400, rev: .2 }); break;
      case 'boom': this.noise(t, 2, { vol: 1, type: 'lowpass', f: 1400, f2: 50, rev: .9 }); this.tone(t, 72, 1.3, { vol: .8, dest: F, f2: 24 }); break;
      case 'alarm': for (let i = 0; i < 5; i++) { this.tone(t + i * .3, 880, .26, { type: 'square', vol: .055, filt: 2200, dest: F }); this.tone(t + i * .3 + .15, 660, .14, { type: 'square', vol: .055, filt: 2200, dest: F }); } this.tone(t, 1320, 1.6, { vol: .1, dest: F, rev: .6 }); break;
      case 'click': this.noise(t, .03, { vol: .14, type: 'highpass', f: 2500 }); break;
      case 'type': this.noise(t, .022, { vol: .1, f: 3200, q: 2 }); this.tone(t, 1700, .018, { type: 'square', vol: .012, dest: F }); break;
      case 'bell': this.tone(t, 1320, 1.3, { vol: .12, dest: F, rev: .5 }); this.tone(t, 1980, .8, { vol: .05, dest: F }); break;
      case 'cut': this.noise(t, .06, { vol: .3, type: 'highpass', f: 4000 }); this.tone(t, 2600, .05, { type: 'square', vol: .03, dest: F }); break;
      case 'heal': this.tone(t, 523, .2, { vol: .09, dest: F }); this.tone(t + .15, 784, .3, { vol: .09, dest: F }); break;
      case 'pickup': this.tone(t, 660, .1, { type: 'triangle', vol: .1, dest: F }); this.tone(t + .08, 990, .15, { type: 'triangle', vol: .1, dest: F }); break;
      case 'hit': this.noise(t, .15, { vol: .4, type: 'lowpass', f: 800 }); this.tone(t, 220, .15, { type: 'sawtooth', vol: .06, f2: 110, dest: F, filt: 900 }); break;
      case 'fuse': this.noise(t, .5, { vol: .07, type: 'highpass', f: 5000 }); break;
      case 'smoke': this.noise(t, 1.1, { vol: .15, type: 'highpass', f: 1500, f2: 3500 }); break;
      case 'sus': this.tone(t, 330, .25, { type: 'triangle', vol: .06, f2: 440, dest: F }); break;
      case 'win': [523, 659, 784, 1046].forEach((f, i) => this.tone(t + i * .18, f, .6, { type: 'triangle', vol: .12, dest: F, rev: .4 })); break;
      case 'lose': [392, 370, 349, 262].forEach((f, i) => this.tone(t + i * .32, f, .8, { type: 'sawtooth', vol: .05, filt: 900, dest: F, rev: .4 })); break;
      case 'goal': this.tone(t, 784, .2, { type: 'triangle', vol: .1, dest: F }); this.tone(t + .12, 1175, .4, { type: 'triangle', vol: .1, dest: F, rev: .3 }); break;
      case 'arty': this.noise(t, 2.5, { vol: .25 * vol, type: 'lowpass', f: 300, f2: 40, rev: .9 }); break;
    }
  }
};
