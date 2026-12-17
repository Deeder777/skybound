# Skybound • Order of the Ten Sigils

## Start on Windows

1. Extract the whole archive and keep the folders together.
2. Install Node.js 22 or newer if you do not have it (nodejs.org).
3. Double-click START_GAME.bat and leave its window open. Your browser opens the game, usually at http://127.0.0.1:8080. Nothing is downloaded: the one server library is included.
4. To try multiplayer on one PC, open that address in two windows. Create a private room in one, join with the code in the other, then press Ready in both. Quick Match pairs two waiting players.
5. Online rooms, invitations and Quick Match use the public server at https://skybound-51en.onrender.com, so friends can join from anywhere. The first connection can take a minute. See DEPLOYMENT.md.

Survival Mode, the gallery and Practice vs AI also work without the server: open Skybound.html or Skybound/index.html directly.

## Controls

| Input | Action |
|---|---|
| WASD, mouse | Move, aim |
| Left click | Primary attack. Hold to repeat, or to charge Neris's lance |
| Right click or E | Special. Hold it to steer Aeris's cyclone or drag with Silka |
| E (Chronis only) | Rewind |
| Q (Chronis only) | Haste |
| R | Awakening at 100% |
| Rapid left clicks | Break free when a cyclone, puppet threads or stopped time holds you |
| V | See your knight's face, press again to return |
| Middle mouse, hold | Look around your knight |
| Shift / X / Space / C | Dash and sprint / walk / jump or rise / descend |
| Wheel / Tab / Esc | Zoom / match info / settings |

| Knight | Left click | Right click |
|---|---|---|
| Kael | Sweep: 66 damage. The blade cuts every kind of hostile magic within 6 m and strips wards from whoever it hits | Null field: 52 damage, cancels spells for 4 s |
| Aeris | Gale blades: three crescents, 20 and 10 + 10 | Cyclone flight: fly 6 s and steer a cyclone for up to 3 s, 34 damage a second |
| Neris | Lance: hold to charge, 35 to 117 damage | Tide armour: absorbs 70, lance x1.5, 8 s |
| Nox | Rift: 48 damage, cuts through scenery | Eclipse: eight rifts, 55 damage |
| Chronis | Returning hand: 24 damage going out, 24 coming back | Stasis: stops time up to 3.2 s, click again to shatter for 52 |
| Ignis | Three punches 25, 25, 59, then an ember for 26 | Firefall: leap for 58, then burning ground |
| Volt | Arc bolt: 39 damage | Overdrive: speed and chain strikes, 7 s |
| Lyra | Spatial rend: space tears open at your aim, 34 damage | Gate step: teleport, 55 damage shockwave, and linked portals left at both ends for 5 s |
| Silka | Needle dance: 20 damage, every third throw is three needles of 16 | Fate puppet: guards against shots for 8 s, grabs a targeted rival for 12, flings for 73 |
| Lucent | Refraction: 23 damage, reflects shots | Looking glass: two fighting clones, 8 s |

Breaking free takes eight quick clicks, about a second and a half. After escaping, nobody can hold you again for 2.5 seconds.

Schools are random every round in Quick Match. In a private room each player can choose a character and keep it for the whole match, or stay on random. The two players cannot take the same one. Choices can be changed on the result screen before a rematch. First to three wins.

## Folders

- shared/rules.js: the authoritative combat simulation, used by the server, the AI and client prediction
- client/heroes.js: GLB loading, cel shader, outlines, cloth and hair physics, pose library. Used by the Arena and Survival
- client/fx.js: Survival's own effect and sound functions plus the code that drives them from match state
- client/world.js, play.js, ui.js: arenas, camera, input, networking, menus
- assets/: ten compressed GLB heroes, the fabric atlas, portraits, and copies in assets/offline for play without a server
- art-source/: the Python pipeline that builds the heroes
- tests.cjs, network.test.cjs, tests/: automated tests. Run npm test
- CREDITS.md: asset licences
