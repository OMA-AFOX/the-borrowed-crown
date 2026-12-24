// Which file every place is in, what's left to do, and the list of chapters. A file is only fetched when somebody goes there.
import { BATTLE } from '../music/tunes.js';
const act1 = (n) => () => import(`./act1/${n}.js`), act2 = (n) => () => import(`./act2/${n}.js`);
const FILES = [
  [act1('wending'), ['village', 'inn', 'bakery', 'hall', 'plumb', 'applegarth']],
  [act1('opening'), ['heathnight', 'roadcamp', 'roofnight']],
  [act1('hedgerow'), ['hedgerow']],
  [act1('tolley'), ['tolley', 'toll_inn', 'toll_smith', 'toll_odds', 'toll_warden', 'backstage']],
  [act1('cut'), ['cut1', 'cut2', 'cutfloor', 'rivermorning']],
  [act2('osier'), ['osier', 'os_inn', 'os_maud', 'os_hall', 'os_finch']],
  [act2('lock'), ['lock1', 'lockgate']],
  [act2('express'), ['express', 'exroof']],
  [act2('calder'), ['calder', 'cal_inn', 'cal_shop', 'cal_grand']],
];
const WHERE = Object.fromEntries(FILES.flatMap(([get, ids]) => ids.map((id) => [id, get])));
export const FIRST = { place: 'heathnight', x: 88, y: 232, face: 'right' };
const COMPANY = ['tam', 'corvin', 'ottoline', 'mortimer', 'pim'], SIX = [...COMPANY, 'juniper'], T = 16, at = (name, place, x, y, face, flags = {}) => ({ name, place, x: x * T, y: y * T, face, flags });
/** Places to start from on the title screen. The flags are what would have happened by then */
export const CHAPTERS = [
  { act: 'Act 1: The Company', list: [
    at('Harrowmere, long ago', 'heathnight', 5.5, 14.5, 'right'),
    at('Little Wending', 'village', 31.5, 43.4, 'front', { level: 1, bag: { bun: 2 } }),
    at('The road to Tolley', 'hedgerow', 3, 20.4, 'right', { level: 2, bag: { bun: 3, pasty: 1 }, coins: 30 }),
    at('Market Tolley', 'tolley', 2, 35.4, 'right', { level: 4, bag: { bun: 3, pasty: 2 }, coins: 260, bess: true, hedge: true }),
    at('The King in the Corn', 'backstage', 6.5, 8.6, 'back', { level: 4, bag: { bun: 3, pasty: 2 }, coins: 120, tol: true, tolmort: true, herald: true, kingplay: true, page1: true, page2: true, page3: true, gantry: true, tuffet: true, owner: 'both' }),
    at('Miller’s Cut', 'cut1', 1.6, 28.6, 'right', { level: 5, bag: { bun: 4, pasty: 3, egg: 1 }, coins: 90, crowned: true, kingshow: true }),
    at('Morning on the river', 'rivermorning', 15.4, 17.6, 'front', { level: 6, bag: { bun: 2, pasty: 2 }, coins: 260, crowned: true, kingshow: true, stag: true, kneels: 1 }),
  ] },
  { act: 'Act 2: The Star', list: [
    at('Osier', 'osier', 11, 37, 'back', { level: 7, bag: { bun: 2, pasty: 4 }, coins: 260, crowned: true, kingshow: true, stag: true, act1: true, kneels: 1 }),
    at('The Drowned Lock', 'lock1', 24, 37, 'back', { level: 8, bag: { bun: 2, pasty: 4, stew: 1 }, coins: 260, crowned: true, os: true, finch: true, chart: true, os_mayor: true, kneels: 1 }),
    at('The Nightjar Express', 'express', 6, 7.2, 'right', { level: 10, bag: { bun: 2, pasty: 4, stew: 2, egg: 1 }, coins: 340, crowned: true, os_morning: true, lockdone: true, kneels: 1, party: SIX }),
    at('Calder', 'calder', 5, 40.6, 'right', { level: 11, bag: { bun: 2, pasty: 4, stew: 3, egg: 1 }, coins: 520, crowned: true, nightjar: true, kneels: 1, party: SIX }),
    at('The festival', 'calder', 42, 31, 'back', { level: 11, bag: { stew: 4, egg: 2 }, coins: 520, crowned: true, nightjar: true, cal: true, evening: true, cal_talk: true, festival: true, kneels: 1, party: SIX }),
  ] },
];
export default {
  start: FIRST, battleMusic: BATTLE, party: COMPANY,
  async load(id) { if (!WHERE[id]) throw new Error(`No such place: ${id}`); const area = (await WHERE[id]()).default; return () => { const p = area.places[id](); p.todo ??= area.todo; return p; }; },
  todo: (f, place) => place.todo?.(f) ?? [{ text: 'Carry on', done: false }],
};
