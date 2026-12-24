// Everything that stands on the ground. Each function returns { img, foot, solid } where `foot` is how many rows of the picture
// are below the line it stands on, and `solid` is the part you can't walk through: [x, y, w, h] from the bottom left corner.
import { INK as BLACK, bake } from '../sprites.js';
// Scenery is edged in dark brown, and only the characters are edged in black. It helps them stand out
const INK = '#2b1a1e';
import { noise } from './ground.js';
const hash = (x, y = 0, s = 0) => { let n = Math.imul(x + 7, 374761393) ^ Math.imul(y + 3, 668265263) ^ Math.imul(s + 11, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); return [c, (col, x, y, W = 1, H = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(W), Math.round(H)); }, g]; };
const ROOFS = {
  red: ['#4a1a28', '#7a2836', '#a53a42', '#c9524c', '#e47a62', '#f8ab88'], blue: ['#1b2748', '#2c4072', '#41609e', '#5d82c0', '#82a9dc', '#b4d2f2'], green: ['#133836', '#1f544e', '#317365', '#4a957e', '#74b89a', '#a9dcc0'],
  thatch: ['#573a1c', '#805827', '#a87a36', '#c99b4a', '#e5bf68', '#f9e09a'], slate: ['#2a2a42', '#41435c', '#5b5e78', '#797d96', '#9ca0b6', '#c6cad8'],
};
const WALLS = { cream: ['#8f6a4c', '#bd9870', '#dcbf94', '#efdab4', '#fcf0d2'], rose: ['#8a5550', '#b5807a', '#d6a698', '#eac7b6', '#f9e2d4'], stone: ['#56516c', '#77728c', '#9691a8', '#b4b0c2', '#d2cfda'], sage: ['#66704f', '#8d9a72', '#b0bc94', '#ccd6b2', '#e6edcf'] };
const TIMBER = ['#38201a', '#5c3826', '#80542f', '#a5763f'];
const cell = (x, y, size, s) => { const X = x / size, Y = y / size, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9, lx = 0, ly = 0, id = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const cx = i + p + hash(i + p, j + q, s), cy = j + q + hash(i + p, j + q, s + 1), d = Math.hypot(X - cx, Y - cy); if (d < a) { b = a; a = d; lx = X - cx; ly = Y - cy; id = hash(i + p, j + q, s + 2); } else if (d < b) b = d; } return { edge: b - a, lx, ly, id }; };

/** One pixel of roof. Tiles run down the slope in ridges, each a few strokes of light and shade. `lean` tilts them on a gable */
function tile(x, y, kind, lean = 0) {
  const X = x + y * lean, ridge = Math.floor(X / 5), u = X - ridge * 5, drop = Math.floor(hash(ridge, 3) * 6), row = Math.floor((y + drop) / 6), v = y + drop - row * 6, r = hash(ridge, row, 7);
  if (kind === 'thatch') { const k = noise(X * 2.4, y * 0.5, 5, 4) * 3.4 + hash(Math.floor(X), y >> 2, 3) * 1.7 - (y % 15 > 12 ? 1.5 : 0) + 0.2; return Math.max(0, Math.min(5, Math.round(k))); }
  let k = u < 1 ? 0.4 : u < 2 ? 4 : u < 3 ? 3.4 : u < 4 ? 2.5 : 1.6; if (v === 5) k -= 1.5; else if (v === 0) k += 0.8; k += (r - 0.5) * 1.7 + (hash(Math.floor(X), y, 9) - 0.5) * 0.9; return Math.max(0, Math.min(5, Math.round(k)));
}
/** A plaster wall in a timber frame. Every panel has its own shading, dark where the beams overhang it */
function timbered(put, x0, y0, w, h, tones, seed, cols, rows, brace) {
  const cw = w / cols, rh = h / rows;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = Math.min(cols - 1, Math.floor(x / cw)), r = Math.min(rows - 1, Math.floor(y / rh)), u = Math.floor(x - c * cw), v = Math.floor(y - r * rh), W = Math.floor((c + 1) * cw) - Math.floor(c * cw), H = Math.floor((r + 1) * rh) - Math.floor(r * rh), post = u < 3 || x >= w - 3, rail = v < 3 || y >= h - 3; let col;
    if (post || rail) { const e = post ? (x >= w - 3 ? x - (w - 3) : u) : (y >= h - 3 ? y - (h - 3) : v), grain = hash(post ? x : x >> 2, post ? y >> 2 : y, seed + 4); col = TIMBER[Math.max(0, Math.min(3, (e === 0 ? 3 : e === 1 ? 2 : 0) - (grain > 0.8 ? 1 : 0) + (grain < 0.08 ? 1 : 0)))]; if (post && rail && e === 1 && hash(c, r, 2) > 0.3) col = TIMBER[0]; } else {
      const a = u - 3, b = v - 3, pw = W - 4, ph = H - 4; let k = 3.4 + (noise(x + seed * 9, y, 6, 6) - 0.5) * 2.2 + (hash(x, y, seed) - 0.5) * 0.9; if (b < 1) k -= 2.6; else if (b < 3) k -= 1.3; if (a < 1) k -= 1.7; else if (a < 2) k -= 0.8; if (a >= pw - 1) k -= 1.1; if (b >= ph - 1) k -= 0.9;
      col = tones[Math.max(0, Math.min(4, Math.round(k)))];
      if (brace?.(c, r)) { const t = brace(c, r) > 0 ? a / pw : 1 - a / pw, d = Math.abs(b - t * ph); if (d < 1.6) col = TIMBER[d < 0.6 ? 2 : b < t * ph ? 3 : 0]; }
    }
    put(col, x0 + x, y0 + y);
  }
}
/** Rough stone blocks */
function masonry(put, x0, y0, w, h, tones, seed, tall = 7) {
  for (let y = 0; y < h; y++) { const r = Math.floor(y / tall), v = y % tall; for (let x = 0; x < w; x++) { const X = x + r * 7 + Math.floor(hash(r, seed) * 6), k = Math.floor(X / 13), u = X - k * 13, id = hash(k, r, seed + 1); let q = 2.3 + id * 1.4 + (hash(x, y, seed) - 0.5) * 1.1 + (noise(x, y, 5, seed) - 0.5) * 1.2; if (u === 0 || v === 0) q = 0.2; else if (v === 1 || u === 1) q += 0.9; else if (v === tall - 1 || u === 12) q -= 1; if (x > w - 5) q -= 0.8; put(tones[Math.max(0, Math.min(4, Math.round(q)))], x0 + x, y0 + y); } }
}
const PETALS = [['#f27c9b', '#b8466c', '#ffc4d4'], ['#ffd23f', '#c98a24', '#fff0a8'], ['#fffaf0', '#b9b2c6', '#ffffff'], ['#7fb4e6', '#46659c', '#c4e2ff'], ['#ef5464', '#9c2a40', '#ff9aa0'], ['#b98ae0', '#74489c', '#e4ccff']];
/** A tight clump of blossom with leaves under it */
function blossom(put, x, y, w, h, seed, only) {
  for (let i = 0; i < w * h / 7; i++) put(['#1f5a3a', '#337c46', '#56a552'][i % 3], x + hash(i, seed, 1) * w, y + 1 + hash(i, seed, 2) * h, 2, 1 + (i % 2));
  for (let i = 0; i < w * h / 17; i++) { const p = PETALS[(only ?? Math.floor(hash(i, seed, 3) * 6)) % 6], X = x + hash(i, seed, 4) * (w - 3), Y = y + hash(i, seed, 5) * (h - 3); put(p[1], X, Y, 3, 3); put(p[0], X, Y, 2, 2); put(p[2], X, Y); if (i % 2) put('#ffd23f', X + 1, Y + 1); }
}
function windowAt(put, x, y, o = {}) {
  const w = o.w ?? 11, h = o.h ?? 13; put(TIMBER[0], x - 3, y - 3, w + 6, h + 6); put(TIMBER[2], x - 2, y - 2, w + 4, h + 4); put(TIMBER[3], x - 2, y - 2, w + 4, 1); put(TIMBER[3], x - 2, y - 2, 1, h + 4); put(TIMBER[0], x - 1, y - 1, w + 2, h + 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(['#b06a34', '#dc9a48', '#f7c766', '#ffe59a', '#fff6cc'][Math.max(0, Math.min(4, Math.round(3.3 - (i + j) / 8 + (j < 2 ? -1.6 : 0) + (hash(i, j, w) - 0.5) * 1.2)))], x + i, y + j);
  put(TIMBER[1], x + (w >> 1), y, 1, h); for (let j = 4; j < h; j += 5) put(TIMBER[1], x, y + j, w, 1); put(TIMBER[3], x - 3, y + h + 2, w + 6, 1); put(TIMBER[1], x - 3, y + h + 3, w + 6, 2);
  if (o.awning) for (let j = 0; j < 5; j++) for (let i = -4 - (j >> 1); i < w + 4 + (j >> 1); i++) put(o.awning[tile(i + 40, j, 'tile')], x + i, y - 7 + j);
  if (o.shutters) for (const q of [x - 9, x + w + 3]) { put(TIMBER[0], q, y - 3, 6, h + 6); for (let j = 0; j < h + 4; j++) for (let i = 0; i < 4; i++) put(j % 3 === 2 ? o.shutters[1] : i === 0 ? o.shutters[2] : o.shutters[0], q + 1 + i, y - 2 + j); }
  if (o.flowers != null) { blossom(put, x - 4, y + h - 2, w + 8, 7, x + y, o.flowers); put(TIMBER[1], x - 3, y + h + 4, w + 6, 2); }
}
function doorAt(put, x, base, colour = ['#6e3a20', '#9a5528', '#c47536', '#e39a50']) {
  const w = 14, h = 27, y = base - h; put(TIMBER[0], x - 3, y - 3, w + 6, h + 3); for (let j = 0; j < h + 2; j++) for (const q of [x - 2, x + w]) { put('#d8d2de', q, y - 2 + j); put('#928ca6', q + 1, y - 2 + j); } put('#e8e4ec', x - 2, y - 2, w + 4, 1); put('#928ca6', x, y - 1, w, 1);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (i % 4 === 3 ? 0 : i % 4 === 0 ? 2.6 : 1.7) + (hash(i, j >> 2, 5) - 0.5) * 1.2 - (j < 2 ? 1.4 : 0); put(colour[Math.max(0, Math.min(3, Math.round(k)))], x + i, y + j); }
  put(TIMBER[0], x + 2, y + 3, 10, 8); for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) put(['#2c3c58', '#48648a', '#7fa6c8'][i + j < 4 ? 2 : i + j < 8 ? 1 : 0], x + 3 + i, y + 4 + j); put(colour[2], x + 6, y + 4, 2, 6); put(colour[2], x + 3, y + 6, 8, 1);
  for (const j of [13, 22]) { put('#5d5872', x, y + j, w, 3); put('#c0bccc', x, y + j, w, 1); put('#e8e4ec', x + 1, y + j + 1); put('#e8e4ec', x + w - 2, y + j + 1); } put('#ffd23f', x + 11, y + 18, 2, 2); put('#8a5a20', x + 11, y + 20, 2, 1);
}
const steps = (put, x, y) => { for (let r = 0; r < 2; r++) for (let i = -2 - r * 3; i < 20 + r * 3; i++) for (let j = 0; j < 3; j++) put(j === 2 ? '#4d4863' : j === 0 ? '#d6d3de' : (i + r * 4) % 8 === 0 ? '#6f6a86' : '#aba6bb', x - 2 + i, y + r * 3 + j); };
/**
 * A house: a long roof with a gabled wing coming forward out of it, which has the door in it.
 * o: { w, wall, roof, walls, style, door (x), windows: [x], upper: [x], chimney, shutters, flowers (0-5), ivy, wing (width), bare (no wing) } in pixels
 */
export function house(o) {
  const w = o.w, wall = o.wall ?? 42, roof = o.roof ?? 50, over = 7, front = 8, W = w + over * 2, top = 20, H = top + roof + wall + front + 5, [img, put, g] = sheet(W, H), R = ROOFS[o.style ?? 'red'], wt = WALLS[o.walls ?? 'cream'], x0 = over, y0 = top + roof, stone = o.walls === 'stone', seed = w % 17, foot = 5;
  const wing = o.wing ?? 46, wx = Math.round(x0 + (o.door ?? w / 2) + 7 - wing / 2), wy = y0 + 2, base = y0 + wall + front, half = wing / 2, peak = Math.round(half * 1.22) + 4;
  const skin = (x, y, a, b, cols, rows, brace) => (stone ? masonry(put, x, y, a, b, wt, seed) : timbered(put, x, y, a, b, wt, seed, cols, rows, brace));
  // the long part
  skin(x0, y0, w, wall, Math.round(w / 13), wall > 50 ? 4 : 3, (c, r) => (r === 1 && (c + seed) % 3 === 0 ? 1 : r === 1 && (c + seed) % 3 === 1 ? -1 : 0)); masonry(put, x0 - 1, y0 + wall - 6, w + 2, 6, WALLS.stone, 3, 4); put(INK, x0 - 1, y0, 1, wall); put(INK, x0 + w, y0, 1, wall);
  for (const x of o.windows ?? []) windowAt(put, x0 + x, y0 + wall - 27, { shutters: o.shutters, flowers: o.flowers, awning: R }); for (const x of o.upper ?? []) windowAt(put, x0 + x, y0 + 9, { h: 9, awning: R }); for (let q = 1; q < (o.floors ?? 1); q++) { for (const x of o.windows ?? []) windowAt(put, x0 + x, y0 + wall - 27 - q * 32, { h: 11, shutters: o.shutters, flowers: q % 2 ? (o.flowers ?? 1) + q : null }); masonry(put, x0, y0 + wall - q * 32 + 1, w, 3, WALLS.cream, 4, 3); }
  if (o.ivy) for (let i = 0; i < 420; i++) { const x = hash(i, 1) * 26 * (1 - hash(i, 2) * 0.6), y = hash(i, 3) * wall; if (hash(Math.floor(x / 5), Math.floor(y / 5), 8) < 0.25) continue; put(['#1f5a3a', '#2f7a46', '#4c9d50', '#7cc460'][Math.floor(hash(i, 5) * 4)], x0 + x, y0 + y, 2, 1 + i % 2); }
  g.globalAlpha = 0.42; put('#1c1030', x0, y0, w, 4); g.globalAlpha = 0.22; put('#1c1030', x0, y0 + 4, w, 4); if (!o.bare) { g.globalAlpha = 0.4; put('#1c1030', wx + wing, y0, 5, wall); } g.globalAlpha = 1;
  // its roof
  for (let y = 0; y < roof; y++) { const inset = Math.round((1 - y / roof) * 7); for (let x = inset; x < W - inset; x++) { let k = tile(x, y, o.style); if (y < 2) k = 5 - (x % 6 === 0 ? 3 : 0); else if (y === 2 || y === 3) k = 0; if (y > roof - 4) k = y === roof - 1 ? 0 : x % 5 < 1 ? 0 : y === roof - 3 ? 5 : 3; if (x > W - inset - 4) k = Math.max(0, k - 1.6); if (x < inset + 2) k = Math.min(5, k + 1); if (y < roof * 0.3) k = Math.min(5, k + 0.5); put(R[Math.round(k)], x, top + y); } put(R[0], inset - 1, top + y); put(R[0], W - inset, top + y); }
  if (o.chimney != null) { const x = x0 + o.chimney; masonry(put, x, 4, 11, 28, WALLS.cream, 7, 5); put(INK, x - 1, 4, 1, 28); put(INK, x + 11, 4, 1, 28); put(INK, x - 2, 1, 15, 5); put('#e8dcc8', x - 1, 2, 13, 2); put('#a8907c', x - 1, 4, 13, 1); g.globalAlpha = 0.4; put('#1c1030', x + 12, 14, 5, 16); g.globalAlpha = 1; put(R[0], x - 1, 32, 13, 1); }
  if (!o.bare) {
    // the wing: a wall, a timbered triangle, and a roof edge down each side, lit on the left and dark on the right
    skin(wx, wy, wing, wall + front - 2, Math.round(wing / 12), wall > 50 ? 4 : 3, (c, r) => (r === 0 ? (c === 0 ? -1 : c === Math.round(wing / 12) - 1 ? 1 : 0) : 0)); masonry(put, wx - 1, base - 6, wing + 2, 6, WALLS.stone, 5, 4); put(INK, wx - 1, wy, 1, wall + front - 2); put(INK, wx + wing, wy, 1, wall + front - 2);
    const tx = document.createElement('canvas'); tx.width = wing; tx.height = peak; const tg = tx.getContext('2d'), tput = (c, x, y, a = 1, b = 1) => { tg.fillStyle = c; tg.fillRect(Math.round(x), Math.round(y), a, b); }; if (stone) masonry(tput, 0, 0, wing, peak, wt, seed); else timbered(tput, 0, 0, wing, peak, wt, seed, Math.round(wing / 9), 3, (c, r) => (r === 1 ? (c < wing / 18 ? -1 : 1) : 0));
    for (let y = 0; y < peak; y++) { const q = Math.round((y / peak) * half); g.drawImage(tx, half - q, y, q * 2, 1, wx + half - q, wy - peak + y + 2, q * 2, 1); }
    windowAt(put, wx + half - 4, wy - 13, { w: 8, h: 8 });
    for (let y = 0; y < peak + 6; y++) { const q = Math.round((y / peak) * half), Y = wy - peak + y - 4; for (let i = 0; i < 7; i++) { put(R[Math.max(0, Math.min(5, tile(i + 30, y, o.style === 'thatch' ? 'thatch' : 'tile', 0.5) + (i === 0 ? 1 : i > 5 ? -2 : 0)))], wx + half - q - 1 - i + 2, Y + (i >> 2)); put(R[Math.max(0, Math.min(5, tile(i + 70, y, o.style === 'thatch' ? 'thatch' : 'tile', -0.5) - (i === 0 ? 0 : i > 5 ? 2.4 : 1)))], wx + half + q + i - 2, Y + (i >> 2)); } put(R[0], wx + half - q - 6, Y); put(R[0], wx + half + q + 5, Y); }
    put(R[5], wx + half - 2, wy - peak - 5, 4, 2); g.globalAlpha = 0.4; put('#1c1030', wx, wy + 1, wing, 3); g.globalAlpha = 1;
  }
  if (o.door != null) { doorAt(put, x0 + o.door, base, o.doorColour); steps(put, x0 + o.door, base - 1); }
  return { img, foot, solid: [over, -wall + 2, w, wall - 2], w: W, door: o.door != null ? over + o.door + 7 : null, smoke: o.chimney != null ? [x0 + o.chimney + 5, foot + 2 - H] : null };
}
/** Gives something drawn in flat colours the same grain as everything else */
export function weather(img, amount = 1) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const q = (y * c.width + x) * 4; if (!p[q + 3]) continue; const lum = p[q] + p[q + 1] + p[q + 2]; if (lum < 110) continue; const n = (noise(x * 1.7, y * 0.6, 4, 3) - 0.5) * 0.3 + (noise(x * 0.5, y * 1.8, 5, 8) - 0.5) * 0.24 + (hash(x, y, 2) - 0.5) * 0.12 - ((x + y * 2) % 7 === 0 ? 0.05 : 0), k = 1 + (Math.round(n * amount * 14) / 14); for (let i = 0; i < 3; i++) p[q + i] = Math.max(0, Math.min(255, p[q + i] * k)); }
  g.putImageData(d, 0, 0); return c;
}
/** A hanging sign with a picture on it: 'duck', 'bun' or 'book' */
export function sign(kind) {
  const [img, put] = sheet(24, 34); put(INK, 10, 0, 4, 34); put(TIMBER[2], 11, 1, 2, 33); put(INK, 1, 5, 22, 18); put(TIMBER[2], 2, 6, 20, 16); put('#ffeccd', 4, 8, 16, 12);
  if (kind === 'duck') { put('#8f5836', 7, 13, 10, 4); put('#8f5836', 6, 9, 4, 5); put('#ffb52e', 4, 11, 2, 1); put(INK, 7, 10); } else if (kind === 'bun') { put('#c98a4b', 6, 11, 12, 6); put('#e8b06a', 7, 10, 10, 3); put('#fff3d8', 10, 11, 4, 1); } else { put('#d8304a', 6, 10, 5, 7); put('#d8304a', 13, 10, 5, 7); put('#fffaf0', 7, 11, 4, 5); put('#fffaf0', 13, 11, 4, 5); }
  return { img, foot: 0, solid: [9, -4, 6, 4] };
}
const LEAF = { oak: ['#12362e', '#1e5038', '#2f6e42', '#458d4a', '#62ab54', '#8bca64', '#b6e47e'], apple: ['#173c30', '#25583a', '#397846', '#54984e', '#76b45a', '#9ed06c', '#c6e88a'], pine: ['#0e2a2e', '#17403c', '#23584a', '#357257', '#4e8d66', '#74ab7a', '#a2cc98'] };
/** Turns a rough light level into leaves: small overlapping ones, each with a bright tip and a dark gap behind */
const leafy = (x, y, light, seed, size = 4.2) => { const c = cell(x + (noise(x, y, 5, seed) - 0.5) * 6, y * 1.1 + (noise(x, y, 5, seed + 1) - 0.5) * 6, size, seed); return Math.max(0, Math.min(6, Math.round(light + (c.id - 0.5) * 1.7 - (c.lx + c.ly * 1.4) * 1.5 - (c.edge < 0.13 ? 1.1 : 0) + (hash(x, y, seed) - 0.5) * 0.9))); };
/** A broad tree with leaves you can nearly count */
export function tree(seed = 1, kind = 'oak') {
  const W = 58, H = 70, [img, put] = sheet(W, H), L = LEAF[kind], big = Array.from({ length: H }, () => Array(W).fill(-9)), mid = W / 2;
  for (let y = 44; y < H - 1; y++) { const s = y > H - 7 ? (y - H + 7) : y < 50 ? 1 : 0; for (let x = mid - 5 - s; x < mid + 5 + s; x++) { const k = 2.2 - (x - mid) / 4 + (hash(x, y >> 2, seed) - 0.5) * 2.2; put(['#2b1a1e', '#482c22', '#6a442e', '#8c6040', '#ad8258'][Math.max(0, Math.min(4, Math.round(k)))], x, y); } put(INK, mid - 6 - s, y); put(INK, mid + 5 + s, y); } for (const [a, b] of [[-11, 3], [8, 4], [-3, 5]]) put('#482c22', mid + a, H - 3, b, 2);
  const clumps = []; for (let i = 0; i < 30; i++) { const a = hash(i, seed, 1) * 6.28, r = Math.sqrt(hash(i, seed, 2)) * 17.5; clumps.push([mid + Math.cos(a) * r * 1.06, 29 + Math.sin(a) * r, 6.5 + hash(i, seed, 3) * 4.5]); } clumps.sort((a, b) => b[1] - a[1]);
  for (const [cx, cy, r] of clumps) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const X = Math.round(cx + x), Y = Math.round(cy + y); if (X < 1 || Y < 1 || X > W - 2 || Math.hypot(x, y) > r + (hash(X, Y, seed) - 0.5) * 2.6 - 0.6) continue; big[Y][X] = 2.75 + (-x - y * 1.5) / r * 1.25 + (30 - Y) / 15 + (mid - X) / 26; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (big[y][x] > -9) { const rim = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => (big[y + b]?.[x + a] ?? -9) === -9); put(L[rim ? (big[y][x] > 4 ? 2 : 0) : leafy(x, y, big[y][x], seed + 60)], x, y); }
  if (kind === 'apple') for (let i = 0; i < 12; i++) { const x = 13 + hash(i, seed, 8) * 32, y = 13 + hash(i, seed, 9) * 28; if (big[Math.round(y)][Math.round(x)] < 0) continue; put('#7a1a34', x, y, 4, 4); put('#d8304a', x, y, 3, 3); put('#ff8a88', x, y); }
  return { img, foot: 1, solid: [mid - 8, -7, 16, 7] };
}
/** A tall fir with drooping boughs */
export function pine(seed = 1) {
  const W = 38, H = 78, [img, put] = sheet(W, H), L = LEAF.pine, mid = 19, big = Array.from({ length: H }, () => Array(W).fill(-9)); for (let y = 66; y < H - 1; y++) for (let x = mid - 3; x < mid + 3; x++) put(['#2b1a1e', '#482c22', '#6a442e', '#8c6040'][Math.max(0, Math.min(3, Math.round(2 - (x - mid) / 2 + hash(x, y, seed) - 0.5)))], x, y);
  for (let t = 7; t >= 0; t--) { const top = 1 + t * 8, h = 15; for (let y = 0; y < h; y++) { const reach = 1 + (y / h) * (3.5 + t * 1.75); for (let x = -Math.ceil(reach); x <= reach; x++) { const droop = Math.abs(x) * 0.3, Y = Math.round(top + y + droop); if (Math.abs(x) > reach - hash(x + 30, t, seed) * 2.2 || Y >= H - 5) continue; big[Y][mid + x] = 1.2 + (y / h) * 3.4 - x / reach * 1.25 - (y > h - 2 ? 1 : 0) - (y < 3 ? 1.2 : 0); } } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (big[y][x] > -9) { const c = hash(x, y >> 1, seed + 9), rim = (big[y][x - 1] ?? -9) === -9 || (big[y][x + 1] ?? -9) === -9; put(L[Math.max(0, Math.min(6, Math.round(big[y][x] + (c - 0.5) * 2 + ((x + y) % 3 === 0 ? -0.9 : 0.2) - (rim ? 1.3 : 0))))], x, y); }
  return { img, foot: 1, solid: [mid - 7, -6, 14, 6] };
}
/** A run of hedge, `w` pixels wide. `flowers` picks a colour, 0 to 5 */
export function hedge(w, flowers) {
  const h = 23, [img, put] = sheet(w, h), L = LEAF.oak; for (let x = 0; x < w; x++) { const bump = Math.round(noise(x + w, 1, 6, 5) * 4); for (let y = bump; y < h; y++) put(L[y === bump ? 3 : y === h - 1 ? 0 : x === 0 || x === w - 1 ? 1 : leafy(x, y, 4.9 - (y - bump) / 5.5, w + 3)], x, y); }
  if (flowers != null) for (let i = 0; i < w / 4; i++) { const p = PETALS[flowers % 6], x = 2 + hash(i, w) * (w - 6), y = 3 + hash(i, w, 2) * 13; put(p[1], x, y, 3, 3); put(p[0], x, y, 2, 2); put(p[2], x, y); } return { img, foot: 0, solid: [0, -10, w, 10] };
}
/** A round bush */
export function bush(seed = 1) { const [img, put] = sheet(24, 22); for (let y = 0; y < 21; y++) for (let x = 0; x < 24; x++) { const a = (x - 11.5) / 11.3, b = (y - 10.5) / 10.3, d = Math.hypot(a, b) + (hash(x, y, seed) - 0.5) * 0.12; if (d > 1) continue; put(LEAF.oak[d > 0.9 ? (b < -0.2 ? 2 : 0) : leafy(x, y, 3.3 - a * 1.5 - b * 2, seed + 70, 3.6)], x, y); } return { img, foot: 1, solid: [2, -9, 20, 9] }; }
/** A bed of mixed flowers */
export function bed(w = 34, seed = 1) { const [img, put] = sheet(w, 18); blossom(put, 1, 1, w - 3, 13, seed); return { img, foot: 2, solid: null }; }
export function fence(w) {
  const [img, put] = sheet(w, 19), wood = (x, y, k) => put([INK, TIMBER[1], TIMBER[2], '#a87c4c', '#cda36c'][Math.max(0, Math.min(4, Math.round(k + (hash(x >> 1, y, 3) - 0.5) * 1.3)))], x, y); for (const y of [5, 11]) for (let x = 0; x < w; x++) { put(INK, x, y - 1); wood(x, y, 3.7); wood(x, y + 1, 2.8); wood(x, y + 2, 1.6); put(INK, x, y + 3); }
  for (let q = 0; q < w; q += 16) for (let y = 0; y < 19; y++) { put(INK, q, y); for (let i = 1; i < 6; i++) wood(q + i, y, y < 2 ? 4 : 4.2 - i * 0.75); put(INK, q + 6, y); } return { img, foot: 0, solid: [0, -6, w, 6] };
}
const P = { outline: INK, k: INK, w: '#fffaf0', W: '#c9c2d2', b: '#66402e', B: '#3f2620', l: '#a56a45', L: '#c98f60', y: '#ffd23f', Y: '#d9912a', s: '#a5a0b4', S: '#77718c', d: '#5d5872', r: '#d8304a', R: '#8f1c3f', g: '#4f9d57', G: '#2e6b4a', h: '#f2cf6e', H: '#c69645', t: '#35b5a8', T: '#176a70', n: '#46559c', N: '#262c5c', o: '#f5812f' };
const small = (rows, solid, foot = 1) => { const w = rows[0].length + 10, h = rows.length + 4; return { img: bake(rows, P, [], w, h), foot: foot + 1, solid, pad: 5 }; };
const barrel = () => { const [img, put] = sheet(16, 21); for (let y = 0; y < 21; y++) { const half = 5.5 + Math.sin((y - 2) / 18 * Math.PI) * 2.2; for (let x = -Math.round(half); x < half; x++) { const hoop = y === 6 || y === 7 || y === 15 || y === 16, k = 3 - (x + half) / half * 1.25 + ((x + 20) % 4 === 0 ? -1.3 : 0) + (hash(x + 9, y >> 2, 4) - 0.5); put(y < 1 || y > 19 ? INK : hoop ? ['#33405a', '#56698a', '#8fa6c2', '#c6d6e6'][Math.max(0, Math.min(3, Math.round(3 - (x + half) / half * 1.4)))] : ['#3d2419', '#66402a', '#8d5d38', '#b5814f', '#d9aa70'][Math.max(0, Math.min(4, Math.round(k)))], 8 + x, y); } put(INK, 7 - Math.round(half), y); put(INK, 8 + Math.ceil(half), y); } for (let y = 1; y < 5; y++) for (let x = 3 + (y === 1 || y === 4 ? 1 : 0); x < 13 - (y === 1 || y === 4 ? 1 : 0); x++) put(y === 1 ? '#8d5d38' : (x + y) % 3 ? '#c99a62' : '#8d5d38', x, y); return { img, foot: 1, solid: [2, -8, 12, 8] }; };
const crate = () => { const [img, put] = sheet(18, 19); for (let y = 0; y < 19; y++) for (let x = 0; x < 18; x++) { const e = Math.min(x, y, 17 - x, 18 - y), top = y < 5, slat = top ? y % 2 : (x % 4 === 0), brace = !top && Math.abs((x - 2) - (y - 6) * 1.25) < 1.6; let k = top ? 3.8 : 2.4; if (slat) k -= 1.4; if (!top && (x < 3 || x > 14 || y > 15 || y === 5 || y === 6)) k = x === 0 || y === 5 ? 3.6 : 2.9; if (brace) k = 3.4; if (x > 13) k -= 0.9; put(e === 0 ? INK : ['#3d2419', '#66402a', '#8d5d38', '#b5814f', '#d9aa70'][Math.max(0, Math.min(4, Math.round(k + (hash(x, y, 8) - 0.5) * 0.9)))], x, y); } return { img, foot: 1, solid: [1, -9, 16, 9] }; };
const hay = () => { const [img, put] = sheet(24, 17); for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) { const a = (x - 12) / 12, b = (y - 15) / 15; if (Math.hypot(a, b) > 1 + (hash(x, y) - 0.5) * 0.14) continue; put(['#7a5426', '#a27433', '#c69645', '#e2b75c', '#f5d687', '#fff0b4'][Math.max(0, Math.min(5, Math.round(3.4 - a * 1.4 - (y - 8) / 6 + (noise(x * 2.2, y * 0.7, 4, 5) - 0.5) * 3.4 + (hash(x, y, 2) - 0.5))))], x, y); } return { img, foot: 0, solid: [1, -8, 22, 8] }; };
export const PROPS = {
  barrel: barrel(),
  crate: crate(),
  pot: small(['.r.y..r.', 'rgrgygrg', '.ggGggG.', '.GgggGg.', 'llllllll', '.lllllb.', '.lLlllb.', '..lllb..'], [5, -5, 8, 5]),
  bench: small(['LLLLLLLLLLLLLLLLLLLLLLLL', 'llllllllllllllllllllllll', 'BBBBBBBBBBBBBBBBBBBBBBBB', '.b....................b.', 'LLLLLLLLLLLLLLLLLLLLLLLL', 'LllllllllllllllllllllllB', 'BBBBBBBBBBBBBBBBBBBBBBBB', '.bB..................bB.', '.bB..................bB.'], [5, -6, 24, 6]),
  well: small(['....rRrRrRrRrR....', '..rrRrrRrrRrrRrR..', 'rRrrRrrRrrRrrRrrRR', '..b............b..', '..l............b..', '..l...llll.....b..', '..l....W.......b..', '..l....W.......b..', '..l..ssssss....b..', '.ssSssssssSsssSss.', 'sWsssSkkkkkkSsssSS', 'sssSkkkkkkkkkkSsSd', 'SsssSSkkkkkkSSssdd', 'dssWsssSsssWssSsdd', 'ddsssSssssSssssddd', '.ddSsssSssssSsddd.', '...dddddddddddd...'], [5, -9, 18, 9]),
  hay: hay(),
  sack: small(['...bb...', '..lLLl..', '.wwwwwW.', 'wwwwwwWW', 'wwwwwwWW', 'wwwwwwWW', '.wwwwWW.'], [5, -5, 8, 5]),
  ladder: small(['L....L', 'LLLLLl', 'L....l', 'LLLLLl', 'L....l', 'LLLLLl', 'L....l', 'LLLLLl', 'L....l', 'LLLLLl', 'L....l', 'LLLLLl', 'L....l', 'LLLLLl', 'L....l', 'LLLLLl', 'L....l'], [5, -4, 6, 4]),
  post: small(['..LLLLLLLLLLLLL.', '.LLllllllllllllb', 'LLllBlBlBBlBllbb', '.LLllllllllllllb', '..bbbbbbbbbbbbb.', '......lb........', '......lb........', '......lb........', '......lb........', '......lb........', '......lb........', '......lb........'], [10, -4, 4, 4]),
  lamp: small(['..kk..', '.kkkk.', '.yywy.', '.ywyY.', '.yyyY.', '.kkkk.', '..kd..', '..kd..', '..kd..', '..kd..', '..kd..', '..kd..', '..kd..', '..kd..', '..kd..', '..kd..', '.kkdd.', '.kkkd.'], [6, -4, 4, 4]),
  statue: small(['......ssss..........', '.....sWssss.........', '....ssksssS.........', '..sssssssSS.........', '....sssssS..........', '.....ssssS......s...', '....ssssssS...sss...', '...sWsssssssssssS...', '...sssssSSSsssssS...', '...ssssSssssSsSS....', '....sssssSSSsSS.....', '.....SSssssSSS......', '...dddddddddddddd...', '..WWWWWWWWWWWWWWWW..', '..sssssssssssssSSd..', '..sssyyyyyyyyssSSd..', '..sssyYyYyYyyssSSd..', '..ssssssssssssSSSd..', '..sssssssssssSSSSd..', '.WWWWWWWWWWWWWWWWWW.', '.ssssssssssssssSSSd.', '.dddddddddddddddddd.'], [6, -11, 18, 11]),
  stump: small(['..LLLLLL..', '.LlLLLLlL.', 'LLLlllLLlb', 'bLLLLLLLbb', 'blbbbbbblb', '.bbBbbBbb.'], [5, -5, 10, 5]),
};
/** Washing on a line, 60 wide */
export function washing() {
  const [img, put] = sheet(64, 34); for (const x of [1, 59]) { put(INK, x, 2, 4, 32); put('#a56a45', x + 1, 3, 2, 31); } for (let x = 4; x < 60; x++) put(INK, x, 6 + Math.sin((x - 4) / 56 * Math.PI) * 4);
  [[8, '#fffaf0', '#c9c2d2', 11, 14], [22, '#d8304a', '#8f1c3f', 8, 12], [33, '#7fb4e6', '#46559c', 10, 15], [47, '#ffd23f', '#d9912a', 8, 10]].forEach(([x, a, b, w, h]) => { const y = 7 + Math.sin((x) / 56 * Math.PI) * 4; put(INK, x - 1, y, w + 2, h + 2); put(a, x, y + 1, w, h); put(b, x + w - 2, y + 1, 2, h); put(b, x, y + h - 1, w, 2); }); return { img, foot: 0, solid: [0, -4, 64, 4] };
}
/** The body of a windmill. The sails are drawn by `sails` because they turn */
export function mill() {
  const [img, put, g] = sheet(64, 98), tones = ['#6d5e62', '#94847f', '#b9a99c', '#d9cbb8', '#f3e8d2']; for (let y = 0; y < 70; y++) { const half = Math.round(17 + y * 0.17); for (let x = -half; x <= half; x++) { const r = Math.floor(y / 7), X = x + 60 + r * 7, k = Math.floor(X / 11), u = X - k * 11, v = y % 7; let q = 3.1 + (hash(k, r, 9) - 0.5) * 1.7 - (x / half) * 1.35 + (hash(x, y, 4) - 0.5) * 1.1; if (!u || !v) q -= 2.1; else if (v === 1) q += 0.6; put(tones[Math.max(0, Math.min(4, Math.round(q)))], 32 + x, 27 + y); } put(INK, 32 - half - 1, 27 + y); put(INK, 32 + half + 1, 27 + y); }
  for (let y = 0; y < 26; y++) { const half = Math.round(Math.sqrt(1 - ((26 - y) / 26) ** 2) * 21) + 1; for (let x = -half; x <= half; x++) put(ROOFS.blue[Math.max(0, Math.min(5, Math.round(tile(x + 40, y, 'tile', x * 0.02) - x / half * 1.4 + 0.2)))], 32 + x, 3 + y); put(INK, 32 - half - 1, 3 + y); put(INK, 32 + half + 1, 3 + y); } g.globalAlpha = 0.4; put('#1c1030', 14, 29, 36, 3); g.globalAlpha = 1; doorAt(put, 25, 96); windowAt(put, 27, 48, { w: 9, h: 9, flowers: 0 }); return { img, foot: 1, solid: [4, -18, 56, 18] };
}
export function sails(g, x, y, t) {
  const line = (a, col, off, from, to) => { g.fillStyle = col; for (let q = from; q < to; q++) g.fillRect(Math.round(x + Math.cos(a) * q - Math.sin(a) * off), Math.round(y + Math.sin(a) * q + Math.cos(a) * off), 1, 1); };
  for (let i = 0; i < 4; i++) { const a = t * 0.5 + i * Math.PI / 2; for (let o = 1; o < 9; o++) line(a, o % 4 === 0 ? '#8a5a3c' : '#fff1d6', o, 9, 34); for (let q = 9; q < 34; q += 5) for (let o = 1; o < 9; o++) { g.fillStyle = '#8a5a3c'; g.fillRect(Math.round(x + Math.cos(a) * q - Math.sin(a) * o), Math.round(y + Math.sin(a) * q + Math.cos(a) * o), 1, 1); } line(a, INK, 0, 0, 36); line(a, INK, 9, 9, 34); } g.fillStyle = INK; g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = '#ffd23f'; g.fillRect(x - 2, y - 2, 4, 4);
}
export function bridge(w, h) {
  const [img, put] = sheet(w, h + 12); for (let x = 0; x < w; x++) for (let y = 6; y < h + 6; y++) put(['#38201a', '#66402a', '#87552f', '#a56f42', '#c08a58', '#d8a874'][Math.max(0, Math.min(5, Math.round((x % 7 === 0 ? 0 : x % 7 === 1 ? 4.3 : 3) + (noise(x, y * 0.4, 3, Math.floor(x / 7)) - 0.5) * 2.4 + (hash(x, y >> 2, 5) - 0.5) * 1.3 - (x % 7 === 6 ? 1 : 0))))], x, y);
  for (const y of [0, h + 2]) { put(INK, 0, y, w, 9); put('#c98f60', 0, y + 1, w, 2); put('#8a5a3c', 0, y + 3, w, 4); for (let x = 2; x < w; x += 18) { put(INK, x - 1, y - 0, 6, 10); put('#b98a5c', x, y + 1, 4, 8); } } return img;
}
/** Tall wheat, drawn in rows so people can walk behind it */
export function wheat(w, seed = 1) {
  const [img, put] = sheet(w, 20); for (let x = 0; x < w; x++) { const h = 11 + Math.floor(hash(x, seed) * 5); for (let y = 0; y < h; y++) put(y < 5 ? (hash(x, y, seed) > 0.4 ? '#f7dc7c' : '#dba844') : (x % 3 ? '#c69645' : '#9a7434'), x, 20 - h + y); } return { img, foot: 0, solid: [0, -8, w, 8] };
}

// ---- Indoors -----------------------------------------------------------------------------------
const OAK = ['#2f1b17', '#4c2e21', '#6d452c', '#8f603a', '#b2804f', '#d3a56e'];
/** Wood with a grain. `k` is how light it is, 0 to 5, and `up` runs the grain from top to bottom */
export function wood(put, x, y, w, h, k = 3, up = false) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = (noise(up ? (x + i) * 2.2 : (x + i) * 0.35, up ? (y + j) * 0.35 : (y + j) * 2.2, 4, 7) - 0.5) * 2.1 + (hash(x + i, y + j, 5) - 0.5) * 0.8; put(OAK[Math.max(0, Math.min(5, Math.round(k + n)))], x + i, y + j); } }
/** A box of wood with a top you look down on */
const box = (w, h, top) => { const [img, put, g] = sheet(w, h); put(INK, 0, 0, w, h); wood(put, 1, 1, w - 2, top, 3.9); put(OAK[5], 1, 1, w - 2, 1); put(OAK[4], 1, top, w - 2, 1); wood(put, 1, top + 1, w - 2, h - top - 2, 1.9); g.globalAlpha = 0.35; put('#120a18', 1, top + 1, w - 2, 2); g.globalAlpha = 1; return [img, put, g]; };
const vase = (put, x, y, c = 0) => { blossom(put, x - 4, y - 14, 13, 9, x + y, c); put(INK, x - 1, y - 7, 8, 8); put('#3b6fa8', x, y - 7, 6, 7); put('#8fc0ea', x + 1, y - 6, 1, 4); put('#254a78', x + 4, y - 6, 2, 6); put('#d8e8f8', x, y - 4, 6, 1); };
export const FURNITURE = {
  /** o.cloth is three shades, darkest first. o.vase picks some flowers */
  table: (w = 40, o = {}) => { const lift = o.vase != null ? 12 : 0, [img, put, g] = sheet(w, 26 + lift), y0 = lift, c = o.cloth ?? ['#a29ab6', '#cfc8dc', '#f3eff8'];
    put(INK, 4, y0 + 18, 4, 8); put(INK, w - 8, y0 + 18, 4, 8); wood(put, 5, y0 + 18, 2, 7, 2, true); wood(put, w - 7, y0 + 18, 2, 7, 2, true); put(INK, 0, y0 + 1, w, 20); put(INK, 1, y0, w - 2, 22);
    for (let y = 0; y < 13; y++) for (let x = 1; x < w - 1; x++) put(y === 0 || (hash(x, y, 3) > 0.12 && (x + y * 2) % 9) ? c[2] : c[1], x, y0 + 1 + y); for (let x = 1; x < w - 1; x++) { const f = x % 7, h = 6 + (x % 7 === 3 ? 1 : f === 0 ? -1 : 0); for (let y = 0; y < h; y++) put(f < 2 ? c[0] : f < 4 ? c[2] : c[1], x, y0 + 14 + y); } for (let x = 3; x < w - 3; x += 4) put(o.trim ?? '#d8415a', x, y0 + 18, 2, 1); if (o.vase != null) vase(put, (w >> 1) - 3, y0 + 9, o.vase); return { img, foot: 0, solid: [0, -18, w, 18] }; },
  stool: () => { const [img, put] = sheet(12, 11); put(INK, 0, 1, 12, 5); put(INK, 1, 0, 10, 7); wood(put, 1, 1, 10, 4, 4); put(OAK[2], 1, 5, 10, 1); put(INK, 1, 7, 3, 4); put(INK, 8, 7, 3, 4); put(OAK[2], 2, 7, 1, 3); put(OAK[2], 9, 7, 1, 3); return { img, foot: 1, solid: [1, -5, 10, 5] }; },
  counter: (w) => { const [img, put] = box(w, 30, 10); for (let x = 4; x < w - 8; x += 16) { put(OAK[0], x, 14, 13, 13); wood(put, x + 1, 15, 11, 11, 2.8); put(OAK[4], x + 1, 26, 11, 1); put(OAK[5], x + 5, 20, 3, 2); } return { img, foot: 0, solid: [0, -22, w, 22] }; },
  bed: (col = ['#d8304a', '#8f1c3f', '#ef7a86']) => { const [img, put, g] = sheet(28, 46), post = (x, y, h) => { put(INK, x, y, 5, h); wood(put, x + 1, y + 1, 3, h - 2, 3.4, true); put('#ffd23f', x + 1, y + 1, 3, 2); put('#fff0a8', x + 1, y + 1); }; put(INK, 1, 4, 26, 41); wood(put, 2, 5, 24, 9, 3.2); put(OAK[5], 2, 5, 24, 1);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 20; x++) if (!((x === 0 || x === 19) && (y === 0 || y === 9))) put(['#a8a2c0', '#d3cee2', '#f4f1fa', '#ffffff'][Math.max(0, Math.min(3, Math.round(3.2 - y / 4 - Math.abs(x - 8) / 9 + (hash(x, y) - 0.5))))], 4 + x, 11 + y);
    for (let y = 0; y < 20; y++) for (let x = 0; x < 24; x++) { const q = Math.abs(((x + y) % 8) - 4) + Math.abs(((x - y + 40) % 8) - 4); put(y < 3 ? '#f4f1fa' : y === 3 ? '#a8a2c0' : q < 2 ? col[2] : (x > 20 || (hash(x, y, 5) > 0.8) || q > 6) ? col[1] : col[0], 2 + x, 21 + y); } wood(put, 2, 40, 24, 4, 2.6); post(0, 1, 15); post(23, 1, 15); post(0, 35, 11); post(23, 35, 11); return { img, foot: 0, solid: [0, -38, 28, 38] }; },
  shelf: (w, kind = 'books') => { const [img, put, g] = sheet(w, 48); put(INK, 0, 0, w, 48); wood(put, 1, 1, w - 2, 46, 2.7, true); wood(put, 0, 1, w, 3, 4); put(OAK[5], 0, 1, w, 1); for (const y of [6, 19, 32]) { put('#1d1118', 3, y, w - 6, 11); put(OAK[4], 3, y + 11, w - 6, 1); for (let x = 4; x < w - 6;) { const q = 2 + Math.floor(hash(x, y, w) * 3), h = 6 + Math.floor(hash(x, y, w + 1) * 4), id = Math.floor(hash(x, y, 3) * 7); if (kind === 'books') { const c = [['#d8304a', '#7a1a34', '#ff8a88'], ['#46559c', '#262c5c', '#7a8ad0'], ['#35a598', '#176a70', '#7fdcd0'], ['#d9a02f', '#8a5a20', '#ffe27a'], ['#8d4fc0', '#54307c', '#c49aec'], ['#a86a3c', '#66402a', '#d9a070'], ['#cfc8dc', '#8a84a0', '#ffffff']][id]; put(c[0], x, y + 11 - h, q, h); put(c[2], x, y + 11 - h, 1, h); put(c[1], x + q - 1, y + 11 - h, 1, h); put('#ffd23f', x, y + 13 - h, q, 1); }
        else if (kind === 'bread') { put('#5c3826', x, y + 5, 7, 6); put('#b5743a', x, y + 5, 6, 5); put('#e8b26a', x + 1, y + 5, 4, 2); put('#fff0c0', x + 1, y + 6, 1, 1); put('#fff0c0', x + 3, y + 6, 1, 1); x += 6; } else { const c = ['#7fc4b8', '#e08a94', '#e8c860', '#a8b4dc', '#c98a5c'][id % 5]; put(INK, x, y + 3, 5, 8); put(c, x, y + 4, 4, 7); put('#ffffff', x + 1, y + 5, 1, 4); put(OAK[4], x + 1, y + 2, 2, 2); x += 4; } x += q + (kind === 'books' ? 0 : 1) - (kind === 'books' ? 0 : 2); } g.globalAlpha = 0.4; put('#120a18', 3, y, w - 6, 2); g.globalAlpha = 1; } return { img, foot: 0, solid: [0, -12, w, 12] }; },
  hearth: () => { const [img, put, g] = sheet(46, 62); masonry(put, 1, 0, 44, 62, WALLS.stone, 11, 6); put(INK, 0, 0, 1, 62); put(INK, 45, 0, 1, 62); put(INK, 0, 17, 46, 8); wood(put, 0, 18, 46, 5, 3.6); put(OAK[5], 0, 18, 46, 1); g.globalAlpha = 0.4; put('#120a18', 1, 25, 44, 3); g.globalAlpha = 1; put(INK, 8, 31, 30, 31); for (let y = 0; y < 30; y++) for (let x = 0; x < 28; x++) put(['#1a0f1c', '#2c1a24', '#43282c'][Math.floor(hash(x >> 2, y >> 1, 3) * 2.2 + (y > 20 ? 0.7 : 0))], 9 + x, 32 + y); for (let x = 0; x < 30; x++) put(x % 5 ? '#b4b0c2' : '#56516c', 8 + x, 29 + Math.round(Math.abs(x - 15) / 6), 1, 3); vase(put, 5, 18, 1); put('#fff6cc', 36, 10, 3, 8); put('#ffb347', 37, 7, 1, 3); put('#d9912a', 34, 17, 7, 1); return { img, foot: 0, solid: [0, -10, 46, 10], fire: [23, -4] }; },
  rug: (w, h, a = '#8f1c3f', b = '#d8304a', c = '#ffd23f') => { const [img, put] = sheet(w, h), dark = '#4a1024'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, y, w - 1 - x, h - 1 - y), q = Math.abs(((x + y) % 10) - 5) + Math.abs(((x - y + 200) % 10) - 5); let col = e === 0 ? dark : e === 1 ? c : e < 5 ? ((x + y) % 4 < 2 ? a : (x + y) % 8 < 4 ? c : b) : e === 5 ? dark : q < 2 ? c : q < 4 ? a : q > 8 ? '#fff0d0' : b; if (hash(x, y, 6) > 0.86 && e > 1) col = a; put(col, x, y); } for (let y = 1; y < h; y += 2) { put('#f4e4c4', 0, y); put('#f4e4c4', w - 1, y); } return img; },
  portrait: (seed) => { const [img, put] = sheet(22, 20); put(INK, 0, 0, 22, 20); for (let y = 1; y < 19; y++) for (let x = 1; x < 21; x++) put(['#8a5a20', '#d9912a', '#ffd23f', '#fff0a8'][Math.min(3, Math.floor(hash(x, y, 3) * 2.4 + (x + y < 14 ? 1.2 : 0)))], x, y); put(INK, 3, 3, 16, 14); const sky = [['#3c7a78', '#5fa39a'], ['#5f5290', '#8a7ab8'], ['#6f8c50', '#9ab86c']][seed % 3]; for (let y = 0; y < 12; y++) for (let x = 0; x < 14; x++) put(noise(x, y, 4, seed) > 0.5 ? sky[1] : sky[0], 4 + x, 4 + y); const c = [['#fffaf0', '#b9b2c6'], ['#a86a3c', '#5c3826'], ['#7a86b8', '#46507c']][seed % 3]; put(c[1], 7, 10, 10, 5); put(c[0], 7, 10, 9, 4); put(c[0], 7, 6, 4, 5); put(c[1], 11, 12, 4, 1); put('#ffb52e', 5, 8, 2, 1); put(INK, 8, 7); return img; },
  stairs: () => { const [img, put, g] = sheet(34, 52); put(INK, 0, 0, 34, 52); for (let i = 0; i < 9; i++) { wood(put, 1, i * 6 - 2, 32, 4, 4 - i * 0.05); wood(put, 1, i * 6 + 2, 32, 2, 1.5); put(OAK[5], 1, i * 6 - 2, 32, 1); } for (const x of [0, 30]) { put(INK, x, 0, 4, 52); wood(put, x + 1, 0, 2, 52, 3.4, true); } return { img, foot: 0, solid: [0, -48, 34, 48] }; },
  window: () => { const [img, put] = sheet(26, 28); windowAt(put, 6, 5, { w: 13, h: 14 }); return img; },
  plant: () => { const [img, put] = sheet(18, 26); blossom(put, 1, 0, 16, 15, 5, 4); for (let y = 0; y < 10; y++) { const q = 6 - (y > 6 ? 1 : 0); for (let x = -q; x < q; x++) put(y === 0 || x === -q || x === q - 1 ? INK : ['#7a3f24', '#a85c34', '#cf8050', '#eba878'][Math.max(0, Math.min(3, Math.round(2.4 - x / 3 + (hash(x + 9, y) - 0.5))))], 9 + x, 15 + y); } return { img, foot: 1, solid: [3, -7, 12, 7] }; },
};
export { timbered, masonry, windowAt, doorAt, tile, WALLS, ROOFS };
