// The title picture: a sunny hill, the company's wagon with its stage open, and everyone late for the show.
import { INK, CROWN, bake, person } from './sprites.js';
const GOLD = { y: '#ffd23f', l: '#fff3b0', Y: '#c9851f', r: '#e23b50', x: '#35c4b4' };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rng = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1013904223 | 0) >>> 0) / 4294967296;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const disc = (g, c, cx, cy, r, squash = 1) => { g.fillStyle = c; const h = Math.round(r * squash); for (let y = -h; y <= h; y++) { const w = Math.round(Math.sqrt(1 - (y / (h + 0.5)) ** 2) * r); g.fillRect(Math.round(cx - w), Math.round(cy) + y, w * 2, 1); } };

const cast = Object.fromEntries(['tam', 'corvin', 'ottoline', 'mortimer', 'pim', 'juniper'].map((id) => [id, person(id)]));
const crown = bake(CROWN, GOLD, [], 17, 10);

function sky(g, w, h, horizon) {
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
function cloud(seed, w) {
  const m = Math.round(w * 0.16), h = Math.round(w * 0.42), [c, g] = layer(w + m * 2, h + 8), r = rng(seed), puffs = [];
  for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9; puffs.push([m + x * w, h - 2, Math.round((0.03 + 0.2 * Math.sin(x * Math.PI) + r() * 0.05) * w * 0.75)]); }
  puffs.forEach(([x, y, q]) => disc(g, '#b9d3ee', x, y - q * 0.55 + 2, q));
  puffs.forEach(([x, y, q]) => disc(g, '#e6f1fa', x, y - q * 0.62, q));
  puffs.forEach(([x, y, q]) => disc(g, '#ffffff', x + 1, y - q * 0.75 - 1, Math.round(q * 0.78)));
  g.clearRect(0, h - 1, w + m * 2, 9);
  return c;
}
function airship() {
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
function land(g, w, h, base) {
  const r = rng(11), hill = (c, top, amp, f, ph) => { for (let x = 0; x < w; x++) { const X = x - w / 2, y = Math.round(top - Math.sin(X * f + ph) * amp - Math.sin(X * f * 2.7 + ph * 2) * amp * 0.35); R(g, typeof c === 'function' ? c(X) : c, x, y, 1, h - y); } };
  // mountains with snow, hazy with distance
  for (let x = 0; x < w; x++) { const X = x - w / 2 + 900, p = Math.abs((X % 92) - 46) / 46, q = Math.abs((X % 57) - 28) / 28, y = Math.round(base - 74 + p * 30 + q * 9 + Math.sin(X) * 1), lit = X % 92 < 46; R(g, lit ? '#a9b4e0' : '#8794cf', x, y, 1, 90); if (y < base - 50) R(g, lit ? '#e2e6fa' : '#fffaf0', x, y, 1, Math.max(0, base - 54 - y + (x * 7 % 5))); }
  hill('#7fc3a6', base - 38, 5, 0.021, 1);
  // the sea catching the light
  R(g, '#58b7df', 0, base - 34, w, 16); for (let i = 0; i < w / 5; i++) R(g, i % 3 ? '#9fe0f2' : '#fff6d8', r() * w, base - 33 + r() * 13, 2 + r() * 7, 1);
  hill('#63b56b', base - 22, 4, 0.028, 4);
  // a town by the water
  for (let i = 0; i < 15; i++) { const x = w / 2 + 108 + i * 9 + r() * 4, y = base - 27 + r() * 6, q = 6 + (r() * 3 | 0), roof = ['#d8604a', '#c9531f', '#8d4fc0'][i % 3]; R(g, '#fff1d6', x, y, q, 8); R(g, '#e0c9a6', x + q - 2, y, 2, 8); for (let k = 0; k < 4; k++) R(g, roof, x - 1 + k, y - k - 1, q + 2 - k * 2, 1); R(g, '#4a5fa8', x + 2, y + 3, 1, 2); }
  R(g, '#fff1d6', w / 2 + 152, base - 46, 7, 26); R(g, '#e0c9a6', w / 2 + 157, base - 46, 2, 26); for (let k = 0; k < 8; k++) R(g, '#22a094', w / 2 + 151 + k / 2, base - 47 - k, 9 - k, 1);
  // little round trees
  for (let i = 0; i < w / 9; i++) { const x = r() * w, y = base - 14 + r() * 9, q = 3 + r() * 4 | 0; if (Math.abs(x - w / 2) < 92) continue; R(g, '#5f3327', x - 1, y, 2, q + 2); disc(g, '#2e6b4a', x, y - q + 1, q + 1); disc(g, '#4f9d57', x - 1, y - q, q); disc(g, '#8cc95e', x - 2, y - q - 1, Math.max(1, q >> 1)); }
  hill('#7cc552', base - 3, 2.5, 0.017, 2); hill('#93d65c', base, 2.5, 0.017, 2);
  // road, then grass and flowers
  for (let y = base + 26; y < h; y++) { const k = (y - base - 26) / 60, cx = w / 2 + Math.sin(k * 2.2) * 16, hw = 17 + k * 34; R(g, '#c9a05e', cx - hw - 2, y, hw * 2 + 4, 1); R(g, '#efcf8e', cx - hw, y, hw * 2, 1); }
  for (let i = 0; i < w * h / 420; i++) { const x = r() * w, y = base + 8 + r() * (h - base - 8), k = (y - base - 26) / 60; if (Math.abs(x - w / 2 - Math.sin(k * 2.2) * 16) < 22 + k * 34 && k > -0.1) { R(g, '#dcb673', x, y, 3, 1); continue; } const c = r() < 0.5 ? '#6fb548' : '#b4ea72'; R(g, c, x, y, 1, 3); R(g, c, x + 2, y + 1, 1, 2); R(g, c, x - 2, y + 1, 1, 2); }
  for (let i = 0; i < w * h / 700; i++) { const x = r() * w | 0, y = base + 14 + r() * (h - base - 14) | 0, k = (y - base - 26) / 60; if (Math.abs(x - w / 2 - Math.sin(k * 2.2) * 16) < 26 + k * 34) continue; const c = ['#ffffff', '#ffd23f', '#f27c9b', '#b07be0'][i % 4]; R(g, '#3f8a45', x, y + 1, 1, 3); R(g, c, x - 1, y, 3, 1); R(g, c, x, y - 1, 1, 3); R(g, '#d9912a', x, y, 1, 1); }
}

export function makeScene(canvas) {
  const g = canvas.getContext('2d'), cart = wagon(), ship = airship(), clouds = [cloud(3, 92), cloud(8, 62), cloud(21, 120), cloud(33, 46)];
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
    for (const d of [-1, 1]) { const px = cx + d * 128; R(g, INK, px - 1, top + 26, 4, 96); R(g, '#9a5a34', px, top + 27, 2, 95); for (let i = 0; i <= 40; i++) { const k = i / 40, x = cx + d * (88 + 40 * k), y = top + 20 + 8 * k + Math.sin(k * Math.PI) * 11; R(g, INK, x, y, 1, 1); if (i % 8 === 4) { const c = ['#ffd23f', '#f27c9b', '#fffaf0', '#b07be0', '#f5812f'][(i / 8) | 0], s = Math.round(Math.sin(t * 2 + i) * 0.7); for (let q = 0; q < 6; q++) R(g, c, x - 3 + (q >> 1) + (q > 3 ? s : 0), y + 1 + q, 6 - (q >> 1) * 2, 1); } } }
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
