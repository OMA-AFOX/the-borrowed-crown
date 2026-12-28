# Progress

**What visitors see:** a demo, from the first scene to the end of Little Wending (`DEMO` in `world/index.js`). The whole game so far, with Chapters, is at the same address with `?full` on the end, which is where Arthur tests. The two have separate saved games. When the game's ready for everybody, make `FULL` in `main.js` always true.

**Now (27 December 2026):** the whole of Act 1 has real battles, a finished first dungeon, balanced levelling and recorded music, at `?full`. **Arthur's playing it next**, and his notes decide what's changed before the same treatment goes to Act 2. The demo's untouched until he's happy. Everything after Act 1 can be played with stand-in battles as far as the door of the throne room. The ending's decided and written in [ENDING.md](ENDING.md), and isn't built.

**How the battles sit in the game**
- `battle/real.js` is what `engine/game.js` loads for the whole game only. `known()` in `battle/act1.js` says which fights are real: Act 1's enemies, until `act1` is set. Everything else still uses `battle/standin.js`, and so does the demo. World files can ask `a.real`.
- `battle/act1.js` has the enemies' numbers, who's in the company at each point, and what a fight's worth. You learn less from an enemy the further past it you are, so people who fight everything and people who dodge end up two levels apart and not six.
- `battle/company.js` has Ottoline, Mortimer and Pim's moves, `battle/foes1.js` the enemies of Act 1, `LEARN` in `battle/moves.js` who learns what when, and `battle/words.js` what's said the first time each thing turns up.
- Four go on and one waits in the wings. If somebody falls, the one in the wings steps in. "Company" in the menu says who waits.
- **Kneel has no press.** It's the only move that doesn't need you. Keep that: the last button in the game answers it.
- **The game never gets easier because you're losing** (Arthur, 27 December 2026). Losing tells you what to work on, and offers a lesson with Corvin or leaving it for now. Ordinary enemies come back whenever you rest at a fire, so there's always somewhere to get stronger. Timed presses can still be turned off in Settings, for anybody who can't do them.
- **Levels are earned, never given** (Arthur, 28 December 2026). Avoiding fights has to cost something, and more as the game goes on, without it turning into a grind. The free levels the story used to hand out (`a.level(n)`) do nothing in Act 1 of the whole game. They still work after that, only because those battles are stand-ins: **take them out of each act as its real battles go in.** Being under an enemy's level gets you up to 60% more experience, and enemies come back when you rest, so there's always a way to catch up. Run `node design/try-act1.mjs 200 all`: somebody who fights most of what they meet should never need to go back, and somebody who fights nothing optional should be stopped by a boss until they do.
- `node design/try-act1.mjs [how many] [all]` plays the act in order for three kinds of player at four skills. Its route is `design/act1-route.mjs`, which has to be kept the same as the world files. `python3 design/play_act1.py [first|road|cut|stag]` plays it in a browser, faster than life.
- Music: `RECORDINGS` in `music/band.js` swaps the old little tunes for recorded ones in the whole game. Act 1 has four tunes, played different ways: the lantern, the road, the village, and the crown's three notes, which the kilns, the Kneel and Corvin's humming share. Acts 2 to 5 still have the little ones.

| Act | Done | Where |
| --- | --- | --- |
| 1 | All thirteen scenes | `world/act1/`: `opening` (scenes 1, 2, 6), `wending` (3 to 5), `hedgerow` (7), `tolley` (8 to 10), `cut` (11 to 13) |
| 2 | All of it | `world/act2/`: `osier`, `lock`, `express`, `calder` |
| 3 | All of it | `world/act3/`: `flight` (the walk back), `north` (the Heath, Hesper, the Stillhouse), `taken` (the Hush, the Crown Engine, the one minute, the Apology) |
| 4 | All of it | `world/act4/`: `hub` (the map, what's open, what happens after each chapter), `skerry` (Juniper), `brack` (Mortimer), `fort` (Ottoline), `archive` (Pim), `still` (Hesper), `harrow` (Tam), `dark` (Corvin inside the crown, six scenes), `after` (the old towns again, three islands, the Souldier's field) |
| 5 | Up to the last door | `world/act5/vell.js`: Vell, the dinner table, the six rooms. **Not made:** the throne, Morrow, and everything after |

**The test battle** (27 December 2026) is at `fight.html`, a page of its own that nothing links to: Tam and Corvin against an ordinary group, and against Mercy the goose. It's step 3 of the spec, begun. He's played it and liked it. He agreed this order: the battle, then one whole dungeon, then the story after the demo, then the ending with him, and only then long runs without him.

- `battle/arena.js` is the battle. It takes and gives back what `standin.js` does, so it can replace it. `battle/moves.js` has every move and enemy attack, timed in beats of the music. `battle/poses.js` has enemy drawings that move. `battle/tests.js` has the two fights and their numbers.
- Only Tam, Corvin and three enemies are done. Kneel, Food out of battle, the others and the rest of the enemies are not.
- `node design/try-battle.mjs` plays both fights hundreds of times with the real rules, for five kinds of player. `python3 design/play_battle.py` plays the page with real keys and taps.
- Stand In costs one Nerve less than what it copies. Without that, he could steal every turn for nothing.
- **The game teaches itself.** Arthur wants people to learn from prompts in the game, not from anything written elsewhere. `battle/lesson.js` is the first fight: Corvin shows Tam each thing, everything stops and waits the first time, and then you try it at full speed. When the battles go into the game, this is the first fight. A new rule in the battles needs a moment like this when it first turns up.

**What Arthur said after playing the test battle** (27 December 2026): it was fun, and the boss was "just the right amount of difficult", so leave Mercy's numbers alone. Turn-based is fine, no ATB gauge needed. The music was repetitive and uninspired (he names Nobuo Uematsu), deaths were flat, Nerve wasn't clear, the victory screen was plain text, and he couldn't tell when to press once the ring had gone.

- **Music** is now written in `design/music/scores.py` and recorded by `design/music/make.py` with sampled instruments (FluidR3, free to use). `clash.py` finds notes that rub and `listen.py` measures loudness and the joins. `music/band.js` is what the game loads. Five pieces so far: battle, boss, victory, defeat and the lantern theme. **Only the test page uses them.** If he likes them, the other 27 tunes in `music/tunes.js` get the same treatment. No AI can hear these, so his ear decides.
- **Every blow gives the same warning**, two beats before it lands: a flash on whoever's striking, a ting, and a sound that climbs and peaks as it lands. A new move gets this by itself. Swings have to be slow enough to see: about a beat, with a held breath before them. Never let anything on the screen cover whoever's striking.
- **The ring fades as a move's timing is learnt and comes back after misses** (`know` in `battle/arena.js`), as the "!" does in the Super Mario RPG remake.
- **Steal the Scene can't be used on the same enemy twice in a row** (`wise` in `battle/arena.js`): it has to have two goes first, and shows an eye while it's watching. Arthur beat Mercy too easily by stealing every turn. Stealing a wound-up blow makes Corvin's next hit double, so the best use is a well-timed one. `try-battle.mjs` has two thieves who steal whenever they can, and they should never do better than somebody playing properly.
- **Never stretch a finished pixel drawing to make it breathe.** It doubles or drops rows, and a line ripples through it. `breath()` in `battle/poses.js` draws the enemy again a little fuller instead.
- `battle/spoils.js` is the victory screen: a review in stars, and every press on a line from early to late.
- On the test page Nerve fills up before every fight. SPEC.md says it carries over. Ask him.

**Next**

Arthur has passed the test battle (27 December 2026, evening): "the game feels great", the presses feel good, stealing feels balanced. He's asked for the next piece of work **once his tokens are back**, so wait for him to say so. In this order:

1. **The real battles go into the full game's first act**, in place of `battle/standin.js`, with the lesson as the first fight. The full game (`?full`) only. The public demo stays as it is until he's played this.
2. **Miller's Cut, properly**: the bats, the crab, the lantern and the dungeon's boss with moves, warnings and poses of their own, and everybody who's in the company by then with theirs. Balance the whole way through, not fight by fight: health and food have to run down and come back. His worry from the start is runs of enemies that are too tough with no rest, or too easy.
3. **Levelling up**, which he's singled out as needing the most balancing: `try-battle.mjs` should play the whole first act in order, for a player who fights everything, one who fights two thirds and one who dodges what they can. All three have to be able to finish, and none should be bored.
4. He plays it and says what he'd change. That's the pattern for the other nine dangerous places.
5. The other 27 tunes, recorded like the five on the test page. He said those are "better", which isn't yet "right", so do the ones in the first act and let him hear them in place before doing the rest.
6. The ending, together. Morrow's last piece (12, the colour of her eyes) belongs in the throne room.
7. Whenever: seven of the nine side stories, the costumes' abilities, the last two small islands, the airship's upgrades, a true version of the Company Book.

Still open: does Nerve fill up before every fight (as on the test page) or carry over (as in SPEC.md)? He hasn't said. Fill it up, as he's played it that way and likes it, unless he says otherwise.

**Saving** (27 December 2026): the title screen has Your save, with a file, a link and a way back to the last game. Settings can save a file too. Starting again and Chapters keep the game you had. Every `flag` is let through as it is, so new flags need nothing adding. The demo's saves and the whole game's don't open in each other.

**Things that depend on what the player did**

- `margside`: Ottoline put the parasol down and listened, so Marguerite and her army turn up at Vell. If she didn't, they don't.
- `souldier`: the Souldier has been beaten. One line of Corvin's should be different in the ending because of it (see IDEA.md).
- `hermit`, `pet4`: the hermit and the Pettigrews come to Vell if you've met them.
- `morrow1` to `morrow11`: the pieces of Morrow's story. The twelfth is in the throne room.
- `ch_ju`, `ch_mo`, `ch_ot`, `ch_pi`, `ch_he`, `ch_ta`: chapters finished. Market Tolley goes silent after two, Osier comes back after three, Little Wending goes silent after four, Harrowmere opens after five, and Vell rises after Harrowmere.

**How a place is made**

- One file per place in `world/`. Add it to the list in `world/index.js`, with a starting point for the Chapters menu.
- Outdoor places and dungeons use `outdoor()` from `engine/kit.js`: a map, `build(k)` to put things in it, `people`, `foes`, `arrive(a)` for a scene when you get there, and `todo(f)` for what's left to do. `k` has houses, tall fronts with stairs, decks, bridges, palaces, scaffolding, chests, campfires, lamps and exits. `world/act2/osier.js` is a good example of a town, and `world/act2/lock.js` of a dungeon.
- Rooms use `room()` from `engine/room.js`.
- Conversations and scenes are functions given `a`: `a.say`, `a.ask`, `a.set(flag)`, `a.f`, `a.actor`, `a.walk`, `a.cam`, `a.go(place)`, `a.fight([...])`, `a.stage(...)`, `a.shop(...)`. The list is in `engine/game.js`. An option can be `{ name, off: true }`, which is there to be seen and can't be picked. That's for the lantern.
- `engine/stage.js` runs the plays. `music/tunes.js` has the music. `art/foes.js` to `art/foes4.js` have the enemies (a place has to import the file its enemies are in), made from lists of shapes.
- `battle/standin.js` is the stand-in for real battles: a plain Attack, Guard, Food and Kneel. Nothing outside `battle/` knows how it works, so it can be replaced freely.
- Three rules for writing: everyone has something going on that isn't about you, nobody just gives directions, and the second time you talk to someone they say something new.

- The world map is painted by `art/world.js` and flown over in `engine/fly.js`. To make somewhere you can land, add it to `LAND` in `world/act4/hub.js`.
- An enemy with `touch(a)` does that when it catches you, and there's no fight (the ash children). `asleep` ones can be woken (the crypt).
- `k.ledge` makes a cliff shelf, `k.floor(..., like)` lays a floor in another region's colours, and `a.stage({ camp: true })` uses the soldiers' theatre, because the wagon burned.

- **Controls:** WASD or arrows to move; J, Space or Enter to talk; hold K, Space, Shift or X to run; I, Esc or M for the menu; K or Esc goes back. Settings has "Always run". The big menu is `engine/menu.js`: a new keepsake or piece of Morrow's story needs a line in its lists.
- **Reaching somebody isn't the same as being able to talk to them.** Corvin on the wagon roof couldn't be talked to, and nobody could finish the demo. `python3 design/play_demo.py` plays the demo from start to end with only real key presses, standing only where you can walk (it needs `python3 -m http.server 8123` running). Run it before every publish, and never start a scene by hand to test it.
- The corner note ("Next ...") is the first thing in a place's `todo` that isn't done, so every place needs one that's true.
- **Nothing the game loads can live in `design/`.** The site leaves that folder out. `python3 design/live_check.py` copies the game the way the site does, then starts it. Run it before every publish.

**Before publishing a place**, play it with a script. `design/play.py` has the helpers: start anywhere, click through talk, check that every person, door and thing can be reached (`reach`), and take a picture of the whole map (`full`).

**Left on purpose**

- The ending is to be made together with Arthur, and never in a long run by itself.
- Costumes are found and kept, but they don't do anything until the real battles are in. Food, coins, levels, weapons and socks work.
- The simulator (`node design/check.mjs`) only tests single fights. It needs to walk whole places before any of them can be called balanced.
- `node design/tables.mjs` puts the battle numbers into SPEC.md. Change numbers in `battle/numbers.js`, never in SPEC.md.

## Saving
The game never saves in the middle of a scene (`acting` in `engine/game.js`), only on arriving somewhere, camping, or when a scene is over. A scene cut short by a refresh plays again. Before publishing, run `design/play_demo.py` and also `design/play_demo.py refresh`, which refreshes in the middle of each conversation.

## Errands in any order
People do things in whatever order they like. Mr Plumb wouldn't take his spectacles once the duck was settled, and the demo couldn't be finished. `design/any_order.py` tries every situation in Little Wending and fails if one is a dead end. Run it before publishing.

## The words
Read [WRITING.md](WRITING.md) before writing a line. The whole script was gone over again on 25 December 2026 to follow it.

`design/wander.py` does the same for the whole story: it wanders from any chapter to the last door, doing everything in a random order, and says if it's ever stuck or if a scene breaks. On 25 December 2026 it got there from all 29 starting points. Run `python3 design/wander.py 1 all 40000` after changing any scene (about five minutes). It doesn't check that you can walk to things.
