# SCATTERED DAD ADVENTURES — CREATURES REFERENCE TABLE

Version: v1.0.0 | Updated: 2026-12-22 (MOB-152 run C: 20 new creatures; every biome now has 10) | 100-floor structure

---

## How Spawn Chance Works

Creatures are selected from the pool matching the current floor's biome (`pickCreature()` in `js/game.js`), **weighted by rarity** (MOB-99, 2026-12-08): each Common creature weighs 13.3, Uncommon 10, Rare 10, Very Rare 5 (`CREATURE_RARITY_W` in `js/data.js`). Spawn chance = the creature's weight ÷ the biome's total weight. Every biome has 3 Common / 3 Uncommon / 2 Rare / 2 Very Rare creatures (MOB-130 run B, 2026-12-18, and MOB-152 run C, 2026-12-22), so each is a 40 / 30 / 20 / 10 split. Rare creatures give x1.5 XP and gold, Very Rare x2 (already in the XP and Gold columns), and a Very Rare creature always drops one item when Dad finishes it.

Enemy count per floor: `3 + floor(depth × 0.7) + random(0–2)`

Bosses spawn at every floor that is a multiple of 10. Regular creatures still populate the floor.

---

## Regular Creatures

### The House — Floors 1–10

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| Morning Obligation | 13.3% (Common) | 8 | 2 | 0 | 4 | 1 | Slow. Persistent. Cannot be reasoned with before coffee. |
| The Unread Text | 13.3% (Common) | 4 | 3 | 0 | 3 | 0 | Spawns in groups. Multiplies if ignored. Each one insists it is "just a quick question." |
| Rogue Roomba | 10.0% (Uncommon) | 10 | 3 | 1 | 6 | 2 | Charts a path known only to itself. Has eaten a sock, a phone charger, and the family's sense of security. |
| The Laundry Pile | 13.3% (Common) | 12 | 3 | 1 | 7 | 1 | Has been on the chair since before the current presidency. It is waiting for the right moment. |
| The Permission Slip | 10.0% (Uncommon) | 6 | 4 | 0 | 5 | 0 | Due last Tuesday. It has found you. |
| The Thermostat Phantom | 10.0% (Rare) | 14 | 4 | 2 | 14 | 3 | Nobody touched it. Nobody ever touches it. The Phantom is always right. You are always wrong. |
| The Mystery Leftovers | 5.0% (Very Rare) | 18 | 5 | 1 | 24 | 6 | Sealed in a container dated November. Which November is unclear. Do not open it. |
| The Overflowing Diaper of Stench | 10.0% (Rare) | 10 | 4 | 0 | 9 | 2 | The ancient enemy. Biological warfare at its purest. Origin: known. Composition: also known. Neither is acceptable. |
| The Unknown Brown Substance | 10.0% (Uncommon) | 6 | 3 | 2 | 5 | 0 | Origin: unknown. Composition: under investigation. The DEF of 2 is because nobody gets close enough to hit it properly. |
| The Junk Drawer | 5.0% (Very Rare) | 21 | 5 | 2 | 24 | 6 | Contains every object ever declared 'might need this.' Opens only halfway. Throws rubber bands, dead batteries and a key to nothing. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 1 with MOB-130 run B (2026-12-18)*

---

### Lowe & Behold — Floors 11–20

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| Shopping Cart Ambush | 13.3% (Common) | 14 | 4 | 1 | 8 | 3 | One wheel possessed. Always contains one item nobody placed there. |
| Weekend Warrior | 13.3% (Common) | 16 | 5 | 2 | 10 | 4 | Owns every tool. Has used three. Lumbar Injury III imminent. |
| Self-Checkout Sentinel | 10.0% (Uncommon) | 13 | 4 | 2 | 9 | 3 | "Unexpected item in bagging area." There is no item. There has never been an item. |
| The Unfindable Associate | 10.0% (Uncommon) | 11 | 5 | 1 | 9 | 2 | Always two aisles over. Materializes behind you to ask if you're finding everything okay. You were not. |
| Paint Swatch Swarm | 13.3% (Common) | 6 | 3 | 0 | 5 | 1 | Two hundred shades of off-white. Your spouse will reject all and choose your first suggestion. |
| Aisle 12 Forklift | 10.0% (Uncommon) | 18 | 5 | 3 | 12 | 5 | The pallet it carries contains the thing you came for, marked DO NOT SELL — DISPLAY ONLY. |
| The Key-Cutting Machine | 10.0% (Rare) | 18 | 5 | 3 | 18 | 8 | Cuts a key in eleven seconds. The key has never once opened anything. |
| The Return Desk Line | 10.0% (Rare) | 18 | 5 | 1 | 18 | 8 | Everyone in it holds a toilet seat, no receipt, and a story. |
| The Mystery Screw Bin | 5.0% (Very Rare) | 21 | 6 | 3 | 24 | 10 | Four thousand screws, sorted by a philosophy no one living understands. Every screw is almost the right one. |
| The Orange-Apron Expert | 5.0% (Very Rare) | 21 | 6 | 1 | 24 | 10 | Appears only after you have found it yourself. Takes the item from your hand to show you where it was. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-130 run B (2026-12-18)*

---

### The Park — Floors 21–30

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| The Youth Soccer Coach | 10.0% (Uncommon) | 20 | 6 | 1 | 14 | 3 | Coaching the U8 team for nine seasons. Has never played soccer. Has absolute opinions about positioning. |
| The Off-Leash Dog | 13.3% (Common) | 10 | 5 | 0 | 8 | 1 | Friendly. So friendly. Cannot be redirected. Targets the cleanest clothes. |
| The Jogger (Headphones In) | 13.3% (Common) | 14 | 4 | 0 | 10 | 2 | Cannot hear you. Will not hear you. The collision is simply a consequence of the headphones. |
| The Event Coordinator | 10.0% (Uncommon) | 16 | 5 | 2 | 12 | 5 | The 5K finisher chute is closing. Her vest has seventeen pockets. You are in the wrong place. Always. |
| The Youth Soccer Swarm | 13.3% (Common) | 12 | 5 | 0 | 11 | 4 | Seven-year-olds traveling at full speed in a formation known to physics as "all of them, at the ball, at once." The ball is incidental. Your shins are not. **Special:** pack spawner. |
| The Birthday Party | 10.0% (Uncommon) | 20 | 4 | 2 | 13 | 5 | It has claimed the main pavilion and is expanding. Balloon perimeter. Cake logistics. A bounce house with a line. Somewhere at its center, a five-year-old rules absolutely. |
| The Goose | 10.0% (Rare) | 20 | 6 | 1 | 21 | 8 | Owns the pond. Owns the path. Has been told about property law and rejected it. |
| The Disc Golfer | 10.0% (Rare) | 20 | 6 | 1 | 21 | 8 | Throws from forty yards. Yells 'Fore' after it lands. |
| The Squirrel Syndicate | 5.0% (Very Rare) | 23 | 7 | 0 | 28 | 10 | Organized. Patient. Has studied the snack bag for three weeks. |
| The Sprinkler System | 5.0% (Very Rare) | 23 | 7 | 2 | 28 | 10 | Activates the moment a dad sits on the grass. Has a 270-degree arc and a grudge. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-130 run B (2026-12-18)*

---

### Vastco — Floors 31–40

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| Extended Warranty Wraith | 13.3% (Common) | 20 | 6 | 2 | 14 | 6 | Materializes at checkout. There is no correct answer. There has never been a correct answer. |
| Sale Sign Golem | 10.0% (Uncommon) | 26 | 7 | 4 | 18 | 8 | Constructed entirely of percentages. Each sign contradicts the one beside it. |
| The Sample Station | 13.3% (Common) | 8 | 3 | 0 | 5 | 3 | You came in for paper towels. Statistics show the conversion rate is 100%. |
| The Vastco Flatbed | 10.0% (Uncommon) | 22 | 4 | 5 | 14 | 5 | Not a cart. A vehicle. Twelve feet long. Turn radius: approximately the parking lot. |
| The Membership Card Inspector | 13.3% (Common) | 18 | 5 | 2 | 12 | 4 | Your card is expired. Your card has always been expired. The Inspector considers this your problem. |
| The Spirit of Bulk Savings | 10.0% (Uncommon) | 16 | 6 | 1 | 12 | 8 | The per-unit cost is always better in bulk. You will buy forty-eight of this. You will feel good until the move. |
| The Rotisserie Chicken | 10.0% (Rare) | 26 | 7 | 2 | 27 | 12 | The same low price since the dawn of time. Anyone who asks why is never seen again. Spits hot grease. |
| The Receipt Checker | 10.0% (Rare) | 26 | 7 | 2 | 27 | 12 | Draws a smiley face on your receipt. The smiley face is a seal. You may now leave. Or may you. |
| The Tire Center Wait | 5.0% (Very Rare) | 30 | 8 | 4 | 36 | 16 | Your car will be ready in forty-five minutes. It was ready in forty-five minutes three hours ago. |
| The Cart Swapper | 5.0% (Very Rare) | 30 | 8 | 2 | 36 | 16 | Identical cart. Identical paper towels. Not your cart. Wants yours. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-130 run B (2026-12-18)*

---

### Soccer Complex — Floors 41–50

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| The Sideline Parent | 13.3% (Common) | 22 | 7 | 1 | 16 | 4 | Has been on the sideline since the U6 years. Has opinions about every substitution, every offside call, and every other parent's parenting. The clipboard is decorative. The volume is not. |
| The Trophy | 10.0% (Uncommon) | 30 | 6 | 4 | 18 | 12 | Has not moved from the display case since 1987. This season it escaped. The engraving reads PARTICIPANT. It does not find this funny. |
| The Waterboy | 10.0% (Uncommon) | 20 | 6 | 0 | 14 | 3 | Has a cooler, a ladle, and a sense of purpose that cannot be redirected. Does not care if you are not thirsty. The orange slices are non-negotiable. Inflicts SOAKED on contact. |
| The Chair Fortress | 10.0% (Uncommon) | 24 | 4 | 3 | 16 | 5 | A perimeter of folding chairs, canopies, and parents who arrived at 6:40 AM. It does not attack so much as it declines to acknowledge your right to exist here. |
| The Stats Dad | 13.3% (Common) | 16 | 6 | 1 | 14 | 6 | Has tracked every touch, pass, and hustle metric for three seasons. His son is nine. The spreadsheet has conditional formatting. |
| The Snack Stand Line | 13.3% (Common) | 20 | 5 | 2 | 15 | 8 | It has not moved in eleven minutes. The menu board shows no prices until you are too deep to retreat. Somewhere ahead, a child is ordering for a family of nine, one item at a time. |
| The Orange Slice Brigade | 10.0% (Rare) | 30 | 7 | 0 | 27 | 18 | Halftime has been declared. Every snack within fifty yards will be collected. |
| The Warm-Up Line | 10.0% (Rare) | 30 | 7 | 1 | 27 | 18 | Twelve kids taking shots at an empty goal. The goal has moved. He is the goal. |
| The Parking Lot After the Game | 5.0% (Very Rare) | 35 | 8 | 3 | 36 | 24 | Four hundred minivans, one exit, zero patience. |
| The Rain Delay | 5.0% (Very Rare) | 35 | 8 | 1 | 36 | 24 | The weather app said 10 percent. The sky has chosen the 10 percent. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-130 run B (2026-12-18)*

---

### The School — Floors 51–60

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| The Permission Form | 13.3% (Common) | 8 | 8 | 0 | 12 | 0 | Due last Tuesday. Technically still valid in a legal grey area nobody wants to test. The parent signature line has been filled in with a scribble and a prayer. It has found you. It will always find you. |
| The Science Fair Project | 10.0% (Uncommon) | 28 | 8 | 2 | 20 | 5 | Built the night before. The hypothesis was generated at 11:47 PM. The data was collected at 11:52. The graph was drawn in marker. It has achieved consciousness. It is angry about the methodology. |
| The Car Pool Line | 10.0% (Uncommon) | 40 | 7 | 5 | 22 | 2 | Begins forming at 2:45 PM. Has never moved faster than 0.3 miles per hour. The child who needs picking up is in the building. You are in the line. These facts have nothing to do with each other. |
| The Fog Machine | 13.3% (Common) | 14 | 6 | 1 | 15 | 5 | Nobody knows who authorized it. Nobody knows who owns it. It is running at full capacity in a middle-school gymnasium, and it has strong opinions about visibility. |
| The Trophy Case | 10.0% (Uncommon) | 26 | 5 | 4 | 18 | 7 | Regional. Division II. 1987. It pulls at a specific corner of a dad's memory and does not let go. Two full turns are lost to nostalgic review. Minimum. |
| The Welcoming Committee | 13.3% (Common) | 18 | 8 | 1 | 17 | 6 | Two PTA moms who are DELIGHTED to see a dad at the meeting. Their delight is a weapon. There is a sign-up sheet, and it is already moving toward you. |
| The Lost and Found | 10.0% (Rare) | 40 | 8 | 2 | 33 | 11 | Forty water bottles and one of your kid's jackets. It wants something in return. |
| The Spelling Bee Pronouncer | 10.0% (Rare) | 40 | 8 | 3 | 33 | 11 | Can you use it in a sentence? It can. It will. |
| The Book Fair | 5.0% (Very Rare) | 46 | 9 | 2 | 44 | 14 | Erasers shaped like tacos. Glitter pens. A list. A budget. The budget was a suggestion. |
| The Group Project | 5.0% (Very Rare) | 46 | 9 | 5 | 44 | 14 | Four names on the cover. One dad doing the work at 10 PM on a Sunday. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-152 run C (2026-12-22)*

---

### The Family Restaurant — Floors 61–70

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| The Wait | 13.3% (Common) | 35 | 9 | 3 | 20 | 0 | Not a delay. A being. The pager has not buzzed. The pager will never buzz. The name was called thirteen minutes ago while you were parking. The Wait has always been there. |
| The Children's Menu | 13.3% (Common) | 18 | 8 | 0 | 16 | 0 | Twelve options. The child refuses all of them and orders plain pasta. Four noodles will be eaten. The crayons have been eaten. The puzzle on the back has been solved incorrectly and the child is proud of this. |
| The Check | 10.0% (Uncommon) | 30 | 10 | 2 | 22 | 20 | Nobody remembers what they ordered. Nobody has exact change. The gratuity has already been added. Split four ways, it comes out to a number that ends in a moral judgment. |
| The Buzzer | 13.3% (Common) | 16 | 7 | 2 | 17 | 6 | Heavy. Ugly. Flashing red in a pattern that means either "table ready" or "low battery." It has been "about ten minutes" for forty-five minutes. |
| The Invisible Server | 10.0% (Uncommon) | 22 | 6 | 3 | 19 | 7 | Made eye contact once, said "I'll be right back," and entered a dimension unreachable by science. Water refills arrive only for other tables. |
| The Tip Calculation | 10.0% (Uncommon) | 28 | 8 | 2 | 21 | 10 | A number that must be produced under social observation, involving percentages, guilt, the quality of the service, and a pen that does not work. Dad math at its most public. |
| The Birthday Song Squad | 10.0% (Rare) | 35 | 10 | 1 | 33 | 30 | Clapping. Not the real song, for legal reasons. Headed for the next table, then his. |
| The Crayon Cup | 10.0% (Rare) | 35 | 10 | 0 | 33 | 30 | Three crayons. Two are broken. All three are about to be thrown. |
| The Bottomless Basket | 5.0% (Very Rare) | 40 | 11 | 2 | 44 | 40 | The bread basket refills itself. It also refills itself from your bag. |
| The Split Check | 5.0% (Very Rare) | 40 | 11 | 3 | 44 | 40 | Eleven people. Four cards. One person who only had a salad. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-152 run C (2026-12-22)*

---

### IDKEA — Floors 71–80

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| The Assembly Instructions | 13.3% (Common) | 25 | 10 | 1 | 20 | 5 | Step 17 makes no sense. Step 17 has never made sense. The English translation omits it entirely and picks up at Step 18 as though nothing happened. The Swedish original describes The Decisive Moment. You are in it. |
| The Missing Dowel | 13.3% (Common) | 15 | 9 | 0 | 18 | 3 | Part 7 of 16. Not in the bag. Not on the floor. Not under the instructions. Not in the bag a second time, even though you checked. The entire structural integrity of the BILVAK bookcase depends on it. The bookcase knows this. |
| The IDKEA Employee | 10.0% (Uncommon) | 45 | 9 | 7 | 25 | 5 | Wearing the yellow vest. Is not sure what department this is. Will find someone who knows. Has been looking since 2019. The someone has not been found. The vest's DEF bonus is not a metaphor. |
| Jugs of Bedazzlement | 13.3% (Common) | 30 | 8 | 3 | 19 | 5 | Display items from the seasonal home accents section. Large. Ornate. Absolutely covered in rhinestones. The label reads: "Tuscany Collection, Decorative Only." They have been placed at eye level. This was a deliberate choice by the merchandising team. |
| The Comfortable Sectional | 10.0% (Uncommon) | 30 | 6 | 5 | 23 | 8 | It is so, so comfortable. Sitting is easier than standing. The price seems reasonable until Dad does the math on "per seat," and by then he is already horizontal. |
| The Plush Animal Avalanche | 10.0% (Uncommon) | 20 | 8 | 1 | 21 | 7 | The display was never stable. One shark was load-bearing. It travels as a wave of soft, smiling casualties, and it knows your kid's birthday is coming up. **Special:** pack spawner. |
| The Allen Wrench Swarm | 10.0% (Rare) | 45 | 10 | 2 | 38 | 12 | Forty small L-shaped wrenches. None of them fit. All of them are airborne. |
| The Meatball Line | 10.0% (Rare) | 45 | 10 | 4 | 38 | 12 | Fifteen meatballs and a sauce nobody can name. The line starts at the bottom of the escalator. |
| The Flat-Pack Mimic | 5.0% (Very Rare) | 52 | 11 | 6 | 50 | 16 | Looks like a box marked BJORKSNOOP, 1 of 3. It is actually 2 of 3. There is no 1 of 3. |
| The Tiny Pencil Collector | 5.0% (Very Rare) | 52 | 11 | 1 | 50 | 16 | Takes one small thing from every visitor. Has eight million. Wants one of yours. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-152 run C (2026-12-22)*

---

### The Neighborhood — Floors 81–90

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| The Lawnmower (Peak Hours) | 10.0% (Uncommon) | 50 | 11 | 4 | 28 | 6 | Starts at 7:55 AM on Saturday. Quiet hours begin at 8:00 AM. The owner is aware of the ordinance. The owner has always been aware of the ordinance. The new mower is louder than the last one. This was intentional. |
| The Neighborhood Newsletter | 13.3% (Common) | 22 | 10 | 0 | 20 | 2 | Published monthly. Seventeen passive-aggressive items, one recipe nobody asked for, and a lost cat that has been found for six months. The correction is pending editorial review. |
| The Neighbor-Net Post | 10.0% (Uncommon) | 35 | 12 | 2 | 24 | 3 | Begins: "Does anyone else notice..." By the time you reach the comments, forty-seven neighbors have responded. Three are correct. None are agreeable. The original poster has not returned. |
| The Dog Walker | 13.3% (Common) | 26 | 8 | 1 | 18 | 4 | Phone in one hand. Bag in the other. Technically she has the bag. She is not going to use the bag. She is very aware of where the dog has been. She will not make eye contact. This is the social contract of the neighborhood. **Special:** leaves poop bomb traps (25% per move). |
| The Extended Wave | 13.3% (Common) | 26 | 8 | 3 | 25 | 9 | Friendly. Immovable. A neighbor mid-wave who has entered conversational range and is now delivering a comprehensive update on every household in the subdivision. There is no known exit protocol. |
| The Persistent Entrepreneur | 10.0% (Uncommon) | 18 | 10 | 1 | 24 | 12 | Age eight. Lemonade, one dollar. Will not accept "no." Will not accept "later." Has change for a five and the negotiating posture of a closing attorney. |
| The Borrowed Ladder | 10.0% (Rare) | 50 | 12 | 3 | 42 | 18 | Lent out in 2017. Seen in three garages since. It has come home, and it is angry. |
| The Leaf Blower Brigade | 10.0% (Rare) | 50 | 12 | 2 | 42 | 18 | Moves leaves from one yard to another yard. His yard is the other yard. |
| The Trash Night Raccoon | 5.0% (Very Rare) | 58 | 13 | 1 | 56 | 24 | Has read the bin schedule. Knows it better than he does. |
| The Grill Rival | 5.0% (Very Rare) | 58 | 13 | 4 | 56 | 24 | Bought the bigger grill the day after he bought his. Smokes brisket every Saturday, upwind. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-152 run C (2026-12-22)*

---

### The HOA Dominion — Floors 91–100

| Name | Spawn Chance | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|
| The Covenant | 10.0% (Uncommon) | 55 | 12 | 9 | 30 | 8 | Forty-seven pages. Signed in 2006. Section 12.4 prohibits what you have done. Section 12.4 has always prohibited what you have done. That owner is gone. The Covenant remains. |
| The Violation Notice | 13.3% (Common) | 20 | 13 | 0 | 26 | 0 | Found on the door at 6:47 AM. Offense: grass length 4.2 inches. Allowable: 4.0 inches. The fine is $175. A photograph has been filed. The photograph is better composed than your family photos. |
| The Annual Meeting | 10.0% (Uncommon) | 60 | 11 | 6 | 32 | 10 | Scheduled since February. The agenda has twenty-three items. Item one has been tabled since 2018. There is no listed end time. There has never been a listed end time. The meeting does not end. The meeting transitions. |
| The Hall Monitor Volunteer | 13.3% (Common) | 26 | 9 | 3 | 27 | 10 | Semi-official. Fully committed. Wears a lanyard that grants no authority and all of the confidence. Would like to know your business here, and whether you signed in. |
| The Motion-Sensor Light | 13.3% (Common) | 20 | 11 | 2 | 28 | 8 | Activates aggressively for raccoons, wind, and moods. For you, it demands continuous, vigorous motion. Stand still to think and it plunges you into darkness, judgmentally. |
| The Lingering Board Member | 10.0% (Uncommon) | 34 | 9 | 5 | 32 | 14 | The meeting ended forty minutes ago. He is still here, mid-conversation, and he has just spotted a fresh audience. Agenda item: you, now. |
| The Measuring Wheel | 10.0% (Rare) | 60 | 13 | 5 | 48 | 21 | Clicks every foot. Has measured his grass, his mailbox and his shadow. The shadow is two inches over. |
| The Approved Paint Palette | 10.0% (Rare) | 60 | 13 | 3 | 48 | 21 | Twelve permitted shades of beige. His front door is the thirteenth. |
| The Architectural Review Committee | 5.0% (Very Rare) | 69 | 14 | 9 | 64 | 28 | Three people, one folding table, and the power to reject a birdhouse. |
| The Holiday Light Inspector | 5.0% (Very Rare) | 69 | 14 | 2 | 64 | 28 | Arrives December 1 with a clipboard. Leaves with one of his extension cords. |

*Pool size: 10 (full: 3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) — added 4 with MOB-152 run C (2026-12-22)*

---

## Speed (MOB-117, 2026-12-16)

Every creature has a speed (`M117_SPEED` in `js/data.js`; missing = Normal). Each Dad turn a creature adds its speed to a counter and acts once per full 10, at most twice; no dice, so Seeded and Daily floors are unchanged. An extra action is only ever a step toward Dad: no creature attacks more than once per Dad turn. Fast and Quick creatures spawn with x0.85 HP and Slow ones with x1.25 HP (`mkEnemy`); the HP column above is the base value before that (and before difficulty and Ascent scaling). Bosses are Normal.

| Speed | Value | Pace | Creatures |
|---|---|---|---|
| Fast | 20 | moves twice a turn | Rogue Robo-Vac, Shopping Cart Ambush, The Off-Leash Dog, The Jogger (Headphones In), The Youth Soccer Swarm, The Goose |
| Quick | 15 | 3 moves every 2 turns | Aisle 12 Forklift, Paint Swatch Swarm, The Waterboy, The Lawnmower (Peak Hours), The Invisible Server, The Neighbor-Net Post, The Motion-Sensor Light, The Orange-Apron Expert, The Squirrel Syndicate, The Cart Swapper, The Orange Slice Brigade, The Book Fair, The Crayon Cup, The Allen Wrench Swarm, The Tiny Pencil Collector, The Trash Night Raccoon, The Holiday Light Inspector |
| Slow | 5 | acts every other turn | The Laundry Pile, The Wait, The Car Pool Line, The Annual Meeting, The Comfortable Sectional, The Lingering Board Member, Sale Sign Golem, The Chair Fortress, The Snack Stand Line, The Junk Drawer, The Return Desk Line, The Mystery Screw Bin, The Sprinkler System, The Receipt Checker, The Tire Center Wait, The Parking Lot After the Game, The Group Project, The Split Check, The Meatball Line, The Architectural Review Committee |
| Normal | 10 | once a turn | everyone else (58 of 101) |

---

## Attack Styles (MOB-19, 2026-12-23)

Every creature has an attack style by its lore (`M19_STYLE` in `js/data.js`; missing = Charge). Bosses, the Dog Walker and the goldfish keep their own rules. Thieves and ranged creatures act only while they have noticed Dad (the usual 7-tile rule); their choices use the same dice as every other creature turn, so Seeded and Daily floor layouts are unchanged.

| Style | How it fights | Creatures |
|---|---|---|
| Thief | walks up and hits once; when the hit lands, takes one unequipped thing from the bag (never a companion's quest item), or 2 + floor/2 Moolah if the bag holds nothing; then runs while Dad is within 8 tiles and fights only when cornered; drops what it took where it is defeated | The Orange-Apron Expert, The Squirrel Syndicate, The Cart Swapper, The Orange Slice Brigade, Rogue Robo-Vac, The Lost and Found, The Bottomless Basket, The Tiny Pencil Collector, The Trash Night Raccoon, The Holiday Light Inspector |
| Ranged | from 2-4 tiles with a clear line, throws every other turn (same damage as a hit); beside Dad, steps back at most every other turn; cornered, it fights | The Junk Drawer (a dead battery), The Mystery Screw Bin (a screw that is almost the right one), The Disc Golfer (a disc), The Sprinkler System (a 270-degree jet of water), The Rotisserie Chicken (hot grease), The Warm-Up Line (a practice shot), The Rain Delay (a sideways drizzle), The Sideline Parent (a strongly worded opinion), The Fog Machine (a cloud of unauthorized fog), The Spelling Bee Pronouncer (a word with no vowels), The Crayon Cup (a broken crayon), The Allen Wrench Swarm (an Allen wrench that does not fit), The Neighborhood Newsletter (this month's newsletter, rolled tight), The Leaf Blower Brigade (a wall of leaves from the other yard), The Motion-Sensor Light (four hundred lumens) |
| Charge | walks up and hits (unchanged) | everyone else (76 of 101) |

---

## Roam Levels (MOB-123, 2026-12-24)

Every biome creature has a roam level by its lore (`M123_ROAM` in `js/data.js`; missing = Rooted). It applies only while the creature is idle: more than 7 steps from Dad, not upset, no binder, not calm (MOB-74 keeps its own wander) and not working a thermostat (MOB-142). Bosses and the three visitors (the lawn kid, the Very Friendly Server, Dr. Max Vigor) keep their own rules. Idle steps take the creature's normal turn (MOB-117 speed), never open doors and never cross water; the home tile rides with the creature in the floor cache (no save field). Idle choices use `Math.random`, so Seeded and Daily floor layouts are unchanged.

| Level | How it moves while idle | Creatures |
|---|---|---|
| Rooted (29) | never moves while idle (the old behavior); after a chase it walks back to its home tile, then stays | The Laundry Pile, The Mystery Leftovers, The Unknown Brown Substance, Self-Checkout Sentinel, The Sample Station, The Membership Card Inspector, The Car Pool Line, The Wait, Jugs of Bedazzlement, The Covenant, The Annual Meeting, The Chair Fortress, The Snack Stand Line, The Trophy Case, The Comfortable Sectional, The Motion-Sensor Light, The Junk Drawer, The Key-Cutting Machine, The Return Desk Line, The Mystery Screw Bin, The Sprinkler System, The Rotisserie Chicken, The Receipt Checker, The Tire Center Wait, The Lost and Found, The Crayon Cup, The Meatball Line, The Flat-Pack Mimic, The Architectural Review Committee |
| Homebody (22) | 1 step on 1 idle turn in 3, to a free tile within 2 tiles of home; after a chase it walks back to within 2 tiles of home | Extended Warranty Wraith, Sale Sign Golem, The Thermostat Phantom, The Overflowing Diaper of Stench, The Youth Soccer Coach, The Sideline Parent, The Science Fair Project, The Stats Dad, The Fog Machine, The Tip Calculation, The Extended Wave, The Persistent Entrepreneur, The Birthday Party, The Goose, The Warm-Up Line, The Parking Lot After the Game, The Spelling Bee Pronouncer, The Group Project, The Bottomless Basket, The Split Check, The Grill Rival, The Approved Paint Palette |
| Drifter (22) | 1 step every other idle turn, inside its home room (a corridor home: within 4 tiles); after a chase the room it is in becomes its home | The Unread Text, Weekend Warrior, Hungry Goldfish (Mrs. Kowalski's Rm. 14), Paint Swatch Swarm, The Spirit of Bulk Savings, The Event Coordinator, The Trophy, The Children's Menu, The Check, The Assembly Instructions, The Missing Dowel, The Neighbor-Net Post, The Violation Notice, The Buzzer, The Plush Animal Avalanche, The Lingering Board Member, The Youth Soccer Swarm, The Squirrel Syndicate, The Rain Delay, The Book Fair, The Allen Wrench Swarm, The Leaf Blower Brigade |
| Patroller (28) | walks toward the middle of a random room (every other idle turn; Quick and Fast creatures every turn), waits 1-3 turns, picks another; a closed door or water on the way makes it pick another room; after a chase it carries on from where it is | Morning Obligation, Rogue Robo-Vac, Shopping Cart Ambush, The Permission Slip, The Unfindable Associate, Aisle 12 Forklift, The Vastco Flatbed, The Off-Leash Dog, The Jogger (Headphones In), The Waterboy, The Permission Form, The IDKEA Employee, The Lawnmower (Peak Hours), The Neighborhood Newsletter, The Dog Walker, The Welcoming Committee, The Invisible Server, The Hall Monitor Volunteer, The Orange-Apron Expert, The Disc Golfer, The Cart Swapper, The Orange Slice Brigade, The Birthday Song Squad, The Tiny Pencil Collector, The Borrowed Ladder, The Trash Night Raccoon, The Measuring Wheel, The Holiday Light Inspector |

## Sleepers (MOB-124, 2026-12-24)

24 creatures can start a floor asleep (`M124_SLEEP` in `js/data.js`; missing = never). The roll is made once per creature when the floor is set up, from a hash of the run seed, the floor and the creature's home tile (never the floor RNG or `Math.random`), so layouts are unchanged and a Seeded/Daily floor has the same sleepers for everyone. Never asleep: the other 77 creatures, bosses, the three visitors, the family dog, the Dog Walker, thermostat workers (MOB-142), quest elites, key holders and calm or upset talkers (MOB-74). The sleep state rides with the creature in the floor cache (no save field); Continue rebuilds the current floor with the same sleepers.

A sleeper skips its turns (status counters still tick). It wakes when Dad is within 2 tiles (diagonals count) at the start of its turn, when a Dad Noise goes off within its radius (knee crack 4 tiles, getting up from a recliner nap 3 tiles), or when it loses HP from any source. Woken by distance or noise it spends 2 of its turns waking up; woken by damage, 1. Dad's first melee hit from the next tile on a sleeper, or on one still waking that has not acted yet, cannot miss and deals 1.5x ("Caught napping."). Throws and reach strikes wake it without the bonus. Nothing falls back asleep. A drifting "z" marks a sleeper in view; SCAN and the inspect box say "Asleep". Tuning: `M124_TUNE`.

| Chance | Creatures |
|---|---|
| 40% (11) | The Comfortable Sectional, The Chair Fortress, The Laundry Pile, The Mystery Leftovers, The Annual Meeting, The Wait, The Tire Center Wait, The Lingering Board Member, The Flat-Pack Mimic, The Plush Animal Avalanche, The Birthday Party |
| 30% (1) | The Trash Night Raccoon |
| 20% (12) | The Goose, The Stats Dad, The Grill Rival, Weekend Warrior, The Group Project, Sale Sign Golem, Extended Warranty Wraith, The Unread Text, Hungry Goldfish (Mrs. Kowalski's Rm. 14), The Rain Delay, The Squirrel Syndicate, The Off-Leash Dog |

---

## Special Creature

| Name | Biome | Floors | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|---|
| Hungry Goldfish (Mrs. Kowalski's Rm. 14) | Water (aquatic) | Any water floor | 8 | 4 | 0 | 5 | 1 | Flushed in 2003. Rediscovered 2009. Flushed again. Found again 2014. Science submitted three papers. The fish did not respond to peer review. The fish is hungry. The fish has always been hungry. |

*Water floors are randomly assigned during run generation. The goldfish does not appear in the regular `pickCreature()` pool.*

### Visitor (MOB-103, 2026-12-23)

| Name | Biome | Floors | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|---|
| That Kid From Three Doors Down | Every Lawn (no biome) | 3-99, not boss floors; about 1 floor in 8 | 12 + 0.55 x floor | 2 + floor/8 | 0 | 15 | 5 | Belongs to no floor and to every lawn. Cuts across the grass, rings the bell, takes a swing and is gone before the screen door closes. His parents are lovely people. Nobody has ever seen them. |

*Not in any `pickCreature()` pool. `lkPlan()` (js/game.js) rolls each new non-boss floor from floor 3 on its own seeded stream (`LK_RATE` 1/8, js/data.js); a chosen floor gets 2 visits. He arrives out of sight 10-30 floor turns after Dad, is Fast, always knows where Dad is, takes one swing (1 in 3 also takes a snack), runs, and goes home after 3 of his turns out of sight; the second visit comes 20-40 turns later. Dad's swings miss him half the time. HP and ATK in the Bestiary are the base values; difficulty and Ascent multipliers apply. Defeated: a snack, anything he took, and the gold mug G22 "Get Off My Lawn".*

### Visitor (MOB-128, 2026-12-24)

| Name | Biome | Floors | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|---|
| The Very Friendly Server | Every Wallet (no biome) | 2-99, not boss floors; only above 5000 moolah | 10 + 0.5 x floor | never swings | 0 | 12 | 0 | Belongs to no floor. Turns up only when Dad is carrying serious moolah. Laughs at every joke, asks about the deck, says he looks like he works out, and is already holding his wallet. It is not personal. It was never personal. |

*Not in any `pickCreature()` pool. `m128Plan()` (js/game.js) rolls each new floor (not Floor 1 or a boss floor) on its own seeded stream while Dad carries more than `M128_MIN` (5000) moolah: 1% per 1000 over, at most 15%, for one of three money-only flirts (js/data.js `M128_*`; mirror data/wallet_flirts.txt). The server arrives out of sight 8-25 floor turns after Dad; close and in view, a card offers Show Her the Kid Photos (she leaves); next to Dad she applies Flattered (1 turn: Dad cannot attack her) and takes 5-15% of his moolah, then runs and clocks out after 3 turns out of sight. Defeated, she drops what she took. The Wedding Ring sends her away. Normal speed.*

### Visitor (MOB-129, 2026-12-24)

| Name | Biome | Floors | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|---|
| Dr. Max Vigor (Not That Kind of Doctor) | Every Wallet (no biome) | 41-99, not boss floors; about 1 new floor in 8 | (20 + 0.5 x floor) x difficulty | 2 x difficulty x (1 + floor/40) | 1 | 30 | 25 | Belongs to no floor. Turns up only once Dad is over 40. Hosts a program that airs at 2 a.m. on a channel nobody remembers subscribing to, and holds a degree from an institution with a P.O. box. Throws FREE TRIAL coupons with the accuracy of a man who has done this four million times. The trial is free. Everything after the trial is not. |

*Not in any `pickCreature()` pool. `m129Plan()` (js/game.js) rolls each new floor from floor 41 (not boss floors, not Floor 100) on its own seeded stream (`M129_RATE` 1/8, js/data.js) and places him in a room other than the arrival room, at least 8 tiles from Dad. Ranged style (MOB-19): his FREE TRIAL coupon throw, or a hit, that lands enrolls Dad in Auto-Ship (19 moolah on the next new floor, then 39 a floor) until Dad cancels at a vendor through 4 screens. He is kept in the floor cache like any other creature. Mirror: data/autoship.txt.*

---

## Bosses

Bosses spawn at every floor that is a multiple of 10. Regular creatures still populate the floor.

*MOB-164 (2026-12-31): stats follow the boss curve HP 40 + 2f + 0.015f^2, ATK 6 + 0.22f, DEF 2 + 0.1f (f = floor). Bosses at 10-30 also have a weak spot (Composed until used, then Flustered; js/game.js MOB-164 block); bosses at 50-90 get a Second Half below 50% HP. The Assistant Manager of Lumber (15) and The Permit Inspector (25) are listed here too; they were missing from this table.*

| Name | Floor | HP | ATK | DEF | XP | Gold | Lore |
|---|---|---|---|---|---|---|---|---|
| The Garage (As Entity) | 10 | 62 | 8 | 3 | — | — | Not entered fully since 2019. It has become a biome. Somewhere inside is the emergency release cord. Somewhere inside is everything you have ever lost. |
| The Assistant Manager of Lumber | 15 | 73 | 9 | 4 | 80 | 45 | Controls aisles 12 through 17. Has been assistant manager for eleven years. Was passed over for manager in 2018. Is aware. The clipboard is laminated. The clipboard has always been laminated. He has not been asked if you need help. He is going to ask anyway. |
| The Floor Manager | 20 | 86 | 10 | 4 | — | — | Greets you the moment you look lost. "While we're back here..." Weakness: declaring intent before engagement. |
| The Permit Inspector | 25 | 99 | 12 | 4 | 130 | 55 | You do not have a permit for this. He has checked. The park requires a permit for groups of three or more. You are a group. He has the form. He has always had the form. The form has twelve pages. You will need a pen. He does not lend pens. |
| The Tournament Director | 30 | 114 | 13 | 5 | 200 | 80 | Runs the brackets. Controls all six fields. Has denied your schedule conflict appeal. Denied your parking appeal. Denied your snack table location appeal. He hears only the bracket. |
| The Black Friday Formation | 40 | 144 | 15 | 6 | 250 | 100 | Not a creature. A collective. A thermodynamic event. It does not have a goal. It has momentum. The TV was the first casualty. |
| The Referee (Final Whistle) | 50 | 178 | 17 | 7 | 300 | 90 | Has already decided. The yellow card was issued before the game began. Immovable. The whistle sounds when it wants to. |
| The PTA President | 60 | 214 | 19 | 8 | 350 | 100 | Has the floor. Has had the floor since 2019. The agenda is laminated since October. You are on the agenda. |
| The Birthday Party (Full Deployment) | 70 | 254 | 21 | 9 | 400 | 80 | Twelve children. One table. No plan. The cake is the wrong cake. There is no correct cake. |
| The Assembly Instructions, Final Form | 80 | 296 | 24 | 10 | 450 | 80 | Step 17. The previous owner of this BILVAK also reached Step 17. He is not spoken of. Step 17 is a reckoning. |
| The Neighborhood Watch Captain | 90 | 342 | 26 | 11 | 500 | 90 | Has been watching. Has always been watching. The binder of documented incidents goes back to 2007. You are in the binder. |
| The HOA President *(FINAL BOSS)* | 100 | 390 | 28 | 12 | 600 | 200 | She wrote the covenants. She has been waiting since 2006 to enforce Section 47: No Heroes. The Remote of Ultimate Authority is behind her. It has always been behind her. |

> **Multi-phase finale (v0.11.0):** Karen Blackwell fights in phases. Phase 1 — The Welcome (base stats). Phase 2 — The Citation (≤66% HP: ATK 28→32, -2 Patience). Phase 3 — "Per My Previous Email" (≤33% HP: ATK 32→36, Patience reduced to 0, unavoidable). On defeat, the Negotiation resolves per class (all 7 classes have unique resolutions; see `data/hoa_finale.txt`). Descending past her without a fight triggers the default resolution: agree to mow the lawn by Saturday.

---

## Vendor Floors

Vendors appear at floors 5, 15, 25, 35, 45, 55, 65, 75, 85, 95.

| Floor | Vendor Name | Flavor |
|---|---|---|
| 5 | The Neighbor Who Happens to Have That | "Oh yeah, I got one of those." He has seventeen. |
| 15 | The Lowe & Behold Returns Desk | "Did you keep your receipt?" Of course you didn't. |
| 25 | The Park Concession Stand | Cash only. Square reader from 2013. Signal weak. Resolve not. |
| 35 | The Vastco Membership Kiosk | "Card, please." You flash a library card. He respects the hustle. |
| 45 | The Soccer Complex Snack Shack | Orange slices. An extraordinary number of Capri Suns. |
| 55 | The School Lost and Found | "If no one claims it by Friday, it's yours." It is Friday. |
| 65 | The Family Restaurant Manager | "I can't do that, but I can do this." A tray of bread appears. |
| 75 | The IDKEA As-Is Section | "No returns. No assembly instructions. No regrets." Lie. |
| 85 | The Neighborhood Garage Sale | Everything's a quarter. The thing you need is $40. |
| 95 | The HOA Emergency Dispensary | "Highly irregular." Everything inside is laminated. Some of it heals. |

---

## Biome Spawn Summary

Weighted by rarity (see the top of this file). A full biome has 10 creatures: each Common 13.3%, Uncommon 10%, Rare 10%, Very Rare 5%. Every biome is full (3 Common, 3 Uncommon, 2 Rare, 2 Very Rare) since MOB-152 run C (2026-12-22).

| Biome | Floors | Creature Count |
|---|---|---|
| The House | 1–10 | 10 |
| Lowe & Behold | 11–20 | 10 |
| The Park | 21–30 | 10 |
| Vastco | 31–40 | 10 |
| Soccer Complex | 41–50 | 10 |
| The School | 51–60 | 10 |
| The Family Restaurant | 61–70 | 10 |
| IDKEA | 71–80 | 10 |
| The Neighborhood | 81–90 | 10 |
| The HOA Dominion | 91–100 | 10 |
| Water (special) | Any | 1 (aquatic only) |

---

## Stat Reference

| Stat | Description |
|---|---|
| HP | Hit points. At 0: creature defeated. |
| ATK | Base attack damage dealt to the player. |
| DEF | Damage mitigation. Player damage = player ATK - (DEF / 2), min 1. |
| XP | Experience awarded on defeat. |
| Gold | Currency dropped on defeat. Used at vendors. |
| Loot drop | Chance = 0.12 + (XP / 120). Higher-XP creatures drop loot more often. |
