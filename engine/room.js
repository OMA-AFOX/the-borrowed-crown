// Builds the inside of a house from a short description.
import { paintFloor, noise } from '../art/ground.js';
import { INK } from '../sprites.js';
const PAPER = { cream: ['#e8d2a8', '#dcc294', '#b98a5c'], green: ['#a9c49a', '#99b58a', '#5f7f5a'], rose: ['#e6b8a8', '#d9a797', '#a8655a'], blue: ['#a4b8d8', '#94a8cc', '#56689a'], stone: ['#9a95aa', '#8b859c', '#5d5872'] };
/** Puts a thing in a place. x is its left edge and y the line it stands on */
export const stand = (t, x, y, more = {}) => ({ img: t.img ?? t, foot: t.foot ?? 0, x: x - (t.pad ?? 0), y, rect: t.solid ? [x - (t.pad ?? 0) + t.solid[0], y + t.solid[1], t.solid[2], t.solid[3]] : null, ...more });
/** o: { w, h (pixels, floor and walls), paper, floor, things, people, looks, out: door back outside, rugs: [[img, x, y]], hangings: [[img, x, y]] } */
export function room(o) {
  const { w, h } = o, wall = 52, side = 8, c = document.createElement('canvas'); c.width = w; c.height = h + 10; const g = c.getContext('2d'), P = PAPER[o.paper ?? 'cream'], mid = w >> 1;
  g.fillStyle = INK; g.fillRect(0, 0, w, h); g.drawImage(paintFloor(w - side * 2, h - wall - 8, o.floor), side, wall);
  for (let y = 6; y < wall; y++) for (let x = side; x < w - side; x++) { const low = y > wall - 17; g.fillStyle = low ? (y === wall - 16 ? '#d0a070' : y > wall - 4 ? '#5a3524' : (x - side) % 12 === 0 ? '#66402e' : (x - side) % 12 === 1 ? '#b98a5c' : noise(x * 2, y, 9, 2) > 0.5 ? '#91603f' : '#855738') : (x + (y >> 3) * 0) % 10 < 5 ? P[0] : P[1]; if (!low && x % 10 === 7 && y % 10 === (Math.floor(x / 10) % 2 ? 3 : 8)) g.fillStyle = P[2]; g.fillRect(x, y, 1, 1); }
  g.fillStyle = '#3f2620'; g.fillRect(side, 3, w - side * 2, 4); g.fillStyle = '#8a5a3c'; g.fillRect(side, 3, w - side * 2, 1); g.globalAlpha = 0.28; g.fillStyle = '#1a1030'; g.fillRect(side, wall, w - side * 2, 6); g.fillRect(side, wall, 3, h - wall - 8); g.globalAlpha = 1;
  for (const [img, x, y] of [...(o.rugs ?? []), ...(o.hangings ?? [])]) g.drawImage(img, x, y);
  // the way out: a gap in the front wall with a mat
  g.drawImage(paintFloor(24, 18, o.floor), mid - 12, h - 8); g.fillStyle = '#8f1c3f'; g.fillRect(mid - 10, h - 17, 20, 9); g.fillStyle = '#d8304a'; g.fillRect(mid - 9, h - 16, 18, 7);
  // light falling from the windows
  for (const x of o.light ?? []) { g.globalAlpha = 0.17; g.fillStyle = '#fff3b0'; for (let i = 0; i < 46; i++) g.fillRect(x - 6 + i * 0.35, wall + 4 + i, 24, 1); g.globalAlpha = 1; }
  return { title: o.title, w, h: h + 8, ground: c, indoors: true, music: o.music, people: o.people ?? [], things: o.things ?? [], looks: o.looks ?? [], above: o.above, solids: [[0, 0, w, wall + 3], [0, 0, side + 1, h], [w - side - 1, 0, side + 1, h], [0, h - 9, mid - 13, 30], [mid + 13, h - 9, w, 30]], doors: [{ at: [mid - 13, h - 3, 26, 14], push: 'front', ...o.out, face: 'front' }] };
}
/** A fire that flickers in a hearth. x and y are the middle of its base */
export function fire(g, x, y, t) {
  g.globalAlpha = 0.16 + Math.sin(t * 9) * 0.02; g.fillStyle = '#ffb347'; for (const r of [34, 24, 15]) { g.beginPath(); g.ellipse(x, y + 4, r * 1.3, r * 0.8, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#5a3524'; g.fillRect(x - 9, y - 3, 18, 4);
  for (let i = 0; i < 7; i++) { const h = 7 + Math.sin(t * (8 + i) + i * 2) * 3 + (3 - Math.abs(i - 3)) * 3; for (const [k, c] of [[1, '#e2502e'], [0.66, '#ff9a2e'], [0.34, '#ffe27a']]) { g.fillStyle = c; g.fillRect(Math.round(x - 8 + i * 2.4), Math.round(y - 3 - h * k), 3, Math.round(h * k)); } }
}
