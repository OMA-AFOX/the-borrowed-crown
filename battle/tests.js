// The two fights on the test page, and who's in them. `node design/try-battle.mjs` plays them thousands of times.
import { ENEMIES, at, damage, enemyStats, RULES } from './numbers.js';
import { sheet } from './people.js';
const foe = (id, name, level, o = {}) => { const s = enemyStats({ ...ENEMIES.find((e) => e.name === name), level }); return { id, kind: id, name: o.name ?? name, level, max: Math.round(s.hp * (o.hp ?? 1)), attack: Math.round(s.attack * (o.attack ?? 1)), defence: s.defence, speed: s.speed, ...(o.scale ? { scale: o.scale } : {}) }; };
export const LEVEL = 3;
export const FIGHTS = {
  lesson: { place: 'field', food: { bun: 2 }, foes: () => [foe('sprat', 'Hedge Sprat', 3, { hp: 1.5 }), foe('hog', 'Bramble Hog', 3, { hp: 1.3 })] },
  sprats: { place: 'field', food: { bun: 2 }, foes: () => [foe('sprat', 'Hedge Sprat', 3, { hp: 1.9, attack: 1.12 }), foe('hog', 'Bramble Hog', 3, { hp: 1.55, attack: 1.15 }), foe('sprat', 'Hedge Sprat', 3, { hp: 1.9, attack: 1.12 })] },
  goose: { boss: true, place: 'pond', food: { bun: 3, egg: 1 }, foes: () => { const p = at(LEVEL), defence = 6; return [{ id: 'goose', kind: 'goose', name: 'Mercy', she: true, flees: true, boss: true, level: LEVEL, max: Math.round(damage(p.attack, 1, defence, RULES.good) * 15), attack: 29, defence, speed: 14 }]; } },
};
export const setUp = (id) => { const o = FIGHTS[id]; return { place: o.place, food: { ...o.food }, nerve: 10, heroes: ['tam', 'corvin'].map((h) => sheet({ level: LEVEL }, h)), foes: o.foes() }; };
