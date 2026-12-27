// The real battles, as the game uses them: it puts the fight on the screen, listens for the presses, and shows what you got at the end.
// engine/game.js loads this only for the whole game. The demo still has battle/standin.js.
import { fight, makePanel } from './arena.js';
import { company, foes, gains, known, learned } from './act1.js';
import { HINTS } from './words.js';
import { MOVES } from './moves.js';
import { lesson } from './lesson.js';
import { spoils, meter } from './spoils.js';
import { icon } from './icons.js';
import { needs, sheet } from './people.js';
import { face } from '../art/faces.js';
import { person } from '../sprites.js';
import { BOWS, DANGER, FIGHT, LAMP_OUT } from '../music/band.js';
export { RECORDINGS } from '../music/band.js';
import { BOSS } from '../music/tunes.js';
export { known };
/** Everybody who's here to fight at the moment */
export const here = (f) => { const { on, wings } = company(f); return [...on, ...wings].map((h) => h.id); };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }, KEEP = 'borrowed-crown-press';
/** How somebody likes their timing. It belongs to the person and not to the game they're playing, so it isn't in the save */
export const press = (() => { let v = {}; try { v = JSON.parse(localStorage.getItem(KEEP)) ?? {}; } catch {} return { timing: v.timing === 'Off' ? 'Off' : 'Standard', rings: ['Always', 'Never'].includes(v.rings) ? v.rings : 'When needed' }; })();
const next = (k, all) => { press[k] = all[(all.indexOf(press[k]) + 1) % all.length]; try { localStorage.setItem(KEEP, JSON.stringify(press)); } catch {} };
export const options = () => [{ name: `Timed presses: ${{ Standard: 'on', Off: 'off' }[press.timing]}`, go: () => next('timing', ['Standard', 'Off']) }, { name: `Timing rings: ${press.rings.toLowerCase()}`, go: () => next('rings', ['When needed', 'Always', 'Never']) }];
if (!document.querySelector('link[href*="battle.css"]')) document.head.append(el('link', { rel: 'stylesheet', href: new URL('./battle.css', import.meta.url).href }));
const FULL = { ottoline: 'Dame Ottoline' }, wait = (s) => new Promise((r) => setTimeout(r, s * 1000)), touch = matchMedia('(pointer: coarse)');
export const music = (t) => (!t ? FIGHT : t === BOSS ? DANGER : t);

/** A window in the middle with one or more buttons under it. Gives back which was pressed */
function show(ui, kind, title, kids, buttons) {
  return new Promise((done) => {
    const all = buttons.map((name, i) => el('button', { type: 'button', textContent: name, onclick: () => { s.remove(); document.body.classList.remove('done'); done(i); } })), ul = el('ul', { className: 'menu' }, ...all.map((b) => el('li', {}, b))), s = el('div', { className: `sheet middle win ${kind}` }, el('h2', { textContent: title }), ...kids, ul);
    ul.onkeydown = (e) => { const d = { arrowdown: 1, s: 1, arrowup: -1, w: -1 }[e.key.toLowerCase()]; if (d) { e.preventDefault(); all[(all.indexOf(document.activeElement) + d + all.length) % all.length].focus(); ui.tick?.(); } };
    document.body.classList.add('done'); ui.layer.append(s); ui.dress(s); setTimeout(() => all[0].focus({ preventScroll: true }), 350);
  });
}
/** Everybody's a bit better at it. `ids` is who's here */
export async function grown(ui, sound, f, ids, from, to) {
  const was = { ...f, level: from, hp: {} }, now = { ...f, level: to, hp: {} }, up = (a, b) => el('small', { textContent: `+${b - a}` }), rows = ids.map((id) => { const a = sheet(was, id), b = sheet(now, id); return el('div', { className: 'took' }, face(person(id), { crowned: id === 'corvin' && !!f.crowned }), el('div', {}, el('b', { textContent: a.name }), el('p', { className: 'grew' }, ...[['heart', 'Health', a.max, b.max], ['sword', 'Attack', a.attack, b.attack], ['shield', 'Defence', a.defence, b.defence]].map(([k, name, x, y]) => el('span', { title: name, ariaLabel: `${name} ${y}, up ${y - x}` }, icon(k), ` ${y} `, up(x, y)))))); });
  const news = learned(ids, from, to).map(({ id, key }) => el('div', { className: 'news' }, icon('star'), el('p', {}, el('b', { textContent: `${sheet(f, id).name} learned ${MOVES[key].name}` }), el('small', { textContent: MOVES[key].text }))));
  sound.chime(); await show(ui, 'spoils growth', `Level ${to}!`, [el('div', { className: `cast grown ${rows.length > 2 ? 'lots' : ''}` }, ...rows), ...news], ['Carry on']);
}
/** What would help next time. The game never gets easier for losing: it says what to work on, and there's always somewhere to do it */
function advice(t, level, theirs, o) {
  const n = t.blockPerfect + t.blockGood + t.blockMissed, h = t.perfect + t.good + t.missed, lines = [];
  if (n > 3 && t.blockMissed / n > 0.5) lines.push(`You missed ${t.blockMissed} blocks out of ${n}. A good one takes a quarter off a blow, and a perfect one takes half.`); else if (h > 3 && t.missed / h > 0.5) lines.push(`You missed ${t.missed} presses out of ${h} when you were hitting. A perfect one hits nearly half as hard again.`);
  if (level < theirs.level) lines.push(`${theirs.name.replace(/^/, theirs.boss ? '' : 'The ')} is level ${theirs.level}, and you’re only level ${level}. ${o.map ? 'Whatever you’ve beaten comes back when you rest, so you can catch up.' : 'You could go and get stronger, and come back.'}`); return lines.join(' ') || 'That was close. It wasn’t your night.';
}
/**
 * o: what game.js's api.fight is given, and { ids, ui, sound, flags, view, calm, px, say, scene(f): put this on the screen, dim }
 * Gives back { won, … } with the winnings already in the flags, or null if somebody left the game in the middle.
 */
export async function battle(o) {
  const { ui, sound, flags: f } = o, { on, wings } = company(f, o.team), list = foes(o.ids, o), told = (f.hints ??= {}), tune = music(o.music); f.learnt ??= {}; f.level ??= 1; for (const t of [BOWS, LAMP_OUT, DANGER, FIGHT]) void sound.ready(t);
  ui.tick = () => sound.blip(520); ui.no = () => sound.blip(110, 0.12, 0.2); const key = touch.matches ? 'Tap' : 'Press J', panel = makePanel(ui, o.px);
  const hint = async (k, b) => { if (told[k] || !HINTS[k]) return; told[k] = true; await HINTS[k](b); };
  const fg = fight({ view: o.view, panel, sound, calm: o.calm, heroes: on, wings, foes: list, place: o.place, first: o.first, food: o.practice ? { bun: 2 } : (f.bag ??= {}), kneel: !!f.stag, says: o.says, hint, timing: press.timing, rings: press.rings, learnt: f.learnt, music: tune, onBeat: sound.onBeat, onEnd: (won) => sound.play(won ? BOWS : LAMP_OUT), say: o.say, ...(o.lesson && { lesson: lesson({ key, rings: press.rings !== 'Never', timed: press.timing !== 'Off' }) }) });
  // One button. The time comes from the press itself, not from when the page noticed it
  const when = (e) => (e.timeStamp > 0 && Math.abs(performance.now() - e.timeStamp) < 500 ? e.timeStamp : performance.now()) / 1000, take = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  const down = (e) => { if (!fg.acting || !['KeyJ', 'Space', 'Enter'].includes(e.code)) return; take(e); if (!e.repeat) { sound.wake(); fg.press(when(e)); } }, up = (e) => { if (fg.acting && e.code === 'Space') take(e); }, point = (e) => { if (!fg.acting || e.target.closest?.('.pad')) return; take(e); sound.wake(); fg.press(when(e)); };
  addEventListener('keydown', down, true); addEventListener('keyup', up, true); addEventListener('pointerdown', point, { capture: true, passive: false }); globalThis.battle = fg;
  const tidy = () => { removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); removeEventListener('pointerdown', point, { capture: true }); };
  o.scene(fg); await o.dim(0, 0.2); const r = await fg.done; tidy(); if (!r) { panel.close(); return null; }
  f.learnt = r.learnt; if (o.practice) { panel.close(); return r; } f.hp = { ...f.hp, ...r.hp };
  if (r.won) {
    const got = gains(list.filter((q, i) => !r.left.includes(i)), f.level), ids = [...on, ...wings].map((h) => h.id), was = f.level; f.xp = (f.xp ?? 0) + got.xp; f.coins = (f.coins ?? 0) + got.coins; while (f.xp >= needs(f.level)) { f.xp -= needs(f.level); f.level++; } f.shown = f.level;
    await show(ui, 'spoils', 'Bravo!', [...spoils({ heroes: ids.map((id) => ({ ...sheet({ ...f, level: was }, id), hp: r.hp[id], crown: id === 'corvin' && !!f.crowned })), tally: r.tally, ...got, sound, next: f.level > was ? 0 : needs(f.level) - f.xp }), ...(r.lost.length ? [el('p', { className: 'soft', textContent: 'Something got away with some of your food.' })] : [])], ['Carry on']);
    if (f.level > was) { f.hp = {}; await grown(ui, sound, f, ids, was, f.level); }
  } else { const i = await show(ui, '', 'The lamp’s gone out …', [el('p', { textContent: advice(r.tally, f.level, list.reduce((a, b) => (b.level > a.level ? b : a)), o) }), meter(r.tally.off)], o.map ? ['Carry on'] : ['Try again', 'Practise with Corvin first', ...(o.stay ? [] : ['Leave it for now'])]); r.then = ['again', 'practise', 'leave'][i]; }
  panel.close(); void wait; void FULL; return r;
}
