// What people say the first time something happens in a fight, so that nothing has to be explained anywhere else.
// Each happens once in a whole game. The person speaking says what they'd say, and then a line says what it means.
const tell = (who, ...lines) => async (b) => { await b.say(who, lines[0]); for (const l of lines.slice(1)) await b.say(null, l); };
export const HINTS = {
  'hero:ottoline': tell('Dame Ottoline', 'I should like it noted that I am a leading lady, and I do NOT do my own stunts.', 'Ottoline’s Parasol is a heavy move. It breaks through anything that’s braced.'),
  'hero:pim': tell('Pim', 'I’ll just stand here, at the side. I can tell you all your lines, if you forget them.', 'Pim’s Prompt heals a friend. His Footnote’s quick, so it can spoil a big blow.'),
  'hero:mortimer': tell('Mortimer', 'Right. Let’s have a look at what’s holding this lot up.', 'Mortimer’s slow, but he’s hard to hurt. Loose Nail trips somebody, so their turn comes later. The Mallet does exactly what you’d think.'),
  'foe:hog': tell('Tam', '(Prickles. I remember. If it curls up, it wants something heavy.)'),
  'foe:thief': tell('Pim', 'That’s a turnip thief! It’s looking at our lunch!', 'If a thief gets a hand past you, it takes some food, and then it runs. Block it, or beat it before it gets away.'),
  'foe:bat': tell('Dame Ottoline', 'Oh, not BATS. They go for one’s hair.', 'A bat goes round in a circle before it comes down. Count the times round.'),
  'foe:crab': tell('Mortimer', 'Lime crab. It’s got half the quarry on its back. You’ll want something heavy to get it out of there.', 'It stays in its shell until something heavy knocks it out. Leave it alone too long, and it gets back in.'),
  'foe:dust': tell('Pim', 'That’s a miner’s lantern. The dust’s got into it. If you break it, it’ll go BANG.', 'Finish it off with a perfect press, and it goes out quietly.'),
  burst: tell('Mortimer', 'That’s what the dust does. You’ve got to put them out clean.', 'A perfect press on the last blow stops a Dust Lantern from bursting.'),
  wings: tell('Tam', '(That’s what an understudy’s for. Somebody falls down, and somebody goes on.)', 'Whoever’s waiting in the wings steps in if one of you falls. You can choose who waits, under “Company” in the menu.'),
};
