# Wristmoor

A third-person souls-like that runs in the browser, built from one picture (`picture.jpg`).

You crashed in a wood where the trees are hands, and three of them are holding down the moon. Make them let go, then get back to the wreck.

- Four regions, each with its own ground, hazards, undead and music
- Hollows: dungeons inside the great trees, with keys, traps, shortcuts, a hidden room and a boss. The Well goes down for as long as you can
- Builds: three skill trees, 9 active skills, 18 destinies, 9 weapons with their own combos, running attacks and arts
- Random loot in four rarities, sets, and nine one-of-a-kind weapons
- A home fire that fills with the people you free: a smith, a merchant, a mapmaker and a brewer
- Climb trees, cliffs and the walking giant, and glide back down. Go anywhere in any order, including straight to the last boss
- The other pilot, who hunts you across the run
- Ambushes, a peddler, a walking giant, a red moon, and a hand to ride
- Three longer stories with choices, and four endings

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
- `js/dungeon.js`: hollows and the Well
- `js/loot.js`: items, sets, named weapons, weapon arts
- `js/people.js`: home fire, stories, the other pilot, events, opening, endings
- `js/climb.js`: climbing and gliding
- `js/music.js`: region and boss music
- `js/game.js`: saves, quests, bosses, camera, main loop
- `js/ui.js`: HUD, menus, dialogue
- `js/moon.js`: the moon, cut from the picture

## Test

    npm i playwright three@0.160.0 && npx playwright install chromium
    node test/play.js

A bot fights every enemy and boss, tries each build and skill, walks every hollow layout and loads old saves.
