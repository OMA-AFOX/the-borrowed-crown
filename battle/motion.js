// How things move: a value that follows a list of times, a hop, a run, and where to stand. Times are in beats of the music.
/** The value at time t, from a list of [time, value, 'in' | 'out' | 'hold']. The word says how it gets there */
export function tr(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [a, v] = keys[i - 1], [b, w, how] = keys[i]; if (t < b) { let k = (t - a) / (b - a); k = how === 'in' ? k * k : how === 'out' ? 1 - (1 - k) ** 2 : how === 'hold' ? 0 : how === 'line' ? k : k * k * (3 - 2 * k); return v + (w - v) * k; } }
  return keys.at(-1)[1];
}
/** A hop from a to b, h high */
export const hop = (t, a, b, h) => (t <= a || t >= b ? 0 : Math.sin((t - a) / (b - a) * Math.PI) * h);
export const run = (t, a, b) => (t > a && t < b ? 1 + (Math.floor(t * 2.6) % 2) : 0);
/** Where to stand to hit somebody */
export const beside = (f, gap = 13) => [f.home[0] + f.wide * 0.42 + gap, f.home[1] + 1];

/** Where to stand to hit one of the company */
export const front = (h, f) => [h.home[0] - 13 - f.wide * 0.38, h.home[1] - 1];
