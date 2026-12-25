// Writes the tables of numbers into SPEC.md, between the "table" markers. Run: node design/tables.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { BOSSES, COMPANY, ENEMIES, SOULDIER, at, enemyStats, souldierStats } from '../battle/numbers.js';
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => ' --- |').join('')}`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const STANCE = { B: 'Braced', W: 'Winding up', C: 'Circling', H: 'Hidden' }, stances = (s) => [...s].map((c) => STANCE[c]).join(', ');
const s34 = souldierStats();
const T = {
  levels: table(['Level', 'Health', 'Attack', 'Defence', 'Reached around'], [[1, 'The start'], [6, 'End of Act 1'], [12, 'End of Act 2'], [18, 'End of Act 3'], [26, 'End of Act 4'], [30, 'The last fight']].map(([l, w]) => { const p = at(l); return [l, p.hp, p.attack, p.defence, w]; })),
  company: table(['', 'Health', 'Attack', 'Defence', 'Speed', 'With you'], COMPANY.map((c) => [`**${c.name}**`, ...[c.hp, c.attack, c.defence].map((x) => `${Math.round(x * 100)}%`), Math.round(c.speed * 10), c.from])),
  enemies: table(['Enemy', 'Where', 'Level', 'Health', 'Attack', 'Defence', 'Speed', 'Stances', 'What it does'], ENEMIES.map((x) => { const s = enemyStats(x); return [x.name, x.where, x.level, s.hp, s.attack, s.defence, s.speed, stances(x.stances), x.habit]; })),
  bosses: table(['Boss', 'Act', 'Level', 'Health', 'Attack', 'Defence', 'Speed', 'What makes it different'], [...BOSSES.map((x) => { const s = enemyStats(x); return [`**${x.name}**`, x.act, x.level, s.hp.toLocaleString('en-GB'), s.attack, s.defence, s.speed, x.twist]; }), [`**${SOULDIER.name}**`, 'Hidden', SOULDIER.level, s34.hp.toLocaleString('en-GB'), s34.attack, s34.defence, s34.speed, 'Tam alone. No tricks, no phases, no mercy, and perfect manners']]),
};
let t = readFileSync('SPEC.md', 'utf8');
for (const [k, v] of Object.entries(T)) { const re = new RegExp(`(<!-- table:${k} -->)[\\s\\S]*?(<!-- /table -->)`); if (!re.test(t)) throw new Error(`No place for ${k}`); t = t.replace(re, (_, a, z) => `${a}\n${v}\n${z}`); }
writeFileSync('SPEC.md', t); console.log('Tables written.');
