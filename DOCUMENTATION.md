# Skybound — Game Documentation

Dec 20, 2026 · @Deeder

## Overview

Skybound is a 3D anime magic-duel game that runs in the web browser, with 20 playable knights, each from a different school of magic. You can play it online at [skybound-51en.onrender.com](https://skybound-51en.onrender.com) or from a copy on a Windows PC.

| Part | What it is |
| --- | --- |
| Arena duels | 1v1, 2v2 and free-for-all (3 or 4 players) in private rooms with friends; empty seats are filled by AI |
| Practice vs AI | Offline duels against a computer knight at four difficulty levels |
| Survival Mode | Endless waves of AI knights with a boss every fifth wave |
| Classic Survival | The original valley game: five waves of monsters, plus Practice grounds |
| Character Gallery and Spellbook | View every knight up close and preview their attacks |

Every mode uses the same combat rules, so a knight fights the same way everywhere. Keyboard and mouse or a game controller both work, and the game comes in English, Russian and Uzbek.

## Getting started

The quickest way in is the website; the Windows copy is for playing from your own PC.

**Online (any computer with Chrome or Edge)**

1. Open [skybound-51en.onrender.com](https://skybound-51en.onrender.com). If nobody has played for 15 minutes, the server needs about a minute to wake up; a “Bad Gateway” page in that minute is normal, so wait and reload.
2. Type a knight name on the main menu, then pick a mode.

**Windows copy (Skybound.zip)**

1. Extract the whole archive and keep the folders together.
2. Install Node.js 22 or newer from nodejs.org.
3. Double-click START\_GAME.bat and leave its window open. The game opens in your browser at http://127.0.0.1:8080.
4. Online rooms from this copy still use the public server, so friends can join from anywhere.

**Without any server:** open Skybound/index.html directly for Practice vs AI, Survival, the gallery and the spellbook. Skybound.html in the top folder opens Classic Survival.

## Game modes

All arena modes are first to three rounds; Survival modes run until you fall or clear the last wave.

| Mode | Players | How it works |
| --- | --- | --- |
| Practice vs AI | You vs 1 AI | Pick your knight (or Random every round) and a difficulty: Easy, Normal, Hard or Expert. Works offline. |
| Private room · 1v1 | 2 | One player creates a room, presses Copy invitation and sends the link; the friend opens it and presses Join. |
| Private room · 2v2 | 4 | Gold team vs Blue team. No friendly fire. Players can switch teams in the lobby. |
| Private room · 1v1v1 / 1v1v1v1 | 3 / 4 | Free-for-all. Knocked-out knights stay down until the round ends. |
| Survival Mode | 1 | Endless waves of AI knights. Each wave adds enemies (up to 6), every fifth wave brings a boss (waves 5, 15, 25… the dragon Vharzul; "Fight the Dragon" starts there), and clearing a wave heals you 300 HP and lets you choose one of three power cards (18 kinds, they stack; three rerolls per run). Pick one knight or a random one each wave. |
| Classic Survival | 1 | The original valley game: defend the shrine through five waves of monsters, or train freely on the Practice grounds. All 20 knights are available. |
| Character Gallery | — | Rotate and zoom any knight, see their stats and preview each technique. |
| Spellbook | — | The field manual: every knight’s moves and how the controls work. |

**Rooms in detail**

- The host chooses the mode and the AI level. Empty seats are filled by AI knights when the match starts.
- Every player picks a character in the lobby or leaves it on Random every round, then presses Ready. The match starts when everyone is ready.
- If a player’s connection drops, the lobby keeps their seat for 90 seconds and a match for 20. In 3- and 4-player matches an AI takes over a seat whose player left.
- A room that is already playing cannot be joined. The server holds up to 300 rooms at once.

## Controls

Keyboard and mouse and a game controller do the same things, so players on either can share a room.

| Action | Keyboard and mouse | Controller |
| --- | --- | --- |
| Move | W A S D | Left stick |
| Aim | Mouse | Right stick (with light aim help) |
| Primary attack | Left click (hold to repeat or to charge Neris’s lance) | RT |
| Special | Right click or E (hold to steer Aeris’s cyclone or drag with Silka) | LT |
| Awaken (ultimate) | R | Y |
| Dash / sprint | Shift (tap to dash, hold to sprint) | RB, or click the left stick to sprint |
| Jump / rise while flying | Space | A |
| Descend while flying | C | B |
| Walk slowly | X | — |
| Chronis: Haste / Rewind | Q / E | LB / X |
| Break free when caught | Click left fast | Tap RT fast |
| Face view | V | Right stick click |
| Look around | Hold the middle mouse button | — |
| Match info | Tab | — |
| Pause and settings | Esc | Start |

In menus, a controller’s D-pad or left stick moves a gold highlight between buttons, A presses, B goes back, and left/right changes sliders. The controller rumbles when you are hit.

**Classic Survival keys**

| Action | Keyboard and mouse | Controller |
| --- | --- | --- |
| Cast / special | Left click / right click | RT / LT |
| Pick a knight | 1–0 (within the ten shown) | D-pad left / right |
| Switch to knights 1–10 or 11–20 | Z | Y |
| Spellbook | Tab | D-pad up (B closes it) |
| Enemy fire on/off in practice | F | D-pad down or Back |
| Restart during play | R | — |
| Pause | P or Esc | Start |
| Graphics level / sound | G / M | — |

## Combat rules

Every knight starts a round with 1000 HP and 100 mana, and wins by bringing every enemy to 0 HP.

| System | Rule |
| --- | --- |
| Health | 1000 HP per round. A Survival wave clear heals 300. |
| Mana | 100 maximum; refills at 8 per second. A special costs 22. |
| Primary attack | No mana cost; a short cooldown between casts (0.14 to 0.79 seconds depending on the knight). |
| Special | Costs 22 mana; cooldown of 8 to 15 seconds depending on the knight. |
| Awakening (R) | Your sigil fills as you deal and take damage. At 100% press R: your knight awakens for 10 seconds and fires its ultimate, a named mega-attack, about half a second later. |
| Dash | A quick burst of movement with brief protection; hold to sprint. |
| Escaping a hold | When a rival grabs or pins you (a cyclone, a thread, a cage), click attack 8 times quickly to break free. After escaping you are immune to being grabbed again for 2.5 seconds. |
| Aiming | The crosshair can aim at the ground, at knights and up into the sky, so flying knights can be hit. With several enemies, the one nearest the crosshair is the target. |
| Teams | No friendly fire in 2v2. In free-for-all everyone can hit everyone. |
| Rounds | Rounds last about two minutes. First to three round wins takes the match; a tied clock goes to sudden death. |

**AI difficulty** changes how fast the AI reacts, how well it aims, how often it uses specials, dodges and awakens, and how hard it hits. Easy is meant for learning; Expert reacts almost instantly. In Survival the AI gets one level tougher every three waves, and bosses deal 20% more damage.

## The twenty knights

Each knight has one primary attack (left click), one special (right click) and one ultimate (R). Damage is per hit of the primary attack; special cooldowns are in seconds.

| # | Knight | School | Title | Primary (damage) | Special (cooldown) | Ultimate | Strength / weakness |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Deeder | Anti-Magic | The Voidbreaker | Greatsword Sweep (66); cuts through spells | Null Field (12 s) | Oblivion Cleave | Breaks spells up close / short reach |
| 2 | Aeris | Wind | The Sky Dancer | Gale Blades (20 × 3) | Cyclone Flight (11 s) | Hurricane Domain | Air control / fragile on landing |
| 3 | Neris | Water | The Tidecaller | Water Lance (35, charge it) | Tide Armor (14 s) | Leviathan Wave | Layered protection / slow charge |
| 4 | Nox | Darkness | The Abyss Walker | Dark Rift (48) | Eclipse (8 s) | Endless Night | Flanking burst / exposed after stepping |
| 5 | Chronis | Time | The Timekeeper | Returning Hand (24, hits twice) | Stasis (14 s), plus Haste and Rewind | Frozen Eternity | Reverses injuries / timing dependent |
| 6 | Ignis | Flame | The Inferno Fist | Blazing Fists (25) | Firefall (9 s) | Volcanic Cataclysm | Relentless combos / needs pursuit |
| 7 | Volt | Lightning | The Storm Runner | Arc Bolt (39) | Overdrive (14 s) | Thunderstorm Barrage | Rapid strikes / low guard |
| 8 | Lyra | Spatial | The Dimension Weaver | Spatial Rend (34) | Gate Step (8 s) | Dimensional Collapse | Gate ambushes / setup time |
| 9 | Silka | Thread | The Fate Weaver | Needle Dance (20) | Fate Puppet (15 s) | Web of Destiny | Locks down paths / weak under pressure |
| 10 | Lucent | Mirror | The Mirror Knight | Refraction (23) | Looking Glass (15 s) | Palace of Reflections | Turns shots back / vulnerable between counters |
| 11 | Orin | Gravity | The Weight Sovereign | Gravity Orb (46) | Crushing Well (12 s) | Event Horizon | Drags fliers down and pins foes / slow projectiles |
| 12 | Rosalind | Thorn | The Briar Queen | Thorn Lash (32) | Briar Snare (11 s) | Crimson Garden | Whip reach and rooting thorns / weak at long range |
| 13 | Mercia | Mercury | The Quicksilver Siren | Quicksilver Needles (13 × 3) | Liquid Shell (12 s) | Silver Deluge | Shell that splashes back / light bursts |
| 14 | Garrick | Steel | The Iron Vanguard | Steel Lance (50, pierces) | Iron Charge (12 s) | Sword Forest | Piercing lances and armoured charges / slow to turn |
| 15 | Vespera | Poison | The Plague Witch | Venom Dart (18 + poison) | Miasma (13 s) | Plague Bloom | Poison over time and weakening / little burst |
| 16 | Kasim | Sand | The Dune Reaver | Sand Wave (36) | Quicksand (12 s) | Desert Tomb | Ground waves and quicksand / short burst |
| 17 | Celestine | Crystal | The Prism Empress | Crystal Shards (13 × 5) | Prism Prison (12 s) | Crystal Cathedral | Shard fans and crystal prisons / fragile |
| 18 | Morwen | Blood | The Crimson Countess | Blood Lance (30, heals you) | Crimson Pact (14 s) | Sanguine Moon | Heals by wounding, trades life for power / risky |
| 19 | Ossian | Bone | The Grave Warden | Bone Spear (44) | Ossuary Cage (13 s) | Graveyard Rise | Bone armour that punishes melee / slow |
| 20 | Astrea | Starlight | The Star Herald | Star Bolt (32, homing) | Meteor Fall (11 s) | Supernova | Homing stars and meteors / thin defence |

Each knight also has its own shooting sound, and the Character Gallery shows six ratings out of 9 for each (Attack, Defense, Speed, Range, Control, Difficulty).

## Settings, languages and sound

All settings are saved in the browser, so they stay the same the next time you play.

| Setting | Where | Options |
| --- | --- | --- |
| Language | Top-right of the main menu, in Settings, and beside Sound in Classic Survival | English, Russian, Uzbek |
| Music and effects volume | Settings | Slider |
| Graphics | Settings (G in Classic Survival) | Low, Medium, High, Ultra. The game also lowers resolution by itself if it drops below about 34 frames per second. |
| Camera shake | Settings | Slider |
| Controller aim speed | Settings | Slider, 0.4 to 2.5 |
| Sound on or off | Classic Survival menu or M | On / off |

**Languages:** the menus, knight titles and bios, attack names, spellbook, battle screen, results and Classic Survival are all translated. Knight names, player names and key names stay as they are.

**Sound:** all sounds are generated by the game itself, with no audio files. Every knight has a distinct shooting sound, for example a blade whoosh for Deeder, an electric zap for Volt, a whip crack for Rosalind and a rising sparkle for Astrea.

## Online play and hosting

The online game runs on one free Render server in Frankfurt, with the code on GitHub.

| Item | Value |
| --- | --- |
| Address | [skybound-51en.onrender.com](https://skybound-51en.onrender.com) |
| Code | [github.com/Deeder777/skybound](https://github.com/Deeder777/skybound), branch main |
| Host | Render web service “skybound”, free plan, Frankfurt, one instance |
| Build / start | `npm ci --omit=dev && npm run build` / `npm start` (Node 22) |
| Free plan limits | No expiry date. 750 free hours a month (a full month is at most 744). Sleeps after 15 minutes with no players; waking takes about a minute. |

**How a match works:** the server runs the fight 60 times a second and sends every player an update 20 times a second. Each player’s browser also predicts their own movement, so controls feel instant even with some lag.

**Updating the live game:** push the code to GitHub, then press Manual Deploy on the Render service page (pushes do not go live by themselves). A deploy ends any matches in progress, and rooms are kept only in memory, so a restart or sleep clears them.

**Keeping it awake (optional):** a free uptime checker that visits the address every 10 minutes stops the server sleeping and fits inside the 750 free hours. Render’s paid Starter plan removes sleeping entirely.

## For developers

All combat lives in one file, shared/rules.js, which the server, the main game, the AI and Classic Survival all read. A change there reaches every mode at once.

```mermaid
flowchart TD
  R["shared/rules.js<br/>20 knights, attacks, damage, cooldowns<br/>AI, teams, rounds, Survival waves"]
  S["Online server (server.js)<br/>rooms, AI seats, reconnects<br/>fights at 60 Hz, updates at 20 Hz"]
  M["Main game (index.html)<br/>menus, arena, Survival Mode<br/>ui.js, play.js, world.js, fx.js"]
  C["Classic Survival (Survival.html)<br/>valley game, classic.js for knights 11-20"]
  H["Shared by both games<br/>lang.js, sounds.js, gamepad.js<br/>heroes.js and assets/: 20 knight models"]
  R --> S
  R --> M
  R --> C
  S <-->|WebSocket| M
  H --> M
  H --> C
```

*One rules file drives the server and both games.*

The server and the browser run the same rules: the server decides what happens, and the browser predicts its own player’s moves so controls feel instant.

| File or folder | What it holds |
| --- | --- |
| shared/rules.js | Roster of 20 knights, every attack and ultimate, AI difficulty table, teams, rounds, Survival waves |
| server.js | Web server and online rooms (modes, AI seats, picks, reconnects, 300-room cap) |
| client/ui.js | Menus, lobby, gallery, spellbook, settings, results |
| client/play.js | Match loop, controls, camera, HUD, online connection (the `ONLINE` address is at its top) |
| client/powers.js | The power cards shown between Survival waves |
| client/dragon.js | The dragon boss Vharzul: model and animation, all in code |
| client/world.js, fx.js, heroes.js | Arenas, visual effects and sound, the knight models and their animations |
| client/lang.js | Language dictionary (English → Russian, Uzbek). New on-screen text needs an entry here. |
| client/sounds.js | The 20 generated shot sounds |
| client/gamepad.js | Controller support for both games |
| client/classic.js | Knights 11–20 inside Classic Survival |
| Survival.html | Classic Survival |
| assets/ | Knight models (.glb), portraits, cloth texture, offline copies |
| art-source/ | Scripts used to build the knight models |
| tests/ and tests.cjs | Automated tests |

**Tech:** Three.js r160 for 3D, plain JavaScript in the browser, Node.js 22 with the `ws` library on the server. No other dependencies.

**Tests:** run `npm test`. It checks the rules, all 90 one-on-one pairings, the online server (modes, picks, AI takeover), 36 team matches, all 20 ultimates, Survival waves, and 125 comparisons against the original Classic Survival.

**Adding a knight:** add it to the roster and kit tables in shared/rules.js, build its model with the art-source scripts, add its name, colour and size in client/heroes.js, its effects in client/fx.js, its shot sound in client/sounds.js, its texts in client/lang.js, and its Classic version in client/classic.js. Then run `npm test`.

## Known limits and credits

**Known limits**

- The free server sleeps after 15 quiet minutes; the first visitor after that waits about a minute.
- Rooms live in the server’s memory, so a deploy or restart ends matches in progress.
- Phones and tablets are not supported; play on a computer with keyboard and mouse or a controller.
- Classic Survival has no ultimates (R restarts there), and its knights 11–20 are adapted versions of their arena kits.
- The ten newest knights borrow animations from the original ten.
- Balance for the newest knights is a first pass.
- The game has been tested in Chrome with simulated players and a simulated controller, but not yet on many real PCs, graphics cards or physical controllers.
- The Russian and Uzbek translations have not been checked by a native speaker.

**Credits**

| Part | Source | Licence |
| --- | --- | --- |
| Character base bodies, faces and some hair | VRoid Project sample models by pixiv Inc. (HairSample\_Male, HairSample\_Female, Sendagaya Shibu, Sendagaya Shino, Sakurada Fumiriya) | CC0 1.0 |
| The 20 character designs, uniforms, weapons, animation, arenas, effects and audio | Original to Skybound | — |
| 3D engine | Three.js r160 with GLTFLoader, SkeletonUtils and MeshoptDecoder | MIT |
| Model compression | meshoptimizer | MIT |
| Online server library | ws | MIT |

The full licence notes are in CREDITS.md in the game folder.
