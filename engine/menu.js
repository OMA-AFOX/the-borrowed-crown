// The big menu, in the style of Final Fantasy: the company down one side with their faces and numbers, and what you can do down the other.
import { face } from '../art/faces.js';
import { person } from '../sprites.js';
import { FOOD, sheet, party, needs } from '../battle/people.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k !== null && k !== undefined)); return e; };
const FULL = { ottoline: 'Dame Ottoline', juniper: 'Captain Juniper' };
/** Written by Pim, for the Company Book. Ottoline's been over it */
const WHO = {
  tam: ['The understudy', 'Stands in the wings with the book, and whispers the lines. Nobody’s ever asked if he’d like a part. He says that he doesn’t mind.', '(He minds. — O.)'],
  corvin: ['The star', 'Grew up with Tam. Can’t sit still, can’t be quiet, and can’t be cross with anybody for longer than a minute.', '(Marvellous diction. — O.)'],
  ottoline: ['The leading lady', 'Has retired four times, each with a farewell tour.', '(FIVE times, darling. — O.)'],
  mortimer: ['Sets and wheels', 'Builds everything and mends everything. Has never once sat through a whole play.', '(He cries at the ending. He listens from underneath. — O.)'],
  pim: ['Writes the plays', 'That’s me. I’d rather not say.', '(He’s terribly good. — O.)'],
  juniper: ['The captain', 'Has an airship, and won’t fly it. She hasn’t told us why.', '(I asked. She changed the subject. — O.)'],
  hesper: ['The Keeper', 'Lived in a house where nobody spoke. Counts her words on her fingers.', '(She laughed on Tuesday. I’ve written down the time. — O.)'],
};
const KEEP = { ju: ['juniper', 'An end of rope'], mo: ['mortimer', 'A folded plan, with a gate on the back'], ot: ['ottoline', 'A child’s glove'], pi: ['pim', 'A Keeper’s pen'], he: ['hesper', 'A bell with no tongue'], ta: ['tam', 'The lantern'] };
/** The old story, piece by piece. The number is the flag: morrow1 and so on */
const OLD = ['A king with no head, cut into a wall under the water.', 'A song about a man who walks from village to village.', 'He walked to every village himself.', 'A statue that nobody can name.', 'A child’s bed, still made.', 'The game she used to play: well, goose, door, goose.', 'A kite. He made it for her.', 'He saved everybody’s child but his own.', 'He put the grief in a crown, so that he could go on working.', 'He began taking it from people who hadn’t asked.', 'He was offered a way to stop. He asked for more time.'];
const clock = (s = 0) => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;
const bar = (n, max, kind = '') => { const b = el('span', { className: `bar ${kind}` }, el('i')); b.firstChild.style.width = `${Math.max(0, Math.min(100, n / max * 100))}%`; return b; };

/** o: { ui, flags, place, todo, sound, options() (rows for Settings: { name, go }), me, name (who you are, when you're only one person) } Gives back 'quit' or nothing */
export function openMenu(o) {
  const { ui, flags: f, sound } = o, alone = !!o.alone, ids = alone ? [o.alone.id] : party(f), pics = (id) => (id === 'tam' || alone ? o.me.pics : person(id)), crowned = (id) => id === 'corvin' && !!f.crowned && !alone;
  return new Promise((done) => {
    const root = el('div', { className: 'bigmenu', tabIndex: -1, role: 'dialog', ariaLabel: 'The Company Book' }), wins = {}, page = (...w) => { root.replaceChildren(...w); for (const x of w) { x.style.width = x.style.height = ''; } const at = w.map((x) => x.getBoundingClientRect()); w.forEach((x, i) => { x.style.width = `${at[i].width}px`; x.style.height = `${at[i].height}px`; }); for (const x of w) ui.dress(x); root.focus({ preventScroll: true }); };
    const win = (name, ...kids) => (wins[name] = el('div', { className: `win pane ${name}` }, ...kids));
    let back = () => close(), at = 0; const close = (v) => { root.remove(); done(v); };
    /** A column of things to pick, moved through with the arrows, WASD or a mouse */
    const choices = (rows, start = 0, cls = 'menu') => { const ul = el('ul', { className: cls }); const all = rows.map((r) => { const b = el('button', { type: 'button', onclick: () => (r.off ? sound.blip(110, 0.12, 0.2) : r.go()) }, ...(typeof r.name === 'string' ? [r.name] : [r.name])); if (r.off) { b.classList.add('off'); b.ariaDisabled = 'true'; } b.onfocus = () => r.look?.(); ul.append(el('li', {}, b)); return b; }); setTimeout(() => all[Math.min(start, all.length - 1)]?.focus({ preventScroll: true }), 0); return ul; };
    root.onkeydown = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); sound.blip(300, 0.05, 0.08); return back(); }
      const k = { ArrowDown: [0, 1], s: [0, 1], ArrowUp: [0, -1], w: [0, -1], ArrowRight: [1, 0], d: [1, 0], ArrowLeft: [-1, 0], a: [-1, 0] }[e.key]; if (!k) return; e.preventDefault(); if (k[0] && root.turn) return root.turn(k[0]);
      const all = [...((document.activeElement === root ? null : document.activeElement?.closest?.('ul')) ?? root).querySelectorAll('button')], now = document.activeElement, i = all.indexOf(now); if (!all.length) return; if (i < 0) return all[0].focus();
      const q = now.getBoundingClientRect(), mid = (r) => [r.left + r.width / 2, r.top + r.height / 2], [x, y] = mid(q); let best = null, near = 1e9;
      for (const b of all) { if (b === now) continue; const [bx, by] = mid(b.getBoundingClientRect()), along = (bx - x) * k[0] + (by - y) * k[1], off = Math.abs((bx - x) * k[1]) + Math.abs((by - y) * k[0]); if (along > 4 && along + off * 3 < near) { near = along + off * 3; best = b; } } best ??= k[1] ? all[k[1] > 0 ? 0 : all.length - 1] : null; if (best && best !== now) { best.focus(); best.scrollIntoView({ block: 'nearest' }); sound.blip(520, 0.05, 0.08); }
    };

    /** One of the company, as a row: the face, the name, the level and the health */
    const row = (id) => {
      const h = sheet(f, id); return el('span', { className: `who ${h.hp <= 0 ? 'out' : h.hp < h.max / 3 ? 'weak' : ''}` }, face(pics(id), { crowned: crowned(id) }), el('span', { className: 'facts' }, el('b', { textContent: FULL[id] ?? h.name }), el('span', { className: 'line' }, el('em', { textContent: 'Level' }), ` ${f.level ?? 1}`), el('span', { className: 'line' }, el('em', { textContent: 'Health' }), ` ${h.hp}`, el('small', { textContent: ` / ${h.max}` })), bar(h.hp, h.max)));
    };
    const plain = () => el('span', { className: 'who' }, face(o.me.pics), el('span', { className: 'facts' }, el('b', { textContent: o.alone.name }), el('span', { className: 'line', textContent: o.alone.text })));
    const size = ids.length > 6 ? 'many' : ids.length > 4 ? 'many six' : ''; const people = (go, off) => { const ul = choices(ids.map((id) => ({ name: alone ? plain() : row(id), go: () => go(id), off: off?.(id) })), 0, 'crew'); if (size) ul.classList.add(...size.split(' ')); return ul; };
    const still = () => { const ul = el('ul', { className: `crew ${size}` }, ...ids.map((id) => el('li', {}, alone ? plain() : row(id)))); return ul; };
    const facts = () => win('facts', el('p', {}, el('em', { textContent: 'Time' }), el('span', { textContent: clock(f.time) })), alone ? null : el('p', {}, el('em', { textContent: 'Coins' }), el('span', { textContent: f.coins ?? 0 })));
    const next = () => { const t = o.todo().find((q) => !q.done); return win('next', el('em', { textContent: o.place || 'On the road' }), el('p', { textContent: t ? t.text : 'Nothing at the moment. Have a look round.' })); };
    const orders = () => [{ name: 'Food', go: food, off: alone }, { name: 'Status', go: () => pick(), off: alone }, ...(o.company?.length > 4 ? [{ name: 'Company', go: () => waits() }] : []), { name: 'To do', go: todo }, { name: 'Keepsakes', go: keep, off: alone }, { name: 'Settings', go: settings }, { name: 'Title screen', go: leave }, { name: 'Close', go: () => close() }].map((r, i) => ({ ...r, go: () => { at = i; r.go(); } }));
    function home() { root.turn = null; back = () => close(); page(win('crew-pane', still()), win('orders-pane', choices(orders(), at)), facts(), next()); }
    /** Back to the first page, from any other */
    const sub = (title, ...kids) => { back = home; return win('wide', el('h2', { textContent: title }), ...kids); };
    const out = (start) => choices([{ name: 'Back', go: () => back() }], start);

    /** Four go on, and one waits in the wings */
    function waits() { back = home; const now = o.company.includes(f.waits) ? f.waits : o.company.at(-1); page(win('crew-pane', people((id) => { f.waits = id; sound.chime(); waits(); }, (id) => !o.company.includes(id))), win('orders-pane', el('p', { className: 'hint', textContent: 'Who waits in the wings?' }), choices([{ name: 'Back', go: () => back() }], -1)), win('facts', el('p', { className: 'hint', textContent: `${sheet(f, now).name} is waiting.` })), win('next', el('p', { textContent: 'Four of you go on. If anybody falls down, whoever’s in the wings steps in for them.' }))); root.querySelectorAll('.crew button')[ids.indexOf(now)]?.classList.add('waits'); setTimeout(() => root.querySelectorAll('.crew button')[ids.indexOf(now)]?.focus({ preventScroll: true }), 5); }
    function pick() { back = home; const o2 = win('orders-pane', el('p', { className: 'hint', textContent: 'Whose?' })); page(win('crew-pane', people(status)), o2, facts(), next()); }
    function status(id) {
      const h = sheet(f, id), lv = f.level ?? 1, xp = f.xp ?? 0, need = needs(lv), [job, line, note] = WHO[id] ?? ['', '', ''], mine = Object.entries(KEEP).find(([k, v]) => v[0] === id && f[`ch_${k}`])?.[1][1], bonus = f.gear?.[id] ?? 0;
      const stat = (name, v, extra) => el('tr', {}, el('th', { textContent: name }), el('td', { textContent: v }), el('td', { textContent: extra ?? '' })), i = ids.indexOf(id), turn = (d) => { sound.blip(520, 0.05, 0.08); status(ids[(i + d + ids.length) % ids.length]); };
      back = home; root.turn = ids.length > 1 ? turn : null;
      page(win('wide status', el('div', { className: 'top' }, face(pics(id), { size: 2, crowned: crowned(id) }), el('div', { className: 'facts' }, el('b', { textContent: FULL[id] ?? h.name }), el('em', { textContent: job }), el('span', { className: 'line' }, el('em', { textContent: 'Level' }), ` ${lv}`), el('span', { className: 'line' }, el('em', { textContent: 'Health' }), ` ${h.hp}`, el('small', { textContent: ` / ${h.max}` })), bar(h.hp, h.max), el('span', { className: 'line' }, el('em', { textContent: 'Next level' }), ` ${Math.max(0, need - xp)} to go`), bar(xp, need, 'xp'))),
        el('div', { className: 'under' }, el('table', {}, el('tbody', {}, stat('Attack', h.attack, bonus ? `${bonus} from gear` : ''), stat('Defence', h.defence), stat('Speed', Math.round(h.speed)), ...(mine ? [stat('Carries', mine)] : []))), el('div', { className: 'about' }, el('p', { textContent: line }), el('p', { className: 'note', textContent: note }))),
        choices([...(ids.length > 1 ? [{ name: 'Next', go: () => turn(1) }] : []), { name: 'Back', go: () => back() }], 0, 'menu flat')));
      for (const c of wins['wide status'].querySelectorAll('table td:only-of-type')) c.colSpan = 2;
    }
    function food(start = 0) {
      root.turn = null; back = home; const have = Object.keys(f.bag ?? {}).filter((k) => f.bag[k] > 0 && FOOD[k]), say = el('p', { className: 'hint', textContent: have.length ? '' : 'Nothing but crumbs.' });
      const list = choices([...have.map((k, i) => ({ name: el('span', { className: 'item' }, FOOD[k].name, el('small', { textContent: f.bag[k] })), look: () => { say.textContent = FOOD[k].text; }, go: () => eat(k, i) })), { name: 'Back', look: () => { if (have.length) say.textContent = ''; }, go: () => back() }], start);
      page(win('crew-pane', still()), win('orders-pane', list), win('facts', say), next());
    }
    function eat(k, i) {
      const it = FOOD[k], can = (id) => { const h = sheet(f, id); return it.wake ? h.hp <= 0 : h.hp > 0 && h.hp < h.max; }; back = () => food(i);
      page(win('crew-pane', people((id) => { const h = sheet(f, id); f.hp ??= {}; f.hp[id] = Math.min(h.max, it.wake ? Math.round(h.max / 3) : h.hp + it.heal); f.bag[k]--; sound.chime(); f.bag[k] > 0 && ids.some(can) ? eat(k, i) : food(i); }, (id) => !can(id))), win('orders-pane', el('p', { className: 'hint', textContent: `${it.name}, ${f.bag[k]} left` }), el('p', { className: 'hint', textContent: ids.some(can) ? 'For whom?' : 'Nobody needs that at the moment.' }), ...(ids.some(can) ? [] : [choices([{ name: 'Back', go: () => back() }])])), win('facts', el('p', { className: 'hint', textContent: it.text })), next());
      if (ids.some(can)) setTimeout(() => root.querySelectorAll('.crew button')[ids.findIndex(can)]?.focus({ preventScroll: true }), 5);
    }
    function todo() { page(sub('To do', el('ul', { className: 'todo' }, ...o.todo().map((t) => el('li', { className: t.done ? 'done' : '', textContent: `${t.done ? '✓' : '·'} ${t.text}` }))), out())); }
    function keep() {
      const mine = Object.entries(KEEP).filter(([k]) => f[`ch_${k}`]).map(([, [id, text]]) => `${FULL[id] ?? sheet(f, id).name}: ${text}`), old = OLD.filter((_, i) => f[`morrow${i + 1}`]), clothes = f.costumes ?? [], part = (t, rows) => (rows.length ? [el('h3', { textContent: t }), el('ul', { className: 'todo' }, ...rows.map((r) => el('li', { textContent: `· ${r}` })))] : []);
      page(sub('Keepsakes', ...(mine.length + old.length + clothes.length ? [...part('What everyone carries', mine), ...part(`An old story, ${old.length} of 12`, old), ...part('Costumes', clothes)] : [el('p', { className: 'hint', textContent: 'Nothing yet. It’s a big world, and people leave things in it.' })]), out()));
    }
    function settings(start = 0) { page(sub('Settings', choices([...o.options().map((r, i) => ({ name: r.name, go: () => { r.go(); settings(i); } })), { name: 'Back', go: () => back() }], start), el('table', { className: 'keys' }, el('tbody', {}, ...[['Move', 'WASD or arrows'], ['Talk, choose', 'J, Space or Enter'], ['Run', 'Hold K, Space or Shift'], ['Go back', 'K or Escape'], ['This menu', 'I or Escape']].map(([a, b]) => el('tr', {}, el('th', { textContent: a }), el('td', { textContent: b }))))))); }
    function leave() { page(sub('Back to the title screen?', el('p', { className: 'hint', textContent: 'Your game’s saved.' }), choices([{ name: 'No, stay', go: () => back() }, { name: 'Yes', go: () => close('quit') }]))); }
    ui.layer.append(root); home();
  });
}
