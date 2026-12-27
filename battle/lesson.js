// The first fight, where Corvin shows Tam how it's done. You learn each thing by doing it: the first time, everything stops and waits
// for the press, and after that you try it at full speed. Nobody can fall over until it's finished.
/** `key` is how to press on this machine: 'Press J' or 'Tap'. `rings` is false if the timing ring's been turned off */
export const lesson = ({ key, rings, timed }) => async (b, line) => {
  const [tam, corvin] = b.heroes, [sprat, hog] = b.foes, now = timed ? `Now! ${key}!` : null, done = () => b.over;
  /** Tries something at full speed until it goes well, three times at the most */
  const practise = async (go, early, late) => { for (let i = 0; i < 3; i++) { const [m] = (await go()) ?? []; if (done() || !timed || m?.mark) return true; if (i < 2) await b.say('Corvin', m?.word === 'Early' ? early : m?.word ? late : 'You didn’t press anything! Have another go.'); if (done()) return false; } return false; };
  b.stance(hog, 'brace');
  await b.say('Corvin', 'Don’t move, Tam. We’re being looked at.'); await b.say('Tam', 'I’ve only ever hit people who’d agreed to fall over.'); await b.say('Corvin', 'Then watch me first.'); if (done()) return;

  // 1. Pressing as you hit
  await b.hero(corvin, { only: 'attack', on: sprat, hold: now }); if (done()) return;
  if (timed) { await b.say('Corvin', 'See? It’s only a cue. You don’t come in when the sword goes up. You come in when it lands.'); await b.say(null, `This time it won’t wait for you. ${key} just as the blow lands${rings ? ', when the ring closes' : ''}.`); }
  if (timed) await b.say(null, 'Every blow warns you first: a flash, then a sound that climbs. Press when it gets to the top.');
  const hit = await practise(() => b.hero(tam, { only: 'attack', on: sprat }), 'Too early. Wait for the sword to get there.', 'A bit late. Press as it lands, not after.'); if (done()) return;
  await b.say('Corvin', hit ? 'There! You’re a natural.' : 'You’ll get it. It took me a week.'); if (done()) return;

  // 2. Pressing as you're hit
  if (timed) { await b.say(null, `Its turn. ${key} just as it reaches you, and it’ll hurt less.`); await b.foe(sprat, { what: 'dash', on: tam, hold: now }); if (done()) return; await b.say('Corvin', 'Good! Again, and this time it won’t wait.');
    const ok = await practise(() => b.foe(sprat, { what: 'dash', on: tam }), 'Too early. Let it get right up to you.', 'A bit late. Press as it touches you.'); if (done()) return; await b.say('Tam', ok ? 'That hardly hurt at all!' : 'I think I’m getting the idea. Ow.'); if (done()) return; }

  // 3. A warning, a quick move, and Nerve
  await b.foe(sprat, { what: 'windup' }); if (done()) return; await b.say('Tam', 'Why’s it scrunching itself up like that?'); await b.say('Corvin', 'Because it’s about to do something horrible. Get in first!');
  b.point('nerve'); await b.say(null, 'Red marks mean a big blow is coming. A quick move stops it. Quick Step costs 1 Nerve. You both share it, and it’s full at the start of every fight.'); if (done()) return;
  await b.hero(tam, { only: 'quick', on: sprat, hold: now }); if (done()) return;
  await b.say(null, 'It’s off balance. It misses its next turn, and everything hurts it more.'); await b.say(null, timed ? 'And that press was perfect, so you got the Nerve back. Guarding gives you 1 as well.' : 'Nerve comes back when you guard.'); b.point(null); if (done()) return;

  // 4. A shield, and a heavy move
  await b.say('Corvin', 'What about the big one? It’s just sitting there. This’ll be easy.'); await b.hero(corvin, { only: 'attack', on: hog }); if (done()) return;
  await b.say('Corvin', 'Ow! It’s all prickles!'); await b.say(null, 'A shield means it’s braced, and ordinary hits hardly touch it. A heavy move breaks through.'); if (done()) return;
  await b.hero(tam, { only: 'hands', on: hog, hold: now }); if (done()) return;
  await b.say('Tam', 'I did that! Did you see? That was me!'); await b.say('Corvin', 'I saw. Now let me show off.'); if (done()) return;

  // 5. More than one press, and Tam doing what Corvin does
  if (timed) await b.say(null, 'Some moves have a rhythm. This one has three presses: tap, tap … tap.'); b.setNerve(10); await b.hero(corvin, { only: 'flourish', on: sprat, hold: now }); if (done()) return;
  await b.say('Tam', 'I know that one. I’ve watched you do it from the wings a hundred times.'); await b.say(null, 'Stand In copies whatever Corvin did last, and costs less than it cost him.'); if (done()) return;
  await b.hero(tam, { only: 'standin', on: sprat, hold: now }); if (done()) return;
  await b.say('Corvin', 'That’s my bit! You did my bit!'); await b.say('Tam', 'I’m your understudy. I know all your bits.'); if (done()) return;

  // And then it's up to you
  for (const h of b.heroes) h.hp = h.max; for (const f of b.foes) { f.hp = Math.max(f.hp, Math.round(f.max * 0.55)); f.stance = null; f.away = f.skip = false; f.last = null; } b.setNerve(10); line();
  await b.say(null, 'The faces along the top show whose turn is next. Everything else says what it does when you point at it.'); await b.say('Corvin', 'Right. Let’s finish this together.');
};
