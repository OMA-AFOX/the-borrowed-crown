// Act 1, scenes 1, 2 and 6: Harrowmere long ago, breakfast on the road, and the wagon roof.
import { outdoor, friend, once, turns, TI } from '../../engine/kit.js';
import { M, campfire, beast } from '../../art/more.js';
import * as T from '../../art/things.js';
import { LANTERN, ROAD, CAMP } from '../../music/tunes.js';

// ---- 1. Two children and one lantern -----------------------------------------------------------
/** Something that happens once, when you walk past a certain point */
const passing = (x, key, fn) => ({ at: [x * TI, 0, 14, 40 * TI], when: (f) => !f[key], talk: async (a) => { a.set(key); await fn(a, a.find('boy')); } });
function heathnight() {
  const p = outdoor({
    title: 'Harrowmere, long ago', quiet: true, w: 66, h: 26, theme: 'heath', seed: 4, music: LANTERN, as: 'tam-child', dawn: true, night: '#3a3f7c', air: 'fireflies',
    map: { roads: [{ path: [[-1, 14], [8, 14.4], [16, 12.6], [24, 14.6], [33, 13], [42, 15], [50, 13.4], [58, 13.4]], width: 2.4 }], ponds: [], streams: [{ path: [[29, -1], [28, 6], [27, 9]], width: 1.6 }], cliffs: [{ path: [[-1, 2], [14, 3], [27, 2.4]], tall: 26 }, { path: [[31, 2.6], [48, 2], [67, 2.6]], tall: 26 }] },
    trees: { kinds: ['pine1', 'pine4', 'pine2'], edge: 1.2, some: 14, bare: [[54, 12, 7], [18, 11, 4]] },
    build(k) {
      for (const [x, y, n] of [[16, 10.4, 1], [18.6, 9.9, 2], [21.4, 10.6, 3], [15.4, 16.8, 4]]) { k.put(M('stone', n), x, y); k.pool(x * TI + 14, y * TI, 11, 3); }
      for (const [x, y, n] of [[7, 11.6, 1], [38, 17.8, 2], [34, 10.6, 3], [45, 11, 1]]) k.put(M('boulder', n), x, y);
      k.house({ w: 84, style: 'slate', walls: 'stone', door: 18, windows: [62], wing: 42, chimney: 60 }, 55, 12, 'Corvin’s house. You’ve had your tea here more often than at home.');
      k.house({ w: 84, style: 'thatch', walls: 'stone', door: 50, windows: [12], wing: 42, chimney: 8 }, 59.4, 20.4, 'Your own front door. You ought to have been in an hour ago.');
      for (let i = 0; i < 3; i++) k.put(T.fence(64), 52 + i * 4, 21.4 + (i % 2) * 0); k.put('well', 53.4, 17.6); k.exit('left', 12, 17, (a) => a.say('Tam', 'We’ve come from there. It’s only dark, that way.')); k.exit('right', 0, 26, (a) => a.say('Tam', 'I’m not allowed past the last house.'));
    },
    set(a) { const c = a.actor('boy', 'corvin-child', a.me.x / TI - 1.2, a.me.y / TI + 0.1, { name: 'Corvin' }); c.follow = () => true; a.me.lamp = 44; a.me.holds = (g, x, y, t, p) => { const d = p.face === 'left' ? -9 : 8; g.fillStyle = '#17101f'; g.fillRect(x + d - 2, y - 12, 5, 7); g.fillStyle = '#ffd23f'; g.fillRect(x + d - 1, y - 11, 3, 5); g.fillStyle = '#fffaf0'; g.fillRect(x + d, y - 10, 1, 3); g.fillStyle = '#17101f'; g.fillRect(x + d, y - 14, 1, 2); }; },
    async arrive(a) {
      if (a.f.heath) return a.fadeIn(); a.dark(1); await a.wait(0.4); a.sound.play(LANTERN); await a.card('Harrowmere, a long time ago.'); a.set('heath'); await a.fadeIn(1.4); await a.wait(0.6);
      await a.say('Corvin', 'Tam? You won’t let go, will you?'); await a.say('Tam', 'I won’t let go. You’ve got hold of my sleeve, and I’ve got the lantern.'); await a.say('Corvin', 'What if it goes out?'); await a.say('Tam', 'Then we’ll be in the dark together. That’s not as bad.', 'Come on. I’ll walk you home.');
      await a.say(null, 'Walk home along the path. Use the arrow keys or WASD, or drag on the left of the screen.');
    },
    todo: () => [{ text: 'Walk Corvin home along the path', done: false }],
  });
  p.doors.push(
    passing(14, 'h1', async (a) => { a.sound.blip(90, 0.2, 0.3); await a.say('Corvin', 'What was that? Something moved!'); const i = await a.ask('Tam', 'It’s only …', ['A sheep', 'A ghost. A very small one', 'Me. Sorry. That was my stomach']); await a.say('Corvin', ['Oh. … Hello, sheep.', 'How small?', 'TAM! I thought we were going to DIE!'][i]); if (i === 1) { await a.say('Tam', 'About up to your knee.'); await a.say('Corvin', '… Do you think it’s lonely? It could walk with us.'); } }),
    passing(27, 'h2', async (a, c) => { a.face(a.me, c); await a.say('Tam', 'Do you want a joke? What did the lantern say to the dark?'); await a.say('Corvin', 'I don’t know. What DID it say?'); await a.say('Tam', 'Nothing. By the time it got there, the dark had gone.'); await a.wait(0.5); await a.say('Corvin', '…', 'Oh! Because it’s a LANTERN!'); await a.say('Tam', 'You’re not holding my sleeve so tight.'); await a.say('Corvin', 'Do it again. From the start.'); await a.say('Tam', 'What did the lantern say to the dark?'); await a.say('Corvin', '“Nothing! By the time it got there, the dark had gone!”', 'I’m going to say that every single time I’m scared.'); }),
    passing(40, 'h3', async (a) => { await a.say('Corvin', 'When I’m big, I’m going to have a house with a lantern in every window. Then if anybody’s lost, they can see it, and come in.'); await a.say('Tam', 'Can I live there too?'); await a.say('Corvin', 'You HAVE to. You can have the room next to mine.'); }),
    passing(51, 'h4', async (a, c) => {
      a.set('h4', false); c.follow = null; await a.cam(56.5, 12, 1); await a.say('Corvin', 'Listen! That’s my mum. She sings when I’m late, so that I can find the house.'); await a.say('Tam', 'She’s got the tune wrong.'); await a.say('Corvin', 'She always gets it wrong. That’s how I know it’s her.'); await Promise.all([a.walk(c, [54, 13.6], [57, 13.2]), a.wait(0.5).then(() => a.walk(a.me, [54, 14], [55.6, 13.8]))]); a.me.face = 'right'; c.face = 'left';
      await a.say('Corvin', 'The door’s stuck again. It’s ALWAYS stuck. You have to push it with your bottom.'); await a.wait(0.3); await a.say('Corvin', 'Thank you for walking me home.'); await a.say('Tam', 'I’ll always walk you home. You know that.'); await a.wait(0.4);
      await a.say('Corvin', 'Tam? Will you leave the lantern on the step? Just till I’m asleep. I like it when I can see it under the door.'); await a.wait(0.7); await a.say('Tam', 'I always do.'); await a.walk(c, [57.1, 12.4]); c.hidden = true; a.sound.door(); await a.wait(0.7);
      const l = a.actor('lamp', null, 56.2, 12.7, { lamp: 40, draw: (g, x, y) => { g.fillStyle = '#17101f'; g.fillRect(x - 3, y - 9, 7, 9); g.fillStyle = '#ffd23f'; g.fillRect(x - 2, y - 8, 5, 7); g.fillStyle = '#fffaf0'; g.fillRect(x, y - 6, 1, 4); g.fillStyle = '#17101f'; g.fillRect(x - 1, y - 11, 3, 2); } }); a.me.lamp = 0; a.me.holds = null; await a.wait(1); a.me.face = 'front';
      await a.walk(a.me, [56, 15.6], [60, 17.6], 40); a.me.face = 'left'; await a.wait(1.2); await a.fadeOut(2.6); l.lamp = 0; await a.wait(0.6); a.me.holds = null; await a.card('That winter there was a fire. There isn’t a Harrowmere any more.', 'Twelve years later.'); await a.go('roadcamp', 15.4, 15, 'front', 0.1);
    }));
  return p;
}

// ---- 2. Breakfast ------------------------------------------------------------------------------
const gladys = async (a) => { const n = once(a, 'glad'); return a.say(n ? 'Gladys' : 'The horse', ...[['(She looks at you. She looks at the wagon. She looks at you again.)'], ['(She has pulled that wagon four hundred miles this year. She would like somebody to mention it.)'], ['(She lets you scratch her nose, and leans on you a bit. She’s a good horse.)']][Math.min(n, 2)]); };
const up = (f) => ['mo', 'co', 'ot', 'pi'].filter((k) => f[`b_${k}`]).length;
/** The first fight, in the whole game. Something's after the porridge, and Corvin shows Tam how it's done */
async function raid(a) {
  a.level(1); a.f.bag ??= {}; a.f.bag.bun ??= 2; a.f.bag.pasty ??= 1; a.sound.sfx('step'); await a.wait(0.3); a.sound.sfx('step'); await a.say(null, 'Something rustles in the hedge. Then something bigger rustles behind it.'); await a.say('Mortimer', 'Hedge sprats. They’ve smelled the porridge.'); await a.say('Dame Ottoline', 'Then LET them, darling.'); await a.say('Mortimer', 'That’s our breakfast!'); const c = a.find('corvin'); if (c) { await a.walk(c, [a.me.x / TI + 1.4, a.me.y / TI + 0.4], 120); c.face = 'left'; }
  await a.say('Corvin', 'We’ll see them off! Come on, Tam. We’ve done this on a stage a hundred times.'); await a.say('Tam', 'On a stage, they’ve agreed to lose.'); const i = await a.ask('Corvin', 'Shall I show you how I do it?', ['Show me', 'I know how it goes']);
  await a.fight(['sprat', 'hog'], { place: 'field', stay: true, lesson: i === 0, level: 1, hp: i === 0 ? 1.15 : 0.8, bite: 0.7, says: { end: async (b) => { await b.say('Tam', 'We did it. Two of us, and nobody had agreed to fall over.'); await b.say('Corvin', 'As long as there’s two of us, we’ll be fine.'); } } });
  a.set('raided'); a.rest(); await a.wait(0.3); await a.say('Mortimer', 'They got most of it.'); await a.say('Dame Ottoline', 'Poor little things. They weren’t to know.');
}
async function onward(a) {
  if (up(a.f) < 4) return; await a.wait(0.3); if (a.real && !a.f.raided) await raid(a); await a.say('Mortimer', 'Right. That’s breakfast, if you’re feeling generous. Everybody on the wagon.'); await a.say('Dame Ottoline', 'Where are we playing tonight, Pim?'); await a.say('Pim', 'Little Wending. It’s a village. Forty people and a duck pond.'); await a.say('Dame Ottoline', 'I once played the Grand Theatre in Calder, to two thousand. Now it’s forty and a pond.', '… Well. Forty people is forty people. We’ll give them our best.'); await a.say('Corvin', 'Forty! We only had fourteen last week!');
  await a.fadeOut(1); a.level(1); a.f.bag ??= {}; a.f.bag.bun ??= 2; a.f.bag.pasty ??= 1; await a.go('village', 31.5, 43.4, 'front', 0.1);
}
const chat = (key, fn) => async (a, me) => { await fn(a, me); a.set(`b_${key}`); await onward(a); };
function roadcamp() {
  return outdoor({
    title: 'The road, early', w: 42, h: 25, seed: 12, music: ROAD, air: 'petals', wash: '#fff0dc',
    map: { roads: [{ path: [[-1, 19.4], [10, 19], [22, 20], [32, 18.6], [43, 19]], width: 2.6 }, { path: [[14, 19], [15, 14]], width: 3 }], streams: [{ path: [[33, -1], [34, 8], [38, 13], [43, 14]], width: 2 }], cobbles: [] },
    trees: { edge: 2.2, some: 26, bare: [[16, 13, 7.6], [30, 19, 3]] },
    build(k) {
      k.put(M('van'), 9.4, 13.4); k.pool(12.6 * TI, 13.3 * TI, 50, 6); k.put('post', 27.4, 17.2); k.look(27.4, 16.2, 18, 16, ['LITTLE WENDING, 1 MILE. “HOME OF THE THIRD DUCK.”', 'Somebody has crossed out “Third” and written “Best”. Somebody else has crossed that out, quite angrily.']); k.put('stump', 20.6, 14.8); k.put('stump', 13.6, 17); k.put('crate', 8.2, 14.2); k.put('barrel', 7.4, 14);
      k.put('stump', 36.4, 21.6); k.look(36.2, 20.8, 18, 14, async (a) => { if (a.f.stump1) return a.say(null, 'A hollow stump. It’s empty now.'); a.set('stump1'); a.coins(12); a.sound.chime(); return a.say(null, 'There’s a hollow in this stump, with 12 coins in it! Somebody must have hidden them here, a long time ago.', '(It’s always worth looking behind things.)'); });
      k.block(17.4, 14.3, 1.3, 0.6); k.look(17, 13.2, 28, 22, 'Porridge. It has a skin on it. The skin has a skin on it.'); k.exit('left', 0, 25, (a) => a.say('Tam', 'We played every village that way. Two of them asked us not to come back.')); k.exit('right', 0, 25, (a) => a.say('Mortimer', 'Oi! Not without the wagon. You’re the only one here who can lift anything.'));
    },
    people: [
      friend('mortimer', 19.6, 15.2, chat('mo', async (a) => a.say('Mortimer', ...[['Morning, Tam. There’s porridge. I’m sorry about the porridge.', 'I’m a carpenter. I can build you a castle that folds flat. I can’t cook.'], ['I’ve been under the wagon since five. That back wheel again. That’s nine times I’ve mended it.', 'You could buy a new one, they tell me. But it’s brought us all this way, that wheel. You don’t throw a thing out because it needs a bit of looking after.']][Math.min(once(a, 'bm'), 1)])), { face: 'left' }),
      friend('ottoline', 20.8, 16.8, chat('ot', async (a) => a.say('Dame Ottoline', ...[['Good morning, darling. I am Dame Ottoline Vane, I’ve had flowers thrown at me by three kings, and this is grey.'], ['Oh, I’m not really cross. I’ve eaten breakfast alone in some very good hotels.', 'I’d sooner have this. Don’t tell Mortimer.']][Math.min(once(a, 'bo'), 1)])), { face: 'left' }),
      friend('pim', 14.4, 16.6, chat('pi', async (a) => a.say('Pim', ...[['Good morning! Did you sleep? I didn’t. I’m still writing the play.', 'I know it’s tonight. I KNOW. I’ve only got the last page to go.', 'You talk in your sleep, did you know? Last night you said, “By the time it got there, the dark had gone.”', 'I wrote it down. It sounded like something you’d say to somebody who was frightened.'], ['I’d better get on. There’s a whole page with nothing on it, and I can feel it looking at me.']][Math.min(once(a, 'bp'), 1)])), { face: 'right' }),
      friend('corvin', 23.6, 13.6, chat('co', async (a) => a.say('Corvin', ...[['There he is! I’ve been up for hours. I’ve got the biggest part I’ve ever had tonight, and I’ve been sick twice.', 'I’m playing an old miller. Watch my walk. Is that old? Is that TOO old?', 'You’ll be in the wings, won’t you? With the book? I’m all right if I can see you.'], ['You were dreaming about home again. You had the face on.', 'I dream about it too. Not the fire. Just the house. I can hear my mum in the next room.', 'Anyway! Eat your porridge. No, don’t. Save yourself.']][Math.min(once(a, 'bc'), 1)])), { face: 'front' }),
      { id: 'gladys', x: 7.2 * TI, y: 17 * TI, face: 'right', talk: gladys, wide: 24, tall: 42, still: true, draw: beast(M('horse')) },
    ],
    under(g, cx, cy, t) { campfire(g, 18 * TI - cx, 14.8 * TI - cy, t); const x = 18 * TI - cx, y = 14.8 * TI - cy; g.fillStyle = '#17101f'; g.fillRect(x - 9, y - 21, 18, 10); g.fillStyle = '#4a4e64'; g.fillRect(x - 8, y - 20, 16, 8); g.fillStyle = '#c9c2d2'; g.fillRect(x - 7, y - 20, 14, 2); for (const d of [-13, 12]) { g.fillStyle = '#5c3826'; g.fillRect(x + d, y - 27, 2, 27); } g.fillRect(x - 13, y - 27, 27, 2); },
    set(a) { if (!a.f.woke) { a.me.lie = true; a.me.x = 16 * TI; a.me.y = 15.6 * TI; } },
    async arrive(a) {
      if (a.f.woke) return onward(a); await a.say('Dame Ottoline', 'Mortimer. This is grey.'); await a.say('Mortimer', 'It’s porridge.'); await a.say('Dame Ottoline', 'It’s looking at me.'); await a.say('Mortimer', 'Then be polite and look back.'); await a.wait(0.4); a.me.lie = false; a.me.hop = a.time; a.set('woke'); await a.wait(0.5);
      await a.say('Corvin', 'He’s up! Tam! Come and settle something. Is that breakfast, or is it glue?'); await a.say(null, 'This is the company: five travelling players, one horse, and a wagon that mostly goes. Say good morning to everyone.', 'Stand next to somebody and press J or Space, or tap on the right of the screen. Hold K to run.');
    },
    todo: (f) => [{ text: 'Say good morning to Mortimer', done: !!f.b_mo }, { text: 'Say good morning to Dame Ottoline', done: !!f.b_ot }, { text: 'Say good morning to Pim', done: !!f.b_pi }, { text: 'Say good morning to Corvin', done: !!f.b_co }],
  });
}

// ---- 6. The wagon roof -------------------------------------------------------------------------
function roofnight() {
  return outdoor({
    title: 'After the show', w: 40, h: 26, seed: 31, music: CAMP, night: '#3f4488', air: 'fireflies',
    map: { roads: [{ path: [[-1, 20.4], [14, 20], [26, 21], [41, 20]], width: 2.6 }], cobbles: [] }, trees: { edge: 2.4, some: 24, bare: [[20, 14, 8.6]] },
    build(k) { k.put(M('van'), 21, 14); k.pool(24.2 * TI, 13.9 * TI, 50, 6); k.lights.push([18 * TI, 15 * TI, 92, '#ffd9a0'], [23 * TI, 11.6 * TI, 22], [26 * TI, 11.6 * TI, 22]); for (const [x, y] of [[14.6, 16], [21, 17.8], [16.6, 18.4]]) k.put('stump', x, y); k.block(17.4, 14.6, 1.3, 0.6); k.put('crate', 28.2, 14.6); k.look(17, 13.4, 30, 22, 'A good fire. Mortimer always builds it on the side where Corvin sleeps. He’s never said why.'); const climb = async (a) => { if (await a.ask('Tam', '(Corvin’s up there. There’s a crate to climb on.)', ['Climb up', 'Not yet'])) return; await roof(a); }, waiting = (f) => !f.roofdone; k.look(27.8, 13.4, 28, 24, climb, waiting); k.look(20.8, 12.6, 104, 46, climb, waiting); const no = (a) => a.say('Tam', 'It’s late. And I don’t want to go wandering off tonight. Corvin’s waiting.'); k.exit('left', 0, 26, no); k.exit('right', 0, 26, no); },
    people: [
      friend('mortimer', 14.4, 17, turns('Mortimer', 'r_mo', ['It stayed up. Four walls, a door and a cow, and it all stayed up.', 'Well. Most of it stayed up for most of it.'], ['I don’t watch the plays, as a rule. I’m behind them, holding them up.', 'I watched the end of that one. Go and tell him he was good, will you? I’d only say it wrong.']), { face: 'right' }),
      friend('ottoline', 19.8, 18.4, turns('Dame Ottoline', 'r_ot', ['Eleven people, darling, and they stood up. Every one of them.', 'I’ve had two thousand stand up for me in Calder, and gone home to an empty room. I’d forgotten it could feel like this.'], ['He was wonderful tonight, our boy. When he turned round and looked at me, I forgot I was in a play.', 'I had somebody of my own to look after, once. I was always on a stage somewhere. … I’d have liked her to see it.', 'Pass me that blanket, would you? It’s the smoke. It gets in one’s eyes.']), { face: 'left' }),
      friend('pim', 16.4, 19.6, turns('Pim', 'r_pi', ['I couldn’t write that last page. I’ve been trying for a year. And he just stood there and SAID it.', 'I’ve copied it down exactly as he said it. I haven’t changed a word.'], ['I’ve never lost anybody, Tam. Not like you two. I think that’s why I couldn’t write it.']), { face: 'back' }),
      { id: 'gladys', x: 9.6 * TI, y: 17.4 * TI, face: 'right', talk: gladys, wide: 24, tall: 42, still: true, draw: beast(M('horse')) },
      { ...friend('corvin', 24.4, 10.2, roof, { face: 'front' }), lift: 70, ghost: true, sit: true, when: (f) => !f.roofdone },
    ],
    looksMore: true,
    under(g, cx, cy, t) { campfire(g, 18 * TI - cx, 15.1 * TI - cy, t); },
    set(a) { a.f.roofdone = false; }, async arrive(a) {
      if (a.f.r_seen) return; a.set('r_seen'); await a.say('Corvin', 'Tam! Up here! Come and look, you can see the whole village!'); await a.say(null, 'Corvin’s on the wagon roof. Go up to the wagon and press J to climb up, when you’re ready. The others might like a word first.'); },
    todo: () => [{ text: 'Climb up and sit with Corvin', done: false }],
  });
}
async function roof(a) {
  const c = a.find('corvin'), m = a.me; await a.walk(m, [28.8, 15.4], [28.4, 13.6]); m.ghost = true; m.lift = 70; m.hop = a.time; m.x = 27.2 * TI; m.y = 10.4 * TI; a.sound.blip(240, 0.1, 0.1); await a.wait(0.25); await a.walk(m, [26.2, 10.2], 40); m.sit = true; m.face = 'front'; await a.cam(25.2, 11, 1); a.tune(LANTERN); await a.wait(1);
  // He says what he wants, as plainly as he ever says anything. Tam talks him out of it, and means it kindly
  await a.say('Corvin', 'They stood up, Tam. Did you see? All eleven of them.'); await a.say('Tam', 'Twelve. I’m counting the duck.'); await a.say('Corvin', 'Ha!'); await a.wait(0.9);
  await a.say('Tam', 'That last speech. It wasn’t in the book.'); await a.say('Corvin', 'No. I looked over at you for the line, and I saw your face, and I knew there wasn’t one.', 'So I thought about my mum.'); await a.wait(0.6);
  await a.say('Corvin', 'Do you remember how she used to sing, when we were late? So that I could find the house?', 'I’d forgotten that. Twelve years, and I’d forgotten. And then I was standing there tonight, in front of all those people, and I could hear her.'); await a.say('Tam', 'Getting the tune wrong.'); await a.say('Corvin', 'Getting it SO wrong.'); await a.wait(1.1);
  await a.say('Corvin', 'You see that cottage, with the light on? I’ve been watching it. He burned the toast. She laughed at him. Then they ate it anyway.', 'That’s all that’s happened. I can’t stop looking at it.'); await a.wait(0.6);
  await a.say('Corvin', 'I want that, Tam.', 'I haven’t had a front door since the fire. I’d like one. A little house, somewhere quiet, with a lantern in the window. You could have the room next to mine.', 'We could stop. We’ve got enough saved for a small one. I think I’d be happy. I really think I would.'); await a.wait(0.8);
  await a.say('Tam', '(He means it. I’ve never heard him mean anything so much.)', '(And all I can think is, what would I do? I’ve stood at the side of a stage and looked after him since I was nine. I don’t know how to do anything else.)');
  const i = await a.ask('Tam', '(I ought to say yes.)', ['“But you were wonderful tonight.”', '“You’d be bored by Tuesday.”', '“One day. Not yet.”']);
  await a.say('Tam', ['But you were wonderful tonight. You can’t do that to people and then go and grow cabbages.', 'You’d be bored by Tuesday. You’d be out in the lane, doing speeches to the milkman.', 'One day. But not yet. Not when it’s only just started going right.'][i]); await a.say('Corvin', ['Was I? Really?', 'He’d be a very lucky milkman.', 'Is it going right?'][i]);
  await a.say('Tam', 'You’re the best I’ve ever seen. Better than anyone in Calder. There are theatres there with a thousand seats, and none of them have ever heard of you.', 'Let’s get to Calder first. Just once. Then we’ll find the house.'); await a.wait(1); await a.say('Corvin', '…', 'You’ll be there? At the side, with the book?'); await a.say('Tam', 'I’m always there.'); await a.say('Corvin', 'Calder, then. And then the house.'); await a.say('Tam', 'And then the house. I promise.'); await a.wait(1.3);
  await a.say('Corvin', 'Tam? What did the lantern say to the dark?'); await a.wait(0.4); await a.say('Tam', 'Nothing. By the time it got there, the dark had gone.'); await a.wait(0.7); await a.say('Corvin', 'It’s still not very funny.'); await a.say('Tam', 'It was never meant to be funny. It was meant to get you home.'); await a.wait(1.8);
  await a.say('Tam', '(He fell asleep up there, with his head on my shoulder. I didn’t move until it got light.)', '(He only ever asked me for one thing, and I talked him out of it. I thought I was being a good friend.)', '(If I could have one night back, I’d have that one.)'); await a.wait(0.8);
  a.set('roofdone'); a.rest(); a.level(2); await a.fadeOut(2.2); await a.card('In the morning they packed up the wagon, and took the road to Market Tolley.'); m.lift = 0; m.sit = false; m.ghost = false; await a.go('hedgerow', 3, 20.4, 'right', 0.2);
}
export default { places: { heathnight, roadcamp, roofnight } };
