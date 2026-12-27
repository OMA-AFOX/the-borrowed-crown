// A tiny 16-bit orchestra. A tune is { beat, parts: [{ play: 'flute', volume, notes: 'G4:1 -:2 ...' }] }, where the number is beats.
let ctx, out, tune = null, timer, on = true, began = 0;
try { on = localStorage.getItem('borrowed-crown-music') !== 'off'; } catch {}
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (n) => 440 * 2 ** ((STEP[n[0]] + (n.includes('#') ? 1 : 0) - (n.includes('b') ? 1 : 0) + (Number(n.at(-1)) - 4) * 12 - 9) / 12);
export function wake() { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = 0.5; const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 6200; out.connect(soft).connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); if (tune?.file && !band && on) { const t = tune; tune = null; play(t); } }
function voice(kind, f, at, len, vol) {
  const g = ctx.createGain(), osc = (type, ratio = 1, amp = 1, detune = 0) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.value = f * ratio; o.detune.value = detune; a.gain.value = amp; o.connect(a).connect(g); o.start(at); o.stop(at + len + 0.6); return o; };
  const env = (attack, hold, release) => { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + attack); g.gain.setValueAtTime(vol, at + Math.max(attack, hold)); g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(attack, hold) + release); };
  if (kind === 'flute') { const o = osc('triangle'); osc('sine', 2, 0.18); const v = ctx.createOscillator(), d = ctx.createGain(); v.frequency.value = 5.2; d.gain.setValueAtTime(0, at); d.gain.linearRampToValueAtTime(f * 0.006, at + Math.min(0.5, len)); v.connect(d).connect(o.frequency); v.start(at); v.stop(at + len + 0.6); env(0.04, len * 0.85, 0.16); }
  else if (kind === 'harp') { osc('triangle'); osc('sine', 3, 0.12); env(0.005, 0.02, 0.9); }
  else if (kind === 'strings') { osc('sawtooth', 1, 0.3, -7); osc('sawtooth', 1, 0.3, 7); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; env(0.18, len * 0.9, 0.35); g.connect(lp).connect(out); return; }
  else if (kind === 'reed') { osc('square', 1, 0.3); osc('triangle', 1, 0.5); env(0.03, len * 0.75, 0.12); }
  else if (kind === 'brass') { osc('sawtooth', 1, 0.35); osc('square', 1, 0.16, 5); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, at); lp.frequency.linearRampToValueAtTime(2300, at + 0.09); env(0.03, len * 0.8, 0.12); g.connect(lp).connect(out); return; }
  else if (kind === 'organ') { osc('sine'); osc('sine', 2, 0.5); osc('sine', 3, 0.25); osc('sine', 0.5, 0.6); env(0.05, len * 0.95, 0.2); }
  else if (kind === 'piano') { osc('triangle', 1, 0.8, -6); osc('square', 1, 0.12, 7); osc('sine', 2, 0.25); env(0.004, 0.05, Math.min(1.4, len + 0.5)); }
  else if (kind === 'bell') { osc('sine'); osc('sine', 2.76, 0.4); osc('sine', 5.4, 0.14); env(0.003, 0.02, 2.2); }
  else if (kind === 'drum') { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 2.4, at); o.frequency.exponentialRampToValueAtTime(f, at + 0.06); o.connect(g); o.start(at); o.stop(at + 0.3); env(0.002, 0.03, 0.14); }
  else { osc('triangle'); osc('sine', 0.5, 0.5); env(0.01, len * 0.5, 0.25); }
  g.connect(out);
}
// Recorded pieces (music/recorded.js) are { file, beat, from, loop, volume }: a finished track that jumps back inside itself
let band = null; const tracks = {};
/** Fetches a recorded piece before it's needed */
export const ready = (t) => (ctx ? (tracks[t.file] ??= fetch(t.file).then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch((e) => { delete tracks[t.file]; console.warn(`No music: ${e.message}`); return null; })) : Promise.resolve(null));
function hush(slow = 0.25) { clearInterval(timer); if (!band) return; const { g, n } = band, t = ctx.currentTime; band = null; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + slow); n?.stop(t + slow + 0.05); }
async function record(t) {
  const mine = (band = { g: ctx.createGain(), n: null }), b = await ready(t); if (!b || band !== mine || !on) { if (band === mine) band = null; return; }
  const n = ctx.createBufferSource(); n.buffer = b; if (t.loop) { n.loop = true; n.loopStart = t.from; n.loopEnd = t.from + t.loop; } mine.n = n; mine.g.gain.value = t.volume ?? 0.42; n.connect(mine.g).connect(ctx.destination); began = ctx.currentTime + 0.06; n.start(began);
}
let instead = null;
/** A list of better versions: whenever one of the keys is asked for, the other's played */
export const swap = (map) => { instead = map; };
export function play(t) {
  t = instead?.get(t) ?? t; if (tune === t) return; tune = t; hush(); if (!t || !on || !ctx) return; if (t.file) { void record(t); return; }
  began = ctx.currentTime + 0.15;
  const parts = t.parts.map((p) => ({ ...p, i: 0, at: began, list: p.notes.trim().split(/\s+/).map((n) => { const [a, b] = n.split(':'); return { f: a === '-' ? null : a.split('+').map(pitch), len: Number(b) * t.beat }; }) }));
  const ahead = () => { for (const p of parts) while (p.at < ctx.currentTime + 0.5) { const n = p.list[p.i]; if (n.f) for (const f of n.f) voice(p.play, f, p.at, n.len, p.volume); p.at += n.len; p.i = (p.i + 1) % p.list.length; } };
  // If the tab was asleep, pick the tune up again together instead of rushing to catch up
  timer = setInterval(() => { const late = ctx.currentTime - Math.min(...parts.map((p) => p.at)); if (late > 1) { parts.forEach((p) => { p.at += late + 0.1; }); began += late + 0.1; } ahead(); }, 120); ahead();
}
export function stop(slow) { hush(slow); tune = null; }
export function toggle(t) { on = !on; try { localStorage.setItem('borrowed-crown-music', on ? 'on' : 'off'); } catch {} hush(); tune = null; if (on) play(t); return on; }
export const musicOn = () => on;
export function blip(f = 440, vol = 0.05, len = 0.03) { if (!ctx || !on) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02); }
export const door = () => { blip(180, 0.12, 0.07); setTimeout(() => blip(120, 0.12, 0.1), 80); };
export const chime = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.09, 0.16), i * 85));
export const quack = () => { blip(420, 0.12, 0.07); setTimeout(() => blip(330, 0.12, 0.12), 60); };

/** The first moment at or after `at` (seconds, on the page's clock) that falls on a beat of the music, as it's heard and not as it's sent. Timed presses use it, so blows land with the drum */
export function onBeat(at) {
  if (!ctx || !on || !tune || (tune.file && !band?.n) || ctx.state !== 'running') return at; const s = ctx.getOutputTimestamp?.(), page = performance.now() / 1000, heard = s?.performanceTime > 0 ? s.contextTime + (page - s.performanceTime / 1000) : ctx.currentTime - (ctx.outputLatency || 0);
  const first = page + (began - heard), n = Math.ceil((at - first) / tune.beat - 0.01); return first + n * tune.beat;
}
let hiss;
/** Noise through a filter that slides from one pitch to another: whooshes, thuds, hisses */
function rush(from, to, len, vol, q = 1, wait = 0, kind = 'bandpass') {
  if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + wait; n.buffer = hiss; n.loop = true; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + len + 0.02);
}
function slide(type, from, to, len, vol, wait = 0) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02); }
/** The same warning before every blow: a ting, then a sound that climbs and gets to the top exactly as it lands. `s` is how long that is */
function lead(s, foe) { const late = Math.min(0.12, ctx.outputLatency || 0), d = Math.max(0.09, s - late), t = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), [a, b] = foe ? [196, 784] : [294, 1175]; o.type = 'triangle'; o2.type = 'sine'; for (const [q, k] of [[o, 1], [o2, 2]]) { q.frequency.setValueAtTime(a * k, t); q.frequency.exponentialRampToValueAtTime(b * k, t + d); q.connect(g); q.start(t); q.stop(t + d + 0.05); } g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.3, t + d * 0.94); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.03); g.connect(out); if (s > 0.3) { slide('sine', 2349, 2349, 0.16, 0.2); slide('sine', 3520, 3520, 0.1, 0.1); } rush(500, 5200, d, 0.16, 0.9); }
const FX = {
  lead, pan: (v = 0.6) => { [523, 1318, 2093, 2794].forEach((f, i) => slide('triangle', f, f * 0.985, 0.5 - i * 0.08, v * (0.3 - i * 0.05))); rush(3200, 1800, 0.05, v * 0.5); }, flutter: () => { rush(700, 1500, 0.07, 0.3); rush(700, 1500, 0.07, 0.2, 1, 0.1); }, squeak: () => { slide('triangle', 2900, 3700, 0.08, 0.12); slide('triangle', 3300, 2500, 0.08, 0.1, 0.07); }, screech: () => { for (const d of [0, 0.02, 0.05]) slide('sawtooth', 3100 + d * 9000, 2100, 0.7, 0.06, d); rush(5200, 2600, 0.7, 0.35, 2); },
  snip: () => { rush(6000, 3000, 0.04, 0.5); slide('square', 1900, 1500, 0.04, 0.09, 0.03); }, bubble: () => slide('sine', 340, 900, 0.13, 0.25), creak: () => { slide('sawtooth', 150, 190, 0.16, 0.05); slide('sawtooth', 300, 370, 0.16, 0.04, 0.05); }, stamp: () => { slide('sine', 105, 36, 0.26, 0.95); rush(700, 110, 0.2, 0.6); }, knock: () => { slide('square', 330, 240, 0.05, 0.16); rush(1500, 500, 0.06, 0.5); }, chime: () => chime(),
  /** The crown: the same three notes, a little lower every time */
  kneel: (i = 0) => { const f = [294, 440, 139][i % 3]; slide('sine', f / 2, f / 2, 1.3, 0.5); slide('triangle', f, f, 1.2, 0.16); slide('sine', f * 2.76, f * 2.76, 0.9, 0.05); slide('sine', 70, 40, 0.5, 0.7); },
  whoosh: () => rush(500, 2600, 0.2, 0.35), swoop: () => rush(300, 3000, 0.45, 0.4), hit: () => { rush(1800, 300, 0.13, 0.7); slide('sine', 190, 60, 0.14, 0.7); }, slam: () => { rush(900, 90, 0.35, 0.9); slide('sine', 130, 34, 0.4, 0.95); },
  perfect: () => [1319, 1976, 2637].forEach((f, i) => slide('triangle', f, f, 0.24, 0.2, i * 0.045)), good: () => slide('triangle', 988, 988, 0.14, 0.18), block: () => { slide('square', 1400, 1250, 0.16, 0.12); slide('triangle', 2100, 1900, 0.26, 0.18); rush(4000, 2500, 0.06, 0.35); },
  ouch: () => { rush(900, 200, 0.16, 0.6); slide('square', 210, 90, 0.15, 0.1); }, step: () => rush(700, 300, 0.05, 0.18), thud: () => { slide('sine', 120, 50, 0.13, 0.6); rush(500, 150, 0.09, 0.35); }, hop: () => slide('triangle', 260, 520, 0.12, 0.14),
  hiss: () => rush(5200, 3600, 0.3, 0.4, 0.7), honk: () => { slide('sawtooth', 330, 290, 0.2, 0.2); slide('square', 495, 430, 0.2, 0.09); }, flap: () => rush(320, 900, 0.16, 0.5, 0.8), curl: () => rush(300, 1300, 0.5, 0.25, 2), charge: () => slide('sawtooth', 70, 210, 0.55, 0.12), dizzy: () => [700, 560, 640, 500].forEach((f, i) => slide('triangle', f, f * 0.8, 0.12, 0.14, i * 0.09)), fall: () => slide('triangle', 500, 70, 0.5, 0.2), die: () => { rush(2600, 160, 0.9, 0.4, 0.8); slide('sawtooth', 420, 45, 0.85, 0.09); [1175, 880, 698, 523, 349].forEach((f, i) => slide('triangle', f, f * 0.55, 0.3, 0.12, 0.08 + i * 0.09)); }, last: () => { rush(1400, 60, 1.1, 0.9); slide('sine', 160, 28, 1, 1); slide('square', 90, 30, 0.7, 0.12); rush(6000, 900, 0.5, 0.35, 0.6, 0.02); }, nerve: () => [784, 1175].forEach((f, i) => slide('sine', f, f * 1.02, 0.16, 0.22, i * 0.07)), steal: () => [660, 880, 1109, 1319].forEach((f, i) => slide('square', f, f, 0.07, 0.07, i * 0.05)),
};
export function sfx(name, ...how) { if (ctx && on) FX[name]?.(...how); }
