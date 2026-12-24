// A play, seen from the front, with the audience's heads along the bottom. You're Tam, in the wings, with the prompt book.
import { person, INK, crown } from '../sprites.js';
import { wagon } from '../scene.js';
import { weather } from '../art/things.js';
import { backdrop } from '../art/backdrops.js';
const FRAME = [0, 1, 0, 2]; let cart;
/**
 * o: { view, api, place (a backdrop), dim (a colour over it), crowd: [looks for npc], cloth(g, x, y, t): paints the scenery behind the actors, 82 wide and 45 tall, closed: does it start with the curtain shut }
 */
let camp = null;
/** A theatre built by soldiers: new planks, tent canvas, very straight */
function planks() {
  const c = document.createElement('canvas'); c.width = 200; c.height = 124; const g = c.getContext('2d'), p = (k, x, y, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, W = ['#3a2620', '#7a4a34', '#a56f42', '#c08a58', '#d8a874'];
  const board = (x, y, w, h, up) => { p('#17101f', x - 1, y - 1, w + 2, h + 2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = up ? i : j, v = up ? j : i, k = u % 7, n = (Math.floor(u / 7) * 37 + (v >> 3) * 5) % 9; p(k === 6 ? W[0] : W[k === 0 ? 4 : n < 2 ? 1 : n < 6 ? 2 : 3], x + i, y + j); } };
  board(14, 87, 172, 35, false); board(36, 26, 23, 62, true); board(141, 26, 23, 62, true); board(30, 18, 140, 23, false);
  for (let i = 0; i < 160; i++) { const e = Math.abs(i - 80) / 80, top = 2 + Math.round(e * 12), s = Math.floor(i / 10) % 2; for (let j = top; j < 21 + ((i % 10) > 1 && (i % 10) < 8 ? 3 : 0); j++) p(j === top ? '#17101f' : s ? ['#8f1c3f', '#b8284a', '#d8405a'][(i + j) % 3 && j > top + 3 ? 1 : 2] : ['#d8ccb4', '#efe6d2', '#fffaec'][j > 16 ? 0 : (i * 3 + j) % 4 ? 1 : 2], 20 + i, j); }
  for (const x of [40, 156]) { p('#17101f', x - 3, 44, 9, 11); p('#ffd23f', x - 2, 45, 7, 8); p('#fff6d8', x, 47, 3, 4); } for (let x = 20; x < 182; x += 18) { p('#17101f', x - 1, 84, 7, 6); p('#c9851f', x, 85, 5, 4); p('#ffe9a0', x + 1, 84, 3, 2); } return c;
}
export function makeStage(o) {
  const { view, api } = o, actors = [], marks = [], tam = { id: 'tam', name: 'Tam', pics: person('tam'), x: -74, y: 91, face: 'right', step: 0 }; cart ??= weather(wagon(), 0.5); let back, size = '', time = 0, curtain = o.closed ? 1 : 0, wanted = curtain, mood = null, light = 1, flash = 0, petals = 0;
  const crowd = (o.crowd ?? []).map((look, i, all) => { const n = Math.min(9, Math.ceil(all.length / 2)), row = Math.floor(i / n), left = all.length - row * n, wide = Math.min(n, left); return { pics: api.looks(look), x: ((i % n) - (wide - 1) / 2) * 27 + (row ? 9 : 0) + ((i * 7) % 5), row, seed: (i * 13) % 7, y: 0, gone: 0, step: 0 }; });
  const wait = api.wait, s = {
    low: false, actors, crowd, tam, wait, curtain: (open) => { wanted = open ? 0 : 1; api.sound.blip(140, 0.1, 0.3); return wait(1); }, flash() { flash = time; api.sound.blip(60, 0.3, 0.6); }, light: (v) => { light = v; }, petals: () => { petals = time; },
    on(id, x, more = {}) { const a = { id, name: { ottoline: 'Dame Ottoline', corvin: 'Corvin', mortimer: 'Mortimer', pim: 'Pim', juniper: 'Captain Juniper', hesper: 'Hesper' }[id], pics: more.pics ?? (more.draw ? null : person(id)), x, y: 91, face: x < 0 ? 'right' : 'left', step: 0, ...more }; actors.push(a); return a; }, off(a) { actors.splice(actors.indexOf(a), 1); },
    async go(a, x, speed = 50) { let was = performance.now(); while (Math.abs(a.x - x) > 1) { await wait(1 / 60); const now = performance.now(), d = Math.min(0.05, (now - was) / 1000) * speed; was = now; a.face = x < a.x ? 'left' : 'right'; a.x += Math.sign(x - a.x) * Math.min(d, Math.abs(x - a.x)); a.step += d / 9; } a.step = 0; },
    async say(name, ...lines) { const a = [tam, ...actors].find((q) => q.name === name); if (a) a.hop = time; return api.say(name, ...lines); }, ask: (name, line, options) => api.ask(name, line, options),
    /** The people watching: 'laugh', 'gasp', 'clap', 'still', 'cry' or null */
    mood(m, seconds = 0) { mood = m; if (m === 'laugh' || m === 'clap') for (let i = 0; i < 9; i++) setTimeout(() => api.sound.blip(m === 'laugh' ? 300 + (i * 97) % 240 : 1400 + (i * 331) % 700, 0.04, m === 'laugh' ? 0.07 : 0.02), i * 90); return seconds ? wait(seconds).then(() => { mood = null; }) : null; },
    /** Something to do, right now. Gives back how many seconds it took */
    async cue(line, button) { const from = performance.now(); await api.ask(null, line, [button]); return (performance.now() - from) / 1000 - line.length * 0.022; },
    leave(n) { crowd.filter((c) => !c.gone).slice(-n).forEach((c, i) => { c.gone = time + i * 0.5; }); },
  };
  s.update = (dt) => { curtain += Math.sign(wanted - curtain) * Math.min(dt * 1.3, Math.abs(wanted - curtain)); };
  s.draw = (g, t) => {
    time = t; const [W, H] = view(), base = Math.round(H > W ? H * 0.66 : H * 0.8), top = base - 118, cx = W >> 1; if (size !== `${W}x${H}`) { size = `${W}x${H}`; const half = document.createElement('canvas'); half.width = W; half.height = H; const q = half.getContext('2d'), b = backdrop(o.place ?? 'fieldNight', W, Math.round((H - base + 34) / 0.58)); q.drawImage(b, 0, H - b.height); if (H > b.height && ['palace', 'court', 'library'].includes(o.place)) { const line = Math.round(b.height * 0.42), strip = line - 16; for (let y = H - b.height - strip + 8; y > -strip; y -= strip) q.drawImage(b, 0, 8, W, strip, 0, y, W, strip); const dark = q.createLinearGradient(0, 0, 0, H - b.height); dark.addColorStop(0, 'rgba(24,10,34,0.85)'); dark.addColorStop(1, 'rgba(24,10,34,0)'); q.fillStyle = dark; q.fillRect(0, 0, W, H - b.height + 8); } else if (H > b.height) { const [r0, g0, b0] = b.getContext('2d').getImageData(3, 1, 1, 1).data; q.fillStyle = `rgb(${r0},${g0},${b0})`; q.fillRect(0, 0, W, H - b.height + 1); q.fillStyle = '#c8d0f0'; for (let i = 0; i < W / 14; i++) q.fillRect((i * 97) % W, (i * 53) % Math.max(1, H - b.height), 1, 1); } back = half; }
    g.drawImage(back, 0, 0); if (o.dim) { g.globalCompositeOperation = 'multiply'; g.fillStyle = o.dim; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    // light spilling off the stage on to the grass
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { g.globalAlpha = 0.05 * light; g.fillStyle = '#ffd27a'; g.beginPath(); g.ellipse(cx, base + 10, 150 - i * 20, 44 - i * 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (o.camp) { camp ??= planks(); g.drawImage(camp, cx - 100, top); } else g.drawImage(cart, cx - 90, top); g.save(); g.beginPath(); g.rect(cx - 41, top + 41, 82, 45); g.clip(); o.cloth?.(g, cx - 41, top + 41, t); g.restore();
    const put = (a) => { const x = Math.round(cx + a.x), jump = a.hop && t - a.hop < 0.26 ? Math.round(Math.sin((t - a.hop) / 0.26 * Math.PI) * 4) : 0, y = Math.round(top + a.y - jump - (a.lift ?? 0)); if (a.draw) return a.draw(g, x, y, t, a); if (a.lie) { g.save(); g.translate(x, y - 6); g.rotate(Math.PI / 2); g.drawImage(a.pics.front[0], -13, -14); g.restore(); return; } const side = a.face !== 'front', img = a.up && a.pics.up ? a.pics.up : (side ? a.pics.side : a.pics.front)[FRAME[Math.floor(a.step) % 4]], sink = a.kneel ? 6 : 0; if (a.face === 'right') { g.save(); g.translate(x + 14, 0); g.scale(-1, 1); g.drawImage(img, 0, 0, 28, 29 - sink, 0, y - 27 + sink, 28, 29 - sink); g.restore(); } else g.drawImage(img, 0, 0, 28, 29 - sink, x - 13, y - 27 + sink, 28, 29 - sink); if (a.crown) g.drawImage(crown(), x - 8, y - 31 + sink); a.holds?.(g, x, y, t); };
    actors.filter((a) => !a.out).forEach(put);
    if (curtain > 0.01) for (const d of [-1, 1]) { const w = Math.round(64 * curtain); for (let i = 0; i < w; i++) { const x = d < 0 ? cx - 63 + i : cx + 62 - i, k = (i + (d < 0 ? 0 : 3)) % 9; g.fillStyle = ['#6a1230', '#8f1c3f', '#b8284a', '#d8405a', '#e2606a', '#d8405a', '#b8284a', '#8f1c3f', '#7a1636'][k]; g.fillRect(x, top + 30, 1, 61); if (k === 4) { g.fillStyle = '#ffd23f'; g.fillRect(x, top + 87, 1, 3); } } }
    put(tam); g.fillStyle = INK; g.fillRect(cx - 70, top + 78, 9, 7); g.fillStyle = '#fffaf0'; g.fillRect(cx - 69, top + 79, 3, 5); g.fillRect(cx - 65, top + 79, 3, 5); g.fillStyle = '#d8304a'; g.fillRect(cx - 66, top + 79, 1, 5); actors.filter((a) => a.out).forEach(put);
    for (const x of [-60, -30, 0, 30, 60]) { const on = light > 0.3 && Math.sin(t * 9 + x) > -0.6; g.fillStyle = INK; g.fillRect(cx + x - 3, top + 89, 6, 4); g.fillStyle = on ? '#fff3b0' : light > 0.3 ? '#ffd23f' : '#7a5a40'; g.fillRect(cx + x - 2, top + 88, 4, 3); }
    if (petals) for (let i = 0; i < 60; i++) { const q = (t - petals) * 26 - (i * 17) % 60; if (q < 0 || q > 60) continue; g.fillStyle = ['#ffc2d1', '#ffd23f', '#fffaf0'][i % 3]; g.fillRect(Math.round(cx - 60 + (i * 29) % 120 + Math.sin(t * 3 + i) * 3), Math.round(top + 34 + q), 2, 1); }
    crowd.forEach((c, i) => {
      const k = c.gone && t > c.gone ? (t - c.gone) * 30 : 0; if (k > W) return; const hop = mood === 'laugh' ? Math.max(0, Math.sin(t * 13 + c.seed)) * 3 : mood === 'clap' ? Math.max(0, Math.sin(t * 9 + c.seed * 2)) * 4 : mood === 'gasp' ? 3 : 0, x = Math.round(cx + c.x + k * (c.x < 0 ? -1 : 1)), y = Math.round(base + 24 + c.row * 17 - hop), img = k ? c.pics.side[1 + Math.floor(t * 7) % 2] : c.pics.back[0];
      g.globalAlpha = 0.3; g.fillStyle = '#0c0a24'; g.fillRect(x - 8, y - 2, 16, 4); g.globalAlpha = 1; if (k && c.x >= 0) { g.save(); g.translate(x + 14, 0); g.scale(-1, 1); g.drawImage(img, 0, y - 27); g.restore(); } else g.drawImage(img, x - 13, y - 27);
      if (mood === 'laugh' && Math.sin(t * 6 + c.seed) > 0.5) { g.fillStyle = '#fffaf0'; for (const q of [0, 5]) { g.fillRect(x - 5 + q, y - 37, 1, 5); g.fillRect(x - 3 + q, y - 37, 1, 5); g.fillRect(x - 4 + q, y - 35, 1, 1); } } if (mood === 'clap' && Math.sin(t * 16 + i) > 0) { g.fillStyle = '#ffe9a0'; g.fillRect(x - 8, y - 20, 2, 2); g.fillRect(x + 7, y - 20, 2, 2); } if (mood === 'cry' && Math.sin(t * 2 + i) > 0.3) { g.fillStyle = '#a4d8ff'; g.fillRect(x + (i % 2 ? 7 : -8), y - 18 + Math.floor((t * 9 + i) % 6), 1, 2); }
    });
    if (light < 1) { g.globalAlpha = (1 - light) * 0.7; g.fillStyle = '#0c0a24'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } if (flash && t - flash < 0.25) { g.globalAlpha = 0.5 * (1 - (t - flash) / 0.25); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  };
  return s;
}
