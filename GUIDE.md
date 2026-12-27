# Wristmoor guide

## Controls

Every key can be changed in the menu under Controls.

| | Keyboard and mouse | Controller |
|---|---|---|
| Move, look | WASD, mouse or arrows | Sticks |
| Light attack | Left click or J | RB |
| Heavy attack | F, K, or Shift + click | RT |
| Weapon art | V, or block + heavy | LB + RB |
| Block | Right click or C | LB |
| Roll | Space | B |
| Run | Shift | Hold B |
| Jump, hold in the air to glide | Z | L3 |
| Lock on | Q or middle click | R3 |
| Use, climb, talk | E | A |
| Drink from the flask | R | X |
| Throw | G | LT |
| Swap weapon | X or wheel | Y |
| Skills and spells | 1 to 4 | D-pad |
| Quick slots | 5 and 6 | LB + X, LB + B |
| Unheld, when the meter is full | T | Select |
| Dig | B | LB + LT |
| Your people's power | Y | LB + A |
| Sneak | N | LB + R3 |
| Call the hand to ride | H | LB + Y |
| Menu | Tab, I or Esc | Start |

On a phone, the left side of the screen steers, the right side looks, and everything else has a button.

## Digging

Press dig above ground to drop into the tunnels. Down there, face a wall and hold dig to go through it. Press use anywhere to come back up right above where you're standing.

## Peoples

You choose once, after the crash. A save from before this existed can choose in the menu, under You.

| People | Always | Power |
|---|---|---|
| Ordinary | One extra skill point, 10% more embers | Heal 40% and refill stamina |
| Ashling | 8% skill damage, 12 will, gives off light | Set everything near you alight |
| Soaker | 15 health, water doesn't slow or grab you | Three seconds underground, out of reach |
| Slatekin | 7% less damage taken, 10% stance damage | Can't be interrupted, plus a shield |
| Mothfolk | Climb and glide for a third of the stamina, no fall damage, 12 less health | Launch straight up |
| Knucklekin | 7% weapon damage, cheaper blocking | Hands hold everything near you |
| Hollowed | The dead notice you later, 10% backstab damage, 10 less health | They think you're one of them |
| Stilter | Run 12% faster, reach further | Everything near you runs away |

## Towns

Clear out a town and its people come back. Their quests are marked in your journal, and every one you finish gets another house mended. Pick locks with throwing nails: stop the pin inside the gap, three times. To steal from a box somebody owns, sneak first.

Resting at a fire skips the dark. Things that walk in the dark are worth 25% more. Rain and fog make you harder to notice.

## Character builds

Spend points in the order listed. These are the same 10-point builds the test bot fights with. Taking your points back is free the first time.

| Build | Weapon | Points, in order |
|---|---|---|
| Bruiser | Knuckle Maul, or Finger Cleaver to start | Heavy hand ×2, Stomp, Thick skin ×2, Drag, Thick skin, Breaker, Heavy hand, Iron grip |
| Knife fighter | Twin Nails | Quick hands, Flense, Quick hands, Open veins, Snare, Open veins, Quick hands, Opportunist ×2, Vanish |
| Archer | Tendon Bow | Quick hands, Flense, Quick hands, Open veins, Snare, Open veins, Quick hands, Opportunist ×2, Light feet |
| Fire mage | Finger Candle or Nail Rings | Kindling, Ember bolts, Deep well, Slow burn, Ring of fire, Kindling ×2, Feedback, Kindling, Pyre |

To start with the right weapon, pick Rigger (cleaver), Runner (nails), Lookout (bow) or Stoker (candle) at the wreck.

A spell mage puts points in Kindling, Deep well and Feedback, then makes spells in the Spells tab. Two good first ones are Fire and Leech as a bolt, and Frost as a burst. Fire comes with the Stoker. Leech and Frost have to be found or bought.

## Run it, host it

There is no build step and nothing to compile.

    git clone https://github.com/saedarm/Wristmoor
    cd Wristmoor
    python3 -m http.server

Open http://localhost:8000. Opening `index.html` straight from the folder is not supported.

To host it on GitHub Pages, go to Settings, Pages, choose "Deploy from a branch", then `main` and `/ (root)`. Any other static host works too: upload `index.html`, `picture.jpg` and `js/`.

Saves are kept in the browser, so each browser and each address has its own. There are three save slots on the title screen. Settings has a backup you can copy or download, and paste back in anywhere.

## Add things

The scripts are plain files that share one set of names, loaded in the order listed at the bottom of `index.html`. A new file has to be added there.

- **A spell effect:** add it to `EFF` in `js/magic.js`, with a line in `G.spellText`. What it does goes in `G.harm` if it hurts enemies, or `G.spellAct` if it lands on you.
- **A potion, tool or scroll:** add it to `CONS` in `js/pack.js`. Add a line to `MAKE` if it can be made, and to `G.goods` if it can be sold.
- **A town quest:** add it to `SIDE` in `js/towns.js`. The comment above it lists the kinds of step. `by` has to match the name of somebody in `TOWN`.
- **A hat, gloves, boots or cloak:** add it to `GEAR` in `js/wear.js`, then its shape in `Rig.prototype.look`.
- **A people:** add it to `PEOPLE` in `js/wear.js`.
- **A meeting on the road:** add a function to `G.MEET` in `js/beasts.js`. It joins the random pool by itself.
- **An enemy:** add it to `DEF` in `js/actors.js`, then to a region's `foes` list so it turns up. `js/foes.js` has examples.
- **A skill:** add it to `SK` in `js/builds.js`. If it's an active one, it also needs an entry in `ACT`.

Run `node test/play.js` after any change. The README says how to set it up.
