// What you see when a fight's over. The company's a theatre, so it gets a review
import { icon } from './icons.js';
import { face } from '../art/faces.js';
import { person } from '../sprites.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const REVIEW = { 5: 'Not a dry eye, or a dropped cue.', 4: 'Splendid. My wife stood on her chair.', 3: 'Brave, loud, and mostly on time.', 2: 'Somebody fell over. I think it was planned.', 1: 'They got to the end, and so did I.' };
/** One to five stars: how good the presses were, and how much of everybody's left */
export function stars(t, health) { const n = t.perfect + t.good + t.missed + t.blockPerfect + t.blockGood + t.blockMissed || 1, press = (t.perfect + t.blockPerfect + (t.good + t.blockGood) * 0.6) / n; return Math.max(1, Math.min(5, Math.round(0.6 + press * 3.4 + health * 1.5))); }
/** o: { heroes: [{ id, name, hp, max }], tally, xp, coins, wait } */
export function spoils({ heroes, tally: t, xp, coins, sound, next }) {
  const health = heroes.reduce((n, h) => n + Math.max(0, h.hp) / h.max, 0) / heroes.length, n = stars(t, health), row = el('div', { className: 'stars', role: 'img', ariaLabel: `${n} stars out of 5` }, ...[1, 2, 3, 4, 5].map((i) => { const s = icon(i <= n ? 'star' : 'missed'); s.style.setProperty('--n', i); s.classList.add(i <= n ? 'won' : 'lost'); return s; }));
  for (let i = 1; i <= n; i++) setTimeout(() => row.isConnected && sound?.blip(520 + i * 110, 0.09, 0.12), 250 + i * 170);
  const who = heroes.map((h) => { const bar = el('i'); bar.style.width = `${Math.max(0, h.hp / h.max * 100)}%`; return el('div', { className: `took ${h.hp < h.max / 3 ? 'weak' : ''}` }, face(person(h.id), { crowned: !!h.crown }), el('div', {}, el('b', { textContent: h.name }), el('span', { className: 'bar' }, bar), el('small', { textContent: heroes.length > 2 ? h.hp : `${h.hp} of ${h.max}` }))); });
  const got = (kind, n2, name) => el('div', { className: 'got' }, icon(kind), el('b', { textContent: `+${n2}` }), el('small', { textContent: name }));
  const line = (kind, name, l) => el('tr', {}, el('th', {}, icon(kind), el('span', { textContent: name })), ...l.map((q) => el('td', { textContent: q, className: q ? '' : 'none' })));
  const head = el('tr', {}, el('td'), ...[['star', 'Perfect'], ['good', 'Good'], ['missed', 'Missed']].map(([k, name]) => el('td', {}, icon(k), el('small', { textContent: name }))));
  const kids = [el('div', { className: 'bill' }, row, el('p', { className: 'review', textContent: `“${REVIEW[n]}”` })), el('div', { className: 'cols' }, el('div', { className: `cast ${heroes.length > 2 ? 'lots' : ''}` }, ...who, el('div', { className: 'gots' }, got('book', xp, 'Experience'), got('coin', coins, 'Coins')), next ? el('p', { className: 'togo', textContent: `${next} more for the next level` }) : ''), el('div', { className: 'presses' }, el('table', {}, el('tbody', {}, head, line('sword', 'Hitting', [t.perfect, t.good, t.missed]), line('shield', 'Blocking', [t.blockPerfect, t.blockGood, t.blockMissed]))), meter(t.off)))];
  return kids;
}
/** Every press on a line, from early to late, with the beat in the middle */
export function meter(off) {
  if (off.length < 3) return ''; const mean = off.reduce((a, b) => a + b, 0) / off.length, W = 0.26, at = (v) => 50 + Math.max(-1, Math.min(1, v / W)) * 49, line = el('div', { className: 'track' }, el('i', { className: 'okay' }), el('i', { className: 'spot' }), ...off.map((v) => { const m = el('i', { className: 'hit' }); m.style.left = `${at(v)}%`; return m; }));
  return el('div', { className: 'meter', role: 'img', ariaLabel: `Your presses are ${Math.round(Math.abs(mean) * 1000)} thousandths of a second ${mean > 0 ? 'late' : 'early'} on average` }, el('small', { textContent: 'Early' }), line, el('small', { textContent: 'Late' }));
}
