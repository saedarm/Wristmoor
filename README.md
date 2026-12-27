# Wristmoor

A third-person souls-like that runs in the browser, built from one picture (`picture.jpg`).

You crashed in a wood where the trees are hands, and three of them are holding down the moon. Make them let go, then get back to the wreck.

- Four regions, each with its own ground, hazards and undead
- Hollows: dungeons inside the great trees, with keys, traps, shortcuts and a boss at the bottom
- Builds: three skill trees (Grip, Sleight, Cinder), 9 active skills, 18 destinies that open depending on how you split your points, 9 weapons and 7 coats

## Run it

Any static file server works:

    python3 -m http.server

Then open http://localhost:8000. Needs WebGL 2 and an internet connection for three.js and the fonts.

## Files

- `index.html`: page, HUD and menu styles
- `js/core.js`: seeded random, the dot shader, sound, input
- `js/world.js`: terrain, trees, where places go
- `js/actors.js`: player, enemies, bosses, projectiles
- `js/builds.js`: skills, destinies, coats
- `js/dungeon.js`: hollows
- `js/game.js`: saves, quests, bosses, camera, main loop
- `js/ui.js`: HUD, menus, dialogue
- `js/moon.js`: the moon, cut from the picture

## Test

    npm i playwright three@0.160.0 && npx playwright install chromium
    node test/play.js

A bot fights every enemy and boss, tries each build and skill, walks every hollow layout and loads old saves.
