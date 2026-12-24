# Progress

**Now:** Acts 1, 2 and 3 can be played from beginning to end, with stand-in battles. "New game" starts at the very beginning. "Chapters" on the title screen starts anywhere that's finished. Arthur hasn't walked round anything after Little Wending yet.

| Act | Done | Where |
| --- | --- | --- |
| 1 | All thirteen scenes | `world/act1/`: `opening` (scenes 1, 2, 6), `wending` (3 to 5), `hedgerow` (7), `tolley` (8 to 10), `cut` (11 to 13) |
| 2 | All of it | `world/act2/`: `osier`, `lock`, `express`, `calder` |
| 3 | All of it | `world/act3/`: `flight` (the walk back), `north` (the Heath, Hesper, the Stillhouse), `taken` (the Hush, the Crown Engine, the one minute, the Apology) |
| 4 | Next | The deck of the *Apology*, in `taken.js`, is where it starts from |
| 5 | Not started | The ending is Arthur's to make with you |

**Next**

1. Arthur plays what's here and says what he'd change.
2. The world map, then Act 4. Plan each act scene by scene from section 8 of the spec just before building it.
3. The real battles (step 3 in the spec).

**How a place is made**

- One file per place in `world/`. Add it to the list in `world/index.js`, with a starting point for the Chapters menu.
- Outdoor places and dungeons use `outdoor()` from `engine/kit.js`: a map, `build(k)` to put things in it, `people`, `foes`, `arrive(a)` for a scene when you get there, and `todo(f)` for what's left to do. `k` has houses, tall fronts with stairs, decks, bridges, palaces, scaffolding, chests, campfires, lamps and exits. `world/act2/osier.js` is a good example of a town, and `world/act2/lock.js` of a dungeon.
- Rooms use `room()` from `engine/room.js`.
- Conversations and scenes are functions given `a`: `a.say`, `a.ask`, `a.set(flag)`, `a.f`, `a.actor`, `a.walk`, `a.cam`, `a.go(place)`, `a.fight([...])`, `a.stage(...)`, `a.shop(...)`. The list is in `engine/game.js`. An option can be `{ name, off: true }`, which is there to be seen and can't be picked. That's for the lantern.
- `engine/stage.js` runs the plays. `music/tunes.js` has the music. `art/foes.js` and `art/foes2.js` have the enemies, made from lists of shapes.
- `battle/standin.js` is the stand-in for real battles: a plain Attack, Guard, Food and Kneel. Nothing outside `battle/` knows how it works, so it can be replaced freely.
- Three rules for writing: everyone has something going on that isn't about you, nobody just gives directions, and the second time you talk to someone they say something new.

**Before publishing a place**, play it with a script. `design/play.py` has the helpers: start anywhere, click through talk, check that every person, door and thing can be reached (`reach`), and take a picture of the whole map (`full`).

**Left on purpose**

- The ending is to be made together with Arthur, and never in a long run by itself.
- Costumes are found and kept, but they don't do anything until the real battles are in. Food, coins, levels, weapons and socks work.
- The simulator (`node design/check.mjs`) only tests single fights. It needs to walk whole places before any of them can be called balanced.
- `node design/tables.mjs` puts the battle numbers into SPEC.md. Change numbers in `design/data.mjs`, never in SPEC.md.
