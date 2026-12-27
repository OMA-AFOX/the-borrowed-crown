// The windows you read and choose from. They're real page elements, so screen readers and any keyboard can use them.
import { COLOURS, frame } from '../window.js';
import { blip } from './sound.js';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

/** `faceOf(name)` gives a picture of whoever's speaking, if they have one */
export function makeUI(host, faceOf = () => null) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let px = 3, text = 26, colour = 'Blue', low = false, now = null;
  try { colour = localStorage.getItem('borrowed-crown-window') || colour; } catch {}
  if (!COLOURS[colour]) colour = 'Blue';
  const layer = el('div', { className: 'ui' }); host.append(layer);

  /** Puts the silver frame round a window, in whole art pixels. It's a canvas behind the words, so it's there from the very first moment */
  function dress(win) {
    const w = Math.ceil((win.getBoundingClientRect().width + 0.5) / px); win.style.width = `${w * px}px`; const h = Math.ceil(win.getBoundingClientRect().height / px); win.style.height = `${h * px}px`;
    const back = frame(w, h, colour); back.className = 'back'; win.querySelector(':scope > .back')?.remove(); win.prepend(back);
  }
  const open = (win, spot) => { win.classList.add('win', spot); layer.append(win); dress(win); return win; };
  const list = (options, start = 0) => new Promise((done) => {
    const ul = el('ul', { className: 'menu' }), all = options.map((o, i) => { const b = el('button', { type: 'button', textContent: o.name ?? o, onclick: () => (o.off ? blip(110, 0.12, 0.2) : done(i)) }); if (o.off) { b.classList.add('off'); b.ariaDisabled = 'true'; } ul.append(el('li', {}, b)); return b; });
    ul.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowUp: -1, s: 1, w: -1 }[e.key]; if (d) { e.preventDefault(); all[(all.indexOf(document.activeElement) + d + all.length) % all.length].focus(); blip(520); } };
    list.last = ul; setTimeout(() => all[options[start]?.off ? options.findIndex((o) => !o.off) : start].focus({ preventScroll: true }), 0);
  });

  // One speech window is kept for a whole conversation, so nothing blinks between one line and the next
  let talk = null;
  function speech(spot) {
    if (talk?.spot === spot && talk.win.isConnected) return talk;
    talk?.win.remove(); const who = el('b', { ariaHidden: 'true' }), typed = el('span'), rest = el('span', { className: 'rest' }), words = el('p', { ariaHidden: 'true' }, typed, rest), live = el('span', { className: 'sr', role: 'status' }), more = el('i', { ariaHidden: 'true' }), page = el('button', { type: 'button', className: 'talk' }, who, words, more);
    talk = { spot, who, typed, rest, live, more, page, win: open(el('div', { className: 'speech' }, page, live), spot) }; return talk;
  }
  /** An option can be { name, off: true }: it's there to be seen, and it can't be picked */
  /** One page of talk. Resolves when the player moves on. `options` turns it into a question and gives back which was picked */
  function say(name, line, options) {
    return new Promise((done) => {
      const { who, typed, rest, live, more, page, win } = speech(low ? 'low' : 'high'); let shown = 0, timer; const pitch = 300 + ([...(name ?? 'x')].reduce((s, c) => s + c.charCodeAt(0), 0) % 9) * 34;
      // The whole line is laid out from the start and only uncovered, so words never jump to the next row half way through
      const show = (n) => { shown = n; typed.textContent = line.slice(0, n); rest.textContent = line.slice(n); };
      const pic = faceOf(name); win.querySelector(':scope > .face')?.remove(); if (pic) { pic.ariaHidden = 'true'; page.before(pic); } win.classList.toggle('faced', !!pic); who.textContent = name ?? ''; who.hidden = !name; live.textContent = `${name ? `${name}: ` : ''}${line}`; more.hidden = !!options; page.classList.remove('done'); show(0);
      // A long line gets a taller window, so nothing's ever cut off
      const tall = win.dataset.tall; win.style.height = ''; const over = page.scrollHeight - page.clientHeight; if (over > 1) win.style.height = `${win.getBoundingClientRect().height + over}px`; win.dataset.tall = over > 1 ? over : ''; if (win.dataset.tall !== (tall ?? '') || over > 1) dress(win); else win.style.height = `${win.querySelector(':scope > .back').height * px}px`;
      // If nobody says anything else straight away, the window goes
      const close = (v) => { clearInterval(timer); now = null; done(v); setTimeout(() => { if (!now && talk?.win === win) { win.remove(); talk = null; } }, 0); };
      const full = () => { clearInterval(timer); show(line.length); page.classList.add('done'); if (options) { const wait = list(options), box = open(el('div', { className: 'choice' }, list.last), low ? 'above' : 'under'), at = win.getBoundingClientRect(); box.style[low ? 'bottom' : 'top'] = `${(low ? innerHeight - at.top : at.bottom) + px * 3}px`; wait.then((i) => { box.remove(); close(i); }); } };
      const press = () => { if (shown < line.length) full(); else if (!options) close(); };
      page.onclick = press; now = { press };
      if (calm.matches) full(); else timer = setInterval(() => { show(shown + 1); if (shown % 3 === 1 && name && /\w/.test(line[shown - 1] ?? '')) blip(pitch, 0.03); if (shown >= line.length) full(); }, 22);
      page.focus({ preventScroll: true });
    });
  }
  /** A list to choose from in the middle of the screen, with some words above it */
  async function menu(title, options, start) {
    const wait = list(options, start), win = open(el('div', { className: 'book' }, el('h2', { textContent: title }), list.last), 'middle'), esc = new Promise((r) => { win.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); r(-1); } }; });
    const i = await Promise.race([wait, esc]); win.remove(); return i;
  }
  /** Something to read, with a button to close it */
  const read = (title, rows) => new Promise((done) => {
    const ok = el('button', { type: 'button', textContent: 'Back', onclick: () => { win.remove(); done(); } }), win = el('div', { className: 'book' }, el('h2', { textContent: title }), el('ul', { className: 'todo' }, ...rows.map((r) => el('li', { className: r.done ? 'done' : '', textContent: r.plain ? r.text : `${r.done ? '✓' : '·'} ${r.text}` }))), el('ul', { className: 'menu' }, el('li', {}, ok)));
    open(win, 'middle'); win.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); ok.click(); } }; ok.focus({ preventScroll: true });
  });
  /** The name of a place, shown for a moment */
  function title(name) { const win = open(el('div', { className: 'place', textContent: name, role: 'status' }), 'high'); setTimeout(() => win.classList.add('gone'), 1700); setTimeout(() => win.remove(), 2300); }
  /** What to do next, in the corner for a few seconds */
  let goalAt = null; function goal(line) { layer.querySelector('.goal')?.remove(); clearTimeout(goalAt); if (!line) return; const win = open(el('div', { className: 'goal', role: 'status' }, el('em', { textContent: 'Next' }), ` ${line}`), 'corner'); goalAt = setTimeout(() => { win.classList.add('gone'); setTimeout(() => win.remove(), 600); }, 7000); }
  /** One line alone in the middle of a dark screen. It waits to be pressed, or a few seconds */
  const card = (line) => new Promise((done) => { const win = el('button', { type: 'button', className: 'card', textContent: line }), end = () => { clearTimeout(timer); now = null; win.classList.add('gone'); setTimeout(() => { win.remove(); done(); }, 420); }, timer = setTimeout(end, 2200 + line.length * 52); layer.append(win); win.onclick = end; now = { press: end }; win.focus({ preventScroll: true }); });
  /** The windows of a fight: what to do on the left and how everyone is on the right */
  function fight() {
    const left = open(el('div', { className: 'orders' }), 'low'), right = open(el('div', { className: 'health' }), 'low'); let given = [];
    const fill = (win, ...kids) => { [...win.children].forEach((c) => c.className !== 'back' && c.remove()); win.append(...kids); };
    return {
      rows(list) { given = list; fill(right, el('table', { ariaLabel: 'The company' }, el('tbody', {}, ...list.map((r) => el('tr', { className: `${r.now ? 'now' : ''} ${r.hp <= 0 ? 'out' : r.hp < r.max / 3 ? 'weak' : ''}` }, el('td', { textContent: r.name }), el('td', { textContent: r.hp }), el('td', { textContent: r.max })))))); },
      choose(title, options, aim) { return new Promise((done) => { const wait = list(options); fill(left, el('h2', { textContent: title }), list.last); list.last.classList.toggle('two', options.length > 4); if (aim) { const all = [...list.last.querySelectorAll('button')]; all.forEach((b, i) => { b.onfocus = () => aim(i); b.onmouseenter = () => aim(i); }); aim(0); } wait.then((i) => { fill(left); done(i); }); }); },
      message(line) { fill(left, el('p', { textContent: line, role: 'status' })); }, height: () => Math.round(right.getBoundingClientRect().height / px) + 4, close() { left.remove(); right.remove(); now = null; }, given: () => given,
    };
  }
  return {
    layer, dress, goal, say, menu, read, title, card, fight, get busy() { return !!layer.querySelector('.speech, .book, .choice, .orders, .card, .bigmenu, .sheet'); }, press: () => now?.press(), set low(v) { low = v; },
    size(p, t) { px = p; text = t; layer.style.setProperty('--px', `${p}px`); layer.style.setProperty('--text', t); layer.querySelectorAll('.win').forEach((w) => { w.style.width = w.style.height = ''; dress(w); }); },
    get colour() { return colour; }, nextColour() { const all = Object.keys(COLOURS); colour = all[(all.indexOf(colour) + 1) % all.length]; try { localStorage.setItem('borrowed-crown-window', colour); } catch {} return colour; },
    remove: () => layer.remove(),
  };
}
