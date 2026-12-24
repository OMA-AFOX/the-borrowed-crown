// A stand-in for the real battles: the right screen and the right people, and a plain Attack. No timed presses, stances or special moves yet.
// Nothing outside this folder may know how it works. It's given who's fighting and where, and gives back who won and how everyone is.
import { person, INK, crown } from '../sprites.js';
import { foe as picture } from '../art/foes.js';
import { damage } from '../design/data.mjs';
import { backdrop } from '../art/backdrops.js';
import { FOOD } from './people.js';
const GLYPH = { 0: ['111', '101', '101', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '010', '010', '111'], 2: ['111', '001', '001', '111', '100', '100', '111'], 3: ['111', '001', '001', '111', '001', '001', '111'], 4: ['101', '101', '101', '111', '001', '001', '001'], 5: ['111', '100', '100', '111', '001', '001', '111'], 6: ['111', '100', '100', '111', '101', '101', '111'], 7: ['111', '001', '001', '010', '010', '010', '010'], 8: ['111', '101', '101', '111', '101', '101', '111'], 9: ['111', '101', '101', '111', '001', '001', '111'] };
function number(g, n, x, y, colour) { const s = String(n), w = s.length * 8 - 2; [...s].forEach((c, i) => GLYPH[c].forEach((row, j) => [...row].forEach((v, k) => { if (v === '1') { g.fillStyle = INK; g.fillRect(x - (w >> 1) + i * 8 + k * 2 - 1, y + j * 1.5 - 1 | 0, 4, 4); } }))); [...s].forEach((c, i) => GLYPH[c].forEach((row, j) => [...row].forEach((v, k) => { if (v === '1') { g.fillStyle = colour; g.fillRect(x - (w >> 1) + i * 8 + k * 2, y + j * 1.5 | 0, 2, 2); } }))); }
/**
 * o: { view: () => [W, H], ui, sound, heroes, foes, place (a backdrop), first ('us' | 'them'), food, calm, kneel: may Corvin use it,
 * says: { start, half, third, end }, conversations in the middle, each given the fight }
 */
export function fight(o) {
  const { ui, sound } = o, heroes = o.heroes.map((h, i) => ({ ...h, pics: person(h.id), i, next: 10 / h.speed * (o.first === 'them' ? 1.5 : 0.6) + i * 0.01 })), foes = o.foes.map((f, i) => ({ ...f, hp: f.max, i, foe: true, next: 10 / f.speed * (o.first === 'us' ? 2 : 1) + i * 0.013 }));
  const marks = [], wait = (s) => new Promise((r) => setTimeout(r, s * 1000)), alive = (l) => l.filter((q) => q.hp > 0); let t = 0, back, size = '', over = false, dark = 0, ring = null, aim = null, used = 0, seen = {}, shake = 0;
  const panel = ui.fight(), show = (now) => panel.rows(heroes.map((h) => ({ name: h.name, hp: h.hp, max: h.max, now: h === now })));
  const hit = (q, n, colour = '#fffaf0') => { q.hp = Math.max(0, q.hp - n); q.hurt = t; marks.push({ q, n, t, colour }); sound.blip(q.foe ? 190 : 130, 0.16, 0.12); if (!q.foe) show(); };
  const heal = (q, n) => { q.hp = Math.min(q.max, q.hp + n); marks.push({ q, n, t, colour: '#9af0a0' }); sound.chime(); show(); };
  const b = { heroes, foes, say: (who, ...l) => o.say(who, ...l), wait, dark: (k) => { dark = k; }, hit, heal, seen, kneel, get over() { return over; } };
  async function kneel() {
    const me = heroes.find((h) => h.id === 'corvin'); used++; panel.message('Kneel'); me.crown = true; dark = 0.55; await wait(0.5);
    // Three slow beats, a held breath, and one more
    for (let i = 0; i < 3; i++) { ring = t; me.up = true; sound.blip(98, 0.3, 0.5); await wait(0.62); } me.up = false; await wait(0.95); ring = t; me.up = true; sound.blip(65, 0.4, 0.9); if (!o.calm) shake = t; for (const f of alive(foes)) hit(f, Math.max(1, f.boss ? Math.round(f.max * 0.22) : Math.round(damage(me.attack, 5, f.defence))), '#ffd23f'); await wait(1.1); dark = 0; me.up = false; me.crown = o.worn; ring = null;
  }
  async function events() { const boss = foes.find((f) => f.boss) ?? foes[0]; for (const [k, at] of [['half', 0.5], ['third', 0.34]]) if (!seen[k] && o.says?.[k] && boss.hp <= boss.max * at) { seen[k] = true; if (boss.hp <= 0) boss.hp = 1; await o.says[k](b); } }
  async function turn(q) {
    q.guard = false;
    if (!q.foe) {
      show(q); q.ready = true; const list = alive(foes); let done = false;
      while (!done && !over) {
        const low = alive(heroes).some((h) => h.hp < h.max / 3) || heroes.some((h) => h.hp <= 0), can = ['Attack', ...(q.id === 'corvin' && o.kneel && low && !used ? ['Kneel'] : []), 'Guard', ...(Object.values(o.food).some((n) => n > 0) ? ['Food'] : [])], c = can[await panel.choose(q.name, can)];
        if (c === 'Attack') { let target = list[0]; if (list.length > 1) { const i = await panel.choose('Which one?', [...list.map((f) => f.name), 'Back'], (k) => { aim = list[k] ?? null; }); aim = null; if (i === list.length) continue; target = list[i]; } panel.message(''); q.ready = false; q.go = t; await wait(0.24); hit(target, damage(q.attack, 1, target.defence, 1.05 + Math.random() * 0.2)); target.slash = t; await wait(0.5); done = true; } else if (c === 'Guard') { q.guard = true; panel.message(`${q.name} waits and watches.`); await wait(0.6); done = true; } else if (c === 'Kneel') { q.ready = false; await kneel(); done = true; } else if (c === 'Food') {
          const have = Object.keys(o.food).filter((k) => o.food[k] > 0), i = await panel.choose('Food', [...have.map((k) => `${FOOD[k].name} (${o.food[k]})`), 'Back']); if (i === have.length) continue; const it = FOOD[have[i]], who = heroes.filter((h) => (it.wake ? h.hp <= 0 : h.hp > 0 && h.hp < h.max)); if (!who.length) { panel.message(it.wake ? 'Everybody’s awake.' : 'Nobody’s hungry.'); await wait(0.9); continue; }
          const j = await panel.choose('For whom?', [...who.map((h) => h.name), 'Back']); if (j === who.length) continue; o.food[have[i]]--; heal(who[j], it.wake ? Math.round(who[j].max / 3) : it.heal); await wait(0.6); done = true;
        }
      }
      q.ready = false;
    } else {
      const list = alive(heroes), target = list[Math.floor(Math.random() * list.length)]; q.go = t; await wait(0.3); hit(target, Math.max(1, Math.round(damage(q.attack, 1, target.defence, 0.9 + Math.random() * 0.2) * (target.guard ? 0.5 : 1)))); await wait(0.45);
    }
  }
  const done = (async () => {
    show(); await wait(0.5); if (o.says?.start) await o.says.start(b);
    while (!over && alive(foes).length && alive(heroes).length) { const q = [...alive(heroes), ...alive(foes)].sort((x, y) => x.next - y.next)[0]; await turn(q); q.next += 10 / q.speed; if (over) return null; await events(); }
    if (over) return null; const won = alive(heroes).length > 0; if (won && o.says?.end) await o.says.end(b); await wait(0.45);
    panel.close(); return { won, hp: Object.fromEntries(heroes.map((h) => [h.id, Math.max(won ? 1 : 0, h.hp)])), food: o.food, kneel: used };
  })();
  function draw(g, time) {
    t = time; const [W, H] = o.view(), floor = H - panel.height(), key = `${W}x${H}x${floor}`; if (key !== size) { size = key; back = backdrop(o.place ?? 'field', W, floor + 10); }
    const s = shake && t - shake < 0.5 ? Math.round(Math.sin(t * 60) * 3) : 0; g.fillStyle = INK; g.fillRect(0, 0, W, H); g.drawImage(back, 0, s); if (dark) { g.globalAlpha = dark; g.fillStyle = '#120a2a'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    const small = W < 260, k = small ? 0.62 : 1, pad = (x, y, r) => { g.globalAlpha = 0.3; g.fillStyle = '#14103a'; for (let j = -3; j <= 3; j++) { const q = Math.round(Math.sqrt(1 - (j / 3.5) ** 2) * r); g.fillRect(x - q, y + j, q * 2, 1); } g.globalAlpha = 1; };
    foes.forEach((f) => {
      const n = foes.length, img = picture(f.pic ?? f.id, k), row = n < 3 ? f.i : f.i % 3, col = n < 3 ? 0 : Math.floor(f.i / 3), room = floor * 0.36, x0 = W * (small ? 0.24 : f.boss && n === 1 ? 0.3 : 0.2 + (row % 2) * 0.13) + col * 60 * k, y = Math.round(floor - 12 - (n === 1 ? room * 0.35 : (n - 1 - row) * (room / Math.max(1, Math.min(3, n) - 1)))), gone = f.hp <= 0 ? Math.min(1, (t - f.hurt) / 0.6) : 0; if (gone === 1) return;
      const lunge = f.go && t - f.go < 0.36 ? Math.sin((t - f.go) / 0.36 * Math.PI) * 14 : 0, jolt = f.hurt && t - f.hurt < 0.3 ? Math.round(Math.sin(t * 50) * 2) : 0, breathe = Math.sin(t * 2.2 + f.i) > 0.3 ? 1 : 0, x = Math.round(x0 + lunge + jolt - img.width / 2); f.spot = [Math.round(x0), y - img.height]; g.globalAlpha = 1 - gone; pad(Math.round(x0), y - 2, Math.round(img.width * 0.42)); g.globalAlpha = 1 - gone; g.drawImage(img, x, y - img.height + breathe, img.width, img.height - breathe);
      if (f.hurt && t - f.hurt < 0.12) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(img, x, y - img.height); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1;
      if (f.slash && t - f.slash < 0.2) { g.fillStyle = '#ffffff'; const q = (t - f.slash) / 0.2; for (let i = 0; i < 26 * k; i++) g.fillRect(Math.round(x0 + 16 * k - i * 1.2), Math.round(y - img.height * 0.75 + i * 1.3), Math.max(1, Math.round((1 - q) * 4)), 2); }
      if (aim === f) { g.fillStyle = INK; const Y = y - img.height - 9 + (Math.sin(t * 8) > 0 ? 1 : 0); for (let i = 0; i < 6; i++) g.fillRect(Math.round(x0) - 7 + i, Y + i, 14 - i * 2, 2); g.fillStyle = '#ffd23f'; for (let i = 0; i < 5; i++) g.fillRect(Math.round(x0) - 5 + i, Y + i, 10 - i * 2, 1); }
    });
    heroes.forEach((h) => {
      const n = heroes.length, y = Math.round(floor - 8 - (n - 1 - h.i) * Math.min(25, floor * 0.42 / n)), x0 = Math.round(W * (small ? 0.74 : 0.74) + h.i * (small ? 6 : 13)), lunge = h.go && t - h.go < 0.5 ? Math.sin((t - h.go) / 0.5 * Math.PI) * 30 : h.ready ? 9 : 0, jolt = h.hurt && t - h.hurt < 0.3 ? Math.round(Math.sin(t * 50) * 2) : 0, x = Math.round(x0 - lunge + jolt); h.spot = [x0, y - 30]; pad(x, y - 1, 8);
      if (h.hp <= 0) { g.save(); g.translate(x + 14, y - 16); g.rotate(Math.PI / 2); g.drawImage(h.pics.side[0], 0, 0); g.restore(); return; }
      const img = h.up && h.pics.up ? h.pics.up : h.pics.side[lunge > 10 ? 1 + (Math.floor(t * 12) % 2) : 0], sink = h.hp < h.max / 3 ? 4 : 0; g.drawImage(img, 0, 0, 28, 29 - sink, x - 13, y - 27 + sink, 28, 29 - sink); if (h.crown || (o.worn && h.id === 'corvin')) g.drawImage(crown(), x - 8, y - 30 + sink); if (h.guard) { g.fillStyle = '#c4e2ff'; g.fillRect(x - 15, y - 22, 2, 16); g.fillRect(x - 16, y - 19, 1, 10); }
      if (ring && h.id === 'corvin' && t - ring < 0.9) { const r = (t - ring) * 260; g.globalAlpha = Math.max(0, 0.9 - (t - ring)); g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 14, r, r * 0.6, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    });
    for (const m of marks) { const q = t - m.t; if (q > 0.9 || !m.q.spot) continue; number(g, m.n, m.q.spot[0], Math.round(m.q.spot[1] - 4 - Math.sin(Math.min(1, q * 3) * Math.PI) * 9), m.colour); } while (marks.length && t - marks[0].t > 1) marks.shift();
  }
  return { draw, done, stop: () => { over = true; panel.close(); } };
}
