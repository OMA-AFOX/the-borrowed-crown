// A tiny 16-bit orchestra. A tune is { beat, parts: [{ play: 'flute', volume, notes: 'G4:1 -:2 ...' }] }, where the number is beats.
let ctx, out, tune = null, timer, on = true;
try { on = localStorage.getItem('borrowed-crown-music') !== 'off'; } catch {}
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (n) => 440 * 2 ** ((STEP[n[0]] + (n.includes('#') ? 1 : 0) - (n.includes('b') ? 1 : 0) + (Number(n.at(-1)) - 4) * 12 - 9) / 12);
export function wake() { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = 0.5; const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 6200; out.connect(soft).connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); }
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
export function play(t) {
  if (tune === t) return; tune = t; clearInterval(timer); if (!t || !on || !ctx) return;
  const parts = t.parts.map((p) => ({ ...p, i: 0, at: ctx.currentTime + 0.15, list: p.notes.trim().split(/\s+/).map((n) => { const [a, b] = n.split(':'); return { f: a === '-' ? null : a.split('+').map(pitch), len: Number(b) * t.beat }; }) }));
  const ahead = () => { for (const p of parts) while (p.at < ctx.currentTime + 0.5) { const n = p.list[p.i]; if (n.f) for (const f of n.f) voice(p.play, f, p.at, n.len, p.volume); p.at += n.len; p.i = (p.i + 1) % p.list.length; } };
  // If the tab was asleep, pick the tune up again together instead of rushing to catch up
  timer = setInterval(() => { const late = ctx.currentTime - Math.min(...parts.map((p) => p.at)); if (late > 1) parts.forEach((p) => { p.at += late + 0.1; }); ahead(); }, 120); ahead();
}
export function stop() { clearInterval(timer); tune = null; }
export function toggle(t) { on = !on; try { localStorage.setItem('borrowed-crown-music', on ? 'on' : 'off'); } catch {} clearInterval(timer); tune = null; if (on) play(t); return on; }
export const musicOn = () => on;
export function blip(f = 440, vol = 0.05, len = 0.03) { if (!ctx || !on) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02); }
export const door = () => { blip(180, 0.12, 0.07); setTimeout(() => blip(120, 0.12, 0.1), 80); };
export const chime = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.09, 0.16), i * 85));
export const quack = () => { blip(420, 0.12, 0.07); setTimeout(() => blip(330, 0.12, 0.12), 60); };
