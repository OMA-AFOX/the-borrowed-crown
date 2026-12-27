// The real battles: turns, timed presses, moves that each have a rhythm, and enemies that show what they're up to.
// It takes what battle/standin.js takes and gives back the same, so it can replace it. The moves are in battle/moves.js and the numbers in battle/numbers.js.
import { bake, person, crown, INK } from '../sprites.js';
import { backdrop } from '../art/backdrops.js';
import { breath, pose as picture, ready, waiting } from './poses.js';
import { flying, painted, tool } from './props.js';
import { damage, RULES } from './numbers.js';
import { FOOD } from './people.js';
import { FOES, HABIT, KNOWS, LOOKS, MOVES } from './moves.js';

/** Seconds either side of the beat. A little kinder to late presses, since the picture reaches the eye late */
export const WINDOWS = { Standard: { perfect: [-0.035, 0.085], good: [-0.115, 0.175] }, Generous: { perfect: [-0.075, 0.13], good: [-0.22, 0.29] }, Off: null };
/** Where the middle of an enemy is in its picture, for the ones that hold something out in front of them */
const MID = { brother: 0.36, brother2: 0.36, bess: 0.33, stag: 0.44, crab: 0.45, thief: 0.5 };
const FALL = 1.25, FLEE = 2.6, HOLD = 0.09;
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let asked; /** Somebody's puzzled */ const question = () => (asked ??= bake(['..yyyyy..', '.yyyyyyy.', '.yyY.Yyy.', '.YY...yy.', '.....yyY.', '....yyY..', '...yyY...', '...yy....', '...YY....', '.........', '...yy....', '...yy....', '...YY....'], { y: '#ffd23f', Y: '#e09a2c' }, [], 19, 17));
const lids = {}, watching = (n) => (lids[n] ??= bake([['..RRRRRRRR...', '.RRRRRRRRRR..', 'RwwwyyywwwRR.', '.wwyykyywwwR.', '..wwyyywwww..', '....wwwww....'], ['..RRRRRRRR...', '.RRRRRRRRRR..', 'RwwwwyyywwRR.', '.wwwyykyywwR.', '..wwwyyywww..', '....wwwww....'], ['.............', '..RRRRRRRR...', '.RRRRRRRRRR..', 'RRRRRRRRRRRR.', '.rRRRRRRRRr..', '...rrrrrr....']][n], { w: '#fffaf0', y: '#ffb52e', k: INK, R: '#8c3a52', r: '#6a2a40' }, [], 23, 10));
const tints = new WeakMap();
/** The same picture in one flat colour, for flashes and shadows of where somebody just was */
function flat(img, colour) { let all = tints.get(img); if (!all) tints.set(img, all = {}); if (!all[colour]) { const c = make(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = colour; g.fillRect(0, 0, c.width, c.height); all[colour] = c; } return all[colour]; }

const melted = new WeakMap(), STEPS = 14;
/** Somebody coming apart: burnt through with violet, then gone a grain at a time from the top. k is 0 to 1 */
function melt(img, k) {
  let all = melted.get(img); if (!all) melted.set(img, all = []); const n = Math.min(STEPS - 1, Math.floor(k * STEPS)); if (all[n]) return all[n];
  const c = make(img.width, img.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data, q = n / (STEPS - 1), tint = Math.min(1, q * 2.4);
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (!a[i + 3]) continue; const grain = ((Math.imul(x >> 1, 7919) ^ Math.imul(y >> 1, 104729) ^ Math.imul((x >> 1) * (y >> 1) + 11, 31337)) >>> 0) % 997 / 997, edge = (q - 0.22) * 2.1 - (y / c.height) * 0.75 - grain * 0.5; if (edge > 0) { a[i + 3] = 0; continue; } const light = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) / 255, hot = edge > -0.09; const to = hot ? [255, 214, 255] : [70 + light * 185, 14 + light * 90, 96 + light * 159]; for (let j = 0; j < 3; j++) a[i + j] += (to[j] - a[i + j]) * (hot ? 1 : tint); }
  g.putImageData(d, 0, 0); return (all[n] = c);
}

/** The windows of a fight. `ui` is the one in engine/ui.js */
export function makePanel(ui, px) {
  const left = el('div', { className: 'orders low win real' }), right = el('div', { className: 'health low win real' }), words = el('div', { className: 'pops', ariaHidden: 'true' }), live = el('span', { className: 'sr', role: 'status' }), layer = el('div', { className: 'nowpress', hidden: true, ariaHidden: 'true' }); ui.layer.append(left, right, words, live, layer); let size = '', had = 0;
  const dress = () => { for (const w of [left, right]) { w.style.width = w.style.height = ''; } ui.dress(left); ui.dress(right); };
  const fill = (win, ...kids) => { [...win.children].forEach((c) => c.className !== 'back' && c.remove()); win.append(...kids); };
  dress();
  return {
    height: () => Math.round((innerHeight - left.getBoundingClientRect().top) / px()) + 1, close() { left.remove(); right.remove(); words.remove(); live.remove(); layer.remove(); },
    fit() { const s = `${innerWidth}x${innerHeight}x${px()}x${ui.colour}`; if (s !== size) { size = s; dress(); } },
    rows(list, nerve, most, spend = 0) { right.classList.toggle('many', list.length > 2);
      fill(right, el('table', { ariaLabel: 'The company' }, el('tbody', {}, ...list.map((r) => { const bar = el('i'); bar.style.width = `${Math.max(0, r.hp / r.max * 100)}%`; return el('tr', { className: `${r.now ? 'now' : ''} ${r.hp <= 0 ? 'out' : r.hp < r.max / 3 ? 'weak' : ''}` }, el('td', { textContent: r.name }), el('td', { textContent: r.hp }), el('td', {}, el('span', { className: 'bar' }, bar))); }))),
        el('p', { className: 'nerve', ariaLabel: `Nerve: ${nerve} of ${most}, shared` }, 'Nerve ', el('b', { textContent: nerve }), el('span', { className: 'pips' }, ...Array.from({ length: most }, (_, i) => el('i', { className: i >= nerve ? '' : i >= nerve - spend ? 'on spend' : i >= had && nerve > had ? 'on new' : 'on' })))), el('p', { className: 'how', textContent: nerve >= most ? 'Shared. Full.' : 'Shared. A perfect press or Guard gives 1 back.' })); had = nerve;
    },
    message(line) { fill(left, el('p', { textContent: line })); live.textContent = line; },
    /** options: [{ name, cost, text, off }]. `note` is said under the list as each one's looked at. Gives back which, or -1 for going back */
    choose(title, options, { start = 0, aim, spend, back = false, two = false } = {}) {
      return new Promise((done) => {
        const note = el('p', { className: 'note' }), ul = el('ul', { className: `menu ${two ? 'two' : ''}` }), look = (i) => { note.textContent = options[i].text ?? ''; spend?.(options[i].off ? 0 : options[i].nerve ?? 0); aim?.(i); }, end = (i) => { fill(left); done(i); };
        const all = options.map((o, i) => { const b = el('button', { type: 'button', onclick: () => { if (o.off) { note.textContent = o.why ?? ''; ui.no?.(); } else end(i); } }, el('span', { textContent: o.name }), ...(o.cost ? [el('small', { textContent: o.cost })] : [])); if (o.off) { b.classList.add('off'); b.ariaDisabled = 'true'; } b.onfocus = b.onmouseenter = () => look(i); ul.append(el('li', {}, b)); return b; });
        ul.onkeydown = (e) => { const k = e.key.toLowerCase(), i = all.indexOf(document.activeElement), side = two ? 2 : 1, d = { arrowdown: side, s: side, arrowup: -side, w: -side, arrowright: 1, d: 1, arrowleft: -1, a: -1 }[k]; if (d) { e.preventDefault(); const n = i + d; all[n >= 0 && n < all.length ? n : side === 1 || Math.abs(d) === 1 ? (n + all.length) % all.length : i].focus(); ui.tick?.(); } if ((k === 'k' || k === 'escape' || k === 'backspace') && back) { e.preventDefault(); e.stopPropagation(); end(-1); } };
        fill(left, el('h2', { textContent: title }), ul, note); if (back) { const b = el('button', { type: 'button', className: 'goback', textContent: 'Back', onclick: () => end(-1) }); left.append(b); } setTimeout(() => { if (all[start]?.isConnected) all[start].focus({ preventScroll: true }); look(start); }, 0);
      });
    },
    /** A big instruction in the middle of the picture, for the moment the lesson stops to wait */
    prompt(text) { layer.textContent = text ?? ''; layer.hidden = !text; if (text) live.textContent = text; }, point(at) { right.classList.toggle('pointed', at === 'nerve'); },
    /** A number or a word that floats up. x and y are in art pixels */
    pop(text, x, y, kind = '') { const p = el('span', { className: `pop ${kind}`, textContent: text }); p.style.left = `${x * px()}px`; p.style.top = `${y * px()}px`; words.append(p); setTimeout(() => p.remove(), 1000); if (words.children.length > 14) words.firstChild.remove(); },
  };
}

/**
 * o: { view: () => [W, H], panel, sound, heroes, foes, place, food, calm, nerve, timing: a key of WINDOWS, rings: 'At first' | 'Always' | 'Never',
 *   say(who, line), says: { start, press, block, stance, half, end }, scenes that happen once, music: { beat }, onBeat, first }
 * For testing: clock() gives the time in seconds, sleep(s) waits, rnd() is chance, and auto(beat) gives back when a player would press.
 */
export function fight(o) {
  const clock = o.clock ?? (() => performance.now() / 1000), sleep = o.sleep ?? ((s) => new Promise((r) => setTimeout(r, Math.max(0, s) * 1000))), rnd = o.rnd ?? Math.random, B = o.music?.step ?? o.music?.beat ?? 0.21, fx = (n, ...how) => o.sound?.sfx?.(n, ...how), panel = o.panel, windows = WINDOWS[o.timing ?? 'Standard'];
  const actor = (h, i) => ({ ...h, i, wide: 26, moves: h.moves ?? KNOWS[h.id], pics: o.clock ? null : person(h.id), next: 10 / h.speed * 0.5 + i * 0.01, p: {}, home: [0, 0] }), wings = (o.wings ?? []).map(actor);
  const heroes = o.heroes.map(actor), foes = o.foes.map((f, i) => ({ ...f, hp: f.hp ?? f.max, i, foe: true, turns: 0, kind: f.kind ?? f.id, next: 10 / f.speed * (o.first === 'us' ? 1.6 : 1) + i * 0.013, p: {}, home: [0, 0], wide: 40 }));
  const alive = (l) => l.filter((q) => q.hp > 0), food = { ...o.food }, seen = {}, bits = [], ghosts = [], tally = { perfect: 0, good: 0, missed: 0, blockPerfect: 0, blockGood: 0, blockMissed: 0, off: [], rounds: 0, taken: 0 }; let nerve = o.nerve ?? 10, safe = 0, blaze = null, act = null, over = false, turning = null, aim = null, shake = 0, cam = 0, shape = '', back, floor = 100, W = 480, most = Math.max(10, nerve), learnt = o.learnt ?? {}, count = 0, used = 0, dark = 0, rolling = null, lost = [];
  const hint = async (key) => { if (!over && !o.lesson) await o.hint?.(key, b); }, his = (q) => (q.she ? 'her' : q.he ? 'his' : 'its'), It = (q) => (q.she ? 'She' : q.he ? 'He' : 'It');
  const show = (spend = 0) => panel.rows(heroes.map((h) => ({ name: h.name, hp: h.hp, max: h.max, now: h === turning })), nerve, most, spend);
  /** The last thing anybody else did, for Tam to copy */
  const latest = (me) => [...heroes, ...wings].filter((h) => h !== me && h.last).sort((x, y) => y.lastAt - x.lastAt)[0];
  const spot = (q) => [q.p.x ?? q.home[0], q.home[1] - Math.min(q.tall ?? 30, 62) - (q.p.z ?? 0) * 0.5];
  const pop = (q, text, kind, up = 0) => { const [x, y] = spot(q); panel.pop(text, x - cam, Math.max(56, y) - up, kind); };
  const dust = (x, y, n, colour, force = 1) => { if (!o.clock) for (let i = 0; i < n; i++) bits.push({ x, y, vx: (rnd() - 0.5) * 120 * force, vy: -rnd() * 90 * force, t: clock(), life: 0.3 + rnd() * 0.35, colour: Array.isArray(colour) ? colour[i % colour.length] : colour, size: rnd() < 0.4 ? 3 : 2 }); };
  const gain = (n, who) => { const was = nerve; nerve = Math.max(0, Math.min(most, nerve + n)); if (who && nerve > was) { fx('nerve'); pop(who, `+${nerve - was} Nerve`, 'nervous', who.foe ? 34 : 32); } };
  const heal = (q, n) => { q.hp = Math.min(q.max, q.hp + Math.round(n)); pop(q, Math.round(n), 'heal'); o.sound?.chime?.(); show(); };
  const tell = async (key) => { if (seen[key] || !o.says?.[key]) return; seen[key] = true; await o.says[key](b); };
  const b = { heroes, foes, say: async (who, ...l) => { if (!over) await o.say(who, ...l); }, get over() { return over; }, heal, hero: (h, set) => hero(h, set), foe: (f, set) => foe(f, set), stance(f, k) { f.stance = k; }, point: (at) => panel.point?.(at), dark: (k) => { dark = k; }, seen, /** The story hurts everybody, and leaves them with this much at the most */ crush(most) { fx('slam'); shake = clock(); for (const h of alive(heroes)) { const n = h.hp - Math.max(1, Math.round(h.max * most)); if (n > 0) { h.hp -= n; h.hurt = clock(); pop(h, n, 'pain'); } } show(); }, kneel: () => kneel(), setNerve(n) { nerve = n; show(); }, show: () => show(), wait: sleep };

  /** Marks a press. Which beat it belongs to depends on when it came. `at` is the time of the press itself, not of the next frame */
  function press(at = clock()) {
    if (!act) return false; const i = act.beats.findIndex((q) => q.mark === undefined); if (i < 0) { const q = act.beats.at(-1); if (q.mark === 0 && !q.word && at - q.time < 0.42) { q.word = true; pop(q.on, 'Late', 'miss', 16); tally.off.push(at - q.time - 0.02); } return true; }
    if (act.hold && at < act.beats[i].time - 0.12) return true; // the lesson stops and waits, so there's no such thing as too soon
    const q = act.beats[i], d = at - q.time, before = act.beats[i - 1];
    if (before?.mark === 0 && !before.word && at - before.time < 0.3 && d < -0.16) { before.word = true; pop(before.on, 'Late', 'miss', 16); return true; }
    if (!windows || d < -Math.min(0.5, before ? (q.time - before.time) * 0.55 : 0.5)) return true;
    const inside = ([a, z]) => d >= a && d <= z; q.off = d; q.pressed = at; q.mark = act.hold || inside(windows.perfect) ? 2 : inside(windows.good) ? 1 : 0; if (q.mark === 0) q.word = d < 0 ? 'Early' : 'Late'; return true;
  }
  /** The last blow. Everything stops for a moment, and longer if it's the one that wins the fight */
  function dies(q) {
    if (q.dead) return; q.dead = clock(); q.stance = null; q.away = false; const end = !alive(foes).length; if (act) act.still = end ? 0.42 : 0.17; blaze = { t: clock(), long: end }; if (end) { o.sound?.stop?.(0.12); fx('last'); shake = clock() + 0.12; } if (q.flees) fx('honk'); else fx('die');
    const [x, y] = [q.home[0], q.home[1] - (q.tall ?? 30) * 0.5]; if (o.clock) return;
    if (q.flees) for (let i = 0; i < 46; i++) bits.push({ x: x + (rnd() - 0.5) * 50, y: y + (rnd() - 0.5) * 40, vx: (rnd() - 0.5) * 150, vy: -30 - rnd() * 80, g: 55, t: clock() + rnd() * 0.15, life: 1 + rnd() * 0.9, colour: i % 3 ? '#ffffff' : '#c9d3e8', size: rnd() < 0.5 ? 4 : 3, sway: 14 });
    else for (let i = 0; i < 40; i++) bits.push({ x: x + (rnd() - 0.5) * q.wide * 0.8, y: q.home[1] - rnd() * (q.tall ?? 30), vx: (rnd() - 0.5) * 26, vy: -25 - rnd() * 65, g: -18, t: clock() + 0.3 + rnd() * 0.65, life: 0.5 + rnd() * 0.6, colour: ['#f3b8ff', '#c56bff', '#7a35c8', '#ffe9ff'][i % 4], size: rnd() < 0.35 ? 3 : 2 });
  }
  /** How well a move's timing is known, from 0 to 6. Two misses are enough to bring the ring back */
  const know = (key, mark) => { learnt[key] = Math.max(0, Math.min(6, Math.min(6, learnt[key] ?? 0) + (mark === 2 ? 1 : mark ? 0.5 : -2))); };
  /** Works out one beat once its press is in: damage, words and noise */
  function land(q, me, move, share) {
    const mark = windows ? q.mark : 1, t = q.on, mine = !me.foe; if (q.off !== undefined) tally.off.push(q.off - 0.02);
    if (q.heal) { if (mark === 2) { gain(1, t); fx('perfect'); } pop(t, ['', 'Good', 'Perfect!'][mark], ['', 'good', 'perfect'][mark], 14); heal(t, t.max * move.heal * [0.75, 1, 1.35][mark]); tally[['missed', 'good', 'perfect'][mark]]++; return; }
    if (q.also && !q.spread) { q.spread = true; for (const f of q.also) if (f.hp > 0) land({ ...q, on: f, off: undefined, also: null }, me, move, share); }
    if (q.effect && !move.power) {
      tally[['missed', 'good', 'perfect'][mark]]++; know(move.key, mark); if (mark) fx(mark === 2 ? 'perfect' : 'good'); if (mark === 2 && !act.paid) { act.paid = true; gain(1, me); } pop(me, ['', 'Good', 'Perfect!'][mark], ['', 'good', 'perfect'][mark], 14);
      if (q.effect === 'cover') { me.cover = t; me.home2 = me.home; } if (q.effect === 'prop') { fx('knock'); for (const h of alive(heroes)) { h.prop = 2; h.board = Math.max(q.on === me && act.beats.indexOf(q) === 0 ? 0 : h.board ?? 0, 0) + [0.06, 0.12, 0.17][mark]; } } if (q.effect === 'prickle') { me.prickle = 3; me.sharp = [0.8, 1, 1.35][mark]; } show(); return;
    }
    if (mine) {
      tally[['missed', 'good', 'perfect'][mark]]++; if (!act.hold) know(move.key, mark);
      if (q.steal) { const big = t.stance === 'windup'; t.skip = true; t.stance = null; t.wise = 2; me.again = mark > 0; me.loaded = big && mark > 0; fx('steal'); pop(t, mark ? 'Stolen!' : 'Upstaged', mark ? 'perfect' : 'good', 8); if (mark === 2) gain(1, me); show(); return; }
      let times = [1, RULES.good, RULES.perfect][mark] * (me.loaded ? 2 : 1); if (t.away) times *= RULES.offBalance; const light = t.stance === 'brace' && move.kind !== 'heavy'; if (light) times *= 0.5;
      const n = Math.max(1, Math.round(q.power * me.attack * times - t.defence / 2 * share)); t.hp = Math.max(t.boss && o.says?.third && !seen.third ? Math.ceil(t.max * 0.3) : safe, t.hp - n); t.hurt = clock(); if (t.hp <= 0) { if (t.kind === 'dust' && mark !== 2) act.burst = t; dies(t); } pop(t, n, mark === 2 ? 'big' : ''); fx(move.big ? 'slam' : 'hit'); if (move.big || mark === 2) shake = clock();
      const [x, y] = [t.home[0], t.home[1] - (t.tall ?? 30) * 0.5]; dust(x, y, mark === 2 ? 18 : 7, mark === 2 ? ['#ffd23f', '#fffaf0', '#ff9a3f'] : '#fffaf0', mark === 2 ? 1.5 : 1); if (mark) { fx(mark === 2 ? 'perfect' : 'good'); pop(t, mark === 2 ? 'Perfect!' : 'Good', mark === 2 ? 'perfect' : 'good', 15); } else if (typeof q.word === 'string') pop(t, q.word, 'miss', 15);
      if (mark === 2 && !act.paid) { act.paid = true; gain(1, me); show(); }
      if (q.effect === 'meek' && t.hp > 0) { t.meek = 2 + (mark === 2 ? 1 : 0); pop(t, 'Withered', 'good', 0); } if (q.slow && mark && t.hp > 0 && !t.tripped) { t.tripped = true; t.next += q.slow / 10; pop(t, 'Tripped', 'good', 0); }
      if (light && t.kind === 'hog' && !act.prickled) { act.prickled = true; const w = Math.max(1, Math.round(me.max * 0.05)); me.hp = Math.max(1, me.hp - w); pop(me, w, 'pain'); show(); }
      if ((t.stance === 'brace' && move.kind === 'heavy') || (t.stance === 'windup' && move.kind === 'quick')) { t.stance = null; t.away = true; t.skip = true; act.broke = t; }
    } else {
      tally[['blockMissed', 'blockGood', 'blockPerfect'][mark]]++; if (!act.hold) know(move.key, mark); let times = [1, RULES.blockGood, RULES.blockPerfect][mark] * (t.guard ? 0.5 : 1) * (me.meek ? 0.55 : 1) * (t.covering ? 0.5 : 1); if (t.prop > 0) { times *= 1 - Math.min(0.5, t.board ?? 0.3); act.props ??= new Set(); act.props.add(t); } const n = Math.max(1, Math.round((q.power * me.attack * (0.94 + rnd() * 0.12) - t.defence / 2 * share) * times)); t.hp = Math.max(safe, t.hp - n); tally.taken += n; t.hurt = clock(); t.block = mark ? t.hurt : 0; pop(t, n, 'pain'); fx(mark ? 'block' : 'ouch'); if (t.prickle > 0 && me.hp > 0) { t.prickle--; const w = Math.max(1, Math.round((t.attack * 0.75 * (t.sharp ?? 1) - me.defence / 2) * share)); me.hp = Math.max(me.boss && o.says?.third && !seen.third ? Math.ceil(me.max * 0.3) : safe, me.hp - w); me.hurt = clock(); pop(me, w, 'big'); if (me.hp <= 0) dies(me); } if (q.take && !mark) { const have = Object.keys(food).filter((k) => food[k] > 0); if (have.length) { me.loot = have[Math.floor(rnd() * have.length)]; food[me.loot]--; pop(t, `Lost: ${FOOD[me.loot].name}`, 'miss', 26); fx('steal'); } } if (!o.calm && (!mark || move.big)) shake = clock();
      if (mark) { pop(t, mark === 2 ? 'Perfect!' : 'Good', mark === 2 ? 'perfect' : 'good', 15); if (mark === 2) { fx('perfect'); if (!act.paid) { act.paid = true; gain(1, t); } } dust(t.home[0] - 12, t.home[1] - 15, mark === 2 ? 14 : 6, ['#c4e2ff', '#fffaf0'], 1.2); } else { dust(t.home[0], t.home[1] - 14, 6, '#ff8a88'); if (typeof q.word === 'string') pop(t, q.word, 'miss', 15); }
      show();
    }
  }
  /** Plays one move from start to finish */
  async function perform(me, key, move, on, extra = {}) {
    const plan = move.plan({ me, on, home: me.home, W, rnd, cross: me.cross }), start = clock() + 0.06, first = plan.beats[0].at * B, zero = (o.onBeat ? o.onBeat(start + first) : start + first) - first; move = { ...move, key }; let late = 0, was = clock();
    const total = plan.beats.length > 1 && !move.all ? plan.beats.length : 1; act = { me, plan, zero, move, ring: !windows || o.rings === 'Never' ? 0 : o.rings === 'Always' || extra.hold ? 1 : (learnt[key] ?? 0) < 3 ? 1 : (learnt[key] ?? 0) < 5 ? 0.45 : 0, beats: plan.beats.map((q) => ({ ...q, time: zero + q.at * B, power: move.power * q.k * (extra.power ?? 1) })) }; const a = act;
    if (o.auto) for (const q of a.beats) q.planned = o.auto(q.time, me, move);
    const cues = [...(plan.cues ?? []).filter(([, n]) => !(windows && n === 'whoosh')).map(([at, n]) => ({ at: zero + at * B, n })), ...(windows ? a.beats.map((q, i) => { const gap = i ? plan.beats[i].at - plan.beats[i - 1].at : 9, n = gap >= 2 ? 2 : Math.min(1, gap); return { at: q.time - n * B, n: 'lead', s: n * B, glint: n === 2 }; }) : [])].sort((x, y) => x.at - y.at), end = zero + plan.end * B + HOLD; let now; a.hold = !!extra.hold && !!windows;
    while ((now = clock()) < end + late + ((a.still ?? HOLD) - HOLD) && !over) {
      // In the lesson, everything stops at the moment of the blow until it's been pressed
      const due = a.hold && a.beats.find((q) => q.mark === undefined); if (due && now > due.time) { const slip = now - Math.max(was, due.time); a.zero += slip; late += slip; for (const q of a.beats) if (!q.done && q.mark === undefined) q.time += slip; for (const c of cues) c.at += slip; if (!a.asked) { a.asked = true; panel.prompt?.(extra.hold); } } else if (a.asked) { a.asked = false; panel.prompt?.(null); } was = now;
      while (cues.length && cues[0].at <= now) { const c = cues.shift(); if (c.n === 'lead') { fx('lead', c.s, me.foe); if (c.glint) me.glint = clock(); } else fx(c.n); if (['step', 'thud', 'slam'].includes(c.n)) dust(me.p.x ?? me.home[0], me.home[1], c.n === 'step' ? 2 : 7, '#d9c49a', 0.6); }
      if (o.auto) for (const q of a.beats) if (q.planned != null && q.planned <= now) { const w = q.planned; q.planned = null; press(w); }
      for (const q of a.beats) { if (q.done) continue; if (q.mark === undefined && now > q.time + (windows ? windows.good[1] : 0)) q.mark = 0; if (q.mark !== undefined && now >= q.time) { q.done = true; land(q, me, move, 1 / total); } break; }
      await sleep(0.008);
    }
    panel.prompt?.(null); me.p = {}; act = null; for (const h of a.props ?? []) { h.prop--; if (!h.prop) h.board = 0; } if (a.burst && alive(heroes).length) { panel.message(`${a.burst.name} bursts!`); fx('slam'); shake = clock(); for (const h of alive(heroes)) { const n = Math.max(1, Math.round(h.max * 0.08)); h.hp = Math.max(1, h.hp - n); h.hurt = clock(); tally.taken += n; pop(h, n, 'pain'); } show(); await sleep(0.7); await hint('burst'); } if (a.broke && a.broke.hp > 0) { fx('dizzy'); pop(a.broke, 'Off balance!', 'perfect', 6); await sleep(0.55); }
    return a.beats.map((q) => ({ mark: q.mark ?? 0, word: q.word ?? null }));
  }
  /** `set` is for the lesson: { only: the one thing that can be chosen, on: who it's aimed at, hold: words to wait with } */
  async function hero(me, set) {
    turning = me; me.guard = false; me.bowing = false; if (me.cover) { me.cover = null; } show(); if (!set) await hint(`hero:${me.id}`); if (over) return; if (!set && o.says?.stance && alive(foes).some((f) => f.stance)) await tell('stance');
    const friend = latest(me); let at = 0;
    for (;;) {
      if (over) return; const keys = me.moves, n = Object.values(food).reduce((s, v) => s + v, 0);
      const list = [...keys.map((k) => { const m = MOVES[k], copy = m.copy && friend ? MOVES[friend.last] : null; const cost = copy ? Math.max(0, copy.cost - 1) : m.cost; return { key: k, name: m.name, cost: cost || '', nerve: cost, text: (copy ?? m).steal && alive(foes).every((f) => f.wise) ? 'They’re watching for that. It’ll work again once they’ve had two goes.' : m.copy ? (copy ? `Does what ${friend.name} just did: ${copy.name}.` : heroes.length > 2 ? 'Copies whatever a friend did last. Nobody’s done anything yet.' : `Copies ${heroes.find((h) => h !== me)?.name ?? 'a friend'}’s last move. He hasn’t done one yet.`) : m.text, off: cost > nerve || (m.copy && !copy) || !!((copy ?? m).steal && alive(foes).every((f) => f.wise)), why: (copy ?? m).steal && alive(foes).every((f) => f.wise) ? 'They’re watching for that. Give them two goes to forget.' : m.copy && !copy ? 'There’s nothing to copy yet.' : 'Not enough Nerve. Perfect presses give you more.' }; }), ...(me.id === 'corvin' && o.kneel && !used && !set && heroes.some((h) => h.hp < h.max / 3) ? [{ key: 'kneel', name: 'Kneel', text: 'They all go down on their knees. It works once in a fight.' }] : []), { key: 'guard', name: 'Guard', text: `Halves whatever hits ${me.id === 'ottoline' ? 'her' : 'him'}, and gives 1 Nerve.` }, { key: 'food', name: 'Food', text: n ? 'Eat something, or wake somebody up.' : 'There’s none left.', off: !n, why: 'There’s none left.' }];
      if (set) { list.forEach((q) => { if (q.key !== set.only) { q.off = true; q.why = `Not yet. Choose ${list.find((x) => x.key === set.only).name}.`; } }); at = list.findIndex((q) => q.key === set.only); }
      at = await panel.choose(me.name, list, { start: at, two: true, spend: (n) => show(n), me, nerve, foes, heroes, food, last: friend?.last }); if (over) return; const pick = list[at], key = pick.key;
      if (key === 'kneel') { turning = null; await kneel(); break; }
      if (key === 'guard') { me.guard = true; gain(1, me); show(); panel.message(`${me.name} waits and watches.`); await sleep(0.5); break; }
      if (key === 'food') {
        const have = Object.keys(food).filter((k) => food[k] > 0), i = await panel.choose('Food', have.map((k) => ({ name: `${FOOD[k].name} (${food[k]})`, text: FOOD[k].text, key: k })), { back: true, heroes }); if (i < 0) continue; const it = FOOD[have[i]], who = [...heroes, ...(it.wake ? wings : [])].filter((h) => (it.wake ? h.hp <= 0 : h.hp > 0 && h.hp < h.max)); if (!who.length) { panel.message(it.wake ? 'Everybody’s awake.' : 'Nobody’s hurt.'); await sleep(0.9); continue; }
        const j = await panel.choose('Who for?', who.map((h) => ({ name: h.name, text: `${h.hp} of ${h.max}` })), { back: true, heroes, aim: (k) => { aim = [who[k]]; } }); aim = null; if (j < 0) continue; food[have[i]]--; panel.message(`${who[j].name} has a ${it.name}.`); if (it.wake) who[j].next = me.next + 10 / who[j].speed; heal(who[j], it.wake ? who[j].max / 3 : it.heal); await sleep(0.6); break;
      }
      const own = MOVES[key], copied = own.copy ? friend.last : key, move = MOVES[copied], list2 = alive(foes), knows = (f) => move.steal && f.wise; let on = list2;
      if (list2.every(knows)) { panel.message(list2.length > 1 ? 'They’re all watching for that.' : `${list2[0].name}’s watching for that. ${It(list2[0])} won’t fall for it twice in a row.`); fx('ouch'); await sleep(1.3); continue; }
      if (set?.on) on = [set.on]; else if (move.self) on = [me]; else if (move.friend) { const l = alive(heroes).filter((h) => move.hurt || h !== me); if (!l.length) { panel.message('There’s nobody else left standing.'); await sleep(1); continue; } const i = await panel.choose(move.name, l.map((h) => ({ name: h === me ? `${h.name} (${me.id === 'ottoline' ? 'herself' : 'himself'})` : h.name, text: `${h.hp} of ${h.max}`, friend: h })), { back: true, move, heroes, start: move.hurt ? l.indexOf([...l].sort((x, y) => x.hp / x.max - y.hp / y.max)[0]) : 0, aim: (k) => { aim = [l[k]]; } }); aim = null; if (i < 0) continue; on = [l[i]]; } else if (!move.all && !move.wide && list2.length > 0) { let i = 0; if (list2.length > 1 || (list2[0].stance && !seen.looked)) { i = await panel.choose(move.name, list2.map((f) => ({ name: f.name, foe: f, off: !!knows(f), why: 'Not twice in a row.', text: knows(f) ? `${It(f)}’s watching for that. It won’t work twice in a row.` : f.away ? 'Off balance. Everything hurts it more.' : f.meek ? 'Not itself. Its blows are doing less.' : f.stance ? `${It(f)}’s ${LOOKS[f.kind]?.[f.stance] ?? 'up to something.'}` : `${Math.ceil(f.hp / f.max * 4) > 3 ? 'Hardly hurt.' : f.hp > f.max * 0.5 ? 'Hurt a bit.' : f.hp > f.max * 0.25 ? 'Not looking well.' : 'Nearly done.'}` })), { back: true, move, aim: (k) => { aim = [list2[k]]; } }); aim = null; if (i < 0) continue; } on = [list2[i]]; }
      if (o.says?.press && !set) await tell('press'); if (over) return; gain(-pick.nerve); show(); panel.message(own.copy ? `${me.name} stands in: ${move.name}` : move.name); turning = null;
      const power = own.copy ? friend.attack / me.attack : 1; me.again = false; if (!own.copy) { me.last = key; me.lastAt = ++count; } const marks = await perform(me, copied, move, on, { power, hold: set?.hold }); if (set) { turning = null; show(); return marks; } if (move.self && move.heal) me.bowing = true;
      if (copied !== 'steal') me.loaded = false; if (me.again && alive(foes).length && !over) { panel.message(me.loaded ? `${me.name} takes the turn, and the big blow with it! His next hit does double.` : `${me.name} takes the turn as well!`); if (me.loaded) await sleep(1.1); me.last = key; me.lastAt = ++count; me.next -= 10 / me.speed; if (!set) await tell('stolen'); } break;
    }
    turning = null; show();
  }
  async function foe(me, set) {
    me.turns++; if (me.skip && !set) { me.skip = false; const its = his(me); panel.message(me.away ? `${me.name} finds ${its} feet.` : `${me.name} has lost ${its} place.`); fx('dizzy'); await sleep(0.7); me.away = false; me.last = 'skip'; return; }
    if (me.wise) me.wise--; me.tripped = false; const what = set?.what ?? (HABIT[me.kind] ?? (() => 'dash'))(me, rnd, alive(foes).filter((f) => f !== me));
    if (what === 'flee') { panel.message(`${me.name} runs off with the ${FOOD[me.loot].name}!`); me.left = me.flees = true; me.hp = 0; me.dead = clock() - 1.15; lost.push(me.loot); fx('hop'); await sleep(1.2); return; }
    if (what === 'boys') { panel.message('“Boys! All together, now!”'); fx('pan', 0.8); for (const f of alive(foes)) if (f !== me) { f.next = me.next - 0.02; f.skip = f.away = false; } await sleep(1.1); return; } if (what === 'brace' || what === 'windup') { me.stance = what; me.last = what; me.tense = clock(); fx(what === 'brace' ? 'curl' : 'charge'); panel.message(`${me.name} is ${LOOKS[me.kind][what]}`); await sleep(1.25); return; }
    const move = FOES[what], up = alive(heroes), bow = up.find((h) => h.bowing), aimed = set?.on ?? bow ?? up[Math.floor(rnd() * up.length)], cover = !move.all && !set && up.find((h) => h.cover === aimed && h !== aimed), on = move.all ? up : [cover || aimed]; if (cover) cover.covering = true; if (o.says?.block && !set) await tell('block'); if (over) return; panel.message(`${me.name} ${move.does.replace('@', on[0].name)}`); me.last = what; if (!move.keep) me.stance = null; const marks = await perform(me, what, move, on, { hold: set?.hold }); if (cover) cover.covering = false; if (me.meek) me.meek--; return marks;
  }
  /** If somebody's down and there's somebody in the wings, the understudy goes on */
  async function understudy() {
    for (let i = 0; i < heroes.length; i++) { const h = heroes[i], k = wings.findIndex((w) => w.hp > 0); if (h.hp > 0 || k < 0 || over) continue; const w = wings[k]; await sleep(0.7); wings[k] = h; heroes[i] = w; w.i = i; w.home = [...h.home]; w.tall = 30; w.next = Math.min(...alive(heroes).filter((q) => q !== w).map((q) => q.next), ...alive(foes).map((q) => q.next)) + 0.05; w.enters = clock(); h.cover = null; for (const q of heroes) if (q.cover === h) q.cover = null; fx('chime'); show(); panel.message(`${w.name} goes on for ${h.name}!`); await sleep(0.9); await hint('wings'); }
  }
  /** The crown. There's nothing to press. It doesn't need you to */
  async function kneel() {
    let me = heroes.find((h) => h.id === 'corvin'); if (!me) { const k = wings.findIndex((h) => h.id === 'corvin'); if (k < 0) return; me = wings[k]; const out = [...heroes].sort((x, y) => x.hp - y.hp).find((h) => h.id !== 'tam') ?? heroes.at(-1), i = heroes.indexOf(out); wings[k] = out; heroes[i] = me; me.i = i; me.home = [...out.home]; me.tall = 30; me.next = out.next; }
    me.hp = Math.max(me.hp, Math.round(me.max * 0.34)); used++; show(); panel.message('Kneel'); const worn = me.crown; me.crown = true; dark = 0.6; me.up = true; await sleep(0.6);
    for (let i = 0; i < 3; i++) { rolling = clock(); fx('kneel', i); await sleep(0.78); } await sleep(1.15); rolling = clock(); fx('last'); if (!o.calm) shake = clock();
    for (const f of alive(foes)) { const n = f.boss ? Math.round(f.max * 0.2) : damage(me.attack, 5, f.defence); f.hp = Math.max(f.boss ? 1 : 0, f.hp - n); f.hurt = clock(); f.stance = null; f.skip = true; f.away = true; pop(f, n, 'big'); if (f.hp <= 0) dies(f); } await sleep(1.5); dark = 0; me.up = false; me.crown = worn; rolling = null;
  }
  const queue = (n) => { const all = [...alive(heroes), ...alive(foes)].map((q) => ({ q, at: q.next, skip: q.skip })), out = []; while (out.length < n && all.length) { all.sort((x, y) => x.at - y.at); const f = all[0]; out.push({ q: f.q, skip: f.skip }); f.skip = false; f.at += 10 / f.q.speed; } return out; };
  let order = [];
  const done = (async () => {
    show(); if (!o.lesson) order = queue(7); await sleep(0.7); await tell('start'); if (!o.says?.start) for (const k of new Set(foes.map((f) => f.kind))) await hint(`foe:${k}`);
    if (o.lesson) { safe = 1; await o.lesson(b, () => { order = queue(7); }); safe = 0; if (over) return null; }
    while (!over && alive(foes).length && alive(heroes).length) {
      const q = [...alive(heroes), ...alive(foes)].sort((x, y) => x.next - y.next)[0]; order = queue(7); tally.rounds++; await (q.foe ? foe(q) : hero(q)); if (over) return null; q.next += 10 / q.speed; if (heroes.some((h) => h.hp <= 0)) await understudy(); order = queue(7);
      const boss = foes.find((f) => f.boss); if (boss && !boss.cross && boss.hp > 0 && boss.hp <= boss.max * 0.5) { boss.cross = true; boss.stance = null; await tell('half'); } if (over) return null; if (boss && boss.hp > 0 && boss.hp <= boss.max * 0.34 && o.says?.third && !seen.third) { await tell('third'); order = queue(7); show(); if (over) return null; }
      // Beat the one who's in charge, and the rest of them say sorry
      if (boss?.leads && boss.hp <= 0 && alive(foes).length) { for (const f of alive(foes)) { f.hp = 0; f.sorry = true; f.stance = null; } fx('last'); o.sound?.stop?.(0.12); }
      if (!o.clock) { await sleep(0.12); const gone = foes.filter((f) => f.dead).map((f) => f.dead + (f.flees ? FLEE : FALL)), left = Math.max(0, ...gone) - clock(); if (left > 0 && (!alive(foes).length || left > FALL * 0.55)) await sleep(alive(foes).length ? Math.max(0, left - FALL * 0.55) : left + 0.15); }
    }
    if (over) return null; const won = alive(heroes).length > 0; for (const f of foes) if (f.loot && !f.left) food[f.loot]++; panel.message(''); order = []; o.onEnd?.(won); if (won) { for (const h of alive(heroes)) h.cheer = clock(); await sleep(o.lesson ? 1.2 : 1.6); await tell('end'); } await sleep(0.5); act = null; return { won, hp: Object.fromEntries([...heroes, ...wings].map((h) => [h.id, Math.max(won ? 1 : 0, h.hp)])), food, lost, left: foes.filter((f) => f.left).map((f) => f.i), kneel: used, tally, nerve, learnt };
  })();

  // ---- Drawing ------------------------------------------------------------------------------------
  function place(w, h) {
    W = w; floor = h - panel.height(); const small = W < 260, k = small ? 0.66 : floor < 175 ? 0.82 : 1, key = `${W}x${h}x${floor}`; if (key === shape) return; shape = key; back = backdrop(o.place ?? 'field', W + 36, floor + 10); const room = floor * 0.36, n = foes.length;
    const crowd = n > 2 && foes.some((f) => ['brother', 'bess'].includes(f.kind)) ? 0.84 : 1; foes.forEach((f) => { f.k = k * (f.scale ?? 1) * crowd; ready(f.kind, f.k); const img = picture(f.kind, 'stand', f.k); f.wide = Math.round(img.width * ({ goose: 0.6, brother: 0.55, brother2: 0.55, bess: 0.6, stag: 0.66, crab: 0.84, thief: 0.8, bat: 0.7 }[f.kind] ?? 0.92)); f.tall = img.height; const one = n === 1; f.home = [Math.round(W * (one ? (small ? 0.25 : 0.27) : n === 3 ? [small ? 0.24 : 0.24, small ? 0.38 : 0.37, small ? 0.13 : 0.11][f.i] : small ? 0.15 + (f.i % 2) * 0.19 : 0.17 + (f.i % 2) * 0.17)), Math.round(floor - (one ? 14 + room * 0.22 : 12 + (n - 1 - f.i) * room / Math.max(1, n - 1)))]; });
    const m = heroes.length; heroes.forEach((q) => { q.tall = 30; q.home = m > 2 ? [Math.round(W * (small ? 0.68 : 0.7) + (q.i % 2) * (small ? 24 : 36) + q.i * (small ? 1 : 5)), Math.round(floor - 12 - q.i * Math.min(27, room * 1.04 / (m - 1)))] : [Math.round(W * (small ? 0.7 : 0.7) + q.i * (small ? 22 : 34)), Math.round(floor - 18 - q.i * Math.min(24, room * 0.45))]; });
  }
  const blade = tool;
  function draw(g, _time) {
    const [w, h] = o.view(), t = clock(); g.imageSmoothingEnabled = false; panel.fit?.(); place(w, h);
    for (const q of [...heroes, ...foes]) q.p = {};
    let focus = 0; if (act) { const { me, plan, zero, beats } = act, end = beats.at(-1).time, tt = t <= end ? t : Math.max(end, t - (act.still ?? HOLD)), k = (tt - zero) / B; plan.pose(Math.max(0, k), me.p); me.p.x ??= me.home[0]; me.p.y ??= me.home[1]; focus = (me.p.x < -10 || me.p.x > w + 10 ? 0 : ((me.p.x - w / 2) / w) * 26) * (o.calm ? 0 : 1); if (me.p.trail && Math.floor(t * 40) % 2 === 0) ghosts.push({ q: me, p: { ...me.p }, t }); }
    cam += (Math.max(-15, Math.min(15, focus)) - cam) * 0.09; const c = Math.round(cam), s = !o.calm && t - shake < 0.26 ? Math.round(Math.sin(t * 75) * 4 * (1 - (t - shake) / 0.26)) : 0;
    g.fillStyle = INK; g.fillRect(0, 0, w, h); g.save(); g.translate(-c, s); g.drawImage(back, -18, 0); if (h > back.height) { g.save(); g.scale(1, -1); g.drawImage(back, 0, Math.max(0, back.height * 2 - h), back.width, Math.min(back.height, h - back.height), -18, -h, back.width, Math.min(back.height, h - back.height)); g.restore(); } if (act?.me.p.light || act?.me.p.shine) { g.globalAlpha = 0.45; g.fillStyle = '#120a2a'; g.fillRect(-20, -8, w + 40, floor + 20); g.globalAlpha = 0.28; g.fillStyle = '#ffe9a0'; const x = Math.round(act.me.p.x), y = Math.round(act.me.p.y); if (act.me.p.light) { g.beginPath(); g.moveTo(x - 5, -10); g.lineTo(x + 5, -10); g.lineTo(x + 25, y); g.lineTo(x - 25, y); g.fill(); } g.globalAlpha = 1; }
    if (dark) { g.globalAlpha = dark; g.fillStyle = '#120a2a'; g.fillRect(-20, -8, w + 40, floor + 20); g.globalAlpha = 1; }
    const pad = (x, y, r, a = 0.32) => { g.globalAlpha = a; g.fillStyle = '#14103a'; for (let j = -3; j <= 3; j++) { const u = Math.round(Math.sqrt(1 - (j / 3.5) ** 2) * r); g.fillRect(Math.round(x) - u, Math.round(y) + j, u * 2, 1); } g.globalAlpha = 1; };
    const one = (q, p, ghost) => {
      const down = q.hp <= 0 && !q.sorry, gone = q.foe && down ? (t - (q.dead ?? q.hurt)) / (q.flees ? FLEE : FALL) : 0; if (gone >= 1) return; const jolt = q.hurt && t - q.hurt < 0.28 && !ghost ? Math.round(Math.sin(t * 60) * 3 * (1 - (t - q.hurt) / 0.28)) : 0, knock = q.hurt && t - q.hurt < 0.24 && !ghost && !p.x ? Math.sin((t - q.hurt) / 0.24 * Math.PI) * (q.foe ? -7 : 7) : 0; let x = (p.x ?? q.home[0]) + jolt + knock, y = p.y ?? q.home[1], z = p.z ?? 0, img, sx = p.sx ?? 1, sy = p.sy ?? 1, r = p.r ?? 0, up = 0, bob = false;
      if (q.foe) { img = picture(q.kind, q.away ? 'dizzy' : p.pose ?? waiting(q.kind, q.stance), q.k); if (q.kind === 'bat' && !p.x) { z += 14 + Math.sin(t * 3 + q.i * 2) * 4; if (!q.away) img = picture('bat', Math.floor(t * 7 + q.i) % 2 ? 'up' : 'down', q.k); } if (q.sorry) r = 0.16; if (!p.x) { if (!q.away && !gone && !p.pose && q.kind !== 'bat') img = breath(q.kind, waiting(q.kind, q.stance), q.k, Math.sin(t * 2.2 + q.i * 1.7)); if (q.stance === 'windup') { x += Math.round(Math.sin(t * 38)); if (waiting(q.kind, 'windup') === 'stand') { sy *= 0.76; sx *= 1.12; } } if (q.stance === 'brace') x += Math.sin(t * 24) > 0.8 ? 1 : 0; if (q.away) r = Math.round((Math.sin(t * 4) * 0.08 + 0.1) / 0.045) * 0.045; } if (gone && q.flees) { const a = t - q.dead; if (q.kind === 'goose') img = picture(q.kind, a < 1.15 ? 'dizzy' : Math.floor(t * 14) % 2 ? 'run' : 'run2', q.k); if (a < 1.15) { r = Math.sin(a * 22) * 0.09 * (1 - a / 1.3); x += Math.round(Math.sin(a * 60) * 3 * Math.max(0, 1 - a * 1.6)); } else { sx = -sx; x -= (a - 1.15) ** 2 * 230; z += Math.abs(Math.sin(a * 16)) * 5; if (!q.ran && q.kind === 'goose') { q.ran = true; fx('honk'); fx('flap'); } } } else if (gone) { x += Math.round(Math.sin(t * 46) * 2 * (1 - gone)); img = melt(img, Math.max(0, (gone - 0.12) / 0.88)); } if (p.flip) sx = -sx; }
      else {
        const pics = q.pics, wing = (p.up || q.up) && pics.up; if (q.enters && t - q.enters < 0.6) { x += (1 - (t - q.enters) / 0.6) * 90; p.f = 1 + (Math.floor(t * 9) % 2); } if (q.cover && !p.x && q.cover.hp > 0) { x = q.cover.home[0] - 24 + jolt; y = q.cover.home[1] + 2; } img = down ? pics.side[0] : wing ? pics.up : p.arms ? pics.front[1 + (Math.floor(t * 9) % 2)] : pics.side[p.f ?? 0]; if (q.cheer) { img = pics.up && Math.floor((t - q.cheer) * 3) % 2 === 0 ? pics.up : pics.front[0]; z += Math.abs(Math.sin((t - q.cheer) * 7 + q.i)) * 7; } if (down) { r = Math.PI / 2; up = -9; } else if (!p.x && !q.cheer) { if (q === turning) { x -= 9; } if (q.guard) sy *= 0.93; if (q.block && t - q.block < 0.22) { x += 4; sx *= 0.94; } if (q.hp < q.max / 3) { sy *= 0.86; } else if (sy === 1 && sx === 1) bob = Math.sin(t * 2.6 + q.i * 1.3) > 0.35; } if (p.flip) sx = -sx; if (p.flipx !== undefined) sx *= Math.abs(p.flipx) < 0.15 ? 0.15 : p.flipx;
      }
      if (ghost) { const a = 0.34 * (1 - (t - ghost) / 0.16); if (a <= 0) return; g.globalAlpha = a; img = flat(img, q.foe ? '#fffaf0' : q.id === 'tam' ? '#ffb35c' : '#8f9bf0'); } else if (p.shadow !== 0) pad(x, y - 1, Math.max(4, (q.foe ? img.width * 0.4 : 9) * (1 - Math.min(0.6, z / 130))), 0.32 * (q.flees ? 1 : 1 - gone));
      const W2 = img.width / 2, H2 = q.foe ? img.height : 27, mid = r ? H2 * 0.5 : 0; g.save(); g.translate(Math.round(x), Math.round(y - z - mid - up)); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); const ox = q.foe ? -Math.round(img.width * (MID[q.kind] ?? 0.5)) : -13, oy = -H2 + mid;
      if (bob) { g.drawImage(img, 0, 14, 28, 15, Math.round(ox), Math.round(oy) + 14, 28, 15); g.drawImage(img, 0, 0, 28, 15, Math.round(ox), Math.round(oy) + 1, 28, 15); } else g.drawImage(img, Math.round(ox), Math.round(oy)); if (!ghost && q.hurt && (gone && !q.flees ? gone < 0.13 || (gone < 0.3 && Math.floor(t * 24) % 2) : t - q.hurt < (q.foe ? 0.07 : 0.06))) g.drawImage(flat(img, q.foe ? '#ffffff' : q.block === q.hurt ? '#c4e2ff' : '#ff8a88'), Math.round(ox), Math.round(oy)); if (p.sword != null && !q.foe && !ghost) { g.translate(0, mid - 11); blade(g, q.id, p); } if (q.crown) g.drawImage(crown(), -8, Math.round(oy) - 3); g.restore(); g.globalAlpha = 1;
      if (ghost) return; const top = Math.round(y - z - (q.foe ? img.height * (q.stance === 'windup' ? sy : 1) : 30));
      if (p.trail && p.sword != null && act) { const near = act.beats.find((v) => Math.abs(t - v.time) < 0.1); if (near && !['flourish'].includes(act.move.key) && q.id === 'tam') { const u = (t - near.time + 0.1) / 0.2; g.strokeStyle = '#fffaf0'; for (const [rad, wd] of [[25, 4], [21, 2]]) { g.lineWidth = Math.max(1, wd * (1 - u * 0.6)); g.beginPath(); g.arc(x - 6, y - z - 12, rad, -1.9 - u * 0.5, -3.7 - u * 0.4, true); g.stroke(); } } }
      // The flash that comes two beats before every blow
      if (q.glint && t - q.glint < 0.26 && act?.me === q) { const u = (t - q.glint) / 0.26, n = Math.round(Math.sin(u * Math.PI) * 13), X = Math.round(x + (q.foe ? q.wide * 0.3 : -9)), Y = Math.round(q.foe ? top + (q.kind === 'goose' ? 16 : q.tall * 0.36) : y - z - 17); for (const [c, w] of [['#ffd23f', 3], ['#ffffff', 1]]) { g.fillStyle = c; const v = w >> 1; g.fillRect(X - n, Y - v, n * 2 + 1, w); g.fillRect(X - v, Y - n, w, n * 2 + 1); } g.fillStyle = '#ffffff'; const m = Math.round(n * 0.4); for (let i = -m; i <= m; i++) { g.fillRect(X + i, Y + i, 1, 1); g.fillRect(X + i, Y - i, 1, 1); } }
      if (p.mark) { const m = question(), up2 = Math.round(Math.abs(Math.sin(t * 6)) * 2); g.drawImage(m, Math.round(x) - (m.width >> 1), top - m.height - 1 - up2); }
      if (q.away) for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; g.fillStyle = i ? '#ffd23f' : '#fffaf0'; g.fillRect(Math.round(x + Math.cos(a) * 15), Math.round(top + (q.kind === 'goose' ? 30 : 4) + Math.sin(a) * 4), 3, 3); }
      if (q.wise && !q.stance && !q.away && !gone && act?.me !== q) eyes(g, Math.round(x) - (top < 40 ? 48 : 0), Math.max(46, top - 6), t);
      if (q.stance === 'brace') badge(g, Math.round(x), top - 8, 'brace', t); if (q.stance === 'windup') badge(g, Math.round(x) - (top < 40 ? 48 : 0), Math.max(46, top - 8), 'windup', t);
      if (p.open) { g.save(); g.translate(Math.round(x), Math.round(y - z - 38)); painted.parasol(g, p.flipx ?? 1); g.restore(); }
      if (q.prop > 0 && !q.foe && !down) painted.boards(g, Math.round(x) - 15, y, q.prop); if (q.prickle > 0 && !down) painted.prickles(g, Math.round(x), y, t); if (q.meek && !gone) painted.meek(g, Math.round(x + q.wide * 0.3), top + 6, t);
      if (q.guard) { g.fillStyle = '#c4e2ff'; g.fillRect(Math.round(x) - 16, y - 23, 2, 17); g.fillRect(Math.round(x) - 17, y - 20, 1, 11); } if (q.bowing) { g.fillStyle = '#ffe9a0'; g.globalAlpha = 0.6 + Math.sin(t * 5) * 0.2; for (let i = 0; i < 4; i++) g.fillRect(Math.round(x) - 13 + i * 8, y - 6 - Math.round((t * 14 + i * 9) % 24), 2, 2); g.globalAlpha = 1; }
      if (aim?.includes(q)) { const Y = Math.max(28, top - 11) + (Math.sin(t * 8) > 0 ? 1 : 0), X = Math.round(x); g.fillStyle = INK; for (let i = 0; i < 6; i++) g.fillRect(X - 7 + i, Y + i, 14 - i * 2, 2); g.fillStyle = '#ffd23f'; for (let i = 0; i < 5; i++) g.fillRect(X - 5 + i, Y + i, 10 - i * 2, 1); }
    };
    while (ghosts.length && t - ghosts[0].t > 0.16) ghosts.shift(); for (const u of ghosts) one(u.q, u.p, u.t);
    [...foes, ...heroes].sort((a, z) => (a.p.y ?? a.home[1]) - (z.p.y ?? z.home[1]) || (act?.me === a ? 1 : -1)).forEach((q) => one(q, q.p));
    if (act?.me.p.gust) { const x = act.me.p.gust; for (let i = 0; i < 22; i++) { const u = (i * 37 % 22) / 22, X = Math.round(x - i * 2.6 + Math.sin(t * 9 + i) * 3), Y = Math.round(floor - 16 - u * floor * 0.42); g.globalAlpha = 0.85 - i * 0.03; g.fillStyle = i % 4 === 0 ? '#ffffff' : '#dff2ff'; g.fillRect(X, Y, i % 4 === 0 ? 4 : 15 - (i % 5) * 2, i % 4 === 0 ? 3 : 1); } g.globalAlpha = 1; }
    if (act) { const P = act.me.p; for (const [x, y, kind, turn] of P.shots ?? []) flying(g, kind, Math.round(x), Math.round(y), turn); if (P.rings !== undefined) painted.rings(g, Math.round(P.x), Math.round(P.y - (P.z ?? 0) - (act.me.tall ?? 30) * 0.5), P.rings, act.me.foe ? 1 : -1); if (P.wave) painted.wave(g, P.wave, floor, t); if (P.flat !== undefined) painted.flat(g, W, floor, P.flat, P.fade ?? 0); if (P.stare) painted.stare(g, P.x - 8, P.y - 20, act.beats[0].on.home[0], act.beats[0].on.home[1] - (act.beats[0].on.tall ?? 30) * 0.6); if (P.whisper !== undefined) painted.whisper(g, P.x - 9, P.y - 18, act.beats[0].on.home[0] + 5, act.beats[0].on.home[1] - 18, P.whisper); }
    if (rolling && t - rolling < 1) { const h = heroes.find((q) => q.id === 'corvin'); if (h) { const u = (t - rolling) * 300; g.globalAlpha = Math.max(0, 1 - (t - rolling)); g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.ellipse(h.home[0], h.home[1] - 14, u, u * 0.55, 0, 0, 7); g.stroke(); g.globalAlpha = 1; } }
    if (act?.ring) for (const q of act.beats.filter((v, i, l) => v.mark === undefined && l.findIndex((u) => u.mark === undefined && u.on === v.on) === i)) { const d = q.time - t; if (d < -0.02 || d > 0.62 || q.mark !== undefined) continue; const x = q.on.home[0], y = q.on.home[1] - (q.on.kind === 'bat' ? 14 : 0) - (q.on.tall ?? 30) * 0.5, near = d < 0.13; g.globalAlpha = Math.min(1, (0.62 - d) * 5) * act.ring; for (const [rad, wd, col] of [[13, 4, INK], [13, 2, near ? '#ffd23f' : '#fffaf0'], [13 + d * 62, 4, INK], [13 + d * 62, 2, near ? '#ffd23f' : '#8fd8ff']]) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.arc(x, y, rad, 0, 7); g.stroke(); } g.globalAlpha = 1; }
    for (const m of bits) { const a = t - m.t; if (a > m.life || a < 0) continue; g.globalAlpha = 1 - (a / m.life) ** 2; g.fillStyle = m.colour; g.fillRect(Math.round(m.x + m.vx * a + (m.sway ? Math.sin(a * 5 + m.vx) * m.sway * a : 0)), Math.round(m.y + m.vy * a + (m.g ?? 190) * a * a), m.size, m.size); } g.globalAlpha = 1; while (bits.length && t - bits[0].t > 2.2) bits.shift(); g.restore();
    if (blaze) { const a = t - blaze.t, k = blaze.long ? 0.4 : 0.14; if (a < k) { g.globalAlpha = (1 - a / k) * (o.calm ? 0.2 : blaze.long ? 0.85 : 0.4); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } else blaze = null; }
    if (!act && !dark) line(g, w, t); // out of the way while somebody's moving, so nothing hides behind it
  }
  /** What a stance looks like from a distance: a shield, or steam */
  function badge(g, x, y, kind, t) { if (kind === 'brace') { g.fillStyle = INK; g.fillRect(x - 6, y - 7, 12, 9); g.fillRect(x - 4, y + 2, 8, 3); g.fillRect(x - 2, y + 5, 4, 2); g.fillStyle = '#8fd8ff'; g.fillRect(x - 5, y - 6, 10, 7); g.fillRect(x - 3, y + 1, 6, 3); g.fillRect(x - 1, y + 4, 2, 2); g.fillStyle = '#fffaf0'; g.fillRect(x - 4, y - 5, 3, 5); } else { const u = Math.sin(t * 10) > 0 ? 1 : 0; for (const d of [-5, 2]) { g.fillStyle = INK; g.fillRect(x + d - 1, y - 10 - u, 5, 14); g.fillStyle = '#ff5a48'; g.fillRect(x + d, y - 9 - u, 3, 7); g.fillRect(x + d, y - u, 3, 3); } } }
  /** An eye, half shut: it's watching Corvin, and won't be upstaged again just yet */
  function eyes(g, x, y, t) { const m = watching(Math.sin(t * 1.3) > 0.96 ? 2 : Math.sin(t * 0.9) > 0 ? 1 : 0); g.drawImage(m, x - (m.width >> 1), y - m.height + 4); }
  const heads = new Map();
  function headOf(q) { if (heads.has(q)) return heads.get(q); const c = make(18, 16), g = c.getContext('2d'); if (q.kind === 'goose') g.drawImage(picture('goose', 'stand', 0.36), -21, 1); else if (q.foe) { const img = picture(q.kind, 'stand', Math.min(0.4, 17 / q.wide * q.k)); g.drawImage(img, Math.round(9 - img.width / 2), Math.round(8.5 - img.height / 2)); } else g.drawImage(q.pics.front[0], 4, 1, 18, 16, 0, 1, 18, 16); heads.set(q, c); return c; }
  /** Who goes next, along the top */
  function line(g, w) { const n = order.length, x0 = Math.round(w / 2 - n * 11.5); order.filter(({ q }) => q.hp > 0).forEach(({ q, skip }, i) => { const x = x0 + i * 23, y = 5; g.fillStyle = INK; g.fillRect(x, y, 22, 20); g.fillStyle = i === 0 ? '#ffd23f' : '#c3c6da'; g.fillRect(x + 1, y + 1, 20, 18); g.fillStyle = q.foe ? '#8c3a52' : '#4a55ae'; g.fillRect(x + 2, y + 2, 18, 16); if (skip) g.globalAlpha = 0.35; g.drawImage(headOf(q), x + 2, y + 2); g.globalAlpha = 1; }); }
  return { draw, done, press, get acting() { return !!act; }, get state() { return { nerve, act, heroes, foes }; }, stop: () => { over = true; panel.close?.(); } };
}
