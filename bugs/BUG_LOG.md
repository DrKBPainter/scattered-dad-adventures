# SHATTERED DAD ADVENTURE — Bug Log

> Managed by `tools/tools_log_bug.js`. Add bugs via CLI; do not edit rows manually.
> Scan for inline TODO/FIXME comments with `tools/tools_scan_bugs.js`.

---

## Summary Table

| ID | Title | File | Status | Logged |
|---|---|---|---|---|
| BUG-001 | Directional movement dead (arrows/WASD) | `js/game.js` | resolved | 2026-06-18 |
| BUG-002 | Choose Your Dad confirm popup cut off on mobile; Yes/No unreachable | `ShatteredDadAdventure.html, js/ui.js, js/input.js` | resolved | 2026-11-05 |
| BUG-003 | device_commit_files re-sends stale content for a previously committed staged path | `tooling` | resolved | 2026-11-05 |
| BUG-004 | Landscape phone with optional D-pad: side column taller than screen | `ShatteredDadAdventure.html` | open | 2026-11-05 |
| BUG-005 | Mobile Dad deck: page behind the deck scrolls vertically | `ShatteredDadAdventure.html` | open | 2026-11-06 |
| BUG-006 | MOB-02: doors auto-close on a creature, companion or item standing in the doorway | `js/game.js` | resolved | 2026-11-06 |
| BUG-007 | MOB-03: scan pulse (and other effects) freeze after one tap until the next input | `js/render.js` | resolved | 2026-11-06 |
| BUG-008 | MOB-13: unrecruited companion carried to later floors at stale coordinates (shows inside walls) | `js/game.js` | resolved | 2026-11-06 |
| BUG-009 | Max zoom-in on a phone switches the map to the tablet tile grid | `js/config.js` | resolved | 2026-11-09 |
| BUG-010 | MOB-21: locked door could seal the start room (Dad starts inside the locked room, or walled in by a hidden lock); key always one tile from the arrival stairs | `js/game.js` | resolved | 2026-11-09 |
| BUG-011 | M15 hit-flash silhouette aborted the frame | `js/render.js` | resolved | 2026-11-10 |
| BUG-012 | Desktop Choose-Your-Dad portrait shows the previous run's Dad and skin | `js/render.js` | resolved | 2026-11-10 |
| BUG-013 | MOB-29: zooming in on phones enlarged the whole page; HUD and action buttons pushed off screen | `js/config.js` | resolved | 2026-11-10 |
| BUG-014 | MOB-35: Hunger/Thirst meters broken after Continue (NaN: bars drawn full, no damage, food and drink had no effect) | `js/game.js` | resolved | 2026-11-10 |
| BUG-015 | M17: soft-light falloff halves frame rate on a software-rasterised canvas (emulated low-end Android) | `js/render.js` | resolved | 2026-11-10 |
| BUG-016 | Desktop: page scrolls and the action bar sits below the fold at common laptop sizes | `js/config.js` | open | 2026-11-10 |
| BUG-017 | Share sheet: game keys dead after closing it with Esc | `js/share.js` | resolved | 2026-11-10 |
| BUG-018 | MOB-39: light around Dad flickers during auto-travel with MOTION on | `js/render.js` | resolved | 2026-11-10 |
| BUG-019 | MOB-50: biome boss could be skipped; stairs down opened with the boss alive | `js/game.js` | resolved | 2026-11-12 |
| BUG-020 | MOB-56: item lying on the stairs could not be picked up (stairs question replaced the pick-up question) | `js/game.js, js/ui.js` | resolved | 2026-11-14 |
| BUG-021 | Crafted item lost when a worn cap item is consumed with a full bag (MOB-57) | `js/game.js` | resolved | 2026-11-15 |
| BUG-022 | Ally hunt quest target missing, quest cannot be completed (MOB-58) | `js/game.js` | resolved | 2026-11-15 |
| BUG-023 | Locked rooms could be entered without the key (diagonal corner step / secret wall beside the corner) (MOB-22) | `js/game.js` | resolved | 2026-11-16 |
| BUG-024 | Gym Dad door option 'Kick it down' throws ReferenceError (kickDoor is not defined) | `js/game.js` | resolved | 2026-11-16 |
| BUG-025 | Target box covered the creature it listed (and Dad or items) in the lower-right corner of the map (MOB-68) | `js/ui.js` | resolved | 2026-11-17 |
| BUG-026 | Gear lost kneeRelief: mkGear did not copy it (Compression Knee Sleeves, Tactical Compression Cargo System gave no knee relief) | `js/game.js` | resolved | 2026-11-17 |
| BUG-027 | Plywood Barricade places an HOA Violation Notice instead of a barricade | `js/data.js, js/game.js` | open | 2026-11-17 |
| BUG-028 | Frozen (Update Installing) did not stop Dad from moving | `js/game.js` | resolved | 2026-11-18 |
| BUG-029 | Equipping a charm (or any gear) with a full bag destroyed the item taken off | `js/game.js` | resolved | 2026-11-18 |
| BUG-030 | Vendor stock never ran out | `js/ui.js` | resolved | 2026-11-18 |
| BUG-031 | Vendor revealed hidden curses and upgrades on unidentified gear (MOB-53) | `js/game.js, js/ui.js` | resolved | 2026-11-21 |
| BUG-032 | MOB-93: vendor BUY/SELL card list scrolls only from the gaps between cards (Firefox Android) | `ShatteredDadAdventure.html, js/ui.js` | resolved | 2026-11-24 |
| BUG-033 | Gym Dad 'Kick it down' door option calls an undefined kickDoor() | `js/game.js` | resolved | 2026-11-25 |
| BUG-034 | Weapon level requirements never applied (mkGear does not copy reqLevel) | `js/game.js` | resolved | 2026-11-27 |
| BUG-035 | Two doors back to back between neighboring closed rooms (MOB-105) | `js/game.js` | resolved | 2026-11-28 |
| BUG-036 | Gym Dad starts with a weapon he cannot meet the requirements for (MOB-107) | `js/game.js` | resolved | 2026-11-30 |
| BUG-037 | Stairs down behind a hidden locked door (MOB-108) | `js/game.js` | resolved | 2026-11-30 |
| BUG-038 | Continued run: gear keeps the picture it was saved with and loses its atlas art | `js/game.js` | resolved | 2026-12-01 |
| BUG-039 | Companion fetch item lies on the floor before the companion asks for it | `js/game.js` | resolved | 2026-12-01 |
| BUG-040 | Companion wears unidentified or cursed gear, and a cursed piece can never come off | `js/game.js` | resolved | 2026-12-02 |
| BUG-041 | A trap death is recorded twice (second time as thirst) | `js/game.js` | resolved | 2026-12-04 |
| BUG-042 | Continue loses the run's water, fountain and cooler floors | `js/game.js` | resolved | 2026-12-09 |
| BUG-043 | After Continue, carried drinks/snacks and plain objects lose their atlas picture, so a fresh one looks different | `js/game.js` | resolved | 2026-12-11 |
| BUG-044 | Player-facing text shows internal item IDs (MOB-127 on the Ask Your Doctor Dadism, MOB-102 on mug P01) | `js/data.js` | resolved | 2026-12-15 |
| BUG-045 | After the app returns from the background, the map is black and the title cover has no Dad | `js/render.js` | resolved | 2026-12-17 |
| BUG-046 | Daily Challenge floors were not the same for every player (dog and companion rolled with Math.random) | `js/game.js` | resolved | 2026-12-18 |
| BUG-047 | Suspiciously Good Knees / Lifts With the Legs talents stop working at the next stairs | `js/game.js` | resolved | 2026-12-18 |
| BUG-048 | Back In My Day kills give no XP, Moolah or kill credit | `js/game.js` | open | 2026-12-18 |
| BUG-049 | Phone landscape: the tap that steps onto loot also answers the pickup card | `js/input.js` | resolved | 2026-12-19 |
| BUG-050 | Dad and a following companion can stand on the same tile | `js/game.js` | resolved | 2026-12-22 |
| BUG-051 | SCAN pop-up runs off the top of the screen in phone landscape for creatures with long lore | `ShatteredDadAdventure.html, js/input.js` | resolved | 2026-12-24 |
| BUG-052 | Harness: a MOB-27 box puzzle left unsolved on floor 59 (intermittent) | `js/game.js, _harness.js` | open | 2026-12-25 |
| BUG-053 | Rare unsolvable state on a MOB-27 box-puzzle floor (harness) | `js/game.js` | open | 2026-12-25 |
| BUG-054 | Traps Dad places never go off on creatures | `js/game.js` | resolved | 2026-12-25 |
| BUG-055 | Home screen buttons dead after the MOB-161 push (js/sprites.js not published) | `js/sprites.js` | resolved | 2026-12-28 |

---

## Open Bugs

### BUG-004 — Landscape phone with optional D-pad: side column taller than screen

- **File:** `ShatteredDadAdventure.html`
- **Status:** open
- **Logged:** 2026-11-05

**Description:** Compact landscape with the D-pad turned on (sda_dpad=1): HUD (164-193 px, varies with status/ally text) + D-pad stack in the side column exceeds short viewports, so the page scrolls vertically (iPhone SE landscape 330/320 px, iPhone 13 landscape 359/342 px). Pre-existing since M6/M7 (baseline SE landscape 338/320); M8 trimmed D-pad rows to 44 px which fixed portrait iPhone SE but not landscape. D-pad is off by default on touch layouts.

**Repro steps:** Playwright iPhone SE landscape, localStorage sda_dpad=1, start a run, compare documentElement.scrollHeight to clientHeight

---



### BUG-005 — Mobile Dad deck: page behind the deck scrolls vertically

- **File:** `ShatteredDadAdventure.html`
- **Status:** open
- **Logged:** 2026-11-06

**Description:** On compact layouts with the Choose-Your-Dad deck open, the document is taller than the viewport (iPhone SE: scrollHeight 975 vs 568) and body overflow is not hidden (the title cover sets it hidden), so window.scrollTo moves the page 407 px under the fixed #dadsel. Nothing visible changes (both layers are fixed), but on iOS a vertical drag on the deck may rubber-band or collapse the address bar. Pre-existing: identical on the pre-N22 build. Protected screen: a fix (overflow hidden while body.m-dadsel) is a bug fix, allowed, but was out of scope for N22.

**Repro steps:** iPhone SE emulation, title cover -> New Adventure -> window.scrollTo(0,1e5); window.scrollY becomes 407.

---

### BUG-009 — Max zoom-in on a phone switches the map to the tablet tile grid

- **File:** `js/config.js`
- **Status:** resolved
- **Logged:** 2026-11-09

**Description:** At the top zoom step (300%) on a portrait phone the canvas is wider than the screen, the page overflows, window.innerWidth grows past 700 and pickViewport() picks the portrait-tablet grid (11x15 instead of 9x13; landscape 15x10 -> 17x12). Pre-existing: same on the build before MOB-04's zoom-out change. Found while verifying MOB-04.

**Repro steps:** Pixel 5 or iPhone 13 landscape: zoom in 8 times (pinch apart or ZOOM +): at the last step VIEW_W x VIEW_H changes from 9x13 to 11x15


**Fix:** 2026-11-10 (MOB-29, BUG-013): on compact layouts zoom-in no longer enlarges the canvas (fewer, larger tiles in the same box), so the page never overflows and the grid stays on the phone layout; verified on Galaxy S25+, iPhone SE and Pixel 5 profiles (9x13 down to 3x4 at the top step, no 11x15 flip).

---

### BUG-012 — Desktop Choose-Your-Dad portrait shows the previous run's Dad and skin

- **File:** `js/render.js`
- **Status:** resolved
- **Logged:** 2026-11-10

**Description:** drawClassPortrait() used dadSprite()/skinColorMap(), which prefer game.cls/game.skin; game is not cleared when a run ends, so after a run the desktop CLASS screen drew the last run's Dad and skin whatever the cursor. Compact deck unaffected (draws its own cards).

**Repro steps:** Desktop: start a run as Tech Dad, return to the title, choose New Adventure, move the cursor: the portrait stays the Tech Dad.


**Fix:** M16 (2026-11-10): the desktop class card m16ClassCard() draws the Dad for the class under the cursor (_m16ClsSprite) with skinCursor (_m16SkinMap). The pre-M16 portrait, still used under ?noskin, keeps the old behaviour.

---

### BUG-016 — Desktop: page scrolls and the action bar sits below the fold at common laptop sizes

- **File:** `js/config.js`
- **Status:** open
- **Logged:** 2026-11-10

**Description:** Non-compact layout: at 1280x800 the document is 1026 px tall and #actionbar starts at y=934; 1366x768 -> 984 px (bar at 892); 1920x1080 -> 1278 px (bar at 1186). The canvas is sized to the viewport height but HUD/log/aim bar/action bar stack below it. Pre-existing (identical on the pre-M17 build); mobile/compact layouts are unaffected.

**Repro steps:** Desktop Chrome 1280x800, start a run: the action buttons are only reachable by scrolling the page

---




### BUG-027 — Plywood Barricade places an HOA Violation Notice instead of a barricade

- **File:** `js/data.js, js/game.js`
- **Status:** open
- **Logged:** 2026-11-17

**Description:** The Screws + Plywood recipe output has trapId 'barricade', but TRAPS_DEF has no 'barricade' entry, so placeTrap() falls back to TRAPS_DEF[0] (HOA Violation Notice): the placed object does not block the tile and springs as a 0-damage hangry trap.

**Repro steps:** Craft Screws + Plywood as DIY, PLACE TRAP next to Dad: the tile holds an HOA Violation Notice; creatures walk onto it.

---

### BUG-032 — MOB-93: vendor BUY/SELL card list scrolls only from the gaps between cards (Firefox Android)

- **File:** `ShatteredDadAdventure.html, js/ui.js`
- **Status:** resolved
- **Logged:** 2026-11-24

**Description:** Galaxy S25+ Firefox, installed, build 1.0.0-cc004cfc1f, floor 45: scrolling the vendor's BUY/SELL cards glitches and is mostly unresponsive; a drag only scrolls when it starts in the thin gap between cards. Shop cards (MOB-53) reuse the 3D flip cards (.bc-card perspective, .bc-inner preserve-3d, backface-visibility). Not reproduced in emulated Chromium (touch drags on a card scroll normally there).

**Repro steps:** Firefox for Android: open a vendor, drag up starting on a card (does not scroll) vs starting in the gap between two cards (scrolls).


**Fix:** The shop cards flip flat (no 3D context) inside #ovShop; only the tapped card plays a short squash (MOB-93). KBP closed MOB-93 on 2026-11-24 after his Galaxy S25+ check.
---





### BUG-044 — Player-facing text shows internal item IDs (MOB-127 on the Ask Your Doctor Dadism, MOB-102 on mug P01)

- **File:** `js/data.js`
- **Status:** resolved
- **Logged:** 2026-12-15

**Description:** Form report 12/12/2026 22:57:19 (build 1.0.0-52a6c3e90c, floor 96, DIY Dad): the Ask Your Doctor Dadism description ends with '(MOB-127)'. A scan of quoted strings in js/*.js (comments excluded) also found mug P01's 'how' text, shown on the back of the mug card, ending 'in MOB-102'.

**Repro steps:** Learn Ask Your Doctor (or open the Dadvice/Dad Manual list): the description ends '(MOB-127)'. MORE > MUGS, flip P01 Dad Mode Champion: 'the same win that unlocks the G-paw in MOB-102'.

**Fix:** MOB-145 (2026-12-15 nightly): removed ' (MOB-127)' from the Ask Your Doctor desc and ' in MOB-102' from mug P01's how text in js/data.js; data/dadisms.txt regenerated. No other quoted string in js/*.js contains a MOB-NN id.

---

### BUG-048 — Back In My Day kills give no XP, Moolah or kill credit

- **File:** `js/game.js`
- **Status:** open
- **Logged:** 2026-12-18

**Description:** castDadism's aoe branch removes every creature it drops to 0 HP without gainXP, moolah or a drop; other damaging Dadisms pay out. Same on the build before MOB-88. Matters more now that Lecture Series doubles its damage. Found by the 2026-12-18 nightly run 5; not fixed (outside MOB-88's approved draft).

**Repro steps:** Put a 1 HP creature next to Dad, cast Back In My Day: it disappears, XP and Moolah do not change.

---


### BUG-051 — SCAN pop-up runs off the top of the screen in phone landscape for creatures with long lore

- **File:** `ShatteredDadAdventure.html, js/input.js`
- **Status:** resolved
- **Logged:** 2026-12-24

**Description:** iPhone 13 landscape (844x390, 342 px tall page): #scanpop has no max-height or scroll, so a long card grows past the top edge. Old build: Mrs. Kowalski's Fish top -62 px, The Park Event Coordinator -40, The Headphone Jogger -19; new Dr. Max Vigor (MOB-129) -82. Portrait phones are fine. Found by the MOB-129 Playwright check; not changed.

**Repro steps:** iPhone 13 landscape: SCAN, then tap Mrs. Kowalski's Fish (or any creature with long lore); the name and stats lines are above the screen.

**Fix:** MOB-163 (2026-12-27 nightly run): #scanpop is capped at 84% of the screen height and scrolls (a tap inside a scrolling pop-up scrolls instead of closing; its hint says so); in phone landscape it is centered and up to 600 px wide. Playwright, iPhone 13 landscape: Mrs. Kowalski's Fish top -82 px on the old build, 36 px (bottom 305 of 342) on the new; on screen on iPhone SE, iPhone 13, Pixel 5 and desktop too.

---

### BUG-052 — Harness: a MOB-27 box puzzle left unsolved on floor 59 (intermittent)

- **File:** `js/game.js, _harness.js`
- **Status:** open
- **Logged:** 2026-12-25

**Description:** One of 16 one-class harness runs (old build 1.0.0-4daa2cc6a1, class index 6, unseeded) failed with 'MOB-27: box puzzle not solved, floor 59'; the other 15 runs (8 old, 8 new) solved every box puzzle. Not caused by MOB-124 (seen on the old build). Either the harness solver hit its 400000-state limit or the layout was unsolvable from the start tile it picked. Not changed. Found by the 2026-12-24 nightly run 9 while measuring MOB-124.

**Repro steps:** Run node _harness.js (one class per process) repeatedly; rare.

---

### BUG-053 — Rare unsolvable state on a MOB-27 box-puzzle floor (harness)

- **File:** `js/game.js`
- **Status:** open
- **Logged:** 2026-12-25

**Description:** About 1 box puzzle in 1,000 is left unsolved by the harness: m27Solve finds no moves from where Dad ends up. Seen once on floor 63 (seed not captured) and once on floor 96. Pre-existing: reproduced on build 1.0.0-c260017b06, before the 2026-12-25 confidence drain.

**Repro steps:** Old build, seed 52951668, floor 96, harness m27Run: Dad ends at 14,3 with boxes at 17,7 and 15,5; m27Solve returns none.

---
## Resolved Bugs

### BUG-050 — Dad and a following companion can stand on the same tile

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-22

**Description:** tryMove lets Dad step onto the tile of a following companion; neither moves away, so both sprites are drawn on one tile until the companion's next catch-up step. Pre-existing; rare today because the companion stops 3 tiles back (ALLY_LEASH), but it would happen often once companions come right up beside Dad (MOB-149).

**Repro steps:** Start a run, set game.ally following on the tile east of Dad, call tryMove(1,0): Dad and companion share the tile (6 of 6 tries, cloud copy of build 1.0.0-089c2cf33b, 2026-12-22).

**Fix:** MOB-149 (2026-12-22 nightly run 3): tryMove calls m149Swap(nx,ny) after the fumble check: when Dad steps onto his following companion's tile, the companion takes Dad's old tile in the same turn. Sandbox 0 of 6 same-tile (old build 6 of 6); Playwright on 4 phone profiles and desktop: old build same tile, new build swapped.

---

### BUG-042 — Continue loses the run's water, fountain and cooler floors

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-09

**Description:** saveRun() does not store game.waterFloors, game.fountainFloors or game.healFountainFloors, and continueRun() sets all three to []. They are rolled once in newRun() with Math.random (not the seed, except Daily runs), so after any Continue (closing and reopening the app) the rest of the run has no flooded rooms, no water fountains and no Coolers of Restoration, including the floor he is standing on.

**Repro steps:** Start a run; note game.waterFloors / fountainFloors / healFountainFloors (about 13 / 7 / 8 floors). saveRun(); continueRun(): all three are []. A floor that had a Cooler before the Continue is rebuilt without it (found 2026-12-09 by the nightly run's MOB-125 sandbox: the Cooler on seed 8919 floor 5 disappears after Continue).

**Fix:** MOB-132 (2026-12-14 nightly): saveRun stores waterFloors, fountainFloors and healFountainFloors; continueRun restores them (_m132Load) before building the floor. The newRun roll moved unchanged into _m132Roll(rnd) (same draws, same order). A save made before the fix has none: a Daily run (not in Ascent) replays its seeded roll exactly; any other run re-rolls once from mulberry32(seed^0x132132) and drops the floors already visited (floor cache + current floor), so a second Continue matches and the next save keeps the lists. Save key sda_save_v4 unchanged.

---

### BUG-034 — Weapon level requirements never applied (mkGear does not copy reqLevel)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-27

**Description:** js/game.js mkGear copies atk/def/per/... but not reqLevel, so equip() never saw it.reqLevel on dropped or bought weapons; a Level 1 Dad could wield the Great PTO Reaper (reqLevel 8). Found while building MOB-98.

**Repro steps:** Start a run, give Dad a mkGear ptoreaper, equip it at Level 1: it equips.


**Fix:** MOB-98 (2026-11-27): equip() reads reqLevel, and the new reqStat bars, from the WEAPONS template (weaponReqLevel/weaponStatReq in js/game.js), so drops, vendor stock and gear in old saves are all gated; mkGear is unchanged.
---

### BUG-033 — Gym Dad 'Kick it down' door option calls an undefined kickDoor()

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-25

**Description:** js/game.js doorOptions() offers 'Kick it down' to the Gym Dad on every closed door (and, since MOB-37, Park gates), but no kickDoor function exists in any js file, so choosing it throws ReferenceError and nothing happens. Found by the 2026-11-25 nightly run while reading the door code for MOB-37; tracked as MOB-94.

**Repro steps:** Play the Gym Dad, bump a closed unlocked door, choose Kick it down.


**Fix:** js/game.js now defines kickDoor(d) (MOB-94, 2026-11-25): the Gym Dad's "Kick it down" costs 1 turn and removes the door or Park gate from the floor, locked or not, with a log line. Same bug as BUG-024.
---
### BUG-024 — Gym Dad door option 'Kick it down' throws ReferenceError (kickDoor is not defined)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-16

**Description:** doorOptions() in js/game.js offers 'Kick it down' to the Gym Dad, but no kickDoor() function exists anywhere in the project, so choosing it throws and the door stays shut. Found during the 2026-11-16 nightly run 4 (MOB-66/67 door tests); not fixed tonight (no item covers it).

**Repro steps:** Start a Gym Dad run, bump a closed door, choose 'Kick it down': console shows ReferenceError: kickDoor is not defined (reproduced in Playwright on the current build and the build before tonight's changes).


**Fix:** js/game.js now defines kickDoor(d) (MOB-94, 2026-11-25): the Gym Dad's "Kick it down" costs 1 turn and removes the door or Park gate from the floor, locked or not, with a log line. Duplicate of BUG-033.
---
### BUG-018 — MOB-39: light around Dad flickers during auto-travel with MOTION on

- **File:** `js/render.js`
- **Status:** resolved
- **Logged:** 2026-11-10

**Description:** KBP (2026-11-10) reports the screen seems to flicker while Dad moves. Device, what flickers (whole map, walls, Dad, lighting) and whether MOTION off changes it are not stated.

**Repro steps:** Not reproduced: Playwright iPhone 13, iPhone SE, Galaxy S25+ profile, 8 steps with rAF sampling of the map canvas: no single-frame brightness jumps, no canvas resizes during moves.

**Device (KBP 2026-11-10):** Galaxy S25+; only while auto-traveling; the light around Dad flickers; MOTION off stops it.

**Cause:** with MOTION on, each step glides Dad and the camera over 80 ms, but the field of view (which tiles are dimmed and which get the soft light) switched to the new position at once. On screen the lit area jumped a tile ahead of Dad at the start of every step and slid back during the glide; auto-travel steps every 120 ms, so the edge of the light pulsed about 8 times a second.

**Fix:** js/render.js `_jzMask()`: while Dad glides, the dim/light mask is drawn in a second pass shifted by his glide offset, so it moves with him (same on-screen result as MOTION off); frames at rest take the old path unchanged. Measured (flat-tile probe, lit-area centroid over a 13-step auto-travel, Galaxy S25+): direction reversals 13 -> 0, movement 429 -> 157 px (MOTION off: 153). Fixed 2026-11-10 (nightly run 5).

---

### BUG-001 — Directional movement dead (arrows/WASD)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-06-18

**Description:** clearMouseInspect() called in ui.js keydown PLAY branch and input.js click handler but never defined; ReferenceError aborts handler before tryMove() runs, breaking all movement.

**Fix:** Added clearMouseInspect() definition in game.js (clears mouse-driven inspect when not in keyboard inspect mode).

---


### BUG-002 — Choose Your Dad confirm popup cut off on mobile; Yes/No unreachable

- **File:** `ShatteredDadAdventure.html, js/ui.js, js/input.js`
- **Status:** resolved
- **Logged:** 2026-11-05

**Description:** #confirm was absolutely positioned inside #stage (canvas-sized). On the class-select screen the tall HUD class list shrinks the canvas, so the backstory dialog overflowed: top clipped, buttons hidden under the HUD (iPhone SE tap landed on the class list). Run could not start on phones.

**Repro steps:** Mobile (e.g., 320x568): New Adventure -> tap any Dad -> popup text cut off, Yes button not tappable

**Fix:** Compact layouts: #confirm is position:fixed full-viewport (z 200, safe-area padding); box is a flex column capped at viewport height, text scrolls, buttons pinned with 44px touch targets. openConfirm() takes optional button labels; new openClassConfirm() shared by tap+Enter with labels 'Begin the descent'/'Pick a different Dad'. Class/difficulty rows styled as tap cards; larger skin arrows; touch hint text. Desktop layout unchanged except labels moved into the buttons.

---

### BUG-003 — device_commit_files re-sends stale content for a previously committed staged path

- **File:** `tooling`
- **Status:** resolved
- **Logged:** 2026-11-05

**Description:** Committing /mnt/user-data/outputs/<same path> a second time wrote the first version's bytes (new mtime, old size) to the Windows file.

**Repro steps:** Commit outputs/X, change X, commit outputs/X again; device file keeps old content

**Fix:** Commit from a new staged path (e.g., outputs/r2/X); verify md5 on the device after every commit.

---

### BUG-006 — MOB-02: doors auto-close on a creature, companion or item standing in the doorway

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-06

**Description:** endTurn() closed an open door after 3 turns (or once the player stepped off) without checking the tile. An enemy, an unrecruited or following companion, or a dropped item in the doorway ended up inside a closed door (drawn under the door sprite, enemy trapped).

**Repro steps:** Open a door, let an enemy step into the doorway (or drop an item on it), step away 3 turns: the door closes on it

**Fix:** New _doorOccupied(d) (enemy, loot, companion, vendor on the tile); endTurn keeps an occupied door open and closes it on the first turn after the tile is clear. Verified in vm + Playwright on 4 phone profiles.

---

### BUG-007 — MOB-03: scan pulse (and other effects) freeze after one tap until the next input

- **File:** `js/render.js`
- **Status:** resolved
- **Logged:** 2026-11-06

**Description:** M4 dirty-flag frame loop redraws only on input or the 1 s safety net, but drawFX advances effects one step per drawn frame. A single SCAN tap drew one frame of the pulse; it only finished radiating after more taps (about one step per second otherwise). Same for thrown items and blasts.

**Repro steps:** Phone: tap SCAN once and wait: the pulse ring stays at its first frame; tap again and it moves

**Fix:** render() also redraws every frame while game.fx has entries during PLAY. Pulse now completes in about 0.25 s after one tap (Playwright: base 1 effect left after 1.45 s, fixed 0) on iPhone SE, iPhone 13, Pixel 5, iPhone 13 landscape and desktop.

---

### BUG-008 — MOB-13: unrecruited companion carried to later floors at stale coordinates (shows inside walls)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-06

**Description:** buildFloor() only spawned an ally when game.ally was null and never cleared an unrecruited (not following) ally when the player left its floor, so it kept its old x/y on every later floor, usually inside a wall, and blocked new ally encounters. Probe: 3,084 wall placements over 60 seeds x 100 floors (all were this ally); enemies, bosses and loot were already placed on floor tiles.

**Repro steps:** Meet a companion, do not recruit, take the stairs: the companion appears in a wall on the next floor when that tile is in view

**Fix:** buildFloor/_restoreFloorFromCache drop an unrecruited ally from another floor; new _settlePlacements() safety net (no RNG) moves any player/enemy/loot/ally on a wall tile to the nearest open floor tile after every build, restore and continueRun. Probe after fix: 0 across 60 seeds x 100 floors and a full 1-class harness run.

---

### BUG-010 — MOB-21: locked door could seal the start room (Dad starts inside the locked room, or walled in by a hidden lock); key always one tile from the arrival stairs

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-09

**Description:** genFloor locked any dead-end room with one entry, including rooms[0] (where Dad arrives) and, in an Ascent, the stairs room he arrives in. Probe 60 seeds x 100 floors: 314 of 780 locked floors sealed the start room (about half as hidden locks, so Dad started in a room whose only exit was a hidden wall); in Ascent 693 of 780 locked floors left the key unreachable. buildFloor always put the key in rooms[0], one tile from the arrival stairs.

**Repro steps:** Seeded floors: start a run, look for the floor log line about a locked door: the key lies next to Dad and the lock is often on the start room's own doorway

**Fix:** genFloor never locks the arrival room or a door within 5 tiles of the arrival stairs (same RNG calls); new _keySpot() puts the key in another room at least 8 tiles from both stairs and the locked door; _restoreFloorFromCache keeps cached doors/hidden locks. Probe after: 0 start-room locks, 0 keys or locked doors within 5 tiles of arrival, 0 unreachable keys (descent and Ascent).

---

### BUG-011 — M15 hit-flash silhouette aborted the frame

- **File:** `js/render.js`
- **Status:** resolved
- **Logged:** 2026-11-10

**Description:** During M15 development, _jzSil() in js/render.js treated the {c,x} pair returned by _sprNewCanvas() as a canvas; s.getContext threw, drawFrame caught it and skipped the rest of the world draw (Dad and effects missing while an enemy flashed). Found before shipping.

**Repro steps:** Hit an enemy with M15 on; console: 'render skipped frame: TypeError: s.getContext is not a function'

**Fix:** _jzSil() uses nc.c / nc.x from _sprNewCanvas(); the Playwright test lib now fails on any 'render skipped frame' console warning

---

### BUG-013 — MOB-29: zooming in on phones enlarged the whole page; HUD and action buttons pushed off screen

- **File:** `js/config.js`
- **Status:** resolved
- **Logged:** 2026-11-10

**Description:** On compact layouts fitCanvas() multiplied the canvas CSS size by ZOOM_STEPS[zoomStep], so each in-game zoom step made the canvas taller/wider than its slot; the page overflowed, mobile Chrome zoomed the layout out and the action bar (BAG/SCAN/WAIT/THROW/MORE) ended below the screen, also inside BAG and the junk drawer. Browser pinch on the HUD could also page-zoom (viewport allowed user scaling). Same mechanism as BUG-009 (max zoom flipped the grid to 11x15).

**Repro steps:** Galaxy S25+ (384x832) or iPhone SE: start a run, zoom in 1-4 steps (pinch the map or + key): action bar buttons move below the screen; document height grows from 832 to 1255+ px

**Fix:** fitCanvas: on compact layouts zoom-in shows fewer, larger tiles (VIEW_W/VIEW_H divided by the zoom factor, min 3) inside the same canvas box; desktop unchanged. Viewport meta maximum-scale=1, user-scalable=no; iOS gesturestart blocked (js/input.js).

---

### BUG-014 — MOB-35: Hunger/Thirst meters broken after Continue (NaN: bars drawn full, no damage, food and drink had no effect)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-10

**Description:** saveRun() never stored hunger or hydra, and continueRun() did not set them, so after any Continue (including reopening the app after the auto-save) game.hunger/game.hydra were undefined -> NaN. meter() then wrote width:NaN%, which the browser ignores, so both bars rendered full; NaN>=cap is false, so no damage; eating/drinking gave Math.max(0,NaN-x)=NaN.

**Repro steps:** Start a run, take a few turns, reload, Continue: Hunger and Thirst bars full; eat food: unchanged; wait 500 turns: no starving damage

**Fix:** continueRun sets hunger 0 and hydra to the class start value; survivalTick resets any non-finite meter to 0. Saving the meter values themselves needs new sda_save_v4 fields (LARGE ITEM rule), pending KBP approval on MOB-35.

---

### BUG-015 — M17: soft-light falloff halves frame rate on a software-rasterised canvas (emulated low-end Android)

- **File:** `js/render.js`
- **Status:** resolved
- **Logged:** 2026-11-10

**Description:** M15 lighting fills a radial gradient on every lit tile. With Chrome emulating a Moto G4 at 4x CPU throttle (software canvas, RENDER_SCALE 4, 1152x1664 backing store) animation ran at 32-37 fps; ?nolight gave 60-62 fps. drawFrame JS time was only ~2 ms p90, so the cost is rasterising the gradient fills, which real phones normally do on the GPU but GPU-blocklisted low-end devices do not.

**Repro steps:** Playwright Moto G4 profile, CDP Emulation.setCPUThrottlingRate 4, start a run, requestAnim(1500), count rAF frames for 1 s: 32-37

**Fix:** render.js frame-rate governor _rGovern(): while frames are drawn back to back it averages 45 intervals; above 26 ms it turns the soft lighting off for this page load only (same as ?nolight, nothing saved). Emulated low-end then holds 60 fps; all other emulated devices never trip it and their frames are md5-identical to before. ?nogov disables it; renderGovStats() for tests.

---

### BUG-017 — Share sheet: game keys dead after closing it with Esc

- **File:** `js/share.js`
- **Status:** resolved
- **Logged:** 2026-11-10

**Description:** M18 Share sheet (#m18share): after Esc/Close, keyboard focus stayed on the hidden Close button inside the sheet; the sheet's own keydown guard stopped propagation, so Q/H/Enter did nothing until the player clicked elsewhere (found by the M18 Playwright test: [Q] on the end screen after a previous Esc).

**Fix:** closeShare() blurs the focused element when it is inside the sheet. Found and fixed before verification in the same run (2026-11-10 weekly run 4).

---

### BUG-019 — MOB-50: biome boss could be skipped; stairs down opened with the boss alive

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-12

**Description:** On boss floors that end a biome (10, 20 ... 100) the stairs down offered 'Descend to Floor N+1?' while the boss was still alive, so a player could walk past it into the next biome. The kill message 'The way down is clear.' implied a gate that the code never enforced.

**Repro steps:** Start a run, go to floor 10, stand on the stairs down (or tap WAIT on them) with The Garage (As Entity) alive: the descend confirm appears.

**Fix:** game.js: new bossBarsStairs(); the stairs step shows a log line instead of the descend confirm while a living boss is on floors 10, 20 ... 100 (descent only; Ascent and mid-biome bosses on 15 and 25 unchanged). Boss arrival line adds 'The stairs down stay shut until it falls.' No RNG, no save change.

---
### BUG-020 — MOB-56: item lying on the stairs could not be picked up (stairs question replaced the pick-up question)

- **File:** `js/game.js, js/ui.js`
- **Status:** resolved
- **Logged:** 2026-11-14

**Description:** Stepping onto a stairs tile with loot on it opened the Pick up? confirm and then at once the Descend/Ascend confirm, which replaced it (one pendingConfirm); with a pile, the menu text was overwritten too. The item could never be picked up there. Player report via the feedback form, Galaxy S25+, floor 8.

**Repro steps:** Put loot on game.stairs, step onto it: only 'Descend to Floor N+1?' appears.

**Fix:** game.js tryMove: the stairs question is wrapped in _stairsAsk(); when something lies on the stairs tile, the pick-up question (or the pile menu) is shown first and carries the stairs question as a follow-up. ui.js resolveConfirm/resolveMenu run the follow-up (new _m56Then) after Yes or No, or hand it on to the next question the answer opened (pile -> pick-up confirm -> stairs). Gold and Fridge Drawings are still picked up at once, then the stairs question. No RNG, no save change. Fixed 2026-11-14 (nightly run).

---

### BUG-021 — Crafted item lost when a worn cap item is consumed with a full bag (MOB-57)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-15

**Description:** Crafting Cargo Shorts (worn, +2 slots) with Compression Knee Sleeves while the bag was full consumed both, the bag cap dropped by 2, and addItem() refused the crafted Tactical Compression Cargo System (Inventory full), so the result vanished. Player report via feedback form, Galaxy S25+, build 1.0.0-1b07448909.

**Repro steps:** Wear Cargo Shorts, fill the bag to invCap(), combine the worn shorts with Knee Sleeves (success roll).

**Fix:** tryCraft: _craftWear() puts a weapon/armor/charm result straight into a slot a worn ingredient freed; _craftKeep() otherwise adds it to the bag or drops it at Dad's feet (also used for the failed-craft Duct Tape).

---

### BUG-022 — Ally hunt quest target missing, quest cannot be completed (MOB-58)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-15

**Description:** Officer Doug's hunt quest needs an isQuestElite creature on the floor, but it can be missing: Continue rebuilds the floor without it (the saved ally keeps the quest), the first spawn spot can be the stairs or Dad's tile (no spawn, no retry), the family dog can chase it off, and kills by Dadisms or the companion never called tryCompleteHuntQuest. Player report via feedback form, Galaxy S25+, build 1.0.0-1b07448909, floor 4.

**Repro steps:** Meet an ally with a hunt quest, save, close and reopen (Continue): no elite on the floor; talking to the ally only repeats the request.

**Fix:** _spawnHuntElite() (retries, Math.random only) as fallback at floor build and whenever the ally is talked to with no live target, plus a compass hint; huntQuestSweep() at the start of endTurn/allyEncounter completes the quest when the tracked target dies by any means.

---

### BUG-023 — Locked rooms could be entered without the key (diagonal corner step / secret wall beside the corner) (MOB-22)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-16

**Description:** Movement allows diagonal steps with no corner rule, but genFloor only counted orthogonal openings when choosing a room to lock. About 0.9% of locked rooms (70 of 7644 in 1000 seeds x 99 floors) had a corridor tile at an outside corner, so Dad could step diagonally into the vault past the locked door; a few more had a secret wall cache beside the corner (or next to a hidden chamber) that opened a second way in once found.

**Repro steps:** Seed 14143, floor 86: stand on the corridor tile (8,18) and step down-left into (7,19): Dad is inside the locked room without the key.

**Fix:** genFloor: _cornersSealed() keeps a room with an open outside corner off the lock list (lockable list and RNG calls unchanged); after all RNG calls, any secret that would join the locked room (or a hidden chamber opening off it) to the outside is dropped (its tile stays wall). Probe: 0 ways in across 99,000 floors.

---

### BUG-025 — Target box covered the creature it listed (and Dad or items) in the lower-right corner of the map (MOB-68)

- **File:** `js/ui.js`
- **Status:** resolved
- **Logged:** 2026-11-17

**Description:** On phones the IN REACH target box (104x130 CSS px, 96 px wide in landscape) sits over the lower-right 2-3 tiles of the map. With a reach weapon (garden hose, reach 4), or with Dad near the bottom or right edge of the floor where the camera stops scrolling, the creature shown in the box, Dad himself or an item could be under the box: the creature appeared in the box but not on the map. Player report via feedback form, Galaxy S25+ Firefox, build 1.0.0-ca55653482, floor 1, DIY Dad. Probe (Chromium, open test floor, hose, 414 positions per profile): target tile covered in 29-88 cases, Dad's tile in 57-104.

**Repro steps:** Garden hose equipped, Dad at (20,15), creature at (23,19): the box shows the creature and covers its tile.

**Fix:** ui.js _tgtPlace(): after each update the box picks the corner that covers least (lower-right, lower-left, upper-right, upper-left; target or Dad weigh 4, other targets 2, other visible enemies or items 1; ties keep the earlier corner). CSS classes tb-left / tb-top in ShatteredDadAdventure.html. Probe after: 0 covered targets and 0 covered Dad tiles on all 5 profiles.

---

### BUG-026 — Gear lost kneeRelief: mkGear did not copy it (Compression Knee Sleeves, Tactical Compression Cargo System gave no knee relief)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-17

**Description:** mkGear() in js/game.js copied only atk/def/per/wis/cap/slot/wear/reach/throw/sprite, so kneeRelief:true in ARMORS and recipe outputs never reached the item; hasKneeRelief() was always false for them.

**Repro steps:** node: mkGear(ARMORS.find(a=>a.id==='knee_sleeves'),'armor',null,true).kneeRelief -> undefined

**Fix:** MOB-40 (2026-11-17): mkGear also copies kneeRelief (plus the new critPct, blindOnHit, breakOnRemove).

---

### BUG-028 — Frozen (Update Installing) did not stop Dad from moving

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-18

**Description:** The rooted status (STATUSES.rooted, from the Unskippable Ad trap, 12 turns) says 'Cannot move' but tryMove never checked it, so Dad walked freely. Reported via the feedback form 2026-11-16 (MOB-70).

**Repro steps:** applyStatus('rooted',3); press a direction toward an open floor tile: Dad moved.

**Fix:** tryMove: while rooted, a step toward an open tile is refused, one turn passes (endTurn), auto-travel is cleared and a log line gives the turns left; attacks on adjacent or in-reach creatures still work. MOB-70.

---

### BUG-029 — Equipping a charm (or any gear) with a full bag destroyed the item taken off

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-18

**Description:** equip() swapped the new piece in, then addItem(old); when the old piece gave extra bag slots (Keychain charm +1, Cargo Shorts +2) the cap shrank and addItem refused, so the old piece vanished. With both charm slots full the game also always replaced charm slot 1 with no choice. Reported via the feedback form 2026-11-16 (MOB-71).

**Repro steps:** Wear Keychain (45 Keys) in charm slot 1 and another charm in slot 2, fill the bag to cap, equip The Studfinder of Prophecy from the bag: the Keychain is in neither slot, bag nor floor.

**Fix:** equip(it,silent,slotPick): both charm slots full -> menu asking which charm to swap out; the piece taken off goes in the bag, or onto the floor at Dad's feet when the bag is full (_m71KeepOld, steps off stairs like dropItem). MOB-71.

---

### BUG-030 — Vendor stock never ran out

- **File:** `js/ui.js`
- **Status:** resolved
- **Logged:** 2026-11-18

**Description:** buildShop showed 'In stock: N' (1-5 by rarity) but buying never reduced it, so any item could be bought without limit. Reported via the feedback form 2026-11-16 (MOB-72).

**Repro steps:** Open a vendor with plenty of moolah and buy a Common item 6+ times: every purchase succeeds and the row still says In stock: 5.

**Fix:** game.js shopStockQty/shopLeft/shopNoteSold with an in-memory per-run, per-floor, per-row count (_shopSold, reset in newRun); ui.js buildShop shows the remaining count or 'Sold out' (dimmed) and the buy handler refuses sold-out rows. Not stored in the save: a Continue restocks the stall. MOB-72.

---

### BUG-031 — Vendor revealed hidden curses and upgrades on unidentified gear (MOB-53)

- **File:** `js/game.js, js/ui.js`
- **Status:** resolved
- **Logged:** 2026-11-21

**Description:** Selling unidentified gear: the shop list tagged a hidden curse as CURSED (hex-tax), and the sell price was worked out from the item's hidden mods, so a cursed copy sold for less and an upgraded copy for more than a plain copy of the same base item.

**Repro steps:** Carry three unidentified copies of one weapon (one cursed, one plain, one upgraded) and open the vendor: prices 7 / 8 / 9 moolah and the cursed one shows CURSED.

**Fix:** sellPrice prices unidentified gear as the plain base item; the shop no longer shows the CURSED tag for unidentified gear; what the item was is logged after the sale (MOB-53).

---

### BUG-035 — Two doors back to back between neighboring closed rooms (MOB-105)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-28

**Description:** Since MOB-54 every ring opening of a closed room gets a door, so two closed rooms two tiles apart got a door each on the two tiles between them, and Park gates could sit beside a door. 1,210 side-by-side door pairs on 1,023 of 20,000 floors (seeds 1-200 x floors 1-100). Player report from the feedback form, 2026-11-26, floor 5.

**Repro steps:** genFloor(6, 1000003): doors at (10,5) and (10,6), one above the other.

**Fix:** genFloor: after the MOB-54 step, of each side-by-side (or corner-to-corner, different rooms) door pair the unlocked one is removed when the tile it leaves stays sealed (only corridor with doors as its ways out); Park gates skip spots beside a door or gate. No RNG calls, no grid change. Back-to-back pairs 1,210 -> 0.

---

### BUG-036 — Gym Dad starts with a weapon he cannot meet the requirements for (MOB-107)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-30

**Description:** newRun gave the Gym Dad WEAPONS[4] by index, which is the Mini Blowtorch (Level 3, PER 3 since MOB-98). The start kit equips silently, so the requirement check is skipped: a Level 1, PER 1 Dad wields it. Player report from the feedback form, 2026-11-27, floor 1.

**Repro steps:** newRun(Gym Dad): equip.weapon = Mini Blowtorch, weaponReqLevel 3 > level 1, weaponStatReq = PER 1/3.

**Fix:** newRun picks the Gym Dad's weapon by id: Half a Brick (atk 5, no requirements). No RNG change (start gear is made clean). All 7 Dads now start with a weapon they meet.

---

### BUG-037 — Stairs down behind a hidden locked door (MOB-108)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-11-30

**Description:** genFloor locks the last lockable door, which is often the stairs room; half the time the lock is a hidden door (sealed back to wall until SCAN finds it), so the only way to the stairs was a secret wall. 633 of 20,000 floors (seeds 1-200 x floors 1-100), about 3%. Player report from the feedback form, 2026-11-27, floor 2.

**Repro steps:** Seed 3000009, floor 34: no walkable path from the arrival point to the stairs; the stairs room's only door is a hiddenLock secret.

**Fix:** genFloor: the room with the way out (stairs down; rooms[0] in an Ascent) can still be locked with a visible door and key, but is never a hidden lock. Same RNG draws up to that point; only the 329 affected floors of 10,000 change. 0 unreachable stairs after.

---

### BUG-038 — Continued run: gear keeps the picture it was saved with and loses its atlas art

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-01

**Description:** saveRun stores each item's sprite rows; after continueRun the item holds a fresh array, so hasSpriteImage() is false (ASCII fallback) and a later picture change (MOB-95) never reaches items in an old save. Found while building MOB-95.

**Repro steps:** Start a run, carry any weapon/armor/charm, save, reload, Continue: hasSpriteImage(itemIconSprite(item)) is false; an old-save Wraparound Sunglasses still shows the Dad Cap rows.

**Fix:** MOB-95: continueRun calls _m95Relink on inv, equip, ally, loot and floorCache, re-pointing weapon/armor/charm sprites at their template's sprite by id.

---

### BUG-039 — Companion fetch item lies on the floor before the companion asks for it

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-01

**Description:** MOB-111 (form report 11/30/2026): buildFloor placed a companion's fetch item (Chad's Warm Beer Can, Pat's readers, Timmy's juice box) on the floor as soon as the companion spawned, so a player could find and drink it before meeting the companion. When the spot was the stairs, no item was placed at all and the quest could not be finished.

**Repro steps:** Floor with an unrecruited fetch companion: the quest item is already in game.loot before allyEncounter runs (36/40 forced trials); 4/40 had no item at all.

**Fix:** MOB-111: buildFloor holds the item (game._fetchHold, same seeded draws); _m111FetchHint places it when the companion asks (held spot or a free spot), points the way, and re-places it if it is gone.

---

### BUG-040 — Companion wears unidentified or cursed gear, and a cursed piece can never come off

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-02

**Description:** MOB-118 (form report 12/1/2026 19:48:34): allyGive put any weapon or head/torso/legs/feet armor on the companion, unidentified or cursed; cursed worn gear then blocked both swapping (allyGive) and taking it back (allyTake), so the player could not change the companion's leg gear.

**Repro steps:** Give the companion unidentified legs armor that rolls a hinder affix, then try Give (swap) or Take back: 'will not come off ... cursed'.

**Fix:** MOB-118: new allyWearSlot(it) returns null for unidentified (idd===false) or cursed gear, so allyGive carries it in the companion's bag instead (give list says 'unidentified: carry only' / 'cursed: carry only'); swapping out or taking back a cursed piece already worn (older saves) is now allowed.

---

### BUG-041 — A trap death is recorded twice (second time as thirst)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-04

**Description:** When Dad steps on a trap that takes his last HP, springTrap() calls die(...,"trap"), then tryMove continues into endTurn(), where survivalTick() sees hp<=0 and calls die() again with kind "thirst" (or "hunger"). Result: two Graveyard entries for one run, the end screen headline says he declined to drink water, and every die-time mug check runs twice. Found while verifying MOB-116 S09 (2026-12-04, nightly run 2). Mugs now count only the first death per run (js/mugs.js); the double die() itself is not fixed.

**Repro steps:** Floor 1, hp 1, kneeChance 0: step onto a known Scattered Building Bricks trap (dmg 4). The Graveyard gains 2 entries; deathReport[0] is the thirst headline.

**Fix:** MOB-120 (2026-12-04 nightly run 3): die() returns at once if the run has already ended (mode===State.DEAD), so the endTurn() that follows a fatal trap no longer reaches a second die() from survivalTick(). Verified: one Graveyard entry and the trap headline on all 7 Dads (sandbox) and on 5 Playwright profiles; a direct second die() call is ignored; a plain thirst death still records once.

---

### BUG-043 — After Continue, carried drinks/snacks and plain objects lose their atlas picture, so a fresh one looks different

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-11

**Description:** MOB-134 (form report 12/10/2026 6:50:12): saveRun stores each item with a copy of its picture rows; _m95Relink re-pointed only weapons, armor, charms and crafted objects at their template sprite. Consumables (and plain OBJECTS) restored by continueRun kept the copied rows, which have no registered PNG art, so they drew the plain ASCII picture while a freshly found one drew the atlas art. With the 5-per-stack cap a sixth Red Sports Drink starts a second stack, which then looked like a different item.

**Repro steps:** Carry 5 Red Sports Drinks, save, Continue, pick up one more: two stacks, the old one drawn without outline/shading.

**Fix:** MOB-134 (2026-12-11 nightly): _m95Relink also re-points consumables (CONSUMABLES, then crafted RECIPES outputs) and plain OBJECTS at their template sprite by id. Pictures only; stats, stack counts and the 5-per-stack cap unchanged.

---

### BUG-045 — After the app returns from the background, the map is black and the title cover has no Dad

- **File:** `js/render.js`
- **Status:** resolved
- **Logged:** 2026-12-17

**Description:** MOB-151 (form report 12/15/2026 17:45:16, build 1.0.0-031b1477cf, floor 6, Tech Dad, installed): after leaving the app and coming back, the map drew black (no Dad, creatures or walls), the title cover showed no Dad, and Continue stayed black until a reload. Every sprite, tile and card picture is cached in its own small canvas; phones can discard canvas memory while the page is in the background, and nothing ever rebuilt those caches.

**Repro steps:** Simulated in Playwright: start a run, clear every canvas (width reset), fire visibilitychange: the old build keeps drawing a black map (lit pixels 1,277,520 -> 32 on iPhone 13) and the title cover Dad stays blank. Real-device loss not reproduced in the cloud.

**Fix:** MOB-151 (2026-12-17 nightly): render.js sentinel canvas + one tile probe read on visibilitychange/pageshow/focus/contextrestored (and every 5 s while visible); if blank, m151Recover clears the ASCII raster cache, gives the map canvas a fresh backing store, and spriteimg.js spriteImageReload re-cuts the loaded atlas sheets and redraws the title cover, deck and Bestiary canvases.

---

### BUG-046 — Daily Challenge floors were not the same for every player (dog and companion rolled with Math.random)

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-18

**Description:** buildFloor rolled the family dog and the companion encounter with Math.random even in a Daily run, so two players on the same day's seed met different dogs, companions and quest creatures (48 of 100 floors differed in a sandbox with one seed). Found by the 2026-12-18 nightly run 4 while building MOB-137; the Daily was parked (DAILY_TBD) at the time.

**Repro steps:** Build floors 1-100 twice from the same daily seed with two different Math.random streams and compare the creatures.

**Fix:** MOB-137: in a Daily run (not an Ascent) both rolls use a stream from the seed and floor; 0 of 100 floors differ. Other runs still use Math.random.

---

### BUG-047 — Suspiciously Good Knees / Lifts With the Legs talents stop working at the next stairs

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-18

**Description:** applyTalent multiplied game.kneeChance / game.backChance, but updatePainChances() resets both on every floor change (and painkillers set them to 0.05), so the two talents lasted only until the next stairs. Found by the 2026-12-18 nightly run 5 while building MOB-88.

**Repro steps:** Pick Suspiciously Good Knees, note game.kneeChance, take the stairs: the chance is back to the full floor value.

**Fix:** MOB-88: the multipliers are read from game.talents at each roll (m88Pain), so they last the whole run, old saves included.

---

### BUG-049 — Phone landscape: the tap that steps onto loot also answers the pickup card

- **File:** `js/input.js`
- **Status:** resolved
- **Logged:** 2026-12-19

**Description:** In landscape the confirm card sits over the map, so the click event that ends the map tap landed on a card button: items were picked up, declined or chosen from a pile without the player answering (5 of 12 taps in an emulated iPhone 13 landscape on build 1.0.0-392ad0791a). Found by the 2026-12-19 nightly run while testing MOB-138.

**Repro steps:** iPhone 13 landscape: tap a tile next to Dad that holds an item.

**Fix:** MOB-138 run: the card's click handler ignores a real click (detail>0) whose pointerdown did not start on the card.

---

### BUG-054 — Traps Dad places never go off on creatures

- **File:** `js/game.js`
- **Status:** resolved
- **Logged:** 2026-12-25

**Description:** placeTrap() stores a placed trap as {known:true,placed:true}, but the creature checks in _m117Pass, _m117Extra and the push helper look for t.fromPlayer, which nothing ever sets. So a trap Dad placed with PLACE TRAP never sprang on a creature that walked onto it.

**Repro steps:** Place a trap next to Dad, let a creature walk onto it: nothing happens (old build, sandbox).

**Fix:** MOB-144: m144Trap() sets off any known trap a creature ends its move on; a placed one goes through springTrapOn (Your X springs on ...). The fromPlayer checks are left as they were.

---

### BUG-055 — Home screen buttons dead after the MOB-161 push (js/sprites.js not published)

- **File:** `js/sprites.js`
- **Status:** resolved
- **Logged:** 2026-12-28

**Description:** Commit 43eefa3 (MOB-161) published js/data.js containing the MOB-160 Doorway Effect trap, but js/sprites.js, which defines SPR_TRAP_DOORWAY, had never been pushed and was not in the MOB-161 push block. data.js stopped at TRAPS_DEF, so everything after it (DADISMS, DIFFICULTY_MODES, M88_CAP_LEVEL) was undefined: New Adventure, Continue and The Dad Manual did nothing. sw.js already carried the BUILD of the complete folder, so pushing js/sprites.js alone would not have refreshed phones that had cached the broken copy.

**Repro steps:** Load commit 43eefa3 and tap New Adventure, Continue or The Dad Manual on the title screen.

**Fix:** Comment added in js/sprites.js so the shell hash changes, sw.js re-stamped 1.0.0-4ab6e1fee0 -> 1.0.0-0f82f1aa43; push js/sprites.js and sw.js together. Replayed good -> broken -> fixed in emulated Chromium (384x832): update banner appears, all title buttons work, saved run kept.

---
*Generated by tools/tools_log_bug.js — append entries above this line*
