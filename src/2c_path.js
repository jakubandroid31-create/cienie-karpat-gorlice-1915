/* BFS I A* – właściciel: Agent POSTACIE */
function bfs(map, sx, sy) {
  const seen = new Uint8Array(N * N), q = [sy * N + sx]; seen[q[0]] = 1;
  while (q.length) { const k = q.pop(), x = k % N, y = (k / N) | 0; for (let d = 0; d < 4; d++) { const nx = x + [1, -1, 0, 0][d], ny = y + [0, 0, 1, -1][d]; if (!map.in(nx, ny)) continue; const nk = ny * N + nx; if (seen[nk]) continue; const o = map.O(nx, ny); if (map.G(nx, ny) === GT.WATER || (BLOCK_MOVE.has(o) && o !== OT.WIRE)) continue; seen[nk] = 1; q.push(nk); } }
  return seen;
}

/* Dostępność pola dla jednostki pływającej (np. Niedźwiedź) – pozwala też na GT.WATER.
   Nie modyfikujemy GMap (plik TEREN) – liczymy to tutaj z tych samych pól mapy. */
function walkSwim(map, x, y) {
  if (!map.in(x, y)) return false;
  const k = y * N + x;
  return !BLOCK_MOVE.has(map.o[k]) && !map.blk.has(k);
}

/* ---- A* ---- */
function findPath(map, sx, sy, tx, ty, loose, swim) {
  sx |= 0; sy |= 0; tx |= 0; ty |= 0;
  const W = swim ? (x, y) => walkSwim(map, x, y) : loose ? (x, y) => map.walkLoose(x, y) : (x, y) => map.walk(x, y);
  if (!W(tx, ty)) { let best = null, bd = 1e9; for (let rr = 1; rr <= 3 && !best; rr++) for (let j = ty - rr; j <= ty + rr; j++) for (let i = tx - rr; i <= tx + rr; i++) if (W(i, j)) { const d = dist(i, j, tx, ty) * 10 + dist(i, j, sx, sy) * .01; if (d < bd) { bd = d; best = [i, j]; } } if (!best) return null; [tx, ty] = best; }
  if (sx === tx && sy === ty) return [];
  const g = new Float32Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), closed = new Uint8Array(N * N);
  const heap = []; const push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (; ;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break;[heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const s = sy * N + sx, t = ty * N + tx; g[s] = 0; push(s, 0);
  const h = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
  let it = 0;
  while (heap.length && it++ < 6000) {
    const [, k] = pop(); if (closed[k]) continue; closed[k] = 1; if (k === t) break;
    const x = k % N, y = (k / N) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!W(nx, ny)) continue;
      if (dx && dy && (!W(x + dx, y) || !W(x, y + dy))) continue;
      const nk = ny * N + nx, ng = g[k] + (dx && dy ? 1.414 : 1);
      if (ng < g[nk]) { g[nk] = ng; from[nk] = k; push(nk, ng + h(nx, ny)); }
    }
  }
  if (from[t] < 0) return null;
  const path = []; let k = t; while (k !== s) { path.push([k % N + .5, ((k / N) | 0) + .5]); k = from[k]; }
  return path.reverse();
}

