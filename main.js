import { makeScene } from './scene.js';
import { QUILL, bake } from './sprites.js';
import { COLOURS, frame } from './window.js';
const canvas = document.getElementById('stage'), box = document.getElementById('box'), root = document.body.style;
const scene = makeScene(canvas), calm = matchMedia('(prefers-reduced-motion: reduce)');
let speaker = null, talking = false, px = 3, text = 26;

let colour = 'Blue';
try { colour = localStorage.getItem('borrowed-crown-window') || colour; } catch {}
if (!COLOURS[colour]) colour = 'Blue';
document.body.style.setProperty('--quill', `url(${bake(QUILL, { w: '#fffaf0', W: '#b7bbd2', y: '#ffd23f' }, [], 22, 10).toDataURL()})`);

/** Sizes the window in whole art pixels and draws its frame */
function dress() {
  const wide = Math.floor(innerWidth / px) - 8, small = innerWidth < 600;
  const w = Math.min(wide, talking ? Math.max(280, Math.ceil((text * 26) / px)) : Math.ceil((text * 11.5) / px)), h = Math.ceil((text * (talking ? (small ? 6.3 : 5) : 7.9)) / px);
  Object.assign(box.style, { width: `${w * px}px`, height: `${h * px}px`, backgroundImage: `url(${frame(w, h, colour).toDataURL()})` });
  document.body.classList.toggle('talking', talking);
  return h;
}

// Whole pixels only, so the art stays sharp on every screen
function fit() {
  const dpr = devicePixelRatio || 1, W = innerWidth * dpr, H = innerHeight * dpr, tall = innerHeight >= innerWidth;
  const s = Math.max(1, Math.floor(Math.min(W / (tall ? 190 : 380), H / 268)));
  px = s / dpr; text = Math.round(Math.max(20, Math.min(34, px * 8.6)));
  const panel = text * 7.9;
  const w = Math.ceil(W / s), h = Math.ceil(H / s);
  scene.size(w, h, Math.round(panel / px) + 8 + (tall ? Math.round(h * 0.07) : 0));
  canvas.style.width = `${w * px}px`; canvas.style.height = `${h * px}px`;
  root.setProperty('--px', `${px}px`); root.setProperty('--text', text);
  const img = document.querySelector('h1 img'), size = () => { img.style.width = `${img.naturalWidth * px}px`; };
  img.complete && img.naturalWidth ? size() : 0; img.onload = size;
  root.setProperty('--logo', tall ? '13%' : `${Math.max(px * 9, (innerHeight - panel) * 0.075)}px`);
  dress(); scene.draw(1.6, speaker, true);
}
let playing = false;
addEventListener('resize', () => playing || fit()); fit();
const still = () => { if (calm.matches) scene.draw(1.6, speaker, true); };
let last = 0;
requestAnimationFrame(function tick(now) { requestAnimationFrame(tick); if (playing || calm.matches || now - last < 48) return; last = now; scene.draw(now / 1000, speaker); });

const NAMES = { tam: 'Tam', corvin: 'Corvin', ottoline: 'Dame Ottoline', mortimer: 'Mortimer', pim: 'Pim', juniper: 'Captain Juniper' };
const COMPANY = [
  ['tam', 'The understudy. He knows everyone’s part, and nobody has ever asked him to go on.'],
  ['corvin', 'Our star. He and Tam grew up together, and he still can’t sit still.'],
  ['ottoline', 'Our leading lady. Retired four times, each with a farewell tour.'],
  ['mortimer', 'Builds the sets and mends the wagon. Has never sat through a whole play.'],
  ['pim', 'Writes the plays and whispers the lines. Would rather you didn’t look at him.'],
  ['juniper', 'Has an airship. Says it’s only resting.'],
];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

/** Visitors get the demo. The whole game so far is at the same address with ?full on the end, until it's ready for everybody */
const FULL = new URLSearchParams(location.search).has('full'), SAVE = FULL ? 'borrowed-crown-save' : 'borrowed-crown-demo', saved = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } };
/** Into the game itself. Nothing about it is loaded until somebody asks. `from` is where to start, or nothing to carry on */
async function visit(from, button) {
  button ??= document.activeElement?.closest?.('#box button'); if (button) button.textContent = 'One moment …';
  try { await begin(from); } catch (e) { console.error(e); playing = false; document.body.classList.remove('playing'); choose('Sorry, the game didn’t load. Check your connection, and try again.', [el('button', { type: 'button', textContent: 'Try again', onclick: () => location.reload() }), el('button', { type: 'button', textContent: 'Back', onclick: () => menu(0) })]); }
}
async function begin(from) {
  const [{ play }, { default: world, DEMO, FIRST }] = await Promise.all([import('./engine/game.js'), import('./world/index.js')]);
  if (from === 'start') from = { ...FIRST, flags: {} };
  playing = true; document.body.classList.add('playing'); canvas.setAttribute('aria-label', 'Fox Fables: The Borrowed Crown, seen from above');
  const game = await play({ canvas, world, from, demo: FULL ? null : { ...DEMO }, leave: () => { playing = false; document.body.classList.remove('playing'); fit(); menu(0); } });
  if (location.hash === '#test') globalThis.game = game;
}
function menu(focus = 0) {
  speaker = null; talking = false; document.body.classList.remove('choosing'); scene.crown('float'); dress();
  const item = (name, go) => el('li', {}, el('button', { type: 'button', textContent: name, onclick: go }));
  const paint = item(`Window: ${colour}`, (e) => {
    const names = Object.keys(COLOURS); colour = names[(names.indexOf(colour) + 1) % names.length]; e.target.textContent = `Window: ${colour}`; dress();
    try { localStorage.setItem('borrowed-crown-window', colour); } catch {}
  });
  const start = saved() ? [item('Continue', (e) => visit(null, e.target)), item(FULL ? 'New game' : 'Start again', () => ask('This starts from the beginning. Your saved game will go.', () => fresh()))] : [item(FULL ? 'New game' : 'Play the demo', () => fresh())];
  const list = el('ul', { className: 'menu' }, ...start, ...(FULL ? [item('Chapters', chapters)] : []), item('Meet the company', () => talk(COMPANY, 0)), paint);
  box.replaceChildren(list, el('p', { className: 'under', textContent: FULL ? 'The whole game so far' : 'A demo, with more to come' }));
  const all = [...list.querySelectorAll('button')];
  list.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowUp: -1, s: 1, w: -1 }[e.key]; if (e.key === 'j') document.activeElement.click(); if (d) { e.preventDefault(); all[(all.indexOf(document.activeElement) + d + all.length) % all.length].focus(); } };
  if (focus !== null) all[focus].focus({ preventScroll: true });
  still();
}
const fresh = () => visit('start');
/** A question with a yes and a no */
function ask(line, yes) { const go = el('button', { type: 'button', textContent: 'Yes, start again', onclick: yes }), no = el('button', { type: 'button', textContent: 'No', onclick: () => menu(1) }); choose(line, [no, go]); }
function choose(title, buttons) { talking = true; dress(); const list = el('ul', { className: 'menu long' }, ...buttons.map((b) => el('li', {}, b))); box.replaceChildren(el('h2', { textContent: title }), list); list.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1, s: 1, w: -1 }[e.key]; if (e.key === 'j') document.activeElement.click(); if (d) { e.preventDefault(); buttons[(buttons.indexOf(document.activeElement) + d + buttons.length) % buttons.length].focus(); } if (e.key === 'Escape') menu(0); }; document.body.classList.add('choosing'); box.style.backgroundImage = ''; const r = box.getBoundingClientRect(), w = Math.ceil(r.width / px), h = Math.ceil(r.height / px); box.style.backgroundImage = `url(${frame(w, h, colour).toDataURL()})`; buttons[0].focus({ preventScroll: true }); }
async function chapters() { const { CHAPTERS } = await import('./world/index.js'), back = () => el('button', { type: 'button', textContent: 'Back', onclick: () => menu(0) }); choose('Start from any finished chapter. Your saved game moves there too.', [...CHAPTERS.map((a) => el('button', { type: 'button', textContent: a.act, onclick: () => choose(a.act, [...a.list.map((c) => el('button', { type: 'button', textContent: c.name, onclick: (e) => visit(c, e.target) })), el('button', { type: 'button', textContent: 'Back', onclick: chapters })]) })), back()]); }
function talk(lines, from) {
  let i = -1, timer, full = '', shown = 0;
  const typed = el('span'), rest = el('span', { className: 'rest' }), words = el('p', { ariaHidden: 'true' }, typed, rest), name = el('b', { ariaHidden: 'true' }), live = el('span', { className: 'sr', ariaLive: 'polite' }), go = el('i', { ariaHidden: 'true' });
  const panel = el('button', { type: 'button', className: 'talk' }, name, words, live, go);
  const show = (n) => { shown = n; typed.textContent = full.slice(0, n); rest.textContent = full.slice(n); };
  const finish = () => { clearInterval(timer); show(full.length); panel.classList.add('done'); };
  const next = () => {
    if (shown < full.length) return finish();
    if (++i >= lines.length) return menu(from);
    const [id, line, cue] = lines[i]; full = line; shown = 0; speaker = id;
    if (cue) scene.crown(cue);
    name.textContent = id ? NAMES[id] : ''; name.hidden = !id; panel.classList.remove('done');
    live.textContent = `${id ? `${NAMES[id]}: ` : ''}${line}`; show(0);
    clearInterval(timer); still();
    if (calm.matches) finish(); else timer = setInterval(() => { show(shown + 1); if (shown >= full.length) finish(); }, 24);
  };
  panel.onclick = next;
  panel.onkeydown = (e) => { if (e.key === 'Escape') { finish(); menu(from); } };
  talking = true; dress(); box.replaceChildren(panel); next(); panel.focus({ preventScroll: true });
}
menu(null);
