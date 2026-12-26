# The cover

**The picture on the site is `stage.html`,** photographed by `cover.py`. Arthur chose it on 25 December 2026. The close-up of Tam, Corvin and the crown described below was up for a few hours first, but next to the other Core games it looked like more of the same. It's kept in `cover.html`.

**The title is smooth, not pixels.** Arthur asked for that on 26 December 2026, with Final Fantasy VI's title as the example. `design/logo.py` draws it.

**For any new Core cover:** look at it in a row with the others. Each should be seen from a different distance and have its own light, not just its own art style.

The Experiments page's picture, made 25 December 2026. Arthur agreed the idea: Tam and Corvin large at the front with the crown between them, sunny on Tam's side and dark on Corvin's, with Corvin's shadow already wearing the crown.

It's drawn in the game's own pixels: 400 x 267, shown three times the size, over the title screen's scenery from `scene.js`. The two of them are sculpted in 3D, then `pixel.py` turns the sculpture into pixel art with the same eight shades per colour as `art/sculpt.js`.

**Hidden on it:** the airship, a face in the crown's red jewel, the shadow, the rest of the company on stage, and Mercy the goose. It mustn't give away more of the story than that.

**Making it again** (Python 3.13 with `bpy scipy scikit-image pillow`, from this folder)
1. `python cast.py x .7` for a quick look, or `python cast.py x 1`: 3 minutes. Then `python ink.py figures.png`, which can be run alone after changing colours or shading. The working file goes in `/tmp/s`, so make that folder first.
2. `cover.html` puts everything together, and `cover.py` photographs it.

`folk.py` has the parts for building people: fox and bird heads, hands, limbs, feathers. Fox Brawl's cover uses it too.
