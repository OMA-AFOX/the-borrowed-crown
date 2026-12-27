// The few enemies that move their bodies in a fight, drawn once for each pose. Anything without poses here uses its one drawing from art/foes.js, stretched, turned and hopped about.
import { sculpt } from '../art/sculpt.js';
import { foe, KIT, shapeOf } from '../art/foes.js';
const { fur, smooth, feather, metal, eye, brow, spikes } = KIT;

/** Mercy. n1 and n2 are the bend of her neck and her head, wing is 0 folded, 1 out, 2 right up */
function goose({ n1 = [74, 41], head = [79, 19], wing = 0, open = 0, step = 0, lean = 0 }) {
  const [a, b] = n1, [x, y] = head, w = [
    [[52, 62], [18, 42], [6, 46], [4, 54], [12, 58], [22, 66], [44, 80]],
    [[56, 62], [24, 18], [12, 14], [6, 26], [10, 32], [6, 42], [16, 50], [22, 62], [42, 76]],
    [[58, 64], [46, 6], [36, 0], [28, 8], [28, 16], [18, 20], [22, 32], [16, 40], [28, 58], [42, 74]]][wing];
  return { w: 124, h: 116, parts: [
    ...(wing ? [['flat', w.map(([u, v]) => [u + 16, v + 2]), '#d3d9ea', { grain: 'feather', tilt: -0.8 }]] : []),
    ['flat', [[10, 62], [2, 48], [22, 54], [30, 70]], '#e4e8f4', feather],
    ['limb', 40, 90, 4, 38 - step * 7, 107 - Math.max(0, step) * 5, 3, '#e8923c', smooth], ['limb', 58, 90, 4, 62 + step * 7, 107 - Math.max(0, -step) * 5, 3, '#e8923c', smooth],
    ['flat', [[28, 110], [38, 103], [50, 111]].map(([u, v]) => [u - step * 7, v - Math.max(0, step) * 5]), '#f0a040', smooth], ['flat', [[52, 111], [62, 103], [76, 111]].map(([u, v]) => [u + step * 7, v - Math.max(0, -step) * 5]), '#f0a040', smooth],
    ['ball', 44, 75, 32, 22, '#f2f2fa', { grain: 'feather', rot: lean }], ['limb', 62, 69, 15, a, b, 8, '#fafaff', feather], ['limb', a, b, 8, x - 3, y + 5, 7, '#fafaff', feather],
    ['line', [[60, 60], [70, 65], [82, 61]], 1.8, '#8f1c3f'], ['ball', 73, 69, 3.4, 3.4, '#ffd23f', metal],
    ['limb', x + 7, y - 1, 5, x + 22, y + 2 - open * 3, 2, '#f0a040', smooth], ['limb', x + 7, y + 5, 4, x + 19, y + 8 + open * 5, 1.8, '#d9791f', smooth], ...(open ? [['flat', [[x + 8, y + 1], [x + 20, y + 3 - open * 2], [x + 18, y + 8 + open * 4], [x + 8, y + 6]], '#8f1c3f', { tilt: -1 }]] : []),
    ['ball', x, y, 11, 9, '#ffffff', feather], ...eye(x + 3, y - 3, 2.8, '#ffd23f'), ...brow(x + 3, y - 8, 9, 3),
    ['flat', w, '#ffffff', { grain: 'feather', tilt: 0.6 }], ...(wing ? [] : [['line', [[14, 52], [40, 68]], 1, '#b0b8d4'], ['line', [[14, 58], [38, 73]], 1, '#b0b8d4']]),
  ] };
}
const POSES = {
  goose: {
    stand: () => goose({}), walk: () => goose({ step: 1 }), walk2: () => goose({ step: -1 }), hiss: () => goose({ n1: [82, 50], head: [94, 34], open: 1, wing: 1, lean: 6 }), run: () => goose({ n1: [86, 62], head: [101, 54], open: 1, wing: 1, step: 1, lean: 8 }), run2: () => goose({ n1: [86, 62], head: [101, 54], open: 1, wing: 1, step: -1, lean: 8 }),
    back: () => goose({ n1: [66, 40], head: [62, 20], lean: -6 }), peck: () => goose({ n1: [86, 66], head: [102, 70], open: 0, lean: 10 }), up: () => goose({ n1: [72, 34], head: [76, 12], wing: 2, open: 1, lean: -10 }), down: () => goose({ n1: [76, 42], head: [84, 22], wing: 0, open: 1, lean: 4 }), dizzy: () => goose({ n1: [84, 58], head: [90, 80], lean: 4 }),
  },
  hog: { ball: () => ({ w: 62, h: 60, parts: [...spikes(31, 31, 19, 0, 345, 24, 11, '#5a6a34'), ['ball', 31, 31, 21, 21, '#7a5a3c', fur], ...spikes(31, 31, 11, 10, 350, 15, 12, '#7a8a44'), ...spikes(31, 31, 3, 20, 340, 9, 11, '#9aa85a'), ['dot', 18, 22, 2.4, '#d8304a'], ['dot', 42, 20, 2.4, '#5c2f8c'], ['dot', 36, 44, 2.4, '#d8304a']] }) },
};
// The rest are the same drawings, asked to stand differently
const like = (id, all) => { POSES[id] = Object.fromEntries(Object.entries({ stand: undefined, ...all }).map(([k, how]) => [k, () => shapeOf(id, how)])); };
const swing = { up: { arm: [-9, -26, -34], reach: 12 }, hit: { arm: [9, 1, 78], reach: 10 } };
like('brother', swing); like('brother2', { up: { arm: [-10, -10, 20] }, hit: { arm: [4, 2, 84] } }); like('bess', { up: { arm: [-8, -24, -30], reach: 12 }, hit: { arm: [8, 0, 74], reach: 10 } });
like('bat', { up: { wing: 1 }, down: { wing: 2 } }); like('crab', { open: { claw: 1 }, snap: { claw: 2 }, shut: { shut: true } }); like('dust', { bright: { hot: true } }); like('stag', { low: { low: true }, rear: { rear: true } });
/** How each of them stands when it's braced, or winding up */
const WAITING = { hog: { brace: 'ball' }, goose: { windup: 'up' }, crab: { brace: 'shut' }, bat: { windup: 'up' }, brother: { windup: 'up' }, brother2: { windup: 'up' }, bess: { windup: 'up' }, dust: { windup: 'bright' }, stag: { windup: 'low' } };
export const waiting = (id, stance) => WAITING[id]?.[stance] ?? 'stand';
const made = {};
export function pose(id, name, scale = 1) { const make = POSES[id]?.[name]; if (!make) return foe(id, scale); return (made[`${id}/${name}/${scale}`] ??= sculpt(make(), scale)); }
/**
 * Breathing in and out, v from -1 to 1. The whole animal is drawn again a little fuller each time, from its feet up. Stretching
 * the finished picture instead sends a line rippling through it, because whole rows of pixels get doubled or dropped.
 */
const PUFF = 4;
function fuller(s, a) {
  const cx = s.w / 2, fy = s.h - 3, X = (x) => cx + (x - cx) * (1 + a * 0.35), Y = (y) => fy - (fy - y) * (1 + a), R = 1 + a * 0.6, pts = (l) => l.map(([x, y]) => [X(x), Y(y)]);
  return { ...s, parts: s.parts.map((p) => { const [k, ...q] = p; if (k === 'ball') return [k, X(q[0]), Y(q[1]), q[2] * R, q[3] * R, ...q.slice(4)]; if (k === 'limb') return [k, X(q[0]), Y(q[1]), q[2] * R, X(q[3]), Y(q[4]), q[5] * R, ...q.slice(6)]; if (k === 'dot') return [k, X(q[0]), Y(q[1]), ...q.slice(2)]; return [k, pts(q[0]), ...q.slice(1)]; }) };
}
const shape = (id, name) => POSES[id]?.[name]?.() ?? shapeOf(id);
export function breath(id, name, scale, v) { const n = Math.round((v + 1) / 2 * (PUFF - 1)); return (made[`${id}/${name}/${scale}/puff${n}`] ??= sculpt(fuller(shape(id, name), n * 0.011), scale)); }
/** Draws them all before the fight, so nothing stutters half way through a blow */
export const ready = (id, scale) => { foe(id, scale); for (const k of Object.keys(POSES[id] ?? {})) pose(id, k, scale); for (const k of new Set(['stand', ...Object.values(WAITING[id] ?? {}), ...(id === 'bat' ? ['up', 'down'] : [])])) for (let n = 0; n < PUFF; n++) breath(id, k, scale, n / (PUFF - 1) * 2 - 1); };
