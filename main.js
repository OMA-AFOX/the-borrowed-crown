import { makeScene, portrait } from './scene.js';
const canvas = document.getElementById('stage'), box = document.getElementById('box'), root = document.body.style;
const scene = makeScene(canvas), calm = matchMedia('(prefers-reduced-motion: reduce)');
let speaker = null;

// Whole pixels only, so the art stays sharp on every screen
function fit() {
  const dpr = devicePixelRatio || 1, W = innerWidth * dpr, H = innerHeight * dpr, tall = innerHeight >= innerWidth;
  const s = Math.max(1, Math.floor(Math.min(W / (tall ? 190 : 380), H / 268))), px = s / dpr;
  const text = Math.round(Math.max(20, Math.min(34, px * 8.6))), panel = Math.round(Math.max(text * (innerWidth < 600 ? 6.3 : 5.3), px * 46));
  const w = Math.ceil(W / s), h = Math.ceil(H / s);
  scene.size(w, h, Math.round(panel / px) + 8 + (tall ? Math.round(h * 0.07) : 0));
  canvas.style.width = `${w * px}px`; canvas.style.height = `${h * px}px`;
  root.setProperty('--px', `${px}px`); root.setProperty('--text', text); root.setProperty('--box', `${panel}px`);
  const img = document.querySelector('h1 img'), size = () => { img.style.width = `${img.naturalWidth * px}px`; };
  img.complete && img.naturalWidth ? size() : 0; img.onload = size;
  root.setProperty('--logo', tall ? '13%' : `${Math.max(px * 9, (innerHeight - panel) * 0.075)}px`);
  scene.draw(1.6, speaker);
}
addEventListener('resize', fit); fit();
let last = 0;
requestAnimationFrame(function tick(now) { requestAnimationFrame(tick); if (calm.matches || now - last < 48) return; last = now; scene.draw(now / 1000, speaker); });

const NAMES = { tam: 'Tam', corvin: 'Corvin', ottoline: 'Dame Ottoline', mortimer: 'Mortimer', pim: 'Pim', juniper: 'Captain Juniper' };
const OPENING = [
  ['mortimer', 'We can’t open yet. The paint’s still wet on the stage.'],
  ['ottoline', 'I have performed on wetter.'],
  ['pim', 'Nobody knows their lines. I’d know. I haven’t written them.'],
  ['juniper', 'And someone has parked a wagon where I was going to land.'],
  ['corvin', 'I can’t go on. I’m meant to be a king, and I haven’t even got a crown.'],
  ['tam', 'There’s one at the bottom of the props box. Here. Now you’re a king.'],
  ['pim', 'That one … isn’t ours.'],
  ['corvin', 'I’m only borrowing it.'],
  [null, 'The Borrowed Crown is under construction. The curtain goes up when the paint’s dry.'],
];
const COMPANY = [
  ['tam', 'The understudy. He knows everyone’s part, and nobody has ever asked him to go on.'],
  ['corvin', 'Our star. He and Tam grew up together, and he still can’t sit still.'],
  ['ottoline', 'Our leading lady. Retired four times, each with a farewell tour.'],
  ['mortimer', 'Builds the sets and mends the wagon. Has never sat through a whole play.'],
  ['pim', 'Writes the plays and whispers the lines. Would rather you didn’t look at him.'],
  ['juniper', 'Has an airship. Says it’s only resting.'],
];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

function menu(focus = 0) {
  speaker = null;
  const item = (name, go) => el('li', {}, el('button', { type: 'button', textContent: name, onclick: go }));
  const list = el('ul', { className: 'menu' }, item('New game', () => talk(OPENING, 0)), item('Meet the company', () => talk(COMPANY, 1)));
  box.replaceChildren(list, el('p', { className: 'under', textContent: 'Under construction' }));
  const all = [...list.querySelectorAll('button')];
  list.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); all[(all.indexOf(document.activeElement) + d + all.length) % all.length].focus(); } };
  if (focus !== null) all[focus].focus({ preventScroll: true });
}
function talk(lines, from) {
  let i = -1, timer, full = '', shown = 0;
  const words = el('p', { ariaHidden: 'true' }), name = el('b'), pic = el('canvas', { width: 28, height: 28 }), live = el('span', { className: 'sr', ariaLive: 'polite' }), go = el('span', { className: 'go' });
  const panel = el('button', { type: 'button', className: 'talk' }, pic, el('span', { className: 'words' }, name, words, live), go);
  const finish = () => { clearInterval(timer); shown = full.length; words.textContent = full; speaker = null; };
  const next = () => {
    if (shown < full.length) return finish();
    if (++i >= lines.length) return menu(from);
    const [id, text] = lines[i]; full = text; shown = 0; speaker = id;
    name.textContent = id ? NAMES[id] : ''; pic.hidden = !id; go.textContent = i === lines.length - 1 ? 'Back' : 'Next';
    if (id) { const g = pic.getContext('2d'); g.clearRect(0, 0, 28, 28); g.drawImage(portrait(id), 0, 0); }
    live.textContent = `${id ? `${NAMES[id]}: ` : ''}${text}`; words.textContent = '';
    clearInterval(timer);
    if (calm.matches) finish(); else timer = setInterval(() => { shown++; words.textContent = full.slice(0, shown); if (shown >= full.length) finish(); }, 24);
  };
  panel.onclick = next;
  panel.onkeydown = (e) => { if (e.key === 'Escape') { finish(); menu(from); } };
  box.replaceChildren(panel); next(); panel.focus({ preventScroll: true });
}
menu(null);
