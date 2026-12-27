// The saved game: the story so far (`flags`), and where Tam is standing. The demo and the whole game are kept apart, and so are their files and links.
import { keeping } from './keeping.js';
import world from '../world/index.js';
const BAD = ['__proto__', 'constructor', 'prototype'];
/** Lets through plain words, numbers, lists and boxes of them, and nothing else. New flags need nothing adding here */
function plain(v, deep = 0) { if (v === null || typeof v === 'boolean') return v; if (typeof v === 'number') return Number.isFinite(v) ? v : 0; if (typeof v === 'string') return v.slice(0, 200); if (deep > 5 || typeof v !== 'object') return null; if (Array.isArray(v)) return v.slice(0, 500).map((q) => plain(q, deep + 1)); return Object.fromEntries(Object.entries(v).slice(0, 2000).filter(([k]) => !BAD.includes(k) && k.length < 60).map(([k, q]) => [k, plain(q, deep + 1)])); }
const tidy = (places) => (v) => (!v.flags || typeof v.flags !== 'object' || Array.isArray(v.flags) || !world.has(v.place) || (places && !places.includes(v.place)) || !Number.isFinite(v.x) || !Number.isFinite(v.y) ? null : { flags: plain(v.flags), place: v.place, x: Math.round(v.x), y: Math.round(v.y), face: ['front', 'back', 'left', 'right'].includes(v.face) ? v.face : 'front' });
/** `demo` is DEMO from world/index.js, or nothing for the whole game */
export const saves = (demo) => keeping({ game: demo ? 'fox-fables-borrowed-crown-demo' : 'fox-fables-borrowed-crown', key: demo?.save ?? 'borrowed-crown-save', tidy: tidy(demo?.places), worth: (v) => (v.flags.time ?? 0) > 60 || Object.keys(v.flags).length > 3 });
