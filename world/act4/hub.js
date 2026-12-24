// Act 4: where everything is, what's open, and what happens after each chapter. ch_ju, ch_mo, ch_ot, ch_pi and ch_he are the chapters that are done.
import { once } from '../../engine/kit.js';
export const CHAPTERS = { ju: 'Skerry Loft', mo: 'Brack', ot: 'Fort Marguerite', pi: 'the Archive', he: 'the Stillhouse' };
export const count = (f) => Object.keys(CHAPTERS).filter((k) => f[`ch_${k}`]).length;
/** Enemies in Act 4 get stronger with every chapter you've finished */
export const level = (f) => 19 + Math.round(count(f) * 1.4);
/** The chapters that have been built so far, and where you come down */
const LAND = {
  skerry: { to: 'skerry', x: 9, y: 39, face: 'back' },
  brack: { to: 'brack', x: 14, y: 42, face: 'right' },
  fort: { to: 'fort', x: 13, y: 47.4, face: 'right' },
  archive: { to: 'archive', x: 11, y: 35, face: 'right' },
  stillhouse: { to: 'still4', x: 30, y: 46, face: 'back' },
  harrowmere: { to: 'harrow', x: 12, y: 38, face: 'right', when: (f) => count(f) === 5, why: 'Tam doesn’t want to' },
  osier: { to: 'osier4', x: 9.6, y: 36.6, face: 'right', when: (f) => count(f) >= 3, why: 'It’s gone silent' },
  tolley: { to: 'tolley4', x: 65, y: 36, face: 'left', when: (f) => count(f) < 2, why: 'It’s gone silent' },
  wending: { to: 'wending4', x: 29, y: 42, face: 'back' },
  vell: { to: 'vell', x: 12, y: 46, face: 'right' },
  hermit: { to: 'hermit', x: 10, y: 19.4, face: 'right' }, pettigrews: { to: 'pettigrews', x: 10, y: 19.4, face: 'right' }, quiet: { to: 'quiet', x: 10, y: 27, face: 'right' }, field: { to: 'field', x: 11, y: 24, face: 'right' },
};
/** Places that aren't in anybody's atlas */
const EXTRA = (f) => [{ id: 'vell', name: 'Vell', x: 178, y: 119, pic: 'vell', when: () => f.ch_ta }, { id: 'hermit', name: 'A very small island', x: 24, y: 175, pic: 'hut' }, { id: 'quiet', name: 'A quiet village', x: 164, y: 177, pic: 'village' }, { id: 'pettigrews', name: 'A beach, with a curtain', x: 300, y: 169, pic: 'hut' }, { id: 'field', name: 'An empty field', x: 58, y: 73, pic: 'heather', secret: true, when: () => count(f) >= 2 }];
const GREY = { calder: [138, 130, 17], osier: [108, 132, 12], tolley: [84, 146, 12], wending: [52, 122, 12] };
const silent = (f) => ['calder', ...(count(f) < 3 ? ['osier'] : []), ...(count(f) >= 2 ? ['tolley'] : []), ...(count(f) >= 4 ? ['wending'] : [])];
export async function takeOff(a) {
  const { f } = a, gone = silent(f), r = await a.fly({
    from: f.shipat ?? [148, 110], grey: [...gone.map((k) => GREY[k]), ...(f.morrow11 ? [] : [[164, 177, 9]])], extra: EXTRA(f), shut: (id) => (LAND[id] ? (LAND[id].when && !LAND[id].when(f) ? LAND[id].why : null) : gone.includes(id) ? 'It’s gone silent' : { harrowmere: 'Tam doesn’t want to' }[id] ?? 'There’s nowhere to land yet'),
  }); if (!r.place) return; a.set('shipat', r.at); const l = LAND[r.place]; await a.go(l.to, l.x, l.y, l.face ?? 'front', 0.6);
}
export const deckTodo = (f) => (f.ch_ta ? [{ text: 'Vell. It’s where the sea was', done: false }] : count(f) === 5 ? [{ text: 'Harrowmere', done: false }] : f.act3 ? Object.entries(CHAPTERS).map(([k, where]) => ({ text: { ju: 'Juniper: tell Robin’s children the truth, at ', mo: 'Mortimer: go back to ', ot: 'Ottoline: see her daughter, at ', pi: 'Find Pim. He may have gone back to ', he: 'Hesper: ask the Abbot about the missing page, at ' }[k] + where, done: !!f[`ch_${k}`] })) : [{ text: 'Rest', done: false }]);
/** What people say on deck. It changes with every chapter, and each of them talks differently after their own */
const LINES = {
  juniper: { own: ['I told them. I said it out loud, and the sky didn’t fall in. I kept looking up to check.', 'Robin’s girl wants to learn to fly. I said I’d think about it. I’ve thought about it. Yes.'], 1: ['One down. You look different. You all look a bit different.'], 2: ['We flew over Tolley this morning. I didn’t wake you. All four floors, Tam. Not a sound.'], 3: ['There’s a light at Osier. Look. You can see it from here. ONE light.'], 4: ['There was something in the sea last night. In the Lull. I thought that it was a rock. It had a weathervane on it.'] },
  mortimer: { own: ['They let me fix the gate. That’s all. One gate. An old fella held the ladder, and he didn’t say one word to me, and he didn’t let go of it either.'], 1: ['I’ve rehung the left side. It droops. I like a thing that droops. It’s honest.'], 2: ['Bess got out. She’s got all the children in the tea room. Osric’s doing them scones.'], 3: ['Things break, and you mend them, and they break somewhere else. That’s not a sad thing. That’s just Tuesday.'], 4: ['The wheel’s holding. Ten times, now. I’ve carved it on the hub.'] },
  ottoline: { own: ['I went to the recital, darling. It was twenty years late, and it was mostly shouting. I was in the front row.'], 1: ['I’ve been thinking about what one says. When one isn’t saying it to anybody at the back.'], 2: ['I’ve played Tolley eleven times. I never once learned the name of the girl who swept the stage.'], 3: ['That little boy. He stood in front of the whole town, and he didn’t project at ALL. And I heard every word.'], 4: ['I dreamed that I forgot a line, and nobody minded.'] },
  hesper: { own: ['I said no to him. I’d never said it before. It’s a very short word.', 'I’ve been saying it all day. Mortimer offered me a bun, and I said NO. And then I took it.'], 1: ['Mortimer gave me the other sock. He says that they come in pairs.'], 2: ['I keep counting everybody. I didn’t use to. It’s because now there’s somebody to be missing.'], 3: ['It can be undone. It isn’t in the book. Somebody ought to write it in the book.'], 4: ['If it comes to it, Tam, I’ll do it. So that you don’t have to. … I don’t want to, any more. I thought that you should know that, too.'] },
  pim: { own: ['I’ve started writing it all down. What really happened. I’m putting myself in.', 'I come out of it quite badly. It’s the best thing I’ve ever written.'], 1: ['I’ve made a chart of who gets the good blanket. It isn’t me.'], 2: ['I’ve made a chart of who gets the good blanket. It isn’t me.'], 3: ['Finch wrote to me. He says my commas are “okay”.'], 4: ['“Four hundred years ago, there was a doctor who couldn’t cry.” That’s how it starts. I think that’s how it starts.'] },
};
const LAST = { juniper: ['When you’re ready. Not before. I’ll keep her warm.'], mortimer: ['I’ve given that lantern a bit of a clean. I haven’t touched the dent. It’s a good dent.'], ottoline: ['I’ve had a thought about what you ought to say to him. … I’ve decided to keep it to myself. It’s KILLING me.'], hesper: ['I used to know exactly what I’d do when we found him. I don’t, any more.', 'I think that’s better. It’s much worse.'], pim: ['I’ve got to the end of what’s happened. The next page is blank.', 'It’s horrible. It’s always horrible. You just pick up the pen.'] };
const NAMES = { juniper: 'Captain Juniper', mortimer: 'Mortimer', ottoline: 'Dame Ottoline', hesper: 'Hesper', pim: 'Pim' }, KEY = { juniper: 'ju', mortimer: 'mo', ottoline: 'ot', hesper: 'he', pim: 'pi' };
export const deckTalk = (id, before) => async (a, me) => { const n = count(a.f), own = a.f[`ch_${KEY[id]}`] && !a.f[`own_${id}`]; if (a.f.ch_ta) return a.say(NAMES[id], ...LAST[id]); if (!n) return before(a, me); if (own) { a.set(`own_${id}`); return a.say(NAMES[id], ...LINES[id].own); } return a.say(NAMES[id], ...LINES[id][Math.min(4, n)]); };
/** The end of a chapter: supper, the dark, and whatever the world's done in the meantime */
export async function chapterDone(a, key, keepsake) {
  a.set(`ch_${key}`); const n = count(a.f); a.rest(); a.level(19 + Math.round(n * 1.6)); a.sound.chime(); if (keepsake) await a.say(null, keepsake); await a.fadeOut(1.4); a.hush();
  if (n === 4) await a.card('At supper, the fire flickered. All at once, all of it, as though somebody underneath had knocked.', 'Nobody knew why.'); await a.card(['A long way off, in the dark, somebody else was awake.', 'He’d been trying to remember how a play went.', 'It was the nicest house that he’d ever seen.', 'He could hear voices. They were just above him. They were having soup.', 'It was the same path. It was darker than it used to be.'][n - 1]);
  a.f.after = n; await a.go(`dark${n}`, ...DARK[n], 0.6);
}
const DARK = { 1: [5, 13.6, 'right'], 2: [9, 9.6, 'front'], 3: [6.5, 6.4, 'front'], 4: [6, 9, 'front'], 5: [5, 13.6, 'right'] };
/** Back to the ship, once the dark is over */
export async function wake(a) {
  const n = a.f.after ?? count(a.f); await a.fadeOut(1.8); a.hush(); await a.wait(0.5); if (n === 2) await a.card('In the morning there was no smoke over Market Tolley.'); if (n === 3) { await a.card('A letter came for us, by goose.', '“DEAR TAM. I WENT BACK. MISS SAID NOT TO. I SAT WITH MUM ON THE STEP AND TOLD HER EVERY LAMP. I KNOW ALL THEIR NAMES. SHE DIDN’T KNOW ME FOR 103 OF THEM.”', '“THEN SHE CRIED A LOT AND IT WAS HORRIBLE AND THEN SHE LIT IT. EVERYONE IS CRYING. IT IS BRILLIANT. LOVE FINCH.”'); a.set('osierback'); } if (n === 4) await a.card('We flew home, to see. There was nobody by the pond.', 'The two at the front were swimming about. The third one was just the same as ever. It looked as if it was waiting for them.'); if (n === 5) await a.card('There was only one place left that we hadn’t been.', 'Nobody said so.'); if (n === 6) await a.card('In the morning, the sea had gone out.', 'Not from the shore. From the middle.', 'And there it was, with the water still running off it. There were lights in the windows.');
  await a.go('deck', 14, 12, 'front', 0.8);
}
export const heard = once;
