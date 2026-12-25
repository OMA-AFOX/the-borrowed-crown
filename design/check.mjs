// Plays every fight many times with three kinds of player ("timing off" is the option that counts every press as good) and complains if one is unfair. Run: node design/check.mjs
import { BOSSES, COMPANY, ENEMIES, RULES, SOULDIER, at, damage, enemyStats, souldierStats } from '../battle/numbers.js';
let seed = 7; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
/** chance of a perfect press, chance of a good one, chance of answering a stance */
const PLAYERS = { 'timing off': [0, 1, 0.3], average: [0.25, 0.45, 0.4], skilled: [0.65, 0.3, 0.75] };
const press = ([p, g]) => { const r = rnd(); return r < p ? 2 : r < p + g ? 1 : 0; };

function fight(foes, ids, level, skill, solo) {
  const base = at(level), us = ids.map((id) => { const c = COMPANY.find((x) => x.id === id); return { id, max: base.hp * c.hp, hp: base.hp * c.hp, attack: base.attack * c.attack, defence: base.defence * c.defence, speed: base.speed * c.speed, wait: rnd() }; });
  const them = foes.map((s) => ({ ...s, foe: true, max: s.hp, wait: rnd(), off: 0 })), all = [...us, ...them];
  let turns = 0, items = RULES.items, nerve = 10;
  while (turns < 900) {
    const now = all.filter((x) => x.hp > 0).sort((a, b) => a.wait - b.wait)[0]; now.wait += 10 / now.speed; turns++;
    const live = us.filter((x) => x.hp > 0), foe = them.filter((x) => x.hp > 0).sort((a, b) => a.hp - b.hp)[0];
    if (now.foe) {
      if (now.off) { now.off = 0; continue; }
      const strikes = foes.length === 1 && !solo ? 2 : 1; // a boss acts twice as often as one of you
      for (let i = 0; i < strikes; i++) { const alive = us.filter((x) => x.hp > 0); if (!alive.length) break; const t = alive[Math.floor(rnd() * alive.length)], b = press(skill); t.hp -= damage(now.attack, 1, t.defence, 1) * [1, RULES.blockGood, RULES.blockPerfect][b]; if (b === 2) nerve++; }
      if (us.every((x) => x.hp <= 0)) return { won: false, turns };
      continue;
    }
    const hurt = live.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0], down = us.find((x) => x.hp <= 0);
    if (now.id === 'pim' && hurt.hp / hurt.max < 0.55 && nerve >= 3) { nerve -= 3; hurt.hp = Math.min(hurt.max, hurt.hp + base.hp * 0.45); continue; }
    if (items && (down || hurt.hp / hurt.max < 0.3)) { items--; if (down) { down.hp = down.max * 0.4; down.wait = now.wait; } else hurt.hp = Math.min(hurt.max, hurt.hp + base.hp * 0.5); continue; }
    const p = press(skill); if (p === 2) nerve++; let power = 1; if (nerve >= 4) { nerve -= 3; power = 1.5; }
    foe.hp -= damage(now.attack, power, foe.defence, [1, RULES.good, RULES.perfect][p] * (foe.off ? RULES.offBalance : 1));
    if (!foe.off && rnd() < skill[2] * 0.35) foe.off = 1;
    if (them.every((x) => x.hp <= 0)) return { won: true, turns, left: us.reduce((s, x) => s + Math.max(0, x.hp) / x.max, 0) / us.length };
  }
  return { won: false, turns };
}
const run = (foes, ids, level, skill, solo, n = 600) => { let w = 0, t = 0, l = 0; for (let i = 0; i < n; i++) { const r = fight(foes, ids, level, skill, solo); w += r.won; t += r.turns; l += r.left || 0; } return { win: w / n, rounds: t / n / (ids.length + foes.length), left: w ? l / w : 0 }; };
const pct = (x) => `${Math.round(x * 100)}%`.padStart(4); let bad = 0; const flag = (ok, why) => { if (!ok) { bad++; return `  <-- ${why}`; } return ''; };
const team = (x) => (x.act === '1' || x.act === '2' ? ['tam', 'corvin', 'ottoline', 'pim'] : x.act === '3' ? ['tam', 'ottoline', 'mortimer', 'pim'] : ['tam', 'mortimer', 'juniper', 'pim']);
console.log('Ordinary fights, three at a time, average player: win, rounds, health left');
for (const x of ENEMIES) { const s = enemyStats(x), r = run([s, s, s], ['tam', 'ottoline', 'mortimer', 'pim'], x.level, PLAYERS.average), z = run([s, s, s], ['tam', 'ottoline', 'mortimer', 'pim'], x.level, PLAYERS['timing off']); console.log(x.name.padEnd(22), pct(r.win), r.rounds.toFixed(1).padStart(5), pct(r.left), ' timing off', pct(z.win), flag(r.win > 0.99 && r.rounds < 5 && z.win > 0.9, 'unfair or too slow')); }
console.log('\nBosses: win by player, rounds for an average one');
for (const x of BOSSES) { const s = enemyStats(x), [a, m, h] = Object.values(PLAYERS).map((k) => run([s], team(x), x.level, k)); console.log(x.name.padEnd(28), 'timing off', pct(a.win), ' average', pct(m.win), ' skilled', pct(h.win), m.rounds.toFixed(1).padStart(6), pct(m.left), flag(m.win > 0.72 && (m.left < 0.76 || x.level < 3) && h.win > 0.98 && a.win > 0.7 && Math.abs(m.rounds - x.rounds) < x.rounds * 0.45, 'needs a look')); }
const s = souldierStats(), [a, m, h] = [PLAYERS['timing off'], PLAYERS.average, PLAYERS.skilled].map((k) => run([s], ['tam'], 30, k, true)), best = run([s], ['tam'], 30, [0.9, 0.1, 0.9], true);
console.log(`\n${SOULDIER.name}, Tam alone:`, 'timing off', pct(a.win), ' average', pct(m.win), ' skilled', pct(h.win), ' expert', pct(best.win), flag(m.win < 0.05 && h.win > 0.05 && h.win < 0.7 && best.win > 0.6, 'needs a look'));
console.log(bad ? `\n${bad} need a look.` : '\nAll fair.'); process.exitCode = bad ? 1 : 0;

// Kneel should rescue a boss fight without ending it
for (const x of BOSSES.filter((b) => b.act === '1' || b.act === '2').slice(2)) { const s = enemyStats(x), c = COMPANY.find((p) => p.id === 'corvin'), share = damage(at(x.level).attack * c.attack, 5, s.defence, RULES.good) / s.hp; console.log(`Kneel takes ${pct(share)} off ${x.name}`); if (share > 0.35) { console.log('  <-- too much'); process.exitCode = 1; } }
