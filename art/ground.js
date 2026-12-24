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
let GRASS = P('#4c9440', '#58a345', '#64b04a', '#70bc4e', '#7dc854', '#8cd35c', '#a0df6c'), ROAD = P('#a97c48', '#bd8f56', '#cda267', '#dab47a', '#e6c58d', '#f0d6a4');
let STONE = P('#6f6a86', '#837e99', '#9792aa', '#aba6bb', '#c0bccc', '#d6d3de'), WARM = P('#7d6c66', '#94807a', '#aa958a', '#bfab9d', '#d3c1b1', '#e4d6c6'); const GAP = hex('#4d4863');
let ROCK = P('#4a3a3e', '#6b5450', '#8c7166', '#ad917c', '#cdb497', '#e8d5b6', '#fbf0d8');
let WATER = P('#2468ad', '#2b76bb', '#3585c9', '#4195d5', '#50a5df', '#66b7e8'), SOIL = P('#8a5f3a', '#9c6e44', '#ad7d50');
// Every region has its own colours. `patch` is the country round Little Wending
const BASE = { grass: GRASS, road: ROAD, stone: STONE, warm: WARM, rock: ROCK, water: WATER, soil: SOIL };
export const THEMES = {
  patch: {},
  heath: { grass: P('#5a4468', '#6b5278', '#7c6284', '#8d7488', '#9c8a86', '#b0a184', '#c9a9c4'), road: P('#6e5a50', '#84705f', '#9a8670', '#b09c82', '#c4b296', '#d8c9ae'), rock: P('#352f42', '#4d465c', '#686076', '#857c90', '#a39aa8', '#c2bac2', '#e0dadc'), water: P('#2c3f66', '#36507a', '#43638e', '#5379a4', '#6a92ba', '#8fb2d0') },
  river: { grass: P('#3f7f52', '#4a8d58', '#579b5e', '#66a964', '#78b76c', '#8cc57a', '#a9d894'), road: P('#80694e', '#957c5c', '#a98f6c', '#bda37e', '#d0b893', '#e2cdab'), water: P('#23607e', '#2b7090', '#3682a2', '#4595b2', '#5aa9c2', '#7cc3d4') },
  quarry: { grass: P('#8a8f6a', '#9aa072', '#aab07c', '#b9be8a', '#c6ca98', '#d3d6a8', '#e4e6bc'), road: P('#a79c88', '#b8ad98', '#c8bea9', '#d6cdb9', '#e3dccb', '#f0ebdd'), rock: P('#5c5560', '#7d7478', '#9c9290', '#b9afa8', '#d2cabf', '#e6e0d5', '#f8f5ec'), water: P('#2a7f8e', '#33909c', '#41a2aa', '#55b4b8', '#70c6c6', '#98dad6') },
  calder: { grass: P('#4b8a4c', '#569650', '#62a256', '#70ae5e', '#80ba68', '#92c676', '#acd690'), road: P('#a08f7c', '#b3a28d', '#c5b59f', '#d5c7b2', '#e4d8c4', '#f1e8d7'), stone: P('#8d8478', '#a59b8c', '#bbb1a0', '#cfc6b5', '#e0d9c9', '#f0ebde'), warm: P('#8a7a80', '#a29296', '#b8a9aa', '#ccbfbd', '#dfd4d0', '#efe8e3') },
  snow: { grass: P('#9fb4d8', '#b2c5e4', '#c4d4ee', '#d5e2f5', '#e4edfa', '#f1f6fd', '#ffffff'), road: P('#8c92ac', '#a0a7be', '#b4bbd0', '#c8cee0', '#dae0ec', '#ebeff6'), rock: P('#3a4260', '#525c7e', '#6f7a9c', '#8f9aba', '#b0bbd6', '#d2dcef', '#f4f8ff'), water: P('#3a5f9a', '#4a72ac', '#5d88be', '#78a2d0', '#9abfe2', '#c4dff2'), soil: P('#8c92ac', '#a0a7be', '#c8cee0') },
  red: { grass: P('#a8583a', '#b86844', '#c67850', '#d2895c', '#dd9b6b', '#e8b07e', '#c8b060'), road: P('#b98a5c', '#c99b6b', '#d7ac7b', '#e3bd8d', '#eecda0', '#f7deb6'), stone: P('#7a4438', '#935646', '#aa6a55', '#bf8067', '#d2997e', '#e4b59b'), rock: P('#4a2028', '#6c3030', '#8f4438', '#b05c44', '#cc7a56', '#e29c72', '#f6c49a'), soil: P('#7c3e2c', '#904c34', '#a65e40') },
  cliff: { grass: P('#5a9a58', '#68a860', '#78b668', '#8ac474', '#9dd082', '#b2dc94', '#d0ecb0'), road: P('#a8a090', '#bab2a0', '#cbc4b2', '#dad5c5', '#e8e4d6', '#f5f2e8'), rock: P('#565a72', '#747a92', '#949bb0', '#b2b9ca', '#ced5e0', '#e6ebf2', '#ffffff') },
  vell: { grass: P('#1f4e58', '#286068', '#327278', '#408688', '#559a98', '#70b0a8', '#98cabc'), road: P('#5c7a80', '#6f8e92', '#84a2a4', '#9ab6b6', '#b2cac8', '#ccdedb'), stone: P('#4c646e', '#607a84', '#769098', '#8ea8ae', '#a8c0c4', '#c6dadc'), warm: P('#7a8a80', '#8c9c90', '#a0b0a2', '#b4c4b4', '#cad8c8', '#e0eadc'), rock: P('#142c38', '#1f424e', '#2f5a64', '#46767c', '#669496', '#90b4b0', '#c4dcd2'), water: P('#0f3a4c', '#164a5c', '#1f5c6c', '#2c7080', '#3f8894', '#64a8ac') },
};
/** Changes what colour everything's painted in, from now on */
export function theme(name = 'patch') { const q = { ...BASE, ...THEMES[name] }; [GRASS, ROAD, STONE, WARM, ROCK, WATER, SOIL] = [q.grass, q.road, q.stone, q.warm, q.rock, q.water, q.soil]; }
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
  theme(m.theme); const W = m.w * 16, H = m.h * 16, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), img = g.createImageData(W, H), d = img.data;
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
  g.putImageData(img, 0, 0); theme(); return { canvas: c, water: (x, y) => water[(y | 0) * W + (x | 0)] === 1 };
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

// ---- Caves and corridors -----------------------------------------------------------------------
const BRICK = { stone: P('#38344a', '#524d66', '#6d6782', '#89839d', '#a7a2b8', '#c6c2d2'), marble: P('#8a7a78', '#a8988e', '#c4b6a6', '#dccfbd', '#eee4d4', '#fbf6ea'), wood: P('#38201a', '#54301f', '#714528', '#8f5c36', '#ad774a', '#cc9868'), metal: P('#2a2c3e', '#3f4358', '#585e76', '#747c94', '#96a0b6', '#c0cad8'), court: P('#173a44', '#235058', '#36696e', '#528688', '#7ba6a4', '#aecac4'), snow: P('#4c5678', '#66719a', '#838fb4', '#a3afcd', '#c5d0e6', '#e8effa'), red: P('#4a2028', '#6c3030', '#8f4438', '#b05c44', '#cc7a56', '#e29c72') };
/** A wall you see the front of. `v` runs from 0 at the top to 1 at the floor */
function wallAt(kind, x, y, v, tall) {
  if (kind === 'rock') return rock(x, y * 0.8, v < 0.12 ? -0.4 : v * 1.9);
  const set = BRICK[kind] ?? BRICK.stone, Y = Math.round(v * tall); let k;
  if (kind === 'wood') { const u = x % 9; k = (u === 0 ? 0 : u === 1 ? 4 : 2.8) + (noise(x * 2, Y * 0.4, 4, 3) - 0.5) * 2; if (Y < 3 || Math.abs(Y - tall * 0.62) < 1.5) k = 4.4; } else if (kind === 'marble' || kind === 'court') { const q = x % 32, pillar = q < 9; k = pillar ? 4.8 - Math.abs(q - 3) * 0.75 : 2.6 + (noise(x, Y, 9, 5) - 0.5) * 2.2; if (Y < 4 || Y > tall - 6) k = Y % 3 === 0 ? 1.4 : 4.6; else if (!pillar && (q === 12 || q === 29 || Y === 8 || Y === tall - 10)) k -= 1.5; } else if (kind === 'metal') { const u = x % 24, w = Y % 14; k = u === 0 || w === 0 ? 0.6 : u === 1 || w === 1 ? 4.2 : 2.7 + (noise(x, Y, 5, 4) - 0.5) * 1.8; if ((u === 4 || u === 21) && (w === 3 || w === 11)) k = 5; } else { const r = Math.floor(Y / 7), X = x + (r % 2) * 7 + Math.floor(hash(r, 3) * 4), u = X % 14, w = Y % 7, id = hash(Math.floor(X / 14), r, 7); k = u === 0 || w === 0 ? 0.4 : 2.1 + id * 1.6 + (w === 1 || u === 1 ? 0.9 : 0) + (hash(x, Y, 3) - 0.5); }
  k -= v * 0.9 + (v < 0.07 ? 1 : 0); return set[Math.max(0, Math.min(5, Math.round(k)))];
}
export function floorAt(kind, x, y) {
  if (kind === 'dirt') return dirt(x, y); if (kind === 'grass') return grass(x, y); if (kind === 'cobble') return cobble(x, y);
  if (kind === 'oak') { const r = Math.floor(y / 7), X = x + Math.floor(hash(r, 9) * 60), v = y % 7, set = BRICK.wood; return v === 0 || X % 46 === 0 ? set[1] : pick(set, 0.5 + (hash(Math.floor(X / 46), r, 4) - 0.5) * 0.3 + (noise(x, y * 5, 16, 3) - 0.5) * 0.4 + (v === 1 ? 0.12 : 0), x, y); }
  const set = BRICK[kind] ?? BRICK.stone, big = kind === 'marble' || kind === 'court', a = big ? 24 : 20, r = Math.floor(y / (big ? 20 : 14)), v = y % (big ? 20 : 14), X = x + (big ? 0 : (r & 1) * 10), u = X % a, id = hash(Math.floor(X / a), r, 2); let k = !u || !v ? 1.2 : 2.7 + (big ? ((Math.floor(X / a) + r) % 2 ? 1 : -0.5) : id * 1.3) + (u === 1 || v === 1 ? 0.8 : 0) + (noise(x, y, 7, 6) - 0.5) * 1.5 + (hash(x, y, 4) - 0.5) * 0.5; if (kind === 'metal' && u > 2 && v > 2 && (x + y) % 4 === 0) k += 1; return set[Math.max(0, Math.min(5, Math.round(k)))];
}
/**
 * Paints a place that's been hollowed out of something: a cave, a cellar, a palace. m: { w, h (tiles), theme, floors: [[x, y, w, h] or { path, width } or { oval }],
 * wall: 'rock' | 'stone' | 'marble' | 'wood' | 'metal' | 'court' | 'snow' | 'red', floor: a wall kind or 'dirt' | 'grass' | 'cobble' | 'oak', tall (pixels of wall you see), rough (how wobbly),
 * pools: [{ oval } or [x, y, w, h]], patches: [{ kind, at }] (a different floor), rugs: [[x, y, w, h, 'red']] }
 */
export function paintCave(m) {
  theme(m.theme); const W = m.w * 16, H = m.h * 16, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), img = g.createImageData(W, H), d = img.data, tall = m.tall ?? 40, rough = m.rough ?? (m.wall === 'rock' || !m.wall ? 1 : 0), kind = m.wall ?? 'rock', floor = m.floor ?? 'dirt';
  const wide = Math.ceil(rough * 10) + 2, box = (q) => { if (Array.isArray(q)) return [q[0] * 16, q[1] * 16, (q[0] + q[2]) * 16, (q[1] + q[3]) * 16]; if (q.oval) { const [x, y, a, b] = q.oval; return [(x - a) * 16, (y - b) * 16, (x + a) * 16, (y + b) * 16]; } const xs = q.path.map((p) => p[0]), ys = q.path.map((p) => p[1]), r = q.width / 2; return [(Math.min(...xs) - r) * 16, (Math.min(...ys) - r) * 16, (Math.max(...xs) + r) * 16, (Math.max(...ys) + r) * 16]; };
  // How far inside a shape a point is, in pixels. Above 0 is inside
  const inside = (q, x, y) => { if (Array.isArray(q)) return Math.min(x - q[0] * 16, (q[0] + q[2]) * 16 - x, y - q[1] * 16, (q[1] + q[3]) * 16 - y); if (q.oval) { const [a, b, rx, ry] = q.oval; return (1 - Math.hypot((x / 16 - a) / rx, (y / 16 - b) / ry)) * Math.min(rx, ry) * 16; } let best = 1e9; for (let i = 1; i < q.path.length; i++) best = Math.min(best, seg(x, y, q.path[i - 1].map((v) => v * 16), q.path[i].map((v) => v * 16))); return q.width * 8 - best; };
  const mask = (list, amount) => { const out = new Uint8Array(W * H); for (const q of list) { const [x0, y0, x1, y1] = box(q); for (let y = Math.max(0, Math.floor(y0) - wide); y < Math.min(H, y1 + wide); y++) for (let x = Math.max(0, Math.floor(x0) - wide); x < Math.min(W, x1 + wide); x++) if (!out[y * W + x]) { const wob = amount ? ((noise(x, y, 13, 2) - 0.5) * 14 + (noise(x, y, 5, 3) - 0.5) * 6) * amount : 0; if (inside(q, x, y) + wob > 0) out[y * W + x] = 1; } } return out; };
  const open = mask(m.floors, rough), wet = mask(m.pools ?? [], 0.5), blocked = new Uint8Array(W * H), patches = (m.patches ?? []).map((q) => [q.kind, mask([q.at], q.rough ?? 0.6)]), set = BRICK[kind] ?? null;
  for (let x = 0; x < W; x++) { let below = 1e9; for (let y = H - 1; y >= 0; y--) {
    const i = y * W + x; let col;
    if (open[i]) {
      below = 0; let lift = 0; for (let k = 1; k < 7; k++) if (y - k >= 0 && !open[i - k * W]) { lift = 7 - k; break; }
      const patch = patches.find((q) => q[1][i]); col = floorAt(patch ? patch[0] : floor, x, y);
      if (wet[i]) { blocked[i] = 1; const top = y > 3 && !wet[i - 4 * W]; col = top ? rock(x, y, 1) : pick(WATER, 0.45 + (noise(x * 0.7, y * 2.6, 6, 4) - 0.5) * 0.7 + (hash(x >> 2, y, 5) > 0.95 ? 0.3 : 0), x, y); } else if (y > 0 && wet[i - W]) col = col.map((v) => Math.min(255, v + 30));
      const side = (x > 0 && !open[i - 1]) || (x > 2 && !open[i - 3]) ? 0.72 : 1, k = side * (1 - lift * 0.075); if (k < 1) col = [col[0] * k, col[1] * k * 0.97, Math.min(255, col[2] * (k * 0.9 + 0.1))];
    } else {
      blocked[i] = 1; below++;
      if (below <= tall) { const v = 1 - below / tall; col = below > tall - 2 ? (set ? set[5] : ROCK[5]) : wallAt(kind, x, y, v, tall); } else {
        // the top of the rock: dark, with a lit rim where it drops away
        let rim = 9; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [0, -1], [0, -2], [3, 0], [-3, 0]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H && open[Y * W + X]) rim = Math.min(rim, Math.abs(a) + Math.abs(b)); }
        const base = set ? set[0] : ROCK[0]; if (rim < 9) col = (set ?? ROCK)[rim === 1 ? 4 : rim === 2 ? 2 : 1]; else { const n = m.top ? grass(x, y, 0.5) : base.map((v) => v * (0.5 + noise(x, y, 14, 8) * 0.24 + (hash(x >> 1, y >> 1, 2) - 0.5) * 0.1)); col = n; }
      }
    }
    const q = i * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255;
  } }
  g.putImageData(img, 0, 0); theme(); return { canvas: c, water: (x, y) => blocked[(y | 0) * W + (x | 0)] !== 0, open: (x, y) => open[(y | 0) * W + (x | 0)] === 1 };
}
