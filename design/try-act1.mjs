// Plays the fights of Act 1 in order, with the real rules, for three kinds of player: one who fights everything, one who skips about a third,
// and one who dodges whatever can be dodged. Nobody should get stuck, and nobody should be bored. Run: node design/try-act1.mjs [how many] [all]
const nothing = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4e6) : k === Symbol.iterator ? undefined : nothing), set: () => true, apply: () => nothing }); globalThis.document ??= { createElement: () => ({ width: 1, height: 1, append() {}, getContext: () => nothing }) };
const { fight } = await import('../battle/arena.js'), { company, foes, gains } = await import('../battle/act1.js'), { FOOD, needs, sheet } = await import('../battle/people.js'), { ROUTE } = await import('./act1-route.mjs');
let seed = 5; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296), bell = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283 * rnd());
const SKILL = { 'never presses': { sd: 9, off: 1, wise: 0.5 }, 'new to it': { sd: 0.13, off: 0.15, wise: 0.4 }, average: { sd: 0.075, off: 0.06, wise: 0.7 }, good: { sd: 0.045, off: 0.02, wise: 0.9 } };
const HOW = { 'fights everything': () => true, 'skips a third': (q) => q.must || rnd() < 0.66, 'dodges most': (q) => q.must || (q.tight && rnd() < 0.5), 'only the forced fights': (q) => q.must };
// `nofree` leaves out the levels the story gives you, to see what they're worth
const FREE = !process.argv.includes('nofree');
/** Picks from the menus the way a person might */
function brain(p, uses) {
  let plan = null;
  return { height: () => 0, close() {}, rows() {}, message() {}, pop() {}, async choose(title, options, { me, nerve, foes: list, heroes, food, move } = {}) {
    if (title === 'Food') { const i = options.findIndex((q) => q.key === plan); return i < 0 ? 0 : i; } if (title === 'Who for?') return options.map((q, i) => [Number(q.text.split(' ')[0]), i]).sort((a, b) => a[0] - b[0])[0][1];
    if (move?.friend) return options.map((q, i) => [q.friend.hp / q.friend.max, i]).sort((a, b) => a[0] - b[0])[0][1];
    if (move) { const l = options.map((q, i) => ({ f: q.foe, i })); return (l.find((q) => plan && q.f === plan) ?? l.sort((a, b) => (b.f.leads ? 1 : 0) - (a.f.leads ? 1 : 0) || a.f.hp - b.f.hp)[0]).i; }
    const up = list.filter((f) => f.hp > 0), has = (k) => { const i = options.findIndex((q) => q.key === k); return i >= 0 && !options[i].off ? i : -1; }, take = (k, on) => { plan = on ?? null; uses[k] = (uses[k] ?? 0) + 1; return has(k); }; plan = null;
    const down = heroes.find((h) => h.hp <= 0), low = heroes.filter((h) => h.hp > 0).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (down && food.egg && has('food') >= 0) return take('food', 'egg'); if (low.hp < low.max * 0.42 && has('prompt') >= 0) return take('prompt'); if (low === me && low.hp < low.max * 0.42 && has('bow') >= 0) return take('bow'); if (low.hp < low.max * 0.32 && has('food') >= 0) { const k = ['pasty', 'bun'].find((q) => food[q]); if (k) return take('food', k); }
    if (rnd() < p.wise) {
      const wind = up.find((f) => f.stance === 'windup'), brace = up.find((f) => f.stance === 'brace'); if (wind) for (const k of ['quick', 'nail', 'footnote', 'flourish']) if (has(k) >= 0) return take(k, wind); if (brace) for (const k of ['parasol', 'mallet', 'hands']) if (has(k) >= 0) return take(k, brace);
      if (up.length > 1) for (const k of ['swoop', 'projection']) if (has(k) >= 0 && rnd() < 0.6) return take(k); if (up[0].boss && has('prop') >= 0 && rnd() < 0.3) return take('prop'); if (up[0].boss && has('look') >= 0 && !up[0].meek && rnd() < 0.5) return take('look'); if (up[0].boss && has('steal') >= 0 && nerve > 6 && rnd() < 0.4) return take('steal');
      if (has('standin') >= 0 && !/Bow|Prompt|Prop|Prickle/.test(options[has('standin')].text) && rnd() < 0.7) return take('standin'); for (const k of ['flourish', 'footnote', 'nail', 'parasol', 'mallet', 'hands']) if (has(k) >= 0 && nerve > 3 && rnd() < 0.5) return take(k);
    }
    const free = options.map((q, i) => ({ q, i })).filter(({ q }) => !q.off && !['guard', 'food', 'bow', 'prompt', 'cover', 'prop', 'prickle'].includes(q.key)), c = rnd() < 0.5 ? free[0] : free[Math.floor(rnd() * free.length)]; uses[c.q.key] = (uses[c.q.key] ?? 0) + 1; return c.i;
  } };
}
async function play(f, q, p, uses) {
  let now = 0; const { on, wings } = company(f, q.team), kneel = q.kneels ? { third: async (b) => { b.crush(0.4); await b.kneel(); } } : {}, list = foes(q.ids, { ...q, ...q.o }), first = on.map((h) => ({ ...h }));
  const g = fight({ view: () => [480, 270], heroes: on, wings, foes: list, panel: brain(p, uses), clock: () => now, sleep: async (s) => { now += Math.max(0.004, s); }, rnd, auto: (t) => (rnd() < p.off ? null : t + bell() * p.sd), rings: 'Never', food: f.bag, says: kneel, say: async () => {}, first: q.asleep || rnd() < 0.3 ? 'us' : undefined, music: { beat: 0.42, step: q.boss ? 0.2 : 0.21 }, learnt: f.learnt ??= {} });
  const r = await g.done; f.bag = r.food; return { ...r, now, list, first };
}
const all = process.argv.includes('all'), N = Number(process.argv.find((v) => /^\d+$/.test(v)) ?? 60), pc = (v) => `${Math.round(v * 100)}%`.padStart(4);
for (const [how, wants] of Object.entries(HOW)) for (const [skill, p] of Object.entries(SKILL)) {
  const rows = ROUTE.map((q) => ({ name: q.name, n: 0, lost: 0, hp: 0, before: 0, turns: 0, secs: 0, level: 0, came: 0, food: 0 })), end = { level: 0, coins: 0, food: 0, secs: 0, lost: 0 }; const uses = {};
  for (let i = 0; i < N; i++) {
    const f = { level: 1, xp: 0, coins: 0, bag: { bun: 2, pasty: 1 }, hp: {} };
    for (const [j, q] of ROUTE.entries()) {
      const w = rows[j]; w.level += f.level; w.came++; if (q.set) Object.assign(f, q.set); if (q.level && FREE) f.level = Math.max(f.level, q.level); if (q.rest) f.hp = {}; if (q.find && wants({})) for (const [k, n] of Object.entries(q.find)) k === 'coins' ? (f.coins += n) : (f.bag[k] = (f.bag[k] ?? 0) + n);
      if (q.shop) { for (const [k, want] of [['egg', 2], ['pasty', 5], ['bun', 3]]) while ((f.bag[k] ?? 0) < want && f.coins >= FOOD[k].cost + (q.save ?? 0)) { f.coins -= FOOD[k].cost; f.bag[k] = (f.bag[k] ?? 0) + 1; } }
      if (!q.ids || !wants(q)) continue; const ids = Object.fromEntries(Object.keys(sheet(f, 'tam')).map((k) => [k, 0])); void ids;
      const health = (l) => l.reduce((n, h) => n + h.hp / h.max, 0) / l.length; let r; for (let go = 0; go < 6; go++) { const c = company(f, q.team); w.before += health([...c.on, ...c.wings]); w.n++; r = await play(f, q, p, uses); w.turns += r.tally.rounds; w.secs += r.now; end.secs += r.now; if (r.won) break; w.lost++; end.lost++; f.hp = {}; }
      if (!r.won) { f.hp = {}; continue; } f.hp = r.hp; const c = company(f, q.team); w.hp += health([...c.on, ...c.wings]); const g = gains(r.list.filter((_, k) => !r.left.includes(k)), f.level); f.xp += g.xp; f.coins += g.coins; while (f.xp >= needs(f.level)) { f.xp -= needs(f.level); f.level++; f.hp = {}; }
      // Between fights, a sensible person has something to eat
      for (const id of Object.keys(r.hp)) { const s = () => sheet(f, id); if (s().hp <= 1 && f.bag.egg && 0) f.bag.egg--; for (const k of ['pasty', 'bun']) while (s().hp < s().max * 0.45 && f.bag[k] > (k === 'pasty' ? 1 : 0)) { f.bag[k]--; f.hp[id] = Math.min(s().max, s().hp + FOOD[k].heal); } }
      w.food += Object.values(f.bag).reduce((a, b) => a + b, 0);
    }
    end.level += f.level; end.coins += f.coins; end.food += Object.values(f.bag).reduce((a, b) => a + b, 0);
  }
  console.log(`\n${how.toUpperCase()}, ${skill}: ends at level ${(end.level / N).toFixed(1)}, ${Math.round(end.coins / N)} coins, ${(end.food / N).toFixed(1)} food, lost ${(end.lost / N).toFixed(2)} times, ${Math.round(end.secs / N / 60)} min of moves`);
  if (all || (skill === 'average' || how === 'fights everything' && skill === 'new to it')) { console.log('   fight'.padEnd(26), 'level  going in  after   lost  turns  secs  food'); for (const w of rows) if (w.n) console.log(`   ${w.name}`.padEnd(26), (w.level / w.came).toFixed(1).padStart(4), pc(w.before / w.n).padStart(8), pc(w.hp / Math.max(1, w.n - w.lost)).padStart(8), pc(w.lost / w.n).padStart(6), (w.turns / w.n).toFixed(1).padStart(6), String(Math.round(w.secs / w.n)).padStart(5), (w.food / Math.max(1, w.n - w.lost)).toFixed(1).padStart(6)); console.log('   moves:', Object.entries(uses).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / N).toFixed(0)}`).join(', ')); }
}
