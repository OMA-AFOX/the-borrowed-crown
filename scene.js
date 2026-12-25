// The title picture: a sunny hill, the company's wagon with its stage open, and everyone late for the show.
import { INK, CROWN, bake, person } from './sprites.js';
import { P, dirt, grass, hash, noise, pick } from './art/ground.js';
import { bed, bush, pine, tree, weather, wood } from './art/things.js';
const GOLD = { y: '#ffd23f', l: '#fff3b0', Y: '#c9851f', r: '#e23b50', x: '#35c4b4' };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rng = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1013904223 | 0) >>> 0) / 4294967296;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export const disc = (g, c, cx, cy, r, squash = 1) => { g.fillStyle = c; const h = Math.round(r * squash); for (let y = -h; y <= h; y++) { const w = Math.round(Math.sqrt(1 - (y / (h + 0.5)) ** 2) * r); g.fillRect(Math.round(cx - w), Math.round(cy) + y, w * 2, 1); } };

export const cast = Object.fromEntries(['tam', 'corvin', 'ottoline', 'mortimer', 'pim', 'juniper'].map((id) => [id, person(id)]));
const crown = bake(CROWN, GOLD, [], 17, 10);

export function sky(g, w, h, horizon) {
  const stops = [[0, '#2f7fd6'], [0.35, '#58aeea'], [0.62, '#9ad7f2'], [0.82, '#fdeec2'], [1, '#ffd79a']].map(([p, c]) => [p, hex(c)]);
  const img = g.createImageData(w, horizon), steps = 26;
  for (let y = 0; y < horizon; y++) for (let x = 0; x < w; x++) {
    const p = Math.min(1, Math.max(0, (Math.floor((y / horizon) * steps + BAYER[(y & 3) * 4 + (x & 3)] / 16)) / steps));
    let i = 0; while (i < stops.length - 2 && p > stops[i + 1][0]) i++;
    const k = Math.min(1, (p - stops[i][0]) / (stops[i + 1][0] - stops[i][0])), q = (y * w + x) * 4;
    for (let n = 0; n < 3; n++) img.data[q + n] = stops[i][1][n] + (stops[i + 1][1][n] - stops[i][1][n]) * k;
    img.data[q + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}
const CLOUD = P('#8fb0da', '#a9c6e6', '#c4dbf0', '#dcebf8', '#eef6fd', '#ffffff', '#fffdf2');
/** A heap of cloud, bright on top and blue underneath */
export function cloud(seed, w) {
  const m = Math.round(w * 0.16), h = Math.round(w * 0.46), W = w + m * 2, [c, g] = layer(W, h), r = rng(seed), img = g.createImageData(W, h), puffs = [];
  for (let i = 0; i < 16; i++) { const x = (i + 0.5) / 16, q = (0.04 + 0.13 * Math.sin(x * Math.PI) + r() * 0.05) * w; puffs.push([m + x * w, h - q * 0.55 - r() * Math.sin(x * Math.PI) * w * 0.15, q]); }
  puffs.sort((a, b) => a[1] - b[1]);
  for (const [px, py, q] of puffs) for (let y = Math.max(0, Math.ceil(py - q)); y < Math.min(h - 1, py + q); y++) for (let x = Math.max(0, Math.ceil(px - q)); x < Math.min(W, px + q); x++) {
    const a = (x - px) / q, b = (y - py) / q, d = Math.hypot(a, b) + (hash(x, y, seed) - 0.5) * 0.1; if (d > 1) continue; const col = pick(CLOUD, 0.68 - a * 0.24 - b * 0.36 - (y / h) * 0.3 + (noise(x, y, 5, seed) - 0.5) * 0.2, x, y), k = (y * W + x) * 4; for (let n = 0; n < 3; n++) img.data[k + n] = col[n]; img.data[k + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
export function airship() {
  const [c, g] = layer(64, 44);
  const hull = (col, o, ry) => { g.fillStyle = col; for (let x = -28 + o; x <= 28 - o; x++) { const y = Math.sqrt(1 - (x / 29) ** 2) * ry; g.fillRect(32 + x, Math.round(15 - y), 1, Math.round(y * 2)); } };
  hull(INK, 0, 14); hull('#d8304a', 1, 13);
  g.globalCompositeOperation = 'source-atop';
  for (let i = -3; i <= 3; i += 2) { g.fillStyle = '#ffe6c4'; for (let y = 2; y < 29; y++) { const bend = Math.sqrt(Math.max(0, 1 - ((y - 15) / 14) ** 2)); g.fillRect(Math.round(32 + i * 7.4 * bend - 3 * bend), y, Math.max(1, Math.round(6 * bend)), 1); } }
  g.globalAlpha = 0.28; R(g, '#5c2f8c', 0, 19, 64, 12); g.globalAlpha = 0.35; R(g, '#ffffff', 0, 4, 64, 3); g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  R(g, INK, 20, 28, 1, 6); R(g, INK, 43, 28, 1, 6);
  R(g, INK, 17, 33, 30, 9); R(g, '#9a5a34', 18, 34, 28, 6); R(g, '#c98a4b', 18, 34, 28, 2);
  for (let x = 21; x < 44; x += 6) R(g, '#ffd23f', x, 37, 3, 2);
  return c;
}
/** The wagon is 176 wide. The boards of the stage are 88 down from the top. */
export function wagon() {
  const [c, g] = layer(180, 128);
  // wheels and bed
  for (const x of [34, 146]) { disc(g, INK, x, 106, 17); disc(g, '#9a5a34', x, 106, 15); disc(g, '#5f3327', x, 106, 11); for (let a = 0; a < 8; a++) for (let q = 0; q < 14; q++) R(g, '#c98a4b', x + Math.cos(a * Math.PI / 4) * q - 1, 106 + Math.sin(a * Math.PI / 4) * q, 2, 1); disc(g, '#ffd23f', x, 106, 3); }
  // back of the stage: a painted night, so the real afternoon looks brighter
  R(g, INK, 20, 22, 140, 70); R(g, '#2b2a68', 22, 24, 136, 62); R(g, '#454399', 22, 58, 136, 28); R(g, '#6f5cb8', 22, 72, 136, 14);
  disc(g, '#ffe9a8', 118, 42, 9); disc(g, '#2b2a68', 122, 39, 8);
  const r = rng(5); for (let i = 0; i < 26; i++) R(g, i % 4 ? '#b9bfe8' : '#fffaf0', 26 + r() * 126, 27 + r() * 28, 1, 1);
  for (let x = 22; x < 158; x++) { const y = 74 - Math.abs(((x * 0.9) % 46) - 23) * 0.8 - Math.sin(x * 0.11) * 3; R(g, '#231f52', x, y, 1, 88 - y); }
  // a wooden castle flat, a little crooked
  for (const [x, y, w, h] of [[52, 56, 13, 32], [65, 63, 18, 25], [83, 52, 13, 36]]) { R(g, INK, x - 1, y - 1, w + 2, h + 1); R(g, '#8d86b8', x, y, w, h); R(g, '#b5aed6', x, y, 2, h); for (let q = 0; q < w; q += 5) { R(g, INK, x + q - 1, y - 5, 5, 4); R(g, '#8d86b8', x + q, y - 4, 3, 5); } }
  R(g, INK, 70, 73, 8, 15); R(g, '#ffd23f', 56, 64, 4, 5); R(g, '#ffd23f', 87, 60, 4, 5);
  // boards
  R(g, INK, 8, 86, 164, 14); R(g, '#c98a4b', 10, 87, 160, 5); R(g, '#e8ae68', 10, 87, 160, 1); R(g, '#9a5a34', 10, 92, 160, 7); for (let x = 22; x < 170; x += 13) { R(g, '#9a5a34', x, 88, 1, 4); R(g, '#6e3d2b', x, 92, 1, 7); }
  // curtains, gathered at the sides
  const drape = (x0, dir) => { for (let i = 0; i < 27; i++) for (let y = 24; y < 86; y++) { const w = 27 - Math.max(0, 10 - Math.abs(y - 62)) * 1.2 - (y < 62 ? 0 : (y - 62) * 0.12); if (i > w) continue; const f = Math.sin(i * 1.25 + y * 0.02); R(g, f > 0.45 ? '#ef5464' : f > -0.35 ? '#d8304a' : '#8f1c3f', x0 + dir * i, y, 1, 1); } for (let i = 0; i < 17; i++) R(g, i % 3 ? '#ffd23f' : '#d9912a', x0 + dir * i, 61, 1, 3); };
  drape(22, 1); drape(157, -1);
  for (let i = 0; i < 136; i++) { const h = 9 + Math.round(Math.abs(Math.sin(i * Math.PI / 17)) * 7), f = Math.sin(i * 1.1); R(g, f > 0.4 ? '#ef5464' : f > -0.4 ? '#d8304a' : '#8f1c3f', 22 + i, 24, 1, h); R(g, '#ffd23f', 22 + i, 24 + h, 1, 2); }
  // posts
  for (const x of [14, 158]) { R(g, INK, x - 1, 18, 10, 70); R(g, '#22a094', x, 19, 8, 68); R(g, '#5fd6c4', x, 19, 2, 68); R(g, '#126a70', x + 6, 19, 2, 68); for (const y of [30, 78]) { R(g, '#ffd23f', x - 1, y, 10, 3); R(g, '#d9912a', x - 1, y + 2, 10, 1); } }
  // striped canvas roof
  for (let y = 0; y < 22; y++) { const inset = Math.round((1 - y / 21) ** 1.6 * 26); for (let x = inset; x < 180 - inset; x++) { const u = (x - 90) / (90 - inset), s = Math.floor((u + 1) * 7) % 2; R(g, y < 1 || x === inset || x === 179 - inset ? INK : s ? (y > 15 ? '#d9b98f' : '#ffeccd') : (y > 15 ? '#1a8078' : '#26b0a4'), x, y, 1, 1); } }
  for (let i = 0; i < 14; i++) { const x = Math.round(i * 12.86); for (let q = 0; q < 13; q++) { const h = Math.round(Math.sin((q + 0.5) / 13 * Math.PI) * 6); R(g, i % 2 ? '#e6c79c' : '#1f968c', x + q, 22, 1, h); R(g, INK, x + q, 22 + h, 1, 1); } }
  // sign
  R(g, INK, 62, 7, 56, 13); R(g, '#ffd23f', 63, 8, 54, 11); R(g, '#8f1c3f', 65, 10, 50, 7);
  for (let i = 0; i < 6; i++) { const x = 69 + i * 8; R(g, '#ffe9a8', x, 12, 3, 3); }
  // steps down to the grass
  for (let i = 0; i < 3; i++) { R(g, INK, 78 - i * 3, 99 + i * 6, 24 + i * 6, 8); R(g, '#e8ae68', 79 - i * 3, 100 + i * 6, 22 + i * 6, 2); R(g, '#9a5a34', 79 - i * 3, 102 + i * 6, 22 + i * 6, 4); }
  return c;
}
const PEAK = P('#56609e', '#6873b2', '#7f8bc6', '#9aa6d8', '#b8c3e8'), SNOW = P('#a9b8e4', '#c9d4f2', '#e2e9fa', '#f5f8ff', '#ffffff'), FAR = P('#5aa08a', '#69b196', '#7bc1a2', '#90cfaf', '#a8dcc0'), HILL = P('#3f8f5c', '#4a9e62', '#58ad68', '#69bb6e', '#7fca78'), SEA = P('#2b76bb', '#3585c9', '#4498d6', '#58ace2', '#76c2ec', '#a4def4'), LEAVES = P('#12362e', '#1e5038', '#2f6e42', '#458d4a', '#62ab54', '#8bca64');
export function land(g, w, h, base) {
  const r = rng(11), top0 = Math.max(0, base - 90), img = g.createImageData(w, h - top0), dot = (x, y, c) => { x = Math.round(x); y = Math.round(y) - top0; if (x < 0 || y < 0 || x >= w || y >= h - top0) return; const k = (y * w + x) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; };
  const line = (top, amp, f, ph) => (x) => { const X = x - w / 2; return Math.round(top - Math.sin(X * f + ph) * amp - Math.sin(X * f * 2.7 + ph * 2) * amp * 0.35); }, mottle = (x, y, s) => noise(x, y, 30, s) * 0.45 + noise(x, y * 1.6, 6, s + 1) * 0.4 + hash(x >> 1, y, s) * 0.18;
  const peak = (x) => { const X = x - w / 2 + 900, p = Math.abs((X % 92) - 46) / 46, q = Math.abs((X % 57) - 28) / 28; return base - 76 + p * 32 + q * 9 + (noise(x, 3, 4, 2) - 0.5) * 5; }, far = line(base - 38, 5, 0.021, 1), near = line(base - 22, 4, 0.028, 4), meadow = line(base - 3, 2.5, 0.017, 2);
  const road = (y) => { const k = (y - base - 26) / 60; return [w / 2 + Math.sin(k * 2.2) * 16, 17 + k * 34]; };
  for (let x = 0; x < w; x++) {
    const p = peak(x), f = far(x), n = near(x), m = meadow(x), X = x - w / 2 + 900;
    for (let y = Math.floor(p); y < h; y++) {
      if (y >= m) { const [cx, half] = road(y), off = Math.abs(x - cx) - half + (noise(x, y, 7, 3) - 0.5) * 7; dot(x, y, y > base + 24 && off < 0 ? dirt(x, y, off > -3 ? 1.2 : 0) : grass(x, y, y < m + 2 ? -1 : y > base + 22 && off < 3 ? 1.5 : 0.1 - Math.max(0, 14 - (y - m)) / 16)); } else if (y >= n) dot(x, y, pick(HILL, mottle(x, y, 9) - (y - n < 2 ? -0.3 : 0), x, y));
      else if (y >= base - 34) dot(x, y, y < base - 32 ? SEA[5] : pick(SEA, 0.72 - (y - base + 34) / 34 + (noise(x * 0.5, y * 3, 6, 4) - 0.5) * 0.7, x, y)); else if (y >= f) dot(x, y, pick(FAR, mottle(x, y, 5) - (y - f < 2 ? -0.25 : 0), x, y));
      else { const lit = X % 92 < 46, ridge = noise(x + (lit ? y : -y) * 0.9, y * 0.4, 5, 7), snow = y < base - 50 - noise(x, 1, 5, 6) * 9 + ridge * 5; dot(x, y, pick(snow ? SNOW : PEAK, (lit ? 0.62 : 0.3) + (ridge - 0.5) * 0.7 - (snow ? 0 : 0.1), x, y)); }
    }
  }
  // woods along the far shore and on the near hill: small round trees, each lit from the left
  const small = (x, y, q, haze) => { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const d = Math.hypot(i, j) / q + (hash(Math.round(x + i), Math.round(y + j), 3) - 0.5) * 0.25; if (d > 1.02) continue; const c = pick(LEAVES, 0.62 - (i / q) * 0.24 - (j / q) * 0.36 + (hash(Math.round(x + i), Math.round(y + j), 8) - 0.5) * 0.34, i & 3, j & 3); dot(x + i, y - q + j, haze ? c.map((v, n) => v + ([150, 200, 200][n] - v) * haze) : c); } for (let j = 0; j < 3; j++) dot(x, y + j, [84, 54, 40]); };
  for (let i = 0; i < w / 5; i++) { const x = r() * w; small(x, near(x) + 2 + r() * 2, 2 + r() * 2 | 0, 0.42); }
  const wood2 = []; for (let i = 0; i < w / 5; i++) { const x = r() * w; if (Math.abs(x - w / 2) > 92) wood2.push([x, base - 13 + r() * 9, 4 + r() * 4 | 0]); } wood2.sort((a, b) => a[1] - b[1]).forEach((q) => small(...q, 0.08));
  g.putImageData(img, 0, top0);
  // the town by the water
  for (let i = 0; i < 17; i++) { const x = Math.round(w / 2 + 106 + i * 9 + r() * 4), y = Math.round(base - 28 + r() * 6), q = 7 + (r() * 3 | 0), roof = [['#7a2836', '#c9524c', '#f09a80'], ['#8a4a22', '#d9803c', '#ffb870'], ['#2c4072', '#5d82c0', '#a4c8ee']][i % 3]; for (let b = 0; b < 9; b++) for (let a = 0; a < q; a++) R(g, a === q - 1 || b === 0 ? '#a98c70' : a % 3 === 0 ? '#8a6444' : hash(a, b, i) > 0.4 ? '#f4e2c0' : '#e2caa2', x + a, y + b, 1, 1); for (let k = 0; k < 5; k++) for (let a = k; a < q + 2 - k; a++) R(g, roof[a === k ? 2 : (a + k) % 3 === 0 ? 0 : 1], x - 1 + a, y - k, 1, 1); R(g, '#3a2a40', x + 3, y + 4, 2, 2); R(g, '#ffe59a', x + 3, y + 4, 1, 1); }
  const tx = Math.round(w / 2 + 150); for (let b = 0; b < 30; b++) for (let a = 0; a < 9; a++) R(g, a > 6 ? '#a98c70' : (a + (b >> 1) * 3) % 5 === 0 || b % 4 === 0 ? '#cdb28c' : '#f4e6c8', tx + a, base - 50 + b, 1, 1); for (let k = 0; k < 10; k++) for (let a = 0; a < 11 - k; a++) R(g, ['#6fd0c4', '#2f9a94', '#1b6064'][Math.min(2, Math.floor(a / (11 - k) * 3))], tx - 1 + a + (k >> 1), base - 50 - k, 1, 1); R(g, '#3a2a40', tx + 3, base - 42, 3, 5);
  // tufts and small flowers
  const open = (x, y) => { const [cx, half] = road(y); return y < base + 20 || Math.abs(x - cx) > half + 7; };
  for (let i = 0; i < w * h / 700; i++) { const x = r() * w | 0, y = base + 10 + r() * (h - base - 10) | 0; if (!open(x, y)) continue; R(g, '#3f8a3c', x, y - 3, 1, 5); R(g, '#a0df6c', x + 1, y - 1, 1, 3); R(g, '#4c9440', x + 2, y - 5, 1, 7); R(g, '#8cd35c', x + 4, y - 2, 1, 4); }
  for (let i = 0; i < w * h / 1500; i++) { const X = r() * w, Y = base + 14 + r() * (h - base - 14), c = [['#ffffff', '#c9c2d8'], ['#ffd23f', '#c98a24'], ['#f27c9b', '#b8466c'], ['#b98ae0', '#74489c']][i % 4]; for (let k = 0; k < 5; k++) { const x = Math.round(X + (r() - 0.5) * 22), y = Math.round(Y + (r() - 0.5) * 12); if (y < base + 8 || !open(x, y)) continue; R(g, '#337c46', x, y + 1, 1, 3); R(g, c[0], x - 1, y, 3, 1); R(g, c[0], x, y - 1, 1, 2); R(g, c[1], x + 1, y + 1, 1, 1); R(g, '#ffd23f', x, y, 1, 1); } }
  // a frame of real trees, bushes and flower beds
  const at = (t, x, y, q) => { x = Math.round(x); y = Math.round(y); if (q) { g.globalAlpha = 0.27; for (let j = -q[1]; j <= q[1]; j++) { const a = Math.round(Math.sqrt(1 - (j / (q[1] + 0.5)) ** 2) * q[0]); R(g, '#14103a', x + 7 - a, y - 1 + j, a * 2, 1); } g.globalAlpha = 1; } g.drawImage(t.img, x - (t.img.width >> 1), y - t.img.height + (t.foot ?? 0)); };
  const list = []; for (const d of [-1, 1]) { list.push([pine(d + 3), 172, 34, [14, 4]], [tree(d + 4), 206, 47, [19, 6]], [pine(d + 7), 236, 30, [14, 4]], [tree(d + 8), 268, 56, [19, 6]], [pine(d + 11), 300, 40, [14, 4]], [bush(d + 2), 150, 52, [13, 3]], [bush(d + 5), 186, 60, [13, 3]]); list.splice(-7).forEach(([t, x, y, q]) => at(t, w / 2 + d * x + (d > 0 ? 8 : 0), base + y, q)); at(bed(40, d + 3), w / 2 + d * 62, base + 66); at(bed(34, d + 9), w / 2 + d * 128, base + 78); }
}

export function makeScene(canvas) {
  const g = canvas.getContext('2d'), cart = weather(wagon(), 0.5), ship = weather(airship(), 0.5), clouds = [cloud(3, 92), cloud(8, 62), cloud(21, 120), cloud(33, 46)];
  let w, h, base, ground, heavens, last = 0, crownAt = 'float', given = 0;
  // Everyone has a spot of their own. Two of them wander about when nobody's talking
  const actors = Object.fromEntries(Object.keys(cast).map((id) => [id, { x: null, to: null, face: 0, frame: 0, hop: 0 }]));
  const home = (id) => { const edge = Math.min(84, w / 2 - 17), wide = w > 260; return { corvin: [20, 91], ottoline: [-48, 91], mortimer: [edge, 122], juniper: wide ? [114, 130] : [50, 135], pim: [-edge, 123], tam: [-36, 132] }[id]; };
  const WANDER = { tam: [-52, -10], juniper: [96, 122] };
  const size = (W, H, floor) => {
    w = canvas.width = W; h = canvas.height = H; base = Math.round(H - floor - 56);
    [heavens] = [layer(w, h)].map(([c, q]) => (sky(q, w, h, base), c)); [ground] = [layer(w, h)].map(([c, q]) => (land(q, w, h, base), c));
  };
  const shadow = (x, y, q) => { g.globalAlpha = 0.28; disc(g, '#1f4a38', x, y, q, 0.3); g.globalAlpha = 1; };
  let was = null, since = -9;
  /** `speaker` hops a little while they talk */
  const draw = (t, speaker, still = false) => {
    const cx = Math.round(w / 2), top = base - 82;
    g.drawImage(heavens, 0, 0);
    clouds.forEach((c, i) => { const span = w + c.width, x = Math.round(((i * 0.31 + 0.12) * span + t * (1.2 + i * 0.5)) % span - c.width); g.drawImage(c, x, Math.round(base * [0.34, 0.08, 0.52, 0.22][i])); });
    const sx = Math.round((t * 5 + w * 0.12) % (w + 90) - 70); g.drawImage(ship, sx, Math.round(base * 0.3 + Math.sin(t * 0.8) * 3)); if (Math.floor(t * 14) % 2) R(g, INK, sx + 14, Math.round(base * 0.3 + Math.sin(t * 0.8) * 3) + 33, 2, 8); else R(g, INK, sx + 14, Math.round(base * 0.3 + Math.sin(t * 0.8) * 3) + 36, 2, 2);
    g.drawImage(ground, 0, 0);
    g.globalAlpha = 0.28; disc(g, '#1f4a38', cx, top + 119, 88, 0.09); g.globalAlpha = 1;
    g.drawImage(cart, cx - 90, top);
    // bunting out to two poles, and lanterns that glow
    for (const d of [-1, 1]) { const px = cx + d * 128; R(g, INK, px - 1, top + 26, 6, 97); wood((c, x, y) => R(g, c, x, y, 1, 1), px, top + 27, 4, 95, 3.2, true); for (let i = 0; i <= 40; i++) { const k = i / 40, x = cx + d * (88 + 40 * k), y = top + 20 + 8 * k + Math.sin(k * Math.PI) * 11; R(g, INK, x, y, 1, 1); if (i % 8 === 4) { const c = ['#ffd23f', '#f27c9b', '#fffaf0', '#b07be0', '#f5812f'][(i / 8) | 0], s = Math.round(Math.sin(t * 2 + i) * 0.7); for (let q = 0; q < 6; q++) R(g, c, x - 3 + (q >> 1) + (q > 3 ? s : 0), y + 1 + q, 6 - (q >> 1) * 2, 1); } } }
    for (const x of [-60, -30, 30, 60]) { const on = Math.sin(t * 9 + x) > -0.6; R(g, INK, cx + x - 3, top + 83, 6, 4); R(g, on ? '#fff3b0' : '#ffd23f', cx + x - 2, top + 82, 4, 3); }
    const dt = Math.min(0.1, Math.max(0, t - last)); last = t;
    const place = (id, order) => {
      const a = actors[id], [hx, hy] = home(id), wander = w > 260 && WANDER[id]; a.x ??= hx;
      let goal = hx;
      if (id === 'tam' && crownAt === 'give') goal = 2;
      else if (!speaker && wander && !still) goal = wander[Math.floor(t / 5 + order) % 2];
      const gap = goal - a.x, moving = Math.abs(gap) > 0.6 && !still;
      if (moving) a.x += Math.sign(gap) * Math.min(Math.abs(gap), dt * (speaker ? 42 : 20)); else if (still) a.x = hx;
      // Facing: the way they're walking, or towards whoever is talking
      const look = speaker && speaker !== id ? actors[speaker].x - a.x : 0;
      const dir = moving ? Math.sign(gap) : Math.abs(look) > 6 ? Math.sign(look) : 0;
      const step = moving ? [0, 1, 0, 2][Math.floor(t * (speaker ? 9 : 6)) % 4] : 0, set = cast[id], big = id === 'corvin' && cheer;
      const img = big ? set.up : dir ? set.side[step] : set.front[step], hop = speaker === id && t - since < 0.28 ? Math.round(Math.sin(((t - since) / 0.28) * Math.PI) * 4) : 0;
      const x = Math.round(cx + a.x), y = top + hy;
      if (hy > 100) shadow(x, y - 1, 8);
      if (dir > 0) { g.save(); g.translate(x + 14, 0); g.scale(-1, 1); g.drawImage(img, 0, y - 27 - hop); g.restore(); } else g.drawImage(img, x - 13, y - 27 - hop);
      return [x, y - hop];
    };
    if (speaker !== was) { was = speaker; since = t; }
    const cheer = crownAt === 'worn' && speaker === 'corvin';
    const [kx, ky] = place('corvin', 0); place('ottoline', 1); place('pim', 2); place('mortimer', 3);
    const [tx, ty] = place('tam', 0); place('juniper', 1);
    // The crown: over the stage on the title screen, then handed up from Tam to Corvin
    const worn = [kx - 8, ky - 30];
    if (crownAt === 'give' && still) crownAt = 'worn';
    if (crownAt === 'float') { const fy = top + 38 + (still ? 0 : Math.round(Math.sin(t * 2.2) * 1.5)); g.drawImage(crown, kx - 8, fy); if ((t * 1.3) % 2 < 0.5) { R(g, '#ffffff', kx - 5, fy + 4, 5, 1); R(g, '#ffffff', kx - 3, fy + 2, 1, 5); } }
    else if (crownAt === 'worn') g.drawImage(crown, ...worn);
    else if (crownAt === 'give') { if (Math.abs(actors.tam.x - 2) < 1) given ||= t; const k = given ? Math.min(1, (t - given) / 0.7) : 0, from = [tx - 8, ty - 36]; g.drawImage(crown, Math.round(from[0] + (worn[0] - from[0]) * k), Math.round(from[1] + (worn[1] - from[1]) * k - Math.sin(k * Math.PI) * 22)); if (k === 1) crownAt = 'worn'; }
    // petals on the wind
    for (let i = 0; i < 12; i++) { const x = (i * 97 + t * (14 + (i % 4) * 5)) % (w + 20) - 10, y = (i * 53 + t * 7 + Math.sin(t + i) * 9) % (h - 20); R(g, i % 3 ? '#ffc2d1' : '#fff4d6', x, y, Math.sin(t * 4 + i) > 0 ? 2 : 1, 1); }
  };
  return { size, draw, crown: (where) => { crownAt = where; given = 0; } };
}
