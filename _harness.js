const fs=require("fs"),vm=require("vm");
const ORDER=["js/config.js","js/sprites.js","js/data.js","js/game.js","js/render.js","js/ui.js","js/input.js"];
for(const f of ORDER){if(!fs.existsSync(f)){console.log("MISSING FILE: "+f);process.exit(1);}}
let js=ORDER.map(f=>fs.readFileSync(f,"utf8")).join("\n");
try{new vm.Script(js);}catch(e){console.log("SYNTAX ERR:",e.message);process.exit(1);}
js+=`;globalThis.__T={State,CLASSES,CREATURES,BOSSES,PAL,MAP_W,MAP_H,SPR:{a:SPR_FLOOR,b:SPR_WALL,c:SPR_STAIRS,d:SPR_DAD,e:SPR_GEAR_W,f:SPR_GEAR_A,g:SPR_POTION,h:SPR_OBJECT,i:SPR_TRAP,j:SPR_DOOR,k:SPR_DOOR_L,l:SPR_KEY,m:SPR_CHARM,n:SPR_VENDOR,o:SPR_FRIDGE_NOTE,p:SPR_GRAVE,q:SPR_THERMO_COLD,r:SPR_THERMO_OK,s:SPR_THERMO_69,t:SPR_THERMO_HOT},newRun,tryMove,doDescend,getG:()=>game,getMode:()=>mode,setMode:m=>{mode=m;},setHP:h=>{game.maxhp=h;game.hp=h;},setPos:(x,y)=>{game.px=x;game.py=y;},getMenu:()=>pendingMenu,resolveMenu,clearMenu:()=>{pendingMenu=null;},m74S:()=>M74_STATS,lkS:()=>LK_STATS,getPend:()=>pendingConfirm,clearPend:()=>{pendingConfirm=null;},resolve:resolveConfirm,hasKey:()=>hasKey(),opaque,computeVis,m88Can,m88Buy,m88PerkCan,m88BuyPerk,M88_TREE,M88_PERKS,garBuy,garCan,garLeave,garCar,garLoad,M140_UP,thHere,thSet,thWon,thCount,m19S:()=>M19_STATS,m123S:()=>M123_STATS,m124S:()=>M124_STATS,m144S:()=>M144_STATS,m141S:()=>M141_STATS,m141Get,m129S:()=>M129_STATS,m26S:()=>M26_STATS,m27S:()=>M27_STATS,m27P:()=>game.m27p,m27Solve,m27Key,m27At,m148S:()=>M148_STATS,m156S:()=>M156_STATS};`;
const store={sda_garage_v1:JSON.stringify({v:1,parts:160,own:[],n:0}),/* MOB-140: enough parts for all 10 upgrades */sda_neighbors_v1:JSON.stringify({v:1,me:"",list:[{k:"h1",nm:"Gary",c:"diy",f:3,w:"a test",e:"He said he knew a shortcut.",it:"weapon:brick"},{k:"h2",nm:"Dave",c:"grill",f:10,w:"",e:"",it:""},{k:"h3",nm:"",c:"tech",f:34,w:"the Sale Sign",e:"",it:"consumable:water"},{k:"h4",nm:"Al",c:"gym",f:34,w:"",e:"",it:"charm:nope"},{k:"h5",nm:"Ron",c:"yard",f:100,w:"",e:"",it:""}]})};/* MOB-138: five neighbors, so every class clears with headstones in play */const localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>{delete store[k];}};
function fc(){return{getContext:()=>new Proxy({},{get:()=>()=>{}}),style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelectorAll:()=>[],width:320,height:240};}
const el=()=>({classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelectorAll:()=>[],style:{},set innerHTML(v){},textContent:"",getContext:()=>new Proxy({},{get:()=>()=>{}}),width:320,height:240});
const sb={localStorage,document:{getElementById:id=>id==="screen"||id==="mapcv"?fc():el(),addEventListener:()=>{},createElement:fc},window:{addEventListener:()=>{},innerWidth:1200,innerHeight:800},requestAnimationFrame:()=>{},Math,JSON,console,Array,Object,Proxy,globalThis:{}};
vm.createContext(sb);vm.runInContext(js,sb);const T=sb.globalThis.__T;let F=0;
const PK=new Set(Object.keys(T.PAL));
function cs(n,s){if(s.length!==32){console.log("SPR",n,"rows",s.length);F++;}for(const r of s){if(r.length!==32){console.log("SPR",n,"col",r.length,"(expected 32)");F++;}for(const c of r)if(!PK.has(c)){console.log("SPR",n,"char",JSON.stringify(c));F++;}}}
Object.entries(T.SPR).forEach(([n,s])=>cs(n,s));for(const c of T.CREATURES.concat(T.BOSSES))cs(c.id,c.sprite);
/* M13 atlas check: every key in assets/sprites/atlas.js resolves to a real sprite (SPR_* / creature id / boss id), rects are grid x k and inside an existing sheet */
if(fs.existsSync("assets/sprites/atlas.js")){let AN=0;try{vm.runInContext(fs.readFileSync("assets/sprites/atlas.js","utf8")+";globalThis.__A=SPRITE_ATLAS;",sb);}catch(e){console.log("ATLAS parse error:",e.message);F++;}
 const A=sb.globalThis.__A;if(A&&Array.isArray(A.sheets))for(const sh of A.sheets){if(!fs.existsSync(sh.src)){console.log("ATLAS missing sheet",sh.src);F++;continue;}const b=fs.readFileSync(sh.src),SW=b.readUInt32BE(16),SH=b.readUInt32BE(20);
  for(const[k,r]of Object.entries(sh.sprites||{})){let spr=null,m;
   /* M14 environment tiles: key format, slug in TILE_BIOMES (or "all"), exact TILE x TILE rect inside the sheet */
   if((m=/^tile:([a-z]+):([a-z]+):([a-z0-9]+)$/.exec(k))){const B=vm.runInContext("typeof TILE_BIOMES!=='undefined'?TILE_BIOMES:[]",sb);if(!(m[1]==="all"||B.includes(m[1]))){console.log("ATLAS unknown tile biome",k);F++;continue;}if(!(r.length===4&&r[2]===32&&r[3]===32&&r[0]>=0&&r[1]>=0&&r[0]+32<=SW&&r[1]+32<=SH)){console.log("ATLAS bad tile rect",k,JSON.stringify(r));F++;continue;}AN++;continue;}
   if((m=/^creature:(.+)$/.exec(k))){const c=T.CREATURES.find(x=>x.id===m[1]);spr=c&&c.sprite;}else if((m=/^boss:(.+)$/.exec(k))){const c=T.BOSSES.find(x=>x.id===m[1]);spr=c&&c.sprite;}else if(/^SPR_[A-Z0-9_]+$/.test(k)){try{spr=vm.runInContext("typeof "+k+"!=='undefined'?"+k+":null",sb);}catch(e){spr=null;}}
   if(!Array.isArray(spr)){console.log("ATLAS unknown key",k);F++;continue;}const kk=r[2]/spr[0].length;
   if(!(r.length===4&&kk>=1&&kk<=8&&kk===Math.floor(kk)&&r[3]===spr.length*kk&&r[0]>=0&&r[1]>=0&&r[0]+r[2]<=SW&&r[1]+r[3]<=SH)){console.log("ATLAS bad rect",k,JSON.stringify(r));F++;continue;}AN++;}}
 if(process.argv[2]===undefined||process.argv[2]==="atlas")console.log("atlas: "+AN+" sprite key(s) OK");}
if(process.argv[2]==="atlas")process.exit(F?1:0);
let g;
function bfsTo(tx,ty){
 const gr=g.floor.grid,vd=g.vendor,lockedSet=new Set(g.doors.filter(d=>d.locked).map(d=>d.x+","+d.y));
 const key=(x,y)=>x+","+y,q=[[g.px,g.py]],pv={},sn={[key(g.px,g.py)]:1};
 while(q.length){const[cx,cy]=q.shift();if(cx===tx&&cy===ty){let c=key(cx,cy),p=[];while(pv[c]){p.push(c);c=pv[c];}if(!p.length)return null;const f=p[p.length-1].split(",").map(Number);return[f[0]-g.px,f[1]-g.py];}
 for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=T.MAP_W||ny>=T.MAP_H)continue;if(gr[ny][nx]===1)continue;
  if(!T.hasKey()&&lockedSet.has(key(nx,ny)))continue;
  if(vd&&vd.x===nx&&vd.y===ny)continue;if(T.m27At(nx,ny))continue;/* MOB-27 */const kk=key(nx,ny);if(sn[kk])continue;sn[kk]=1;pv[kk]=key(cx,cy);q.push([nx,ny]);}}return null;}
function forceDescend(){
 T.clearPend();g=T.getG();g.statuses={};T.setHP(99999);
 const sx=g.stairs.x,sy=g.stairs.y;T.setPos(sx,sy);g=T.getG();
 g.enemies=g.enemies.filter(e=>!(e.x===sx&&e.y===sy));
 T.tryMove(0,0);th69();if(T.getPend())T.resolve(true);
 g=T.getG();if(g.px===sx&&g.py===sy&&T.getMode()===T.State.PLAY){T.clearPend();T.doDescend();}g=T.getG();}
let wins=0,buys=0,gates=0,thOn=false,m27ok=0,m27bad=0;
/* MOB-27: on every box-puzzle floor, stand on the room's edge and play the solver's moves through tryMove (other creatures and the companion
   are set aside meanwhile, so nothing steps into the way); the puzzle must end solved */
function m27Run(P){g=T.getG();const keep=g.enemies.filter(e=>!e.lk),al=g.ally,extra=[],away=()=>{const L=g.enemies.filter(e=>!e.lk);g.enemies=g.enemies.filter(e=>e.lk);return L;};g.ally=null;away();/* the lawn kid stays (his visit is counted) */
 for(let a=0;a<3&&!P.solved;a++){g=T.getG();const rm=P.room;let st=null;for(let y=rm.y;y<rm.y+rm.h&&!st;y++)for(let x=rm.x;x<rm.x+rm.w;x++){if(x>rm.x&&x<rm.x+rm.w-1&&y>rm.y&&y<rm.y+rm.h-1)continue;if(g.floor.grid[y][x]!==0||P.B.some(b=>b.x===x&&b.y===y))continue;st={x,y};break;}
  if(!st)break;T.setPos(st.x,st.y);const M=T.m27Solve(P,st,400000);if(!M)break;
  for(const [dx,dy] of M){g=T.getG();g.statuses={};g.kneeChance=1e-9;T.setHP(99999);extra.push(...away());const x0=g.px,y0=g.py;T.tryMove(dx,dy);
   if(T.getPend())T.resolve(true);{const pm=T.getMenu();if(pm){if(pm.m74)T.resolveMenu(-1);else T.clearMenu();}}g=T.getG();if(g.px!==x0+dx||g.py!==y0+dy||T.getMode()!==T.State.PLAY)break;}}
 g=T.getG();extra.push(...away());g.enemies=g.enemies.concat(keep,extra);g.ally=al;if(P.solved)m27ok++;else{m27bad++;console.log("MOB-27: box puzzle not solved, floor "+g.depth);F++;}}
function th69(){if(thOn)for(const p of T.thHere())p.t=69;}/* MOB-142: odd-numbered Dads leave every thermostat at 69, even-numbered ones never do */
for(let r=0;r<T.CLASSES.length;r++){thOn=r%2===1;T.newRun(T.CLASSES[r]);g=T.getG();let stuck=0,noMove=0,lp=-1;
 for(let i=0;i<50000&&T.getMode()===T.State.PLAY;i++){
  T.setHP(99999);g=T.getG();g.hunger=0;g.hydra=0;g.statuses={};g.sneak=(g.depth%3===0);/* MOB-144: sneak on every third floor */
  if(g.skillPts>0){const L=[];for(const b of T.M88_TREE)for(const n of b.nodes)if(T.m88Can(n.id))L.push(()=>T.m88Buy(n.id));for(const p of T.M88_PERKS)if(T.m88PerkCan(p[0]))L.push(()=>T.m88BuyPerk(p[0]));if(L.length){const p0=g.skillPts;if(!L[Math.floor(Math.random()*L.length)]()||!(T.getG().skillPts<p0)){console.log("DAD SKILLS: a purchase failed");F++;}else buys++;}}/* MOB-88: points spent at random */
  {const pm=T.getMenu();if(pm){if(pm.m74)T.resolveMenu(Math.floor(Math.random()*(pm.options.length+1))-1);else if(pm.m140){/* MOB-140: pull in, buy at random, try the car */gates++;T.clearMenu();for(;;){const L=T.M140_UP.filter(u=>T.garCan(u.id));if(!L.length)break;if(!T.garBuy(L[Math.floor(Math.random()*L.length)].id)){console.log("GARAGE: a purchase failed");F++;break;}}T.garCar();T.garLeave();}else T.clearMenu();g=T.getG();}}/* MOB-74: question cards answered at random (incl. saying nothing); other menus dismissed */
  {const L=T.thHere();if(L.length&&g._thK!==g.depth){g._thK=g.depth;L[0].t=L[0].s;if(!T.thSet(L[0],thOn?69:L[0].s===55?88:55)){console.log("THERMOSTAT: the dial did not turn");F++;}g=T.getG();if(T.getMode()!==T.State.PLAY)continue;}th69();}/* MOB-142 */
  if(T.getPend()){T.resolve(true);g=T.getG();continue;}
  if(T.getMode()===T.State.DEAD){T.setMode(T.State.PLAY);T.setHP(99999);}
  {const P=T.m27P();if(P&&!P.solved&&g._m27K!==T.m27Key()){g._m27K=T.m27Key();if(P.t==="boxes")m27Run(P);else for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const x=P.x-dx,y=P.y-dy;if(g.floor.grid[y][x]!==0||g.enemies.some(e=>e.x===x&&e.y===y))continue;T.setPos(x,y);T.tryMove(dx,dy);for(let i=0;i<3;i++){const pm=T.getMenu();if(pm&&pm.m74)T.resolveMenu(0);}break;}g=T.getG();continue;}}/* MOB-27: solve every box puzzle; walk into every keeper and answer all three (blank answers, so the color is wrong) */
  let tgt=[g.stairs.x,g.stairs.y];
  if(g.doors.some(d=>d.locked)&&!T.hasKey()){const kl=g.loot.find(l=>l.item&&l.item.kind==="key");if(kl)tgt=[kl.x,kl.y];}
  const s=bfsTo(tgt[0],tgt[1]);const px=g.px,py=g.py;
  if(noMove>80||!s){forceDescend();noMove=0;}
  else{T.tryMove(s[0],s[1]);}
  th69();if(T.getPend()){T.resolve(true);}
  g=T.getG();
  if(g.px===px&&g.py===py)noMove++;else noMove=0;
  if(g.px===px&&g.py===py&&g.depth===lp)stuck++;else stuck=0;lp=g.depth;
  if(stuck>300){console.log("STUCK",T.CLASSES[r].id,"depth",g.depth);F++;break;}}
 if(T.getMode()===T.State.WIN){const n=T.thCount(),w=T.thWon();console.log("thermostats (MOB-142): "+n+" floor(s), all left at 69: "+w);if(w!==(thOn&&n>=3)){console.log("THERMOSTAT: wrong mug verdict");F++;}}/* MOB-142 */
 {const _w=T.getG().equip&&T.getG().equip.weapon;if(_w){const _c=typeof _w.cond==="number"?_w.cond:100;console.log("weapon wear (MOB-146): "+_w.name+", condition "+_c);if(!(_c>=0&&_c<=100)){console.log("WEAPON WEAR: bad condition");F++;}}}/* MOB-146 */
 {const G=T.getG(),A=[];for(const k of ["head","torso","arms","legs","feet"]){const a=G.equip&&G.equip[k];if(a&&a.def>0){const c=typeof a.cond==="number"?a.cond:100;A.push(a.name+" "+c);if(!(c>=0&&c<=100)){console.log("ARMOR WEAR: bad condition");F++;}}}const w=G.equip&&G.equip.weapon;console.log("armor wear (MOB-153): "+(A.join(", ")||"none")+"; weapon floors "+((w&&w.m153F)||0)+(w&&w.oldF?", Old Faithful":"")+"; floors changed "+((G.m153&&G.m153.n)||0));if(!G.m153||!(G.m153.n>=99)){console.log("MOB-153: floor count missing");F++;}}/* MOB-153 */
 if(T.getMode()===T.State.WIN)wins++;else if(stuck<=300){console.log("class",T.CLASSES[r].id,"ended depth",g.depth,"mode",T.getMode());F++;}}
{const S=T.m74S();console.log("talkers (MOB-74): asked "+S.ask+", calmed "+S.calm+", upset "+S.upset);}
{const N=T.getG().lawn||[];console.log("neighbors (MOB-138): "+N.filter(n=>typeof n.x==="number").length+" of "+N.length+" headstones placed, "+N.filter(n=>n.pass).length+" passed");if(N.length!==5||N.some(n=>typeof n.x!=="number"||!n.pass)){console.log("NEIGHBORS: a headstone was not placed or not passed");F++;}}
{const O=T.garLoad(),G=T.getG().gar;console.log("garage (MOB-140): "+gates+" gate card(s), "+O.own.length+" of 10 owned, "+O.parts+" parts left, gates used by the last Dad "+G.g.length);if(O.own.length!==10||G.g.length!==9||G.own.length!==10){console.log("GARAGE: a gate or an upgrade was missed");F++;}}
{const S=T.m19S();console.log("attack styles (MOB-19): "+S.steal+" item(s) and "+S.gold+" Moolah theft(s), "+S.drop+" dropped back, "+S.throw+" throw(s), "+S.back+" step(s) back");if(!(S.throw>0)||!(S.steal+S.gold>0)){console.log("MOB-19: no throw or no theft in a whole run");F++;}}/* MOB-19 */
{const S=T.m123S();console.log("roaming (MOB-123): "+S.step+" idle step(s): "+S.home+" homebody, "+S.drift+" drifter, "+S.patrol+" patroller ("+S.arrive+" room(s) reached), "+S.back+" walking home");if(!(S.step>0)||!(S.home>0)||!(S.drift>0)||!(S.patrol>0)||!(S.arrive>0)){console.log("MOB-123: a roam level never moved in a whole run");F++;}}/* MOB-123 */
{const S=T.m124S();console.log("sleepers (MOB-124): "+S.placed+" placed asleep; woken by distance "+S.near+", knee crack "+S.knee+", nap "+S.nap+", hurt "+S.hurt+", Dad's hit "+S.hit+"; "+S.napHits+" caught napping");if(!(S.placed>0)||!(S.near+S.knee+S.hurt+S.hit>0)){console.log("MOB-124: no sleeper placed or none ever woke in a whole run");F++;}}/* MOB-124 */
{const S=T.m144S();console.log("noise (MOB-144): "+S.noise+" noise(s), "+S.wake+" sleeper(s) woken, "+S.seek+" creature(s) sent to look ("+S.arrive+" arrived, "+S.giveup+" gave up), "+S.trap+" found trap(s) set off by creatures; "+S.sneak+" sneaking step(s), "+S.extra+" extra turn(s)");if(!(S.noise>0)||!(S.seek>0)||!(S.sneak>0)||!(S.extra>0)||S.extra>S.sneak){console.log("MOB-144: no noise, nobody sent to look, no sneaking, or a sneaking step without its extra turn");F++;}}/* MOB-144 */
{const S=T.m141S();console.log("confidence (MOB-141): turns overconfident "+S.over+", steady "+S.mid+", second-guessing "+S.low+"; +"+S.up+"/-"+S.down+" from "+S.kill+" kill(s), "+S.boss+" boss(es), "+S.pick+" pickup(s), "+S.big+" big hit(s), "+S.knee+" knee buckle(s), "+S.hit+" hit(s), "+S.sprung+" trap(s) set off, "+S.drift+" turn drain(s); "+S.trip+" trip(s), "+S.drop+" drop(s), "+S.heal+" heal(s) waved off, "+S.steady+" steadied, "+S.trap+" trap(s) found");if(S.bad>0||!(S.over+S.mid+S.low>0)||!(S.up>0)||!(S.drift>0)||!(S.hit>0)){console.log("MOB-141: confidence out of range or never moved");F++;}}/* MOB-141 */
{const S=T.lkS();console.log("lawn kid (MOB-103): "+S.plan+" floor(s) planned, "+S.come+" visit(s), "+S.hit+" hit(s), "+S.steal+" snack(s) taken, "+S.dodge+" dodge(s), "+S.gone+" went home, "+S.down+" defeated");if(!(S.plan>0)||!(S.come>0)||S.come<S.gone+S.down||S.come-S.gone-S.down>T.CLASSES.length){console.log("MOB-103: no lawn kid planned or visiting, or a visit never ended");F++;}}/* MOB-103 */
{const S=T.m129S();console.log("Dr. Max Vigor and billboards (MOB-129): "+S.plan+" visit(s), "+S.enroll+" enrollment(s), "+S.again+" re-enrollment(s), "+S.bill+" shipment(s) billed for "+S.paid+" moolah ("+S.broke+" declined), "+S.bb+" billboard(s) placed");if(!(S.plan>0)||!(S.bb>0)||(S.enroll>0&&!(S.bill>0))){console.log("MOB-129: no Dr. Max Vigor visit, no billboard, or Auto-Ship never billed");F++;}}/* MOB-129 */
{const S=T.m26S();console.log("garage boxes (MOB-26): "+S.throw+" throw(s), "+S.land+" landed, "+S.burst+" burst, "+S.hit+" swing(s) at boxes, "+S.broke+" broken");if(S.land+S.burst!==S.throw){console.log("MOB-26: a throw neither landed nor burst");F++;}}/* MOB-26 */
{const S=T.m27S();console.log("puzzle floors (MOB-27): "+S.plan+" planned ("+S.keeper+" keeper, "+S.boxes+" box builds), "+S.ask+" keeper chat(s): "+S.right+" right, "+S.wrong+" wrong ("+S.shade+" shade), "+S.swallow+" swallow; "+S.push+" push(es), "+S.solved+" solved ("+m27ok+" by the harness, "+m27bad+" not), "+S.nolay+" with no room");if(!(S.plan>0)||!(S.keeper>0)||!(S.boxes>0)||!(m27ok>0)||m27bad||!(S.wrong>0)){console.log("MOB-27: no puzzle floor, no keeper, no box puzzle, or a box puzzle left unsolved");F++;}}/* MOB-27 */
{const S=T.m148S();console.log("dad speed (MOB-148): "+S.hit+" slowing hit(s), "+S.trap+" syrup trap(s), "+S.crash+" crash(es), "+S.gear+" Buffering Wheel(s) worn; enemy turns at Dad speed 7: "+S.slowTurns+", 15: "+S.fastTurns);if(!(S.hit>0)){console.log("MOB-148: no slowing hit in a whole run");F++;}}/* MOB-148 */
{const S=T.m156S();console.log("boss rooms (MOB-156): "+S.block+" step(s) out refused, "+S.leave+" time(s) Dad left a boss room, "+S.home+" step(s) home, "+S.heal+" HP healed, "+S.full+" back to full");}/* MOB-156 */
console.log("dad skills (MOB-88): "+buys+" bought; last Dad ended at Lv"+T.getG().level+" with "+T.getG().skillPts+" point(s) left");
console.log(F?(F+" FAILURE(S)"):"ALL DIAGNOSTICS PASS (clears "+wins+"/"+T.CLASSES.length+", sprites+FOV OK)");
process.exit(F?1:0);
