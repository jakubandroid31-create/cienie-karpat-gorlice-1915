/* ==========================================================
   MAPA, GENERATOR TERENU I DEFINICJE MISJI
   ========================================================== */
const N = 44;
const GT = {
  GRASS: 0, MUD: 1, ROAD: 2, WATER: 3, BRIDGE: 4, RAIL: 5, FLOOR: 6, TRENCH: 7, ROCKG: 8, FOREST: 9,
  SHALLOW: 10, MARSH: 11, FIELD: 12, MEADOW: 13, COBBLE: 14, CRATER: 15, SCREE: 16, OILMUD: 17, SAND: 18
};
const OT = {
  NONE: 0, TREE: 1, WALL: 2, SAND: 3, WIRE: 4, BUSH: 5, CRATE: 6, TOWER: 7, ROCK: 8, HUT: 9, TENT: 10, LOGS: 11, CONC: 12,
  // blokują ruch i wzrok
  CHURCH: 13, CLIFF: 14, DERRICK: 15, RUIN: 16, HAYSTACK: 17, WAGON: 18, BIGTREE: 19,
  // blokują ruch, nie blokują wzroku
  FENCE: 20, CROSS: 21, STUMP: 22, BARREL: 23, WELL: 24, SHRINE: 25,
  // przechodnie, ukrywają czołgających się
  REEDS: 26, FERN: 27
};
const BLOCK_MOVE = new Set([1, 2, 3, 4, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25]);
const BLOCK_LOS = new Set([1, 2, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
/** Grunty, po których czołgająca się postać jest niewidoczna (jak w krzakach). */
const HIDE_GROUNDS = new Set([GT.MARSH, GT.FIELD]);
/** Obiekty, w których czołgająca się postać jest niewidoczna. */
const HIDE_OBJS = new Set([OT.BUSH, OT.REEDS, OT.FERN]);
/** Grunty spowalniające ruch (mnożnik prędkości). */
const SLOW_GROUNDS = { [GT.SHALLOW]: .6, [GT.MARSH]: .55 };
/** true, gdy postać czołgająca się na polu (x,y) jest ukryta przed wrogami. */
function tileHides(map, x, y) { if (!map.in(x, y)) return false; return HIDE_OBJS.has(map.O(x, y)) || HIDE_GROUNDS.has(map.G(x, y)); }
/** Mnożnik prędkości ruchu na polu (x,y); 1 domyślnie. */
function tileSpeed(map, x, y) { if (!map.in(x, y)) return 1; return SLOW_GROUNDS[map.G(x, y)] || 1; }
/** Pogoda misji: multiplery dla POSTACIE (zasięg wzroku wrogów, hałas kroków) i flaga wizualna wiatru. TEREN renderuje efekt, POSTACIE stosuje multiplery. */
const WEATHER = {
  clear: { visMul: 1, noiseMul: 1, wind: false, name: 'bez opadów' },
  rain: { visMul: .85, noiseMul: .7, wind: false, name: 'deszcz' },
  fog: { visMul: .8, noiseMul: .9, wind: false, name: 'mgła' },
  wind: { visMul: 1, noiseMul: 1, wind: true, name: 'wiatr' }
};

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
    border(o, th = 1) { for (let i = 0; i < N; i++) for (let t = 0; t < th; t++) { [[i, t], [i, N - 1 - t], [t, i], [N - 1 - t, i]].forEach(([x, y]) => { if (m.G(x, y) !== GT.WATER && m.G(x, y) !== GT.ROAD && m.G(x, y) !== GT.RAIL && m.G(x, y) !== GT.BRIDGE) B.put(x, y, o); }); } },

    /* ---- nowe elementy terenu (Agent TEREN) ---- */
    field(x, y, w, h) { B.rect(x, y, w, h, GT.FIELD); B.rectO(x, y, w, h, 0); B.rect(x, y, w, 1, GT.MUD); B.rect(x, y + h - 1, w, 1, GT.MUD); B.rect(x, y, 1, h, GT.MUD); B.rect(x + w - 1, y, 1, h, GT.MUD); },
    orchard(x, y, w, h) { for (let j = y + 1; j < y + h - 1; j += 2) for (let i = x + 1; i < x + w - 1; i += 2) { if (m.in(i, j) && m.G(i, j) !== GT.WATER) { B.set(i, j, GT.MEADOW); B.put(i, j, r() < .15 ? OT.STUMP : OT.TREE); } } },
    marsh(x, y, w, h) { B.rect(x, y, w, h, GT.MARSH); B.rectO(x, y, w, h, 0); B.scatter(OT.REEDS, .22, [x, y, w, h], [GT.MARSH]); },
    village(x, y, w, h, n = 4) {
      const cx = x + (w >> 1), cy = y + (h >> 1);
      B.rect(x, y, w, h, GT.COBBLE);
      if (m.in(cx, cy)) B.put(cx, cy, OT.WELL);
      for (let k = 0; k < n; k++) {
        const hx = x + 1 + Math.floor(r() * Math.max(1, w - 5)), hy = y + 1 + Math.floor(r() * Math.max(1, h - 4));
        if (!m.in(hx, hy) || !m.in(hx + 3, hy + 2) || (Math.abs(hx - cx) < 2 && Math.abs(hy - cy) < 2)) continue;
        const dw = 2 + (r() < .4 ? 1 : 0), dh = 2 + (r() < .4 ? 1 : 0), doorW = r() < .5 ? 0 : dw - 1;
        const dside = r() < .5 ? [doorW, dh] : [doorW, -1];
        B.building(hx, hy, dw, dh, OT.HUT, [[doorW, Math.floor(dh / 2)]]);
        if (r() < .6) {
          const fx = hx - 1, fy = hy - 1, fw = dw + 2, fh = dh + 2;
          for (let j = fy; j < fy + fh; j++) for (let i = fx; i < fx + fw; i++) if (i === fx || j === fy || i === fx + fw - 1 || j === fy + fh - 1) B.put(i, j, OT.FENCE);
          if (m.in(hx + dside[0], hy + dside[1])) B.put(hx + dside[0], hy + dside[1], 0);
        }
      }
      if (r() < .85 && m.in(cx + 2, cy)) B.put(cx + 2, cy, OT.SHRINE);
    },
    church(x, y) {
      B.building(x, y, 3, 4, OT.CHURCH, [[1, 3]]);
      B.cemetery(x + 4, y, 8, 7);
    },
    cemetery(x, y, w, h) {
      B.rect(x, y, w, h, GT.MEADOW); B.rectO(x, y, w, h, 0);
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i === x || j === y || i === x + w - 1 || j === y + h - 1) B.put(i, j, OT.FENCE);
      B.clear(x + (w >> 1), y, 1, 1);
      let n = Math.max(3, ((w - 2) * (h - 2) / 3) | 0);
      for (let k = 0; k < n; k++) { const i = x + 1 + Math.floor(r() * (w - 2)), j = y + 1 + Math.floor(r() * (h - 2)); if (m.in(i, j) && m.O(i, j) === 0) B.put(i, j, OT.CROSS); }
    },
    oilfield(x, y, w, h, n = 3) {
      B.rect(x, y, w, h, GT.OILMUD); B.rectO(x, y, w, h, 0);
      for (let k = 0; k < n; k++) { const i = x + Math.floor(r() * w), j = y + Math.floor(r() * h); if (!m.in(i, j)) continue; B.put(i, j, OT.DERRICK); for (let b = 0; b < 2; b++) { const bi = i + (Math.floor(r() * 3) - 1), bj = j + (Math.floor(r() * 3) - 1); if (m.in(bi, bj) && m.O(bi, bj) === 0 && (bi !== i || bj !== j)) B.put(bi, bj, OT.BARREL); } }
    },
    craters(x, y, w, h, n = 10) { B.blobs(GT.CRATER, n, 1, 2.2, [x, y, w, h]); },
    ruins(x, y, w, h) {
      for (let k = 0; k < Math.max(2, ((w * h) / 20) | 0); k++) { const i = x + Math.floor(r() * Math.max(1, w - 2)), j = y + Math.floor(r() * Math.max(1, h - 2)); if (!m.in(i, j)) continue; const rw = 2 + Math.floor(r() * 2), rh = 2 + Math.floor(r() * 2); for (let jj = j; jj < j + rh; jj++) for (let ii = i; ii < i + rw; ii++) { if (!m.in(ii, jj)) continue; B.set(ii, jj, GT.CRATER); if (r() < .55) B.put(ii, jj, OT.RUIN); } }
    },
    cliffs(pts, th = 1) { for (let k = 0; k < pts.length - 1; k++) B.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y) => { for (let t = 0; t < th; t++) { B.put(x, y + t, OT.CLIFF); B.set(x, y + t, GT.SCREE); } }); },
    ridge(x, y, w, h) {
      B.rect(x, y, w, h, GT.SCREE); B.rectO(x, y, w, h, 0);
      B.cliffs([[x, y], [x + w - 1, y]], 1); B.cliffs([[x, y + h - 1], [x + w - 1, y + h - 1]], 1);
      B.cluster(OT.ROCK, Math.max(2, (w * h / 30) | 0), 4, [x, y, w, h]);
    },
    ford(x, y, w, h) { B.rect(x, y, w, h, GT.SHALLOW); B.rectO(x, y, w, h, 0); },
    riverBanks() {
      for (let y2 = 0; y2 < N; y2++) for (let x2 = 0; x2 < N; x2++) {
        if (m.G(x2, y2) !== GT.WATER) continue;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          const nx = x2 + dx, ny = y2 + dy; if (!m.in(nx, ny)) return;
          const ng = m.G(nx, ny); if (ng === GT.WATER || ng === GT.BRIDGE) return;
          if (r() < .55) B.set(nx, ny, GT.SAND); if (m.O(nx, ny) === 0 && r() < .18) B.put(nx, ny, OT.REEDS);
        });
      }
    },
    trenchLine(pts, enemySide = 1) {
      for (let k = 0; k < pts.length - 1; k++) {
        B.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], (x, y, i) => {
          if (m.in(x, y) && m.G(x, y) !== GT.WATER) { B.set(x, y, GT.TRENCH); B.put(x, y, 0); }
          const dx = (k + 1 < pts.length) ? Math.sign((pts[k + 1][1] - pts[k][1])) : 0, dy = (k + 1 < pts.length) ? Math.sign((pts[k + 1][0] - pts[k][0])) : 0;
          const sx = x + dy * enemySide, sy = y - dx * enemySide;
          if (m.in(sx, sy) && m.O(sx, sy) === 0 && r() < .8) B.put(sx, sy, OT.SAND);
        });
      }
    },
    forestDense(x, y, w, h) {
      B.rect(x, y, w, h, GT.FOREST); B.scatter(OT.TREE, .5, [x, y, w, h], [GT.FOREST]); B.scatter(OT.FERN, .18, [x, y, w, h], [GT.FOREST]);
      B.cluster(OT.BIGTREE, Math.max(1, (w * h / 60) | 0), 2, [x, y, w, h]);
    },
    clearing(x, y, rad) { for (let j = y - rad; j <= y + rad; j++) for (let i = x - rad; i <= x + rad; i++) if (m.in(i, j) && dist(i, j, x, y) <= rad) { B.set(i, j, GT.MEADOW); B.put(i, j, 0); } }
  };
  return B;
}

/* ---- Budowa mapy misji ---- */
function buildMission(idx) {
  const M = MISSIONS[idx], map = new GMap(), r = rng(M.seed), B = mkBuilder(map, r);
  M.build(B);
  // Strefy, które muszą być czyste
  const KEEP_NEAR = new Set([OT.TOWER, OT.WALL, OT.HUT, OT.CONC, OT.WIRE, OT.SAND, OT.CHURCH, OT.CLIFF, OT.DERRICK, OT.RUIN, OT.FENCE, OT.WELL, OT.SHRINE, OT.WAGON, OT.HAYSTACK, OT.CROSS]);
  const clearAround = (x, y, rr) => { for (let j = y - rr; j <= y + rr; j++) for (let i = x - rr; i <= x + rr; i++) if (map.in(i, j) && !KEEP_NEAR.has(map.O(i, j))) B.put(i, j, 0); };
  M.start.forEach(([x, y]) => { clearAround(x, y, 1); if (map.G(x, y) === GT.WATER) B.set(x, y, GT.MUD); });
  B.clear(M.evac[0], M.evac[1], M.evac[2], M.evac[3]); for (let j = M.evac[1]; j < M.evac[1] + M.evac[3]; j++) for (let i = M.evac[0]; i < M.evac[0] + M.evac[2]; i++) if (map.G(i, j) === GT.WATER) B.set(i, j, GT.MUD);
  const CLUTTER = [OT.TREE, OT.ROCK, OT.BUSH, OT.LOGS, OT.CRATE, OT.TENT, OT.BIGTREE, OT.STUMP, OT.REEDS, OT.FERN, OT.HAYSTACK, OT.WAGON, OT.BARREL];
  M.objs.forEach(o => { for (let j = o.y - 1; j <= o.y + o.h; j++) for (let i = o.x - 1; i <= o.x + o.w; i++) { if (!map.in(i, j)) continue; const inside = i >= o.x && i < o.x + o.w && j >= o.y && j < o.y + o.h; const ob = map.O(i, j); if (inside || CLUTTER.includes(ob)) B.put(i, j, 0); } });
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
      B.line(best % N, (best / N) | 0, tx, ty, (x, y) => { if (!map.in(x, y)) return; const ob = map.O(x, y); if ([OT.TREE, OT.ROCK, OT.BUSH, OT.LOGS, OT.CRATE, OT.TENT, OT.SAND, OT.BIGTREE, OT.STUMP, OT.REEDS, OT.FERN, OT.HAYSTACK, OT.WAGON, OT.BARREL, OT.FENCE].includes(ob)) B.put(x, y, 0); if (map.G(x, y) === GT.WATER) B.set(x, y, GT.MUD); });
    }
  };
  const tgts = [[M.evac[0] + 1, M.evac[1] + 1], ...M.start.slice(1)];
  M.objs.forEach(o => tgts.push([o.x + (o.w >> 1), o.y + o.h]));
  M.enemies.forEach(e => tgts.push(e.path ? e.path[0] : [e.x, e.y]));
  tgts.forEach(([x, y]) => ensure(x, y));
  return map;
}
