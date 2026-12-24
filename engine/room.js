// Builds the inside of a house from a short description.
import { paintFloor } from '../art/ground.js';
import { INK } from '../sprites.js';
import { timbered, masonry, wood } from '../art/things.js';
const PAPER = { cream: ['#7d5a3c', '#a98258', '#c9a578', '#dfc29a', '#f0dcb8'], green: ['#4c6446', '#6d8a62', '#8da980', '#adc59e', '#cddfbe'], rose: ['#84504a', '#ab7468', '#cb988a', '#e0b6a6', '#f2d4c6'], blue: ['#465680', '#667aa8', '#8a9ec6', '#aebedc', '#d0dcee'] };
/** Puts a thing in a place. x is its left edge and y the line it stands on */
export const stand = (t, x, y, more = {}) => ({ img: t.img ?? t, foot: t.foot ?? 0, x: x - (t.pad ?? 0), y, rect: t.solid ? [x - (t.pad ?? 0) + t.solid[0], y + t.solid[1], t.solid[2], t.solid[3]] : null, ...more });
/** o: { w, h (pixels, floor and walls), paper, floor, things, people, looks, out: door back outside, rugs: [[img, x, y]], hangings: [[img, x, y]] } */
export function room(o) {
  const { w, h } = o, wall = 52, side = 8, c = document.createElement('canvas'); c.width = w; c.height = h + 10; const g = c.getContext('2d'), P = PAPER[o.paper ?? 'cream'], mid = w >> 1;
  g.fillStyle = INK; g.fillRect(0, 0, w, h); g.drawImage(paintFloor(w - side * 2, h - wall - 8, o.floor), side, wall);
  const put = (col, x, y, a = 1, b = 1) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), a, b); }, low = 16;
  timbered(put, side, 2, w - side * 2, wall - low, P, w % 13, Math.round((w - side * 2) / 24), 1); // panels
  for (let x = side; x < w - side; x += 8) { wood(put, x, wall - low + 2, 7, low - 2, 2.5, true); put('#2f1b17', x + 7, wall - low + 2, 1, low - 2); } wood(put, side, wall - low, w - side * 2, 3, 4.2); put('#2f1b17', side, wall - low + 3, w - side * 2, 1); wood(put, side, wall - 3, w - side * 2, 3, 1.6); // boards below them
  g.globalAlpha = 0.4; g.fillStyle = '#120a20'; g.fillRect(side, wall, w - side * 2, 4); g.globalAlpha = 0.22; g.fillRect(side, wall + 4, w - side * 2, 5); g.fillRect(side, wall, 5, h - wall - 8); g.globalAlpha = 1;
  for (const x of [1, w - side + 1]) { put(INK, x - 1, 0, 8, h); wood(put, x, 0, 6, h - 2, 2.6, true); } put(INK, 0, h - 9, w, 9); wood(put, 1, h - 8, w - 2, 5, 2.6); put('#b2804f', 1, h - 8, w - 2, 1);
  for (const [img, x, y] of [...(o.rugs ?? []), ...(o.hangings ?? [])]) g.drawImage(img, x, y);
  // the way out: a gap in the front wall with a mat
  g.fillStyle = INK; g.fillRect(mid - 15, h - 9, 30, 19); g.drawImage(paintFloor(24, 19, o.floor), mid - 12, h - 9); for (const x of [mid - 15, mid + 12]) wood(put, x, h - 8, 3, 17, 3, true); for (let y = 0; y < 9; y++) for (let x = 0; x < 20; x++) put(y === 0 || y === 8 || x === 0 || x === 19 ? '#5a1230' : (x + y) % 3 ? '#c8324a' : '#8f1c3f', mid - 10 + x, h - 19 + y);
  // light falling from the windows
  for (const x of o.light ?? []) { g.globalAlpha = 0.17; g.fillStyle = '#fff3b0'; for (let i = 0; i < 46; i++) g.fillRect(x - 6 + i * 0.35, wall + 4 + i, 24, 1); g.globalAlpha = 1; }
  // the beams overhead, which stand a little higher than the walls
  const crown = document.createElement('canvas'); crown.width = w; crown.height = 18; { const q = crown.getContext('2d'), up = (col, x, y, a = 1, b = 1) => { q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), a, b); }; up(INK, 0, 0, w, 18); wood(up, 1, 1, w - 2, 5, 3.8); up('#d3a56e', 1, 1, w - 2, 1); up(INK, 1, 6, w - 2, 1); wood(up, 1, 12, w - 2, 4, 2.8); up(INK, 1, 16, w - 2, 1); for (let x = 1; x < w; x += 24) { wood(up, x, 1, 6, 15, 3.2, true); up(INK, x + 6, 6, 1, 10); up('#d3a56e', x, 1, 1, 15); } }
  return { title: o.title, crown, w, h: h + 8, ground: c, indoors: true, music: o.music, people: o.people ?? [], things: o.things ?? [], looks: o.looks ?? [], above: o.above, solids: [[0, 0, w, wall + 3], [0, 0, side + 1, h], [w - side - 1, 0, side + 1, h], [0, h - 9, mid - 13, 30], [mid + 13, h - 9, w, 30]], doors: [{ at: [mid - 13, h - 3, 26, 14], push: 'front', ...o.out, face: 'front' }] };
}
/** A fire that flickers in a hearth. x and y are the middle of its base */
export function fire(g, x, y, t) {
  g.globalAlpha = 0.16 + Math.sin(t * 9) * 0.02; g.fillStyle = '#ffb347'; for (const r of [34, 24, 15]) { g.beginPath(); g.ellipse(x, y + 4, r * 1.3, r * 0.8, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#5a3524'; g.fillRect(x - 9, y - 3, 18, 4);
  for (let i = 0; i < 7; i++) { const h = 7 + Math.sin(t * (8 + i) + i * 2) * 3 + (3 - Math.abs(i - 3)) * 3; for (const [k, c] of [[1, '#e2502e'], [0.66, '#ff9a2e'], [0.34, '#ffe27a']]) { g.fillStyle = c; g.fillRect(Math.round(x - 8 + i * 2.4), Math.round(y - 3 - h * k), 3, Math.round(h * k)); } }
}
