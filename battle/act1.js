// The numbers for the real battles of Act 1, and who's in them. `node design/try-act1.mjs` plays the whole act with these, for people
// who fight everything, people who don't, and people who dodge what they can. Change a number here and run that again.
import { at, damage, RULES } from './numbers.js';
import { sheet, party } from './people.js';
import { LEARN, movesAt } from './moves.js';
/** hits: well-timed plain hits from Tam, at that level, to beat it. bite: how much of an average person's health one of its blows takes, if it isn't blocked */
export const REAL = {
  sprat: { name: 'Hedge Sprat', level: 2, hits: 3.2, bite: 0.31, speed: 11 }, hog: { name: 'Bramble Hog', level: 3, hits: 5.2, bite: 0.42, speed: 8 }, thief: { name: 'Turnip Thief', level: 3, hits: 4, bite: 0.36, speed: 12 },
  brother: { name: 'Osric', he: true, level: 4, hits: 9, bite: 0.27, speed: 9 }, brother2: { name: 'Ivor', he: true, level: 4, hits: 8, bite: 0.27, speed: 10 },
  bat: { name: 'Quarry Bat', level: 5, hits: 3.5, bite: 0.34, speed: 14 }, crab: { name: 'Lime Crab', level: 5, hits: 6, bite: 0.42, speed: 9, stance: 'brace' }, dust: { name: 'Dust Lantern', level: 6, hits: 4.8, bite: 0.37, speed: 11 },
  goose: { name: 'Mercy', she: true, flees: true, boss: true, level: 1, hits: 15, bite: 0.29, speed: 14 }, bess: { name: 'Bess Tolliver', she: true, boss: true, leads: true, level: 4, hits: 26, bite: 0.32, speed: 15 }, stag: { name: 'The Stag', boss: true, level: 6, hits: 60, bite: 0.35, speed: 24 },
};
export const known = (ids, f) => !f.act1 && ids.every((q) => REAL[q.id ?? q]);
export function foes(ids, o = {}) {
  return ids.map((q) => {
    const id = q.id ?? q, r = REAL[id], level = o.level ?? r.level, p = at(level), defence = Math.round(3 + level * 1.3), one = damage(p.attack, 1, defence, RULES.good), big = q.id ? q : {};
    return { id, kind: id, name: r.name, he: r.he, she: r.she, flees: r.flees, boss: !!r.boss, leads: r.leads, stance: r.stance ?? null, level, max: Math.round(one * r.hits * (big.hp ?? o.hp ?? 1)), attack: Math.round(p.hp * r.bite * (o.bite ?? 1) + p.defence / 2), defence, speed: r.speed, ...big, ...(big.hp ? { hp: undefined } : {}) };
  });
}
/** Who's here at this point in the story, and who's in the wings. Mortimer's with the wagon until the toll gate */
export function company(f, team) {
  const all = team ?? (!f.hedge && !f.bess ? ['tam', 'corvin'] : !f.bess ? ['tam', 'corvin', 'ottoline', 'pim'] : ['tam', 'corvin', 'ottoline', 'mortimer', 'pim'].filter((id) => party(f).includes(id)));
  const make = (id) => ({ ...sheet(f, id), moves: movesAt(id, f.level ?? 1), crown: id === 'corvin' && !!f.crowned }), rests = all.length > 4 ? (all.includes(f.waits) ? f.waits : all.at(-1)) : null, on = all.filter((id) => id !== rests).map(make), wings = rests ? [make(rests)] : [];
  // Anybody who's still down from the last fight changes places with somebody who isn't
  for (const w of [...wings]) if (w.hp > 0) { const i = on.findIndex((h) => h.hp <= 0); if (i >= 0) { wings[wings.indexOf(w)] = on[i]; on[i] = w; } } return { on, wings };
}
/** What a fight's worth. The further past an enemy you are, the less it can teach you, so nobody ends up miles ahead of the story, or behind it */
export const gains = (list, level) => ({ xp: list.reduce((n, q) => n + Math.round((6 + q.level * 4) * (q.boss ? 4 : 1) * Math.max(0.2, Math.min(1.6, 1 + (q.level - level) * 0.25))), 0), coins: list.reduce((n, q) => n + (2 + q.level * 2) * (q.boss ? 5 : 1), 0) });
/** What everybody learns on the way from one level to another */
export const learned = (ids, from, to) => ids.flatMap((id) => (LEARN[id] ?? []).filter(([, l]) => l > from && l <= to).map(([key]) => ({ id, key })));
