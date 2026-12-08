/* POSTACIE: sylwetki, portrety – właściciel: Agent POSTACIE */
/* ---------- postać ---------- */
function soldier(g, sx, sy, o) {
  const c = Math.cos(o.dir), s = Math.sin(o.dir), fx = (c - s), fy = (c + s) * .5, flip = fx < 0 ? -1 : 1, back = fy < -.05;
  const sk = '#d9b48f', coat = o.coat || '#666', coat2 = o.coat2 || coat;
  g.save(); g.translate(sx, sy);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 0, o.crawl || o.dead ? 13 : 8, 3.5, 0, 0, TAU); g.fill();
  if (o.dead || o.crawl) {
    const ang = o.dead ? .35 + (o.seed || 0) : Math.atan2(fy, fx);
    g.rotate(o.dead ? ang : Math.atan2(fy * .6, fx)); if (!o.dead && Math.abs(Math.atan2(fy, fx)) > Math.PI / 2) { g.scale(1, -1); }
    const wig = o.crawl && o.moving ? Math.sin(o.phase * 2) * 1.5 : 0;
    g.fillStyle = coat2; g.fillRect(-12, -3 + wig * .5, 7, 3); g.fillRect(-12, 0 - wig * .5, 7, 3);
    g.fillStyle = o.dead ? shade(coat, .75) : coat; g.beginPath(); g.ellipse(0, -2, 8, 4.2, 0, 0, TAU); g.fill();
    g.fillStyle = o.dead ? '#b89a7c' : sk; g.beginPath(); g.arc(10, -2, 3.4, 0, TAU); g.fill();
    hat(g, 10, -3.5, o.head, o, .8);
    if (!o.dead) { g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(2, -4); g.lineTo(18, -5); g.stroke(); }
    g.restore(); return;
  }
  if (o.sit) { g.fillStyle = coat; g.fillRect(-5, -16, 10, 12); g.fillStyle = sk; g.beginPath(); g.arc(0, -19, 3.6, 0, TAU); g.fill(); g.strokeStyle = '#b8a070'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -10); g.lineTo(5, -12); g.stroke(); g.restore(); return; }
  const sw = o.moving ? Math.sin(o.phase) * 3.2 : 0;
  g.scale(flip, 1);
  g.strokeStyle = shade(coat2, .7); g.lineWidth = 3.2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-1.5, -11); g.lineTo(-1.5 + sw, -1); g.moveTo(1.8, -11); g.lineTo(1.8 - sw, -1); g.stroke();
  g.fillStyle = '#2a2016'; g.fillRect(-3 + sw, -2, 4, 2); g.fillRect(.5 - sw, -2, 4, 2);
  g.fillStyle = coat;
  if (o.woman) { g.beginPath(); g.moveTo(-4, -25); g.lineTo(4, -25); g.lineTo(9, -8); g.lineTo(-9, -8); g.closePath(); g.fill(); }
  else { g.beginPath(); g.moveTo(-5, -25); g.lineTo(5, -25); g.lineTo(6.5, -9); g.lineTo(-6, -9); g.closePath(); g.fill(); }
  g.fillStyle = shade(coat, .75); g.fillRect(-5.5, -15, 12, 2);
  if (o.armband) { g.fillStyle = '#eee'; g.fillRect(-6.5, -22, 3, 2); g.fillStyle = '#c22'; g.fillRect(-6.5, -20, 3, 2); }
  if (o.officer) { g.fillStyle = '#9b2a1c'; g.fillRect(-4, -25, 8, 1.6); }
  if (o.pack) { g.fillStyle = shade(coat2, .9); g.fillRect(back ? -4 : -9, -24, 5, 10); }
  // broń
  g.strokeStyle = '#3a2614'; g.lineWidth = 2; g.beginPath();
  if (o.aim) { g.moveTo(-2, -18); g.lineTo(16, -19); } else if (o.staff) { g.moveTo(-3, -9); g.lineTo(6, -32); } else if (o.rifle !== false) { g.moveTo(-4, -8); g.lineTo(5, -30); }
  g.stroke(); if (o.long) { g.strokeStyle = '#3a3a3a'; g.lineWidth = 1.4; g.beginPath(); if (o.aim) { g.moveTo(16, -19); g.lineTo(22, -19.4); } else { g.moveTo(5, -30); g.lineTo(7, -35); } g.stroke(); }
  if (o.staff) { g.save(); g.translate(6, -32); g.rotate(-.3); g.fillStyle = '#8a8a86'; g.fillRect(-1, -1.5, 9, 3.2); g.restore(); }
  g.fillStyle = coat; g.fillRect(3, -24, 3, 9);
  g.fillStyle = sk; g.beginPath(); g.arc(.5, -28.5, 4, 0, TAU); g.fill();
  if (!back) { g.fillStyle = '#2a1a10'; g.fillRect(2.2, -29.5, 1.2, 1.2); if (o.stache) { g.fillRect(1, -26.6, 4, 1.1); } }
  hat(g, .5, -30.5, o.head, o, 1);
  g.restore();
}
/* ---------- czworonóg (pies) ---------- */
function drawDog(g, sx, sy, u, H) {
  const c = Math.cos(u.dir), s = Math.sin(u.dir), flip = (c - s) < 0 ? -1 : 1;
  g.save(); g.translate(sx, sy); g.scale(flip, 1);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 0, 8, 3, 0, 0, TAU); g.fill();
  if (u.dead) { g.rotate(.3); g.fillStyle = shade(H.coat, .75); g.beginPath(); g.ellipse(2, -4, 10, 4.5, 0, 0, TAU); g.fill(); g.fillStyle = shade(H.coat2, .7); g.beginPath(); g.ellipse(-8, -5, 4, 3, 0, 0, TAU); g.fill(); g.restore(); return; }
  const sw = u.moving ? Math.sin((u.phase || 0) * 3) * 2.8 : 0;
  g.strokeStyle = shade(H.coat2, .6); g.lineWidth = 1.8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-4, -1); g.lineTo(-4 + sw, -6); g.moveTo(4, -1); g.lineTo(4 - sw, -6); g.moveTo(-1.5, -1); g.lineTo(-1.5 - sw, -6); g.moveTo(5.5, -1); g.lineTo(5.5 + sw, -6); g.stroke();
  // ogon
  g.fillStyle = shade(H.coat2, .8); g.beginPath(); g.moveTo(-7, -9); g.lineTo(-12, -13 + Math.sin((u.phase || 0) * 2) * 2.2); g.lineTo(-6.5, -11); g.closePath(); g.fill();
  // tułów
  g.fillStyle = H.coat; g.beginPath(); g.ellipse(0, -8, 8, 4.4, 0, 0, TAU); g.fill();
  // łeb + pysk
  g.fillStyle = H.coat; g.beginPath(); g.ellipse(8, -11, 3.4, 3, 0, 0, TAU); g.fill();
  g.fillStyle = shade(H.coat2, .9); g.beginPath(); g.ellipse(11.2, -9.8, 1.9, 1.3, -.2, 0, TAU); g.fill();
  g.fillStyle = '#1a140c'; g.beginPath(); g.arc(12.6, -9.9, .7, 0, TAU); g.fill();
  // uszy – sterczące, owczarek podhalański
  g.fillStyle = H.coat2; g.beginPath(); g.moveTo(6.2, -13); g.lineTo(5, -17.5); g.lineTo(8, -14); g.closePath(); g.fill();
  g.fillStyle = H.coat2; g.beginPath(); g.moveTo(9.4, -13.2); g.lineTo(10.5, -17.6); g.lineTo(11.6, -13.6); g.closePath(); g.fill();
  g.fillStyle = '#1a140c'; g.beginPath(); g.arc(9, -10.6, .55, 0, TAU); g.fill();
  if (u.barking) { g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 11px Georgia'; g.fillText('hau!', 10, -20); }
  g.restore();
}
function hat(g, x, y, kind, o, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  switch (kind) {
    case 'maciejowka': g.fillStyle = '#6a6e5c'; g.fillRect(-4.5, -4, 9, 4.5); g.fillStyle = '#4a4e40'; g.fillRect(-4.5, -.5, 9, 1.3); g.fillStyle = '#2a2a20'; g.fillRect(2.5, .3, 4, 1.2); g.fillStyle = '#ddd'; g.fillRect(2, -3, 1.5, 1.5); break;
    case 'cap': g.fillStyle = '#5a4630'; g.beginPath(); g.ellipse(0, -1, 5, 3.2, 0, Math.PI, 0); g.fill(); g.fillRect(1, -1, 6, 1.4); break;
    case 'hat': g.fillStyle = '#4a4030'; g.beginPath(); g.ellipse(0, 0, 7, 1.8, 0, 0, TAU); g.fill(); g.fillRect(-3.5, -5, 7, 5); g.strokeStyle = '#2d6a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -3); g.lineTo(-7, -8); g.stroke(); break;
    case 'enemy': g.fillStyle = '#5a5e64'; g.fillRect(-4.5, -3.5, 9, 4); g.fillStyle = '#3a3d42'; g.fillRect(-4.5, -.2, 9, 1.2); g.fillStyle = '#222'; g.fillRect(2, .6, 4.5, 1); break;
    case 'officer': g.fillStyle = '#4e5258'; g.beginPath(); g.ellipse(0, -2.5, 6, 2.6, 0, 0, TAU); g.fill(); g.fillStyle = '#8a2418'; g.fillRect(-4, -1.6, 8, 1.6); g.fillStyle = '#111'; g.fillRect(1, 0, 6, 1.2); break;
    case 'goral': g.fillStyle = '#3a2c1c'; g.beginPath(); g.ellipse(0, -1, 6.5, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#2a2014'; g.fillRect(-6.5, -2.5, 13, 2); g.fillStyle = '#8a1f18'; g.fillRect(-1, -5.5, 2, 4.5); g.fillStyle = '#e8d8b0'; g.fillRect(-5.5, -4.5, 2, 2); break;
    case 'chustka': g.fillStyle = o.scarf || '#8a4030'; g.beginPath(); g.moveTo(-6.5, 1); g.lineTo(0, -7.5); g.lineTo(6.5, 1); g.lineTo(3.5, 2); g.lineTo(0, -1.5); g.lineTo(-3.5, 2); g.closePath(); g.fill(); break;
  }
  g.restore();
}
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return `rgb(${((n >> 16) & 255) * f | 0},${((n >> 8) & 255) * f | 0},${(n & 255) * f | 0})`; }

const ENEMY_LOOK = { s: { coat: '#6b7077', coat2: '#55595f', head: 'enemy' }, p: { coat: '#6b7077', coat2: '#55595f', head: 'enemy' }, o: { coat: '#5d6168', coat2: '#4a4e54', head: 'officer', officer: true, rifle: false }, mg: { coat: '#666a70', coat2: '#505459', head: 'enemy' } };

function drawEnemy(g, e, t) {
  const [cx, cy0] = iso(e.x, e.y); const onT = !e.dead && Game.map.O(e.x | 0, e.y | 0) === OT.TOWER; const cy = cy0 - (onT ? 48 : 0);
  if (e.t === 'sl') { g.fillStyle = '#333'; g.fillRect(cx - 6, cy - 48, 12, 8); if (!e.dead) { g.fillStyle = '#ddd'; g.beginPath(); g.arc(cx, cy - 46, 3, 0, TAU); g.fill(); } return; }
  if (e.carried) return;
  const L = ENEMY_LOOK[e.t] || ENEMY_LOOK.s;
  if (e.t === 'mg' && !e.dead) { g.strokeStyle = '#222'; g.lineWidth = 3; const p = iso(e.x + Math.cos(e.dir) * .6, e.y + Math.sin(e.dir) * .6); g.beginPath(); g.moveTo(cx, cy - 6); g.lineTo(p[0], p[1] - 8); g.stroke(); g.fillStyle = '#3a3a36'; g.fillRect(cx - 5, cy - 9, 10, 6); }
  soldier(g, cx, cy, Object.assign({ dir: e.dir, moving: e.path.length > 0 && !e.dead, phase: e.phase * 7, dead: e.dead, seed: (e.idx % 5) * .5, aim: e.state === 'alert' }, L, e.t === 'mg' && !e.dead ? { crawl: false } : {}));
  if (e.dead && e.burned) { g.fillStyle = 'rgba(20,15,10,.6)'; g.beginPath(); g.ellipse(cx, cy, 14, 6, 0, 0, TAU); g.fill(); }
}
function drawUnit(g, u, t) {
  const [cx, cy0] = iso(u.x, u.y), cy = cy0 - (u.onTower ? 48 : 0), H = HEROES[u.hero];
  if (H.animal) {
    drawDog(g, cx, cy, u, H);
    if (u.hidden) { g.fillStyle = 'rgba(80,160,80,.9)'; g.font = '10px Georgia'; g.textAlign = 'center'; g.fillText('ukryty', cx, cy - 16); }
    return;
  }
  const disguised = u.hero === 4 && u.disguised;
  const coat = (u.hero === 4 && !disguised) ? '#4c5e48' : H.coat, coat2 = (u.hero === 4 && !disguised) ? '#3b4a38' : H.coat2;
  soldier(g, cx, cy, { dir: u.dir, coat, coat2, head: H.cap, scarf: disguised ? '#8a4030' : '#45566b', moving: u.moving, phase: u.phase * 1.4, crawl: u.posture === 'crawl', dead: u.dead,
    armband: u.hero !== 4 || !disguised, stache: u.hero !== 2 && u.hero !== 4, pack: u.hero === 1, long: u.hero === 2, staff: u.hero === 3, woman: u.hero === 4,
    rifle: u.hero !== 0 && u.hero !== 3 && u.hero !== 4 });
  if (u.carry) { g.save(); g.translate(cx + 2, cy - 30); g.rotate(.2); g.fillStyle = '#6b7077'; g.fillRect(-12, -4, 22, 7); g.fillStyle = '#c8a888'; g.beginPath(); g.arc(12, -1, 3, 0, TAU); g.fill(); g.restore(); }
  if (u.hidden) { g.fillStyle = 'rgba(80,160,80,.9)'; g.font = '10px Georgia'; g.textAlign = 'center'; g.fillText('ukryty', cx, cy - 16); }
  if (disguised) { g.fillStyle = 'rgba(200,160,90,.9)'; g.font = '10px Georgia'; g.textAlign = 'center'; g.fillText('przebrana', cx, cy - 16); }
}

/* ---------- portrety (stylizowane zdjęcia z epoki) ---------- */
function sepiaFrame(g, W, H) {
  const id = g.getImageData(0, 0, W, H), d = id.data; for (let k = 0; k < d.length; k += 4) { const r = d[k], gg = d[k + 1], b = d[k + 2]; d[k] = Math.min(255, r * .393 + gg * .769 + b * .189); d[k + 1] = Math.min(255, r * .349 + gg * .686 + b * .168); d[k + 2] = Math.min(255, r * .272 + gg * .534 + b * .131); const n = (Math.random() - .5) * 14; d[k] += n; d[k + 1] += n; d[k + 2] += n; }
  g.putImageData(id, 0, 0);
  g.strokeStyle = 'rgba(40,25,10,.5)'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
}
function drawDogPortrait(g, W, H, h) {
  g.save(); g.translate(W / 2, H / 2 + H * .1);
  g.fillStyle = h.coat2; g.beginPath(); g.moveTo(-W * .22, -H * .2); g.lineTo(-W * .3, -H * .46); g.lineTo(-W * .08, -H * .22); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(W * .22, -H * .2); g.lineTo(W * .3, -H * .46); g.lineTo(W * .08, -H * .22); g.closePath(); g.fill();
  g.fillStyle = h.coat; g.beginPath(); g.ellipse(0, 0, W * .28, H * .25, 0, 0, TAU); g.fill();
  g.fillStyle = h.coat2; g.beginPath(); g.ellipse(0, H * .17, W * .13, H * .095, 0, 0, TAU); g.fill();
  g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(-W * .1, -H * .03, W * .028, 0, TAU); g.fill(); g.beginPath(); g.arc(W * .1, -H * .03, W * .028, 0, TAU); g.fill();
  g.fillStyle = '#1a1008'; g.beginPath(); g.arc(0, H * .12, W * .022, 0, TAU); g.fill();
  g.restore();
}
function drawPortrait(cnv, i) {
  const g = cnv.getContext('2d'), W = cnv.width, H = cnv.height, h = HEROES[i];
  const gr = g.createRadialGradient(W / 2, H * .4, 5, W / 2, H / 2, W); gr.addColorStop(0, '#cdb58c'); gr.addColorStop(1, '#5a4a32'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (h.animal) { drawDogPortrait(g, W, H, h); sepiaFrame(g, W, H); return; }
  g.save(); g.scale(W / 64, H / 76);
  g.fillStyle = shade(h.coat, .9); g.beginPath(); g.moveTo(4, 76); g.quadraticCurveTo(8, 52, 32, 50); g.quadraticCurveTo(56, 52, 60, 76); g.fill();
  g.fillStyle = shade(h.coat, .7); g.fillRect(26, 50, 12, 8); g.fillStyle = '#c4a079'; g.fillRect(28, 44, 8, 8);
  g.fillStyle = '#d2ae88'; g.beginPath(); g.ellipse(32, 34, 12, 15, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(90,60,40,.25)'; g.beginPath(); g.ellipse(38, 36, 6, 12, 0, 0, TAU); g.fill();
  g.fillStyle = '#2a1a10'; g.fillRect(25, 32, 4, 2); g.fillRect(35, 32, 4, 2); g.fillRect(24, 28.5, 6, 1.2); g.fillRect(34, 28.5, 6, 1.2);
  g.fillStyle = '#b88a68'; g.fillRect(31, 34, 2, 6);
  if (i === 0) { g.fillStyle = '#3a2416'; g.beginPath(); g.moveTo(24, 42); g.quadraticCurveTo(32, 39, 40, 42); g.quadraticCurveTo(32, 44, 24, 42); g.fill(); }
  if (i === 1) { g.fillStyle = '#4a3220'; g.fillRect(24, 41, 16, 3); g.fillStyle = 'rgba(60,40,25,.5)'; g.fillRect(22, 40, 20, 9); }
  g.fillStyle = '#6a3a2a'; g.fillRect(28, 45, 8, 1.2);
  if (h.cap === 'maciejowka') { g.fillStyle = '#6a6e5c'; g.fillRect(19, 13, 26, 10); g.fillStyle = '#4a4e40'; g.fillRect(19, 21, 26, 3); g.fillStyle = '#2a2a20'; g.beginPath(); g.ellipse(32, 25, 13, 2.6, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8e8e8'; g.beginPath(); g.moveTo(32, 14); g.lineTo(35, 18); g.lineTo(32, 21); g.lineTo(29, 18); g.fill(); }
  if (h.cap === 'cap') { g.fillStyle = '#5a4630'; g.beginPath(); g.ellipse(32, 22, 15, 9, 0, Math.PI, 0); g.fill(); g.fillStyle = '#3a2a1a'; g.beginPath(); g.ellipse(32, 23, 15, 2.5, 0, 0, Math.PI); g.fill(); }
  if (h.cap === 'hat') { g.fillStyle = '#4a4030'; g.beginPath(); g.ellipse(32, 22, 22, 4, 0, 0, TAU); g.fill(); g.fillRect(21, 10, 22, 12); g.strokeStyle = '#2d6a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, 14); g.lineTo(12, 4); g.stroke(); }
  if (h.cap === 'goral') { g.fillStyle = '#3a2c1c'; g.beginPath(); g.ellipse(32, 20, 17, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#2a2014'; g.fillRect(15, 17, 34, 4); g.fillStyle = '#8a1f18'; g.fillRect(30, 8, 4, 10); g.fillStyle = '#e8d8b0'; g.fillRect(16, 14, 5, 5); }
  if (h.cap === 'chustka') { g.fillStyle = '#8a4030'; g.beginPath(); g.moveTo(13, 32); g.lineTo(32, 8); g.lineTo(51, 32); g.lineTo(42, 36); g.lineTo(32, 20); g.lineTo(22, 36); g.closePath(); g.fill(); }
  g.fillStyle = '#eee'; g.fillRect(8, 58, 5, 3); g.fillStyle = '#c22'; g.fillRect(8, 61, 5, 3);
  g.restore();
  sepiaFrame(g, W, H);
}

