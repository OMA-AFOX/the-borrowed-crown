// Every number in the battles. SPEC.md's tables are made from this file by `node design/tables.mjs`,
// and `node design/check.mjs` plays the fights to see whether they're fair.
export const RULES = { good: 1.2, perfect: 1.4, blockGood: 0.75, blockPerfect: 0.5, offBalance: 1.5, items: 4 };

/** What an average member of the company has at a level, gear included. */
export const at = (level) => ({ hp: Math.round(38 + level * 9.5), attack: Math.round(9 + level * 2.7), defence: Math.round(4 + level * 1.5), speed: 10 });
/** damage = attack × move strength × timing − half the target's defence, and never less than 1 */
export const damage = (attack, power, defence, times = 1) => Math.max(1, Math.round(attack * power * times - defence / 2));

export const COMPANY = [
  // hp, attack, defence and speed are multipliers on the average
  { id: 'tam', name: 'Tam', hp: 1, attack: 1, defence: 1, speed: 1.1, from: 'Start' },
  { id: 'corvin', name: 'Corvin', hp: 0.9, attack: 1.2, defence: 0.85, speed: 1.2, from: 'Start to the end of Act 2' },
  { id: 'ottoline', name: 'Ottoline', hp: 0.95, attack: 1.15, defence: 0.9, speed: 0.8, from: 'Start' },
  { id: 'mortimer', name: 'Mortimer', hp: 1.3, attack: 0.95, defence: 1.3, speed: 0.75, from: 'Start' },
  { id: 'pim', name: 'Pim', hp: 0.8, attack: 0.75, defence: 0.85, speed: 1.05, from: 'Start. Away from late Act 3 until his chapter' },
  { id: 'juniper', name: 'Juniper', hp: 0.95, attack: 1.1, defence: 0.9, speed: 1.3, from: 'Act 2' },
  { id: 'hesper', name: 'Hesper', hp: 1, attack: 1.25, defence: 0.95, speed: 1.15, from: 'Act 3' },
];

const e = (name, where, level, hits, bite, speed, stances, habit) => ({ name, where, level, hits, bite, speed, stances, habit });
/**
 * hits: average, well-timed hits needed to beat it. bite: how hard it strikes, where 1 takes about a sixth of someone's health.
 * Stances: B braced, W winding up, C circling, H hidden.
 */
export const ENEMIES = [
  e('Hedge Sprat', 'The Patchwork', 1, 1.6, 0.8, 10, 'W', 'Runs headlong at you, then needs a sit down'),
  e('Turnip Thief', 'The Patchwork', 2, 2, 0.8, 12, 'W', 'Steals an item and leaves after three turns'),
  e('Bramble Hog', 'The Patchwork', 3, 2.8, 1, 7, 'B', 'Curls up. Hitting it lightly while curled hurts you'),
  e('Toll Brother', 'The Patchwork', 3, 2.4, 1, 10, 'BW', 'Polite. Asks for money first'),
  e('Quarry Bat', "Miller's Cut", 4, 1.8, 0.8, 14, 'W', 'Comes in threes'),
  e('Lime Crab', "Miller's Cut", 5, 3.2, 1, 6, 'B', 'Grows its shell back if left alone for two turns'),
  e('Dust Lantern', "Miller's Cut", 5, 2.2, 1.1, 10, 'W', 'Bursts when beaten, unless the last hit was perfect'),
  e('Reed Snapper', 'The Long River', 7, 2.4, 1, 11, 'BW', 'Drags someone under for a turn'),
  e('Wet Sexton', 'The Long River', 8, 3, 1, 8, 'W', 'A frog undertaker. Measures you first, then hits exactly that hard'),
  e('Lamp Eel', 'The Drowned Lock', 8, 2, 1.2, 13, 'W', 'Shocks everyone who is soaked'),
  e('Lock Ghoul', 'The Drowned Lock', 9, 3.4, 1, 7, 'B', 'Holds a gate shut in front of its friends'),
  e('River Reeve', 'The Long River', 10, 2.6, 1, 10, 'BW', 'Calls another one if you take too long'),
  e('Rail Rat', 'The Express', 10, 1.9, 0.9, 14, 'W', 'Uncouples things'),
  e('Footman', 'Calder', 11, 2.6, 1, 10, 'BW', 'Fights only while someone important is watching'),
  e('Gilt Mastiff', 'Calder', 12, 3.4, 1.2, 9, 'BW', 'Gets stronger when its handler is hit'),
  e('Hushed Villager', 'Anywhere in the Hush', 13, 2.2, 0.6, 6, 'B', 'Not an enemy. Defend for three turns and they stop'),
  e('Crown Guard', 'Act 3 onwards', 13, 3, 1, 10, 'BW', 'Protects whoever is behind him'),
  e('Crown Lancer', 'Act 3 onwards', 14, 2.4, 1.3, 11, 'WC', 'Two turns to charge, one to land'),
  e('Tin Drummer', 'Act 3 onwards', 14, 2, 0.6, 9, 'H', "Changes the beat of everyone's presses"),
  e('Moor Wisp', 'The Heath', 15, 1.8, 1, 14, 'CH', 'Looks like a lantern in a window'),
  e('Peat Hound', 'The Heath', 15, 2.6, 1.1, 12, 'C', 'Hunts in pairs, one on each side'),
  e('Cliff Harrier', 'The Kites', 19, 2.2, 1.1, 15, 'CW', 'Out of reach every other turn, except to Juniper'),
  e('Rope Spider', 'The Kites', 19, 2.8, 1, 9, 'H', 'Ties two of you together, so you share damage'),
  e('Gale Kite', 'The Kites', 20, 2, 1.2, 13, 'C', 'Blows your order of turns about'),
  e('Rust Mason', 'Brack', 20, 3.4, 1, 7, 'B', 'Rebuilds walls you knock down'),
  e('Slag Beetle', 'Brack', 21, 3, 1.1, 8, 'BW', 'Burns anyone who hits it by hand'),
  e('Loose Cog', 'Brack', 21, 1.8, 1, 14, 'C', 'Joins on to a bigger machine if there is one'),
  e('Snow Verger', 'The Stillhouse', 21, 2.8, 1, 9, 'BH', 'Silences commands until it is hit'),
  e('Bell Moth', 'The Stillhouse', 22, 2, 0.9, 13, 'H', 'Sends people to sleep. Loud moves wake them'),
  e('Ink Stoat', 'The Archive', 22, 2.2, 1.2, 15, 'CH', 'Crosses out one of your moves for the fight'),
  e('Paper Knight', 'The Archive', 22, 3, 1.1, 9, 'BW', 'Folds into something else at half health'),
  e('General’s Veteran', 'Fort Marguerite', 23, 3.2, 1.2, 10, 'BWC', 'Learns the kind of move you use most, and braces for it'),
  e('Field Surgeon', 'Fort Marguerite', 23, 2.2, 0.7, 11, 'H', 'Heals the others. Will stop if you ask nicely'),
  e('Ash Child', 'Harrowmere', 24, 1.6, 0.8, 10, 'H', 'Only a memory. Follows Tam'),
  e('Drowned Courtier', 'The Hollow Court', 27, 3, 1.1, 9, 'BH', 'Still bowing'),
  e('Court Physician', 'The Hollow Court', 27, 2.6, 1.2, 11, 'WH', 'Takes your statuses and gives you worse ones'),
  e('Salt Horse', 'The Hollow Court', 28, 2.8, 1.4, 13, 'WC', 'Charges the whole company'),
  e('Grief', 'The Hollow Court', 28, 2.4, 1.2, 10, 'CH', 'Takes the shape of someone you know'),
];

const b = (name, act, level, rounds, bite, speed, stances, twist) => ({ name, act, level, rounds, bite, speed, stances, twist });
/** rounds: how many times round the turn order the fight should last for an average player */
export const BOSSES = [
  b('The Ferryman’s Goose', '1', 2, 4, 1.1, 10, 'W', 'Teaches blocking. It hisses exactly on the beat'),
  b('Bess Tolliver and Brothers', '1', 4, 6, 1.1, 10, 'BW', 'Three polite bandits. Beat Bess first and the others apologise'),
  b('The Stag in the Cut', '1', 6, 7, 1.2, 9, 'BW', 'At a third of its health it lowers its antlers for a blow nobody survives. **Kneel, for the first time**'),
  b('Lockjaw', '2', 9, 7, 1.2, 9, 'BW', 'A pike the size of the lock. Open and shut the gates to strand it'),
  b('The Nightjar Express', '2', 11, 7, 1.1, 12, 'BW', 'Fought along the roof of a train, one carriage at a time. Tunnels force everyone to duck on the beat'),
  b('The Duke’s Champion', '2', 12, 8, 1.3, 10, 'BW', 'Better than you, and he knows it. **Kneel, for the second time.** Corvin doesn’t stop when you tell him to'),
  b('Hesper', '3', 13, 7, 1.2, 12, 'WC', 'Alone against four. Names one of you and hits harder every turn. Stops when you protect a stranger'),
  b('The Hush at Osier', '3', 16, 8, 1, 8, 'BH', 'A whole town that has stopped caring. You aren’t there to win. You’re holding the bridge while people get out'),
  b('Corvin, Crowned', '3', 18, 9, 1.2, 12, 'BWC', 'He uses the moves you taught him. Ends when you knock the crown off, and for one minute he’s himself'),
  b('General Marguerite', '4 · Ottoline', 22, 8, 1.2, 11, 'BWC', 'Better at this than her mother. Can be beaten, or listened to'),
  b('The Wallbreaker', '4 · Mortimer', 22, 9, 1.3, 7, 'BW', 'His own machine, still running. He knows where the bolts are'),
  b('The Updraught', '4 · Juniper', 22, 8, 1.2, 14, 'CW', 'A storm bird around the wreck. Someone has to let go of the rope'),
  b('The Archivist', '4 · Pim', 22, 8, 1.1, 10, 'BH', 'Reads your next turn aloud. Pim has to do something nobody would write'),
  b('Abbot Sorrel', '4 · Hesper', 22, 8, 1.2, 10, 'BWCH', 'Raised her. Believes the only safe wearer is a dead one'),
  b('Morrow, in Corvin’s Coat', '5', 28, 10, 1.2, 12, 'BWCH', 'Fights as the company does, with a move from each of you'),
  b('Morrow', '5', 30, 13, 1.25, 11, 'BWCH', '**Kneel, against you.** Three slow beats, a held breath, and one more'),
];
/** Tam fights him alone. blows: well-timed answers it takes. */
export const SOULDIER = { name: 'The Souldier', level: 34, blows: 27, bite: 1.25, speed: 12 };

const biteToAttack = (bite, level) => { const p = at(level); return Math.round(p.hp * bite / 6 + p.defence / 2); };
export const enemyStats = (x) => {
  const p = at(x.level), defence = Math.round(3 + x.level * 1.3), hit = damage(p.attack, 1, defence, RULES.good);
  const hp = x.hits ? hit * x.hits : hit * 4 * 1.12 * x.rounds;
  const round = (n) => (n < 100 ? Math.round(n) : n < 1000 ? Math.round(n / 5) * 5 : Math.round(n / 50) * 50);
  // Quick bosses strike more often, so each blow is lighter
  const bite = x.rounds ? (x.bite * 1.55) / (x.speed / 10) : x.bite * 1.3;
  return { hp: round(hp), attack: biteToAttack(bite, x.level), defence, speed: x.speed };
};
export const souldierStats = () => { const p = at(30), s = SOULDIER, defence = 46; return { hp: Math.round(damage(p.attack, 1.15, defence, RULES.perfect) * s.blows / 50) * 50, attack: biteToAttack(s.bite, 30), defence, speed: s.speed }; };
