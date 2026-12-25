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
      k.house({ w: 84, style: 'slate', walls: 'stone', door: 18, windows: [62], wing: 42, chimney: 60 }, 55, 12, 'Home. Corvin’s, not yours. You’ve never been sure where one stops and the other starts.');
      k.house({ w: 84, style: 'thatch', walls: 'stone', door: 50, windows: [12], wing: 42, chimney: 8 }, 59.4, 20.4, 'Your own front door. You ought to have been in an hour ago.');
      for (let i = 0; i < 3; i++) k.put(T.fence(64), 52 + i * 4, 21.4 + (i % 2) * 0); k.put('well', 53.4, 17.6); k.exit('left', 12, 17, (a) => a.say('Tam', 'We’ve come from there. It’s only dark, that way.')); k.exit('right', 0, 26, (a) => a.say('Tam', 'I’m not allowed past the last house.'));
    },
    set(a) { const c = a.actor('boy', 'corvin-child', a.me.x / TI - 1.2, a.me.y / TI + 0.1, { name: 'Corvin' }); c.follow = () => true; a.me.lamp = 44; a.me.holds = (g, x, y, t, p) => { const d = p.face === 'left' ? -9 : 8; g.fillStyle = '#17101f'; g.fillRect(x + d - 2, y - 12, 5, 7); g.fillStyle = '#ffd23f'; g.fillRect(x + d - 1, y - 11, 3, 5); g.fillStyle = '#fffaf0'; g.fillRect(x + d, y - 10, 1, 3); g.fillStyle = '#17101f'; g.fillRect(x + d, y - 14, 1, 2); }; },
    async arrive(a) {
      if (a.f.heath) return a.fadeIn(); a.dark(1); await a.wait(0.4); a.sound.play(LANTERN); await a.card('Harrowmere, a long time ago.'); a.set('heath'); await a.fadeIn(1.4); await a.wait(0.6);
      await a.say('Corvin', 'Tam? Are you still there?'); await a.say('Tam', 'I’m holding the lantern, Corvin. I’m the only thing you can see.'); await a.say('Corvin', 'You could have swapped with somebody.'); await a.say('Tam', 'Hold on to my sleeve, then. If it goes thin, that’s when you worry.');
      await a.say(null, 'Walk home along the path. Use the arrow keys or WASD, or drag on the left of the screen.');
    },
    todo: () => [{ text: 'Walk Corvin home along the path', done: false }],
  });
  p.doors.push(
    passing(14, 'h1', async (a) => { a.sound.blip(90, 0.2, 0.3); await a.say('Corvin', 'What was that?'); const i = await a.ask('Tam', 'It was …', ['A sheep', 'A ghost. Only a small one', 'Me. Sorry']); await a.say('Corvin', ['Why’s it awake? What’s it planning?', 'How small?', 'TAM.'][i]); if (i === 1) { await a.say('Tam', 'About up to your knee.'); await a.say('Corvin', '… I could probably be friends with that.'); } }),
    passing(27, 'h2', async (a, c) => { a.face(a.me, c); await a.say('Tam', 'What did the lantern say to the dark?'); await a.say('Corvin', 'I don’t want to know what the dark says.'); await a.say('Tam', 'It said, “After you.”'); await a.wait(0.5); await a.say('Corvin', '…', 'Ha.', 'And what did the dark say?'); await a.say('Tam', 'I haven’t done that bit yet.'); await a.say('Corvin', '“I was here first!”'); await a.say('Tam', 'That’s good. That’s better than mine.'); await a.say('Corvin', 'Do it again. From the start. I’ll be the dark.'); }),
    passing(40, 'h3', async (a) => { await a.say('Corvin', 'When I’m big, I’m going to live somewhere with a hundred lanterns. In every window. So nobody ever has to walk home like this.'); await a.say('Tam', 'When you’re big, you’ll live somewhere with a hundred people telling you to be quiet.'); await a.say('Corvin', 'They’ll have paid to hear me, though.'); }),
    passing(51, 'h4', async (a, c) => {
      a.set('h4', false); c.follow = null; await a.cam(56.5, 12, 1); await a.say('Corvin', 'That’s my window! She’s left it lit.'); await Promise.all([a.walk(c, [54, 13.6], [57, 13.2]), a.wait(0.5).then(() => a.walk(a.me, [54, 14], [55.6, 13.8]))]); a.me.face = 'right'; c.face = 'left';
      await a.say('Corvin', 'You’re not coming in?'); await a.say('Tam', 'I’ll get shouted at. I’ll get shouted at in twenty paces, anyway. I’d sooner spread it out.'); await a.wait(0.4);
      await a.say('Corvin', 'Tam? Will you leave it on the step? The lantern. Just till I’m asleep.'); await a.wait(0.7); await a.say('Tam', 'I always do.'); await a.walk(c, [57.1, 12.4]); c.hidden = true; a.sound.door(); await a.wait(0.7);
      const l = a.actor('lamp', null, 56.2, 12.7, { lamp: 40, draw: (g, x, y) => { g.fillStyle = '#17101f'; g.fillRect(x - 3, y - 9, 7, 9); g.fillStyle = '#ffd23f'; g.fillRect(x - 2, y - 8, 5, 7); g.fillStyle = '#fffaf0'; g.fillRect(x, y - 6, 1, 4); g.fillStyle = '#17101f'; g.fillRect(x - 1, y - 11, 3, 2); } }); a.me.lamp = 0; a.me.holds = null; await a.wait(1); a.me.face = 'front';
      await a.walk(a.me, [56, 15.6], [60, 17.6], 40); a.me.face = 'left'; await a.wait(1.2); await a.fadeOut(2.6); l.lamp = 0; await a.wait(0.6); a.me.holds = null; await a.card('Twelve years later.'); await a.go('roadcamp', 15.4, 15, 'front', 0.1);
    }));
  return p;
}

// ---- 2. Breakfast ------------------------------------------------------------------------------
const gladys = async (a) => { const n = once(a, 'glad'); return a.say(n ? 'Gladys' : 'The horse', ...[['(She looks at you. She looks at the wagon. She looks at you again.)'], ['(She’d like it known that she’s walked four hundred miles this year, and nobody has asked her to be in anything.)'], ['(She lets you scratch her nose. This is a great honour. It’s over now.)']][Math.min(n, 2)]); };
const up = (f) => ['mo', 'co', 'ot', 'pi'].filter((k) => f[`b_${k}`]).length;
async function onward(a) {
  if (up(a.f) < 4 || a.f.offwego) return; a.set('offwego'); await a.wait(0.3); await a.say('Mortimer', 'Right. That’s breakfast, if you’re generous. Everybody on.'); await a.say('Dame Ottoline', 'What’s this one called?'); await a.say('Pim', 'Little Wending. Forty people. One pond.'); await a.say('Dame Ottoline', 'I played the Grand in Calder. It had its own weather.'); await a.say('Corvin', 'Forty people, though! That’s nearly three times last week.');
  await a.fadeOut(1); a.level(1); a.f.bag ??= {}; a.f.bag.bun ??= 2; a.f.bag.pasty ??= 1; await a.go('village', 31.5, 43.4, 'front', 0.1);
}
const chat = (key, fn) => async (a, me) => { await fn(a, me); if (!a.f[`b_${key}`]) { a.set(`b_${key}`); await onward(a); } };
function roadcamp() {
  return outdoor({
    title: 'The road, early', w: 42, h: 25, seed: 12, music: ROAD, air: 'petals', wash: '#fff0dc',
    map: { roads: [{ path: [[-1, 19.4], [10, 19], [22, 20], [32, 18.6], [43, 19]], width: 2.6 }, { path: [[14, 19], [15, 14]], width: 3 }], streams: [{ path: [[33, -1], [34, 8], [38, 13], [43, 14]], width: 2 }], cobbles: [] },
    trees: { edge: 2.2, some: 26, bare: [[16, 13, 7.6], [30, 19, 3]] },
    build(k) {
      k.put(M('van'), 9.4, 13.4); k.pool(12.6 * TI, 13.3 * TI, 50, 6); k.put('post', 27.4, 17.2); k.look(27.4, 16.2, 18, 16, ['LITTLE WENDING, 1 MILE. “HOME OF THE THIRD DUCK.”', 'Somebody has crossed out “Third” and written “Best”. Somebody else has crossed that out.']); k.put('stump', 20.6, 14.8); k.put('stump', 13.6, 17); k.put('crate', 8.2, 14.2); k.put('barrel', 7.4, 14);
      k.put('stump', 36.4, 21.6); k.look(36.2, 20.8, 18, 14, async (a) => { if (a.f.stump1) return a.say(null, 'A hollow stump. There’s nothing in it now but a spider who’s been robbed.'); a.set('stump1'); a.coins(12); a.sound.chime(); return a.say(null, 'There’s a hollow in this stump, and somebody has been keeping their savings in it. 12 coins!', '(It’s always worth looking behind things.)'); });
      k.block(17.4, 14.3, 1.3, 0.6); k.look(17, 13.2, 28, 22, 'Porridge. It has a skin on it. The skin has a skin on it.'); k.exit('left', 0, 25, (a) => a.say('Tam', 'We’ve done everywhere that way. They asked us not to do it again.')); k.exit('right', 0, 25, (a) => a.say('Mortimer', 'Oi! Not without the wagon. You’re the one who can lift things.'));
    },
    people: [
      friend('mortimer', 19.6, 15.2, chat('mo', async (a) => a.say('Mortimer', ...[['You’re up. There’s porridge.', 'I say porridge. I built it more than I cooked it.'], ['I’ve mended that wheel again. That’s nine.', 'Nobody applauds a wheel. You notice when it stops, that’s all. I like that about a wheel.']][Math.min(once(a, 'bm'), 1)])), { face: 'left' }),
      friend('ottoline', 20.8, 16.8, chat('ot', async (a) => a.say('Dame Ottoline', ...[['It’s grey, darling. I asked for breakfast, and he’s given me a view of the sea.'], ['My public expects a certain figure. On this, they’ll get a certain outline.']][Math.min(once(a, 'bo'), 1)])), { face: 'left' }),
      friend('pim', 14.4, 16.6, chat('pi', async (a) => a.say('Pim', ...[['Good morning. Did you know you talk in your sleep?', 'You said “after you”. Quite clearly. I wrote it down. I’m sorry, I write everything down.'], ['It’s only a notebook. It’s nothing. It’s mostly crossings-out.']][Math.min(once(a, 'bp'), 1)])), { face: 'right' }),
      friend('corvin', 23.6, 13.6, chat('co', async (a) => a.say('Corvin', ...[['There he is! I’ve been up for hours. I’ve learned the whole of Act Two, and I’ve been thinking about my walk.', 'Watch. This is a miller. And THIS is a miller with a secret.', 'It’s all in the elbows.'], ['You were dreaming about home. You had the face on.', 'I do it too. It’s all right. Eat your porridge. No, don’t.']][Math.min(once(a, 'bc'), 1)])), { face: 'front' }),
      { id: 'gladys', x: 7.2 * TI, y: 17 * TI, face: 'right', talk: gladys, wide: 24, tall: 42, still: true, draw: beast(M('horse')) },
    ],
    under(g, cx, cy, t) { campfire(g, 18 * TI - cx, 14.8 * TI - cy, t); const x = 18 * TI - cx, y = 14.8 * TI - cy; g.fillStyle = '#17101f'; g.fillRect(x - 9, y - 21, 18, 10); g.fillStyle = '#4a4e64'; g.fillRect(x - 8, y - 20, 16, 8); g.fillStyle = '#c9c2d2'; g.fillRect(x - 7, y - 20, 14, 2); for (const d of [-13, 12]) { g.fillStyle = '#5c3826'; g.fillRect(x + d, y - 27, 2, 27); } g.fillRect(x - 13, y - 27, 27, 2); },
    set(a) { if (!a.f.woke) { a.me.lie = true; a.me.x = 16 * TI; a.me.y = 15.6 * TI; } },
    async arrive(a) {
      if (a.f.woke) return; await a.say('Dame Ottoline', 'It’s grey.'); await a.say('Mortimer', 'It’s porridge.'); await a.say('Dame Ottoline', 'It’s looking at me.'); await a.say('Mortimer', 'Then look back.'); await a.wait(0.4); a.me.lie = false; a.me.hop = a.time; a.set('woke'); await a.wait(0.5);
      await a.say('Corvin', 'He’s up! Tam, settle something. Is that breakfast, or is it the ceiling?'); await a.say(null, 'Go and say good morning to everyone. Stand next to somebody and press J or Space, or tap on the right of the screen. Hold K to run.');
    },
    todo: (f) => [{ text: 'Say good morning to Mortimer', done: !!f.b_mo }, { text: 'Say good morning to Dame Ottoline', done: !!f.b_ot }, { text: 'Say good morning to Pim', done: !!f.b_pi }, { text: 'Say good morning to Corvin', done: !!f.b_co }],
  });
}

// ---- 6. The wagon roof -------------------------------------------------------------------------
function roofnight() {
  return outdoor({
    title: 'After the show', w: 40, h: 26, seed: 31, music: CAMP, night: '#3f4488', air: 'fireflies',
    map: { roads: [{ path: [[-1, 20.4], [14, 20], [26, 21], [41, 20]], width: 2.6 }], cobbles: [] }, trees: { edge: 2.4, some: 24, bare: [[20, 14, 8.6]] },
    build(k) { k.put(M('van'), 21, 14); k.pool(24.2 * TI, 13.9 * TI, 50, 6); k.lights.push([18 * TI, 15 * TI, 92, '#ffd9a0'], [23 * TI, 11.6 * TI, 22], [26 * TI, 11.6 * TI, 22]); for (const [x, y] of [[14.6, 16], [21, 17.8], [16.6, 18.4]]) k.put('stump', x, y); k.block(17.4, 14.6, 1.3, 0.6); k.put('crate', 28.2, 14.6); k.look(17, 13.4, 30, 22, 'A good fire. Mortimer says the trick is to build it like a set: solid at the back, and lies at the front.'); const climb = async (a) => { if (await a.ask('Tam', '(Corvin’s up there. There’s a crate, just where you’d want one if you were climbing on to the roof.)', ['Climb up', 'Not yet'])) return; await roof(a); }, waiting = (f) => !f.roofdone; k.look(27.8, 13.4, 28, 24, climb, waiting); k.look(20.8, 12.6, 104, 46, climb, waiting); const no = (a) => a.say('Tam', 'It’s late. And that’s a lot of dark.'); k.exit('left', 0, 26, no); k.exit('right', 0, 26, no); },
    people: [
      friend('mortimer', 14.4, 17, turns('Mortimer', 'r_mo', ['The left side held. I’d like that put on my grave.', '“The left side held.”'], ['That goose bent my second-best hammer. I’ve a mind to offer her a job.']), { face: 'right' }),
      friend('ottoline', 19.8, 18.4, turns('Dame Ottoline', 'r_ot', ['Eleven people, darling. On their feet.', 'I know they were on their feet because there weren’t any chairs. Don’t spoil it.'], ['He was very good tonight, our boy. I shan’t tell him. I told somebody that once, and she went and joined the …', 'Never mind what she joined. Pass me the blanket.']), { face: 'left' }),
      friend('pim', 16.4, 19.6, turns('Pim', 'r_pi', ['He made up the third regret. On the spot. I’ve been trying to find it for a year.', 'I’ve written it down exactly as he said it. I haven’t changed a word. I always change a word.'], ['Is it a strange thing, to be happy about something and also want to throw your pen in the fire?']), { face: 'back' }),
      { id: 'gladys', x: 9.6 * TI, y: 17.4 * TI, face: 'right', talk: gladys, wide: 24, tall: 42, still: true, draw: beast(M('horse')) },
      { ...friend('corvin', 24.4, 10.2, roof, { face: 'front' }), lift: 70, ghost: true, sit: true, when: (f) => !f.roofdone },
    ],
    looksMore: true,
    under(g, cx, cy, t) { campfire(g, 18 * TI - cx, 15.1 * TI - cy, t); },
    set() {}, async arrive(a) { if (a.f.r_seen) return; a.set('r_seen'); await a.say('Corvin', 'Tam! Up here! Come and see, you can see all of it from up here. All both streets.'); await a.say(null, 'Corvin’s on the wagon roof. Go up to the wagon and press J to climb up, when you’re ready. The others might like a word first.'); },
    todo: () => [{ text: 'Climb up and sit with Corvin', done: false }],
  });
}
async function roof(a) {
  const c = a.find('corvin'), m = a.me; await a.walk(m, [28.8, 15.4], [28.4, 13.6]); m.ghost = true; m.lift = 70; m.hop = a.time; m.x = 27.2 * TI; m.y = 10.4 * TI; a.sound.blip(240, 0.1, 0.1); await a.wait(0.25); await a.walk(m, [26.2, 10.2], 40); m.sit = true; m.face = 'front'; await a.cam(25.2, 11, 1); a.tune(LANTERN); await a.wait(1);
  await a.say('Corvin', 'Eleven people.'); await a.say('Tam', 'I counted twelve.'); await a.say('Corvin', 'One was the third duck.'); await a.say('Tam', 'It was very moved.'); await a.wait(0.9);
  await a.say('Corvin', 'See that light? The cottage with the crooked chimney. I’ve been watching it since we got up here. Somebody made some toast. Somebody else came and stole it.', 'That’s all that’s happened. That’s the whole play.', 'I’d be happy with that, you know.'); await a.wait(0.5);
  await a.say('Corvin', 'Do you ever think about just stopping? A house. A really boring house. Somewhere quiet, with a door that sticks.'); await a.wait(0.4);
  const i = await a.ask('Tam', '…', ['“You’d be on the roof doing speeches by Tuesday.”', '“Who’d tell me how to walk like a miller?”', '“And miss Calder? The lights? Eleven whole minutes of applause?”']);
  await a.say('Corvin', ['… Wednesday.', 'You’d be hopeless. You’d walk like a baker.', 'She was lying dead at the time.'][i]); await a.say('Tam', ['Tuesday. By Wednesday you’d have sold tickets.', 'I’d be walking about with no secret at all. You couldn’t do that to me.', 'Then imagine how long they’d clap for somebody who got up again.'][i]); await a.wait(0.4); await a.say('Corvin', 'Ha.'); await a.wait(1); await a.say('Corvin', 'It’d be nice, though.'); await a.say('Tam', 'You’d hate it. Trust me.'); await a.wait(1.3); await a.say('Corvin', 'Yes. No, you’re right. You’re always right.', 'Calder, then.'); await a.wait(0.5); await a.say('Corvin', 'Tam? What did the lantern say to the dark?'); await a.wait(0.4); await a.say('Tam', '“After you.”'); await a.wait(1.6);
  a.set('roofdone'); a.rest(); a.level(2); await a.fadeOut(2.2); await a.card('In the morning the light in the cottage had gone out, and the road went on to Market Tolley.'); m.lift = 0; m.sit = false; m.ghost = false; await a.go('hedgerow', 3, 20.4, 'right', 0.2);
}
export default { places: { heathnight, roadcamp, roofnight } };
