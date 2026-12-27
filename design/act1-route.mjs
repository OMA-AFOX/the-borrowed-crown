// The fights of Act 1 in the order most people meet them, with the rests, the food and the shops in between. Keep it the same as world/act1/*.js.
// must: it can't be walked round. tight: it's in a narrow place, so it's hard to walk round
export const ROUTE = [
  { name: 'Breakfast (the lesson)', ids: ['sprat', 'hog'], o: { hp: 0.8, bite: 0.7, level: 1 }, must: true }, { name: 'morning', rest: true, find: { bun: 1 } },
  { name: 'Mercy', ids: ['goose'], must: true, boss: true }, { name: 'the roof', level: 2, rest: true, set: { hedge: true } },
  { name: 'sprat', ids: ['sprat', 'sprat'] }, { name: 'two sprats', ids: ['sprat', 'sprat', 'sprat'] }, { name: 'sleeping hog', ids: ['hog'], asleep: true, find: { pasty: 2 } }, { name: 'thief and sprat', ids: ['thief', 'sprat'], find: { coins: 40 } },
  { name: 'the stream', rest: true }, { name: 'three sprats', ids: ['sprat', 'sprat', 'sprat'] }, { name: 'hog and thief', ids: ['hog', 'thief'], find: { egg: 1, bun: 2 } }, { name: 'two thieves', ids: ['thief', 'thief'] }, { name: 'hog', ids: ['hog'] }, { name: 'sprat and hog', ids: ['sprat', 'hog'], tight: true },
  { name: 'Bess and the boys', ids: ['brother', 'bess', 'brother2'], team: ['tam', 'corvin', 'ottoline', 'mortimer', 'pim'], must: true, boss: true, level: 3 }, { name: 'Tolley', level: 4, set: { bess: true, crowned: true }, rest: true, shop: true, save: 60 }, { name: 'the Cut', level: 5, find: { pasty: 1, bun: 1, coins: 60 } },
  { name: 'bat', ids: ['bat', 'bat'] }, { name: 'lantern', ids: ['dust'] }, { name: 'two bats', ids: ['bat', 'bat', 'bat'] }, { name: 'bats by the crane', ids: ['bat', 'bat'] }, { name: 'lantern and bat', ids: ['dust', 'bat'] }, { name: 'the kilns', rest: true },
  { name: 'bats in the dark', ids: ['bat', 'bat', 'bat'], tight: true }, { name: 'crab and bat', ids: ['crab', 'bat'] }, { name: 'the very large crab', ids: [{ id: 'crab', hp: 2.2 }], must: true, find: { egg: 1, pasty: 1 } }, { name: 'crab and lantern', ids: ['crab', 'dust'], tight: true }, { name: 'two lanterns', ids: ['dust', 'dust'] }, { name: 'three bats', ids: ['bat', 'bat', 'bat'], tight: true }, { name: 'the fire', rest: true }, { name: 'lantern and crab', ids: ['dust', 'crab'], tight: true },
  { name: 'The Stag', ids: ['stag'], must: true, boss: true, kneels: true, level: 5 },
];
