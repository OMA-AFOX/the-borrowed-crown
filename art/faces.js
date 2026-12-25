// Portraits, made from the sprites: the head, drawn twice as fine with its corners rounded off, on a small lit panel. Everybody who has a sprite has a face.
import { crown } from '../sprites.js';
const W = 18, H = 17, made = new WeakMap();
/** Doubles a picture and rounds the stair-steps, without inventing any new colours */
function double(src) {
  const w = src.width, h = src.height, a = new Uint32Array(src.getContext('2d').getImageData(0, 0, w, h).data.buffer), c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d'), out = g.createImageData(w * 2, h * 2), b = new Uint32Array(out.data.buffer), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = at(x, y), u = at(x, y - 1), r = at(x + 1, y), l = at(x - 1, y), d = at(x, y + 1), i = y * 2 * w * 2 + x * 2; b[i] = l === u && l !== d && u !== r ? u : p; b[i + 1] = u === r && u !== l && r !== d ? r : p; b[i + w * 2] = d === l && d !== r && l !== u ? l : p; b[i + w * 2 + 1] = r === d && r !== u && d !== l ? d : p; }
  g.putImageData(out, 0, 0); return c;
}
/** The face of somebody with these pictures. `size` 1 is for talking, 2 is for the status page. `crowned` puts the crown on */
export function face(pics, { size = 1, crowned = false } = {}) {
  const img = pics?.front?.[0]; if (!img?.getContext) return null; const key = `${size}${crowned}`, had = made.get(img) ?? {}; if (had[key]) return copy(had[key]);
  const all = document.createElement('canvas'); all.width = 28; all.height = 38; const q = all.getContext('2d'); q.drawImage(img, 0, 8); if (crowned) q.drawImage(crown(), 5, 4);
  const d = q.getImageData(0, 0, 28, 38).data; let top = 0; find: for (let y = 0; y < 38; y++) for (let x = 0; x < 28; x++) if (d[(y * 28 + x) * 4 + 3] > 200) { top = y; break find; }
  let head = document.createElement('canvas'); head.width = W; head.height = H; head.getContext('2d').drawImage(all, -4, -(top - 1 + (crowned ? 3 : 0))); for (let i = 0; i < size; i++) head = double(head);
  const k = 2 ** size, c = document.createElement('canvas'); c.width = W * k + 4; c.height = H * k + 3; const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#17101f'; g.fillRect(0, 0, w, h); g.fillStyle = '#c3c6da'; g.fillRect(1, 1, w - 2, h - 2); g.fillStyle = '#6d7096'; g.fillRect(2, h - 2, w - 3, 1); g.fillRect(w - 2, 2, 1, h - 3);
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const v = Math.hypot((x - w * 0.36) / w, (y - h * 0.3) / h) + ((x + y) % 2) * 0.035; g.fillStyle = v < 0.2 ? '#8f9be0' : v < 0.36 ? '#6f7bd0' : v < 0.54 ? '#525cb4' : '#3b4391'; g.fillRect(x, y, 1, 1); }
  g.drawImage(head, 0, 0, W * k, h - 3, 2, 2, W * k, h - 3 - 1); had[key] = c; made.set(img, had); return copy(c);
}
const copy = (c) => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); n.className = 'face'; return n; };
