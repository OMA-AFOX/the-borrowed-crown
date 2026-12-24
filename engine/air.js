// What's between you and the picture: weather, darkness, lamplight, and the grey of the Hush.
import { P, hash, noise, pick } from '../art/ground.js';
import { cloud } from '../scene.js';
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const drift = (n, f) => (g, cx, cy, t, W, H) => { for (let i = 0; i < n; i++) f(g, i, t, W, H, cx, cy); }, wrap = (v, m) => ((v % m) + m) % m;
export const AIR = {
  petals: drift(9, (g, i, t, W, H, cx, cy) => px(g, i % 3 ? '#fff4d6' : '#ffc2d1', wrap(i * 137 + t * (9 + (i % 3) * 4) - cx, W + 20) - 10, wrap(i * 71 + Math.sin(t * 0.7 + i) * 18 + t * 5 - cy, H), Math.sin(t * 3 + i) > 0 ? 2 : 1)),
  leaves: drift(12, (g, i, t, W, H, cx, cy) => px(g, ['#e2502e', '#ffb347', '#c98a24'][i % 3], wrap(i * 137 + t * (24 + (i % 3) * 9) - cx, W + 20) - 10, wrap(i * 71 + Math.sin(t * 1.3 + i) * 14 + t * 14 - cy, H), Math.sin(t * 5 + i) > 0 ? 3 : 1, Math.sin(t * 5 + i) > 0 ? 1 : 2)),
  heather: drift(16, (g, i, t, W, H, cx, cy) => px(g, i % 3 ? '#e8c8f0' : '#fff4d6', wrap(i * 97 + t * (52 + (i % 4) * 18) - cx, W + 20) - 10, wrap(i * 53 + Math.sin(t * 1.1 + i) * 9 - cy, H), 2)),
  snow: drift(80, (g, i, t, W, H, cx, cy) => px(g, i % 4 ? '#ffffff' : '#c4d4ee', wrap(i * 61 + t * (6 + (i % 5) * 4) + Math.sin(t + i) * 6 - cx, W + 8) - 4, wrap(i * 47 + t * (20 + (i % 4) * 9) - cy, H + 6) - 3, i % 3 ? 1 : 2, i % 3 ? 1 : 2)),
  dust: drift(22, (g, i, t, W, H, cx, cy) => { g.globalAlpha = 0.6; px(g, '#f6dcb0', wrap(i * 113 + t * (40 + (i % 5) * 16) - cx, W + 20) - 10, wrap(i * 59 + Math.sin(t + i) * 5 - cy, H), 2 + (i % 3)); g.globalAlpha = 1; }),
  embers: drift(26, (g, i, t, W, H, cx, cy) => px(g, i % 3 ? '#ffb347' : '#ffe27a', wrap(i * 83 + Math.sin(t * 1.5 + i) * 14 - cx, W), wrap(i * 57 - t * (16 + (i % 5) * 7) - cy, H), 1, i % 4 ? 1 : 2)),
  rain: drift(90, (g, i, t, W, H, cx, cy) => { g.globalAlpha = 0.5; const x = wrap(i * 71 - t * 90 - cx, W + 20) - 10, y = wrap(i * 37 + t * 420 - cy, H + 20) - 10; px(g, '#d8ecff', x, y, 1, 5); px(g, '#d8ecff', x - 1, y + 4, 1, 4); g.globalAlpha = 1; }),
  mist: drift(9, (g, i, t, W, H, cx, cy) => { g.globalAlpha = 0.1; g.fillStyle = '#eef6ff'; const x = wrap(i * 173 + t * (5 + (i % 3) * 3) - cx * 0.9, W + 260) - 130, y = wrap(i * 67 - cy * 0.9, H + 60) - 30; for (let k = 0; k < 5; k++) g.fillRect(Math.round(x - 90 + k * 14), Math.round(y + k * 5 - 10), 180 - k * 28 + (k % 2) * 20, 9); g.globalAlpha = 1; }),
  fireflies: drift(16, (g, i, t, W, H, cx, cy) => { if (Math.sin(t * 1.4 + i * 2.3) < 0.1) return; const x = wrap(i * 131 + Math.sin(t * 0.6 + i) * 22 - cx, W), y = wrap(i * 79 + Math.cos(t * 0.5 + i * 2) * 16 - cy, H); g.globalAlpha = 0.3; px(g, '#e6ff9a', x - 1, y - 1, 3, 3); g.globalAlpha = 1; px(g, '#faffc8', x, y); }),
  drops: drift(12, (g, i, t, W, H, cx, cy) => { const k = (t * 0.9 + i * 0.37) % 1, x = wrap(i * 149 - cx, W), y = wrap(i * 83 - cy, H); px(g, '#bfeaf4', x, y - 20 + k * 20, 1, 3); if (k > 0.9) px(g, '#e6fbff', x - 2, y + 2, 5, 1); }),
};
let dim, dg;
/** Darkens everything to `colour`, except round the lights. Each light is [x, y, radius, colour?] on the screen */
export function night(g, W, H, colour, lights, t) {
  if (!dim) { dim = document.createElement('canvas'); dg = dim.getContext('2d'); } if (dim.width !== W || dim.height !== H) { dim.width = W; dim.height = H; }
  dg.globalCompositeOperation = 'source-over'; dg.fillStyle = colour; dg.fillRect(0, 0, W, H); dg.globalCompositeOperation = 'source-over';
  // Light falls off in steps, as it would with only a few colours to spare. The dimmest ring of every lamp goes down before the next
  for (let ring = 0; ring < 9; ring++) for (const [x, y, r0, c = '#fff0cf'] of lights) { if (x + r0 < 0 || y + r0 < 0 || x - r0 > W || y - r0 > H) continue; const r = (r0 + Math.sin(t * 7 + x) * 1.2) * (1 - ring * 0.095); dg.globalAlpha = 0.13 + ring * 0.055; dg.fillStyle = c; for (let j = -Math.floor(r * 0.8); j <= r * 0.8; j++) { const q = Math.round(Math.sqrt(1 - (j / (r * 0.8 + 0.5)) ** 2) * r); dg.fillRect(Math.round(x) - q, Math.round(y) + j, q * 2, 1); } } dg.globalAlpha = 1;
  g.globalCompositeOperation = 'multiply'; g.drawImage(dim, 0, 0); g.globalCompositeOperation = 'source-over';
}
export function wash(g, W, H, colour) { g.globalCompositeOperation = 'multiply'; g.fillStyle = colour; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
/** Takes the colour out, 0 to 1 */
export function hush(g, W, H, k) { if (k <= 0) return; g.globalAlpha = k; g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.globalAlpha = k * 0.28; g.fillStyle = '#9aa2c0'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }

const SKIES = { day: P('#2f7fd6', '#3f8edf', '#5aa4ea', '#7bbaf0', '#a0d0f4', '#c8e6f8'), night: P('#0a0e2a', '#10163a', '#182048', '#222c5a', '#2f3c70', '#40508a'), dusk: P('#3a2c6a', '#6a3f86', '#a8548a', '#e27a7a', '#f7ab6e', '#ffe0a0') }; let skyAt = '', skyPic, clouds;
/** Open sky with clouds going past, for anything that flies. kind: 'day', 'night' or 'dusk' */
export function sky(g, W, H, t, kind = 'day') {
  if (kind === true) kind = 'night'; else if (!kind) kind = 'day'; const key = `${W}x${H}${kind}`;
  if (key !== skyAt) { skyAt = key; skyPic = document.createElement('canvas'); skyPic.width = W; skyPic.height = H; const q = skyPic.getContext('2d'), img = q.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let c = pick(SKIES[kind], y / H + (noise(x * 0.3, y, 30, 5) - 0.5) * 0.12, x, y); if (kind === 'night' && hash(x, y, 31) > 0.9972) c = [255, 248, 222]; const k = (y * W + x) * 4; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; } q.putImageData(img, 0, 0); }
  g.drawImage(skyPic, 0, 0); clouds ??= [3, 8, 14, 21].map((s, i) => cloud(s, 70 + i * 26)); for (let i = 0; i < 9; i++) { const c = clouds[i % 4], v = 7 + (i % 4) * 6, x = wrap(i * 151 - t * v, W + 260) - 160, y = (i * 67) % Math.max(60, H - 20) - 12; g.globalAlpha = kind === 'night' ? 0.16 : 0.85; g.drawImage(c, Math.round(x), Math.round(y)); } g.globalAlpha = 1;
}
