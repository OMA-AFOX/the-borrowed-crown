// Walking about: the camera, the controls, bumping into things, doors, and talking to people.
import { makeUI } from './ui.js';
import * as sound from './sound.js';
import { person } from '../sprites.js';
import { INK } from '../sprites.js';
const SAVE = 'borrowed-crown-save', WALK = 74, RUN = 140;
const TURN = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] };
const load = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } };

/** world: { places: { id: () => place }, start: { place, x, y, face }, intro, todo, title } */
export function play({ canvas, world, leave }) {
  const g = canvas.getContext('2d'), ui = makeUI(document.body), calm = matchMedia('(prefers-reduced-motion: reduce)'), saved = load();
  const flags = saved?.flags ?? {}, built = {}, me = { pics: person('tam'), x: 0, y: 0, face: 'front', step: 0, player: true }, trail = [];
  let place, W, H, px, time = 0, fade = 0, busy = false, over = false, last = 0, cam = [0, 0], saveAt = 0;

  function fit() {
    const dpr = devicePixelRatio || 1, Wd = innerWidth * dpr, Hd = innerHeight * dpr, s = Math.max(1, Math.floor(Math.min(Wd / (innerHeight > innerWidth ? 190 : 320), Hd / 216)));
    px = s / dpr; W = canvas.width = Math.ceil(Wd / s); H = canvas.height = Math.ceil(Hd / s); canvas.style.width = `${W * px}px`; canvas.style.height = `${H * px}px`; g.imageSmoothingEnabled = false;
    ui.size(px, Math.round(Math.max(20, Math.min(34, px * 8.6)))); look();
  }
  const people = () => place.people.filter((p) => !p.when || p.when(flags));
  const things = () => place.things.filter((t) => !t.when || t.when(flags));
  const over2 = (x, y, r) => x + 5 > r[0] && x - 5 < r[0] + r[2] && y > r[1] && y - 6 < r[1] + r[3];
  /** Can somebody stand with their feet at x, y? */
  function free(x, y, who) {
    if (x < 6 || y < 12 || x > place.w - 6 || y > place.h - 2) return false;
    if (place.solids.some((r) => over2(x, y, r)) || things().some((t) => t.rect && over2(x, y, t.rect))) return false;
    if (place.water && !(place.bridges ?? []).some((r) => x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) && [[-5, 0], [5, 0], [-5, -6], [5, -6]].some(([a, b]) => place.water(x + a, y + b))) return false;
    // You can always walk away from somebody you're already touching
    return ![me, ...people()].some((p) => p !== who && !p.ghost && Math.abs(p.x - x) < (p.wide ?? 11) && Math.abs(p.y - y) < 8 && Math.hypot(p.x - x, p.y - y) < Math.hypot(p.x - who.x, p.y - who.y));
  }
  function walk(p, dx, dy, dt, speed) {
    const n = Math.hypot(dx, dy); if (!n) { p.step = 0; return false; }
    const vx = dx / n * speed * dt, vy = dy / n * speed * dt; p.face = Math.abs(dx) > Math.abs(dy) + 0.01 || (Math.abs(dx) === Math.abs(dy) && (p.face === 'left' || p.face === 'right')) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'back' : 'front';
    let moved = false; if (vx && free(p.x + vx, p.y, p)) { p.x += vx; moved = true; } if (vy && free(p.x, p.y + vy, p)) { p.y += vy; moved = true; }
    // Slide round corners, so doorways are easy to hit
    if (!moved && p.player) for (const s of [-1, 1]) { if (vy && !vx && free(p.x + s * 7, p.y + vy, p)) { if (free(p.x + s * speed * dt * 0.7, p.y, p)) p.x += s * speed * dt * 0.7; moved = true; break; } if (vx && !vy && free(p.x + vx, p.y + s * 7, p)) { if (free(p.x, p.y + s * speed * dt * 0.7, p)) p.y += s * speed * dt * 0.7; moved = true; break; } }
    p.step = moved ? (p.step + dt * speed / 11) : 0; return moved;
  }
  function look() { if (!place) return; const c = (v, view, size) => (size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, v - view / 2))); cam = [Math.round(c(me.x, W, place.w)), Math.round(c(me.y - 12, H, place.h))]; }
  function enter(id, x, y, face) { built[id] ??= Object.assign(world.places[id](), { id }); place = built[id]; for (const p of place.people) p.step ??= 0; Object.assign(me, { x, y, face, step: 0 }); trail.length = 0; look(); sound.play(place.music); if (place.title) ui.title(place.title); save(); }
  const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
  async function through(d) { busy = true; sound.door(); for (let i = 1; i <= 6; i++) { fade = i / 6; await wait(0.03); } enter(d.to, d.x, d.y, d.face ?? me.face); for (let i = 5; i >= 0; i--) { fade = i / 6; await wait(0.03); } busy = false; }
  function save() { try { localStorage.setItem(SAVE, JSON.stringify({ flags, place: place.id, x: Math.round(me.x), y: Math.round(me.y), face: me.face })); } catch {} }

  // What a conversation can do. Every person's `talk` is given this
  const api = {
    f: flags, me, wait, sound,
    async say(name, ...lines) { ui.low = me.y - cam[1] < H * 0.47; let r; for (const l of lines) r = await ui.say(name, l); return r; },
    ask(name, line, options) { ui.low = me.y - cam[1] < H * 0.47; return ui.say(name, line, options); },
    set(k, v = true) { flags[k] = v; save(); }, find: (id) => place.people.find((p) => p.id === id),
    async walkTo(p, x, y, speed = WALK) { for (let i = 0; i < 400 && Math.hypot(p.x - x, p.y - y) > 2; i++) { const dx = x - p.x, dy = y - p.y, n = Math.hypot(dx, dy); p.x += dx / n * speed / 60; p.y += dy / n * speed / 60; p.step += speed / 60 / 11; p.face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'back' : 'front'; await wait(1 / 60); } p.step = 0; },
  };
  async function run(fn) { if (busy) return; busy = true; try { await fn(api); } finally { busy = false; keys.clear(); stick = null; save(); } }
  const reach = () => { const [dx, dy] = TURN[me.face]; return [me.x + dx * 15, me.y - 3 + dy * 13]; };
  function target() {
    const [x, y] = reach(); let best = null, near = 17;
    for (const p of people()) { if (!p.talk) continue; const d = Math.hypot((p.x - x) / (p.wide ? 1.8 : 1), p.y - 3 - y); if (d < near) { near = d; best = p; } }
    return best ?? (place.looks ?? []).find((l) => (!l.when || l.when(flags)) && x > l.at[0] - 4 && x < l.at[0] + l.at[2] + 4 && y > l.at[1] - 5 && y < l.at[1] + l.at[3] + 5) ?? null;
  }
  function act() {
    sound.wake(); sound.play(place.music); if (ui.busy) return ui.press(); if (busy) return; const t = target(); if (!t) return;
    run(async (a) => { const was = t.face; if (t.pics && !t.still) t.face = Math.abs(me.x - t.x) > Math.abs(me.y - t.y) ? (me.x < t.x ? 'left' : 'right') : me.y < t.y ? 'back' : 'front'; t.step = 0; await t.talk(a, t); if (t.home) t.pause = time + 1.5; else if (t.pics && was) t.face = was; });
  }
  async function book() {
    if (busy) return; busy = true;
    for (let at = 0; ;) {
      const i = await ui.menu(world.title, ['Carry on', 'What’s left to do', `Music: ${sound.musicOn() ? 'on' : 'off'}`, `Window: ${ui.colour}`, 'Start again', 'Back to the title'], at); at = i;
      if (i <= 0) break;
      if (i === 1) await ui.read('What’s left to do', world.todo(flags)); if (i === 2) { sound.wake(); sound.toggle(place.music); } if (i === 3) ui.nextColour();
      if (i === 4) { for (const k of Object.keys(flags)) delete flags[k]; for (const k of Object.keys(built)) delete built[k]; const s = world.start; enter(s.place, s.x, s.y, s.face); busy = false; return run(world.intro); }
      if (i === 5) { busy = false; return quit(); }
    }
    busy = false; keys.clear();
  }

  // ---- Controls: arrows or WASD, Shift to run, Space or Enter to talk, Esc for the book. On a phone, drag on the left and tap on the right
  const keys = new Set(), MOVE = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }; let stick = null, touch = false; const held = new Set(); // whatever is being held down to run: Shift, X or the button
  const down = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; sound.wake(); if (ui.busy && (e.key === 'Shift' || e.code === 'KeyX')) held.add(e.code); if (!ui.busy) sound.play(place.music);
    if (ui.busy) { if (!/^(BUTTON)$/.test(document.activeElement?.tagName) && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); if (!e.repeat) ui.press(); } return; }
    if (MOVE[e.code]) { keys.add(MOVE[e.code]); e.preventDefault(); } else if (e.key === 'Shift' || e.code === 'KeyX') held.add(e.code); else if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { if (document.activeElement?.closest?.('.pad')) return; e.preventDefault(); act(); } else if (e.code === 'Escape' || e.code === 'KeyM') { e.preventDefault(); book(); }
  };
  const up = (e) => { keys.delete(MOVE[e.code]); held.delete(e.code); if (e.key === 'Shift') { held.delete('ShiftLeft'); held.delete('ShiftRight'); } };
  const press = (e) => { sound.wake(); touch = e.pointerType !== 'mouse'; if (ui.busy) return ui.press(); if (touch && e.clientX < innerWidth * 0.55) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; canvas.setPointerCapture?.(e.pointerId); } else act(); };
  const drag = (e) => { if (stick?.id === e.pointerId) { stick.dx = e.clientX - stick.x; stick.dy = e.clientY - stick.y; } }, lift = (e) => { if (stick?.id === e.pointerId) stick = null; };
  const blur = () => { keys.clear(); held.clear(); stick = null; }, menuButton = Object.assign(document.createElement('button'), { type: 'button', className: 'pad', textContent: 'Menu', onclick: () => { sound.wake(); book(); } });
  // The run button, for thumbs and mice
  const runButton = Object.assign(document.createElement('button'), { type: 'button', className: 'pad run', tabIndex: -1, ariaHidden: 'true', innerHTML: 'Run<small>hold Shift</small>' });
  const runOn = (e) => { e.preventDefault(); sound.wake(); runButton.setPointerCapture?.(e.pointerId); held.add('button'); runButton.classList.add('on'); }, runOff = () => { held.delete('button'); runButton.classList.remove('on'); };
  runButton.addEventListener('pointerdown', runOn); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) runButton.addEventListener(n, runOff); runButton.addEventListener('contextmenu', (e) => e.preventDefault()); document.body.append(runButton);
  addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur); addEventListener('resize', fit); canvas.addEventListener('pointerdown', press); canvas.addEventListener('pointermove', drag); canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); document.body.append(menuButton); canvas.style.touchAction = 'none';
  function quit() { over = true; save(); sound.stop(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); removeEventListener('resize', fit); for (const [n, f] of [['pointerdown', press], ['pointermove', drag], ['pointerup', lift], ['pointercancel', lift]]) canvas.removeEventListener(n, f); menuButton.remove(); runButton.remove(); ui.remove(); canvas.style.touchAction = ''; leave(); }

  // ---- Every frame
  function update(dt) {
    time += dt; if (!busy) {
      let dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), dy = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), fast = held.size > 0;
      if (stick) { const n = Math.hypot(stick.dx, stick.dy); if (n > 9) { const a = Math.round(Math.atan2(stick.dy, stick.dx) / (Math.PI / 4)) * Math.PI / 4; dx = Math.round(Math.cos(a)); dy = Math.round(Math.sin(a)); fast ||= n > 46; } }
      const ox = me.x, oy = me.y; walk(me, dx, dy, dt, fast ? RUN : WALK);
      if (Math.hypot(me.x - ox, me.y - oy) > 0.01) { trail.unshift([me.x, me.y]); trail.length = Math.min(trail.length, 90); }
      const d = place.doors.find((q) => (!q.when || q.when(flags)) && me.x > q.at[0] && me.x < q.at[0] + q.at[2] && me.y > q.at[1] && me.y < q.at[1] + q.at[3] && (!q.push || TURN[q.push][1] === Math.sign(dy) || TURN[q.push][0] === Math.sign(dx)));
      if (d) d.to ? through(d) : run(d.talk);
      if (time > saveAt) { saveAt = time + 4; save(); }
    }
    for (const p of people()) {
      if (p.follow?.(flags)) { p.ghost = true; const spot = trail[Math.min(trail.length - 1, 26)]; if (spot && !busy) { const dx = spot[0] - p.x, dy = spot[1] - p.y, n = Math.hypot(dx, dy); if (n > 3) { const s = Math.min(n, Math.max(60, n * 3) * dt); p.x += dx / n * s; p.y += dy / n * s; p.step += s / 9; if (Math.abs(dx) > 2) p.face = dx < 0 ? 'left' : 'right'; } else p.step = 0; } continue; }
      if (!p.roam || calm.matches) continue; p.home ??= [p.x, p.y]; if (busy && place.indoors) continue;
      if ((p.pause ?? 0) > time || (busy && Math.hypot(p.x - me.x, p.y - me.y) < 40)) { p.step = 0; continue; }
      if (!p.goal) { const a = Math.random() * 6.28, r = Math.random() * p.roam; p.goal = [p.home[0] + Math.cos(a) * r, p.home[1] + Math.sin(a) * r * 0.7]; p.until = time + 3; }
      const dx = p.goal[0] - p.x, dy = p.goal[1] - p.y; if (Math.hypot(dx, dy) < 3 || time > p.until || !walk(p, Math.abs(dx) > 2 ? dx : 0, Math.abs(dy) > 2 && Math.abs(dx) <= 2 ? dy : 0, dt, p.speed ?? 30)) { p.goal = null; p.step = 0; p.pause = time + 1 + Math.random() * 3.5; }
    }
    look();
  }
  const FRAME = [0, 1, 0, 2];
  function body(p) {
    const [cx, cy] = cam, x = Math.round(p.x - cx), y = Math.round(p.y - cy); if (p.draw) return p.draw(g, x, y, time, p);
    g.globalAlpha = 0.26; g.fillStyle = '#1f3a38'; g.fillRect(x - 7, y - 2, 14, 3); g.fillRect(x - 5, y - 3, 10, 5); g.globalAlpha = 1;
    const side = p.face === 'left' || p.face === 'right', img = (side ? p.pics.side : p.pics[p.face === 'back' ? 'back' : 'front'])[FRAME[Math.floor(p.step ?? 0) % 4]];
    if (p.face === 'right') { g.save(); g.translate(x + 14, 0); g.scale(-1, 1); g.drawImage(img, 0, y - 27); g.restore(); } else g.drawImage(img, x - 13, y - 27);
  }
  function draw() {
    const [cx, cy] = cam; g.fillStyle = place.dark ?? '#17101f'; g.fillRect(0, 0, W, H); g.drawImage(place.ground, -cx, -cy); if (place.crown) g.drawImage(place.crown, -cx, -cy - 16); place.under?.(g, cx, cy, time, W, H, flags);
    const all = [...things().filter((t) => t.x - cx < W && t.x + t.img.width > cx && t.y - t.img.height - 10 < cy + H && t.y + 12 > cy).map((t) => [t.y, () => { g.drawImage(t.img, Math.round(t.x - cx), Math.round(t.y - cy - t.img.height + (t.foot ?? 0))); t.after?.(g, Math.round(t.x - cx), Math.round(t.y - cy), time); }]), ...[...people(), me].map((p) => [p.y + (p.lift ?? 0), () => body(p)])];
    all.sort((a, b) => a[0] - b[0]); for (const [, f] of all) f(); place.above?.(g, cx, cy, time, W, H, flags);
    const t = !busy && target(); if (t?.pics || (t && !t.at)) { const x = Math.round(t.x - cx) + 6, y = Math.round(t.y - cy) - (t.tall ?? 37) - (Math.sin(time * 5) > 0 ? 1 : 0); g.fillStyle = INK; g.fillRect(x, y + 1, 13, 7); g.fillRect(x + 1, y, 11, 9); g.fillRect(x + 1, y + 8, 3, 3); g.fillStyle = '#fffaf0'; g.fillRect(x + 1, y + 1, 11, 7); g.fillRect(x + 2, y + 8, 1, 1); g.fillStyle = INK; for (const q of [3, 6, 9]) g.fillRect(x + q, y + 4, 1, 1); }
    if (stick) { const s = 1 / px, x = stick.x * s, y = stick.y * s, n = Math.hypot(stick.dx, stick.dy) || 1, r = Math.min(n * s, 20); g.globalAlpha = 0.35; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.globalAlpha = 0.7; g.beginPath(); g.arc(x + stick.dx / n * r, y + stick.dy / n * r, 10, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (fade) { g.globalAlpha = fade; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }
  function tick(now) { if (over) return; requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; update(dt); draw(); }
  const s = saved?.place && world.places[saved.place] ? saved : world.start; fit(); enter(s.place, s.x, s.y, s.face); if (!free(me.x, me.y, me)) enter(world.start.place, world.start.x, world.start.y, world.start.face);
  requestAnimationFrame(tick); if (!flags.begun) run(world.intro);
  return { api, flags, me, free, enter, get place() { return place; }, get busy() { return busy; }, people, act, quit };
}
