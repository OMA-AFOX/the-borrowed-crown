# Fox Fables: The Borrowed Crown

**Fox Fables** is the name of the series, so that later games can share it. Arthur chose it on 26 December 2026, because "The Borrowed Crown" didn't sound epic by itself. The repository, the web address and the saved games keep the old name.

A role-playing game in the style of the 16-bit classics, about two childhood friends in a travelling theatre, and an old crown at the bottom of the props box that should have stayed lost.

**Under construction.** The title screen and the first village can be played at [afox.im/experiments/the-borrowed-crown](https://afox.im/experiments/the-borrowed-crown/).

- [IDEA.md](IDEA.md): what the game is, and what's still to decide. It gives away the whole story, including the ending.
- [SPEC.md](SPEC.md): the full plan. World, map, battles, enemies, bosses and build order.
- [PROGRESS.md](PROGRESS.md): what's done, and what's next.

## Files

Plain HTML, CSS and JavaScript, with nothing to install or build. Run it with `npx serve .`

- `sprites.js`: the six characters, drawn as rows of letters, from the front and the side.
- `window.js`: the text windows.
- `scene.js`: the title picture, all drawn in code.
- `main.js`: the title screen's menu and its short scene.
- `engine/`, `world/`, `art/`, `music/`: the game itself. [PROGRESS.md](PROGRESS.md) explains how they fit together.
- `design/logo.py`: makes the two title pictures.
- `design/world-map.py`: draws the sketch of the world map.
- `battle/numbers.js`: the battle numbers. `design/check.mjs` tests them, and `design/tables.mjs` puts them into SPEC.md.

This repo has no website of its own. [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch when it's deployed.

Fonts: [Jersey 10](https://fonts.google.com/specimen/Jersey+10), and [Cinzel Decorative](https://fonts.google.com/specimen/Cinzel+Decorative) for the title. Both use the SIL Open Font License.
