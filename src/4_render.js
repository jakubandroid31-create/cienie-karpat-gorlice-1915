/* ==========================================================
   GRAFIKA IZOMETRYCZNA 2.5D (Canvas)
   ========================================================== */
const cv = $('#game'), ctx = cv.getContext('2d');
const R = { W: 0, H: 0, pr: 1, dyn: 1, gs: 1, ground: null, gDirty: false, ox: 0, oy: 0, mini: null, miniT: 0, top: 0, bot: 0, ov: null, fpsA: 60, slowT: 0, fastT: 0 };
const HW = 32, HH = 16, PAD = 90;
const iso = (x, y) => [(x - y) * HW, (x + y) * HH];

function resize() {
  const W = window.innerWidth, H = window.innerHeight, dpr = window.devicePixelRatio || 1;
  R.W = W; R.H = H;
  let pr;
  if (Settings.res === 'auto') pr = Math.min(dpr, 2) * R.dyn;
  else if (Settings.res === 'native') pr = dpr;
  else pr = parseFloat(Settings.res) * Math.min(dpr, 2);
  R.pr = clamp(pr, .35, 3);
  cv.width = Math.round(W * R.pr); cv.height = Math.round(H * R.pr);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  if (typeof UI !== 'undefined') UI.layout();
}
function viewC() { return [R.W / 2, R.top + (R.H - R.top - R.bot) / 2]; }
function s2w(sx, sy) { const [cx, cy] = viewC(), z = Game.cam.z; const ix = (sx - cx) / z + Game.cam.x, iy = (sy - cy) / z + Game.cam.y; return [(ix / HW + iy / HH) / 2, (iy / HH - ix / HW) / 2]; }
function w2s(x, y, h = 0) { const [cx, cy] = viewC(), z = Game.cam.z; const [ix, iy] = iso(x, y); return [(ix - Game.cam.x) * z + cx, (iy - h - Game.cam.y) * z + cy]; }
function centerCam(x, y, inst) { const [ix, iy] = iso(x, y); if (inst) { Game.cam.x = ix; Game.cam.y = iy; } else { Game.cam.goal = [ix, iy]; } }
function clampCam() { const c = Game.cam; c.x = clamp(c.x, -N * HW, N * HW); c.y = clamp(c.y, 0, N * HH * 2); }
function groundDirty() { R.gDirty = true; }

/* ---------- stożki ---------- */
function conePts(e, far) { const V = vis(e), n = 26, pts = []; for (let i = 0; i <= n; i++) { const a = e.dir - V.fov / 2 + V.fov * i / n; pts.push([a, rayLen(e.x, e.y, a, far, e.t === 'sl' ? 1.8 : 0)]); } return pts; }
function drawCone(g, e) {
  const V = vis(e), pts = conePts(e, V.far), alert = e.state === 'alert', sus = e.sus > .25;
  const [ex, ey] = iso(e.x, e.y);
  const poly = lim => { g.beginPath(); g.moveTo(ex, ey); pts.forEach(([a, L]) => { const l = Math.min(L, lim); const p = iso(e.x + Math.cos(a) * l, e.y + Math.sin(a) * l); g.lineTo(p[0], p[1]); }); g.closePath(); };
  poly(V.far); g.fillStyle = alert ? 'rgba(220,50,30,.17)' : sus ? 'rgba(240,150,40,.17)' : 'rgba(235,220,100,.14)'; g.fill();
  g.strokeStyle = alert ? 'rgba(255,90,60,.4)' : 'rgba(255,240,150,.28)'; g.lineWidth = 1; g.stroke();
  poly(V.near); g.fillStyle = alert ? 'rgba(230,40,20,.3)' : sus ? 'rgba(245,140,30,.3)' : 'rgba(240,195,60,.3)'; g.fill();
}
function beamPoly(g, e) { const pts = conePts(e, 11); const [ex, ey] = iso(e.x, e.y); g.beginPath(); g.moveTo(ex, ey - 40); pts.forEach(([a, L]) => { const p = iso(e.x + Math.cos(a) * L, e.y + Math.sin(a) * L); g.lineTo(p[0], p[1]); }); g.closePath(); }

/* ---------- pogoda ---------- */
const WX = { rain: [], leaves: [], t: 0 };
function drawWeather(g, tsec, pr) {
  const w = (Game.M && Game.M.weather) || 'clear';
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (w === 'rain') {
    if (!WX.rain.length) for (let k = 0; k < 140; k++) WX.rain.push({ x: Math.random(), y: Math.random(), s: .6 + Math.random() * .6, len: 10 + Math.random() * 14 });
    g.fillStyle = 'rgba(40,46,56,.10)'; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = 'rgba(190,210,225,.35)'; g.lineWidth = 1 * pr;
    for (const d of WX.rain) { d.y = (d.y + .018 * d.s) % 1.15; const x = d.x * cv.width + Math.sin(tsec) * 2, y = d.y * (cv.height + 80) - 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3 * pr, y + d.len * d.s * pr); g.stroke(); }
  } else if (w === 'fog') {
    for (let k = 0; k < 6; k++) { const x = ((k * 511 + tsec * (8 + k * 2)) % (R.W + 700) - 350) * pr, y = (R.H * (.18 + k * .14)) * pr; const gr = g.createRadialGradient(x, y, 0, x, y, 300 * pr); gr.addColorStop(0, 'rgba(205,210,212,.2)'); gr.addColorStop(1, 'rgba(205,210,212,0)'); g.fillStyle = gr; g.fillRect(x - 300 * pr, y - 300 * pr, 600 * pr, 600 * pr); }
  } else if (w === 'wind') {
    if (WX.leaves.length < 22 && Math.random() < .5) WX.leaves.push({ x: -20, y: Math.random() * R.H, v: 90 + Math.random() * 60, a: Math.random() * TAU, r: 3 + Math.random() * 3 });
    g.fillStyle = 'rgba(150,120,50,.55)';
    WX.leaves.forEach(l => { l.x += l.v * (1 / 60); l.y += Math.sin(tsec * 2 + l.x * .05) * 1.2; l.a += .1; });
    WX.leaves = WX.leaves.filter(l => l.x < R.W + 30);
    for (const l of WX.leaves) { g.save(); g.translate(l.x * pr, l.y * pr); g.rotate(l.a); g.fillRect(-l.r * pr, -l.r * .5 * pr, l.r * 2 * pr, l.r * pr); g.restore(); }
  }
}

/* ---------- główne renderowanie ---------- */
function render(now) {
  const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0);
  if (Game.state !== 'play' || !Game.map) { g.fillStyle = '#0e0c09'; g.fillRect(0, 0, cv.width, cv.height); return; }
  if (R.gDirty) { renderGround(); R.mini = null; }
  const m = Game.map, cam = Game.cam, z = cam.z, pr = R.pr, [vcx, vcy] = viewC(), tsec = now / 1000;
  const shx = cam.shake ? (Math.random() - .5) * cam.shake : 0, shy = cam.shake ? (Math.random() - .5) * cam.shake : 0;
  g.fillStyle = '#14110b'; g.fillRect(0, 0, cv.width, cv.height);
  const worldT = () => g.setTransform(pr * z, 0, 0, pr * z, pr * (vcx - cam.x * z + shx), pr * (vcy - cam.y * z + shy));
  worldT();
  g.imageSmoothingEnabled = true;
  g.drawImage(R.ground, -R.ox, -R.oy, R.ground.width / R.gs, R.ground.height / R.gs);
  // strefa ewakuacji
  const E = Game.M.evac, ea = iso(E[0], E[1]), eb = iso(E[0] + E[2], E[1]), ec = iso(E[0] + E[2], E[1] + E[3]), ed = iso(E[0], E[1] + E[3]);
  g.beginPath(); g.moveTo(...ea); g.lineTo(...eb); g.lineTo(...ec); g.lineTo(...ed); g.closePath(); g.fillStyle = `rgba(80,150,255,${.12 + .06 * Math.sin(tsec * 3)})`; g.fill(); g.setLineDash([8, 6]); g.lineDashOffset = -tsec * 20; g.strokeStyle = 'rgba(140,200,255,.85)'; g.lineWidth = 2; g.stroke(); g.setLineDash([]);
  // most – cel
  for (const o of Game.objs) if (o && o.kind === 'bridge' && !o.destroyed) { const a = iso(o.x, o.y), b = iso(o.x + o.w, o.y), c = iso(o.x + o.w, o.y + o.h), d = iso(o.x, o.y + o.h); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.setLineDash([6, 5]); g.strokeStyle = 'rgba(255,220,90,.85)'; g.lineWidth = 2; g.stroke(); g.setLineDash([]); }
  // widoczny zakres
  const [w0x, w0y] = s2w(0, 0), [w1x, w1y] = s2w(R.W, 0), [w2x, w2y] = s2w(0, R.H), [w3x, w3y] = s2w(R.W, R.H);
  const minX = Math.floor(Math.min(w0x, w1x, w2x, w3x)) - 2, maxX = Math.ceil(Math.max(w0x, w1x, w2x, w3x)) + 2, minY = Math.floor(Math.min(w0y, w1y, w2y, w3y)) - 2, maxY = Math.ceil(Math.max(w0y, w1y, w2y, w3y)) + 4;
  const inView = (x, y) => { const [sx, sy] = w2s(x, y); return sx > -120 && sx < R.W + 120 && sy > -160 && sy < R.H + 120; };
  // stożki
  const hov = Game.hover;
  for (const e of Game.enemies) { if (e.dead || e.t === 'sl') continue; if ((Game.showCones || e.watch || e === hov || e.state === 'alert' && Game.alarm.on) && inView(e.x, e.y)) drawCone(g, e); }
  // miny
  const sap = heroUnit(1);
  if (sap && !sap.dead) for (const k of m.mines) { const x = k % N, y = (k / N) | 0; if (dist(x + .5, y + .5, sap.x, sap.y) > 4.5) continue; const [cx, cy] = iso(x + .5, y + .5); g.fillStyle = '#3a3a30'; g.beginPath(); g.ellipse(cx, cy, 6, 3, 0, 0, TAU); g.fill(); g.strokeStyle = '#ff4030'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 6, cy - 4); g.lineTo(cx + 6, cy + 4); g.moveTo(cx + 6, cy - 4); g.lineTo(cx - 6, cy + 4); g.stroke(); }
  // znaczniki
  for (const f of Game.fx) if (f.k === 'mark') { const [cx, cy] = iso(f.x, f.y), s = 1 - f.t / f.life; g.strokeStyle = `rgba(140,255,120,${s})`; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, 16 * (1.3 - s * .3), 8 * (1.3 - s * .3), 0, 0, TAU); g.stroke(); }
  for (const f of Game.fx) if (f.k === 'ring') { const [cx, cy] = iso(f.x, f.y), s = f.t / f.life; g.strokeStyle = f.loud ? `rgba(255,80,60,${1 - s})` : `rgba(255,255,255,${(1 - s) * .7})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, f.r * HW * 1.41 * s, f.r * HH * 1.41 * s, 0, 0, TAU); g.stroke(); }
  // zaznaczenie pod nogami
  for (const i of Game.sel) { const u = heroUnit(i); if (!u || u.dead) continue; const [cx, cy] = iso(u.x, u.y); g.strokeStyle = '#e9c766'; g.lineWidth = 1.6; g.setLineDash([5, 3]); g.lineDashOffset = tsec * 10; g.beginPath(); g.ellipse(cx, cy - (u.onTower ? 48 : 0), 13, 6.5, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
  // lista do sortowania
  const L = [];
  for (let y = Math.max(0, minY); y < Math.min(N, maxY); y++) for (let x = Math.max(0, minX); x < Math.min(N, maxX); x++) { const o = m.o[y * N + x]; if (o) L.push({ d: x + y + 1 + (o === OT.BUSH ? .05 : o === OT.TOWER ? -.05 : 0), x, y, o }); }
  for (const o of Game.objs) if (o) L.push({ d: o.x + o.w - 1 + o.y + o.h - 1 + 1, obj: o });
  for (const e of Game.enemies) if (inView(e.x, e.y)) L.push({ d: e.x + e.y + (e.dead ? -.3 : 0), en: e });
  for (const u of Game.units) L.push({ d: u.x + u.y + .01, un: u });
  for (const f of Game.freed) if (!f.done) L.push({ d: f.x + f.y, fr: f });
  for (const b of Game.bombs) L.push({ d: b.x + b.y - .1, bomb: b });
  L.sort((a, b) => a.d - b.d);
  for (const it of L) {
    if (it.o) drawObj(g, it.x, it.y, it.o);
    else if (it.obj) drawObjective(g, it.obj);
    else if (it.en) drawEnemy(g, it.en, tsec);
    else if (it.un) drawUnit(g, it.un, tsec);
    else if (it.fr) { const [cx, cy] = iso(it.fr.x, it.fr.y); soldier(g, cx, cy, { dir: it.fr.dir, coat: '#8a7a62', coat2: '#6a5a48', head: 'cap', moving: true, phase: it.fr.phase * 2, rifle: false }); }
    else if (it.bomb) { const b = it.bomb, [cx, cy] = iso(b.x, b.y); g.fillStyle = '#8a2a1a'; g.fillRect(cx - 5, cy - 7, 10, 7); g.fillStyle = '#c9a050'; g.fillRect(cx - 5, cy - 5, 10, 1.5); if (!b.remote) { g.fillStyle = Math.random() < .5 ? '#ffd040' : '#ff7020'; g.beginPath(); g.arc(cx + 4, cy - 10, 2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText(Math.ceil(b.t), cx, cy - 14); } else { g.fillStyle = (tsec * 3 | 0) % 2 ? '#ff3030' : '#501010'; g.beginPath(); g.arc(cx, cy - 9, 2, 0, TAU); g.fill(); } }
  }
  // efekty
  for (const r of Game.rocks) { const k = r.t / r.life, x = lerp(r.x0, r.x, k), y = lerp(r.y0, r.y, k), [cx, cy] = iso(x, y); g.fillStyle = '#ccc'; g.beginPath(); g.arc(cx, cy - 20 - Math.sin(k * Math.PI) * 40, 2.5, 0, TAU); g.fill(); }
  for (const f of Game.fx) {
    const s = f.t / f.life;
    if (f.k === 'tracer') { const a = iso(f.x0, f.y0), b = iso(f.x1, f.y1); g.strokeStyle = f.en ? `rgba(255,190,90,${1 - s})` : `rgba(255,255,200,${1 - s})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a[0], a[1] - 20); g.lineTo(b[0], b[1] - 18); g.stroke(); g.fillStyle = `rgba(255,220,120,${1 - s})`; g.beginPath(); g.arc(a[0], a[1] - 20, 5 * (1 - s), 0, TAU); g.fill(); }
    else if (f.k === 'spark') { const [cx, cy] = iso(f.x, f.y); g.fillStyle = `rgba(255,${180 - s * 120},40,${1 - s})`; g.fillRect(cx - 1.5, cy - f.z * 8 - 1.5, 3, 3); }
    else if (f.k === 'smk') { const [cx, cy] = iso(f.x, f.y); g.fillStyle = `rgba(60,58,54,${.35 * (1 - s)})`; g.beginPath(); g.arc(cx, cy - f.z - s * 50, f.s * (1 + s * 1.5), 0, TAU); g.fill(); }
    else if (f.k === 'flash') { const [cx, cy] = iso(f.x, f.y); const gr = g.createRadialGradient(cx, cy - 10, 0, cx, cy - 10, 110); gr.addColorStop(0, `rgba(255,240,180,${1 - s})`); gr.addColorStop(.4, `rgba(255,140,40,${.6 * (1 - s)})`); gr.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy - 10, 110, 0, TAU); g.fill(); }
    else if (f.k === 'blood') { const [cx, cy] = iso(f.x, f.y); g.fillStyle = `rgba(120,20,10,${.7 * (1 - s)})`; for (let k = 0; k < 4; k++) g.fillRect(cx + Math.sin(k * 2.3) * 8 * s, cy - 18 + Math.cos(k * 1.7) * 6 * s, 2.5, 2.5); }
    else if (f.k === 'slash') { const [cx, cy] = iso(f.x, f.y); g.strokeStyle = `rgba(255,255,255,${1 - s})`; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy - 18, 12, -1 + s * 2, s * 2); g.stroke(); }
  }
  for (const sm of Game.smokes) { const [cx, cy] = iso(sm.x, sm.y); for (let k = 0; k < 9; k++) { const a = k * .7 + tsec * .2, rr = sm.r * (.4 + (k % 3) * .25); g.fillStyle = 'rgba(205,205,198,.28)'; g.beginPath(); g.ellipse(cx + Math.cos(a) * rr * 18, cy - 14 + Math.sin(a) * rr * 7 - k * 2, sm.r * 16, sm.r * 11, 0, 0, TAU); g.fill(); } }

  // pora dnia – nakładka
  const tod = Game.M.tod, dark = TOD[tod].dark;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (dark > 0) {
    const ov = R.ov || (R.ov = document.createElement('canvas')); if (ov.width !== cv.width || ov.height !== cv.height) { ov.width = cv.width; ov.height = cv.height; }
    const o = ov.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, ov.width, ov.height);
    o.fillStyle = tod === 'dawn' ? `rgba(70,50,80,${dark})` : tod === 'dusk' ? `rgba(60,30,50,${dark})` : `rgba(4,10,28,${dark})`; o.fillRect(0, 0, ov.width, ov.height);
    o.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a, h = 0) => { const [sx, sy] = w2s(x, y, h); const rr = r * z * pr; const gr = o.createRadialGradient(sx * pr, sy * pr, 0, sx * pr, sy * pr, rr); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.beginPath(); o.arc(sx * pr, sy * pr, rr, 0, TAU); o.fill(); };
    for (const u of Game.units) if (!u.dead) hole(u.x, u.y, 110, .55, 10);
    for (const ob of Game.objs) if (ob && ob.destroyed && ob.kind !== 'bridge') hole(ob.x + ob.w / 2, ob.y + ob.h / 2, 200, .8);
    for (const f of Game.fx) if (f.k === 'flash') hole(f.x, f.y, 300, 1 - f.t / f.life);
    for (const e of Game.enemies) if (!e.dead && e.t !== 'sl' && tod !== 'dawn' && tod !== 'dusk') hole(e.x, e.y, 60, .35, 20);
    o.setTransform(pr * z, 0, 0, pr * z, pr * (vcx - cam.x * z), pr * (vcy - cam.y * z));
    for (const e of Game.enemies) if (e.t === 'sl' && !e.dead) { beamPoly(o, e); o.fillStyle = 'rgba(0,0,0,.85)'; o.fill(); }
    g.drawImage(ov, 0, 0);
  }
  if (tod === 'dawn') { const gr = g.createLinearGradient(0, 0, 0, cv.height); gr.addColorStop(0, 'rgba(255,150,90,.16)'); gr.addColorStop(1, 'rgba(90,110,170,.1)'); g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height); }
  if (tod === 'dusk') { const gr = g.createLinearGradient(0, 0, 0, cv.height); gr.addColorStop(0, 'rgba(255,110,60,.18)'); gr.addColorStop(1, 'rgba(90,40,100,.14)'); g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height); }
  if (tod === 'fog') { for (let k = 0; k < 7; k++) { const x = ((k * 397 + tsec * (12 + k * 3)) % (R.W + 600) - 300) * pr, y = (R.H * (.1 + k * .13)) * pr; const gr = g.createRadialGradient(x, y, 0, x, y, 340 * pr); gr.addColorStop(0, 'rgba(200,206,210,.22)'); gr.addColorStop(1, 'rgba(200,206,210,0)'); g.fillStyle = gr; g.fillRect(x - 340 * pr, y - 340 * pr, 680 * pr, 680 * pr); } }
  // pogoda (M.weather) – nakładka niezależna od pory dnia
  drawWeather(g, tsec, pr);
  // reflektory – poświata
  worldT();
  g.globalCompositeOperation = 'lighter';
  for (const e of Game.enemies) if (e.t === 'sl' && !e.dead) { beamPoly(g, e); const [ex, ey] = iso(e.x, e.y); const gr = g.createRadialGradient(ex, ey - 40, 0, ex, ey - 40, 11 * 40); gr.addColorStop(0, 'rgba(255,250,200,.35)'); gr.addColorStop(1, 'rgba(255,250,200,.04)'); g.fillStyle = gr; g.fill(); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(ex, ey - 46, 4, 0, TAU); g.fill(); }
  for (const f of Game.fx) if (f.k === 'tracer') { const a = iso(f.x0, f.y0); g.fillStyle = `rgba(255,200,100,${.5 * (1 - f.t / f.life)})`; g.beginPath(); g.arc(a[0], a[1] - 20, 22, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  // ikony nad głowami
  for (const e of Game.enemies) {
    if (e.dead || !inView(e.x, e.y)) continue; const [cx, cy] = iso(e.x, e.y); const top = cy - (Game.map.O(e.x | 0, e.y | 0) === OT.TOWER ? 90 : 44);
    if (e.state === 'alert') { g.fillStyle = '#ff3a20'; g.font = 'bold 18px Georgia'; g.textAlign = 'center'; g.fillText('!', cx, top); }
    else if (e.sus > .2 || e.state === 'invest') { g.fillStyle = '#ffd040'; g.font = 'bold 16px Georgia'; g.textAlign = 'center'; g.fillText('?', cx, top); g.strokeStyle = '#ffd040'; g.lineWidth = 2; g.beginPath(); g.arc(cx, top - 5, 10, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, e.sus)); g.stroke(); }
    if (e.id && !e.dead) { g.fillStyle = '#ffd040'; g.font = 'bold 11px Georgia'; g.textAlign = 'center'; g.fillText('◆ CEL', cx, top - 18); }
  }
  for (const o of Game.objs) {
    if (!o) continue;
    const done = o.destroyed || o.collected || o.freed; if (done) continue; const [cx, cy] = iso(o.x + o.w / 2, o.y + o.h / 2), b = Math.sin(tsec * 3) * 4;
    g.fillStyle = '#ffd040'; g.beginPath(); g.moveTo(cx - 7, cy - 70 + b); g.lineTo(cx + 7, cy - 70 + b); g.lineTo(cx, cy - 60 + b); g.closePath(); g.fill();
    g.font = 'bold 11px Georgia'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(o.label, cx, cy - 76 + b); g.fillText(o.label, cx, cy - 76 + b);
  }
  { const [cx, cy] = iso(E[0] + E[2] / 2, E[1] + E[3] / 2); g.font = 'bold 11px Georgia'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText('PUNKT ZBIÓRKI', cx, cy); g.fillStyle = '#bfe0ff'; g.fillText('PUNKT ZBIÓRKI', cx, cy); }
  for (const u of Game.units) {
    if (u.dead) continue; const [cx, cy] = iso(u.x, u.y), top = cy - (u.onTower ? 92 : 46) + (u.posture === 'crawl' ? 30 : 0);
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(cx - 12, top, 24, 4); g.fillStyle = u.hp > 50 ? '#7fd06a' : u.hp > 25 ? '#e0c040' : '#e04030'; g.fillRect(cx - 12, top, 24 * u.hp / 100, 4);
    if (u.busy > 0) { g.fillStyle = '#fff'; g.font = '10px Georgia'; g.textAlign = 'center'; g.fillText(u.busyTxt + '…', cx, top - 4); }
  }
  // ramka zaznaczania
  g.setTransform(pr, 0, 0, pr, 0, 0);
  const bx = Input.box; if (bx) { g.strokeStyle = '#e9c766'; g.lineWidth = 1; g.setLineDash([4, 3]); g.strokeRect(bx.x0, bx.y0, bx.x1 - bx.x0, bx.y1 - bx.y0); g.setLineDash([]); g.fillStyle = 'rgba(233,199,102,.08)'; g.fillRect(bx.x0, bx.y0, bx.x1 - bx.x0, bx.y1 - bx.y0); }
  if (Game.mode && Input.mx !== undefined && !isTouchDev()) { g.strokeStyle = '#ff6040'; g.lineWidth = 1.5; g.beginPath(); g.arc(Input.mx, Input.my, 10, 0, TAU); g.moveTo(Input.mx - 15, Input.my); g.lineTo(Input.mx + 15, Input.my); g.moveTo(Input.mx, Input.my - 15); g.lineTo(Input.mx, Input.my + 15); g.stroke(); }
  if (Settings.showFps) { g.fillStyle = '#ff0'; g.font = '12px monospace'; g.textAlign = 'left'; g.fillText(`${R.fpsA | 0} FPS · ${Math.round(cv.width)}×${Math.round(cv.height)} · ×${R.pr.toFixed(2)}`, 8, R.top + 16); }
  if (Game.paused) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, R.W, R.H); g.fillStyle = '#f1e2bd'; g.font = 'bold 28px Georgia'; g.textAlign = 'center'; g.fillText('PAUZA', R.W / 2, R.H / 2); }
}

function drawMini(force) {
  const cnv = $('#mini'); if (!cnv || Game.state !== 'play') return;
  const now = performance.now(); if (!force && now - R.miniT < 120) return; R.miniT = now;
  if (!R.mini) R.mini = miniBase(cnv, Game.map);
  const g = cnv.getContext('2d'), k = cnv.width / (N * 64), P = (x, y) => [cnv.width / 2 + (x - y) * 32 * k, (x + y) * 16 * k];
  g.drawImage(R.mini, 0, 0);
  const E = Game.M.evac; g.strokeStyle = '#7ab8ff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...P(E[0], E[1])); g.lineTo(...P(E[0] + E[2], E[1])); g.lineTo(...P(E[0] + E[2], E[1] + E[3])); g.lineTo(...P(E[0], E[1] + E[3])); g.closePath(); g.stroke();
  for (const o of Game.objs) { if (!o) continue; const d = o.destroyed || o.collected || o.freed; const [x, y] = P(o.x + o.w / 2, o.y + o.h / 2); g.fillStyle = d ? '#555' : ((now / 300 | 0) % 2 ? '#ffd040' : '#a08020'); g.fillRect(x - 3, y - 3, 6, 6); }
  for (const e of Game.enemies) { if (e.dead) continue; const [x, y] = P(e.x, e.y); g.fillStyle = e.state === 'alert' ? '#ff3020' : e.t === 'sl' ? '#fff8a0' : '#d06050'; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
  for (const u of Game.units) { if (u.dead) continue; const [x, y] = P(u.x, u.y); g.fillStyle = Game.sel.includes(u.hero) ? '#e9ff90' : '#60e060'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
  const cs = [s2w(0, R.top), s2w(R.W, R.top), s2w(R.W, R.H - R.bot), s2w(0, R.H - R.bot)].map(([x, y]) => P(x, y));
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...cs[0]); cs.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.stroke();
}

/* ---------- mapa sztabowa (menu, prolog) ---------- */
const MenuMap = { cv: $('#menuBg'), base: null, on: true, smoke: [], phase: 0, flashes: [], pro: -1 };
const LL = (lon, lat) => [(lon - 19.5) / 5 * 1600, (50.9 - lat) / 2 * 1000];
function buildMenuMap() {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 1000; const g = c.getContext('2d'), r = rng(77);
  const gr = g.createRadialGradient(800, 450, 100, 800, 500, 1000); gr.addColorStop(0, '#efe2c2'); gr.addColorStop(.7, '#ddc89c'); gr.addColorStop(1, '#a88a58'); g.fillStyle = gr; g.fillRect(0, 0, 1600, 1000);
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${90 + r() * 60},${60 + r() * 40},30,${r() * .08})`; g.fillRect(r() * 1600, r() * 1000, 1 + r() * 2, 1 + r() * 2); }
  g.strokeStyle = 'rgba(120,90,50,.25)'; g.lineWidth = 2; [[533, 0, 533, 1000], [1066, 0, 1066, 1000], [0, 500, 1600, 500]].forEach(([a, b, c2, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.stroke(); });
  g.strokeStyle = 'rgba(100,80,60,.18)'; g.lineWidth = 1; for (let x = 0; x < 1600; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1000); g.stroke(); } for (let y = 0; y < 1000; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke(); }
  // Karpaty – poziomice
  for (let k = 0; k < 26; k++) { const cx = 100 + k * 62 + r() * 30, cy = 830 + r() * 120 - (k > 12 ? 40 : 0); for (let j = 0; j < 5; j++) { g.strokeStyle = `rgba(120,80,40,${.25 - j * .035})`; g.lineWidth = 1.2; g.beginPath(); for (let a = 0; a <= TAU + .1; a += .3) { const rr = (16 + j * 13) * (1 + Math.sin(a * 3 + k) * .15); const px = cx + Math.cos(a) * rr * 1.6, py = cy + Math.sin(a) * rr * .8; a === 0 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); } }
  g.fillStyle = 'rgba(110,70,40,.55)'; g.font = 'italic 30px Georgia'; g.save(); g.translate(560, 935); g.rotate(-.05); g.fillText('K  A  R  P  A  T  Y', 0, 0); g.restore();
  g.font = 'italic 22px Georgia'; g.fillText('Beskid Niski', 650, 860);
  // rzeki
  const rivers = { 'Wisła': [[19.5, 50.0], [19.94, 50.05], [20.5, 50.17], [21.0, 50.27], [21.4, 50.42], [21.75, 50.6], [22.0, 50.78], [22.3, 50.9]], 'Dunajec': [[20.3, 49.4], [20.69, 49.62], [20.75, 49.85], [20.95, 50.15], [21.0, 50.27]], 'Biała': [[21.0, 49.45], [20.98, 49.75], [20.99, 50.0], [21.0, 50.1]], 'Ropa': [[21.2, 49.5], [21.16, 49.66], [21.3, 49.73], [21.45, 49.76]], 'Wisłoka': [[21.4, 49.42], [21.47, 49.75], [21.4, 50.0], [21.45, 50.42]], 'Wisłok': [[22.0, 49.4], [21.77, 49.69], [21.79, 49.87], [22.0, 50.04], [22.4, 50.3]], 'San': [[22.65, 49.0], [22.2, 49.56], [22.5, 49.66], [22.77, 49.78], [22.65, 50.1], [22.2, 50.5], [21.9, 50.75]], 'Dniestr': [[22.9, 49.3], [23.5, 49.3], [24.3, 49.1], [24.5, 49.0]] };
  for (const [nm, pts] of Object.entries(rivers)) { g.strokeStyle = 'rgba(60,100,140,.75)'; g.lineWidth = nm === 'Wisła' || nm === 'San' ? 3.5 : 2.2; g.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = LL(lo, la); i ? g.lineTo(x + Math.sin(i * 3) * 4, y) : g.moveTo(x, y); }); g.stroke(); const mid = pts[Math.floor(pts.length / 2)], [mx, my] = LL(mid[0], mid[1]); g.fillStyle = 'rgba(50,80,120,.8)'; g.font = 'italic 15px Georgia'; g.fillText(nm, mx + 6, my - 4); }
  // kolej
  g.strokeStyle = 'rgba(40,30,20,.6)'; g.lineWidth = 2; g.setLineDash([10, 5]); g.beginPath(); [[19.94, 50.06], [20.99, 50.01], [21.6, 50.05], [22.0, 50.04], [22.77, 49.78], [24.03, 49.84]].forEach(([lo, la], i) => { const [x, y] = LL(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
  // miasta
  const towns = [['Kraków', 19.94, 50.06], ['Tarnów', 20.99, 50.01], ['Gorlice', 21.16, 49.66], ['Biecz', 21.26, 49.73], ['Jasło', 21.47, 49.75], ['Krosno', 21.77, 49.69], ['Dukla', 21.68, 49.56], ['Sanok', 22.2, 49.56], ['Przemyśl', 22.77, 49.78], ['Lwów', 24.03, 49.84], ['Nowy Sącz', 20.69, 49.62], ['Rzeszów', 22.0, 50.04], ['Łużna', 21.05, 49.71], ['Ciężkowice', 20.97, 49.79], ['Strzyżów', 21.79, 49.87]];
  for (const [nm, lo, la] of towns) { const [x, y] = LL(lo, la); g.fillStyle = '#2a1d10'; g.beginPath(); g.arc(x, y, nm === 'Kraków' || nm === 'Lwów' || nm === 'Przemyśl' ? 7 : 4.5, 0, TAU); g.fill(); g.font = (nm === 'Gorlice' ? 'bold 19px' : '16px') + ' Georgia'; g.fillText(nm, x + 9, y + 5); }
  // kawa, pieczęcie
  for (const [x, y, rr] of [[1320, 240, 70], [260, 720, 52], [1180, 760, 40]]) { g.strokeStyle = 'rgba(110,60,20,.28)'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, rr, .3, TAU - .5); g.stroke(); g.fillStyle = 'rgba(120,70,25,.08)'; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); }
  g.save(); g.translate(1360, 150); g.rotate(.2); g.strokeStyle = 'rgba(155,42,28,.6)'; g.lineWidth = 4; g.strokeRect(-90, -28, 180, 56); g.fillStyle = 'rgba(155,42,28,.6)'; g.font = 'bold 30px Courier New'; g.textAlign = 'center'; g.fillText('TAJNE', 0, 11); g.restore();
  g.save(); g.translate(1420, 880); g.rotate(-.3); g.strokeStyle = 'rgba(60,60,140,.45)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 56, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.stroke(); g.fillStyle = 'rgba(60,60,140,.5)'; g.font = 'bold 13px Courier New'; g.textAlign = 'center'; g.fillText('SZTAB', 0, -6); g.fillText('WATAHY', 0, 10); g.restore();
  // róża wiatrów
  g.save(); g.translate(1480, 420); g.fillStyle = 'rgba(40,30,20,.6)'; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -60); g.lineTo(8, 0); g.lineTo(-8, 0); g.fill(); } g.font = 'bold 16px Georgia'; g.textAlign = 'center'; g.fillText('N', 0, -66); g.restore();
  // cyrkiel
  g.save(); g.translate(1150, 520); g.rotate(-.5); g.strokeStyle = '#6a6a6a'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, 220); g.moveTo(0, 0); g.lineTo(46, 215); g.stroke(); g.fillStyle = '#9a8a5a'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.restore();
  g.fillStyle = 'rgba(40,25,10,.75)'; g.font = 'bold 24px Courier New'; g.fillText('GALICJA ZACHODNIA I KARPATY – 1915', 40, 70);
  return c;
}
function frontLine(prog) {
  const a = [[20.85, 50.25], [20.95, 50.0], [21.02, 49.8], [21.15, 49.66], [21.3, 49.55], [21.6, 49.42], [22.2, 49.25], [22.8, 49.05]];
  const b = [[21.75, 50.6], [22.35, 50.3], [22.75, 50.0], [23.0, 49.8], [23.1, 49.6], [23.2, 49.4], [23.4, 49.2], [23.6, 49.0]];
  return a.map((p, i) => [lerp(p[0], b[i][0], prog), lerp(p[1], b[i][1], prog)]);
}
function drawMenuMap(now) {
  const M = MenuMap; if (!M.on) return; const c = M.cv, g = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = window.innerWidth, H = window.innerHeight; if (c.width !== (W * dpr | 0) || c.height !== (H * dpr | 0)) { c.width = W * dpr | 0; c.height = H * dpr | 0; }
  if (!M.base) M.base = buildMenuMap();
  const t = now / 1000, s = Math.max(W / 1600, H / 1000) * 1.06, ox = (W - 1600 * s) / 2 + Math.sin(t * .05) * 12, oy = (H - 1000 * s) / 2 + Math.cos(t * .04) * 8;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.drawImage(M.base, ox, oy, 1600 * s, 1000 * s);
  g.save(); g.translate(ox, oy); g.scale(s, s);
  const prog = M.pro >= 0 ? clamp((M.pro - 3) / 3, 0, 1) * (M.phase) : 0;
  const fl = frontLine(prog);
  g.strokeStyle = 'rgba(160,30,20,.85)'; g.lineWidth = 4; g.setLineDash([16, 8]); g.lineDashOffset = -t * 10; g.beginPath(); fl.forEach(([lo, la], i) => { const [x, y] = LL(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
  g.fillStyle = 'rgba(160,30,20,.85)'; g.font = 'bold 15px Courier New'; const [fx, fy] = LL(fl[1][0], fl[1][1]); g.fillText(M.pro >= 4 ? 'FRONT' : 'FRONT – 1 V 1915', fx - 210, fy + 40);
  if (M.pro < 0 || M.pro >= 4) { const arrows = [[[21.16, 49.66], [21.55, 49.73]], [[21.5, 49.7], [21.95, 49.68]], [[22.0, 49.65], [22.6, 49.75]], [[21.0, 49.95], [21.6, 50.0]]]; g.strokeStyle = 'rgba(30,30,30,.65)'; g.fillStyle = 'rgba(30,30,30,.65)'; g.lineWidth = 6; arrows.forEach(([a, b]) => { const [x0, y0] = LL(...a), [x1, y1] = LL(...b), an = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 30, x1, y1); g.stroke(); g.beginPath(); g.moveTo(x1 + Math.cos(an) * 14, y1 + Math.sin(an) * 14); g.lineTo(x1 + Math.cos(an + 2.4) * 16, y1 + Math.sin(an + 2.4) * 16); g.lineTo(x1 + Math.cos(an - 2.4) * 16, y1 + Math.sin(an - 2.4) * 16); g.fill(); }); }
  if (M.pro >= 0) { if (Math.random() < .08) { const p = fl[1 + Math.random() * 4 | 0]; const [x, y] = LL(p[0], p[1]); M.flashes.push({ x: x + (Math.random() - .5) * 140, y: y + (Math.random() - .5) * 80, t: 0 }); if (Math.random() < .3) Snd.sfx('arty', .6); } }
  M.flashes = M.flashes.filter(f => (f.t += .016) < .6); M.flashes.forEach(f => { const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 60); gr.addColorStop(0, `rgba(255,220,140,${.8 * (1 - f.t / .6)})`); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, 60, 0, TAU); g.fill(); });
  g.restore();
  // dym z papierosa
  if (Math.random() < .5) M.smoke.push({ x: W * .82 + Math.random() * 6, y: H * .98, vx: (Math.random() - .5) * 6, t: 0, life: 7 + Math.random() * 3, s: 8 + Math.random() * 6 });
  M.smoke = M.smoke.filter(p => (p.t += .016) < p.life);
  for (const p of M.smoke) { const k = p.t / p.life; g.fillStyle = `rgba(230,225,215,${.12 * (1 - k)})`; g.beginPath(); g.arc(p.x + Math.sin(p.t * 1.3 + p.s) * 22 * k + p.vx * p.t, p.y - p.t * 55, p.s * (1 + k * 4), 0, TAU); g.fill(); }
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(10,5,0,${.55 + Math.sin(t * 1.7) * .03})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (M.pro >= 0) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H); }
}

