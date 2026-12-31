/* ===== SCATTERED DAD ADVENTURES -- data.js =====
   All static game data: creatures, bosses, classes, items.
   This is the primary file for nightly build content additions.
   NIGHTLY BUILD INSERTION POINTS marked below.
   Depends on: nothing
   ============================================= */

/* ===== creature & boss data (reused art) ===== */
const DEFEAT_FLAVOR = [
  "He stands over the wreckage and nods once. This is enough.",
  "Victory achieved. The details are unclear. The outcome is not.",
  "He will tell no one about this. No one would understand.",
  "He exhales slowly. He has been holding that breath since Tuesday.",
  "Not his best performance. Definitely his best performance.",
  "He straightens his shirt. He is fine. He is completely fine.",
  "Another problem solved through confident persistence and partial understanding.",
  "He makes a mental note to mention this casually at some point in the future."
];

const CREATURES = [
  {
    id:"morning_obligation", rarity:"common", defeatMsg:"He acknowledges its defeat. Tomorrow it will return. This has been understood by both parties for decades.", name:"Morning Obligation", biome:"The House",
    hp:8, atk:2, def:0, xp:4, gold:1, speed:1,
    sprite:SPR_C_MORNING_OBLIGATION,
    flavor:"Slow. Persistent. It does not chase you so much as it is simply always there. Cannot be reasoned with before coffee."
  },
  {
    id:"unread_text", rarity:"common", defeatMsg:"Thirty-seven messages go unanswered. He feels nothing but relief.", name:"The Unread Text", biome:"The House",
    hp:4, atk:3, def:0, xp:3, gold:0, speed:1, pack:true,
    sprite:SPR_C_UNREAD_TEXT,
    flavor:"Spawns in groups. Multiplies if ignored. Each one insists it is 'just a quick question.' None of them are."
  },
  {
    id:"rogue_roomba", rarity:"uncommon", defeatMsg:"It will charge itself. It will be back. He cannot prevent this. He has made peace with it.", name:"Rogue Robo-Vac", biome:"The House",
    hp:10, atk:3, def:1, xp:6, gold:2, speed:1,
    sprite:SPR_C_ROGUE_ROOMBA,
    flavor:"Charts a path known only to itself. Has eaten a sock, a phone charger, and the family's sense of security. Bumps your ankles at 3 AM."
  },
  {
    id:"shopping_cart", rarity:"common", defeatMsg:"He guides it back to the corral with the quiet dignity of a man who has always returned his carts.", name:"Shopping Cart Ambush", biome:"Lowe & Behold",
    hp:14, atk:4, def:1, xp:8, gold:3, speed:1,
    sprite:SPR_C_SHOPPING_CART,
    flavor:"One wheel possessed. Veers left under all circumstances. Always contains one item nobody placed there."
  },
  {
    id:"weekend_warrior", rarity:"common", defeatMsg:"The project remains unfinished. This is, he realizes, also true of his own project. He does not dwell on this.", name:"Weekend Warrior", biome:"Lowe & Behold",
    hp:16, atk:5, def:2, xp:10, gold:4, speed:1,
    sprite:SPR_C_WEEKEND_WARRIOR,
    flavor:"Owns every tool. Has used three. Will explain the project to you whether or not you ask. Lumbar Injury III imminent."
  },
  {
    id:"warranty_wraith", rarity:"common", defeatMsg:"He did not need the warranty. He has never needed the warranty. The warranty is never needed until it is.", name:"Extended Warranty Wraith", biome:"Vastco",
    hp:20, atk:6, def:2, xp:14, gold:6, speed:1,
    sprite:SPR_C_WARRANTY_WRAITH,
    flavor:"Materializes at checkout. Asks if you would like to protect your purchase. There is no correct answer. There has never been a correct answer."
  },
  {
    id:"sale_sign_golem", rarity:"uncommon", defeatMsg:"He calculates the savings. He does not need what he saved on. He feels good about this anyway.", name:"Sale Sign Golem", biome:"Vastco",
    hp:26, atk:7, def:4, xp:18, gold:8, speed:1,
    sprite:SPR_C_SALE_SIGN_GOLEM,
    flavor:"Constructed entirely of percentages. Each sign contradicts the one beside it. The real price is a closely guarded secret."
  },
  /* --- N1: The House additions --- */
  {
    id:"laundry_pile", rarity:"common", defeatMsg:"He moves it to a different chair. This counts.", name:"The Laundry Pile", biome:"The House",
    hp:12, atk:3, def:1, xp:7, gold:1, speed:1,
    sprite:SPR_C_LAUNDRY_PILE,
    flavor:"Has been on the chair since before the current presidency. It knows every secret the family has whispered near it. It is waiting for the right moment."
  },
  {
    id:"permission_slip", rarity:"uncommon", defeatMsg:"He signs it, dates it wrong, and submits it with confidence. Close enough is a form of victory.", name:"The Permission Slip", biome:"The House",
    hp:6, atk:4, def:0, xp:5, gold:0, speed:2, pack:true,
    sprite:SPR_C_PERMISSION_SLIP,
    flavor:"Due last Tuesday. Technically still valid. The consequences of not returning it remain implied but severe. It has found you."
  },
  {
    id:"thermostat_phantom", rarity:"rare", defeatMsg:"He sets it to 68. It will be 74 by morning. He will not find out until morning.", name:"The Thermostat Phantom", biome:"The House",
    hp:14, atk:4, def:2, xp:14, gold:3, speed:1,
    sprite:SPR_C_THERMOSTAT_PHANTOM,
    flavor:"Nobody touched it. Nobody ever touches it. Yet the temperature is always wrong. The Phantom is always right. You are always wrong."
  },
  {
    id:"mystery_leftovers", rarity:"veryrare", defeatMsg:"He does not open it. This is the correct decision. He will never know what it was. This is also correct.", name:"The Mystery Leftovers", biome:"The House",
    hp:18, atk:5, def:1, xp:24, gold:6, speed:1,
    sprite:SPR_C_MYSTERY_LEFTOVERS,
    flavor:"Sealed in a container dated November. Which November is unclear. Do not open it. Do not make eye contact. Whatever is inside has been evolving."
  },
  /* --- Baby Chaos additions (The House) --- */
  {
    id:"overflowing_diaper", rarity:"rare", defeatMsg:"Vanquished. He has won, but at a cost that cannot be articulated to anyone who wasn't there.", name:"The Overflowing Diaper of Stench",
    biome:"The House",
    hp:10, atk:4, def:0, xp:9, gold:2, speed:1,
    sprite:SPR_C_OVERFLOWING_DIAPER,
    flavor:"The ancient enemy. Biological warfare at its purest. The smell precedes it by two rooms and lingers for three. It has never been changed. It cannot be changed. It will not be changed. It approaches with the unhurried confidence of an entity that knows its own power."
  },
  {
    id:"unknown_substance", rarity:"uncommon", defeatMsg:"He declares it chocolate. This resolves nothing. He feels better.", name:"The Unknown Brown Substance",
    biome:"The House",
    hp:6, atk:3, def:2, xp:5, gold:0, speed:1,
    sprite:SPR_C_UNKNOWN_SUBSTANCE,
    flavor:"Origin: unknown. Composition: under investigation. Timeline: unclear. The question 'is that chocolate?' has been asked and not answered for six consecutive days. Do not investigate. Do not acknowledge. The investigation would not go well for anyone."
  },
  {
    id:"mrs_kowalski_fish", defeatMsg:"He regards the goldfish with something approaching respect. It has outlasted two presidencies. It has earned this loss.", name:"Hungry Goldfish (Mrs. Kowalski's Rm. 14)", biome:"water", aquatic:true,
    hp:8, atk:4, def:0, xp:5, gold:1, speed:1,
    sprite:SPR_C_GOLDFISH,
    flavor:"Flushed down the classroom toilet in 2003 by a child who shall not be named (it was Tyler). Rediscovered in 2009. Flushed again. Found again in 2014. Science submitted three papers. The fish did not respond to peer review. The fish is not interested in your conclusions. The fish is hungry. The fish has always been hungry. The fish will outlast the school, the teacher, the district, and Tyler, who still feels bad about it."
  },
  /* --- N2: Lowe & Behold additions --- */
  {
    id:"selfcheckout_sentinel", rarity:"uncommon", defeatMsg:"Unexpected item in victory area. He presses continue. He is approved.", name:"Self-Checkout Sentinel", biome:"Lowe & Behold",
    hp:13, atk:4, def:2, xp:9, gold:3, speed:1,
    sprite:SPR_C_SELFCHECKOUT,
    flavor:"Four open lanes. All closed. This one is open, and it has chosen you. 'Unexpected item in bagging area.' There is no item. There has never been an item. It is waiting for an associate who will never come."
  },
  {
    id:"unfindable_associate", rarity:"uncommon", defeatMsg:"Found at last. They did not make eye contact. This was mutual and correct.", name:"The Unfindable Associate", biome:"Lowe & Behold",
    hp:11, atk:5, def:1, xp:9, gold:2, speed:1,
    sprite:SPR_C_UNFINDABLE_ASSOCIATE,
    flavor:"Always two aisles over. Always helping someone else. The moment you stop looking, it materializes behind you to ask if you're finding everything okay. You were not. You are not. You never will be."
  },
  {
    id:"paint_swatch_swarm", rarity:"common", defeatMsg:"He sweeps them into the waste bin. His spouse will choose Accessible Beige. This was always going to happen.", name:"Paint Swatch Swarm", biome:"Lowe & Behold",
    hp:6, atk:3, def:0, xp:5, gold:1, speed:1, pack:true,
    sprite:SPR_C_PAINT_SWATCHES,
    flavor:"Two hundred shades of off-white, each with a name like 'Accessible Beige' and 'Agreeable Gray.' They drift. They multiply. Your spouse will reject all of them and choose the first one you suggested."
  },
  {
    id:"aisle12_forklift", rarity:"uncommon", defeatMsg:"The pallet remains. He does not take the display item. He is not that kind of man. He nearly is.", name:"Aisle 12 Forklift", biome:"Lowe & Behold",
    hp:18, atk:5, def:3, xp:12, gold:5, speed:1,
    sprite:SPR_C_FORKLIFT,
    flavor:"Beeps when it reverses. Beeps when it advances. Beeps, you suspect, for the sheer joy of beeping. The pallet it carries contains the thing you came for, marked DO NOT SELL -- DISPLAY ONLY."
  },
  /* --- N3: Vastco additions --- */
  {
    id:"vastco_sample_station", rarity:"common", defeatMsg:"He has eaten eleven samples and purchased nothing in the sample category. He considers this discipline.", name:"The Sample Station", biome:"Vastco",
    hp:8, atk:3, def:0, xp:5, gold:3, speed:1, pack:true,
    sprite:SPR_C_SAMPLE_STATION,
    flavor:"Appears at the end of every aisle. You came in for paper towels. You will now taste seventeen varieties of cheese and purchase a $40 air fryer. Statistics show the conversion rate is 100%. There are no statistics. There are only more samples."
  },
  {
    id:"vastco_flatbed", rarity:"uncommon", defeatMsg:"He returns the flatbed to the corral with immense personal satisfaction. Nobody was watching. This does not diminish it.", name:"The Vastco Flatbed", biome:"Vastco",
    hp:22, atk:4, def:5, xp:14, gold:5, speed:1,
    sprite:SPR_C_VASTCO_FLATBED,
    flavor:"Not a cart. A vehicle. Twelve feet long, carrying thirty boxes of paper towels and one confused dad who picked it up because all the regular carts were gone. Turns radius: approximately the parking lot."
  },
  {
    id:"vastco_membership", rarity:"common", defeatMsg:"His card is expired, renewed, and expired again. He is through. He is not sure how.", name:"The Membership Card Inspector", biome:"Vastco",
    hp:18, atk:5, def:2, xp:12, gold:4, speed:1,
    sprite:SPR_C_MEMBERSHIP_INSPECTOR,
    flavor:"Stands at the entrance. Stands at the exit. Your card is expired. Your card has always been expired. You do not have a card. You have never had a card. Without a card you cannot enter. Without entering you cannot buy a card. The Inspector is aware of this paradox and considers it your problem."
  },
  {
    id:"vastco_bulk_spirit", rarity:"uncommon", defeatMsg:"He has bought forty-eight of something he will not finish. He feels this was the right call.", name:"The Spirit of Bulk Savings", biome:"Vastco",
    hp:16, atk:6, def:1, xp:12, gold:8, speed:2,
    sprite:SPR_C_BULK_SPIRIT,
    flavor:"Manifests as a certainty. The per-unit cost is better in bulk. The per-unit cost is always better in bulk. You will need this eventually. You will never need forty-eight of this. You will buy forty-eight of this. You will feel good about it until the move."
  },
  /* --- N3: The Park additions --- */
  {
    id:"park_soccer_coach", rarity:"uncommon", defeatMsg:"He nods respectfully at the fallen coach. Both men know the U8 season was going to be rough regardless.", name:"The Youth Soccer Coach", biome:"The Park",
    hp:20, atk:6, def:1, xp:14, gold:3, speed:1,
    sprite:SPR_C_SOCCER_COACH,
    flavor:"Has been coaching the U8 team for nine seasons. Has never played soccer. Has absolute opinions about positioning. Carries a clipboard, a whistle, and a blood pressure reading that his doctor would prefer not to know about."
  },
  {
    id:"park_offleash_dog", rarity:"common", defeatMsg:"The dog looks at him. He looks at the dog. They have reached an understanding that neither can explain.", name:"The Off-Leash Dog", biome:"The Park",
    hp:10, atk:5, def:0, xp:8, gold:1, speed:2, pack:true,
    sprite:SPR_C_DOG_OFFLEASH,
    flavor:"Friendly. So friendly. Incredibly friendly. Cannot be redirected. Cannot be called back. Its owner is somewhere behind you shouting a name and the dog will not respond to that name because it never has. Targets the cleanest clothes."
  },
  {
    id:"park_headphone_jogger", rarity:"common", defeatMsg:"The jogger passes him twice more at full speed, apologizing sincerely each time. He stops counting.", name:"The Jogger (Headphones In)", biome:"The Park",
    hp:14, atk:4, def:0, xp:10, gold:2, speed:2,
    sprite:SPR_C_JOGGER,
    flavor:"Cannot hear you. Will not hear you. Moving at a speed that suggests urgency but no particular destination. Will make eye contact at the last possible moment, apologize with genuine sincerity, and continue at the same speed in the same direction. The collision is simply a consequence of the headphones."
  },
  {
    id:"park_event_coordinator", rarity:"uncommon", defeatMsg:"She will be back next weekend for the 5K. She is already planning the 5K.", name:"The Event Coordinator", biome:"The Park",
    hp:16, atk:5, def:2, xp:12, gold:5, speed:1,
    sprite:SPR_C_EVENT_COORDINATOR,
    flavor:"The 5K finisher chute is closing in three minutes and she needs everyone to move back. She has a radio. She has a floor plan. She has opinions about your parking. Her vest has seventeen pockets and a lanyard and a look that suggests she has been awake since 4:30 AM and will remain awake until the bounce house deflates. You are standing in the wrong place. You are always standing in the wrong place."
  },

  /* ================================================================
     SOCCER COMPLEX (floors 41-50)
     >>> NIGHTLY BUILD INSERTION POINT: SOCCER_COMPLEX <<<
     Target pool size: 6-8 creatures. Current: 3.
     ================================================================ */
  {
    id:"sideline_parent", rarity:"common", defeatMsg:"He says nothing. He looks at the scoreboard. He looks at the sideline parent. He says nothing.", name:"The Sideline Parent", biome:"Soccer Complex",
    hp:22, atk:7, def:1, xp:16, gold:4, speed:1,
    sprite:SPR_C_SIDELINE_PARENT,
    flavor:"Has been on the sideline since the U6 years. Has opinions about every substitution, every offside call, and every other parent's parenting. The clipboard is decorative. The volume is not."
  },
  {
    id:"the_trophy", rarity:"uncommon", defeatMsg:"He picks it up. It says PARTICIPANT. He sets it back down. Both parties accept this outcome.", name:"The Trophy", biome:"Soccer Complex",
    hp:30, atk:6, def:4, xp:18, gold:12, speed:1,
    sprite:SPR_C_TROPHY,
    flavor:"Has not moved from the display case since 1987. This season it escaped. Nobody is taking responsibility. The engraving reads 'PARTICIPANT.' It does not find this funny."
  },
  {
    id:"the_waterboy", rarity:"uncommon", defeatMsg:"He takes the orange slices. You always take the orange slices. The orange slices are not optional.", name:"The Waterboy", biome:"Soccer Complex",
    hp:20, atk:6, def:0, xp:14, gold:3, speed:1,
    sprite:SPR_C_WATERBOY,
    flavor:"Has a cooler, a ladle, and a sense of purpose that cannot be redirected. Does not care if you are not thirsty. The orange slices are non-negotiable. Inflicts SOAKED on contact."
  },

  /* ================================================================
     THE SCHOOL (floors 51-60)
     >>> NIGHTLY BUILD INSERTION POINT: THE_SCHOOL <<<
     Target pool size: 6-8 creatures. Current: 3.
     ================================================================ */
  {
    id:"permission_form", rarity:"common", defeatMsg:"He signs it with a confidence that suggests he read it. He did not read it. He has never read one.", name:"The Permission Form", biome:"The School",
    hp:8, atk:8, def:0, xp:12, gold:0, speed:1,
    sprite:SPR_C_PERMISSION_FORM,
    flavor:"Due last Tuesday. Technically still valid in a legal grey area nobody wants to test. The parent signature line has been filled in with a scribble and a prayer. It has found you. It will always find you."
  },
  {
    id:"science_fair_project", rarity:"uncommon", defeatMsg:"He is proud of the methodology. The methodology was his idea. He added the graph at midnight. He stands by the graph.", name:"The Science Fair Project", biome:"The School",
    hp:28, atk:8, def:2, xp:20, gold:5, speed:1,
    sprite:SPR_C_SCIENCE_FAIR,
    flavor:"Built the night before. The hypothesis was generated at 11:47 PM. The data was collected at 11:52. The graph was drawn in marker. It has achieved consciousness. It is angry about the methodology."
  },
  {
    id:"car_pool_line", rarity:"uncommon", defeatMsg:"He has advanced one car length. He has been here since 2:45. He will be back Thursday.", name:"The Car Pool Line", biome:"The School",
    hp:40, atk:7, def:5, xp:22, gold:2, speed:1,
    sprite:SPR_C_CARPOOL_LINE,
    flavor:"Begins forming at 2:45 PM. Has never moved faster than 0.3 miles per hour. The child who needs picking up is in the building. You are in the line. These facts have nothing to do with each other."
  },

  /* ================================================================
     THE FAMILY RESTAURANT (floors 61-70)
     >>> NIGHTLY BUILD INSERTION POINT: FAMILY_RESTAURANT <<<
     Target pool size: 6-8 creatures. Current: 3.
     ================================================================ */
  {
    id:"the_wait", rarity:"common", defeatMsg:"The pager has finally buzzed. The table it assigns is next to the kitchen. He takes it without complaint. This is who he is.", name:"The Wait", biome:"The Family Restaurant",
    hp:35, atk:9, def:3, xp:20, gold:0, speed:1,
    sprite:SPR_C_THE_WAIT,
    flavor:"Not a delay. A being. The pager has not buzzed. The pager will never buzz. The name was called thirteen minutes ago while you were parking. You were not there. The Wait has always been there."
  },
  {
    id:"childrens_menu", rarity:"common", defeatMsg:"Four noodles eaten. He calls this a win. Any parent would call this a win. This is a win.", name:"The Children's Menu", biome:"The Family Restaurant",
    hp:18, atk:8, def:0, xp:16, gold:0, speed:1,
    sprite:SPR_C_CHILDRENS_MENU,
    flavor:"Twelve options. The child refuses all of them and orders plain pasta. Four noodles will be eaten. The crayons have been eaten. The puzzle on the back has been solved incorrectly and the child is proud of this."
  },
  {
    id:"the_check", rarity:"uncommon", defeatMsg:"He pays it. He tips twenty percent. He does the math wrong. He tips twenty-two percent. He does not correct this.", name:"The Check", biome:"The Family Restaurant",
    hp:30, atk:10, def:2, xp:22, gold:20, speed:1,
    sprite:SPR_C_THE_CHECK,
    flavor:"Nobody remembers what they ordered. Nobody has exact change. The gratuity has already been added. Split four ways, it comes out to a number that ends in a moral judgment."
  },

  /* ================================================================
     IDKEA (floors 71-80)
     >>> NIGHTLY BUILD INSERTION POINT: IDKEA <<<
     Target pool size: 6-8 creatures. Current: 3.
     ================================================================ */
  {
    id:"assembly_instructions", rarity:"common", defeatMsg:"Step 17 is completed. He does not know how. He does not look at what he built. He cannot look at Step 17 again.", name:"The Assembly Instructions", biome:"IDKEA",
    hp:25, atk:10, def:1, xp:20, gold:5, speed:1,
    sprite:SPR_C_ASSEMBLY_INSTRUCTIONS,
    flavor:"Step 17 makes no sense. Step 17 has never made sense. The English translation omits it entirely and picks up at Step 18 as though nothing happened. The Swedish original describes 'The Decisive Moment.' You are in it."
  },
  {
    id:"missing_dowel", rarity:"common", defeatMsg:"Found under the couch cushion. It was never in the bag. It was always under the couch cushion.", name:"The Missing Dowel", biome:"IDKEA",
    hp:15, atk:9, def:0, xp:18, gold:3, speed:1,
    sprite:SPR_C_MISSING_DOWEL,
    flavor:"Part 7 of 16. Not in the bag. Not on the floor. Not under the instructions. Not in the bag a second time, even though you checked. The entire structural integrity of the BILVAK bookcase depends on it. The bookcase knows this."
  },
  {
    id:"idkea_employee", rarity:"uncommon", defeatMsg:"The employee was found. They were not in the correct department. This was never going to change.", name:"The IDKEA Employee", biome:"IDKEA",
    hp:45, atk:9, def:7, xp:25, gold:5, speed:1,
    sprite:SPR_C_IDKEA_EMPLOYEE,
    flavor:"Wearing the yellow vest. Is not sure what department this is. Will find someone who knows. Has been looking since 2019. The someone has not been found. The vest's DEF bonus is not a metaphor."
  },
  {
    id:"jugs_of_bedazzlement", rarity:"common", defeatMsg:"He leaves them where they are. They are display only. He respects this.", name:"Jugs of Bedazzlement", biome:"IDKEA",
    hp:30, atk:8, def:3, xp:19, gold:5, speed:1,
    sprite:SPR_C_JUGS_OF_BEDAZZLEMENT,
    flavor:"Display items from the seasonal home accents section. Large. Ornate. Absolutely covered in rhinestones. The label reads: 'Tuscany Collection, Decorative Only.' They have been placed at eye level. This was a deliberate choice by the merchandising team."
  },

  /* ================================================================
     THE NEIGHBORHOOD (floors 81-90)
     >>> NIGHTLY BUILD INSERTION POINT: THE_NEIGHBORHOOD <<<
     Target pool size: 6-8 creatures. Current: 3.
     ================================================================ */
  {
    id:"lawnmower_peak", rarity:"uncommon", defeatMsg:"Quiet hours began four minutes ago. He made it. He made it with four minutes to spare.", name:"The Lawnmower (Peak Hours)", biome:"The Neighborhood",
    hp:50, atk:11, def:4, xp:28, gold:6, speed:1,
    sprite:SPR_C_LAWNMOWER,
    flavor:"Starts at 7:55 AM on Saturday. Quiet hours begin at 8:00 AM. The owner is aware of the ordinance. The owner has always been aware of the ordinance. The new mower is louder than the last one. This was intentional."
  },
  {
    id:"neighborhood_newsletter", rarity:"common", defeatMsg:"He reads the correction notice. It is also incorrect. He does not submit a correction to the correction.", name:"The Neighborhood Newsletter", biome:"The Neighborhood",
    hp:22, atk:10, def:0, xp:20, gold:2, speed:1,
    sprite:SPR_C_NEIGHBORHOOD_NEWSLETTER,
    flavor:"Published monthly. Seventeen passive-aggressive items, one recipe nobody asked for, and a lost cat that has been found for six months. The correction is pending editorial review."
  },
  {
    id:"nextdoor_post", rarity:"uncommon", defeatMsg:"He closes the tab. He opens the tab again. He closes it for good. He opens it one more time. He closes it.", name:"The Neighbor-Net Post", biome:"The Neighborhood",
    hp:35, atk:12, def:2, xp:24, gold:3, speed:1,
    sprite:SPR_C_NEXTDOOR_POST,
    flavor:"Begins: 'Does anyone else notice...' By the time you reach the comments, forty-seven neighbors have responded. Three are correct. None are agreeable. The original poster has not returned."
  },
  {
    id:"dog_walker", rarity:"common", defeatMsg:"She does not make eye contact. He does not make eye contact. The neighborhood contract holds.", name:"The Dog Walker", biome:"The Neighborhood",
    hp:26, atk:8, def:1, xp:18, gold:4, speed:1,
    sprite:SPR_C_DOG_WALKER,
    isDogWalker:true,
    flavor:"Phone in one hand. Bag in the other. Technically she has the bag. She is not going to use the bag. She is very aware of where the dog has been. She will not make eye contact. This is the social contract of the neighborhood and it has held for decades."
  },

  /* ================================================================
     THE HOA DOMINION (floors 91-100)
     >>> NIGHTLY BUILD INSERTION POINT: HOA_DOMINION <<<
     Target pool size: 6-8 creatures. Current: 3.
     ================================================================ */
  {
    id:"the_covenant", rarity:"uncommon", defeatMsg:"Section 12.4 has been satisfied. Section 14.8 is now pending. He will hear about this.", name:"The Covenant", biome:"The HOA Dominion",
    hp:55, atk:12, def:9, xp:30, gold:8, speed:1,
    sprite:SPR_C_THE_COVENANT,
    flavor:"Forty-seven pages. Signed in 2006. Section 12.4 prohibits what you have done. Section 12.4 has always prohibited what you have done. That owner is gone. The Covenant remains."
  },
  {
    id:"violation_notice", rarity:"common", defeatMsg:"Fine paid. The grass is now 3.9 inches. He bought a ruler for this. He keeps the ruler.", name:"The Violation Notice", biome:"The HOA Dominion",
    hp:20, atk:13, def:0, xp:26, gold:0, speed:1,
    sprite:SPR_C_VIOLATION_NOTICE,
    flavor:"Found on the door at 6:47 AM. Yellow. Official. Offense: grass length 4.2 inches. Allowable: 4.0 inches. The difference is 0.2 inches. The fine is $175. A photograph has been filed. The photograph is better composed than your family photos."
  },
  {
    id:"annual_meeting", rarity:"uncommon", defeatMsg:"Item one has been tabled again. He voted. The vote was not counted. He voted again. He left.", name:"The Annual Meeting", biome:"The HOA Dominion",
    hp:60, atk:11, def:6, xp:32, gold:10, speed:1,
    sprite:SPR_C_ANNUAL_MEETING,
    flavor:"Scheduled since February. The agenda has twenty-three items. Item one has been tabled since 2018. There is no listed end time. There has never been a listed end time. The meeting does not end. The meeting transitions."
  },

  /* ===== N19: full 10-biome rosters (LEVEL_DESIGN.md) ===== */
  {
    id:"chair_fortress", rarity:"uncommon", defeatMsg:"The fortress yields a single folding chair's width of passage. Nobody makes eye contact. This is as close to victory as the sideline allows.", name:"The Chair Fortress", biome:"Soccer Complex",
    hp:24, atk:4, def:3, xp:16, gold:5, speed:1,
    sprite:SPR_C_CHAIR_FORTRESS,
    flavor:"A perimeter of folding chairs, canopies, and parents who arrived at 6:40 AM. It does not attack so much as it declines to acknowledge your right to exist here."
  },
  {
    id:"stats_dad", rarity:"common", defeatMsg:"He retreats to update the spreadsheet. Your encounter has been logged as an 'unforced error.' His, not yours. It is always someone else's.", name:"The Stats Dad", biome:"Soccer Complex",
    hp:16, atk:6, def:1, xp:14, gold:6, speed:1,
    sprite:SPR_C_STATS_DAD,
    flavor:"Has tracked every touch, pass, and hustle metric for three seasons. His son is nine. The spreadsheet has conditional formatting."
  },
  {
    id:"snack_stand_line", rarity:"common", defeatMsg:"You reach the front. They are out of everything except a sports drink flavor called 'Glacier Situation.' You buy two.", name:"The Snack Stand Line", biome:"Soccer Complex",
    hp:20, atk:5, def:2, xp:15, gold:8, speed:1,
    sprite:SPR_C_SNACK_STAND_LINE,
    flavor:"It has not moved in eleven minutes. The menu board shows no prices until you are too deep to retreat. Somewhere ahead, a child is ordering for a family of nine, one item at a time."
  },
  {
    id:"fog_machine", rarity:"common", defeatMsg:"The fog disperses to reveal a gymnasium that was, if anything, better with the fog.", name:"The Fog Machine", biome:"The School",
    hp:14, atk:6, def:1, xp:15, gold:5, speed:1,
    sprite:SPR_C_FOG_MACHINE,
    flavor:"Nobody knows who authorized it. Nobody knows who owns it. It is running at full capacity in a middle-school gymnasium, and it has strong opinions about visibility."
  },
  {
    id:"trophy_case", rarity:"uncommon", defeatMsg:"You tear yourself away. Somewhere in that case is a name you almost recognize, and it is safer not to check.", name:"The Trophy Case", biome:"The School",
    hp:26, atk:5, def:4, xp:18, gold:7, speed:1,
    sprite:SPR_C_TROPHY_CASE,
    flavor:"Regional. Division II. 1987. It pulls at a specific corner of a dad's memory and does not let go. Two full turns are lost to nostalgic review. Minimum."
  },
  {
    id:"welcoming_committee", rarity:"common", defeatMsg:"You escape uncommitted. Your name, however, has been written down 'just in case.' It is always 'just in case.'", name:"The Welcoming Committee", biome:"The School",
    hp:18, atk:8, def:1, xp:17, gold:6, speed:1,
    sprite:SPR_C_WELCOMING_COMMITTEE,
    flavor:"Two PTA moms who are DELIGHTED to see a dad at the meeting. Their delight is a weapon. There is a sign-up sheet, and it is already moving toward you."
  },
  {
    id:"restaurant_buzzer", rarity:"common", defeatMsg:"It buzzes. Your table is ready. It is next to the kitchen door and one leg is shorter than the others, but it is yours.", name:"The Buzzer", biome:"The Family Restaurant",
    hp:16, atk:7, def:2, xp:17, gold:6, speed:1,
    sprite:SPR_C_RESTAURANT_BUZZER,
    flavor:"Heavy. Ugly. Flashing red in a pattern that means either 'table ready' or 'low battery.' It has been 'about ten minutes' for forty-five minutes."
  },
  {
    id:"invisible_server", rarity:"uncommon", defeatMsg:"They reappear, radiant, unhurried. 'Sorry about the wait!' The apology is sincere. The wait was still forty minutes.", name:"The Invisible Server", biome:"The Family Restaurant",
    hp:22, atk:6, def:3, xp:19, gold:7, speed:1,
    sprite:SPR_C_INVISIBLE_SERVER,
    flavor:"Made eye contact once, said 'I'll be right back,' and entered a dimension unreachable by science. Water refills arrive only for other tables."
  },
  {
    id:"tip_calculation", rarity:"uncommon", defeatMsg:"You land on a number, second-guess it twice, and commit. It is, by every measure, slightly wrong. So is everyone else's.", name:"The Tip Calculation", biome:"The Family Restaurant",
    hp:28, atk:8, def:2, xp:21, gold:10, speed:1,
    sprite:SPR_C_TIP_CALCULATION,
    flavor:"A number that must be produced under social observation, involving percentages, guilt, the quality of the service, and a pen that does not work. Dad math at its most public."
  },
  {
    id:"comfortable_sectional", rarity:"uncommon", defeatMsg:"You rise from the sectional through sheer force of obligation. Part of you remains seated. Part of you always will.", name:"The Comfortable Sectional", biome:"IDKEA",
    hp:30, atk:6, def:5, xp:23, gold:8, speed:1,
    sprite:SPR_C_COMFORTABLE_SECTIONAL,
    flavor:"It is so, so comfortable. Sitting is easier than standing. The price seems reasonable until Dad does the math on 'per seat,' and by then he is already horizontal."
  },
  {
    id:"plush_avalanche", rarity:"uncommon", defeatMsg:"The plush settle into a new, equally unstable configuration. You leave holding one shark. You do not remember picking it up.", name:"The Plush Animal Avalanche", biome:"IDKEA",
    hp:20, atk:8, def:1, xp:21, gold:7, speed:1, pack:true,
    sprite:SPR_C_PLUSH_AVALANCHE,
    flavor:"The display was never stable. One shark was load-bearing. It travels as a wave of soft, smiling casualties, and it knows your kid's birthday is coming up."
  },
  {
    id:"extended_wave", rarity:"common", defeatMsg:"'Anyway—' you say, for the fourth time, and this time the spell breaks. You part warmly. Twenty minutes are gone forever.", name:"The Extended Wave", biome:"The Neighborhood",
    hp:26, atk:8, def:3, xp:25, gold:9, speed:1,
    sprite:SPR_C_EXTENDED_WAVE,
    flavor:"Friendly. Immovable. A neighbor mid-wave who has entered conversational range and is now delivering a comprehensive update on every household in the subdivision. There is no known exit protocol."
  },
  {
    id:"persistent_entrepreneur", rarity:"uncommon", defeatMsg:"You buy the lemonade. All of it. It is warm and mostly sugar and somehow the best thing you have had all week. Business concludes with a firm nod.", name:"The Persistent Entrepreneur", biome:"The Neighborhood",
    hp:18, atk:10, def:1, xp:24, gold:12, speed:1,
    sprite:SPR_C_PERSISTENT_ENTREPRENEUR,
    flavor:"Age eight. Lemonade, one dollar. Will not accept 'no.' Will not accept 'later.' Has change for a five and the negotiating posture of a closing attorney."
  },
  {
    id:"hall_monitor", rarity:"common", defeatMsg:"You produce a signature — anyone's, really — and are waved through. The lanyard notes your passage for the record. There is always a record.", name:"The Hall Monitor Volunteer", biome:"The HOA Dominion",
    hp:26, atk:9, def:3, xp:27, gold:10, speed:1,
    sprite:SPR_C_HALL_MONITOR,
    flavor:"Semi-official. Fully committed. Wears a lanyard that grants no authority and all of the confidence. Would like to know your business here, and whether you signed in."
  },
  {
    id:"motion_sensor_light", rarity:"common", defeatMsg:"You move beyond its cone of concern. Behind you it clicks off with the smugness of a device that believes it has, once again, kept the neighborhood safe.", name:"The Motion-Sensor Light", biome:"The HOA Dominion",
    hp:20, atk:11, def:2, xp:28, gold:8, speed:1,
    sprite:SPR_C_MOTION_SENSOR_LIGHT,
    flavor:"Activates aggressively for raccoons, wind, and moods. For you, it demands continuous, vigorous motion. Stand still to think and it plunges you into darkness, judgmentally."
  },
  {
    id:"lingering_board_member", rarity:"uncommon", defeatMsg:"'We should really get going,' he agrees, not going. You leave first. It is the only way. It has always been the only way.", name:"The Lingering Board Member", biome:"The HOA Dominion",
    hp:34, atk:9, def:5, xp:32, gold:14, speed:1,
    sprite:SPR_C_LINGERING_BOARD_MEMBER,
    flavor:"The meeting ended forty minutes ago. He is still here, mid-conversation, and he has just spotted a fresh audience. Agenda item: you, now."
  },
  {
    id:"youth_soccer_swarm", rarity:"common", defeatMsg:"The swarm redirects toward a juice-box resupply point. You were never the objective. There was never an objective.", name:"The Youth Soccer Swarm", biome:"The Park",
    hp:12, atk:5, def:0, xp:11, gold:4, speed:1, pack:true,
    sprite:SPR_C_YOUTH_SOCCER_SWARM,
    flavor:"Seven-year-olds traveling at full speed in a formation known to physics as 'all of them, at the ball, at once.' The ball is incidental. Your shins are not."
  },
  {
    id:"birthday_party", rarity:"uncommon", defeatMsg:"You are handed a slice of cake on a napkin. You did not RSVP. Attendance, it turns out, was never optional.", name:"The Birthday Party", biome:"The Park",
    hp:20, atk:4, def:2, xp:13, gold:5, speed:1,
    sprite:SPR_C_BIRTHDAY_PARTY,
    flavor:"It has claimed the main pavilion and is expanding. Balloon perimeter. Cake logistics. A bounce house with a line. Somewhere at its center, a five-year-old rules absolutely."
  },
  /* --- MOB-130 run B: creatures 1-17 (Rare: top of the biome's HP/ATK range; Very Rare: about 15% above it, +1 ATK).
     xp/gold = the biome's highest current value x1.5 (Rare) or x2 (Very Rare). Speeds: M117_SPEED; motion: CREATURE_MOTION. --- */
  {
    id:"junk_drawer", rarity:"veryrare", defeatMsg:"He finds the good scissors at the bottom. He tells no one where.", name:"The Junk Drawer", biome:"The House",
    hp:21, atk:5, def:2, xp:24, gold:6, speed:1,
    sprite:SPR_C_JUNK_DRAWER,
    flavor:"Contains every object ever declared 'might need this.' Opens only halfway. Throws rubber bands, dead batteries and a key to nothing."
  },
  {
    id:"key_cutting_machine", rarity:"rare", defeatMsg:"It spits out one last key. He pockets it. It joins the others.", name:"The Key-Cutting Machine", biome:"Lowe & Behold",
    hp:18, atk:5, def:3, xp:18, gold:8, speed:1,
    sprite:SPR_C_KEY_MACHINE,
    flavor:"Cuts a key in eleven seconds. The key has never once opened anything."
  },
  {
    id:"return_desk_line", rarity:"rare", defeatMsg:"He reaches the front. The clerk says next. He has forgotten why he came.", name:"The Return Desk Line", biome:"Lowe & Behold",
    hp:18, atk:5, def:1, xp:18, gold:8, speed:1,
    sprite:SPR_C_RETURN_LINE,
    flavor:"Everyone in it holds a toilet seat, no receipt, and a story."
  },
  {
    id:"mystery_screw_bin", rarity:"veryrare", defeatMsg:"He takes one screw. It is the wrong diameter. He takes it anyway.", name:"The Mystery Screw Bin", biome:"Lowe & Behold",
    hp:21, atk:6, def:3, xp:24, gold:10, speed:1,
    sprite:SPR_C_SCREW_BIN,
    flavor:"Four thousand screws, sorted by a philosophy no one living understands. Every screw is almost the right one."
  },
  {
    id:"orange_apron_expert", rarity:"veryrare", defeatMsg:"He thanks the man for his help. The man is already two aisles over.", name:"The Orange-Apron Expert", biome:"Lowe & Behold",
    hp:21, atk:6, def:1, xp:24, gold:10, speed:1,
    sprite:SPR_C_APRON_EXPERT,
    flavor:"Appears only after you have found it yourself. Takes the item from your hand to show you where it was."
  },
  {
    id:"the_goose", rarity:"rare", defeatMsg:"The goose withdraws. It does not leave. It is merely elsewhere, planning.", name:"The Goose", biome:"The Park",
    hp:20, atk:6, def:1, xp:21, gold:8, speed:1,
    sprite:SPR_C_GOOSE,
    flavor:"Owns the pond. Owns the path. Has been told about property law and rejected it."
  },
  {
    id:"disc_golfer", rarity:"rare", defeatMsg:"He returns the disc. The man asks if he plays. He says a little. He does not.", name:"The Disc Golfer", biome:"The Park",
    hp:20, atk:6, def:1, xp:21, gold:8, speed:1,
    sprite:SPR_C_DISC_GOLFER,
    flavor:"Throws from forty yards. Yells 'Fore' after it lands."
  },
  {
    id:"squirrel_syndicate", rarity:"veryrare", defeatMsg:"The squirrels scatter. One looks back. This is not over.", name:"The Squirrel Syndicate", biome:"The Park",
    hp:23, atk:7, def:0, xp:28, gold:10, speed:1,
    sprite:SPR_C_SQUIRREL_SYNDICATE,
    flavor:"Organized. Patient. Has studied the snack bag for three weeks."
  },
  {
    id:"sprinkler_system", rarity:"veryrare", defeatMsg:"He finds the valve. He turns it off. He is soaked and triumphant.", name:"The Sprinkler System", biome:"The Park",
    hp:23, atk:7, def:2, xp:28, gold:10, speed:1,
    sprite:SPR_C_SPRINKLER,
    flavor:"Activates the moment a dad sits on the grass. Has a 270-degree arc and a grudge."
  },
  {
    id:"rotisserie_chicken", rarity:"rare", defeatMsg:"He carries it to the cart with both hands. Still the best deal in the building.", name:"The Rotisserie Chicken", biome:"Vastco",
    hp:26, atk:7, def:2, xp:27, gold:12, speed:1,
    sprite:SPR_C_ROTISSERIE,
    flavor:"The same low price since the dawn of time. Anyone who asks why is never seen again. Spits hot grease."
  },
  {
    id:"receipt_checker", rarity:"rare", defeatMsg:"He is waved through. He did nothing wrong. He feels guilty anyway.", name:"The Receipt Checker", biome:"Vastco",
    hp:26, atk:7, def:2, xp:27, gold:12, speed:1,
    sprite:SPR_C_RECEIPT_CHECKER,
    flavor:"Draws a smiley face on your receipt. The smiley face is a seal. You may now leave. Or may you."
  },
  {
    id:"tire_center_wait", rarity:"veryrare", defeatMsg:"The car is ready. They found a few other things.", name:"The Tire Center Wait", biome:"Vastco",
    hp:30, atk:8, def:4, xp:36, gold:16, speed:1,
    sprite:SPR_C_TIRE_WAIT,
    flavor:"Your car will be ready in forty-five minutes. It was ready in forty-five minutes three hours ago."
  },
  {
    id:"cart_swapper", rarity:"veryrare", defeatMsg:"He gets his cart back. It has a rotisserie chicken in it that is not his. He keeps it.", name:"The Cart Swapper", biome:"Vastco",
    hp:30, atk:8, def:2, xp:36, gold:16, speed:1,
    sprite:SPR_C_CART_SWAPPER,
    flavor:"Identical cart. Identical paper towels. Not your cart. Wants yours."
  },
  {
    id:"orange_slice_brigade", rarity:"rare", defeatMsg:"He keeps one orange slice. He has earned it.", name:"The Orange Slice Brigade", biome:"Soccer Complex",
    hp:30, atk:7, def:0, xp:27, gold:18, speed:1,
    sprite:SPR_C_ORANGE_BRIGADE,
    flavor:"Halftime has been declared. Every snack within fifty yards will be collected."
  },
  {
    id:"warm_up_line", rarity:"rare", defeatMsg:"The whistle blows. The kids line up. He stands a little taller.", name:"The Warm-Up Line", biome:"Soccer Complex",
    hp:30, atk:7, def:1, xp:27, gold:18, speed:1,
    sprite:SPR_C_WARMUP_LINE,
    flavor:"Twelve kids taking shots at an empty goal. The goal has moved. He is the goal."
  },
  {
    id:"parking_lot_after", rarity:"veryrare", defeatMsg:"He makes it onto the road. A whole family cheers. It is his family.", name:"The Parking Lot After the Game", biome:"Soccer Complex",
    hp:35, atk:8, def:3, xp:36, gold:24, speed:1,
    sprite:SPR_C_PARKING_LOT,
    flavor:"Four hundred minivans, one exit, zero patience."
  },
  {
    id:"rain_delay", rarity:"veryrare", defeatMsg:"The clouds part. He checks the radar anyway. He was right to bring the umbrella.", name:"The Rain Delay", biome:"Soccer Complex",
    hp:35, atk:8, def:1, xp:36, gold:24, speed:1,
    sprite:SPR_C_RAIN_DELAY,
    flavor:"The weather app said 10 percent. The sky has chosen the 10 percent."
  },
  /* --- MOB-152 run C: creatures 18-37 (same rules as run B: Rare at the top of the biome's HP/ATK range, Very Rare about 15% above it
     and +1 ATK; xp/gold = the biome's highest current value x1.5 or x2; DEF inside the biome's range). Speeds: M117_SPEED; motion: CREATURE_MOTION. --- */
  {
    id:"lost_and_found", rarity:"rare", defeatMsg:"He finds the jacket. He also finds two of his own. Nobody can explain this.", name:"The Lost and Found", biome:"The School",
    hp:40, atk:8, def:2, xp:33, gold:11, speed:1,
    sprite:SPR_C_LOST_FOUND,
    flavor:"Forty water bottles and one of your kid's jackets. It wants something in return."
  },
  {
    id:"spelling_bee_pronouncer", rarity:"rare", defeatMsg:"He spells necessary correctly on the first try. One collar, two sleeves.", name:"The Spelling Bee Pronouncer", biome:"The School",
    hp:40, atk:8, def:3, xp:33, gold:11, speed:1,
    sprite:SPR_C_SPELLING_BEE,
    flavor:"Can you use it in a sentence? It can. It will."
  },
  {
    id:"book_fair", rarity:"veryrare", defeatMsg:"He leaves with one poster of a cat. It was not on the list. It is perfect.", name:"The Book Fair", biome:"The School",
    hp:46, atk:9, def:2, xp:44, gold:14, speed:1,
    sprite:SPR_C_BOOK_FAIR,
    flavor:"Erasers shaped like tacos. Glitter pens. A list. A budget. The budget was a suggestion."
  },
  {
    id:"group_project", rarity:"veryrare", defeatMsg:"Submitted at 11:58 PM. A-minus. He is prouder than he will admit, and he should be.", name:"The Group Project", biome:"The School",
    hp:46, atk:9, def:5, xp:44, gold:14, speed:1,
    sprite:SPR_C_GROUP_PROJECT,
    flavor:"Four names on the cover. One dad doing the work at 10 PM on a Sunday."
  },
  {
    id:"birthday_song_squad", rarity:"rare", defeatMsg:"They move on. Somebody else's kid is mortified now. He tips extra.", name:"The Birthday Song Squad", biome:"The Family Restaurant",
    hp:35, atk:10, def:1, xp:33, gold:30, speed:1,
    sprite:SPR_C_BIRTHDAY_SQUAD,
    flavor:"Clapping. Not the real song, for legal reasons. Headed for the next table, then his."
  },
  {
    id:"crayon_cup", rarity:"rare", defeatMsg:"He draws a dragon on the kids' menu. The kids are impressed. He is more impressed.", name:"The Crayon Cup", biome:"The Family Restaurant",
    hp:35, atk:10, def:0, xp:33, gold:30, speed:1,
    sprite:SPR_C_CRAYON_CUP,
    flavor:"Three crayons. Two are broken. All three are about to be thrown."
  },
  {
    id:"bottomless_basket", rarity:"veryrare", defeatMsg:"He eats one more roll. He has no regrets. He has some regrets.", name:"The Bottomless Basket", biome:"The Family Restaurant",
    hp:40, atk:11, def:2, xp:44, gold:40, speed:1,
    sprite:SPR_C_BOTTOMLESS_BASKET,
    flavor:"The bread basket refills itself. It also refills itself from your bag."
  },
  {
    id:"split_check", rarity:"veryrare", defeatMsg:"The math is done. Somebody owes somebody nine dollars forever.", name:"The Split Check", biome:"The Family Restaurant",
    hp:40, atk:11, def:3, xp:44, gold:40, speed:1,
    sprite:SPR_C_SPLIT_CHECK,
    flavor:"Eleven people. Four cards. One person who only had a salad."
  },
  {
    id:"allen_wrench_swarm", rarity:"rare", defeatMsg:"None of them fit. He keeps all forty. One will fit something, someday.", name:"The Allen Wrench Swarm", biome:"IDKEA",
    hp:45, atk:10, def:2, xp:38, gold:12, speed:1,
    sprite:SPR_C_ALLEN_SWARM,
    flavor:"Forty small L-shaped wrenches. None of them fit. All of them are airborne."
  },
  {
    id:"meatball_line", rarity:"rare", defeatMsg:"He eats the meatballs standing up. Best meal of the trip.", name:"The Meatball Line", biome:"IDKEA",
    hp:45, atk:10, def:4, xp:38, gold:12, speed:1,
    sprite:SPR_C_MEATBALL_LINE,
    flavor:"Fifteen meatballs and a sauce nobody can name. The line starts at the bottom of the escalator."
  },
  {
    id:"flat_pack_mimic", rarity:"veryrare", defeatMsg:"He opens it. Inside: 46 identical screws and a picture of a smiling man. He feels worse.", name:"The Flat-Pack Mimic", biome:"IDKEA",
    hp:52, atk:11, def:6, xp:50, gold:16, speed:1,
    sprite:SPR_C_FLATPACK_MIMIC,
    flavor:"Looks like a box marked BJORKSNOOP, 1 of 3. It is actually 2 of 3. There is no 1 of 3."
  },
  {
    id:"tiny_pencil_collector", rarity:"veryrare", defeatMsg:"He gets his item back, plus a tiny pencil. He will keep the tiny pencil for nine years.", name:"The Tiny Pencil Collector", biome:"IDKEA",
    hp:52, atk:11, def:1, xp:50, gold:16, speed:1,
    sprite:SPR_C_PENCIL_COLLECTOR,
    flavor:"Takes one small thing from every visitor. Has eight million. Wants one of yours."
  },
  {
    id:"borrowed_ladder", rarity:"rare", defeatMsg:"He carries it home. He labels it. He will lend it out again by spring.", name:"The Borrowed Ladder", biome:"The Neighborhood",
    hp:50, atk:12, def:3, xp:42, gold:18, speed:1,
    sprite:SPR_C_BORROWED_LADDER,
    flavor:"Lent out in 2017. Seen in three garages since. It has come home, and it is angry."
  },
  {
    id:"leaf_blower_brigade", rarity:"rare", defeatMsg:"Silence returns to the street. He rakes the leaves back. Calmly.", name:"The Leaf Blower Brigade", biome:"The Neighborhood",
    hp:50, atk:12, def:2, xp:42, gold:18, speed:1,
    sprite:SPR_C_LEAF_BLOWER,
    flavor:"Moves leaves from one yard to another yard. His yard is the other yard."
  },
  {
    id:"trash_night_raccoon", rarity:"veryrare", defeatMsg:"The raccoon backs away slowly, holding eye contact. Respect has been exchanged.", name:"The Trash Night Raccoon", biome:"The Neighborhood",
    hp:58, atk:13, def:1, xp:56, gold:24, speed:1,
    sprite:SPR_C_TRASH_RACCOON,
    flavor:"Has read the bin schedule. Knows it better than he does."
  },
  {
    id:"grill_rival", rarity:"veryrare", defeatMsg:"He walks over and says the brisket looks great. It does. They talk for an hour.", name:"The Grill Rival", biome:"The Neighborhood",
    hp:58, atk:13, def:4, xp:56, gold:24, speed:1,
    sprite:SPR_C_GRILL_RIVAL,
    flavor:"Bought the bigger grill the day after he bought his. Smokes brisket every Saturday, upwind."
  },
  {
    id:"measuring_wheel", rarity:"rare", defeatMsg:"The clicking stops. He measures it back. It was two inches over.", name:"The Measuring Wheel", biome:"The HOA Dominion",
    hp:60, atk:13, def:5, xp:48, gold:21, speed:1,
    sprite:SPR_C_MEASURING_WHEEL,
    flavor:"Clicks every foot. Has measured his grass, his mailbox and his shadow. The shadow is two inches over."
  },
  {
    id:"approved_paint_palette", rarity:"rare", defeatMsg:"He repaints the door Agreeable Oatmeal. He hates it. He is at peace.", name:"The Approved Paint Palette", biome:"The HOA Dominion",
    hp:60, atk:13, def:3, xp:48, gold:21, speed:1,
    sprite:SPR_C_PAINT_PALETTE,
    flavor:"Twelve permitted shades of beige. His front door is the thirteenth."
  },
  {
    id:"review_committee", rarity:"veryrare", defeatMsg:"Request approved, pending a second review. He frames the letter.", name:"The Architectural Review Committee", biome:"The HOA Dominion",
    hp:69, atk:14, def:9, xp:64, gold:28, speed:1,
    sprite:SPR_C_REVIEW_COMMITTEE,
    flavor:"Three people, one folding table, and the power to reject a birdhouse."
  },
  {
    id:"holiday_light_inspector", rarity:"veryrare", defeatMsg:"He plugs the lights back in. The whole street glows. Inspection passed, technically.", name:"The Holiday Light Inspector", biome:"The HOA Dominion",
    hp:69, atk:14, def:2, xp:64, gold:28, speed:1,
    sprite:SPR_C_LIGHT_INSPECTOR,
    flavor:"Arrives December 1 with a clipboard. Leaves with one of his extension cords."
  },
  {
    id:"lawn_kid", rarity:"rare", visitor:true, defeatMsg:"He picks up his skateboard with great dignity and walks it home. He will be back tomorrow. So will the lawn.", name:"That Kid From Three Doors Down", biome:"Every Lawn",
    hp:12, atk:2, def:0, xp:15, gold:5, speed:1,
    sprite:SPR_C_LAWN_KID,
    flavor:"Belongs to no floor and to every lawn. Cuts across the grass, rings the bell, takes a swing and is gone before the screen door closes. His parents are lovely people. Nobody has ever seen them."
  },
  {
    id:"friendly_server", rarity:"rare", visitor:true, defeatMsg:"She leaves the check face down on the nearest flat surface. It is for exactly what she took. She has drawn a smiley face on it.", name:"The Very Friendly Server", biome:"Every Wallet",
    hp:14, atk:1, def:0, xp:12, gold:0, speed:1,
    sprite:SPR_C_FRIENDLY_SERVER,
    flavor:"Belongs to no floor. Turns up only when Dad is carrying serious moolah. Laughs at every joke, asks about the deck, says he looks like he works out, and is already holding his wallet. It is not personal. It was never personal."
  }/* MOB-128 */,
  {
    id:"dr_max_vigor", rarity:"rare", visitor:true, defeatMsg:"He is gone. The subscription is not. It never needed him. It never needed anyone.", name:"Dr. Max Vigor (Not That Kind of Doctor)", biome:"Every Wallet",
    hp:20, atk:2, def:1, xp:30, gold:25, speed:1,
    sprite:SPR_C_DR_MAX_VIGOR,
    flavor:"Belongs to no floor. Turns up only once Dad is over 40. Hosts a program that airs at 2 a.m. on a channel nobody remembers subscribing to, and holds a degree from an institution with a P.O. box. Throws FREE TRIAL coupons with the accuracy of a man who has done this four million times. The trial is free. Everything after the trial is not."
  }/* MOB-129 */
];

/* ===== THE FAMILY DOG (special encounter, not in regular spawn pool) ===== */
const FAMILY_DOG = {
  id:"family_dog", name:"Family Dog of Chaotic Neutral Alignment",
  hp:20, atk:0, def:0, xp:0, gold:0, speed:1,
  sprite:SPR_FAMILY_DOG,
  flavor:"Chaotic Neutral. Has been on the couch since 2018. Has opinions but no means to express them. Will drop food on you, steal your lunch, or lick your face with equal and arbitrary enthusiasm, chosen by the universe at random. Has already knocked something over today. That was a different incident. That incident has not been fully investigated."
};


/* ================================================================
   4. BOSS DATA
   >>> NIGHTLY BUILD INSERTION POINT: BOSSES <<<
   Bosses appear on floors that are multiples of 10 (one per biome).
   Floors: 10,20,30,40,50,60,70,80,90,100
   ================================================================ */
/* MOB-99 run A: creature rarity. Each regular creature has rarity common | uncommon | rare | veryrare (missing = common).
   pickCreature() weights a biome's creatures by CREATURE_RARITY_W (per creature: Common 13.3, Uncommon 10, Rare 10, Very Rare 5,
   the 40/30/20/10 split once a biome has 3/3/2/2), still one seeded draw. Rare creatures carry x1.5 XP and gold and Very Rare x2
   (baked into their xp/gold below); a Very Rare creature always drops one item when Dad finishes it (m99Drop in js/game.js).
   The goldfish (water) has no rarity and stays outside the biome tables. */
var CREATURE_RARITY_W={common:40/3,uncommon:10,rare:10,veryrare:5};
/* MOB-117 run A: creature speed by lore. Missing = normal (speed 10). Slow 5 acts every other turn; Quick 15 acts 3 times every 2 turns;
   Fast 20 acts twice a turn. An extra action is only ever a step: no creature attacks more than once per Dad turn. Bosses stay normal.
   Fast/Quick creatures get x0.85 HP and Slow ones x1.25 when they spawn (mkEnemy), so neither is free XP. (The old unused 'speed' field
   on CREATURES is not read by anything.) */
var M117_SPEED={lawn_kid:"fast",/* MOB-103 */rogue_roomba:"fast",shopping_cart:"fast",park_offleash_dog:"fast",park_headphone_jogger:"fast",youth_soccer_swarm:"fast",
 aisle12_forklift:"quick",paint_swatch_swarm:"quick",the_waterboy:"quick",lawnmower_peak:"quick",invisible_server:"quick",nextdoor_post:"quick",motion_sensor_light:"quick",
 laundry_pile:"slow",the_wait:"slow",car_pool_line:"slow",annual_meeting:"slow",comfortable_sectional:"slow",lingering_board_member:"slow",sale_sign_golem:"slow",chair_fortress:"slow",snack_stand_line:"slow",
 /* MOB-130 run B */ junk_drawer:"slow",return_desk_line:"slow",mystery_screw_bin:"slow",orange_apron_expert:"quick",the_goose:"fast",squirrel_syndicate:"quick",sprinkler_system:"slow",receipt_checker:"slow",tire_center_wait:"slow",cart_swapper:"quick",orange_slice_brigade:"quick",parking_lot_after:"slow",
 /* MOB-152 run C */ book_fair:"quick",group_project:"slow",crayon_cup:"quick",split_check:"slow",allen_wrench_swarm:"quick",meatball_line:"slow",tiny_pencil_collector:"quick",trash_night_raccoon:"quick",review_committee:"slow",holiday_light_inspector:"quick"};
/* MOB-19: attack styles by lore. Every creature not listed charges (walks up and hits, as before). Bosses keep their own rules.
   thief = hits once, takes one unequipped thing from the bag (or a little Moolah), runs, and drops it when defeated;
   ranged = throws from 2-4 tiles with a clear line every other turn, backs away when Dad is beside it. */
var M19_STYLE={orange_apron_expert:"thief",squirrel_syndicate:"thief",cart_swapper:"thief",orange_slice_brigade:"thief",
 rogue_roomba:"thief",lost_and_found:"thief",bottomless_basket:"thief",tiny_pencil_collector:"thief",trash_night_raccoon:"thief",holiday_light_inspector:"thief",
 junk_drawer:"ranged",mystery_screw_bin:"ranged",disc_golfer:"ranged",sprinkler_system:"ranged",rotisserie_chicken:"ranged",warm_up_line:"ranged",rain_delay:"ranged",
 sideline_parent:"ranged",fog_machine:"ranged",spelling_bee_pronouncer:"ranged",crayon_cup:"ranged",allen_wrench_swarm:"ranged",neighborhood_newsletter:"ranged",
 leaf_blower_brigade:"ranged",motion_sensor_light:"ranged",dr_max_vigor:"ranged"/* MOB-129 */};
var M19_NAME={thief:"Thief (hits once, takes something, runs)",ranged:"Ranged (throws from up to 4 tiles, backs away)"};

/* MOB-123: how far a creature wanders while it has not noticed Dad (idle). Missing = rooted (stands still, the old behavior).
   rooted: never moves while idle; homebody: 1 step on 1 idle turn in 3, within 2 tiles of home; drifter: 1 step every other idle turn,
   inside its home room (a corridor home: within 4 tiles); patroller: walks room to room (every other idle turn; quick/fast every turn). */
var M123_ROAM={/* rooted (29) */laundry_pile:"rooted",mystery_leftovers:"rooted",unknown_substance:"rooted",selfcheckout_sentinel:"rooted",vastco_sample_station:"rooted",vastco_membership:"rooted",car_pool_line:"rooted",the_wait:"rooted",jugs_of_bedazzlement:"rooted",the_covenant:"rooted",annual_meeting:"rooted",chair_fortress:"rooted",snack_stand_line:"rooted",trophy_case:"rooted",comfortable_sectional:"rooted",motion_sensor_light:"rooted",junk_drawer:"rooted",key_cutting_machine:"rooted",return_desk_line:"rooted",mystery_screw_bin:"rooted",sprinkler_system:"rooted",rotisserie_chicken:"rooted",receipt_checker:"rooted",tire_center_wait:"rooted",lost_and_found:"rooted",crayon_cup:"rooted",meatball_line:"rooted",flat_pack_mimic:"rooted",review_committee:"rooted",
/* homebody (22) */warranty_wraith:"homebody",sale_sign_golem:"homebody",thermostat_phantom:"homebody",overflowing_diaper:"homebody",park_soccer_coach:"homebody",sideline_parent:"homebody",science_fair_project:"homebody",stats_dad:"homebody",fog_machine:"homebody",tip_calculation:"homebody",extended_wave:"homebody",persistent_entrepreneur:"homebody",birthday_party:"homebody",the_goose:"homebody",warm_up_line:"homebody",parking_lot_after:"homebody",spelling_bee_pronouncer:"homebody",group_project:"homebody",bottomless_basket:"homebody",split_check:"homebody",grill_rival:"homebody",approved_paint_palette:"homebody",
/* drifter (22) */unread_text:"drifter",weekend_warrior:"drifter",mrs_kowalski_fish:"drifter",paint_swatch_swarm:"drifter",vastco_bulk_spirit:"drifter",park_event_coordinator:"drifter",the_trophy:"drifter",childrens_menu:"drifter",the_check:"drifter",assembly_instructions:"drifter",missing_dowel:"drifter",nextdoor_post:"drifter",violation_notice:"drifter",restaurant_buzzer:"drifter",plush_avalanche:"drifter",lingering_board_member:"drifter",youth_soccer_swarm:"drifter",squirrel_syndicate:"drifter",rain_delay:"drifter",book_fair:"drifter",allen_wrench_swarm:"drifter",leaf_blower_brigade:"drifter",
/* patroller (28) */morning_obligation:"patroller",rogue_roomba:"patroller",shopping_cart:"patroller",permission_slip:"patroller",unfindable_associate:"patroller",aisle12_forklift:"patroller",vastco_flatbed:"patroller",park_offleash_dog:"patroller",park_headphone_jogger:"patroller",the_waterboy:"patroller",permission_form:"patroller",idkea_employee:"patroller",lawnmower_peak:"patroller",neighborhood_newsletter:"patroller",dog_walker:"patroller",welcoming_committee:"patroller",invisible_server:"patroller",hall_monitor:"patroller",orange_apron_expert:"patroller",disc_golfer:"patroller",cart_swapper:"patroller",orange_slice_brigade:"patroller",birthday_song_squad:"patroller",tiny_pencil_collector:"patroller",borrowed_ladder:"patroller",trash_night_raccoon:"patroller",measuring_wheel:"patroller",holiday_light_inspector:"patroller"};
var M123_NAME={rooted:"Rooted. It was here first.",homebody:"Homebody. Does not like to leave its spot.",drifter:"Drifter. Wanders the room with no plan.",patroller:"Patroller. Has somewhere to be. Always."};
var M123_TUNE={homeR:2,homeEvery:3,drift:2,corridorR:4,waitMin:1,waitMax:3,giveUp:8};
/* MOB-124: sleeping creatures. Chance that a creature starts the floor asleep (missing = never). Rolled once per creature from a hash of the
   run seed, floor and home tile (game.js m124Roll), never from the floor RNG, so layouts and Seeded/Daily floors are unchanged. */
var M124_SLEEP={/* heavy sleepers (11), 40% */comfortable_sectional:0.4,chair_fortress:0.4,laundry_pile:0.4,mystery_leftovers:0.4,annual_meeting:0.4,the_wait:0.4,tire_center_wait:0.4,lingering_board_member:0.4,flat_pack_mimic:0.4,plush_avalanche:0.4,birthday_party:0.4,
 /* light sleepers (12), 20% */the_goose:0.2,stats_dad:0.2,grill_rival:0.2,weekend_warrior:0.2,group_project:0.2,sale_sign_golem:0.2,warranty_wraith:0.2,unread_text:0.2,mrs_kowalski_fish:0.2,rain_delay:0.2,squirrel_syndicate:0.2,park_offleash_dog:0.2,
 /* it was up all night */trash_night_raccoon:0.3};
/* near: wake distance (Chebyshev, diagonals count); knee / nap: Dad Noise radius; bonus: Caught Napping damage; grog: turns a creature woken by
   distance or noise spends waking up (2, so Dad can still step in and catch it napping); hurtGrog: turns spent waking after being hurt */
var M124_TUNE={near:2,knee:4,nap:3,bonus:1.5,grog:2,hurtGrog:1};
var M124_LINES={
 wake:["{n} wakes up. It was resting its eyes.","{n} wakes up and announces that it was not asleep.","{n} wakes up. It heard the whole thing. It was just resting its eyes.","{n} snorts awake and asks who changed the channel.","{n} wakes up and checks the time like it has somewhere to be."],
 hurt:["{n} wakes up, deeply wronged.","{n} wakes up mid-sentence, angry about it.","{n} wakes up and files a formal complaint with nobody."],
 nap:"Caught napping.",
 stirs:" Something nearby stirs.",
 napEnd:"You get up from the recliner. Every joint in your body announces it. (Dad Noise)",
 insp:"Asleep. Resting its eyes. (Wakes if Dad comes within 2 tiles, makes a Dad Noise nearby, or hits it.)",
 grog:"Waking up. Still groggy. It has not done anything yet."};
/* MOB-144 (2026-12-25): Dad Noise as a stealth system. Radii are in tiles, diagonals count (Chebyshev), no line of sight needed:
   knee = a knee crack, combat = Dad swinging at something, fountain = the Cooler of Restoration's lid, nap = getting up from a nap,
   horn = where a thrown Air Horn lands. A noise wakes sleepers in range (MOB-124) and sends every awake creature in range that has
   not noticed Dad to the noise tile (it gives up after seek turns). SNEAK (toggle, no turn): every step costs 2 turns, Dad's own
   noises carry sneakMul as far (rounded down), and creatures notice him at sneakSee steps instead of see. Quiet gear (the
   "with Orthopedic Insoles" mod, The Golden Orthopedic Insoles) takes quiet tiles off Dad's own noises; never off the Air Horn.
   A creature that ends its move on a trap Dad has found sets it off. No random rolls. */
var M144_TUNE={knee:4,combat:3,fountain:5,nap:3,horn:8,sneakMul:0.5,quiet:2,see:7,sneakSee:4,seek:12};
var M144_LINES={
 on:"You begin to sneak. Heel, toe. Heel, toe. Every step now takes two turns, your noises carry half as far, and things notice you at {s} steps instead of {w}. You have never been this quiet in a hardware store.",
 off:"You stop sneaking. Your full, natural walk returns: the one the downstairs neighbors could pick out of a lineup.",
 turn:" Something turns toward the sound.",
 seek:"Heard something. Going to see what it was. (Notices Dad within {d} steps.)",
 horn:["The {i} goes off. Somewhere, a tailgate remembers 2011.","The {i} goes off. Every dog in the zip code files a complaint.","The {i} goes off. It is the loudest thing that has ever happened on this floor, and this floor has had a toddler."],
 hornNone:" Nothing comes to look. Possibly nothing heard. Possibly everything is pretending.",
 hornSome:" {n} thing(s) head over to see what that was.",
 trap:"The {t} goes off under {n}. {d} dmg. Dad found that trap and left it right there. That was the plan. That was always the plan.",
 trapDone:"{n} is done in by a trap it walked into on its own. +{x} XP. He will be telling this one at Thanksgiving.",
 chip:"Sneaking",
 tip:"Sneaking: each step takes 2 turns, your noises carry half as far, creatures notice you at {s} steps instead of {w}. [N] or SNEAK to stop."};
/* MOB-141 (2026-12-25): the Confidence Meter. 0-100, 50 at the start of every run (missing in an old save = 50). Separate from Patience.
   Overconfident at "high" and up: +20% melee damage, and 1 swing in 10 fumbles (half the time the turn is lost, half the time something falls
   out of the bag onto his tile and the swing goes on; an empty bag always loses the turn); a heal item used while Overconfident is skipped
   1 time in 10 (the turn passes, the item stays). Second-Guessing at "low" and below: -15% melee damage, 15 points off every miss chance
   (the shakes, the lawn kid's dodge), and hidden traps within 2 tiles show up. Fumble rolls use their own stream (seed, floor, counter),
   never Math.random or the floor RNG, so floors and Seeded/Daily runs are unchanged. */
var M141_TUNE={start:50,max:100,high:75,low:25,kill:5,boss:15,pick:3,bigHit:10,bigPct:0.20,knee:5,
 /* KBP 2026-12-25: the meter also drains: 1 point every driftT turns, hit per creature or boss hit, trapHit per trap set off.
    A hit or trap worth more than bigPct of max HP costs bigHit instead (never both). */
 driftT:25,drift:1,hit:1,trapHit:5,
 /* KBP 2026-12-26 (MOB-141 rebalance): the meter settles back toward start (50) on its own: every revT turns it moves revPct of the way
    back (at least 1 point). This replaces the one-way drain above (driftT/drift are no longer used), so Steady is where Dad sits unless
    the player keeps pushing: a run of kills and pickups to stay up, or a run of hits and traps to stay down. */
 revT:8,revPct:0.10,
 overDmg:1.20,lowDmg:0.85,fumble:0.10,healSkip:0.10,steady:0.15,trapR:2};
var M141_LINES={
 name:{over:"Overconfident",mid:"Steady",low:"Second-Guessing"},
 tip:{over:"He has got this. Hits 20% harder. About 1 swing in 10 goes wrong, and he may wave off a heal.",
  mid:"Neither cocky nor rattled. A rare and fleeting state, like a clean garage.",
  low:"Double-checking everything. Hits 15% softer, misses less, and spots traps within 2 tiles."},
 how:"Kills, bosses and pickups raise it. Hits, traps and knee buckles wear it down; big hits cost the most. Left alone, it settles back toward 50, the way a garage settles back toward full.",
 toOver:"Confidence is through the roof. He has got this. (Overconfident: harder hits, and things may go wrong.)",
 toMid:"Confidence settles back to something an adult could defend.",
 toLow:"Confidence wobbles. He starts double-checking everything, including the floor. (Second-Guessing: softer hits, fewer misses, spots traps.)",
 trip:["You wind up for the big one and trip over your own weapon. The turn is gone. The floor saw everything.",
  "You announce the move before making it. By the time you finish announcing it, the moment has passed.",
  "You go for the no-look swing. You do not look. Neither does the swing."],
 drop:["Mid-swing, your {i} slides out of your cargo shorts and lands at your feet. You keep swinging. Momentum is a choice.",
  "Your {i} falls out of your pocket on the backswing. You will absolutely remember to pick it up."],
 heal:["\"I got this.\" You put the {i} back. You do not, technically, got this. The turn passes anyway.",
  "You look at the {i}, look at the wound, and decide to walk it off. The turn passes. The wound stays."],
 trap:"You second-guess the floor. The floor deserved it: {t}.",
 steady:"He double-checks. It lands."};
var M19_THROW={junk_drawer:"a dead battery",mystery_screw_bin:"a screw that is almost the right one",disc_golfer:"a disc",sprinkler_system:"a 270-degree jet of water",
 rotisserie_chicken:"hot grease",warm_up_line:"a practice shot",rain_delay:"a sideways drizzle",sideline_parent:"a strongly worded opinion",fog_machine:"a cloud of unauthorized fog",
 spelling_bee_pronouncer:"a word with no vowels",crayon_cup:"a broken crayon",allen_wrench_swarm:"an Allen wrench that does not fit",neighborhood_newsletter:"this month's newsletter, rolled tight",
 leaf_blower_brigade:"a wall of leaves from the other yard",motion_sensor_light:"four hundred lumens",dr_max_vigor:"a FREE TRIAL coupon"/* MOB-129 */};
var M19_LINES={steal:"{n} takes your {i} and leaves at speed. It will drop it if defeated.",
 stealGold:"{n} lifts {g} Moolah from your pocket and leaves at speed. It will drop it if defeated.",
 nothing:"{n} rummages through your bag, finds nothing worth taking and leaves, disappointed in you.",
 drop:"{n} drops your {i}. Nobody apologizes.",
 throw:"{n} throws {w} at you for {d}.",
 throwMiss:"{n} throws {w} and misses by a distance it will describe as close.",
 throwNo:"{n} throws {w}. It bounces off. Maximum Dad Relief is in effect.",
 back:"{n} backs away to get a better angle. It has done this before.",
 back2:"Your {i} turned up in your bag while you were away. Nobody saw anything. Nobody is saying anything.",
 back3:"Your {i} turned up at your feet while you were away. Nobody saw anything."};
var M117_SPD_N={slow:5,normal:10,quick:15,fast:20};
var M117_HP_MUL={slow:1.25,normal:1,quick:0.85,fast:0.85};
var M117_NAME={slow:"Slow (acts every other turn)",quick:"Quick (3 moves every 2 turns)",fast:"Fast (moves twice a turn)"};
/* ===== MOB-103: That Kid From Three Doors Down, the lawn kid (rules in the MOB-103 block of js/game.js) =====
   Belongs to no biome (biome "Every Lawn", so no floor's creature pool picks him). From floor LK_MIN_FLOOR, on about
   LK_RATE of the non-boss floors (own seeded stream: floors and Seeded/Daily runs stay the same), he turns up out of sight
   LK_FIRST turns after Dad arrives, runs straight at him, takes one swing and runs; LK_OUT turns out of Dad's sight and he
   has gone home. He comes back once (LK_VISITS visits a floor, LK_AGAIN turns apart). Dad's swings miss him LK_DODGE of the
   time. Beating him: a snack, anything he took, and the gold mug G22 "Get Off My Lawn". */
var LK_RATE=1/8,LK_MIN_FLOOR=3,LK_VISITS=2,LK_FIRST=[10,30],LK_AGAIN=[20,40],LK_OUT=3,LK_DODGE=0.5,LK_STEAL=1/3;
var LK_FIGHTS="Hit and run (never stays off the lawn)";
var LK_PRIZE=["granola","jerky","coldpizza","applejuice","proteinbar"];
var LK_LINES={
 arrive:["Somewhere behind you, a bicycle hits the grass and is left there. You know that sound. Everybody's dad knows that sound.",
  "A doorbell rings somewhere on this floor. Nobody is at the door. Nobody is ever at the door.",
  "Far off, a skateboard rolls across a sidewalk and then, unmistakably, across a lawn. Your lawn. Somehow it is always your lawn."],
 hit:["He yells \"Sorry, Mister!\" He is not sorry. He is already running.",
  "\"You're it!\" Nobody agreed to a game. The game has started anyway.",
  "He tags you and is gone, cackling, through the hedge you paid to have trimmed."],
 steal:"He grabs your {i} on the way past. \"Thanks, Mister!\" It was not offered.",
 gone:"A screen door slams in the distance. That Kid From Three Doors Down has gone home. He will be back. He is always back.",
 goneWith:"A screen door slams in the distance. That Kid From Three Doors Down has gone home, and so has your {i}.",
 dodge:["You swing. He is not there. He was there a second ago. He is now on the other side of you, eating a popsicle.",
  "You swing at the kid. The kid ducks without looking up from his popsicle.",
  "Miss. He does a little dance about it. The dance is somehow worse than the hit."],
 down:"The lawn is yours again. He leaves behind {i} and a bicycle in the exact middle of it. Nobody can win everything.",
 drop:"He also drops your {i}. It is a little sticky now.",
 tip:"Fridge note under a magnet: \"Dad, you are the only one who still says hi to that kid. He told us. Love, the kids\""};
/* ===== MOB-128 (KBP 2026-12-05; "Implement them all" 2026-12-06): money-only flirts (rules in the MOB-128 block of js/game.js) =====
   Only when Dad carries more than M128_MIN moolah. On a new floor (not Floor 1, not a boss floor), a seeded roll with a chance of
   M128_PER per M128_STEP moolah over M128_MIN (capped at M128_CAP) brings one of three: the Very Friendly Server (a visitor creature:
   compliments, Flattered, takes M128_SV_TAKE of the wallet, runs; the Wedding Ring or the kid photos send her away), the Influencer at
   the Booth (Accept / Decline politely / Call your wife), or the Hot Singles sign (looks like loot; walking into it starts Premium
   Membership, billed every new floor until Dad finds the Cancel Subscription kiosk; SCAN shows what it is first). Flirt and flattery
   only, never sexual: the joke is on the ads and on Dad's vanity. */
var M128_MIN=5000,M128_PER=0.01,M128_STEP=1000,M128_CAP=0.15;
var M128_SV_FIRST=[8,25],M128_SV_OUT=3,M128_SV_TAKE=[0.05,0.15],M128_SV_ASK=4;
var M128_BOOTH_TAKE=0.25,M128_GROUNDED=30;
var M128_FEE_PCT=0.02,M128_FEE_MIN=20,M128_FEE_MAX=300,M128_CANCEL_RATE=1/3,M128_CANCEL_SURE=4;
var M128_FIGHTS="Compliments, then your wallet, then the exit";
var M128_LINES={
 svArrive:["Somewhere on this floor, a cheerful voice says \"Hi there, handsome!\" It is not talking to the creatures. The creatures have no money.",
  "A bell over a door that is not there jingles. Somebody has noticed your wallet. Your wallet has noticed being noticed.",
  "Quick, cheerful footsteps are coming your way, with a pen behind one ear. Nobody has ever walked toward you this fast on purpose."],
 svTitle:"THE VERY FRIENDLY SERVER",
 svAsk:"She appears at your elbow with an order pad and a smile that has been professionally rehearsed. \"Can I get you anything else, handsome? You look like you work out.\" You do not work out. You have a gym membership. These are different things.",
 svPhotos:"Show Her the Kid Photos",svHear:"Hear Her Out",
 svPhotosGo:"You get the phone out. \"This is Emma at her recital. This is Emma at the second recital. This one is blurry, but it's Emma.\" Forty photos in, she remembers a table that needs her. She was very nice about it.",
 svFlatter:["\"Has anyone ever told you that you have kind eyes?\" Nobody has. You lower your guard. You are Flattered.",
  "\"I bet you fix everything around the house.\" You do. You start explaining the deck. You are Flattered.",
  "\"You must be the fun dad.\" You are. Everybody says so. Mostly you say so. You are Flattered."],
 svTake:"While you are being Flattered, {g} moolah leaves your pocket. It does not say goodbye. She does: \"You have a great night!\"",
 svNothing:"She checks your pockets with her eyes. Nothing worth the walk. She is suddenly needed at table nine.",
 svRing:"She sees the Wedding Ring. She has a policy, and the policy is about tips. She leaves for a table with better prospects.",
 svNoHit:"You raise your weapon. She says you have a great laugh. You lower your weapon. You do have a great laugh.",
 svGone:"Somewhere a kitchen door swings. The Very Friendly Server has clocked out. She was only friendly until the end of her shift.",
 svGoneWith:"Somewhere a kitchen door swings. The Very Friendly Server has clocked out, and so have your {g} moolah. Gratuity was included.",
 svDown:"She drops your {g} moolah and a receipt with a smiley face on it. The smiley face was not personal. It was never personal.",
 svTip:"Fridge note under a magnet: \"Dad, you don't need anybody to tell you that you look good. You look like Dad. That is the best one. Love, the kids\"",
 boothSee:"A ring light glows at the far end of the room. Somebody is filming somebody. The somebody she would like to be filming is your bank account.",
 boothTitle:"THE INFLUENCER AT THE BOOTH",
 boothPitch:"\"Oh my gosh, hi! You have such founder energy.\" She has a VIP table, a case of essential oils and a coin named after a dog. \"This is an exclusive opportunity. I only tell people I really vibe with.\" She tells everyone. You vibe with her anyway.",
 boothAccept:"Accept the exclusive opportunity",boothDecline:"Decline politely",boothWife:"Call your wife",
 boothYes:"You are in. She is thrilled. {g} moolah leaves you for a Starter Kit (Non-Refundable). She is already filming the next guy.",
 boothBroke:"You are in. She checks your wallet, sighs, and gives you the Starter Kit (Non-Refundable) anyway. It was free. It is still non-refundable.",
 boothNo:"\"Totally, no pressure!\" There was a great deal of pressure. She is already filming the next guy.",
 boothCall:"You call your wife. She picks up on the first ring. She always does. The booth, the ring light and the coin named after a dog are gone before she says hello. You feel Grounded.",
 boothLook:"A ring light, a VIP table, a case of essential oils and a smile pointed at his wallet. Walk into the booth to hear the opportunity.",
 signLook:"It sparkles like loot. It sparkles like it very much wants to be noticed.",
 signKnown:"A sign: HOT SINGLES IN YOUR CUL-DE-SAC. Nobody in your cul-de-sac is this excited to see you. Walk into it to knock it over.",
 signScan:"Scan reveals the glittering thing: a sign that says HOT SINGLES IN YOUR CUL-DE-SAC. Nobody in your cul-de-sac is this excited to see you.",
 signTitle:"CONGRATULATIONS!!",
 signAd:"HOT SINGLES IN YOUR CUL-DE-SAC want to meet a man exactly like you! Tap to continue. You did not tap. It continued anyway. Welcome to PREMIUM MEMBERSHIP: about {f} moolah a floor, billed automatically every floor, forever, or until you find the Cancel Subscription kiosk. It is somewhere further down.",
 signOk:"...Great.",
 signDown:"You knock the sign over. It keeps glittering on its side. It will glitter in the landfill. Some things never learn.",
 fee:"Premium Membership: -{f} moolah. New matches this floor: 0. New matches all time: 0.",
 feeBroke:"Premium Membership tried to bill you and found nothing. It will try again on the next floor. It is very patient.",
 kioskSee:"A grey kiosk stands alone on this floor. One red button: CANCEL SUBSCRIPTION. It has been waiting for you the way the dentist waits for you.",
 kioskName:"The Cancel Subscription Kiosk",
 kioskLook:"One red button. Walk into it to cancel Premium Membership. It will ask if you are sure. It will ask more than once.",
 kioskIdle:"One red button. You have nothing to cancel. The kiosk looks disappointed. It is very good at looking disappointed.",
 kioskTitle:"CANCEL PREMIUM MEMBERSHIP",
 kiosk1:"Are you sure? You will lose access to 0 matches, 0 messages and all of the glitter.",kiosk1Yes:"Cancel it",kiosk1No:"Keep it",
 kiosk2:"Before you go: three more floors at half price! That is a savings of almost nothing!",kiosk2Yes:"Cancel it anyway",kiosk2No:"Fine, keep it",
 kioskDone:"Cancelled. A receipt prints. It is four feet long. It thanks you for {n} floor(s) of membership and {p} moolah. You keep the receipt. Dads keep receipts.",
 kioskTip:"Taped to the kiosk, in crayon: \"Dad you are the only one who reads the fine print. That is why we have a house. Love, the kids\""};
/* the first time on a floor that a creature Dad can see takes an extra step: one line (its own, or the generic one for its speed) */
var M117_LINES={rogue_roomba:"The Rogue Robo-Vac covers more ground than should be legal for something that cannot do stairs.",
 shopping_cart:"The Shopping Cart Ambush has found a downhill. There is no downhill. It found one anyway.",
 park_offleash_dog:"The Off-Leash Dog is friendly, according to someone far away. It is also extremely fast.",
 park_headphone_jogger:"The Jogger (Headphones In) did not hear you. The Jogger is already past you. Twice.",
 youth_soccer_swarm:"The Youth Soccer Swarm moves as one. One very fast, very sticky organism.",
 the_goose:"The Goose lowers its head and commits. There is no outrunning a thing that believes it owns the ground.",
 lawnmower_peak:"The Lawnmower (Peak Hours) is self-propelled. The neighbor upgraded. Of course he did."};
var M117_GENERIC={fast:" covers more ground than should be legal. It moves twice a turn.",quick:" is quicker than it looks. Every other turn it gets a second step."};
/* ===== MOB-148 run B (2026-12-26): things that slow Dad and things that speed him up (MOB-117 plan items 3-4, KBP-approved 2026-12-15).
   Dad's speed (m117DadSpd in js/game.js): Slowed "Dial-Up Legs" 7, Hasted "Second Wind" 15, the "of Fresh Laces" mod 12, otherwise 10.
   Slowed and Hasted together cancel (Fresh Laces still counts). While Chilled (Cold Shoulder) Dad is 10: Chilled wins, no stacking.
   Creatures add speed x 10 / Dad's speed to their counter each turn (MOB-117), so a slower Dad gives everything the odd extra STEP
   (never a second attack) and a faster Dad makes Normal creatures sit out about one turn in three. */
var M148_TUNE={slow:7,fast:15,laces:12,hitPct:0.25,hitTurns:4,trapTurns:5,crashTurns:2};
/* creatures whose landed melee hit slows Dad (25%, 4 turns); the line is logged when it does */
var M148_HIT={the_wait:"\"Your table will be ready shortly.\" Your legs believe it and stop trying.",
 mystery_leftovers:"Food coma. Unscheduled. Your legs switch to dial-up.",
 comfortable_sectional:"You sat down for one second. Your legs are still sitting.",
 annual_meeting:"Agenda item 14 of 60. Your legs have tabled the motion to walk."};
var M148_LINES={
 haste:"Second Wind. Your legs remember 2004. For {n} turns everything else looks like it is wading through gravy.",
 hasteMore:"Second Wind, topped up. {n} turns. Your heart would like a word.",
 crash:"The crash arrives on schedule. It brought friends. Dial-Up Legs for {n} turns.",
 trap:"Spilled Pancake Syrup. Your shoes are now part of the floor. Dial-Up Legs for {n} turns.",
 gearOn:"Your legs start buffering. The little wheel spins. Dial-Up Legs for as long as the {it} stays on.",
 gearOff:"The buffering stops. Your legs have finished loading.",
 laces:"Fresh laces. Tied twice. He moves like a man who knows exactly where the car is parked.",
 slowOff:"Dial-Up Legs wore off. Full bandwidth restored. You are doing great, Dad."};
/* ===== MOB-157 run C (2026-12-29): Dadvice that slows creatures, companion speeds (MOB-117 plan items 5-6, KBP-approved 2026-12-15).
   A slowed creature (e.m157s = turns left) runs at half its speed: Fast becomes Normal, Normal becomes Slow, Slow acts 1 turn in 4.
   Bosses get half the turns (rounded up). Companions: Little Timmy Quick (15), Uncle Ron Slow (5), the rest Normal (10). A companion
   can be slowed (a hit from one of the M148_HIT creatures, 25%, 4 turns) and hasted (a Second Wind drink handed over), at Dad's ratios
   (x0.7 and x1.5). Dad's own haste does not carry over: like a creature, the companion takes its speed x 10 / Dad's speed actions per
   turn (at most 2), and its extra action is only a step toward its target, never a second attack. Timers live on the creature (floor
   cache and save copy it; missing = 0) and on the companion in memory only, so sda_save_v4 is unchanged. No dice beyond the 25% hit roll. */
var M157_TUNE={bossMul:0.5,allySlow:0.7,allyFast:1.5};
var M157_ALLY_SPD={little_timmy:"quick",uncle_ron:"slow"};
var M157_ALLY_NAME={quick:["Quick","Three moves every two turns. The extra one is only ever a step, never a second swing."],
 normal:["Normal","Keeps your pace. Your Second Wind is yours alone; they walk at their own speed."],
 slow:["Slow","Acts every other turn. Gets there eventually, with opinions about the route."]};
var M157_LINES={
 story:"Let Me Tell You a Story. It starts in 1987. They stop to listen. Nobody asked them to. {n} slowed for {t} turns.",
 storyNone:"He starts the story anyway. It is a good one. Nobody is within 3 tiles to be held hostage by it.",
 low:"Low and Slow. {foe} is now on a smoker schedule: half speed for {t} turns. You cannot rush brisket. You cannot rush this.",
 lowNone:"Low and Slow needs something right next to you. Patience is a virtue. So is a target.",
 delay:"Delay of Game. He calls a timeout nobody granted. {foe} runs at half speed for {t} turns.",
 delayNone:"Delay of Game needs a creature you can see within 4 tiles. The ref ignores the request.",
 bossHalf:" The boss only listens for half as long. Bosses never let you finish.",
 slowOff:"{foe} has heard enough. Back to full speed.",
 allySlow:"{name} slows down. Dial-Up Legs for {t} turns.",
 allyHaste:"{name} drinks it in one go. Second Wind for {t} turns. Your companion is now ahead of schedule.",
 allyCrash:"{name} crashes. Dial-Up Legs for {t} turns. Caffeine remains undefeated.",
 allyOff:"{name} is back to their usual speed."};
var CREATURE_RARITY_NAME={common:"Common",uncommon:"Uncommon",rare:"Rare",veryrare:"Very Rare"};
/* MOB-164 (2026-12-31, run A of 3; draft docs/MOB-164_boss_draft.txt): bosses take more thought. Rules in the MOB-164 block of js/game.js.
   BOSSES stats above follow the draft curve (HP 40+2f+0.015f^2, ATK 6+0.22f, DEF 2+0.1f; the draft's table values).
   band (by the boss's own floor): comp = share of Dad's damage a Composed boss takes; flu/fluT = the Flustered share and how many Dad turns it lasts.
   spots = bosses whose weak spot is built (run A: floors 10-30); only these are Composed. Second Half: floors halfFrom-halfTo, below 50% HP. */
var M164_TUNE={band:[{to:10,comp:1,flu:1.5,fluT:3},{to:30,comp:0.85,flu:1.5,fluT:3},{to:70,comp:0.75,flu:1.75,fluT:3},{to:100,comp:0.65,flu:2,fluT:2}],
 spots:["garage_entity","asst_manager","floor_manager","permit_inspector","tournament_director"],
 halfFrom:50,halfTo:90,halfAtk:1.15,halfCd:3,cordCd:10,cordStun:1,breakEvery:8,breakSit:2,breakNear:6,screwMin:2,screwMax:5,formQuiet:3,cabinets:2,walkies:2};
var M164_LINES={
 flu:"{n} is Flustered.",
 fluEnd:"{n} has regained composure. Composed again. It took a moment, and a deep breath through the nose.",
 half:"{n} is down to half and has decided to take this personally. (Second Half: hits harder, specials come faster.)",
 cord:"Somewhere inside was the emergency release cord. It has been found. The door rolls up with the sound of a decade ending. The Garage (As Entity) is Stunned. Nobody will believe this. You will tell them anyway.",
 cordWait:"The cord is still winding itself back up. The Garage is in no hurry. It has never been in a hurry. ({t} more turns)",
 cordDone:"You pull the cord out of habit. Nothing happens. The Garage is already open. It is always, in some sense, open.",
 cordT:"An Emergency Release Cord",
 cordB:"A red handle on a frayed cord, hanging from the door track. Every garage has one. Nobody has ever pulled one. Stand right next to it and walk into it to pull it.",
 cordBWait:" It is still winding back up ({t} more turns).",
 warn:"The Assistant Manager of Lumber checks his watch. Union rules. His break starts next turn, unless something happens to him first.",
 sit:"He sits down on a stack of pressure-treated lumber. It is his break. For two turns he is legally not here. Being seen on break has Flustered him.",
 noBreak:"He was not on break. He was never on break. He stands back up and says so, twice.",
 screws:"\"I'm just getting screws.\" The Floor Manager's face does something complicated. There is nothing to upsell to a man who knows what he came for. Neither of you will forget this.",
 screwsLate:"It is too late for \"I'm just getting screws.\" You are in the area now.",
 fizzle:"The form comes around the filing cabinet and finds nobody to hand it to. He is Out of Forms. He has never been Out of Forms. He needs a minute.",
 cabT:"A Filing Cabinet",
 cabB:"Four drawers. One is labeled PERMITS. The other three are labeled PERMITS (OLD). It is exactly tall enough to stand behind.",
 walkie:"The swing comes in from the corner. A walkie-talkie clatters to the floor. Field Six goes silent. Field Six was always silent.",
 cancel:"{n} reaches for the {s} and remembers it is no longer an option.",
 comp:"Composed: takes {p}% of your damage",
 fluTxt:"Flustered: takes {p}% for {t} more turn{s}",
 breakTxt:"On break for {t} more turn{s}",
 warnTxt:"Checking his watch",
 formsTxt:"Out of Forms for {t} more turn{s}",
 walkTxt:"Walkies left: {k} of 2",
 screwTxt:"Knows you are just getting screws",
 halfTxt:"Second Half",
 hints:{garage_entity:"Weakness: the emergency release cord, somewhere on the wall.",
  asst_manager:"Weakness: his break. Union rules. Let him take it.",
  floor_manager:"Weakness: \"I'm just getting screws.\" WAIT where he can see you, before anyone swings.",
  permit_inspector:"Weakness: a filing cabinet between you when the form comes.",
  tournament_director:"Weakness: hit him from a corner tile. The walkies are on his belt."}};
var M99_SIGHT_LINE="Something on this floor is rarely seen. He lowers his voice, which does not help.";
/* MOB-26: the Garage (As Entity) throws boxes (rules in the MOB-26 block of js/game.js). hp/dmg/ch/cd/min/max/cap are the numbers
   proposed in MOB-26: box 10 HP and no DEF, 2 damage, 1 boss turn in 4 when Dad is 2-5 tiles away and in sight, then 2 boss turns off,
   at most 6 boxes on the floor. {l} = label, {d} = damage, {c} = contents, {h}/{m} = box HP. */
var M26_BOX={hp:10,dmg:2,ch:0.25,cd:2,min:2,max:5,cap:6,name:"A Cardboard Box",
 labels:["MISC","XMAS LIGHTS (TANGLED)","CABLES - DO NOT THROW OUT","TAXES 2014-2019","GARAGE SALE (NEVER HELD)","PARTS - IMPORTANT","STUFF","MORE STUFF"],
 throwLn:"The Garage (As Entity) hurls a box labeled {l}. It is lighter than it looks and heavier than it should be.",
 landLn:"The box lands in front of you and stays there. This is how the Garage started.",
 burstLn:"The box bursts on the floor. Whatever was in it is now everywhere, which is where it was always going to end up.",
 hitLn:"You hit the box for {d}. It holds. Cardboard has never been this committed. ({h} HP left)",
 breakLn:"The box gives up. Inside: {c}. You leave it where it fell, which is how it got into the Garage in the first place.",
 contents:["one roller skate","forty feet of extension cord, knotted","a fondue set, never used","the instructions for a crib you no longer own","twelve lids and no containers","a single, perfect tennis ball"],
 kidLn:"The box gives up. Inside: a crayon drawing from when your kid was six. It says MY DAD CAN FIX ANYTHING. He cannot. He is still the dad in the drawing.",
 haltLn:"Auto-travel halted. There is a box in the way. There is always a box in the way.",
 look:"Thrown by the Garage. Labeled {l}. HP {h}/{m}, no DEF. Walk into it to hit it until it gives up. Until then nobody gets past it, the Garage included."};
/* MOB-27 (KBP 2026-11-09): puzzle floors (rules in the MOB-27 block of js/game.js). Each biome gets M27_PER_BIOME puzzle floors per run
   (KBP: at least 1, no more than 3), picked from the run seed among its ordinary floors (never Floor 1, vendor or boss floors); one is a
   bridge keeper and one a box puzzle. First pass: the keeper and the boxes; door and route puzzles are a later run.
   M27_WEAR: the basic colors each Dad is wearing in his sprite (KBP: the favorite-color answer is "something related to what the chosen dad
   character is wearing"). M27_BASIC: the only colors that count; anything else that names a color is a shade (KBP: steel blue, sky blue,
   teal, cyan are all just blue) and gets M27_TXT.shade, and is wrong. A wrong answer costs M27_HP_COST of max HP and never drops Dad below 1.
   {p} = the keeper's post, {l} = a box label, {c} = a color, {n} = a number. */
var M27_PER_BIOME=2,M27_HP_COST=0.10;
var M27_BASIC=["red","orange","yellow","green","blue","purple","pink","brown","black","white","gray"];
var M27_ALIAS={grey:"gray"};
var M27_SHADES={navy:"blue",teal:"blue",cyan:"blue",turquoise:"blue",aqua:"blue",azure:"blue",cobalt:"blue",indigo:"blue",cerulean:"blue",sapphire:"blue",periwinkle:"blue",denim:"blue",
 scarlet:"red",crimson:"red",maroon:"red",burgundy:"red",ruby:"red",cherry:"red",vermilion:"red",cardinal:"red",brick:"red",
 olive:"green",lime:"green",emerald:"green",jade:"green",mint:"green",sage:"green",chartreuse:"green",forest:"green",kelly:"green",hunter:"green",avocado:"green",
 gold:"yellow",golden:"yellow",lemon:"yellow",mustard:"yellow",canary:"yellow",amber:"yellow",butter:"yellow",
 tangerine:"orange",peach:"orange",apricot:"orange",coral:"orange",rust:"orange",pumpkin:"orange",salmon:"pink",
 violet:"purple",lavender:"purple",lilac:"purple",plum:"purple",mauve:"purple",magenta:"purple",amethyst:"purple",eggplant:"purple",grape:"purple",
 fuchsia:"pink",rose:"pink",blush:"pink",
 tan:"brown",beige:"brown",khaki:"brown",chocolate:"brown",coffee:"brown",mocha:"brown",taupe:"brown",bronze:"brown",chestnut:"brown",caramel:"brown",sepia:"brown",
 charcoal:"gray",silver:"gray",slate:"gray",ash:"gray",pewter:"gray",gunmetal:"gray",smoke:"gray",
 ivory:"white",cream:"white",eggshell:"white",offwhite:"white",pearl:"white",snow:"white",bone:"white",alabaster:"white",
 ebony:"black",jet:"black",onyx:"black",midnight:"black",obsidian:"black"};
var M27_WEAR={grill:["red","white"],diy:["orange","yellow","brown"],tech:["blue"],gym:["red","white"],tactical:["green","gray","black"],
 sports:["green","yellow","white"],yard:["green","yellow","brown","blue","orange"],gpaw:["brown","white","gray"]};
/* per biome (keyBiomeFor names): the keeper's post and the labels on that biome's boxes */
var M27_BIOME={"House":{p:"the Basement Stairs",l:["HOLIDAY DECOR","BABY CLOTHES (KEEP)","CORDS"]},
 "Lowe & Behold":{p:"Aisle Nine",l:["LUMBER (ALLEGEDLY)","RETURNS","ONE (1) DOORKNOB"]},
 "Park":{p:"the Footbridge",l:["LOST AND FOUND","CONES","PICNIC (EMERGENCY)"]},
 "Vastco":{p:"the Sample Table",l:["BULK PAPER TOWELS","36 JARS OF SALSA","PALLET (EMPTY)"]},
 "Soccer Complex":{p:"the Snack Shack",l:["PINNIES (DAMP)","ORANGE SLICES","TROPHIES (PARTICIPATION)"]},
 "School":{p:"the Hall Pass Desk",l:["GLITTER - DO NOT OPEN","SCIENCE FAIR","LOST MITTENS"]},
 "Family Restaurant":{p:"the Kids' Menu",l:["HIGH CHAIRS","CRAYONS (BROKEN)","BIRTHDAY HATS"]},
 "IDKEA":{p:"the Shortcut",l:["FLAT-PACK: BOX 1 OF 9","FLAT-PACK: BOX 6 OF 9","EXTRA SCREWS (NONE)"]},
 "Neighborhood":{p:"the Cul-de-sac",l:["YARD SALE: FREE","BORROWED TOOLS","SPRINKLER PARTS"]},
 "HOA":{p:"the Clubhouse Gate",l:["CONFISCATED FLAMINGOS","PERMITS (DENIED)","APPROVED BEIGE"]}};
var M27_Q2=[{q:"What is your quest?"},{q:"What is the air-speed velocity of an unladen swallow?",sw:1},{q:"What is the capital of the junk drawer?"},{q:"How long is the warranty on a riding mower?"},{q:"Where did you put the good scissors?"}];
var M27_TXT={
 introKeeper:"A sign is taped to the wall at eye level, which nobody's eye has ever been: <b>THE KEEPER OF {p} WILL ASK YOU QUESTIONS THREE. ANSWER THEM RIGHT AND A PRIZE IS YOURS. ANSWER WRONG AND HE WILL BE DISAPPOINTED IN YOU, WHICH YOU WILL FEEL IN YOUR KNEES.</b> It is signed \u201cManagement.\u201d Underneath, in pencil: \u201cHe is very particular about colors.\u201d",
 introBoxes:"A laminated notice hangs at the bottom of the stairs: <b>ALL BOXES ARE TO BE RETURNED TO THEIR MATS. A REWARD IS OFFERED. DO NOT LIFT WITH YOUR BACK.</b> \u2014 The Committee for Orderly Storage. In smaller print: \u201cBoxes are pushed, not pulled. If you wedge one in a corner, go upstairs and come back down. Someone will have put them back. It will not be you.\u201d",
 introOk:"He reads it twice.",
 logKeeper:"Somewhere on this floor, a man in a bathrobe is waiting to ask you questions. You can feel it in your knees already.",
 logBoxes:"Somewhere on this floor, boxes are not on their mats. You can feel it. Everyone can feel it.",
 who:"The Keeper of {p}",q1:"What is your name?",q3:"What is your favorite color?",
 again:"You again. He skips to the third question. He has a lot of people to get through.",
 a1:"He writes it down. He spells it wrong. He does not ask you to check.",
 a2:"\u201cClose enough,\u201d he says, about whatever you said.",
 swallow:"He opens his mouth. He closes it. \u201cI don't know that,\u201d he says, and is flung, with great dignity and no visible cause, into a gorge that is not there. A small package lands where he stood.",
 right:"\u201c{c}. Right.\u201d He nods once, steps aside, keeps stepping, and is gone. Where he stood: a small package, wrapped in the comics section.",
 wrong:"\u201c{c}?\u201d He looks at you. He looks, very pointedly, at your shirt. He looks back at you.",
 shade:"What the...That's a made up color.",
 none:"He waits for a color. That was not one. He has heard that one before, too.",
 empty:"You say nothing. He writes that down too. It was the wrong answer.",
 cost:"Something in your knees gives way slightly, as if cast into a small gorge. -{n} HP.",
 retry:"He is still there. He will still be there. Walk into him again when you know what you are wearing.",
 hush:"You decide not to answer. He lets you go. He is not going anywhere.",
 diag:"Boxes only go in straight lines. So did the Dad who packed them.",
 stuck:"The box will not budge. Something is on the other side of it, or the rug ends there. The rug always ends somewhere.",
 push:"You push the {l} box. It scrapes along the floor like it has somewhere to be.",
 mat:"The box settles onto a mat with a soft, satisfied thump.",
 solved:"The last box settles onto its mat. Somewhere a latch clicks. The bundle in the corner falls open. Somewhere, a kid who watched you shove boxes for ten minutes just learned that Dads do not quit.",
 halt:"Auto-travel halted. There is a box in the way. It belongs on a mat.",
 lookKeeper:"An old man in a bathrobe, standing very still, guarding {p}. He has three questions. The third one is about colors. Walk into him to answer. Wrong answers cost a little HP; walking away costs nothing.",
 lookBox:"A box labeled {l}. It belongs on a mat. Walk into it to push it one tile (straight lines only; it will not leave the rug in the middle of the room).",
 lookMat:"A worn welcome mat with the outline of a box drawn on it in marker.",
 lookPrize:"Something wrapped in a moving blanket and tied shut with twine. It opens when every box is on a mat."};
const BOSSES = [
  {
    id:"garage_entity", defeatMsg:"He enters the Garage. It does not feel like victory so much as the beginning of a much larger project.", name:"The Garage (As Entity)", floor:10,
    hp:62, atk:8, def:3, xp:60, gold:30, speed:1,
    sprite:SPR_B_GARAGE,
    flavor:"Not entered fully since 2019. It has become a biome. Somewhere inside is the emergency release cord. Somewhere inside is everything you have ever lost."
  },
  {
    id:"asst_manager", defeatMsg:"The clipboard is still laminated. He does not touch the clipboard.", name:"The Assistant Manager of Lumber", floor:15,
    hp:73, atk:9, def:4, xp:80, gold:45, speed:1,
    sprite:SPR_B_ASST_MANAGER,
    flavor:"Controls aisles 12 through 17. Has been assistant manager for eleven years. Was passed over for manager in 2018. Is aware. The clipboard is laminated. The clipboard has always been laminated. He has not been asked if you need help. He is going to ask anyway."
  },
  {
    id:"floor_manager", defeatMsg:"He bought screws. He bought additional items while in the area. He bought more things. He left quickly.", name:"The Floor Manager", floor:20,
    hp:86, atk:10, def:4, xp:100, gold:60, speed:1,
    sprite:SPR_B_FLOOR_MANAGER,
    flavor:"Greets you the moment you look lost. Offers help you cannot refuse and do not want. 'While we're back here...' Attack: Upsell Cascade. Weakness: saying 'I'm just getting screws' before engagement."
  },
  {
    id:"permit_inspector", defeatMsg:"The form is complete. He used his own pen. He came prepared. This is the first time in his life he came prepared.", name:"The Permit Inspector", floor:25,
    hp:99, atk:12, def:4, xp:130, gold:55, speed:1,
    sprite:SPR_B_PERMIT_INSPECTOR,
    flavor:"You do not have a permit for this. He has checked. The park requires a permit for groups of three or more. You are a group. He has the form. He has always had the form. The form has twelve pages. You will need a pen. He does not lend pens."
  },
  {
    id:"tournament_director", defeatMsg:"The bracket holds. Field six is secured. He does not celebrate near the bracket.", name:"The Tournament Director", floor:30,
    hp:114, atk:13, def:5, xp:200, gold:80, speed:1,
    sprite:SPR_B_TOURNAMENT_DIRECTOR,
    flavor:"Runs the brackets. Controls all six fields. Has denied your schedule conflict appeal. Denied your parking appeal. Denied your snack table location appeal. Has a walkie-talkie on each hip. Both are squawking. He hears only the bracket."
  },
  {
    id:"black_friday_formation", defeatMsg:"He got the TV. He does not remember why he wanted the TV. He has the TV.", name:"The Black Friday Formation", floor:40,
    hp:144, atk:15, def:6, xp:250, gold:100, speed:1,
    sprite:SPR_B_BLACK_FRIDAY,
    flavor:"Not a creature. A collective. A thermodynamic event. The doors opened at 5:00 AM and the Formation has not stopped moving since. It does not have a goal. It has momentum. The TV was the first casualty. You are the latest."
  },
  {
    id:"referee_final_whistle", defeatMsg:"The yellow card stands on his record. He has accepted this. He will not accept this.", name:"The Referee (Final Whistle)", floor:50,
    hp:178, atk:17, def:7, xp:300, gold:90, speed:1,
    sprite:SPR_B_REFEREE,
    flavor:"Has already decided. The yellow card was issued before the game began. Immovable. The rule he is citing exists. The rule has always existed. You have always been in violation of it. The whistle sounds when it wants to."
  },
  {
    id:"pta_president", defeatMsg:"The motion is tabled. He seconded it himself. He did not know he was doing that when he did it.", name:"The PTA President", floor:60,
    hp:214, atk:19, def:8, xp:350, gold:100, speed:1,
    sprite:SPR_B_PTA_PRESIDENT,
    flavor:"Has the floor. Has had the floor since 2019. Has a motion. The motion will be seconded by her. She will second it herself if necessary. The agenda is laminated. The agenda has been laminated since October. You are on the agenda."
  },
  {
    id:"birthday_party_deployment", defeatMsg:"The cake was wrong. The kids ate it anyway. Someone cried. It was fine. It was actually fine.", name:"The Birthday Party (Full Deployment)", floor:70,
    hp:254, atk:21, def:9, xp:400, gold:80, speed:1,
    sprite:SPR_B_BIRTHDAY_PARTY,
    flavor:"Twelve children. One table. No plan. The party started eleven minutes ago and someone has already cried. Someone who is not one of the twelve children has also cried. The cake is the wrong cake. There is no correct cake."
  },
  {
    id:"assembly_instructions_final", defeatMsg:"Step 17. Complete. He does not examine what he built too closely. The BILVAK stands. This is what matters.", name:"The Assembly Instructions, Final Form", floor:80,
    hp:296, atk:24, def:10, xp:450, gold:80, speed:1,
    sprite:SPR_B_ASSEMBLY_FINAL,
    flavor:"Step 17. You are here. The instructions have been waiting. The previous owner of this BILVAK also reached Step 17. He is not spoken of. Step 17 is not a step. Step 17 is a reckoning."
  },
  {
    id:"neighborhood_watch_captain", defeatMsg:"The binder has been updated. He is still in the binder. He will always be in the binder. He has made peace with the binder.", name:"The Neighborhood Watch Captain", floor:90,
    hp:342, atk:26, def:11, xp:500, gold:90, speed:1,
    sprite:SPR_B_NEIGHBORHOOD_WATCH,
    flavor:"Has been watching. Has always been watching. The flashlight was purchased for this purpose. The notebook was purchased for this purpose. The binder of documented incidents goes back to 2007. You are in the binder. You have always been in the binder."
  },
  {
    id:"hoa_president", defeatMsg:"He retrieves the Remote. It is warm. It has always been warm. He does not ask why.", name:"The HOA President", floor:100,
    hp:390, atk:28, def:12, xp:600, gold:200, speed:1,
    sprite:SPR_B_HOA_PRESIDENT,
    flavor:"She has been here since the development was built. She was here before the development was built. She approved the development. She wrote the covenants. She has been waiting for someone to reach Floor 100 since 2006 so she could enforce Section 47: No Heroes. You are the first. The Remote of Ultimate Authority is behind her. It has always been behind her."
  }
];

/* ===== ALLIES (found or activated during run; one active at a time) ===== */
const ALLIES = [
  {
    id:"chad", name:"Chad From Next Door",
    ability:{kind:"status",status:"atkup",turns:8,name:"Bro Hype",text:'Chad: "Bro. BRO. You\'ve got this." It should not work. It works. Pumped Up: +3 ATK for 8 turns.'},
    hp:24, maxhp:24, atk:5, def:2, carry:4,
    sprite:SPR_A_CHAD,
    intro:'"Sup. Need help? I\'m not doing anything." He was clearly doing something. He abandons it without explanation.',
    flavor:"Teenager. Swings hard. Takes hits philosophically. Occasionally says 'bro' during combat. This is unexpectedly encouraging.",
    defeatMsg:'Chad goes down mid-swing and stares at the ceiling. \'Bro,\' he says, philosophically, and then he\'s gone. You think he\'ll be okay. You\'re not totally sure.',
    quest:{type:"fetch",itemKind:"consumable",itemId:"beercan",summary:"find a beer",
      text:"Bro. I'll absolutely fight for you. But like — is there a beer around here somewhere? That's basically a blood oath at that point.",
      doneText:"Bro. You get it. Let's go ruin some drywall."}
  },
  {
    id:"karen_s", name:"Sharon (Next Door)",
    ability:{kind:"snack",amount:30,name:"Casserole Delivery",text:'Sharon produces a foil-covered casserole from somewhere on her person. "You need to eat." You eat it standing up. Hunger -30.'},
    hp:20, maxhp:20, atk:4, def:3, carry:4,
    sprite:SPR_A_KAREN,
    intro:'"I heard something going on over here." She appears with a casserole and what appears to be a socket wrench. The casserole is for later. The wrench is for now.',
    flavor:"Sharon from next door. She has raised three teenagers and attended every PTA meeting for eleven years. She is exactly as effective in combat as this implies.",
    defeatMsg:'Sharon steadies herself, pats your arm once, says \'I\'m going to go check on the casserole\' — and that\'s that. The casserole was never at risk. You feel this was always the plan.',
    quest:{type:"fetch",itemKind:"charm",itemId:"readers",summary:"find her readers",
      text:"I can't see a single thing without my readers and I am NOT fighting blind at my age. I set them down around here somewhere. Find them.",
      doneText:"Oh, thank heavens. Now I can see what I'm hitting. Let's go."}
  },
  {
    id:"uncle_ron", name:"Uncle Ron (From Florida)",
    ability:{kind:"status",status:"guard",turns:8,name:"Florida Stance",text:'Uncle Ron steps half in front of you. "In Florida we call this a Tuesday." Guard Stance: +2 DEF for 8 turns.'},
    hp:36, maxhp:36, atk:6, def:5, carry:4,
    sprite:SPR_A_UNCLE_RON,
    intro:'"I was in the area." He was in Florida. He drove sixteen hours. He does not explain this and you do not ask.',
    flavor:"Built like a retired linebacker and operates accordingly. Hits extremely hard. Complains continuously but not about the fighting, which he seems to find restorative.",
    defeatMsg:'Uncle Ron takes a knee, holds up one hand, and says \'I gotta head back.\' He drove sixteen hours to be here for four floors. He seems satisfied. He always was going to drive back.',
    quest:{type:"hunt",summary:"defeat the oversized threat",
      text:"I don't just fall in behind any fella who asks. Something bigger than usual is skulking around this floor. You handle that, I'll know you're serious.",
      doneText:"Now THAT'S what I'm talking about. Sixteen-hour drive, well spent. Let's move."}
  },
  {
    id:"little_timmy", name:"Little Timmy (Your Kid)",
    ability:{kind:"heal",pct:0.2,name:"Unscheduled Hug",text:'Little Timmy hugs your leg mid-dungeon. "You\'re the best dad." +{n} HP. Science cannot explain it. Science was not invited.'},
    hp:14, maxhp:14, atk:3, def:1, carry:2,
    sprite:SPR_A_LITTLE_TIMMY,
    intro:'"Dad, I want to help." He is eight. You take a moment. The moment passes. You accept the help.',
    flavor:"Recklessly brave in ways that imply a philosophical difference about risk. Surprisingly effective. Low center of gravity means he spots floor hazards before you do. You're going to have a talk about all of this after.",
    defeatMsg:'Timmy sits down abruptly, looks up at you, and says \'I\'m tired, Dad.\' There is a note in his voice — not defeat, just eight-year-old truth. \'You\'ve got this though.\' He believes this completely. It helps more than it should.',
    quest:{type:"fetch",itemKind:"consumable",itemId:"applejuice",summary:"find Timmy's juice box",
      text:"Dad, I WILL help. But I'm not doing it thirsty. I think I left my juice box around here somewhere.",
      doneText:"Got it! Okay. NOW I'm ready. This is the best day of my life probably."}
  },
  {
    id:"officer_doug", name:"Officer Doug (Off-Duty)",
    ability:{kind:"stun",turns:2,name:"Off-Duty Presence",text:'Officer Doug clears his throat. The {foe} stops to reconsider its choices. Stunned for 2 turns.'},
    hp:32, maxhp:32, atk:8, def:4, carry:6,
    sprite:SPR_A_OFFICER_DOUG,
    intro:'"Just passing through." The badge on his belt says otherwise. He does not address the badge.',
    flavor:"Massive. Technically off-duty. Has a presence that causes enemies to briefly reconsider their choices before proceeding anyway. Hits decisively. Files nothing.",
    defeatMsg:'Doug straightens up slowly, adjusts his badge, says \'I should get back to my route\' — and walks off in a direction that does not exist. He was, technically, off-duty the entire time. He will not file a report. He never does.',
    quest:{type:"hunt",summary:"defeat the elite threat",
      text:"I'm off-duty. That means I get to pick my calls. There's something on this floor bigger than the usual nuisance. Put it down and I'm yours.",
      doneText:"Textbook. Didn't even need to file paperwork on that one. Let's go."}
  }
];


/* ===== VENDORS (keyed by floor depth; appear every 10 floors) ===== */
const VENDORS={
  5:{name:"The Neighbor Who Happens to Have That",greet:"\"Oh yeah, I got one of those.\" He has seventeen. He will lend you one.",stock:["seltzer_can","water","gatorade","key","brick","pt_legs","steeltoe","manual","dadism_scroll","yanktube"]},
 15:{name:"The Lowe & Behold Returns Desk",greet:"\"Did you keep your receipt?\" Of course you didn't. He'll deal.",stock:["cherry_bomb","water","gatorade","pedialyte","casserole","key","steeltoe","pt_measure","pt_legs","brick","manual","receipt","goopgone","kit_ducttape","kit_fabricspray","vitality_caps","yanktube"]},
 25:{name:"The Park Concession Stand",greet:"\"We're cash only.\" You have a card. He produces a card reader from 2013. The signal is weak but his resolve is not.",stock:["seltzer_can","bottle_rocket","water","gatorade","casserole","key","pt_grip","pt_patience","manual","dadism_scroll","yanktube"]},
 30:{name:"The Estate Sale of a Man Who Had Everything",greet:"\"Everything must go.\" The man is not present. The man, it is implied, has moved on to a place with less garage. His charms and his hard-won wisdom remain, priced to clear.",fixed:["water","key","yanktube"],pick:7,pool:["toothpick","dogtags","signet","earbuds","lucky_coin","fortunecookie","keychain","fishing_lure","name_badge","suspenders","fistbump_band","measure_twice","lift_legs","count_ten","stay_hydrated","warm_up","read_room","firm_handshake","pace_yourself"]},
 35:{name:"The Vastco Membership Kiosk",greet:"\"Card, please.\" You flash a library card. He respects the hustle.",stock:["cherry_bomb","casserole","gatorade","rehab","key","chestpad","pt_patience","pt_grip","propane","receipt","dadism_scroll","kit_ducttape","kit_fabricspray","vitality_caps","yanktube"]},
 45:{name:"The Soccer Complex Snack Shack",greet:"\"We have orange slices.\" You need ammunition. He has orange slices and a truly extraordinary number of juice pouches.",stock:["seltzer_can","bottle_rocket","water","gatorade","pedialyte","casserole","key","pt_legs","brick","manual","dadism_scroll","yanktube"]},
 55:{name:"The School Lost and Found",greet:"\"If no one claims it by Friday, it's yours.\" It is Friday. Everything in here was left in 2018. Some of it is useful.",stock:["cherry_bomb","key","brick","pt_measure","steeltoe","casserole","rehab","manual","receipt","dadism_scroll","kit_fabricspray","yanktube"]},
 60:{name:"The Conference Center Vendor Hall",greet:"\"Free pens.\" There are no free pens. There is, however, a folding table of genuinely useful equipment and a man in a lanyard who has not eaten since the keynote. His stock changes by the hour; nobody knows who restocks it.",fixed:["water","gatorade","key","yanktube"],pick:8,pool:["casserole","pedialyte","rehab","brick","steeltoe","chestpad","propane","manual","receipt","goopgone","dadism_scroll","pt_grip","pt_legs","pt_measure","pt_patience","lanyard","visor","watchband"]},
 65:{name:"The Family Restaurant Manager",greet:"\"I can't do that, but I can do this.\" What he can do is unclear but the tray of bread he produces is undeniably real.",stock:["bottle_rocket","water","casserole","gatorade","pedialyte","key","pt_grip","pt_patience","manual","dadism_scroll","vitality_caps","yanktube"]},
 75:{name:"The IDKEA As-Is Section",greet:"\"No returns. No assembly instructions. No regrets.\" This last part is a lie.",stock:["cherry_bomb","key","brick","chestpad","steeltoe","pt_measure","pt_legs","propane","rehab","receipt","goopgone","dadism_scroll","kit_ducttape","kit_adapter","yanktube"]},
 85:{name:"The Neighborhood Garage Sale",greet:"\"Everything's a quarter.\" The item you need most is labeled $40. He will not negotiate. He has never negotiated. He will negotiate.",stock:["seltzer_can","bottle_rocket","water","gatorade","key","brick","casserole","pt_patience","steeltoe","pt_grip","manual","dadism_scroll","vitality_caps","yanktube"]},
 95:{name:"The HOA Emergency Dispensary",greet:"\"This is highly irregular.\" He opens a filing cabinet. Everything inside is laminated. Some of it heals. All of it is permitted under Section 22(b).",stock:["cherry_bomb","rehab","casserole","gatorade","pedialyte","chestpad","pt_measure","pt_legs","propane","key","manual","receipt","goopgone","dadism_scroll","kit_ducttape","kit_fabricspray","kit_adapter","vitality_caps","yanktube"]}
};

/* ===== CLASSES ===== */
const CLASSES=[
 {id:"grill",name:"The Grillmaster",hp:30,str:6,def:2,per:3,wis:4,moxie:6,craft:"food",
  dadisms:["char","standmeat","backinmyday","dad_sneeze"],
  blurb:"Controls fire, meat, and conversations nobody asked for. Sweating over a grill burns water fast.",
  backstory:"They said the Remote was lost. They said the thermostat could not be reclaimed. They said it over by the cooler, and The Grillmaster heard every word through the open patio door. He set down his tongs — the good ones, the ones with the bottle opener built in — and announced to a backyard of unbothered relatives that he would be descending into the suburbs themselves. Nobody looked up. He took this as a blessing. Medium-rare, he reminded them, waits for no man."},
 {id:"diy",name:"The DIY Dad",hp:32,str:5,def:3,per:3,wis:3,moxie:5,craft:"general",
  dadisms:["improv","goodenough","backinmyday","dad_sneeze"],
  blurb:"Weaponized confidence. Best at combining junk into worse junk. Steady metabolism, steady work.",
  backstory:"The DIY Dad watched a single video. It was eleven minutes long. He watched four of those minutes. This, he decided, was sufficient. The Remote of Ultimate Authority was, structurally speaking, just a project — and projects were his to start, expand catastrophically, and eventually abandon at ninety percent completion. He kissed his family goodbye, grabbed a roll of duct tape 'just in case,' and strode toward the basement stairs with the radiant, doomed optimism of a man who has never once read an instruction to its end."},
 {id:"tech",name:"The Tech Dad",hp:26,str:4,def:2,per:5,wis:5,moxie:7,craft:"tech",
  dadisms:["reboot","firmware","backinmyday","dad_sneeze"],
  blurb:"Forgets to eat. Forgets to drink. Has survived on forgotten granola bars and spite since 2014.",
  backstory:"The Tech Dad had, in fact, automated the thermostat years ago. He had an app. He had three apps. He had a spreadsheet documenting the apps. None of it survived the firmware update that took the Remote with it. Now the house ran at 81 degrees and his family looked to him with a faith he found both touching and statistically unearned. 'I'll just SSH into it,' he said, to a house with no SSH and no it. He grabbed a charging cable of indeterminate compatibility and descended, muttering about backups he had always meant to make."},
 {id:"gym",name:"The Gym Dad",hp:40,str:8,def:3,per:1,wis:1,moxie:4,craft:"none",
  dadisms:["onemore","preworkout","backinmyday","guard","dad_sneeze"],
  blurb:"Needs protein every 90 seconds. Already dehydrated. Has been since 2009.",
  backstory:"The Gym Dad did not fully understand what the Remote did. He understood that it was lost, that retrieving it was hard, and that hard things were his entire personality. He chalked his hands. There was no reason to chalk his hands. He chalked them anyway. 'I'll carry it out myself,' he said, flexing at a problem that could not be flexed at. He had brought a gallon jug of water and forgotten, completely, that food was also a thing the body required. He hit the stairs at a dead sprint. He would feel this tomorrow. He would feel everything tomorrow."},
 {id:"tactical",name:"The Tactical Dad",hp:30,str:6,def:4,per:5,wis:3,moxie:6,craft:"general",
  dadisms:["dadscan","flashlight","backinmyday","guard","dad_sneeze"],
  blurb:"Has packed snacks. Did not pack enough water. The plan did not account for this.",
  backstory:"The Tactical Dad had a plan. The plan had a binder. The binder had a laminated cover, tabs, and a contingency section he was extremely proud of. What the plan did not have was enough water, because the water section was on a page he had moved 'somewhere safe.' He performed a final gear check, announced it aloud to nobody, and double-checked a flashlight he had checked four times. The Remote, he had determined, was a logistics problem. Everything was a logistics problem. He descended at a measured pace, already slightly behind on hydration and entirely unaware of it."},
 {id:"sports",name:"The Sports Dad",hp:32,str:6,def:3,per:5,wis:3,moxie:6,craft:"food",
  dadisms:["sideline_yell","orange_slices","backinmyday","dad_sneeze"],
  blurb:"Coaches from the sideline at a volume the league has formally discussed. Reads the field, misreads the room. Tailgate logistics: flawless.",
  backstory:"The Sports Dad treated the loss of the Remote as he treated everything: as a game that could still be won if everybody would just LISTEN. He had a strategy. He had a louder strategy in reserve. He had a folding chair, a cooler, and opinions about officiating that no quest had requested. 'We got this,' he bellowed at a hallway, 'we just gotta want it more.' The hallway, like the under-tens he coached on Saturdays, did not appear to want it more. Undeterred, he laced up and descended, calling an audible at a staircase that had not asked for one."},
 {id:"yard",name:"The Yard Dad",hp:34,str:7,def:3,per:4,wis:2,moxie:5,craft:"general",
  dadisms:["mow_down","sprinkler","backinmyday","dad_sneeze"],
  blurb:"At war with the lawn, the weeds, and the neighbor's slightly greener grass. Diagonal stripes are not a choice. They are a calling.",
  backstory:"The Yard Dad was edging the walkway when the news reached him, and he did not stop edging, because the line was nearly perfect and a man does not abandon a nearly perfect line. The Remote was gone; the thermostat sat at 81; somewhere below, the suburbs themselves had swallowed it. He considered the depths the way he considered the neighbor's suspiciously greener lawn — as a personal affront requiring correction. He shut off the trimmer. Silence fell over the cul-de-sac. 'Fine,' he said, to the grass, to the weeds, to the abyss. He went in still wearing the gloves."},
 /* MOB-102 (KBP-approved 2026-12-07): the 8th Dad. Locked until any Dad Mode win (sda_unlocks_v1, js/game.js classLocked). Kept last so the other Dads keep their places. */
 {id:"gpaw",name:"The G-paw",hp:22,str:4,def:1,per:3,wis:7,moxie:10,craft:"general",unlock:"dad_mode",
  dadisms:["allfields","butterscotch","backinmyday","dad_sneeze"],
  blurb:"Has seen it all, twice. Patience of a saint, bones of a breadstick. Carries hard candy and a story for every occasion.",
  backstory:"The G-paw was asleep in the recliner when the Remote went missing, and he would like it on the record that he was resting his eyes. He has outlived three thermostats, two marriages' worth of in-laws, and every appliance the salesman swore would last forever. When he heard the youngsters had been beaten by the basement stairs, he did not say a word. He put on the cardigan. He put the butterscotch candies in the left pocket and the good handkerchief in the right. 'Back when this was all fields,' he told the hallway, 'we fetched our own Remotes.' The hallway had no answer. Nobody ever does. He took the stairs one at a time, both feet on every step, and he did not hurry, because he has never once needed to."}
];

/* ===== AFFIXES (silly buffs: help / hinder / nothing) ===== */
const AFFIXES=[
 {id:"confident",name:"of Misplaced Confidence",type:"help",mods:{atk:1},desc:"+1 ATK. It is not earned, but it counts.",flavor:"Studies show confidence wins 60% of fights. The other 40% are not discussed at dinner."},
 {id:"ergo",name:"Ergonomic",type:"help",mods:{atk:1},desc:"+1 ATK. The grip says so on the sticker.",fit:["grip"],flavor:"Molded to the average hand. No one has ever met the average hand."},
 {id:"reinforced",name:"Reinforced w/ Duct Tape",type:"help",mods:{def:2},desc:"+2 DEF. Holds the universe together.",flavor:"Silver, eternal, and load-bearing. Several marriages are held together the same way."},
 {id:"warranty",name:"Extended Warranty",type:"help",mods:{def:1},desc:"+1 DEF. For once in your life.",flavor:"Covers everything except the thing that will happen."},
 {id:"preowned",name:"Pre-Owned",type:"help",mods:{atk:1,def:1},desc:"+1 ATK, +1 DEF. Someone else's problem, now yours to enjoy.",flavor:"The previous owner wrote his initials in marker. They are not your initials. You are fine with this."},
 {id:"recalled",name:"Recalled",type:"hinder",mods:{atk:-1},desc:"-1 ATK. The lawsuit is still pending.",flavor:"A letter came. It is still on the counter, under the other letters."},
 {id:"batteries",name:"Batteries Not Included",type:"hinder",req:"powered",mods:{atk:-1},desc:"-1 ATK. You knew. You bought it anyway.",fit:["powered"],flavor:"The batteries are in the junk drawer. The junk drawer is in another dimension."},
 {id:"assembly",name:"Assembly Required",type:"hinder",mods:{def:-1},desc:"-1 DEF. Three pieces are left over. Probably unimportant.",fit:["screws"],flavor:"Step 4 shows a hand with six fingers. The hand is pointing at nothing."},
 {id:"stripped",name:"Stripped Screw",type:"hinder",mods:{def:-1},desc:"-1 DEF. Stripped. Eternal.",fit:["screws"],flavor:"Righty-tighty, lefty-loosey, both now meaningless."},
 {id:"dented",name:"Dented",type:"hinder",mods:{atk:-1,def:-1},desc:"-1 ATK, -1 DEF. It was like this when you found it.",fit:["metal"],flavor:"Character, he calls it. Insurance calls it something else."},
 {id:"cursed",name:"of the HOA",type:"hinder",mods:{atk:-2},desc:"-2 ATK. Technically violates several covenants.",flavor:"Approved in color 'Builder Beige' only. Your color was not Builder Beige."},
 {id:"counterfeit",name:"Counterfeit",type:"hinder",mods:{atk:-2,def:-1},desc:"-2 ATK, -1 DEF. Not from the manufacturer. You knew this in the parking lot.",flavor:"The logo is spelled with one fewer vowel. It performs accordingly."},
 {id:"expired",name:"Expired (Best Before 2019)",type:"hinder",mods:{def:-2},desc:"-2 DEF. It is not 2019. It has never been 2019 since 2019.",fit:["perish"],flavor:"Smells faintly of a garage that has given up."},
 {id:"flickering",name:"Flickering",type:"hinder",req:"powered",mods:{per:-1,def:-1},desc:"-1 PER, -1 DEF. Unstable. Unreliable. The description said 'vibrant.'",fit:["powered"],flavor:"Works if you hold it at this exact angle. Nobody else knows the angle."},
 {id:"wrongsize",name:"Wrong Size (Close Enough)",type:"hinder",mods:{atk:-1,per:-1},desc:"-1 ATK, -1 PER. You told yourself it would be fine. It is not fine.",fit:["worn"],flavor:"He measured once and cut never. The tag says XL. The tag is lying."},
 {id:"stripped2",name:"Stripped Beyond Salvation",type:"hinder",mods:{atk:-1,def:-2},desc:"-1 ATK, -2 DEF. The screw was a warning. You did not heed the warning.",fit:["screws"],flavor:"The screwdriver now spins freely, like a man at a wedding who has heard the DJ take requests."},
 {id:"warrantyvoid",name:"Warranty Voided",type:"hinder",req:"powered",mods:{atk:-1,wis:-1},desc:"-1 ATK, -1 Dadism power. You opened the casing. That was the end of the warranty and also of a small piece of your dignity.",fit:["powered"],flavor:"The sticker said DO NOT REMOVE. The sticker was right about many things."},
 {id:"fine",name:"Fine, I Guess",type:"nothing",mods:{},desc:"Does nothing. Perfectly adequate. A metaphor.",flavor:"Neither helps nor hurts. The beige of mods."},
 {id:"reviewed",name:"4-Star Rated",type:"nothing",mods:{},desc:"One reviewer called it 'adequate.' They were right.",flavor:"The one-star review just says 'Why.' Nobody has answered him."},
 {id:"generic",name:"Store Brand",type:"nothing",mods:{},desc:"Same thing as the name brand. He insists otherwise.",flavor:"Same factory, different box, eleven cents cheaper. Victory."},
 {id:"contractor",name:"Contractor Grade",type:"help",mods:{atk:1,def:1},desc:"+1 ATK, +1 DEF. Costs forty percent more for reasons no one can articulate. Worth it, allegedly.",fit:["workgear"],flavor:"Comes with a truck-bed scratch and the faint smell of a 6 a.m. job site."},
 {id:"newinbox",name:"New In Box",type:"help",mods:{def:1,per:1},desc:"+1 DEF, +1 PER. Still has the twist-ties. He will keep the box. He will keep all the boxes.",flavor:"The box is in the attic now, with the other boxes, in case anything ever needs to be returned in 2041."},
 {id:"asseenontv",name:"As Seen On TV",type:"help",mods:{atk:2},desc:"+2 ATK. But wait — there is no second one, the shipping consumed the savings, and it works exactly as advertised, which is alarming.",flavor:"Operators were standing by. They are still standing by. Someone should check on them."},
 {id:"clearance",name:"Final Clearance",type:"hinder",mods:{def:-1,per:-1},desc:"-1 DEF, -1 PER. All sales final. The endcap claimed it. He could not resist the endcap.",flavor:"Marked down four times. Each sticker was a cry for help."},
 {id:"openbox",name:"Open Box (Some Wear)",type:"hinder",mods:{atk:-1},desc:"-1 ATK. Someone returned it for a reason they did not write down. The reason reveals itself in combat.",flavor:"The box was opened. The something wore. Both facts are true."},
 {id:"insoles",name:"with Orthopedic Insoles",type:"help",mods:{},fit:["feet"],desc:"Quiet: Dad's noises (knee cracks, swings, the cooler lid) carry 2 tiles less. Footwear only. MOB-144.",flavor:"Gel, arch support and a faint smell of the pharmacy aisle. He walks like a man with nothing to prove. The floor agrees."},
 /* MOB-148 run B (2026-12-26): speed mods. Legs = trousers and shorts; feet = footwear (tags from gearTags in js/game.js) */
 {id:"buffering",name:"of the Buffering Wheel",type:"hinder",mods:{},fit:["legs","feet"],desc:"Cursed: Dial-Up Legs (Dad moves at 7 instead of 10) for as long as it is worn. Legs and footwear only. MOB-148.",flavor:"A small wheel spins where his knees should be. Nobody knows what it is loading. It will be ready in a moment. It has been a moment for some time."},
 {id:"freshlaces",name:"of Fresh Laces",type:"help",mods:{},fit:["feet"],desc:"Dad moves at 12 instead of 10 while worn, so ordinary creatures skip about one turn in six. Footwear only. MOB-148.",flavor:"Double-knotted at the kitchen table. He has not felt this aerodynamic since the 1996 company picnic."},
 /* MOB-159 (KBP 2026-12-26): wear mods. wear = multiplier on the condition a weapon or armor piece loses per hit (js/game.js m159Mul).
    Tags: "wears" = every weapon and every armor piece that gives DEF; "wearmetal" = those that are also mostly metal (rarer). */
 {id:"builttolast",name:"Built to Last",type:"help",mods:{},wear:0.5,fit:["wears"],desc:"Wears at half the usual rate. Weapons and armor only. MOB-159.",flavor:"Made back when things were made. He says this about everything. This time he is right."},
 {id:"overeng",name:"Over-Engineered",type:"help",mods:{},wear:0.25,fit:["wearmetal"],desc:"Wears at a quarter of the usual rate. Mostly-metal weapons and armor only. MOB-159.",flavor:"Rated for loads it will never see, by an engineer who has since retired to a boat. It will be handed down. Possibly as a doorstop."},
 {id:"obsolete",name:"of Planned Obsolescence",type:"hinder",mods:{},wear:2,fit:["wears"],desc:"Cursed: wears at double the usual rate. Weapons and armor only. MOB-159.",flavor:"Designed to last exactly one day past the warranty. The engineers threw a party. He was not invited."},
 {id:"assemblyagain",name:"Some Assembly Required (Again)",type:"hinder",mods:{},wear:1.5,fit:["wears"],desc:"Cursed: wears at 1.5 times the usual rate. It keeps coming apart. Weapons and armor only. MOB-159.",flavor:"He put it together on Saturday. It took itself apart on Sunday. The leftover screws have started a family."},
 {id:"asis",name:"Sold As-Is",type:"nothing",mods:{},desc:"Does nothing, but with finality. No returns, no refunds, no opinions. A purchase and a philosophy.",flavor:"You are a lot like this item, and you are doing great. Keep going, Dad."}
];

/* MOB-52 (2026-11-20): which mods can land on which gear. AFFIXES[].fit lists the tags a mod needs (none = fits anything);
   GEAR_TAGS gives each gear id its hand-set tags. Kind-based tags need no entry: every weapon is "workgear" and "grip",
   every armor piece and charm is "worn", the work and dishwashing gloves are "grip", and a template's powered:true adds
   "powered". See gearTags()/affixFits() in js/game.js. */
const GEAR_TAGS={
 spatula:["metal"],plunger:["perish"],rake:["screws"],caulkgun:["metal"],blowtorch:["metal","screws","powered"],flamespat:["metal","screws","powered"],
 leafblower:["screws","powered"],tapemeasure:["metal","screws"],ratchet:["metal"],pressurewand:["metal","screws","powered"],orbital_sander:["screws","powered"],
 extensioncord:["perish"],ladder:["metal","screws"],orbitaledger:["metal","screws"],hexhammer:["metal"],ptoreaper:["metal","screws","powered"],
 justincase:["metal","screws"],shopvac:["screws","powered"],pizzacutter:["metal","screws"],snowshovel:["metal","screws"],tikitorch:["metal","powered"],
 gardenhose:["perish"],crowbar:["metal"],
 flyswatter:["perish"],newspaper:["perish"],poolnoodle:["perish"],grilltongs:["metal"],woodenspoon:["perish"],halfflashlight:["metal","screws"],decoyremote:["screws"],icescraper:["perish"],clawhammer:["metal"],
 firepoker:["metal"],golfclub:["metal"],picklepaddle:["perish"],cordlessdrill:["metal","screws"],hedgetrimmer:["metal","screws"],polesaw:["metal","screws"],nailgun:["metal","screws"],sledgehammer:["metal"],
 postholedigger:["metal","screws"],weedwhacker:["screws"],turkeyfryer:["metal"],mowerblade:["metal"],grillbrush:["metal"],allenwrench:["metal"],rototiller:["metal","screws"],thermowand:["screws"],
 hardhat:["workgear"],glovework:["workgear"],pt_measure:["metal","screws","workgear"],pt_grip:["perish"],steelboot:["metal","workgear"],steeltoe:["metal","workgear"],
 sunglasses:["screws"],earprotection:["workgear"],highvis:["workgear"],apron:["workgear"],kneebrace:["perish"],sweatpants:["perish"],sandals:["perish"],
 flipflops:["perish"],worklaces:["workgear"],rubbergloves:["perish"],utility_belt:["metal","workgear"],knee_sleeves:["perish"],safety_glasses:["screws","workgear"],
 elbowpads:["workgear","perish"],overalls:["metal","workgear"],crocs:["perish"],poncho:["perish"],
 buckethat:["perish"],headlamp:["screws","powered"],bikehelmet:["screws"],golfpolo:["perish"],huntingvest:["perish"],wristbands:["perish"],ovenmitts:["perish"],
 fittracker:["powered"],weldgloves:["workgear"],pitsleeves:["perish"],swimtrunks:["perish"],zipoffpants:["perish"],bibsnow:["perish"],mowsneakers:["perish"],waders:["perish"],goldinsoles:["perish"],
 weddingring:["metal"],classring:["metal"],keychain:["metal"],lucky_coin:["metal"],fishing_lure:["metal"],dogtags:["metal"],signet:["metal"],
 readers:["metal","screws"],visor:["perish"],fortunecookie:["perish"],fistbump_band:["perish"],suspenders:["metal"],
 watchband:["powered"],studfinder_charm:["powered"],earbuds:["powered"]
};
const GEAR_GRIP_IDS=["glovework","rubbergloves"];
/* Words for the mod card ("Turns up on: ..."). */
const GEAR_TAG_WORDS={screws:"things held together with screws, bolts or hinges",metal:"mostly-metal things that can dent",perish:"rubber, foam, elastic or food (things that go off with age)",workgear:"job-site gear (every weapon counts)",powered:"anything with a battery, cord or fuel",grip:"things you grip: every weapon, plus work and dishwashing gloves",worn:"anything worn: armor and charms"};

/* ===== WEAPONS ===== */
const WEAPONS=[
 {id:"spatula",dropTier:"common",name:"Spatula",atk:4,sprite:SPR_WPN_SPATULA,desc:"Standard issue. Heavy-duty. Has flipped ten thousand burgers and one regret."},
 {id:"plunger",dropTier:"common",name:"Plunger",atk:5,sprite:SPR_WPN_PLUNGER,desc:"The hero Dad always needed. The hero he never acknowledged."},
 {id:"rake",dropTier:"common",name:"Leaf Rake",atk:4,sprite:SPR_WPN_RAKE,desc:"Technically seasonal. Violence is not."},
 {id:"caulkgun",dropTier:"common",name:"Caulk Gun",atk:5,sprite:SPR_WPN_CAULKGUN,desc:"Point at enemy. Express opinions firmly."},
 {id:"blowtorch",dropTier:"rare",powered:true,name:"Mini Blowtorch",atk:7,sprite:SPR_WPN_BLOWTORCH,reqLevel:3,reqStat:{per:3},desc:"For the creme brulee. And now this."},
 {id:"broomhandle",dropTier:"common",name:"Broom Handle",atk:4,sprite:SPR_WPN_BROOMHANDLE,desc:"The broom part is gone. The handle remains. The handle is enough."},
 {id:"flamespat",dropTier:"rare",powered:true,name:"The Flame Spatula",atk:9,sprite:SPR_WPN_FLAMESPAT,reqLevel:5,reqStat:{per:4},desc:"OSHA has questions. The burgers do not."},
 {id:"brick",dropTier:"common",name:"Half a Brick",atk:5,sprite:SPR_WPN_BRICK,throw:{dmg:6},desc:"Found in the yard. Origin unknown. Purposes: many."},
 // --- Standard additions (drops 11–17) ---
 {reqLevel:3,id:"leafblower",dropTier:"uncommon",powered:true,name:"The Leafblight Devastator",atk:6,reach:2,sprite:SPR_WPN_LEAFBLOWER,desc:"An ancient wind-cannon said to strip entire kingdoms of loose paperwork and decorative mulch. Wielded annually during the Season of Fallen Oaks."},
 {id:"tapemeasure",dropTier:"common",name:"Grondar's Measure of Reckoning",atk:4,reach:3,sprite:SPR_WPN_TAPEMEASURE,throw:{dmg:5,range:3},desc:"A cursed tape measure that extends infinitely until reality itself is found to be 'just a quarter-inch off.'"},
 {id:"ratchet",dropTier:"uncommon",name:"The Socketweaver's Doomchain",atk:6,reach:1,sprite:SPR_WPN_RATCHET,reqLevel:4,throw:{dmg:7,range:5},desc:"A legendary ratchet capable of summoning exactly the socket size you don't have. Entire civilizations have collapsed searching for the missing 10mm."},
 {id:"pressurewand",dropTier:"uncommon",powered:true,name:"The Pressure Wand of Aquatic Judgment",atk:5,reach:3,sprite:SPR_WPN_PRESSUREWAND,throw:{dmg:4,range:4},desc:"A hydrokinetic staff that reveals the true color of all surfaces and accidentally strips paint from neighboring dimensions."},
 {id:"orbital_sander",dropTier:"uncommon",powered:true,name:"Orbital Sander of Reckoning",atk:6,sprite:SPR_WPN_SANDER,reqLevel:4,desc:"Spins at 12,000 RPM. Intended for drywall. The enemy counts as drywall now."},
 {id:"extensioncord",dropTier:"uncommon",name:"The Extension Cord of Endless Horizons",atk:4,reach:4,sprite:SPR_WPN_EXTENSIONCORD,throw:{dmg:3,range:6},desc:"A serpentine cable-beast stretching across battlefields, driveways, and occasionally international borders."},
 {reqLevel:5,reqStat:{str:7},id:"ladder",dropTier:"rare",name:"The Ladder of Ascendant Peril",atk:8,reach:2,sprite:SPR_WPN_LADDER,desc:"A towering relic whose wielders gain temporary flight, followed by immediate wisdom regarding gravity."},
 // --- Legendary weapons (rare drops; baseRarity forces Legendary tier) ---
 {reqLevel:5,reqStat:{per:6},id:"orbitaledger",dropTier:"veryrare",name:"The Orbital Edger of Property-Line Wars",atk:10,reach:2,baseRarity:"Legendary",sprite:SPR_WPN_ORBITALEDGER,throw:{dmg:8,range:4},desc:"Said to carve trenches so precise they have started blood feuds lasting generations."},
 {reqLevel:6,reqStat:{str:9},id:"hexhammer",dropTier:"veryrare",name:"The Hexhammer of Weekend Intentions",atk:11,reach:1,baseRarity:"Legendary",sprite:SPR_WPN_HEXHAMMER,throw:{dmg:9,range:3},desc:"Every strike repairs one thing and reveals three new projects."},
 {reqLevel:10,reqStat:{str:11},id:"ptoreaper",dropTier:"veryrare",powered:true,name:"The Great PTO Reaper",atk:14,reach:1,baseRarity:"Legendary",sprite:SPR_WPN_PTOREAPER,desc:"A chainsaw of mythic power whose roar awakens ancient spirits and prompts neighbors to inspect trees they weren't worried about five minutes earlier."},
 {reqLevel:10,reqStat:{wis:6},id:"justincase",dropTier:"veryrare",name:"The Justin Case Bucket of Miscellaneous Screws",atk:4,reach:1,baseRarity:"Legendary",sprite:SPR_WPN_JUSTINCASE,throw:{dmg:10,range:7},desc:"Contains every fastener required to save the realm except the one currently needed."},
 // ── NIGHTLY ADDITIONS N5 (2026-06-18) ──
 {id:"shopvac",dropTier:"uncommon",powered:true,name:"The Shop-Vac of Infinite Suction",atk:6,reach:2,sprite:SPR_WPN_SHOPVAC,throw:{dmg:5,range:3},desc:"A roaring drum-beast that inhales sawdust, loose screws, and the occasional sock. Filter status: unknown for years."},
 {id:"pizzacutter",dropTier:"common",name:"The Pizza Cutter of a Thousand Slices",atk:5,sprite:SPR_WPN_PIZZACUTTER,desc:"A wheeled blade forged for Friday nights. Cuts crust, cardboard, and ambition in perfectly uneven portions."},
 {id:"snowshovel",dropTier:"uncommon",name:"The Snow Shovel of Seasonal Vengeance",atk:6,reach:2,sprite:SPR_WPN_SNOWSHOVEL,desc:"Lives in the garage eleven months a year, dreaming of the twelfth. The driveway remembers. So does his back."},
 {reqLevel:4,reqStat:{per:4},id:"tikitorch",dropTier:"rare",powered:true,name:"The Backyard Tiki Torch of Ambient Menace",atk:7,reach:2,sprite:SPR_WPN_TIKITORCH,desc:"Citronella-scented and faintly threatening. Keeps mosquitoes, raccoons, and party guests at a respectful distance."},
 {id:"gardenhose",dropTier:"common",name:"The Garden Hose of Unspooling Doom",atk:4,reach:4,sprite:SPR_WPN_GARDENHOSE,throw:{dmg:3,range:5},desc:"A serpent that kinks at the precise moment of maximum need. Never rewinds correctly. Vengeance comes in PSI."},
 {reqLevel:5,reqStat:{str:7},id:"crowbar",dropTier:"rare",name:"The Pry Bar of Last Resort",atk:8,reach:1,sprite:SPR_WPN_PRYBAR,throw:{dmg:7,range:3},desc:"When persuasion fails and the WG-40 is empty, the realm turns to leverage. Leverage does not negotiate."},
  // --- MOB-100 (2026-12-01): 25 new weapons; dropTier common|uncommon|rare|veryrare weights the floor drop (DROP_TIER_MUL, js/game.js) ---
  {id:"flyswatter",dropTier:"common",name:"Fly Swatter of Summary Judgment",atk:4,sprite:SPR_WPN_FLYSWATTER,desc:"No trial. No appeal. The fly had it coming, and so, apparently, does everything else."},
  {id:"newspaper",dropTier:"common",name:"Rolled-Up Newspaper, Yesterday's",atk:4,sprite:SPR_WPN_NEWSPAPER,desc:"The news was bad. The impact is worse. He still has not read the sports section."},
  {id:"poolnoodle",dropTier:"common",name:"Pool Noodle, Foam, Defeated",atk:3,reach:2,sprite:SPR_WPN_POOLNOODLE,desc:"It gave everything to three summers of cannonballs. It has nothing left but reach."},
  {id:"grilltongs",dropTier:"common",name:"Grill Tongs, the Good Ones",atk:5,sprite:SPR_WPN_GRILLTONGS,desc:"Clacked twice before every swing, by tradition. Nobody else is allowed to use them. Nobody else has asked."},
  {id:"woodenspoon",dropTier:"common",name:"Wooden Spoon of Final Warnings",atk:4,sprite:SPR_WPN_WOODENSPOON,desc:"Has ended more arguments than any treaty. It has never once been used to stir anything."},
  {id:"halfflashlight",dropTier:"common",name:"Half-Charged Flashlight",atk:4,sprite:SPR_WPN_HALFFLASHLIGHT,desc:"Heavy enough to swing, dim enough to need to. The spare batteries are in the junk drawer. Which junk drawer remains an open question."},
  {id:"decoyremote",dropTier:"common",name:"The Decoy Remote, Guest Room",atk:4,sprite:SPR_WPN_DECOYREMOTE,desc:"Controls nothing. Dad holds it with total authority anyway. The real Remote remains at large."},
  {id:"icescraper",dropTier:"common",name:"Ice Scraper of Windshield Grievance",atk:4,sprite:SPR_WPN_ICESCRAPER,desc:"Forged in the dark of a January morning, ten minutes late. It remembers every frost."},
  {id:"clawhammer",dropTier:"common",name:"Claw Hammer, Borrowed in 2017",atk:5,sprite:SPR_WPN_CLAWHAMMER,desc:"The neighbor has stopped asking. Dad has stopped making eye contact. The hammer has chosen a side."},
  {reqLevel:3,id:"firepoker",dropTier:"uncommon",name:"Fireplace Poker of Hearthside Authority",atk:6,sprite:SPR_WPN_FIREPOKER,desc:"Only one person in the house may touch the fire. This is how everyone knows who."},
  {reqLevel:3,id:"golfclub",dropTier:"uncommon",name:"Golf Club, 7-Iron, Off the Garage Wall",atk:6,sprite:SPR_WPN_GOLFCLUB,desc:"Hung on the pegboard since the one round in 2009. Its swing is perfect. His was not."},
  {reqLevel:2,id:"picklepaddle",dropTier:"uncommon",name:"Pickleball Paddle of the Tuesday League",atk:5,sprite:SPR_WPN_PICKLEPADDLE,desc:"He took up the sport for the low impact. The league took it up as a blood feud."},
  {reqLevel:3,reqStat:{per:3},id:"cordlessdrill",dropTier:"uncommon",powered:true,name:"Cordless Drill, One Battery, 12%",atk:6,sprite:SPR_WPN_CORDLESSDRILL,desc:"The other battery has been on the charger since spring. This one has exactly one more hole in it. Choose wisely."},
  {reqLevel:4,id:"hedgetrimmer",dropTier:"uncommon",powered:true,name:"Hedge Trimmer of Suburban Topiary",atk:7,sprite:SPR_WPN_HEDGETRIMMER,desc:"Turns shrubs into cubes, and cubes into slightly smaller, lopsided cubes. The neighbors have noticed. They always notice."},
  {reqLevel:4,reqStat:{str:6},id:"polesaw",dropTier:"uncommon",name:"Telescoping Pole Saw That Rarely Telescopes",atk:6,reach:3,sprite:SPR_WPN_POLESAW,desc:"It extends once a year, on its own schedule. Today it is extended. Do not ask it to retract."},
  {reqLevel:4,reqStat:{per:4},id:"nailgun",dropTier:"uncommon",powered:true,name:"Nail Gun, Safety Disengaged by Accident",atk:6,reach:3,sprite:SPR_WPN_NAILGUN,desc:"The safety was on when he bought it. The receipt says so. Nothing else does."},
  {reqLevel:6,reqStat:{str:9},id:"sledgehammer",dropTier:"rare",name:"Sledgehammer of Demolition Day",atk:10,sprite:SPR_WPN_SLEDGEHAMMER,desc:"The wall was not load-bearing. He checked. He mostly checked."},
  {reqLevel:6,reqStat:{str:8},id:"postholedigger",dropTier:"rare",name:"Post-Hole Digger of Fence Ambitions",atk:9,sprite:SPR_WPN_POSTHOLEDIGGER,desc:"Dug one hole for a fence that was going to be done by Labor Day. It is a very good hole."},
  {reqLevel:5,reqStat:{per:4},id:"weedwhacker",dropTier:"rare",powered:true,name:"Weed Whacker of the Fence Line",atk:8,reach:2,sprite:SPR_WPN_WEEDWHACKER,desc:"Pull the cord nine times. Adjust the choke. Pull it nine more. After that, nothing on the fence line is safe."},
  {reqLevel:5,reqStat:{per:5},id:"turkeyfryer",dropTier:"rare",name:"The Turkey Fryer Basket of Thanksgiving Hubris",atk:8,sprite:SPR_WPN_TURKEYFRYER,desc:"The fire department has a file. The turkey was, by every account, delicious."},
  {reqLevel:7,reqStat:{str:9},id:"mowerblade",dropTier:"rare",name:"Mower Blade, Detached, Unwisely",atk:9,sprite:SPR_WPN_MOWERBLADE,desc:"Came off for a routine sharpening. Has not gone back on. Should not, strictly speaking, be held like this."},
  {reqLevel:8,reqStat:{per:6},id:"grillbrush",dropTier:"veryrare",name:"The Grill Brush of the First Cookout",atk:11,baseRarity:"Legendary",sprite:SPR_WPN_GRILLBRUSH,desc:"It cleaned the grates the night he first fed the whole block. Nobody remembers the burgers. Everybody remembers he was there, flipping and smiling. That was the point."},
  {reqLevel:9,reqStat:{wis:7},id:"allenwrench",dropTier:"veryrare",name:"The Correct Allen Wrench",atk:12,baseRarity:"Legendary",sprite:SPR_WPN_ALLENWRENCH,desc:"It fits everything. It has never fit anything before. Scholars believe it was in the bag of parts all along."},
  {reqLevel:11,reqStat:{str:11},id:"rototiller",dropTier:"veryrare",powered:true,name:"The Rototiller of Spring Ambition",atk:13,baseRarity:"Legendary",sprite:SPR_WPN_ROTOTILLER,desc:"Turned the whole backyard for a garden that grew one zucchini. It was a magnificent zucchini."},
  {reqLevel:10,reqStat:{wis:8},id:"thermowand",dropTier:"veryrare",name:"The Wand of Sixty-Eight Degrees",atk:11,reach:3,baseRarity:"Legendary",sprite:SPR_WPN_THERMOWAND,desc:"The thermostat is not to be touched. This is not touching the thermostat. This is the thermostat touching you."}
];
/* MOB-146 (KBP 2026-12-15): weapon wear by lore. A landed hit takes 1 condition point x this rate (missing = 1, Normal).
   0.5 = Sturdy (cast iron, steel, bricks); 2 = Flimsy (foam, plastic, paper). Crafted weapons go by their own id. */
const M146_WEAR={brick:0.5,crowbar:0.5,hexhammer:0.5,sledgehammer:0.5,postholedigger:0.5,mowerblade:0.5,clawhammer:0.5,firepoker:0.5,ratchet:0.5,allenwrench:0.5,turkeyfryer:0.5,golfclub:0.5,justincase:0.5,luckymace:0.5,luck_mace:0.5,
 poolnoodle:2,newspaper:2,flyswatter:2,decoyremote:2,icescraper:2};
/* MOB-153 (run B of MOB-146): armor wear by lore. A creature hit that lands takes 1 condition point x this rate from every equipped
   armor piece that gives DEF (missing = 1, Normal). 0.5 = Sturdy (hard shells, steel, leather); 2 = Flimsy (plastic, nylon, foam). */
const M153_ARMOR_WEAR={hardhat:0.5,chestpad:0.5,steelboot:0.5,steeltoe:0.5,worklaces:0.5,bikehelmet:0.5,weldgloves:0.5,elbowpads:0.5,pitsleeves:0.5,
 poncho:2,flipflops:2,windbreaker:2,rubbergloves:2,swimtrunks:2,crocs:2};
/* MOB-153: metal weapons. They wear double while Dad stands in water or is Soaked, unless Squeak-B-Gone Spray was used on this floor. */
const M153_METAL=["crowbar","hexhammer","sledgehammer","postholedigger","mowerblade","clawhammer","firepoker","ratchet","allenwrench","turkeyfryer","golfclub",
 "justincase","luckymace","luck_mace","spatula","flamespat","blowtorch","grilltongs","grillbrush","pizzacutter","tapemeasure","nailgun","hedgetrimmer","polesaw",
 "ptoreaper","rototiller","orbitaledger","thermowand"];
/* MOB-153: every vendor with a stock list also sells Squeak-B-Gone Spray (vendor-only, so the loot pool and seeded floors are unchanged). */
for(const _k153 in VENDORS){const _v153=VENDORS[_k153];if(_v153&&Array.isArray(_v153.stock)&&_v153.stock.indexOf("squeakspray")<0)_v153.stock.push("squeakspray");}
/* MOB-158 (KBP 2026-12-26): the Half-Full Propane Tank goes into a lot of recipes but turns up rarely, so every store now keeps it in stock
   (it was only at Vastco, IDKEA and the HOA). Appended after the existing list, so nothing else on a shelf moves; stores that pick from a pool
   get it as a fixed item. Floor drops are unchanged (Seeded and Daily floors stay the same). */
for(const _k158 in VENDORS){const _v158=VENDORS[_k158];if(!_v158)continue;if(Array.isArray(_v158.stock)){if(_v158.stock.indexOf("propane")<0)_v158.stock.push("propane");}else if(Array.isArray(_v158.fixed)&&_v158.fixed.indexOf("propane")<0)_v158.fixed.push("propane");}/* a pool that can also draw it shows it once (buildFloor) */

/* ===== ARMOR (slots: head/torso/arms/legs/feet) ===== */
const ARMORS=[
 {id:"hardhat",dropTier:"uncommon",name:"Construction Hard Hat",slot:"head",def:2,desc:"Borrowed from a job site in 2003.",sprite:SPR_A_HARDHAT},
 {id:"baseballcap",dropTier:"common",name:"Dad Cap",slot:"head",per:1,desc:"Faded logo. High perception bonus from years of suspicious squinting.",sprite:SPR_A_DADCAP},
 {id:"chestpad",dropTier:"rare",name:"Chest Pad (Catcher's)",slot:"torso",def:3,desc:"From youth baseball. Still fits. Barely.",sprite:SPR_A_CHESTPAD},
 {id:"fleece",dropTier:"common",name:"Fleece Vest",slot:"torso",def:1,wis:1,desc:"+1 DEF, +1 Dadism power. Multiple pockets. One function.",sprite:SPR_A_FLEECE},
 {id:"glovework",dropTier:"common",name:"Work Gloves",slot:"arms",def:1,atk:1,desc:"Grip improved. Knuckles protected. Confidence irrelevant.",sprite:SPR_A_WORKGLOVES},
 {id:"pt_measure",dropTier:"rare",name:"Tape Measure (Belt Clip)",slot:"arms",per:1,desc:"+1 PER. Always visible. Never used correctly.",sprite:SPR_A_TAPEMEASURE},
 {id:"pt_legs",dropTier:"veryrare",name:"Cargo Shorts",slot:"legs",cap:2,desc:"+2 inventory slots. Standard issue Dad equipment.",sprite:SPR_A_CARGOSHORTS},
 {id:"pt_patience",dropTier:"common",name:"Khaki Dad Pants",slot:"legs",wis:1,desc:"+1 Dadism power. Pleated. Ironed. Non-negotiable.",sprite:SPR_A_KHAKIPANTS},
 {id:"pt_grip",dropTier:"common",name:"Tube Socks (Pulled Up)",slot:"feet",def:1,desc:"+1 DEF. They come up to the knee. He is aware.",sprite:SPR_A_TUBESOCKS},
 {id:"steelboot",dropTier:"uncommon",name:"Steel-Toe Boots",slot:"feet",def:2,atk:1,desc:"+2 DEF, +1 ATK. Safety certified. Impact tested on a Wednesday.",sprite:SPR_A_STEELBOOTS},
 {id:"steeltoe",dropTier:"common",name:"Steel-Toe Boot (The Single One)",slot:"feet",def:1,atk:2,desc:"+1 DEF, +2 ATK. OSHA approved. OSHA impressed. The other one is somewhere in the garage. It is footwear; it has always been footwear.",sprite:SPR_A_STEELBOOTS}
,
 // ── NIGHTLY ADDITIONS (2026-06-18) ──
 {id:"sunglasses",dropTier:"rare",name:"Wraparound Sunglasses",slot:"head",per:2,desc:"+2 PER. He can see everything. He is judging everything. SPF: unlimited.",sprite:SPR_A_SUNGLASSES},
 {id:"earprotection",dropTier:"uncommon",name:"Hearing Protection Muffs",slot:"head",def:1,wis:1,desc:"Blocks sound. Deepens wisdom through selective deafness.",sprite:SPR_A_EARMUFFS},
 {id:"bandana",dropTier:"common",name:"Dad Bandana (Forehead)",slot:"head",atk:1,desc:"+1 ATK. He means business. The business is unclear.",sprite:SPR_A_BANDANA},
 {id:"highvis",dropTier:"rare",name:"High-Vis Safety Vest",slot:"torso",def:2,per:1,desc:"Seen from space. Enemies see him coming and somehow still lose.",sprite:SPR_A_HIGHVIS},
 {id:"denimshirt",dropTier:"common",name:"Denim Shirt (Buttoned Wrong)",slot:"torso",def:2,wis:1,desc:"+DEF, +WIS. The top button is incorrect. He knows. He stays the course.",sprite:SPR_A_DENIMSHIRT},
 {id:"windbreaker",dropTier:"uncommon",name:"Windbreaker (Circa 2001)",slot:"torso",def:1,per:1,desc:"Makes a sound with every movement. Enemies hear him approach. Somehow still effective.",sprite:SPR_A_WINDBREAKER},
 {id:"apron",dropTier:"common",name:"Grilling Apron",slot:"torso",def:2,atk:1,desc:"+DEF, +ATK. 'Kiss the Cook.' Nobody is kissing the cook. He presses on.",sprite:SPR_A_APRON},
 {id:"kneebrace",dropTier:"rare",name:"Knee Brace (Right Knee)",slot:"legs",def:2,desc:"+2 DEF. Braced. Reinforced. The right knee will outlast the man who wears it. The left knee is on its own.",sprite:SPR_A_KNEEBRACE},
 {id:"sweatpants",dropTier:"common",name:"Elastic-Waist Sweatpants",slot:"legs",cap:1,wis:1,desc:"+1 slot, +1 Dadism power. Comfort is a tactical advantage.",sprite:SPR_A_SWEATPANTS},
 {id:"jeans",dropTier:"common",name:"Relaxed-Fit Jeans",slot:"legs",def:1,cap:1,desc:"Relaxed fit. Dad approved. Structurally sound at exactly one wash temperature.",sprite:SPR_A_JEANS},
 {id:"sandals",dropTier:"common",name:"Sandals with Socks",slot:"feet",wis:1,per:1,desc:"Maximum comfort. Minimum dignity. He has made his peace.",sprite:SPR_A_SANDALS},
 {id:"flipflops",dropTier:"common",name:"Garage Flip-Flops",slot:"feet",def:0,per:1,desc:"+1 PER. Slaps on every surface. The sound announces him. His enemies prepare. Somehow still.",sprite:SPR_A_FLIPFLOPS},
 {id:"worklaces",dropTier:"veryrare",name:"Work Boots (Broken-In)",slot:"feet",def:3,desc:"+3 DEF. 20 years of wear. Resoled twice. His sons will inherit them.",sprite:SPR_A_STEELBOOTS},
 {id:"rubbergloves",dropTier:"uncommon",name:"Rubber Dishwashing Gloves",slot:"arms",def:2,desc:"+2 DEF. Waterproof. Designed for dishes. Repurposed for combat.",sprite:SPR_A_WORKGLOVES},
 {id:"utility_belt",dropTier:"veryrare",name:"Utility Belt (Dad-Configured)",slot:"arms",cap:2,per:1,desc:"+2 slots, +1 PER. Contains one of everything needed for almost any situation. Weight: heroic.",sprite:SPR_A_UTILITYBELT},
 // ── NIGHTLY ADDITIONS (2026-06-18 PM) ──
 {id:"knee_sleeves",dropTier:"common",name:"Compression Knee Sleeves",slot:"legs",def:1,kneeRelief:true,desc:"+1 DEF. While worn, the knees do not crack and do not buckle. He bought them for 'working out.' He wears them on stairs.",sprite:SPR_A_KNEESLEEVES},
 {id:"safety_glasses",dropTier:"common",name:"Safety Glasses (Scratched)",slot:"head",per:1,desc:"+1 PER. Mandatory eye protection. Worn on the forehead 90% of the time. \"You can't hear boobies.\" Wise advice from countless dads before.",sprite:SPR_A_SAFETYGLASSES},
 // ── NIGHTLY ADDITIONS N5 (2026-06-18) ──
 {id:"beanie",dropTier:"common",name:"Winter Beanie (Worn Indoors)",slot:"head",def:1,wis:1,desc:"+1 DEF, +1 Dadism power. The thermostat is at 64. He has made his choice. The beanie is the consequence and the comfort.",sprite:SPR_A_BEANIE},
 {id:"flannel",dropTier:"uncommon",name:"Lumberjack Flannel (Unbuttoned)",slot:"torso",def:2,atk:1,desc:"+2 DEF, +1 ATK. He has never felled a tree. The flannel does not know this. The flannel believes in him.",sprite:SPR_A_FLANNEL},
 {id:"elbowpads",dropTier:"uncommon",name:"Elbow Pads (Just In Case)",slot:"arms",def:2,desc:"+2 DEF. Purchased for a hobby that never started. Deployed for a war that never ended.",sprite:SPR_A_WORKGLOVES},
 {id:"overalls",dropTier:"uncommon",name:"Painter's Overalls (Three Projects Old)",slot:"legs",def:1,cap:1,desc:"+1 DEF, +1 slot. Every stain is a memory. Every pocket holds a forgotten brush. Structurally: mostly dried paint.",sprite:SPR_A_OVERALLS},
 {id:"crocs",dropTier:"uncommon",name:"Crocs (Sport Mode Engaged)",slot:"feet",def:1,per:1,desc:"+1 DEF, +1 PER. The strap is back. He means business. The ventilation is a tactical liability he accepts.",sprite:SPR_A_CROCS},
 {id:"poncho",dropTier:"common",name:"Emergency Rain Poncho (From the Glovebox)",slot:"torso",def:1,per:1,desc:"+1 DEF, +1 PER. Folded since the 2018 game that got rained out. Smells of the glovebox. Deploys with a defiant crinkle.",sprite:SPR_A_PONCHO}
 ,
 // ── MOB-115 (2026-12-04): 16 new armor pieces (10 per slot), drop tiers per MOB-100 proposal 2 ──
 {id:"buckethat",dropTier:"common",name:"Bucket Hat, Bought for Fishing, Never Fished",slot:"head",def:1,desc:"+1 DEF. Bought for a fishing trip that was discussed at length. The lure is still hooked in the band. It has caught nothing, including fish.",sprite:SPR_A_BUCKETHAT},
 {id:"headlamp",dropTier:"uncommon",name:"Headlamp, Strap Too Tight",slot:"head",def:1,per:1,desc:"+1 DEF, +1 PER. Lights whatever he looks at, including the face of anyone he is talking to. The strap was adjusted once, in 2011, to its tightest setting.",sprite:SPR_A_HEADLAMP},
 {id:"bikehelmet",dropTier:"rare",name:"Bike Helmet from the Garage Rafters",slot:"head",def:3,desc:"+3 DEF. Retrieved from the rafters, where it lived above the canoe. Still certified. The certification expired in a previous decade. The protection did not get the memo.",sprite:SPR_A_BIKEHELMET},
 {id:"golfpolo",dropTier:"uncommon",name:"Golf Polo, Tucked Aggressively",slot:"torso",def:2,desc:"+2 DEF. Tucked with the force of a man who has been told he looks nice. The belt is doing structural work.",sprite:SPR_A_GOLFPOLO},
 {id:"huntingvest",dropTier:"veryrare",name:"Hunting Vest of Many Pockets",slot:"torso",def:4,desc:"+4 DEF. Twenty-two pockets. Contains everything. Locates nothing. Somewhere in here are his keys, his reading glasses and a receipt from 2014 he swears he needs.",sprite:SPR_A_HUNTINGVEST},
 {id:"wristbands",dropTier:"common",name:"Matching Wrist Sweatbands",slot:"arms",def:1,desc:"+1 DEF. Purchased for tennis. Worn for yard work. They have absorbed more sweat than any towel in the house, and they have never once been washed on purpose.",sprite:SPR_A_WRISTBANDS},
 {id:"ovenmitts",dropTier:"uncommon",name:"Mismatched Oven Mitts",slot:"arms",def:2,desc:"+2 DEF. One is a lobster. One is a cactus. Neither came from the same set, and neither has ever lost an argument with a casserole dish.",sprite:SPR_A_OVENMITTS},
 {id:"fittracker",dropTier:"uncommon",name:"Fitness Tracker That Judges Your Steps",slot:"arms",def:0,per:1,desc:"+1 PER. It counts every step and approves of none of them. It buzzes at him every hour. He has started buzzing back.",sprite:SPR_A_FITTRACKER},
 {id:"weldgloves",dropTier:"rare",name:"Welding Gloves, Elbow-Length",slot:"arms",def:3,desc:"+3 DEF. Rated for molten metal. Used mostly to pick up the hot dish. He has never welded. He knows a guy who has.",sprite:SPR_A_WELDGLOVES},
 {id:"pitsleeves",dropTier:"veryrare",name:"The Pitmaster's Sleeves, Heat-Rated to 900",slot:"arms",def:4,atk:1,desc:"+4 DEF, +1 ATK. Rated to 900 degrees. The smoker has never gone above 225. He wears them anyway, because the brisket deserves respect, and so does he.",sprite:SPR_A_PITSLEEVES},
 {id:"swimtrunks",dropTier:"common",name:"Swim Trunks Worn as Shorts",slot:"legs",def:0,desc:"No DEF. The mesh lining is doing its best. He has worn them to the pool, the hardware store, a funeral and a parent-teacher conference. Only the pool objected.",sprite:SPR_A_SWIMTRUNKS},
 {id:"zipoffpants",dropTier:"rare",name:"Zip-Off Hiking Pants",slot:"legs",def:3,desc:"+3 DEF. Pants. Shorts. Pants again. The zippers have opinions about which. He has hiked in them twice and explained the zippers to strangers forty times.",sprite:SPR_A_ZIPOFFPANTS},
 {id:"bibsnow",dropTier:"rare",name:"Bib Snow Pants, Unflattering",slot:"legs",def:3,desc:"+3 DEF. Insulated to a rating meant for mountains. Worn to shovel a driveway of ninety feet. The straps hold up the pants and, somehow, his spirits.",sprite:SPR_A_BIBSNOW},
 {id:"mowsneakers",dropTier:"uncommon",name:"Lawn-Mowing Sneakers, Blinding White",slot:"feet",def:2,desc:"+2 DEF. Factory white above the sole. Grass green below it. Pilots have reported the glare. He has reported nothing, because he is mowing.",sprite:SPR_A_MOWSNEAKERS},
 {id:"waders",dropTier:"rare",name:"Thigh-High Fishing Waders",slot:"feet",def:3,desc:"+3 DEF. Waterproof to the thigh. There is a small leak at the knee, which means they are, technically, bucket-proof. He has never been fishing in them. He has been in the creek.",sprite:SPR_A_WADERS},
 {id:"goldinsoles",dropTier:"veryrare",name:"The Golden Orthopedic Insoles",slot:"feet",def:2,backRelief:true,desc:"+2 DEF. While worn, the back does not go out when he bends down, and the knees crack in silence. The podiatrist called them life-changing. For once, the podiatrist undersold it.",sprite:SPR_A_GOLDINSOLES}
];

/* ===== CHARMS (worn neck/ring/hair; max 2) ===== */
const CHARMS=[
 {id:"lanyard",name:"Membership Lanyard",wear:"neck",per:1,desc:"+1 PER. Worn on the neck. Opens doors and resentment.",sprite:SPR_C_LANYARD},
 {id:"weddingring",name:"Wedding Ring",wear:"ring",wis:1,desc:"+1 Dadism power. A ring. A reminder. A power source.",sprite:SPR_C_WEDDINGRING},
 {id:"classring",name:"Class Ring",wear:"ring",atk:1,desc:"+1 ATK. Go Wildcats. (1987)",sprite:SPR_C_CLASSRING},
 {id:"readers",name:"Reading Glasses on a Chain",wear:"neck",per:1,wis:1,desc:"On your face. ON YOUR FACE.",sprite:SPR_C_READERS},
 {id:"pencil",name:"Lucky Pencil Behind the Ear",wear:"hair",per:1,desc:"Half-chewed, all business.",sprite:SPR_C_PENCIL},
 {id:"visor",name:"Foam Trucker Visor",wear:"hair",def:1,desc:"Mesh back, maximum airflow.",sprite:SPR_C_VISOR},
 {id:"studfinder_charm",name:"The Studfinder of Prophecy",wear:"neck",per:1,desc:"+1 PER. Vibrates when hidden things are nearby — traps, secrets, structural dishonesty. Feared by drywall demons. Do not confuse with the weapon.",sprite:SPR_C_STUDFINDER}
,
 // ── NIGHTLY ADDITIONS (2026-06-18) ──
 {id:"watchband",name:"Digital Watch (Still Has Time)",wear:"ring",atk:1,wis:1,desc:"+1 ATK, +1 WIS. Set in 2009. Still correct twice daily. He never reset it for daylight savings. He is at peace with this.",sprite:SPR_C_WATCHBAND},
 {id:"keychain",name:"Keychain (45 Keys)",wear:"ring",per:1,cap:1,desc:"+1 PER, +1 slot. He knows what four of them go to. Possibly five. The rest are load-bearing.",sprite:SPR_C_KEYCHAIN},
 {id:"fortunecookie",name:"Fortune Cookie (Unread)",wear:"hair",wis:2,desc:"+2 Dadism power. Carried since the restaurant in 2019. He will read it when the moment is right.",sprite:SPR_C_FORTUNECOOKIE},
 {id:"lucky_coin",name:"Lucky Penny (Heads Up)",wear:"ring",def:1,atk:1,desc:"+1 DEF, +1 ATK. Found in a 2014 parking lot. Never spent. A good omen. The statistics support this.",sprite:SPR_C_LUCKYCOIN},
 {id:"suspenders",name:"Clip-On Suspenders",wear:"neck",def:2,desc:"+2 DEF. Structural redundancy. Belt AND suspenders. Only one is necessary. He uses both. He will not apologize.",sprite:SPR_C_SUSPENDERS},
 {id:"fistbump_band",name:"Motivational Wristband",wear:"ring",wis:1,atk:1,desc:"+1 ATK, +1 Dadism power. Says 'PUSH HARDER' in all caps. He agrees with this sentiment.",sprite:SPR_C_FISTBUMP},
 {id:"fishing_lure",name:"Lucky Fishing Lure",wear:"hair",per:2,desc:"+2 PER. Attached to the hat band. Has never caught a fish. The intent has always been there.",sprite:SPR_C_FISHINGLURE},
 {id:"name_badge",name:"Expired Conference Badge",wear:"neck",wis:1,per:1,desc:"+1 WIS, +1 PER. From TechConnect 2017. He still knows someone there. Probably.",sprite:SPR_C_NAMEBADGE},
 // ── NIGHTLY ADDITIONS N5 (2026-06-18) ──
 {id:"toothpick",name:"Ever-Present Toothpick",wear:"hair",atk:1,per:1,desc:"+1 ATK, +1 PER. Migrates from corner to corner of the mouth. Sees all. Says little. Has been the same toothpick for a concerning duration.",sprite:SPR_C_TOOTHPICK},
 {id:"dogtags",name:"Old Dog Tags (Not Military)",wear:"neck",def:1,wis:1,desc:"+1 DEF, +1 Dadism power. From a 5K in 2011. He kept them. They confer no rank. They confer resolve.",sprite:SPR_C_DOGTAGS},
 {id:"signet",name:"Bottle-Opener Ring",wear:"ring",atk:1,def:1,desc:"+1 ATK, +1 DEF. Solves exactly one problem, perfectly, forever. The most reliable tool he owns.",sprite:SPR_C_OPENERRING},
 {id:"earbuds",name:"One Working Earbud",wear:"neck",wis:1,per:1,desc:"+1 WIS, +1 PER. The left one died in 2020. The right one carries the entire podcast. He hears half the world and judges all of it.",sprite:SPR_C_EARBUD}
];

/* ===== CONSUMABLES (incl. healing, throwables, cures, alcohol) ===== */
const CONSUMABLES=[
 {id:"casserole",name:"Leftover Casserole",heal:12,nourish:40,desc:"Unidentifiable. Restorative. A whole meal.",sprite:SPR_Q_CASSEROLE},
 {id:"granola",name:"Sad Granola Bar",heal:6,nourish:25,desc:"From the bottom of a bag.",sprite:SPR_Q_GRANOLA},
 {id:"jerky",name:"Mystery Jerky",heal:8,nourish:22,saltdry:3,desc:"So salty it dries you out for a few turns. Not The Thirst — just thirst.",sprite:SPR_Q_JERKY},
 {id:"meatball",name:"Lukewarm Meatball",heal:4,nourish:15,throw:{dmg:4},desc:"Eat it or throw it.",sprite:SPR_Q_MEATBALL},
 {id:"coffee",name:"Gas Station Coffee",heal:4,hydrate:10,moxie:3,causes:"jitters",haste:3,hasteCrash:true,/* MOB-148 */desc:"+Patience. Heart: optional.",sprite:SPR_Q_COFFEE},
 {id:"gatorade",name:"Blue Electrolyte Drink",heal:5,hydrate:45,haste:2,/* MOB-148 */cures:["hangry","hangover"],desc:"Replaces electrolytes and regret.",sprite:SPR_Q_GATORADE},
 {id:"water",name:"Warm Water Bottle",hydrate:55,desc:"Found in the car. Body temperature. Hydrating.",sprite:SPR_Q_WATER},
 {id:"pedialyte",name:"Kids' Electrolyte Solution",heal:4,hydrate:40,cures:["hangover"],desc:"Cures hangover, eases The Thirst.",sprite:SPR_Q_PEDIALYTE},
 {id:"energy",name:"Off-Brand Energy Drink",hydrate:10,moxie:6,causes:"jitters",haste:5,hasteCrash:true,/* MOB-148 */desc:"+Patience (ironically).",sprite:SPR_Q_ENERGY},
 {id:"lightbeer",name:"Light Beer",heal:3,hydrate:12,moxie:1,alcohol:true,desc:"Eases The Thirst now, deepens it later.",sprite:SPR_Q_LIGHTBEER},
 {id:"beercan",name:"Warm Beer Can",heal:2,hydrate:8,alcohol:true,throw:{dmg:5,status:"soaked"},desc:"Drink it or hurl it.",sprite:SPR_Q_BEERCAN},
 {id:"flask",name:"Pocket Flask of Whiskey",heal:2,moxie:1,alcohol:true,throw:{dmg:3},desc:"+ATK +DEF temporarily. Best enjoyed responsibly, alongside food and water.",sprite:SPR_Q_FLASK},
 {id:"rehab",name:"Laminated Rehab Pamphlet",cures:["thirst"],desc:"The only true cure for The Thirst.",sprite:SPR_Q_PAMPHLET},
 {id:"binder",name:"Family Intervention Binder",withdrawcure:true,baseRarity:"Legendary",desc:"Prepared with love and mild desperation by his family. Contains a schedule, a phone list, and one handwritten note from his kid (page 12). Starts withdrawal: avoid alcohol for 15 turns, then The Thirst is permanently cured.",sprite:SPR_Q_BINDER},
 {id:"ibuprofen",name:"Ibuprofen (Family Size)",heal:3,cures:["knee","back"],desc:"+3 HP. Cures Dad-body ailments.",sprite:SPR_Q_IBUPROFEN}
,
 // ── NIGHTLY ADDITIONS (2026-06-18) ──
 {id:"acetaminophen",name:"Acetaminophen (Store Brand)",defBuff:10,desc:"+2 DEF for 10 turns. Read the label: do not combine with alcohol. (Nobody reads the label.)",sprite:SPR_Q_BLISTER},
 {id:"hotdog",name:"Gas Station Hot Dog",heal:10,nourish:35,causes:"thirst",desc:"On the roller since yesterday. Structurally confident.",sprite:SPR_Q_HOTDOG},
 {id:"proteinbar",name:"Chalky Protein Bar",heal:4,nourish:30,desc:"Flavor: 'Vanilla.' Contains neither.",sprite:SPR_Q_PROTEINBAR},
 {id:"sportsdrink",name:"Red Sports Drink",heal:3,hydrate:50,haste:2,/* MOB-148 */cures:["hangry"],desc:"Neon red. The lab report is outstanding.",sprite:SPR_Q_SPORTSDRINK},
 {id:"kombucha",name:"Experimental Kombucha",heal:6,hydrate:30,moxie:2,cures:["hangover"],desc:"+Patience. 14-day fermentation. 40% chance this one is fine.",sprite:SPR_Q_KOMBUCHA},
 {id:"coldpizza",name:"Cold Pizza (Breakfast)",heal:14,nourish:45,desc:"A complete meal. A lifestyle. A statement.",sprite:SPR_Q_COLDPIZZA},
 {id:"dinnermints",name:"Restaurant Mints (Handful)",heal:1,nourish:5,moxie:1,desc:"From the bowl by the door. Free. Technically.",sprite:SPR_Q_MINTS},
 {id:"glucosamine",name:"Glucosamine Chondroitin",cures:["knee","back"],desc:"Taken daily since 2019. Results: the jury remains out. The knees remain problematic.",sprite:SPR_Q_GLUCOSAMINE},
 {id:"antacid",name:"Chalky Antacid Tablet",heal:4,cures:["hangry"],desc:"Fruit-flavored. Chalky. Works instantly and publicly.",sprite:SPR_Q_ANTACID},
 {id:"applejuice",name:"Juice Pouch (Apple)",heal:2,hydrate:35,nourish:10,desc:"The straw takes 4 attempts. Every time.",sprite:SPR_Q_APPLEJUICE},
 {id:"fruitcup",name:"Fruit Cup (Syrup-Packed)",heal:6,nourish:20,hydrate:15,desc:"The fruit is optional. The syrup is the point.",sprite:SPR_Q_FRUITCUP},
 // ── NIGHTLY ADDITIONS (2026-06-21) N6 ──
 {id:"banana",name:"Lone Banana (Slightly Bruised)",heal:5,nourish:18,cures:["knee"],desc:"Potassium. The official fruit of the man who is fine. The bruise is where the flavor lives.",sprite:SPR_Q_BANANA},
 {id:"hose_water",name:"Garden Hose Water",hydrate:48,desc:"Warm, rubbery, faintly metallic. The way water was meant to be taken. Free, and it builds character.",sprite:SPR_Q_HOSEWATER},
 {id:"tums_roll",name:"Roll of Antacids (Pocket Lint Included)",heal:3,cures:["hangry","saltdry"],desc:"Chalk in three flavors, all of them chalk. Found in every coat he owns.",sprite:SPR_Q_TUMSROLL},
 {id:"icyhot",name:"Tube of Menthol Heat Rub",cures:["back","knee"],desc:"Cures The Back and The Knee at once. The aroma announces you to a room before you enter it.",sprite:SPR_Q_HEATRUB},
 {id:"epsom",name:"Epsom Salt Soak (Travel Packet)",heal:8,cures:["back"],desc:"+8 HP. A grown man's bath bomb. He earned this and he will tell you why.",sprite:SPR_Q_EPSOM},
 {id:"coconut_water",name:"Coconut Water (Impulse Buy)",heal:4,hydrate:42,cures:["hangover"],desc:"He read it was good for you. He did not enjoy it. He finished it on principle.",sprite:SPR_Q_COCONUTWATER},
 {id:"ginger_ale",name:"Flat Ginger Ale",heal:5,hydrate:20,cures:["hangry","hangover"],desc:"The household cure for the flu, a bad mood, and existential dread. Carbonation: a memory.",sprite:SPR_Q_GINGERALE},
 {id:"crockpot",name:"All-Day Slow Cooker Stew",heal:20,nourish:55,desc:"In since 6 a.m. He told everyone about it. Repeatedly. It was, in fact, worth it.",sprite:SPR_Q_STEW},
 // -- MOB-85 (2026-11-30): "healthy alternatives". Each looks like its good twin with one color shifted. harm = HP lost (never below 1 HP). Loot only; no vendor sells them.
 {id:"vegan_pizza",name:"Vegan Cold Pizza",harm:8,nourish:35,twin:"coldpizza",harmLine:"The cheese was a suggestion. The suggestion was declined.",desc:"-8 HP. Looks exactly like breakfast. Is not breakfast.",sprite:SPR_H_VEGANPIZZA},
 {id:"turkey_jerky",name:"Turkey Bacon Jerky",harm:4,nourish:16,saltdry:3,twin:"jerky",harmLine:"It tasted like a decision someone else made for you.",desc:"-4 HP. Salty in the same way. Satisfying in no way.",sprite:SPR_H_TURKEYJERKY},
 {id:"plant_hotdog",name:"Plant-Based Gas Station Hot Dog",harm:5,nourish:28,twin:"hotdog",harmLine:"It rolled on the same roller. It learned nothing from the experience.",desc:"-5 HP. Gray where it should be red. Confident where it should be ashamed.",sprite:SPR_H_PLANTDOG},
 {id:"cauli_casserole",name:"Cauliflower Casserole",harm:6,nourish:30,twin:"casserole",harmLine:"Someone at the potluck called it 'just as good.' Someone at the potluck lied.",desc:"-6 HP. Pale. Earnest. Brought to the potluck with a speech.",sprite:SPR_H_CAULICASSEROLE},
 {id:"kale_bar",name:"Kale Protein Bar",harm:5,nourish:24,twin:"proteinbar",harmLine:"Chewing it was a workout. The workout won.",desc:"-5 HP. Green wrapper. Green bar. Green outlook on life, reluctantly.",sprite:SPR_H_KALEBAR},
 {id:"ricecake_bar",name:"Rice Cake Granola Bar",harm:3,nourish:18,twin:"granola",harmLine:"It had the texture of packing material and the flavor of the box it came in.",desc:"-3 HP. Beige. Crunchy. Technically food.",sprite:SPR_H_RICECAKEBAR},
 {id:"zero_sports",name:"Zero-Sugar Sports Drink",harm:3,hydrate:40,twin:"sportsdrink",harmLine:"Zero sugar. Zero color. Zero reasons to have done that.",desc:"-3 HP. Clear where it should be neon. Hydrating, resentfully.",sprite:SPR_H_ZEROSPORTS},
 {id:"na_beer",name:"Non-Alcoholic Light Beer",harm:3,hydrate:10,twin:"lightbeer",harmLine:"All of the regret. None of the reasons.",desc:"-3 HP. Feeds no Thirst. Satisfies no one.",sprite:SPR_H_NABEER},
 // -- MOB-127 (2026-12-07): supplement-ad parody. Vendor only (vendorOnly keeps it out of the loot pool, so seeded floors are unchanged); priced at a suspicious discount (shopPrice).
 {id:"vitality_caps",name:"Gas Station Vitality Capsules (Proprietary Blend)",vitality:true,vendorOnly:true,suspiciousPrice:true,shopLine:"The price was suspiciously low. That should have been the first clue. It was not the first clue he noticed.",desc:"Proprietary Blend. Clinically tested on at least one guy named Steve. Results may vary. Results may not occur. Side effects may include.",sprite:SPR_Q_VITALITY},
 // -- MOB-153 (2026-12-23): weapon care. Vendor only (vendorOnly keeps it out of the loot pool, so seeded floors are unchanged).
 {id:"squeakspray",name:"Squeak-B-Gone Spray",spray:50,vendorOnly:true,desc:"+50 condition on the equipped weapon, and no rust for the rest of the floor. The red straw will be lost within the hour. This is part of the product.",sprite:SPR_Q_SQUEAKSPRAY}
];

/* ===== KEYS ===== */
const KEYS=[{id:"key",name:"Mysterious Key",desc:"A key. For a door. Somewhere on this floor. Hopefully this one."}];

/* ===== OBJECTS / crafting materials & throwables ===== */
const OBJECTS=[
 {id:"ducttape",name:"Half Roll of Duct Tape",tapeIt:true,desc:"For when it moves and shouldn't. Repairs anything, temporarily permanent. TAPE IT onto any identified weapon, armor piece or charm: Reinforced w/ Duct Tape (+2 DEF), once a piece. On a worn weapon or armor piece it also sets its condition back to 100, taped before or not. Still combines in recipes."},/* MOB-133: tapeIt */
 {id:"screws",name:"Mystery Screws x14",desc:"For a project that no longer exists."},
 {id:"plywood",name:"Scrap Plywood",desc:"Structurally optimistic."},
 {id:"ziptie",name:"Bag of Zip Ties",desc:"The dad adhesive of last resort."},
 {id:"wd40",name:"Can of WG-40 Spray Lube",desc:"For when it doesn't move and should."},
 {id:"hdmi",name:"Tangled HDMI Cables",desc:"At least one works. Nobody knows which."},
 {id:"battery",name:"9-Volt Battery",desc:"Tested by tongue. Verdict: yes."},
 {id:"propane",name:"Half-Full Propane Tank",desc:"Or is it half-empty. He has opinions."},
 {id:"aabattery",name:"Loose AA Battery",throw:{dmg:3},desc:"Throwable (3 dmg). The TV remote misses it."},
 {id:"manual",name:"The Owner's Manual",identify:true,desc:"You actually read it. All gear in inventory and equipped is immediately identified. Nobody does this voluntarily."},
 {id:"receipt",name:"The Original Receipt",uncurse:true,desc:"Proof of purchase, wielded against the supernatural. Removes all hindering enchantments from equipped gear. The item sighs in resignation."},
 {id:"goopgone",name:"Goop-Gone (Curse Remover)",uncurse:true,desc:"Industrial-strength enchantment solvent. Dissolves hindering affixes on contact. Also removes grease from ceramic tile. The directions warned against this use."}
,
 // ── NIGHTLY ADDITIONS (2026-06-18) ──
 {id:"sticky_note",name:"Sticky Note of Identification",identifySingle:true,desc:"A yellow sticky note with an arrow on it. Applied to any unidentified gear to immediately reveal its true nature. Did not come with the gear. Nothing comes with the gear."},
 {id:"yanktube",name:"YallTube DIY Video",revealRecipe:true,shopQty:1,desc:"A printout of a four-minute video titled 'How To Do That One Thing.' Reveals one crafting recipe permanently. Comments are disabled. Correctly."},
 {id:"soy_masculinity",name:"The Book of REAL Men",societyItem:true,sellValue:18,desc:"A thick paperback about how a man should stand, walk, and feel emotions incorrectly. No mechanical effect. I guess someone might find this useful."},
 {id:"sigma_grindset",name:"The Sigma Grindset (Audiobook)",societyItem:true,sellValue:14,desc:"7 CDs. Covers 'winning' and 'not losing.' Mutually exclusive with reading. No mechanical effect. I guess someone might find this useful."},
 {id:"submissive_journal",name:"Mindfulness Journal for Gentle Men",societyItem:true,sellValue:16,desc:"Prompts include 'What did I apologize for today?' No mechanical effect. I guess someone might find this useful."},
 {id:"alpha_powder",name:"ALPHA MASS SUPPLEMENT",societyItem:true,sellValue:20,desc:"97% maltodextrin. Comes with a poster of a man who also takes this. No mechanical effect. I guess someone might find this useful."},
 {id:"vulnerability_badge",name:"'I Feel Things' Button",societyItem:true,sellValue:12,desc:"Enamel pin. He does feel things. Mostly his back. No mechanical effect. I guess someone might find this useful."},
 {id:"gym_pass",name:"Free Gym Trial Membership (30 Days)",attrBoost:{stat:"str",amount:2},desc:"ATTR BOOST: +2 permanent ATK. The 30 days is real. The gains are permanent. The membership is not renewed."},
 {id:"roman_history",name:"A History of Rome (Unabridged)",attrBoost:{stat:"wis",amount:1},desc:"ATTR BOOST: +1 permanent Dadism power. 847 pages. He read 400. That was enough. He has opinions now."},
 {id:"crossword_book",name:"Crossword Book (Pen, Not Pencil)",attrBoost:{stat:"per",amount:1},desc:"ATTR BOOST: +1 permanent PER. Ink only. No erasing. He commits to his guesses. Several of them are wrong. He knows."},
 {id:"toolbox_full",name:"Complete Toolbox (Labeled)",attrBoost:{stat:"def",amount:2},desc:"ATTR BOOST: +2 permanent DEF. Every tool in its place. All labeled. He knows exactly where the 10mm socket is. He is not sharing this information."},
 // ── NIGHTLY ADDITIONS (2026-06-21) N6 throwables ──
 {id:"bowling_ball",name:"Garage Bowling Ball (One Of A Pair)",throw:{dmg:8},desc:"Throwable (8 dmg). Its twin is lost forever. This one carries the grief, and the momentum."},
 {id:"horseshoe",name:"Rusted Horseshoe",throw:{dmg:6},desc:"Throwable (6 dmg). Lucky for you. Considerably less so for whatever it lands on."},
 {id:"frozen_burger",name:"Frozen Burger Patty (Single)",throw:{dmg:5,status:"chill"},desc:"Throwable (5 dmg). A discus of regret. Thaws on impact, mostly onto the target."},
 {id:"golf_ball",name:"Range Bucket Golf Ball",throw:{dmg:4,range:7},desc:"Throwable (4 dmg, long range). He has a whole bucket of these. Nobody knows why. He knows why."}
,
 // ── NIGHTLY ADDITIONS (2026-06-22) N7 ──
 {id:"dadism_scroll",name:"Wrinkled Dadism Scroll",learnDadism:true,desc:"A laminated printout discovered in a coat pocket, dated 1998. Teaches a random Dadism you don't already know. He made seventeen copies. Each is slightly different. He does not know which one this is."},
 // -- MOB-82 Run A (2026-11-30): found explosives and the found ingredients for the crafted ones. found = where they turn up as
 //    floor loot (min = from that floor down; bands = only on those floors); no found field = any floor. Explosives are objects
 //    (always identified) thrown with THROW; throw.boom = push (knockback) | single (only the creature hit) | area (everything in it). --
 {id:"seltzer_can",name:"Shaken Seltzer Can",sprite:SPR_X_SELTZER,throw:{dmg:3,range:6,status:"soaked",boom:"push",push:1},desc:"Explosive, knockback (3 dmg + Soaked, shoves the target 1 tile; range 6). The can has been shaken by a child for reasons. It discharges its feelings onto the target."},
 {id:"cherry_bomb",name:"Cherry Bomb of Questionable Origin",sprite:SPR_X_CHERRY,found:{min:11},throw:{dmg:12,range:6,status:"burn",boom:"single"},desc:"Explosive, single target (12 dmg + Burning; range 6). Purchased from a man at a cookout who would not give his last name."},
 {id:"bottle_rocket",name:"Bottle Rocket (Aimed Mostly Away)",sprite:SPR_X_ROCKET,found:{min:21},throw:{dmg:9,range:9,boom:"single",veer:0.1},desc:"Explosive, single target (9 dmg; range 9, the longest throw there is). 1 in 10 veers a tile left or right of where he aimed and may hit something else. Never him. Mostly."},
 {id:"egg_incident",name:"The Microwave Egg Incident",sprite:SPR_X_EGG,found:{bands:[[1,10],[61,70]]},throw:{dmg:8,range:4,boom:"single",skip:1},desc:"Explosive, single target (8 dmg, and the target loses its next turn to the smell; range 4). Nobody has explained why the egg was in the microwave. Nobody will."},
 {id:"air_horn",name:"Air Horn (Tailgate Edition)",sprite:SPR_X_AIRHORN,found:{min:3},throw:{dmg:0,range:8,boom:"noise"},desc:"Noisemaker (no damage; range 8). Throw it: it goes off where it lands, and everything within 8 tiles that is asleep wakes up and everything that has not noticed Dad goes to see what that was. Walk them over a trap you have found. He bought it for one game in 2011. The game was postponed."},
 {id:"diet_cola",name:"Two-Liter of Diet Cola (Room Temperature)",sprite:SPR_X_COLA,desc:"Crafting ingredient. He tried to drink it. It was flat in a way that defies chemistry. It is saving itself for something."},
 {id:"popcorn_kernels",name:"Bag of Popcorn Kernels",sprite:SPR_X_KERNELS,desc:"Crafting ingredient. Unpopped. Full of potential. Like him."},
 {id:"gas_can",name:"Gas Can (Mostly Fumes)",sprite:SPR_X_GASCAN,found:{min:11},desc:"Crafting ingredient. For the mower. The mower has not started since the last administration."},
 // -- MOB-97 (2026-12-03): universal upgrade kits. USE one (or COMBINE it with a piece) and pick the gear: the piece gains +1 to the stat
 //    and "+N" on its name, at most 3 upgrades a piece (M97_MAX in js/game.js). Found from floor 5 (the adapter from floor 21) and sold by vendors. --
 {id:"kit_ducttape",name:"Duct Tape of Destiny",sprite:SPR_K_DUCTTAPE,found:{min:5},upgradeKit:{to:"weapon",stat:"atk",amt:1},desc:"Upgrade kit: any weapon, +1 ATK (up to +3 a piece). Use it, then pick the weapon. If it moves and shouldn't, tape it. If it hits and should hit harder, also tape it."},
 {id:"kit_fabricspray",name:"Spray-On Fabric Armor",sprite:SPR_K_FABRICSPRAY,found:{min:5},upgradeKit:{to:"armor",stat:"def",amt:1},desc:"Upgrade kit: any armor piece, +1 DEF (up to +3 a piece). Use it, then pick the piece. As seen on late-night TV. Works on denim, flannel and, the label admits, the dog."},
 {id:"kit_adapter",name:"Universal Adapter Kit",sprite:SPR_K_ADAPTER,found:{min:21},rarity:"Rare",upgradeKit:{to:"any",amt:1},desc:"Rare upgrade kit: any weapon or armor piece, +1 to its main stat (up to +3 a piece). Forty-one tips, one of which fits. He will find it on the fortieth try."},
 {id:"m128_starter_kit",name:"Starter Kit (Non-Refundable)",societyItem:true,sellValue:1,found:{min:9999},desc:"Three essential oils, a lanyard and a coin named after a dog. No mechanical effect. Any vendor will give you 1 moolah for it, out of pity."}/* MOB-128: only from the Influencer at the Booth (found min 9999: never in loot, so seeded floors stay the same) */
];

/* ===== STATUS EFFECTS ===== */
const STATUSES={
 regen:{icon:"REGEN",name:"Regen",bad:false,desc:"Regenerating HP each turn. Everything is under control."},
 atkup:{icon:"PUMP",name:"Pumped Up",bad:false,desc:"+3 ATK. He is locked in."},
 guard:{icon:"GUARD",name:"Guard Stance",bad:false,desc:"+2 DEF. He saw this coming."},
 jitters:{icon:"JITTRS",name:"The Jitters",bad:true,desc:"Caffeine overload. Random movement occasionally."},
 thirst:{icon:"THIRST",name:"The Thirst",bad:true,desc:"Escalating dependency: Stage 1 (depend 1-2) slows cravings; Stage 2 (3-5) -1 STR, -3 PER, faster cravings; Stage 3 (6+) -2 STR, -4 PER, craving threshold drops. Wears off after 100 turns without alcohol; the second half is the worst (+5% fumble). A drink resets the count. Faster cure: Family Intervention Binder."},
 hangry:{icon:"HANGRY",name:"Hangry",bad:true,desc:"Unfed too long. ATK reduced. Dignity: wavering."},
 hangover:{icon:"HNGOVR",name:"Hangover",bad:true,desc:"The morning after. PER and WIS both suffer."},
 soaked:{icon:"SOAKED",name:"Soaked",bad:true,desc:"Wet. DEF reduced. Dignity: soaked."},
 defbuff:{icon:"PAINMG",name:"Pain Managed",bad:false,desc:"+2 DEF. The acetaminophen is working. Probably."},
 invincible:{icon:"INVINC",name:"Maximum Dad Relief",bad:false,desc:"Briefly immune to damage. He has never felt better. The dosage was not approved."},
 knee:{icon:"KNEE",name:"The Knee",bad:true,desc:"It acts up. Movement costs extra."},
 back:{icon:"BACK",name:"The Back",bad:true,desc:"Goes out at the worst time. Always."},
 dad_drunk:{icon:"DRUNK",name:"Dad Drunk",bad:true,desc:"+2 ATK, -2 PER. You are fine. You are not fine."},
 blind:{icon:"BLIND",name:"Blinded",bad:true,desc:"Cannot see adjacent enemies. The flashlight did this."},
 rooted:{icon:"FROZEN",name:"Frozen (Update Installing)",bad:true,desc:"Cannot move. Mandatory. No skip option."},
 backlock:{icon:"BACKLK",name:"Back Locked",bad:true,desc:"It went out. Movement is, for the moment, not on the table."},
 reaction:{icon:"REACTN",name:"The Reaction",bad:true,desc:"Acetaminophen met alcohol. The body is responding. Rapidly. Find a bathroom and some water."},
 saltdry:{icon:"SALT",name:"Salt Mouth",bad:true,desc:"That jerky was aggressively salty. You dehydrate faster for a few turns. Worth it."},
 /* MOB-69 Run A: damage-type effects on Dad (see DMG_TYPES below) */
 burn:{icon:"BURN",name:"On Fire, Technically",bad:true,desc:"Burning: 2 damage a turn for 3 turns. Put out by getting Soaked, wading into water, or drinking a Warm Water Bottle. Cancels Chilled."},
 zap:{icon:"ZAP",name:"Static Discharge",bad:true,desc:"Shocked: you lose your next turn (2 turns and +2 damage if you were Soaked). It passes on its own."},
 chill:{icon:"CHILL",name:"Cold Shoulder",bad:true,desc:"Chilled: you act every other turn for 3 turns. A third chill while Chilled freezes you solid. Cured by Gas Station Coffee or by catching fire."},
 frozensolid:{icon:"SOLID",name:"Frozen Solid",bad:true,desc:"Cannot move for 2 turns. You can still swing. Cured by Gas Station Coffee."},
 bleed:{icon:"BLEED",name:"Paper Cut, Spiritually",bad:true,desc:"Bleeding: 1 damage a turn per cut for 5 turns; up to 3 cuts. Any healing item stops it."},
 doubt:{icon:"DOUBT",name:"Per My Previous Email",bad:true,desc:"Psychic: each turn there is a 25% chance you spend it second-guessing yourself. Higher Wisdom shortens it. Using a Dadism clears it."},
 /* MOB-109 (2026-11-30): look only, no stat change; given by a failed-craft blow-up (and the MOB-90 third-dud blast) for 10 turns */
 /* MOB-119 (2026-12-05): boss statuses (the Referee's Yellow Card, the Neighborhood Watch Captain's binder) */
 cautioned:{icon:"CAUTN",name:"Cautioned",bad:true,desc:"Yellow card. Your attacks deal half damage. A second card from the same Referee is red."},
 binder:{icon:"BINDER",name:"In The Binder",bad:true,desc:"You are documented. Every creature on the floor knows where you are and is on its way."},
 /* MOB-126 (2026-12-18): the HOA President's Section 47 */
 sec47:{icon:"SEC 47",name:"Section 47: No Heroes",bad:true,desc:"Read into the record. Your next Dadism costs double Patience. Using one settles the matter. So does settling the HOA President."},
 /* MOB-127 (2026-12-07): Gas Station Vitality Capsules and the over-40 Spam Folder */
 vigor:{icon:"VIGOR",name:"Proprietary Vigor",bad:false,desc:"+2 STR (+2 ATK, throws a little farther). He feels twenty-five. His knees have not been informed. When it wears off: The Crash."},
 crash:{icon:"CRASH",name:"The Crash",bad:true,desc:"-2 ATK and -1 DEF. The proprietary blend has left the building. It took his motivation with it."},
 spam:{icon:"SPAM",name:"Spam Folder",bad:true,desc:"Something has landed in his Spam Folder. It opens the next quiet moment. Dismissing it costs a turn."},
 ashy:{icon:"ASHY",name:"Covered in Ash",bad:false,desc:"Cosmetic. He looks like a chimney sweep who lost an argument. He is fine. He would like everyone to stop asking."},
 /* MOB-128 (2026-12-24): money-only flirts */
 flattered:{icon:"FLATTR",name:"Flattered",bad:true,desc:"Somebody said something nice. He cannot bring himself to hit the person who said it. 1 turn."},
 grounded:{icon:"GROUND",name:"Grounded",bad:false,desc:"+2 DEF. He called home and remembered who he is. Nothing out here is getting another dime."},
 /* MOB-148 run B (2026-12-26): Dad's speed (M148_TUNE) */
 slowed:{icon:"SLOW",name:"Dial-Up Legs",bad:true,desc:"Slowed: Dad moves at 7 instead of 10, so everything else gets the odd extra step (never an extra hit). From some creatures' hits, spilled syrup, the Buffering Wheel curse and the crash after caffeine. Cold Shoulder overrides it."},
 hasted:{icon:"FAST",name:"Second Wind",bad:false,desc:"Hasted: Dad moves at 15 instead of 10, so ordinary creatures sit out about one turn in three. From energy drinks, gas station coffee and sports drinks. Caffeine ends in The Crash: 2 turns of Dial-Up Legs."}
};

/* ===== MOB-69 Run A: damage types =====
   A hit can carry one type; its effect lands on a proc roll (weapons 25%, powered weapons 30%, creature attacks 20%;
   throwables and traps always). Bosses: every duration halved (round down, minimum 1).
   Armor: one resisting piece halves the duration and takes 1 off per-turn damage; two pieces make Dad immune
   (the poncho alone keeps Soaked off). Tables are keyed by item / creature id. */
var DMG_TYPES={
 burn:{name:"Burning",tag:"On Fire, Technically",turns:3,dmg:2},
 zap:{name:"Shocked",tag:"Static Discharge",turns:1},
 chill:{name:"Chilled",tag:"Cold Shoulder",turns:3},
 bleed:{name:"Bleeding",tag:"Paper Cut, Spiritually",turns:5,dmg:1,max:3},
 soaked:{name:"Soaked",tag:"Soaked",turns:3},
 psychic:{name:"Psychic",tag:"Per My Previous Email",turns:3}
};
var WEAPON_DTYPE={blowtorch:"burn",flamespat:"burn",tikitorch:"burn",extensioncord:"zap",orbital_sander:"zap",snowshovel:"chill",pizzacutter:"bleed",orbitaledger:"bleed",ptoreaper:"bleed",gardenhose:"soaked",pressurewand:"soaked",/* MOB-100 */firepoker:"burn",turkeyfryer:"burn",grillbrush:"burn",icescraper:"chill",thermowand:"chill",hedgetrimmer:"bleed",polesaw:"bleed",mowerblade:"bleed"};
var ARMOR_RESIST={apron:["burn"],overalls:["burn"],rubbergloves:["zap"],crocs:["zap"],beanie:["chill"],windbreaker:["chill"],flannel:["chill"],chestpad:["bleed"],elbowpads:["bleed"],steelboot:["bleed"],jeans:["bleed"],poncho:["soaked"],earprotection:["psychic"],sunglasses:["psychic"]};
var CREATURE_DTYPE={lawnmower_peak:"burn",birthday_party:"burn",vastco_sample_station:"burn",rogue_roomba:"zap",selfcheckout_sentinel:"zap",motion_sensor_light:"zap",thermostat_phantom:"chill",the_waterboy:"chill",paint_swatch_swarm:"bleed",assembly_instructions:"bleed",park_offleash_dog:"bleed",the_covenant:"psychic",violation_notice:"psychic",annual_meeting:"psychic",hall_monitor:"psychic",lingering_board_member:"psychic",nextdoor_post:"psychic"};
var CREATURE_IMMUNE={rogue_roomba:["bleed"],shopping_cart:["bleed"],aisle12_forklift:["bleed"],sale_sign_golem:["bleed"],fog_machine:["bleed"],trophy_case:["bleed"],mrs_kowalski_fish:["soaked"],morning_obligation:["psychic"],the_wait:["psychic"]};
var CREATURE_WEAK={mrs_kowalski_fish:["zap"],permission_slip:["burn"],permission_form:["burn"],assembly_instructions:["burn"],neighborhood_newsletter:["burn"],violation_notice:["burn"],the_check:["burn"],childrens_menu:["burn"]};

/* ===== TRAPS ===== */
const TRAPS_DEF=[
 {id:"hoa_notice",sprite:SPR_TRAP_HOA,name:"HOA Violation Notice",detect:2,dmg:0,status:"hangry",dtype:"psychic",desc:"Psychic damage only. But it lingers."},
 {id:"lego",sprite:SPR_TRAP_LEGO,name:"Scattered Building Bricks",detect:3,dmg:4,status:"knee",dtype:"bleed",desc:"The ancient enemy of bare feet and peace of mind."},
 {id:"wires",sprite:SPR_TRAP_WIRES,name:"Tangle of Extension Cords",detect:2,dmg:3,dtype:"zap",desc:"Trip hazard. The surge protector is somewhere in there."},
 {id:"wet_floor",sprite:SPR_TRAP_WET,name:"Unmarked Wet Floor",detect:3,dmg:2,status:"soaked",desc:"No sign. Of course there's no sign."},
 {id:"recall_notice",sprite:SPR_TRAP_RECALL,name:"Product Recall Notice",detect:1,dmg:0,status:"jitters",desc:"The thing you use every day. Always has been recalled."},
 {id:"popup_ad",sprite:SPR_TRAP_POPUP,name:"Unskippable Ad",detect:1,dmg:0,status:"rooted",desc:"Fifteen seconds. Cannot be dismissed. Will not be dismissed."},
 {id:"brown_substance_trap",sprite:SPR_TRAP_BROWN,name:"Unknown Brown Substance (Floor)",detect:1,dmg:2,status:"soaked",desc:"The floor is wet. In a way that implies a specific kind of source. You know. We both know. Step around it next time."},
 {id:"syrup",sprite:SPR_TRAP_SYRUP,name:"Spilled Pancake Syrup",detect:2,dmg:0,status:"slowed",turns:5,desc:"Somebody made pancakes. Somebody did not wipe up. Dial-Up Legs for 5 turns. MOB-148."},/* MOB-148 run B: placed before poop_bomb so the Dog Walker code that looks it up by id is unchanged */
 {id:"doorway",sprite:SPR_TRAP_DOORWAY,name:"The Doorway Effect",detect:2,dmg:0,forget:true,desc:"An ordinary threshold with a terrible power. Step through it and the map of this floor leaves with whatever he came in here for. Only what he can see right now stays. MOB-160."},/* MOB-160: placed before poop_bomb, like syrup */
 {id:"poop_bomb",sprite:SPR_TRAP_POOP,name:"Dog Walker Special",detect:2,dmg:3,status:"soaked",desc:"The dog has been here. The evidence is comprehensive, fragrant, and centered exactly where you needed to step. The walker has already rounded the corner and cannot hear you."}
];

/* ===== DADISMS (Book of Dadvice) ===== */
const DADISMS=[
 {id:"char",name:"Char It",classes:["grill"],cost:3,kind:"dmg",power:9,desc:"Scorch an adjacent foe for big fire damage."},
 {id:"standmeat",name:"Stand Near the Meat",classes:["grill"],cost:2,kind:"buff",status:"regen",turns:6,desc:"Everything is under control. Regenerate HP for a while."},
 {id:"improv",name:"Improvised Solution",classes:["diy"],cost:2,kind:"random",desc:"60% great, 35% worse, 5% structural. Outcome unknown."},
 {id:"goodenough",name:"Good Enough",classes:["diy"],cost:2,kind:"heal",power:10,desc:"Patch yourself up. +10 HP. Close enough."},
 {id:"reboot",name:"Turn It Off and On Again",classes:["tech"],cost:3,kind:"stun",turns:3,desc:"Stun an adjacent foe. Works on everything but printers."},
 {id:"firmware",name:"Mandatory Firmware Update",classes:["tech"],cost:5,kind:"rootall",turns:2,desc:"All enemies pause for an update they did not request."},
 {id:"onemore",name:"One More Rep",classes:["gym"],cost:3,kind:"buff",status:"atkup",turns:5,desc:"+3 ATK. Health is a mindset."},
 {id:"preworkout",name:"Scoop of Pre-Workout",classes:["gym"],cost:2,kind:"heal",power:8,desc:"+8 HP and a tingling face."},
 {id:"dadscan",name:"Dad Scan",classes:["tactical"],cost:3,kind:"scan",desc:"Reveal the whole floor and every foe's health."},
 {id:"flashlight",name:"Tactical Flashlight",classes:["tactical"],cost:2,kind:"blind",turns:2,desc:"Blind adjacent foes. And yourself a little."},
 {id:"backinmyday",name:"Back In My Day",classes:["grill","diy","tech","gym","tactical","sports","yard","gpaw"],cost:2,kind:"aoe",power:4,desc:"Nostalgia damage to all nearby. Effects increase yearly."},
 {id:"guard",name:"Assume Tactical Stance",classes:["tactical","gym"],cost:2,kind:"buff",status:"guard",turns:5,desc:"+2 DEF. You saw this coming."},
 {id:"sideline_yell",name:"Sideline Tirade",classes:["sports"],cost:3,kind:"stun",turns:3,desc:"Question the officiating at a volume that stuns an adjacent foe. The call does not change. They never do."},
 {id:"orange_slices",name:"Halftime Orange Slices",classes:["sports"],cost:2,kind:"buff",status:"regen",turns:6,desc:"Citrus, quartered, distributed at the half. Regenerate HP for a while."},
 {id:"mow_down",name:"Mow It Down",classes:["yard"],cost:3,kind:"dmg",power:10,desc:"The mower meets an adjacent foe. Two-cycle justice. Bag sold separately."},
 {id:"sprinkler",name:"Activate The Sprinklers",classes:["yard"],cost:4,kind:"rootall",turns:2,desc:"The in-ground system engages on schedule. Everything nearby stops to get out of water it did not expect."}

,
 // ── NIGHTLY ADDITIONS (2026-06-22) N7 ──
 {id:"dad_sneeze",name:"The Dad Sneeze",classes:["grill","diy","tech","gym","tactical","sports","yard","gpaw"],cost:2,kind:"knockback",power:3,desc:"An involuntary, full-body detonation that launches an adjacent foe backward. No warning. No apology. No encore. Bless you."},
 /* MOB-102: the G-paw's own two (every Dadism costs him 1 less Patience and his Back In My Day hits +3: m102Dz in js/game.js) */
 {id:"allfields",name:"This Was All Fields",classes:["gpaw"],cost:4,kind:"rootview",turns:2,desc:"All foes in view stop for 2 turns. He gestures at the dungeon and describes the pasture that used to be here. Everything nearby stops to picture it."},
 {id:"butterscotch",name:"Butterscotch From the Coat Pocket",classes:["gpaw"],cost:2,kind:"heal",power:10,desc:"+10 HP, and +10 HP to a companion traveling with him (no extra Patience). Slightly linty. Deeply restorative. He has one for you too, if you ask nicely."},
 /* MOB-146 (KBP 2026-12-15): Dadisms that patch the equipped weapon (kind "repair"); m146:true = a run saved before MOB-146 learns them on Continue */
 {id:"percussive",name:"Percussive Maintenance",m146:true,classes:["grill","diy","tech","gym","tactical","sports","yard","gpaw"],cost:2,kind:"repair",power:15,desc:"+15 condition on the equipped weapon. He hits it against the wall. It is better. Nobody can explain why."},
 {id:"wiggle",name:"It Just Needs a Wiggle",m146:true,classes:["diy"],cost:1,kind:"repair",power:10,desc:"+10 condition on the equipped weapon. Righty-tighty. Lefty-loosey. Wiggly-fixy."},
 /* MOB-157 (MOB-117 plan item 5): Dadisms that slow creatures (kind "slow"; m157:true = a run saved before MOB-157 learns them on Continue) */
 {id:"tell_story",name:"Let Me Tell You a Story",m157:true,classes:["grill","diy","tech","gym","tactical","sports","yard","gpaw"],cost:3,kind:"slow",reach:"view",r:3,turns:4,desc:"Every creature you can see within 3 tiles runs at half speed for 4 turns. The story starts in 1987 and does not get to the point. They stop to listen anyway."},
 {id:"low_and_slow",name:"Low and Slow",m157:true,classes:["grill"],cost:2,kind:"slow",reach:"adj",turns:6,desc:"One adjacent foe runs at half speed for 6 turns. Some things cannot be rushed. He has decided this is one of them."},
 {id:"delay_of_game",name:"Delay of Game",m157:true,classes:["sports"],cost:2,kind:"slow",reach:"one",r:4,turns:5,desc:"The nearest foe you can see within 4 tiles runs at half speed for 5 turns. He asks to see the replay. There is no replay."},
 // Learnable dadisms — acquired via dadism scrolls; not assigned at class start
 {id:"the_nod",name:"The Nod",learnable:true,classes:[],cost:2,kind:"buff",status:"guard",turns:4,desc:"+2 DEF. A single downward head movement communicating respect, acknowledgment, and quiet authority. No words. They were not needed."},
 {id:"walk_it_off",name:"Walk It Off",learnable:true,classes:[],cost:3,kind:"heal",power:12,desc:"+12 HP. He has been walking it off since 1987. It has never once not eventually worked."},
 {id:"disappointed_look",name:"The Disappointed Look",learnable:true,classes:[],cost:3,kind:"stun",turns:3,desc:"A look that has silenced rooms, ended arguments, and once stopped a ceiling fan mid-spin. Stuns an adjacent foe for 3 turns."},
 {id:"the_handshake",name:"Firm Handshake",learnable:true,classes:[],cost:3,kind:"dmg",power:8,desc:"He learned it from his father. His father learned it from his. The lineage delivers 8 damage and expects eye contact."},
 {id:"watched_video",name:"I Watched A Video",learnable:true,classes:[],cost:2,kind:"random",desc:"He watched a video. A whole one. It may or may not apply. Outcome: unpredictable. Confidence: maximum."},
 {id:"fix_it_later",name:"I'll Fix It Later",learnable:true,classes:[],cost:1,kind:"heal",power:6,desc:"+6 HP. A temporary measure. He is aware it is temporary. This awareness has not changed the approach."},
 {id:"dad_joke_power",name:"Dad Joke (Deployed)",learnable:true,classes:[],cost:4,kind:"aoe",power:5,desc:"He tells it. The whole floor hears it. The groan travels 3 tiles and deals 5 damage to all nearby enemies. The joke was poor. The damage is real."},
 {id:"its_fine",name:"It's Fine",learnable:true,classes:[],cost:2,kind:"buff",status:"regen",turns:5,desc:"Everything is fine. He is regenerating HP. This is fine. It is all fine. The situation is fine and he is fine."},
 {id:"count_heads",name:"Count Heads",learnable:true,classes:[],cost:3,kind:"scan",desc:"He counts. Then counts again. Then counts the exits, the threats, and the ceiling tiles. Everything on this floor: revealed."},
 {id:"found_shortcut",name:"Found A Shortcut",learnable:true,classes:[],cost:4,kind:"rootall",turns:2,desc:"This is not a shortcut. It has never been a shortcut. The announcement of it has confused all nearby enemies for 2 turns while they process the claim."},
 {id:"ask_your_doctor",name:"Ask Your Doctor",learnable:true,classes:[],cost:2,kind:"buff",status:"guard",turns:4,desc:"+2 DEF for 4 turns. He has seen the ad four hundred times. He recites the side effects out loud, in order, at speed. Everything nearby keeps its distance, mostly out of concern."}

];

/* ===== RECIPES (combine two items) ===== */
/* MOB-40 (2026-11-17): tier 1 = two non-crafted items (any time). tier:2 = a crafted result + an item; it cannot be tried
   until its YallTube video has revealed it (game.knownRecipes). Crafted results get their own ids and crafted:true (tryCraft). */
function _rspr(id){const L=[WEAPONS,ARMORS,CHARMS];for(const A of L){const f=A.find(x=>x.id===id);if(f&&f.sprite)return f.sprite;}return undefined;}
const RECIPES=[
 {a:"ducttape",b:"plunger",out:{kind:"weapon",id:"plunger_reinforced",name:"Reinforced Plunger",atk:7,desc:"Duct tape makes it a weapon of consequence."},desc:"Duct Tape + Plunger."},
 {a:"ducttape",b:"rake",out:{kind:"weapon",id:"rake_taped",name:"Taped-Up Rake",atk:6,desc:"It holds. Barely. Enough."},desc:"Duct Tape + Rake."},
 {a:"propane",b:"spatula",out:{kind:"weapon",id:"flamespat",name:"The Flame Spatula",atk:9,desc:"OSHA has questions. The burgers do not."},lock:"grill",desc:"Propane + Spatula (Grillmaster only)."},
 {a:"meatball",b:"propane",out:{kind:"consumable",id:"charball",name:"Charred Mega-Meatball",heal:18,throw:{dmg:9},desc:"+18 HP or a 9-dmg projectile of glory."},bonus:"grill",desc:"Meatball + Propane."},
 {a:"coffee",b:"energy",out:{kind:"consumable",id:"supercoffee",name:"Double-Fisted Coffee",heal:6,moxie:8,hydrate:15,causes:"jitters",desc:"+6 HP, +8 Patience. Heart rate: academic."},desc:"Coffee + Energy Drink."},
 {a:"gatorade",b:"pedialyte",out:{kind:"consumable",id:"daderade",name:"Daderade",heal:8,hydrate:60,cures:["hangry","hangover","thirst"],desc:"Maximum electrolytes. The science is real."},desc:"Blue Electrolyte Drink + Kids' Electrolyte Solution."},
 {a:"ziptie",b:"battery",explosive:true,out:{kind:"object",id:"zapbundle",sprite:SPR_R_ZAPBUNDLE,name:"Zip-Tied Battery Bundle",throw:{dmg:7},desc:"Throwable (7 dmg). 100% safe. 0% warranty."},desc:"Zip Ties + Battery."},
 {a:"wd40",b:"blowtorch",out:{kind:"weapon",id:"flamespray",name:"WG-40 Torch",atk:8,throw:{dmg:5},desc:"Not intended for this. Definitely for this."},desc:"WG-40 + Mini Blowtorch."}
,
 // ── NIGHTLY ADDITIONS (2026-06-18) ──
 {a:"acetaminophen",b:"ibuprofen",out:{kind:"consumable",id:"dadrelief",name:"Maximum Dad Relief Protocol",defBuff:8,invincible:8,heal:5,desc:"+5 HP. DEF +8 for 8 turns. Briefly immune to regret. The directions said not to combine these. He combined them."},desc:"Acetaminophen + Ibuprofen (do not take on an empty stomach)."},
 {a:"ziptie",b:"hdmi",out:{kind:"object",id:"hdmi_flail",sprite:SPR_R_HDMIFLAIL,name:"Tangled HDMI Flail",throw:{dmg:9,range:6},desc:"Throwable (9 dmg). The cable works now that it has been weaponized."},desc:"Zip Ties + HDMI Cable."},
 {a:"ducttape",b:"aabattery",out:{kind:"consumable",id:"taped_torch",name:"Improvised Flashlight",heal:0,moxie:4,desc:"+4 Patience. Actually works. He is unreasonably proud of this.",nourish:0},desc:"Duct Tape + AA Battery."},
 {a:"coffee",b:"gatorade",out:{kind:"consumable",id:"dadboost",name:"The Dad Boost",heal:8,hydrate:30,moxie:5,causes:"jitters",desc:"+8HP, +5 Patience, hydrate 30. Also: The Jitters. You cannot have everything."},desc:"Coffee + Blue Electrolyte Drink."},
 {a:"propane",b:"wd40",explosive:true,out:{kind:"object",id:"flamethrower_rig",sprite:SPR_R_FLAMERIG,name:"The Regrettable Flamethrower Rig",throw:{dmg:12,range:7},desc:"Throwable (12 dmg). Warranty: absolutely void. OSHA: unaware.",classes:["diy","tactical"]},classes:["diy","tactical"],desc:"Propane + WG-40 (DIY / Tactical only)."},
 {a:"screws",b:"plywood",out:{kind:"object",id:"barricade",sprite:SPR_R_BARRICADE,name:"Plywood Barricade",placeable:true,trapId:"barricade",desc:"Placeable. Blocks a tile. Enemies must go around. Structurally questionable. Tactically sound."},classes:["diy","tactical","tech"],desc:"Screws + Plywood (Handy classes only)."}
,
 // -- NIGHTLY ADDITIONS (2026-06-18 PM) -- Acetaminophen + Alcohol: a mild reaction of sorts --
 {a:"acetaminophen",b:"flask",out:{kind:"consumable",id:"badreaction",name:"Unlabeled Fizzing Concoction",reaction:5,desc:"It fizzed when it shouldn't have. The label told me not to do this."},desc:"Acetaminophen + Whiskey."},
 {a:"acetaminophen",b:"lightbeer",out:{kind:"consumable",id:"badreaction",name:"Unlabeled Fizzing Concoction",reaction:5,desc:"It fizzed when it shouldn't have. The label told me not to do this."},desc:"Acetaminophen + Light Beer."},
 {a:"acetaminophen",b:"beercan",out:{kind:"consumable",id:"badreaction",name:"Unlabeled Fizzing Concoction",reaction:5,desc:"It fizzed when it shouldn't have. The label told me not to do this."},desc:"Acetaminophen + Warm Beer."},
 // ── NIGHTLY ADDITIONS (2026-06-21) N6 recipes ──
 {a:"ducttape",b:"horseshoe",out:{kind:"weapon",id:"luckymace",name:"Duct-Taped Horseshoe Mace",atk:7,desc:"Luck, taped to a handle. The handle is also tape. It connects with authority."},desc:"Duct Tape + Horseshoe."},
 {a:"coffee",b:"proteinbar",out:{kind:"consumable",id:"prefuel",name:"Pre-Run Fuel",heal:6,moxie:6,nourish:25,causes:"jitters",desc:"+6 HP, +6 Patience. The breakfast of men who say they will 'just do a quick loop.'"},desc:"Coffee + Protein Bar."},
 {a:"wd40",b:"horseshoe",out:{kind:"object",id:"slick_shoe",sprite:SPR_R_SLICKSHOE,name:"Lubricated Throwing Shoe",throw:{dmg:9,range:6},desc:"Throwable (9 dmg, long range). Frictionless. Flies further than physics strictly permits."},desc:"WG-40 + Horseshoe."},
 {a:"propane",b:"frozen_burger",out:{kind:"consumable",id:"grillburger",name:"Properly Grilled Burger",heal:22,nourish:50,desc:"+22 HP. Cooked to a temperature he refuses to disclose. It is perfect. It is always perfect."},bonus:"grill",desc:"Propane + Frozen Burger Patty."},
 {a:"propane",b:"golf_ball",out:{kind:"object",id:"flaming_drive",sprite:SPR_R_FLAMINGTEE,name:"Flaming Tee Shot",throw:{dmg:11,range:7},desc:"Throwable (11 dmg, long range). A golf ball, but on fire, and somehow personally offended. Fore."},lock:"grill",desc:"Propane + Golf Ball (Grillmaster only)."},
 {a:"screws",b:"bowling_ball",out:{kind:"object",id:"spiked_ball",sprite:SPR_R_SPIKEDBALL,name:"Screw-Studded Bowling Ball",throw:{dmg:13},desc:"Throwable (13 dmg). Fourteen mystery screws, finally employed. The project was always this."},classes:["diy","tactical"],desc:"Screws + Bowling Ball (DIY / Tactical only)."},
 // ── NIGHTLY ADDITIONS (2026-07-03) — Armor Fusion Program: two garments enter, one garment leaves ──
 {a:"knee_sleeves",b:"pt_legs",out:{kind:"armor",id:"cargo_compression",name:"Tactical Compression Cargo System",slot:"legs",def:2,cap:2,kneeRelief:true,baseRarity:"Rare",sprite:SPR_A_CARGOSHORTS,desc:"+2 DEF, +2 slots, knees fully insured. The sleeves go under the shorts. He will explain the layering system to anyone who slows down."},desc:"Compression Knee Sleeves + Cargo Shorts."},
 {a:"baseballcap",b:"sunglasses",out:{kind:"armor",id:"umpire_stack",name:"The Umpire Stare (Full Assembly)",slot:"head",per:3,wis:1,baseRarity:"Rare",sprite:SPR_A_DADCAP,desc:"+3 PER, +1 WIS. Cap over wraparounds. He can now disagree with a call from 200 feet, silently, in a way everyone feels."},desc:"Dad Cap + Wraparound Sunglasses."},
 {a:"pt_grip",b:"sandals",out:{kind:"armor",id:"socks_sandals_final",name:"Socks and Sandals: Final Form",slot:"feet",def:2,wis:1,per:1,baseRarity:"Epic",sprite:SPR_A_TUBESOCKS,desc:"+2 DEF, +1 WIS, +1 PER. The fusion society feared. Comfort so complete it deflects blows and fashion criticism alike."},desc:"Tube Socks + Sandals. The prophecy fulfills itself."},
 {a:"glovework",b:"rubbergloves",out:{kind:"armor",id:"double_gloves",name:"The Double-Glove Guarantee",slot:"arms",def:3,atk:1,baseRarity:"Rare",sprite:SPR_A_WORKGLOVES,desc:"+3 DEF, +1 ATK. Rubber under leather. Waterproof, gripproof, excuse-proof. 'Two is one and one is none,' he says, incorrectly attributing it."},desc:"Work Gloves + Rubber Dishwashing Gloves."},
 {a:"fleece",b:"highvis",out:{kind:"armor",id:"highvis_fleece",name:"High-Vis Fleece of Managed Expectations",slot:"torso",def:3,wis:1,per:1,baseRarity:"Rare",sprite:SPR_A_FLEECE,desc:"+3 DEF, +1 WIS, +1 PER. Visible from space, insulated to 40 degrees, pockets fully redundant. Business casual for the apocalypse."},desc:"Fleece Vest + High-Vis Safety Vest."},
 {a:"hardhat",b:"earprotection",out:{kind:"armor",id:"osha_helm",name:"Full Compliance Helm",slot:"head",def:3,wis:1,baseRarity:"Rare",sprite:SPR_A_HARDHAT,desc:"+3 DEF, +1 WIS. Head protected. Ears protected. Opinions unprotected and flowing freely, since he can no longer hear the responses."},desc:"Hard Hat + Hearing Protection Muffs."},
 {a:"flannel",b:"apron",out:{kind:"armor",id:"grillfather_vest",name:"Vestments of the Grillfather",slot:"torso",def:4,atk:2,baseRarity:"Epic",sprite:SPR_A_CHESTPAD,desc:"+4 DEF, +2 ATK. Flannel beneath apron: the sacred layering. Someday, and that day may come at the cookout, it will ask a favor of you."},desc:"Lumberjack Flannel + Grilling Apron."},
 {a:"kneebrace",b:"sweatpants",out:{kind:"armor",id:"ortho_sweats",name:"Orthopedic Leisure Command Trousers",slot:"legs",def:2,cap:1,wis:1,baseRarity:"Rare",sprite:SPR_A_KHAKIPANTS,desc:"+2 DEF, +1 slot, +1 WIS. The brace goes over the sweatpants. Medically inadvisable. Spiritually correct."},desc:"Knee Brace + Elastic-Waist Sweatpants."},
 {a:"steelboot",b:"steeltoe",out:{kind:"armor",id:"reunited_boots",name:"The Reunited Pair",slot:"feet",def:3,atk:2,baseRarity:"Epic",sprite:SPR_A_STEELBOOTS,desc:"+3 DEF, +2 ATK. The single boot has found its family. Somewhere in the garage, a shelf grieves. The set is complete. Nothing else in his life is."},desc:"Steel-Toe Boots + The Single One. It was in the garage. It was always in the garage."},
 {a:"utility_belt",b:"pt_measure",out:{kind:"armor",id:"prep_belt",name:"The Belt of Infinite Preparedness",slot:"arms",cap:3,per:2,baseRarity:"Rare",sprite:SPR_A_TAPEMEASURE,desc:"+3 slots, +2 PER. Every clip occupied. Every scenario considered. Sits below the waistline at an angle physics has agreed not to discuss."},desc:"Utility Belt + Tape Measure (Belt Clip)."},
 {a:"windbreaker",b:"beanie",out:{kind:"armor",id:"thermo_hood",name:"The 64-Degree Doctrine Hood",slot:"head",def:2,wis:1,per:1,baseRarity:"Rare",sprite:SPR_A_HARDHAT,desc:"+2 DEF, +1 WIS, +1 PER. A beanie reinforced with windbreaker lining. The thermostat stays at 64. This is the compromise. He is thriving. Ask him."},desc:"Windbreaker + Winter Beanie. The thermostat is non-negotiable."},
 // -- MOB-40 (2026-11-17): expanded crafting, tier 1 (approved by KBP 2026-11-17, with his changes) --
 {a:"ducttape",b:"broomhandle",out:{kind:"weapon",id:"broom_spear",name:"The Broom of Structural Overconfidence",atk:7,sprite:_rspr("broomhandle"),desc:"It was a broom. It is now a spear with a cleaning history."},desc:"Duct Tape + Broom Handle."},
 {a:"ziptie",b:"spatula",out:{kind:"weapon",id:"spatula_reinforced",name:"Reinforced Spatula",atk:6,sprite:_rspr("spatula"),desc:"Zip-tied at the stress points. It no longer bends when he flips with conviction."},desc:"Zip Ties + Spatula."},
 {a:"ducttape",b:"brick",out:{kind:"object",id:"taped_brick",sprite:SPR_R_TAPEDBRICK,name:"Taped Brick (Return Address Included)",throw:{dmg:10,returns:3},desc:"Throwable (10 dmg). Comes back to you 3 turns after it is thrown. Technically mail."},desc:"Duct Tape + Half a Brick."},
 {a:"wd40",b:"caulkgun",out:{kind:"weapon",id:"caulk_cannon",name:"The Lubricated Caulk Cannon",atk:8,reach:2,sprite:_rspr("caulkgun"),desc:"Reach 2. Nothing will ever stick to it again, including blame."},desc:"WG-40 + Caulk Gun."},
 {a:"battery",b:"extensioncord",out:{kind:"weapon",id:"live_cord",name:"The Live Extension Cord",atk:10,reach:4,sprite:_rspr("extensioncord"),desc:"He tested it with his tongue. It works."},classes:["diy","tactical","tech"],desc:"9-Volt Battery + Extension Cord (DIY / Tactical / Tech only)."},
 {a:"hdmi",b:"extensioncord",out:{kind:"object",id:"cable_knot",sprite:SPR_R_CABLEKNOT,name:"The Entertainment Center Knot",throw:{dmg:8,status:"root"},desc:"Throwable (8 dmg). The target cannot move for 2 turns. Nobody has ever untangled one. Nobody will."},desc:"Tangled HDMI Cables + Extension Cord."},
 {a:"ziptie",b:"golf_ball",out:{kind:"object",id:"bolas",sprite:SPR_R_BOLAS,name:"Bolas of the Back Nine",throw:{dmg:8,range:6},desc:"Throwable (8 dmg, range 6). Fore, and also aft."},desc:"Zip Ties + Golf Ball."},
 {a:"coffee",b:"crockpot",out:{kind:"consumable",id:"stew_coffee",name:"Stew-Strength Coffee",heal:14,nourish:40,hydrate:20,causes:"jitters",desc:"+14 HP. Breakfast and lunch, braised. Also: The Jitters."},desc:"Coffee + Slow Cooker Stew."},
 {a:"propane",b:"coldpizza",out:{kind:"consumable",id:"pizza_reheated",name:"Pizza, Reheated Correctly",heal:16,nourish:45,desc:"+16 HP. The microwave was never an option."},bonus:"grill",desc:"Propane + Cold Pizza."},
 {a:"propane",b:"hotdog",out:{kind:"consumable",id:"grilled_hotdog",name:"An Actually Grilled Hot Dog",heal:14,nourish:40,desc:"+14 HP. Redeemed by fire."},bonus:"grill",desc:"Propane + Gas Station Hot Dog."},
 {a:"banana",b:"proteinbar",out:{kind:"consumable",id:"banana_bar",name:"The Post-Workout Banana Bar",heal:10,nourish:35,moxie:3,desc:"+10 HP, +3 Patience. The workout is implied."},desc:"Banana + Protein Bar."},
 {a:"icyhot",b:"kneebrace",out:{kind:"armor",id:"menthol_knee",name:"The Menthol Knee Command",slot:"legs",def:3,kneeRelief:true,baseRarity:"Rare",sprite:_rspr("kneebrace"),desc:"+3 DEF, knee relief. He can feel it working. Everyone can smell it working."},desc:"Menthol Heat Rub + Knee Brace."},
 {a:"epsom",b:"hose_water",out:{kind:"consumable",id:"recovery_soak",name:"Backyard Recovery Soak",heal:18,cures:["back"],desc:"+18 HP, cures The Back. Taken in a kiddie pool, with dignity."},desc:"Epsom Salt + Garden Hose Water."},
 {a:"ginger_ale",b:"antacid",out:{kind:"consumable",id:"stomach_protocol",name:"The Settled Stomach Protocol",heal:8,cures:["hangry","hangover"],desc:"+8 HP, cures Hangry and Hangover. Mom's remedy, Dad's branding."},desc:"Flat Ginger Ale + Antacid Tablet."},
 {a:"applejuice",b:"pedialyte",out:{kind:"consumable",id:"juicebox_reserve",name:"Juice Box Reserve (Confiscated)",heal:6,hydrate:50,desc:"+6 HP, hydrate 50. Taken from the team cooler. The team will recover."},desc:"Juice Pouch + Kids' Electrolyte Solution."},
 {a:"kombucha",b:"ginger_ale",out:{kind:"consumable",id:"wellness_tonic",name:"Garage-Fermented Wellness Tonic",heal:10,reaction:3,desc:"+10 HP. Could be medicine. Could be a science fair."},desc:"Kombucha + Flat Ginger Ale."},
 {a:"dinnermints",b:"coffee",out:{kind:"consumable",id:"meeting_breath",name:"Meeting-Ready Breath",moxie:8,desc:"+8 Patience. Ready to circle back. Ready to touch base."},desc:"Restaurant Mints + Coffee."},
 {a:"ziptie",b:"rubbergloves",out:{kind:"armor",id:"ziptie_gauntlets",name:"Zip-Tied Gauntlets of Mild Inconvenience",slot:"arms",def:3,breakOnRemove:true,baseRarity:"Rare",sprite:_rspr("rubbergloves"),desc:"+3 DEF. They will not come off. This was not the plan. (Taking them off breaks them.)"},desc:"Zip Ties + Rubber Gloves."},
 {a:"bandana",b:"sunglasses",out:{kind:"armor",id:"weekend_rider",name:"The Weekend Rider",slot:"head",def:1,per:2,wis:1,baseRarity:"Rare",sprite:_rspr("bandana"),desc:"+1 DEF, +2 PER, +1 WIS. He has never owned a motorcycle. He has opinions about them."},desc:"Dad Bandana + Wraparound Sunglasses."},
 {a:"denimshirt",b:"jeans",out:{kind:"armor",id:"denim_tux",name:"The Denim Tuxedo",slot:"torso",def:4,baseRarity:"Epic",sprite:_rspr("denimshirt"),desc:"+4 DEF. Formalwear for occasions that involve a tailgate."},desc:"Denim Shirt + Relaxed-Fit Jeans."},
 {a:"overalls",b:"flannel",out:{kind:"armor",id:"project_uniform",name:"The Weekend Project Uniform",slot:"legs",def:3,cap:1,wis:1,baseRarity:"Rare",sprite:_rspr("overalls"),desc:"+3 DEF, +1 slot, +1 WIS. Three projects old. Four projects behind."},desc:"Painter's Overalls + Lumberjack Flannel."},
 {a:"crocs",b:"pt_grip",out:{kind:"armor",id:"socked_clogs",name:"Sport-Mode Clogs, Socked",slot:"feet",def:2,per:1,baseRarity:"Rare",sprite:_rspr("pt_grip"),desc:"+2 DEF, +1 PER. The strap is back. The feet are warm. Things are serious."},desc:"Foam Clogs + Tube Socks."},
 {a:"poncho",b:"windbreaker",out:{kind:"armor",id:"weather_opinion",name:"The Two-Layer Weather Opinion",slot:"torso",def:3,per:1,baseRarity:"Rare",sprite:_rspr("windbreaker"),desc:"+3 DEF, +1 PER. He checked four forecasts. All four were wrong. He was ready anyway."},desc:"Rain Poncho + Windbreaker."},
 {a:"elbowpads",b:"glovework",out:{kind:"armor",id:"arm_insurance",name:"Full Arm Insurance Policy",slot:"arms",def:4,baseRarity:"Rare",sprite:_rspr("glovework"),desc:"+4 DEF. Deductible: his pride."},desc:"Elbow Pads + Work Gloves."},
 {a:"safety_glasses",b:"hardhat",out:{kind:"armor",id:"site_supervisor",name:"The Site Supervisor",slot:"head",def:3,per:1,baseRarity:"Rare",sprite:_rspr("hardhat"),desc:"+3 DEF, +1 PER. He is not in charge. He is dressed as if he were."},desc:"Safety Glasses + Hard Hat."},
 {a:"keychain",b:"lanyard",out:{kind:"charm",id:"lanyard_keys",name:"The Lanyard of Forty-Five Keys",wear:"neck",per:2,cap:1,baseRarity:"Rare",desc:"+2 PER, +1 slot: both charms in one charm slot. One of them opens something. He will find out what."},desc:"Keychain (45 Keys) + Membership Lanyard."},
 // -- MOB-40 tier 2: a crafted result + an item; each needs its YallTube video first --
 {tier:2,a:"ducttape",b:"plunger_reinforced",out:{kind:"weapon",id:"plunger_dual",name:"Dual Reinforced Plunger",atk:9,sprite:_rspr("plunger"),desc:"Reinforced, then reinforced again. The second layer of tape is load-bearing."},desc:"Duct Tape + Reinforced Plunger."},
 {tier:2,a:"plunger_reinforced",b:"ziptie",out:{kind:"weapon",id:"plunger_notice",name:"The Plunger of Final Notice",atk:11,sprite:_rspr("plunger"),desc:"The clog has been warned."},desc:"Reinforced Plunger + Zip Ties."},
 {tier:2,a:"spatula_reinforced",b:"spatula",out:{kind:"weapon",id:"double_spatula",name:"Zip-Tied Double Spatula",atk:12,sprite:_rspr("spatula"),desc:"Two spatulas, one handle. Flipping capacity doubled. Judgment halved."},bonus:"grill",desc:"Reinforced Spatula + Spatula."},
 {tier:2,a:"flamespat",b:"apron",out:{kind:"weapon",id:"grill_scepter",name:"The Grillfather's Scepter",atk:13,sprite:_rspr("spatula"),desc:"The burgers bow."},lock:"grill",desc:"The Flame Spatula + Grilling Apron (Grillmaster only)."},
 {tier:2,a:"rake_taped",b:"extensioncord",out:{kind:"weapon",id:"rake_long",name:"The Rake of Long Reach",atk:9,reach:2,sprite:_rspr("rake"),desc:"Reach 2. The leaves will be dealt with from a safe distance."},desc:"Taped-Up Rake + Extension Cord."},
 {tier:2,a:"supercoffee",b:"energy",out:{kind:"consumable",id:"triple_fist",name:"The Triple Fist",heal:8,moxie:14,causes:"jitters",causesTurns:28,desc:"+8 HP, +14 Patience. The Jitters, twice as long. Not a beverage. A decision."},desc:"Double-Fisted Coffee + Energy Drink."},
 {tier:2,a:"daderade",b:"coconut_water",out:{kind:"consumable",id:"daderade_reserve",name:"Daderade Reserve",heal:14,hydrate:90,cures:["hangry","hangover","thirst"],desc:"+14 HP, hydrate 90, cures Hangry, Hangover and The Thirst. Aged in a garage fridge."},desc:"Daderade + Coconut Water."},
 {tier:2,a:"zapbundle",b:"extensioncord",out:{kind:"object",id:"lightning_lasso",sprite:SPR_R_LASSO,name:"The Lightning Lasso",throw:{dmg:12,range:6,keep:true},desc:"Throwable (12 dmg, range 6). Does not break: it lands where it hits. He cannot explain it. He will not stop."},desc:"Zip-Tied Battery Bundle + Extension Cord."},
 {tier:2,a:"luckymace",b:"lucky_coin",out:{kind:"weapon",id:"luck_mace",name:"The Mace of Unreasonable Luck",atk:10,critPct:5,sprite:_rspr("hexhammer"),desc:"+5% critical hits (double damage). Heads up. Always heads up."},desc:"Duct-Taped Horseshoe Mace + Lucky Penny."},
 {tier:2,a:"grillburger",b:"coldpizza",out:{kind:"consumable",id:"pizza_burger",name:"The Pizza Burger Incident",heal:35,nourish:80,desc:"+35 HP. It happened at the cookout. Nobody talks about it. Everybody wants another."},bonus:"grill",desc:"Properly Grilled Burger + Cold Pizza."},
 {tier:2,a:"cargo_compression",b:"utility_belt",out:{kind:"armor",id:"cargo_singularity",name:"The Cargo Singularity",slot:"legs",def:3,cap:5,kneeRelief:true,baseRarity:"Legendary",sprite:SPR_A_CARGOSHORTS,desc:"+3 DEF, +5 slots, knee relief. Pockets inside pockets. Somewhere in there is the remote."},desc:"Tactical Compression Cargo System + Utility Belt."},
 {tier:2,a:"socks_sandals_final",b:"crocs",out:{kind:"armor",id:"final_final_form",name:"The Final Final Form",slot:"feet",def:3,wis:2,per:1,baseRarity:"Legendary",sprite:SPR_A_TUBESOCKS,desc:"+3 DEF, +2 WIS, +1 PER. The prophecy had a sequel."},desc:"Socks and Sandals: Final Form + Foam Clogs."},
 {tier:2,a:"grillfather_vest",b:"highvis",out:{kind:"armor",id:"grillfather_mandate",name:"The Grillfather's High-Visibility Mandate",slot:"torso",def:5,atk:2,per:1,blindOnHit:25,baseRarity:"Legendary",sprite:SPR_A_CHESTPAD,desc:"+5 DEF, +2 ATK, +1 PER. A creature that hits him has a 25% chance to be blinded for 3 turns. Seen from orbit. Respected at the grill."},desc:"Vestments of the Grillfather + High-Vis Vest."},
 {tier:2,a:"osha_helm",b:"safety_glasses",out:{kind:"armor",id:"inspector_crown",name:"The Inspector's Crown",slot:"head",def:4,wis:1,per:2,baseRarity:"Legendary",sprite:SPR_A_HARDHAT,desc:"+4 DEF, +1 WIS, +2 PER. Every corner noticed. Every corner cut, noted."},desc:"Full Compliance Helm + Safety Glasses."},
 {tier:2,a:"slick_shoe",b:"horseshoe",out:{kind:"object",id:"ringer_pair",sprite:SPR_R_RINGERS,name:"Matched Pair of Ringers",throw:{dmg:10,range:7,hits:2,keep:true},desc:"Throwable (10 dmg, range 7, hits twice). Does not break: it lands where it hits. The backyard pit has never seen such form."},desc:"Lubricated Throwing Shoe + Rusted Horseshoe."},
 /* MOB-82 Run A (2026-11-30): crafted explosives. explosive:true marks the recipes whose failures can blow up (built in MOB-82 Run B). */
 {a:"dinnermints",b:"diet_cola",explosive:true,out:{kind:"object",id:"mint_geyser",name:"Mint-and-Cola Geyser",sprite:SPR_X_GEYSER,throw:{dmg:6,range:5,status:"soaked",boom:"push",push:2},desc:"Explosive, knockback (6 dmg + Soaked, shoves the target 2 tiles; range 5). It erupts with the confidence of an unsupervised science fair."},desc:"Restaurant Mints + Two-Liter of Diet Cola."},
 {a:"popcorn_kernels",b:"propane",explosive:true,out:{kind:"object",id:"popcorn_grenade",name:"Popcorn Kernel Grenade",sprite:SPR_X_POPCORN,throw:{dmg:2,range:5,boom:"area",r:1,linger:3},desc:"Explosive, area (3x3: 2 dmg a turn for 3 turns to everything standing in it, him included; range 5). It pops for three turns. Everyone in the area receives some."},desc:"Bag of Popcorn Kernels + Half-Full Propane Tank."},
 {a:"gas_can",b:"hdmi",explosive:true,out:{kind:"object",id:"mower_fuel",name:"The Lawnmower Fuel Situation",sprite:SPR_X_FUEL,throw:{dmg:10,range:5,status:"burn",boom:"area",r:1},desc:"Explosive, area (3x3: 10 dmg + Burning to everything in it, him included; range 5). The HDMI cable is the fuse. It is the only use anyone has ever found for it."},desc:"Gas Can (Mostly Fumes) + Tangled HDMI Cables."},
 {tier:2,a:"propane",b:"mower_fuel",explosive:true,bonus:"grill",out:{kind:"object",id:"grill_flareup",name:"The Grill Flare-Up of '09",sprite:SPR_X_FLAREUP,throw:{dmg:16,range:4,status:"burn",boom:"area",r:2,pushOut:1},desc:"Explosive, area (5x5: 16 dmg + Burning, and everything in it is shoved 1 tile out from the middle, him included; range 4). He still tells this story at parties. The eyebrows grew back. Mostly."},desc:"Half-Full Propane Tank + The Lawnmower Fuel Situation."}
];

/* ===== MOB-161 (KBP 2026-12-26; draft docs/MOB-161_crafting_draft.txt, built 2026-12-28): a bigger crafting book.
   Recipe kinds (rec.m161): "mod" = the gear piece rec.on stays itself and gains crafted mod rec.mod (the other item is used up);
   "dose" = a new consumable that heals and gives Dad a good status (out.m161st); "both" = a mod on rec.on and, at once, a status
   on Dad (rec.st) and/or the food or drink rec.eat eaten on the spot. Buff recipes roll the Wisdom curse after the usual success roll:
   curse = max(curseMin, curseBase - curseStep x WIS); a cursed result gets the mod's curse twin, the dose's bad status (rec.cst)
   or both. Crafted mods carry crafted:true and never roll on floor or store gear (mkGear skips them). Two of the same weapon or
   armor piece merge into one at condition 100 (tryCraft, js/game.js). No save field: mods are saved with each piece. ===== */
var M161_TUNE={curseBase:0.45,curseStep:0.06,curseMin:0.03,maxMods:3};
var M161_LINES={curse:"He followed the video. The video was wrong.",merge:"Two of the same. He takes the good parts of both. The garage approves.",
 full:"It already has three mods. Any more and it would need a permit.",dup:"It already has that. Doing it again would be a hobby.",
 failKeep:"The craft fails. The {g} survives, a little embarrassed. The other part does not. A Learning Experience.",
 cursedDose:"It looks right. It smells right. It is not right."};
const M161_MODS=[
 {id:"m161_sharp",name:"Freshly Sharpened",type:"help",crafted:true,twin:"m161_dull",mods:{atk:2},desc:"+2 ATK. Crafted mod (MOB-161).",flavor:"He ran it across half a brick forty times and tested it on a tomato. The tomato did not survive. Neither will the next thing."},
 {id:"m161_dull",name:"Dulled by Enthusiasm",type:"hinder",crafted:true,mods:{atk:-2},desc:"Cursed: -2 ATK. A crafted mod gone wrong (MOB-161).",flavor:"He sharpened it at the wrong angle with total confidence. It is now a very expensive butter knife."},
 {id:"m161_lubed",name:"Lubed and Ready",type:"help",crafted:true,twin:"m161_gummed",mods:{atk:1},wear:0.75,desc:"+1 ATK, and it wears at three quarters of the usual rate. Crafted mod (MOB-161).",flavor:"Every joint sprayed, every hinge silent. It moves the way it moved in the catalog."},
 {id:"m161_gummed",name:"Gummed Up",type:"hinder",crafted:true,mods:{atk:-1},wear:1.5,desc:"Cursed: -1 ATK, and it wears at 1.5 times the usual rate. A crafted mod gone wrong (MOB-161).",flavor:"He used the whole can. The lint of three decades has found a new home."},
 {id:"m161_taped",name:"Taped at the Grip",type:"help",crafted:true,twin:"m161_sticky",mods:{atk:1,def:1},desc:"+1 ATK, +1 DEF. Crafted mod (MOB-161).",flavor:"Wrapped tight, overlapped by half, edges pressed down with a thumbnail. Pro work. He wants you to notice."},
 {id:"m161_sticky",name:"Sticky Residue",type:"hinder",crafted:true,mods:{atk:-1},desc:"Cursed: -1 ATK. A crafted mod gone wrong (MOB-161).",flavor:"The tape came off. The adhesive stayed, and it has opinions about his palm."},
 {id:"m161_charged",name:"Fully Charged",type:"help",crafted:true,twin:"m161_lowbatt",mods:{atk:2},desc:"+2 ATK. Crafted mod (MOB-161).",flavor:"All four bars. He checked twice. He will check again in a minute."},
 {id:"m161_lowbatt",name:"Low Battery Chirp",type:"hinder",crafted:true,mods:{atk:-1,per:-1},desc:"Cursed: -1 ATK, -1 PER. A crafted mod gone wrong (MOB-161).",flavor:"Chirp. Somewhere. Every forty seconds. He will never find it."},
 {id:"m161_topped",name:"Topped Off",type:"help",crafted:true,twin:"m161_flooded",mods:{atk:2},desc:"+2 ATK. Crafted mod (MOB-161).",flavor:"Filled to the line, not past it. He wiped the cap with a rag he keeps for exactly this."},
 {id:"m161_flooded",name:"Flooded Engine",type:"hinder",crafted:true,mods:{atk:-2},desc:"Cursed: -2 ATK. A crafted mod gone wrong (MOB-161).",flavor:"He pulled the cord eleven times. It smells like a gas station's bad decision."},
 {id:"m161_lit",name:"Lit",type:"help",crafted:true,twin:"m161_singed",mods:{atk:2},desc:"+2 ATK. Crafted mod (MOB-161).",flavor:"There is a small, steady flame where there was not one before. He is not going to explain it."},
 {id:"m161_singed",name:"Singed",type:"hinder",crafted:true,mods:{atk:-1,def:-1},desc:"Cursed: -1 ATK, -1 DEF. A crafted mod gone wrong (MOB-161).",flavor:"So were his eyebrows. Both will grow back. Probably."},
 {id:"m161_tight",name:"Tightened Up",type:"help",crafted:true,twin:"m161_wobbly",mods:{atk:1,def:1},desc:"+1 ATK, +1 DEF. Crafted mod (MOB-161).",flavor:"Every screw a quarter turn past snug. Righty-tighty, applied with conviction."},
 {id:"m161_wobbly",name:"Wobbly",type:"hinder",crafted:true,mods:{def:-1},wear:1.5,desc:"Cursed: -1 DEF, and it wears at 1.5 times the usual rate. A crafted mod gone wrong (MOB-161).",flavor:"There is one screw left over. There is always one screw left over."},
 {id:"m161_seasoned",name:"Seasoned",type:"help",crafted:true,twin:"m161_overseas",mods:{atk:1,per:1},desc:"+1 ATK, +1 PER. Crafted mod (MOB-161).",flavor:"Like a cast-iron pan, it has been through things, and it is better for them."},
 {id:"m161_overseas",name:"Over-Seasoned",type:"hinder",crafted:true,mods:{per:-1},desc:"Cursed: -1 PER. A crafted mod gone wrong (MOB-161).",flavor:"He kept adding. Nobody stopped him. Everything now smells faintly of a rub he calls The Situation."},
 {id:"m161_seams",name:"Reinforced Seams",type:"help",crafted:true,twin:"m161_split",mods:{def:2},desc:"+2 DEF. Crafted mod (MOB-161).",flavor:"Double-taped along every seam, inside and out. It will outlive the house."},
 {id:"m161_split",name:"Seam Split",type:"hinder",crafted:true,mods:{def:-2},desc:"Cursed: -2 DEF. A crafted mod gone wrong (MOB-161).",flavor:"It gave way along the one seam he did not tape. It was the important seam."},
 {id:"m161_scotch",name:"Scotchguarded",type:"help",crafted:true,twin:"m161_spotted",mods:{def:1},wear:0.5,desc:"+1 DEF, and it wears at half the usual rate. Crafted mod (MOB-161).",flavor:"Water beads on it and rolls off. He has poured water on it six times to show people."},
 {id:"m161_spotted",name:"Water Spotted",type:"hinder",crafted:true,mods:{def:-1},wear:1.5,desc:"Cursed: -1 DEF, and it wears at 1.5 times the usual rate. A crafted mod gone wrong (MOB-161).",flavor:"The spray left rings. The rings are permanent. So, apparently, is the smell."},
 {id:"m161_fresh",name:"Factory Fresh",type:"help",crafted:true,twin:"m161_stained",mods:{def:1,per:1},desc:"+1 DEF, +1 PER. Crafted mod (MOB-161).",flavor:"Hosed off, scrubbed, dried in the sun. Brilliant. Blinding. He will not be wearing these to mow."},
 {id:"m161_stained",name:"Grass Stained",type:"hinder",crafted:true,mods:{per:-1},desc:"Cursed: -1 PER. A crafted mod gone wrong (MOB-161).",flavor:"The water was not clean. The hose had been lying in the clippings since April."},
 {id:"m161_hivis",name:"Hi-Vis",type:"help",crafted:true,twin:"m161_camo",mods:{per:2},desc:"+2 PER. Crafted mod (MOB-161).",flavor:"He can see everything. Everything can see him. He has decided this is a fair trade."},
 {id:"m161_camo",name:"Camouflaged From Himself",type:"hinder",crafted:true,mods:{per:-2},desc:"Cursed: -2 PER. A crafted mod gone wrong (MOB-161).",flavor:"The light points straight up. He is now an expert on the ceiling."},
 {id:"m161_labeled",name:"Labeled",type:"help",crafted:true,twin:"m161_mislabeled",mods:{wis:1,per:1},desc:"+1 WIS (Dadism power), +1 PER. Crafted mod (MOB-161).",flavor:"Every pocket labeled in block capitals. He can find things now. This changes everything."},
 {id:"m161_mislabeled",name:"Mislabeled",type:"hinder",crafted:true,mods:{wis:-1,per:-1},desc:"Cursed: -1 WIS, -1 PER. A crafted mod gone wrong (MOB-161).",flavor:"The pocket labeled SNACKS contains screws. The pocket labeled SCREWS contains a single, ancient snack."},
 {id:"m161_calib",name:"Calibrated",type:"help",crafted:true,twin:"m161_uncalib",mods:{wis:1,per:1},desc:"+1 WIS (Dadism power), +1 PER. Crafted mod (MOB-161).",flavor:"Fresh battery, reset to factory settings, accurate to the second. It is no longer 2009."},
 {id:"m161_uncalib",name:"Out of Calibration",type:"hinder",crafted:true,mods:{wis:-1,per:-1},desc:"Cursed: -1 WIS, -1 PER. A crafted mod gone wrong (MOB-161).",flavor:"It now reads every wall as a stud. He believed it. There is a hole in the guest room."},
 {id:"m161_sentiment",name:"Sentimental Value",type:"help",crafted:true,twin:"m161_badmem",mods:{wis:1},desc:"+1 Dadism power. Crafted mod (MOB-161).",flavor:"It is worth more now. Not in moolah. In the other thing."},
 {id:"m161_badmem",name:"Bad Memories",type:"hinder",crafted:true,mods:{wis:-1},desc:"Cursed: -1 Dadism power. A crafted mod gone wrong (MOB-161).",flavor:"It reminds him of the time he tried this. Which is now. It will always be now."},
 {id:"m161_motiv",name:"Motivated",type:"help",crafted:true,twin:"m161_unmotiv",mods:{atk:1},desc:"+1 ATK. Crafted mod (MOB-161).",flavor:"It says YOU GOT THIS on the inside. He does, in fact, got this."},
 {id:"m161_unmotiv",name:"Unmotivated",type:"hinder",crafted:true,mods:{atk:-1},desc:"Cursed: -1 ATK. A crafted mod gone wrong (MOB-161).",flavor:"It now says YOU GOT THIS?, with a question mark nobody added."}
];
for(const _m of M161_MODS)AFFIXES.push(_m);
function _m161Spr(id){const L=[WEAPONS,ARMORS,CHARMS,CONSUMABLES,OBJECTS];for(const A of L){const f=A.find(x=>x.id===id);if(f&&f.sprite)return f.sprite;}return undefined;}
function _m161Nm(id){const L=[WEAPONS,ARMORS,CHARMS,CONSUMABLES,OBJECTS];for(const A of L){const f=A.find(x=>x.id===id);if(f)return f.name;}return id;}
function _m161The(id){const n=_m161Nm(id);return /^The /.test(n)?n:"the "+n;}
function _m161Eff(M){return M.desc.replace(/ Crafted mod \(MOB-161\)\./,"").replace(/\.$/,"");}
function _m161StNm(s){return (s&&STATUSES[s.id])?STATUSES[s.id].name+" "+s.turns+" turns":"";}
function _m161Mod(a,b,on,mod,line){const M=M161_MODS.find(x=>x.id===mod);return {a,b,m161:"mod",on,mod,out:{kind:"mod",id:mod,name:"adds: "+M.name,sprite:_m161Spr(on),desc:"Adds "+M.name+" to "+_m161The(on)+" ("+_m161Eff(M)+")."},desc:_m161Nm(a)+" + "+_m161Nm(b)+": "+_m161The(on)+" gains "+M.name+" ("+_m161Eff(M)+")."+(line?" "+line:"")+" Low Wisdom can curse it."};}
function _m161Both(a,b,on,mod,x){const M=M161_MODS.find(m=>m.id===mod);const r={a,b,m161:"both",on,mod};for(const k in x)r[k]=x[k];
 const what=[];if(r.st)what.push("Dad: "+_m161StNm(r.st));if(r.eat)what.push("Dad "+(CONSUMABLES.find(c=>c.id===r.eat)&&/beer|drink|cola|soda/i.test(_m161Nm(r.eat))?"drinks":"eats")+" the "+_m161Nm(r.eat)+" on the spot");
 r.out={kind:"mod",id:mod,name:"adds: "+M.name+(r.st?" + "+STATUSES[r.st.id].name:""),sprite:_m161Spr(on),desc:"Adds "+M.name+" to "+_m161The(on)+" ("+_m161Eff(M)+"); "+what.join("; ")+"."};
 r.desc=_m161Nm(a)+" + "+_m161Nm(b)+": "+_m161The(on)+" gains "+M.name+" ("+_m161Eff(M)+"); "+what.join("; ")+"."+(x.line?" "+x.line:"")+" Low Wisdom can curse it.";return r;}
function _m161Dose(a,b,o,cst){o.kind="consumable";o.crafted=true;if(!o.sprite)o.sprite=_m161Spr(a)||_m161Spr(b);const P=[];if(o.heal)P.push("+"+o.heal+" HP");if(o.nourish)P.push("food");if(o.hydrate)P.push("drink");if(o.cures)P.push("cures "+o.cures.map(c=>STATUSES[c]?STATUSES[c].name:c).join(", "));
 if(o.m161st)P.push(_m161StNm(o.m161st));o.desc=P.join(", ")+". "+(o.desc||"");return {a,b,m161:"dose",cst,out:o,desc:_m161Nm(a)+" + "+_m161Nm(b)+": "+o.name+" ("+P.join(", ")+"). Low Wisdom can curse it ("+_m161StNm(cst)+" instead)."};}
function _m161New(a,b,o,tier){if(!o.sprite)o.sprite=_m161Spr(a)||_m161Spr(b);const r={a,b,out:o,desc:_m161Nm(a)+" + "+_m161Nm(b)+"."};if(tier)r.tier=tier;return r;}
const M161_RECIPES=[
 /* WEAPONS, common */
 _m161Mod("tapemeasure","ducttape","tapemeasure","m161_taped"),
 _m161Mod("pizzacutter","brick","pizzacutter","m161_sharp","Half a Brick, used as a whetstone."),
 _m161New("gardenhose","ziptie",{kind:"weapon",id:"m161_kinkfree",name:"The Kink-Free Hose",atk:6,reach:3,desc:"ATK 6, reach 3. Zip-tied at every bend. It unspools in one direction now: forward."}),
 _m161New("flyswatter","newspaper",{kind:"weapon",id:"m161_swatter",name:"The Swatter of Record",atk:7,desc:"ATK 7. The swatter, sheathed in yesterday's news. Every hit is now a matter of public record."}),
 _m161New("poolnoodle","ducttape",{kind:"weapon",id:"m161_noodle",name:"Noodle of Renewed Purpose",atk:6,reach:2,desc:"ATK 6, reach 2. Taped into a rigid shaft. It has been through a lot. It is ready to talk about it with its fists."}),
 _m161Mod("grilltongs","propane","grilltongs","m161_lit"),
 _m161Both("woodenspoon","crockpot","woodenspoon","m161_seasoned",{st:{id:"regen",turns:8},cst:{id:"hangry",turns:10},line:"He stirs the stew until the spoon is part of it, then has a bowl."}),
 _m161Mod("halfflashlight","aabattery","halfflashlight","m161_charged"),
 _m161New("decoyremote","aabattery",{kind:"charm",id:"m161_remotebatt",name:"The Decoy Remote, Batteries Installed",wear:"neck",wis:1,per:1,desc:"+1 WIS, +1 PER. It still controls nothing. Now it controls nothing with confidence."}),
 _m161Mod("icescraper","brick","icescraper","m161_sharp"),
 _m161Mod("clawhammer","screws","clawhammer","m161_tight"),
 /* WEAPONS, uncommon */
 _m161Mod("leafblower","gas_can","leafblower","m161_topped"),
 _m161Mod("ratchet","wd40","ratchet","m161_lubed"),
 _m161New("pressurewand","hose_water",{kind:"weapon",id:"m161_pwand",name:"The Pressure Wand, Pressurized",atk:8,reach:2,powered:true,desc:"ATK 8, reach 2. Hooked up at last. The driveway has never been cleaner. Neither has the creature."}),
 _m161Mod("orbital_sander","battery","orbital_sander","m161_charged"),
 _m161Mod("shopvac","extensioncord","shopvac","m161_charged","Plugged in. Finally."),
 _m161Mod("snowshovel","wd40","snowshovel","m161_lubed"),
 _m161Mod("firepoker","propane","firepoker","m161_lit"),
 _m161Mod("golfclub","ducttape","golfclub","m161_taped"),
 _m161Mod("picklepaddle","wristbands","picklepaddle","m161_taped","The sweatbands become grip wrap."),
 _m161Mod("cordlessdrill","battery","cordlessdrill","m161_charged"),
 _m161Mod("hedgetrimmer","brick","hedgetrimmer","m161_sharp"),
 _m161Mod("polesaw","wd40","polesaw","m161_lubed","It telescopes. Once. Today."),
 _m161Mod("nailgun","battery","nailgun","m161_charged"),
 /* WEAPONS, rare */
 _m161Mod("ladder","screws","ladder","m161_tight"),
 _m161Mod("tikitorch","propane","tikitorch","m161_lit"),
 _m161Mod("crowbar","ducttape","crowbar","m161_taped"),
 _m161Mod("sledgehammer","ducttape","sledgehammer","m161_taped"),
 _m161New("postholedigger","plywood",{kind:"object",id:"m161_fence",name:"One Fence Panel",placeable:true,trapId:"barricade",desc:"Placeable. Blocks a tile, like a Plywood Barricade. Dug in properly this time. The neighbor will have questions about the property line."}),
 _m161Mod("weedwhacker","gas_can","weedwhacker","m161_topped"),
 _m161New("turkeyfryer","propane",{kind:"object",id:"m161_thanksgiving",name:"The Thanksgiving Incident",throw:{dmg:14,range:5,status:"burn",boom:"single"},desc:"Explosive, single target (14 dmg + Burning; range 5). The turkey was frozen. Everyone said so. He went ahead."}),
 _m161Mod("mowerblade","brick","mowerblade","m161_sharp"),
 /* WEAPONS, very rare */
 _m161Mod("orbitaledger","gas_can","orbitaledger","m161_topped"),
 _m161New("hexhammer","allenwrench",{kind:"weapon",id:"m161_finisher",name:"The Weekend Finisher",atk:16,desc:"ATK 16. Every project, finished. He does not know what to do with his hands."},2),
 _m161Mod("ptoreaper","gas_can","ptoreaper","m161_topped"),
 _m161New("justincase","screws",{kind:"object",id:"m161_screwpouch",name:"Pouch of Exactly the Wrong Screws",throw:{dmg:7,range:6},desc:"Throwable (7 dmg; range 6). None of them fit anything. All of them fit a creature's forehead."}),
 _m161Mod("grillbrush","propane","grillbrush","m161_lit"),
 _m161Mod("rototiller","gas_can","rototiller","m161_topped"),
 _m161Mod("thermowand","battery","thermowand","m161_charged","Sixty-eight degrees, with authority."),
 /* ARMOR */
 _m161Mod("chestpad","ducttape","chestpad","m161_seams"),
 _m161New("pt_patience","suspenders",{kind:"armor",id:"m161_pleated",name:"Pleated Command Pants",slot:"legs",def:2,wis:2,desc:"DEF 2, +2 Dadism power. Belt, suspenders and pleats. He is held up by three independent systems and he has never felt more in charge."}),
 _m161New("flipflops","swimtrunks",{kind:"armor",id:"m161_pooldeck",name:"The Pool Deck Ensemble",slot:"feet",def:1,per:2,desc:"DEF 1, +2 PER. Trunks tucked into the sandal straps somehow. He can see the whole pool from here. He is watching your kid. Your kid is fine."}),
 _m161New("worklaces","goldinsoles",{kind:"armor",id:"m161_inherit",name:"The Inheritance Boots",slot:"feet",def:6,kneeRelief:true,backRelief:true,desc:"DEF 6. The knees crack in silence and the back stays put. Twenty years of wear and a golden footbed. These go in the will."},2),
 _m161New("buckethat","fishing_lure",{kind:"armor",id:"m161_fishhat",name:"The Hat That Has Finally Fished",slot:"head",def:2,per:2,desc:"DEF 2, +2 PER. The lure is on the band where it belongs. The hat has stopped pretending."}),
 _m161Mod("headlamp","aabattery","headlamp","m161_hivis"),
 _m161Mod("bikehelmet","ducttape","bikehelmet","m161_seams"),
 _m161New("golfpolo","visor",{kind:"armor",id:"m161_clubhouse",name:"The Clubhouse Look",slot:"torso",def:3,wis:1,per:1,desc:"DEF 3, +1 WIS, +1 PER. Polo tucked, visor on, one glove in the back pocket. He is not a member. Nobody has asked."}),
 _m161Mod("huntingvest","pencil","huntingvest","m161_labeled","Twenty-two pockets. Twenty-two labels. He can find things now."),
 _m161New("ovenmitts","weldgloves",{kind:"armor",id:"m161_heatmitts",name:"The Heat Shield Mitts",slot:"arms",def:5,desc:"DEF 5. An oven mitt over a welding glove. He can hold the sun. He has offered to."}),
 _m161New("fittracker","earbuds",{kind:"armor",id:"m161_wearstack",name:"The Wearable Stack",slot:"arms",def:1,per:2,wis:1,desc:"DEF 1, +2 PER, +1 WIS. The tracker counts his steps and the earbud reads them back to him. He has never been so informed about walking."}),
 _m161Mod("pitsleeves","wd40","pitsleeves","m161_scotch"),
 _m161Mod("zipoffpants","ziptie","zipoffpants","m161_tight","The zippers are zip ties now. Pants. Shorts. Decided."),
 _m161Mod("bibsnow","wd40","bibsnow","m161_scotch"),
 _m161Mod("mowsneakers","hose_water","mowsneakers","m161_fresh"),
 _m161Mod("waders","ducttape","waders","m161_seams","The knee leak, patched."),
 /* CHARMS */
 _m161Both("weddingring","fortunecookie","weddingring","m161_sentiment",{st:{id:"guard",turns:12},cst:{id:"doubt",turns:6},line:"He finally reads the fortune: \"You are doing better than you think.\" He believes it. He is right."}),
 _m161New("classring","dogtags",{kind:"charm",id:"m161_reunion",name:"The Reunion Set",wear:"neck",atk:1,def:1,wis:1,desc:"+1 ATK, +1 DEF, +1 Dadism power. The class ring threaded on the dog tags' chain. Go Wildcats. He finished the 5K. Both things are true."}),
 _m161New("readers","name_badge",{kind:"charm",id:"m161_lanyard",name:"Readers on a Lanyard",wear:"neck",wis:1,per:2,desc:"+1 WIS, +2 PER. On your face. Or on the lanyard. Never anywhere else again."}),
 _m161Mod("studfinder_charm","battery","studfinder_charm","m161_calib"),
 _m161Mod("watchband","aabattery","watchband","m161_calib","He sets the time. It is 2009 no longer."),
 _m161Both("fistbump_band","energy","fistbump_band","m161_motiv",{st:{id:"atkup",turns:10},cst:{id:"jitters",turns:10},line:"He reads the band, drinks the can, and fist-bumps nobody in particular."}),
 _m161Both("toothpick","jerky","toothpick","m161_seasoned",{eat:"jerky",eatStrip:["saltdry"],ceat:"jerky",line:"The toothpick marinates. He eats the jerky. For once it is not too salty."}),
 _m161Both("signet","beercan","signet","m161_sentiment",{eat:"beercan",ceat:"beercan",cst:{id:"hangover",turns:12},line:"The ring opens the beer. This is the moment it was made for."}),
 /* CONSUMABLES (DOSE: heal + a good status; cst = the bad status a cursed result gives instead) */
 _m161Dose("casserole","propane",{id:"m161_reheat",name:"Reheated Casserole",heal:18,nourish:40,m161st:{id:"regen",turns:8},desc:"Warmed over an open flame. It was better the second day. It is a third day now. Still better."},{id:"hangry",turns:10}),
 _m161Dose("granola","fruitcup",{id:"m161_parfait",name:"Parfait, Technically",heal:10,nourish:30,m161st:{id:"regen",turns:6},desc:"Layered in a coffee mug. It counts."},{id:"crash",turns:8}),
 _m161Dose("water","sportsdrink",{id:"m161_ratio",name:"The Dad Ratio, Half and Half",heal:2,hydrate:100,m161st:{id:"guard",turns:10},desc:"Half sports drink, half water. He says it is so the kids do not get too much sugar. It is for him."},{id:"saltdry",turns:6}),
 _m161Dose("glucosamine","tums_roll",{id:"m161_organizer",name:"The Morning Pill Organizer",heal:6,cures:["knee","back"],m161st:{id:"defbuff",turns:20},desc:"Seven little doors, one for each day. He opens them all at once."},{id:"crash",turns:8}),
 _m161Dose("vegan_pizza","plant_hotdog",{id:"m161_potluck",name:"The Gas Station Potluck",heal:8,nourish:45,m161st:{id:"guard",turns:8},desc:"Two wrongs. Somehow a right."},{id:"hangry",turns:10}),
 _m161Dose("turkey_jerky","ricecake_bar",{id:"m161_trailmix",name:"Trail Mix of Compromise",heal:6,nourish:30,m161st:{id:"regen",turns:6},desc:"Crumbled together in a sandwich bag. Neither ingredient wanted this. Both are better for it."},{id:"saltdry",turns:6}),
 _m161Dose("cauli_casserole","kale_bar",{id:"m161_earnest",name:"The Earnest Potluck Dish",heal:8,nourish:45,m161st:{id:"regen",turns:10},desc:"He brought it to the potluck himself, with a speech. People went back for seconds. He will mention this."},{id:"hangry",turns:10}),
 _m161Dose("zero_sports","na_beer",{id:"m161_dd",name:"The Designated Driver",heal:4,hydrate:40,m161st:{id:"guard",turns:12},desc:"Nobody thanks the designated driver. Thank you, Dad."},{id:"crash",turns:8}),
 _m161Dose("vitality_caps","coffee",{id:"m161_steeped",name:"Proprietary Blend, Steeped",heal:4,m161st:{id:"vigor",turns:20},desc:"He made a tea of the capsules. The label did not say not to. The label did not say anything legible."},{id:"crash",turns:12}),
 _m161New("squeakspray","wd40",{kind:"consumable",id:"m161_squeakmax",name:"Squeak-B-Gone Max",spray:100,crafted:true,desc:"Condition back to 100 on the equipped weapon, and no rust for the rest of the floor. Two cans, one straw, no regrets."}),
 /* OBJECTS */
 _m161New("soy_masculinity","submissive_journal",{kind:"object",id:"m161_bookshelf",name:"Balanced Bookshelf",attrBoost:{stat:"wis",amount:1},desc:"ATTR BOOST: +1 permanent Dadism power. Read together, the two books cancel out into one sensible man."}),
 _m161New("sigma_grindset","vulnerability_badge",{kind:"charm",id:"m161_grindpin",name:"The Emotionally Available Grindset Pin",wear:"neck",wis:2,desc:"+2 Dadism power. He is grinding. He is also feeling it. He would like to talk about both, in that order."}),
 _m161Dose("alpha_powder","proteinbar",{id:"m161_massbar",name:"Mass Gainer Bar, Unsupervised",heal:8,nourish:30,m161st:{id:"atkup",turns:12},desc:"A protein bar rolled in the powder. The poster man would be proud. His doctor would not."},{id:"jitters",turns:10}),
 _m161Dose("m128_starter_kit","epsom",{id:"m161_soak",name:"The Aromatherapy Soak",heal:10,cures:["back"],m161st:{id:"regen",turns:10},desc:"Three oils and a packet of salt in a bucket of warm water. He puts his feet in. He closes his eyes. You are doing great, Dad."},{id:"crash",turns:8}),
 _m161New("cherry_bomb","bottle_rocket",{kind:"object",id:"m161_fourth",name:"The Fourth of July Accident",throw:{dmg:15,range:9,status:"burn",boom:"single"},desc:"Explosive, single target (15 dmg + Burning; range 9). The rocket was supposed to carry the bomb into the sky. It carried it sideways, which was also impressive."},2),
 _m161New("seltzer_can","diet_cola",{kind:"object",id:"m161_carbonation",name:"The Carbonation Event",throw:{dmg:5,range:6,status:"soaked",boom:"push",push:2},desc:"Explosive, knockback (5 dmg + Soaked, shoves the target 2 tiles; range 6). Two kinds of fizz, one can, one bad afternoon."}),
 _m161New("egg_incident","popcorn_kernels",{kind:"object",id:"m161_breakfast",name:"The Breakfast Detonation",throw:{dmg:10,range:4,boom:"single",skip:2},desc:"Explosive, single target (10 dmg, and the target loses 2 turns to the smell; range 4). Breakfast, but it popped."}),
 _m161New("air_horn","ducttape",{kind:"object",id:"m161_stuckhorn",name:"The Stuck Air Horn",throw:{dmg:0,range:8,boom:"noise",stuck:3},desc:"Noisemaker (no damage; range 8). The button is taped down. It goes off where it lands and keeps going for 3 turns, waking and drawing creatures each time."})
];
for(const _r of M161_RECIPES)RECIPES.push(_r);

/* MOB-40 (2026-11-17): workshop tags for the "Might combine with" hint. Two items might combine when their tags pair up
   the way some recipe's ingredients do (craftPairOK in js/game.js); some such pairs make nothing on purpose.
   Armor gets "GARMENT:<slot>" and charms "POCKET" automatically (craftTags). */
const CRAFT_TAGS={
 TAPE:["ducttape","ziptie"],FUEL:["propane","wd40","gas_can","mower_fuel"],POWER:["battery","aabattery","hdmi","extensioncord","blowtorch","zapbundle"],
 FASTENER:["screws"],LUMBER:["plywood","broomhandle"],
 GRILL:["spatula","spatula_reinforced","flamespat","frozen_burger","hotdog","coldpizza","meatball","grillburger"],
 CAFFEINE:["coffee","energy","dinnermints","supercoffee"],
 FLUIDS:["gatorade","pedialyte","applejuice","coconut_water","hose_water","sportsdrink","kombucha","ginger_ale","daderade","water","diet_cola"],
 MEDS:["ibuprofen","acetaminophen","antacid","ginger_ale","icyhot","epsom","glucosamine","tums_roll"],
 SNACK:["banana","proteinbar","crockpot","coldpizza","granola","casserole","popcorn_kernels"],
 SPORTS:["golf_ball","bowling_ball","horseshoe","slick_shoe"],BOOZE:["flask","lightbeer","beercan"],
 TOOL:["plunger","plunger_reinforced","rake","rake_taped","caulkgun","brick","luckymace"]
};
const CRAFT_TEASE=["You try those two again. They still do not combine. They have not changed. Neither, apparently, has he.",
 "Same two items. Same result. Somewhere, a YallTube commenter types 'did you even watch the video'.",
 "He tries it again, slower, as if speed was the problem. Speed was not the problem.",
 "Those two did not combine last time either. He remembers. The items remember. Everyone remembers."];

/* ===== PRO TIPS (permanent upgrades) ===== */
const PROTIPS=[
 {id:"measure_twice",name:"Pro Tip: Measure Twice",perm:{per:1},desc:"+1 Perception, permanently. You'll actually remember this one."},
 {id:"lift_legs",name:"Pro Tip: Lift With Your Legs",perm:{maxhp:6},desc:"+6 max HP, permanently."},
 {id:"count_ten",name:"Pro Tip: Count To Ten",perm:{maxmoxie:3},desc:"+3 max Patience, permanently."},
 {id:"stay_hydrated",name:"Pro Tip: Stay Hydrated",perm:{hydraslow:1},desc:"You get thirsty more slowly. Forever."},
 // ── NIGHTLY ADDITIONS (2026-06-21) N6 ──
 {id:"warm_up",name:"Pro Tip: Always Stretch First",perm:{maxhp:5,str:1},desc:"+5 max HP and +1 ATK, permanently. He does not stretch. But he tells you to, firmly."},
 {id:"read_room",name:"Pro Tip: Read The Room",perm:{per:1},desc:"+1 Perception, permanently. A skill he advises constantly and demonstrates never."},
 {id:"firm_handshake",name:"Pro Tip: Firm Handshake",perm:{str:1},desc:"+1 ATK, permanently. Eye contact included at no additional charge."},
 {id:"pace_yourself",name:"Pro Tip: Pace Yourself",perm:{maxmoxie:2,hydraslow:1},desc:"+2 max Patience and slower thirst, permanently. The marathon, not the sprint. He says this from a couch."},
];

/* ===== TALENTS (N10) — since MOB-88 these are the Milestone Perks: bought once each with Dad Points in the DAD SKILLS sheet, unlocked by level (M88_PERKS). eff keys applied in applyTalent(). ===== */
const TALENTS=[
 {id:"dad_strength",name:"Dad Strength",eff:{str:2},desc:"+2 ATK. Decades of stuck jar lids have prepared him for open warfare."},
 {id:"thick_skin",name:"Thick Skin",eff:{def:2},desc:"+2 DEF. Unsolicited feedback now bounces off entirely. He didn't even flinch."},
 {id:"fine_print",name:"Reads the Fine Print",eff:{per:2},desc:"+2 Perception. The warranty, the trap, the suspicious wall — nothing escapes the reading glasses."},
 {id:"grandpa_wisdom",name:"Back-In-My-Day Wisdom",eff:{wis:2},desc:"+2 WIS. The stories were load-bearing the whole time."},
 {id:"second_wind",name:"Second Wind",eff:{maxhp:14},desc:"+14 max HP, fully topped off. He found another gear. It was in the garage, behind the gear."},
 {id:"deep_breaths",name:"Deep Cleansing Breaths",eff:{maxmoxie:4},desc:"+4 max Patience. Four counts in, four counts out. It is not working. It is almost certainly working."},
 {id:"suspicious_knees",name:"Suspiciously Good Knees",eff:{kneeMul:0.5},desc:"Knee pain chance halved. The knees have no explanation. He has stopped asking. Some gifts you simply accept."},
 {id:"lifts_legs",name:"Lifts With the Legs",eff:{backMul:0.5},desc:"Back pain chance halved. He heard this advice at 22 and ignored it for decades. It is, regrettably, correct."},
 {id:"camel_mode",name:"Camel Mode",eff:{hydraSlow:0.3,hydraCap:40},desc:"Thirst fills more slowly and the threshold is higher. Years of forgetting water bottles have forged this man into something the desert would respect."},
 {id:"snack_logistics",name:"Snack Logistics",eff:{hungerCap:50,foodLuck:0.10},desc:"Hunger fills more slowly; food finds you more often. The cargo shorts were load-bearing the whole time. There was a system. There has always been a system."},
 {id:"note_from_kid",name:"Note From Your Kid",eff:{maxhp:8,maxmoxie:4,lightStep:true},desc:"+8 max HP, +4 max Patience. You step lighter through the dungeon. The note was in his back pocket since Tuesday. He does not cry. He does not."}
];

/* ===== MOB-88 (KBP 2026-11-23; draft approved 2026-12-02): DAD SKILLS =====
   Every level-up gives 1 Dad Point, every 5th level 2 more. 4 branches of 5 nodes (41 ranks, 1 point each), no refunds.
   Node 1 is open; nodes 2 and 3 need a rank in node 1; node 4 a rank in node 2 or 3; the capstone (node 5) Dad level 15 and 6 points
   in its branch. eff = what one rank does (gp = the G-paw's wording where it differs). Rules and effects: the MOB-88 block in js/game.js;
   the sheet: js/skills.js. Mirror: data/skills.txt. */
const M88_CAP_LEVEL=15,M88_CAP_SPENT=6,M88_PERK_COST=2;
const M88_TREE=[
 {k:"a",tab:"BODY",name:"Load-Bearing Dad",sub:"The body. It was under warranty once.",nodes:[
  {id:"a1",name:"Dad Strength",max:3,eff:"+1 STR per rank.",desc:"Every jar in the house has been loosened. By him. He will tell you so."},
  {id:"a2",name:"Thick Skin",max:3,eff:"+1 DEF per rank.",desc:"Forged over twenty years of being told about his shorts."},
  {id:"a3",name:"Dad Bod Reserve",max:3,eff:"+6 max HP per rank, and heals as much.",desc:"Critics call it a belly. Engineers call it redundancy."},
  {id:"a4",name:"Lifts With the Legs",max:2,eff:"Knee and back pain a quarter less likely per rank.",desc:"The legs have been informed. They are reviewing the proposal."},
  {id:"a5",name:"Structurally Sound",max:1,eff:"Once per floor, a hit that would finish Dad leaves him at 1 HP.",desc:"An inspector looked at him, tapped twice, and signed the form."}]},
 {k:"b",tab:"WISDOM",name:"Back In My Day",sub:"Wisdom and Patience. One of them is renewable.",nodes:[
  {id:"b1",name:"Lived Through It",max:3,eff:"+1 WIS per rank.",desc:"He was there. You were not. This will come up."},
  {id:"b2",name:"Deep Reserves",max:3,eff:"+2 max Patience per rank.",desc:"He has been to the license office four times this year. He knows what is in there."},
  {id:"b3",name:"Story Time",max:2,eff:"Patience refills every 3 turns (rank 1), then every 2 (rank 2), instead of every 4.",gp:"Patience refills on 2 turns of every 3 (rank 1), then every turn (rank 2), instead of every other turn.",desc:"Telling it again restores him. It does nothing for anyone else."},
  {id:"b4",name:"Rehearsed Material",max:1,eff:"Every Dadism costs 1 less Patience, never below 1.",desc:"The pause before the punch line is measured. It has been tested on family."},
  {id:"b5",name:"Lecture Series",max:1,eff:"Back In My Day does double damage and costs 1 Patience.",desc:"He has given this talk before. He has notes. The notes have notes."}]},
 {k:"c",tab:"GLASSES",name:"Reading Glasses",sub:"Perception and logistics. They were on his head.",nodes:[
  {id:"c1",name:"Fine Print",max:3,eff:"+1 PER per rank.",desc:"He has read the whole label. He has concerns."},
  {id:"c2",name:"Haggler",max:2,eff:"Vendor prices 10% lower per rank.",desc:"He asks if that is the best they can do. He waits. The waiting is the skill."},
  {id:"c3",name:"Cargo Capacity",max:2,eff:"+1 bag slot per rank.",desc:"A pocket was found behind the other pocket. It contained a 2009 receipt."},
  {id:"c4",name:"Snack Logistics",max:2,eff:"Hunger and thirst limits +25 per rank.",desc:"There is a granola bar in every jacket he owns. Some predate the jacket."},
  {id:"c5",name:"Already Read the Manual",max:1,eff:"Every area SCAN covers everything in view.",desc:"He read the manual. Front to back. Including the part in French."}]},
 {k:"d",tab:"WEIRD",name:"More Weird Stuff Happens",sub:"Comedy. He did not ask for this branch. It asked for him.",nodes:[
  {id:"d1",name:"Magnet for Nonsense",max:3,eff:"Strange objects turn up 5 points more often per rank (50% of floors at most).",desc:"If there is one wobbly table, he has already been seated at it."},
  {id:"d2",name:"Fridge Archaeologist",max:2,eff:"Fridge Drawings on 30% (rank 1), then 40% (rank 2) of eligible floors, instead of 20%.",desc:"Under the pizza menu, another drawing. They kept making them. They are all of him."},
  {id:"d3",name:"Chatty Wildlife",max:2,eff:"30% (rank 1), then 40% (rank 2) of talkative creatures stop to talk, instead of 20%.",desc:"He has the face of a man who will listen to you about your boat."},
  {id:"d4",name:"It Keeps Happening",max:1,eff:"Now and then, something happens. It has no effect on anything.",desc:"It is not him. It is simply always near him."},
  {id:"d5",name:"Main Character Energy",max:1,eff:"Each strange object, Fridge Drawing or answered question gives +1 Patience, and 1 time in 4 also 5-15 moolah.",desc:"The universe pays in exposure and loose change."}]}];
/* Milestone Perks: the 11 TALENTS, once each for M88_PERK_COST points, from this Dad level */
const M88_PERKS=[["dad_strength",5],["thick_skin",5],["fine_print",5],["grandpa_wisdom",5],["second_wind",10],["deep_breaths",10],["suspicious_knees",10],["lifts_legs",10],["camel_mode",15],["snack_logistics",15],["note_from_kid",20]];
/* D4 "It Keeps Happening": one line at a quiet moment, about once per 60 turns. No game effect. */
const M88_HAPPENS=[
 "A shopping cart rolls past with nobody pushing it. Everyone pretends not to notice.",
 "He leans on a wall with great confidence. It is not that kind of wall. He recovers as if this were the plan.",
 "His phone calls someone from inside his pocket. They talk for eleven minutes. It goes well.",
 "A single marble crosses the floor, left to right, at a professional pace.",
 "He holds a door for someone very far away. They have to jog. Nobody enjoys it.",
 "He waves back at a person who was waving at somebody else. He commits. He keeps waving.",
 "A ceiling tile shifts, considers its options, and stays where it is.",
 "His shoelace comes undone. He ties it. The other one, having seen this, comes undone.",
 "He says 'you too' to a sign that says WATCH YOUR STEP.",
 "Something in his pocket beeps once. He owns nothing that beeps.",
 "He steps on a rake. There was no rake here. There is a rake here now.",
 "A leaf blower starts up in the distance. It will outlive us all.",
 "He sneezes. Three rooms away, a car alarm goes off.",
 "A folding chair folds. Nobody was sitting in it. It just felt ready.",
 "He pushes on a surface marked PULL, then nods, as if testing it.",
 "A balloon drifts by at eye level. It maintains eye contact.",
 "He pats his pockets for his keys. Keys. Good. He will do this again in four minutes.",
 "The lights flicker. He says 'that's the ballast.' No one has asked. It is the ballast.",
 "He finds a pencil behind his ear. He does not own a pencil. He has always owned this pencil.",
 "A garden hose, coiled neatly by the wall, is suddenly not coiled neatly."];

/* ===== DIFFICULTY MODES (N13) ===== */
/* hpMul/atkMul applied to non-boss enemies; cntMul scales spawn count. Bosses are exempt — they are already a lot. */
const DIFFICULTY_MODES=[
 {id:"lawn_chair",    name:"Lawn Chair",     blurb:"The suburbs at their most cooperative. Enemies are forgiving. The HOA still isn't.",  flavor:"You brought a folding chair and a cooler. The adventure will pace itself. The back pain will not.",        hpMul:0.75,atkMul:0.80,cntMul:0.75},
 {id:"weekend_warrior",name:"Weekend Warrior",blurb:"Standard suburban adventure. Two days off. One objective. No excuses.",              flavor:"The descent is what it is. The neighbors are what they are. Everything is fine. It is fine.",              hpMul:1.00,atkMul:1.00,cntMul:1.00},
 {id:"hoa_approved",  name:"HOA Approved",   blurb:"The neighbors are watching. They have concerns. They have filed those concerns in triplicate.", flavor:"A certified letter arrived this morning. It was about you. The descent will be less forgiving than the letter.", hpMul:1.25,atkMul:1.20,cntMul:1.25},
 {id:"dad_mode",      name:"Dad Mode",       blurb:"Everything is a test. The HOA voted unanimously. You are the problem.",              flavor:"The remote controls everything. Everything controls you. The thermostat laughs. Quietly. Smugly.",           hpMul:1.60,atkMul:1.40,cntMul:1.50}
];

/* ===== MOB-140: THE GARAGE (rules in the MOB-140 block of js/game.js; the sheet is js/garage.js; mirror data/garage.txt) =====
   t = tier (price in M140_COST), eff = what it does, bad = its real cost ("" = the drawback is only the joke), desc = the joke. */
const M140_COST={1:8,2:15,3:30};
const M140_UP=[
 {id:"peg",t:1,name:"The Pegboard",eff:"+1 bag slot.",bad:"",desc:"Pegboard installed. Spouse now expects garage to stay organized."},
 {id:"grill",t:1,name:"The Better Grill",eff:"Food that heals gives +2 HP more.",bad:"That food also adds 3 Thirst.",desc:"Everything now tastes like smoke. He says this is the point."},
 {id:"bins",t:1,name:"Labeled Bins",eff:"The first unidentified item he picks up each run is identified.",bad:"",desc:"Every bin is labeled. One label says MISC. It is the biggest bin."},
 {id:"fridge",t:1,name:"The Garage Fridge",eff:"Each new run starts with 1 extra Warm Water Bottle.",bad:"",desc:"It hums. It has always hummed. He is now the only one who can hear it."},
 {id:"bench",t:2,name:"The Folding Workbench",eff:"The first failed craft of each run gives both pieces back. A craft that blows up still blows up.",bad:"No Duct Tape from that failure.",desc:"A clean flat surface. By Thursday it will hold eleven things, none of them work."},
 {id:"mat",t:2,name:"The Anti-Fatigue Mat",eff:"Knee and back pain are 15% less likely.",bad:"",desc:"He has told four people about the mat. None of them asked."},
 {id:"radio",t:2,name:"The Radio With One Station",eff:"+1 max Patience.",bad:"",desc:"It plays the hits of one specific year. Nobody may touch the dial. The dial is also broken."},
 {id:"can",t:2,name:"The Coffee Can of Screws",eff:"Vendors pay 10% more for what Dad sells.",bad:"They also charge him 5% more.",desc:"They can hear the can. They know what kind of man carries the can."},
 {id:"fridge2",t:3,name:"The Second Refrigerator",eff:"Hunger and thirst limits +20.",bad:"Each new run starts at 10 Hunger.",desc:"It was for parties. There have been no parties. It is full."},
 {id:"car",t:3,name:"The Project Car",eff:"Once per run, at a garage stop, he can try to start it. 3 times in 4 it turns over and he leaves with full HP.",bad:"Otherwise he pushes it back in: -10 HP, never below 1.",desc:"It ran in 2009. It is going to run again. He has said this at every Thanksgiving."}];
const M140_GATE="There is a garage between here and there. There is always a garage.";
const M140_FIRST="You defeated the Garage. Now it is yours. This was not the victory you thought it was. Contents: one (1) rake. It is not his rake.";
const M140_CAR_OK="It turns over. It actually turns over. He sits there with both hands on the wheel and goes nowhere, perfectly. HP full.";
const M140_CAR_NO="It makes the sound. Not the good sound. He pushes it back in with his shoulder and calls it progress.";
/* the wall: no joke at his expense, no effect; one per garage stop, in order */
const M140_WALL=[
 "Pencil marks on the door frame, one for each birthday. The top one says DAD, in a kid's handwriting, with a star.",
 "A small bike with the training wheels in the basket. He took them off in one afternoon and ran behind it all the way down the street.",
 "A drawing of the car, taped up at kid height. Everyone is in it. He is driving, and he is smiling.",
 "A baby-food jar labeled DADS FAVRIT SCROOS. He has never used one. He is never going to.",
 "A birdhouse with three walls. They ran out of wood and kept going anyway. A bird lives in it.",
 "A child's baseball glove, oiled every spring. It still fits somebody. It will for a little while longer.",
 "A note on the workbench: \u201cThank you for always fixing it. Even when it takes two tries.\u201d",
 "A folding chair next to his folding chair. Smaller. It has been there since somebody asked if they could just watch.",
 "A list titled THINGS DAD CAN FIX. It runs onto a second page. The last line says \u201cbad days.\u201d",
 "A photo of the day the treehouse was finished. It leans. Nobody in the photo is looking at the treehouse. They are looking at him.",
 "The flashlight from the last time the power went out. Next to it, in marker: \u201cbest night ever.\u201d",
 "A card tucked in the lid of the toolbox: \u201cYou do not have to know how. You just have to show up. You always show up.\u201d"];
/* ===== MOB-142 (KBP 2026-12-13): Thermostat Panels (rules in the MOB-142 block of js/game.js; the dial is js/thermostat.js) =====
   About 1 indoor floor in 6 has 1 or 2 panels on a wall. All panels on a floor start at the same extreme (never in between; KBP rule).
   M142_IN: the indoor biomes (keyBiomeFor names). The Park, Soccer Complex and The Neighborhood are outdoors and never get one (KBP rule). */
const M142_IN=["House","Lowe & Behold","Vastco","School","Family Restaurant","IDKEA","HOA"];
const M142_RATE=1/6,M142_TWO=0.35,M142_LO=55,M142_HI=90,M142_COLD=55,M142_HOT=88,M142_COLD_MAX=62,M142_HOT_MIN=76,M142_GOOD=69,M142_FLOORS=3;
const M142_SLOW=0.7,M142_DRY=1.5,M142_HUNGRY=1.5,M142_FRENZY=0.2;/* cold: creature speed x, Thirst x; hot: Hunger x, creature damage + */
const M142_SHARE=0.25,M142_CREW=4,M142_REACH=25,M142_PUSH=5;/* 1 creature in 4 (at most 4 a floor) walks up to 25 steps to a changed panel and turns it back 5 degrees a turn */
const M142_INTRO=[
 "Somewhere on this floor, a thermostat has been set to a number no reasonable person would choose. You feel the ancient call of your people.",
 "The air is wrong. Not dangerous. Just wrong. You sense that, with the right finger on the right button, you could fix everything.",
 "Dad stops walking. He lifts one hand and holds it flat against the air. Somebody touched it. Somebody touched it, and then they left.",
 "A low hum in the walls. Nobody else seems to hear it. You do. It is the sound of money leaving a building.",
 "Your forearm hair is telling you something. It has been right about this before. It has never been right about anything else.",
 "There is a small box on a wall near here. It has buttons. In your heart, you have already pressed them."];
const M142_FEEL={cold:"It is 55 degrees on this floor. You can see your breath. You can see the bill.",hot:"It is 88 degrees on this floor. A candle nearby has given up."};
const M142_FX={cold:"COLD: creatures move at 70% speed. Thirst builds half again as fast.",ok:"COMFORTABLE: no effect. Nobody will thank him.",hot:"HOT: creatures hit 20% harder, but forget to defend themselves (DEF 0). Hunger builds half again as fast."};
const M142_TURN={cold:"The vents exhale. Everything on this floor slows down, including the conversation.",ok:"The hum in the walls settles. For one moment, the air has no opinion.",hot:"The vents roar. Somewhere, something takes off its jacket and becomes a problem."};
const M142_BACK=["{n} has reached the thermostat. It is turning it back. It is not even looking at him.","{n} presses the button the way you press a button when you pay none of the bills.","{n} has been waiting for him to walk away from that wall."];
const M142_FAR="A small beep, somewhere on this floor. That was not Dad.";
const M142_LEFT=["Sixty-nine. He leaves it exactly there. The house does not thank him. The house has never thanked him.","He checks it once from the stairs. Sixty-nine. He nods at nobody.","Sixty-nine, and nobody has complained. He walks faster, before somebody does."];
const M142_BAD="The thermostat has been noted. By whom, unclear. But noted.";
/* taped next to the panel: one per floor. No joke at his expense, no effect. */
const M142_NOTES=[
 "Taped next to it, in crayon: \u201cits ok if its cold. we have blankets and you.\u201d",
 "A sticky note, in small careful letters: \u201cDad fixed this. Dad fixes everything.\u201d",
 "A sticky note: \u201cYou keep us warm. Not the furnace. You.\u201d",
 "Next to the panel, a drawing of a house with smoke coming out of the chimney. Everyone inside is smiling. He is the tallest one.",
 "A note folded behind the cover plate: \u201cI heard you get up to check on us. I always hear you. Thank you.\u201d",
 "Penciled on the wall, very low down: \u201cthis is my dads favrit spot\u201d"];
/* ===== MOB-138: Neighbor's Lawn (rules in the MOB-138 block of js/game.js; codes and the sheet in js/neighbors.js) =====
   LAWN_EPITAPHS: suggested epitaphs (the player can write his own). LAWN_TAKE / LAWN_PASS: log lines; {n} = the neighbor's name, {it} = the item. */
const LAWN_EPITAPHS=[
 "He said he knew a shortcut.",
 "It was like that when he got here.",
 "He was five minutes away. He was always five minutes away.",
 "He read the instructions. Afterward.",
 "Beloved father. Feared by thermostats.",
 "He did not need a map. This is where that got him.",
 "He told everyone it was load-bearing.",
 "He is not resting. He is just checking his eyelids.",
 "He would like it noted that he was winning.",
 "Measured twice. Cut once. Wrong board.",
 "He left the way he parked: confidently, and over the line.",
 "The grill is off. He checked. He is still worried about it."];
const LAWN_TAKE=[
 "Dad borrows the {it} from {n}. Borrows. There is a system. The system is that nobody writes it down.",
 "Dad takes the {it}. {n} would have wanted him to have it. {n} would not have wanted him to have it.",
 "The {it} changes hands. Dad says he will bring it back. Dads have said this since the first ladder.",
 "Dad holds up the {it} and nods at the headstone, the way one nods at a man whose hedge trimmer one is keeping."];
const LAWN_PASS=[
 "You have officially gone further than {n}. {n} will hear about this.",
 "{n} stopped one floor up. Dad did not. He will mention it at the next cookout, casually, four times.",
 "Further than {n}. Dad looks back once, at the stairs, the way a man looks at a lawn that is not quite as green as his.",
 "The record set by {n} has fallen. No trophy is presented. Dad waits a moment in case one is.",
 "Dad has now outlasted {n}. He feels no joy in this. He feels a great deal of joy in this."];

/* ===== MOB-137: HONEYDO_CHORES — the Daily Honey-Do List (rules in js/honeydo.js) =====
   One "go", one "no" and one "do" chore per UTC day, drawn from the date. Two chores that share a tag never land on the same list.
   k: reach (arrive on floor n; tm = in under this many turns) | without (arrive on floor n with none of ev; "hurt" = a turn ended below half HP)
   | count (ev happens n times) | stat (game[stat] reaches n) | boss (defeat the boss of floor n). Adding or reordering rows changes the daily draw. */
const HONEYDO_CHORES=[
 {id:"go06",g:"go",k:"reach",n:6,t:"Reach Floor 6.",done:"The basement had a basement. He told everyone it would."},
 {id:"go08",g:"go",k:"reach",n:8,t:"Reach Floor 8.",done:"Nobody asked him to go this far. That has never once slowed him down."},
 {id:"go10",g:"go",k:"reach",n:10,t:"Reach Floor 10.",done:"The Garage is on this floor. So is everything he said he would deal with in the spring."},
 {id:"go12",g:"go",k:"reach",n:12,t:"Reach Floor 12.",done:"He is in the hardware store now. He will not be needing help finding anything."},
 {id:"go15",g:"go",k:"reach",n:15,t:"Reach Floor 15.",done:"He went in for one thing. This was not the thing."},
 {id:"gofast5",g:"go",k:"reach",n:5,tm:500,t:"Reach Floor 5 in under 500 turns.",done:"They made good time. He will be announcing the time.",fail:"He stopped to look at something. He will not say what."},
 {id:"gofast8",g:"go",k:"reach",n:8,tm:1000,t:"Reach Floor 8 in under 1000 turns.",done:"No stops. Everyone went before they left the house.",fail:"There was a scenic route. He took it. It was a wall."},
 {id:"goboss",g:"go",k:"boss",n:10,t:"Clean out the Garage (defeat the Floor 10 boss).",done:"You can see the floor. There is a stain. It is historic."},
 {id:"golvl4",g:"go",k:"stat",stat:"level",n:4,t:"Reach Level 4.",done:"Personal growth. He would like it noted that he did not read a book about it."},
 {id:"gogold",g:"go",k:"stat",stat:"gold",n:150,tags:["shop"],t:"Have 150 moolah in your pocket at once.",done:"The envelope marked VACATION is briefly accurate."},
 {id:"noshop",g:"no",k:"without",ev:["shop"],n:15,tags:["shop"],t:"Reach Floor 15 without visiting a vendor.",done:"He already has one of those at home. He has said so to every vendor, through the window.",fail:"He was only looking. There is no such thing as only looking."},
 {id:"nobuy",g:"no",k:"without",ev:["buy"],n:8,tags:["shop"],t:"Reach Floor 8 without buying anything.",done:"The budget held. The budget is as surprised as anyone.",fail:"It was on sale. That is not the defense he thinks it is."},
 {id:"nodad",g:"no",k:"without",ev:["dadism"],n:6,tags:["dadism"],t:"Reach Floor 6 without using a Dadism.",done:"Six floors of silence. The family has called a doctor.",fail:"He saw the opening. He took the opening. It was about the thermostat."},
 {id:"nothrow",g:"no",k:"without",ev:["throw"],n:8,tags:["throw"],t:"Reach Floor 8 without throwing anything.",done:"Nothing was thrown in the house. A first, and possibly a last.",fail:"Not in the house. It was said clearly. It was said every time."},
 {id:"noscan",g:"no",k:"without",ev:["scan"],n:6,tags:["scan"],t:"Reach Floor 6 without scanning.",done:"He did not stop to ask what anything was. He has not been asked to explain.",fail:"He had to know what it was. It was a wall."},
 {id:"noeat",g:"no",k:"without",ev:["food"],n:5,tags:["food"],t:"Reach Floor 5 without eating.",done:"Dinner is at six. He has not spoiled it. He has thought of nothing else.",fail:"It was a small bite, over the sink. Over the sink still counts."},
 {id:"nodrink",g:"no",k:"without",ev:["drink","fountain"],n:4,tags:["drink"],t:"Reach Floor 4 without drinking.",done:"We are not stopping again. We did not stop again.",fail:"He told the kids they could wait until the next exit. Then this."},
 {id:"nocraft",g:"no",k:"without",ev:["craftOk","craftFail"],n:8,tags:["craft"],t:"Reach Floor 8 without crafting anything.",done:"He left two objects un-taped to each other. Nobody knows what it cost him.",fail:"It just needed one more part. It always just needs one more part."},
 {id:"nofriend",g:"no",k:"without",ev:["recruit"],n:10,tags:["ally"],t:"Reach Floor 10 without a companion joining.",done:"He said he did not need help. For ten floors, this was technically true.",fail:"Someone offered to help. He said no twice, which is the custom, and then yes."},
 {id:"nohurt",g:"no",k:"without",ev:["hurt"],n:4,t:"Reach Floor 4 without ending a turn below half HP.",done:"He walked it off before there was anything to walk off.",fail:"He says he is fine. He is saying it from a sitting position."},
 {id:"do15",g:"do",k:"count",ev:["kill"],n:15,t:"Defeat 15 creatures.",done:"The house is quieter. Something in the crawl space disagrees."},
 {id:"do30",g:"do",k:"count",ev:["kill"],n:30,t:"Defeat 30 creatures.",done:"Pest control quoted four hundred dollars for this."},
 {id:"dosell",g:"do",k:"count",ev:["sell"],n:3,tags:["shop"],t:"Sell 3 things to a vendor.",done:"Three things are gone from the garage. Four have arrived to mourn them."},
 {id:"dobuy",g:"do",k:"count",ev:["buy"],n:2,tags:["shop"],t:"Buy 2 things from a vendor.",done:"He kept the receipts. He has kept every receipt. There is a drawer."},
 {id:"docraft",g:"do",k:"count",ev:["craftOk"],n:2,tags:["craft"],t:"Craft 2 things that work.",done:"Both of them hold. He has stepped back to admire them, and has told everyone to do the same."},
 {id:"donote",g:"do",k:"count",ev:["note"],n:1,t:"Find a Fridge Drawing and read it.",done:"He read it twice. He has put it in his wallet. This was the important one."},
 {id:"dodad",g:"do",k:"count",ev:["dadism"],n:8,tags:["dadism"],t:"Use 8 Dadisms.",done:"Eight. The eye-rolling could be heard from the driveway."},
 {id:"dothrow",g:"do",k:"count",ev:["throw"],n:5,tags:["throw"],t:"Throw 5 things.",done:"He still has the arm. The shoulder has filed a separate report."},
 {id:"doeat",g:"do",k:"count",ev:["food"],n:4,tags:["food"],t:"Finish 4 leftovers (eat 4 foods).",done:"The refrigerator has shelves. Nobody under twelve had ever seen them."},
 {id:"doscan",g:"do",k:"count",ev:["scan"],n:10,tags:["scan"],t:"Scan 10 times.",done:"Ten inspections. Everything was, as suspected, about to need replacing."},
 {id:"dopick",g:"do",k:"count",ev:["pick"],n:15,t:"Pick up 15 items.",done:"The floor is clear. The bag weighs as much as the floor did."}
];

/* ===== FLOORBLURBS — per-floor narrative blurb shown on descend (tone: LEVEL_DESIGN.md) ===== */
const FLOORBLURBS={
 1:"The campaign begins with coffee and rising dread. The Remote is gone. The house is warming up.",
 2:"The hallway: every item left by every family member who is not home. The correct jacket is under all of it.",
 3:"Dad opened the door to the garage. He now deeply regrets opening the door to the garage.",
 4:"The garage depths. The emergency release cord is seventeen feet away. It might as well be in another country.",
 5:"The car is free. But the house must be secured first. This will take five minutes. It will not take five minutes.",
 6:"Dad is upstairs. He came up here for something. The reason has been lost to the stairs.",
 7:"The attic contains the answer to a question nobody remembers asking.",
 8:"The master bedroom. Everything Dad needs is in this room. None of it is where it should be.",
 9:"The car is out, the journey could begin. The neighbor has emerged.",
 10:"It was never just a room. It was a final exam. The Garage has awakened.",
 11:"The hardware store parking lot. There are no spots. There are never spots. Dad will find one.",
 12:"The cart return zone. The carts are not where they should be. One has escaped.",
 13:"The contractors have established dominion over the north lot. Their morning is going better than Dad's.",
 14:"The entrance gauntlet: a seasonal display, a donation bin, a flyer man, and a former coworker.",
 15:"The lumber aisle. Dad needs screws. The screws are near the lumber. The lumber is everywhere.",
 16:"The fastener aisle. There are 847 types of screw. Dad needs one. The system requires a degree.",
 17:"Appliance parts. The dryer needs a part. The aisle assumes Dad knows his model number.",
 18:"The tool display. Dad has all the tools. Dad is now holding a drill that feels different from his drill.",
 19:"Self-checkout. Dad has found the part. Now he must survive the purchase.",
 20:"He appeared from nowhere. He knows where everything is. The Floor Manager will upsell Dad into a better version.",
 21:"The park entrance. Parking is worse than the hardware store. The 5K is finishing. Dad is in the chute.",
 22:"The cleats were left 'by the goalpost.' There are twelve goalposts.",
 23:"The equipment shed: lost items, broken nets, a lost-and-found nobody has checked since March.",
 24:"The dog show has taken over Field 5. Dad must cross it.",
 25:"The farmers market. Dad does not need anything here. He will spend forty-seven dollars.",
 26:"The produce section. The tomatoes are the same tomatoes as the grocery store. They cost more. Dad buys six.",
 27:"The craft vendor corridor. Dad has no interest in any of it. Dad is now holding a wind chime.",
 28:"The food truck gauntlet. Dad is hungry. Two trucks have forty-minute waits. The rest he does not understand.",
 29:"The birthday party for a child named Brayden or Cayden or possibly Hayden has escaped its zone.",
 30:"She has been here since 5 AM. She has a radio, a floor plan, and opinions about Dad's parking.",
 31:"Vastco. Dad cannot find his membership card. This is not a store you enter on goodwill.",
 32:"The parking lot perimeter. No spots near the entrance. Dad will park far and walk. This is fine. Relatively.",
 33:"The Vastco cart is not a cart. It is a commercial vehicle. It handles like a barge.",
 34:"The sample corridor. Movement drops to thirty percent. The cheese is very good.",
 35:"Paper goods. Enough paper towels to last until the kids graduate college. This is the rational choice.",
 36:"The food section. The rotisserie chicken. Also the giant muffins. These were not on the list.",
 37:"Electronics. Dad does not need electronics. Dad is now standing in front of a 75-inch television.",
 38:"Clothing. Dad's fleece is fine. Dad now has two new fleeces.",
 39:"The checkout line. Six lanes, fourteen carts each. Self-checkout is fifteen items. Dad has thirty-one. The impulse rack holds Vitality Capsules in a blister pack. They are, the rack insists, proprietary.",
 40:"She controls the desk, the returns, and the renewals. The Membership Desk Guardian controls Dad.",
 41:"The soccer complex. Twenty-four fields. The bracket is in font size 8. The QR code is in the group chat. A banner by the snack stand reads OVER 40? IT'S PROBABLY YOUR T. Dad walks past it faster than he has walked all day.",
 42:"Dad was told his son is on Field 7B. Fields 1 through 6 are visible. Field 7 is conceptual.",
 43:"The snack stand is a beacon. The prices are audacious. Dad buys everything.",
 44:"The team is here. Dad's son needs his shin guards. The shin guards are in the car. The car is now far away.",
 45:"The sideline claim. The good spots are taken. The good-spot parents have been here since 10 AM.",
 46:"Dad has opinions. Dad is expressing opinions. The coach can hear Dad.",
 47:"Halftime is eight minutes. Dad must secure orange slices, water, and which quarter it actually is.",
 48:"The sports dad convention. Their own civilization, their own language, their own opinions about refs.",
 49:"The referee has made a call. The referee was correct. Dad does not know this.",
 50:"She has been here since 6 AM. She controls the bracket, the fields, and Dad's afternoon.",
 51:"Jefferson Middle School. On a Saturday. The school is not supposed to be open. The school is open.",
 52:"The main hallway. The lockers are the same. Something is fundamentally different and Dad cannot name it.",
 53:"The gymnasium: a team meeting, a cheer practice, a robotics demo, and a fog machine that should not be here.",
 54:"The locker room corridor. Dad is not supposed to be here. Dad is here. It smells like 1987.",
 55:"The east wing. Dad took a wrong turn. There are signs for the PTA meeting. He does not process this in time.",
 56:"The PTA meeting. It is about the spring fundraiser. Dad is nodding. Dad is learning.",
 57:"Dad is now helping plan the spring fundraiser. This was not the plan.",
 58:"The principal has stopped by to thank everyone. The principal also has a few items for the agenda.",
 59:"Dad's son is done. Dad must exit the PTA meeting. There is, however, one more thing.",
 60:"She knows every parent's name, their kids' names, and what they said they'd do last year and didn't.",
 61:"The family restaurant lot. Same physics as the hardware store. Different clientele. Same chaos.",
 62:"The host stand has a list. The wait is forty-five minutes. The host says it could be sooner. The host is optimistic.",
 63:"The lobby has three chairs and seventeen people. The TVs are playing sports. Not the right sport.",
 64:"The buzzer activates at twenty-seven minutes. Ahead of schedule. Dad is suspicious.",
 65:"The menu negotiation. Nine burgers. Dad's son cannot choose among nine burgers.",
 66:"The order relay. Everyone is ready except the person who just decided to change their order.",
 67:"Food arrives in the wrong sequence. Half is here. Half is 'coming right out.'",
 68:"The food is finished. Dad would like the check. The check has not arrived. The server is nowhere.",
 69:"The check has arrived. Something on it is wrong.",
 70:"Dad is trying to leave. The lobby is now standing-room-only. The Hostess controls all movement.",
 71:"IDKEA. Nobody arrives on purpose. Everyone arrives eventually. The escalator takes carts. This is a warning.",
 72:"The living room showroom. Dad is sitting on a sectional. The sectional is very comfortable.",
 73:"The bedroom section. The pillows are four dollars each. Dad now has four pillows in the cart.",
 74:"The kitchen section. Dad's kitchen could look like this. It would require replacing the entire kitchen.",
 75:"The children's section. Dad's kids are grown. Dad is looking at a small tent.",
 76:"The self-serve warehouse. The air is different here. Time moves differently. Row 14 is between Row 12 and Row 17.",
 77:"Flat pack retrieval. The shelf weighs more than Dad expected. The cart steers worse than the Vastco barge.",
 78:"The meatball cafe is mandatory. It is not technically mandatory. It is mandatory.",
 79:"Checkout. The flat pack does not fit on the conveyor. Dad must hand-key the barcode. There are seven barcodes.",
 80:"The shelf is home. The instructions are fourteen pages. Page 8 cannot be interpreted by existing technology.",
 81:"Dad's car is back in the driveway. A citation notice is on the mailbox. It is about the length of the grass.",
 82:"A child has built a lemonade stand in front of Dad's driveway. Dad has no cash. This requires diplomacy.",
 83:"The HOA event has let out. Every attendee is driving through the neighborhood at once. None of them yield.",
 84:"The neighbor across the street is waving. This is friendly. This will take twenty-five minutes.",
 85:"The cul-de-sac. The center of the neighborhood universe. Dad circles it slowly, assessing.",
 86:"The backyard. The sprinkler ran. Or it didn't. The Remote controls the sprinkler. Dad does not have the Remote.",
 87:"Three violation notices in the neighborhood today. Dad has one. The solidarity discussion has begun.",
 88:"Dad walks the dog. The dog walks Dad. The dog has an agenda.",
 89:"Dad is preparing the final run to the Community Center. The neighbor has noticed he is going somewhere.",
 90:"He is watering his already-perfect lawn at 8:20 PM on a Saturday, because he saw Dad's car in the driveway.",
 91:"The Community Center lot. The meeting ended two hours ago. The HOA President does not leave when it ends.",
 92:"The lobby: a bulletin board, the by-laws laminated to fourteen pages, and a sign-in sheet.",
 93:"The multipurpose room smells like coffee made at 6 PM. The screen still shows Slide 7 of Community Values.",
 94:"The kitchen was cleaned with the thoroughness of someone who cleans when frustrated. They are still here.",
 95:"The records hallway. A portrait of the President hangs here. The HOA budget paid for it.",
 96:"The records room: every violation and grudge since 1987, organized with frightening precision.",
 97:"The board room is empty. The Remote is not here. The agenda is partially erased.",
 98:"The President has a private office. A nameplate, a file cabinet, a small refrigerator with a labeled lunch.",
 99:"Full circle. The lobby. Karen Blackwell is here. The Remote is clipped to her clipboard.",
100:"Karen Blackwell. President since 2019. Unopposed. She has the Remote, the citation, and a binder."
};


/* ===== N20: THE HOA FINALE — multi-phase final boss, floor 100 =====
   Karen Blackwell. President since 2019. Unopposed.
   Phase transitions are HP-driven, applied by hoaFinaleTick() in game.js. */
const HOA_PHASES=[
 {at:1.00,name:"The Welcome",
  lines:["PHASE 1 — THE WELCOME. Karen Blackwell greets you warmly and asks you to sit. The sitting is not optional. The chairs are the hard folding kind.",
   "REGULATORY OVERVIEW: she recites relevant HOA code sections from memory. It cannot be interrupted. It has never been interrupted."]},
 {at:0.66,name:"The Citation",atkBonus:4,patienceCost:2,
  lines:["PHASE 2 — THE CITATION. She produces your file. It is thick. The 2022 holiday-light duration violation is in there. February 4th is in there. The trash can incident of 2020 is in there.",
   "DOCUMENTED HISTORY: each citation is read aloud. -2 Patience. There are more citations."]},
 {at:0.33,name:"Per My Previous Email",atkBonus:4,patienceZero:true,
  lines:["PHASE 3 — 'PER MY PREVIOUS EMAIL.' She produces a printed email chain. It began in 2021. It has timestamps. It has read receipts. You received these emails. You did not read these emails.",
   "Unavoidable psychic damage. Your Patience drops to 0. She has been right, procedurally, about everything."]}
];
/* ===== MOB-126 (2026-12-18): the HOA President borrows every earlier boss special =====
   One entry per borrowed special in M91_SPECIALS (js/game.js), by id. tele: her announcement (names the special and says how to
   avoid it). on: how the original log line starts; that line gets "(As previously ruled.)" at the end. say: [from,to] wording
   swaps, so the line is about her. Her own three specials (email, lawn, sec47) are in M91_SPECIALS.hoa_president. */
const M126_TAG=" (As previously ruled.)";
const M126_BORROW={
 help:{tele:"The HOA President cites precedent, Aisle 12: Can I Help You Find Something. She makes eye contact. Distance is your only defense.",
  on:["She asks if you need help."],say:[["He asks if you need help.","She asks if you need help."]]},
 clip:{tele:"The HOA President cites precedent, Aisle 17: the Laminated Clipboard. Hers is also laminated. Step back.",on:["The clipboard is laminated."]},
 upsell:{tele:"The HOA President cites precedent, Floor 20: the Upsell Cascade. \"While we're back here...\" Get out of arm's reach.",
  on:["While we're back here...","Financing approved."],say:[["He has sold you","She has sold you"],["He is holding it for you. He will be holding it until he falls over.","She is holding it for you. She will be holding it until she falls over."]]},
 area:{tele:"The HOA President cites precedent, Floor 20: While You're In The Area. There is a table of pamphlets. She is about to mention it. Back away.",on:["While you're in the area..."]},
 form:{tele:"The HOA President cites precedent, the Park: the Twelve-Page Form. She licks her thumb and starts counting pages. Break line of sight.",
  on:["She hands you a twelve-page form."],say:[["He hands you a twelve-page form. He does not hand you a pen.","She hands you a twelve-page form. She does not hand you a pen."]]},
 stop:{tele:"The HOA President cites precedent, the Park: the Stop-Work Order. She has her own stickers. They are also orange. Back away.",on:["STOP-WORK ORDER."]},
 reseed:{tele:"The HOA President cites precedent, Field Six: the Bracket Reseed. She consults a bracket. Nobody gave her a bracket. Back away.",
  on:["Your match has been moved","She tries to move your match."],say:[["He tries to move your match.","She tries to move your match."],["He is furious about it.","She is furious about it."]]},
 squawk:{tele:"The HOA President cites precedent, Field Six: the Dual Walkie Squawk. She has produced two walkies. Put some distance between you and the static.",on:["DUAL WALKIE SQUAWK."]},
 stampede:{tele:"The HOA President cites precedent, 5:00 AM: the Doorbuster Stampede. She lowers her shoulders. Get out of the line.",
  on:["The doors open.","The HOA President thunders"],say:[["The Formation does not have a goal. It has momentum. It hits you.","The HOA President does not have a goal. She has momentum. She hits you."],["The Formation thunders down the aisle where you were standing a moment ago. It does not have a goal. It has momentum.","The HOA President thunders through the spot where you were standing a moment ago. She does not have a goal. She has momentum."]]},
 card:{tele:"The HOA President cites precedent, the Final Whistle: the Yellow Card. She reaches for a breast pocket. The pocket was added for this. Back away.",
  on:["Yellow card.","Red card."],say:[["The Referee recovers","The HOA President recovers"],["while he writes it down","while she writes it down"]]},
 playon:{tele:"The HOA President cites precedent, the Final Whistle: Play On. She is about to see nothing.",
  on:["PLAY ON."],say:[["Whatever you do to him next did not happen. He did not see it.","Whatever you do to her next did not happen. She did not see it."]]},
 order:{tele:"The HOA President cites precedent, the PTA: the Point of Order. She raises one finger. There is an agenda. You are on it. Back away.",on:["Point of order."]},
 frosting:{tele:"The HOA President cites precedent, the Birthday Party: Sugar Rush Frosting. She has picked up a cake. The whole cake. Get out of the marked area.",on:["She has thrown the cake.","The cake lands"],
  say:[["Someone has thrown the cake.","She has thrown the cake."]]},
 pinata:{tele:"The HOA President cites precedent, the Birthday Party: the Pinata Swing. There is no pinata. She has the stick. Step out of the marked tiles.",
  on:["The pinata swing connects.","The stick whistles"]},
 step17:{tele:"The HOA President cites precedent, the Instructions: Step 17. The page is sharp. Step back.",on:["Step 17 is not a step."]},
 hardware:{tele:"The HOA President cites precedent, the Instructions: the Leftover Hardware. She counts three pieces. There should be none.",on:["Three screws remain."]},
 flash:{tele:"The HOA President cites precedent, the Neighborhood Watch: the Flashlight in the Face. She clicks it twice, to be sure. Get out of her line.",
  on:["The flashlight"],say:[["He writes down that","She writes down that"]]},
 binder:{tele:"The HOA President cites precedent, the Neighborhood Watch: You Are In The Binder. Her binder is thicker. Break line of sight.",
  on:["She opens the binder."],say:[["He opens the binder.","She opens the binder."]]}
};
/* Class-specific resolutions, logged when the HOA President falls (LEVEL_DESIGN.md, Floor 100).
   No victory is complete: each one comes with a new obligation. */
const HOA_RESOLUTIONS={
 grill:["THE NEGOTIATION. Karen has needed a grill master for the Annual Community Picnic for three consecutive summers. The last volunteer burned the hot dogs. The summer before that, there were no hot dogs. You offer competence. This is leverage.",
  "The Remote is returned. You are now the HOA's Official Community Grill Master. This is a victory. It is also a binding commitment. The picnic is in six weeks."],
 diy:["THE NEGOTIATION. You hear it before she can open the binder: the east-hallway faucet, dripping since March. The vendor quoted $340. You say you can fix it. You believe this completely.",
  "The Remote is returned. You are added to the community maintenance contact list. You will receive calls."],
 tech:["THE NEGOTIATION. You produce the archive: every HOA email since 2021, tagged and searchable. By-laws Section 11, Paragraph 4b requires Form HC-7 for confiscated property, with a witness signature. She checks the filing cabinet. There is no HC-7.",
  "The confiscation is procedurally void. The Remote is returned with visible frustration. She makes a note to update the policy. Winning on pure documentation is deeply satisfying in a way nobody else will ever understand."],
 gym:["THE NEGOTIATION. You mention your evening protein shake — not as a tactic, but because it is true and you are thinking about it. She asks what kind. You explain whey versus casein. You explain the anabolic window. She takes a sip of the BCAAs. She asks what BCAAs are. You explain.",
  "The Remote is returned during a conversational pause. You have agreed to teach a Saturday morning class called 'Dad Fit.' She has already blocked the time. You do not know that you charmed her. You will never know."],
 tactical:["THE NEGOTIATION. Dad Scan registered it on entry: the AV policy (east wall, last updated 2019), Section 11 open on her desk, and no Property Confiscation Form anywhere in the visible filing system. You prepared for this on the drive over. Possibly years ago.",
  "No form. No witness. No chain of custody. She releases the Remote and makes a note. Part of the note is about whether you should be on the board. She does not act on that part. Not yet."],
 sports:["THE NEGOTIATION. You activate Back In My Day — reflexively. Block parties. Fence disputes settled with a handshake and a casserole. The story grows more impressive with each sentence, as the passive dictates. Somewhere in it is her own childhood. She does not say this.",
  "Her expression changes by approximately 4%. The Remote is returned with a comment about 'community spirit.' You do not understand what happened. It worked."],
 yard:["THE NEGOTIATION. The citation was measured on a Thursday. It rained Tuesday and Wednesday. Your weather log holds 30 days of rainfall data. Your satellite imagery has been ready since 2023. You have been waiting for a reason. The grass was compliant, adjusted for the 48-hour precipitation window.",
  "The data is correct. The citation is downgraded to a courtesy notice. The measurement protocol now includes a precipitation variance clause. Your lawn has been vindicated by satellite. This is a good feeling."],
 default:["THE NEGOTIATION. She is not unreasonable. She has had long Saturdays too. Agree to mow the lawn by next Saturday — a condition you would have agreed to anyway — and it is over.",
  "The Remote is returned. 'Same time next month,' she calls after you. 'Board meeting's the third Thursday.'"]
};


/* ===== biome transition story clips (N21) =====
   Shown ONCE per run, the first time the dad reaches each biome. A short class-flavored
   tag line (why THIS dad presses on) precedes a biome intro (why he descends here).
   Reuses the mouse-dismissable option-menu modal via showBiomeClip() in game.js.
   Keys MUST match keyBiomeFor(): House, Lowe & Behold, Park, Vastco, Soccer Complex,
   School, Family Restaurant, IDKEA, Neighborhood, HOA. NOT part of tools_export_data.js. */
const CLASS_CLIP_TAGS={
 grill:"The Grillmaster tightens his apron. Wherever there is a thermostat, there is, by extension, a grill that will need defending.",
 diy:"Mr. Fix-It cracks his knuckles. Every problem down here is, at its heart, a problem he can make significantly worse with the correct power tool.",
 tech:"The Tech Dad confirms his phone is at 100%. It is at 34%. He proceeds anyway, silently narrating the whole ordeal as a podcast no one will hear.",
 gym:"The Gym Dad has decided the entire dungeon is leg day. The dungeon was not consulted and would have objected.",
 tactical:"The Tactical Dad has a plan. The plan has contingencies. The contingencies have contingencies. He has packed for all of them and can lift roughly none of it.",
 sports:"The Sports Dad claps twice, hard, at no one. 'Alright. ALRIGHT. Let's GO.' There is no team. There has never been a team. He claps again.",
 yard:"The Yard Dad studies the ground with professional disappointment. Even a hundred floors down, he notes, the edging could be crisper.",
 gpaw:"The G-paw takes the next step the way he takes every step: both feet, no hurry. Whatever is down here, he has outlived something worse, and he has a story about it."
};
/* MOB-18 (2026-11-09 KBP "just each biome"): every STORY_CLIPS entry has an objective (shown under its intro), and floor 1 gets
   its own objective card after the House clip, separate from the class backstory shown when you choose your Dad. */
const FLOOR1_OBJECTIVE={title:"FLOOR 1 &middot; TODAY'S OBJECTIVE",text:"Find the basement stairs before anyone notices he is up and asks him to do something. Eat nothing from the back of the fridge. Do not open the family group text.",note:"On the fridge, in crayon: \"GOOD LUK DAD. YOU ARE THE BEST AT FINDING STUF.\" He folds it into his wallet."};
/* M16: encouragement notes from the kids ("Fridge Drawing" floor pickups, game.js _placeFridgeNote). pic = what the crayon drawing shows. */
const FRIDGE_NOTES=[
 {pic:"a stick-figure Dad, three times the size of the house, holding a spatula like a sword.",text:"You are the strongest dad. Even stronger than the lawnmower.",from:"the kids"},
 {pic:"a man in cargo shorts standing on a mountain of mulch. A sun with sunglasses gives a thumbs up.",text:"Thank you for fixing my bike. It is the fastest bike now. I love you.",from:"your youngest"},
 {pic:"the family car, every window full of faces, one of them clearly asleep.",text:"Best road trip ever. Even the part where we got lost. ESPECIALLY that part.",from:"the kids"},
 {pic:"a grill emitting a heroic column of smoke. Underneath, in careful capitals: DAD.",text:"You make the best burgers in the whole world and maybe space.",from:"the middle one"},
 {pic:"a soccer field. On the sideline, one very large figure is labeled LOUDEST.",text:"Thanks for coming to every game. I can always hear you. Every. Single. Time.",from:"your goalie"},
 {pic:"a dad asleep in a recliner, with ZZZ drawn so large it leaves the page.",text:"You work really hard. You are allowed to nap. We will guard the remote.",from:"the kids"},
 {pic:"a lightbulb, a ladder, and a man on the ladder who has visibly forgotten why.",text:"You can fix anything. You told us so. We believe you.",from:"the twins"},
 {pic:"a dad and a kid holding hands. The dad is drawn wearing a cape.",text:"Thank you for teaching me to ride without training wheels. You let go at the right time.",from:"your oldest"},
 {pic:"a thermostat with an angry face. A small heart is drawn next to Dad.",text:"We will not touch the thermostat. Probably. We love you anyway.",from:"the kids"},
 {pic:"a hardware store the size of a city, and a tiny dad inside, smiling.",text:"Thanks for taking me with you. I like the aisle with the bolts best too.",from:"your helper"},
 {pic:"a pancake stack taller than the refrigerator, crowned with a single blueberry.",text:"Saturday pancakes are the best part of the week. You are the second best part. Kidding. You are the first.",from:"the kids"},
 {pic:"a backyard tent under a sky with forty-one stars, each one numbered.",text:"Camping in the yard counts. It was the best trip ever.",from:"both of us"},
 {pic:"a dad lifting a car over his head. The car is labeled MOM'S CAR.",text:"You are a good dad. Mom said so too. She meant it.",from:"the kids"},
 {pic:"a portrait of Dad. It has seven fingers on one hand and is clearly drawn with love.",text:"Whatever is down there, you can do it. Come home for dinner.",from:"everyone"}
];
/* MOB-30 (KBP 2026-11-10): comedy-break encounters, 5 per biome, kept as written. No game effect. Keys match keyBiomeFor(). Shown by comedyTick() in js/game.js. */
var COMEDY_ENCOUNTERS={
 "House":{name:"The House",lines:["A single sock lies in the hallway. Its partner is not with it. Dad observes a moment of silence and moves on.","The smoke detector chirps once, from a location science cannot determine. It does not chirp again while he is listening.","A child's drawing is taped to the wall: Dad, taller than the house, holding a spatula like a sword. He stands a little straighter.","The junk drawer offers him a rubber band, a dead battery and a key to nothing. He declines all three, then takes the key.","Someone has set the thermostat to 74. There is no one else here. The investigation is ongoing."]},
 "Lowe & Behold":{name:"Lowe &amp; Behold",lines:["An employee in an orange-adjacent apron says \"Let me know if you need anything\" and is never seen again by anyone.","Dad finds the exact bolt he needs, in a bin labeled for a different bolt. He does not question a gift.","A man in Aisle 12 is also holding a broken part and looking around. They nod. No words are needed.","The paint-mixing machine shakes for forty seconds for no customer at all. He watches the whole thing. It is the best part of his day.","He pulls the cord on a display mower, just to feel something. It does not start. He feels something anyway."]},
 "Park":{name:"The Park",lines:["A goose stands in the path and stares. He takes the long way. The goose has won, and both of them know it.","Another dad on a bench shares a sunflower seed and a weather forecast. Both are accurate. They part as brothers.","A frisbee lands at his feet. He throws it back with perfect form. It goes somewhere else entirely. A child applauds anyway.","The playground water fountain works on the first try. Nobody will believe him.","A bench plaque reads \"In memory of a dad who always found the good parking spot.\" He sits for a moment. He has been that dad."]},
 "Vastco":{name:"Vastco",lines:["A sample lady offers a toothpick of something. He does not know what it was. He would buy forty pounds of it.","He lifts a 48-pack of batteries, remembers the 48-pack at home, and puts it back. Growth.","A flatbed cart with one wobbly wheel follows him for three aisles. He did not push it. It has chosen him.","A man demonstrates a blender that can blend a phone. Dad watches the whole thing, nodding. He did not need a blender.","The hot dog combo still costs a dollar fifty. Somewhere, the universe remains in balance."]},
 "Soccer Complex":{name:"The Soccer Complex",lines:["Another parent asks which kid is his. He points. It is the wrong kid. Both kids wave.","The halftime orange slices arrive. For one moment, everyone is eight years old again.","A referee asks him to stop coaching from the sideline. He was not coaching. He was explaining the offside rule to himself.","A folding chair refuses to unfold. He wins in round three. A nearby dad gives him a slow nod of respect.","His kid finds him on the sideline mid-game and gives a thumbs-up. Nothing else on this floor matters."]},
 "School":{name:"The School",lines:["The lost-and-found holds three of his jackets. He did not know they were missing. He takes one and leaves two for later.","A hallway poster reads \"You are doing better than you think.\" It is meant for the students. He takes it personally, in a good way.","The intercom crackles: \"Would the owner of a silver minivan...\" Every dad in the building checks his pockets.","A science-fair volcano erupts in an empty classroom. Nobody set it off. He gives it a respectful B-plus.","The pen at the front desk is chained to the desk. He understands. He would chain it too."]},
 "Family Restaurant":{name:"The Family Restaurant",lines:["The staff sing happy birthday at a nearby table. Dad hums along, slightly off key, fully committed.","A kids' menu with crayons lies on a table. He completes the maze, then the word search. He does not stop until it is finished.","Two other dads reach for the same check at the same moment. Neither moves. The standoff is still going when he leaves.","A booth seat makes a noise as he sits. He clarifies, to no one, that it was the seat.","The bread basket refills itself while he is not looking. He has learned not to ask questions here."]},
 "IDKEA":{name:"IDKEA",lines:["He finds a little pencil. He already has nineteen. This one feels different.","A showroom couch is so comfortable that he closes his eyes for \"one second.\" The narrator tactfully looks away for eleven minutes.","An arrow on the floor points both ways. He follows it. It is the correct choice. It is also the wrong one.","A cardboard family of four smiles in a fake kitchen. He waves. He hopes they are happy.","The meatball smell finds him from three sections away. He has no plans to eat. His legs have made plans of their own."]},
 "Neighborhood":{name:"The Neighborhood",lines:["A neighbor waves from his lawn. Dad waves back. They have waved for nine years and neither knows the other's name.","The ice cream truck plays its song three streets over. Every child in the area freezes like a deer. So does he.","A sprinkler catches him exactly once, then turns away as if nothing happened.","A garage door across the street opens on a man staring into his own garage, then closes. Dad knows that man. Dad is that man.","Two dads stand over an open car hood, touching nothing. He joins them. Nothing is fixed. Everyone feels better."]},
 "HOA":{name:"The HOA Dominion",lines:["A flyer on a lamppost announces a meeting about the flyers on the lampposts.","A perfectly edged lawn gleams. He takes a moment to appreciate it, one craftsman to another, even here.","One mailbox is the approved beige. The next is a slightly different beige. A letter has already been sent.","A sign reads \"Please keep off the grass.\" A smaller sign beneath it reads \"Please keep off the sign.\"","A note in his pocket, in his kid's handwriting: \"Go get em Dad. You are the best at this.\" He does not remember putting it there."]}
};
/* MOB-125 (KBP 2026-12-04, draft approved with defaults 2026-12-08): the comedy cards above open only when Dad deals with a strange object on the
   floor. 2 objects per biome; how: "scan" (opens when he scans with it in range and in view) or "bump" (opens when he walks into it); lines = the
   indexes (0-4) of that biome's COMEDY_ENCOUNTERS lines the object owns. Placed by _m125Place() in js/game.js. */
var M125_OBJECTS=[
 {id:"thermostat",biome:"House",name:"The Hallway Thermostat",look:"A beige box on a stand, its tiny screen glowing 74. Nobody admits to touching it.",how:"scan",lines:[1,2,4],sprite:SPR_ODD_THERMOSTAT},
 {id:"junkdrawer",biome:"House",name:"The Junk Drawer (Left Open)",look:"A pulled-out drawer on the floor, one sock draped over the edge. It hums with potential.",how:"bump",lines:[0,3],sprite:SPR_ODD_JUNKDRAWER},
 {id:"endcap",biome:"Lowe & Behold",name:"The Aisle 12 Endcap",look:"An end-of-aisle display under a blinking SALE sign. Everything on it is almost what he needs.",how:"scan",lines:[0,1,2],sprite:SPR_ODD_ENDCAP},
 {id:"mower",biome:"Lowe & Behold",name:"Display Mower (Floor Model)",look:"A red push mower with a pull cord and a price tag. The cord is right there.",how:"bump",lines:[3,4],sprite:SPR_ODD_MOWER},
 {id:"bench",biome:"Park",name:"The Memorial Bench",look:"A green bench with a small brass plaque. The plaque is worth reading.",how:"scan",lines:[1,4],sprite:SPR_ODD_BENCH},
 {id:"frisbee",biome:"Park",name:"The Lone Frisbee",look:"A yellow disc in the grass. Somebody will want this back.",how:"bump",lines:[0,2,3],sprite:SPR_ODD_FRISBEE},
 {id:"sample",biome:"Vastco",name:"Sample Station (Unattended)",look:"A folding table, a hot plate and one toothpick. The sample lady is on break. The sample is not.",how:"scan",lines:[0,3,4],sprite:SPR_ODD_SAMPLE},
 {id:"flatbed",biome:"Vastco",name:"Flatbed Cart (One Wobbly Wheel)",look:"An orange flatbed cart, one wheel turned the wrong way. It is waiting for someone.",how:"bump",lines:[1,2],sprite:SPR_ODD_FLATBED},
 {id:"scoreboard",biome:"Soccer Complex",name:"The Scoreboard (Stuck at 0-0)",look:"A small scoreboard on legs. It has said 0-0 since the first season.",how:"scan",lines:[0,2,4],sprite:SPR_ODD_SCOREBOARD},
 {id:"chairbag",biome:"Soccer Complex",name:"Folding Chair (Folded)",look:"A camp chair in its bag. It has never once gone back into the bag this neatly.",how:"bump",lines:[1,3],sprite:SPR_ODD_CHAIRBAG},
 {id:"bulletin",biome:"School",name:"The Hallway Bulletin Board",look:"Cork board, construction paper, one poster. Something on it is meant for him.",how:"scan",lines:[1,2,4],sprite:SPR_ODD_BULLETIN},
 {id:"lostfound",biome:"School",name:"Lost-and-Found Bin",look:"A plastic tub overflowing with jackets. One of them looks familiar.",how:"bump",lines:[0,3],sprite:SPR_ODD_LOSTFOUND},
 {id:"pager",biome:"Family Restaurant",name:"Restaurant Pager (Buzzing)",look:"A black coaster pager, lights blinking. Somebody's table is ready. It might be his.",how:"scan",lines:[0,2,4],sprite:SPR_ODD_PAGER},
 {id:"booth",biome:"Family Restaurant",name:"The Empty Booth",look:"A red booth with a kids' menu on the table. The crayons are still sharp.",how:"bump",lines:[1,3],sprite:SPR_ODD_BOOTH},
 {id:"arrow",biome:"IDKEA",name:"Floor Arrow (Points Both Ways)",look:"A yellow arrow painted on the floor, with a head at both ends. It has strong opinions about where he should go.",how:"scan",lines:[2,3,4],sprite:SPR_ODD_ARROW},
 {id:"couch",biome:"IDKEA",name:"Showroom Couch (Very Soft)",look:"A gray couch with a price tag. It looks extremely sit-on-able.",how:"bump",lines:[0,1],sprite:SPR_ODD_COUCH},
 {id:"carhood",biome:"Neighborhood",name:"The Open Car Hood",look:"A car with its hood up. Nothing has been touched. Nothing will be.",how:"scan",lines:[0,3,4],sprite:SPR_ODD_CARHOOD},
 {id:"sprinkler",biome:"Neighborhood",name:"Lawn Sprinkler",look:"A sprinkler head, mid-arc. It is biding its time.",how:"bump",lines:[1,2],sprite:SPR_ODD_SPRINKLER},
 {id:"flyer",biome:"HOA",name:"The Lamppost Flyer",look:"A lamppost with a laminated flyer. The laminating was approved by committee.",how:"scan",lines:[0,3,4],sprite:SPR_ODD_FLYER},
 {id:"mailbox",biome:"HOA",name:"Beige Mailbox (Unapproved Beige)",look:"A mailbox with its flag up. The beige is under review.",how:"bump",lines:[1,2],sprite:SPR_ODD_MAILBOX}
];
var M125_FIRST="Something on this floor does not belong. It could be looked at properly, or walked into. Dads have done both.";
var M125_BUMP_SCAN="It does nothing when poked. It might respond to being looked at properly.";/* bumping a SCAN object */
var M125_SCAN_BUMP="It is clearly waiting to be touched. Against all advice.";/* scanning a BUMP object */
/* MOB-129 (KBP 2026-12-05/06 "Implement them all"; part 2 of MOB-127): the supplement-ad parody, part 2.
   Dr. Max Vigor (CREATURES dr_max_vigor, a visitor like the Very Friendly Server; ranged style from MOB-19): from Floor M129_MIN_FLOOR
   ("over 40"), about M129_RATE of new floors (not boss floors, not Floor 100) get him in a room away from Dad, on its own seeded stream.
   A coupon throw or a hit that lands enrolls Dad in Auto-Ship: every new floor after that bills him (M129_FEE_FIRST the first time,
   then M129_FEE; never more than he has) until he cancels at a vendor through the 4 screens in M129_CANCEL.
   The Vitality Billboard (MOB-125 strange object 21, a SCAN object): from Floor M129_BB_MIN, on a floor that rolls a comedy object,
   M129_BB_RATE of the time the billboard stands there instead, while its lines last (the biome's own line is kept for later). */
var M129_MIN_FLOOR=41,M129_RATE=0.125,M129_HP_PER=0.5,M129_ATK_PER=40;
var M129_FEE_FIRST=19,M129_FEE=39;
var M129_FIGHTS="Ranged (throws FREE TRIAL coupons from up to 4 tiles); a coupon or a hit that lands enrolls you in Auto-Ship";
var M129_LINES={
 arrive:["Somewhere on this floor, a studio audience applauds. Nobody brought a studio audience.",
  "Somewhere on this floor, a voice says \"But wait. There's more.\" There is always more."],
 enroll:"The coupon sticks to your shirt. It says FREE TRIAL. Beneath that, in very small print, it says everything else. You have been enrolled in Auto-Ship.",
 enrollHit:"He shakes your hand, firmly, and leaves something in it: a FREE TRIAL coupon. You have been enrolled in Auto-Ship.",
 enrollHow:"Auto-Ship: a box of VIGOR-MAX 9000 now arrives on every new floor, billed to you, until you cancel at a vendor.",
 again:["\"Great news! Your account has been upgraded to Auto-Ship.\" It was already Auto-Ship. It is now enthusiastically Auto-Ship.",
  "Another coupon. You are already enrolled. He enrolls you again, out of habit. He does it to his own mother."],
 billFirst:"Auto-Ship shipment #1 has arrived. The introductory price was {f} moolah. The introductory period has ended.",
 bill:["Auto-Ship shipment #{n} has arrived: a 30-day supply of VIGOR-MAX 9000 in a box the size of a microwave. {f} moolah has been charged.",
  "Auto-Ship shipment #{n} has arrived. It contains one pamphlet about the next shipment. {f} moolah has been charged.",
  "Auto-Ship shipment #{n} has arrived. The packing slip says \"Thank you for being a VIGOR-MAX Man.\" {f} moolah has been charged."],
 billBroke:"Auto-Ship shipment #{n} has arrived. The payment did not go through. They will try again. They will always try again.",
 shopTitle:"AUTO-SHIP",
 shopTxt:"VIGOR-MAX 9000 Auto-Ship: {n} shipment(s), {p} moolah so far. The vendor has a phone. The phone has a number. The number has hold music.",
 shopBtn:"CANCEL AUTO-SHIP",
 kept:"Auto-Ship continues. The vendor hangs up the phone for you. He has seen this before.",
 pause:"Pausing turns out to be a kind of not cancelling. Auto-Ship continues.",
 done:"Auto-Ship cancelled after {n} shipment(s) and {p} moolah. A confirmation email is on its way. So is a survey.",
 doneTip:"Somewhere, a kid would like you to know you were already strong before any of this."
};
var M129_CANCEL=[
 {t:"CANCEL AUTO-SHIP (1 of 4)",b:"You are about to cancel Auto-Ship. You will lose your Founder's Rate, your VIGOR-MAX Man status and a free tote bag you have never seen.",y:"Keep cancelling",n:"Keep my vitality"},
 {t:"CANCEL AUTO-SHIP (2 of 4)",b:"Before you go: how about pausing your shipments for 30 floors instead? Pausing is just like cancelling, except that it is not.",y:"No. Cancel.",n:"Pause instead",k:"pause"},
 {t:"CANCEL AUTO-SHIP (3 of 4)",b:"Please tell us why you are leaving. (A) I feel fine. (B) I am already strong. (C) My kid says I am already strong. There is no option D.",y:"All of the above",n:"I'll stay"},
 {t:"CANCEL AUTO-SHIP (4 of 4)",b:"Final step. To keep your subscription, press Cancel. To cancel your subscription, press the other button.",y:"Confirm cancellation",n:"Cancel"}];
var M129_BB_MIN=11,M129_BB_RATE=0.25,M129_BB_TITLE="A MESSAGE FROM OUR SPONSORS";
var M129_BB={id:"billboard",biome:"any",name:"The Vitality Billboard",look:"A small sandwich-board sign in colors that should need a permit. A cartoon bicep flexes at nobody. Someone has written along the bottom in crayon.",how:"scan",lines:[],sprite:SPR_ODD_BILLBOARD};
var M129_BB_LINES=["Feeling tired? Grumpy? Over 40? It's probably your T.",
 "Ask your doctor if your sword stays drawn.",
 "VIGOR-MAX 9000. Proprietary Blend. Clinically tested on at least one guy named Steve.",
 "Remember when you could sleep on a floor? Your back does. Ask about our capsules.",
 "Real Dads. Real Results.* (*Results not typical. Dads not real.)",
 "Side effects may include confidence, overconfidence, and buying a boat."];
var M129_BB_CRAYON="Underneath, in crayon: \"my dad dosent need pills hes already the strongest\"";
/* MOB-92: on-map comedy scenes. One per floor at most, rolled per run on its own seeded stream (js/game.js m92Plan: about 1 floor in 5;
   never boss floors, vendor floors or floors 1-2). biomes: keyBiomeFor() names; empty = any biome. Scenes only change creatures:
   they never hurt Dad, take his items or cost him a turn. Creatures taken out by a scene give half XP and leave their Moolah on the tile. */
var M92_SCENES=[
 {id:"loadbearing",n:1,name:"The Trap Was Load-Bearing",biomes:[],how:"Dad opens a door onto a closed room holding 3 or more creatures; next turn the one nearest the middle steps on a trap: 3x3 blast, each creature in it loses half its max HP.",
  lines:{start:"One of them stepped on something. Everyone in the room learned about it at the same time."}},
 {id:"dispute",n:2,name:"A Dispute Over Who Saw Him First",biomes:[],how:"Dad opens a door onto a closed room holding 3 or more creatures; for 3 turns they attack each other instead of him, unless he comes within 2 tiles.",
  lines:{start:"A dispute breaks out over who saw him first. Procedure is not followed.",end:"The argument is tabled for a future meeting. They remember he is here.",hit:"He has interrupted a dispute that was not about him. It is now about him."}},
 {id:"review",n:3,name:"The Trap Review",biomes:[],how:"A creature chasing Dad steps on a floor trap he has not sprung; the trap reviews it.",
  lines:{lego:"{n} found the brick. The brick found it first. It hops in place for a while.",wet_floor:"{n} hit the wet floor at speed. The physics were unkind, then contagious.",brown_substance_trap:"{n} hit the Unknown Brown Substance at speed. The physics were unkind, then contagious.",wires:"{n} is introduced to the Tangle of Extension Cords. The surge protector protects no one. It never has.",hoa_notice:"{n} reads the HOA Violation Notice. It reads it again. It begins drafting a response.",popup_ad:"{n} steps on an Unskippable Ad. Fifteen seconds. It cannot be skipped. It will not be skipped.",recall_notice:"{n} stops to read the Product Recall Notice. It owns one of these. It has questions.",other:"{n} steps squarely onto the {t}. It had every opportunity to scan for it. So, to be fair, did he."}},
 {id:"forehead",n:4,name:"Forehead Meets Forehead",biomes:[],how:"Two creatures lunge for the same tile next to Dad on the same turn: both stunned 1 turn, 1 damage each.",
  lines:{start:"Both lunged for the same tile. They meet in the middle, forehead first. A moment of shared reflection follows."}},
 {id:"greg",n:5,name:"Thought You Were Greg",biomes:[],how:"A creature reaches Dad, squints, and ignores him for 4 turns unless he attacks it.",
  lines:{start:"{n} stops a foot away, squints, mutters \"Sorry, thought you were Greg,\" and wanders off to find Greg.",hit:"It turns around. He is definitely not Greg. Greg would never."}},
 {id:"replyall",n:6,name:"Reply All",biomes:[],how:"2 or more creatures in view: every creature in view skips 1 turn.",
  lines:{start:"Every phone in the room buzzes at once. The group chat has news. Combat is paused for the reply-all."}},
 {id:"halftime",n:7,name:"Halftime",biomes:["Soccer Complex"],how:"2 or more creatures in view: for 2 turns they walk away to the far corner of their room, then each gets +3 HP and comes back.",
  lines:{start:"A whistle blows. Somebody's mom brings orange slices. Hostilities resume at the top of the second half.",end:"The second half begins. Everyone is hydrated, refreshed, and walking back toward him.",hit:"He attacked during halftime. The refs saw that. Halftime is over for everyone."}},
 {id:"firedrill",n:8,name:"Fire Drill",biomes:["School"],how:"2 or more creatures in view: for 3 turns they walk in single file toward the stairs, ignoring Dad unless he attacks one.",
  lines:{start:"A bell rings. Every creature forms an orderly line. Even here, attendance is taken.",end:"All clear. The line dissolves. Attendance has been taken. He was marked present.",hit:"That is not how a fire drill works. A note will be sent home."}},
 {id:"section4",n:9,name:"Section 4, Paragraph 2",biomes:["Neighborhood","HOA"],how:"A creature in view is cited and leaves the floor (removed, no XP, no drop).",
  lines:{start:"{n} has been cited for standing in a manner inconsistent with Section 4. It leaves to file an appeal. The appeal will take years."}},
 {id:"popcorn",n:10,name:"The Popcorn Incident",biomes:["House","Family Restaurant"],how:"3 or more creatures within 2 tiles of each other in view: a popcorn zone opens on them for 2 turns (creatures only, 2 damage a turn).",
  lines:{start:"Someone left the microwave on the popcorn setting and walked away. It was not a setting. It was a dare.",pop:"Pop. Pop pop. (Not near him. For once.)",end:"The popping stops. The smell will remain on this floor for several business days.",hit:"He reaches into the popcorn. The microwave stops, out of respect."}},
 {id:"cleanup",n:11,name:"Cleanup in Aisle Everything",biomes:["Lowe & Behold","Vastco","IDKEA"],how:"A creature in view next to a wall: a stack of flat-pack boxes lands on it and the creatures next to it (half max HP each, never Dad).",
  lines:{start:"The top shelf was not rated for this. Nobody was rated for this."}},
 {id:"drawing",n:12,name:"A Drawing in the Wind",biomes:["Park"],once:true,how:"No creature in view for 5 turns: +2 Patience (once per run).",
  lines:{start:"A kid's drawing tumbles across the grass and stops at his feet. It shows him seven feet tall, holding the sun. He folds it carefully into his pocket and stands up a little straighter. (+2 Patience)"}}
];
const STORY_CLIPS={
 "House":{title:"FLOORS 1-10 &middot; THE HOUSE",intro:"It began, as these things do, with the Remote of Ultimate Authority going missing and the thermostat locking at 81 degrees. The basement stairs are longer than he remembers. They keep going. He descends, because a man does not simply live at 81 degrees.",objective:"Reach the basement stairs on every floor, get past whatever has been living in the Garage since 2019 (Floor 10), and pick up the Remote's trail. The thermostat is not to be touched. He will touch the thermostat."},
 "Lowe & Behold":{title:"FLOORS 11-20 &middot; LOWE &amp; BEHOLD",intro:"The house, it turns out, was only the foyer. Beneath it sprawls Lowe &amp; Behold, the great hardware labyrinth, where he once came for a single washer and left, four hours later, the owner of a table saw. The Remote's trail runs straight through the plumbing aisle. Naturally.",objective:"Cross ten floors of aisles without once being asked if he needs help, and get past the Floor Manager on Floor 20. He needs one washer. He knows exactly which one. He does not."},
 "Park":{title:"FLOORS 21-30 &middot; THE PARK",intro:"Past the hardware store the concrete yields to mulch and the deceptive wholesomeness of The Park. The geese are watching him. The geese have always been watching him. Somewhere beyond the splash pad the Remote waits, and so, patiently, do the geese.",objective:"Outlast the geese, the splash pad and the Tournament Director on Floor 30. Drink water. Every fountain out here has an opinion about pressure, and every opinion is low."},
 "Vastco":{title:"FLOORS 31-40 &middot; VASTCO",intro:"The descent opens into Vastco, warehouse of infinite aisle and finite parking, where everything is sold in quantities intended for a fallout shelter. He is here only for the Remote, he tells himself. He will leave with a forty-pound tub of pretzels he has no memory of choosing.",objective:"Find the way through the Black Friday Formation on Floor 40 while carrying no more than he can lift. He will lift more than he can carry. He will carry it anyway."},
 "Soccer Complex":{title:"FLOORS 41-50 &middot; THE SOCCER COMPLEX",intro:"Next, the Soccer Complex: six fields, zero shade, and a travel-sports bureaucracy that has outlasted several governments. The Remote is on Field 4, which appears on no map and is, per rumor, reachable only during the 8 a.m. bracket.",objective:"Reach Field 4 and the Referee's Final Whistle on Floor 50. Bring a folding chair, sunscreen, and the inner peace required to be corrected by a stranger's grandmother."},
 "School":{title:"FLOORS 51-60 &middot; THE SCHOOL",intro:"He arrives at The School, where it is somehow still drop-off and has been drop-off for what feels like a geologic age. The halls smell of floor wax and low-grade panic. The Remote is in the Lost &amp; Found, guarded by a single laminated sign.",objective:"Get down the hallways to the PTA President on Floor 60 without volunteering for anything. He will volunteer for three things, one of them a bake sale."},
 "Family Restaurant":{title:"FLOORS 61-70 &middot; THE FAMILY RESTAURANT",intro:"The stairs deliver him to The Family Restaurant. The wait is forty-five minutes. It has been forty-five minutes for as long as anyone can remember. Past the bottomless bread basket and the eternally buzzing pager, the Remote sits at a booth that will not be ready shortly.",objective:"Be seated. Survive the Birthday Party, in Full Deployment, on Floor 70. Do not fill up on bread. He fills up on bread."},
 "IDKEA":{title:"FLOORS 71-80 &middot; IDKEA",intro:"Then IDKEA, ancient labyrinth of flat-pack and enforced one-way traffic. The map helps no one. The meatballs are a trap and also excellent. The Remote is in Aisle 12, Bin 34, which he will locate at approximately the same instant his marriage is tested.",objective:"Follow the arrows to the Assembly Instructions, Final Form, on Floor 80. Every piece is accounted for. One piece is not. It is always the one holding everything together."},
 "Neighborhood":{title:"FLOORS 81-90 &middot; THE NEIGHBORHOOD",intro:"He surfaces into The Neighborhood, where every window holds an opinion about his gutters and every driveway is a small diplomatic incident. The Remote changed hands at a block party to which he was not, technically, invited. He strides in like he owns the cul-de-sac. He does not.",objective:"Walk the cul-de-sac to the Neighborhood Watch Captain on Floor 90, and keep the edging crisp along the way. Every window is watching. Wave anyway."},
 "HOA":{title:"FLOORS 91-100 &middot; THE HOA DOMINION",intro:"At last, the HOA Dominion: the final descent, where the bylaws are load-bearing and the President rules by laminated decree. The Remote of Ultimate Authority rests atop a throne of unapproved-paint-color complaints. He has brought documentation. It will not be enough. It never is.",objective:"Reach the HOA President on Floor 100, present the documentation, and take back the Remote of Ultimate Authority. Then, somehow, go home."}
};

/* MOB-22 (2026-11-16): on some floors with a locked door the key is not lying around: a tougher, named version of one of the
   biome's own creatures carries it and drops it when defeated (or otherwise removed). One holder per biome. base = an existing
   CREATURES id from that biome; the holder keeps its sprite and Bestiary entry. game.js applies the stat boost. */
const KEY_HOLDERS = {
 "The House":{base:"laundry_pile",name:"The Laundry Pile (Load-Bearing)",flavor:"Somewhere in it is a pair of jeans, and in those jeans is the key. The pile knows this. The pile has always known.",spawnMsg:"The key is in the pocket of a pair of jeans at the bottom of The Laundry Pile (Load-Bearing). The pile has noticed you noticing.",defeatMsg:"The pile collapses into individual garments. One pair of jeans has a key in the coin pocket. Of course it was the coin pocket."},
 "Lowe & Behold":{base:"unfindable_associate",name:"The Associate With the Key Lanyard",flavor:"The only associate in the building with the keys, and therefore the only one who cannot be found. Retractable lanyard. Thirty-one keys. One matters.",spawnMsg:"The key hangs on the retractable lanyard of The Associate With the Key Lanyard, who has been paged four times and is not coming.",defeatMsg:"The lanyard retracts one last time. Thirty keys are for display cases. The thirty-first is yours."},
 "The Park":{base:"park_event_coordinator",name:"The Event Coordinator (Pavilion Reserved)",flavor:"Reserved this pavilion in January. Holds the key, the clipboard and the moral high ground, in that order.",spawnMsg:"The Event Coordinator (Pavilion Reserved) has the key, a clipboard, and a reservation that predates your entire plan.",defeatMsg:"The clipboard falls. Clipped beneath the sign-in sheet: the key, and a note that says \"DO NOT GIVE TO DADS.\""},
 "Vastco":{base:"vastco_membership",name:"The Membership Inspector, Executive Tier",flavor:"Checks receipts with a highlighter and the key ring of a man who has never once been asked to wait.",spawnMsg:"The key is on the belt of The Membership Inspector, Executive Tier. He will need to see your receipt first. He will need to see it forever.",defeatMsg:"The highlighter rolls away. The key comes free of the belt clip, still warm with authority."},
 "Soccer Complex":{base:"sideline_parent",name:"The Team Parent (Shed Key Holder)",flavor:"Runs the snack schedule, the group chat and the equipment shed. Volunteered for all three. Will remind you of this.",spawnMsg:"The Team Parent (Shed Key Holder) has the key on a whistle cord and has opinions about how you have been parking.",defeatMsg:"The whistle cord goes slack. The shed key is yours. So, apparently, is next Saturday's snack slot."},
 "The School":{base:"welcoming_committee",name:"The Welcoming Committee Chair",flavor:"Greets every visitor, signs them in, and keeps the only key to the supply closet on a lanyard shaped like an apple.",spawnMsg:"The Welcoming Committee Chair holds the key on an apple-shaped lanyard and will need you to sign in before anything else happens.",defeatMsg:"The apple lanyard drops. The visitor badge says DAD. The key says nothing, but it opens the door."},
 "The Family Restaurant":{base:"invisible_server",name:"The Invisible Manager",flavor:"Has the key to everything and has been \"right with you\" since the soup course of a previous administration.",spawnMsg:"The key is with The Invisible Manager, who will be right with you. He will not be right with you.",defeatMsg:"For one brief moment the manager is visible, apologetic, and holding out a key. Then he is just a key on the floor."},
 "IDKEA":{base:"assembly_instructions",name:"The Assembly Instructions (Part K Included)",flavor:"Step 1 of 47 shows a smiling man holding a key. Step 2 shows the same man, no longer smiling, no longer holding the key.",spawnMsg:"The key is Part K, and Part K is taped inside The Assembly Instructions (Part K Included). Do not lose Part K. Everyone loses Part K.",defeatMsg:"The instructions fall open to a page no one has ever reached. Taped to it: Part K. The key. Still in its little bag."},
 "The Neighborhood":{base:"dog_walker",name:"The Dog Walker (Seven Leashes, One Key)",flavor:"Walks seven dogs and holds a key to every house on the street. Trusted by all. Stopped by none.",spawnMsg:"The Dog Walker (Seven Leashes, One Key) is out there with your key, seven dogs and a schedule that does not include you.",defeatMsg:"Seven leashes go seven directions. The key, at last, goes in one: yours."},
 "The HOA Dominion":{base:"lingering_board_member",name:"The Board Member Who Has the Clubhouse Key",flavor:"Was asked to return the clubhouse key in 2011. Has attended every meeting since to explain why he has not.",spawnMsg:"The key is held by The Board Member Who Has the Clubhouse Key. A motion to have him return it is on the agenda. It has been on the agenda since 2011.",defeatMsg:"Motion carried. The Board Member surrenders the clubhouse key, under protest, to be noted in the minutes."}
};

/* MOB-78 (Music 1 of 3, from MOB-51): background music table. One entry per biome (slug = TILE_BIOMES order), three roles:
   main  = plays on the biome's floors;  boss = plays while that biome's main boss (floors 10, 20 ... 100) is alive;
   rare  = replaces main on about 1 floor in 10 (seeded, see musicWanted in js/audio.js).
   Titles are the MOB-47 list (Kevin MacLeod, incompetech.com, CC BY 4.0); MOB-79 confirms each title and license page.
   have:false = the loop file is not in the project yet: the player never requests it, so nothing plays and nothing errors.
   MOB-80: tools/tools_make_loops.js cut the loops to assets/music/<slug>-<role>.mp3 (about 23-26 s, mono 40 kbps) from the
   source files in assets/music/source/ (not pushed); len = the exact loop length in seconds (js/audio.js loopStart/loopEnd).
   lowe rare: "What Is Love" replaced "Investigations" (MOB-79, KBP 2026-11-28: no Investigations source file).
   The House loops are in sw.js ASSETS (first download); the rest are cached the first time they play. */
const MUSIC_AUTHOR="Kevin MacLeod (incompetech.com)",MUSIC_LICENSE="Creative Commons: By Attribution 4.0";
const MUSIC_RARE_CHANCE=0.1;
const MUSIC={
 house: {biome:"The House",            main:{title:"Monkeys Spinning Monkeys",file:"assets/music/house-main.mp3",have:true,len:23.2996}, boss:{title:"Fluffing a Duck",file:"assets/music/house-boss.mp3",have:true,len:23.6874}, rare:{title:"Carefree",file:"assets/music/house-rare.mp3",have:true,len:24.9102}},
 lowe:  {biome:"Lowe & Behold",        main:{title:"Sneaky Snitch",file:"assets/music/lowe-main.mp3",have:true,len:24.9217}, boss:{title:"Scheming Weasel (faster version)",file:"assets/music/lowe-boss.mp3",have:true,len:23.6061}, rare:{title:"What Is Love",file:"assets/music/lowe-rare.mp3",have:true,len:24.7087}},
 park:  {biome:"The Park",             main:{title:"Wallpaper",file:"assets/music/park-main.mp3",have:true,len:23.1569}, boss:{title:"Poofy Reel",file:"assets/music/park-boss.mp3",have:true,len:23.2469}, rare:{title:"Bushwick Tarantella Loop",file:"assets/music/park-rare.mp3",have:true,len:23.4182}},
 vastco:{biome:"Vastco",               main:{title:"Local Forecast - Elevator",file:"assets/music/vastco-main.mp3",have:true,len:24.0562}, boss:{title:"Lobby Time",file:"assets/music/vastco-boss.mp3",have:true,len:22.511}, rare:{title:"Hustle",file:"assets/music/vastco-rare.mp3",have:true,len:24.0086}},
 soccer:{biome:"Soccer Complex",       main:{title:"Pixelland",file:"assets/music/soccer-main.mp3",have:true,len:23.0549}, boss:{title:"Itty Bitty 8 Bit",file:"assets/music/soccer-boss.mp3",have:true,len:24.7803}, rare:{title:"Run Amok",file:"assets/music/soccer-rare.mp3",have:true,len:22.8368}},
 school:{biome:"The School",           main:{title:"Quirky Dog",file:"assets/music/school-main.mp3",have:true,len:24.6096}, boss:{title:"Spy Glass",file:"assets/music/school-boss.mp3",have:true,len:24.1482}, rare:{title:"Thinking Music",file:"assets/music/school-rare.mp3",have:true,len:22.7733}},
 resto: {biome:"The Family Restaurant",main:{title:"Bossa Antigua",file:"assets/music/resto-main.mp3",have:true,len:23.9284}, boss:{title:"Life of Riley",file:"assets/music/resto-boss.mp3",have:true,len:23.4839}, rare:{title:"Easy Lemon (60 second)",file:"assets/music/resto-rare.mp3",have:true,len:23.5017}},
 idkea: {biome:"IDKEA",                main:{title:"Fuzzball Parade",file:"assets/music/idkea-main.mp3",have:true,len:24.3346}, boss:{title:"Hidden Agenda",file:"assets/music/idkea-boss.mp3",have:true,len:25.5479}, rare:{title:"Sneaky Adventure",file:"assets/music/idkea-rare.mp3",have:true,len:23.0428}},
 hood:  {biome:"The Neighborhood",     main:{title:"Merry Go",file:"assets/music/hood-main.mp3",have:true,len:25.4922}, boss:{title:"Daily Beetle",file:"assets/music/hood-boss.mp3",have:true,len:25.1369}, rare:{title:"Breaktime",file:"assets/music/hood-rare.mp3",have:true,len:22.9899}},
 hoa:   {biome:"The HOA Dominion",     main:{title:"Volatile Reaction",file:"assets/music/hoa-main.mp3",have:true,len:24.6787}, boss:{title:"Five Armies",file:"assets/music/hoa-boss.mp3",have:true,len:25.1414}, rare:{title:"Heroic Age",file:"assets/music/hoa-rare.mp3",have:true,len:22.2591}}
};

/* MOB-74 (KBP 2026-11-20; draft approved 2026-11-27): creatures that stop and ask Dad a question. Keyed by creature id.
   type: "yn" (Yes / No buttons), "mc" (3 buttons, order shuffled each time), "typed" (text box; matched ignoring case, spaces and punctuation).
   Exactly one answer calms the creature (ok:true, or an entry of ok[] for typed); every other answer, or closing the card, upsets it.
   calm / up = log lines; an option may carry its own up line. Special: spawn (another copy appears), pay (moolah on calm), party (typed answer = party size). */
var TALKERS={
 permission_slip:{type:"yn",q:"Has this been signed by a parent or guardian?",opts:[{t:"Yes",ok:true},{t:"No"}],calm:"The Permission Slip folds itself neatly and goes to wait in a backpack, where it will be forgotten again.",up:"The Permission Slip is now Due Yesterday. It has gained urgency."},
 thermostat_phantom:{type:"typed",q:"What is the thermostat set to?",ok:["68","sixty eight","sixtyeight","68 degrees","68f","sixty eight degrees"],calm:"Correct. The Phantom nods. Somewhere, a furnace sighs in relief.",up:"The Phantom adjusts itself two degrees out of spite. It is coming for you."},
 unread_text:{type:"mc",q:"Quick question?",opts:[{t:"Sure, what's up?",ok:true},{t:"Can I call you later?"},{t:"(Leave it on Read.)",spawn:1}],calm:"It was, against all odds, just a quick question. It leaves satisfied.",up:"It was not a quick question. It was forty-one questions."},
 unfindable_associate:{type:"mc",q:"Can I help you find anything?",opts:[{t:"Just looking.",ok:true},{t:"Where are the 3/8 hex bolts?"},{t:"Do you work here?"}],calm:"The Associate vanishes with practiced ease. You will never see each other again. That was the deal.",up:"A real question. The Associate's eyes go dark. It was trained for this."},
 selfcheckout_sentinel:{type:"yn",q:"Unexpected item in the bagging area. Did you place an item in the bagging area?",opts:[{t:"Yes"},{t:"No",ok:true}],calm:"Please wait for assistance. Assistance will not come. The Sentinel powers down to wait for it.",up:"Admission detected. Please remove the item. The item is you."},
 weekend_warrior:{type:"mc",q:"Want to hear about my deck project?",opts:[{t:"Absolutely.",ok:true},{t:"Maybe another time."},{t:"Did you pull a permit?",up:"Permit. He has heard that word before. He did not like it then either."}],calm:"He talks for eleven minutes. You learn nothing. He leaves fulfilled, one step closer to Lumbar Injury III.",up:"Another time. He has heard that before. There is never another time."},
 vastco_membership:{type:"mc",q:"Card?",opts:[{t:"(Show the card.)",up:"The photo on the card is from 2009. The Inspector does not recognize this man."},{t:"It's in the car.",up:"The car is in Lot F. The Inspector does not believe in Lot F."},{t:"My wife has it.",ok:true}],calm:"The Inspector has heard this nine thousand times. It is, somehow, always true. You may pass.",up:"The Inspector does not believe you."},
 warranty_wraith:{type:"mc",q:"Would you like to protect your purchase?",opts:[{t:"Yes."},{t:"No."},{t:"I'll think about it.",ok:true}],calm:"The Wraith recedes to wait at the next register. It will ask again. It always asks again.",up:"There is no correct answer. You have found one of the incorrect ones."},
 vastco_sample_station:{type:"yn",q:"Would you like to try a sample?",opts:[{t:"Yes",ok:true},{t:"No"}],calm:"You eat a cube of something on a toothpick. You both agree not to discuss it.",up:"Rejected. The Sample Station has never been rejected. It reheats itself to a dangerous temperature."},
 park_headphone_jogger:{type:"mc",q:"Sorry -- what?",opts:[{t:"Nothing.",ok:true},{t:"Your shoe's untied."},{t:"Nice day for it!"}],calm:"The Jogger nods and resumes. You have both agreed this never happened.",up:"He stops to check. He has lost his pace. He will never forgive you."},
 park_soccer_coach:{type:"yn",q:"Can you run the snack schedule this season?",opts:[{t:"Yes",ok:true},{t:"No"}],calm:"You are now Snack Coordinator. The Coach jogs off happy. This will cost you later.",up:"The Coach writes your name on the clipboard. Not the good list."},
 stats_dad:{type:"typed",q:"What's your kid's goals-per-game this season?",ok:["i dont know","idk","dont know","no idea","no clue","i do not know","dunno"],calm:"Relief floods the Stats Dad's face. Someone finally does not care. He sits down.",up:"A number. He has a better number. He opens the spreadsheet."},
 sideline_parent:{type:"mc",q:"Did you SEE that call?!",opts:[{t:"Terrible call.",ok:true},{t:"Looked fair to me.",up:"FAIR? The Sideline Parent unfolds a second chair, for leverage."},{t:"What call?"}],calm:"The Sideline Parent has found an ally. It returns to yelling at someone else.",up:"You missed it. The Sideline Parent will now describe it to you, at volume, with its fists."},
 welcoming_committee:{type:"yn",q:"Be honest. Do you think you're doing a good job as a dad?",opts:[{t:"Yes",ok:true},{t:"No"}],calm:"\"Good. The dads who worry about it usually are.\" The Committee hands you a sticker. It says GOOD JOB. You keep it.",up:"\"Wrong answer. You are, though.\" The Committee is upset, but only because you were wrong."},
 science_fair_project:{type:"mc",q:"What is my hypothesis?",opts:[{t:"Plants need sunlight."},{t:"Baking soda volcanoes erupt."},{t:"This was due tomorrow.",ok:true}],calm:"Accurate. Understood at last, the Project collapses into a trifold board.",up:"The Project has been misunderstood. The volcano was never baking soda."},
 the_wait:{type:"typed",q:"How many in your party?",party:1,calm:"The Wait hands you a buzzer. It is a start.",up:"Incorrect headcount. The Wait adds forty-five minutes. And teeth."},
 the_check:{type:"mc",q:"One check or separate?",opts:[{t:"One check.",ok:true},{t:"Separate."},{t:"We'll figure it out."}],pay:5,calm:"Dad reaches for The Check. The Check is honored. The wallet is not.",up:"Nobody has ever figured it out. The Check splits into rage."},
 idkea_employee:{type:"mc",q:"Have you been following the arrows on the floor?",opts:[{t:"Yes.",ok:true},{t:"There are arrows?"},{t:"I took a shortcut."}],calm:"The Employee nods slowly. You may continue toward Bedrooms. Everyone continues toward Bedrooms.",up:"There are no shortcuts. There have never been shortcuts."},
 assembly_instructions:{type:"typed",q:"Step 14. Which tool is required?",ok:["allen wrench","allen key","hex key","hex wrench","an allen wrench","the allen wrench","allen"],calm:"The Instructions shuffle back into the box, satisfied. Four screws remain. They always remain.",up:"Incorrect tool. The Instructions turn to a page with no words and one angry man."},
 persistent_entrepreneur:{type:"yn",q:"Have you heard about an exciting opportunity?",opts:[{t:"Yes",ok:true},{t:"No"}],calm:"\"Then you already know.\" He leaves to find someone who does not.",up:"\"Let me tell you about it.\" He will. With a brochure, and his fists."},
 the_covenant:{type:"typed",q:"What is the maximum permitted grass height, in inches?",ok:["3","three","3 inches","three inches","3in","3 in"],calm:"Compliant. The Covenant initials something and moves along.",up:"Noncompliant. A notice has been generated. The notice is the Covenant."},
 lingering_board_member:{type:"yn",q:"Do you have a minute?",opts:[{t:"Yes"},{t:"No",ok:true}],calm:"Nobody has ever said no. He is so startled he leaves.",up:"He has forty minutes. He spends them on you."}
};
var TALK_SILENCE="Silence is also an answer. It is the wrong one.";

/* MOB-73 (2026-11-28): creature motion by lore, read by drawCreatureAnim() in js/render.js (draw-time only; no game
   effect). Format "idle+idle|attack[:modifier]"; an empty idle part = no idle move (the 7 creatures with a second
   sprite frame use the MOB-106 frame token). Idle: bob[:fast] breathe[:slow|:vslow|:heavy] wobble[:slow|:tiny]
   jitter[:fast] hover flutter fade[:<min %>] glint puff:<green|stink|steam|volcano|fog|exhaust>[:rare|:steady]
   face[:scan] stride[:always] skitter creep tint beam rage frame:<ms>|frame:moved (MOB-106: swap to the second
   sprite in CREATURE_FRAMES every <ms>, or, for "moved", show it only when Dad did not move on the last turn). Attack: lunge|ram|slam|swarm|hop, modifiers slow short
   tiny veer card. Bosses are keyed "boss:<id>". A creature missing here lunges and has no idle move. */
var CREATURE_MOTION={
 /* The House */
 morning_obligation:"breathe:slow|lunge:slow", unread_text:"bob+frame:500|lunge", rogue_roomba:"skitter|ram", laundry_pile:"wobble|slam",
 permission_slip:"flutter|lunge", thermostat_phantom:"hover+tint|lunge", mystery_leftovers:"jitter+puff:green:rare|slam",
 overflowing_diaper:"wobble+puff:stink|slam", unknown_substance:"breathe|slam", mrs_kowalski_fish:"bob+face|lunge",
 junk_drawer:"wobble|slam",
 /* Lowe & Behold */
 shopping_cart:"wobble+face|ram:veer", weekend_warrior:"stride+face|lunge", selfcheckout_sentinel:"frame:750|lunge",
 unfindable_associate:"stride+fade|lunge", paint_swatch_swarm:"flutter|swarm", aisle12_forklift:"jitter|ram",
 key_cutting_machine:"jitter|ram", return_desk_line:"breathe:vslow|lunge:tiny", mystery_screw_bin:"wobble:tiny+glint|slam", orange_apron_expert:"stride+face|lunge",
 /* The Park */
 park_soccer_coach:"stride+face|lunge", park_offleash_dog:"bob:fast+frame:250|hop", park_headphone_jogger:"stride:always|lunge",
 park_event_coordinator:"stride|lunge", youth_soccer_swarm:"jitter:fast|swarm", birthday_party:"bob|slam",
 the_goose:"bob:fast+face|hop", disc_golfer:"stride+face|lunge", squirrel_syndicate:"jitter:fast|swarm", sprinkler_system:"jitter|lunge:short",
 /* Vastco */
 warranty_wraith:"hover+fade|lunge", sale_sign_golem:"wobble:slow|slam", vastco_sample_station:"bob+puff:steam|lunge",
 vastco_flatbed:"jitter|ram", vastco_membership:"breathe|lunge", vastco_bulk_spirit:"hover+breathe|slam",
 rotisserie_chicken:"wobble+puff:steam|slam", receipt_checker:"breathe+face|lunge", tire_center_wait:"breathe:vslow|slam", cart_swapper:"stride+face|ram",
 /* Soccer Complex */
 sideline_parent:"bob|lunge", the_trophy:"wobble+glint|slam", the_waterboy:"stride|lunge", chair_fortress:"wobble:tiny|lunge:short",
 stats_dad:"breathe|lunge", snack_stand_line:"breathe:vslow|lunge:tiny",
 orange_slice_brigade:"bob:fast|swarm", warm_up_line:"bob|swarm", parking_lot_after:"jitter+creep|ram:slow", rain_delay:"hover|lunge",
 /* The School */
 permission_form:"flutter|lunge", science_fair_project:"wobble+puff:volcano|slam", car_pool_line:"jitter+creep|ram:slow",
 fog_machine:"jitter+puff:fog:steady|lunge", trophy_case:"glint|slam", welcoming_committee:"bob|lunge",
 lost_and_found:"wobble|slam", spelling_bee_pronouncer:"breathe+face|lunge", book_fair:"wobble+glint|ram", group_project:"breathe:slow|slam",
 /* The Family Restaurant */
 the_wait:"breathe:vslow|lunge", childrens_menu:"flutter|lunge", the_check:"flutter|lunge", restaurant_buzzer:"jitter+frame:375|lunge",
 invisible_server:"fade:30|lunge", tip_calculation:"hover+jitter|lunge",
 birthday_song_squad:"bob:fast|swarm", crayon_cup:"jitter|lunge:short", bottomless_basket:"breathe|lunge", split_check:"flutter|lunge:slow",
 /* IDKEA */
 assembly_instructions:"flutter|lunge", missing_dowel:"wobble|lunge", idkea_employee:"stride+face:scan|lunge",
 jugs_of_bedazzlement:"wobble+glint|slam", comfortable_sectional:"breathe|slam", plush_avalanche:"wobble|slam",
 allen_wrench_swarm:"jitter:fast|swarm", meatball_line:"breathe:vslow+puff:steam|lunge:tiny", flat_pack_mimic:"wobble:tiny|slam", tiny_pencil_collector:"stride+fade|lunge",
 /* The Neighborhood */
 lawnmower_peak:"jitter+puff:exhaust|ram", neighborhood_newsletter:"flutter|lunge", nextdoor_post:"bob+frame:1000|lunge",
 dog_walker:"stride+face|lunge", extended_wave:"frame:375|lunge", persistent_entrepreneur:"bob|lunge",
 borrowed_ladder:"wobble|slam", leaf_blower_brigade:"jitter+puff:exhaust|ram", trash_night_raccoon:"skitter+face|hop", grill_rival:"breathe+puff:steam:steady|lunge",
 /* The HOA Dominion */
 the_covenant:"breathe:heavy|slam", violation_notice:"flutter|lunge", annual_meeting:"breathe:slow|slam",
 hall_monitor:"stride+face|lunge", motion_sensor_light:"frame:moved|lunge", lingering_board_member:"stride+bob|lunge",
 measuring_wheel:"stride:always|ram", approved_paint_palette:"wobble:slow|lunge", review_committee:"breathe:heavy|slam:slow", holiday_light_inspector:"stride+glint|lunge",
 /* Bosses */
 "boss:garage_entity":"breathe:heavy+jitter|slam", "boss:asst_manager":"stride|lunge", "boss:floor_manager":"stride|lunge",
 "boss:permit_inspector":"breathe|lunge", "boss:tournament_director":"bob|lunge", "boss:black_friday_formation":"jitter|swarm",
 "boss:referee_final_whistle":"stride|lunge:card", "boss:pta_president":"breathe|lunge", "boss:birthday_party_deployment":"bob:fast+jitter|swarm",
 "boss:assembly_instructions_final":"flutter+hover|slam", "boss:neighborhood_watch_captain":"face:scan+beam|lunge", "boss:hoa_president":"breathe+rage|slam"
};
/* MOB-106 (2026-11-30): the second sprite frame for the 7 creatures whose motion needs new art (approved MOB-73 review).
   Read by drawCreatureAnim() in js/render.js through the "frame" token above; the Bestiary cards keep the first frame.
   Each frame is baked into its creature sheet by tools/tools_make_atlas.js (appended after the creatures). */
var CREATURE_FRAMES={unread_text:SPR_CF_UNREAD_TEXT, selfcheckout_sentinel:SPR_CF_SELFCHECKOUT, park_offleash_dog:SPR_CF_DOG_OFFLEASH,
 restaurant_buzzer:SPR_CF_RESTAURANT_BUZZER, nextdoor_post:SPR_CF_NEXTDOOR_POST, extended_wave:SPR_CF_EXTENDED_WAVE,
 motion_sensor_light:SPR_CF_MOTION_SENSOR_LIGHT};
/* MOB-110 (KBP approved 2026-12-01, with his 24 changes and G21): the 101 Mugs of Pride (40 bronze, 30 silver, 21 gold, 10 platinum); S31 added by MOB-138, P11 by MOB-142 (103).
   n = mug number, t = tier, name, how = how it is earned (shown on the shelf), line = the line on the mug.
   Earn checks live in js/mugs.js (mugNote); run 2a wires the bronze mugs, later runs the silver, gold and platinum. */
/* MOB-127 (2026-12-07): supplement-ad parody. Side effects of the Vitality Capsules; the over-40 Spam Folder (from floor 41, a level-up may
   land an ad in it: M127_SPAM_CHANCE; 1 card in M127_KID_EVERY is a text from his kid instead). Text stays PG-13. */
var M127_SPAM_CHANCE=1/3,M127_KID_EVERY=4;
var M127_SIDEFX=[
 {id:"soaked",t:6,line:"Excessive sweating. He is now Soaked. From the inside."},
 {id:"jitters",t:8,line:"A racing heart and a sudden urge to reorganize the garage."},
 {id:"saltdry",t:5,line:"Dry mouth. Extremely dry mouth. Desert mouth."},
 {id:"hangover",t:6,line:"Headache, fogginess and the distinct feeling of having been sold something."}];
var M127_SPAM=[
 {from:"VIGOR-MAX 9000",subj:"RE: RE: RE: your vitality",body:"Dear Valued Man, our records show you have recently leveled up. Our records also show you are over 40. Our records are concerned."},
 {from:"Dr. Max Vigor (Not That Kind of Doctor)",subj:"A personal message (sent to four million people)",body:"Feeling tired? Grumpy? Over 40? It's probably your T. It could also be the stairs. Buy the capsules either way."},
 {from:"Proprietary Blend Customer Care",subj:"Your FREE trial has shipped!",body:"You did not order a free trial. That has never stopped us. Your first box ships Tuesday. Your second box also ships Tuesday."},
 {from:"Deals for Men of a Certain Age",subj:"Remember when you could sleep on a floor?",body:"Your back remembers. Ask about our capsules. Ask about our pillows. Ask about our capsule-shaped pillows."},
 {from:"noreply@vigor-after-40.biz",subj:"Real Dads. Real Results.*",body:"*Results not typical. Dads not real. Side effects may include confidence, overconfidence, and buying a boat."},
 {from:"Gas Station Wellness Rewards",subj:"You have 3,000 unclaimed Vigor Points",body:"Redeem them for one capsule, one hot dog from the roller, or the feeling of having been noticed."}];
var M127_KID=["dad your already strong. love you.","dad mom says your doing great. also where is the remote","dad i told my whole class you can lift a car. dont prove me wrong. love you","you dont need pills dad. you have us. and snacks"];
var MUGS=[
 {n:"B01",t:"bronze",name:"First Floor Down",how:"finish floor 1",line:"One floor. Ninety-nine to go. He has already told three people."},
 {n:"B02",t:"bronze",name:"Tapped Out",how:"your first death, any cause",line:"He let it win. He will tell you he let it win."},
 {n:"B03",t:"bronze",name:"It Was Like That When I Got Here",how:"die on floor 1",line:"The basement stairs remain undefeated."},
 {n:"B04",t:"bronze",name:"Dad Noise",how:"reach level 2",line:"He stood up. Something popped. He is calling it a level."},
 {n:"B05",t:"bronze",name:"Pocket Lint",how:"pick up 25 different items in one run",line:"Nothing is junk. Everything is a someday."},
 {n:"B06",t:"bronze",name:"A Learning Experience",how:"fail a craft",line:"The instructions were optional. So, it turns out, was success."},
 {n:"B07",t:"bronze",name:"Some Assembly Required",how:"first successful craft",line:"Two things became one thing. Nobody can say which thing."},
 {n:"B08",t:"bronze",name:"Died While Combining Items",how:"die from a crafting blow-up",line:"Cause of death: ambition, plus duct tape."},
 {n:"B09",t:"bronze",name:"Fridge Art",how:"read 10 fridge notes",line:"Taped at eye level. His eye level. On purpose."},
 {n:"B10",t:"bronze",name:"Fuel",how:"eat 10 different food items in one run",line:"He did not snack. He refueled. There is a difference, and he will explain it."},
 {n:"B11",t:"bronze",name:"Hydration Station",how:"drink 10 different drinks in one run",line:"Eight glasses a day. He counted the coffee."},
 {n:"B12",t:"bronze",name:"Not Lost, Exploring",how:"open the MAP 10 times in one biome in one run",line:"Recalculating."},
 {n:"B13",t:"bronze",name:"Has Anyone Seen My Glasses",how:"use SCAN 300 times (lifetime)",line:"They were on his head the whole time."},
 {n:"B14",t:"bronze",name:"Back to 68",how:"defeat The Thermostat Phantom",line:"Set back to 68, as the ancestors intended."},
 {n:"B15",t:"bronze",name:"The Knee Has Spoken",how:"die from knee pain",line:"It was not an injury. It was a forecast."},
 {n:"B16",t:"bronze",name:"Strategic Withdrawal",how:"die to a boss",line:"He was basically winning. Ask him."},
 {n:"B17",t:"bronze",name:"Night Shift",how:"start a run between midnight and 4 AM",line:"The house is asleep. The dungeon is not."},
 {n:"B18",t:"bronze",name:"Early Riser",how:"start a run between 5 and 7 AM",line:"Coffee not yet brewed. Adventure already underway."},
 {n:"B19",t:"bronze",name:"Lunch Break Hero",how:"finish a floor between noon and 1 PM on a weekday",line:"Back in five. He was not back in five."},
 {n:"B20",t:"bronze",name:"Sunday Scaries",how:"play on a Sunday between 6 and 10 PM",line:"The week is coming. One more floor."},
 {n:"B21",t:"bronze",name:"Case of the Mondays",how:"die on a Monday",line:"Of course it was a Monday."},
 {n:"B22",t:"bronze",name:"Read the Manual",how:"open every page of The Dad Manual",line:"Nobody believed it. Not even him."},
 {n:"B23",t:"bronze",name:"I Hope You Know What You're Doing",how:"skip the floor-1 tutorial",line:"He does not. But he is confident."},
 {n:"B24",t:"bronze",name:"Pressed Every Button",how:"press every button on the action bar and in the MORE drawer at least once (lifetime)",line:"Some of them twice, to be sure."},
 {n:"B25",t:"bronze",name:"Rearranged the Garage",how:"customize the Tool Belt",line:"Everything has a place. Only he knows the places."},
 {n:"B26",t:"bronze",name:"Two Copies, Just in Case",how:"make a Save Backup",line:"He has been burned before."},
 {n:"B27",t:"bronze",name:"Recruiter",how:"open Share the Game 5 times",line:"When one dad's idea meets another dad's poor judgment, adventure happens."},
 {n:"B28",t:"bronze",name:"Concerned Citizen",how:"send feedback",line:"He has notes. He always has notes."},
 {n:"B29",t:"bronze",name:"The Tiny Orchestra Rests",how:"turn the music off in 3 different runs",line:"The orchestra understands. It has kids too."},
 {n:"B30",t:"bronze",name:"Zoom and Enhance",how:"zoom all the way in and all the way out in one run",line:"Enhance. Enhance. That is just the carpet."},
 {n:"B31",t:"bronze",name:"Plus One",how:"recruit a companion",line:"He made a friend. He will deny it was on purpose."},
 {n:"B32",t:"bronze",name:"Full Retail",how:"buy all of one item from a vendor",line:"Full price. He will be thinking about it for a week."},
 {n:"B33",t:"bronze",name:"Seller's Remorse",how:"sell 25 items to vendors in one run",line:"He got a fair price. He will never believe that."},
 {n:"B34",t:"bronze",name:"Splash Zone",how:"wade into a flooded room for 10 turns",line:"His socks will never be the same."},
 {n:"B35",t:"bronze",name:"Yeet",how:"throw 10 different items in one run",line:"Not the technical term. He uses it anyway."},
 {n:"B36",t:"bronze",name:"Trap Setter",how:"place a trap",line:"He read the box. Most of the box."},
 {n:"B37",t:"bronze",name:"Saw It, Stepped on It",how:"step on a trap you could already see",line:"Out of principle."},
 {n:"B38",t:"bronze",name:"Because I Said So",how:"use 10 different Dadisms in one run",line:"And that is final."},
 {n:"B39",t:"bronze",name:"Fountain of Questionable Youth",how:"drink from a fountain",line:"It tasted like a penny and a wish."},
 {n:"B40",t:"bronze",name:"Old Faithful",how:"continue a saved run",line:"He said he was coming back. He came back."},
 {n:"S01",t:"silver",name:"Garage Door Opener",how:"defeat The Garage (As Entity)",line:"It was mostly boxes. It is still mostly boxes."},
 {n:"S02",t:"silver",name:"Left the House",how:"reach floor 11",line:"He left the house. The house noticed."},
 {n:"S03",t:"silver",name:"Halfway There",how:"reach floor 50",line:"He would like to sit down for a minute."},
 {n:"S04",t:"silver",name:"Field Guide",how:"discover every creature in one biome",line:"He did not need the guide. He wrote the guide."},
 {n:"S05",t:"silver",name:"Untouched",how:"defeat 10 creatures in a row without taking damage",line:"Nobody saw it. He will describe it in detail."},
 {n:"S06",t:"silver",name:"One Pin From Glory",how:"die 1 turn after or while picking a lock",line:"The door should have remained locked. The door won."},
 {n:"S07",t:"silver",name:"Water Was Right There",how:"die of thirst on a floor with a non-empty Hydration or Healing fountain",line:"He was fine. He said he was fine."},
 {n:"S08",t:"silver",name:"Hangry Exit",how:"die while Hangry",line:"He was not hungry. He was a little hungry."},
 {n:"S09",t:"silver",name:"Hoist by His Own Trap",how:"die to a trap he placed",line:"Measure twice. Place once. Step on it."},
 {n:"S10",t:"silver",name:"Friendly Fire",how:"hit your own companion with an area blast",line:"They are still talking about it at the cookout."},
 {n:"S11",t:"silver",name:"KA-BOOM, Still Standing",how:"survive a crafting blow-up",line:"Eyebrows: optional."},
 {n:"S12",t:"silver",name:"Ash and Dignity",how:"finish a floor while Covered in Ash",line:"He meant to look like that."},
 {n:"S13",t:"silver",name:"Recipe Box",how:"learn 25 recipes (lifetime)",line:"Written on index cards in handwriting only he can read."},
 {n:"S14",t:"silver",name:"He Watched a Video",how:"craft a tier-2 recipe",line:"Eleven minutes, at double speed, with no sound."},
 {n:"S15",t:"silver",name:"The Whole Cul-de-Sac",how:"recruit all 5 companions (lifetime)",line:"Chad, Sharon, Uncle Ron, Little Timmy and Officer Doug. A team. Technically."},
 {n:"S16",t:"silver",name:"Uncle Ron's Long Story",how:"keep one companion for 10 floors in a row",line:"He has heard the boat story nine times. He laughed every time."},
 {n:"S17",t:"silver",name:"Big Spender",how:"spend 5,000 gold in one run",line:"He saved so much money on the way."},
 {n:"S18",t:"silver",name:"Hoarder",how:"fill every bag slot with the maximum slots possible",line:"One more thing would fit. It will not."},
 {n:"S19",t:"silver",name:"Midnight Snack",how:"eat something between midnight and 3 AM",line:"Standing in the light of the open fridge, like his father before him."},
 {n:"S20",t:"silver",name:"Spring Forward",how:"play on the first day of Spring",line:"He changed every clock in the house. The car is still wrong."},
 {n:"S21",t:"silver",name:"Weather Report",how:"play on 7 days in a row",line:"Same time every day. Like checking the weather."},
 {n:"S22",t:"silver",name:"Fully Dressed",how:"fill all 7 gear slots",line:"Head to feet, matching nothing."},
 {n:"S23",t:"silver",name:"Cargo Shorts Season",how:"wear Cargo Shorts for 30 floors in one run",line:"Eleven pockets. All of them full."},
 {n:"S24",t:"silver",name:"Conscientious Objector",how:"finish a floor without attacking anything",line:"He talked it out. Mostly with himself."},
 {n:"S25",t:"silver",name:"Every Dad Has a Story",how:"play a run as each of the 7 Dads (lifetime)",line:"Different shirts. Same knees."},
 {n:"S26",t:"silver",name:"Graveyard Shift",how:"25 Dads in the Graveyard",line:"Each one had a plan."},
 {n:"S27",t:"silver",name:"Comedy Hour",how:"see 10 comedy breaks (lifetime)",line:"He saw it coming. He laughed anyway."},
 {n:"S28",t:"silver",name:"Key Master",how:"open 100 locked doors (lifetime)",line:"He has more keys than doors. He keeps them all."},
 {n:"S29",t:"silver",name:"Knock Knock",how:"find 100 hidden doors with SCAN (lifetime)",line:"He tapped every wall. He was right about the hollow one."},
 {n:"S30",t:"silver",name:"HOA Approved",how:"reach floor 30 on HOA Approved or Dad Mode",line:"Approved, pending a second review."},
 {n:"S31",t:"silver",name:"Mowed His Lawn",how:"go deeper than 3 different neighbors' headstones (lifetime)",line:"The edges are straight. Nobody asked him to do the edges."},/* MOB-138 */
 {n:"G01",t:"gold",name:"Floor 100",how:"win a run",line:"The Remote is back. Somebody already changed the channel."},
 {n:"G02",t:"gold",name:"Home Again",how:"finish an Ascent",line:"He went all the way down and came all the way back. Dinner is cold."},
 {n:"G03",t:"gold",name:"Watch Disbanded",how:"defeat The Neighborhood Watch Captain with a dadism",line:"The clipboard has been retired."},
 {n:"G04",t:"gold",name:"Read the Email",how:"defeat the HOA President without using a consumable",line:"Per his previous email: no."},
 {n:"G05",t:"gold",name:"No Leftover Parts",how:"defeat The Assembly Instructions, Final Form without a companion",line:"Every screw accounted for. He checked twice."},
 {n:"G06",t:"gold",name:"Not a Scratch",how:"finish a boss floor without taking damage",line:"He will not stop talking about this."},
 {n:"G07",t:"gold",name:"Bestiary Complete",how:"discover every creature and boss",line:"He has met everyone. He remembers none of their names."},
 {n:"G08",t:"gold",name:"Codex Complete",how:"hold every weapon, armor piece and charm (lifetime)",line:"The garage is full. The garage was always going to be full."},
 {n:"G09",t:"gold",name:"Pacifist Decade",how:"reach floor 10 without defeating a creature",line:"Ten floors of polite nodding."},
 {n:"G10",t:"gold",name:"Speed Dad",how:"reach floor 20 in under 1,000 turns",line:"He was not rushing. He just wanted to beat traffic."},
 {n:"G11",t:"gold",name:"Every Dad Wins",how:"win a run with each of the 7 Dads",line:"Seven Dads. One Remote. Several sore knees."},
 {n:"G12",t:"gold",name:"Iron Knees",how:"reach floor 50 without the knee buckling",line:"Do not mention it. The knee can hear you."},
 {n:"G13",t:"gold",name:"Lifelong Friend",how:"keep the same companion from floor 10 to floor 50",line:"They have a handshake now. Nobody else is allowed to learn it."},
 {n:"G14",t:"gold",name:"Dad Mode Initiate",how:"reach floor 50 on Dad Mode",line:"Halfway there, the hard way."},
 {n:"G15",t:"gold",name:"Brought His Own Snacks",how:"reach floor 60 without buying anything",line:"Vendors hate him. He is fine with that."},
 {n:"G16",t:"gold",name:"So Close",how:"die to the HOA President while she has less than 10% HP",line:"He was basically winning. This time it is even true."},
 {n:"G17",t:"gold",name:"Bare Hands",how:"finish a biome (10 floors) with no weapon equipped",line:"He left the hammer in the truck. It was a choice."},
 {n:"G18",t:"gold",name:"The Long Line of Dads",how:"100 Dads in the Graveyard",line:"Every one of them tried. That counts. That is the whole thing."},
 {n:"G19",t:"gold",name:"Master Crafter",how:"learn every recipe",line:"He can make anything. He cannot find the scissors."},
 {n:"G20",t:"gold",name:"3 AM Boss Fight",how:"defeat a biome boss between 2 and 4 AM",line:"Everyone is asleep. Nobody will believe this."},
 {n:"G21",t:"gold",name:"By the Book",how:"finish the floor-1 manual on a fresh run without a single Reminder or Do Over card and without skipping",line:"He followed the instructions. All of them. In order. The manual needs a moment."},
 {n:"G22",t:"gold",name:"Get Off My Lawn",how:"defeat That Kid From Three Doors Down",line:"He waved his fist at nothing for a while afterward. Old habits."},/* MOB-103 */
 {n:"P01",t:"platinum",name:"Dad Mode Champion",how:"win on Dad Mode (the same win that unlocks the G-paw)",line:"He did it the hard way, because it was there."},
 {n:"P02",t:"platinum",name:"Round Trip, Dad Mode",how:"finish an Ascent on Dad Mode",line:"All the way down and back, uphill both ways."},
 {n:"P03",t:"platinum",name:"Did It Himself",how:"win without a companion and without crafting anything",line:"No help, no shortcuts, no instructions. As planned. Mostly."},
 {n:"P04",t:"platinum",name:"Every Dad, Every Time",how:"win with all 7 Dads on HOA Approved or harder",line:"Seven Dads, seven Remotes, one very tired couch."},
 {n:"P05",t:"platinum",name:"Back to Back",how:"win two runs in a row",line:"Lightning struck twice. He has it on video."},
 {n:"P06",t:"platinum",name:"Untouchable Dominion",how:"clear floors 91-100 without taking damage from a creature",line:"The HOA has filed a complaint about how well it went."},
 {n:"P07",t:"platinum",name:"Speedrun of a Lifetime",how:"win in under 10,000 turns",line:"He did not stop for directions once."},
 {n:"P08",t:"platinum",name:"The Daily Grind",how:"win a Daily Challenge, the run with the Honey-Do List",line:"Same floors as everyone else. Better Dad."},
 {n:"P09",t:"platinum",name:"Happy New Year",how:"play through midnight on January 1",line:"He said he would make it to midnight this year. He made it."},
 {n:"P10",t:"platinum",name:"The Whole Shelf",how:"earn the other 103 mugs",line:"He drinks from the first one anyway. It is his favorite."},
 {n:"P11",t:"platinum",name:"The Agreed-Upon Temperature",how:"win a run after leaving every thermostat floor in it, at least 3 of them, with every panel at 69",line:"Every thermostat. Every floor. Sixty-nine. Nobody complained, which has never happened before."}/* MOB-142 */
];
