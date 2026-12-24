// Everything that stands on the ground. Each function returns { img, foot, solid } where `foot` is how many rows of the picture
// are below the line it stands on, and `solid` is the part you can't walk through: [x, y, w, h] from the bottom left corner.
import { INK, bake } from '../sprites.js';
import { noise } from './ground.js';
const hash = (x, y = 0, s = 0) => { let n = Math.imul(x + 7, 374761393) ^ Math.imul(y + 3, 668265263) ^ Math.imul(s + 11, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); return [c, (col, x, y, W = 1, H = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(W), Math.round(H)); }, g]; };
const ROOFS = {
  red: ['#6e2430', '#9c3440', '#c24b4a', '#e06f5c', '#f59a78'], blue: ['#26355f', '#38508a', '#4d6cb0', '#6a8fce', '#94b7e6'], green: ['#1d4a48', '#2b6a60', '#3d8c78', '#5cae90', '#8ed0ac'],
  thatch: ['#7a5426', '#a27433', '#c69645', '#e2b75c', '#f5d687'], slate: ['#3a3a58', '#50526f', '#6c6f8c', '#8b8fa9', '#b0b4c8'],
};
const WALLS = { cream: ['#c4a47c', '#e2c9a0', '#f4e2bf', '#fff3d8'], rose: ['#b88478', '#d8a898', '#ecc6b4', '#f9dfd0'], stone: ['#7d7890', '#9a95aa', '#b5b0c2', '#cfcbd8'], sage: ['#8f9a78', '#b3bd97', '#ced6b2', '#e4eaca'] };
const TIMBER = ['#3f2620', '#66402e', '#8a5a3c'];

function roofRows(put, x0, x1, top, h, tones, kind, slope) {
  // Rows of shingles, each one a little different, lit from the top left. Thatch is combed straw instead
  for (let y = 0; y < h; y++) {
    const inset = slope(y), a = Math.round(x0 + inset), b = Math.round(x1 - inset);
    for (let x = a; x < b; x++) {
      let t;
      if (kind === 'thatch') { t = 1 + Math.floor(noise(x * 3, y, 9, 4) * 3.4); if (y % 13 > 10) t -= 1; if (hash(x, y >> 2, 3) > 0.86) t += 1; } else {
        const r = Math.floor(y / 6), X = x + (r & 1) * 4 + Math.floor(hash(r, 5) * 2), k = Math.floor(X / 8), u = X - k * 8, v = y - r * 6;
        t = 2 + (hash(k, r, 1) > 0.72 ? 1 : hash(k, r, 1) < 0.2 ? -1 : 0); if (v === 5 || u === 0) t = 0; else if (v === 0) t -= 1; else if (v === 1 && u < 6) t += 1; if (v === 4) t -= u > 5 ? 1 : 0;
      }
      if (x > b - 5) t -= 1; if (y < 3) t += 1;
      put(tones[Math.max(0, Math.min(4, t))], x, top + y);
    }
    put(INK, a - 1, top + y); put(INK, b, top + y);
  }
}
function windowAt(put, x, y, o = {}) {
  const [w, h] = [o.w ?? 12, o.h ?? 13]; put(INK, x - 2, y - 2, w + 4, h + 4); put(TIMBER[2], x - 1, y - 1, w + 2, h + 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(['#ffe9a0', '#ffd66e', '#f2b14c'][Math.min(2, Math.floor((i + j) / 9))], x + i, y + j);
  put('#fffbe0', x + 1, y + 1, 3, 2); put('#fffbe0', x + 1, y + 3, 1, 2); put(TIMBER[1], x + (w >> 1) - 1, y, 1, h); put(TIMBER[1], x, y + (h >> 1), w, 1);
  if (o.shutters) for (const s of [x - 7, x + w + 2]) { put(INK, s - 1, y - 2, 7, h + 4); put(o.shutters, s, y - 1, 5, h + 2); for (let j = 1; j < h; j += 3) put('#00000033', s, y + j, 5, 1); }
  if (o.flowers) { put(INK, x - 3, y + h + 1, w + 6, 6); put(TIMBER[1], x - 2, y + h + 2, w + 4, 4); for (let i = 0; i < w + 4; i++) { put('#4f9d57', x - 2 + i, y + h + (i % 3 ? 0 : -1), 1, 2); if (i % 3 === 1) put(o.flowers[(i / 3 | 0) % o.flowers.length], x - 2 + i, y + h - 1, 2, 2); } }
}
/** A house. o: { w, wall, roof, walls: 'cream', style: 'red', door (x), windows: [x], gable, chimney, sign, flowers, shutters, ivy } in pixels */
export function house(o) {
  const w = o.w, wall = o.wall ?? 38, roof = o.roof ?? 44, over = 6, W = w + over * 2, top = 22, H = top + roof + wall, [img, put, g] = sheet(W, H), tones = ROOFS[o.style ?? 'red'], wt = WALLS[o.walls ?? 'cream'], x0 = over, y0 = top + roof;
  // wall: plaster with the odd crack, on a course of stone
  for (let y = 0; y < wall; y++) for (let x = 0; x < w; x++) {
    let t = 1 + Math.floor(noise(x + w * 7, y, 13, 6) * 1.6 + noise(x, y, 4, 7) * 0.9); if (y < 6) t = y < 3 ? 0 : Math.max(0, t - 1); if (x > w - 6) t -= 1;
    put(wt[Math.max(0, Math.min(3, t))], x0 + x, y0 + y);
    if (y > wall - 9) { const r = Math.floor((y - wall + 9) / 4), X = x + r * 5, u = X % 10, v = (y - wall + 9) % 4; put(u === 0 || v === 0 ? '#5d5872' : ['#8f8aa0', '#a5a0b4', '#bbb6c8'][Math.floor(hash(Math.floor(X / 10), r, 2) * 3)], x0 + x, y0 + y); }
  }
  // timber frame
  if (o.walls !== 'stone') {
    const beam = (x, y, bw, bh) => { put(INK, x - 1, y, bw + 2, bh); put(TIMBER[1], x, y, bw, bh); put(TIMBER[2], x, y, bw > bh ? bw : 1, bw > bh ? 1 : bh); };
    beam(x0 + 1, y0, 4, wall); beam(x0 + w - 5, y0, 4, wall); for (const b of o.beams ?? []) beam(x0 + b, y0, 3, wall - 9); beam(x0, y0 + 3, w, 3);
  }
  put(INK, x0 - 1, y0, 1, wall); put(INK, x0 + w, y0, 1, wall); put(INK, x0, H - 1, w, 1);
  for (const x of o.windows ?? []) windowAt(put, x0 + x, y0 + 11, { shutters: o.shutters, flowers: o.flowers });
  if (o.door != null) {
    const dx = x0 + o.door, dh = 27, dy = H - dh; put(INK, dx - 3, dy - 2, 22, dh + 2); put(TIMBER[2], dx - 2, dy - 1, 20, dh + 1); put(INK, dx, dy + 1, 16, dh);
    for (let i = 0; i < 14; i++) for (let j = 0; j < dh - 3; j++) put(j < 2 && (i < 2 || i > 11) ? TIMBER[2] : i % 5 === 4 ? '#3a1f1c' : (i + j) % 11 === 0 ? '#7a3f33' : (o.doorColour ?? '#93503a'), dx + 1 + i, dy + 2 + j);
    put('#ffd23f', dx + 12, dy + 15, 2, 2); put('#5a3a30', dx + 1, dy + 8, 13, 1); put('#5a3a30', dx + 1, dy + 20, 13, 1); put('#bbb6c8', dx - 3, H - 3, 22, 3); put(INK, dx - 4, H - 1, 24, 1);
  }
  // roof, with a shadow under the eaves
  g.globalAlpha = 0.35; put('#2a1838', x0, y0, w, 5); g.globalAlpha = 1;
  const flat = o.style === 'thatch' ? 9 : 14; roofRows(put, 0, W, top, roof, tones, o.style, (y) => Math.round((1 - Math.min(1, y / (roof * 0.92))) * flat));
  put(INK, flat, top - 1, W - flat * 2, 1); put(tones[4], flat + 2, top, W - flat * 2 - 4, 1); put(tones[3], flat + 1, top + 1, W - flat * 2 - 2, 1);
  put(tones[0], 1, top + roof - 2, W - 2, 2); put(INK, 0, top + roof, W, 1);
  if (o.gable != null) {
    const cx = x0 + o.gable, gh = 30, base = top + roof + 1; for (let y = 0; y < gh; y++) { const half = Math.round(y * 0.72) + 1; for (let x = -half; x <= half; x++) put(half - Math.abs(x) < 4 ? tones[half - Math.abs(x) < 1 ? 0 : x < 0 ? 3 : 2] : wt[y > gh - 4 ? 0 : 2], cx + x, base - gh + y); put(INK, cx - half - 1, base - gh + y); put(INK, cx + half + 1, base - gh + y); }
    put(INK, cx - 4, base - 13, 9, 10); for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) put(i === 3 || j === 3 ? TIMBER[1] : '#ffd66e', cx - 3 + i, base - 12 + j);
  }
  if (o.chimney != null) { const x = x0 + o.chimney; for (let y = 0; y < 26; y++) for (let i = 0; i < 11; i++) put(y % 5 === 0 || (i + (Math.floor(y / 5) & 1) * 3) % 6 === 0 ? '#5a3440' : i > 7 ? '#7e4a4a' : '#a8655a', x + i, 5 + y); put(INK, x - 1, 5, 1, 26); put(INK, x + 11, 5, 1, 26); put(INK, x - 2, 2, 15, 5); put('#8f8aa0', x - 1, 3, 13, 3); }
  if (o.ivy) for (let i = 0; i < 150; i++) { const x = x0 + hash(i, 1) * 22 * (1 - hash(i, 2) * 0.5), y = y0 + 4 + hash(i, 3) * (wall - 8); put(['#2e6b4a', '#4f9d57', '#7cc05a'][i % 3], x, y, 2, 2); }
  return { img, foot: 0, solid: [over, -wall + 6, w, wall - 6], w: W, door: o.door != null ? over + o.door + 8 : null, smoke: o.chimney != null ? [x0 + o.chimney + 5, 2 - H] : null };
}
/** A hanging sign with a picture on it: 'duck', 'bun' or 'book' */
export function sign(kind) {
  const [img, put] = sheet(24, 34); put(INK, 10, 0, 4, 34); put(TIMBER[2], 11, 1, 2, 33); put(INK, 1, 5, 22, 18); put(TIMBER[2], 2, 6, 20, 16); put('#ffeccd', 4, 8, 16, 12);
  if (kind === 'duck') { put('#8f5836', 7, 13, 10, 4); put('#8f5836', 6, 9, 4, 5); put('#ffb52e', 4, 11, 2, 1); put(INK, 7, 10); } else if (kind === 'bun') { put('#c98a4b', 6, 11, 12, 6); put('#e8b06a', 7, 10, 10, 3); put('#fff3d8', 10, 11, 4, 1); } else { put('#d8304a', 6, 10, 5, 7); put('#d8304a', 13, 10, 5, 7); put('#fffaf0', 7, 11, 4, 5); put('#fffaf0', 13, 11, 4, 5); }
  return { img, foot: 0, solid: [9, -4, 6, 4] };
}
const LEAF = { oak: ['#1f4d3a', '#2f7048', '#459552', '#69b85a', '#9ad96a'], apple: ['#24563a', '#38804a', '#54a452', '#7cc45c', '#b0e276'], autumn: ['#7a3420', '#b2542a', '#dd8436', '#f4b04a', '#ffd876'] };
/** A round tree: clumps of leaves, darkest at the bottom right */
export function tree(seed = 1, kind = 'oak') {
  const [img, put] = sheet(52, 62), L = LEAF[kind], big = Array.from({ length: 62 }, () => Array(52).fill(-1));
  for (let y = 40; y < 61; y++) { const s = y > 56 ? (y - 56) : 0; for (let x = 22 - s; x < 30 + s; x++) put(x < 24 - s + 1 ? '#8a5a3c' : x > 27 + s - 1 ? '#3f2620' : (x + y * 2) % 7 ? '#66402e' : '#4e3026', x, y); put(INK, 21 - s, y); put(INK, 30 + s, y); }
  put(INK, 17, 61, 18, 1);
  const clumps = []; for (let i = 0; i < 26; i++) { const a = hash(i, seed, 1) * 6.28, r = Math.sqrt(hash(i, seed, 2)) * 15; clumps.push([26 + Math.cos(a) * r * 1.05, 25 + Math.sin(a) * r * 0.95, 6 + hash(i, seed, 3) * 4]); }
  clumps.sort((a, b) => b[1] - a[1]);
  for (const [cx, cy, r] of clumps) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const e = (hash(Math.round(cx + x), Math.round(cy + y), seed) - 0.5) * 2.4; if (Math.hypot(x, y) > r + e - 0.8) continue; const X = Math.round(cx + x), Y = Math.round(cy + y); if (Y < 1 || X < 1 || X > 50) continue; const light = (-x - y * 1.3) / r * 0.9 + (26 - Y) / 17 + (24 - X) / 34; big[Y][X] = Math.max(0, Math.min(4, Math.round(1.75 + light * 0.95 + e * 0.3))); }
  for (let y = 0; y < 62; y++) for (let x = 0; x < 52; x++) if (big[y][x] >= 0) put(L[big[y][x]], x, y); else if ([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => (big[y + b]?.[x + a] ?? -1) >= 0)) put(INK, x, y);
  if (kind === 'apple') for (let i = 0; i < 9; i++) { const x = 13 + hash(i, seed, 8) * 26, y = 14 + hash(i, seed, 9) * 22; put('#8f1c3f', x, y, 3, 3); put('#ef5464', x, y, 2, 2); }
  return { img, foot: 1, solid: [19, -7, 14, 7] };
}
export function pine(seed = 1) {
  const [img, put] = sheet(34, 60), L = ['#163c3c', '#215650', '#317560', '#4c9a70', '#78bf86']; put(INK, 13, 50, 8, 10); put('#66402e', 14, 50, 6, 9);
  for (let t = 3; t >= 0; t--) { const top = 1 + t * 11, h = 19; for (let y = 0; y < h; y++) { const half = Math.round(y * (0.5 + t * 0.07)) + 1 + (y > h - 4 ? 0 : y % 4 === 3 ? 1 : 0); for (let x = -half; x <= half; x++) { const s = 1.9 - x / half * 1.1 - y / h * 1.3 + (hash(x, y + t * 31, seed) - 0.5) * 1.4; if (y === h - 1 && hash(x, t, seed) > 0.5) continue; put(L[Math.max(0, Math.min(4, Math.round(s)))], 17 + x, top + y); } put(INK, 17 - half - 1, top + y); put(INK, 17 + half + 1, top + y); } }
  put(INK, 17, 0); return { img, foot: 1, solid: [10, -6, 14, 6] };
}
/** A run of hedge, `w` pixels wide */
export function hedge(w, flowers) {
  const h = 20, [img, put] = sheet(w, h), L = LEAF.oak; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const bump = Math.round(noise(x, 1, 7, 5) * 3); if (y < bump || (x < 1 || x > w - 2) && y < 4) continue; const edge = y === bump || x === 0 || x === w - 1 || y === h - 1; put(edge ? INK : L[Math.max(0, Math.min(4, Math.round(3.6 - (y - bump) / 5 + (noise(x, y, 4, 6) - 0.5) * 3)))], x, y); }
  if (flowers) for (let i = 0; i < w / 6; i++) { const x = 3 + hash(i, w) * (w - 7), y = 4 + hash(i, w, 2) * 10; put(flowers, x, y, 3, 3); put('#fffaf0', x + 1, y + 1); }
  return { img, foot: 0, solid: [0, -10, w, 10] };
}
export function fence(w) {
  const [img, put] = sheet(w, 17); for (const y of [4, 10]) { put(INK, 0, y - 1, w, 5); put('#b98a5c', 0, y, w, 1); put('#8a5a3c', 0, y + 1, w, 2); }
  for (let x = 0; x < w; x += 16) { put(INK, x, 0, 6, 17); put('#a87850', x + 1, 1, 4, 15); put('#d0a070', x + 1, 1, 1, 15); put('#66402e', x + 4, 1, 1, 15); } return { img, foot: 0, solid: [0, -6, w, 6] };
}
const P = { k: INK, w: '#fffaf0', W: '#c9c2d2', b: '#66402e', B: '#3f2620', l: '#a56a45', L: '#c98f60', y: '#ffd23f', Y: '#d9912a', s: '#a5a0b4', S: '#77718c', d: '#5d5872', r: '#d8304a', R: '#8f1c3f', g: '#4f9d57', G: '#2e6b4a', h: '#f2cf6e', H: '#c69645', t: '#35b5a8', T: '#176a70', n: '#46559c', N: '#262c5c', o: '#f5812f' };
const small = (rows, solid, foot = 1) => { const w = rows[0].length + 10, h = rows.length + 4; return { img: bake(rows, P, [], w, h), foot: foot + 1, solid, pad: 5 }; };
export const PROPS = {
  barrel: small(['..LllLll..', '.LllLllbl.', 'LllLllLlbb', 'ssssssssSS', 'LllLllLlbb', 'LllLllLlbb', 'LllLllLlbb', 'ssssssssSS', 'LllLllLlbb', '.lllLllbb.', '..bbbbbb..'], [5, -8, 10, 8]),
  crate: small(['LLLLLLLLLLLL', 'LllllllllllB', 'LlbbbbbbbblB', 'LlLbllllbBlB', 'LllLbllbBllB', 'LlllLbbBlllB', 'LlllbLBbLllB', 'LllbllLlbLlB', 'LlbbbbbbbblB', 'LllllllllllB', 'BBBBBBBBBBBB'], [5, -8, 12, 8]),
  pot: small(['.r.y..r.', 'rgrgygrg', '.ggGggG.', '.GgggGg.', 'llllllll', '.lllllb.', '.lLlllb.', '..lllb..'], [5, -5, 8, 5]),
  bench: small(['LLLLLLLLLLLLLLLLLLLLLLLL', 'llllllllllllllllllllllll', 'BBBBBBBBBBBBBBBBBBBBBBBB', '.b....................b.', 'LLLLLLLLLLLLLLLLLLLLLLLL', 'LllllllllllllllllllllllB', 'BBBBBBBBBBBBBBBBBBBBBBBB', '.bB..................bB.', '.bB..................bB.'], [5, -6, 24, 6]),
  well: small(['....rRrRrRrRrR....', '..rrRrrRrrRrrRrR..', 'rRrrRrrRrrRrrRrrRR', '..b............b..', '..l............b..', '..l...llll.....b..', '..l....W.......b..', '..l....W.......b..', '..l..ssssss....b..', '.ssSssssssSsssSss.', 'sWsssSkkkkkkSsssSS', 'sssSkkkkkkkkkkSsSd', 'SsssSSkkkkkkSSssdd', 'dssWsssSsssWssSsdd', 'ddsssSssssSssssddd', '.ddSsssSssssSsddd.', '...dddddddddddd...'], [5, -9, 18, 9]),
  hay: small(['....hhhhhhhh....', '..hhhHhhhHhhhh..', '.hhHhhhhhhhhHhH.', 'hhhhhHhhHhhhhhHH', 'hHhhhhhhhhhHhhHH', 'hhhhHhhhHhhhhhHH', 'HhhhhhHhhhhHhHHb', 'hhHhhhhhhhHhhHHb', '.HHHHHHHHHHHHbb.'], [5, -7, 16, 7]),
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
  const [img, put] = sheet(60, 92); for (let y = 0; y < 66; y++) { const half = Math.round(17 + y * 0.16); for (let x = -half; x <= half; x++) { const r = Math.floor(y / 6), X = x + 40 + (r & 1) * 5, u = X % 10, v = y % 6; let t = 2 + Math.floor(hash(Math.floor(X / 10), r, 9) * 2) - (x > half * 0.45 ? 1 : 0) - (x > half * 0.8 ? 1 : 0); if (!u || !v) t = 0; put(['#8c7f8f', '#b8adb6', '#dcd2cc', '#f4ecdc'][Math.max(0, Math.min(3, t))], 30 + x, 26 + y); } put(INK, 30 - half - 1, 26 + y); put(INK, 30 + half + 1, 26 + y); }
  for (let y = 0; y < 24; y++) { const half = Math.round(Math.sqrt(1 - ((24 - y) / 24) ** 2) * 20) + 1; for (let x = -half; x <= half; x++) put(ROOFS.blue[(y % 6 === 5) ? 0 : x < -half * 0.3 ? 3 : x > half * 0.5 ? 1 : 2], 30 + x, 3 + y); put(INK, 30 - half - 1, 3 + y); put(INK, 30 + half + 1, 3 + y); }
  put(INK, 22, 66, 16, 26); put('#93503a', 23, 68, 14, 23); put('#5a3a30', 23, 74, 14, 1); put('#5a3a30', 23, 84, 14, 1); put('#ffd23f', 34, 80, 2, 2); windowAt(put, 26, 44, { w: 8, h: 9 }); return { img, foot: 0, solid: [4, -18, 52, 18] };
}
export function sails(g, x, y, t) {
  const line = (a, col, off, from, to) => { g.fillStyle = col; for (let q = from; q < to; q++) g.fillRect(Math.round(x + Math.cos(a) * q - Math.sin(a) * off), Math.round(y + Math.sin(a) * q + Math.cos(a) * off), 1, 1); };
  for (let i = 0; i < 4; i++) { const a = t * 0.5 + i * Math.PI / 2; for (let o = 1; o < 9; o++) line(a, o % 4 === 0 ? '#8a5a3c' : '#fff1d6', o, 9, 34); for (let q = 9; q < 34; q += 5) for (let o = 1; o < 9; o++) { g.fillStyle = '#8a5a3c'; g.fillRect(Math.round(x + Math.cos(a) * q - Math.sin(a) * o), Math.round(y + Math.sin(a) * q + Math.cos(a) * o), 1, 1); } line(a, INK, 0, 0, 36); line(a, INK, 9, 9, 34); } g.fillStyle = INK; g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = '#ffd23f'; g.fillRect(x - 2, y - 2, 4, 4);
}
export function bridge(w, h) {
  const [img, put] = sheet(w, h + 12); for (let x = 0; x < w; x++) for (let y = 6; y < h + 6; y++) put(x % 7 === 0 ? '#4e3026' : ['#91593a', '#a56a45', '#b87c53'][Math.floor(noise(x, y * 3, 9, Math.floor(x / 7)) * 3)], x, y);
  for (const y of [0, h + 2]) { put(INK, 0, y, w, 9); put('#c98f60', 0, y + 1, w, 2); put('#8a5a3c', 0, y + 3, w, 4); for (let x = 2; x < w; x += 18) { put(INK, x - 1, y - 0, 6, 10); put('#b98a5c', x, y + 1, 4, 8); } } return img;
}
/** Tall wheat, drawn in rows so people can walk behind it */
export function wheat(w, seed = 1) {
  const [img, put] = sheet(w, 20); for (let x = 0; x < w; x++) { const h = 11 + Math.floor(hash(x, seed) * 5); for (let y = 0; y < h; y++) put(y < 5 ? (hash(x, y, seed) > 0.4 ? '#f7dc7c' : '#dba844') : (x % 3 ? '#c69645' : '#9a7434'), x, 20 - h + y); } return { img, foot: 0, solid: [0, -8, w, 8] };
}

// ---- Indoors -----------------------------------------------------------------------------------
const box = (w, h, top, a, b, c) => { const [img, put, g] = sheet(w, h); put(INK, 0, 0, w, h); put(b, 1, 1, w - 2, top); put(a, 1, 1, w - 2, 1); put(c, 1, top + 1, w - 2, h - top - 2); return [img, put, g]; };
export const FURNITURE = {
  table: (w = 40) => { const [img, put] = box(w, 24, 13, '#d9a070', '#b87c53', '#7a4a30'); for (let x = 6; x < w - 4; x += 9) put('#a56a45', x, 3, 6, 1); put(INK, 0, 19, w, 5); img.getContext('2d').clearRect(5, 19, w - 10, 5); put('#66402e', 1, 19, 3, 4); put('#66402e', w - 4, 19, 3, 4); return { img, foot: 0, solid: [0, -18, w, 18] }; },
  stool: () => small(['.LLLLLL.', 'LLllllll', 'bLlllllB', '.bbbbbb.', '.bB..bB.', '.bB..bB.'], [6, -5, 6, 5]),
  counter: (w) => { const [img, put] = box(w, 28, 9, '#e2b080', '#b87c53', '#8a5338'); for (let x = 4; x < w - 6; x += 16) { put('#66402e', x, 13, 13, 12); put('#9c6242', x + 1, 14, 11, 10); } return { img, foot: 0, solid: [0, -22, w, 22] }; },
  bed: (col = ['#d8304a', '#8f1c3f', '#ef7a86']) => { const [img, put] = sheet(24, 40); put(INK, 0, 0, 24, 40); put('#a56a45', 1, 1, 22, 7); put('#c98f60', 1, 1, 22, 1); put('#fffaf0', 3, 9, 18, 8); put('#c9c2d2', 3, 15, 18, 2); put(col[0], 2, 18, 20, 16); put(col[2], 2, 18, 20, 2); for (let y = 22; y < 34; y += 4) for (let x = 3 + (y % 8 ? 0 : 4); x < 21; x += 8) put(col[1], x, y, 3, 2); put('#8a5a3c', 1, 34, 22, 5); return { img, foot: 0, solid: [0, -34, 24, 34] }; },
  shelf: (w, kind = 'books') => { const [img, put] = sheet(w, 44); put(INK, 0, 0, w, 44); put('#8a5a3c', 1, 1, w - 2, 42); put('#c98f60', 1, 1, w - 2, 2); for (const y of [4, 17, 30]) { put('#3f2620', 3, y, w - 6, 11); for (let x = 4; x < w - 6;) { const q = 2 + Math.floor(hash(x, y, w) * 3), h = 6 + Math.floor(hash(x, y, w + 1) * 4); if (kind === 'books') put(['#d8304a', '#46559c', '#35b5a8', '#ffd23f', '#8d4fc0', '#c98a4b'][Math.floor(hash(x, y, 3) * 6)], x, y + 11 - h, q, h); else if (kind === 'bread') { put('#c98a4b', x, y + 6, 6, 5); put('#f0c07c', x + 1, y + 5, 4, 2); x += 5; } else { put(['#a9d8d0', '#f2a6a0', '#ffe9a0', '#c9c2d2'][Math.floor(hash(x, y, 3) * 4)], x, y + 4, 4, 7); put('#66402e', x + 1, y + 3, 2, 1); x += 3; } x += q + (kind === 'books' ? 0 : 1); } } return { img, foot: 0, solid: [0, -12, w, 12] }; },
  hearth: () => { const [img, put] = sheet(44, 52); for (let y = 0; y < 52; y++) for (let x = 0; x < 44; x++) { const r = Math.floor(y / 6), X = x + (r & 1) * 5, u = X % 10, v = y % 6; put(!u || !v ? '#5d5872' : ['#8f8aa0', '#a5a0b4', '#bbb6c8'][Math.floor(hash(Math.floor(X / 10), r, 6) * 3)], x, y); } put(INK, 0, 0, 44, 1); put(INK, 0, 0, 1, 52); put(INK, 43, 0, 1, 52); put('#66402e', 0, 12, 44, 5); put('#a56a45', 0, 12, 44, 1); put(INK, 8, 22, 28, 30); put('#2a1830', 9, 23, 26, 29); return { img, foot: 0, solid: [0, -10, 44, 10], fire: [22, -4] }; },
  rug: (w, h, a = '#8f1c3f', b = '#d8304a', c = '#ffd23f') => { const [img, put] = sheet(w, h); put(a, 0, 0, w, h); put(c, 2, 2, w - 4, h - 4); put(b, 3, 3, w - 6, h - 6); for (let y = 8; y < h - 6; y += 8) for (let x = 8 + (y % 16 ? 0 : 5); x < w - 8; x += 10) { put(c, x, y, 2, 2); put(a, x - 2, y, 1, 1); put(a, x + 3, y, 1, 1); } for (let y = 0; y < h; y += 2) { put('#ffeccd', 0, y); put('#ffeccd', w - 1, y); } return img; },
  portrait: (seed) => { const [img, put] = sheet(20, 18); put(INK, 0, 0, 20, 18); put('#d9912a', 1, 1, 18, 16); put('#ffd23f', 1, 1, 18, 1); put(['#4f8f8a', '#7a6aa8', '#8fae6a'][seed % 3], 3, 3, 14, 12); const c = ['#fffaf0', '#8f5836', '#5a6190'][seed % 3]; put(c, 6, 9, 9, 5); put(c, 6, 5, 4, 5); put('#ffb52e', 4, 7, 2, 1); put(INK, 7, 6); return img; },
  stairs: () => { const [img, put] = sheet(32, 48); for (let i = 0; i < 8; i++) { put(INK, 0, i * 6, 32, 6); put('#c98f60', 1, i * 6, 30, 3); put('#8a5338', 1, i * 6 + 3, 30, 2); } return { img, foot: 0, solid: [0, -44, 32, 44] }; },
  window: () => { const [img, put] = sheet(20, 22); windowAt(put, 3, 3, { w: 14, h: 15 }); return img; },
};
