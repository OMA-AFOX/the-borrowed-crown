// Turns a list of solid shapes into a shaded pixel drawing, lit from the top left. The big enemies in battles are made this way,
// and the same list drawn smaller is how they look on the map.
import { hash, noise } from './ground.js';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), INK = [23, 16, 31];
const made = {};
/** Eight shades of a colour: purple in the darks and warm in the lights */
export function ramp(colour) { return made[colour] ??= (() => { const c = hex(colour), dark = [38, 14, 62], warm = [255, 244, 206]; return [mix(mix(c, dark, 0.78), [0, 0, 0], 0.15), mix(c, dark, 0.6), mix(c, dark, 0.4), mix(c, dark, 0.2), c, mix(c, warm, 0.26), mix(c, warm, 0.52), mix(c, warm, 0.8)]; })(); }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5);
// What a surface is like. Each gives a little to add to the light, from the place on the part and on the page
const GRAIN = {
  fur: (x, y, s) => (noise(x * 1.9 + y * 0.9, y * 0.55 - x * 0.2, 3.2, s) - 0.5) * 2.6 + ((x * 2 + y * 3) % 7 === 0 ? 0.6 : 0),
  feather: (x, y, s) => { const r = Math.floor(y / 4), u = (x + (r & 1) * 3) % 6; return (u === 0 ? -1.2 : u === 2 ? 0.7 : 0) + (y % 4 === 3 ? -0.9 : 0) + (noise(x, y, 4, s) - 0.5); },
  scale: (x, y, s) => { const r = Math.floor(y / 3), u = (x + (r & 1) * 2) % 4; return (y % 3 === 2 && u !== 1 ? -1.3 : u === 1 && y % 3 === 0 ? 0.9 : 0) + (noise(x, y, 5, s) - 0.5) * 0.9; },
  cloth: (x, y, s) => (noise(x * 1.6, y * 0.3, 4, s) - 0.5) * 2.4 + (hash(x, y, s) - 0.5) * 0.4, shell: (x, y, s) => (noise(x, y, 6, s) - 0.5) * 2 + (noise(x, y, 2.4, s + 1) - 0.5) * 1.6,
  wood: (x, y, s) => (noise(x * 2.4, y * 0.3, 4, s) - 0.5) * 3, metal: (x, y, s) => (noise(x * 0.4, y * 1.4, 5, s) - 0.5) * 1 + (hash(x, y, s) > 0.985 ? 2 : 0), stone: (x, y, s) => (noise(x, y, 4, s) - 0.5) * 2.6 + (hash(x, y, s) - 0.5) * 1.1 - (noise(x, y, 9, s + 2) > 0.47 && noise(x, y, 9, s + 2) < 0.52 ? 1.6 : 0),
  leaf: (x, y, s) => (hash(x >> 1, y >> 1, s) - 0.5) * 3.2 + (noise(x, y, 5, s) - 0.5) * 1.6, skin: (x, y, s) => (noise(x, y, 5, s) - 0.5) * 1.2, smooth: () => 0,
  paper: (x, y, s) => (y % 5 === 2 && hash(x >> 1, y, s) > 0.35 ? -1.6 : 0) + (noise(x, y, 7, s) - 0.5) * 0.7,
};
/**
 * parts, from the back to the front:
 *   ['ball', x, y, rx, ry, colour, { rot, grain, glow }]   an egg shape. rot is in degrees
 *   ['limb', x1, y1, r1, x2, y2, r2, colour, {}]           a round bar that can taper
 *   ['flat', [[x, y], ...], colour, { tilt }]              a flat shape. tilt is how light it is, -3 to 3
 *   ['line', [[x, y], ...], width, colour]                 no shading at all
 *   ['dot', x, y, r, colour]                               the same, but round. Eyes
 * All in pixels at full size. `scale` draws the same thing smaller or bigger.
 */
export function sculpt({ w, h, parts, seed = 1 }, scale = 1) {
  const W = Math.ceil(w * scale) + 2, H = Math.ceil(h * scale) + 2, id = new Int16Array(W * H).fill(-1), lit = new Float32Array(W * H), s = scale;
  parts.forEach((p, n) => {
    const kind = p[0], o = p.at(-1)?.constructor === Object ? p.at(-1) : {};
    const each = (x0, y0, x1, y1, f) => { for (let y = Math.max(0, Math.floor(y0 * s)); y <= Math.min(H - 3, Math.ceil(y1 * s)); y++) for (let x = Math.max(0, Math.floor(x0 * s)); x <= Math.min(W - 3, Math.ceil(x1 * s)); x++) { const v = f((x + 0.5) / s, (y + 0.5) / s); if (v !== null) { const i = (y + 1) * W + x + 1; id[i] = n; lit[i] = v; } } };
    if (kind === 'ball') { const [, X, Y, rx, ry] = p, a = (o.rot ?? 0) * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), r = Math.max(rx, ry); each(X - r, Y - r, X + r, Y + r, (x, y) => { const u = ((x - X) * c + (y - Y) * q) / rx, v = (-(x - X) * q + (y - Y) * c) / ry, d = u * u + v * v; if (d > 1) return null; const nx = u * c - v * q, ny = u * q + v * c, z = Math.sqrt(1 - d); return 1.35 + (-nx * 0.62 - ny * 0.86) * 3 + z * 2.7; }); }
    else if (kind === 'limb') { const [, x1, y1, r1, x2, y2, r2] = p, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, r = Math.max(r1, r2); each(Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => { const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)), R = r1 + (r2 - r1) * t, a = (x - x1 - dx * t) / R, b = (y - y1 - dy * t) / R, d = a * a + b * b; return d > 1 ? null : 1.35 + (-a * 0.62 - b * 0.86) * 3 + Math.sqrt(1 - d) * 2.7; }); }
    else if (kind === 'flat') { const pts = p[1], xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs); each(x0, y0, x1, y1, (x, y) => { let ok = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) ok = !ok; } return ok ? 4.1 + (o.tilt ?? 0) - ((y - y0) / (y1 - y0 || 1)) * 1.3 - ((x - x0) / (x1 - x0 || 1)) * 0.9 : null; }); }
    else if (kind === 'line') { const pts = p[1], r = Math.max(p[2] / 2, 0.55 / s); for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1; each(Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => { const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)); return Math.hypot(x - x1 - dx * t, y - y1 - dy * t) > r ? null : 99; }); } }
    else if (kind === 'dot') { const [, X, Y, r0] = p, r = Math.max(r0, 0.6 / s); each(X - r, Y - r, X + r, Y + r, (x, y) => (Math.hypot(x - X, y - Y) > r ? null : 99)); }
  });
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : id[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, n = id[i]; let col;
    if (n < 0) { const m = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => at(x + a, y + b)).find((q) => q >= 0); if (m === undefined) continue; if (parts[m].at(-1)?.glow) continue; col = INK; }
    else {
      const p = parts[n], o = p.at(-1)?.constructor === Object ? p.at(-1) : {}, colour = { ball: p[5], limb: p[7], flat: p[2], line: p[3], dot: p[4] }[p[0]];
      if (lit[i] === 99) col = hex(colour); else { let v = lit[i] + (GRAIN[o.grain ?? 'skin'](x, y, seed + n) * Math.min(1, 0.45 + s * 0.55)) + BAYER[(y & 3) * 4 + (x & 3)] * 0.55 + (o.lift ?? 0); const under = at(x - 1, y) > n || at(x, y - 1) > n || at(x - 1, y - 1) > n, edge = at(x + 1, y) !== n && at(x + 1, y) < n || at(x, y + 1) !== n && at(x, y + 1) < n; if (under) v -= 1.9; else if (at(x - 2, y - 2) > n) v -= 0.9; if (edge) v -= 0.8; if (o.glow) v = Math.max(4, v + 1.5); col = ramp(colour)[Math.max(0, Math.min(7, Math.round(v)))]; }
    }
    const q = i * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
