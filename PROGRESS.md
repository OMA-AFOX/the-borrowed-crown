# Progress

**Now:** Little Wending can be played, from "Little Wending" on the title screen. It covers scene 3 of Act 1, the three errands, and stops where the fight with the goose will start. The story, the spec ([SPEC.md](SPEC.md)), the world map and the art style are agreed.

**Next**

1. Arthur walks round Little Wending and says what he'd change. It's the pattern for every other place, so get this right first.
2. Then the long run: the rest of the world in story order, starting in the west, with stand-in battles. Save each finished place to `main` as you go, and update this file, so it can stop and start anywhere.

**How a place is made**

- One file per place in `world/`, such as `world/act1/wending.js`. It holds the map, the people, what they say, the insides of houses and what's left to do. Copy how that one is laid out.
- `engine/game.js` does the walking, bumping, doors, talking and saving. `engine/room.js` builds a room from a short description. `engine/ui.js` is the text windows and menus. `engine/sound.js` plays tunes written like `music/wending.js`.
- `art/ground.js` paints grass, roads, cobbles, water, rocky banks and cliffs. `art/things.js` draws houses, trees, props and furniture. `art/people.js` makes townsfolk from a head, a body and some colours.
- A person's `talk` is a small function: `a.say(name, ...lines)`, `a.ask(name, line, options)`, `a.set(flag)`, and `a.f` for what's happened so far.
- Three rules for writing: everyone has something going on that isn't about you, nobody just gives directions, and the second time you talk to someone they say something new.

**Before publishing a place**, play it with a script like `design/play_wending.py`. It checks that every person, door and thing can be reached, and that the errands can be finished.

**Left on purpose**

- The ending is to be made together with Arthur, and never in a long run by itself.
- Acts 2 to 5 scene by scene, and maps for nine of the ten dangerous places, are planned just before each is built.
- The simulator (`node design/check.mjs`) only tests single fights. It needs to walk whole places before any of them can be called balanced.
- `node design/tables.mjs` puts the battle numbers into SPEC.md. Change numbers in `design/data.mjs`, never in SPEC.md.
