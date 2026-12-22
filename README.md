# Skybound • Order of the Twenty Sigils

Full game guide: [DOCUMENTATION.md](DOCUMENTATION.md) (modes, controls, all 20 knights, online setup, project files).

## Start on Windows

1. Extract the whole archive and keep the folders together.
2. Install Node.js 22 or newer if you do not have it (nodejs.org).
3. Double-click START_GAME.bat and leave its window open. Your browser opens the game, usually at http://127.0.0.1:8080. Nothing is downloaded: the one server library is included.
4. To try multiplayer on one PC, open that address in two windows. Create a private room in one, join with the code in the other, then press Ready in both.
5. Online rooms and invitations use the public server at https://skybound-51en.onrender.com, so friends can join from anywhere. The first connection can take a minute. See DEPLOYMENT.md.

Survival Mode, the gallery and Practice vs AI also work without the server: open Skybound/index.html directly.

Game controllers: plug in or pair an Xbox or PlayStation controller and press a button; it works in menus and fights, in Classic Survival and its Practice grounds too (D-pad left/right changes school, Y flips to knights 11-20, D-pad up opens the spellbook), and controller players can share rooms with keyboard players.

Languages: English, Russian and Uzbek (picker in the top-right of the main menu, in Settings, and beside Sound in Classic Survival). Every knight has its own shot sound.

Survival Mode: pick any of the twenty knights (or a random one each wave) and hold out against endless waves of AI knights, with a boss every fifth wave (the dragon Vharzul on waves 5, 15, 25…). It uses the same rules as every other mode, so new knights appear there automatically. Classic Survival, the original valley-and-monsters game (five waves plus Practice grounds), is available from the Survival screen and from Skybound.html. It has all twenty knights: 1-0 picks a school, Z flips between knights 1-10 and 11-20, Tab opens the spellbook. It reads names, colours, damage, cooldowns and cast times from shared/rules.js, so it stays in step with the rest of the game.

## Controls

| Input | Action |
|---|---|
| WASD, mouse | Move, aim |
| Left click | Primary attack. Hold to repeat, or to charge Neris's lance |
| Right click or E | Special. Hold it to steer Aeris's cyclone or drag with Silka |
| E (Chronis only) | Rewind |
| Q (Chronis only) | Haste |
| R | Ultimate at 100%: a 10-second awakening plus the knight's mega skill |
| Esc | Pause menu (Practice really pauses; online the match goes on) |
| Rapid left clicks | Break free when a cyclone, puppet threads or stopped time holds you |
| V | See your knight's face, press again to return |
| Middle mouse, hold | Look around your knight |
| Shift / X / Space / C | Dash and sprint / walk / jump or rise / descend |
| Wheel / Tab / Esc | Zoom / match info / settings |

| Knight | Left click | Right click |
|---|---|---|
| Deeder | Sweep: 66 damage. The blade cuts every kind of hostile magic within 6 m and strips wards from whoever it hits | Null field: 52 damage, cancels spells for 4 s |
| Aeris | Gale blades: three crescents, 20 and 10 + 10 | Cyclone flight: fly 6 s and steer a cyclone for up to 3 s, 34 damage a second |
| Neris | Lance: hold to charge, 35 to 117 damage | Tide armour: absorbs 70, lance x1.5, 8 s |
| Nox | Rift: 48 damage, cuts through scenery | Eclipse: eight rifts, 55 damage |
| Chronis | Returning hand: 24 damage going out, 24 coming back | Stasis: stops time up to 3.2 s, click again to shatter for 52 |
| Ignis | Three punches 25, 25, 59, then an ember for 26 | Firefall: leap for 58, then burning ground |
| Volt | Arc bolt: 39 damage | Overdrive: speed and chain strikes, 7 s |
| Lyra | Spatial rend: space tears open at your aim, 34 damage | Gate step: teleport, 55 damage shockwave, and linked portals left at both ends for 5 s |
| Silka | Needle dance: 20 damage, every third throw is three needles of 16 | Fate puppet: guards against shots for 8 s, grabs a targeted rival for 12, flings for 73 |
| Lucent | Refraction: 23 damage, reflects shots | Looking glass: two fighting clones, 8 s |
| Orin (Gravity) | Gravity orb: 46 damage, knocks fliers down and slows | Crushing well: pins and slows inside, 18 damage every half second |
| Rosalind (Thorn) | Thorn lash: 32 damage in an 8 m arc, slows | Briar snare: 40 damage and roots for 1.6 s (click to escape) |
| Mercia (Mercury) | Quicksilver needles: three droplets of 13 | Liquid shell: absorbs 90 for 6 s, then splashes for 40 around her |
| Garrick (Steel) | Steel lance: 50 damage, pierces every enemy in line | Iron charge: armoured rush hitting for 65, takes 40% less damage for 4 s |
| Vespera (Poison) | Venom dart: 18 damage plus poison that stacks to 24 a second | Miasma: cloud that poisons and weakens enemies' attacks by 25% |
| Kasim (Sand) | Sand wave: 36 damage along the ground, 24 m | Quicksand: drags enemies to its centre, slows and grounds, 12 every half second |
| Celestine (Crystal) | Crystal shards: a fan of five, 13 each | Prism prison: 35 damage and encases for 1.5 s (click to escape) |
| Morwen (Blood) | Blood lance: 30 damage, heals her 35% of it | Crimson pact: costs 80 HP; 6 s of +35% damage and stronger lifesteal |
| Ossian (Bone) | Bone spear: 44 damage | Ossuary cage: absorbs 100 for 5 s; enemies close by take 20 every half second |
| Astrea (Starlight) | Star bolt: 32 damage, homes in on the enemy you face | Meteor fall: 70 damage after 0.7 s, breaks scenery |

Ultimates (R): Deeder Oblivion Cleave (cuts all magic, 150 around him) · Aeris Hurricane Domain (giant cyclone) · Neris Leviathan Wave (five great water waves) · Nox Endless Night (16 rifts) · Chronis Frozen Eternity (stops time for every enemy within 22 m; right click shatters it) · Ignis Volcanic Cataclysm (meteor rain and burning ground) · Volt Thunderstorm Barrage (nine lightning strikes on enemies) · Lyra Dimensional Collapse (pulls enemies into a tear) · Silka Web of Destiny (binds enemies within 15 m) · Lucent Palace of Reflections (reflects every shot, clones, 12 shards) · Orin Event Horizon (black hole, then 150 implosion) · Rosalind Crimson Garden (thorns under every nearby enemy, heals her 120) · Mercia Silver Deluge (mercury rain) · Garrick Sword Forest (a line of blades, 140 once per enemy) · Vespera Plague Bloom (30 plus 160 poison on every enemy within 18 m) · Kasim Desert Tomb (sand vortex, then 140) · Celestine Crystal Cathedral (crystals under every enemy within 11 m, 120 and a short encasing) · Morwen Sanguine Moon (110 to every enemy within 16 m, heals half) · Ossian Graveyard Rise (three rings of bone spikes, 130) · Astrea Supernova (130 around her plus twelve stars).

Right-click specials recharge 50% slower than before, in both modes. Shots follow the crosshair into the sky, so flying knights can be hit.

Breaking free takes eight quick clicks, about a second and a half. After escaping, nobody can hold you again for 2.5 seconds.

Private rooms have four modes, chosen by the host: 1v1, 2v2, 1v1v1 and 1v1v1v1. In 2v2 each player picks a team with Switch team, and teammates cannot hurt each other. In the bigger modes empty seats are played by the AI (the host sets its level), the match starts when everyone in the room is Ready, and a player who leaves is replaced by the AI. Your attacks and aim lock go to the enemy nearest your crosshair; area attacks and the cyclone can catch several enemies. First team or player to win three rounds wins.

In Practice vs AI and in private rooms you can choose a character and keep it for the whole match, or stay on random and get a different one each round. The AI is always random. Two players in a room cannot take the same one. Choices can be changed on the result screen before a rematch. First to three wins.

## Folders

- shared/rules.js: the authoritative combat simulation, used by the server, the AI and client prediction
- client/heroes.js: GLB loading, cel shader, outlines, cloth and hair physics, pose library. Used by the Arena and Survival
- client/fx.js: Survival's own effect and sound functions plus the code that drives them from match state
- client/world.js, play.js, ui.js: arenas, camera, input, networking, menus
- assets/: ten compressed GLB heroes, the fabric atlas, portraits, and copies in assets/offline for play without a server
- art-source/: the Python pipeline that builds the heroes
- tests.cjs, network.test.cjs, tests/: automated tests. Run npm test
- CREDITS.md: asset licences
