// The test battle: Tam and Corvin, an ordinary fight and a small boss. It's a page of its own (fight.html), and nothing in the game leads to it.
import { makeUI } from '../engine/ui.js';
import * as sound from '../engine/sound.js';
import { QUILL, bake, person } from '../sprites.js';
import { face } from '../art/faces.js';
import { backdrop } from '../art/backdrops.js';
import { BOWS, DANGER, FIGHT, LAMP_OUT, LANTERN_THEME } from '../music/band.js';
import { fight, makePanel, WINDOWS } from './arena.js';
import { pose } from './poses.js';
import { FIGHTS, setUp } from './tests.js';
import { lesson } from './lesson.js';
import { spoils, meter } from './spoils.js';

const canvas = document.getElementById('stage'), g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)');
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const NAMES = { Tam: 'tam', Corvin: 'corvin' }, ui = makeUI(document.body, (n) => (NAMES[n] ? face(person(NAMES[n])) : null)); let W, H, px = 3, f = null, back = null, backKey = '', fade = 0;
ui.tick = () => sound.blip(520); ui.no = () => sound.blip(110, 0.12, 0.2);
const kept = (() => { try { return JSON.parse(localStorage.getItem('borrowed-crown-battle')) ?? {}; } catch { return {}; } })(), keep = () => { try { localStorage.setItem('borrowed-crown-battle', JSON.stringify(kept)); } catch {} };
document.body.style.setProperty('--quill', `url(${bake(QUILL, { w: '#fffaf0', W: '#b7bbd2', y: '#ffd23f' }, [], 22, 10).toDataURL()})`);
kept.timing ??= 'Standard'; if (!['Always', 'Never'].includes(kept.rings)) kept.rings = 'When needed';  kept.learnt ??= {}; kept.told ??= {}; if (!(kept.timing in WINDOWS)) kept.timing = 'Standard';

function fit() { const dpr = devicePixelRatio || 1, w = innerWidth * dpr, h = innerHeight * dpr, s = Math.max(1, Math.floor(Math.min(w / (innerHeight > innerWidth ? 190 : 330), h / 196))); px = s / dpr; W = canvas.width = Math.ceil(w / s); H = canvas.height = Math.ceil(h / s); canvas.style.width = `${W * px}px`; canvas.style.height = `${H * px}px`; document.body.style.setProperty('--px', `${px}px`); const text = Math.round(Math.max(20, Math.min(32, px * 8.6))); document.body.style.setProperty('--text', text); ui.size(px, text); }
addEventListener('resize', fit); fit();
requestAnimationFrame(function tick() {
  requestAnimationFrame(tick); if (f) f.draw(g, performance.now() / 1000); else { const key = `${W}x${H}`; if (key !== backKey) { backKey = key; back = backdrop('field', W, H); } g.drawImage(back, 0, 0); const t = performance.now() / 1000, y = Math.round(H * 0.72); [['tam', 0.62], ['corvin', 0.72]].forEach(([id, x], i) => g.drawImage(person(id).side[0], Math.round(W * x), y - 28 + i * 10 + (Math.sin(t * 2.4 + i) > 0.4 ? 1 : 0))); const m = pose('goose', 'stand', W < 260 ? 0.6 : 0.8); g.drawImage(m, Math.round(W * 0.06), y - m.height + 18); }
  if (fade) { g.globalAlpha = fade; g.fillStyle = '#0b0820'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
});
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000)), dim = async (to, s = 0.25) => { const from = fade, t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / (s * 1000)); fade = from + (to - from) * k; if (k === 1) return; await wait(0.016); } };

// ---- One button: J, Space, Enter or a tap. The time comes from the press itself, not from when the page noticed ----
const at = (e) => (e.timeStamp > 0 && Math.abs(performance.now() - e.timeStamp) < 500 ? e.timeStamp : performance.now()) / 1000;
addEventListener('keydown', (e) => { sound.wake(); const k = e.key.toLowerCase(), yes = k === 'j' || k === ' ' || k === 'enter'; if (yes && f?.acting) { e.preventDefault(); if (!e.repeat) f.press(at(e)); return; } if (e.repeat && yes) { e.preventDefault(); return; } if (k === 'j' && document.activeElement?.tagName === 'BUTTON') { e.preventDefault(); document.activeElement.click(); } if (yes && document.activeElement === document.body) { const s = document.querySelector('.speech .talk, .orders .menu button, .sheet button'); if (s) { e.preventDefault(); s.click(); } } });
// The keyup of a timed press on Space mustn't choose anything
addEventListener('keyup', (e) => { if (e.key === ' ' && f?.acting) e.preventDefault(); });
addEventListener('pointerdown', (e) => { sound.wake(); if (f?.acting && !e.target.closest('.home')) { e.preventDefault(); f.press(at(e)); } }, { passive: false }); addEventListener('contextmenu', (e) => { if (f) e.preventDefault(); });

const KEY = () => (touch.matches ? 'Tap anywhere' : 'Press J or Space');
/** What they say to each other the first time each thing happens */
const SAYS = {
  lesson: { end: async (b) => { await b.say('Tam', 'We did it. Two of us, and nobody had agreed to fall over.'); await b.say('Corvin', 'As long as there’s two of us, we’ll be fine.'); } },
  sprats: {
    start: async (b) => { await b.say('Corvin', 'Three of them, and two of us. I like it when it’s a small cast.'); await b.say('Tam', 'They don’t look as if they’ve read the script.'); },
    press: async (b) => { await b.say('Corvin', 'It’s only a cue, Tam. Don’t come in when you lift the sword. Come in when it lands.'); await b.say(null, `${KEY()} at the moment a blow lands, and it hits harder.${kept.rings === 'Never' ? '' : ' A ring closes to show you when, until you’ve got it.'}`); },
    block: async (b) => { await b.say(null, `It works when you’re hit, too. ${KEY()} just as it reaches you, and it hurts less.`); },
    stance: async (b) => { await b.say('Tam', 'Look at how that one’s standing. It’s telling us what it’s going to do.'); await b.say(null, 'A shield means it’s braced: use a Heavy move. Red marks mean a big blow is coming: use a Quick one. The right answer knocks it off balance.'); },
    stolen: async (b) => { await b.say('Corvin', 'That was ITS turn, and I had it! … Oh. It’s watching me now.'); await b.say(null, 'It won’t work on that one again until it’s had two goes. So save it for when it matters, like when somebody’s about to do something big. Then he takes the big blow as well.'); },
    end: async (b) => { await b.say('Corvin', 'Did you see me? Tell me you saw me.'); await b.say('Tam', 'I saw you.'); },
  },
  goose: {
    start: async (b) => { await b.say('Tam', 'Mercy. Good girl. We only want to walk past.'); await b.say(null, 'HSSSSSSSS!'); await b.say('Corvin', 'She hisses in time. Listen to her, and you’ll know when she’s coming.'); },
    block: async (b) => { await b.say(null, `${KEY()} just as she reaches you. Each peck needs a press of its own.`); }, press: async (b) => { await b.say(null, `${KEY()} at the moment each blow lands.`); },
    stance: async (b) => { await b.say('Corvin', 'She’s getting taller. Why’s she getting taller?'); await b.say('Tam', 'Something quick! Before she comes down!'); },
    stolen: async (b) => { await b.say('Corvin', 'That was HER turn, and I had it! … Oh. She’s watching me now.'); await b.say(null, 'It won’t work again until she’s had two goes. So save it for when it matters, like when she’s about to do something big. Then he takes the big blow as well.'); },
    half: async (b) => { await b.say('Corvin', 'I think we’ve made her cross.'); await b.say('Tam', 'She’s stopped counting properly. Watch her feet, not her beak!'); },
    end: async (b) => { await b.say('Tam', 'She’s going. She’s … she’s taken your hat.'); await b.say('Corvin', 'I wasn’t wearing a hat.'); await b.say('Tam', 'Then whose hat has she got?'); },
  },
};
async function go(id) {
  document.querySelector('.sheet')?.remove(); home.hidden = true; const o = FIGHTS[id], tune = o.boss ? DANGER : FIGHT, told = (kept.told[id] ??= {}); sound.play(tune); for (const t of [BOWS, LAMP_OUT, DANGER]) void sound.ready(t); await dim(1, 0.2);
  const says = Object.fromEntries(Object.entries(SAYS[id]).filter(([k]) => !told[k]).map(([k, fn]) => [k, async (b) => { told[k] = true; keep(); await fn(b); }])); const first = id === 'lesson'; if (kept.taught && id === 'sprats') { delete says.press; delete says.block; delete says.stance; } if (id === 'goose' && (kept.taught || kept.told.sprats?.press)) delete says.press; if (first) says.end = SAYS.lesson.end;
  if (kept.timing === 'Off') { delete says.press; delete says.block; }
  const quit = first && el('button', { type: 'button', className: 'home leave', textContent: 'Leave the lesson', onclick: () => leave(start) }); if (quit) document.body.append(quit); document.querySelectorAll('.home.leave').forEach((q) => q !== quit && q.remove());
  f = fight({ ...(first && { lesson: lesson({ key: touch.matches ? 'Tap' : 'Press J', rings: kept.rings !== 'Never', timed: kept.timing !== 'Off' }) }), ...setUp(id), view: () => [W, H], panel: makePanel(ui, () => px), sound, calm: calm.matches, timing: kept.timing, rings: kept.rings, learnt: kept.learnt, says, music: tune, onBeat: sound.onBeat, onEnd: (won) => sound.play(won ? BOWS : LAMP_OUT), say: async (who, ...l) => { ui.low = false; for (const x of l) await ui.say(who, x); } });
  if (location.hash === '#test') globalThis.battle = f; await wait(0.1); await dim(0, 0.25); const r = await f.done; quit && quit.remove(); if (r?.won && first) kept.taught = true; keep(); if (r) await over(id, r);
}
const sheet = (title, ...kids) => { document.querySelector('.sheet')?.remove(); document.body.classList.toggle('done', title === 'Bravo!' || title.startsWith('The lamp') || title.startsWith('That’s')); const s = el('div', { className: 'sheet middle' }, el('h2', { textContent: title }), ...kids); s.classList.add('win'); if (title === 'Bravo!') s.classList.add('spoils'); ui.layer.append(s); ui.dress(s); return s; };
/** Buttons down the side, with the quill */
function menu(items, start = 0) { const all = items.map(([name, fn]) => el('button', { type: 'button', textContent: name, onclick: (e) => fn(e.target) })), ul = el('ul', { className: 'menu' }, ...all.map((b) => el('li', {}, b))); ul.onkeydown = (e) => { const d = { arrowdown: 1, s: 1, arrowup: -1, w: -1 }[e.key.toLowerCase()]; if (d) { e.preventDefault(); all[(all.indexOf(document.activeElement) + d + all.length) % all.length].focus(); ui.tick(); } }; setTimeout(() => all[start]?.focus({ preventScroll: true }), 0); return ul; }
async function over(id, r) {
  if (id === 'lesson' && r.won) { sheet('That’s the lesson', el('p', { textContent: 'Now try it without any help.' }), menu([['An ordinary fight', () => leave(() => go('sprats'))], ['A small boss', () => leave(() => go('goose'))], ['The lesson again', () => leave(() => go('lesson'))], ['Back to the start', () => leave(start)]])); return; }
  const t = r.tally, next = id === 'sprats' ? 'goose' : 'sprats', again = ['Fight it again', () => leave(() => go(id))], back = ['Back to the start', () => leave(start)];
  if (!r.won) { sheet('The lamp’s gone out …', el('p', { textContent: 'They pick each other up. It wasn’t your night.' }), meter(t.off), menu([['Try again', () => leave(() => go(id))], back])); return; }
  const o = setUp(id), heroes = o.heroes.map((h) => ({ ...h, hp: r.hp[h.id] })), sum = (k) => o.foes.reduce((n, q) => n + q.level * k * (q.boss ? 4 : 1), 0);
  sheet('Bravo!', ...spoils({ heroes, tally: t, xp: sum(9), coins: sum(4), sound }), menu([[id === 'sprats' ? 'On to the boss' : 'The ordinary fight', () => leave(() => go(next))], again, back]));
}
const leave = async (then) => { document.querySelector('.sheet')?.remove(); document.querySelector('.home.leave')?.remove(); document.body.classList.remove('done'); await dim(1, 0.2); ui.press(); f?.stop(); document.querySelectorAll('.speech, .choice').forEach((q) => q.remove()); f = null; await then(); if (!f) await dim(0, 0.2); };
const home = el('a', { className: 'home', href: './', textContent: '← The game' }); document.body.append(home);
function start(focus) {
  home.hidden = false; sound.play(LANTERN_THEME); const swap = (key, list) => (b) => { kept[key] = list[(list.indexOf(kept[key]) + 1) % list.length]; keep(); start(key === 'timing' ? 3 : 4); void b; };
  sheet('Test battle', el('p', { textContent: kept.taught ? 'Pick a fight.' : 'Start with the lesson. Corvin will show you how it works.' }), menu([[kept.taught ? 'The lesson again' : 'Learn to fight', () => go('lesson')], ['An ordinary fight', () => go('sprats')], ['A small boss', () => go('goose')], [`Timing: ${{ Standard: 'Standard', Generous: 'Generous', Off: 'Off (every press counts as good)' }[kept.timing]}`, swap('timing', Object.keys(WINDOWS))], [`Timing ring: ${kept.rings}`, swap('rings', ['When needed', 'Always', 'Never'])], [`Sound: ${sound.musicOn() ? 'On' : 'Off'}`, () => { sound.wake(); sound.toggle(LANTERN_THEME); start(5); }]], typeof focus === 'number' ? focus : kept.taught ? 1 : 0));
}
document.fonts.load("20px 'Jersey 10'").finally(() => start());
