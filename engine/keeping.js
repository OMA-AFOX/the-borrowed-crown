// Keeping your place, the way every core game does it: in this browser, as a file, and as a link with the whole save inside it.
// The same file is in Fox Brawl and Fox Fables, and the master copy and the rules are in docs/game-saves in the arthur-fox-consulting repo.
// If you change it, change it there and in every game that has it.

const through = async (bytes, by) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer());
const sum = (t) => { let n = 7; for (let i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) % 46655; return n.toString(36); };
const pack = (b) => { let s = ''; for (const c of b) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, unpack = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/**
 * game: a short name that's in every file and link, so one game never opens another's save.
 * key: where it's kept in this browser. aside: where the last game goes when a new one takes its place.
 * tidy(v): gives back only what's really a save, whoever wrote it, or null. Anything new that gets saved has to be let through here.
 * worth(v): is there enough in it to miss?
 */
export function keeping({ game, key, aside = `${key}-aside`, tidy, worth = () => true }) {
  const clean = (v) => { try { return v && typeof v === 'object' ? tidy(v) ?? null : null; } catch { return null; } };
  const read = (k = key) => { try { return clean(JSON.parse(localStorage.getItem(k))); } catch { return null; } };
  /** Gives false if this browser won't keep anything */
  const write = (v, k = key) => { try { const t = JSON.stringify(v); localStorage.setItem(k, t); return localStorage.getItem(k) === t; } catch { return false; } };
  /** Puts the game in play to one side, if there's anything in it. Gives false if that couldn't be done, so nobody carries on and loses it */
  const setAside = () => { const now = read(); return !now || !worth(now) || write(now, aside); };
  const self = {
    read, write, setAside, last: () => read(aside),
    /** Plays this save instead. The one in play is put to one side first */
    swap: (v) => setAside() && write(v),
    /** Back to the last game, and the other way round if you do it again */
    back() { const v = read(aside), now = read(); if (!v || !self.swap(v)) return false; if (!now || !worth(now)) try { localStorage.removeItem(aside); } catch { /* never mind */ } return true; },
    toFile: (v) => { const at = new Date().toISOString(); return new File([JSON.stringify({ game, saved: at, save: v })], `${game}-save-${at.slice(0, 10)}.json`, { type: 'application/json' }); },
    async fromFile(f) { try { if (f.size > 2e6) return null; const v = JSON.parse(await f.text()); return v?.game === game ? clean(v.save) : null; } catch { return null; } },
    async code(v) { const t = pack(await through(new TextEncoder().encode(JSON.stringify({ game, save: v })), new CompressionStream('deflate-raw'))); return `1.${t}.${sum(t)}`; },
    async decode(text) { const m = /^1\.([\w-]{8,60000})\.([0-9a-z]+)$/.exec(String(text).trim()); if (!m || sum(m[1]) !== m[2]) return null; try { const v = JSON.parse(new TextDecoder().decode(await through(unpack(m[1]), new DecompressionStream('deflate-raw')))); return v?.game === game ? clean(v.save) : null; } catch { return null; } },
    async link(v) { return `${location.origin}${location.pathname}${location.search}#save=${await self.code(v)}`; },
    /** The save in the address: undefined if there isn't one, null if it's broken */
    async fromLink() { const m = /[#&]save=([^&]+)/.exec(location.hash); if (!m) return undefined; history.replaceState(null, '', location.pathname + location.search); return self.decode(m[1]); },
    /** Hands the file over, to the share sheet on a phone or as a download. Gives what to say about it */
    async give(v) { const f = self.toFile(v); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return ''; } catch (e) { if (e.name === 'AbortError') return ''; } } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'Saved to a file, in your downloads.'; },
    /** Asks for a file. Gives the save, null if it isn't one, or undefined if they changed their mind */
    pick: () => new Promise((done) => { const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' }); i.onchange = async () => done(i.files[0] ? await self.fromFile(i.files[0]) : undefined); i.oncancel = () => done(undefined); i.click(); }),
    async copy(v) { const t = await self.link(v); try { await navigator.clipboard.writeText(t); return 'Link copied. Open it anywhere to carry on from here.'; } catch { prompt('Copy this link:', t); return ''; } },
  };
  // Somebody can paste a save link into a page that's already open
  if (typeof addEventListener === 'function' && typeof location !== 'undefined') addEventListener('hashchange', () => { if (/[#&]save=/.test(location.hash)) location.reload(); });
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* not here */ }
  return self;
}
