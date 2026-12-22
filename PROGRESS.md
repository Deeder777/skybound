# Build notes, 22 December 2026

- Survival power cards: after every wave the game enters phase `draft`; choose one of three (click, 1/2/3, controller), with three rerolls per run (R). The 18 cards, their ranks and limits are `POWERS` in `shared/rules.js`; effects read `pk(p,'name')`. Look and icons are in `client/powers.js`. Bosses and later waves deal rarer cards. Enemies gain 2% health per card after the third.
- Survival balance: shadows in a group hit softer (`s.crowd`) and AI levels rise every four waves, not three. Before this, waves 8+ killed even an expert AI in about ten seconds.

- Dragon boss Vharzul: waves 5, 15, 25… of Survival, "Fight the Dragon" in the Survival menu, and the last wave of Classic Survival. The model (`client/dragon.js`) is built and animated in code. The fight is `dragon(p)` in `shared/rules.js`: bite, tail sweep (jump it), fire breath, fireballs; below 70% health it flies, rains fire and dives onto a marked circle, then rests; below 35% it is enraged. Health is `DRAGON.hp + DRAGON.wave * wave`. Holds and pulls do not move it; gravity magic knocks it out of the air. `q.big` widens a body for every hit test. Sounds: `DragonSound` in `client/sounds.js`.
- Fixed: the word FIGHT stayed on screen for the whole of a Survival wave.

- Victory dance: the winner of a round or match dances for three seconds (weapons put away, camera on the face) before the score card appears. The moves follow the "Я тебя могну" trend from a reference clip the owner supplied: forearm across the chest to the opposite shoulder, other arm hanging, same-side knee up, swapping slow-slow-slow-quick-quick at about 174 BPM, with an original synthesised funk loop (`VictoryBeat` in `client/sounds.js`). Classic Survival plays it when the shrine is cleared. Moves are in `DANCE` in `client/heroes.js`.
- Orin has a medium layered haircut.
- Private rooms now accept all 20 knights as a pick (the server only allowed the first ten).

## Six men redesigned with their own silhouettes
- Nox and Lucent shared one hair design; Orin, Garrick and Ossian shared one hair mesh; Nox, Orin and Ossian shared the long black coat with spiked shoulders.
- Nox: hooded assassin with scarf and throwing knives. Lucent: short blue hair and a mirror-shard crown. Orin: bare-armed king with long drifting silver hair, a slim horned crown, violet robe and orbiting arm rings. Chronis: brown hair and a clockwork top hat. Garrick: swept-back blond hair, winged steel circlet, full plate (an earlier bearded, helmeted version was dropped). Ossian: long green hair, stag-skull headdress, fur mantle, torn skirts.
- tailor.py gained hood, dome and beard builders. Looks only; attacks, damage and hit sizes are unchanged. All designs are original.

## Rosalind and Morwen redesigned
- They shared the same hair mesh, neckline, corset and slit gown, so they looked like recolours of each other.
- Rosalind: ginger hair pinned up with a rose crown and one thick braid, green eyes, green corset, gloves and boots, a layered petal skirt short in front and long behind.
- Morwen: straight black hair dipped in red, straight fringe, bat-wing tiara, paler skin, black gown open in front, red corset, wide sleeves, wing-shaped collar.
- Only the models and portraits changed; attacks, damage and hit sizes are the same. Portraits for knights 12-20 were rendered again, because some showed older outfits.

## Celestine and Astrea redesigned, fuller figures
- Celestine: white hair fading to rose, a fan-shaped crystal crown, crystal shoulders, navy train lined in pink over a faceted white skirt.
- Astrea: golden side ponytail fading to blue, cropped navy stage jacket with star epaulettes, full skirt with a white underskirt, star bow.
- wear.py shape_figure: the bust is two separate rounded volumes (long slope above, rounder below); corsets now end under the bust and the bodice follows the form instead of bridging it, used by the six adult women built on GIRL (Rosalind, Mercia, Vespera, Celestine, Morwen, Astrea). Always clothed.
- All designs are original; no outside character models are used.

## Vespera redesigned as a moth witch
- Original design: short green bob with one long glowing lock, wide tilted hat with feathered moth antennae and a nightshade flower, a cloak of folded moth wings with eyespots, bell sleeves, long violet overskirt lined in green. Awakened, large moth wings open behind her.
- Looks only; attacks and damage are unchanged. No outside character models are used in the game.

# Build notes, 19 December 2026

## Owner stats page
- /stats?key=<STATS_KEY> shows who is playing now (by activity: menu, practice, Survival, room lobby, online match, Classic), open rooms and online matches, visitors per day, peak players, most played knights, languages and controller use. /stats.json gives the raw numbers. The page refreshes every 15 seconds.
- client/hello.js sends an anonymous ping once a minute and whenever activity changes: a random browser id, the activity, the knight in use, language and whether a controller is connected. No names. The Windows copy pings the public server too; a file opened from disk sends nothing.
- stats.cjs keeps the numbers in memory, so they reset when the free server sleeps or redeploys. Once an hour a summary line goes to the Render log.
- STATS_KEY is set only in Render's environment settings, not in the code. Without it the page answers 404.

## Game controllers
- client/gamepad.js: Xbox, PlayStation and other standard controllers work through the browser. Left stick moves (click to sprint), right stick aims with light aim help, RT attacks (tap fast to break free), LT special, RB dash, A jump or rise, B descend, Y awaken, LB haste and X rewind for Chronis, right stick click face view, Start pauses.
- In menus the d-pad or left stick moves a gold highlight between buttons, A presses, B goes back; left/right changes sliders. The right stick spins knights in the gallery.
- The controller rumbles when you are hit. Settings has a "Controller aim speed" slider and lists the layout.
- It feeds the same inputs as keyboard and mouse, so controller and keyboard players share rooms.
- The phone touch controls added earlier were removed at the owner's request.
- Classic Survival (waves and Practice grounds) loads the same gamepad.js, which presses Classic's own keys and mouse buttons: left stick move, right stick aim, RT cast, LT special, A jump, B descend, RB dash/sprint, X = E, LB = Q, Y next ten knights, D-pad left/right previous/next school, D-pad up spellbook, D-pad down or Back toggles target fire in practice, right stick click face view, Start pause. Menus use the same highlight; B closes the spellbook or resumes. It rumbles when a monster hits you.

## Languages and shot sounds
- client/lang.js: English, Russian and Uzbek. A picker sits in the top-right corner of the main menu and in Settings; Classic Survival has a language button beside Sound. The choice is saved (localStorage.skyLang) and shared by both games.
- The code still writes English; lang.js watches the page and swaps visible text using its dictionary (English -> [Russian, Uzbek]), splitting mixed text at · / • and wide spaces and keeping numbers and knight names. New text that is not in the dictionary stays English, so add new phrases there.
- client/sounds.js: a separate procedurally made shot sound for each of the 20 knights (blade whoosh, wind whistle, water bloop, clock ticks, zap, string pluck, glass chime, gravity woom, whip crack, steel shing, bone clack, star pew and so on), levelled to the same loudness. Both the Arena (fx.js) and Classic Survival play it on every cast. The old shared whoosh stays underneath, quieter.
- Kael was renamed Deeder (display name only; his files are still kael.*).

## Classic Survival bound to the full game
- Survival.html (Classic: valley, monsters, Practice grounds) now loads shared/rules.js and the new client/classic.js. All twenty knights are playable there, including Practice grounds.
- Names, colours, primary and special damage, cooldowns and cast times come from Duel.roster, Duel.kit and Duel.windups. The first ten keep Classic's own attack code (the 125 comparison tests still match); knights 11-20 use classic.js, which rebuilds their kits on Classic's world (zones, roots, poison, pierce, homing, shell, pact, cage, iron charge, meteors).
- Keys: 1-0 picks within the current ten, Z flips to the other ten, Tab shows all twenty in the spellbook. The HUD shows ten at a time with a "Z · knights 11-20" hint.
- Fixed: Classic rebuilt the new knights' models every frame (it compared the borrowed animation index), which left them pale and flashing.
- The root Skybound.html is now a small page that opens Skybound/Survival.html, so there is one Classic file instead of two copies.

# Build notes, 18 December 2026

## Survival on the shared rules
- Survival Mode in the menu now runs on shared/rules.js (game(names,0,pick,{survival:true}), wave() in rules.js), so every knight, current and future, is playable there. Waves grow by one enemy every second wave up to six, AI level rises every third wave, a boss (1.4 times the size, more health, 20% more damage) comes every fifth, and clearing a wave heals 300.
- The original Survival (Survival.html, valley and monsters) stays as Classic Survival and is still the reference for the 125 comparison tests.

## Knights 16-20
- Kasim (Sand), Celestine (Crystal), Morwen (Blood), Ossian (Bone), Astrea (Starlight). Recipes in art-source/heroes5.py; sigils in the second row of emblems2.png.
- New mechanics: ground waves with their own speed and reach, quicksand pull, homing shots, lifesteal, an HP-for-power pact, a thorns aura.
- The women (Rosalind, Vespera, Celestine, Morwen, Astrea) have sweetheart necklines (neckline() and bodice() in heroes4.py) and stated adult ages.
- Animation borrowed from Nox, Lyra, Silka, Neris and Aeris. All-AI round robin: new knights 10-55%.

## Knights 11-15
- Orin (Gravity), Rosalind (Thorn), Mercia (Mercury), Garrick (Steel), Vespera (Poison): Arena only for now. Recipes in art-source/heroes4.py; sigils in art-source/emblems2.png, placed in the shared cloth atlas at 1024,1152 (128 px cells) because the white sample at UV .515 must stay clear.
- Body controls hips and waist added to the Figure (wear.py). The women use bust 1.3-1.4, waist .85-.86, hips 1.13, with fitted bodices.
- They borrow animation from Chronis, Nox, Silka, Neris and Lyra (LIKE in client/heroes.js) until they get their own.
- New mechanics: poison over time, slow, grounding, weakness, steel armour, piercing shots, once-per-cast zone tags, the black hole pull.
- Balance is a first pass. All-AI round robin on Hard: new knights win 9-45%, old cast 13-100% (melee dominates AI duels).

## Aiming, cooldowns, pause, ultimates
- Shots aimed above the horizon carry an aim height (input ay), so flying knights can be hit without lock-on. The camera can tilt further up.
- Right-click cooldowns x1.5 in Arena and Survival (Survival.html and Skybound.html, the real value is in special()). The comparison test now also checks cooldowns, and the reference was re-recorded.
- Esc: the browser spends it on releasing the mouse, so losing pointer capture mid-duel opens a pause menu. Practice freezes the simulation.
- R now fires a mega skill per knight 0.55 s after the awakening starts (ultimate() in shared/rules.js), with a name banner. The awakening camera shot is shorter.
- Bugs fixed: knocked-out knights could still walk in 3-4 player matches; the "Portals closed" note appeared for other players' portals; the parity test never compared cooldowns; the Settings Close button left the pause menu.

## Team and free-for-all modes
- shared/rules.js takes 2 to 4 knights with a team each (opt.teams) and an AI level per seat (opt.ai). 1v1 code paths are unchanged: all 125 Survival comparisons still pass.
- Targeting picks the enemy nearest the crosshair; area attacks, zones, rifts and the cyclone hit every enemy in range; no friendly fire; a round ends when one team is left; scores are per team.
- Server rooms have a mode, an AI level and teams. Rooms cannot be joined once a match has started. Leaving a 1v1 forfeits; leaving a larger match hands the seat to the AI.
- Tests: tests/teams.test.cjs (36 AI matches across the three new modes, friendly fire, shared hits, round wins) and network tests for modes, AI seats and takeover. Two-browser 2v2 and 1v1v1v1 matches: 0 differing snapshots, no console errors.
- Not tested with four real people, or for balance: some abilities (stasis, cyclone, puppet) may feel strong with several players.

## AI difficulty
- Easy and Normal were far too hard. Each level now sets reaction time, aim, how often the AI attacks, specials, dodges, awakenings and damage (AI table in shared/rules.js). A scripted casual player wins about 98% on Easy, 67% Normal, 23% Hard, 5% Expert; Expert is unchanged.

## Online release
- Private rooms have character choice, checked by the server: lobby and result screen, locked once Ready. Practice vs AI has the same choice. Quick Match was removed from the menu; the server still supports it.
- Public server on Render, see DEPLOYMENT.md. Lobbies survive a dropped connection for 90 s, files are compressed at build time, and at most 300 rooms can be open.

## Second update: escapes and reworked abilities
- Rapid left clicks break cyclones, puppet threads and stopped time. The server counts clicks, at most fifteen a second. No hold outlasts three seconds or so, and an escape grants 2.5 s of immunity. The AI struggles too, faster on harder levels.
- Reworked schools: Wind, Time, Spatial and Thread. Survival has the same changes so both modes still match. Rewind moved to E. A shatter now ends stopped time.
- Nox: rift 74 to 48, Eclipse 74 to 55.
- Deeder's sweep cuts bolts, rifts, burning ground, cyclones, portals and threads, also for 0.22 s after the swing lands, and strips wards and clones from whoever it hits.
- V and the middle mouse button show the knight from the front or any side, in both modes. Aiming is unaffected.
- A rival standing where Lyra arrives is no longer pulled through her portal.

## Combat
shared/rules.js was audited line by line against Survival.html and corrected:
- Added Deeder's and Ignis's lunges, Ignis's third-hit ember, knockback and stagger for every school.
- Rifts cut scenery, hit each foe once per cast and cannot be reflected.
- Bolts and lances fly in three dimensions, pass through gates, and strike pillars and ground.
- Flings stop at walls and break them. Clones reflect on every cast. Strong impacts destroy scenery within 5.3 m, as in Survival.
- Camera, zoom, field of view, mouse speed and crosshair lock are Survival's.

tests/record-survival.mjs plays 109 scripted attacks and 16 scenery checks inside the real Survival.html and stores the results. tests/parity.test.cjs replays them in the Arena. All 125 match in damage, mana and durations, and in hit timing except for wind, where only damage is compared.

### Where a duel deliberately differs
- A locked bolt or lance leads a running rival by its flight time. Survival aims at the foe's current spot, which never hit a strafing player.
- Stagger roots a player for Survival's duration but then gives half a second of immunity, so Volt cannot lock someone in place forever. Staggered players can still cast. A held player can use specials, but left click is for struggling.
- Deeder pushes rivals away from himself. Survival measures from the blade tip, which can drag a close foe behind him.
- Duellists have solid bodies. Cyclone damage arrives four times a second at the same rate. Pillars keep their 125 HP, so repeated bolts wear them down.
- Damage numbers are Survival's against 1,000 HP. Awakening keeps the Arena's existing 1.14x damage and 0.89x damage taken for ten seconds.

## Tested
- npm test: rules, click escapes, magic cutting, 90 pairings, network protection, 125 parity checks.
- Complete matches between two separate Chrome processes using real key and mouse events. In the last one 2,936 snapshots were identical on both sides, with seven click escapes. Rematch, reconnect and Quick Match passed with no console errors.
- All gallery previews, all ten awakenings, every knight against the Master AI, and Survival, gallery and practice opened straight from disk.

## Not tested
- Frame rate on a real graphics card. The test machine renders in software. Measured cost with two knights: about 150 draw calls, 0.8 million triangles and under 1 ms of script per frame at High. Low reduces that to 60 to 133 draws and 0.3 to 0.6 million triangles.
- The batch file on Windows itself (its launcher script was run on Linux), play between two networks, and balance with human players. The new attacks and the escape speed are first settings: see kit and ESCAPE at the top of shared/rules.js.
