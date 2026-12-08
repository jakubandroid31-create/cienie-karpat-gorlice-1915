/* TEREN: kolory, prerender gruntu, minimapa – właściciel: Agent TEREN */
const GCOL = { 0: [93, 107, 53], 1: [107, 85, 54], 2: [138, 118, 82], 3: [52, 88, 102], 4: [122, 92, 56], 5: [88, 80, 70], 6: [122, 98, 68], 7: [70, 56, 38], 8: [111, 106, 90], 9: [62, 76, 40] };
const rgb = (c, f = 1, a = 1) => `rgba(${c[0] * f | 0},${c[1] * f | 0},${c[2] * f | 0},${a})`;

function prepareLevelGfx() {
  R.gs = (Settings.quality === 'high' && !isTouchDev()) ? 1.5 : Settings.quality === 'low' ? .75 : 1;
  renderGround(); R.mini = null;
}
function renderGround() {
  const m = Game.map, gs = R.gs, W = N * 64 + PAD * 2, H = N * 32 + PAD * 2;
  const c = R.ground || (R.ground = document.createElement('canvas')); c.width = W * gs | 0; c.height = H * gs | 0;
  const g = c.getContext('2d'); g.setTransform(gs, 0, 0, gs, 0, 0);
  R.ox = N * HW + PAD; R.oy = PAD;
  const theme = Game.M.theme; g.fillStyle = theme === 'forest' ? '#2c3520' : theme === 'hills' ? '#4f4a3c' : '#3f4826'; g.fillRect(0, 0, W, H);
  g.translate(R.ox, R.oy);
  const dia = (x, y) => { const a = iso(x, y), b = iso(x + 1, y), cc = iso(x + 1, y + 1), d = iso(x, y + 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(cc[0], cc[1]); g.lineTo(d[0], d[1]); g.closePath(); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = m.G(x, y), h = hash(x, y), f = .9 + h * .2;
    let col = GCOL[t]; if (Game.M.theme === 'hills' && t === 0) col = [100, 108, 62];
    dia(x, y); g.fillStyle = rgb(col, f); g.fill(); g.strokeStyle = rgb(col, f * .97); g.lineWidth = 1; g.stroke();
    const [cx, cy] = iso(x + .5, y + .5);
    const r = rng((x * 73856093) ^ (y * 19349663));
    if (t === GT.GRASS || t === GT.FOREST) { g.strokeStyle = rgb(col, 1.25, .7); g.lineWidth = 1; for (let k = 0; k < 5; k++) { const px = cx + (r() - .5) * 40, py = cy + (r() - .5) * 18; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (r() - .5) * 3, py - 3 - r() * 3); g.stroke(); } if (r() < .15) { g.fillStyle = ['#c9b25a', '#b9c0d0', '#c65a4a'][r() * 3 | 0]; g.fillRect(cx + (r() - .5) * 30, cy + (r() - .5) * 12, 1.6, 1.6); } }
    if (t === GT.MUD || t === GT.TRENCH) { g.fillStyle = rgb(col, .78, .6); for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(cx + (r() - .5) * 30, cy + (r() - .5) * 12, 3 + r() * 6, 1.5 + r() * 2.5, 0, 0, TAU); g.fill(); } if (r() < .3) { g.fillStyle = 'rgba(80,100,110,.35)'; g.beginPath(); g.ellipse(cx, cy, 6, 2.5, 0, 0, TAU); g.fill(); } }
    if (t === GT.TRENCH) { g.strokeStyle = 'rgba(40,28,16,.8)'; g.lineWidth = 2; const a = iso(x, y + .2), b = iso(x + 1, y + .2); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = 'rgba(150,120,80,.5)'; const a2 = iso(x, y + .85), b2 = iso(x + 1, y + .85); g.beginPath(); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
    if (t === GT.ROAD) { g.strokeStyle = 'rgba(70,55,35,.35)'; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + (r() - .5) * 30, cy + (r() - .5) * 12); g.lineTo(cx + (r() - .5) * 30, cy + (r() - .5) * 12); g.stroke(); } }
    if (t === GT.ROCKG) { g.fillStyle = 'rgba(60,58,50,.5)'; for (let k = 0; k < 4; k++) g.fillRect(cx + (r() - .5) * 34, cy + (r() - .5) * 14, 2 + r() * 2, 1.5); }
    if (t === GT.WATER) {
      g.strokeStyle = 'rgba(170,200,210,.28)'; g.lineWidth = 1; for (let k = 0; k < 2; k++) { const px = cx + (r() - .5) * 28, py = cy + (r() - .5) * 10; g.beginPath(); g.moveTo(px - 6, py); g.quadraticCurveTo(px - 3, py - 2, px, py); g.quadraticCurveTo(px + 3, py + 2, px + 6, py); g.stroke(); }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nt = m.in(x + dx, y + dy) ? m.G(x + dx, y + dy) : 3; if (nt !== 3 && nt !== 4) { g.strokeStyle = 'rgba(190,170,120,.55)'; g.lineWidth = 2.5; let a, b; if (dx === 1) { a = iso(x + 1, y); b = iso(x + 1, y + 1); } else if (dx === -1) { a = iso(x, y); b = iso(x, y + 1); } else if (dy === 1) { a = iso(x, y + 1); b = iso(x + 1, y + 1); } else { a = iso(x, y); b = iso(x + 1, y); } g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } });
    }
    if (t === GT.BRIDGE || t === GT.FLOOR) {
      g.strokeStyle = t === GT.BRIDGE ? 'rgba(50,34,18,.55)' : 'rgba(60,44,26,.4)'; g.lineWidth = 1;
      for (let k = 1; k < 5; k++) { const a = iso(x + k / 5, y), b = iso(x + k / 5, y + 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      if (t === GT.BRIDGE) [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dy]) => { if (m.in(x + dx, y + dy) && m.G(x + dx, y + dy) === GT.WATER) { g.strokeStyle = '#3a2816'; g.lineWidth = 3; let a, b; if (dy === 1) { a = iso(x, y + .95); b = iso(x + 1, y + .95); } else if (dy === -1) { a = iso(x, y + .05); b = iso(x + 1, y + .05); } else if (dx === 1) { a = iso(x + .95, y); b = iso(x + .95, y + 1); } else { a = iso(x + .05, y); b = iso(x + .05, y + 1); } g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } });
    }
    if (t === GT.RAIL) {
      g.strokeStyle = '#4a3a2a'; g.lineWidth = 2.2; for (let k = 0; k < 4; k++) { const a = iso(x + .12 + k * .25, y + .12), b = iso(x + .12 + k * .25, y + .88); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      g.strokeStyle = '#9aa0a6'; g.lineWidth = 1.6; [.3, .7].forEach(v => { const a = iso(x, y + v), b = iso(x + 1, y + v); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
    }
  }
  // cienie obiektów
  g.fillStyle = 'rgba(10,12,5,.26)';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = m.O(x, y); if (!o) continue; const [cx, cy] = iso(x + .5, y + .5);
    const big = { 1: [24, 10, 14], 2: [26, 11, 12], 9: [26, 11, 12], 12: [26, 11, 12], 7: [18, 8, 16], 10: [20, 8, 8], 8: [16, 7, 4], 11: [18, 7, 6], 5: [12, 5, 3], 6: [12, 5, 4], 3: [10, 4, 3] }[o];
    if (big) { g.beginPath(); g.ellipse(cx + big[2], cy + 4, big[0], big[1], 0, 0, TAU); g.fill(); }
  }
  for (const o of Game.objs) { if (o.kind === 'bridge' || o.kind === 'docs') continue; const [cx, cy] = iso(o.x + o.w / 2, o.y + o.h / 2); g.beginPath(); g.ellipse(cx + 14, cy + 6, 20 * Math.max(o.w, o.h) / 1.4, 9 * Math.max(o.w, o.h) / 1.4, 0, 0, TAU); g.fill(); }
  R.gDirty = false;
}

/* ---------- minimapa ---------- */
function miniBase(cnv, map) {
  const c = document.createElement('canvas'); c.width = cnv.width; c.height = cnv.height; const g = c.getContext('2d'), k = cnv.width / (N * 64);
  g.fillStyle = '#1a1710'; g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = map.O(x, y); let col = GCOL[map.G(x, y)];
    if (o === OT.TREE) col = [40, 64, 30]; else if ([OT.WALL, OT.HUT, OT.CONC].includes(o)) col = [150, 140, 120]; else if (o === OT.WIRE) col = [130, 130, 130]; else if (o === OT.ROCK) col = [120, 116, 100]; else if (o === OT.SAND) col = [180, 160, 110];
    const cx = cnv.width / 2 + (x - y) * 32 * k, cy = (x + y + 1) * 16 * k;
    g.fillStyle = rgb(col); g.beginPath(); g.moveTo(cx, cy - 16 * k - .5); g.lineTo(cx + 32 * k + .5, cy); g.lineTo(cx, cy + 16 * k + .5); g.lineTo(cx - 32 * k - .5, cy); g.fill();
  }
  return c;
}
