# SCATTERED DAD ADVENTURES — FOLDER STRUCTURE

Last updated: 2026-06-17 | Game version: v0.6.3

---

## Root

| File / Folder | Purpose |
|---|---|
| `ShatteredDadAdventure.html` | **Main game file.** Open in browser to play. All game logic, rendering, and UI loaded from here. |
| `Creatures.xlsx` | Excel snapshot of creature data. Companion to `data/creatures.txt`. (Cannot move — OneDrive lock.) |
| `FOLDER_STRUCTURE.md` | This file. |
| `Hero Classes/` | Empty legacy folder (OneDrive sync artifact). Contents moved to `lore/Hero Classes/`. |
| `Levels/` | Empty legacy folder (OneDrive sync artifact). Reserved for future level export files. |

---

## `/data/` — Game Data (source of truth for all content)

All files are plain-text mirrors of the arrays in `js/data.js`. Edit `js/data.js` to change game behavior; these `.txt` files are the human-readable reference.

| File | Contents |
|---|---|
| `armor.txt` | All equippable armor by slot (head, torso, arms, legs, feet). Stats: DEF and secondary effects. |
| `buffs.txt` | Affixes applied to items: Upgrades (+stats), Learning Experiences (−stats/curses), and No Effect (flavor). |
| `charms.txt` | Wearable accessories (neck, ring, hair slots). Max 2 equipped. |
| `classes.txt` | All 5 hero classes with base stats (HP, STR, DEF, PER, WIS, Patience) and starting Dadisms. |
| `creatures.txt` | All enemies and bosses. See `CREATURES_TABLE.md` for the full structured reference. |
| `dadisms.txt` | Class abilities cast with Patience. Includes cost, type, and which classes can use each. |
| `illnesses.txt` | Status effects: debuffs (red), buffs (green), and their cures. |
| `objects.txt` | Crafting materials, throwables, and utility items. |
| `potions.txt` | Deprecated. Renamed to `remedies.txt` in v0.5. File retained as redirect notice. |
| `protips.txt` | Permanent upgrade scrolls (formerly "scrolls"). Grant persistent stat boosts. |
| `recipes.txt` | Crafting combinations (Item A + Item B → Result). Class-restricted recipes noted. |
| `remedies.txt` | Consumable food, drink, and cure items. Hunger (nourish) and Thirst (hydrate) values included. |
| `skills.txt` | MOB-88: the DAD SKILLS tree, Milestone Perk levels and the "It Keeps Happening" lines. |
| `neighbors.txt` | MOB-138: suggested epitaphs and log lines for neighbors' headstones. |
| `thermostats.txt` | MOB-142: thermostat floors, effects and lines. |
| `garage.txt` | MOB-140: Spare Parts rules, the 10 garage upgrades, the gate and wall lines. |
| `traps.txt` | Floor hazards with Perception detection threshold, damage, and inflicted status. |
| `vendors.txt` | Shop NPCs that appear every 15 floors. Stock lists included. |
| `weapons.txt` | All melee weapons with base ATK values. |
| `Creatures.xlsx` | Excel version of creature data (moved here conceptually; physically at root due to OneDrive lock). |
| `CREATURES_TABLE.md` | **Master creature reference.** Full table with stats, spawn chance, floors, and lore. |

---

## `/js/` — Game Engine (do not edit without testing)

| File | Purpose |
|---|---|
| `config.js` | Global constants: map dimensions, floor count, save key, balance tuning. |
| `data.js` | All game content arrays (creatures, weapons, armor, etc.). Source of truth for game behavior. |
| `game.js` | Core game logic: floor generation, combat, creature spawning, turn management, save/load. |
| `input.js` | Keyboard and mouse input handlers. |
| `share.js` | M18: Share the Game sheet (QR code + link + Copy/Share), `openShare()`. Loaded after durable.js. |
| `feedback.js` | MOB-42: Send Feedback sheet, `openFeedback()`: opens the Google Form with game version, build, floor, Dad class and screen size prefilled (`FEEDBACK_FORM`). Loaded after share.js. |
| `honeydo.js` | MOB-137: the Daily Honey-Do List (3 chores per UTC day, Dad Mode only). Chores: `HONEYDO_CHORES` in data.js, mirror `data/honeydo.txt`; results in `sda_honeydo_v1`. Loaded after mugs.js. |
| `skills.js` | MOB-88: the DAD SKILLS sheet (spend Dad Points: 4 branches, Milestone Perks). Tables `M88_*` in data.js, mirror `data/skills.txt`; effects in game.js; run fields `skillPts`, `skills`. Loaded after honeydo.js. |
| `neighbors.js` | MOB-138: The Neighbors sheet and the grave codes (a friend's headstone on your floors). Rules in game.js, lines `LAWN_*` in data.js, mirror `data/neighbors.txt`; list in `sda_neighbors_v1`, run field `lawn`. Loaded after skills.js. |
| `garage.js` | MOB-140: the Garage sheet (Spare Parts, 10 upgrades kept between runs). Opens only at biome gates. Rules in game.js, tables `M140_*` in data.js, mirror `data/garage.txt`; lifetime key `sda_garage_v1`, run field `gar`. Loaded after neighbors.js. |
| `thermostat.js` | MOB-142: the thermostat dial sheet. Rules in game.js, tables `M142_*` in data.js, mirror `data/thermostats.txt`; run field `th`. Loaded before garage.js. |
| `checkin.js` | MOB-147: check-ins (feedback loop). Stuck detectors, the wrong-on-purpose guess memo (#m147ci), "this is fixed" lines from `CI_FIXED`; replies post to the Field Report form. Loaded after mugs.js. See `feedback-loop/RULES.md`. |
| `render.js` | Tile-based canvas renderer. Handles map drawing, fog of war, and visual effects. |
| `sprites.js` | Sprite definitions and ASCII/tile character mappings. |
| `spriteimg.js` | N21: loads PNG sprite sheets listed in `assets/sprites/atlas.js` and registers them with the renderer (ASCII sprites stay the fallback; `?ascii` forces ASCII). |

`/assets/sprites/` holds `atlas.js` (sprite sheet index) and the sheet PNGs (M13: `items.png`; N22: `heroes.png`; N23: `bosses.png`; N24: `creatures-house-lowe.png`; N25: `creatures-park-vastco.png`; N26: `creatures-soccer-school.png`; N27: `creatures-resto-idkea.png`; N28: `creatures-hood-hoa.png`; M14: `tiles.png` environment tiles), both generated by `tools/tools_make_atlas.js`, and a README describing the format.

`/assets/fonts/` (M16) holds the Silkscreen pixel font (`Silkscreen-Regular.woff2`, `Silkscreen-Bold.woff2`, converted unchanged from the Google Fonts TTFs) and its licence `OFL.txt` (SIL Open Font License 1.1). `/assets/ui/` (M16) holds the 9-slice panel frames `frame-panel.png` and `frame-gold.png`, GENERATED by `tools/tools_make_ui.js`, plus the M18 share QR code `qr-share.png`, GENERATED by `tools/tools_make_qr.js`. Both folders are in `sw.js` ASSETS (except OFL.txt).
| `ui.js` | HUD, inventory panel, log display, and modal dialogs. |

---

## `/feedback-loop/` — Player check-in replies (MOB-147)

| File | Purpose |
|---|---|
| `RULES.md` | How check-in replies are filed, grouped and turned into fixes; the weekly-contact and no-merge rules. |
| `corrections.md` | Every check-in reply, grouped by cause, written by the nightly notes run. |

## `/docs/` — Design & Planning Documents

| File | Purpose |
|---|---|
| `GAME_DESIGN_REFERENCE.md` | Master GDD. Classes, mechanics, tone, world rules, and design philosophy. Start here. |
| `BUILD_PLAN.md` | Phased development roadmap with acceptance criteria per phase. |
| `NIGHTLY_BUILD_ROADMAP.md` | Sprint-level task tracking and nightly build targets. |
| `RELEASE_NOTES.md` | M18: what is in v1.0.0 (the mobile release), and how KBP tags it. |
| `M17_DEVICE_CHECKLIST.md` | M17: 12-step real-device QA list (install, safe areas, touch, sound, smoothness, rotation, app kill, offline, update banner) for KBP's phones. |
| `LEVEL_DESIGN.md` | Floor biome layout, boss placement, vendor floors, and encounter scaling notes. |
| `LEVEL_DESIGN.html` | Visual/interactive version of the level design document. |
| `SHATTERED DAD Adventure notes.txt` | Desktop-era notes and directives (superseded 2026-11-06 by `MOBILE NOTES.txt`; history only). |
| `MOBILE NOTES.txt` | KBP's mobile playtest observations (INBOX) + triaged MOB-NN items; worked by the nightly mobile notes run (Mon-Sat). Rules at the top of the file. |
| `MOBILE NOTES archive.txt` | Closed [x] MOB items, LAST UPDATED HISTORY, and nightly RUN LOGS. |
| `mobile_notes_skip_log.txt` | One line per nightly run that found nothing to do. |
| `mobile_screens/` | Phone screenshots referenced from MOBILE NOTES items. |

---

## `/lore/` — Narrative & World Content

| File | Purpose |
|---|---|
| `Shattered_Dad_Dungeon_Creature_Bestiary_Expansion.txt` | Extended bestiary lore: additional creature entries beyond the base game roster. |
| `Shattered_Dad_Dungeon_Creature_Bestiary_Expansion_Vol3.txt` | Volume 3 bestiary expansion. Additional creatures and lore entries. |
| `Hero Classes/Shattered_Dad_Adventure_Expanded_Classes.txt` | Extended class lore, alternate starting loadouts, and class-specific flavor text. |

---

## `/archive/` — Legacy Backups

| File | Notes |
|---|---|
| `ShatteredDadAdventure_v0.3.0_backup.html` | Single-file build snapshot from v0.3.0 (pre-modular JS split). |
| `ShatteredDadAdventure_v0.4.0_backup.html` | Single-file build snapshot from v0.4.0. |

---

## `/tools/` — Developer Utilities

| File | Purpose |
|---|---|
| `tools_export_data.js` | Export script: reads `js/data.js` arrays and writes the mirrored `.txt` files in `/data/`. Run via Node.js when data arrays change. |
| `tools_make_atlas.js` | M13: generates the upgraded PNG sprite sheets (outline + shading from the ASCII sprites) and `assets/sprites/atlas.js`. `--check` verifies, `--list` shows groups, `--preview DIR` writes before/after images. M14 adds the `tiles` group (per-biome floor/wall variants, wall edge + floor shade overlays, water, doors/stairs). |
| `tools_make_qr.js` | M18: writes the Share sheet QR code `assets/ui/qr-share.png` for the public URL (pure Node QR encoder, deterministic). `--check` verifies the PNG and that `js/share.js` uses the same URL. |
| `tools_feedback_form.gs` | MOB-42: Google Apps Script that rebuilds the feedback Google Form + response Sheet and logs the `FEEDBACK_FORM` config (backup only; the live form already exists). |
| `tools_make_ui.js` | M16: writes the 9-slice UI frames `assets/ui/frame-panel.png` and `frame-gold.png` (pure Node, deterministic). `--check` verifies. |

---

## Floor → Biome → Creature Mapping (Quick Reference)

| Floors | Biome | Creatures Spawn |
|---|---|---|
| 1 – 4 | The House | Morning Obligation, Unread Text, Rogue Roomba, Laundry Pile, Permission Slip, Thermostat Phantom, Mystery Leftovers |
| 5 | **Boss Floor** | The Garage (As Entity) + The House creatures |
| 6 – 9 | Lowe & Behold | Shopping Cart Ambush, Weekend Warrior, Self-Checkout Sentinel, Unfindable Associate, Paint Swatch Swarm, Aisle 12 Forklift |
| 10 | **Boss Floor** | The Floor Manager + Lowe & Behold creatures |
| 11 – 14 | The Park | Youth Soccer Coach, Off-Leash Dog, Jogger (Headphones In), Event Coordinator |
| 15 | **Vendor Floor** | The Lowe & Behold Returns Desk (no boss) |
| 16 – 19 | Vastco | Extended Warranty Wraith, Sale Sign Golem, Sample Station, Vastco Flatbed, Membership Card Inspector, Spirit of Bulk Savings |
| 20 | **Boss Floor** | The Floor Manager (repeat) + Vastco creatures |
| 21 – 24 | Vastco | (same pool as 16–19) |
| 25 | **Boss Floor** | The Floor Manager (final) + Vastco creatures |
| Any | Water Floor (random) | Hungry Goldfish (Mrs. Kowalski's Rm. 14) — aquatic only |

*Note: Vendor floor at 15 and 30 (from `vendors.txt`). Floors beyond 25 not currently in scope.*
