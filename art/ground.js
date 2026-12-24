// The ground: grass, roads, cobbles, water, crops and floorboards, painted pixel by pixel so nothing looks like a repeated tile.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const hash = (x, y, s = 0) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 11, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise from 0 to 1. `cell` is the size of a lump, in pixels */
export function noise(x, y, cell, s = 0) {
  const X = x / cell, Y = y / cell, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
export const pick = (list, v, x, y) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length + BAYER[(y & 3) * 4 + (x & 3)] - 0.5)))];
export const P = (...list) => list.map(hex);
// Lots of close shades: the detail comes from texture, and never from outlines
const GRASS = P('#4c9440', '#58a345', '#64b04a', '#70bc4e', '#7dc854', '#8cd35c', '#a0df6c'), ROAD = P('#a97c48', '#bd8f56', '#cda267', '#dab47a', '#e6c58d', '#f0d6a4');
const STONE = P('#6f6a86', '#837e99', '#9792aa', '#aba6bb', '#c0bccc', '#d6d3de'), WARM = P('#7d6c66', '#94807a', '#aa958a', '#bfab9d', '#d3c1b1', '#e4d6c6'), GAP = hex('#4d4863');
const ROCK = P('#4a3a3e', '#6b5450', '#8c7166', '#ad917c', '#cdb497', '#e8d5b6', '#fbf0d8');
const WATER = P('#2468ad', '#2b76bb', '#3585c9', '#4195d5', '#50a5df', '#66b7e8'), SOIL = P('#8a5f3a', '#9c6e44', '#ad7d50');
const seg = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };

/** Which irregular stone a pixel belongs to: { id, edge (0 at a gap), lx, ly (where it is on the stone, -1 to 1) } */
function stoneAt(x, y, size, s = 0, squash = 1) {
  const X = x / size, Y = y * squash / size, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9, id = 0, lx = 0, ly = 0;
  for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const cx = i + p + 0.15 + hash(i + p, j + q, s) * 0.7, cy = j + q + 0.15 + hash(i + p, j + q, s + 1) * 0.7, d = Math.hypot(X - cx, Y - cy); if (d < a) { b = a; a = d; id = hash(i + p, j + q, s + 2); lx = X - cx; ly = Y - cy; } else if (d < b) b = d; }
  return { id, edge: b - a, lx, ly };
}
/** An uneven paving stone, lit from the top left, with the odd warmer one */
function cobble(x, y) {
  const c = stoneAt(x, y, 9.5, 21, 1.25); if (c.edge < 0.13) return GAP; const set = c.id > 0.82 ? WARM : STONE, v = 2.2 + (c.id * 7 % 1) * 1.3 - (c.lx + c.ly * 1.2) * 2.3 + (hash(x, y, 4) - 0.5) * 0.9 - (c.edge < 0.24 ? 0.8 : 0);
  return set[Math.max(0, Math.min(5, Math.round(v)))];
}
/** Broken rock, for banks and cliffs */
export function rock(x, y, dark = 0) {
  const c = stoneAt(x, y, 8, 31, 0.85); if (c.edge < 0.09) return ROCK[0]; const v = 3.3 + (c.id - 0.5) * 1.6 - (c.lx * 1.4 + c.ly * 2.4) * 2 + (hash(x >> 1, y, 6) - 0.5) * 1.5 - (c.edge < 0.2 ? 1.1 : 0) - dark;
  return ROCK[Math.max(0, Math.min(6, Math.round(v)))];
}
/** Grass is a mottle of many close greens, with short strokes in it */
export function grass(x, y, dark = 0) {
  const v = noise(x, y, 52, 9) * 2.6 + noise(x + y * 0.4, y, 7, 10) * 2.1 + noise(x - y * 0.5, y, 3, 11) * 1.7 + hash(x >> 1, y, 12) * 1.25 - 0.95 - dark, k = Math.max(0, Math.min(6, Math.floor(v)));
  return GRASS[k];
}
export const dirt = (x, y, dark = 0) => { const c = stoneAt(x, y, 6.5, 41, 1.3), v = 1.5 + noise(x, y, 19, 5) * 1.7 + (hash(x, y, 7) - 0.5) * 1.3 + (c.id > 0.7 && c.edge > 0.16 ? 0.9 - (c.lx + c.ly) * 1.8 : 0) - (c.id > 0.7 && c.edge < 0.16 ? 0.7 : 0) - dark; return ROAD[Math.max(0, Math.min(5, Math.round(v)))]; };
/**
 * Paints an outdoor place. m: { w, h (tiles), roads: [{ path, width }], cobbles: [ellipse], ponds: [ellipse], streams: [{ path, width }], crops: [[x, y, w, h]] },
 * all in tiles. An ellipse is [x, y, rx, ry].
 */
export function paintGround(m) {
  const W = m.w * 16, H = m.h * 16, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), img = g.createImageData(W, H), d = img.data;
  const px = (l) => l.map((r) => ({ ...r, path: r.path.map(([x, y]) => [x * 16, y * 16]), width: r.width * 8 })), roads = px(m.roads ?? []), streams = px(m.streams ?? []);
  const oval = ([x, y, rx, ry], X, Y) => Math.hypot((X - x * 16) / (rx * 16), (Y - y * 16) / (ry * 16)), water = new Uint8Array(W * H);
  const near = (list, X, Y) => { let best = 99; for (const r of list) for (let i = 1; i < r.path.length; i++) best = Math.min(best, seg(X, Y, r.path[i - 1], r.path[i]) - r.width); return best; };
  // Cliffs are lines with high ground above them. Each has a rocky face, `tall` pixels high
  const cliffs = (m.cliffs ?? []).map((q) => ({ ...q, path: q.path.map(([x, y]) => [x * 16, y * 16]) })), lip = (q, x) => { for (let i = 1; i < q.path.length; i++) { const [a, b] = [q.path[i - 1], q.path[i]]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) + (noise(x, 5, 23, 14) - 0.5) * 12 + (noise(x, 9, 5, 15) - 0.5) * 4; } return null; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wob = (noise(x, y, 11, 2) - 0.5) * 9 + (noise(x, y, 4, 3) - 0.5) * 5; let col;
    const pond = Math.min(9, ...(m.ponds ?? []).map((o) => oval(o, x, y))), brook = near(streams, x, y) + wob * 0.6, cob = Math.min(9, ...(m.cobbles ?? []).map((o) => oval(o, x, y) + wob * 0.0035)), road = near(roads, x, y) + wob;
    let face = null; for (const q of cliffs) { const top = lip(q, x); if (top !== null && y >= top && y < top + q.tall + 7) face = (y - top) / q.tall; }
    if (pond < 1 || brook < 0) {
      water[y * W + x] = 1; const deep = pond < 1 ? (1 - pond) * 2.2 : -brook / 16, ripple = noise(x * 0.7, y * 2.6, 6, 4); col = pick(WATER, 1.02 - Math.min(0.85, deep) + (ripple - 0.5) * 0.5 + (hash(x >> 2, y, 5) > 0.94 ? 0.2 : 0), x, y);
      if (pond >= 1 && brook > -2.5) col = hex(hash(x >> 1, y >> 1, 3) > 0.35 ? '#a8e2f2' : '#66b7e8'); if (pond < 1 && pond > 0.955 && y < m.ponds[0][1] * 16) col = WATER[0];
    } else if (pond < 1.1) { // a kerb of cut stone round the pond
      const a = Math.atan2((y - m.ponds[0][1] * 16) * 1.6, x - m.ponds[0][0] * 16) * 17 + (pond > 1.055 ? 0.5 : 0), e = a - Math.floor(a), k = Math.floor(a); col = e < 0.09 || pond < 1.01 || Math.abs(pond - 1.055) < 0.007 ? GAP : STONE[Math.max(0, Math.min(5, Math.round(3 + hash(k, pond > 1.055 ? 1 : 0, 3) * 1.6 + (pond > 1.055 ? -0.6 : 0.8) - e * 1.3 + (hash(x, y, 8) - 0.5))))];
    } else if (brook < 13 && brook < 8 + noise(x, y, 9, 16) * 9) { water[y * W + x] = brook < 6 ? 1 : 0; col = rock(x, y, brook < 3 ? 2 : brook < 6 ? 0.6 : 0); } else if (face !== null) { if (face < 1) { water[y * W + x] = 1; col = face < 0.07 ? GRASS[5] : rock(x, y * 0.8, face < 0.18 ? 0.2 : face * 2.2); } else col = grass(x, y, 2.2); } else if (cob < 1) col = cob > 0.982 ? (hash(x >> 2, y >> 2, 6) > 0.4 ? GAP : grass(x, y, 1)) : cobble(x, y);
    else if (road < 0) col = dirt(x, y, road > -4 ? 1.3 * (1 + road / 4) : 0);
    else {
      const crop = (m.crops ?? []).find(([X, Y, w, h]) => x >= X * 16 && x < (X + w) * 16 && y >= Y * 16 && y < (Y + h) * 16);
      col = crop ? pick(SOIL, (y % 8 < 3 ? 0 : 0.5) + noise(x, y, 5, 8) * 0.5, x, y) : grass(x, y, road < 3 ? 1.6 : cob < 1.02 ? 1.4 : 0);
    }
    const q = (y * W + x) * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255;
  }
  g.putImageData(img, 0, 0); return { canvas: c, water: (x, y) => water[(y | 0) * W + (x | 0)] === 1 };
}
const PLANK = { oak: P('#5e3626', '#84502f', '#99603a', '#ae7347'), pale: P('#a87f58', '#bf956a', '#d0a87c', '#dfba8f'), flag: P('#77718c', '#8b859f', '#9f99b1', '#b2acc2') };
/** A floor of boards or flagstones, w by h pixels */
export function paintFloor(w, h, kind = 'oak') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data, tones = PLANK[kind];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let col;
    if (kind === 'flag') { const r = Math.floor(y / 14), X = x + (r & 1) * 11, k = Math.floor(X / 22), u = X % 22, v = y % 14; col = !u || !v ? tones[0] : tones[Math.min(3, 1 + Math.floor(hash(k, r, 2) * 2) + (u === 1 || v === 1 ? 1 : 0))]; } else {
      const r = Math.floor(y / 7), X = x + Math.floor(hash(r, 9) * 60), k = Math.floor(X / 46), v = y % 7; col = v === 0 || X % 46 === 0 ? tones[0] : pick(tones, 0.35 + hash(k, r, 4) * 0.35 + (noise(x, y * 5, 16, 3) - 0.5) * 0.5 + (v === 1 ? 0.16 : 0), x, y);
    }
    const q = (y * w + x) * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
