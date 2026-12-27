# Wristmoor

A third-person souls-like that runs in the browser, built from one picture (`picture.jpg`).

You crashed in a wood where the trees are hands, and three of them are holding down the moon. Make them let go, then get back to the wreck.

## Run it

Any static file server works:

    python3 -m http.server

Then open http://localhost:8000. Needs WebGL 2 and an internet connection for three.js and the fonts.

## Files

- `index.html`: page, HUD and menu styles
- `js/core.js`: seeded random, the dot shader, sound, input
- `js/world.js`: terrain, trees, where places go
- `js/actors.js`: player, enemies, bosses, projectiles
- `js/game.js`: saves, quests, bosses, camera, main loop
- `js/ui.js`: HUD, menus, dialogue
- `js/moon.js`: the moon, cut from the picture
