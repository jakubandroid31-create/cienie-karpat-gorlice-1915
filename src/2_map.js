/* ==========================================================
   MAPA, GENERATOR TERENU I DEFINICJE MISJI
   ========================================================== */
const N = 44;
const GT = { GRASS: 0, MUD: 1, ROAD: 2, WATER: 3, BRIDGE: 4, RAIL: 5, FLOOR: 6, TRENCH: 7, ROCKG: 8, FOREST: 9 };
const OT = { NONE: 0, TREE: 1, WALL: 2, SAND: 3, WIRE: 4, BUSH: 5, CRATE: 6, TOWER: 7, ROCK: 8, HUT: 9, TENT: 10, LOGS: 11, CONC: 12 };
const BLOCK_MOVE = new Set([1, 2, 3, 4, 6, 8, 9, 10, 11, 12]);
const BLOCK_LOS = new Set([1, 2, 8, 9, 10, 11, 12]);

class GMap {
  constructor() { this.g = new Uint8Array(N * N); this.o = new Uint8Array(N * N); this.mines = new Set(); this.blk = new Set(); }
  in(x, y) { return x >= 0 && y >= 0 && x < N && y < N; }
  G(x, y) { return this.g[y * N + x]; }
  O(x, y) { return this.o[y * N + x]; }
  walk(x, y) { if (!this.in(x, y)) return false; const k = y * N + x; return this.g[k] !== GT.WATER && !BLOCK_MOVE.has(this.o[k]) && !this.blk.has(k); }
  walkLoose(x, y) { if (!this.in(x, y)) return false; const k = y * N + x; const o = this.o[k]; return (this.g[k] !== GT.WATER) && (!BLOCK_MOVE.has(o) || o === OT.WIRE) && !this.blk.has(k); }
  seeThrough(x, y) { if (!this.in(x, y)) return false; return !BLOCK_LOS.has(this.o[y * N + x]); }
}

function mkBuilder(m, r) {
  const B = {
    m, r,
    set(x, y, g) { if (m.in(x, y)) m.g[y * N + x] = g; },
    put(x, y, o) { if (m.in(x, y)) m.o[y * N + x] = o; },
    rect(x, y, w, h, g) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) B.set(i, j, g); },
    rectO(x, y, w, h, o) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) B.put(i, j, o); },
    clear(x, y, w = 1, h = 1) { B.rectO(x, y, w, h, 0); },
    line(x0, y0, x1, y1, fn) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) fn(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), k); },
    road(pts, w = 2, g = GT.ROAD) { for (let k = 0; k < pts.length - 1; k++) B.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y) => { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) { if (m.in(x + a, y + b) && m.G(x + a, y + b) !== GT.WATER && m.G(x + a, y + b) !== GT.BRIDGE) B.set(x + a, y + b, g); B.put(x + a, y + b, 0); } }); },
    river(pts, w = 2) { for (let k = 0; k < pts.length - 1; k++) B.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y) => { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) { B.set(x + a, y + b, GT.WATER); B.put(x + a, y + b, 0); } }); },
    bridge(x, y, w, h) { B.rect(x, y, w, h, GT.BRIDGE); B.clear(x, y, w, h); },
    building(x, y, w, h, o = OT.WALL, doors = []) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { B.set(i, j, GT.FLOOR); B.put(i, j, (i === x || j === y || i === x + w - 1 || j === y + h - 1) ? o : 0); }
      doors.forEach(([dx, dy]) => B.put(x + dx, y + dy, 0));
    },
    wire(x0, y0, x1, y1, gaps = []) { B.line(x0, y0, x1, y1, (x, y, k) => { if (!gaps.includes(k)) B.put(x, y, OT.WIRE); }); },
    sand(x0, y0, x1, y1, gaps = []) { B.line(x0, y0, x1, y1, (x, y, k) => { if (!gaps.includes(k)) B.put(x, y, OT.SAND); }); },
    blobs(g, count, rmin = 1, rmax = 3, area = [0, 0, N, N]) { for (let k = 0; k < count; k++) { const cx = area[0] + r() * area[2], cy = area[1] + r() * area[3], rr = rmin + r() * (rmax - rmin); for (let j = Math.floor(cy - rr); j <= cy + rr; j++) for (let i = Math.floor(cx - rr); i <= cx + rr; i++) if (dist(i, j, cx, cy) <= rr + r() * .6 && m.in(i, j) && m.G(i, j) === GT.GRASS) B.set(i, j, g); } },
    scatter(o, dens, area = [0, 0, N, N], grounds = [GT.GRASS, GT.MUD, GT.FOREST, GT.ROCKG]) { for (let j = area[1]; j < area[1] + area[3]; j++) for (let i = area[0]; i < area[0] + area[2]; i++) if (m.in(i, j) && m.O(i, j) === 0 && grounds.includes(m.G(i, j)) && r() < dens) B.put(i, j, o); },
    cluster(o, count, size, area = [0, 0, N, N]) { for (let k = 0; k < count; k++) { let x = area[0] + Math.floor(r() * area[2]), y = area[1] + Math.floor(r() * area[3]); for (let s = 0; s < size; s++) { if (m.in(x, y) && m.O(x, y) === 0 && m.G(x, y) !== GT.WATER && m.G(x, y) !== GT.ROAD && m.G(x, y) !== GT.BRIDGE && m.G(x, y) !== GT.RAIL && m.G(x, y) !== GT.FLOOR) B.put(x, y, o); x += Math.floor(r() * 3) - 1; y += Math.floor(r() * 3) - 1; } } },
    border(o, th = 1) { for (let i = 0; i < N; i++) for (let t = 0; t < th; t++) { [[i, t], [i, N - 1 - t], [t, i], [N - 1 - t, i]].forEach(([x, y]) => { if (m.G(x, y) !== GT.WATER && m.G(x, y) !== GT.ROAD && m.G(x, y) !== GT.RAIL && m.G(x, y) !== GT.BRIDGE) B.put(x, y, o); }); } }
  };
  return B;
}

/* ---- Budowa mapy misji ---- */
function buildMission(idx) {
  const M = MISSIONS[idx], map = new GMap(), r = rng(M.seed), B = mkBuilder(map, r);
  M.build(B);
  // Strefy, które muszą być czyste
  const clearAround = (x, y, rr) => { for (let j = y - rr; j <= y + rr; j++) for (let i = x - rr; i <= x + rr; i++) if (map.in(i, j) && map.O(i, j) !== OT.TOWER && map.O(i, j) !== OT.WALL && map.O(i, j) !== OT.HUT && map.O(i, j) !== OT.CONC && map.O(i, j) !== OT.WIRE && map.O(i, j) !== OT.SAND) B.put(i, j, 0); };
  M.start.forEach(([x, y]) => { clearAround(x, y, 1); if (map.G(x, y) === GT.WATER) B.set(x, y, GT.MUD); });
  B.clear(M.evac[0], M.evac[1], M.evac[2], M.evac[3]); for (let j = M.evac[1]; j < M.evac[1] + M.evac[3]; j++) for (let i = M.evac[0]; i < M.evac[0] + M.evac[2]; i++) if (map.G(i, j) === GT.WATER) B.set(i, j, GT.MUD);
  M.objs.forEach(o => { for (let j = o.y - 1; j <= o.y + o.h; j++) for (let i = o.x - 1; i <= o.x + o.w; i++) { if (!map.in(i, j)) continue; const inside = i >= o.x && i < o.x + o.w && j >= o.y && j < o.y + o.h; const ob = map.O(i, j); if (inside || [OT.TREE, OT.ROCK, OT.BUSH, OT.LOGS, OT.CRATE, OT.TENT].includes(ob)) B.put(i, j, 0); } });
  M.enemies.forEach(e => { if (e.path) e.path.forEach(([x, y]) => { if (map.O(x, y) !== OT.TOWER) B.put(x, y, 0); if (map.G(x, y) === GT.WATER) B.set(x, y, GT.MUD); }); else if (map.O(e.x, e.y) !== OT.TOWER) B.put(e.x, e.y, 0); });
  (M.mines || []).forEach(([x, y]) => { B.put(x, y, 0); map.mines.add(y * N + x); });
  // Gwarancja przejścia: BFS z punktu startu, wybijanie korytarzy
  const ensure = (tx, ty) => {
    for (let pass = 0; pass < 3; pass++) {
      const seen = bfs(map, M.start[0][0], M.start[0][1]);
      let ok = false; for (let j = ty - 1; j <= ty + 1; j++) for (let i = tx - 1; i <= tx + 1; i++) if (map.in(i, j) && seen[j * N + i]) ok = true;
      if (ok) return;
      let best = null, bd = 1e9; for (let k = 0; k < N * N; k++) if (seen[k]) { const d = dist(k % N, (k / N) | 0, tx, ty); if (d < bd) { bd = d; best = k; } }
      if (best === null) return;
      B.line(best % N, (best / N) | 0, tx, ty, (x, y) => { if (!map.in(x, y)) return; const ob = map.O(x, y); if ([OT.TREE, OT.ROCK, OT.BUSH, OT.LOGS, OT.CRATE, OT.TENT, OT.SAND].includes(ob)) B.put(x, y, 0); if (map.G(x, y) === GT.WATER) B.set(x, y, GT.MUD); });
    }
  };
  const tgts = [[M.evac[0] + 1, M.evac[1] + 1], ...M.start.slice(1)];
  M.objs.forEach(o => tgts.push([o.x + (o.w >> 1), o.y + o.h]));
  M.enemies.forEach(e => tgts.push(e.path ? e.path[0] : [e.x, e.y]));
  tgts.forEach(([x, y]) => ensure(x, y));
  return map;
}
