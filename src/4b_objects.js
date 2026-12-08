/* OBIEKTY MAPY I CELE MISJI – właściciel: Agent TEREN */
/* ---------- prymitywy ---------- */
function quad(g, pts, fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }
function box(g, x, y, w, d, h, top, lf, rt, z0 = 0, skipL, skipR) {
  const a = iso(x, y), b = iso(x + w, y), c = iso(x + w, y + d), e = iso(x, y + d), up = (p, k) => [p[0], p[1] - k];
  if (!skipL) quad(g, [up(e, z0), up(c, z0), up(c, z0 + h), up(e, z0 + h)], lf);
  if (!skipR) quad(g, [up(c, z0), up(b, z0), up(b, z0 + h), up(c, z0 + h)], rt);
  quad(g, [up(a, z0 + h), up(b, z0 + h), up(c, z0 + h), up(e, z0 + h)], top);
  return { a, b, c, e };
}
function faceLines(g, p1, p2, h, step, col, z0 = 0) { g.strokeStyle = col; g.lineWidth = 1; for (let k = step; k < h; k += step) { g.beginPath(); g.moveTo(p1[0], p1[1] - z0 - k); g.lineTo(p2[0], p2[1] - z0 - k); g.stroke(); } }

function drawObj(g, x, y, o) {
  const m = Game.map, [cx, cy] = iso(x + .5, y + .5), h = hash(x, y), t = performance.now() / 1000;
  switch (o) {
    case OT.TREE: {
      const H = 46 + h * 26, sw = Math.sin(t * 1.2 + h * 9) * 1.2, dark = Game.M.theme === 'forest' ? .85 : 1;
      g.fillStyle = '#4a3420'; g.fillRect(cx - 2, cy - 12, 4, 13);
      for (let k = 0; k < 4; k++) { const yy = cy - 10 - k * (H / 5), wv = 17 - k * 3.6; g.fillStyle = rgb([38 + k * 6, 66 + k * 8, 34 + k * 4], dark); g.beginPath(); g.moveTo(cx - wv + sw * k * .3, yy); g.lineTo(cx + sw * (k + 1) * .5, yy - H / 3.2); g.lineTo(cx + wv + sw * k * .3, yy); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(cx + sw * (k + 1) * .5, yy - H / 3.2); g.lineTo(cx + wv + sw * k * .3, yy); g.lineTo(cx + 2, yy); g.closePath(); g.fill(); }
      break;
    }
    case OT.BUSH: { const r = rng(x * 31 + y * 17); for (let k = 0; k < 5; k++) { g.fillStyle = rgb([52 + k * 6, 78 + k * 7, 38], 1); g.beginPath(); g.arc(cx + (r() - .5) * 24, cy - 4 - r() * 8, 6 + r() * 4, 0, TAU); g.fill(); } break; }
    case OT.WALL: case OT.HUT: case OT.CONC: {
      const W = o === OT.WALL ? ['#8d867a', '#6a6358', '#57514a', 'rgba(40,36,30,.35)'] : o === OT.HUT ? ['#6e5a3a', '#6b4b2c', '#55391f', 'rgba(30,18,8,.45)'] : ['#9a9890', '#77756d', '#605e58', 'rgba(30,30,30,.25)'];
      const sameL = m.in(x, y + 1) && m.O(x, y + 1) === o, sameR = m.in(x + 1, y) && m.O(x + 1, y) === o;
      const H = o === OT.CONC ? 30 : 34; const p = box(g, x, y, 1, 1, H, W[0], W[1], W[2], 0, sameL, sameR);
      if (!sameL) faceLines(g, p.e, p.c, H, o === OT.HUT ? 5 : 8, W[3]); if (!sameR) faceLines(g, p.c, p.b, H, o === OT.HUT ? 5 : 8, W[3]);
      if (o === OT.HUT) { g.fillStyle = 'rgba(150,120,60,.35)'; quad(g, [[p.a[0], p.a[1] - H], [p.b[0], p.b[1] - H], [p.c[0], p.c[1] - H], [p.e[0], p.e[1] - H]], 'rgba(160,130,70,.25)'); }
      break;
    }
    case OT.SAND: { const p = box(g, x + .08, y + .08, .84, .84, 11, '#b8a57a', '#9a875e', '#83724e'); g.strokeStyle = 'rgba(70,55,30,.5)'; g.beginPath(); g.moveTo(p.e[0], p.e[1] - 5.5); g.lineTo(p.c[0], p.c[1] - 5.5); g.lineTo(p.b[0], p.b[1] - 5.5); g.stroke(); break; }
    case OT.CRATE: { const p = box(g, x + .18, y + .18, .64, .64, 17, '#9a7a4a', '#7a5a32', '#664a28'); g.strokeStyle = 'rgba(40,25,10,.6)'; g.beginPath(); g.moveTo(p.e[0], p.e[1]); g.lineTo(p.c[0], p.c[1] - 17); g.moveTo(p.c[0], p.c[1]); g.lineTo(p.b[0], p.b[1] - 17); g.stroke(); break; }
    case OT.WIRE: {
      g.strokeStyle = '#4a3622'; g.lineWidth = 2.2; [[-14, 0], [14, 0]].forEach(([dx]) => { g.beginPath(); g.moveTo(cx + dx - 5, cy + 3); g.lineTo(cx + dx + 5, cy - 14); g.moveTo(cx + dx + 5, cy + 3); g.lineTo(cx + dx - 5, cy - 14); g.stroke(); });
      g.strokeStyle = 'rgba(170,170,165,.85)'; g.lineWidth = .8; const r = rng(x * 7 + y * 13); g.beginPath(); g.moveTo(cx - 22, cy - 6); for (let k = 0; k < 14; k++) g.lineTo(cx - 22 + k * 3.3, cy - 4 - r() * 11); g.stroke(); g.beginPath(); g.moveTo(cx - 20, cy - 12); for (let k = 0; k < 12; k++) g.lineTo(cx - 20 + k * 3.5, cy - 8 - r() * 8); g.stroke();
      break;
    }
    case OT.TOWER: {
      g.strokeStyle = '#4b3520'; g.lineWidth = 3; const H = 44;[[-14, 0], [14, 0], [0, -7], [0, 7]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(cx + dx, cy + dy); g.lineTo(cx + dx * .7, cy + dy * .7 - H); g.stroke(); });
      g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - 14, cy); g.lineTo(cx + 10, cy - H * .6); g.moveTo(cx + 14, cy); g.lineTo(cx - 10, cy - H * .6); g.stroke();
      box(g, x + .15, y + .15, .7, .7, 4, '#7a5a34', '#5a4024', '#4a341c', H);
      g.strokeStyle = '#5a4024'; g.lineWidth = 2; const a = iso(x + .15, y + .85), b = iso(x + .85, y + .85), c = iso(x + .85, y + .15); g.beginPath(); g.moveTo(a[0], a[1] - H - 14); g.lineTo(b[0], b[1] - H - 14); g.lineTo(c[0], c[1] - H - 14); g.stroke();
      break;
    }
    case OT.ROCK: { const r = rng(x * 11 + y * 29); g.fillStyle = '#7d786a'; g.beginPath(); g.moveTo(cx - 18, cy + 2); g.lineTo(cx - 12, cy - 12 - r() * 8); g.lineTo(cx + 2, cy - 18 - r() * 8); g.lineTo(cx + 16, cy - 8); g.lineTo(cx + 18, cy + 3); g.closePath(); g.fill(); g.fillStyle = '#5e5a4f'; g.beginPath(); g.moveTo(cx + 2, cy - 18); g.lineTo(cx + 16, cy - 8); g.lineTo(cx + 18, cy + 3); g.lineTo(cx + 2, cy + 4); g.closePath(); g.fill(); break; }
    case OT.TENT: { const a = iso(x + .1, y + .5), b = iso(x + .9, y + .5), l = iso(x + .1, y + .95), r2 = iso(x + .9, y + .95), l2 = iso(x + .1, y + .05), r3 = iso(x + .9, y + .05); quad(g, [[a[0], a[1] - 24], [b[0], b[1] - 24], r2, l], '#a49a74'); quad(g, [[a[0], a[1] - 24], [b[0], b[1] - 24], r3, l2], '#8a8060'); quad(g, [[b[0], b[1] - 24], r2, r3], '#776e52'); g.fillStyle = '#2a2418'; g.beginPath(); g.moveTo(b[0], b[1] - 16); g.lineTo(b[0] - 4, b[1] + 2); g.lineTo(b[0] + 5, b[1] + 2); g.fill(); break; }
    case OT.LOGS: { for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - k; j++) { const px = cx - 10 + j * 9 + k * 4.5, py = cy - 4 - k * 8; g.fillStyle = '#7a5530'; g.beginPath(); g.ellipse(px, py, 5, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#c9a26a'; g.beginPath(); g.ellipse(px, py, 3.2, 3.2, 0, 0, TAU); g.fill(); } break; }
    case OT.CHURCH: {
      const sameL = m.in(x, y + 1) && m.O(x, y + 1) === o, sameR = m.in(x + 1, y) && m.O(x + 1, y) === o;
      const tower = sameL && sameR; // kafel ze ścianami po obu stronach (środek ściany) = wieża/dzwonnica
      const H = 38; const p = box(g, x, y, 1, 1, H, '#7a5f3c', '#5f482c', '#4a3822', 0, sameL, sameR);
      if (!sameL) faceLines(g, p.e, p.c, H, 6, 'rgba(30,20,10,.4)'); if (!sameR) faceLines(g, p.c, p.b, H, 6, 'rgba(30,20,10,.4)');
      quad(g, [[p.a[0], p.a[1] - H], [p.b[0], p.b[1] - H], [p.c[0], p.c[1] - H], [p.e[0], p.e[1] - H]], '#8a6a46');
      if (tower) { const stx = p.a[0] + (p.c[0] - p.a[0]) / 2, sty = p.a[1] - H + (p.c[1] - p.a[1]) / 2 - 4; g.fillStyle = '#5a4430'; g.beginPath(); g.moveTo(stx - 9, sty); g.lineTo(stx, sty - 34); g.lineTo(stx + 9, sty); g.closePath(); g.fill(); g.strokeStyle = '#2a2015'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(stx, sty - 34); g.lineTo(stx, sty - 42); g.moveTo(stx - 5, sty - 38); g.lineTo(stx + 5, sty - 38); g.stroke(); }
      break;
    }
    case OT.CLIFF: {
      const r = rng(x * 17 + y * 31), H = 40 + r() * 20;
      g.fillStyle = '#817c6e'; g.beginPath(); g.moveTo(cx - 24, cy + 6); g.lineTo(cx - 16, cy - H * .5); g.lineTo(cx - 2, cy - H); g.lineTo(cx + 14, cy - H * .7); g.lineTo(cx + 24, cy - 4); g.lineTo(cx + 20, cy + 8); g.lineTo(cx - 20, cy + 8); g.closePath(); g.fill();
      g.fillStyle = '#5f5b50'; for (let k = 0; k < 4; k++) { g.beginPath(); const sx = cx - 16 + k * 10 + (r() - .5) * 4; g.moveTo(sx, cy - 2); g.lineTo(sx + 4, cy - H * (.3 + r() * .5)); g.lineTo(sx + 8, cy - 2); g.closePath(); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 2, cy - H); g.lineTo(cx - 16, cy - H * .5); g.stroke();
      break;
    }
    case OT.DERRICK: {
      const H = 58; g.strokeStyle = '#4a3a24'; g.lineWidth = 2.6; [[-12, 0], [12, 0]].forEach(([dx]) => { g.beginPath(); g.moveTo(cx + dx, cy + 2); g.lineTo(cx, cy - H); g.stroke(); });
      g.lineWidth = 1.2; for (let k = 1; k < 5; k++) { const yy = cy + 2 - k * (H / 5); const sw = 12 * (1 - k / 5.5); g.beginPath(); g.moveTo(cx - sw, yy); g.lineTo(cx + sw, yy); g.stroke(); g.beginPath(); g.moveTo(cx - sw, yy); g.lineTo(cx + sw, yy - H / 5); g.moveTo(cx + sw, yy); g.lineTo(cx - sw, yy - H / 5); g.stroke(); }
      box(g, x + .3, y + .3, .4, .4, 8, '#5a4428', '#43331d', '#362a17');
      g.fillStyle = '#2a2016'; g.beginPath(); g.ellipse(cx + 16, cy + 4, 9, 4, 0, 0, TAU); g.fill();
      if (Math.random() < .04) Game.fx.push({ k: 'smk', x: x + .5, y: y + .5, z: H + 4, vx: -.1, vy: -.1, vz: 0, t: 0, life: 3, s: 5 });
      break;
    }
    case OT.RUIN: {
      const r = rng(x * 23 + y * 13); box(g, x + .05, y + .05, .5, .9, 14 + r() * 8, '#8d867a', '#6a6358', '#57514a', 0);
      g.fillStyle = 'rgba(30,25,20,.5)'; g.beginPath(); g.ellipse(cx + 8, cy + 2, 14, 6, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(40,36,30,.5)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx - 14 + k * 9, cy - 4 - r() * 6); g.lineTo(cx - 10 + k * 9, cy + 6); g.stroke(); }
      break;
    }
    case OT.HAYSTACK: { const r = rng(x * 9 + y * 41); g.fillStyle = '#c9a84a'; g.beginPath(); g.ellipse(cx, cy - 2, 17, 9, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(cx, cy - 14, 13, 11, 0, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(120,90,30,.4)'; g.lineWidth = 1; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(cx - 12 + k * 4, cy - 20 + r() * 4); g.lineTo(cx - 10 + k * 4, cy - 2); g.stroke(); } break; }
    case OT.WAGON: {
      g.fillStyle = '#5a4126'; g.fillRect(cx - 18, cy - 10, 36, 11); g.fillStyle = '#3e2c18'; g.fillRect(cx - 18, cy - 10, 36, 3);
      g.strokeStyle = '#2a1e10'; g.lineWidth = 2; [cx - 12, cx + 12].forEach(wx => { g.beginPath(); g.arc(wx, cy + 2, 7, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(wx - 5, cy + 2); g.lineTo(wx + 5, cy + 2); g.moveTo(wx, cy - 3); g.lineTo(wx, cy + 7); g.stroke(); });
      g.strokeStyle = '#6a5438'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI + k * (Math.PI / 4); g.moveTo(cx - 14 + k * 7, cy - 10); g.lineTo(cx - 10 + k * 7, cy - 22); } g.stroke();
      break;
    }
    case OT.BIGTREE: {
      const H = 70 + h * 20, sw = Math.sin(t * .8 + h * 7) * 1.4;
      g.fillStyle = '#3a281a'; g.fillRect(cx - 4, cy - 14, 8, 16);
      for (let k = 0; k < 5; k++) { const yy = cy - 12 - k * (H / 6), wv = 24 - k * 4; g.fillStyle = rgb([34 + k * 5, 58 + k * 7, 30 + k * 3], .92); g.beginPath(); g.moveTo(cx - wv + sw * k * .3, yy); g.lineTo(cx + sw * (k + 1) * .4, yy - H / 3); g.lineTo(cx + wv + sw * k * .3, yy); g.closePath(); g.fill(); }
      break;
    }
    case OT.FENCE: {
      const sameL = m.in(x, y + 1) && m.O(x, y + 1) === o, sameR = m.in(x + 1, y) && m.O(x + 1, y) === o;
      g.strokeStyle = '#6a5436'; g.lineWidth = 2.2;
      if (!sameL) { const a = iso(x, y + 1), b = iso(x, y); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 15); g.moveTo(b[0], b[1]); g.lineTo(b[0], b[1] - 15); g.moveTo(a[0], a[1] - 11); g.lineTo(b[0], b[1] - 11); g.stroke(); }
      if (!sameR) { const a = iso(x + 1, y), b = iso(x + 1, y + 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 15); g.moveTo(b[0], b[1]); g.lineTo(b[0], b[1] - 15); g.moveTo(a[0], a[1] - 11); g.lineTo(b[0], b[1] - 11); g.stroke(); }
      break;
    }
    case OT.CROSS: { g.strokeStyle = '#8a7a5a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, cy + 2); g.lineTo(cx, cy - 22); g.moveTo(cx - 7, cy - 15); g.lineTo(cx + 7, cy - 15); g.stroke(); g.fillStyle = 'rgba(10,10,5,.2)'; g.beginPath(); g.ellipse(cx, cy + 2, 6, 2.4, 0, 0, TAU); g.fill(); break; }
    case OT.STUMP: { g.fillStyle = '#6a4e30'; g.beginPath(); g.ellipse(cx, cy - 3, 9, 6, 0, 0, TAU); g.fill(); g.strokeStyle = '#4a3420'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy - 3, 5, 3.2, 0, 0, TAU); g.stroke(); g.fillStyle = '#4a3420'; g.fillRect(cx - 8, cy - 2, 16, 4); break; }
    case OT.BARREL: { g.fillStyle = '#6a4a28'; g.beginPath(); g.ellipse(cx, cy - 7, 7, 8, 0, 0, TAU); g.fill(); g.strokeStyle = '#3a2a16'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(cx, cy - 11, 7, 3, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(cx, cy - 2, 7.3, 3, 0, 0, TAU); g.stroke(); break; }
    case OT.WELL: {
      box(g, x + .22, y + .22, .56, .56, 10, '#8d867a', '#6a6358', '#57514a'); g.strokeStyle = '#4a3a24'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(cx - 9, cy - 10); g.lineTo(cx - 9, cy - 28); g.lineTo(cx + 9, cy - 28); g.lineTo(cx + 9, cy - 10); g.stroke();
      g.beginPath(); g.moveTo(cx - 9, cy - 24); g.lineTo(cx + 9, cy - 20); g.stroke(); g.fillStyle = '#5a4a30'; g.fillRect(cx - 1.5, cy - 24, 3, 14);
      break;
    }
    case OT.SHRINE: {
      box(g, x + .3, y + .35, .4, .3, 16, '#8a7050', '#6a5438', '#564430'); g.fillStyle = '#7a5a30'; const p2 = iso(x + .5, y + .5); g.beginPath(); g.moveTo(p2[0] - 10, p2[1] - 16); g.lineTo(p2[0], p2[1] - 26); g.lineTo(p2[0] + 10, p2[1] - 16); g.closePath(); g.fill();
      g.strokeStyle = '#efe2c0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p2[0], p2[1] - 22); g.lineTo(p2[0], p2[1] - 8); g.moveTo(p2[0] - 5, p2[1] - 17); g.lineTo(p2[0] + 5, p2[1] - 17); g.stroke();
      break;
    }
    case OT.REEDS: { const r = rng(x * 19 + y * 7); g.strokeStyle = '#8a9a4a'; g.lineWidth = 1.4; for (let k = 0; k < 7; k++) { const px = cx + (r() - .5) * 26, sway = Math.sin(t * 1.6 + k + h * 5) * 3; g.beginPath(); g.moveTo(px, cy + 4); g.quadraticCurveTo(px + sway * .5, cy - 10, px + sway, cy - 22 - r() * 6); g.stroke(); } break; }
    case OT.FERN: { const r = rng(x * 13 + y * 37); for (let k = 0; k < 4; k++) { const a = -1.3 + k * .75, px = cx + Math.cos(a) * 10, py = cy - 2 + Math.sin(a) * 4; g.strokeStyle = rgb([44, 84, 40], 1); g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, cy + 2); g.quadraticCurveTo((cx + px) / 2, cy - 14, px, py - 8 - r() * 4); g.stroke(); } break; }
  }
}

function drawObjective(g, o) {
  const t = performance.now() / 1000, X = o.x, Y = o.y;
  if (o.kind === 'bridge') return;
  if (o.destroyed) { const pts = []; for (let k = 0; k < o.w * o.h * 3; k++) { const r = hash(k, X * 7 + Y); pts.push(r); } for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const [cx, cy] = iso(X + i + .5, Y + j + .5); g.fillStyle = '#2a2620'; g.beginPath(); g.ellipse(cx, cy, 24, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#3d362c'; g.fillRect(cx - 10, cy - 6, 8, 5); g.fillRect(cx + 4, cy - 3, 9, 4); g.fillStyle = `rgba(255,${120 + 60 * Math.sin(t * 9 + i)},30,${.5 + .3 * Math.sin(t * 7 + j + i)})`; g.beginPath(); g.ellipse(cx + Math.sin(i * 3) * 6, cy - 6, 4, 8, 0, 0, TAU); g.fill(); } return; }
  switch (o.kind) {
    case 'depot': {
      for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { box(g, X + i + .08, Y + j + .08, .4, .4, 14, '#8a6a3a', '#6a4c26', '#5a3e1e'); box(g, X + i + .52, Y + j + .1, .4, .4, 12, '#5a6340', '#46502f', '#3a4226'); box(g, X + i + .3, Y + j + .52, .42, .42, 20, '#8a6a3a', '#6a4c26', '#5a3e1e'); }
      const [cx, cy] = iso(X + o.w / 2, Y + o.h / 2); g.fillStyle = '#5a5e44'; g.beginPath(); g.moveTo(cx - 30, cy - 18); g.quadraticCurveTo(cx, cy - 44, cx + 30, cy - 18); g.lineTo(cx + 24, cy - 12); g.quadraticCurveTo(cx, cy - 30, cx - 24, cy - 12); g.fill();
      g.fillStyle = '#b8a060'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(cx - 20 + k * 5, cy + 6, 1.8, 6, 0, 0, TAU); g.fill(); }
      break;
    }
    case 'fuel': { for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) for (let k = 0; k < 3; k++) { const [cx, cy] = iso(X + i + .25 + (k % 2) * .5, Y + j + .25 + (k >> 1) * .5); g.fillStyle = '#4a5240'; g.fillRect(cx - 6, cy - 16, 12, 16); g.fillStyle = '#5d6650'; g.beginPath(); g.ellipse(cx, cy - 16, 6, 2.8, 0, 0, TAU); g.fill(); g.fillStyle = '#3a4032'; g.beginPath(); g.ellipse(cx, cy, 6, 2.8, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#2a2e22'; g.beginPath(); g.moveTo(cx - 6, cy - 6); g.lineTo(cx + 6, cy - 6); g.stroke(); } break; }
    case 'radio': {
      const p = box(g, X + .1, Y + .1, o.w - .2, o.h - .2, 22, '#6a7258', '#535a44', '#454b38'); const [cx, cy] = iso(X + o.w / 2, Y + o.h / 2);
      g.strokeStyle = '#3a3a34'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy - 22); g.lineTo(cx, cy - 90); g.stroke(); g.lineWidth = .8; g.beginPath(); g.moveTo(cx, cy - 88); g.lineTo(cx - 34, cy - 6); g.moveTo(cx, cy - 88); g.lineTo(cx + 34, cy - 6); g.moveTo(cx - 12, cy - 80); g.lineTo(cx + 12, cy - 80); g.stroke();
      g.fillStyle = (t * 2 | 0) % 2 ? '#ff4030' : '#601810'; g.beginPath(); g.arc(cx, cy - 91, 2.5, 0, TAU); g.fill();
      g.fillStyle = '#d9cfa0'; g.fillRect(p.c[0] - 10, p.c[1] - 18, 7, 5); break;
    }
    case 'mortar': {
      for (let i = 0; i < o.w; i++) { const [cx, cy] = iso(X + i + .5, Y + .9); g.fillStyle = '#4a4a44'; g.beginPath(); g.ellipse(cx, cy, 12, 5, 0, 0, TAU); g.fill(); g.save(); g.translate(cx, cy - 6); g.rotate(-.7); g.fillStyle = '#3c3e3a'; g.fillRect(-4, -26, 9, 30); g.fillStyle = '#222'; g.beginPath(); g.ellipse(0, -26, 4.5, 2, 0, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#8a6a3a'; g.fillRect(cx + 8, cy - 4, 8, 6); }
      break;
    }
    case 'loco': {
      box(g, X + .05, Y + .15, o.w - .1, .7, 8, '#2a2a28', '#222', '#1a1a18', 4);
      const p = box(g, X + .1, Y + .15, o.w - .2, .7, 30, '#55584f', '#41443c', '#363932', 12);
      faceLines(g, p.e, p.c, 30, 10, 'rgba(0,0,0,.3)', 12);
      for (let k = 0; k < o.w; k++) { const q = iso(X + k + .5, Y + .85); g.fillStyle = '#151515'; g.beginPath(); g.arc(q[0], q[1] - 5, 5, 0, TAU); g.fill(); g.fillStyle = '#8a8a86'; g.beginPath(); g.arc(q[0], q[1] - 5, 2, 0, TAU); g.fill(); }
      const tc = iso(X + o.w * .35, Y + .5); g.fillStyle = '#4a4d45'; g.beginPath(); g.ellipse(tc[0], tc[1] - 44, 13, 7, 0, 0, TAU); g.fill(); g.fillRect(tc[0] - 13, tc[1] - 50, 26, 6); g.strokeStyle = '#222'; g.lineWidth = 3; g.beginPath(); g.moveTo(tc[0], tc[1] - 47); g.lineTo(tc[0] + 22, tc[1] - 36); g.stroke();
      const ch = iso(X + o.w - .8, Y + .5); g.fillStyle = '#2e2e2a'; g.fillRect(ch[0] - 4, ch[1] - 58, 8, 16);
      if (Math.random() < .08) Game.fx.push({ k: 'smk', x: X + o.w - .8, y: Y + .5, z: 60, vx: -.2, vy: -.2, vz: 0, t: 0, life: 3, s: 6 });
      break;
    }
    case 'bunker': {
      const p = box(g, X, Y, o.w, o.h, 30, '#8f8d84', '#73716a', '#5f5d57');
      quad(g, [[p.a[0], p.a[1] - 30], [p.b[0], p.b[1] - 30], [p.c[0], p.c[1] - 30], [p.e[0], p.e[1] - 30]], 'rgba(90,100,60,.55)');
      g.fillStyle = '#111'; const s1 = iso(X + o.w * .3, Y + o.h), s2 = iso(X + o.w * .7, Y + o.h); g.beginPath(); g.moveTo(s1[0], s1[1] - 20); g.lineTo(s2[0], s2[1] - 20); g.lineTo(s2[0], s2[1] - 15); g.lineTo(s1[0], s1[1] - 15); g.fill();
      const d = iso(X + o.w, Y + o.h * .5); g.fillStyle = '#3a3020'; g.beginPath(); g.moveTo(d[0], d[1] - 2); g.lineTo(d[0], d[1] - 18); g.lineTo(d[0] - 8, d[1] - 22); g.lineTo(d[0] - 8, d[1] - 6); g.fill();
      break;
    }
    case 'docs': { const [cx, cy] = iso(X + .5, Y + .5); box(g, X + .2, Y + .25, .6, .5, 10, '#6a4a2a', '#54391f', '#462f19'); g.fillStyle = '#efe6c8'; g.save(); g.translate(cx, cy - 11); g.rotate(.2); g.fillRect(-6, -3, 10, 6); g.restore(); g.fillStyle = '#c9a050'; g.fillRect(cx + 2, cy - 14, 5, 3); break; }
    case 'pris': if (!o.freed) { for (let k = 0; k < (o.label === 'Kurier' ? 1 : 3); k++) { const [cx, cy] = iso(X + .3 + k * .25, Y + .5 + (k % 2) * .2); soldier(g, cx, cy, { dir: 1.2, coat: '#8a7a62', head: 'none', sit: true, phase: t + k }); } } break;
  }
}

