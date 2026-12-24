// The ground: grass, roads, cobbles, water, crops and floorboards, painted pixel by pixel so nothing looks like a repeated tile.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hash = (x, y, s = 0) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 11, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise from 0 to 1. `cell` is the size of a lump, in pixels */
export function noise(x, y, cell, s = 0) {
  const X = x / cell, Y = y / cell, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
const pick = (list, v, x, y) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length + BAYER[(y & 3) * 4 + (x & 3)] - 0.5)))];
const P = (...list) => list.map(hex);
const GRASS = P('#5da848', '#6fbd4e', '#7ecb54', '#92d860'), ROAD = P('#c79a5c', '#d9b070', '#e6c384', '#f0d49a'), STONE = P('#8f8aa0', '#a5a0b4', '#bbb6c8', '#d2cedb'), GAP = hex('#6a6480');
const WATER = P('#2a78bd', '#358bcd', '#46a0dc', '#5ab4e6'), SOIL = P('#8a5f3a', '#9c6e44', '#ad7d50');
const seg = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };

/** One cobble: a rounded stone in a staggered row, lit from the top left */
function cobble(x, y, w = 9, h = 7) {
  const row = Math.floor(y / h), ox = x + (row & 1 ? w >> 1 : 0) + Math.floor(hash(row, 3) * 3), col = Math.floor(ox / w), u = ox - col * w, v = y - row * h, tone = Math.floor(hash(col, row, 5) * 3);
  if (u === 0 || v === 0 || ((u === 1 || u === w - 1) && (v === 1 || v === h - 1))) return GAP;
  return STONE[Math.max(0, Math.min(3, tone + (v === 1 || u === 1 ? 1 : v === h - 1 || u === w - 1 ? -1 : 0)))];
}
/**
 * Paints an outdoor place. m: { w, h (tiles), roads: [{ path, width }], cobbles: [ellipse], ponds: [ellipse], streams: [{ path, width }], crops: [[x, y, w, h]] },
 * all in tiles. An ellipse is [x, y, rx, ry].
 */
export function paintGround(m) {
  const W = m.w * 16, H = m.h * 16, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
  const px = (l) => l.map((r) => ({ ...r, path: r.path.map(([x, y]) => [x * 16, y * 16]), width: r.width * 8 })), roads = px(m.roads ?? []), streams = px(m.streams ?? []);
  const oval = ([x, y, rx, ry], X, Y) => Math.hypot((X - x * 16) / (rx * 16), (Y - y * 16) / (ry * 16)), water = new Uint8Array(W * H);
  const near = (list, X, Y) => { let best = 99; for (const r of list) for (let i = 1; i < r.path.length; i++) best = Math.min(best, seg(X, Y, r.path[i - 1], r.path[i]) - r.width); return best; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wob = (noise(x, y, 11, 2) - 0.5) * 9 + (noise(x, y, 4, 3) - 0.5) * 4; let col;
    const pond = Math.min(9, ...(m.ponds ?? []).map((o) => oval(o, x, y))), brook = near(streams, x, y) + wob * 0.5, cob = Math.min(9, ...(m.cobbles ?? []).map((o) => oval(o, x, y) + wob * 0.0035)), road = near(roads, x, y) + wob;
    if (pond < 1 || brook < 0) {
      water[y * W + x] = 1; const deep = pond < 1 ? (1 - pond) * 2.2 : -brook / 14; col = pick(WATER, 0.95 - Math.min(0.8, deep) + (noise(x, y * 2, 14, 4) - 0.5) * 0.3, x, y);
      if (pond >= 1 && brook > -3) col = hex('#8fd6ea');
    } else if (pond < 1.09) { const a = Math.atan2(y - m.ponds[0][1] * 16, x - m.ponds[0][0] * 16) * 21, e = Math.abs(a % 1); col = e < 0.1 || pond < 1.012 ? GAP : STONE[pond < 1.035 ? 1 : pond < 1.07 ? 3 : 2]; } else if (brook < 5) col = brook < 2 ? hex('#5a4a3a') : pick(SOIL, noise(x, y, 5, 8), x, y);
    else if (cob < 1) col = cob > 0.985 ? GAP : cobble(x, y);
    else if (road < 0) { const v = noise(x, y, 17, 5) * 0.7 + noise(x, y, 5, 6) * 0.5 - (road > -4 ? 0.28 : 0); col = pick(ROAD, v, x, y); const s = hash(x >> 2, y >> 1, 7); if (s > 0.965) col = (y & 1) ? ROAD[0] : ROAD[3]; } else {
      const crop = (m.crops ?? []).find(([X, Y, w, h]) => x >= X * 16 && x < (X + w) * 16 && y >= Y * 16 && y < (Y + h) * 16);
      if (crop) col = pick(SOIL, (y % 8 < 3 ? 0 : 0.5) + noise(x, y, 5, 8) * 0.5, x, y);
      else { col = pick(GRASS, noise(x, y, 46, 9) * 0.65 + noise(x, y, 9, 10) * 0.42 - (road < 4 ? 0.25 : 0), x, y); const t = hash(x >> 1, y >> 2, 12); if (t > 0.94) col = (x & 1) ? GRASS[0] : GRASS[3]; }
    }
    const q = (y * W + x) * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255;
  }
  g.putImageData(img, 0, 0); return { canvas: c, water: (x, y) => water[(y | 0) * W + (x | 0)] === 1 };
}
const PLANK = { oak: P('#7a4a30', '#91593a', '#a56a45', '#b87c53'), pale: P('#a87f58', '#bf956a', '#d0a87c', '#dfba8f'), flag: P('#77718c', '#8b859f', '#9f99b1', '#b2acc2') };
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
