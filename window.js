// The text windows: bands of colour inside a bevelled silver frame, drawn pixel by pixel so they match the art.
export const COLOURS = {
  Blue: ['#5b63c9', '#2f36a0', '#0d0f4a'],
  Plum: ['#b0406a', '#7a1f4c', '#2f0b26'],
  Green: ['#3f9a78', '#1c6152', '#07282b'],
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** A picture of a window, `w` by `h` art pixels */
export function frame(w, h, colour) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const CUT = [4, 2, 1, 1]; // how much each of the first rows is cut in at the corners
  const shape = (inset, fill) => { for (let y = inset; y < h - inset; y++) { const d = Math.min(y - inset, h - inset - 1 - y), cut = CUT[d + (inset ? 1 : 0)] ?? 0; g.fillStyle = typeof fill === 'function' ? fill(y) : fill; g.fillRect(inset + cut, y, w - (inset + cut) * 2, 1); } };
  const stops = (COLOURS[colour] ?? COLOURS.Blue).map(hex);
  const band = (y) => { const k = Math.min(1, Math.max(0, Math.floor((y - 4) / 3) * 3 / (h - 8))) * 2, i = Math.min(1, Math.floor(k)); return `rgb(${stops[i].map((v, n) => Math.round(v + (stops[i + 1][n] - v) * (k - i)))})`; };
  shape(0, '#17101f'); shape(1, '#fbfbff'); shape(2, '#c3c6da'); shape(3, '#6d7096'); shape(4, band);
  // Light falls from the top left, so the far edges of the frame are darker
  g.fillStyle = '#9da1bf'; g.fillRect(5, h - 2, w - 10, 1); g.fillRect(w - 2, 5, 1, h - 10); g.fillStyle = '#777a9e'; g.fillRect(5, h - 3, w - 10, 1); g.fillRect(w - 3, 5, 1, h - 10);
  return c;
}
