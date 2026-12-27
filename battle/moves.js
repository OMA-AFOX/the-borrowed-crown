// What everybody can do in a fight, and exactly how it moves. Times are in beats of the music, so blows land with the drum.
// A plan gives back { beats: when to press and who's hit, end, pose(t): where everybody is, cues: sounds and dust }.
import { tr, hop, run, beside, front } from './motion.js';
import { MORE } from './company.js';
import { FOES1, HABIT1, LOOKS1 } from './foes1.js';
export { tr };

// ---- The company. Power is how hard the whole move hits, shared between its beats ---------------
export const MOVES = {
  attack: { name: 'Attack', kind: 'plain', cost: 0, power: 1, text: 'A plain hit. Free.', plan: ({ me, on: [f], home: [hx, hy] }) => {
    const [x, y] = beside(f), corvin = me.id === 'corvin';
    return { beats: [{ at: 5, on: f, k: 1 }], end: 9, cues: [[4.6, 'whoosh'], [6.4, 'hop']], pose(t, p) {
      p.x = tr(t, [[0, hx], [3, x + 16, 'in'], [3.6, x + 21, 'out'], [4.1, x + 21], [5, x - 1, 'in'], [6.3, x - 1], [8.6, hx, 'out']]); p.y = tr(t, [[0, hy], [3, y], [6.3, y], [8.6, hy]]); p.z = hop(t, 4, 5.1, corvin ? 3 : 11) + hop(t, 6.3, 8.6, 20); p.f = run(t, 0, 3) || (t > 4.1 && t < 6.3 ? 1 : 0);
      p.sword = corvin ? tr(t, [[2.6, 20], [3.4, -18, 'out'], [4.1, -20], [5, 4, 'in'], [6.3, 4]]) : tr(t, [[2.4, 40], [3.4, 118, 'out'], [4.1, 126], [5, -30, 'in'], [5.3, -42], [6.3, -34]]); p.reach = corvin ? tr(t, [[3, 0], [3.6, -5], [4.1, -6], [5, 9, 'in'], [6, 6]]) : 0; if (t < 2.4 || t > 6.5) p.sword = null; p.r = corvin ? tr(t, [[3, 0], [3.6, 0.14], [4.1, 0.16], [5, -0.24, 'in'], [6.3, 0]]) : tr(t, [[3, 0], [3.6, 0.26], [4.1, 0.3], [5, -0.3, 'in'], [6.3, 0]]); if (t > 4.1 && t < 5.4) p.trail = 1;
    } }; } },
  quick: { name: 'Quick Step', kind: 'quick', cost: 1, power: 0.9, text: 'Quick. Gets in before a big blow, and spoils it.', plan: ({ on: [f], home: [hx, hy] }) => {
    const [x, y] = beside(f), far = f.home[0] - f.wide * 0.5 - 14;
    return { beats: [{ at: 3, on: f, k: 1 }], end: 7.5, cues: [[1.8, 'whoosh'], [5, 'hop']], pose(t, p) {
      p.x = tr(t, [[0, hx], [1.8, hx + 7, 'out'], [3, x - 8, 'in'], [3.6, far, 'out'], [4.8, far], [7.2, hx]]); p.y = tr(t, [[1.8, hy], [3, y], [4.8, y], [7.2, hy]]); p.z = hop(t, 4.8, 7.2, 46); p.f = t < 1.8 ? 0 : t < 4 ? 1 : 0; p.sy = tr(t, [[0, 1], [1.6, 0.82], [2.1, 1]]); p.sx = tr(t, [[0, 1], [1.6, 1.1], [2.1, 1.12], [3.6, 1]]); p.sword = t > 0.8 && t < 5 ? tr(t, [[0.8, 30], [2.6, 14], [3.1, -20, 'in'], [4, 170, 'out']]) : null; p.trail = t > 1.8 && t < 3.8 ? 1 : 0; p.flip = t > 3.9 && t < 4.9; p.r = t > 5 && t < 7.1 ? tr(t, [[5, 0], [7.1, -6.283]]) : 0;
    } }; } },
  hands: { name: 'Two Hands', kind: 'heavy', cost: 3, power: 1.5, big: true, text: 'Heavy. Breaks through somebody who’s braced.', plan: ({ on: [f], home: [hx, hy] }) => {
    const [x, y] = beside(f, 9);
    return { beats: [{ at: 8, on: f, k: 1 }], end: 12.5, cues: [[2.6, 'charge'], [4.6, 'swoop'], [7.2, 'whoosh'], [9.8, 'hop']], pose(t, p) {
      p.x = tr(t, [[0, hx], [2.4, x + 34, 'in'], [4.6, x + 38], [7, x + 4, 'out'], [8, x, 'in'], [9.8, x], [12, hx, 'out']]); p.y = tr(t, [[0, hy], [2.4, y], [9.8, y], [12, hy]]); p.z = tr(t, [[4.6, 0], [6.4, 58, 'out'], [6.9, 60], [8, 0, 'in']]) + hop(t, 9.8, 12, 20); p.f = run(t, 0, 2.4); p.sy = tr(t, [[2.4, 1], [4.2, 0.74], [4.8, 1.14], [6.4, 1], [8, 1], [8.1, 0.72, 'out'], [9.4, 1]]); p.sx = tr(t, [[2.4, 1], [4.2, 1.16], [4.8, 0.9], [6.4, 1], [8, 1], [8.1, 1.18, 'out'], [9.4, 1]]);
      p.sword = t > 2 && t < 10 ? tr(t, [[2.4, 40], [4.4, 100], [6.4, 142], [6.9, 152], [8, -48, 'in'], [10, -48]]) : null; p.r = tr(t, [[4.6, 0], [6.6, 0.3], [6.9, 0.34], [8, -0.34, 'in'], [9.4, 0]]); p.trail = t > 6.9 && t < 8.3 ? 1 : 0; p.shine = t > 2.4 && t < 7.4;
    } }; } },
  standin: { name: 'Stand In', kind: 'own', cost: 0, power: 1, copy: true, text: 'Does whatever a friend did last, as well as they did it.' },
  flourish: { name: 'Flourish', kind: 'quick', cost: 1, power: 1.25, text: 'Quick. Three presses: tap, tap … tap.', plan: ({ on: [f], home: [hx, hy] }) => {
    const [x, y] = beside(f, 15), hits = [4, 5, 7];
    return { beats: [{ at: 4, on: f, k: 0.28 }, { at: 5, on: f, k: 0.28 }, { at: 7, on: f, k: 0.44 }], end: 11, cues: [[3.7, 'whoosh'], [4.7, 'whoosh'], [6.5, 'whoosh'], [8.6, 'hop']], pose(t, p) {
      const poke = Math.max(...hits.map((h) => (t < h - 0.7 || t > h + 0.3 ? 0 : t < h ? ((t - h + 0.7) / 0.7) ** 2 : 1 - (t - h) / 0.3))), last = t > 5.5 && t < 8.6; p.x = tr(t, [[0, hx], [2.8, x, 'in'], [5.6, x], [6.5, x + 12, 'out'], [7, x - 5, 'in'], [8.6, x - 5], [10.6, hx, 'out']]) - poke * 8; p.y = tr(t, [[0, hy], [2.8, y], [8.6, y], [10.6, hy]]); p.z = hop(t, 8.6, 10.6, 20); p.f = run(t, 0, 2.8) || (poke > 0.3 ? 1 : 0); p.sword = t > 2.2 && t < 8.6 ? (last && t < 6.4 ? tr(t, [[5.5, 0], [6.4, 360]]) : 2) : null; p.reach = poke * 9; p.r = -poke * 0.16; p.flipx = t > 5.6 && t < 6.4 ? Math.cos((t - 5.6) / 0.8 * 6.283) : 1; p.trail = poke > 0.4 ? 1 : 0;
    } }; } },
  swoop: { name: 'Swoop', kind: 'wide', cost: 3, power: 0.75, all: true, text: 'Hits everybody. One press for each of them.', plan: ({ me, on, home: [hx, hy], W }) => {
    const list = [...on].sort((a, b) => b.home[0] - a.home[0] || a.home[1] - b.home[1]), at = list.map((_, i) => 7 + i * 2), last = at.at(-1), out = -30;
    return { beats: list.map((f, i) => ({ at: at[i], on: f, k: 1 })), end: last + 5, cues: [[0.6, 'flap'], [1.6, 'flap'], [2.6, 'swoop'], [5.8, 'swoop'], ...at.map((a) => [a - 0.4, 'whoosh']), [last + 3.6, 'step']], pose(t, p) {
      p.up = t > 0.4 && t < last + 3.6; p.f = 0; p.shadow = t > 3.2 && t < 5.2 ? 0 : 1; const wing = Math.abs(Math.sin(t * 2.6)); p.sy = p.up ? 0.92 + wing * 0.14 : 1;
      if (t < 4) { p.x = tr(t, [[0, hx], [2.4, hx + 8], [4, hx + 60, 'in']]); p.y = hy; p.z = tr(t, [[0.4, 0], [2.4, 26], [4, 190, 'in']]); } else if (t < last + 1.4) { p.x = tr(t, [[5, W + 30], [at[0], list[0].home[0] + 6, 'line'], ...at.slice(1).map((a, i) => [a, list[i + 1].home[0] + 6]), [last + 1.4, out, 'line']]); p.y = tr(t, [[5, list[0].home[1]], ...at.map((a, i) => [a, list[i].home[1] + 1]), [last + 1.4, list.at(-1).home[1]]]); p.z = tr(t, [[5, 70], [at[0], 12, 'out'], ...at.slice(1).flatMap((a) => [[a - 1, 30], [a, 12]]), [last + 1.4, 60]]); p.r = -0.5; p.sword = 8; p.trail = 1; } else { p.x = tr(t, [[last + 1.4, W + 30], [last + 3.6, hx]]); p.y = hy; p.z = tr(t, [[last + 1.4, 60], [last + 3.6, 0]]); }
      if (me.id !== 'corvin') p.arms = p.up; }, note: me.id !== 'corvin' ? 'He’s seen it done often enough.' : null };
  } },
  bow: { name: 'Bow', kind: 'own', cost: 2, power: 0, heal: 0.34, self: true, text: 'Heals him, and everybody goes for him next.', plan: ({ me, home: [hx, hy] }) => ({ beats: [{ at: 5, on: me, k: 1, heal: true }], end: 9, cues: [[0.5, 'step'], [2, 'flap']], pose(t, p) { p.x = tr(t, [[0, hx], [1.6, hx - 24], [7, hx - 24], [8.6, hx]]); p.y = hy; p.f = run(t, 0, 1.6) || run(t, 7, 8.6); p.up = t > 2 && t < 4.3; p.arms = p.up && me.id !== 'corvin'; p.r = tr(t, [[4.2, 0], [5, -0.62, 'in'], [6.2, -0.62], [7, 0]]); p.sy = tr(t, [[4.2, 1], [5, 0.86], [6.2, 0.86], [7, 1]]); p.light = t > 1.8 && t < 7; } }) },
  steal: { name: 'Steal the Scene', kind: 'own', cost: 4, power: 0, steal: true, text: 'They lose their next go, and he takes it. It won’t work twice in a row.', plan: ({ me, on: [f], home: [hx, hy] }) => { const [x, y] = beside(f, 10); return { beats: [{ at: 6, on: f, k: 0, steal: true }], end: 10.5, cues: [[0.4, 'step'], [1.4, 'step'], [2.4, 'step'], [5.4, 'flap'], [7.8, 'hop']], pose(t, p) { p.x = tr(t, [[0, hx], [3.4, x + 6], [7.6, x + 6], [10, hx, 'out']]); p.y = tr(t, [[0, hy], [3.4, y + 3], [7.6, y + 3], [10, hy]]); p.z = hop(t, 0, 1.1, 5) + hop(t, 1.1, 2.2, 5) + hop(t, 2.2, 3.4, 5) + hop(t, 7.6, 10, 26); p.flipx = t > 4 && t < 5.4 ? Math.cos((t - 4) / 1.4 * 6.283) : 1; p.up = t > 5.5 && t < 7.4; p.arms = p.up && me.id !== 'corvin'; p.light = t > 3.4 && t < 7.6; } }; } },
};
Object.assign(MOVES, MORE);
export const KNOWS = { tam: ['attack', 'standin', 'quick', 'hands'], corvin: ['attack', 'steal', 'flourish', 'swoop', 'bow'] };
/** Who learns what, and at what level. A few at a time, so there's always something new and never too much of it */
export const LEARN = {
  tam: [['attack', 1], ['standin', 1], ['quick', 1], ['hands', 1], ['cover', 4]], corvin: [['attack', 1], ['steal', 1], ['flourish', 1], ['bow', 2], ['swoop', 3]],
  ottoline: [['attack', 1], ['parasol', 1], ['look', 3], ['projection', 5]], pim: [['attack', 1], ['prompt', 1], ['footnote', 1], ['prickle', 4]], mortimer: [['attack', 1], ['nail', 1], ['mallet', 1], ['prop', 4], ['flat', 6]],
};
export const movesAt = (id, level) => (LEARN[id] ?? [['attack', 1]]).filter(([, l]) => l <= level).map(([k]) => k);

// ---- The enemies. `tell` is said the first time, so the rhythm's never a mystery ---------------
export const FOES = {
  /** Runs at you with its head down. Sometimes it stops for a think */
  dash: { power: 1, does: 'runs at @!', plan: ({ me, on: [h], home: [hx, hy], rnd }) => {
    const [x, y] = front(h, me), stop = rnd() < 0.36, b = stop ? 9 : 6, mid = hx + (x - hx) * 0.5;
    return { beats: [{ at: b, on: h, k: 1 }], end: b + 4.5, cues: [[0.4, 'step'], [1.2, 'step'], [2, 'step'], [2.9, 'whoosh'], ...(stop ? [[4.4, 'hop'], [7.4, 'whoosh']] : []), [b + 1.4, 'step']], pose(t, p) {
      p.x = stop ? tr(t, [[0, hx], [2.6, hx - 14], [4.4, mid, 'line'], [7.2, mid - 7], [b, x + 5, 'in'], [b + 1, x - 14, 'out'], [b + 1.6, x - 14], [b + 4, hx]]) : tr(t, [[0, hx], [2.6, hx - 14], [b, x + 5, 'in'], [b + 1, x - 14, 'out'], [b + 1.6, x - 14], [b + 4, hx]]); p.y = tr(t, [[2.6, hy], [b, y], [b + 1.6, y], [b + 4, hy]]);
      const going = t > 2.7 && t < b && !(stop && t > 4.4 && t < 7.2); p.z = t < 2.6 ? Math.abs(Math.sin(t * 3.9)) * 3 : going ? Math.abs(Math.sin(t * 7)) * 5 : t > b + 1.6 ? Math.abs(Math.sin(t * 3)) * 3 : 0; p.r = going ? 0.24 : t > b && t < b + 1.4 ? -0.3 : 0; if (stop && t > 4.4 && t < 7.2) { p.z = hop(t, 4.4, 5, 6); p.mark = '?'; } p.sx = going ? 1.1 : 1; p.sy = going ? 0.92 : 1; p.trail = going && t > b - 1.6 ? 1 : 0;
    } }; } },
  /** What it does after scrunching itself up: from much further back, and twice as hard */
  dashBig: { power: 2, does: 'comes from miles back!', big: true, plan: ({ me, on: [h], home: [hx, hy] }) => { const [x, y] = front(h, me), b = 8; return { beats: [{ at: b, on: h, k: 1 }], end: b + 4.5, cues: [[0.5, 'charge'], [3, 'charge'], [5.4, 'swoop']], pose(t, p) { p.x = tr(t, [[0, hx], [4.8, -24, 'in'], [5.4, -24], [b, x + 5, 'in'], [b + 1, x - 14, 'out'], [b + 1.6, x - 14], [b + 4, hx]]); p.y = tr(t, [[4.8, hy], [b, y], [b + 1.6, y], [b + 4, hy]]); p.flip = t < 5; p.z = Math.abs(Math.sin(t * (t < 5 ? 4 : 9))) * 4; p.r = t > 5.4 && t < b ? 0.34 : 0; p.sx = t > 5.4 && t < b ? 1.2 : 1; p.trail = t > 5.4 && t < b + 0.3 ? 1 : 0; } }; } },
  /** Curls up and bounces: thump, thump, and the third one's you */
  roll: { power: 1, does: 'rolls at @!', plan: ({ me, on: [h], home: [hx, hy] }) => {
    const [x, y] = front(h, me), a = 5, m = 7, b = 9, step = (x + 8 - hx) / 3;
    return { beats: [{ at: b, on: h, k: 1 }], end: b + 5, cues: [[0.2, 'curl'], [2, 'curl'], [a, 'thud'], [m, 'thud'], [b + 1.6, 'thud']], pose(t, p) { p.pose = t > 0.6 && t < b + 2.4 ? 'ball' : 'stand'; p.x = tr(t, [[3, hx], [a, hx + step, 'line'], [m, hx + step * 2, 'line'], [b, x + 8, 'line'], [b + 1.6, x - 24, 'out'], [b + 2.6, x - 30], [b + 4.6, hx]]); p.y = tr(t, [[3, hy], [b, y], [b + 2.6, y], [b + 4.6, hy]]); p.z = hop(t, 3, a, 22) + hop(t, a, m, 34) + hop(t, m, b + 0.3, 40) + hop(t, b + 0.3, b + 1.6, 14); p.r = t > 0.6 && t < b + 2.4 ? (t < 3 ? t * t * 0.5 : 4.5 + (t - 3) * 2.4) : 0; for (const q of [a, m]) if (Math.abs(t - q) < 0.3) { p.sy = 0.8; p.sx = 1.15; } } };
  } },
  /** Two quick pecks and a slow one, all on the same person */
  peck: { power: 1.15, does: 'goes for @’s knees!', plan: ({ me, on: [h], home: [hx, hy], cross }) => {
    const [x, y] = front(h, me), at = cross ? [5, 7, 8, 9.5] : [5, 6, 8], last = at.at(-1);
    return { beats: at.map((q) => ({ at: q, on: h, k: 1 / at.length })), end: last + 5, cues: [[0.5, 'step'], [1.4, 'step'], [2.3, 'step'], [3.2, 'honk'], ...at.map((q) => [q - 0.35, 'whoosh'])], pose(t, p) { const near = at.find((q) => t > q - 0.4 && t < q + 0.4), next = at.find((q) => t < q), gap = next === undefined ? 0 : Math.min(2, next - (at[at.indexOf(next) - 1] ?? 0) - 0.4), reach = next === undefined ? 0 : tr(t, [[next - gap, 0], [next - 0.8, -11, 'out'], [next, 9, 'in']]); p.x = tr(t, [[0, hx], [3, x + 2], [last + 1.4, x + 2], [last + 4.6, hx]]) + (t > 3 ? (near !== undefined && t > near ? 9 * (1 - (t - near) / 0.4) : reach) : 0); p.y = tr(t, [[0, hy], [3, y], [last + 1.4, y], [last + 4.6, hy]]); p.pose = t < 3 || t > last + 1.4 ? (Math.floor(t * 2) % 2 ? 'walk' : 'walk2') : near ? 'peck' : next && t > 3.2 ? 'back' : 'stand'; } };
  } },
  /** Hisses on the beat, then comes. Two hisses to begin with, and as many as she likes once she's cross */
  charge: { power: 1.1, does: 'hisses at @ …', plan: ({ me, on: [h], home: [hx, hy], cross, rnd }) => {
    const [x, y] = front(h, me), n = cross ? 1 + Math.floor(rnd() * 3) : 2, go = 1 + n * 2, b = go + 2;
    return { beats: [{ at: b, on: h, k: 1 }], end: b + 5, cues: [...Array.from({ length: n }, (_, i) => [1 + i * 2, 'hiss']), [go, 'honk'], [go + 0.4, 'whoosh']], pose(t, p) { const hiss = Array.from({ length: n }, (_, i) => 1 + i * 2).some((q) => t > q - 0.1 && t < q + 0.9); p.pose = t < go ? (hiss ? 'hiss' : 'back') : t < b + 0.8 ? (Math.floor(t * 4) % 2 ? 'run' : 'run2') : t < b + 1.6 ? 'stand' : Math.floor(t * 2) % 2 ? 'walk' : 'walk2'; p.x = tr(t, [[0, hx], [go, hx - 4], [b, x + 12, 'in'], [b + 0.8, x + 4], [b + 1.6, x + 4], [b + 4.6, hx]]) + (hiss ? 5 : 0); p.y = tr(t, [[go, hy], [b, y], [b + 1.6, y], [b + 4.6, hy]]); p.trail = t > go && t < b ? 1 : 0; } };
  } },
  /** Two flaps, and a gust that reaches one of you and then the other */
  wings: { power: 0.75, does: 'beats her wings!', all: true, plan: ({ me, on, home: [hx, hy], cross }) => {
    const list = [...on].sort((a, b) => a.home[0] - b.home[0]), at = list.map((_, i) => 7 + i * (cross ? 1 : 2)), last = at.at(-1);
    return { beats: list.map((h, i) => ({ at: at[i], on: h, k: 1 })), end: last + 2.5, cues: [[1, 'flap'], [3, 'flap'], [5, 'honk'], [5, 'swoop']], pose(t, p) { p.x = tr(t, [[0, hx], [1, hx + 10], [last + 1, hx + 10], [last + 2.4, hx]]); p.y = hy; const down = [[1.6, 2.6], [3.6, 4.4], [5, 6.4]].some(([a, b]) => t > a && t < b); p.pose = t < 0.8 || t > 6.6 ? 'stand' : down ? 'down' : 'up'; p.z = t > 0.8 && t < 5 && !down ? 4 : 0; if (t > 5) p.gust = tr(t, [[5, hx + me.wide * 0.4], ...at.map((q, i) => [q, list[i].home[0] - 4, 'line']), [last + 1.2, list.at(-1).home[0] + 70, 'line']]); } };
  } },
  /** Everything she's got, if nobody's stopped her */
  bigCharge: { power: 1.7, does: 'means it this time!', big: true, plan: ({ me, on: [h], home: [hx, hy] }) => { const [x, y] = front(h, me), b = 10; return { beats: [{ at: b, on: h, k: 1 }], end: b + 5, cues: [[1, 'hiss'], [3, 'hiss'], [5, 'hiss'], [6.6, 'honk'], [7, 'charge']], pose(t, p) { const hiss = [1, 3, 5].some((q) => t > q - 0.1 && t < q + 0.9); p.pose = t < 6.5 ? (hiss ? 'hiss' : 'up') : t < b + 0.8 ? (Math.floor(t * 5) % 2 ? 'run' : 'run2') : 'stand'; p.x = tr(t, [[0, hx], [6.6, hx - 26], [b, x + 12, 'in'], [b + 0.8, x + 4], [b + 2, x + 4], [b + 4.6, hx]]); p.y = tr(t, [[6.6, hy], [b, y], [b + 2, y], [b + 4.6, hy]]); p.trail = t > 7 && t < b + 0.2 ? 1 : 0; p.shine = t < 6.6; } }; } },
};
/** What an enemy does with its go. Gives back a key of FOES, or 'brace' or 'windup' */
export const HABIT = {
  sprat: (q, rnd) => (q.stance === 'windup' ? 'dashBig' : q.turns > 0 && rnd() < 0.34 ? 'windup' : 'dash'),
  hog: (q, rnd) => (q.stance === 'brace' ? 'roll' : q.last !== 'brace' && (q.turns === 0 || rnd() < 0.55) ? 'brace' : 'roll'),
  goose: (q, rnd) => { if (q.stance === 'windup') return 'bigCharge'; const calm = ['peck', 'charge', 'wings', 'windup'], cross = ['charge', 'wings', 'peck', 'windup']; const all = q.cross ? cross : calm; q.at = q.cross && !q.was ? 0 : (q.at ?? 0); q.was = q.cross; void rnd; return all[q.at++ % all.length]; },
};
/** How each one looks when it's up to something, said while you choose who to hit */
export const LOOKS = {
  sprat: { windup: 'scrunched right up. Next one’s going to hurt. Something quick would spoil it.' }, hog: { brace: 'curled up tight. Light hits only prickle. Something heavy would shift it.' },
  goose: { windup: 'drawing herself up to her full height. Something quick would spoil it.' },
};
Object.assign(FOES, FOES1); Object.assign(HABIT, HABIT1); Object.assign(LOOKS, LOOKS1);
