// Which file every place is in, what's left to do, and the list of chapters. A file is only fetched when somebody goes there.
import { BATTLE } from '../music/tunes.js';
const act1 = (n) => () => import(`./act1/${n}.js`), act2 = (n) => () => import(`./act2/${n}.js`), act3 = (n) => () => import(`./act3/${n}.js`), act4 = (n) => () => import(`./act4/${n}.js`);
const FILES = [
  [act1('wending'), ['village', 'inn', 'bakery', 'hall', 'plumb', 'applegarth']],
  [act1('opening'), ['heathnight', 'roadcamp', 'roofnight']],
  [act1('hedgerow'), ['hedgerow']],
  [act1('tolley'), ['tolley', 'toll_inn', 'toll_smith', 'toll_odds', 'toll_warden', 'backstage']],
  [act1('cut'), ['cut1', 'cutdark', 'cut2', 'cutfloor', 'rivermorning']],
  [act2('osier'), ['osier', 'os_inn', 'os_maud', 'os_hall', 'os_finch']],
  [act2('lock'), ['lock1', 'lockgate']],
  [act2('express'), ['express', 'exroof']],
  [act2('calder'), ['calder', 'cal_inn', 'cal_shop', 'cal_grand']],
  [act3('flight'), ['yard', 'osier3', 'tolley3', 'wending3', 'duckhouse']],
  [act3('north'), ['heath', 'hut', 'stillhouse', 'still_hall', 'still_cell']],
  [act3('taken'), ['osierhush', 'engine', 'heart', 'throne', 'calhush', 'shed', 'deck']],
  [act4('dark'), ['dark1', 'dark2', 'dark3', 'dark4', 'dark5', 'dark6']],
  [act4('skerry'), ['skerry', 'wreck']],
  [act4('brack'), ['brack', 'museum', 'healer', 'healday', 'walker', 'wbout']],
  [act4('fort'), ['fort', 'ward', 'fort_hq', 'fort_night']],
  [act4('archive'), ['archive', 'reading', 'stacks']],
  [act4('still'), ['still4', 'still_hall4', 'crypt']],
  [act4('harrow'), ['harrow', 'harrow_eve', 'harrow_fire']],
  [act4('after'), ['osier4', 'tolley4', 'wending4', 'hermit', 'pettigrews', 'quiet', 'field']],
  [() => import('./act5/vell.js'), ['vell', 'dinner', 'sixrooms', 'hollow']],
];
const WHERE = Object.fromEntries(FILES.flatMap(([get, ids]) => ids.map((id) => [id, get])));
export const FIRST = { place: 'heathnight', x: 88, y: 232, face: 'right' };
const COMPANY = ['tam', 'corvin', 'ottoline', 'mortimer', 'pim'], SIX = [...COMPANY, 'juniper'], T = 16, at = (name, place, x, y, face, flags = {}) => ({ name, place, x: x * T, y: y * T, face, flags });
const SEVEN = ['tam', 'ottoline', 'mortimer', 'pim', 'juniper', 'hesper'];
const LATER = { level: 12, bag: { pasty: 4, stew: 3, egg: 2 }, coins: 180, duke: true, champion: true, os: true, lockdone: true, os_morning: true, kneels: 4, party: ['tam', 'ottoline', 'mortimer', 'pim', 'juniper'], gear: { tam: 9, ottoline: 9, mortimer: 10, pim: 7, juniper: 9 } };
const ALOFT = { ...LATER, level: 19, bag: { stew: 6, egg: 3 }, coins: 700, rite: true, hesper: true, osierlost: true, flown: true, pimtold: true, pimgone: true, act3: true, party: ['tam', 'ottoline', 'mortimer', 'juniper', 'hesper'] };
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
  { act: 'Act 3: The Crow King', list: [
    at('Out through the back', 'yard', 30, 17, 'front', { ...LATER }),
    at('The long walk back', 'osier3', 11, 37, 'back', { ...LATER, yardout: true }),
    at('The Heath', 'heath', 3, 40, 'right', { ...LATER, level: 13 }),
    at('The Stillhouse', 'stillhouse', 30, 46, 'back', { ...LATER, level: 14, hesper: true, party: SEVEN }),
    at('The Hush at Osier', 'osierhush', 11, 37, 'back', { ...LATER, level: 16, hesper: true, rite: true, party: SEVEN }),
    at('The Crown Engine', 'engine', 5, 14, 'right', { ...LATER, level: 17, hesper: true, rite: true, party: SEVEN }),
    at('The throne', 'throne', 20, 27, 'back', { ...LATER, level: 18, hesper: true, rite: true, party: SEVEN }),
    at('The Apology', 'shed', 10, 17, 'back', { ...LATER, level: 18, hesper: true, rite: true, party: SEVEN }),
  ] },
  { act: 'Act 4: What We Carry', list: [
    at('The whole world', 'deck', 14, 12, 'front', { ...ALOFT }),
    at('Juniper: Skerry Loft', 'skerry', 9, 39, 'back', { ...ALOFT }),
    at('Mortimer: Brack', 'brack', 14, 42, 'right', { ...ALOFT }),
    at('Ottoline: Fort Marguerite', 'fort', 13, 47.4, 'right', { ...ALOFT }),
    at('Pim: the Archive', 'archive', 11, 35, 'right', { ...ALOFT }),
    at('Hesper: the Stillhouse', 'still4', 30, 46, 'back', { ...ALOFT }),
    at('Harrowmere', 'harrow', 12, 38, 'right', { ...ALOFT, level: 27, ch_ju: true, ch_mo: true, ch_ot: true, ch_pi: true, ch_he: true, party: ['tam', 'ottoline', 'mortimer', 'juniper', 'hesper', 'pim'] }),
    at('Osier, lit again', 'osier4', 9.6, 36.6, 'right', { ...ALOFT, level: 23, ch_ju: true, ch_mo: true, ch_ot: true, osierback: true }),
  ] },
  { act: 'Act 5: The Crown', list: [
    at('Vell, and six rooms', 'vell', 12, 46, 'right', { ...ALOFT, level: 28, ch_ju: true, ch_mo: true, ch_ot: true, ch_pi: true, ch_he: true, ch_ta: true, margside: true, party: ['tam', 'ottoline', 'mortimer', 'juniper', 'hesper', 'pim'] }),
  ] },
];
/** What visitors play while the rest is being finished: the first evening, and Little Wending, up to the road out of it */
export const DEMO = {
  save: 'borrowed-crown-demo', places: ['heathnight', 'roadcamp', 'village', 'inn', 'bakery', 'hall', 'plumb', 'applegarth', 'roofnight'],
  async end(a) { a.hush(); try { localStorage.removeItem(this.save); } catch {} await a.wait(0.6); await a.card('That’s the end of the demo. Thank you for playing.', 'There’s a whole world after this, and it’s being made now. Come back and see where the road goes.'); },
};
export default {
  start: FIRST, battleMusic: BATTLE, party: COMPANY, has: (id) => Object.hasOwn(WHERE, id),
  async load(id) { if (!WHERE[id]) throw new Error(`No such place: ${id}`); const area = (await WHERE[id]()).default; return () => { const p = area.places[id](); p.todo ??= area.todo; return p; }; },
  todo: (f, place) => place.todo?.(f) ?? [{ text: 'Carry on', done: false }],
};
