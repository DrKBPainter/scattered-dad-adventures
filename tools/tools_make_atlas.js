#!/usr/bin/env node
/* M13: sprite atlas tool (option C art upgrade).
   Reads the ASCII sprites (js/sprites.js + js/data.js), upgrades each one algorithmically
   (1px outline, 3-step highlight/base/shadow ramps from a top-left light), packs one PNG sheet
   per group into assets/sprites/, and writes the index assets/sprites/atlas.js that
   js/spriteimg.js loads. ASCII stays the source of truth and the fallback.

   Run from anywhere (paths are relative to the project root):
     node tools/tools_make_atlas.js                 rebuild the ENABLED groups' sheets + atlas.js
     node tools/tools_make_atlas.js --check         exit 1 if atlas.js / sheets are stale, a key does not
                                                    resolve, a rect is wrong, or a sheet is not in sw.js ASSETS
     node tools/tools_make_atlas.js --preview DIR   write ASCII-vs-upgraded comparison PNGs for EVERY group
                                                    to DIR (for visual review; not shipped)
     node tools/tools_make_atlas.js --list          list groups, their chunk, and sprite counts
   After a rebuild: add any NEW sheet to ASSETS in sw.js, then run node tools/tools_sw_stamp.js.

   Groups follow the plan's chunks, so each later chunk only flips its group into ENABLED
   (and may add per-sprite TUNING): items (M13), heroes (N22), bosses (N23),
   creatures by biome pair (N24-N28), environment tiles (M14: group "tiles", built by tileGroup() below,
   keys tile:<biome>:<kind>:<n> drawn by render.js drawWorld via registerTileImage()).
   Output is deterministic: same ASCII in -> byte-identical PNG out. */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),zlib=require("zlib");
const ROOT=path.resolve(__dirname,"..");
const OUT_DIR="assets/sprites";

/* ---- groups switched on in the shipped atlas (edit this list in later chunks) ---- */
const ENABLED=["items","heroes","bosses","creatures-house-lowe","creatures-park-vastco","creatures-soccer-school","creatures-resto-idkea","creatures-hood-hoa","tiles"];

/* ---- per-sprite tuning hooks for later chunks: key -> {outline:false, shade:false} ---- */
const TUNING={};

/* ---------- load the game data in a sandbox (same stubs as _harness.js) ---------- */
function loadGame(){
 const files=["js/config.js","js/sprites.js","js/data.js"];
 let js=files.map(f=>fs.readFileSync(path.join(ROOT,f),"utf8")).join("\n");
 const fc=()=>({getContext:()=>new Proxy({},{get:()=>()=>{}}),style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelectorAll:()=>[],width:320,height:240});
 const el=()=>Object.assign(fc(),{textContent:""});
 const sb={localStorage:{getItem:()=>null,setItem(){},removeItem(){}},
  document:{getElementById:()=>el(),addEventListener(){},createElement:fc,querySelector:()=>null,querySelectorAll:()=>[],documentElement:{clientWidth:1200,clientHeight:800,style:{}},body:{classList:{add(){},remove(){},toggle(){},contains:()=>false},style:{}}},
  window:{addEventListener(){},innerWidth:1200,innerHeight:800,devicePixelRatio:1,matchMedia:()=>({matches:false,addEventListener(){}})},
  navigator:{userAgent:"node"},location:{search:"",protocol:"file:"},
  requestAnimationFrame(){},setTimeout(){},clearTimeout(){},Math,JSON,console,Array,Object,Proxy,Set,Map,WeakMap,globalThis:{}};
 vm.createContext(sb);vm.runInContext(js,sb,{filename:"game-data"});
 const names=[...js.matchAll(/^(?:const|let|var)\s+(SPR_[A-Z0-9_]+)\s*=/gm)].map(m=>m[1]);
 const get=n=>{try{return vm.runInContext("typeof "+n+"!=='undefined'?"+n+":undefined",sb);}catch(e){return undefined;}};
 const SPR={};for(const n of names){const v=get(n);if(Array.isArray(v))SPR[n]=v;}
 const G={};for(const n of["TILE_BIOMES","PAL","CREATURES","BOSSES","CLASSES","ALLIES","FAMILY_DOG","WEAPONS","ARMORS","CHARMS","CONSUMABLES","KEYS","OBJECTS","CREATURE_FRAMES"])G[n]=get(n);
 return{SPR,G};
}

/* ---------- group definitions: [{key, spr}] ---------- */
const CREATURE_GROUPS={
 "creatures-house-lowe":{chunk:"N24",biomes:["The House","Lowe & Behold","water"]},
 "creatures-park-vastco":{chunk:"N25",biomes:["The Park","Vastco"]},
 "creatures-soccer-school":{chunk:"N26",biomes:["Soccer Complex","The School"]},
 "creatures-resto-idkea":{chunk:"N27",biomes:["The Family Restaurant","IDKEA"]},
 "creatures-hood-hoa":{chunk:"N28",biomes:["The Neighborhood","The HOA Dominion","Every Lawn","Every Wallet"]}};/* MOB-103: the lawn kid (no biome) rides on the last creature sheet; MOB-128: so does the Very Friendly Server */
function groupDefs(D){
 const {SPR,G}=D;const byRef=new Map();for(const [n,s] of Object.entries(SPR))if(!byRef.has(s))byRef.set(s,n);
 const out={};
 const M130_LATE=new Set(["lawn_kid",/* MOB-103: last in CREATURES, so appended after every other cell */"friendly_server",/* MOB-128: after the lawn kid in CREATURES, so appended after him */"dr_max_vigor",/* MOB-129: after the server in CREATURES, so appended after her */"junk_drawer","key_cutting_machine","return_desk_line","mystery_screw_bin","orange_apron_expert","the_goose","disc_golfer","squirrel_syndicate","sprinkler_system","rotisserie_chicken","receipt_checker","tire_center_wait","cart_swapper","orange_slice_brigade","warm_up_line","parking_lot_after","rain_delay","lost_and_found","spelling_bee_pronouncer","book_fair","group_project","birthday_song_squad","crayon_cup","bottomless_basket","split_check","allen_wrench_swarm","meatball_line","flat_pack_mimic","tiny_pencil_collector","borrowed_ladder","leaf_blower_brigade","trash_night_raccoon","grill_rival","measuring_wheel","approved_paint_palette","review_committee","holiday_light_inspector"]);/* MOB-130 new creatures: appended after the second frames so earlier cells keep their place */
 /* items: every inventory/loot sprite that is a named SPR_* constant */
 {const seen=new Set(),list=[];const add=s=>{const n=s&&byRef.get(s);if(n&&!seen.has(n)){seen.add(n);list.push({key:n,spr:s});}};
  ["SPR_GEAR_W","SPR_GEAR_A","SPR_POTION","SPR_OBJECT","SPR_KEY","SPR_CHARM"].forEach(n=>add(SPR[n]));
  const M85_LATE=["SPR_H_VEGANPIZZA","SPR_H_TURKEYJERKY","SPR_H_PLANTDOG","SPR_H_CAULICASSEROLE","SPR_H_KALEBAR","SPR_H_RICECAKEBAR","SPR_H_ZEROSPORTS","SPR_H_NABEER"];
  const M95_LATE=["SPR_A_SUNGLASSES","SPR_A_BANDANA","SPR_A_SAFETYGLASSES","SPR_A_EARMUFFS","SPR_A_BEANIE","SPR_A_HIGHVIS","SPR_A_APRON","SPR_A_PONCHO","SPR_A_DENIMSHIRT","SPR_A_WINDBREAKER","SPR_A_FLANNEL","SPR_A_JEANS","SPR_A_SWEATPANTS","SPR_A_KNEEBRACE","SPR_A_KNEESLEEVES","SPR_A_OVERALLS","SPR_A_SANDALS","SPR_A_FLIPFLOPS","SPR_A_CROCS","SPR_A_UTILITYBELT","SPR_WPN_SHOPVAC","SPR_WPN_PIZZACUTTER","SPR_WPN_SANDER","SPR_WPN_SNOWSHOVEL","SPR_WPN_TIKITORCH","SPR_WPN_GARDENHOSE","SPR_WPN_PRYBAR","SPR_C_TOOTHPICK","SPR_C_DOGTAGS","SPR_C_OPENERRING","SPR_C_EARBUD"];/* MOB-95 own pictures for borrowed-picture gear/charms: appended last so earlier cells keep their place */
  const M100_LATE=["SPR_WPN_FLYSWATTER","SPR_WPN_NEWSPAPER","SPR_WPN_POOLNOODLE","SPR_WPN_GRILLTONGS","SPR_WPN_WOODENSPOON","SPR_WPN_HALFFLASHLIGHT","SPR_WPN_DECOYREMOTE","SPR_WPN_ICESCRAPER","SPR_WPN_CLAWHAMMER","SPR_WPN_FIREPOKER","SPR_WPN_GOLFCLUB","SPR_WPN_PICKLEPADDLE","SPR_WPN_CORDLESSDRILL","SPR_WPN_HEDGETRIMMER","SPR_WPN_POLESAW","SPR_WPN_NAILGUN","SPR_WPN_SLEDGEHAMMER","SPR_WPN_POSTHOLEDIGGER","SPR_WPN_WEEDWHACKER","SPR_WPN_TURKEYFRYER","SPR_WPN_MOWERBLADE","SPR_WPN_GRILLBRUSH","SPR_WPN_ALLENWRENCH","SPR_WPN_ROTOTILLER","SPR_WPN_THERMOWAND"];/* MOB-100 new weapons: appended last so earlier cells keep their place */
  const M97_LATE=["SPR_K_DUCTTAPE","SPR_K_FABRICSPRAY","SPR_K_ADAPTER"];
  const M114_LATE=["SPR_R_ZAPBUNDLE","SPR_R_HDMIFLAIL","SPR_R_FLAMERIG","SPR_R_BARRICADE","SPR_R_SLICKSHOE","SPR_R_FLAMINGTEE","SPR_R_SPIKEDBALL","SPR_R_TAPEDBRICK","SPR_R_CABLEKNOT","SPR_R_BOLAS","SPR_R_LASSO","SPR_R_RINGERS"];/* MOB-114 crafted-object pictures: appended last so earlier cells keep their place */
  const M115_LATE=["SPR_A_BUCKETHAT","SPR_A_HEADLAMP","SPR_A_BIKEHELMET","SPR_A_GOLFPOLO","SPR_A_HUNTINGVEST","SPR_A_WRISTBANDS","SPR_A_OVENMITTS","SPR_A_FITTRACKER","SPR_A_WELDGLOVES","SPR_A_PITSLEEVES","SPR_A_SWIMTRUNKS","SPR_A_ZIPOFFPANTS","SPR_A_BIBSNOW","SPR_A_MOWSNEAKERS","SPR_A_WADERS","SPR_A_GOLDINSOLES"];/* MOB-115 new armor pictures: appended last so earlier cells keep their place */
  const M125_LATE=["SPR_ODD_THERMOSTAT","SPR_ODD_JUNKDRAWER","SPR_ODD_ENDCAP","SPR_ODD_MOWER","SPR_ODD_BENCH","SPR_ODD_FRISBEE","SPR_ODD_SAMPLE","SPR_ODD_FLATBED","SPR_ODD_SCOREBOARD","SPR_ODD_CHAIRBAG","SPR_ODD_BULLETIN","SPR_ODD_LOSTFOUND","SPR_ODD_PAGER","SPR_ODD_BOOTH","SPR_ODD_ARROW","SPR_ODD_COUCH","SPR_ODD_CARHOOD","SPR_ODD_SPRINKLER","SPR_ODD_FLYER","SPR_ODD_MAILBOX"];/* MOB-125 strange objects: appended last so earlier cells keep their place */
  const M127_LATE=["SPR_Q_VITALITY"];
  const M153_LATE=["SPR_Q_SQUEAKSPRAY"];/* MOB-153 Squeak-B-Gone Spray: appended last so earlier cells keep their place *//* MOB-127 Vitality Capsules: appended last so earlier cells keep their place */
  const M82_LATE=["SPR_X_SELTZER","SPR_X_GEYSER","SPR_X_CHERRY","SPR_X_ROCKET","SPR_X_EGG","SPR_X_POPCORN","SPR_X_FUEL","SPR_X_FLAREUP","SPR_X_COLA","SPR_X_KERNELS","SPR_X_GASCAN"];/* MOB-82 explosives: appended after the MOB-62 cells so earlier cells keep their place */
  for(const a of["WEAPONS","ARMORS","CHARMS","CONSUMABLES","KEYS","OBJECTS"])for(const it of(G[a]||[])){if(it&&it.sprite&&(M82_LATE.includes(byRef.get(it.sprite))||M85_LATE.includes(byRef.get(it.sprite))||M95_LATE.includes(byRef.get(it.sprite))||M100_LATE.includes(byRef.get(it.sprite))||M97_LATE.includes(byRef.get(it.sprite))||M114_LATE.includes(byRef.get(it.sprite))||M115_LATE.includes(byRef.get(it.sprite))||M127_LATE.includes(byRef.get(it.sprite))||M153_LATE.includes(byRef.get(it.sprite))))continue;add(it&&it.sprite);}
  add(SPR.SPR_FRIDGE_NOTE);/* M16 floor pickup (appended last so earlier cells keep their place) */
  ["SPR_U_FOOD","SPR_U_DRINK","SPR_U_MEDICINE","SPR_U_ODD","SPR_U_WEAPON","SPR_U_HEAD","SPR_U_TORSO","SPR_U_ARMS","SPR_U_LEGS","SPR_U_FEET","SPR_U_CHARM"].forEach(n=>add(SPR[n]));
  M82_LATE.forEach(n=>add(SPR[n]));
  M85_LATE.forEach(n=>add(SPR[n]));
  M95_LATE.forEach(n=>add(SPR[n]));
  M100_LATE.forEach(n=>add(SPR[n]));
  M97_LATE.forEach(n=>add(SPR[n]));/* MOB-97 upgrade kits: appended last so earlier cells keep their place *//* MOB-85 healthy alternatives: appended last so earlier cells keep their place *//* MOB-62: shared unidentified pictures */
  M114_LATE.forEach(n=>add(SPR[n]));/* MOB-114 crafted-object pictures: appended last */
  M115_LATE.forEach(n=>add(SPR[n]));/* MOB-115 new armor pictures: appended last */
  M127_LATE.forEach(n=>add(SPR[n]));/* MOB-127 Vitality Capsules: appended last */
  M125_LATE.forEach(n=>add(SPR[n]));/* MOB-125 strange objects: appended last */
  add(SPR.SPR_GRAVE);/* MOB-138 headstone: appended last so earlier cells keep their place */
  ["SPR_THERMO_COLD","SPR_THERMO_OK","SPR_THERMO_69","SPR_THERMO_HOT"].forEach(n=>add(SPR[n]));/* MOB-142 thermostat panels: appended last */
  M153_LATE.forEach(n=>add(SPR[n]));/* MOB-153 Squeak-B-Gone Spray: appended last */
  ["SPR_M128_BOOTH","SPR_M128_SIGN","SPR_M128_CANCEL"].forEach(n=>add(SPR[n]));/* MOB-128 booth, sign and kiosk: appended last so earlier cells keep their place */
  ["SPR_ODD_BILLBOARD"].forEach(n=>add(SPR[n]));/* MOB-129 Vitality Billboard: appended last so earlier cells keep their place */
  ["SPR_M26_BOX"].forEach(n=>add(SPR[n]));/* MOB-26 the Garage's box: appended last so earlier cells keep their place */
  ["SPR_X_AIRHORN"].forEach(n=>add(SPR[n]));/* MOB-144 the Air Horn: appended last so earlier cells keep their place */
  out.items={chunk:"M13",list};}
 /* heroes: generic dad + one per class (dadSprite() naming), allies, family dog */
 {const list=[],seen=new Set();const add=n=>{if(SPR[n]&&!seen.has(n)){seen.add(n);list.push({key:n,spr:SPR[n]});}};
  add("SPR_DAD");for(const c of(G.CLASSES||[]))if(c.id!=="gpaw")add("SPR_DAD_"+String(c.id).toUpperCase());
  for(const a of(G.ALLIES||[])){const n=byRef.get(a.sprite);if(n)add(n);}
  if(G.FAMILY_DOG){const n=byRef.get(G.FAMILY_DOG.sprite);if(n)add(n);}
  add("SPR_DAD_GPAW");/* MOB-102: appended last so earlier hero cells keep their place */
  out.heroes={chunk:"N22",list};}
 out.bosses={chunk:"N23",list:(G.BOSSES||[]).filter(b=>Array.isArray(b.sprite)).map(b=>({key:"boss:"+b.id,spr:b.sprite}))};
 for(const [g,d] of Object.entries(CREATURE_GROUPS)){
  const cs=(G.CREATURES||[]).filter(c=>d.biomes.includes(c.biome)&&Array.isArray(c.sprite)),list=cs.filter(c=>!M130_LATE.has(c.id)).map(c=>({key:"creature:"+c.id,spr:c.sprite}));
  /* MOB-106: second sprite frames (CREATURE_FRAMES in js/data.js) appended after the creatures so earlier cells keep their place */
  for(const c of cs){const f=G.CREATURE_FRAMES&&G.CREATURE_FRAMES[c.id];const n=f&&byRef.get(f);if(n)list.push({key:n,spr:f});}
  for(const c of cs)if(M130_LATE.has(c.id))list.push({key:"creature:"+c.id,spr:c.sprite});
  out[g]={chunk:d.chunk,list};}
 out.tiles={chunk:"M14",list:tileGroup(D)};
 return out;
}

/* ---------- M14 environment tiles ----------
   Per biome (slug order = TILE_BIOMES in js/sprites.js): floor x3 and wall x2 variants (tileable bevel + grain from the
   biome's ASCII floor/wall sprite, plus a stain / speck / crack detail on the extra variants), wall edge overlays
   (n,e,s,w: drawn on a wall tile on each side that faces a seen open tile) and floor shade overlays (n,w: drawn on a
   floor tile under / right of a seen wall). Shared: water x3 (key tile:all:water:<n>). Doors, stairs and biome gates
   are opaque full tiles, so they get the same bevel under their SPR_* keys (registerSpriteImage, like other art). */
function _th(a,b,c){let h=(a*374761393+b*668265263+c*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0;}
function tileBase(spr,PAL,o){
 o=o||{};const H=spr.length,W=H?spr[0].length:0,px=new Uint8Array(W*H*4);
 const ch=(x,y)=>{if(o.wrap){x=(x+W)%W;y=(y+H)%H;}else{x=Math.max(0,Math.min(W-1,x));y=Math.max(0,Math.min(H-1,y));}return spr[y][x];};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c0=ch(x,y),c=hex(PAL[c0]),i=(y*W+x)*4;if(!c)continue;
  const r=ramp(c);let out=c.slice();
  if(ch(x,y-1)!==c0||ch(x-1,y)!==c0)out=out.map((v,k)=>clamp(v+(r.hi[k]-v)*0.55));
  else if(ch(x,y+1)!==c0||ch(x+1,y)!==c0)out=out.map((v,k)=>clamp(v+(r.sh[k]-v)*0.55));
  if(o.noise){const n=(_th(x,y,o.seed|0)%9)-4;out=out.map(v=>clamp(v*(1+n*o.noise)));}
  px[i]=out[0];px[i+1]=out[1];px[i+2]=out[2];px[i+3]=255;}
 return{w:W,h:H,px};
}
function tileDetail(t,kind,seed){
 const W=t.w,H=t.h,mul=(x,y,f)=>{x=(x+W*4)%W;y=(y+H*4)%H;const i=(y*W+x)*4;if(!t.px[i+3])return;for(let k=0;k<3;k++)t.px[i+k]=clamp(t.px[i+k]*f);};
 const h=k=>_th(seed,k,977);
 if(kind==="stain"){const cx=h(1)%W,cy=h(2)%H,rx=3+h(3)%3,ry=2+h(4)%3;
  for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry);if(d<=1)mul(cx+x,cy+y,0.86+0.08*d);}}
 else if(kind==="specks"){for(let n=0;n<4;n++){const x=h(10+n)%W,y=h(20+n)%H;mul(x,y,n===3?1.22:0.72);if(n<3)mul(x+1,y,0.8);}}
 else if(kind==="crack"){let x=6+h(1)%20,y=6+h(2)%8;for(let n=0;n<9;n++){mul(x,y,0.62);mul(x+1,y+1,1.12);y++;x+=(h(30+n)%3)-1;if(y>=H-6)break;}}
 return t;
}
function tileOverlay(fn,col){const W=32,H=32,px=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=fn(x,y);if(!r)continue;const i=(y*W+x)*4,c=r[0]?[255,248,226]:col;px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2];px[i+3]=r[1];}
 return{w:W,h:H,px};}
function tileGroup(D){
 const {SPR,G}=D,PAL=G.PAL,slugs=G.TILE_BIOMES||[],list=[];if(!PAL||!slugs.length)return list;
 slugs.forEach((b,bi)=>{const U=b.toUpperCase(),fl=SPR["SPR_FLOOR_"+U],wa=SPR["SPR_WALL_"+U];if(!fl||!wa)return;
  const seed=1000+bi*37;
  list.push({key:"tile:"+b+":floor:0",spr:fl,px:tileBase(fl,PAL,{wrap:1,noise:0.012,seed})});
  list.push({key:"tile:"+b+":floor:1",spr:fl,px:tileDetail(tileBase(fl,PAL,{wrap:1,noise:0.012,seed:seed+1}),"stain",seed+1)});
  list.push({key:"tile:"+b+":floor:2",spr:fl,px:tileDetail(tileBase(fl,PAL,{wrap:1,noise:0.012,seed:seed+2}),"specks",seed+2)});
  list.push({key:"tile:"+b+":wall:0",spr:wa,px:tileBase(wa,PAL,{wrap:1,noise:0.01,seed:seed+3})});
  list.push({key:"tile:"+b+":wall:1",spr:wa,px:tileDetail(tileBase(wa,PAL,{wrap:1,noise:0.01,seed:seed+4}),"crack",seed+4)});
  /* MOB-37: Park only: concrete block wall variants for closed rooms (tile:park:cwall:<n>) */
  if(b==="park"&&SPR.SPR_WALL_CONCRETE){const cw=SPR.SPR_WALL_CONCRETE;list.push({key:"tile:park:cwall:0",spr:cw,px:tileBase(cw,PAL,{wrap:1,noise:0.01,seed:seed+5})});list.push({key:"tile:park:cwall:1",spr:cw,px:tileDetail(tileBase(cw,PAL,{wrap:1,noise:0.01,seed:seed+6}),"crack",seed+6)});}
  /* shadow colour: the wall's darkest colour pushed toward the outline ink */
  let dk=null;for(const row of wa)for(const c of row){const v=hex(PAL[c]);if(v&&(!dk||lum(v)<lum(dk)))dk=v;}
  const sc=(dk||OUTLINE).map((v,k)=>clamp(v*0.35+OUTLINE[k]*0.65));
  const A=(arr,i)=>i<arr.length?arr[i]:0;
  list.push({key:"tile:"+b+":edge:n",px:tileOverlay((x,y)=>y<2?[1,[64,30][y]]:null,sc)});
  list.push({key:"tile:"+b+":edge:e",px:tileOverlay((x,y)=>x>29?[0,[40,96][x-30]]:null,sc)});
  list.push({key:"tile:"+b+":edge:s",px:tileOverlay((x,y)=>y>28?[0,[56,104,156][y-29]]:null,sc)});
  list.push({key:"tile:"+b+":edge:w",px:tileOverlay((x,y)=>x<1?[1,40]:null,sc)});
  list.push({key:"tile:"+b+":shade:n",px:tileOverlay((x,y)=>A([124,92,64,40,22,10],y)?[0,A([124,92,64,40,22,10],y)]:null,sc)});
  list.push({key:"tile:"+b+":shade:w",px:tileOverlay((x,y)=>A([72,38,14],x)?[0,A([72,38,14],x)]:null,sc)});
 });
 const wt=SPR.SPR_WATER;
 if(wt){const shiftX=(s,n)=>s.map(r=>r.slice(n)+r.slice(0,n)),shiftY=(s,n)=>s.slice(n).concat(s.slice(0,n));
  [wt,shiftX(wt,16),shiftY(shiftX(wt,8),12)].forEach((w,n)=>list.push({key:"tile:all:water:"+n,spr:w,px:tileBase(w,PAL,{wrap:1,noise:0.014,seed:500+n})}));}
 for(const n of["SPR_DOOR","SPR_DOOR_L","SPR_DOOR_OPEN","SPR_GATE","SPR_GATE_OPEN","SPR_STAIRS","SPR_STAIRS_UP","SPR_BIOME_GATE","SPR_BIOME_GATE_UP"])
  if(SPR[n])list.push({key:n,spr:SPR[n],px:tileBase(SPR[n],PAL,{noise:0.008,seed:700})});
 return list;
}

/* ---------- colour helpers ---------- */
const hex=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||"");return m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:null;};
const lum=c=>0.299*c[0]+0.587*c[1]+0.114*c[2];
const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
/* 3-step ramp: highlight leans warm, shadow leans cool (classic pixel-art hue shift) */
function ramp(c){
 const L=lum(c);
 const hiAmt=L<40?0.16:0.26,shAmt=L<40?0.0:0.30;
 const hi=[clamp(c[0]+(255-c[0])*hiAmt+6),clamp(c[1]+(255-c[1])*hiAmt+3),clamp(c[2]+(255-c[2])*hiAmt-4)];
 const sh=[clamp(c[0]*(1-shAmt)),clamp(c[1]*(1-shAmt)+2),clamp(c[2]*(1-shAmt)+12*(shAmt>0?1:0))];
 return{hi,base:c,sh};
}
const OUTLINE=[14,10,22];

/* ---------- the option C upgrade: one ASCII grid -> RGBA pixels (same size, k=1) ---------- */
function upgrade(spr,PAL,opt){
 opt=opt||{};const H=spr.length,W=H?spr[0].length:0;
 const col=(x,y)=>{if(x<0||y<0||y>=H||x>=W)return null;return hex(PAL[spr[y][x]]);};
 const chr=(x,y)=>(x<0||y<0||y>=H||x>=W)?".":(PAL[spr[y][x]]?spr[y][x]:".");
 const px=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const c=col(x,y);const i=(y*W+x)*4;
  if(c){
   let out=c;
   if(opt.shade!==false){
    const ch=chr(x,y);
    /* exposure: silhouette edges count 1, edges against a different colour region count 0.5 */
    const e=(nx,ny)=>{const n=chr(nx,ny);return n==="."?1:(n!==ch?0.5:0);};
    const s=e(x,y-1)+e(x-1,y)-e(x,y+1)-e(x+1,y);
    const r=ramp(c);
    if(s>=0.75)out=r.hi;else if(s<=-0.75)out=r.sh;
   }
   px[i]=out[0];px[i+1]=out[1];px[i+2]=out[2];px[i+3]=255;
  }else if(opt.outline!==false){
   /* 1px outline in empty cells that touch the silhouette (4-neighbour), unless that edge is already near-black */
   let best=null;
   for(const[dx,dy] of[[0,-1],[-1,0],[1,0],[0,1]]){const n=col(x+dx,y+dy);if(n&&lum(n)>=40&&(!best||lum(n)<lum(best)))best=n;}
   if(best){px[i]=clamp(OUTLINE[0]*0.8+best[0]*0.2);px[i+1]=clamp(OUTLINE[1]*0.8+best[1]*0.2);px[i+2]=clamp(OUTLINE[2]*0.8+best[2]*0.2);px[i+3]=255;}
  }
 }
 return{w:W,h:H,px};
}

/* ---------- tiny deterministic PNG encoder (RGBA8, no metadata) ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(b){let c=0xffffffff;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xffffffff)>>>0;}
function chunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const td=Buffer.concat([Buffer.from(type,"latin1"),data]);const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(td));return Buffer.concat([len,td,crc]);}
function encodePNG(w,h,rgba){
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(w,0);ihdr.writeUInt32BE(h,4);ihdr[8]=8;ihdr[9]=6;ihdr[10]=0;ihdr[11]=0;ihdr[12]=0;
 const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;Buffer.from(rgba.buffer,rgba.byteOffset+y*w*4,w*4).copy(raw,y*(w*4+1)+1);}
 return Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),chunk("IHDR",ihdr),chunk("IDAT",zlib.deflateSync(raw,{level:9})),chunk("IEND",Buffer.alloc(0))]);
}
function pngSize(buf){if(buf.length<24||buf.readUInt32BE(0)!==0x89504e47||buf.toString("latin1",12,16)!=="IHDR")return null;return{w:buf.readUInt32BE(16),h:buf.readUInt32BE(20)};}
/* decode just enough to compare pixels (our own encoder's output, or any 8-bit RGBA non-interlaced PNG) */
function decodeRGBA(buf){
 const sz=pngSize(buf);if(!sz||buf[24]!==8||buf[25]!==6||buf[28]!==0)return null;
 const ids=[];let o=8;while(o+8<=buf.length){const len=buf.readUInt32BE(o),t=buf.toString("latin1",o+4,o+8);if(t==="IDAT")ids.push(buf.subarray(o+8,o+8+len));o+=12+len;}
 const raw=zlib.inflateSync(Buffer.concat(ids)),W=sz.w,H=sz.h,st=W*4,out=new Uint8Array(st*H);
 for(let y=0;y<H;y++){const f=raw[y*(st+1)],r=raw.subarray(y*(st+1)+1,(y+1)*(st+1));
  for(let x=0;x<st;x++){const a=x>=4?out[y*st+x-4]:0,b=y?out[(y-1)*st+x]:0,c=(x>=4&&y)?out[(y-1)*st+x-4]:0;let v=r[x];
   if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=(a+b)>>1;else if(f===4){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);v+=(pa<=pb&&pa<=pc)?a:(pb<=pc?b:c);}
   out[y*st+x]=v&255;}}
 return{w:W,h:H,px:out};
}

/* ---------- packing: fixed cells, 16 per row, 1px gap so neighbours never bleed ---------- */
function pack(list,PAL){
 const tiles=list.map(it=>({key:it.key,t:it.px||upgrade(it.spr,PAL,TUNING[it.key])}));
 const cw=Math.max(1,...tiles.map(t=>t.t.w)),ch=Math.max(1,...tiles.map(t=>t.t.h)),cols=Math.min(16,Math.max(1,tiles.length)),rows=Math.max(1,Math.ceil(tiles.length/cols));
 const W=cols*(cw+1)-1,H=rows*(ch+1)-1,px=new Uint8Array(W*H*4),rects={};
 tiles.forEach((t,n)=>{const x0=(n%cols)*(cw+1),y0=Math.floor(n/cols)*(ch+1);
  for(let y=0;y<t.t.h;y++)for(let x=0;x<t.t.w;x++){const s=(y*t.t.w+x)*4,d=((y0+y)*W+x0+x)*4;px[d]=t.t.px[s];px[d+1]=t.t.px[s+1];px[d+2]=t.t.px[s+2];px[d+3]=t.t.px[s+3];}
  rects[t.key]=[x0,y0,t.t.w,t.t.h];});
 return{W,H,px,rects};
}

const HEADER=fs.existsSync(path.join(ROOT,OUT_DIR,"atlas.js"))?(fs.readFileSync(path.join(ROOT,OUT_DIR,"atlas.js"),"utf8").match(/^\/\*[\s\S]*?\*\//)||[""])[0]:"";
function atlasJS(sheets){
 let s=(HEADER||"/* Scattered Dad Adventures -- sprite atlas index. Generated by tools/tools_make_atlas.js. */")+"\n";
 s+="/* GENERATED by tools/tools_make_atlas.js (M13) -- do not hand-edit below; change ENABLED/TUNING in the tool and re-run. */\n";
 s+="var SPRITE_ATLAS={version:1,sheets:[";
 s+=sheets.map(sh=>"\n {src:"+JSON.stringify(sh.src)+",group:"+JSON.stringify(sh.group)+",sprites:{"+Object.entries(sh.rects).map(([k,r])=>"\n  "+JSON.stringify(k)+":["+r.join(",")+"]").join(",")+"}}").join(",");
 s+=(sheets.length?"\n":"")+"]};\n";
 return s;
}

function build(D,groups,enabled){
 const sheets=[];
 for(const g of enabled){const d=groups[g];if(!d)throw new Error("unknown group "+g);if(!d.list.length)continue;
  const p=pack(d.list,D.G.PAL);sheets.push({group:g,src:OUT_DIR+"/"+g+".png",file:path.join(ROOT,OUT_DIR,g+".png"),png:encodePNG(p.W,p.H,p.px),rects:p.rects,W:p.W,H:p.H});}
 return{sheets,js:atlasJS(sheets)};
}

/* ---------- main ---------- */
const args=process.argv.slice(2);
const D=loadGame(),groups=groupDefs(D);
if(args.includes("--list")){for(const[g,d] of Object.entries(groups))console.log((ENABLED.includes(g)?"* ":"  ")+g.padEnd(26)+d.chunk.padEnd(5)+d.list.length+" sprites");console.log("(* = enabled in the shipped atlas)");process.exit(0);}

if(args.includes("--preview")){
 const dir=path.resolve(args[args.indexOf("--preview")+1]||"atlas_preview");fs.mkdirSync(dir,{recursive:true});
 const Z=4;
 for(const[g,d] of Object.entries(groups)){if(!d.list.length)continue;
  const cols=8,cw=32*Z*2+12,chh=32*Z+12,rows=Math.ceil(d.list.length/cols),W=cols*cw,H=rows*chh,px=new Uint8Array(W*H*4);
  for(let i=0;i<W*H;i++){const x=i%W,y=Math.floor(i/W),chk=((x>>3)+(y>>3))&1;px[i*4]=px[i*4+1]=px[i*4+2]=chk?52:40;px[i*4+3]=255;}
  d.list.forEach((it,n)=>{const ox=(n%cols)*cw+4,oy=Math.floor(n/cols)*chh+6;
   const asc=it.spr?upgrade(it.spr,D.G.PAL,{outline:false,shade:false}):{w:0,h:0,px:new Uint8Array(0)},up=it.px||upgrade(it.spr,D.G.PAL,TUNING[it.key]);
   [[asc,0],[up,32*Z+4]].forEach(([t,dx])=>{for(let y=0;y<t.h*Z;y++)for(let x=0;x<t.w*Z;x++){const s=(Math.floor(y/Z)*t.w+Math.floor(x/Z))*4;if(!t.px[s+3])continue;const d2=((oy+y)*W+ox+dx+x)*4;px[d2]=t.px[s];px[d2+1]=t.px[s+1];px[d2+2]=t.px[s+2];}});});
  fs.writeFileSync(path.join(dir,g+".png"),encodePNG(W,H,px));console.log("preview "+g+": "+d.list.length+" sprites -> "+path.join(dir,g+".png"));}
 process.exit(0);
}

const B=build(D,groups,ENABLED);
if(args.includes("--check")){
 let bad=0;const fail=m=>{console.error("ATLAS: "+m);bad++;};
 const ap=path.join(ROOT,OUT_DIR,"atlas.js");
 const cur=fs.existsSync(ap)?fs.readFileSync(ap,"utf8").replace(/\r\n/g,"\n"):"";
 if(cur!==B.js)fail("assets/sprites/atlas.js is stale -- run node tools/tools_make_atlas.js");
 const sw=fs.existsSync(path.join(ROOT,"sw.js"))?fs.readFileSync(path.join(ROOT,"sw.js"),"utf8"):"";
 for(const sh of B.sheets){
  if(!fs.existsSync(sh.file)){fail("missing sheet "+sh.src);continue;}
  const got=decodeRGBA(fs.readFileSync(sh.file)),want=decodeRGBA(sh.png);
  if(!got||got.w!==want.w||got.h!==want.h||Buffer.compare(Buffer.from(got.px),Buffer.from(want.px))!==0)fail("sheet "+sh.src+" pixels differ from the ASCII source -- run node tools/tools_make_atlas.js");
  if(!sw.includes('"'+sh.src+'"'))fail("sheet "+sh.src+" is not in sw.js ASSETS");
 }
 const n=B.sheets.reduce((a,s)=>a+Object.keys(s.rects).length,0);
 if(bad){console.error(bad+" atlas problem(s)");process.exit(1);}
 console.log("atlas OK: "+B.sheets.length+" sheet(s), "+n+" sprites ("+ENABLED.join(", ")+")");process.exit(0);
}
fs.mkdirSync(path.join(ROOT,OUT_DIR),{recursive:true});
for(const sh of B.sheets){fs.writeFileSync(sh.file,sh.png);console.log("wrote "+sh.src+" "+sh.W+"x"+sh.H+", "+Object.keys(sh.rects).length+" sprites, "+sh.png.length+" bytes");}
fs.writeFileSync(path.join(ROOT,OUT_DIR,"atlas.js"),B.js);
console.log("wrote "+OUT_DIR+"/atlas.js ("+B.sheets.length+" sheet(s)). Add any new sheet to sw.js ASSETS, then run node tools/tools_sw_stamp.js");
