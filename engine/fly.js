// Flying over the world in the Apology. The ground is tilted away towards the horizon, and everything that's tall stands up on it.
import { SCALE, WIDE, HIGH, LULLAT, PLACES, isLand, paintWorld, standing } from '../art/world.js';
import { sky } from './air.js';
import { M } from '../art/more.js';
/**
 * o: { view, from: [x, y] in the world's own units, input: () => ({ dx, dy, fast }), grey: [[x, y, r]], shut: (id) => a reason you can't land or null, extra: more places, name(line or null), quiet(over): the Lull, calm }
 * Give it `land()` when the player presses the button. `done` resolves with a place's id
 */
export function flight(o) {
  const map = paintWorld(o.grey), stand = map.stand, places = [...PLACES, ...(o.extra ?? [])], me = { x: o.from[0], y: o.from[1], vx: 0, vy: 0, face: 1 }; let near = null, over = null, finish, img, buf, size = '', time = 0, dip = 1; const done = new Promise((r) => { finish = r; });
  const grey = (x, y) => (o.grey ?? []).some(([a, b, r]) => Math.hypot(x - a, y - b) < r * 0.85), faded = {};
  function ashen(pic) { return faded[pic] ??= (() => { const s = standing(pic), c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.drawImage(s, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) { const m = d.data[i] * 0.3 + d.data[i + 1] * 0.59 + d.data[i + 2] * 0.11; d.data[i] = d.data[i + 1] = m * 0.9; d.data[i + 2] = m * 0.96; } g.putImageData(d, 0, 0); return c; })(); }
  const f = {
    done, me, get near() { return near; }, land() { if (!near || dip < 1) return false; finish(near.id); return true; },
    update(dt) {
      const { dx, dy, fast } = o.input(), n = Math.hypot(dx, dy) || 1, v = fast ? 26 : 14; me.vx += (dx / n * v - me.vx) * Math.min(1, dt * 2.4); me.vy += (dy / n * v - me.vy) * Math.min(1, dt * 2.4); me.x = Math.max(4, Math.min(WIDE - 4, me.x + me.vx * dt)); me.y = Math.max(8, Math.min(HIGH - 4, me.y + me.vy * dt)); if (Math.abs(me.vx) > 1) me.face = Math.sign(me.vx);
      const was = near; near = places.filter((p) => !p.when || p.when()).map((p) => [Math.hypot(p.x - me.x, p.y - me.y), p]).filter(([d]) => d < 8).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null; if (near !== was) o.name(near); const l = Math.hypot((me.x - LULLAT[0]) / LULLAT[2], (me.y - LULLAT[1]) / LULLAT[3]) < 0.9; if (l !== over) { over = l; o.quiet?.(l); }
    },
    draw(g, t) {
      time = t; const [W, H] = o.view(), hor = Math.round(H * 0.24), rows = H - hor, key = `${W}x${H}`; if (key !== size) { size = key; img = g.createImageData(W, rows); buf = new Uint32Array(img.data.buffer); } sky(g, W, hor + 6, t, 'day');
      // The camera hangs behind and above. Each row of the screen is one line across the ground
      const D = 34, up = 30, tilt = rows * 0.92, cy = me.y + 17, zoom = W > H ? 1 : 1.5, { data, W: MW, H: MH } = map, far = [150, 200, 236]; const depth = (py) => (up * tilt) / (py + 7); // how far ahead a row is
      for (let y = 0; y < rows; y++) {
        const z = depth(y) / 10 * 3.4, wy = (cy - z + 11) * SCALE, per = z / (W * 0.62) * SCALE * zoom * 1.05, haze = Math.max(0, Math.min(0.85, (z - 46) / 90)); let wx = me.x * SCALE - (W / 2) * per; const Y = Math.floor(wy), row = y * W; const out = Y < 0 || Y >= MH;
        for (let x = 0; x < W; x++, wx += per) { let c; const X = Math.floor(wx); if (out || X < 0 || X >= MW) { c = 0xffad6824; if (((X >> 2) * 7 + (Y >> 1) * 13) % 29 === 0) c = 0xffc98535; } else c = data[Y * MW + X]; if (haze > 0.01) { const k = haze; c = 0xff000000 | (((c >> 16 & 255) * (1 - k) + far[2] * k) << 16) | (((c >> 8 & 255) * (1 - k) + far[1] * k) << 8) | ((c & 255) * (1 - k) + far[0] * k); } buf[row + x] = c; }
      }
      g.putImageData(img, 0, hor);
      const spot = (x, y) => { const z = cy + 11 - y; if (z <= 3) return null; const py = up * tilt / (z * 10 / 3.4) - 7; if (py < -2 || py > rows + 60) return null; const per = z / (W * 0.62) * zoom * 1.05; return [W / 2 + (x - me.x) / per, hor + py, 1 / per, z]; };
      const all = [...stand.map((s) => [s.y, s.k, s, 0]), ...places.filter((p) => !p.when || p.when()).map((p) => [p.y, p.pic, p, 1])]; all.sort((a, b) => a[0] - b[0]);
      for (const [, k, s, town] of all) { if (s.y > cy + 8 || Math.abs(s.x - me.x) > 170) continue; const q = spot(s.x, s.y); if (!q || q[0] < -90 || q[0] > W + 90) continue; const [x, y, e, z] = q, pic = grey(s.x, s.y) ? ashen(k) : standing(k), m = e * (town ? 0.145 : k === 'tree' || k === 'fir' || k === 'heather' ? 0.115 : 0.17) * (s.s ?? 1), w = Math.max(1, Math.round(pic.width * m)), h = Math.max(1, Math.round(pic.height * m)); if (w < 2) continue; g.globalAlpha = Math.max(0.12, Math.min(1, 1.7 - z / 78)); g.drawImage(pic, Math.round(x - w / 2), Math.round(y - h + 2), w, h); } g.globalAlpha = 1;
      // her shadow, and then the ship herself
      const x = W >> 1, y = Math.round(H * 0.56 + Math.sin(t * 1.4) * 3), sh = spot(me.x, me.y); if (sh) { g.globalAlpha = 0.28; g.fillStyle = '#14103a'; g.beginPath(); g.ellipse(sh[0], sh[1], 30, 7, 0, 0, 7); g.fill(); g.globalAlpha = 1; } const pic = M('apology', 1).img, w = Math.round(pic.width * 0.5), h = Math.round(pic.height * 0.5), lean = me.vx * 0.004; g.save(); g.translate(x, y); g.rotate(lean); if (me.face < 0) g.scale(-1, 1); g.imageSmoothingEnabled = false; g.drawImage(pic, -w / 2, -h, w, h); g.translate(-w * 0.375, -h * 0.25); g.rotate(t * 11); g.fillStyle = '#e8b070'; g.fillRect(-7, -1, 14, 2); g.fillRect(-1, -7, 2, 14); g.restore();
      if (near) { const q = spot(near.x, near.y); if (q) { g.fillStyle = '#17101f'; const Y = Math.round(q[1] - 0.145 * q[2] * standing(near.pic).height - 12 + Math.sin(t * 6) * 2), X = Math.round(q[0]); for (let i = 0; i < 7; i++) g.fillRect(X - 7 + i, Y + i, 15 - i * 2, 2); g.fillStyle = '#ffd23f'; for (let i = 0; i < 5; i++) g.fillRect(X - 5 + i, Y + i, 11 - i * 2, 1); } }
      // where you are in the world
      const mw = 64, mh = 40, mx = 8, my = H - mh - 8; g.fillStyle = '#17101f'; g.fillRect(mx - 2, my - 2, mw + 4, mh + 4); g.fillStyle = '#c9c2d2'; g.fillRect(mx - 1, my - 1, mw + 2, mh + 2); g.drawImage(f.small ??= mini(map), mx, my, mw, mh); for (const p of places) if (!p.secret && (!p.when || p.when())) { g.fillStyle = grey(p.x, p.y) ? '#d0d0dc' : '#ffd23f'; g.fillRect(mx + Math.round(p.x / WIDE * mw) - 1, my + Math.round(p.y / HIGH * mh) - 1, 2, 2); } g.fillStyle = Math.sin(t * 8) > 0 ? '#ffffff' : '#d8304a'; g.fillRect(mx + Math.round(me.x / WIDE * mw) - 1, my + Math.round(me.y / HIGH * mh) - 1, 3, 3);
    },
    stop() { finish(null); },
  };
  return f;
}
function mini(map) { const c = document.createElement('canvas'); c.width = 64; c.height = 40; const g = c.getContext('2d'), d = g.createImageData(64, 40), b = new Uint32Array(d.data.buffer); for (let y = 0; y < 40; y++) for (let x = 0; x < 64; x++) b[y * 64 + x] = map.data[Math.floor((y + 0.5) * map.H / 40) * map.W + Math.floor((x + 0.5) * map.W / 64)]; g.putImageData(d, 0, 0); return c; }
export { isLand };
