/* ==========================================================
   LOGIKA GRY: jednostki, SI wrogów, akcje, cele, zapis
   ========================================================== */
const Game = {
  state: 'menu', mi: 0, diff: 1, M: null, map: null, t: 0, units: [], enemies: [], objs: [], bombs: [], smokes: [], fx: [], freed: [], rocks: [],
  alarm: { on: false, t: 0, count: 0, reinf: 0, x: 0, y: 0 }, stats: { kills: 0, alarms: 0 }, sel: [], mode: null, showCones: false,
  paused: false, over: false, hintsDone: {}, goalsDone: {}, cam: { x: 0, y: 0, z: 1, tz: 1, shake: 0 }, hover: null
};

/** Jednostka bohatera o indeksie HEROES (0..5) albo null, gdy nie bierze udziału w misji. */
function heroUnit(i) { return Game.units.find(u => u.hero === i) || null; }

function missionWeather() { return WEATHER[(Game.M && Game.M.weather) || 'clear'] || WEATHER.clear; }
function vis(e) {
  const tod = TOD[Game.M.tod], d = DIFFS[Game.diff], a = Game.alarm.on ? 1.2 : 1, w = e.t === 'sl' ? 1 : missionWeather().visMul;
  if (e.t === 'sl') return { near: 0, far: 11, fov: 22 * D2R };
  if (e.t === 'mg') return { near: 4 * a, far: 9.5 * tod.vis * d.vis * a * w, fov: 80 * D2R };
  return { near: 3.2 * a * (tod.vis < .7 ? .85 : 1), far: 8.2 * tod.vis * d.vis * a * w, fov: 72 * D2R };
}

function startMission(idx, diff, save) {
  Game.mi = idx; Game.diff = diff; const M = Game.M = MISSIONS[idx];
  const squad = M.squad || [0, 1, 2];
  Game.map = buildMission(idx); Game.t = 0; Game.bombs = []; Game.smokes = []; Game.fx = []; Game.freed = []; Game.rocks = [];
  Game.alarm = { on: false, t: 0, count: 0, reinf: 0, x: 0, y: 0 }; Game.stats = { kills: 0, alarms: 0 }; Game.mode = null; Game.over = false; Game.hintsDone = {}; Game.goalsDone = {};
  Game.showCones = Settings.cones || idx === 0;
  Game.sniff = { t: 0 };
  Game.objs = M.objs.map(o => Object.assign({ destroyed: false, collected: false, freed: false }, o));
  Game.units = squad.map((hero, k) => {
    const H = HEROES[hero], st = M.start[k] || M.start[0];
    return {
      hero, x: st[0] + .5, y: st[1] + .5, hp: 100, dir: -Math.PI * .75, path: [], posture: 'stand', run: false, carry: null, dead: false,
      ammo: hero === 2 ? M.eq.ammo : 0, pistol: (hero === 0 || hero === 4) ? 8 : 0, bombs: hero === 1 ? M.eq.bombs : 0, smoke: hero === 1 ? M.eq.smoke : 0,
      meds: hero === 2 ? M.eq.meds : (hero === 4 ? 1 : 0), ropes: hero === 3 ? (M.eq.ropes !== undefined ? M.eq.ropes : 3) : 0,
      disguised: hero === 4 ? (M.eq.disguise !== false) : false, swim: !!H.swim, animal: !!H.animal,
      task: null, busy: 0, busyTxt: '', stepT: 0, noiseT: 0, phase: 0, moving: false, hidden: false, onTower: false
    };
  });
  Game.enemies = M.enemies.map((d, i) => mkEnemy(d, i));
  Game.sel = [squad[0]];
  updateBlockers();
  if (save) applySave(save);
  const c = Game.units[0]; centerCam(c.x, c.y, true);
  Game.cam.z = Game.cam.tz = isTouchDev() ? 1.15 : 1.25;
  prepareLevelGfx();
  Game.state = 'play'; Game.paused = false;
  Snd.setMode('stealth');
  UI.enterGame();
  toast(`${M.code}: ${M.title}`, 'good');
}

function mkEnemy(d, i) {
  const p = d.path ? d.path[0] : [d.x, d.y];
  const e = { idx: i, t: d.t, id: d.id || null, x: p[0] + .5, y: p[1] + .5, dir: (d.d || 0) * D2R, want: (d.d || 0) * D2R, route: d.path ? d.path.map(q => [q[0] + .5, q[1] + .5]) : null, ri: 0,
    look: (d.look || [d.d || 0]).map(a => a * D2R), li: 0, lookT: 2 + Math.random() * 2, base: { x: p[0] + .5, y: p[1] + .5, dir: (d.d || 0) * D2R },
    state: d.path ? 'patrol' : 'guard', sus: 0, path: [], target: null, fireCd: 1, stateT: 0, dead: false, carried: false, hidden: false, burned: false, found: false, waitT: 0,
    sweep: d.sweep ? [d.sweep[0] * D2R, d.sweep[1] * D2R] : null, sdir: 1, watch: false, reinf: false, officer: d.t === 'o', hp: d.t === 'sl' ? 1 : 1, phase: Math.random() * 6 };
  if (e.t === 'mg' || e.t === 'sl') e.state = 'guard';
  return e;
}

function updateBlockers() {
  const m = Game.map; m.blk.clear();
  Game.objs.forEach(o => { if (o.pass || o.kind === 'docs' || o.destroyed) return; if (o.kind === 'pris' && o.freed) return; for (let j = o.y; j < o.y + o.h; j++) for (let i = o.x; i < o.x + o.w; i++) m.blk.add(j * N + i); });
}

/* ---------- Linia wzroku ---------- */
function los(x0, y0, x1, y1, skip = 0) {
  const d = dist(x0, y0, x1, y1), n = Math.ceil(d / .25), m = Game.map;
  const tx1 = x1 | 0, ty1 = y1 | 0, tx0 = x0 | 0, ty0 = y0 | 0;
  for (let k = 1; k < n; k++) {
    const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, ix = x | 0, iy = y | 0;
    if ((ix !== tx1 || iy !== ty1) && (ix !== tx0 || iy !== ty0) && k * .25 > skip && !m.seeThrough(ix, iy)) return false;
    for (const s of Game.smokes) if (dist(x, y, s.x, s.y) < s.r) return false;
  }
  return true;
}
function rayLen(x, y, a, max, skip = 0) {
  const m = Game.map, c = Math.cos(a), s = Math.sin(a), x0 = x | 0, y0 = y | 0;
  for (let d = .3; d < max; d += .3) {
    const px = x + c * d, py = y + s * d, ix = Math.floor(px), iy = Math.floor(py);
    if (!m.in(ix, iy)) return d;
    if ((ix !== x0 || iy !== y0) && d > skip && !m.seeThrough(ix, iy)) return d;
    for (const sm of Game.smokes) if (dist(px, py, sm.x, sm.y) < sm.r) return d;
  }
  return max;
}

/* ---------- Pomocnicze ---------- */
const alive = () => Game.units.filter(u => !u.dead);
function toast(msg, cls) { UI.toast(msg, cls); }
function setPath(ent, tx, ty, loose) {
  const p = findPath(Game.map, ent.x, ent.y, tx, ty, loose, !!ent.swim);
  ent.path = p || []; return !!p;
}
function nearestWalkable(x, y, taken) {
  const m = Game.map; x |= 0; y |= 0;
  for (let r = 0; r < 6; r++) for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) {
    if (Math.max(Math.abs(i - x), Math.abs(j - y)) !== r) continue;
    if (m.walk(i, j) && !(taken && taken.has(j * N + i))) return [i, j];
  }
  return null;
}
function noise(x, y, r, loud) {
  Game.fx.push({ k: 'ring', x, y, r, t: 0, life: .8, loud });
  const effR = loud ? r : r * missionWeather().noiseMul;
  let heard = false;
  for (const e of Game.enemies) {
    if (e.dead || e.t === 'sl' || e.t === 'mg' && !loud) continue;
    if (dist(e.x, e.y, x, y) > effR) continue;
    heard = true;
    if (loud) { setAlert(e, { x, y }); }
    else if (!['alert'].includes(e.state)) { e.state = 'invest'; e.target = { x, y }; e.stateT = 0; e.sus = Math.max(e.sus, .3); if (e.t !== 'mg') setPath(e, x, y); e.want = Math.atan2(y - e.y, x - e.x); }
  }
  if (loud && heard) raiseAlarm(x, y);
  return heard;
}
function raiseAlarm(x, y) {
  const A = Game.alarm;
  if (!A.on) {
    A.on = true; A.count++; Game.stats.alarms++; Snd.sfx('alarm'); Snd.setMode('alarm'); toast('ALARM! Nieprzyjaciel ogłasza alarm!', 'bad'); vibrate([80, 60, 80]);
    const M = Game.M;
    if (M.reinf && A.reinf < DIFFS[Game.diff].reinf) {
      A.reinf++;
      for (let k = 0; k < 2; k++) {
        const p = nearestWalkable(M.reinf[0] + k, M.reinf[1]); if (!p) continue;
        const e = mkEnemy({ t: 'p', path: [p, [x | 0, y | 0]] }, Game.enemies.length); e.reinf = true; Game.enemies.push(e); setAlert(e, { x, y });
      }
      toast('Nadciągają posiłki wroga!', 'bad');
    }
  }
  A.t = 35; A.x = x; A.y = y;
  for (const e of Game.enemies) if (!e.dead && e.state !== 'alert' && e.t !== 'sl' && dist(e.x, e.y, x, y) < 11) setAlert(e, { x, y }, true);
}
function setAlert(e, tgt, quiet) {
  if (e.dead) return;
  e.state = 'alert'; e.target = { x: tgt.x, y: tgt.y }; e.sus = 1; e.stateT = 0;
  if (e.t !== 'mg' && e.t !== 'sl') setPath(e, tgt.x, tgt.y);
  if (!quiet) raiseAlarm(tgt.x, tgt.y);
}
function killEnemy(e, how) {
  if (e.dead) return; e.dead = true; e.state = 'dead'; e.path = []; Game.stats.kills++;
  if (how === 'boom') e.burned = true;
  if (e.t === 'sl') { e.destroyed = true; toast('Reflektor zniszczony'); }
  if (e.id) checkGoals(true);
}
const STUN_DUR = 20, BITE_DUR = 6, TALK_DUR = 12;
function stunEnemy(e, dur) {
  if (e.dead || e.stunned) return; e.stunned = true; e.stunT = dur; e.state = 'stunned'; e.path = []; e.sus = 0; e.talking = false;
}
function wakeStun(e) {
  e.stunned = false; e.stunT = 0;
  if (e.bound) { e.state = 'dead'; return; }
  if (e.dead) return;
  e.state = 'alert'; toast('Wartownik budzi się i podnosi alarm!', 'bad'); raiseAlarm(e.x, e.y);
}
function bindEnemy(e) {
  if (e.dead) return; e.bound = true; e.stunned = false; e.dead = true; e.state = 'dead'; e.path = [];
  if (e.id) checkGoals(true);
}
function talkEnemy(e, u) {
  if (e.dead) return; e.talking = true; e.talkT = TALK_DUR; e.talkWho = u; e.state = 'talk'; e.path = []; e.sus = 0;
}
function hurtUnit(u, dmg, src) {
  if (u.dead) return; u.hp -= dmg; Snd.sfx('hit'); Game.fx.push({ k: 'blood', x: u.x, y: u.y, t: 0, life: .6 });
  if (Game.sel.includes(u.hero)) vibrate(60);
  if (u.hp <= 0) { u.hp = 0; u.dead = true; u.path = []; u.task = null; if (u.carry) { u.carry.carried = false; u.carry = null; } toast(`${HEROES[u.hero].short} poległ!`, 'bad'); setTimeout(() => endMission(false, `${HEROES[u.hero].name} poległ. Wataha nie zostawia swoich – misja przerwana.`), 1600); }
}

/* ---------- Wydawanie rozkazów ---------- */
function orderMove(ids, wx, wy, run) {
  const taken = new Set(); const us = ids.map(i => heroUnit(i)).filter(u => u && !u.dead);
  us.forEach((u, k) => {
    const off = k === 0 ? [0, 0] : [[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [-1, -1], [-1, 1], [1, -1]][(k - 1) % 8];
    const p = nearestWalkable(wx + off[0], wy + off[1], taken) || nearestWalkable(wx, wy, taken); if (!p) return;
    taken.add(p[1] * N + p[0]); u.task = null; u.busy = 0;
    if (setPath(u, p[0], p[1])) { u.run = !!run && !u.carry; if (u.run && u.posture === 'crawl') u.posture = 'stand'; }
  });
  if (us.length) { Game.fx.push({ k: 'mark', x: (wx | 0) + .5, y: (wy | 0) + .5, t: 0, life: .7 }); Snd.sfx('click'); }
}
function issueTask(u, type, tgt) {
  u.task = { type, tgt }; u.busy = 0;
  const tx = tgt.x !== undefined ? tgt.x : tgt[0], ty = tgt.y !== undefined ? tgt.y : tgt[1];
  if (!taskInRange(u, u.task)) { setPath(u, tx, ty, type === 'cut'); if (u.path.length === 0 && !taskInRange(u, u.task)) { toast('Nie da się tam dojść.', 'bad'); u.task = null; } }
  else u.path = [];
}
function taskRange(type) { return { knife: 1.25, carry: 1.1, cut: 1.5, defuse: 1.5, heal: 1.4, bomb: 1.4, remote: 1.4, use: 1.6, decoy: 9, smoke: 8, pistol: 7, snipe: 10, stun: 1.3, bind: 1.6, push: 1.7, talk: 7, dogbite: 1.3, fetch: 1.2 }[type] || 1; }
function tpos(t) { return t.x !== undefined ? [t.x, t.y] : [t[0] + .5, t[1] + .5]; }
function taskInRange(u, task) {
  const [x, y] = tpos(task.tgt); let r = taskRange(task.type);
  if (task.type === 'snipe' && u.onTower) r += 4;
  const d = dist(u.x, u.y, x, y);
  if (d > r) return false;
  if (['pistol', 'snipe', 'talk'].includes(task.type) && !los(u.x, u.y, x, y)) return false;
  return true;
}
function doTask(u) {
  const T = u.task; if (!T) return; const [x, y] = tpos(T.tgt);
  u.dir = Math.atan2(y - u.y, x - u.x); u.path = []; u.task = null;
  const m = Game.map;
  switch (T.type) {
    case 'knife': { const e = T.tgt; if (e.dead) return; killEnemy(e); Snd.sfx('knife'); noise(u.x, u.y, 1.2); Game.fx.push({ k: 'slash', x: e.x, y: e.y, t: 0, life: .4 }); break; }
    case 'carry': { const e = T.tgt; if (!e.dead || e.carried || e.bound) return; e.carried = true; e.hidden = false; u.carry = e; u.posture = 'stand'; u.run = false; Snd.sfx('pickup'); toast(`${HEROES[u.hero].short} niesie ciało. Ponów akcję (N), aby je odłożyć.`); break; }
    case 'cut': { const [tx, ty] = T.tgt; u.busy = 1.4; u.busyTxt = 'tnie drut'; u.after = () => { if (m.O(tx, ty) === OT.WIRE) { m.o[ty * N + tx] = 0; Snd.sfx('cut'); groundDirty(); } }; break; }
    case 'defuse': { const [tx, ty] = T.tgt; u.busy = 2; u.busyTxt = 'rozbraja'; u.after = () => { m.mines.delete(ty * N + tx); Snd.sfx('cut'); toast('Mina rozbrojona.'); }; break; }
    case 'heal': { const a = T.tgt; if (a.dead || u.meds <= 0) return; u.busy = 1; u.busyTxt = 'opatruje'; u.after = () => { a.hp = Math.min(100, a.hp + 60); u.meds--; Snd.sfx('heal'); toast(`${HEROES[a.hero].short} opatrzony (+60).`, 'good'); }; break; }
    case 'bomb': case 'remote': { if (u.bombs <= 0) return; u.bombs--; u.busy = .8; u.busyTxt = 'podkłada'; const remote = T.type === 'remote'; u.after = () => { Game.bombs.push({ x, y, t: 6, remote }); Snd.sfx('fuse'); toast(remote ? 'Ładunek zdalny podłożony – odpal przyciskiem Detonuj (X).' : 'Zapalnik czasowy: 6 sekund! Uciekaj!', remote ? '' : 'bad'); }; break; }
    case 'smoke': { if (u.smoke <= 0) return; u.smoke--; Snd.sfx('smoke'); Game.rocks.push({ x0: u.x, y0: u.y, x, y, t: 0, life: .6, then: () => { Game.smokes.push({ x, y, r: .5, R: 2.6, t: 15 }); } }); break; }
    case 'decoy': {
      if (dist(u.x, u.y, x, y) < 1.6) { Snd.sfx('whistle'); noise(u.x, u.y, 6.5); toast('Gwizd! Wartownicy w pobliżu pójdą sprawdzić.'); }
      else { Game.rocks.push({ x0: u.x, y0: u.y, x, y, t: 0, life: .45, then: () => { Snd.sfx('stone'); noise(x, y, 4.5); } }); }
      break;
    }
    case 'pistol': { const e = T.tgt; if (e.dead || u.pistol <= 0) return; u.pistol--; Snd.sfx('shot'); Game.fx.push({ k: 'tracer', x0: u.x, y0: u.y, x1: e.x, y1: e.y, t: 0, life: .15 }); if (Math.random() < .85) killEnemy(e); noise(u.x, u.y, 10, true); break; }
    case 'snipe': { const e = T.tgt; if (e.dead || u.ammo <= 0) return; u.ammo--; Snd.sfx('silenced'); Game.fx.push({ k: 'tracer', x0: u.x, y0: u.y, x1: e.x, y1: e.y, t: 0, life: .12 }); killEnemy(e); noise(u.x, u.y, 2.5); break; }
    case 'use': { const o = T.tgt.obj; if (o.kind === 'pris' && !o.freed) freePris(o); break; }
    case 'stun': { const e = T.tgt; if (e.dead) return; u.busy = .6; u.busyTxt = 'ogłusza'; u.after = () => { stunEnemy(e, STUN_DUR); Snd.sfx('knife'); toast('Wartownik ogłuszony ciupagą.', 'good'); }; break; }
    case 'bind': { const e = T.tgt; if (e.dead || !e.stunned) { toast('Można związać tylko ogłuszonego wroga.', 'bad'); return; } if (u.ropes <= 0) { toast('Brak lin do wiązania!', 'bad'); return; } u.busy = 1.2; u.busyTxt = 'wiąże'; u.after = () => { u.ropes--; bindEnemy(e); Snd.sfx('cut'); toast('Wróg związany – nie obudzi się i nie podniesie alarmu.', 'good'); }; break; }
    case 'push': {
      const m2 = Game.map, gx = Math.floor(x), gy = Math.floor(y);
      const CRATE_TYPES = [OT.CRATE].concat(typeof OT.BARREL !== 'undefined' ? [OT.BARREL] : []);
      let best = null, bd = 2.2;
      for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) { if (!m2.in(i, j)) continue; if (CRATE_TYPES.includes(m2.O(i, j))) { const d = dist(i + .5, j + .5, x, y); if (d < bd) { bd = d; best = [i, j, m2.O(i, j)]; } } }
      if (!best) { toast('Brak skrzyni lub beczki w zasięgu.', 'bad'); return; }
      const [ci, cj, ot] = best;
      let stepx = Math.sign(ci - (u.x | 0)), stepy = Math.sign(cj - (u.y | 0));
      if (!stepx && !stepy) { stepx = Math.round(Math.cos(u.dir)); stepy = Math.round(Math.sin(u.dir)); }
      const nx = ci + stepx, ny = cj + stepy;
      if (!m2.in(nx, ny) || m2.O(nx, ny) !== OT.NONE || m2.G(nx, ny) === GT.WATER || m2.blk.has(ny * N + nx)) { toast('Nie da się tam przesunąć skrzyni.', 'bad'); return; }
      u.busy = .7; u.busyTxt = 'przesuwa'; u.after = () => { m2.o[cj * N + ci] = 0; m2.o[ny * N + nx] = ot; Snd.sfx('cut'); groundDirty(); updateBlockers(); toast('Niedźwiedź przesunął skrzynię.'); }; break;
    }
    case 'talk': { const e = T.tgt; if (e.dead) return; talkEnemy(e, u); Snd.sfx('whistle'); toast('Wanda zagaduje wartownika – odwraca jego uwagę.', 'good'); break; }
    case 'dogbite': { const e = T.tgt; if (e.dead) return; stunEnemy(e, BITE_DUR); Snd.sfx('hit'); toast('Wilk powalił wartownika!', 'good'); break; }
    case 'fetch': { const o = T.tgt.obj; if (o.collected) return; u.busy = .5; u.busyTxt = 'aportuje'; u.after = () => { o.collected = true; Snd.sfx('goal'); toast(`Wilk przynosi ${o.label.toLowerCase()}!`, 'good'); checkGoals(true); const h = alive().find(x => x !== u && !x.animal); if (h) setPath(u, h.x, h.y); }; break; }
  }
}
function freePris(o) {
  o.freed = true; updateBlockers(); Snd.sfx('goal'); toast(`${o.label} uwolnieni! Kierują się do punktu zbiórki.`, 'good');
  const E = Game.M.evac; for (let k = 0; k < (o.label === 'Kurier' ? 1 : 3); k++) { const f = { x: o.x + .5 + k * .3, y: o.y + .5, path: [], dir: 0, phase: Math.random() * 6, done: false }; setPath(f, E[0] + 1 + k % 2, E[1] + 1); Game.freed.push(f); }
  checkGoals(true);
}

/* ---------- Pętla symulacji ---------- */
function update(dt) {
  if (Game.state !== 'play' || Game.paused || Game.over) return;
  Game.t += dt;
  for (const u of Game.units) updUnit(u, dt);
  for (const e of Game.enemies) updEnemy(e, dt);
  // bomby
  for (let i = Game.bombs.length - 1; i >= 0; i--) { const b = Game.bombs[i]; if (b.remote) continue; b.t -= dt; if (b.t <= 0) { Game.bombs.splice(i, 1); explode(b.x, b.y); } }
  for (let i = Game.smokes.length - 1; i >= 0; i--) { const s = Game.smokes[i]; s.t -= dt; s.r = Math.min(s.R, s.r + dt * 3); if (s.t < 2) s.r = s.R * (s.t / 2); if (s.t <= 0) Game.smokes.splice(i, 1); }
  for (let i = Game.rocks.length - 1; i >= 0; i--) { const r = Game.rocks[i]; r.t += dt; if (r.t >= r.life) { Game.rocks.splice(i, 1); r.then(); } }
  for (let i = Game.fx.length - 1; i >= 0; i--) { const f = Game.fx[i]; f.t += dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; f.z = (f.z || 0) + (f.vz || 0) * dt; if (f.vz !== undefined) f.vz -= 9 * dt; } if (f.t >= f.life) Game.fx.splice(i, 1); }
  for (const f of Game.freed) { if (f.done) continue; moveAlong(f, 2.4, dt); const E = Game.M.evac; if (!f.path.length) f.done = true; }
  // alarm
  const A = Game.alarm;
  if (A.on) { A.t -= dt; if (A.t <= 0) { A.on = false; Snd.setMode('stealth'); toast('Alarm odwołany. Wróg wraca na posterunki.'); for (const e of Game.enemies) if (!e.dead && e.state === 'alert') { e.state = 'search'; e.stateT = 0; } } }
  // płonące obiekty – dym
  if (Math.random() < dt * 6) for (const o of Game.objs) if (o.destroyed && o.kind !== 'bridge') Game.fx.push({ k: 'smk', x: o.x + Math.random() * o.w, y: o.y + Math.random() * o.h, z: 20, vx: .2, vy: -.15, vz: 0, t: 0, life: 3, s: 6 + Math.random() * 8 });
  if (Game.cam.shake > 0) Game.cam.shake = Math.max(0, Game.cam.shake - dt * 25);
  // wskazówki prologu
  if (Game.M.hints) Game.M.hints.forEach((h, i) => { if (Game.hintsDone[i]) return; if (alive().some(u => dist(u.x, u.y, h.x + .5, h.y + .5) < h.r)) { Game.hintsDone[i] = true; UI.hint(h.text); } });
  Game.goalT = (Game.goalT || 0) - dt; if (Game.goalT <= 0) { Game.goalT = .4; checkGoals(); }
  // węszenie Wilka
  if (Game.sniff && Game.sniff.t > 0) {
    Game.sniff.t -= dt; Game.sniff.pT = (Game.sniff.pT || 0) - dt;
    const dog = heroUnit(5);
    if (dog && !dog.dead && Game.sniff.pT <= 0) {
      Game.sniff.pT = .5;
      for (const en of Game.enemies) if (!en.dead && dist(en.x, en.y, dog.x, dog.y) < 9) Game.fx.push({ k: 'mark', x: en.x, y: en.y, t: 0, life: .5 });
      for (const k of Game.map.mines) { const mx = k % N, my = (k / N) | 0; if (dist(mx + .5, my + .5, dog.x, dog.y) < 9) Game.fx.push({ k: 'mark', x: mx + .5, y: my + .5, t: 0, life: .5 }); }
    }
    if (Game.sniff.t <= 0) toast('Wilk przestaje węszyć.');
  }
}

function moveAlong(ent, sp, dt) {
  if (!ent.path.length) { ent.moving = false; return false; }
  const [nx, ny] = ent.path[0]; const dx = nx - ent.x, dy = ny - ent.y, d = Math.hypot(dx, dy);
  ent.moving = true; ent.dir = Math.atan2(dy, dx); ent.phase = (ent.phase || 0) + dt * sp * 5;
  if (d <= sp * dt) { ent.x = nx; ent.y = ny; ent.path.shift(); if (!ent.path.length) ent.moving = false; }
  else { ent.x += dx / d * sp * dt; ent.y += dy / d * sp * dt; }
  return true;
}

function updUnit(u, dt) {
  if (u.dead) return;
  const m = Game.map;
  if (u.busy > 0) { u.busy -= dt; if (u.busy <= 0) { u.busy = 0; if (u.after) { const f = u.after; u.after = null; f(); } } return; }
  if (u.task) { if (u.task.tgt && u.task.tgt.dead === false && ['carry'].includes(u.task.type)) { u.task = null; } else if (taskInRange(u, u.task)) { doTask(u); return; } else if (!u.path.length) { const [x, y] = tpos(u.task.tgt); setPath(u, x, y, u.task.type === 'cut'); if (!u.path.length) u.task = null; } else if (u.task.tgt.x !== undefined && u.task.tgt.dead !== undefined && !u.task.tgt.dead) { const tg = u.task.tgt, last = u.path[u.path.length - 1]; if (dist(last[0], last[1], tg.x, tg.y) > 1.5) setPath(u, tg.x, tg.y); } }
  const H = HEROES[u.hero];
  const base = u.carry ? (H.carrySpd || 1.25) : u.posture === 'crawl' ? .85 : u.run ? (H.animal ? 4.2 : 3.5) : (H.animal ? 2.7 : 2.0);
  const sp = base * tileSpeed(m, u.x | 0, u.y | 0);
  const wasMoving = moveAlong(u, sp, dt);
  if (!u.path.length) u.run = false;
  if (wasMoving) {
    u.stepT -= dt; if (u.stepT <= 0 && u.posture !== 'crawl') { u.stepT = u.run ? .25 : .4; if (Game.sel.includes(u.hero)) Snd.sfx('step', u.run ? 1.4 : .8); }
    if (u.run) { u.noiseT -= dt; if (u.noiseT <= 0) { u.noiseT = .6; noise(u.x, u.y, 2.6); } }
  }
  const tx = u.x | 0, ty = u.y | 0, k = ty * N + tx;
  u.onTower = m.O(tx, ty) === OT.TOWER;
  u.hidden = u.posture === 'crawl' && tileHides(m, tx, ty);
  if (m.mines.has(k)) { m.mines.delete(k); explode(u.x, u.y, true); }
  if (u.carry) { u.carry.x = u.x - Math.cos(u.dir) * .3; u.carry.y = u.y - Math.sin(u.dir) * .3; }
  for (const o of Game.objs) if (o.kind === 'docs' && !o.collected && dist(u.x, u.y, o.x + .5, o.y + .5) < 1) { o.collected = true; Snd.sfx('goal'); toast(`${HEROES[u.hero].short}: mam ${o.label.toLowerCase()}!`, 'good'); checkGoals(true); }
}

function updEnemy(e, dt) {
  if (e.dead) return;
  if (e.stunned) { e.stunT -= dt; if (e.stunT <= 0) wakeStun(e); return; }
  if (e.talking) {
    e.talkT -= dt; const w = e.talkWho;
    if (w && !w.dead) { e.want = Math.atan2(w.y - e.y, w.x - e.x); const td = angDiff(e.dir, e.want); e.dir += clamp(td, -dt * 3.2, dt * 3.2); }
    if (e.talkT <= 0) { e.talking = false; e.state = 'guard'; e.lookT = 1; }
    return;
  }
  const V = vis(e), D = DIFFS[Game.diff];
  e.phase += dt;
  // reflektor
  if (e.t === 'sl') {
    e.dir += e.sdir * dt * .45; if (e.dir > e.sweep[1]) { e.dir = e.sweep[1]; e.sdir = -1; } if (e.dir < e.sweep[0]) { e.dir = e.sweep[0]; e.sdir = 1; }
    for (const u of alive()) { if (seeRate(e, u, V) > 0) { toast('Reflektor wykrył Watahę!', 'bad'); raiseAlarm(u.x, u.y); for (const o of Game.enemies) if (!o.dead && o.t !== 'sl' && dist(o.x, o.y, u.x, u.y) < 14) setAlert(o, { x: u.x, y: u.y }, true); } }
    return;
  }
  // obrót
  const td = angDiff(e.dir, e.want); e.dir += clamp(td, -dt * 3.2, dt * 3.2);
  // wykrywanie
  let best = null, bestR = 0;
  for (const u of alive()) { const r = seeRate(e, u, V); if (r > bestR) { bestR = r; best = u; } }
  if (e.state === 'alert') {
    let tgt = null, td2 = 1e9;
    for (const u of alive()) { const d = dist(e.x, e.y, u.x, u.y); if (d < V.far * 1.15 && (Math.abs(angDiff(e.dir, Math.atan2(u.y - e.y, u.x - e.x))) < V.fov * .75 || d < 2.5) && !u.hidden && los(e.x, e.y, u.x, u.y) && d < td2) { td2 = d; tgt = u; } }
    if (tgt) {
      e.target = { x: tgt.x, y: tgt.y }; e.want = Math.atan2(tgt.y - e.y, tgt.x - e.x); e.path = []; Game.alarm.t = 35;
      e.fireCd -= dt;
      if (e.fireCd <= 0 && td2 < (e.t === 'mg' ? 10 : 8.5)) {
        e.fireCd = (e.t === 'mg' ? .9 : 1.5) + Math.random() * .6;
        const acc = D.acc * (tgt.posture === 'crawl' ? .55 : 1) * (td2 < 4 ? 1.25 : td2 > 7 ? .7 : 1) * (e.t === 'mg' ? 1.2 : 1);
        Snd.sfx(e.t === 'mg' ? 'mg' : 'shot'); Game.fx.push({ k: 'tracer', x0: e.x, y0: e.y, x1: tgt.x + (Math.random() - .5), y1: tgt.y + (Math.random() - .5), t: 0, life: .12, en: true });
        if (Math.random() < acc) hurtUnit(tgt, (e.t === 'mg' ? 30 : 24 + Math.random() * 12) * D.dmg, e);
      }
      return;
    }
    if (e.t === 'mg') { e.stateT += dt; if (e.stateT > 1.5) { e.stateT = 0; e.want = e.base.dir + (Math.random() - .5) * 1.4; } return; }
    if (!e.path.length) { e.state = 'search'; e.stateT = 0; }
    else moveAlong(e, 2.7, dt);
    return;
  }
  // podejrzliwość
  if (bestR > 0) {
    const was = e.sus; e.sus += bestR * dt * D.sus;
    if (was < .25 && e.sus >= .25) Snd.sfx('sus');
    if (e.sus >= 1) {
      if (best && best.animal) { e.state = 'invest'; e.target = { x: best.x, y: best.y }; e.sus = .4; e.stateT = 0; if (e.t !== 'mg') setPath(e, best.x, best.y); e.want = Math.atan2(best.y - e.y, best.x - e.x); return; }
      setAlert(e, { x: best.x, y: best.y }); return;
    }
    if (e.sus > .25) { e.want = Math.atan2(best.y - e.y, best.x - e.x); if (e.state !== 'sus') { e.prev = e.state; e.state = 'sus'; } e.path = []; e.target = { x: best.x, y: best.y }; e.stateT = 0; }
  } else e.sus = Math.max(0, e.sus - dt * .22);
  // ciała
  for (const b of Game.enemies) {
    if (!b.dead || b.carried || b.hidden || b.found || b.burned || b === e || b.t === 'sl') continue;
    const d = dist(e.x, e.y, b.x, b.y); if (d > V.far * .9) continue;
    if (Math.abs(angDiff(e.dir, Math.atan2(b.y - e.y, b.x - e.x))) > V.fov / 2) continue;
    if (!los(e.x, e.y, b.x, b.y)) continue;
    b.found = true; toast('Wartownik znalazł ciało! Alarm!', 'bad'); setAlert(e, { x: b.x, y: b.y }); return;
  }
  switch (e.state) {
    case 'sus': e.stateT += dt; if (e.sus < .12 || e.stateT > 5) { e.state = 'return'; returnToPost(e); } break;
    case 'patrol': {
      if (e.waitT > 0) { e.waitT -= dt; if (e.waitT < .8) e.want = e.dir + Math.sin(e.phase * 2) * .6; break; }
      if (!e.path.length) { e.ri = (e.ri + 1) % e.route.length; const p = e.route[e.ri]; if (dist(e.x, e.y, p[0], p[1]) < .2) { e.waitT = 1.5; break; } setPath(e, p[0], p[1]); if (!e.path.length) { e.waitT = 1; } }
      else { moveAlong(e, Game.alarm.on ? 1.9 : 1.35, dt); e.want = e.dir; if (!e.path.length) e.waitT = 1.6 + Math.random(); }
      break;
    }
    case 'guard': {
      if (e.t === 'mg') { e.lookT -= dt; if (e.lookT <= 0) { e.lookT = 2.5; e.want = e.base.dir + (Math.random() - .5) * .9; } break; }
      e.lookT -= dt; if (e.lookT <= 0) { e.li = (e.li + 1) % e.look.length; e.want = e.look[e.li]; e.lookT = 3 + Math.random() * 2.5; }
      break;
    }
    case 'invest': {
      if (e.path.length) { moveAlong(e, 1.6, dt); e.want = e.dir; }
      else { e.stateT += dt; e.want = e.dir + Math.sin(e.stateT * 1.7) * 1.2 * dt * 2 + .0; if (e.stateT > 4.5) { e.state = 'return'; returnToPost(e); } else e.want += dt * 1.2; }
      break;
    }
    case 'search': { e.stateT += dt; e.want += dt * 1.4; if (e.stateT > 6) { e.state = 'return'; returnToPost(e); } break; }
    case 'return': {
      if (e.path.length) { moveAlong(e, 1.4, dt); e.want = e.dir; }
      else { if (e.route) { e.state = 'patrol'; e.waitT = 1; } else { e.state = 'guard'; e.want = e.base.dir; e.lookT = 2; } }
      break;
    }
  }
}
function returnToPost(e) { if (e.t === 'mg') { e.state = 'guard'; return; } if (e.route) { const p = e.route[e.ri]; setPath(e, p[0], p[1]); } else setPath(e, e.base.x, e.base.y); }

function inForbidden(x, y) {
  const F = (Game.M && Game.M.forbidden) || [];
  return F.some(([fx, fy, fw, fh]) => x >= fx && x < fx + fw && y >= fy && y < fy + fh);
}
function seeRate(e, u, V) {
  const d = dist(e.x, e.y, u.x, u.y); if (d > V.far) return 0;
  if (u.hidden) return 0;
  const disg = u.hero === 4 && u.disguised && u.posture !== 'crawl' && !u.run && !u.carry && !inForbidden(u.x, u.y);
  if (disg && d > 1.5) return 0;
  const a = Math.atan2(u.y - e.y, u.x - e.x);
  let r;
  if (Math.abs(angDiff(e.dir, a)) > V.fov / 2) { r = (d < .9 && e.t !== 'sl' && u.posture !== 'crawl') ? 2 : 0; }
  else if (!los(e.x, e.y, u.x, u.y, e.t === 'sl' ? 1.8 : 0)) r = 0;
  else if (e.t === 'sl') r = 5;
  else if (u.onTower && d > V.near) r = u.posture === 'crawl' ? 0 : .8;
  else if (d <= V.near) r = u.posture === 'crawl' ? 2.4 : 6;
  else if (u.posture === 'crawl') r = 0;
  else r = (u.run ? 2.4 : 1.25) * (1 - (d - V.near) / (V.far - V.near) * .55);
  if (disg) r *= .15;
  if (u.animal) r *= .5;
  return r;
}

/* ---------- Wybuchy ---------- */
function explode(x, y, mine) {
  Snd.sfx('boom'); Game.cam.shake = 14; vibrate(150);
  for (let i = 0; i < 28; i++) { const a = Math.random() * TAU, s = 1 + Math.random() * 3; Game.fx.push({ k: 'spark', x, y, z: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 3 + Math.random() * 5, t: 0, life: .7 + Math.random() * .5 }); }
  for (let i = 0; i < 14; i++) Game.fx.push({ k: 'smk', x: x + (Math.random() - .5) * 2, y: y + (Math.random() - .5) * 2, z: 10, vx: .3, vy: -.2, vz: 0, t: 0, life: 2.5 + Math.random() * 2, s: 14 + Math.random() * 16 });
  Game.fx.push({ k: 'flash', x, y, t: 0, life: .35 });
  const R = 2.3, m = Game.map;
  for (const e of Game.enemies) if (!e.dead && dist(e.x, e.y, x, y) < R + (e.t === 'sl' ? .5 : 0)) killEnemy(e, 'boom');
  for (const u of Game.units) if (!u.dead && dist(u.x, u.y, x, y) < R) hurtUnit(u, mine ? 200 : 130);
  for (let j = Math.floor(y - 2); j <= y + 2; j++) for (let i = Math.floor(x - 2); i <= x + 2; i++) { if (!m.in(i, j) || dist(i + .5, j + .5, x, y) > 1.9) continue; const o = m.O(i, j); if ([OT.WIRE, OT.SAND, OT.CRATE, OT.BUSH, OT.TENT, OT.LOGS].includes(o)) m.o[j * N + i] = 0; if (m.mines.has(j * N + i)) m.mines.delete(j * N + i); if (m.G(i, j) === GT.GRASS || m.G(i, j) === GT.FOREST) m.g[j * N + i] = GT.MUD; }
  for (const o of Game.objs) {
    if (o.destroyed || o.kind === 'docs' || o.kind === 'pris') continue;
    const cx = clamp(x, o.x, o.x + o.w), cy = clamp(y, o.y, o.y + o.h);
    if (dist(x, y, cx, cy) <= 2.1) {
      o.destroyed = true; toast(`${o.label} – zniszczono!`, 'good'); Snd.sfx('goal');
      if (o.kind === 'bridge') { for (let j = o.y; j < o.y + o.h; j++) for (let i = o.x; i < o.x + o.w; i++) m.g[j * N + i] = GT.WATER; for (const e of Game.enemies) if (!e.dead && e.x >= o.x && e.x < o.x + o.w && e.y >= o.y && e.y < o.y + o.h) killEnemy(e, 'boom'); for (const u of Game.units) if (!u.dead && u.x >= o.x && u.x < o.x + o.w && u.y >= o.y && u.y < o.y + o.h) hurtUnit(u, 999); }
      else setTimeout(() => { if (Game.state === 'play') { Snd.sfx('boom', .7); Game.cam.shake = 8; } }, 450);
    }
  }
  updateBlockers(); groundDirty();
  // huk – alarm, jeśli ktoś usłyszy
  let near = false; for (const e of Game.enemies) if (!e.dead && e.t !== 'sl' && dist(e.x, e.y, x, y) < 15) near = true;
  if (near) { noise(x, y, 15, true); }
  checkGoals(true);
}
function detonate() { const rem = Game.bombs.filter(b => b.remote); if (!rem.length) { toast('Brak podłożonych ładunków zdalnych.'); return; } Game.bombs = Game.bombs.filter(b => !b.remote); rem.forEach((b, i) => setTimeout(() => explode(b.x, b.y), i * 180)); }

/* ---------- Cele ---------- */
function goalDone(g) {
  const O = id => Game.objs.find(o => o.id === id);
  switch (g.t) {
    case 'destroy': return O(g.ref).destroyed;
    case 'steal': return O(g.ref).collected;
    case 'free': return O(g.ref).freed;
    case 'kill': return Game.enemies.some(e => e.id === g.ref && e.dead);
    case 'noAlarm': return Game.alarm.count === 0;
    case 'evac': { const E = Game.M.evac; const req = Game.M.goals.filter(x => x.t !== 'evac' && !x.opt).every(goalDone); return req && alive().length > 0 && alive().every(u => u.x >= E[0] && u.x <= E[0] + E[2] && u.y >= E[1] && u.y <= E[1] + E[3]); }
  }
  return false;
}
function checkGoals(force) {
  if (Game.over || Game.state !== 'play') return;
  Game.M.goals.forEach((g, i) => { const d = goalDone(g); if (d && !Game.goalsDone[i] && g.t !== 'noAlarm' && g.t !== 'evac') { Game.goalsDone[i] = true; toast('✔ ' + g.text, 'good'); if (Game.M.goals.filter(x => x.t !== 'evac' && !x.opt).every(goalDone)) setTimeout(() => toast('Wszystkie cele wykonane – do punktu zbiórki!', 'good'), 900); } });
  UI.goals();
  if (goalDone(Game.M.goals.find(g => g.t === 'evac'))) endMission(true);
}

function endMission(win, why) {
  if (Game.over) return; Game.over = true;
  if (win) {
    Snd.sfx('win'); Snd.setMode('menu');
    const mi = Game.mi; Progress.done[mi] = true; Progress.unlocked = Math.max(Progress.unlocked, Math.min(10, mi + 1)); Progress.last = Math.min(10, mi + 1);
    const b = Progress.best[mi]; if (!b || Game.t < b.t) Progress.best[mi] = { t: Math.round(Game.t), alarms: Game.alarm.count, diff: Game.diff };
    saveProgress();
  } else { Snd.sfx('lose'); Snd.setMode('menu'); }
  setTimeout(() => UI.endScreen(win, why), win ? 700 : 300);
}

/* ---------- Zapis / odczyt ---------- */
function makeSave() {
  const m = Game.map; let o = ''; for (let k = 0; k < N * N; k++) o += String.fromCharCode(48 + m.o[k]);
  let g = ''; for (let k = 0; k < N * N; k++) g += String.fromCharCode(48 + m.g[k]);
  return {
    v: 1, mi: Game.mi, diff: Game.diff, t: Game.t, date: new Date().toISOString(), o, g, mines: [...m.mines],
    units: Game.units.map(u => ({ x: u.x, y: u.y, hp: u.hp, dir: u.dir, posture: u.posture, dead: u.dead, ammo: u.ammo, pistol: u.pistol, bombs: u.bombs, smoke: u.smoke, meds: u.meds, ropes: u.ropes, disguised: u.disguised, carry: u.carry ? Game.enemies.indexOf(u.carry) : -1 })),
    enemies: Game.enemies.map(e => ({ t: e.t, id: e.id, x: e.x, y: e.y, dir: e.dir, route: e.route, ri: e.ri, look: e.look, base: e.base, state: ['alert', 'talk', 'stunned'].includes(e.state) ? 'search' : e.state, dead: e.dead, carried: e.carried, hidden: e.hidden, burned: e.burned, found: e.found, sweep: e.sweep, reinf: e.reinf })),
    objs: Game.objs.map(o => ({ destroyed: o.destroyed, collected: o.collected, freed: o.freed })),
    bombs: Game.bombs, alarm: { count: Game.alarm.count, reinf: Game.alarm.reinf }, stats: Game.stats, hints: Game.hintsDone, goalsDone: Game.goalsDone
  };
}
function applySave(s) {
  const m = Game.map; for (let k = 0; k < N * N; k++) { m.o[k] = s.o.charCodeAt(k) - 48; m.g[k] = s.g.charCodeAt(k) - 48; }
  m.mines = new Set(s.mines); Game.t = s.t;
  Game.enemies = s.enemies.map((d, i) => { const e = mkEnemy({ t: d.t, x: 0, y: 0 }, i); Object.assign(e, d, { want: d.dir, path: [], sus: 0 }); if (e.state === 'search' || e.state === 'invest' || e.state === 'sus') { e.state = 'return'; returnToPost(e); } return e; });
  s.units.forEach((d, i) => { const u = Game.units[i]; Object.assign(u, d, { carry: null, path: [], task: null }); if (d.carry >= 0) { u.carry = Game.enemies[d.carry]; u.carry.carried = true; } });
  s.objs.forEach((d, i) => Object.assign(Game.objs[i], d));
  Game.bombs = s.bombs || []; Game.alarm.count = s.alarm.count; Game.alarm.reinf = s.alarm.reinf; Game.stats = s.stats; Game.hintsDone = s.hints || {}; Game.goalsDone = s.goalsDone || {};
  updateBlockers();
}
function saveTo(slot) { if (Game.state !== 'play' || Game.over) { toast('Zapis możliwy tylko w trakcie misji.', 'bad'); return false; } const ok = Store.set('save_' + slot, makeSave()); toast(ok ? (slot === 'quick' ? 'Szybki zapis (F5) wykonany.' : `Zapisano w slocie ${slot}.`) : 'Błąd zapisu – pamięć przeglądarki niedostępna.', ok ? 'good' : 'bad'); return ok; }
function loadFrom(slot) { const s = Store.get('save_' + slot, null); if (!s) { toast('Brak zapisu w tym slocie.', 'bad'); return false; } UI.closeAll(); startMission(s.mi, s.diff, s); toast(slot === 'quick' ? 'Wczytano szybki zapis (F9).' : `Wczytano slot ${slot}.`, 'good'); return true; }
