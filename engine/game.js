// Walking about: the camera, the controls, bumping into things, doors, and talking to people.
import { makeUI } from './ui.js';
import { saves } from './saves.js';
import { openMenu } from './menu.js';
import { face as faceFrom } from '../art/faces.js';
import * as sound from './sound.js';
import { person } from '../sprites.js';
import { INK, crown } from '../sprites.js';
import { AIR, night, wash, hush } from './air.js';
import { foe as picture } from '../art/foes.js';
import { fight } from '../battle/standin.js';
import { NAME, FOE, FOOD, sheet, foeSheet, party, needs } from '../battle/people.js';
import { npc } from '../art/people.js';
import { CAST, pictures } from '../sprites.js';
import { makeStage } from './stage.js';
import { flight } from './fly.js';
let SAVE = 'borrowed-crown-save'; const WALK = 74, RUN = 140;
const TURN = { front: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] };
const load = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } };

/**
 * world: { load(placeId) (gets the file a place is in), start, todo(flags) }. `from` starts somewhere in particular: { place, x, y, face, flags }.
 * `demo`: { save, places, end(a) }. A demo has its own saved game. When the story leaves its places it calls `end`, and goes back to the title.
 * `last` is drawn on top of everything, after the darkness.
 * A place can have: arrive(a), played once you're there · set(a), done just before you can see it · foes · lights · night, a colour · wash, a colour · hush, 0 to 1 · air, some weather · backdrop, for fights
 */
export async function play({ canvas, world, leave, from, demo }) {
  SAVE = demo?.save ?? 'borrowed-crown-save';
  const real = demo ? null : await import('../battle/real.js'); sound.swap(real?.RECORDINGS ?? null);
  const g = canvas.getContext('2d'), ui = makeUI(document.body, (name) => faceOf(name)), calm = matchMedia('(prefers-reduced-motion: reduce)'), saved = from ? null : load();
  const flags = saved?.flags ?? { ...from?.flags }, built = {}, me = { pics: person('tam'), x: 0, y: 0, face: 'front', step: 0, player: true }, trail = [];
  let place, W, H, px, time = 0, fade = 0, busy = false, over = false, last = 0, cam = [0, 0], saveAt = 0, pan = null, extra = [], foes = [], scene = null, flying = null, arriving = null, shaking = 0, fired = 0, tune = null, titled = 0;

  function fit() {
    const dpr = devicePixelRatio || 1, Wd = innerWidth * dpr, Hd = innerHeight * dpr, s = Math.max(1, Math.floor(Math.min(Wd / (innerHeight > innerWidth ? 190 : 320), Hd / 216)));
    px = s / dpr; W = canvas.width = Math.ceil(Wd / s); H = canvas.height = Math.ceil(Hd / s); canvas.style.width = `${W * px}px`; canvas.style.height = `${H * px}px`; g.imageSmoothingEnabled = false;
    ui.size(px, Math.round(Math.max(20, Math.min(34, px * 8.6)))); look();
  }
  /** Whoever's called this, as a small picture of their face. Voices with nobody there don't have one */
  function faceOf(name) {
    if (!name || !place) return null; const id = Object.keys(CAST).find((k) => NAME[k] === name || { ottoline: 'Dame Ottoline', juniper: 'Captain Juniper' }[k] === name), there = [...extra, ...place.people].find((p) => p.name === name && p.pics?.front);
    if ((id === 'tam' && !place.as) || (id && place.as === `${id}-child`) || name === 'The healer') return faceFrom(me.pics);
    const pics = there?.pics ?? (id && person(id)); return pics ? faceFrom(pics, { crowned: id === 'corvin' && pics === person('corvin') && !!flags.crowned && there?.crown !== false }) : null;
  }
  const people = () => [...place.people.filter((p) => !p.when || p.when(flags)), ...extra];
  const things = () => place.things.filter((t) => !t.when || t.when(flags));
  const over2 = (x, y, r) => x + 5 > r[0] && x - 5 < r[0] + r[2] && y > r[1] && y - 6 < r[1] + r[3];
  /** Can somebody stand with their feet at x, y? */
  function free(x, y, who) {
    if (x < 6 || y < 12 || x > place.w - 6 || y > place.h - 2) return false;
    if (place.solids.some((r) => over2(x, y, r)) || things().some((t) => t.rect && over2(x, y, t.rect))) return false;
    if (place.water && !(place.bridges ?? []).some((r) => (!r.when || r.when(flags)) && x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) && [[-5, 0], [5, 0], [-5, -6], [5, -6]].some(([a, b]) => place.water(x + a, y + b))) return false;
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
  function look() { if (!place) return; const [fx, fy] = pan ? pan.at : [me.x, me.y - 12], c = (v, view, size) => (size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, v - view / 2))); cam = [Math.round(c(fx, W, place.w)), Math.round(c(fy, H, place.h))]; if (shaking > time && !calm.matches) { cam[0] += Math.round(Math.sin(time * 70) * 2); cam[1] += Math.round(Math.cos(time * 57) * 2); } }
  /** Fetches the file a place is in, if it isn't here yet */
  async function prepare(id) { for (let i = 0; !built[id]; i++) try { built[id] = Object.assign((await world.load(id))(), { id }); } catch (e) { if (i > 2) throw e; await wait(0.6); } }
  function enter(id, x, y, face) {
    place = built[id]; came = { place: id, x, y, face }; extra = []; pan = null; tune = null; for (const p of place.people) p.step ??= 0; Object.assign(me, { x, y, face, step: 0, lie: false, hidden: false, up: false, crown: false, pics: place.as ? looksLike(place.as) : person('tam') }); trail.length = 0;
    foes = (place.foes ?? []).filter((f) => !flags[`won:${id}:${f.id}`]).map((f) => ({ ...f, x: f.x * 16, y: f.y * 16, home: [f.x * 16, f.y * 16], step: 0, face: 'left', pause: time + 1 }));
    place.set?.(api); arriving = place.arrive ?? null; look(); sound.play(place.music); titled = time; if (place.title && !place.quiet) ui.title(place.title); save(true);
  }
  const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
  const dim = async (to, slow = 0.18) => { const was = fade, n = Math.max(1, Math.round(slow * 33)); for (let i = 1; i <= n; i++) { fade = was + (to - was) * i / n; await wait(slow / n); } fade = to; };
  async function through(d) { busy = true; sound.door(); await Promise.all([dim(1), prepare(d.to)]); enter(d.to, d.x, d.y, d.face ?? me.face); if (!place.dawn) await dim(0); busy = false; }
  /** Never in the middle of a scene, or a refresh would come back to one that's marked as done but never finished. Arriving somewhere (and camping) does save, and a scene cut short plays again */
  let acting = false;
  function save(now) { if (over || demo?.done || (acting && !now)) return; try { localStorage.setItem(SAVE, JSON.stringify({ flags, place: place.id, x: Math.round(me.x), y: Math.round(me.y), face: me.face })); } catch {} }

  /** 'tam', or a child: 'tam-child', or a look for npc() */
  const kids = {}; function looksLike(w) { if (typeof w !== 'string') return npc(w); if (CAST[w]) return person(w); const id = w.split('-')[0]; return kids[id] ??= pictures({ ...CAST[id], child: true, tool: null, tail: CAST[id].tail && { ...CAST[id].tail, front: [CAST[id].tail.front[0], CAST[id].tail.front[1] - 1, CAST[id].tail.front[2]] } }); }
  // What a conversation or a scene can do. Every `talk` and `arrive` is given this. Places in scenes are in tiles
  const api = {
    f: flags, me, wait, sound, ui, prepare, real: !!real, free: (x, y) => free(x, y, me), get busy() { return busy; }, get foes() { return foes; }, looks: (l) => looksLike(l),
    async say(name, ...lines) { ui.low = scene?.low ?? me.y - cam[1] < H * 0.47; const p = people().find((q) => q.name === name) ?? (name === 'Tam' ? me : null); if (p && !p.lie) p.hop = time; let r; for (const l of lines) r = await ui.say(name, l); return r; },
    ask(name, line, options) { ui.low = scene?.low ?? me.y - cam[1] < H * 0.47; return ui.say(name, line, options); },
    set(k, v = true) { flags[k] = v; save(); }, find: (id) => people().find((p) => p.id === id),
    async walkTo(p, x, y, speed = WALK) { let was = performance.now(); for (let i = 0; i < 900 && Math.hypot(p.x - x, p.y - y) > 1.5; i++) { await wait(1 / 60); const now = performance.now(), dt = Math.min(0.05, (now - was) / 1000) * (api.hurry ?? 1); was = now; const dx = x - p.x, dy = y - p.y, n = Math.hypot(dx, dy), q = Math.min(n, speed * dt); p.x += dx / n * q; p.y += dy / n * q; p.step += q / 11; p.face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'back' : 'front'; } p.step = 0; },
    /** Walks somebody through a list of tiles */
    async walk(p, ...spots) { const speed = typeof spots.at(-1) === 'number' ? spots.pop() : WALK; for (const [x, y] of spots) await api.walkTo(p, x * 16, y * 16, speed); },
    /** Puts somebody in the scene, just for now. `who` is one of the company, or a look */
    actor(id, who, x, y, o = {}) { const p = { id, name: o.name ?? NAME[id] ?? { ottoline: 'Dame Ottoline', juniper: 'Captain Juniper' }[id], pics: o.pics ?? (o.draw ? null : looksLike(who ?? id)), x: x * 16, y: y * 16, face: 'front', step: 0, ghost: true, still: true, ...o }; if (id === 'ottoline') p.name = 'Dame Ottoline'; if (id === 'juniper') p.name = 'Captain Juniper'; extra.push(p); return p; },
    gone(...ps) { extra = extra.filter((p) => !ps.includes(p)); }, face(p, q) { p.face = typeof q === 'string' ? q : Math.abs(q.x - p.x) > Math.abs(q.y - p.y) ? (q.x < p.x ? 'left' : 'right') : q.y < p.y ? 'back' : 'front'; },
    async go(id, x, y, face = 'front', slow = 0.3) { if (demo && !demo.places.includes(id)) { await dim(1, slow); await demo.end(api); demo.done = true; quit(); return new Promise(() => {}); } await Promise.all([dim(1, slow), prepare(id)]); enter(id, x * 16, y * 16, face); if (!place.dawn) await dim(0, slow); },
    fadeOut: (s = 0.6) => dim(1, s), fadeIn: (s = 0.6) => dim(0, s), dark: (v) => { fade = v; },
    /** Words alone on a dark screen */
    async card(...lines) { for (const l of lines) await ui.card(l); }, title: (l) => ui.title(l), shake: (s = 0.5) => { shaking = time + s; sound.blip(55, 0.3, 0.35); }, tune(t) { tune = t; sound.play(t); }, hush: () => { sound.stop(); },
    async cam(x, y, slow = 1) { const from = pan?.at ?? [me.x, me.y - 12]; if (x === undefined) { pan = null; return; } const to = [x * 16, y * 16]; pan = { at: from }; for (let i = 1; i <= slow * 60; i++) { const k = i / (slow * 60), e = k * k * (3 - 2 * k); pan.at = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]; await wait(1 / 60); } pan.at = to; },
    camAt(x, y) { pan = { at: [x * 16, y * 16] }; }, get place() { return place; }, get time() { return time; },
    coins(n) { flags.coins = Math.max(0, (flags.coins ?? 0) + n); save(); }, bag(id, n = 1) { flags.bag ??= {}; flags.bag[id] = (flags.bag[id] ?? 0) + n; save(); }, /** Levels are earned, never given, wherever the battles are real. The demo and the acts that still have stand-in battles use this to keep up */ level(n) { flags.level = real && !flags.act1 ? flags.level ?? 1 : Math.max(flags.level ?? 1, n); }, rest() { flags.hp = {}; save(); },
    async camp() { rested(); flags.hp = {}; flags.camp = { place: place.id, x: me.x, y: me.y }; save(true); sound.chime(); await api.say(null, 'Everyone feels better. Your game is saved.'); },
    /** A fight. ids is who's in it. o: { level, first, says, kneel, place, team, lose: true if losing is allowed } */
    async fight(ids, o = {}) {
      for (;;) {
        if (real?.known(ids, flags)) { const r = await proper(ids, o); if (!r || r.won || o.lose || o.map) return r; if (r.then === 'practise') await proper(['sprat', 'hog'], { lesson: true, practice: true, level: 1, hp: 1.15, bite: 0.7, team: ['tam', 'corvin'], place: 'field' }); if (r.then === 'leave') { await dim(1, 0.3); await goBack(); throw LEFT; } if (over) return null; continue; }
        const heroes = (o.team ?? party(flags)).slice(0, 5).map((id) => sheet(flags, id)); if (heroes.length > 4 && !o.team) heroes.length = 4; if (heroes.every((h) => h.hp <= 0)) heroes.forEach((h) => { h.hp = h.max; });
        sound.play(o.music ?? world.battleMusic); for (let i = 0; i < 3; i++) { fade = 0.7; await wait(0.06); fade = 0; await wait(0.06); } await dim(1, 0.2);
        const f = fight({ view: () => [W, H], ui, sound, calm: calm.matches, heroes, foes: ids.map((q) => (typeof q === 'string' ? foeSheet(q, o) : { ...foeSheet(q.id, o), ...q })), place: o.place ?? place.backdrop, first: o.first, food: flags.bag ?? {}, kneel: o.kneel ?? !!flags.crowned, worn: !!flags.crowned, says: o.says, say: async (who, ...l) => { ui.low = false; for (const x of l) await ui.say(who, x); } });
        scene = { draw: f.draw, stop: f.stop }; await dim(0, 0.2); const r = await f.done; if (!r) return null; await dim(1, 0.3); scene = null; flags.kneels = (flags.kneels ?? 0) + r.kneel; fired = time; sound.play(tune ?? place.music);
        if (r.won) { flags.hp = r.hp; const all = ids.map((q) => foeSheet(q.id ?? q, o)), xp = all.reduce((n, q) => n + q.level * 9 * (q.boss ? 4 : 1), 0), coins = all.reduce((n, q) => n + q.level * 4 * (q.boss ? 4 : 1), 0); flags.xp = (flags.xp ?? 0) + xp; flags.coins = (flags.coins ?? 0) + coins; flags.level ??= 1; let up = 0; while (flags.xp >= needs(flags.level)) { flags.xp -= needs(flags.level); flags.level++; up++; } save(); await dim(0, 0.25); if (up) { sound.chime(); await api.say(null, `${coins} coins. Everyone reached level ${flags.level}!`); flags.hp = {}; } else if (!o.quiet) await api.say(null, `${coins} coins.`); return r; }
        if (o.lose) { flags.hp = {}; await dim(0, 0.3); return r; } flags.hp = {}; if (!o.map) { await ui.card('You pick yourselves up, and try again.'); continue; }
        const c = flags.camp && built[flags.camp.place] ? flags.camp : null; if (c) enter(c.place, c.x, c.y, 'front'); await dim(0, 0.4); await api.say(null, 'You wake up by the last fire. Somebody must have carried you. Nobody will say who.'); return r;
      }
    },
    /** Over the world in the airship. Gives back where you've chosen to land. o is described in engine/fly.js */
    async fly(o) { await dim(1, 0.5); const sign = Object.assign(document.createElement('div'), { className: 'where', hidden: true }); document.body.append(sign); const fl = flight({ ...o, view: () => [W, H], calm: calm.matches, input: steer, name: (p) => { sign.hidden = !p; if (p) { const why = o.shut?.(p.id); sign.textContent = why ? `${p.name}. ${why}` : `${p.name}. Press Space, or tap, to land`; sound.blip(660, 0.05, 0.05); } }, quiet: (over) => { over ? sound.stop() : sound.play(o.music ?? tune ?? place.music); } }); scene = fl; flying = () => { if (fl.near && !o.shut?.(fl.near.id)) fl.land(); }; keys.clear(); await dim(0, 0.6); const r = await fl.done; flying = null; sign.remove(); await dim(1, 0.5); scene = null; keys.clear(); return { place: r, at: [fl.me.x, fl.me.y] }; },
    /** A play. See engine/stage.js. fn is given the stage, and the curtain comes down when it's finished */
    async stage(o, fn) { await dim(1, 0.5); const st = makeStage({ ...o, view: () => [W, H], api, looksLike }); scene = st; ui.low = false; await dim(0, 0.5); const r = await fn(st); await dim(1, 0.6); scene = null; sound.play(tune ?? place.music); return r; },
    /** goods: [{ name, cost, text, take(a), have(f) }] */
    async shop(name, line, goods) { for (let at = 0; ;) { const list = goods.filter((q) => !q.have?.(flags)), i = await ui.menu(`${line}  You have ${flags.coins ?? 0} coins.`, [...list.map((q) => `${q.name}: ${q.cost}. ${q.text}`), 'That’s all, thank you'], Math.min(at, list.length)); if (i < 0 || i >= list.length) return; at = i; const q = list[i]; if ((flags.coins ?? 0) < q.cost) { await api.say(name, 'You’ll want a few more coins for that one, love.'); continue; } flags.coins -= q.cost; await q.take(api); sound.chime(); save(); } },
  };
  /** Out of a scene that hasn't finished, because somebody's decided to come back to it later. `run` knows about it */
  const LEFT = { left: true }; let came = null;
  /** Ordinary enemies come back whenever you rest, so there's always somewhere to get stronger. The ones that matter to the story don't */
  const rested = () => { if (real) for (const k of Object.keys(flags)) if (k.startsWith('won:') && flags[k] !== 'kept' && k !== 'won:cut2:big') delete flags[k]; };
  /** To the last fire, or to where you came into this place if there hasn't been one */
  async function goBack() { rested(); flags.hp = {}; const c = flags.camp; if (c) try { await prepare(c.place); } catch {} const to = c && built[c.place] ? { ...c, face: 'front' } : came; enter(to.place, to.x, to.y, to.face); await dim(0, 0.4); }
  /** A real battle: the whole game has them, and so far they go up to the end of Act 1 */
  async function proper(ids, o) {
    sound.play(real.music(o.music)); for (let i = 0; i < 3; i++) { fade = 0.7; await wait(0.06); fade = 0; await wait(0.06); } await dim(1, 0.2);
    const r = await real.battle({ ...o, ids, ui, sound, flags, view: () => [W, H], calm: calm.matches, px: () => px, place: o.place ?? place.backdrop, dim, scene: (f) => { scene = { draw: f.draw, stop: f.stop }; }, say: async (who, ...l) => { ui.low = false; for (const x of l) await ui.say(who, x); } }); if (!r) return null;
    await dim(1, 0.3); scene = null; flags.kneels = (flags.kneels ?? 0) + r.kneel; fired = time; keys.clear(); if (!r.won && !o.practice) flags.hp = {}; save(); sound.play(tune ?? place.music);
    if (!r.won && o.map) { await goBack(); await api.say(null, 'You wake up by the last fire. Somebody must have carried you. Nobody will say who.'); return r; }
    await dim(0, 0.25); return r;
  }
  /** The story can raise your level as well as fighting can. When it has, say so */
  async function noticed() { const was = flags.shown, now = flags.level ?? 1; if (!real || scene || place.as || flags.act1) return; flags.shown = now; if (was && now > was) { flags.hp = {}; await real.grown(ui, sound, flags, real.here(flags), was, now); } }
  async function run(fn) { if (busy) return; busy = acting = true; try { await fn(api); if (!over) await noticed(); } catch (e) { if (e !== LEFT) throw e; } finally { busy = acting = false; keys.clear(); stick = null; if (!over) save(); } }
  const reach = () => { const [dx, dy] = TURN[me.face]; return [me.x + dx * 15, me.y - 3 + dy * 13]; };
  function target() {
    const [x, y] = reach(); let best = null, near = 17;
    for (const p of people()) { if (!p.talk || p.hidden) continue; const d = Math.hypot((p.x - x) / (p.wide ? 1.8 : 1), p.y - 3 - y); if (d < near) { near = d; best = p; } }
    return best ?? (place.looks ?? []).find((l) => (!l.when || l.when(flags)) && x > l.at[0] - 4 && x < l.at[0] + l.at[2] + 4 && y > l.at[1] - 5 && y < l.at[1] + l.at[3] + 5) ?? null;
  }
  function act() {
    sound.wake(); if (!flying) sound.play(place.music); if (ui.busy) return ui.press(); if (flying) return flying(); if (busy) return; const t = target(); if (!t) return;
    run(async (a) => { const was = t.face; if (t.pics && !t.still) t.face = Math.abs(me.x - t.x) > Math.abs(me.y - t.y) ? (me.x < t.x ? 'left' : 'right') : me.y < t.y ? 'back' : 'front'; t.step = 0; await t.talk(a, t); if (t.home) t.pause = time + 1.5; else if (t.pics && was) t.face = was; });
  }
  async function book() {
    if (busy || scene) return; busy = true; sound.wake(); sound.blip(660, 0.05, 0.08); save();
    const child = typeof place.as === 'string' && place.as.split('-')[0], alone = place.as ? { id: child || 'tam', name: child ? CAST[child] && NAME[child] : 'The healer', text: child ? 'Nine years old' : 'Four hundred years ago' } : null;
    const r = await openMenu({ company: real && flags.bess && !flags.act1 ? real.here(flags) : null, ui, flags, sound, me, alone, place: place.title, todo: () => world.todo(flags, place), options: () => [...(real?.options() ?? []), { name: `Always run: ${always ? 'on' : 'off'}`, go() { always = !always; try { localStorage.setItem('borrowed-crown-run', always ? 'on' : 'off'); } catch {} label(); } }, { name: `Music: ${sound.musicOn() ? 'on' : 'off'}`, go: () => sound.toggle(tune ?? place.music) }, { name: `Window: ${ui.colour}`, go: () => ui.nextColour() }, { name: 'Save to a file', go: () => { save(); const keep = saves(demo), v = keep.read(); if (v) keep.give(v); } }] });
    busy = false; keys.clear(); held.clear(); if (r === 'quit') return quit(); save();
  }

  // ---- Controls: arrows or WASD to move. J, Space or Enter to talk. Hold K, Space, Shift or X to run. I, Esc or M for the menu. On a phone, drag on the left and tap on the right
  const keys = new Set(), MOVE = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }; let stick = null, touch = false, always = false; try { always = localStorage.getItem('borrowed-crown-run') === 'on'; } catch {} const RUNS = ['KeyK', 'KeyX', 'ShiftLeft', 'ShiftRight']; const held = new Set(); // whatever is being held down to run: Shift, X or the button
  const down = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; sound.wake(); if (ui.busy && RUNS.includes(e.code)) held.add(e.code); if (!ui.busy && !scene) sound.play(tune ?? place.music);
    if (ui.busy) { const on = document.activeElement, inside = ui.layer.contains(on); if (e.code === 'KeyJ') { e.preventDefault(); if (!e.repeat) inside && on.tagName === 'BUTTON' ? on.click() : ui.press(); return; } if (e.code === 'KeyK' && !e.repeat && inside) { on.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; } if ((e.code === 'KeyI' || e.code === 'KeyM') && !e.repeat && on?.closest?.('.bigmenu')) { on.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; } if (!/^(BUTTON)$/.test(document.activeElement?.tagName) && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); if (!e.repeat) ui.press(); } return; }
    if (MOVE[e.code]) { keys.add(MOVE[e.code]); e.preventDefault(); } else if (RUNS.includes(e.code)) held.add(e.code); else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyJ') { e.preventDefault(); document.activeElement?.blur?.(); if (e.repeat) return; if (e.code === 'Space' && !busy && !scene && !flying && !target()) held.add('Space'); else act(); } else if (e.code === 'Escape' || e.code === 'KeyM' || e.code === 'KeyI') { e.preventDefault(); book(); }
  };
  const up = (e) => { keys.delete(MOVE[e.code]); held.delete(e.code); if (e.key === 'Shift') { held.delete('ShiftLeft'); held.delete('ShiftRight'); } };
  const press = (e) => { sound.wake(); touch = e.pointerType !== 'mouse'; if (ui.busy) return ui.press(); if (touch && e.clientX < innerWidth * 0.55) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; canvas.setPointerCapture?.(e.pointerId); } else act(); };
  const drag = (e) => { if (stick?.id === e.pointerId) { stick.dx = e.clientX - stick.x; stick.dy = e.clientY - stick.y; } }, lift = (e) => { if (stick?.id === e.pointerId) stick = null; };
  const blur = () => { keys.clear(); held.clear(); stick = null; }, menuButton = Object.assign(document.createElement('button'), { type: 'button', className: 'pad', innerHTML: 'Menu<kbd>Esc</kbd>', onclick: () => { sound.wake(); book(); } });
  // The run button, for thumbs and mice
  const runButton = Object.assign(document.createElement('button'), { type: 'button', className: 'pad run', tabIndex: -1, ariaHidden: 'true', innerHTML: 'Run<small>hold <kbd>K</kbd></small>' }), label = () => { runButton.firstChild.textContent = always ? 'Walk' : 'Run'; }; label();
  const runOn = (e) => { e.preventDefault(); sound.wake(); runButton.setPointerCapture?.(e.pointerId); held.add('button'); runButton.classList.add('on'); }, runOff = () => { held.delete('button'); runButton.classList.remove('on'); };
  runButton.addEventListener('pointerdown', runOn); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) runButton.addEventListener(n, runOff); runButton.addEventListener('contextmenu', (e) => e.preventDefault()); document.body.append(runButton);
  addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur); addEventListener('resize', fit); canvas.addEventListener('pointerdown', press); canvas.addEventListener('pointermove', drag); canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); document.body.append(menuButton); canvas.style.touchAction = 'none';
  function quit() { save(); over = true; scene?.stop?.(); sound.stop(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); removeEventListener('resize', fit); for (const [n, f] of [['pointerdown', press], ['pointermove', drag], ['pointerup', lift], ['pointercancel', lift]]) canvas.removeEventListener(n, f); menuButton.remove(); runButton.remove(); ui.remove(); canvas.style.touchAction = ''; leave(); }

  /** Which way the player's pushing */
  function steer() {
    let dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), dy = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), fast = held.size > 0;
    if (stick) { const n = Math.hypot(stick.dx, stick.dy); if (n > 9) { const a = Math.round(Math.atan2(stick.dy, stick.dx) / (Math.PI / 4)) * Math.PI / 4; dx = Math.round(Math.cos(a)); dy = Math.round(Math.sin(a)); fast ||= n > 46; } } return { dx, dy, fast: always && !stick ? !fast : fast };
  }
  // ---- Every frame
  function update(dt) {
    time += dt; flags.time = (flags.time ?? 0) + dt; if (!busy && arriving) { const fn = arriving; arriving = null; run(async (a) => { await fn(a); if (fade) await dim(0, 0.4); }); }
    scene?.update?.(dt); if (!busy) {
      const { dx, dy, fast } = steer();
      const ox = me.x, oy = me.y; walk(me, dx, dy, dt, fast ? RUN : WALK);
      if (Math.hypot(me.x - ox, me.y - oy) > 0.01) { trail.unshift([me.x, me.y]); trail.length = Math.min(trail.length, 90); }
      const d = place.doors.find((q) => (!q.when || q.when(flags)) && me.x > q.at[0] && me.x < q.at[0] + q.at[2] && me.y > q.at[1] && me.y < q.at[1] + q.at[3] && (!q.push || TURN[q.push][1] === Math.sign(dy) || TURN[q.push][0] === Math.sign(dx)));
      if (d) d.to ? through(d) : run(async (a) => { await d.talk(a); if (d.edge && place.doors.includes(d)) { const v = { left: [1, 0], right: [-1, 0], top: [0, 1], bottom: [0, -1] }[d.edge]; me.x += v[0] * 14; me.y += v[1] * 14; } });
      if (time > saveAt) { saveAt = time + 4; save(); }
    }
    if (!busy) chase(dt); remind();
    for (const p of people()) {
      if (p.follow?.(flags)) { p.ghost = true; const spot = trail[Math.min(trail.length - 1, 26)]; if (spot && !busy) { const dx = spot[0] - p.x, dy = spot[1] - p.y, n = Math.hypot(dx, dy); if (n > 3) { const s = Math.min(n, Math.max(60, n * 3) * dt); p.x += dx / n * s; p.y += dy / n * s; p.step += s / 9; if (Math.abs(dx) > 2) p.face = dx < 0 ? 'left' : 'right'; } else p.step = 0; } continue; }
      if (!p.roam || calm.matches) continue; p.home ??= [p.x, p.y]; if (busy && place.indoors) continue;
      if ((p.pause ?? 0) > time || (busy && Math.hypot(p.x - me.x, p.y - me.y) < 40)) { p.step = 0; continue; }
      if (!p.goal) { const a = Math.random() * 6.28, r = Math.random() * p.roam; p.goal = [p.home[0] + Math.cos(a) * r, p.home[1] + Math.sin(a) * r * 0.7]; p.until = time + 3; }
      const dx = p.goal[0] - p.x, dy = p.goal[1] - p.y; if (Math.hypot(dx, dy) < 3 || time > p.until || !walk(p, Math.abs(dx) > 2 ? dx : 0, Math.abs(dy) > 2 && Math.abs(dx) <= 2 ? dy : 0, dt, p.speed ?? 30)) { p.goal = null; p.step = 0; p.pause = time + 1 + Math.random() * 3.5; }
    }
    look();
  }
  /** Enemies wander, and come for you if you're near. Touch one from behind and you get to go first */
  function chase(dt) {
    for (const p of foes) {
      if (p.when && !p.when(flags)) continue; const dx = me.x - p.x, dy = me.y - p.y, near = Math.hypot(dx, dy);
      if (near < 15 && time - fired > 1.6 && p.touch) { if (!(p.pause > time)) run((a) => p.touch(a, p)); return; } if (near < 15 && time - fired > 1.6) { const facing = p.face === 'left' ? dx < 0 : dx > 0, first = p.asleep ? 'us' : !facing && Math.abs(dx) > 5 ? 'us' : undefined; run(async (a) => { p.pause = time + 3; const r = await a.fight(p.group ?? [p.kind], { first, map: true, level: typeof p.level === 'function' ? p.level(flags) : p.level, ...p.fight }); if (r?.won) { flags[`won:${place.id}:${p.id}`] = p.after ? 'kept' : true; foes = foes.filter((q) => q !== p); await p.after?.(a); } else p.pause = time + 4; }); return; }
      if (p.asleep || p.pause > time) { p.step = 0; continue; } const keen = near < (p.sees ?? 74) && time - fired > 2.5, goal = keen ? [me.x, me.y] : (p.goal ??= [p.home[0] + (Math.random() - 0.5) * 2 * (p.roam ?? 30), p.home[1] + (Math.random() - 0.5) * 1.4 * (p.roam ?? 30)]);
      if (keen && !p.keen) { p.hop = time; sound.blip(660, 0.05, 0.06); } p.keen = keen; const gx = goal[0] - p.x, gy = goal[1] - p.y, n = Math.hypot(gx, gy), speed = keen ? p.speed ?? 58 : 22;
      if (n < 3 || (Math.hypot(p.x - p.home[0], p.y - p.home[1]) > (p.far ?? 130) && keen)) { p.goal = p.keen ? [...p.home] : null; p.pause = time + 0.6 + Math.random() * 2; continue; }
      const vx = gx / n * speed * dt, vy = gy / n * speed * dt; let ok = false; if (p.flies || solidFree(p.x + vx, p.y)) { p.x += vx; ok = true; } if (p.flies || solidFree(p.x, p.y + vy)) { p.y += vy; ok = true; } if (Math.abs(gx) > 2) p.face = gx < 0 ? 'left' : 'right'; p.step += dt * speed / 9; if (!ok) { p.goal = null; p.pause = time + 0.5; }
    }
  }
  /** Says what's next, whenever that changes */
  let told = null, tellAt = 0;
  function remind() { if (time < tellAt || busy || arriving || scene || ui.busy) return; tellAt = time + 0.6; const t = (place.todo?.(flags) ?? []).find((q) => !q.done)?.text; if (t === told) return; if (time < titled + 2.6) return; told = t; ui.goal(t && /\w/.test(t) ? t : null); }
  const nobody = { x: -999, y: -999 }; function solidFree(x, y) { const g0 = [me, ...people()].map((q) => q.ghost); [me, ...people()].forEach((q) => { q.ghost = true; }); const r = free(x, y, nobody); [me, ...people()].forEach((q, i) => { q.ghost = g0[i]; }); return r; }
  const FRAME = [0, 1, 0, 2];
  function body(p) {
    const [cx, cy] = cam, x = Math.round(p.x - cx), jump = p.hop && time - p.hop < 0.26 && !calm.matches ? Math.round(Math.sin((time - p.hop) / 0.26 * Math.PI) * 4) : 0, y = Math.round(p.y - cy) - jump; if (p.hidden) return; if (p.draw) return p.draw(g, x, y, time, p);
    g.globalAlpha = 0.26; g.fillStyle = '#1f3a38'; g.fillRect(x - 7, y - 2 + jump, 14, 3); g.fillRect(x - 5, y - 3 + jump, 10, 5); g.globalAlpha = 1;
    if (p.kind) { const img = picture(p.kind, p.size ?? 0.42), b = p.asleep ? 0 : Math.floor(p.step) % 2; if (p.face === 'left') { g.save(); g.translate(x + (img.width >> 1), 0); g.scale(-1, 1); g.drawImage(img, 0, y - img.height + 1 - b - (p.flies ? 12 + Math.round(Math.sin(time * 5) * 2) : 0)); g.restore(); } else g.drawImage(img, x - (img.width >> 1), y - img.height + 1 - b - (p.flies ? 12 + Math.round(Math.sin(time * 5) * 2) : 0)); if (p.keen && time - p.hop < 0.8) { g.fillStyle = INK; g.fillRect(x - 2, y - img.height - 13, 5, 11); g.fillStyle = '#ffd23f'; g.fillRect(x - 1, y - img.height - 12, 3, 6); g.fillRect(x - 1, y - img.height - 5, 3, 2); } if (p.asleep && Math.sin(time * 2) > 0) { g.fillStyle = '#fffaf0'; g.fillRect(x + 8, y - img.height - 4, 4, 1); g.fillRect(x + 10, y - img.height - 3, 1, 1); g.fillRect(x + 9, y - img.height - 2, 1, 1); g.fillRect(x + 8, y - img.height - 1, 4, 1); } return; }
    if (p.lie) { g.save(); g.translate(x, y - 6); g.rotate(p.lie === 'left' ? -Math.PI / 2 : Math.PI / 2); g.drawImage(p.pics.front[0], -13, -14); if (p.crown) { g.translate(6, -13); g.rotate(0.35); g.drawImage(crown(), -12, -6); } g.restore(); return; }
    const side = p.face === 'left' || p.face === 'right', img = p.up && p.pics.up ? p.pics.up : (side ? p.pics.side : p.pics[p.face === 'back' ? 'back' : 'front'])[FRAME[Math.floor(p.step ?? 0) % 4]], sink = p.kneel ? 6 : p.sit ? 5 : 0;
    if (p.face === 'right') { g.save(); g.translate(x + 14, 0); g.scale(-1, 1); g.drawImage(img, 0, 0, 28, 29 - sink, 0, y - 27 + sink, 28, 29 - sink); g.restore(); } else g.drawImage(img, 0, 0, 28, 29 - sink, x - 13, y - 27 + sink, 28, 29 - sink);
    if (p.crown || (p.id === 'corvin' && p.pics === person('corvin') && flags.crowned && p.crown !== false)) g.drawImage(crown(), x - 8, y - 31 + sink); if (p.holds) p.holds(g, x, y, time, p);
  }
  function draw() {
    if (scene) { scene.draw(g, time); veil(); return; }
    const [cx, cy] = cam; g.fillStyle = place.dark ?? '#17101f'; g.fillRect(0, 0, W, H); place.paint ? place.paint(g, cx, cy, W, H, time) : g.drawImage(place.ground, -cx, -cy); if (place.crown) g.drawImage(place.crown, -cx, -cy - 16); place.under?.(g, cx, cy, time, W, H, flags);
    const all = [...things().filter((t) => t.x - cx < W && t.x + t.img.width > cx && t.y - t.img.height - 10 < cy + H && t.y + 12 > cy).map((t) => [t.y, () => { g.drawImage(t.img, Math.round(t.x - cx), Math.round(t.y - cy - t.img.height + (t.foot ?? 0))); t.after?.(g, Math.round(t.x - cx), Math.round(t.y - cy), time); }]), ...[...people(), ...foes.filter((f) => !f.when || f.when(flags)), me].map((p) => [p.y + (p.lift ?? 0), () => body(p)])];
    all.sort((a, b) => a[0] - b[0]); for (const [, f] of all) f(); place.above?.(g, cx, cy, time, W, H, flags);
    const v = (q) => (typeof q === 'function' ? q(flags, time) : q), dim = v(place.night), tint = v(place.wash), grey = v(place.hush); if (tint) wash(g, W, H, tint);
    if (dim) night(g, W, H, dim, [...(place.lights ?? []), ...(place.moreLights?.(flags, time) ?? []), ...(me.lamp ? [[me.x, me.y - 10, me.lamp]] : []), ...extra.filter((p) => p.lamp).map((p) => [p.x, p.y - 10, p.lamp])].map(([x, y, r, c]) => [x - cx, y - cy, r, c]), time); if (grey) hush(g, W, H, grey); if (place.air && !calm.matches) AIR[place.air](g, cx, cy, time, W, H); place.last?.(g, cx, cy, time, W, H, flags);
    const t = !busy && target(); if (t?.pics || (t && !t.at)) { const x = Math.round(t.x - cx) + 6, y = Math.round(t.y - cy) - (t.tall ?? 37) - (Math.sin(time * 5) > 0 ? 1 : 0); g.fillStyle = INK; g.fillRect(x, y + 1, 13, 7); g.fillRect(x + 1, y, 11, 9); g.fillRect(x + 1, y + 8, 3, 3); g.fillStyle = '#fffaf0'; g.fillRect(x + 1, y + 1, 11, 7); g.fillRect(x + 2, y + 8, 1, 1); g.fillStyle = INK; for (const q of [3, 6, 9]) g.fillRect(x + q, y + 4, 1, 1); }
    if (stick) { const s = 1 / px, x = stick.x * s, y = stick.y * s, n = Math.hypot(stick.dx, stick.dy) || 1, r = Math.min(n * s, 20); g.globalAlpha = 0.35; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.globalAlpha = 0.7; g.beginPath(); g.arc(x + stick.dx / n * r, y + stick.dy / n * r, 10, 0, 7); g.fill(); g.globalAlpha = 1; }
    veil();
  }
  const veil = () => { if (fade) { g.globalAlpha = Math.min(1, fade); g.fillStyle = place.veil ?? '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } };
  function tick(now) { if (over) return; requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; update(dt); draw(); }
  fade = 1; busy = true; fit(); let s = saved?.place ? saved : from ?? world.start; try { await prepare(s.place); } catch (e) { console.error(e); s = world.start; await prepare(s.place); }
  enter(s.place, s.x, s.y, s.face); if (!free(me.x, me.y, me)) { find: for (let r = 6; r < 240; r += 6) for (let q = 0; q < 24; q++) { const x = me.x + Math.cos(q * 0.262) * r, y = me.y + Math.sin(q * 0.262) * r; if (free(x, y, me)) { me.x = x; me.y = y; break find; } } }
  requestAnimationFrame(tick); busy = false; if (!place.dawn) dim(0, 0.4);
  return { api, flags, me, free, prepare, run, enter: (id, x, y, face) => enter(id, x, y, face), get place() { return place; }, get busy() { return busy; }, get foes() { return foes; }, get scene() { return scene; }, people, act, target, quit, walk };
}
