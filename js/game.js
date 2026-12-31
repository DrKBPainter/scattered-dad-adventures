/* ===== SCATTERED DAD ADVENTURES — game.js =====
   Core engine: state, mapgen, stats, combat, movement, items,
   survival, traps, XP, shop, save/load.
   Depends on: sprites.js, data.js
   ============================================= */

/* ===== bestiary ===== */
function loadBestiary(){try{return JSON.parse(localStorage.getItem(BESTIARY_KEY))||{};}catch(e){return {};}}
function saveBestiary(b){try{localStorage.setItem(BESTIARY_KEY,JSON.stringify(b));}catch(e){}}
/* MOB-07: lifetime record of gear ever held, like the Bestiary. localStorage sda_codex_v1 = {"weapon:<id>":1,"armor:<id>":1,"charm:<id>":1}. Read fresh each time so a Save Backup restore needs no reload. */
var CODEX_KEY="sda_codex_v1",_codexMem=null;
function loadCodexSeen(){try{const o=JSON.parse(localStorage.getItem(CODEX_KEY));if(o&&typeof o==="object"&&!Array.isArray(o))return o;}catch(e){}return _codexMem||{};}
function codexSeenKey(kind,id){return kind+":"+id;}
function noteGearSeen(it){if(!it||!it.id||(it.kind!=="weapon"&&it.kind!=="armor"&&it.kind!=="charm"))return;const k=codexSeenKey(it.kind,it.id);const o=loadCodexSeen();if(o[k])return;o[k]=1;_codexMem=o;try{localStorage.setItem(CODEX_KEY,JSON.stringify(o));}catch(e){}}
let discovered=loadBestiary();
function discover(t,floor){if(!discovered[t.id]){discovered[t.id]={count:0,firstFloor:floor};log("NEW CREATURE LOGGED: "+t.name,"gold");}discovered[t.id].count++;saveBestiary(discovered);}
/* ===== state ===== */
const State={TITLE:0,CLASS:1,PLAY:2,DEAD:3,WIN:4,DIFF:5};
let game=null,mode=State.TITLE,classCursor=0,skinCursor=0,diffCursor=1,pendingClass=null,pendingDaily=false,messages=[],deathReport=null;
let stationaryScanCount=0;
function log(t,c,fromScan){if(_m126Cast)t=_m126Say(t);/* MOB-126 */messages.push({t,c:c||"ink",fromScan:!!fromScan});if(messages.length>6)messages.shift();if(typeof m150Heard==="function")m150Heard(t);/* MOB-150: speech bubble over the speaker */}
function clearScanMessages(){messages=messages.filter(m=>!m.fromScan);stationaryScanCount=0;}
let ovInstr=false,ovInv=false,ovDad=false,ovBest=false,ovMap=false,ovCodex=false,ovGrave=false,codexTab=0,shopOpen=false;
let pendingConfirm=null,pendingMenu=null,inspectOn=false,inspectKb=false,insX=0,insY=0,throwRef=null,aiming=false,placing=false,placeRef=null;
let invSel=0,dadSel=0,shopSel=0,combineMark=null,camX=0,camY=0,uidc=1;const uid=()=>uidc++;
/* ===== rng + mapgen ===== */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* ===== N17: seeded daily challenge ===== */
function dailyDateStr(d){d=d||new Date();return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")+"-"+String(d.getUTCDate()).padStart(2,"0");}
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function dailySeedFor(dateStr){return hashSeed("SDA_DAILY_"+dateStr)%1000000000;}
function loadDaily(){try{return JSON.parse(localStorage.getItem(DAILY_KEY))||{};}catch(e){return {};}}
function saveDailyRecord(dateStr,entry){try{const d=loadDaily();d[dateStr]=entry;localStorage.setItem(DAILY_KEY,JSON.stringify(d));}catch(e){}}
function todaysDailyRecord(){return loadDaily()[dailyDateStr()]||null;}
function recordDailyResult(outcome){
 if(!game||!game.isDaily)return;
 const date=game.dailyDate||dailyDateStr();
 const prev=loadDaily()[date];
 const better=!prev||(outcome==="win"&&prev.outcome!=="win")||(game.depth>(prev.depth||0));
 const attempts=(prev?prev.attempts:0)+1;
 saveDailyRecord(date,{date,outcome:better?outcome:prev.outcome,cls:better?game.cls.id:prev.cls,clsName:better?game.cls.name:prev.clsName,depth:better?game.depth:prev.depth,kills:better?(game.kills||0):prev.kills,turns:better?(game.turn||0):prev.turns,attempts});
}
function genFloor(depth,seed){const rng=mulberry32(seed+depth*7919);const grid=[];for(let y=0;y<MAP_H;y++)grid.push(new Array(MAP_W).fill(1));
 const rooms=[];const target=6+Math.floor(rng()*4);let tries=0;
 while(rooms.length<target&&tries<200){tries++;const w=4+Math.floor(rng()*6),h=4+Math.floor(rng()*5),x=1+Math.floor(rng()*(MAP_W-w-2)),y=1+Math.floor(rng()*(MAP_H-h-2));let ov=false;for(const o of rooms){if(x<o.x+o.w+1&&x+w+1>o.x&&y<o.y+o.h+1&&y+h+1>o.y){ov=true;break;}}if(ov)continue;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)grid[yy][xx]=0;rooms.push({x,y,w,h,cx:Math.floor(x+w/2),cy:Math.floor(y+h/2)});}
 for(let i=1;i<rooms.length;i++){const a=rooms[i-1],b=rooms[i];let x=a.cx,y=a.cy;while(x!==b.cx){grid[y][x]=0;x+=x<b.cx?1:-1;}while(y!==b.cy){grid[y][x]=0;y+=y<b.cy?1:-1;}}
 // doors on 1-wide corridor tiles
 const doors=[],cand=[],inRm=(x,y)=>rooms.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
 const roomIdxAt=(x,y)=>rooms.findIndex(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
 // count corridor openings around a room's perimeter -> number of entry points
 /* MOB-22: true when none of the 4 tiles diagonally outside the room's corners is floor (movement allows diagonal steps, so an open corner is a second way in) */
 const _cornersSealed=(r)=>[[r.x-1,r.y-1],[r.x+r.w,r.y-1],[r.x-1,r.y+r.h],[r.x+r.w,r.y+r.h]].every(([cx,cy])=>!grid[cy]||grid[cy][cx]!==0);
 const roomEntries=(r)=>{let n=0;for(let xx=r.x;xx<r.x+r.w;xx++){if(grid[r.y-1]&&grid[r.y-1][xx]===0)n++;if(grid[r.y+r.h]&&grid[r.y+r.h][xx]===0)n++;}for(let yy=r.y;yy<r.y+r.h;yy++){if(grid[yy][r.x-1]===0)n++;if(grid[yy][r.x+r.w]===0)n++;}return n;};
 for(let y=1;y<MAP_H-1;y++)for(let x=1;x<MAP_W-1;x++){if(grid[y][x]!==0)continue;const N=grid[y-1][x]===1,Sd=grid[y+1][x]===1,E=grid[y][x+1]===1,W=grid[y][x-1]===1;const hz=N&&Sd&&!E&&!W,vt=E&&W&&!N&&!Sd;if(!hz&&!vt)continue;if(inRm(x,y))continue;const re=hz?(inRm(x+1,y)||inRm(x-1,y)):(inRm(x,y+1)||inRm(x,y-1));if(!re)continue;const ri=hz?(inRm(x+1,y)?roomIdxAt(x+1,y):roomIdxAt(x-1,y)):(inRm(x,y+1)?roomIdxAt(x,y+1):roomIdxAt(x,y-1));cand.push({x,y,hz,ri});}
 // room-entry + back-to-back filtered pick (no door within 2 tiles in same corridor)
 for(let i=0;i<cand.length&&doors.length<4;i++){const c=cand[i];if(rng()>=0.5)continue;const near=doors.some(d=>c.hz?(d.y===c.y&&Math.abs(d.x-c.x)<=2):(d.x===c.x&&Math.abs(d.y-c.y)<=2));if(!near)doors.push({x:c.x,y:c.y,locked:false,open:false,ri:c.ri});}
 // locked doors may only seal a room with exactly ONE entry point (a dead-end leaf room)
 let hasLock=false,hasHiddenLock=false,_hiddenLockEntry=null;if(doors.length&&rng()<0.45){const lockable=doors.filter(d=>d.ri>=0&&roomEntries(rooms[d.ri])===1);/* MOB-21: never lock the room you arrive in (start room; stairs room in an Ascent) or a door within 5 tiles of the arrival stairs; same RNG calls as before */const _lai=(typeof game!=="undefined"&&game&&game.ascent)?rooms.length-1:0,_lra=rooms[_lai];const lockOk=lockable.filter(d=>d.ri!==_lai&&Math.max(Math.abs(d.x-_lra.cx),Math.abs(d.y-_lra.cy))>5&&_cornersSealed(rooms[d.ri]));/* MOB-22: a room whose outside corner is open floor can be entered diagonally past the door, so it is never locked (the lockable list, and so the RNG calls, are unchanged) */if(lockable.length){const _hid=rng()<0.5;if(lockOk.length){const ld=lockOk[lockOk.length-1];ld.locked=true;hasLock=true;/* MOB-108: the room with the way out (stairs down; the up stairs in an Ascent) may be locked, but never behind a hidden door */const _exi=(typeof game!=="undefined"&&game&&game.ascent)?0:rooms.length-1;if(_hid&&ld.ri!==_exi){// convert to hidden locked door: seal tile back to wall, stage for secrets (declared below)
  grid[ld.y][ld.x]=1;_hiddenLockEntry={x:ld.x,y:ld.y,hiddenLock:true,ri:ld.ri};doors.splice(doors.indexOf(ld),1);hasHiddenLock=true;}}}}
 const _m37pick=doors.slice();/* MOB-37: the door pick before MOB-54 sorts rooms into open and closed (gates come from it on Park floors) */
 /* MOB-54: every room is open (corridors meet it with no door) or closed (its only ways in are doors, one or more). A room the door pick above chose is closed when every floor tile in the 1-tile ring around it (corners too: diagonal steps are allowed) can hold a door (a side tile with wall on both sides along the room's edge); each of those tiles then gets a door (at most 4 per room, so a room that every corridor runs through stays open). Otherwise the room stays open and its doors are removed. Locked doors always stay. No RNG calls and no grid change, so the rest of the floor is the same as before. Hidden doors and hidden rooms are exempt. */
 {const _rg=(r)=>{const t=[];for(let xx=r.x-1;xx<=r.x+r.w;xx++){t.push([xx,r.y-1]);t.push([xx,r.y+r.h]);}for(let yy=r.y;yy<r.y+r.h;yy++){t.push([r.x-1,yy]);t.push([r.x+r.w,yy]);}return t;};
  const _fl=(x,y)=>!!grid[y]&&grid[y][x]===0;
  const _dk=(r,x,y)=>{if((x===r.x-1||x===r.x+r.w)&&y>=r.y&&y<r.y+r.h)return !_fl(x,y-1)&&!_fl(x,y+1);if((y===r.y-1||y===r.y+r.h)&&x>=r.x&&x<r.x+r.w)return !_fl(x-1,y)&&!_fl(x+1,y);return false;};
  const _cl=new Array(rooms.length).fill(false),_want=new Set(doors.filter(d=>d.ri>=0).map(d=>d.ri));if(_hiddenLockEntry&&_hiddenLockEntry.ri>=0)_want.add(_hiddenLockEntry.ri);
  for(const ri of _want){const r=rooms[ri];if(!r)continue;const op=_rg(r).filter(([x,y])=>_fl(x,y));if(op.length<=4&&op.every(([x,y])=>_dk(r,x,y)))_cl[ri]=true;}
  const _out=[],_has=(x,y)=>_out.some(d=>d.x===x&&d.y===y);
  for(const d of doors){if((d.locked||(d.ri>=0&&_cl[d.ri]))&&!_has(d.x,d.y))_out.push(d);}
  for(let ri=0;ri<rooms.length;ri++){if(!_cl[ri])continue;for(const[x,y]of _rg(rooms[ri]))if(_fl(x,y)&&!_has(x,y))_out.push({x,y,locked:false,open:false,ri});}
  doors.length=0;for(const d of _out)doors.push(d);for(let ri=0;ri<rooms.length;ri++)rooms[ri].closed=_cl[ri];}
 /* MOB-105: never two doors back to back (side by side, or corner to corner between two different rooms). Of such a pair, the unlocked door is removed only when the tile it leaves behind stays sealed: every floor tile reachable from it (8-way, outside its own room, not crossing a door) is plain corridor with doors as its only ways out, so its room is still entered only through a door. No RNG calls and no grid change. */
 {const _isD=(x,y)=>doors.some(d=>d.x===x&&d.y===y);
  const _seals=(d)=>{const own=d.ri>=0?rooms[d.ri]:null,inOwn=(x,y)=>own&&x>=own.x&&x<own.x+own.w&&y>=own.y&&y<own.y+own.h;const seen=new Set([d.x+","+d.y]),q=[[d.x,d.y]];while(q.length){const[cx,cy]=q.pop();for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const x=cx+a,y=cy+b,k=x+","+y;if(seen.has(k)||!grid[y]||grid[y][x]!==0||inOwn(x,y))continue;if(_isD(x,y)&&!(x===d.x&&y===d.y))continue;if(inRm(x,y))return false;seen.add(k);if(seen.size>12)return false;q.push([x,y]);}}return true;};
  for(let i=doors.length-1;i>=0;i--){const d=doors[i];if(d.locked)continue;const bb=doors.some(o=>o!==d&&(Math.abs(o.x-d.x)+Math.abs(o.y-d.y)===1||(Math.abs(o.x-d.x)===1&&Math.abs(o.y-d.y)===1&&o.ri!==d.ri)));if(bb&&_seals(d))doors.splice(i,1);}}
 // secret wall caches: a wall tile orthogonally adjacent to a room interior
 const secrets=_hiddenLockEntry?[_hiddenLockEntry]:[];let st=0;
 while(secrets.length<(1+Math.floor(rng()*2))&&st<300){st++;const r=rooms[Math.floor(rng()*rooms.length)];const sx=r.x+Math.floor(rng()*r.w),sy=r.y+Math.floor(rng()*r.h);const wx=sx+(rng()<0.5?(rng()<0.5?-r.w:r.w):0),wy=sy;const cxs=Math.max(1,Math.min(MAP_W-2,sx+(Math.floor(rng()*3)-1))),cys=Math.max(1,Math.min(MAP_H-2,sy));}
 // simpler: pick wall tiles bordering a room
 let s2=0;while(secrets.length<(1+Math.floor(rng()*2))&&s2<400){s2++;const x=2+Math.floor(rng()*(MAP_W-4)),y=2+Math.floor(rng()*(MAP_H-4));if(grid[y][x]!==1)continue;const nb=[[0,1],[0,-1],[1,0],[-1,0]].filter(d=>grid[y+d[1]][x+d[0]]===0).length;if(nb===1&&!secrets.some(s=>s.x===x&&s.y===y))secrets.push({x,y});}
 // Hidden rooms: a small fully-sealed chamber abutting a normal room, reachable ONLY through a single
 // secret-door wall tile. The chamber floor is carved here (deterministic), but the door stays a wall
 // (registered in `secrets` with room:true) until the player scans and finds it. Contents placed in buildFloor().
 const hiddenRooms=[];let hr=0;const hidTarget=rng()<0.75?1:2;
 while(hiddenRooms.length<hidTarget&&hr<160){hr++;
  const base=rooms[Math.floor(rng()*rooms.length)];if(!base)break;
  const hw=3+Math.floor(rng()*2),hh=3+Math.floor(rng()*2);
  if(base.w<hw||base.h<hh)continue;
  const side=Math.floor(rng()*4);let rx,ry,doorX,doorY;
  if(side===0){rx=base.x+base.w+1;ry=base.y+Math.floor(rng()*(base.h-hh+1));doorX=base.x+base.w;doorY=ry+Math.floor(hh/2);}
  else if(side===1){rx=base.x-1-hw;ry=base.y+Math.floor(rng()*(base.h-hh+1));doorX=base.x-1;doorY=ry+Math.floor(hh/2);}
  else if(side===2){ry=base.y+base.h+1;rx=base.x+Math.floor(rng()*(base.w-hw+1));doorY=base.y+base.h;doorX=rx+Math.floor(hw/2);}
  else{ry=base.y-1-hh;rx=base.x+Math.floor(rng()*(base.w-hw+1));doorY=base.y-1;doorX=rx+Math.floor(hw/2);}
  if(rx<1||ry<1||rx+hw>MAP_W-1||ry+hh>MAP_H-1)continue;
  // The chamber + its 1-tile wall ring (which contains the future door) must currently be solid wall.
  let clear=true;for(let yy=ry-1;yy<=ry+hh&&clear;yy++)for(let xx=rx-1;xx<=rx+hw;xx++){const row=grid[yy];if(!row||row[xx]===undefined||row[xx]!==1){clear=false;break;}}
  if(!clear)continue;
  if(secrets.some(s=>s.x===doorX&&s.y===doorY))continue;
  for(let yy=ry;yy<ry+hh;yy++)for(let xx=rx;xx<rx+hw;xx++)grid[yy][xx]=0;
  secrets.push({x:doorX,y:doorY,room:true});
  hiddenRooms.push({x:rx,y:ry,w:hw,h:hh,cx:Math.floor(rx+hw/2),cy:Math.floor(ry+hh/2),doorX,doorY});}
 /* MOB-22: a secret tile that, once found, would open a way into the locked room from outside (a wall tile beside the room's corner, reached from a corridor) is dropped from the list. Its tile simply stays a wall. Runs after every RNG call, so the rest of the floor is unchanged. */
 if(hasLock){const _lk=_hiddenLockEntry||doors.find(d=>d.locked);const _vr=_lk&&rooms[_lk.ri];if(_vr){const _inR=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;const _vh=hiddenRooms.filter(h=>[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>_inR(_vr,h.doorX+a,h.doorY+b)));/* hidden chambers opening off the locked room count as part of it */const _inV=(x,y)=>_inR(_vr,x,y)||_vh.some(h=>_inR(h,x,y));
  for(let i=secrets.length-1;i>=0;i--){const z=secrets[i];if(z.hiddenLock)continue;let nearV=false,outside=false;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const x=z.x+a,y=z.y+b;if(!grid[y]||grid[y][x]!==0)continue;if(_inV(x,y))nearV=true;else outside=true;}if(nearV&&outside)secrets.splice(i,1);}}}
 /* MOB-37 (2026-11-25): The Park (floors 21-30). Doors lead only into closed rooms (MOB-54); on Park floors those rooms are concrete (their wall ring is drawn as block wall: cwall), and every spot the door pick chose on an open room's corridor gets a gate instead of nothing: shut like a door (bump to open, closes itself, blocks movement and thrown things) but see-through. No RNG calls and no grid change, so the floor is otherwise the same as before; other biomes are unchanged. */
 let cwall=null;if(pickBiomeName(depth)==="The Park"){cwall=new Uint8Array(MAP_W*MAP_H);for(const r of rooms){if(!r.closed)continue;for(let yy=r.y-1;yy<=r.y+r.h;yy++)for(let xx=r.x-1;xx<=r.x+r.w;xx++){if(xx<0||yy<0||xx>=MAP_W||yy>=MAP_H)continue;if(grid[yy][xx]===1)cwall[yy*MAP_W+xx]=1;}}
  for(const d of _m37pick){if(d.locked||(d.ri>=0&&rooms[d.ri]&&rooms[d.ri].closed))continue;if(!grid[d.y]||grid[d.y][d.x]!==0)continue;if(doors.some(o=>Math.abs(o.x-d.x)<=1&&Math.abs(o.y-d.y)<=1))continue;/* MOB-105: no gate beside or corner to corner with a door or another gate */doors.push({x:d.x,y:d.y,locked:false,open:false,ri:d.ri,gate:true});}}
 return {grid,rooms,rng,doors,secrets,hasLock,hasHiddenLock,hiddenRooms,cwall};}
/* ===== effective stats ===== */
const SLOTS=["weapon","head","torso","arms","legs","feet","charm1","charm2"];
function eqList(){return SLOTS.map(s=>game.equip[s]).filter(Boolean);}
function gearSum(stat){let s=0;for(const g of eqList()){if(g[stat])s+=(stat==="def"&&m153Bare(g))?Math.floor(g[stat]/2):g[stat];/* MOB-153: Threadbare armor */for(const a of(g.affixes||[]))if(a.mods&&a.mods[stat])s+=a.mods[stat];}return s;}
function itemStat(it,stat){if(!it)return 0;let s=it[stat]||0;for(const a of(it.affixes||[]))if(a.mods&&a.mods[stat])s+=a.mods[stat];return s;}
function hasFlag(f){for(const g of eqList())for(const a of(g.affixes||[]))if(a.flag===f)return true;return false;}
function hasStatus(id){return !!game.statuses[id];}
function effAtk(){const _th=game.statuses&&game.statuses.thirst,_dep=_th?_th.depend||0:0;return Math.max(1,game.str+gearSum("atk")+(hasStatus("atkup")?3:0)+(hasStatus("vigor")?2:0)+(hasStatus("crash")?-2:0)/* MOB-127 */+(hasStatus("back")?-2:0)+(hasStatus("hangry")?-1:0)+(_dep>=6?-2:_dep>=3?-1:0)-m146Pen()/* MOB-146 */+m153OF()/* MOB-153 Old Faithful */);}
function effDef(){const _th=game.statuses&&game.statuses.thirst;return Math.max(0,game.def+gearSum("def")+(hasStatus("guard")?2:0)+(hasStatus("soaked")?-1:0)+(hasStatus("defbuff")?2:0)+(hasStatus("crash")?-1:0)/* MOB-127 */+(hasStatus("grounded")?2:0)/* MOB-128 */+(_th&&_th.withdrawing?-1:0));}
const SCAN_FULL_PER=14;
function scanFull(){return effPer()>=SCAN_FULL_PER||m88r("c5")>0;}/* MOB-88 Already Read the Manual */
function effPer(){const _th=game.statuses&&game.statuses.thirst,_dep=_th?_th.depend||0:0;return Math.max(0,game.per+gearSum("per")+(_th?_dep>=6?-4:_dep>=3?-3:-2:0)+(hasStatus("hangover")?-1:0));}
function effWis(){return Math.max(0,game.wis+gearSum("wis"));}
function invCap(){return 10+gearSum("cap")+Math.floor((game&&game.level?game.level:0)/5)+m88r("c3")/* MOB-88 */+(m140("peg")?1:0)/* MOB-140 */;}
/* MOB-64: The Thirst wears off after this many alcohol-free turns (counted in s.dry, kept in the run save with the status;
   old saves start at 0). A drink or a new exposure resets the count; the Family Intervention Binder stays the faster cure. */
function thirstNeed(s){return 100;}/* MOB-64 (KBP 2026-11-18): flat 100 alcohol-free turns */
function fumbleChance(){let c=0;const th=game.statuses.thirst;if(th){const _dep=th.depend||0,_st=_dep>=6?3:_dep>=3?2:0,_thr=_st===3?4:_st===2?5:6,_fc=_st===3?.25:_st===2?.20:.18;if(th.craving>=_thr)c=_fc+(!th.withdrawing&&(th.dry||0)>=Math.ceil(thirstNeed(th)/2)?.05:0);/* MOB-64: worse in the second half */}if(hasStatus("jitters"))c=Math.max(c,.10);if(hasStatus("hangover"))c=Math.max(c,.10);return c;}
function tryFumble(v){const _r=Math.random(),_c=fumbleChance();if(_r<_c&&!m141Steady(_r,_c)/* MOB-141 */){log("The shakes! You fumble "+v+".","red");endTurn();return true;}return false;}
function roll(max){return 1+Math.floor(Math.random()*Math.max(1,max));}
/* ===== item makers ===== */
function rarityFromAffixes(af){if(af.some(a=>a.id==="grillblessed"))return "Epic";const h=af.filter(a=>a.type==="help").length;return h>=2?"Rare":h===1?"Uncommon":"Common";}
/* MOB-52 (2026-11-20): mods only land on gear they fit. gearTags(tpl,kind) = hand-set GEAR_TAGS (js/data.js) plus
   kind-based tags (weapon: workgear + grip; armor/charm: worn; work/dishwashing gloves: grip; powered:true: powered).
   affixFits(a,tags): a mod with no fit list (and no old req) fits anything; otherwise it needs one of its fit tags.
   The roll itself is unchanged (same rng calls); only the pool it picks from is filtered. Saved gear keeps its mods. */
function gearTags(tpl,kind){const t=new Set();if(!tpl)return t;const L=(typeof GEAR_TAGS!=="undefined"&&GEAR_TAGS[tpl.id])||[];for(const x of L)t.add(x);
 if(tpl.powered)t.add("powered");if(kind==="weapon"){t.add("workgear");t.add("grip");}else if(kind==="armor"||kind==="charm")t.add("worn");if(kind==="armor"&&tpl.slot==="feet")t.add("feet");/* MOB-144: the Orthopedic Insoles mod */if(kind==="armor"&&tpl.slot==="legs")t.add("legs");/* MOB-148: the Buffering Wheel mod */
 if(typeof GEAR_GRIP_IDS!=="undefined"&&GEAR_GRIP_IDS.includes(tpl.id))t.add("grip");
 if(kind==="weapon"||(kind==="armor"&&(tpl.def||0)>0)){t.add("wears");if(t.has("metal"))t.add("wearmetal");}/* MOB-159: the wear mods */return t;}
function affixFits(a,tags){const need=a.fit||(a.req?[a.req]:null);return !need||need.some(x=>tags.has(x));}
function mkGear(tpl,kind,rng,clean){rng=rng||Math.random;const g={uid:uid(),kind,id:tpl.id,name:tpl.name,desc:tpl.desc,affixes:[]};for(const k of["atk","def","per","wis","cap","slot","wear","reach","throw","sprite","kneeRelief","backRelief","critPct","blindOnHit","breakOnRemove"])if(tpl[k]!==undefined)g[k]=tpl[k];if(!clean){const n=rng()<0.45?1:(rng()<0.6?2:0);const _tg=gearTags(tpl,kind);const pool=AFFIXES.filter(a=>!a.crafted&&affixFits(a,_tg));/* MOB-161: crafted mods never roll */for(let i=0;i<n&&pool.length;i++)g.affixes.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
  // Armor is cursed 25% less often: each rolled Learning-Experience (hinder) affix on armor has a 25% chance to be dropped.
  if(kind==="armor"&&g.affixes.length)g.affixes=g.affixes.filter(a=>a.type!=="hinder"||rng()>=0.25);}g.rarity=tpl.baseRarity||rarityFromAffixes(g.affixes);g.idd=!!clean;return g;}
function mkConsumable(id){return Object.assign({kind:"consumable"},CONSUMABLES.find(x=>x.id===id));}
function mkObject(id){return Object.assign({kind:"object"},OBJECTS.find(x=>x.id===id));}
function keyBiomeFor(f){return f<=10?"House":f<=20?"Lowe & Behold":f<=30?"Park":f<=40?"Vastco":f<=50?"Soccer Complex":f<=60?"School":f<=70?"Family Restaurant":f<=80?"IDKEA":f<=90?"Neighborhood":"HOA";}
const KEY_TAPE=["FL %d — DO NOT LOSE","#%d, the one. probably.","FLOOR %d (i think)","%d — works, mostly","FL %d, the GOOD lock","DOOR %d. trust me"];
function keyTape(f){return KEY_TAPE[(f*7+3)%KEY_TAPE.length].split("%d").join(f);}
function mkKey(floor){const k=Object.assign({kind:"key"},KEYS[0]);if(floor){k.floor=floor;k.name=keyBiomeFor(floor)+" Key (Floor "+floor+")";k.tape=keyTape(floor);k.desc="Sharpied onto a strip of masking tape: \""+keyTape(floor)+"\". Opens a locked door on Floor "+floor+". Judges you for the other ninety-nine.";}return k;}
function mkProtip(id){return Object.assign({kind:"protip"},PROTIPS.find(x=>x.id===id));}
function mkById(id){let t;if(t=WEAPONS.find(x=>x.id===id))return mkGear(t,"weapon",Math.random,false);if(t=ARMORS.find(x=>x.id===id))return mkGear(t,"armor",Math.random,false);if(t=CHARMS.find(x=>x.id===id))return mkGear(t,"charm",Math.random,false);if(CONSUMABLES.find(x=>x.id===id))return mkConsumable(id);if(OBJECTS.find(x=>x.id===id))return mkObject(id);if(PROTIPS.find(x=>x.id===id))return mkProtip(id);if(id==="key")return mkKey();return null;}
/* ===== unidentified consumables: effect hidden until consumed or identified (#blind-ID) ===== */
const CONS_ALIASES=["Fizzing Blue Liquid","Suspicious Off-Brand Can","Unlabeled Foil Packet","Cloudy Mystery Drink","Generic Beige Bar","Vaguely Medicinal Tablet","Warm Unmarked Bottle","Crinkly Gas-Station Pouch","Dubious Energy Substance","Sticky Wrapped Thing","Faded-Label Sachet","Room-Temperature Capsule","Ominously Quiet Can","Off-Color Sports Fluid","Expired-Looking Snack","Generic Brown Jug"];
function consHash(id){let h=0;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;return h;}
function consAlias(id){return CONS_ALIASES[consHash(id)%CONS_ALIASES.length];}
function consKnown(it){return !it||it.kind!=="consumable"||((typeof game!=="undefined"&&game&&game.knownConsumables)||[]).includes(it.id);}
function revealConsumable(id){if(typeof game==="undefined"||!game||!id)return;if(!game.knownConsumables)game.knownConsumables=[];if(!game.knownConsumables.includes(id))game.knownConsumables.push(id);}
function itemDisplayName(it){return (it&&it.kind==="consumable"&&!consKnown(it))?consAlias(it.id):(it?it.name:"");}
// MOB-38: equippable items show where they go, e.g. "Spatula (weapon)", "Fleece Vest (torso)". Display only; saved names unchanged.
function itemSlotLabel(it){if(!it)return "";if(it.kind==="weapon")return "weapon";if(it.kind==="charm")return "charm";if(it.kind==="armor")return it.slot||"";return "";}
function itemSlotSuffix(it){const s=itemSlotLabel(it);return s?" ["+s+"]":"";}/* MOB-38 (KBP 2026-11-10): slot in brackets, e.g. "Spatula [weapon]" */
function itemNameSlot(it){return itemDisplayName(it)+itemSlotSuffix(it);}
/* ===== run / floor ===== */
/* MOB-110: Mugs of Pride hook. mugNote() lives in js/mugs.js (not in the harness), so every call is guarded; it never uses Math.random. */
function mugEv(n,a){if(typeof mugNote==="function")try{mugNote(n,a);}catch(e){}}
function newRun(cls,diff,dailySeed){_shopSold={};/* MOB-72 */const isDaily=typeof dailySeed==="number";if(isDaily&&typeof DIFFICULTY_MODES!=="undefined")diff=DIFFICULTY_MODES.find(d=>d.id==="dad_mode")||diff;/* MOB-137: the Daily is Dad Mode only (KBP) */const seed=isDaily?dailySeed:(Math.random()*1e9)|0;diff=diff||(typeof DIFFICULTY_MODES!=="undefined"?DIFFICULTY_MODES[1]:null);
 // Daily Challenge: every dad who plays today gets the identical dungeon. Route all
 // run-setup randomness (not just floor layout) through the same seeded RNG so nothing varies.
 const _rr=isDaily?mulberry32(seed+424242):null;const rnd=isDaily?()=>_rr():Math.random;
 game={cls,seed,isDaily,dailyDate:isDaily?dailyDateStr():null,depth:1,hp:cls.hp,maxhp:cls.hp,str:cls.str,def:cls.def,per:cls.per,wis:cls.wis,moxie:cls.moxie,maxmoxie:cls.moxie,level:1,xp:0,xpNext:12,gold:20,diff:diff||null,
  equip:{weapon:null,head:null,torso:null,arms:null,legs:null,feet:null,charm1:null,charm2:null},inv:[],dadisms:[],statuses:{},
  hunger:0,hydra:cls.startHydra||0,hydraSlow:0,hungerCap:100,hydraCap:100,drunkStack:0,kneeChance:0.05,backChance:0.05,inspectPts:0,inspectedKeys:{},moxTick:0,globalReveal:false,
  px:0,py:0,enemies:[],loot:[],traps:[],doors:[],secrets:[],fountains:[],healFountains:[],waterFloors:[],fountainFloors:[],healFountainFloors:[],vendor:null,stairs:{x:0,y:0},stairsUp:null,floorCache:{},ledger:{},floor:null,seen:null,vis:null,fx:[],turn:0,clickPath:[],ascent:false,ascentDone:false,sfLastTurn:-20,kills:0,consumed:0,talentPicks:0,talents:[],skillPts:0,skills:{}/* MOB-88 */,foodLuck:0,lightStep:false,foodEaten:0,drinksTaken:0,moolahEarned:0,itemsFound:0};
 game._m104Fresh=!isDaily;/* MOB-104: transient, never saved: the floor-1 manual runs on fresh runs only, not on a Continue. MOB-137: not on a Daily run either (it orders Dad to scan and eat, which the day's list may forbid) */
 game.mugRun={id:Date.now()};game.m91Held={};/* MOB-91 */mugEv("start");/* MOB-110: per-run mug counters (saved; missing = {}) */
 game.skin=(typeof skinCursor==="number"&&typeof SKIN_SWATCHES!=="undefined")?((skinCursor%SKIN_SWATCHES.length)+SKIN_SWATCHES.length)%SKIN_SWATCHES.length:0;
 game.dadisms=DADISMS.filter(d=>d.classes.includes(cls.id)).map(d=>d.id);
 game.ally=null;game.allyOrder=null;game.allyMet=[];game.knownRecipes=[];game.triedPairs=[];game.returning=[];game.knownConsumables=[];game.keyring=[];game.biomesSeen=[];game.comedyFloors=[];game.comedyShown=[];game.m92Floors=[];m92Act=null;m92Quiet=null;/* MOB-92 */
 // Pre-compute which floors have water tiles and which have fountains for this run
 _m132Roll(rnd);/* MOB-132: moved into a function (same draws, same order) so continueRun can re-roll an old save */
 const w=mkGear(cls.id==="gym"?(WEAPONS.find(x=>x.id==="brick")||WEAPONS[0]):WEAPONS[0],"weapon",rnd,true);/* MOB-107: every Dad starts with a weapon he meets the requirements for (the Gym Dad had the Mini Blowtorch: Level 3, PER 3) */addItem(w);equip(w,true);
 const torso=mkGear(ARMORS.find(a=>a.id==="fleece"),"armor",rnd,true);addItem(torso);equip(torso,true);
 addItem(mkConsumable("casserole"));addItem(mkConsumable("casserole"));addItem(mkConsumable("water"));addItem(mkObject("ducttape"));
 if(cls.id==="gym"){addItem(mkConsumable("water"));addItem(mkConsumable("water"));}
 // Grillmaster & Tactical Dad march on a full stomach: extra food rations
 if(cls.id==="grill"||cls.id==="tactical"){addItem(mkConsumable("casserole"));addItem(mkConsumable("granola"));addItem(mkConsumable("jerky"));}
 // Dad knows what he packed: starting rations begin identified.
 ["casserole","water","granola","jerky"].forEach(revealConsumable);
 deathReport=null;game.lawn=lawnStart();/* MOB-138 */game.th=thNew();/* MOB-142 */game.m27=m27New();/* MOB-27 */garStart();/* MOB-140 */game.m153={n:0};m153Mark();/* MOB-153 */buildFloor();messages=[];log(isDaily?"Floor 1. Today's Daily Challenge dungeon awaits — every dad faces this same house. "+kbTxt("Press H for help.","For help: MORE, then MANUAL."):"Floor 1. The house is warming up. "+kbTxt("Press H for help.","For help: MORE, then MANUAL."),"gold");lawnSay();/* MOB-138 */mode=State.PLAY;showBiomeClip();saveRun();syncUI();}
/* ===== graveyard (N12) ===== */
function loadGraveyard(){try{return JSON.parse(localStorage.getItem(GRAVEYARD_KEY))||[];}catch(e){return [];}}
function saveGraveyardEntry(entry){mugEv("grave",entry);/* MOB-116 S26 */try{const g=loadGraveyard();g.unshift(entry);if(g.length>20)g.length=20;localStorage.setItem(GRAVEYARD_KEY,JSON.stringify(g));}catch(e){}}
function isVendorFloor(d){return !!VENDORS[d];}
function buildFloor(){game.floorTurns=0;game._m19T=[];/* MOB-19 */game.oddity=null;/* MOB-125 */game.m26=[];/* MOB-26 */game._kh=null;/* MOB-22 *//* MOB-30 */if(game.ally&&!game.ally.following)game.ally=null;/* MOB-13: an unrecruited companion stays on the floor where you met them (was carried to the next floor at stale coordinates, often inside a wall) */const _cache=game.floorCache&&game.floorCache[game.depth];if(_cache){_restoreFloorFromCache(_cache,false);return;}const f=genFloor(game.depth,game.seed);game.floor=f;game.doors=f.doors;game.secrets=f.secrets;game.openedSecrets=[];game.globalReveal=false;game.fx=[];game.vendor=null;
 game.seen=[];game.vis=[];for(let y=0;y<MAP_H;y++){game.seen.push(new Array(MAP_W).fill(false));game.vis.push(new Array(MAP_W).fill(false));}
 game.px=f.rooms[0].cx;game.py=f.rooms[0].cy;const last=f.rooms[f.rooms.length-1];game.stairs={x:last.cx,y:last.cy};game.stairsUp=(game.depth>1||game.ascent)?{x:f.rooms[0].cx,y:f.rooms[0].cy}:null;if(game.ascent){game.px=last.cx;game.py=last.cy;}if(game.ally&&game.ally.following){game.ally.x=game.px;game.ally.y=game.py;}
 game.enemies=[];game.loot=[];game.traps=[];game.fountains=[];game.healFountains=[];
 const vend=isVendorFloor(game.depth);
 if(vend){const v=VENDORS[game.depth];let r=f.rooms[Math.floor(f.rooms.length/2)]||last;if(onStairs(r.cx,r.cy)&&f.rooms.length>1)r=f.rooms.find(rm=>!onStairs(rm.cx,rm.cy))||r;let def=v;if(v.pool){const arr=v.pool.slice();for(let i=arr.length-1;i>0;i--){const j=Math.floor(f.rng()*(i+1));const t=arr[i];arr[i]=arr[j];arr[j]=t;}def=Object.assign({},v,{stock:(v.fixed||[]).concat(arr.slice(0,v.pick||8)).filter((id,i,a)=>a.indexOf(id)===i)/* MOB-158: an item both fixed and drawn shows once */});}game.vendor={x:r.cx,y:r.cy,def:def};log("A vendor's stall stands here: "+def.name+".","gold");}
 {const bMatch=BOSSES.find(b=>b.floor===game.depth);if(bMatch){const br=f.rooms[f.rooms.length-1]||f.rooms[0];game.enemies.push(mkEnemy(bMatch,br.cx,br.cy-1,true));log("A presence fills the floor: "+bMatch.name+"."+((!game.ascent&&game.depth%10===0)?" The stairs down stay shut until it falls.":""),"red");/* MOB-50 */}}
 if(!vend){const _dcm=(game.diff&&game.diff.cntMul)||1;const cnt=Math.max(1,Math.round((3+Math.floor(game.depth*0.7)+Math.floor(f.rng()*3))*_dcm));for(let i=0;i<cnt;i++){const r=f.rooms[1+Math.floor(f.rng()*(f.rooms.length-1))];if(!r)continue;const ex=r.x+1+Math.floor(f.rng()*(r.w-2)),ey=r.y+1+Math.floor(f.rng()*(r.h-2));if((ex===game.px&&ey===game.py)||onStairs(ex,ey))continue;game.enemies.push(mkEnemy(pickCreature(game.depth,f.rng),ex,ey,false));}}
 const lc=3+Math.floor(f.rng()*3);for(let i=0;i<lc;i++){const r=f.rooms[Math.floor(f.rng()*f.rooms.length)];const lx=r.x+1+Math.floor(f.rng()*(r.w-2)),ly=r.y+1+Math.floor(f.rng()*(r.h-2));if(!onStairs(lx,ly))game.loot.push({x:lx,y:ly,item:pickLoot(f.rng,game.depth)});}
 if(f.hasLock){const _kp=_keySpot(f);const _kh=_keyHolderSpawn(f,_kp,vend);/* MOB-22 */if(!_kh)game.loot.push({x:_kp.x,y:_kp.y,item:mkKey(game.depth)});if(_kh){log(f.hasHiddenLock?"There is a locked door on this floor, hidden behind a wall. "+_kh.spawnMsg:"There is a locked door on this floor. "+_kh.spawnMsg,"blu");}else if(f.hasHiddenLock){log("There is a locked door on this floor — hidden behind a wall. Someone was extremely committed to this. The key is somewhere on this floor, as far from the stairs as possible. Naturally.","blu");}else{log("There is a locked door on this floor. The key is out there somewhere — labeled, knowing you, and nowhere near where you would look first.","blu");}}
 // N16: Vault bonus loot — 3 guaranteed items inside the locked dead-end room
 if(f.hasLock){let _vri=-1;if(f.hasHiddenLock){const _hs=game.secrets.find(s=>s.hiddenLock);if(_hs)_vri=_hs.ri;}else{const _ld=game.doors.find(d=>d.locked);if(_ld&&_ld.ri>=0)_vri=_ld.ri;}if(_vri>=0&&f.rooms[_vri]){const _vr=f.rooms[_vri];for(let i=0;i<3;i++){const lx=_vr.x+1+Math.floor(f.rng()*Math.max(1,_vr.w-2)),ly=_vr.y+1+Math.floor(f.rng()*Math.max(1,_vr.h-2));if(!onStairs(lx,ly))game.loot.push({x:lx,y:ly,item:pickLoot(f.rng,game.depth)});}}}
 // Hidden-room contents: extra loot (always) and a possible lurking guardian, sealed behind the secret door.
 if(f.hiddenRooms&&f.hiddenRooms.length){for(const hrm of f.hiddenRooms){const ln=1+Math.floor(f.rng()*2);for(let i=0;i<ln;i++){const lx=hrm.x+Math.floor(f.rng()*hrm.w),ly=hrm.y+Math.floor(f.rng()*hrm.h);game.loot.push({x:lx,y:ly,item:pickLoot(f.rng,game.depth)});}
  if(f.rng()<0.6){const cdef=pickCreature(game.depth,f.rng);if(cdef){let ex,ey,tt=0;do{ex=hrm.x+Math.floor(f.rng()*hrm.w);ey=hrm.y+Math.floor(f.rng()*hrm.h);tt++;}while(tt<12&&game.enemies.some(en=>en.x===ex&&en.y===ey));game.enemies.push(mkEnemy(cdef,ex,ey,false));}}}}
 if(!vend){const tc=2+Math.floor(f.rng()*3);for(let i=0;i<tc;i++){const r=f.rooms[Math.floor(f.rng()*f.rooms.length)];const td=TRAPS_DEF[Math.floor(f.rng()*TRAPS_DEF.length)];const tx=r.x+1+Math.floor(f.rng()*(r.w-2)),ty=r.y+1+Math.floor(f.rng()*(r.h-2));if(!onStairs(tx,ty))game.traps.push({x:tx,y:ty,def:td,sprung:false,known:false});}}
 // Water floor: flood one room with water tiles (grid=2), spawn goldfish
 if(game.waterFloors&&game.waterFloors.includes(game.depth)){
  const wr=f.rooms[1+Math.floor(f.rng()*(f.rooms.length-1))];
  if(wr){for(let wy=wr.y;wy<wr.y+wr.h;wy++)for(let wx=wr.x;wx<wr.x+wr.w;wx++)if(f.grid[wy][wx]===0)f.grid[wy][wx]=2;
   const gfDef=CREATURES.find(c=>c.id==="mrs_kowalski_fish");
   if(gfDef){const gcnt=1+Math.floor(f.rng()*2);
    for(let gi=0;gi<gcnt;gi++){const gx=wr.x+1+Math.floor(f.rng()*(wr.w-2)),gy=wr.y+1+Math.floor(f.rng()*(wr.h-2));if(f.grid[gy]&&f.grid[gy][gx]===2)game.enemies.push(mkEnemy(gfDef,gx,gy,false));}
    log("The water moves. Mrs. Kowalski's fish has found you.","blu");}}}
 // Fountain floor: place a working fountain in a random room
 if(game.fountainFloors&&game.fountainFloors.includes(game.depth)){
  const froom=f.rooms[Math.floor(f.rng()*f.rooms.length)];
  if(froom){const fsx=froom.cx,fsy=froom.cy;if(f.grid[fsy]&&f.grid[fsy][fsx]===0&&!onStairs(fsx,fsy)){game.fountains.push({x:fsx,y:fsy,charges:5});log("A water fountain stands here. Working, apparently. Miracle of miracles.","blu");}}}
 // Healing fountain floor: place The Cooler of Restoration in a room
 if(game.healFountainFloors&&game.healFountainFloors.includes(game.depth)){
  let hroom=null;for(let _t=0;_t<20&&!hroom;_t++){const r=f.rooms[Math.floor(f.rng()*f.rooms.length)];if(!r)continue;if(r.cx===game.px&&r.cy===game.py)continue;if(onStairs(r.cx,r.cy))continue;if(game.fountains.some(fn=>fn.x===r.cx&&fn.y===r.cy))continue;if(f.grid[r.cy]&&f.grid[r.cy][r.cx]===0)hroom=r;}
  if(hroom){game.healFountains.push({x:hroom.cx,y:hroom.cy,charges:3});log("Someone left a cooler here. The liquid inside is red and faintly humming. The Cooler of Restoration.","grn");}}
 _m125Place(f);/* MOB-125: before the Math.random placements (dog, companion), so Continue puts it in the same spot */
 const _fr=(game.isDaily&&!game.ascent)?mulberry32(((game.seed>>>0)^0x137D0E)+game.depth*7919):Math.random;/* MOB-137: in a Daily run the dog and the companion come from the day's seed too, so every Dad gets the same floors. Every other run still uses Math.random */
 // Family Dog: 20% chance per floor
 if(!vend&&!game.enemies.some(en=>en.def&&en.def.id==="family_dog")&&_fr()<0.20){let dr=f.rooms[Math.floor(f.rng()*f.rooms.length)],_dtries=0;while(onStairs(dr.cx,dr.cy)&&_dtries<10){dr=f.rooms[Math.floor(f.rng()*f.rooms.length)];_dtries++;}if(!onStairs(dr.cx,dr.cy)){const dogE=mkEnemy(FAMILY_DOG,dr.cx,dr.cy,false);dogE.isDog=true;game.enemies.push(dogE);log("Something large and friendly can be heard nearby.","dim");}}
 // Ally encounter: 15% chance per floor if no active ally
 if(!game.ally&&typeof ALLIES!=="undefined"){const avail=ALLIES.filter(a=>!(game.allyMet||[]).includes(a.id));if(avail.length&&_fr()<0.15){const adef=avail[Math.floor(_fr()*avail.length)];let ar=_allyRoom(f);if(!ar){ar=f.rooms[1]||f.rooms[0];if(onStairs(ar.cx,ar.cy))ar=f.rooms.find(rm=>!onStairs(rm.cx,rm.cy))||ar;}game.ally={defId:adef.id,hp:adef.hp,maxhp:adef.maxhp,x:ar.cx,y:ar.cy,following:false,questDone:!adef.quest,questOffered:false};game._huntRef=null;game._fetchHold=null;log("A friendly presence is somewhere on this floor.","gold");
  // Recruit side quest: place the fetch item, or spawn an oversized hunt target, elsewhere on this floor.
  if(adef.quest){
   if(adef.quest.type==="fetch"){
    const qr=f.rooms[Math.min(f.rooms.length-1,2+Math.floor(f.rng()*Math.max(1,f.rooms.length-2)))]||f.rooms[f.rooms.length-1];
    if(qr){const qx=qr.x+1+Math.floor(f.rng()*Math.max(1,qr.w-2)),qy=qr.y+1+Math.floor(f.rng()*Math.max(1,qr.h-2));
     if(!onStairs(qx,qy)){const qtpl=adef.quest.itemKind==="charm"?CHARMS.find(c=>c.id===adef.quest.itemId):null;
      const qit=qtpl?mkGear(qtpl,"charm",f.rng,true):mkConsumable(adef.quest.itemId);
      qit.questFor=adef.id;game._fetchHold={id:adef.id,depth:game.depth,x:qx,y:qy,item:qit};/* MOB-111: held until the companion asks for it (same seeded draws as before) */}}
   }else if(adef.quest.type==="hunt"){
    const hr=f.rooms[f.rooms.length-1]||f.rooms[0];
    if(hr){const hx=hr.x+1+Math.floor(f.rng()*Math.max(1,hr.w-2)),hy=hr.y+1+Math.floor(f.rng()*Math.max(1,hr.h-2));
     if(!onStairs(hx,hy)&&!(hx===game.px&&hy===game.py)){const cdef=pickCreature(game.depth,f.rng);
      if(cdef){const qe=mkEnemy(cdef,hx,hy,false);qe.hp=Math.round(qe.hp*1.6);qe.maxhp=qe.hp;qe.scaledAtk=Math.round((qe.scaledAtk||cdef.atk)*1.3);qe.isQuestElite=true;qe.questFor=adef.id;game.enemies.push(qe);game._huntRef=qe;log("Something bigger than usual is stalking this floor.","red");}}}
    if(!game._huntRef)_spawnHuntElite(adef,_fr);/* MOB-58: the first spot was the stairs or Dad's tile */
   }
  }}}
 _placeFridgeNote(f);/* M16 */_m74Assign();/* MOB-74 */
 _settlePlacements();_m125Clear();/* MOB-125 */m27Place(f,true);/* MOB-27 */thPlace();/* MOB-142 */lawnPlace();lawnSay();/* MOB-138 */lkPlan();/* MOB-103 */m128Plan();/* MOB-128 */m129Plan();/* MOB-129 */m164Place();/* MOB-164 */computeVis();}
/* M16: an encouragement note from the kids ("Fridge Drawing") turns up on some floors. Own seeded stream (mulberry32 of seed + depth), so the
   floor RNG, and therefore every other placement on the floor, is unchanged. Picked up automatically: logs the note and restores a little Patience. */
const FRIDGE_NOTE_CHANCE=0.2;
function _placeFridgeNote(f){if(!game||!f||!f.rooms||f.rooms.length<2||typeof FRIDGE_NOTES==="undefined"||!FRIDGE_NOTES.length)return;if(isVendorFloor(game.depth)||game.depth%10===0)return;
 const r=mulberry32(((game.seed>>>0)^0x0F21D6E5)+game.depth*7919+(game.ascent?101:0));if(r()>=FRIDGE_NOTE_CHANCE+0.1*m88r("d2")/* MOB-88 */)return;
 const idx=Math.floor(r()*FRIDGE_NOTES.length),rm=f.rooms[1+Math.floor(r()*(f.rooms.length-1))];if(!rm)return;
 const busy=(x,y)=>onStairs(x,y)||(x===game.px&&y===game.py)||game.loot.some(l=>l.x===x&&l.y===y)||game.enemies.some(e=>e.x===x&&e.y===y)||(game.traps||[]).some(t=>t.x===x&&t.y===y)||(game.vendor&&game.vendor.x===x&&game.vendor.y===y)||(game.ally&&game.ally.x===x&&game.ally.y===y)||!!doorAt(x,y)||_m125At(x,y);
 const cand=[];for(let y=rm.y;y<rm.y+rm.h;y++)for(let x=rm.x;x<rm.x+rm.w;x++){if(f.grid[y]&&f.grid[y][x]===0&&!busy(x,y))cand.push({x,y});}if(!cand.length)return;
 const c=cand[Math.floor(r()*cand.length)];game.loot.push({x:c.x,y:c.y,item:{kind:"note",name:"Fridge Drawing",note:idx}});}
function readFridgeNote(it){const n=(typeof FRIDGE_NOTES!=="undefined"&&FRIDGE_NOTES.length)?FRIDGE_NOTES[(it&&it.note|0)%FRIDGE_NOTES.length]:null;if(!n)return;
 log("A FRIDGE DRAWING, held on with a magnet shaped like a pineapple: "+n.pic,"gold");log("\u201C"+n.text+"\u201D \u2014 "+n.from,"blu");
 const h=Math.min(3,game.maxhp-game.hp);if(h>0){game.hp+=h;log("He stands a little taller. +"+h+" HP.","grn");}else log("He was already fine. He is now finer.","grn");game.notesFound=(game.notesFound||0)+1;mugEv("note");m88Star();/* MOB-88 */}
/* MOB-30 (KBP 2026-11-10): comedy-break encounters (COMEDY_ENCOUNTERS in js/data.js). No game effect and no turn cost. How often they appear is
   rolled once per run from the run seed (1 floor in 10 to 1 in 3). The per-floor roll and the pick use their own mulberry32 streams, so floor
   generation, seeded runs and Daily runs are unchanged. Never on boss floors, never with a creature in view, at most one per floor, no repeats in a
   run; shown 4-15 turns after arriving, once Dad has stopped walking and no other card is open. Saved: comedyFloors, comedyShown (missing = none). */
var COMEDY_RATE_MIN=0.2,COMEDY_RATE_MAX=0.4;/* MOB-125: 1 floor in 5 to 2 in 5 (was 1 in 10 to 1 in 3), because some strange objects will be walked past */
function comedyRate(){if(!game)return 0;return Math.min(0.5,COMEDY_RATE_MIN+mulberry32(((game.seed>>>0)^0x7A11C0DE)>>>0)()*(COMEDY_RATE_MAX-COMEDY_RATE_MIN)+0.05*m88r("d1")/* MOB-88 */);}
function _comedyKey(){return (game.ascent?"a":"")+game.depth;}
function comedyPlan(){if(!game||typeof COMEDY_ENCOUNTERS==="undefined"||game.depth%10===0)return null;
 const r=mulberry32((((game.seed>>>0)^0x0C0FFEE5)+game.depth*15485863+(game.ascent?7:0))>>>0);if(r()>=comedyRate())return null;return {at:4+Math.floor(r()*12),pick:r()};}
function comedyTick(){if(!game||mode!==State.PLAY)return false;game.floorTurns=(game.floorTurns|0)+1;return _m125Sight();}
/* MOB-125 (KBP 2026-12-04; draft approved with its defaults 2026-12-08): the timed comedy pop-up above is gone. A floor that rolls a comedy break
   (comedyPlan, own seeded stream; now 1 floor in 5 to 2 in 5, rolled per run; never boss floors or the floor-1 tutorial) gets one strange object
   from M125_OBJECTS (js/data.js): the line is picked from the biome's unseen lines as before, then the object that owns it is placed. SCAN objects
   open their card when Dad scans with the object in range and in view (the scan takes its turn, the card none); BUMP objects when he walks into
   it (no turn). The card counts for the comedy mug. Used: it vanishes with a puff and the floor goes into comedyFloors. The spot comes from the
   run seed and the floor layout (own mulberry32 stream), in a room other than the arrival room, never on a room centre or next to stairs or doors, with
   open floor all around (it can never block a corridor). The floor cache keeps it (cache.odd); "odd:seen" in comedyShown marks that the
   first-sighting line was logged. No new save field or localStorage key; floors an old save already used get none. */
function _m125At(x,y){const o=game&&game.oddity;return !!(o&&o.x===x&&o.y===y);}
function _m125Def(){const o=game&&game.oddity;if(o&&o.vb)return typeof M129_BB!=="undefined"?M129_BB:null;/* MOB-129: the Vitality Billboard */return o&&typeof M125_OBJECTS!=="undefined"?M125_OBJECTS[o.o]||null:null;}
function _m125Place(f){if(!game)return;game.oddity=null;if(!f||!f.rooms||f.rooms.length<2||typeof M125_OBJECTS==="undefined"||typeof COMEDY_ENCOUNTERS==="undefined")return;
 if(game.depth%10===0)return;if(game.depth===1&&!game.ascent){try{if(typeof _m45Load==="function"&&!_m45Load().done)return;}catch(e){}}
 if(!game.comedyFloors)game.comedyFloors=[];if(!game.comedyShown)game.comedyShown=[];if(game.comedyFloors.indexOf(_comedyKey())>=0)return;
 const p=comedyPlan();if(!p)return;const vb=m129BbPick();/* MOB-129: 1 in 4 of these floors from Floor 11 get the Vitality Billboard instead (own stream; the biome's line stays for later) */const bid=keyBiomeFor(game.depth),b=COMEDY_ENCOUNTERS[bid];if(vb<0&&(!b||!b.lines))return;
 const left=[];if(vb<0)for(let i=0;i<b.lines.length;i++)if(game.comedyShown.indexOf(bid+":"+i)<0)left.push(i);if(vb<0&&!left.length)return;
 const li=vb>=0?vb:left[Math.min(left.length-1,Math.floor(p.pick*left.length))],oi=vb>=0?-1:M125_OBJECTS.findIndex(o=>o.biome===bid&&o.lines.indexOf(li)>=0);if(vb<0&&oi<0)return;if(vb<0&&M125_OBJECTS[oi].id==="thermostat"&&thPlanned())return;/* MOB-142: the Hallway Thermostat never shares a floor with a real panel */
 const gr=f.grid,near=(x,y,a)=>!!a&&Math.abs(x-a.x)<=1&&Math.abs(y-a.y)<=1;let vri=-1;
 {const ld=(game.doors||[]).find(d=>d.locked);if(ld&&ld.ri>=0)vri=ld.ri;const hs=(game.secrets||[]).find(z=>z.hiddenLock);if(hs&&hs.ri>=0)vri=hs.ri;}
 const startRi=game.ascent?f.rooms.length-1:0,cand=[];
 for(let ri=0;ri<f.rooms.length;ri++){if(ri===startRi||ri===vri)continue;const rm=f.rooms[ri];
  for(let y=rm.y;y<rm.y+rm.h;y++)for(let x=rm.x;x<rm.x+rm.w;x++){let ok=true;
   for(let dy=-1;dy<=1&&ok;dy++)for(let dx=-1;dx<=1;dx++)if(!gr[y+dy]||gr[y+dy][x+dx]!==0){ok=false;break;}if(!ok)continue;
   if(f.rooms.some(r2=>r2.cx===x&&r2.cy===y))continue;if(near(x,y,game.stairs)||near(x,y,game.stairsUp)||near(x,y,game.vendor))continue;
   if((game.doors||[]).some(d=>Math.abs(d.x-x)<=2&&Math.abs(d.y-y)<=2))continue;if((game.traps||[]).some(t=>t.x===x&&t.y===y))continue;cand.push({x,y});}}/* fountains and coolers stand on room centres, already left out */
 if(!cand.length)return;const r=mulberry32((((game.seed>>>0)^0x0DD17E55)+game.depth*104651+(game.ascent?13:0))>>>0),c=cand[Math.floor(r()*cand.length)];
 game.oddity={x:c.x,y:c.y,o:oi,line:li,bid:bid};if(vb>=0){game.oddity.vb=1;M129_STATS.bb++;}/* MOB-129 */_m125Clear();}
/* anything standing on the spot steps aside (fixed order); Dad on it (an old save) means no object this time */
function _m125Clear(){const o=game&&game.oddity;if(!o||!game.floor)return;if(game.px===o.x&&game.py===o.y){game.oddity=null;return;}const gr=game.floor.grid;
 const free=(x,y)=>gr[y]&&gr[y][x]===0&&!(x===o.x&&y===o.y)&&!(x===game.px&&y===game.py)&&!onStairs(x,y)&&!doorAt(x,y)&&!game.enemies.some(e=>e.x===x&&e.y===y)&&!game.loot.some(l=>l.x===x&&l.y===y);
 const spot=()=>{for(const[dx,dy]of[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]])if(free(o.x+dx,o.y+dy))return {x:o.x+dx,y:o.y+dy};return null;};
 for(const l of game.loot)if(l.x===o.x&&l.y===o.y){const s=spot()||{x:o.x+1,y:o.y};l.x=s.x;l.y=s.y;}
 for(const e of game.enemies)if(e.x===o.x&&e.y===o.y){const s=spot();if(s){e.x=s.x;e.y=s.y;}}
 if(game.ally&&!game.ally.following&&game.ally.x===o.x&&game.ally.y===o.y){const s=spot();if(s){game.ally.x=s.x;game.ally.y=s.y;}}
 if(game._fetchHold&&game._fetchHold.depth===game.depth&&game._fetchHold.x===o.x&&game._fetchHold.y===o.y){const s=spot();if(s){game._fetchHold.x=s.x;game._fetchHold.y=s.y;}}}
function _m125Restore(cache,f){if(cache&&Object.prototype.hasOwnProperty.call(cache,"odd")){game.oddity=cache.odd?Object.assign({},cache.odd):null;if(game.oddity&&(game.comedyFloors||[]).indexOf(_comedyKey())>=0)game.oddity=null;_m125Clear();}else _m125Place(f);}
function _m125Sight(){const o=game&&game.oddity;if(!o||!game.vis||!game.vis[o.y]||!game.vis[o.y][o.x]||typeof M125_FIRST==="undefined")return false;if(!game.comedyShown)game.comedyShown=[];
 if(game.comedyShown.indexOf("odd:seen")>=0)return false;game.comedyShown.push("odd:seen");log(M125_FIRST,"gold");return true;}
function _m125Open(){const o=game&&game.oddity,d=_m125Def();if(o&&o.vb)return m129BbOpen();/* MOB-129 */if(!o||!d||typeof COMEDY_ENCOUNTERS==="undefined")return false;const b=COMEDY_ENCOUNTERS[o.bid];if(!b||!b.lines[o.line])return false;
 if(!game.comedyFloors)game.comedyFloors=[];if(!game.comedyShown)game.comedyShown=[];const k=_comedyKey();if(game.comedyFloors.indexOf(k)<0)game.comedyFloors.push(k);
 if(game.comedyShown.indexOf(o.bid+":"+o.line)<0)game.comedyShown.push(o.bid+":"+o.line);mugEv("comedy");/* MOB-116 S27 */
 addFX({kind:"blast",cells:[{x:o.x,y:o.y}],t:0,life:10,color:"#e8e0c8"});addFX({kind:"ring",cx:o.x,cy:o.y,r:1,t:0,life:12});game.oddity=null;
 if(typeof openMenu==="function")openMenu('<span class="l-gold">'+b.name+' &middot; A BRIEF INTERLUDE</span><br>'+b.lines[o.line],[{label:"Carry on.",fn:function(){}}]);
 m88Star();/* MOB-88 */if(typeof saveRun==="function")saveRun();if(typeof syncUI==="function")syncUI();return true;}
function _m125Bump(){const d=_m125Def();if(!d)return;if(d.how==="bump")_m125Open();else{log(M125_BUMP_SCAN,"dim");if(typeof syncUI==="function")syncUI();}}
/* called by scanArea before its endTurn: 1 when the floor's SCAN object is in range and in view (its card opens after the turn); a BUMP object in range gets its hint line */
function _m125ScanHit(rc,full){const o=game&&game.oddity,d=_m125Def();if(!o||!d||!game.vis[o.y]||!game.vis[o.y][o.x])return 0;const dx=o.x-game.px,dy=o.y-game.py;if(!(full||dx*dx+dy*dy<=rc*rc))return 0;
 if(d.how==="scan")return 1;log(M125_SCAN_BUMP,"dim",true);return 0;}

/* MOB-127 (KBP 2026-12-05/06): supplement-ad parody for Dads over 40.
   Method 1: Gas Station Vitality Capsules (CONSUMABLES vitality_caps; vendor only, a suspicious discount): 45% Proprietary Vigor (+2 STR for 10 turns,
   then The Crash: -2 ATK, -1 DEF for 8 turns), 30% nothing ("Results not typical."), 25% one side effect from M127_SIDEFX.
   Method 4: the over-40 Spam Folder. Level 40 cannot be reached (about level 22 even with every creature killed), so the notice comes the first time
   Dad stands on floor 41 or deeper ("over 40"). From then on each level-up has an M127_SPAM_CHANCE chance to put the Spam Folder status on him; the
   card opens at the next quiet moment (no card or sheet open, no creature in view) and dismissing it costs a turn. One card in M127_KID_EVERY is a
   text from his kid instead (free, +2 Patience). game.m127 {n41} is saved (old saves read it as {}). Text stays PG-13. */
function m127Capsule(){log("You swallow a Gas Station Vitality Capsule. It is the size of a AA battery. It tastes like a gas station.","dim");const r=Math.random();
 if(r<0.45){delete game.statuses.crash;applyStatus("vigor",10);log("PROPRIETARY VIGOR: +2 STR for 10 turns. He feels twenty-five. His knees have not been informed.","grn");return "vigor";}
 if(r<0.75){log("Nothing happens. Results not typical.","dim");return "none";}
 const s=M127_SIDEFX[Math.floor(Math.random()*M127_SIDEFX.length)];if(applyStatus(s.id,s.t)!==false)log("SIDE EFFECTS MAY INCLUDE: "+STATUSES[s.id].name+". "+s.line,"red");return "side";}
function m127Crash(){applyStatus("crash",8);log("THE CRASH. The proprietary blend has left the building. It took his motivation with it. -2 ATK and -1 DEF for 8 turns.","red");}
function m127LevelSpam(){if(!game||!game.m127||!game.m127.n41||hasStatus("spam"))return false;if(Math.random()>=M127_SPAM_CHANCE)return false;applyStatus("spam",9999);log("Your phone buzzes. Something has landed in your Spam Folder. It will wait. It is very patient.","dim");return true;}
function _m127Quiet(){if(pendingMenu||pendingConfirm||aiming||placing||ovInstr||ovInv||ovDad||ovBest||ovMap||ovCodex||ovGrave||shopOpen||(game.clickPath&&game.clickPath.length))return false;
 return !game.enemies.some(e=>e&&e.hp>0&&!e.isDog&&game.vis&&game.vis[e.y]&&game.vis[e.y][e.x]);}
function m127Tick(){if(!game||mode!==State.PLAY||typeof openMenu!=="function")return false;if(!game.m127||typeof game.m127!=="object")game.m127={};
 const due41=!game.m127.n41&&game.depth>=41,dueSpam=hasStatus("spam");if(!due41&&!dueSpam)return false;if(!_m127Quiet())return false;
 if(due41){game.m127.n41=true;openMenu('<span class="l-gold">FLOOR '+game.depth+' &middot; OVER 40</span><br>His phone buzzes. Then buzzes again. Then does not stop.<br>&quot;FLOOR '+game.depth+' REACHED. You are now over 40. Your inbox has noticed.&quot;<br><span class="dim">From here on, a level-up may land something in his Spam Folder. Dismissing an ad costs a turn.</span>',[{label:"Silence the phone.",fn:function(){log("He silences the phone. It vibrates once more, out of spite.","dim");}}]);return true;}
 game.m127.cards=(game.m127.cards|0)+1;
 if(game.m127.cards%M127_KID_EVERY===0){delete game.statuses.spam;const t=M127_KID[Math.floor(game.m127.cards/M127_KID_EVERY-1)%M127_KID.length];
  openMenu('<span class="l-gold">NEW TEXT &middot; NOT SPAM</span><br><b>From:</b> Your Kid<br>&quot;'+t+'&quot;',[{label:"Reply: love you too.",fn:function(){game.moxie=Math.min(game.maxmoxie,game.moxie+2);log("He types it with one thumb. It takes a while. +2 Patience. Worth every second.","grn");syncUI();}}]);return true;}
 const a=M127_SPAM[(game.m127.cards-1-Math.floor((game.m127.cards-1)/M127_KID_EVERY))%M127_SPAM.length];
 const dismiss=function(){if(!hasStatus("spam"))return;delete game.statuses.spam;log("Ad dismissed. One turn of his life, gone. The sender has been notified that he opened it.","dim");if(mode===State.PLAY)endTurn();};
 openMenu('<span class="l-gold">SPAM FOLDER &middot; 1 NEW MESSAGE</span><br><b>From:</b> '+a.from+'<br><b>Subject:</b> '+a.subj+'<br>'+a.body,[{label:"Dismiss (costs a turn)",fn:dismiss}]);if(pendingMenu)pendingMenu.onCancel=dismiss;return true;}
/* MOB-74 (KBP 2026-11-20; draft approved 2026-11-27): some creatures stop and ask Dad a question (TALKERS in js/data.js).
   About 1 in 5 of each talking species asks, rolled when the floor is built from its own mulberry32 stream (floor RNG and Seeded/Daily floors
   unchanged). It asks once, at the end of Dad's turn, when it first stands within 3 tiles in view and no other card is open; never while the
   floor-1 tutorial runs and never with a boss in view; bosses, key holders, quest elites and the dog never talk. The one right answer calms it
   (it wanders off for the rest of the floor, never attacks, Dad gets half its XP; hitting it upsets it); any other answer, or closing the card,
   upsets it (+2 ATK for the floor, it charges from any distance). Fields on the enemy: talk (1 asks, 2 has asked, 0/missing never) and mood
   ("calm"/"upset"); kept in the floor cache, so old sda_save_v4 saves load and their creatures simply never ask. The card is openAsk() in js/ui.js. */
var M74_RATE=0.2,M74_RANGE=3,M74_UPSET_ATK=2,M74_STATS={ask:0,calm:0,upset:0};
function m74Norm(s){return String(s==null?"":s).toLowerCase().replace(/[^a-z0-9]/g,"");}
function _m74Assign(){if(!game||!game.enemies||typeof TALKERS==="undefined")return;const r=mulberry32(((game.seed>>>0)^0x74A5C0DE)+game.depth*7919+(game.ascent?101:0));
 for(const e of game.enemies){const u=r();if(e.talk!==undefined)continue;e.talk=(!e.isBoss&&!e.isDog&&!e.keyHolder&&!e.isQuestElite&&e.def&&TALKERS[e.def.id]&&u<M74_RATE+0.1*m88r("d3")/* MOB-88 */)?1:0;}}
function m74TypedOk(T,v){const n=m74Norm(v);if(!n)return false;if(T.party){const k=(game.ally&&game.ally.following)?2:1;return (k===1?["1","one","justme","me"]:["2","two"]).indexOf(n)>=0;}return (T.ok||[]).some(a=>m74Norm(a)===n);}
function _m74Live(e){return !!(game&&game.enemies&&game.enemies.includes(e)&&e.hp>0&&mode===State.PLAY);}
function m74Calm(e,T){if(!_m74Live(e))return;e.mood="calm";M74_STATS.calm++;log(T.calm,"gold");
 if(T.pay&&(game.gold|0)>=T.pay){game.gold-=T.pay;log("-"+T.pay+" moolah. Somebody had to.","gold");}
 const xp=Math.floor((e.def.xp||0)/2);log(e.def.name+" stands down for this floor."+(xp>0?" +"+xp+" XP.":""),"gold");if(xp>0)gainXP(xp);syncUI();}
function m74Upset(e,T,line,opt){if(!_m74Live(e)||e.mood==="upset")return;e.mood="upset";M74_STATS.upset++;e.scaledAtk=(e.scaledAtk||e.def.atk)+M74_UPSET_ATK;
 log(line||T.up||"It did not like that.","red");log(e.def.name+" is upset. +"+M74_UPSET_ATK+" ATK for this floor, and it is coming for you.","red");
 if(opt&&opt.spawn){let sp=null;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){if(canMoveEnemy(e,e.x+dx,e.y+dy)&&!onStairs(e.x+dx,e.y+dy)){sp={x:e.x+dx,y:e.y+dy};break;}}
  if(sp){const n=mkEnemy(e.def,sp.x,sp.y,false);n.talk=0;game.enemies.push(n);log("It calls a friend. Another "+e.def.name.replace(/^The /,"")+" arrives, also unread.","red");}}
 syncUI();}
function m74Ask(e){const T=TALKERS[e.def.id];if(!T)return false;e.talk=2;M74_STATS.ask++;discover(e.def,game.depth);game.clickPath=[];game.clickDoor=null;
 const hush=()=>m74Upset(e,T,TALK_SILENCE,null);let opts,yn=null;
 if(T.type==="typed"){opts=[{label:"Answer",fn:function(){m88Star();/* MOB-88 */const v=(typeof m74Value==="function")?m74Value():"";if(m74TypedOk(T,v))m74Calm(e,T);else m74Upset(e,T,null,null);}}];}
 else{let L=T.opts.slice();if(T.type==="mc"){for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=L[i];L[i]=L[j];L[j]=t;}}
  opts=L.map(o=>({label:o.t,fn:function(){m88Star();/* MOB-88 */if(o.ok)m74Calm(e,T);else m74Upset(e,T,o.up||null,o);}}));if(T.type==="yn")yn={y:0,n:1};}
 openAsk({who:e.def.name,q:T.q,type:T.type,options:opts,onCancel:hush,yn:yn});if(typeof m150Talk==="function")m150Talk(e,true);/* MOB-150 */return true;}
function m74Tick(){if(!game||mode!==State.PLAY||game.hp<=0||typeof TALKERS==="undefined"||typeof openAsk!=="function")return false;
 if(pendingMenu||pendingConfirm||aiming||placing||ovInstr||ovInv||ovDad||ovBest||ovMap||ovCodex||ovGrave||shopOpen)return false;
 if(game.depth===1&&typeof m45Active==="function"&&m45Active())return false;
 const vis=e=>!!(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x]);if(game.enemies.some(e=>e.isBoss&&e.hp>0&&vis(e)))return false;
 let best=null,bd=99;for(const e of game.enemies){if(e.talk!==1||e.mood||e.hp<=0||!vis(e)||m124Busy(e)/* MOB-124 */)continue;const d=Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py));if(d<=M74_RANGE&&d<bd){bd=d;best=e;}}
 return best?m74Ask(best):false;}
/* a calm creature drifts about at random (half its turns) and never attacks */
function _m74Wander(e){if(e.stun>0){e.stun--;return;}if(e.root>0){e.root--;return;}if(Math.random()<0.5)return;const D=[[0,-1],[1,0],[0,1],[-1,0]],d=D[Math.floor(Math.random()*4)];if(canMoveEnemy(e,e.x+d[0],e.y+d[1])){e.x+=d[0];e.y+=d[1];}}
/* MOB-13 safety net: anything that ends up on a wall tile (or off the map) is moved to the nearest open floor tile. Consumes no RNG, so seeded floors are unchanged. */
function _openFloorNear(x,y,taken){const gr=game.floor.grid;for(let r=1;r<Math.max(MAP_W,MAP_H);r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H)continue;if(gr[ny][nx]!==0)continue;if(doorAt(nx,ny))continue;if(onStairs(nx,ny))continue;if(taken&&taken(nx,ny))continue;return {x:nx,y:ny};}}return null;}
/* MOB-21: the floor key goes in a room away from both stairs and from the locked door (was always one tile from the arrival stairs). Own hash RNG, so the floor's other placements are unchanged. */
function _keySpot(f){const R=f.rooms,ld=game.doors.find(d=>d.locked)||(game.secrets||[]).find(z=>z.hiddenLock);const vri=ld?ld.ri:-1;const ch=(x1,y1,x2,y2)=>Math.max(Math.abs(x1-x2),Math.abs(y1-y2));const st=[game.stairs,game.stairsUp,{x:game.px,y:game.py},{x:R[0].cx,y:R[0].cy}].filter(Boolean);
 const score=r=>{let m=99;for(const p of st)m=Math.min(m,ch(r.cx,r.cy,p.x,p.y));if(ld)m=Math.min(m,ch(r.cx,r.cy,ld.x,ld.y));return m;};
 const cand=[];for(let i=1;i<R.length-1;i++)if(i!==vri)cand.push(R[i]);
 if(!cand.length){const r=R[0];let kx=r.cx,ky=r.cy+1<r.y+r.h?r.cy+1:r.cy;if(onStairs(kx,ky)){ky=r.cy-1>=r.y?r.cy-1:r.cy;if(onStairs(kx,ky))kx=r.cx+1<r.x+r.w?r.cx+1:r.cx;}return {x:kx,y:ky};}
 let far=cand.filter(r=>score(r)>=8);if(!far.length){const best=Math.max(...cand.map(score));far=cand.filter(r=>score(r)===best);}
 const h=mulberry32((game.seed|0)+game.depth*104729+17)();const r=far[Math.floor(h*far.length)];
 const ok=(x,y)=>f.grid[y]&&f.grid[y][x]===0&&!onStairs(x,y)&&!doorAt(x,y)&&!game.loot.some(l=>l.x===x&&l.y===y);
 for(let rad=0;rad<4;rad++)for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==rad)continue;const x=r.cx+dx,y=r.cy+dy;if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h&&ok(x,y))return {x,y};}
 return {x:r.cx,y:r.cy};}
/* MOB-22: on about 2 in 5 floors with a locked door (not merchant floors) the key is carried by the biome's key holder
   (KEY_HOLDERS in data.js): one of the biome's own creatures, named, with double HP and XP and 1.3x attack, standing where the
   key would have been. Own hash RNG, so the floor's other placements are unchanged. keyHolderSweep() (start and end of
   endTurn) drops the key where the holder was last seen once it is gone by any means. game._kh is transient (reset by
   buildFloor), so a floor left and revisited, or a Continue, finds its holder again by uid. */
function _keyHolderSpawn(f,kp,vend){if(vend||typeof KEY_HOLDERS==="undefined")return null;const h=mulberry32(hashSeed("SDA_KEYHOLDER_"+(game.seed|0)+"_"+game.depth+(game.ascent?"_A":"")))();if(h>=0.4)return null;
 const b=KEY_HOLDERS[pickBiomeName(game.depth)];const base=b&&CREATURES.find(c=>c.id===b.base);if(!base)return null;
 let x=kp.x,y=kp.y;const busy=(xx,yy)=>!(f.grid[yy]&&f.grid[yy][xx]===0)||onStairs(xx,yy)||doorAt(xx,yy)||(xx===game.px&&yy===game.py)||game.enemies.some(e=>e.x===xx&&e.y===yy)||(game.vendor&&game.vendor.x===xx&&game.vendor.y===yy);
 if(busy(x,y)){let p=null;for(let rad=1;rad<4&&!p;rad++)for(let dy=-rad;dy<=rad&&!p;dy++)for(let dx=-rad;dx<=rad&&!p;dx++)if(!busy(x+dx,y+dy))p={x:x+dx,y:y+dy};if(!p)return null;x=p.x;y=p.y;}
 const def=Object.assign({},base,{name:b.name,flavor:b.flavor,defeatMsg:b.defeatMsg,xp:base.xp*2,gold:(base.gold||0)*2+5});const e=mkEnemy(def,x,y,false);e.hp=Math.round(e.hp*2);e.maxhp=e.hp;e.scaledAtk=Math.round((e.scaledAtk||base.atk)*1.3);e.keyHolder=true;game.enemies.push(e);game._kh={uid:e.uid,floor:game.depth,x,y};return b;}
function pickBiomeName(d){return d<=10?"The House":d<=20?"Lowe & Behold":d<=30?"The Park":d<=40?"Vastco":d<=50?"Soccer Complex":d<=60?"The School":d<=70?"The Family Restaurant":d<=80?"IDKEA":d<=90?"The Neighborhood":"The HOA Dominion";}
function keyHolderSweep(){if(!game||!game.enemies)return;let k=game._kh;if(k&&k.floor!==game.depth)k=game._kh=null;
 if(!k){const e=game.enemies.find(z=>z.keyHolder&&!z.keyDropped&&z.hp>0);if(e)game._kh={uid:e.uid,floor:game.depth,x:e.x,y:e.y};return;}
 const e=game.enemies.find(z=>z.uid===k.uid);if(e&&e.hp>0){k.x=e.x;k.y=e.y;return;}
 if(e)e.keyDropped=true;game._kh=null;let x=k.x,y=k.y;if(!(game.floor.grid[y]&&game.floor.grid[y][x]!==1)){const p=_openFloorNear(x,y);if(p){x=p.x;y=p.y;}}
 game.loot.push({x,y,item:mkKey(game.depth)});log("The key hits the floor with the small, bright sound of a problem changing hands.","gold");}
/* MOB-20: an unrecruited companion waits in a proper room: not the start, stairs, locked or flooded room, at least 5x5, on a tile with open floor all around. Falls back to the old spot. No RNG. */
function _allyRoom(f){const R=f.rooms,ld=game.doors.find(d=>d.locked)||(game.secrets||[]).find(z=>z.hiddenLock);const vri=ld?ld.ri:-1;const gr=f.grid;
 const open9=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!gr[y+b]||gr[y+b][x+a]!==0)return false;}return !doorAt(x,y)&&!onStairs(x,y)&&!(x===game.px&&y===game.py)&&!(game.vendor&&game.vendor.x===x&&game.vendor.y===y);};
 const good=[];for(let i=1;i<R.length-1;i++){const r=R[i];if(i===vri||r.w<5||r.h<5)continue;if(open9(r.cx,r.cy))good.push(r);}
 if(good.length)return good[0];for(let i=1;i<R.length-1;i++){if(i!==vri&&open9(R[i].cx,R[i].cy))return R[i];}return null;}
function _settlePlacements(){if(!game||!game.floor)return;const gr=game.floor.grid;const bad=(x,y)=>!(gr[y]&&gr[y][x]!==undefined)||gr[y][x]===1;
 if(bad(game.px,game.py)){const p=_openFloorNear(game.px,game.py);if(p){game.px=p.x;game.py=p.y;}}
 const occ=(x,y)=>(x===game.px&&y===game.py)||game.enemies.some(e=>e.x===x&&e.y===y);
 for(const e of game.enemies){if(bad(e.x,e.y)){const p=_openFloorNear(e.x,e.y,occ);if(p){e.x=p.x;e.y=p.y;}}if(typeof e.hx!=="number"){e.hx=e.x;e.hy=e.y;}/* MOB-123: home tile (no RNG) */m124Roll(e);/* MOB-124 */}
 for(const l of game.loot){if(bad(l.x,l.y)){const p=_openFloorNear(l.x,l.y);if(p){l.x=p.x;l.y=p.y;}}}
 if(game.ally){if(game.ally.following){game.ally.x=game.px;game.ally.y=game.py;}else if(bad(game.ally.x,game.ally.y)){const p=_openFloorNear(game.ally.x,game.ally.y,occ);if(p){game.ally.x=p.x;game.ally.y=p.y;}}}}
function pickCreature(depth,rng){const bio=depth<=10?"The House":depth<=20?"Lowe & Behold":depth<=30?"The Park":depth<=40?"Vastco":depth<=50?"Soccer Complex":depth<=60?"The School":depth<=70?"The Family Restaurant":depth<=80?"IDKEA":depth<=90?"The Neighborhood":"The HOA Dominion";const pool=CREATURES.filter(c=>c.biome===bio);const src=pool.length?pool:CREATURES;/* MOB-99: weighted by rarity (CREATURE_RARITY_W in js/data.js); still one draw, so seeded floors use the same random calls */const W=(typeof CREATURE_RARITY_W!=="undefined")?CREATURE_RARITY_W:null;const u=rng();if(!W)return src[Math.floor(u*src.length)];let tot=0;for(const c of src)tot+=(W[c.rarity]||W.common);let a=u*tot;for(const c of src){a-=(W[c.rarity]||W.common);if(a<0)return c;}return src[src.length-1];}
/* MOB-99: a Very Rare creature always leaves one item when Dad finishes it (once per creature) */
function m99Drop(e){if(!e||!e.def||e.def.rarity!=="veryrare"||e.m99Drop)return false;e.m99Drop=true;const dr=pickLoot(Math.random,game.depth);game.loot.push({x:e.x,y:e.y,item:dr});log(e.def.name+" leaves something behind: "+dr.name+". Rare things keep rare company.","gold");return true;}
/* MOB-99: the first Very Rare creature Dad sees on a floor gets one log line (in memory; a Continue may say it once more) */
function m99SightTick(){try{if(!game||!game.enemies||!game.vis||typeof M99_SIGHT_LINE==="undefined")return false;const k=(game.seed>>>0)+":"+_comedyKey();if(game._m99Sight===k)return false;for(const e of game.enemies){if(e.def&&e.def.rarity==="veryrare"&&!e.isBoss&&game.vis[e.y]&&game.vis[e.y][e.x]){game._m99Sight=k;log(M99_SIGHT_LINE,"gold");return true;}}}catch(err){}return false;}
function mkEnemy(t,x,y,boss){const _d=(typeof game!=="undefined"&&game&&game.diff&&!boss)?game.diff:null;let _hp=_d?Math.max(1,Math.round(t.hp*_d.hpMul)):t.hp;let _atk=_d?Math.max(1,Math.round(t.atk*_d.atkMul)):t.atk;if(typeof game!=="undefined"&&game&&game.ascent){_hp=Math.max(1,Math.round(_hp*1.5));_atk=Math.max(1,Math.round(_atk*1.3));}if(!boss){const _k=m117Kind(t);if(_k!=="normal"&&typeof M117_HP_MUL!=="undefined")_hp=Math.max(1,Math.round(_hp*(M117_HP_MUL[_k]||1)));}/* MOB-117 */return {def:t,x,y,hp:_hp,maxhp:_hp,scaledAtk:_atk,isBoss:!!boss,shownHP:false,uid:uid(),stun:0,root:0,blind:0};}
/* MOB-16: floor loot favors weaker gear early. Each template is ranked by strength within its list (0 = weakest,
   1 = strongest); its weight is (1 - rank*(1-d))^3 with d = how deep the floor is (0 on floor 1, 1 on floor 100),
   never below LOOT_TIER_MIN. Floor 1: the strongest pieces are very rare; floor 100: every piece is about even.
   Still one random draw per pick, so seeded and Daily floors stay repeatable. Vendor stock is unchanged. */
var LOOT_TIER_EXP=3,LOOT_TIER_MIN=0.02,_gearRankCache={};
/* MOB-100: a template's dropTier (common | uncommon | rare | veryrare; missing = common) multiplies its depth weight, so a very rare piece stays very rare on every floor. Same single draw per pick. */
var DROP_TIER_MUL={common:1,uncommon:0.5,rare:0.2,veryrare:0.06};function dropTierMul(t){return (t&&DROP_TIER_MUL[t.dropTier])||1;}
function gearScore(t,kind){return kind==="weapon"?(t.atk||0)+(t.reqLevel||0)*0.5:(t.def||0)+(t.atk||0)+(t.per||0)+(t.wis||0)+(t.cap||0)*0.5;}
function _gearRanks(list,kind){const c=_gearRankCache[kind];if(c&&c.list===list&&c.n===list.length)return c.r;const sc=list.map(t=>gearScore(t,kind));
 const r=sc.map(s=>{let lo=0,eq=0;for(const o of sc){if(o<s)lo++;else if(o===s)eq++;}return list.length>1?(lo+(eq-1)/2)/(list.length-1):0;});_gearRankCache[kind]={list:list,n:list.length,r:r};return r;}
function gearWeights(list,kind,depth){const r=_gearRanks(list,kind),d=Math.max(0,Math.min(1,((depth|0)-1)/Math.max(1,MAXDEPTH-1)));return r.map((x,i)=>Math.max(LOOT_TIER_MIN,Math.pow(1-x*(1-d),LOOT_TIER_EXP))*dropTierMul(list[i]));}
function pickGearTpl(list,kind,depth,u){const w=gearWeights(list,kind,depth);let tot=0;for(const v of w)tot+=v;let a=u*tot;for(let i=0;i<list.length;i++){a-=w[i];if(a<0)return list[i];}return list[list.length-1];}
function pickLoot(rng,depth){const r=rng();
 if(r<0.22){return mkGear(pickGearTpl(WEAPONS,"weapon",depth,rng()),"weapon",rng,false);}
 if(r<0.46){return mkGear(pickGearTpl(ARMORS,"armor",depth,rng()),"armor",rng,false);}
 if(r<0.56){return mkGear(pickGearTpl(CHARMS,"charm",depth,rng()),"charm",rng,false);}
 if(r<0.78){const _cp=CONSUMABLES.filter(c=>!c.vendorOnly);/* MOB-127: vendor-only items stay out of loot (same pool, same seeded picks) */return mkConsumable(_cp[Math.floor(rng()*_cp.length)].id);}
 if(r<0.88){const _op=m82ObjPool(depth);return mkObject(_op[Math.floor(rng()*_op.length)].id);}/* MOB-82: floor-gated objects */
 if(r<0.93){return mkProtip(PROTIPS[Math.floor(rng()*PROTIPS.length)].id);}
 return {kind:"gold",amount:5+Math.floor(rng()*depth*5),name:"a fistful of Moolah"};}
/* ===== FOV ===== */
function doorAt(x,y){return game.doors.find(d=>d.x===x&&d.y===y);}
function opaque(x,y){if(x<0||y<0||x>=MAP_W||y>=MAP_H)return true;if(game.floor.grid[y][x]===1)return true;const d=doorAt(x,y);return d&&!d.open&&!d.gate;/* MOB-37: a shut gate does not block sight */}
function losClear(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy,x=x0,y=y0;
 while(true){if(x===x1&&y===y1)return true;const e2=2*err;if(e2>-dy){err-=dy;x+=sx;}if(e2<dx){err+=dx;y+=sy;}if(x===x1&&y===y1)return true;if(opaque(x,y))return false;}}
function computeVis(){for(let y=0;y<MAP_H;y++)for(let x=0;x<MAP_W;x++)game.vis[y][x]=false;
 const R=Math.max(4,Math.min(8,4+Math.floor(effPer()/3)));game.vis[game.py][game.px]=true;game.seen[game.py][game.px]=true;
 for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){if(dx*dx+dy*dy>R*R)continue;const x=game.px+dx,y=game.py+dy;if(x<0||y<0||x>=MAP_W||y>=MAP_H)continue;if(losClear(game.px,game.py,x,y)){game.vis[y][x]=true;game.seen[y][x]=true;}}_doorPeek();ledgerNote();}
/* MOB-66: an open door next to Dad (any of the 8 neighbours) always shows the tiles straight through it, so opening a door from
   the side reveals the tile right in front of it on the far side (a corner wall used to block that line of sight). No RNG. */
function _doorPeek(){if(!game||!game.doors||!game.floor)return;const G=game.floor.grid,W=(x,y)=>x<0||y<0||x>=MAP_W||y>=MAP_H||G[y][x]===1;
 for(const d of game.doors){if(!d.open||Math.max(Math.abs(d.x-game.px),Math.abs(d.y-game.py))!==1)continue;let t;
  if(W(d.x-1,d.y)&&W(d.x+1,d.y))t=[[d.x,d.y-1],[d.x,d.y+1]];else if(W(d.x,d.y-1)&&W(d.x,d.y+1))t=[[d.x-1,d.y],[d.x+1,d.y]];else t=[[2*d.x-game.px,2*d.y-game.py]];
  t.push([d.x,d.y]);for(const[x,y]of t){if(W(x,y))continue;game.vis[y][x]=true;game.seen[y][x]=true;}}}
/* MOB-49: FLOOR LEDGER. Records, per floor, the notable things Dad has actually SEEN (in view): water fountain (sips left),
   Cooler of Restoration, merchant, companion, locked door (and whether it is open now), key, boss (beaten or not).
   Kept in game.ledger {depth:{...}} and saved in the run save as the optional field 'ledger' (old sda_save_v4 saves load with {}). No DOM. */
function ledgerNote(){if(!game||!game.vis||!game.depth)return;if(!game.ledger||typeof game.ledger!=="object")game.ledger={};const d=game.depth,L=game.ledger[d]||(game.ledger[d]={v:1}),V=(x,y)=>!!(game.vis[y]&&game.vis[y][x]);
 (game.fountains||[]).forEach(f=>{if(V(f.x,f.y))L.w=Math.max(0,f.charges|0);});
 (game.healFountains||[]).forEach(f=>{if(V(f.x,f.y))L.h=Math.max(0,f.charges|0);});
 if(game.vendor&&game.vendor.def&&V(game.vendor.x,game.vendor.y))L.m=game.vendor.def.name||"A merchant";
 if(game.ally&&typeof ALLIES!=="undefined"){const ad=ALLIES.find(a=>a.id===game.ally.defId);if(ad&&(game.ally.following?(L.a&&L.a.n===ad.name):V(game.ally.x,game.ally.y))){L.a={n:ad.name,j:game.ally.following?1:0};}}
 (game.doors||[]).forEach(dr=>{if(!V(dr.x,dr.y))return;if(dr.locked)L.l=1;});
 if((game.doors||[]).length&&L.l===1&&!(game.doors||[]).some(dr=>dr.locked))L.l=2;
 (game.loot||[]).forEach(o=>{if(o.item&&o.item.kind==="key"&&V(o.x,o.y))L.k=1;});
 (game.enemies||[]).forEach(e=>{if(e.isBoss&&e.def&&V(e.x,e.y)&&!L.b)L.b={n:e.def.name,x:0};});
 if(L.b&&!L.b.x&&!(game.enemies||[]).some(e=>e.isBoss&&e.hp>0))L.b.x=1;}
const LEDGER_BIOMES=["The House","Lowe & Behold","The Park","Vastco","Soccer Complex","The School","The Family Restaurant","IDKEA","The Neighborhood","The HOA Dominion"];
/* ===== inventory ===== */
function stackable(it){return it.kind==="consumable"||it.kind==="object"||it.kind==="key"||it.kind==="protip";}
function maxStack(it){if(it.societyItem)return 9;if(it.placeable)return 5;if(it.throw)return 9;if(it.kind==="consumable")return 5;return Infinity;}
function addItem(it){noteGearSeen(it);/* MOB-07 */if(it.kind==="gold"){game.gold+=it.amount;return true;}if(it.kind==="key"){if(!game.keyring)game.keyring=[];if(it.floor&&game.keyring.some(k=>k.floor===it.floor))return true;game.keyring.push(it);return true;}if(stackable(it)){const ms=maxStack(it);const e=game.inv.find(e=>e.it.kind===it.kind&&e.it.id===it.id&&e.qty<ms);if(e){e.qty++;return true;}}if(game.inv.length>=invCap()){log("Inventory full ("+invCap()+" slots). Drop something.","red");return false;}game.inv.push({it,qty:1});return true;}
function removeEntry(e,n){n=n||1;e.qty-=n;if(e.qty<=0){const i=game.inv.indexOf(e);if(i>=0)game.inv.splice(i,1);}}
/* MOB-98: weapon requirements come from the WEAPONS template (old saves and every drop follow the same rules; mkGear never copied reqLevel, BUG-034).
   reqStat bars are checked against the current stat with gear, minus the weapon being swapped out. */
function _wTpl(it){return (it&&it.kind==="weapon"&&typeof WEAPONS!=="undefined")?(WEAPONS.find(w=>w.id===it.id)||null):null;}
function weaponReqLevel(it){if(!it)return 0;if(it.reqLevel)return it.reqLevel;const t=_wTpl(it);return (t&&t.reqLevel)||0;}
var W_STAT_NAME={str:"STR",per:"PER",wis:"WIS"};
function weaponStatHave(k,it){const cur=game.equip&&game.equip.weapon;const v=k==="str"?game.str+gearSum("str"):k==="per"?effPer():k==="wis"?effWis():(game[k]||0)+gearSum(k);return v-((cur&&cur!==it)?itemStat(cur,k):0);}
function weaponReqStats(it){const t=_wTpl(it);const r=(it&&it.reqStat)||(t&&t.reqStat)||null;return r?Object.keys(r).map(k=>({k,need:r[k],have:weaponStatHave(k,it),label:W_STAT_NAME[k]||k.toUpperCase()})):[];}
function weaponStatReq(it){return weaponReqStats(it).find(q=>q.have<q.need)||null;}
function equip(itOrE,silent,slotPick){const it=itOrE.it?itOrE.it:itOrE;let slot;if(it.kind==="weapon")slot="weapon";else if(it.kind==="armor")slot=it.slot;else if(it.kind==="charm"){
  if(slotPick==="charm1"||slotPick==="charm2")slot=slotPick;
  else if(game.equip.charm1&&game.equip.charm2&&!silent){/* MOB-71: both charm slots full: ask which one to swap out */const _it=it;
   openMenu("Both charm slots are taken. Swap out which charm for the "+it.name+"?",["charm1","charm2"].map((k,n)=>({label:"Charm slot "+(n+1)+": "+game.equip[k].name+(isCursed(game.equip[k])?" (cursed)":""),fn:function(){equip(_it,false,k);if(typeof ovInv!=="undefined"&&ovInv&&typeof buildInv==="function")buildInv();syncUI();}})));return;}
  else slot=!game.equip.charm1?"charm1":(!game.equip.charm2?"charm2":"charm1");}else return;
 {const _rl=weaponReqLevel(it);if(_rl&&game.level<_rl&&!silent){const bonus=(game.cls&&game.cls.id==="tactical"&&_rl>1)?1:0;if(game.level<_rl-bonus){log("Requires Level "+_rl+(bonus?" (Tactical: "+(_rl-bonus)+")":"")+" to wield "+it.name+". (You are Level "+game.level+".)","red");return;}}}
 if(!silent){const _rs=weaponStatReq(it);if(_rs){log("Requires "+_rs.label+" "+_rs.need+". You have "+_rs.have+". "+(/^The /.test(it.name)?it.name:"The "+it.name)+" remains unconvinced.","red");return;}}/* MOB-98 */
 if(isCursed(game.equip[slot])){log("The "+game.equip[slot].name+" refuses to budge — the curse won't let you swap it out. (Remove the curse first.)","red");return;}
 delete it.m153At;/* MOB-153: a floor counts only if the weapon was in hand when Dad arrived */const wasIdd=it.idd;it.idd=true;const old=game.equip[slot];game.equip[slot]=it;const e=game.inv.find(e=>e.it===it);if(e)removeEntry(e,1);if(old)_m71KeepOld(old);if(!silent){const _q=(typeof EQUIP_MSGS!=="undefined"&&EQUIP_MSGS[it.id])?(" "+EQUIP_MSGS[it.id]):"";log("Equipped "+it.name+(it.kind==="charm"?(" ("+(it.wear||"charm")+")"):"")+"."+_q,"grn");}if(!silent&&!wasIdd&&(it.affixes||[]).length)log("As you put it on, you can tell what it is by the way that it is.","blu");}
/* MOB-71: the piece taken off goes in the bag; if the swap shrank the bag (a charm or shorts that gave extra slots), it lands at Dad's feet instead of vanishing */
function _m71KeepOld(old){if(game.inv.length<invCap()){addItem(old);return true;}let dx=game.px,dy=game.py;if(onStairs(dx,dy)){for(const[ox,oy]of[[0,1],[1,0],[0,-1],[-1,0]]){const nx=dx+ox,ny=dy+oy;if(nx>=0&&ny>=0&&nx<MAP_W&&ny<MAP_H&&game.floor.grid[ny][nx]===0&&!onStairs(nx,ny)){dx=nx;dy=ny;break;}}}
 noteGearSeen(old);game.loot.push({x:dx,y:dy,item:old});log("No room in the bag for the "+old.name+", so it goes on the floor at your feet. He will remember it is there. He will not remember it is there.","gold");return false;}
function isCursed(it){return !!(it&&["weapon","armor","charm"].includes(it.kind)&&!it.uncursed&&(it.affixes||[]).some(a=>a.type==="hinder"));}
function uncurseAll(){let n=0;for(const k of SLOTS){const g=game.equip[k];if(g&&!g.uncursed&&(g.affixes||[]).some(a=>a.type==="hinder")){g.affixes=g.affixes.filter(a=>a.type!=="hinder");g.rarity=rarityFromAffixes(g.affixes);g.uncursed=true;n++;}}if(n)log("The Original Receipt glows with retail authority. "+n+" curse(s) lifted — the gear releases its grip with an audible, sulking sigh.","gold");else log("No active curses on your equipped gear. The receipt was, for once, unnecessary. You keep it anyway. Obviously.","dim");}
function uncurseSelected(e){
  const targets=[];
  for(const k of SLOTS){const g=game.equip[k];if(g&&!g.uncursed&&(g.affixes||[]).some(a=>a.type==="hinder")){const _g=g,_k=k;targets.push({label:g.name+" ["+_k+" — equipped]",fn:function(){_g.affixes=_g.affixes.filter(a=>a.type!=="hinder");_g.rarity=rarityFromAffixes(_g.affixes);_g.uncursed=true;log(_g.name+" freed of its curse. The hindering enchantment evaporates with a small, resentful sound.","gold");removeEntry(e,1);endTurn();}});}}
  for(const inv of game.inv){const it=inv.it;if(["weapon","armor","charm"].includes(it.kind)&&!it.uncursed&&(it.affixes||[]).some(a=>a.type==="hinder")){const _it=it,_inv=inv;targets.push({label:it.name+" [in bag]",fn:function(){_it.affixes=_it.affixes.filter(a=>a.type!=="hinder");_it.rarity=rarityFromAffixes(_it.affixes);_it.uncursed=true;log(_it.name+" freed of its curse. The hindering enchantment evaporates with a small, resentful sound.","gold");removeEntry(e,1);endTurn();}});}}
  closeOverlays();
  if(!targets.length){log("No cursed items found. The receipt was, for once, unnecessary. You keep it anyway. Obviously.","dim");removeEntry(e,1);endTurn();return;}
  if(targets.length===1){targets[0].fn();return;}
  openMenu("REMOVE CURSE — select an item:",targets);
}
function unequip(slot){const old=game.equip[slot];if(!old)return;if(isCursed(old)){log("The "+old.name+" will NOT come off. The curse insists you keep wearing it. (Remove the curse first.)","red");return;}
 if(old.breakOnRemove){/* MOB-40 T1-18 */game.equip[slot]=null;log("He cuts the zip ties. The "+old.name+" come off in pieces.","dim");log("I guess they can be removed once...","dim");return;}
 // If this item grants extra inventory slots (cap), check capacity AFTER those slots go away with it —
 // otherwise the item can vanish into an over-full bag the instant it's removed.
 const capAfter=invCap()-itemStat(old,"cap");
 if(game.inv.length>=capAfter){log("Your pockets are full, so you decide not to take it off.","red");return;}
 game.equip[slot]=null;addItem(old);log("Unequipped "+old.name+".","dim");}
function hasKey(floor){floor=floor||game.depth;return (game.keyring||[]).some(k=>!k.floor||k.floor===floor);}
function keyFor(floor){floor=floor||game.depth;const kr=game.keyring||[];return kr.find(k=>k.floor===floor)||kr.find(k=>!k.floor)||null;}
function consumeKey(floor){floor=floor||game.depth;const kr=game.keyring||[];let i=kr.findIndex(k=>k.floor===floor);if(i<0)i=kr.findIndex(k=>!k.floor);if(i>=0)kr.splice(i,1);}
function onStairs(x,y){return !!(game.stairs&&game.stairs.x===x&&game.stairs.y===y)||(game.stairsUp&&game.stairsUp.x===x&&game.stairsUp.y===y);}
function dropItem(e,_ok){const it=e.it;if(!_ok&&m153Ask(it,function(){if(game.inv.includes(e))dropItem(e,true);if(typeof ovInv!=="undefined"&&ovInv&&typeof buildInv==="function")buildInv();syncUI();},2))return;/* MOB-153: Old Faithful asks twice */let dx=game.px,dy=game.py;if(onStairs(dx,dy)){for(const[ox,oy]of[[0,1],[1,0],[0,-1],[-1,0]]){const nx=dx+ox,ny=dy+oy;if(nx>=0&&ny>=0&&nx<MAP_W&&ny<MAP_H&&game.floor.grid[ny][nx]===0&&!onStairs(nx,ny)){dx=nx;dy=ny;break;}}}game.loot.push({x:dx,y:dy,item:it});log("Dropped "+it.name+". It will stay put.","dim");removeEntry(e,1);}
function useConsumable(e){if(m141SkipHeal(e))return;/* MOB-141 */const it=e.it;let did=false;
 if(!consKnown(it)){revealConsumable(it.id);log("You try the "+consAlias(it.id)+". It turns out to be "+it.name+".","blu");}
 if(it.heal){const _g140=it.nourish&&m140("grill"),_h=it.heal+(_g140?2:0);/* MOB-140 The Better Grill */game.hp=Math.min(game.maxhp,game.hp+_h);log("You consume "+it.name+". +"+_h+" HP."+(_g140?" It tastes like smoke. +3 Thirst.":""),"grn");if(_g140)game.hydra=Math.min(game.hydraCap||100,(game.hydra||0)+3);did=true;}
 /* MOB-85: healthy alternatives hurt Dad (never below 1 HP; Maximum Dad Relief blocks it) */
 if(it.harm){if(hasStatus("invincible")){log("You consume "+it.name+". Maximum Dad Relief refuses to acknowledge it.","dim");}else{const _hd=Math.max(0,Math.min(it.harm,game.hp-1));game.hp-=_hd;log("You consume "+it.name+". -"+_hd+" HP.","red");if(it.harmLine)log(it.harmLine,"dim");if(_hd<it.harm)log("Your body refused to let a "+it.name+" be the thing that finished you.","dim");}did=true;}
 if(it.nourish){game.hunger=Math.max(0,game.hunger-it.nourish);game.drunkStack=0;game.foodEaten=(game.foodEaten||0)+1;mugEv("food",it);log("Hunger eased.","blu");did=true;}
 if(it.hydrate){game.hydra=Math.max(0,game.hydra-it.hydrate);game.drunkStack=0;game.drinksTaken=(game.drinksTaken||0)+1;mugEv("drink",it);log("Thirst quenched (hydration).","blu");did=true;}
 if(it.moxie){game.moxie=Math.min(game.maxmoxie,game.moxie+it.moxie);log("+"+it.moxie+" Patience.","blu");did=true;}
 if(it.cures){for(const c of it.cures)if(game.statuses[c]){delete game.statuses[c];log(STATUSES[c].name+" cured.","grn");}did=true;}
 if(it.spray){m153Spray(it);did=true;}/* MOB-153 Squeak-B-Gone Spray */
 /* MOB-69: a Warm Water Bottle puts out Burning; Gas Station Coffee cures Chilled and Frozen Solid; any healing item stops Bleeding */
 if(it.id==="water"&&game.statuses.burn){delete game.statuses.burn;log("You pour the Warm Water Bottle over yourself. The fire is out. It was body temperature anyway.","grn");did=true;}
 if(it.id==="coffee"&&(game.statuses.chill||game.statuses.frozensolid)){delete game.statuses.chill;delete game.statuses.frozensolid;log("Gas station coffee. Your core temperature returns. So does your heart rate, twice.","grn");did=true;}
 if(it.heal&&game.statuses.bleed){delete game.statuses.bleed;log("The bleeding stops. You did not need a bandage. You used one anyway.","grn");}
 if(it.relieve&&game.statuses[it.relieve]){game.statuses[it.relieve].craving=0;log("The Thirst is eased... for now.","dim");}
 if(it.alcohol){const th=game.statuses.thirst;if(th){if(th.withdrawing){th.withdrawing=false;th.withdrawTurns=0;log("The Intervention Binder tried. The cold one won. Withdrawal: failed.","red");}th.craving=0;th.dry=0;/* MOB-64 */th.suppressTurns=15;th.depend=(th.depend||0)+1;log("The Thirst quiets. 15 turns of peace. It is already calculating your next mistake.","red");}}
 if(it.whiskey){game.drunkStack=(game.drunkStack||0)+1;applyStatus("atkup",8);applyStatus("guard",8);if(game.drunkStack>=3){applyStatus("drunk",20);game.drunkStack=0;log("The room invites new interpretations. The floor offers a few of its own.","red");log("DAD DRUNK: you are now Dad Drunk. Your feet have filed for independence and your steps no longer answer to you.","red");}else{log("Fire in the belly. ATK & DEF up.","grn");}did=true;}
 if(["ibuprofen","acetaminophen","glucosamine"].includes(it.id)){game.kneeChance=0.05;game.backChance=0.05;log("Joints quiet, inflammation managed. The body's odds reset — for now.","blu");did=true;}
 if(it.saltdry){applyStatus("saltdry",it.saltdry);log("Salt-cured and regretting nothing. Your mouth declares a drought.","dim");did=true;}
 if(it.reaction){applyStatus("reaction",it.reaction);log("The label told me not to do this.","red");did=true;}
 if(it.m161st&&STATUSES[it.m161st.id]){const _s=it.m161st;applyStatus(_s.id,_s.turns);log((_s.bad?"It was not right. ":"")+STATUSES[_s.id].name+" for "+_s.turns+" turns.",_s.bad?"red":"grn");did=true;}/* MOB-161 */
 if(it.causes){applyStatus(it.causes,it.causes==="thirst"?9999:(it.causesTurns||14));log("...you've come down with "+STATUSES[it.causes].name+".","red");did=true;}
 if(it.vitality){m127Capsule();did=true;}/* MOB-127 */
 if(it.haste){m148Haste(it);did=true;}/* MOB-148 */
 if(it.defBuff){applyStatus("defbuff",10);log("Pain managed. DEF increased for 10 turns.","blu");did=true;}
 if(it.invincible){applyStatus("invincible",it.invincible);log("MAXIMUM DAD RELIEF. Briefly immune to damage. He has never felt better.","gold");did=true;}
 if(it.withdrawcure){const _wth=game.statuses.thirst;if(!_wth){log("No active Thirst. The Binder appreciates the forward planning.","dim");}else{_wth.withdrawing=true;_wth.withdrawTurns=0;_wth.craving=Math.max(0,(_wth.craving||0)-6);log("Your family staged an intervention. The binder is laminated. Page 12 has a note from your kid.","grn");log("WITHDRAWAL STARTED. Avoid all alcohol for 15 turns. DEF -1. Craving will fall. This is winnable.","red");}did=true;}
 if(!did)log("Nothing happens. Classic.","dim");
 mugEv("useCons",it);/* MOB-121 G04 */
 game.consumed=(game.consumed||0)+1;
 removeEntry(e,1);endTurn();}
function useProtip(e){const p=e.it.perm||{};if(p.per)game.per+=p.per;if(p.str)game.str+=p.str;if(p.maxhp){game.maxhp+=p.maxhp;game.hp+=p.maxhp;}if(p.maxmoxie){game.maxmoxie+=p.maxmoxie;game.moxie+=p.maxmoxie;}if(p.hydraslow)game.hydraSlow+=p.hydraslow;log("PRO TIP internalized: "+e.it.name+".","gold");const _bfts=[];if(p.per)_bfts.push("+"+ p.per+" Perception");if(p.str)_bfts.push("+"+p.str+" ATK");if(p.maxhp)_bfts.push("+"+p.maxhp+" max HP");if(p.maxmoxie)_bfts.push("+"+p.maxmoxie+" max Patience");if(p.hydraslow)_bfts.push("thirst fills more slowly");if(_bfts.length)log("Benefits applied: "+_bfts.join(", ")+".","grn");removeEntry(e,1);endTurn();}
/* MOB-84: hand a known healing consumable to the companion (standing on any of the 8 tiles next to Dad). It heals the companion by the
   item's heal value and stops its bleeding; costs a turn, like eating it yourself. Unidentified consumables are not offered (Dad does not know they heal). */
var M84_LINES=["{n} eats it standing up, like a professional.","{n} says thanks with their mouth full. Manners can wait.","{n} looks at the label, decides not to ask, and eats it.","Sharing your snacks. The kids would be proud of you. They would also want some."];
function allyCanTakeHeal(it){return !!(it&&it.kind==="consumable"&&it.heal>0&&consKnown(it)&&game.ally&&game.ally.following&&game.ally.hp>0);}
function giveToAlly(e){const A=game.ally;if(!e||!allyCanTakeHeal(e.it)){log("Nobody here has any use for that.","dim");syncUI();return false;}
 const nm=allyName();
 if(Math.max(Math.abs(A.x-game.px),Math.abs(A.y-game.py))>1){log(nm+" is too far away to hand it over. Dad does not throw food. He has standards, and also aim. Get next to them first.","dim");syncUI();return false;}
 if(A.hp>=A.maxhp&&!(A.dBleed>0)){log(nm+" is already at full health and politely declines the "+e.it.name+". Save it for later.","dim");syncUI();return false;}
 const before=A.hp;A.hp=Math.min(A.maxhp,A.hp+e.it.heal);
 log("You hand "+nm+" the "+e.it.name+". +"+(A.hp-before)+" HP ("+A.hp+"/"+A.maxhp+"). "+M84_LINES[(game.turn||0)%M84_LINES.length].replace("{n}",nm),"grn");
 if(A.dBleed>0){A.dBleed=0;A.dBleedN=0;log(nm+"'s bleeding stops.","grn");}
 if(+e.it.haste>0)m157AllyHaste(e.it);/* MOB-157: a Second Wind drink works on them too */
 removeEntry(e,1);endTurn();return true;}
/* ===== MOB-60: companion kit and carry bag =====
   A following companion can wear one weapon plus head, torso, legs and feet armor (no charms) and carries a small bag sized by the companion
   (ALLIES[].carry: Little Timmy 2, most adults 4, Officer Doug 6). Worn gear adds its ATK/DEF (affixes included) to the companion's own.
   MOB-118: the companion only wears identified gear that is not cursed (anything else goes in its bag); a cursed piece already worn
   (older saves) can still be taken back or swapped out. Handing things over or taking them back costs no turn and needs the companion on one of the 8
   tiles next to Dad. When the companion falls, everything worn or carried drops on its tile. Saved in game.ally.kit / game.ally.bag
   (older saves load with an empty kit and bag). Opened by tapping or clicking the companion, the COMPANION button, or O. */
var ALLY_KIT_SLOTS=["weapon","head","torso","legs","feet"];
var M60_SLOT_NAMES={weapon:"Weapon",head:"Head",torso:"Torso",legs:"Legs",feet:"Feet"};
var M60_GIVE_LINES=["{n} takes it without asking what it is. Trust is a beautiful thing.","{n} accepts it with both hands, like a casserole dish.","{n} tucks it away somewhere. You will not see where. You never do.","{n} nods. The handoff is clean. Somewhere a youth coach would be proud."];
var M60_WEAR_LINES=["{n} puts it on. It is not their size. They make it work.","{n} wears it with the confidence of someone who did not read the tag.","{n} suits up. You feel a small, unexpected surge of pride. You raised a team player, or at least met one."];
function allyDefOf(){return (game&&game.ally&&typeof ALLIES!=="undefined")?(ALLIES.find(a=>a.id===game.ally.defId)||null):null;}
function allyKit(){const A=game&&game.ally;if(!A)return {};if(!A.kit||typeof A.kit!=="object"||Array.isArray(A.kit))A.kit={};return A.kit;}
function allyBag(){const A=game&&game.ally;if(!A)return [];if(!Array.isArray(A.bag))A.bag=[];return A.bag;}
function allyBagCap(d){d=d||allyDefOf();return d&&d.carry>0?d.carry:4;}
function allyGearSum(stat){const k=(game&&game.ally&&game.ally.kit)||{};let s=0;for(const sl of ALLY_KIT_SLOTS)if(k[sl])s+=itemStat(k[sl],stat);return s;}
function allyAtk(d){return Math.max(1,((d&&d.atk)||0)+allyGearSum("atk")+allyLvlAtk());/* MOB-89: + level bonus */}
function allyDefStat(d){return Math.max(0,((d&&d.def)||0)+allyGearSum("def")+allyLvlDef());/* MOB-89: + level bonus */}
/* MOB-89: companions level up. XP only from creatures the companion hit at least once before they died: full XP for its own
   finishing blow (allyHit), half when Dad or anything else finishes a creature it had hit (m89Sweep, run from endTurn).
   Each level: +4 max HP (full heal), +1 ATK, +1 DEF every 2 levels; never above Dad's level (the bar waits full).
   Saved as ally.lvl/ally.xp; a save without them reads as level 1. game._m89T (tagged creatures) is not saved. */
var M89_HP=4;
function allyLvl(){const A=(typeof game!=="undefined"&&game)?game.ally:null;return (A&&typeof A.lvl==="number"&&A.lvl>=1)?Math.floor(A.lvl):1;}
function allyXpNext(l){let n=12;for(let i=1;i<l;i++)n=Math.floor(n*1.4)+4;return n;}
function allyLvlAtk(){return allyLvl()-1;}
function allyLvlDef(){return Math.floor((allyLvl()-1)/2);}
function m89Tag(t){if(!game||!game.ally||!game.ally.following||!t||t.isDog)return;if(!game._m89T)game._m89T=[];t.m89Hit=true;if(game._m89T.indexOf(t)<0)game._m89T.push(t);}
function m89Gain(n){const A=game&&game.ally;if(!A||!A.following||!(n>0))return;A.xp=(typeof A.xp==="number"&&A.xp>0?A.xp:0)+n;m89Check();}
function m89Check(){const A=game&&game.ally;if(!A||!A.following)return;const d=allyDefOf();const nm=d?d.name:"Your companion";let g=0;
 while(g++<50){const l=allyLvl(),nx=allyXpNext(l);if((A.xp||0)<nx)break;
  if(l>=(game.level||1)){A.xp=nx;if(A.m89Cap!==l){A.m89Cap=l;log(nm+" has learned everything you can teach at this level. They wait, politely, for you to catch up.","dim");}break;}
  A.xp-=nx;A.lvl=l+1;A.maxhp=(A.maxhp||1)+M89_HP;A.hp=A.maxhp;const nl=A.lvl;
  log(nm+" reaches Level "+nl+". +"+M89_HP+" max HP, +1 ATK"+(nl%2===1?", +1 DEF":"")+". Fully patched up. They stand a little taller. They are not taller.","gold");
  if(nl%3===0)log("Somewhere, a refrigerator note appears that just says: PROUD OF YOU BOTH.","grn");}}
function m89Sweep(){if(typeof game==="undefined"||!game)return;const T=game._m89T;if(!T||!T.length)return;if(!game.ally||!game.ally.following){game._m89T=[];return;}
 const keep=[];for(const e of T){if(game.enemies.indexOf(e)>=0){keep.push(e);continue;}
  if(e.hp<=0&&!e.m89Paid){e.m89Paid=true;const x=Math.floor(((e.def&&e.def.xp)||0)/2);if(x>0){const d=allyDefOf();log((d?d.name:"Your companion")+" helped with "+(e.def?e.def.name:"that")+". +"+x+" companion XP.","dim");m89Gain(x);}}}
 game._m89T=keep;}
function allyKitSlot(it){if(!it)return null;if(it.kind==="weapon")return "weapon";if(it.kind==="armor"&&ALLY_KIT_SLOTS.indexOf(it.slot)>=0)return it.slot;return null;}
// MOB-118: the slot the companion will actually wear this in: null for unidentified or cursed gear (it is carried instead).
function allyWearSlot(it){const sl=allyKitSlot(it);if(!sl)return null;if(it.idd===false||isCursed(it))return null;return sl;}
// MOB-118 (KBP 2026-12-02): each companion's own line when handed unidentified ("u") or cursed ("c") gear; {it} = the item name.
var M118_ALLY_LINES={
 chad:{u:'Chad turns the {it} over twice. "Bro, there are no instructions. I do not wear gear without a tutorial video." He bags it gently, like it might also be a bro.',
  c:'Chad holds the {it} at arm\'s length. "Bro. This is cursed. I can feel it in my traps." He bags it. He will tell everyone at the gym.'},
 karen_s:{u:'Sharon reads the {it} like a nutrition label. "No ingredients listed. I do not put anything on my body I cannot pronounce." It goes in her bag, next to a spare casserole.',
  c:'Sharon sniffs the {it}. "Cursed. I can always tell. Same smell as a timeshare presentation." She seals it in a freezer bag and writes the date on it.'},
 uncle_ron:{u:'Uncle Ron squints at the {it}. "Don\'t know what it does, don\'t put it on. That is how I lost a thumbnail in \'94." He tucks it in his bag beside a sack of oranges.',
  c:'Uncle Ron hefts the {it}. "Cursed. Had a boat like this once." He will carry it. He will not wear it. He will tell you about the boat.'},
 little_timmy:{u:'Little Timmy holds the {it} with both hands. "Dad, what does it do?" You do not know. He puts it in his backpack, next to a rock he has named Gerald.',
  c:'Little Timmy looks at the {it}, then at you. "You said we don\'t put on stuff that\'s cursed." You did say that. He listened. That one counts, Dad.'},
 officer_doug:{u:'Officer Doug bags the {it} like evidence. "Unidentified item. Cannot wear what I cannot write up." He labels it UNKNOWN #1. There will be paperwork.',
  c:'Officer Doug reads the {it} its rights. It does not have the right to be worn. He cuffs it to the inside of his bag and notes the time.'}};
function m118Line(d,it){const L=d&&M118_ALLY_LINES[d.id],k=(it.idd===false)?"u":"c",nm=d?d.name:"Your companion";
 if(L&&L[k])return L[k].split("{it}").join(it.name);
 return nm+" will carry it, but will not wear it. "+(k==="u"?"Nobody knows what it does yet, and "+nm+" has read the warnings.":"It is cursed. "+nm+" can tell. Everyone can tell.");}
function allyNear(){const A=game&&game.ally;return !!(A&&A.following&&A.hp>0&&Math.max(Math.abs(A.x-game.px),Math.abs(A.y-game.py))<=1);}
function _m60Copy(it){return JSON.parse(JSON.stringify(it));}
// Put one item in the companion's bag (stacks like Dad's bag); false when the bag is full.
function _m60Stow(it){const B=allyBag();if(stackable(it)){const ms=maxStack(it);const b=B.find(b=>b.it.kind===it.kind&&b.it.id===it.id&&b.qty<ms);if(b){b.qty++;return true;}}if(B.length>=allyBagCap())return false;B.push({it:it,qty:1});return true;}
// Hand one of Dad's bag entries to the companion: wearable gear goes on (the piece it replaces goes to the companion's bag, else Dad's bag, else the floor); anything else goes in the companion's bag.
function allyGive(e){const A=game.ally,d=allyDefOf();if(!A||!A.following||!d||!e||game.inv.indexOf(e)<0)return false;const nm=d.name,it=e.it,sl=allyWearSlot(it),_m118=!sl&&!!allyKitSlot(it);
 if(!allyNear()){log(nm+" is too far away. Hand-offs happen at arm's length. Get next to them first.","dim");syncUI();return false;}
 if(sl){const K=allyKit(),old=K[sl];
  removeEntry(e,1);K[sl]=it;noteGearSeen(it);
  log("You hand "+nm+" the "+it.name+". "+M60_WEAR_LINES[(game.turn||0)%M60_WEAR_LINES.length].replace("{n}",nm)+" ("+nm+": ATK "+allyAtk(d)+", DEF "+allyDefStat(d)+")","grn");
  if(old&&isCursed(old))log(nm+" peels off the "+old.name+". It was cursed, but it never really fit them. It is your problem now, in a bag.","gold");
  if(old){if(_m60Stow(old))log(nm+" keeps the "+old.name+" in their bag.","dim");else{log(nm+" hands the "+old.name+" back to you.","dim");_m71KeepOld(old);}}
 }else{const one=(e.qty>1)?_m60Copy(it):it;
  if(!_m60Stow(one)){log(nm+"'s hands are full ("+allyBagCap(d)+" of "+allyBagCap(d)+"). Take something back first.","dim");syncUI();return false;}
  removeEntry(e,1);log("You hand "+nm+" the "+it.name+". "+M60_GIVE_LINES[(game.turn||0)%M60_GIVE_LINES.length].replace("{n}",nm),"grn");
  if(_m118)log(m118Line(d,it),"dim");}
 saveRun();syncUI();return true;}
// Take back a worn piece ({slot}) or a whole bag stack ({bag:index}) into Dad's bag.
function allyTake(ref){const A=game.ally,d=allyDefOf();if(!A||!A.following||!d||!ref)return false;const nm=d.name;
 if(!allyNear()){log(nm+" is too far away to hand anything back. Get next to them first.","dim");syncUI();return false;}
 if(ref.slot){const K=allyKit(),it=K[ref.slot];if(!it)return false;
  if(game.inv.length>=invCap()){log("Inventory full ("+invCap()+" slots). Make room before taking the "+it.name+" back.","red");syncUI();return false;}
  delete K[ref.slot];addItem(it);log(nm+" hands back the "+it.name+". ("+nm+": ATK "+allyAtk(d)+", DEF "+allyDefStat(d)+")","grn");
  if(isCursed(it))log("It was cursed. It came off "+nm+" anyway. Curses, like most things, give up when nobody is impressed.","dim");}
 else{const B=allyBag(),b=B[ref.bag];if(!b)return false;let got=0;
  while(b.qty>0){const one=(b.qty>1)?_m60Copy(b.it):b.it;if(!addItem(one))break;b.qty--;got++;}
  if(b.qty<=0)B.splice(ref.bag,1);
  if(!got){syncUI();return false;}
  log(nm+" hands back the "+b.it.name+(got>1?" (x"+got+")":"")+".","grn");}
 saveRun();syncUI();return true;}
// The companion falls: defeat line, then everything worn or carried lands on its tile (the tile beside it if that is a staircase).
function allyFall(def){const A=game.ally;const nm=def?def.name:"Your companion";log(def&&def.defeatMsg?def.defeatMsg:(nm+" has been defeated. They did what they could."),"red");
 const drops=[];if(A){const K=A.kit||{};for(const sl of ALLY_KIT_SLOTS)if(K[sl])drops.push(K[sl]);for(const b of (Array.isArray(A.bag)?A.bag:[]))for(let i=0;i<(b.qty||1);i++)drops.push(i?_m60Copy(b.it):b.it);}
 if(A&&drops.length){let dx=A.x,dy=A.y;if(onStairs(dx,dy)){for(const[ox,oy]of[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){const nx=dx+ox,ny=dy+oy;if(nx>=0&&ny>=0&&nx<MAP_W&&ny<MAP_H&&game.floor.grid[ny][nx]===0&&!onStairs(nx,ny)){dx=nx;dy=ny;break;}}}
  for(const it of drops)game.loot.push({x:dx,y:dy,item:it});
  log("Everything "+nm+" had on them ends up on the floor where they fell: "+drops.length+" item"+(drops.length===1?"":"s")+". Nobody in this family packs light.","gold");}
 game.ally=null;game.allyOrder=null;}
// The companion card (comic card like ATTRIBUTES): stats with gear bonus in [brackets], stance, worn gear, bag; orders and hand-offs below. No turn.
function openAllyCard(){if(!game||!game.ally||!game.ally.following)return _m60StanceList();const A=game.ally,d=allyDefOf();if(!d)return;
 const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");const K=allyKit(),B=allyBag(),cap=allyBagCap(d),near=allyNear(),cur=allyStance();
 const val=(k,b,e)=>(typeof _atcVal==="function"?_atcVal(k,b,e):(k+" = "+e));
 const row=(h,t)=>'<div class="atc-row">'+h+'<div class="atc-t">'+t+'</div></div>';
 const worn=ALLY_KIT_SLOTS.map(sl=>'<div>'+M60_SLOT_NAMES[sl]+': '+(K[sl]?'<b>'+esc(itemNameSlot?K[sl].name:K[sl].name)+'</b>'+(isCursed(K[sl])&&K[sl].idd?' <span class="l-red">(cursed)</span>':''):'<span class="dim">nothing</span>')+'</div>').join("");
 const bag=B.length?B.map(b=>'<div>'+esc(b.it.name)+(b.qty>1?' x'+b.qty:'')+'</div>').join(""):'<div class="dim">Empty.</div>';
 const html='<div class="atc m60card"><div class="atc-mast"><span>COMPANION</span><span class="atc-who">'+esc(d.name)+'</span></div>'
  +'<div class="atc-body"><div class="atc-sub">Orders, gear and the bag. Changing orders or handing things over costs no turn. Gear bonuses are in [brackets].</div>'
  +row('<span class="atc-eq">HP = '+Math.max(0,A.hp)+' / '+A.maxhp+'</span>','When this hits zero, they head home and leave everything they had on the floor.')+row('<span class="atc-eq">LEVEL = '+allyLvl()+' &middot; XP '+Math.min(A.xp||0,allyXpNext(allyLvl()))+' / '+allyXpNext(allyLvl())+'</span>','Earned from creatures they helped defeat: full XP for their own finishing blow, half when you finish one they hit. They cannot outrank you (you are Level '+game.level+').')/* MOB-89 */
  +row(val('ATK',d.atk+allyLvlAtk(),allyAtk(d)),'Their swing, plus any weapon you gave them.')
  +row(val('DEF',d.def+allyLvlDef(),allyDefStat(d)),'Every hit they take is cut by their DEF.')
  +row('<span class="atc-eq">SPEED = '+m157AllySpdLabel()+'</span>',m157AllySpdText())/* MOB-157 */
  +row('<span class="atc-eq">STANCE = '+allyStanceLabel()+'</span>',(function(t){return t.charAt(0).toUpperCase()+t.slice(1);})((ALLY_STANCES.find(s=>s[0]===cur)||ALLY_STANCES[1])[2])+'.')
  +'<div class="atc-row"><span class="atc-eq">WEARING</span><div class="atc-t m60list">'+worn+'</div></div>'
  +'<div class="atc-row"><span class="atc-eq">BAG = '+B.length+' / '+cap+'</span><div class="atc-t m60list">'+bag+'</div></div>'
  +(near?'':'<div class="atc-sub">Stand next to '+esc(d.name)+' to hand things over or take them back.</div>')
  +'<div class="atc-flav">'+esc(d.flavor)+'</div></div></div>';
 const opts=ALLY_STANCES.map(s=>({label:"Stance: <b>"+s[1].toUpperCase()+"</b>"+(s[0]===cur?" (current)":""),fn:function(){setAllyStance(s[0]);}}));
 if(near){opts.push({label:"Give them something...",fn:_m60GiveList});
  if(B.length||ALLY_KIT_SLOTS.some(sl=>K[sl]))opts.push({label:"Take something back...",fn:_m60TakeList});}
 openMenu(html,opts);}
function _m60GiveList(){const d=allyDefOf();if(!d||!allyNear())return openAllyCard();const A=game.ally,opts=[];
 for(const e of game.inv){const it=e.it,sl=allyKitSlot(it);const nmq=itemNameSlot(it)+(e.qty>1?" x"+e.qty:"");
  if(allyCanTakeHeal(it)&&(A.hp<A.maxhp||A.dBleed>0))opts.push({label:"Feed: "+nmq+" <span class=\"dim\">(+"+it.heal+" HP now, takes a turn)</span>",fn:function(){giveToAlly(e);}});
  const ws=allyWearSlot(it);opts.push({label:(ws?"Wear: ":"Carry: ")+nmq+(ws&&allyKit()[ws]?' <span class="dim">(swaps out the '+allyKit()[ws].name+')</span>':'')+(sl&&!ws?' <span class="dim">('+(it.idd===false?'unidentified':'cursed')+': carry only)</span>':''),fn:function(){allyGive(e);openAllyCard();}});}
 if(!opts.length){log("Your bag is empty. There is nothing to give but encouragement. You give that. It is received.","dim");syncUI();return openAllyCard();}
 opts.push({label:"Back",fn:openAllyCard});
 openMenu("Give "+d.name+" what? <span class=\"dim\">(their bag: "+allyBag().length+" / "+allyBagCap(d)+")</span>",opts);}
function _m60TakeList(){const d=allyDefOf();if(!d||!allyNear())return openAllyCard();const K=allyKit(),B=allyBag(),opts=[];
 for(const sl of ALLY_KIT_SLOTS)if(K[sl]){const _s=sl;opts.push({label:M60_SLOT_NAMES[sl]+": "+K[sl].name,fn:function(){allyTake({slot:_s});openAllyCard();}});}
 B.forEach((b,i)=>{opts.push({label:"Bag: "+b.it.name+(b.qty>1?" x"+b.qty:""),fn:function(){allyTake({bag:i});openAllyCard();}});});
 if(!opts.length)return openAllyCard();
 opts.push({label:"Back",fn:openAllyCard});
 openMenu("Take what back from "+d.name+"?",opts);}
/* ===== survival + statuses ===== */
function survivalTick(){const _tz=thZone(),hr=(game.cls.hungerRate||0.5)*0.5*(_tz>0?M142_HUNGRY:1),hy=Math.max(0.05,((game.cls.hydraRate||0.7)*0.5)-(game.hydraSlow||0)*0.5)*(_tz<0?M142_DRY:1);/* MOB-142 */
 const hcap=game.hungerCap||100,dcap=game.hydraCap||100;
 /* MOB-35: a continued run used to have no hunger/hydra values (NaN meters: drawn full, never hurt, food did nothing). */
 if(!Number.isFinite(game.hunger))game.hunger=0;if(!Number.isFinite(game.hydra))game.hydra=0;
 game.hunger=Math.min(hcap,game.hunger+hr);game.hydra=Math.min(dcap,game.hydra+hy);
 const hwarn=hcap*0.7,dwarn=dcap*0.7;const _surv4=game.turn%4===0;/* MOB-63: an empty stomach or a dry throat costs 1 HP every 4th turn, not every turn */
 if(game.hunger>=hwarn&&game.hunger-hr<hwarn)log("You're getting hungry.","dim");
 if(game.hydra>=dwarn&&game.hydra-hy<dwarn)log("You're getting thirsty (need a drink).","dim");
 if(game.hunger>=hcap&&_surv4){game.hp=Math.max(0,game.hp-1);log("Starving! -1 HP. Eat something.","red");}
 if(game.hydra>=dcap&&_surv4){game.hp=Math.max(0,game.hp-1);log("Parched! -1 HP. Drink something.","red");}
 if(game.hp<=0)die(game.hunger>=hcap?"starvation, in a fully stocked dungeon, having never once stopped for a proper lunch":"dehydration, in a building that absolutely had a water fountain somewhere",game.hunger>=hcap?"hunger":"thirst");}
/* ===== MOB-102 (KBP-approved 2026-12-07): The G-paw, an 8th Dad unlocked by any Dad Mode win.
   Lifetime record: localStorage sda_unlocks_v1 = {gpaw:"YYYY-MM-DD"} (backed up by Save Backup, js/durable.js).
   Upgrades: Patience refills every 2 turns (tickStatuses), every Dadism costs 1 less (min 1) and his Back In My Day hits +3 (m102Dz),
   "Seen It All": immune to Doubt and Jitters, and once per floor he shrugs off the first other bad status (m102Shrug).
   Downgrades: "Brittle Bones" +25% damage from every creature/boss hit (m102Brittle, at least +1), "That Hip" knee buckles twice as often.
   None of these draw random numbers, so floors and seeded runs are unchanged. game._m102Shrug is not saved (Continue allows one more shrug). */
var UNLOCKS_KEY="sda_unlocks_v1";
function loadUnlocks(){try{const o=JSON.parse(localStorage.getItem(UNLOCKS_KEY)||"{}");return (o&&typeof o==="object")?o:{};}catch(e){return {};}}
function gpawUnlocked(){return !!loadUnlocks().gpaw;}
function classLocked(c){return !!(c&&c.id==="gpaw"&&!gpawUnlocked());}
function selectableClasses(){return CLASSES.filter(c=>!classLocked(c));}
function m102Gp(){return !!(typeof game!=="undefined"&&game&&game.cls&&game.cls.id==="gpaw");}
function m102Brittle(d){d=thHurt(d);/* MOB-142: a hot floor */if(d>0)mugEv("cHit");/* MOB-121: every creature and boss hit on Dad passes through here (G06, P06) */if(!m102Gp()||!(d>0)){m141Hurt(d);/* MOB-141 */return d;}d=d+Math.max(1,Math.ceil(d*0.25));m141Hurt(d);/* MOB-141 */return d;}
function m102Dz(d){return m88Dz(_m102Dz(d));}/* MOB-88: skills apply on top */
function _m102Dz(d){if(!d||!m102Gp())return d;const o=Object.assign({},d);o.cost=Math.max(1,(d.cost||0)-1);if(d.id==="backinmyday")o.power=(d.power||0)+3;return o;}
function m102Shrug(id){if(!m102Gp())return false;const S=(typeof STATUSES!=="undefined")?STATUSES[id]:null;if(!S||!S.bad)return false;
 if(id==="doubt"){log("Per My Previous Email has no effect. The G-paw does not read email. He has never once read an email.","dim");return true;}
 if(id==="jitters"){log("The coffee tries its best. The G-paw has had stronger coffee in a church basement in 1971. No Jitters.","dim");return true;}
 if(id==="thirst"||id==="hangry")return false;if(game._m102Shrug===game.depth)return false;game._m102Shrug=game.depth;
 log("The G-paw has been through worse. He was through worse before you were born.","gold");return true;}
function m102Unlock(){try{if(!(game&&game.diff&&game.diff.id==="dad_mode"))return;const o=loadUnlocks();if(o.gpaw)return;o.gpaw=new Date().toISOString().slice(0,10);localStorage.setItem(UNLOCKS_KEY,JSON.stringify(o));
 log("Somewhere upstairs, a recliner creaks. The G-paw is awake. He heard what you did. He would like a word, and then possibly a nap.","gold");}catch(e){}}
function applyStatus(id,turns){if(!STATUSES[id])return false;if(m102Shrug(id))return false;/* MOB-102 */if(id==="soaked"){if(typeof dtResistCount==="function"&&dtResistCount("soaked")>=1){log("The Emergency Rain Poncho does the one thing it was born to do. You stay dry.","dim");return false;}if(game.statuses.burn){delete game.statuses.burn;log("The water puts you out. You are no longer on fire, technically or otherwise.","blu");}}/* MOB-69 */if(id==="thirst"){if(game.statuses.thirst){game.statuses.thirst.depend=(game.statuses.thirst.depend||0)+1;game.statuses.thirst.dry=0;/* MOB-64 */return;}game.statuses.thirst={turns:9999,craving:0,depend:0};return true;}game.statuses[id]={turns};return true;}
function tickStatuses(){game.moxTick++;if(m88Refill()/* MOB-102: the G-paw refills twice as fast; MOB-88 Story Time */)game.moxie=Math.min(game.maxmoxie,game.moxie+1);
 for(const id of Object.keys(game.statuses)){const s=game.statuses[id];if(id==="regen")game.hp=Math.min(game.maxhp,game.hp+2);if(id==="hangover")game.hp=Math.max(1,game.hp-1);if(id==="reaction"){game.hydra=Math.min((game.hydraCap||100),game.hydra+18);game.hp=Math.max(1,game.hp-1);log("The Reaction continues. Hydration: evacuating. Dignity: gone.","red");}if(id==="saltdry")game.hydra=Math.min((game.hydraCap||100),game.hydra+6);if(id==="zap")continue;/* MOB-69: spent by lost turns (dtDadBlocked), not by the clock */if((id==="burn"||id==="bleed")&&!hasStatus("invincible")){const _dd=id==="burn"?(s.dmg||0):Math.max(0,(s.n||1)-(s.red||0));if(_dd>0){game.hp-=_dd;log(id==="burn"?"You are still On Fire, Technically. -"+_dd+" HP.":"Paper Cut, Spiritually"+((s.n||1)>1?" x"+s.n:"")+": -"+_dd+" HP. A healing item would stop it.","red");if(game.hp<=0){die(id==="burn"?"a small, technically-accurate fire he said he had under control":"a paper cut he refused to put a bandage on, out of principle","status");return;}}}if(id==="thirst"){if(s.withdrawing){s.withdrawTurns=(s.withdrawTurns||0)+1;s.craving=Math.max(0,(s.craving||0)-1);if(s.withdrawTurns===7)log("Halfway through withdrawal. The shakes: manageable. Barely.","dim");if(s.withdrawTurns>=15){delete game.statuses.thirst;log("THE THIRST HAS BEEN DEFEATED. Clean. For the first time in a long time.","gold");log("\"I never stopped believing in you.\" — Page 12.","grn");}continue;}/* MOB-64 */s.dry=(s.dry||0)+1;{const _need=thirstNeed(s);if(s.dry===Math.ceil(_need/2))log("The Thirst is at its worst. Your hands have opinions. This is, statistically, the part right before it gets easier.","red");if(s.dry>=_need){delete game.statuses.thirst;log("THE THIRST HAS WANDERED OFF. "+s.dry+" turns without a drink. It did not leave a note.","gold");log("Not every dad would have made it this far. You did.","grn");continue;}}if(s.suppressTurns>0){s.suppressTurns--;continue;}const _dep=s.depend||0,_stage=_dep>=6?3:_dep>=3?2:_dep>=1?1:0;if(!s.stageLogged)s.stageLogged=0;if(_stage>s.stageLogged){s.stageLogged=_stage;if(_stage===1)log("The Thirst notices your routine. It has started adjusting its schedule.","red");if(_stage===2)log("STAGE 2: The Thirst has filed as a dependent. It wants tax credit.","red");if(_stage===3)log("STAGE 3: The Thirst IS your primary personality trait now. The Thirst says hi.","red");}s.craving++;if(_stage>=2&&game.turn%2===0)s.craving++;if(_stage>=3&&game.turn%3===0)s.craving++;if(s.craving===6)log("The Thirst sets in. Your hands aren't steady.","red");if(s.craving===10&&_stage>=2)log("The Thirst is yelling. It has strong opinions about your schedule.","red");if(s.craving===15&&_stage>=3)log("The Thirst has become your primary motivation. He barely notices anymore.","red");continue;}if(s.turns!==9999){s.turns--;if(s.turns<=0){log(STATUSES[id].name+" wore off.","dim");delete game.statuses[id];dtShakeOff(id,s);/* MOB-69 */if(id==="vigor")m127Crash();/* MOB-127 */if(id==="hasted")m148Off(s);/* MOB-148 */}}}}
/* ===== traps ===== */
function trapDetected(t){return t.known||t.def.detect<=effPer();}
function springTrap(t){t.sprung=true;game._m116Tp=t;/* MOB-116 S09 (transient) */const d=t.def;addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:16,color:d.fxColor||"#e0453a"});addFX({kind:"pulse",cx:t.x,cy:t.y,r:3,t:0,life:12});if(d.dmg){game.hp-=d.dmg;log("TRAP! "+d.name+". -"+d.dmg+" HP.","red");}else log("TRAP! "+d.name+".","red");m141Trap(d.dmg||0);/* MOB-141 */if(d.forget)m160Forget();/* MOB-160 */if(d.status==="slowed"){if(m148SlowFor(d.turns||M148_TUNE.trapTurns,"trap",1))M148_STATS.trap++;}/* MOB-148 */else if(d.status){applyStatus(d.status,d.status==="thirst"?9999:(d.status==="nap"?4:12));log("You have: "+STATUSES[d.status].name+".","red");}if(d.dtype&&game.hp>0)dtApplyDad(d.dtype,"The "+d.name);/* MOB-69 */if(game.hp<=0&&mode===State.PLAY&&!m88Brace()/* MOB-88 */)die("a "+d.name+" — a trap he had, in fairness, every opportunity to scan for","trap");}
/* ===== combat (roll-based) ===== */
function attack(e){mugEv("attack");m92Hit(e);/* MOB-92 *//* MOB-116 S24 */if(typeof m45Note==="function")m45Note("attack");/* MOB-104: tutorial follow-through */if(typeof dadAnimAttack==="function")dadAnimAttack(e.x-game.px,e.y-game.py);/* N29 attack frame (visual only) */if(e&&e.mood==="calm"&&typeof TALKERS!=="undefined")m74Upset(e,TALKERS[e.def.id]||{},"You struck a creature that had agreed to leave you alone. It will remember this. So will you.",null);/* MOB-74 */if(m128NoHit(e))return false;/* MOB-128 */const _m124n=m124Nap(e);/* MOB-124: Caught Napping cannot miss */m144Noise(game.px,game.py,"combat",undefined,e);/* MOB-144: the swing is heard (not by its target, which is about to know) */if(!_m124n&&tryFumble("your attack"))return true;if(!_m124n&&m141Fumble())return true;/* MOB-141 */if(lkDodge(e))return false;/* MOB-103 */let dmg=m141Dmg(Math.max(1,roll(effAtk())-Math.floor(thDef(e)/2)/* MOB-142 */));/* MOB-141 */if(_m124n){dmg=Math.max(1,Math.floor(dmg*M124_TUNE.bonus));M124_STATS.napHits++;}/* MOB-124 */{const _w=game.equip&&game.equip.weapon;if(_w&&_w.critPct&&Math.random()*100<_w.critPct){dmg*=2;log("CRITICAL! The "+_w.name+" finds the exact spot. Double damage.","gold");}}/* MOB-40 */if(e.justCameThruDoor){dmg=Math.max(2,Math.floor(dmg*1.5));e.justCameThruDoor=false;log("SURPRISE! It came through the door. You were the door's plan all along. Bonus damage.","gold");}dmg=m164Dmg(e,dmg);/* MOB-164 */if(e.m119PlayOn){e.m119PlayOn=false;dmg=0;log(e.def.id==="hoa_president"?"Play on. The HOA President did not see that. She was looking directly at it.":"Play on. The Referee did not see that. He was looking directly at it.","dim");}else if(hasStatus("cautioned"))dmg=Math.max(1,Math.floor(dmg/2));/* MOB-119 */e.hp-=dmg;discover(e.def,game.depth);e.shownHP=true;addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:7,color:"#ffffff"});log("You hit "+e.def.name+" for "+dmg+"."+(_m124n?" "+M124_LINES.nap:""),"ink");m164Melee(e);/* MOB-164 */if(e.hp>0){if(m124Asleep(e))m124Wake(e,"hit",M124_TUNE.hurtGrog);else if(e.m124n)delete e.m124n;}/* MOB-124 */if(dmg>0)m146Hit();/* MOB-146 */{const _wt=dtWeaponType();if(_wt&&e.hp>0&&Math.random()<dtWeaponProc()){if(_wt==="soaked")applyTo(e,"soaked");else dtApplyUnit(e,_wt);}}/* MOB-69 */if(e.hp<=0){game.kills=(game.kills||0)+1;m141Kill(e);/* MOB-141 */const _g=e.def.gold||0;game.gold+=_g;game.moolahEarned=(game.moolahEarned||0)+_g;log(e.def.name+" defeated. +"+e.def.xp+" XP"+(_g>0?", +"+_g+" moolah":""),"gold");{const _dm=e.def.defeatMsg||(typeof DEFEAT_FLAVOR!=="undefined"?DEFEAT_FLAVOR[Math.floor(Math.random()*DEFEAT_FLAVOR.length)]:"");if(_dm)log(_dm,"dim");}gainXP(e.def.xp);tryCompleteHuntQuest(e);game.enemies=game.enemies.filter(x=>x!==e);if(e.isBoss)log("The way down is clear.","gold");const dc=0.12+(e.def.xp/120);const _m99r=Math.random();if(_m99r>=dc)m99Drop(e);/* MOB-99 */if(_m99r<dc){let dr;const _fl=Math.min(0.75,0.35+(game.foodLuck||0));if(Math.random()<_fl){const FD=["water","gatorade","pedialyte","sportsdrink","applejuice","casserole","granola","jerky","coldpizza","proteinbar"];dr=mkConsumable(FD[Math.floor(Math.random()*FD.length)]);}else{dr=pickLoot(Math.random,game.depth);}game.loot.push({x:e.x,y:e.y,item:dr});log(e.def.name+" dropped: "+dr.name+".","gold");}}return false;}
function canStep(x,y){if(x<0||y<0||x>=MAP_W||y>=MAP_H)return false;if(game.floor.grid[y][x]===1)return false;const d=doorAt(x,y);if(d&&!d.open)return false;if(x===game.px&&y===game.py)return false;if(game.enemies.some(e=>e.x===x&&e.y===y))return false;if(game.vendor&&game.vendor.x===x&&game.vendor.y===y)return false;if(game.fountains&&game.fountains.some(f=>f.x===x&&f.y===y))return false;if(game.healFountains&&game.healFountains.some(f=>f.x===x&&f.y===y))return false;if(_m125At(x,y))return false;/* MOB-125 */if(m128At(x,y))return false;/* MOB-128 */if(m26At(x,y))return false;/* MOB-26 */if(m27At(x,y))return false;/* MOB-27 */return true;}
/* MOB-122: a land creature chasing Dad opens a closed, unlocked door (or gate) in its way; opening it is its move, and it comes through next turn. Locked doors stay shut; bosses and water creatures do not open doors. */
function _m122OpenDoor(e,sx,sy){if(!e||e.isBoss||!e.def||e.def.aquatic)return false;for(const[x,y]of[[sx,e.y],[e.x,sy]]){if(x===e.x&&y===e.y)continue;const d=doorAt(x,y);if(!d||d.open||d.locked)continue;if(game.floor.grid[y]&&game.floor.grid[y][x]===2)continue;d.open=true;d.openTurn=game.turn;d.playerWasOn=false;computeVis();const seen=game.vis&&game.vis[d.y]&&game.vis[d.y][d.x];const seeE=game.vis&&game.vis[e.y]&&game.vis[e.y][e.x];if(seen)log(seeE?(e.def.name+(d.gate?" lifts the latch and lets itself through the gate. Nobody in this neighborhood has ever closed a gate properly.":" opens the door. Nobody taught it that. Somebody should have locked it.")):(d.gate?"The gate creaks open. Something on the other side has worked out the latch.":"The door opens by itself. It did not open by itself."),"red");return true;}return false;}
function canMoveEnemy(e,x,y){if(!canStep(x,y))return false;if(e&&e.isBoss&&m156Holds(e,x,y))return false;/* MOB-156: a boss keeps its room */if(game.ally&&game.ally.following&&game.ally.x===x&&game.ally.y===y)return false;const tile=game.floor.grid[y]&&game.floor.grid[y][x];if(e.def.aquatic&&tile!==2)return false;if(!e.def.aquatic&&tile===2)return false;return true;}
/* MOB-86: creatures try to surround Dad. Each turn every approaching creature (nearest first) claims a free tile of the 8 around Dad: the one it
   can reach in the fewest steps, with a penalty for tiles next to ones already taken or claimed, so the pack spreads around him. It then takes
   one step along a short path to that tile (around the others) instead of straight at Dad. If no tile is free or reachable, it falls back to
   the old straight approach. No random rolls (Seeded/Daily floors unchanged). */
var M86_RING=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]],M86_CROWD=3,M86_MAXSTEPS=14;
/* Steps from e to each tile within M86_MAXSTEPS (4-way, through tiles the creature may enter). Returns {d:Map key->steps, p:Map key->prev key}. */
function _m86Bfs(e){const d=new Map(),p=new Map(),k0=e.x+","+e.y;d.set(k0,0);const q=[[e.x,e.y]];
 for(let h=0;h<q.length;h++){const[cx,cy]=q[h],ck=cx+","+cy,cd=d.get(ck);if(cd>=M86_MAXSTEPS)continue;
  for(const[dx,dy]of[[0,-1],[1,0],[0,1],[-1,0]]){const nx=cx+dx,ny=cy+dy,nk=nx+","+ny;if(d.has(nk)||!canMoveEnemy(e,nx,ny))continue;d.set(nk,cd+1);p.set(nk,ck);q.push([nx,ny]);}}
 return {d,p};}
function _m86Ring(){const c=new Set(),asg=new Map(),px=game.px,py=game.py;
 for(const e of game.enemies){if(e.isDog||e.hp<=0)continue;if(Math.max(Math.abs(e.x-px),Math.abs(e.y-py))===1)c.add(e.x+","+e.y);}
 const md=e=>Math.abs(e.x-px)+Math.abs(e.y-py);
 const go=game.enemies.filter(e=>!e.isDog&&e.hp>0&&e.mood!=="calm"/* MOB-74 */&&!m124Busy(e)/* MOB-124 */&&!(e.def&&e.def.isDogWalker)&&!c.has(e.x+","+e.y)&&(md(e)<=m144See()/* MOB-144 */||hasStatus("binder")/* MOB-119 */)&&!(e.root>0)&&!(e.stun>0)&&!(e.thm&&thGoal(e))/* MOB-142 */).sort((a,b)=>md(a)-md(b));/* nearest creatures pick first */
 for(const e of go){const B=_m86Bfs(e);let best=null,bs=1e9;
  for(const[dx,dy]of M86_RING){const tx=px+dx,ty=py+dy,k=tx+","+ty;if(c.has(k)||!B.d.has(k))continue;
   let crowd=0;for(const q of c){const i=q.indexOf(","),cx=+q.slice(0,i),cy=+q.slice(i+1);if(Math.max(Math.abs(cx-tx),Math.abs(cy-ty))===1)crowd++;}
   const sc=B.d.get(k)+M86_CROWD*crowd;if(sc<bs){bs=sc;best=k;}}
  if(best){c.add(best);asg.set(e,best);}}
 return {claimed:c,assign:asg};}
function _m86Step(e,R){const t=R.assign.get(e);if(!t)return false;const B=_m86Bfs(e);if(!B.d.has(t))return false;
 let k=t;while(B.p.has(k)&&B.p.get(k)!==e.x+","+e.y)k=B.p.get(k);if(!B.p.has(k))return false;
 const i=k.indexOf(","),nx=+k.slice(0,i),ny=+k.slice(i+1);if(!canMoveEnemy(e,nx,ny))return false;e.x=nx;e.y=ny;return true;}
/* ===== MOB-91 run A (2026-12-02): boss special attacks, bosses 2-6 =====
   Each boss turn (boss not stunned): a special that is off cooldown and in range is tried on its own roll; a hit makes the
   boss ANNOUNCE it instead of swinging ("!" over the boss, marked tiles, a log line). It lands on the boss's NEXT turn, so
   Dad can step out of range or off the marked tiles; out of range then = it fizzles. No special deals more than the boss's
   normal hit. Lost-turn specials are skipped while Dad is already Frozen, Frozen Solid, Back Locked or Shocked.
   Moolah taken is held (game.m91Held[depth], saved; missing = {}) and dropped where the boss falls. Cooldown 4 boss turns.
   The rolls use Math.random like the rest of combat; floor generation is untouched. Later bosses: MOB-91 run B; Garage: MOB-26. */
var M91_CD=4;
function _m91Dist(e){return Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py));}
function _m91Lost(){return hasStatus("rooted")||hasStatus("frozensolid")||hasStatus("backlock")||!!game.statuses.zap;}
function _m91Sees(e){return !!(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x]);}
function _m91Hit(e,extra){if(hasStatus("invincible")){log(e.def.name+" cannot touch you. Maximum Dad Relief is in effect.","gold");return false;}const dmg=m102Brittle(Math.max(1,roll(e.scaledAtk||e.def.atk)-Math.floor(effDef()/2)));/* MOB-102 */game.hp-=dmg;e.hitDad=true;if(typeof sfxOof==="function")sfxOof();log((extra||(e.def.name+" hits you"))+" -"+dmg+" HP.","red");m153Hurt();/* MOB-153 */if(game.hp<=0&&!m88Brace()/* MOB-88 */){die(e.def.name+", who he insists he was about to defeat","boss");return true;}return false;}
function _m91Small(e,n,line){if(hasStatus("invincible")){log(e.def.name+" cannot touch you. Maximum Dad Relief is in effect.","gold");return false;}n=m102Brittle(n);/* MOB-102 */game.hp-=n;e.hitDad=true;if(typeof sfxOof==="function")sfxOof();log(line+" -"+n+" HP.","red");if(game.hp<=0&&!m88Brace()/* MOB-88 */){die(e.def.name+", who he insists he was about to defeat","boss");return true;}return false;}
function _m91Free(x,y){if(x<0||y<0||x>=MAP_W||y>=MAP_H)return false;if(game.floor.grid[y][x]!==0)return false;if(!canStep(x,y))return false;if(game.ally&&game.ally.x===x&&game.ally.y===y)return false;if(game.traps.some(t=>!t.sprung&&t.x===x&&t.y===y))return false;return true;}
/* knock Dad 1 tile straight away from (sx,sy); nothing happens if that tile is a wall, door, water, trap or occupied */
function _m91Knock(sx,sy){const dx=Math.sign(game.px-sx),dy=Math.sign(game.py-sy);if(!dx&&!dy)return false;const nx=game.px+dx,ny=game.py+dy;if(!_m91Free(nx,ny))return false;game.px=nx;game.py=ny;game.clickPath=[];game.clickDoor=null;computeVis();return true;}
function _m91HeldMap(){if(!game.m91Held||typeof game.m91Held!=="object")game.m91Held={};return game.m91Held;}
/* Tournament Director: a free floor tile 4-6 tiles from Dad, reachable on foot without opening a door (so never inside a closed room), no trap, no water */
function _m91Reseed(){const seen=new Uint8Array(MAP_W*MAP_H),q=[[game.px,game.py]],out=[];seen[game.py*MAP_W+game.px]=1;
 while(q.length){const[cx,cy]=q.shift();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=cx+a,y=cy+b;if(x<0||y<0||x>=MAP_W||y>=MAP_H||seen[y*MAP_W+x])continue;seen[y*MAP_W+x]=1;const gv=game.floor.grid[y][x];if(gv===1)continue;const d=doorAt(x,y);if(d&&!d.open)continue;q.push([x,y]);const dd=Math.max(Math.abs(x-game.px),Math.abs(y-game.py));if(dd>=4&&dd<=6&&gv===0&&!d&&_m91Free(x,y)&&!game.loot.some(l=>l.x===x&&l.y===y)&&!(game.stairs&&game.stairs.x===x&&game.stairs.y===y)&&!(game.stairsUp&&game.stairsUp.x===x&&game.stairsUp.y===y))out.push([x,y]);}}
 return out.length?out[Math.floor(Math.random()*out.length)]:null;}
/* Black Friday Formation: the straight line (8 directions) from the boss toward Dad, up to 4 tiles, stopping at walls and closed doors; null unless Dad is on it */
function _m91Line(e){const ddx=game.px-e.x,ddy=game.py-e.y;if(!(ddx===0||ddy===0||Math.abs(ddx)===Math.abs(ddy)))return null;const n=Math.max(Math.abs(ddx),Math.abs(ddy));if(n<1||n>4)return null;const sx=Math.sign(ddx),sy=Math.sign(ddy),cells=[];
 for(let i=1;i<=4;i++){const x=e.x+sx*i,y=e.y+sy*i;if(x<0||y<0||x>=MAP_W||y>=MAP_H||game.floor.grid[y][x]===1)break;const d=doorAt(x,y);if(d&&!d.open)break;cells.push({x,y});}
 return cells.some(c=>c.x===game.px&&c.y===game.py)?{cells,sx,sy}:null;}
var M91_SPECIALS={
 asst_manager:[
  {id:"help",name:"Can I Help You Find Something",ch:1/4,ok:e=>_m91Dist(e)<=3&&!_m91Lost(),tele:"The Assistant Manager of Lumber makes eye contact. He is about to ask if you need help. Distance is your only defense.",
   land:e=>{if(_m91Lost())return;applyStatus("rooted",1);game.clickPath=[];log("He asks if you need help. You do not. You are now in a nine-minute conversation about deck stain. You lose a turn.","red");}},
  {id:"clip",name:"Laminated Clipboard",ch:1/5,ok:e=>_m91Dist(e)===1,tele:"The Assistant Manager raises the clipboard. It catches the light. Step back.",
   land:e=>{if(_m91Hit(e,"The clipboard is laminated. You now know this personally."))return;_m91Knock(e.x,e.y);}}],
 floor_manager:[
  {id:"upsell",name:"Upsell Cascade",ch:1/4,ok:e=>_m91Dist(e)<=2,tele:"The Floor Manager says \"While we're back here...\" and opens a binder of add-ons. Get out of arm's reach.",
   land:e=>{const g=game.gold|0;if(g<=0){_m91Small(e,2,"Financing approved. You did not apply. You have been approved anyway.");return;}const take=Math.min(g,Math.max(5,Math.min(50,Math.round(g*0.1))));game.gold-=take;const H=_m91HeldMap(),k=String(game.depth);H[k]={g:((H[k]&&H[k].g)||0)+take,n:e.def.name,x:e.x,y:e.y};log("While we're back here... He has sold you an extended warranty on the screws. -"+take+" Moolah. He is holding it for you. He will be holding it until he falls over.","red");}},
  {id:"area",name:"While You're In The Area",ch:1/6,ok:e=>_m91Dist(e)<=3&&!_m91Lost(),tele:"The Floor Manager mentions there is a sale two aisles over. He is about to mention it again.",
   land:e=>{if(_m91Lost())return;game.m91Area=1;log("While you're in the area... you are now taking the long way. Your next step costs an extra turn.","red");}}],
 permit_inspector:[
  {id:"form",name:"Twelve-Page Form",ch:1/4,ok:e=>_m91Dist(e)<=4&&_m91Sees(e),tele:"The Permit Inspector licks his thumb and starts counting pages. Break line of sight.",
   land:e=>{log("He hands you a twelve-page form. He does not hand you a pen. You spend a moment wondering where all the pens in your life went.","red");dtApplyDad("psychic",e.def.name);}},
  {id:"stop",name:"Stop-Work Order",ch:1/6,ok:e=>_m91Dist(e)<=4,tele:"The Permit Inspector reaches for a bright orange sticker.",
   land:e=>{game.m91Stop=game.turn+2;log("STOP-WORK ORDER. No throwing and no setting traps for 2 turns. Your bag is, technically, still permitted.","red");}}],
 tournament_director:[
  {id:"reseed",name:"Bracket Reseed",ch:1/5,ok:e=>_m91Dist(e)<=3,tele:"The Tournament Director lifts a walkie to his mouth and consults the bracket.",
   land:e=>{const t=_m91Reseed();if(!t){log("He tries to move your match. Every field is booked. He is furious about it.","dim");return;}game.px=t[0];game.py=t[1];game.clickPath=[];game.clickDoor=null;computeVis();addFX({kind:"blast",cells:[{x:t[0],y:t[1]}],t:0,life:10,color:"#f4d03f"});log("Your match has been moved to Field Six. Field Six is a rumor. You are now standing on it.","red");}},
  {id:"squawk",name:"Dual Walkie Squawk",ch:1/4,ok:e=>_m91Dist(e)<=3&&!_m91Lost(),tele:"Both of the Tournament Director's walkies start squawking at once. Put some distance between you and the static.",
   land:e=>{if(_m91Small(e,1,"DUAL WALKIE SQUAWK. Two channels. Zero information."))return;if(!_m91Lost())dtApplyDad("zap",e.def.name);}}],
 black_friday_formation:[
  {id:"stampede",name:"Doorbuster Stampede",ch:1/4,ok:e=>!!_m91Line(e),mark:e=>_m91Line(e),tele:"The Black Friday Formation lowers its shoulders and stares down the aisle at you. Get out of the line.",
   land:(e,p)=>{let hit=false;for(const c of p.cells){if(c.x===game.px&&c.y===game.py){hit=true;break;}if(!canMoveEnemy(e,c.x,c.y))break;e.x=c.x;e.y=c.y;}
    if(hit){if(_m91Hit(e,"The doors open. The Formation does not have a goal. It has momentum. It hits you."))return;_m91Knock(game.px-p.sx,game.py-p.sy);}else log("The Formation thunders down the aisle where you were standing a moment ago. It does not have a goal. It has momentum.","dim");}}],
 /* ===== MOB-119 (2026-12-05): bosses 7-11 (helpers _m119* below) ===== */
 referee_final_whistle:[
  {id:"card",name:"Yellow Card",ch:1/4,ok:e=>_m91Dist(e)<=4,tele:"The Referee reaches into his breast pocket. He is not reaching for a pen.",
   land:e=>{e.m119Cards=(e.m119Cards||0)+1;if(e.m119Cards<2){applyStatus("cautioned",3);log("Yellow card. The rule exists. It has always existed. You are Cautioned: your attacks deal half damage for 3 turns.","red");return;}
    const n=_m119Push(e,3),h=Math.max(1,Math.ceil(e.maxhp*0.05));e.hp=Math.min(e.maxhp,e.hp+h);log("Red card. You have been sent off. You remain on the field, but further away."+(n?"":" (There was a wall behind you. The wall has been cautioned.)")+" The Referee recovers "+h+" HP while he writes it down.","red");}},
  {id:"playon",name:"Play On",ch:1/5,cd:8,ok:e=>_m91Dist(e)<=4&&!e.m119PlayOn,tele:"The Referee waves both arms toward the far end of the field. He is about to see nothing.",
   land:e=>{e.m119PlayOn=true;log("PLAY ON. Whatever you do to him next did not happen. He did not see it. Nobody saw it. There is no replay.","red");}}],
 pta_president:[
  {id:"order",name:"Point of Order",ch:1/4,ok:e=>_m91Dist(e)<=4,tele:"The PTA President raises one finger. The agenda is laminated. You are on it.",
   land:e=>{const g=_m119Good();if(g.length){const id=g[Math.floor(Math.random()*g.length)];delete game.statuses[id];log("Point of order. Your good mood was not on the agenda. It has been tabled. ("+STATUSES[id].name+" removed.)","red");return;}
    _m91Small(e,2,"Point of order. You have no good mood to table, so she tables your dignity instead. Psychic damage.");}}],
 birthday_party_deployment:[
  {id:"frosting",name:"Sugar Rush Frosting",ch:1/4,ok:e=>_m91Dist(e)<=5&&_m91Sees(e),mark:e=>_m119Area(),tele:"Someone at the party has picked up the cake. The whole cake. It is being aimed at you. Get out of the marked area.",
   land:(e,p)=>{_m119Frost(e,p);}},
  {id:"pinata",name:"Pinata Swing",ch:1/5,ok:e=>_m91Dist(e)<=2,mark:e=>_m119Ring(e),tele:"A child is handed a stick and a blindfold. The pinata is nowhere near the child. You are near the child. Step out of the marked tiles.",
   land:(e,p)=>{if(p.cells.some(c=>c.x===game.px&&c.y===game.py)){_m91Hit(e,"The pinata swing connects. Not with the pinata.");}else log("The stick whistles through the air where you were standing. The pinata remains unharmed. It always does.","dim");}}],
 assembly_instructions_final:[
  {id:"step17",name:"Step 17",ch:1/4,ok:e=>_m91Dist(e)===1,tele:"The Assembly Instructions unfold to Step 17. The page is sharp. Step back.",
   land:e=>{if(_m91Small(e,1,"Step 17 is not a step. Step 17 is a reckoning. Also a paper cut."))return;dtApplyDad("bleed",e.def.name);}},
  {id:"hardware",name:"Leftover Hardware",ch:1/4,ok:e=>_m91Dist(e)<=4&&game.traps.filter(t=>t.m119&&!t.sprung).length<3&&!!_m119HardwareTile(),tele:"The Assembly Instructions count the leftover pieces. There should be none. There are three.",
   land:e=>{const t=_m119HardwareTile(),d=TRAPS_DEF.find(x=>x.id==="lego");if(!t||!d||game.traps.filter(x=>x.m119&&!x.sprung).length>=3){log("Three screws remain. They roll under the couch. Nobody will ever see them again.","dim");return;}game.traps.push({x:t[0],y:t[1],def:d,sprung:false,known:true,m119:1});addFX({kind:"blast",cells:[{x:t[0],y:t[1]}],t:0,life:10,color:"#f4d03f"});log("Three screws remain. The BILVAK appears complete. The screws are now on the floor, next to you, as Scattered Building Bricks.","red");}}],
 neighborhood_watch_captain:[
  {id:"flash",name:"Flashlight in the Face",ch:1/4,ok:e=>_m91Dist(e)<=5&&_m91Sees(e)&&_m119Straight(e)&&!hasStatus("blind"),tele:"The Neighborhood Watch Captain clicks his flashlight on and off, twice, to be sure. Get out of his line.",
   land:e=>{if(!(_m91Dist(e)<=5&&_m91Sees(e)&&_m119Straight(e))){log("The flashlight beam sweeps the spot where you were. He writes down that the spot looked suspicious.","dim");return;}applyStatus("blind",2);log("The flashlight was purchased for this purpose. You are Blinded for 2 turns.","red");}},
  {id:"binder",name:"You Are In The Binder",ch:1/5,cd:10,ok:e=>_m91Dist(e)<=6&&_m91Sees(e)&&!hasStatus("binder"),tele:"The Neighborhood Watch Captain opens a very thick binder and licks his thumb.",
   land:e=>{applyStatus("binder",5);log("He opens the binder. You are in it. You have always been in it. For 5 turns, every creature on this floor knows exactly where you are.","red");}}],
 /* ===== MOB-126 (2026-12-18): the HOA President's own three; m126Turn below deals these and every special above ===== */
 hoa_president:[
  {id:"email",name:"Per My Previous Email",every:8,ok:e=>true,tele:"The HOA President opens a laptop. She is typing. She has been typing since 2021. No distance will help you. A Dadism might, afterward.",
   land:e=>{const inv=hasStatus("invincible");if(_m91Small(e,2,"Per my previous email. The damage is psychic. It is also cc'd to the board."))return;if(!inv)dtApplyDad("psychic",e.def.name);}},
  {id:"lawn",name:"Lawn Measurement",ok:e=>_m91Dist(e)<=5&&_m91Sees(e)&&!_m91Lost(),mark:e=>_m119Area(),tele:"The HOA President unspools yellow survey tape around you and kneels with a ruler. Get out of the marked area.",
   land:(e,p)=>{if(!p.cells.some(c=>c.x===game.px&&c.y===game.py)){log("She measures the grass where you were standing. It is 4.1 inches. The violation is recorded against the grass.","dim");return;}
    const inv=hasStatus("invincible");if(_m91Small(e,3,"Your grass is 4.1 inches. The covenant says 4. She has a ruler. She has always had a ruler."))return;if(inv||_m91Lost())return;if(applyStatus("rooted",1)){game.clickPath=[];log("You are asked to hold still for the measurement. You lose a turn.","red");}}},
  {id:"sec47",name:"Section 47, No Heroes",every:12,ok:e=>_m91Dist(e)<=6&&_m91Sees(e)&&!hasStatus("sec47"),tele:"The HOA President licks a thumb and turns to Section 47. She has waited since 2006 to read it aloud. Break line of sight.",
   land:e=>{const G=_m119Good(),n=G.map(id=>STATUSES[id].name);for(const id of G)delete game.statuses[id];applyStatus("sec47",9999);log("Section 47 is read aloud. You are not, technically, permitted to be a hero."+(n.length?" Removed: "+n.join(", ")+".":"")+(hasStatus("sec47")?" Your next Dadism costs double Patience.":""),"red");}}]
};
/* MOB-126: the HOA President. 1 boss turn in 3 (cooldown 2) she draws from a deck of every special in M91_SPECIALS (hers included),
   shuffled on the floor's seed: the first card left that fits her range is played and leaves the deck; an empty deck is reshuffled.
   Below 50% HP every other special is one of her own, outside the deck. Borrowed specials run the original boss's land() while
   _m126Cast is set, so log() rewords that boss's lines for her (M126_BORROW in js/data.js). Email and Section 47 also keep their own
   cooldown (every: turns since it last landed). All of it lives on the boss (m126*), like the other boss flags: no save-format change. */
var M126_CH=1/3,M126_CD=2,_m126Cast=null;
function _m126Say(t){const B=M126_BORROW[_m126Cast];if(!B||typeof t!=="string")return t;for(const[a,b]of B.say||[])t=t.split(a).join(b);return B.on.some(s=>t.indexOf(s)===0)?t+M126_TAG:t;}
function _m126Card(id){for(const b in M91_SPECIALS){const sp=M91_SPECIALS[b].find(s=>s.id===id);if(sp)return sp;}return null;}
function _m126Own(id){return M91_SPECIALS.hoa_president.some(s=>s.id===id);}
function _m126Deck(e){const a=[];for(const b in M91_SPECIALS)for(const s of M91_SPECIALS[b])a.push(s.id);const n=e.m126N|0,r=mulberry32(((game.seed|0)^0x12647)+game.depth*104729+n*7919);e.m126N=n+1;
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function _m126Fits(e,id){const sp=_m126Card(id);if(!sp)return false;const at=e.m126At&&e.m126At[id];if(sp.every&&typeof at==="number"&&game.turn-at<sp.every)return false;return !!sp.ok(e);}
function _m126Draw(e){if(e.hp<e.maxhp*0.5&&!e.m126Alt){const o=M91_SPECIALS.hoa_president.map(s=>s.id).filter(id=>_m126Fits(e,id));if(o.length){e.m126Alt=1;return o[Math.floor(Math.random()*o.length)];}}
 if(!e.m126Deck||!e.m126Deck.length)e.m126Deck=_m126Deck(e);const i=e.m126Deck.findIndex(id=>_m126Fits(e,id));if(i<0)return null;e.m126Alt=0;return e.m126Deck.splice(i,1)[0];}
function _m126Land(e,sp,p){_m126Cast=_m126Own(sp.id)?null:sp.id;try{sp.land(e,p);}finally{_m126Cast=null;}}
function m126Turn(e){
 if(e.m91p){const p=e.m91p;e.m91p=null;e.m91cd=M126_CD;const sp=_m126Card(p.id);if(!sp)return false;if(sp.every)e.m126At=Object.assign({},e.m126At,{[sp.id]:game.turn});
  if(!p.cells&&!sp.ok(e)){log(e.def.name+" winds up the "+sp.name+" and finds you are not where you were. She makes a note of it.","dim");return true;}
  _m126Land(e,sp,p);
  if(sp.id==="order"&&mode===State.PLAY&&e.hp>0&&Math.random()<1/3&&sp.ok(e)){log("She seconds the motion herself. The motion carries."+M126_TAG,"red");_m126Land(e,sp,p);}
  return true;}
 if((e.m91cd||0)>0){e.m91cd--;return false;}
 if(Math.random()>=M126_CH)return false;const id=_m126Draw(e);if(!id)return false;const sp=_m126Card(id),m=sp.mark?sp.mark(e):null;
 e.m91p={id};if(m){e.m91p.cells=m.cells;e.m91p.sx=m.sx;e.m91p.sy=m.sy;}
 log(_m126Own(id)?sp.tele:M126_BORROW[id].tele,"gold");addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:10,color:"#f4d03f"});return true;}
/* Section 47: the next Dadism costs double (never more than a full Patience bar, so it can always be paid); shown in the Book of Dadvice too */
function m126Dz(d){if(!d||!hasStatus("sec47"))return d;const o=Object.assign({},d);o.cost=Math.max(d.cost||0,Math.min((d.cost||0)*2,game.maxmoxie));return o;}
function m126Sweep(){if(!hasStatus("sec47")||game.enemies.some(e=>e.def&&e.def.id==="hoa_president"&&e.hp>0))return;delete game.statuses.sec47;log("Section 47 no longer applies. In the margin, in crayon: \"my dad IS a hero. i checked.\"","grn");}
/* MOB-119 helpers */
function _m119Push(e,n){const dx=Math.sign(game.px-e.x),dy=Math.sign(game.py-e.y);if(!dx&&!dy)return 0;let k=0;for(let i=0;i<n;i++){const nx=game.px+dx,ny=game.py+dy;if(!_m91Free(nx,ny))break;game.px=nx;game.py=ny;k++;}if(k){game.clickPath=[];game.clickDoor=null;computeVis();}return k;}
function _m119Good(){return Object.keys(game.statuses).filter(id=>STATUSES[id]&&STATUSES[id].bad===false&&id!=="ashy");}
function _m119Straight(e){const a=game.px-e.x,b=game.py-e.y;return a===0||b===0||Math.abs(a)===Math.abs(b);}
function _m119Area(){const cells=[];for(let y=game.py-1;y<=game.py+1;y++)for(let x=game.px-1;x<=game.px+1;x++){if(x<0||y<0||x>=MAP_W||y>=MAP_H||game.floor.grid[y][x]===1)continue;cells.push({x,y});}return {cells,sx:0,sy:0};}
function _m119Ring(e){const cells=[];for(let y=e.y-1;y<=e.y+1;y++)for(let x=e.x-1;x<=e.x+1;x++){if(x===e.x&&y===e.y)continue;if(x<0||y<0||x>=MAP_W||y>=MAP_H||game.floor.grid[y][x]===1)continue;cells.push({x,y});}return {cells,sx:0,sy:0};}
function _m119Frost(e,p){addFX({kind:"blast",cells:p.cells,t:0,life:12,color:"#f7b2d9"});
 for(const c of game.enemies.slice()){if(c===e||c.hp<=0||c.isDog)continue;if(!p.cells.some(q=>q.x===c.x&&q.y===c.y))continue;c.hp-=2;c.shownHP=true;if(c.hp<=0){game.enemies=game.enemies.filter(x=>x!==c);if(game.vis&&game.vis[c.y]&&game.vis[c.y][c.x])log(c.def.name+" disappears under the frosting. It is not coming back for seconds.","dim");}else applyTo(c,"soaked");}
 if(p.cells.some(q=>q.x===game.px&&q.y===game.py)){if(_m91Small(e,2,"Someone has thrown the cake. It was the wrong cake. It is now everyone's cake. You are Frosted"))return;applyStatus("soaked",3);}
 else log("The cake lands where you were standing. It was the wrong cake. It is now the floor's cake.","dim");}
function _m119HardwareTile(){const out=[];for(const[a,b]of M86_RING){const x=game.px+a,y=game.py+b;if(!_m91Free(x,y))continue;if(game.loot.some(l=>l.x===x&&l.y===y))continue;if(doorAt(x,y))continue;if(game.stairs&&game.stairs.x===x&&game.stairs.y===y)continue;if(game.stairsUp&&game.stairsUp.x===x&&game.stairsUp.y===y)continue;out.push([x,y]);}return out.length?out[Math.floor(Math.random()*out.length)]:null;}
/* PTA President: right after one of her specials lands, 1 in 3 she seconds it and it lands again at once */
function _m119Second(e,sp,p){if(mode!==State.PLAY||!e.def||e.def.id!=="pta_president"||e.hp<=0)return;if(Math.random()>=1/3)return;if(!sp.ok(e))return;log("She seconds the motion. The motion carries.","red");sp.land(e,p);}
/* Birthday Party: once per fight, below 25% HP, a child hands Dad a drawing (+3 HP; costs the boss nothing) */
function _m119Drawing(e){if(!e.def||e.def.id!=="birthday_party_deployment"||e.m119Draw||!(e.hp<e.maxhp*0.25))return;e.m119Draw=1;const h=Math.min(3,Math.max(0,game.maxhp-game.hp));game.hp+=h;log("A kid hands you a drawing. It says MY DAD IS THE BEST DAD. It is not your kid. It is still correct. +"+h+" HP.","grn");}
/* Assembly Instructions: the leftover bricks go away when no living boss is left on the floor */
function m119HardwareSweep(){if(!game.traps.some(t=>t.m119))return;if(game.enemies.some(e=>e.isBoss&&e.hp>0))return;const n=game.traps.filter(t=>t.m119&&!t.sprung).length;game.traps=game.traps.filter(t=>!t.m119);if(n)log("With the "+(game.depth>=MAXDEPTH?"HOA President":"Instructions")+" defeated, the leftover hardware is no longer anyone's problem. It vanishes, as hardware does.","dim");}
/* returns true when the boss spent its turn on a special (announce or land) */
/* ===== MOB-26 (2026-12-24): the Garage (As Entity) throws boxes =====
   Floor 10 boss. On a boss turn with Dad 2-5 tiles away (Chebyshev), in view and in line of sight, 1 in 4 (then 2 boss turns off) it
   throws a box (numbers and lines in M26_BOX, js/data.js): 2 damage through _m91Small (Maximum Dad Relief blocks the damage, not the
   box), and the box lands on the tile in front of Dad on the line from the boss; if that tile is not free, on another free tile next to
   Dad that is closer to the boss; never a door, stairs, trap, item, water or the companion; with no free tile it bursts (no box).
   A box (game.m26 = [{x,y,hp,l}], at most 6 on the floor) blocks its tile for everyone (canStep) and paths go around it; Dad breaks it
   by walking into it (one swing per turn, Dad's attack roll, no DEF; weapon wear as on any hit). The first box broken in a run holds a
   kid's drawing (+3 HP). Boxes are kept in the floor cache (field m26; missing = none) and are not in the run save: Continue rebuilds
   the floor Dad stands on, boss included. Rolls use Math.random like the rest of combat. Not in M91_SPECIALS, so not in the HOA
   President's deck. */
var M26_STATS={throw:0,land:0,burst:0,hit:0,broke:0};/* counts for the harness (not saved) */
function m26At(x,y){const B=game&&game.m26;if(!B||!B.length)return null;for(const b of B)if(b.x===x&&b.y===y&&b.hp>0)return b;return null;}
function _m26Ln(s,o){return String(s).replace(/\{(\w)\}/g,(m,k)=>o&&o[k]!==undefined?o[k]:m);}
function m26From(a){if(!Array.isArray(a)||typeof M26_BOX==="undefined")return [];return a.filter(b=>b&&Number.isInteger(b.x)&&Number.isInteger(b.y)&&b.x>=0&&b.y>=0&&b.x<MAP_W&&b.y<MAP_H&&typeof b.hp==="number"&&b.hp>0&&game.floor&&game.floor.grid[b.y]&&game.floor.grid[b.y][b.x]===0).map(b=>({x:b.x,y:b.y,hp:Math.min(M26_BOX.hp,Math.ceil(b.hp)),l:Math.max(0,b.l|0)}));}
function _m26Ok(x,y){if(!_m91Free(x,y))return false;if(game.loot.some(l=>l.x===x&&l.y===y))return false;if(doorAt(x,y))return false;if(game.stairs&&game.stairs.x===x&&game.stairs.y===y)return false;if(game.stairsUp&&game.stairsUp.x===x&&game.stairsUp.y===y)return false;return true;}
function _m26Line(e){const cells=[];let x0=e.x,y0=e.y;const x1=game.px,y1=game.py,dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let err=dx-dy,n=0;while((x0!==x1||y0!==y1)&&n++<12){const e2=2*err;if(e2>-dy){err-=dy;x0+=sx;}if(e2<dx){err+=dx;y0+=sy;}cells.push({x:x0,y:y0});}return cells;}
function _m26Spot(e,cells){const f=cells.length>=2?cells[cells.length-2]:null;if(f&&_m26Ok(f.x,f.y))return f;const d0=_m91Dist(e),out=[];
 for(let y=game.py-1;y<=game.py+1;y++)for(let x=game.px-1;x<=game.px+1;x++){if(x===game.px&&y===game.py)continue;if(Math.max(Math.abs(x-e.x),Math.abs(y-e.y))>=d0)continue;if(!_m26Ok(x,y))continue;out.push({x,y,k:f?Math.max(Math.abs(x-f.x),Math.abs(y-f.y)):0});}
 out.sort((a,b)=>a.k-b.k);return out.length?{x:out[0].x,y:out[0].y}:null;}
/* the boss's turn; true = it threw (the turn is spent) */
function m26Turn(e){if(!e||!e.def||e.def.id!=="garage_entity"||e.hp<=0||typeof M26_BOX==="undefined")return false;const C=M26_BOX;if((e.m26cd||0)>0){e.m26cd--;return false;}
 const d=_m91Dist(e);if(d<C.min||d>C.max||!_m91Sees(e)||!losClear(e.x,e.y,game.px,game.py))return false;if((game.m26||[]).filter(b=>b.hp>0).length>=C.cap)return false;if(Math.random()>=C.ch)return false;
 e.m26cd=C.cd;_m26Throw(e);return true;}
function _m26Throw(e){const C=M26_BOX;M26_STATS.throw++;const li=Math.floor(Math.random()*C.labels.length),cells=_m26Line(e),spot=_m26Spot(e,cells);
 if(typeof addFX==="function"&&typeof SPR_M26_BOX!=="undefined"){const fc=[];for(const c of cells){fc.push(c);if(spot&&c.x===spot.x&&c.y===spot.y)break;}addFX({kind:"proj",cells:fc,i:0,life:fc.length*2+2,spr:SPR_M26_BOX});}
 if(_m91Small(e,C.dmg,_m26Ln(C.throwLn,{l:C.labels[li]})))return;if(mode!==State.PLAY)return;
 if(spot&&_m26Ok(spot.x,spot.y)){if(!Array.isArray(game.m26))game.m26=[];game.m26.push({x:spot.x,y:spot.y,hp:C.hp,l:li});M26_STATS.land++;game.clickPath=[];game.clickDoor=null;log(C.landLn,"dim");}
 else{M26_STATS.burst++;log(C.burstLn,"dim");}}
/* Dad walks into a box; true = the turn was already spent (a fumble) */
function m26Hit(b){const C=M26_BOX;if(typeof dadAnimAttack==="function")dadAnimAttack(b.x-game.px,b.y-game.py);if(tryFumble("your swing at the box"))return true;
 let dmg=Math.max(1,roll(effAtk()));if(hasStatus("cautioned"))dmg=Math.max(1,Math.floor(dmg/2));b.hp-=dmg;M26_STATS.hit++;addFX({kind:"blast",cells:[{x:b.x,y:b.y}],t:0,life:7,color:"#ffffff"});m146Hit();/* MOB-146: a swing is a swing */
 if(b.hp>0){log(_m26Ln(C.hitLn,{d:dmg,h:b.hp}),"ink");return false;}
 game.m26=(game.m26||[]).filter(x=>x!==b);M26_STATS.broke++;
 if(!game._m26k){game._m26k=1;const h=Math.min(3,Math.max(0,game.maxhp-game.hp));game.hp+=h;log(C.kidLn+(h>0?" +"+h+" HP.":""),"grn");}
 else log(_m26Ln(C.breakLn,{c:C.contents[Math.floor(Math.random()*C.contents.length)]}),"dim");return false;}
/* MOB-27 (KBP 2026-11-09; first pass): puzzle floors. Each biome has M27_PER_BIOME (2) puzzle floors per run, picked from the run seed
   (own mulberry32 stream; never Floor 1, a vendor, boss or water floor), one a bridge keeper and one a box puzzle (m27Floors; nothing saved).
   The first time Dad reaches one, a notice card opens (m27Intro). The puzzle sits in a room other than the arrival or exit room and the
   locked vault (m27Place, own stream; called at the end of buildFloor and _restoreFloorFromCache).
   KEEPER: an old man in a bathrobe stands on an inner tile of the room (never on the room's middle lines, so he blocks no corridor). Walking
   into him (no turn) asks three typed questions on the shared question card (openAsk): his name and a second question (M27_Q2) take any
   answer (the swallow question has a way out: "African or European"); the third is "What is your favorite color?". Right = a basic color
   (M27_BASIC) the chosen Dad is wearing (M27_WEAR). A shade (M27_SHADES, or a basic color with a word added, "steel blue", "bluish") gets
   "What the...That's a made up color." and is wrong. A wrong answer costs M27_HP_COST of max HP (never below 1 HP) and ends the questions;
   after that he asks only the color. Right: he leaves, the prize goes in the bag.
   BOXES: 1 box (House to Vastco) or 2 (Soccer Complex on) and as many mats inside the room's inner area (the room minus its 1-tile edge, so
   a box never blocks a doorway or the way around it). Walking straight into a box pushes it one tile (one turn) when the tile beyond is
   inside the inner area and empty; diagonally, or into anything, it does not move (no turn). Every layout is checked solvable (m27Solve,
   breadth-first, Dad confined to the room). All boxes on mats = solved: the prize goes in the bag. Leaving and coming back resets an
   unsolved puzzle (it is rebuilt from the seed), which is the way out of a box wedged in a corner.
   Saved: game.m27 {d: floors solved, i: notices shown, t: wrong answers per floor} (run field m27; missing = none), keyed like the
   thermostats ("a" + depth in an Ascent). The puzzle itself (game.m27p) is rebuilt, never saved. Prize = pickLoot ten floors deeper. */
var M27_STATS={plan:0,keeper:0,boxes:0,ask:0,right:0,wrong:0,shade:0,swallow:0,push:0,solved:0,nolay:0};/* counts for the harness (not saved) */
function m27Key(){return (game.ascent?"a":"")+game.depth;}
function m27New(){return {d:[],i:[],t:{}};}
function m27From(o){const r=m27New();if(!o||typeof o!=="object")return r;const ok=a=>Array.isArray(a)?a.filter(k=>typeof k==="string"&&k.length>0&&k.length<6).slice(0,400):[];r.d=ok(o.d);r.i=ok(o.i);
 if(o.t&&typeof o.t==="object")for(const k of Object.keys(o.t))if(k.length<6&&Number.isInteger(o.t[k])&&o.t[k]>0)r.t[k]=Math.min(99,o.t[k]);return r;}
function m27St(){if(!game.m27||typeof game.m27!=="object"||!Array.isArray(game.m27.d))game.m27=m27From(game.m27);return game.m27;}
var _m27FC=null;
function m27Floors(){if(!game||typeof M27_PER_BIOME==="undefined")return {};const W=game.waterFloors||[],ck=(game.seed>>>0)+":"+(game.ascent?1:0)+":"+W.join(",");if(_m27FC&&_m27FC.k===ck)return _m27FC.f;const out={},n=Math.max(1,Math.min(3,M27_PER_BIOME|0));
 for(let b=0;b<10;b++){const r=mulberry32((((game.seed>>>0)^0x27B0C5E5)+b*7919+(game.ascent?13:0))>>>0),C=[];
  for(let d=b*10+1;d<=b*10+9;d++){if(d===1||isVendorFloor(d)||BOSSES.some(x=>x.floor===d)||W.includes(d))continue;C.push(d);}
  for(let i=C.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=C[i];C[i]=C[j];C[j]=t;}
  const a=r()<0.5?"keeper":"boxes",z=a==="keeper"?"boxes":"keeper";for(let i=0;i<n&&i<C.length;i++)out[C[i]]=i%2?z:a;}
 _m27FC={k:ck,f:out};return out;}
function m27Type(){return game?m27Floors()[game.depth]||null:null;}
function m27Post(){const B=typeof M27_BIOME!=="undefined"&&M27_BIOME[keyBiomeFor(game.depth)];return B?B.p:"the Stairs";}
function m27BoxAt(x,y){const P=game&&game.m27p;if(!P||P.t!=="boxes")return null;for(const b of P.B)if(b.x===x&&b.y===y)return b;return null;}
function m27KeeperAt(x,y){const P=game&&game.m27p;return !!(P&&P.t==="keeper"&&P.x===x&&P.y===y);}
function m27At(x,y){return m27KeeperAt(x,y)||!!m27BoxAt(x,y);}
/* tiles other placements leave alone: the whole box-puzzle room, or the keeper's tile */
function m27Keep(x,y){const P=game&&game.m27p;if(!P)return false;if(P.t==="keeper")return P.x===x&&P.y===y;const R=P.room;return x>=R.x&&x<R.x+R.w&&y>=R.y&&y<R.y+R.h;}
/* Continue puts Dad back where he saved; if a rebuilt box or the keeper stands there, Dad steps to the nearest free tile */
function m27Settle(){if(!game||!game.m27p||!m27At(game.px,game.py))return;const x=game.px,y=game.py;for(let r=1;r<8;r++)for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++){if(Math.max(Math.abs(xx-x),Math.abs(yy-y))!==r)continue;if(!game.floor.grid[yy]||game.floor.grid[yy][xx]!==0||!canStep(xx,yy)||onStairs(xx,yy))continue;game.px=xx;game.py=yy;return;}}
function m27MatAt(x,y){const P=game&&game.m27p;return !!(P&&P.t==="boxes"&&P.P.some(p=>p.x===x&&p.y===y));}
/* what stops Dad on a puzzle-room tile (beyond walls): fixed objects only; loot can be walked over */
function _m27Fixed(x,y){return (game.fountains||[]).concat(game.healFountains||[]).some(o=>o.x===x&&o.y===y)||(game.vendor&&game.vendor.x===x&&game.vendor.y===y)||_m125At(x,y)||onStairs(x,y)||!!doorAt(x,y);}
function _m27Busy(x,y){return _m27Fixed(x,y)||game.loot.some(l=>l.x===x&&l.y===y)||(game.traps||[]).some(t=>!t.sprung&&t.x===x&&t.y===y)||(typeof lawnAt==="function"&&!!lawnAt(x,y))||(typeof thFootAt==="function"&&thFootAt(x,y));}
/* can a box move onto (x,y) right now */
function m27Free(P,x,y){if(x<P.r.x0||x>P.r.x1||y<P.r.y0||y>P.r.y1)return false;if(!game.floor.grid[y]||game.floor.grid[y][x]!==0)return false;if(x===game.px&&y===game.py)return false;if(m27BoxAt(x,y))return false;
 if(game.enemies.some(e=>e.x===x&&e.y===y))return false;if(game.ally&&game.ally.x===x&&game.ally.y===y)return false;if(_m27Busy(x,y))return false;if(m26At(x,y))return false;if(typeof m128At==="function"&&m128At(x,y))return false;return true;}
/* breadth-first solver over (Dad, boxes) inside the room; from = Dad's tile; returns the moves [[dx,dy],...] or null */
function m27Solve(P,from,cap){const rm=P.room,W=rm.w,H=rm.h,N=W*H,nb=P.B.length;if(!nb||nb>2)return null;const id=(x,y)=>(y-rm.y)*W+(x-rm.x),inR=(x,y)=>x>=rm.x&&x<rm.x+W&&y>=rm.y&&y<rm.y+H;
 const dadOk=new Uint8Array(N),boxOk=new Uint8Array(N),mat=new Uint8Array(N);
 for(let y=rm.y;y<rm.y+H;y++)for(let x=rm.x;x<rm.x+W;x++){const c=id(x,y),g=game.floor.grid[y]&&game.floor.grid[y][x]===0&&!_m27Fixed(x,y)&&!m26At(x,y);dadOk[c]=g?1:0;boxOk[c]=g&&x>=P.r.x0&&x<=P.r.x1&&y>=P.r.y0&&y<=P.r.y1&&!game.loot.some(l=>l.x===x&&l.y===y)&&!(typeof lawnAt==="function"&&lawnAt(x,y))?1:0;}
 for(const p of P.P)mat[id(p.x,p.y)]=1;if(!from||!inR(from.x,from.y))return null;
 const enc=(d,b)=>nb===1?d+N*b[0]:d+N*(Math.min(b[0],b[1])+N*Math.max(b[0],b[1])),SZ=nb===1?N*N:N*N*N;
 const seen=new Uint8Array(SZ),par=new Int32Array(SZ).fill(-1),mv=new Int8Array(SZ);const D=[[0,-1],[0,1],[-1,0],[1,0]];
 const b0=P.B.map(b=>id(b.x,b.y)),d0=id(from.x,from.y),k0=enc(d0,b0);seen[k0]=1;let q=[[d0,b0]],qi=0,found=-1,n=0;const done=b=>b.every(c=>mat[c]);
 if(done(b0))return [];
 while(qi<q.length){const [d,b]=q[qi++];if(++n>(cap||150000))return null;const dx0=d%W,dy0=(d/W)|0;
  for(let i=0;i<4;i++){const nx=dx0+D[i][0],ny=dy0+D[i][1];if(nx<0||ny<0||nx>=W||ny>=H)continue;const c=ny*W+nx;if(!dadOk[c])continue;let nbx=b;const bi=b.indexOf(c);
   if(bi>=0){const tx=nx+D[i][0],ty=ny+D[i][1];if(tx<0||ty<0||tx>=W||ty>=H)continue;const t=ty*W+tx;if(!boxOk[t]||b.includes(t))continue;nbx=b.slice();nbx[bi]=t;}
   const k=enc(c,nbx);if(seen[k])continue;seen[k]=1;par[k]=enc(d,b);mv[k]=i;if(done(nbx)){found=k;break;}q.push([c,nbx]);}
  if(found>=0)break;}
 if(found<0)return null;const out=[];let k=found;while(k!==k0){out.unshift(D[mv[k]].slice());k=par[k];}return out;}
/* the room's free edge tiles (where Dad can stand to start) */
function _m27Edge(P){const rm=P.room,o=[];for(let y=rm.y;y<rm.y+rm.h;y++)for(let x=rm.x;x<rm.x+rm.w;x++){if(x>rm.x&&x<rm.x+rm.w-1&&y>rm.y&&y<rm.y+rm.h-1)continue;if(game.floor.grid[y][x]!==0||_m27Fixed(x,y))continue;o.push({x,y});}return o;}
function _m27Shoo(x,y){const who=game.enemies.filter(e=>e.x===x&&e.y===y);if(game.ally&&game.ally.x===x&&game.ally.y===y)who.push(game.ally);
 for(const o of who){let best=null;for(let r=1;r<8&&!best;r++)for(let yy=y-r;yy<=y+r&&!best;yy++)for(let xx=x-r;xx<=x+r;xx++){if(Math.max(Math.abs(xx-x),Math.abs(yy-y))!==r)continue;if(!game.floor.grid[yy]||game.floor.grid[yy][xx]!==0||!canStep(xx,yy)||onStairs(xx,yy)||m27MatAt(xx,yy))continue;if(game.ally&&game.ally.x===xx&&game.ally.y===yy)continue;best={x:xx,y:yy};break;}if(best){o.x=best.x;o.y=best.y;}}}
function m27Place(f,fresh){game.m27p=null;if(!game||!f||!f.rooms||f.rooms.length<3||typeof M27_TXT==="undefined")return;let ty=m27Type();if(!ty)return;const st=m27St(),k=m27Key();if(st.d.includes(k))return;
 const r=mulberry32((((game.seed>>>0)^0x2700B0E5)+game.depth*104729+(game.ascent?31:0))>>>0),R=f.rooms,start=game.ascent?R.length-1:0,exit=game.ascent?0:R.length-1;
 const ld=(game.doors||[]).find(d=>d.locked)||(game.secrets||[]).find(z=>z.hiddenLock),vri=ld&&ld.ri>=0?ld.ri:-1;
 const C=[];R.forEach((rm,i)=>{if(i===start||i===exit||i===vri)return;for(let y=rm.y;y<rm.y+rm.h;y++)for(let x=rm.x;x<rm.x+rm.w;x++)if(f.grid[y][x]!==0||onStairs(x,y))return;C.push(rm);});
 for(let i=C.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=C[i];C[i]=C[j];C[j]=t;}
 const B=typeof M27_BIOME!=="undefined"&&M27_BIOME[keyBiomeFor(game.depth)],labels=(B&&B.l)||["BOXES"],bi=Math.min(9,Math.floor((game.depth-1)/10));
 if(ty==="boxes"){const nb=bi>=4?2:1;
  for(const rm of C){if(rm.w<5||rm.h<5)continue;const I={x0:rm.x+1,y0:rm.y+1,x1:rm.x+rm.w-2,y1:rm.y+rm.h-2};
   if(fresh)game.traps=game.traps.filter(t=>t.sprung||t.x<I.x0||t.x>I.x1||t.y<I.y0||t.y>I.y1);
   const cells=[];for(let y=I.y0;y<=I.y1;y++)for(let x=I.x0;x<=I.x1;x++)if(!_m27Busy(x,y)&&!m26At(x,y))cells.push({x,y});if(cells.length<nb*2+1)continue;
   const corners=[{x:rm.x,y:rm.y},{x:rm.x+rm.w-1,y:rm.y},{x:rm.x,y:rm.y+rm.h-1},{x:rm.x+rm.w-1,y:rm.y+rm.h-1}].filter(c=>!_m27Busy(c.x,c.y));if(!corners.length)continue;
   for(let t=0;t<14;t++){const pick=cells.slice();for(let i=pick.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),q=pick[i];pick[i]=pick[j];pick[j]=q;}
    const bx=pick.slice(0,nb),mt=pick.slice(nb,nb*2);if(bx.some(b=>mt.some(m=>Math.max(Math.abs(b.x-m.x),Math.abs(b.y-m.y))<2)))continue;
    const P={t:"boxes",room:{x:rm.x,y:rm.y,w:rm.w,h:rm.h},r:I,B:bx.map((b,i)=>({x:b.x,y:b.y,l:labels[(i+Math.floor(r()*labels.length))%labels.length]})),P:mt.map(m=>({x:m.x,y:m.y})),z:corners[Math.floor(r()*corners.length)],solved:false};
    const E=_m27Edge(P);if(!E.length)continue;P.s=E[0];const sol=m27Solve(P,P.s,60000);if(!sol||sol.length<6)continue;
    game.m27p=P;P.B.forEach(b=>_m27Shoo(b.x,b.y));M27_STATS.boxes++;if(fresh)M27_STATS.plan++;return;}}
  M27_STATS.nolay++;ty="keeper";}
 for(const rm of C){const cx=Math.floor(rm.x+rm.w/2),cy=Math.floor(rm.y+rm.h/2),L=[];
  for(let y=rm.y+1;y<rm.y+rm.h-1;y++)for(let x=rm.x+1;x<rm.x+rm.w-1;x++){if(x===cx||y===cy||x===rm.cx||y===rm.cy)continue;if(_m27Busy(x,y)||m26At(x,y))continue;L.push({x,y});}
  if(!L.length)continue;const c=L[Math.floor(r()*L.length)];game.m27p={t:"keeper",x:c.x,y:c.y,room:{x:rm.x,y:rm.y,w:rm.w,h:rm.h}};_m27Shoo(c.x,c.y);M27_STATS.keeper++;if(fresh)M27_STATS.plan++;return;}
 M27_STATS.nolay++;}
/* the notice card, once per puzzle floor; waits for any card already open */
function m27Intro(){if(!game||mode!==State.PLAY||!game.m27p||(game.gar&&game.gar.at)||typeof openMenu!=="function")return false;const st=m27St(),k=m27Key();if(st.i.includes(k))return false;
 const open=pendingMenu||pendingConfirm;if(open){if(!open._m27){open._m27=1;const pv=open.then;open.then=pv?function(){pv();m27Intro();}:m27Intro;}return false;}
 st.i.push(k);game.clickPath=[];const P=game.m27p,kp=P.t==="keeper";
 openMenu('<span class="l-gold">'+(kp?"A NOTICE, TAPED TO THE WALL":"A NOTICE, LAMINATED")+'</span><br>'+_m26Ln(kp?M27_TXT.introKeeper:M27_TXT.introBoxes,{p:m27Post().toUpperCase()}),[{label:M27_TXT.introOk,fn:()=>{}}]);if(typeof cfBtns!=="undefined"&&cfBtns)cfBtns.innerHTML="";
 log(kp?M27_TXT.logKeeper:M27_TXT.logBoxes,"blu");return true;}
/* Dad walks into a puzzle tile; true = handled (tryMove stops) */
function m27Bump(nx,ny,dx,dy){const P=game.m27p;if(!P)return false;
 if(P.t==="keeper"){if(P.x!==nx||P.y!==ny)return false;game.clickPath=[];game.clickDoor=null;m27Ask();return true;}
 const b=m27BoxAt(nx,ny);if(!b)return false;game.clickPath=[];game.clickDoor=null;
 if(dx&&dy){log(M27_TXT.diag,"dim");return true;}
 if(hasStatus("frozensolid")||hasStatus("rooted"))return false;/* tryMove's own Frozen lines take the turn */
 const tx=nx+dx,ty=ny+dy;if(!m27Free(P,tx,ty)){log(M27_TXT.stuck,"dim");return true;}
 if(tryFumble("the box"))return true;
 b.x=tx;b.y=ty;M27_STATS.push++;game.px=nx;game.py=ny;if(typeof dadAnimAttack==="function")dadAnimAttack(dx,dy);
 if(m27MatAt(tx,ty))log(M27_TXT.mat,"dim");else if(!P.pl){P.pl=1;log(_m26Ln(M27_TXT.push,{l:b.l}),"dim");}
 if(!P.solved&&P.P.every(p=>m27BoxAt(p.x,p.y)))m27Solved(P);
 kneePainTick();if(game.hp<=0)return true;endTurn();return true;}
function m27Solved(P){P.solved=true;M27_STATS.solved++;const st=m27St(),k=m27Key();if(!st.d.includes(k))st.d.push(k);log(M27_TXT.solved,"gold");m27Prize();}
function m27Prize(){const it=pickLoot(Math.random,Math.min(MAXDEPTH,game.depth+10));const nm=it.kind==="gold"?(it.amount+" moolah"):itemNameSlot(it);
 if(addItem(it))log("Inside: "+nm+". It goes in the bag.","gold");else{game.loot.push({x:game.px,y:game.py,item:it});log("Inside: "+nm+". The bag is full, so it goes on the floor at your feet.","gold");}
 const xp=3+Math.floor(game.depth/3);gainXP(xp);log("+"+xp+" XP.","grn");m88Star();/* MOB-88 */syncUI();}
function m27Norm(v){return String(v==null?"":v).toLowerCase().replace(/[^a-z ]+/g," ").replace(/\s+/g," ").trim();}
function _m27Base(w){const a=typeof M27_ALIAS!=="undefined"&&M27_ALIAS[w]||w;return M27_BASIC.includes(a)?a:null;}
/* {k:"basic"|"shade"|"none"|"empty", c} */
function m27Grade(raw){const v=m27Norm(raw);if(!v)return {k:"empty"};const one=v.replace(/ /g,"");let c=_m27Base(v);if(c)return {k:"basic",c};if(M27_SHADES[one])return {k:"shade",c:M27_SHADES[one]};
 for(const w of v.split(" ")){c=_m27Base(w);if(c)return {k:"shade",c};if(M27_SHADES[w])return {k:"shade",c:M27_SHADES[w]};
  if(w.length>4&&/ish$/.test(w)){const s=w.slice(0,-3);for(const t of [s,s+"e",s.replace(/(.)\1$/,"$1")]){c=_m27Base(t);if(c)return {k:"shade",c};}}}
 return {k:"none"};}
function m27Val(){return typeof m74Value==="function"?m74Value():"";}
function m27Who(){return _m26Ln(M27_TXT.who,{p:m27Post()});}
function m27Hush(){log(M27_TXT.hush,"dim");}
function m27Ask(){const P=game.m27p;if(!P||P.t!=="keeper"||typeof openAsk!=="function")return;const st=m27St(),k=m27Key(),who=m27Who();M27_STATS.ask++;
 const q3=()=>openAsk({who:who,q:M27_TXT.q3,type:"typed",options:[{label:"Answer",fn:()=>m27Color(m27Val())}],onCancel:m27Hush});
 if(st.t[k]){log(M27_TXT.again,"dim");q3();return;}
 const Q2=M27_Q2[hashSeed("SDA_M27_"+game.seed+":"+k)%M27_Q2.length];
 openAsk({who:who,q:M27_TXT.q1,type:"typed",options:[{label:"Answer",fn:()=>{log(M27_TXT.a1,"dim");
  openAsk({who:who,q:Q2.q,type:"typed",options:[{label:"Answer",fn:()=>{if(Q2.sw&&/\b(african|european)\b/.test(m27Norm(m27Val()))){m27Pass(M27_TXT.swallow);M27_STATS.swallow++;return;}log(M27_TXT.a2,"dim");q3();}}],onCancel:m27Hush});}}],onCancel:m27Hush});}
function m27Pass(line){const st=m27St(),k=m27Key();if(!st.d.includes(k))st.d.push(k);game.m27p=null;log(line,"gold");m27Prize();}
function m27Color(raw){if(!game||!game.m27p||game.m27p.t!=="keeper")return;const G=m27Grade(raw),W=(typeof M27_WEAR!=="undefined"&&M27_WEAR[game.cls.id])||M27_BASIC,cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
 if(G.k==="basic"&&W.includes(G.c)){M27_STATS.right++;m27Pass(_m26Ln(M27_TXT.right,{c:cap(G.c)}));return;}
 const st=m27St(),k=m27Key();st.t[k]=(st.t[k]|0)+1;M27_STATS.wrong++;
 if(G.k==="shade"){M27_STATS.shade++;log(M27_TXT.shade,"red");}else if(G.k==="basic")log(_m26Ln(M27_TXT.wrong,{c:cap(G.c)}),"red");else log(G.k==="empty"?M27_TXT.empty:M27_TXT.none,"red");
 const n=Math.max(1,Math.round(game.maxhp*M27_HP_COST)),lose=Math.min(n,Math.max(0,game.hp-1));if(lose>0){game.hp-=lose;log(_m26Ln(M27_TXT.cost,{n:lose}),"red");}
 log(M27_TXT.retry,"dim");syncUI();}
function m27Inspect(x,y){const P=game&&game.m27p;if(!P||typeof M27_TXT==="undefined")return null;
 if(P.t==="keeper"){if(P.x===x&&P.y===y)return {t:m27Who().toUpperCase(),b:_m26Ln(M27_TXT.lookKeeper,{p:m27Post()})};return null;}
 const b=m27BoxAt(x,y);if(b)return {t:"A Box ("+b.l+")",b:_m26Ln(M27_TXT.lookBox,{l:b.l})};
 if(m27MatAt(x,y))return {t:"A Welcome Mat",b:M27_TXT.lookMat};/* a mat under a box shows the box above */
 if(!P.solved&&P.z.x===x&&P.z.y===y)return {t:"A Tied Bundle",b:M27_TXT.lookPrize};return null;}
/* MOB-164 (2026-12-31, run A of 3; draft docs/MOB-164_boss_draft.txt, tables M164_TUNE / M164_LINES in js/data.js).
   COMPOSED / FLUSTERED: a boss whose weak spot is built (M164_TUNE.spots) is Composed: Dad's hits, Dadisms and thrown items deal comp x damage
   (rounded, at least 1). Using the weak spot makes it Flustered for fluT Dad turns (e.m164fu = the last game.turn it applies): flu x damage.
   Flustered does not stack; using the weak spot again restarts it. The companion's hits are unchanged.
   SECOND HALF (floors 50-90, any boss): below 50% HP, once: one line, ATK x1.15, special cooldown 4 -> 3 boss turns.
   WEAK SPOTS (run A):
    10 Garage: an emergency release cord on the top wall of the boss room (picked from the floor seed, never above the stairs); Dad walks
       up into it: Stunned 1, Flustered; ready again 10 turns later.
    15 Assistant Manager: after 8 boss turns with Dad in his room and within 6 tiles he checks his watch (warning, his turn), then sits for
       2 boss turns (no specials, no swings) and is Flustered; any damage during the warning cancels the break.
    20 Floor Manager: WAIT with him in view 2-5 tiles away before either has hit the other: Upsell Cascade is off for the fight, Flustered.
    25 Permit Inspector: 2 filing cabinets (wall tiles on inner tiles of his room, never on its middle lines or next to its walls). When a
       Twelve-Page Form lands and Dad is in the room but out of his sight: Out of Forms (no specials 3 boss turns), Flustered.
    30 Tournament Director: a melee hit from a diagonal tile knocks a walkie loose (2): the 1st ends Bracket Reseed, the 2nd Dual Walkie
       Squawk; each: ATK -1 and Flustered.
   Inspect shows the state; a boss met before this floor was built (Bestiary) also shows its "Weakness:" hint (e.m164kn).
   Save: flags live on the boss (floor cache); the cabinets ride in the floor cache (m164o; missing = placed again); the cord comes from the
   seed. No run-save field, no localStorage key: sda_save_v4 loads. Rolls: none. */
var M164_STATS={flu:0,cord:0,sit:0,noBreak:0,screws:0,fizzle:0,walkie:0,half:0,cancel:0};/* counts for tests (not saved) */
function _m164Ln(s,o){return String(s).replace(/\{(\w)\}/g,(m,k)=>o&&o[k]!==undefined?o[k]:m);}
function _m164Band(e){const f=(e&&e.def&&e.def.floor)||game.depth,B=M164_TUNE.band;for(const b of B)if(f<=b.to)return b;return B[B.length-1];}
function m164Has(e){return !!(e&&e.isBoss&&e.def&&typeof M164_TUNE!=="undefined"&&M164_TUNE.spots.includes(e.def.id));}
function m164Flu(e){return !!(e&&e.m164fu>0&&game.turn<=e.m164fu);}
function m164Mul(e){if(!m164Has(e))return 1;const B=_m164Band(e);return m164Flu(e)?B.flu:B.comp;}
/* boss = it happened on the boss's turn (the next Dad turn is the first that counts) */
function m164Fluster(e,boss){if(!m164Has(e)||!(e.hp>0))return;const B=_m164Band(e);e.m164fu=game.turn+B.fluT-(boss?1:0);e.m164fe=1;M164_STATS.flu++;log(_m164Ln(M164_LINES.flu,{n:e.def.name}),"gold");if(typeof addFX==="function")addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:10,color:"#f4d03f"});}
/* every hit Dad lands on a boss passes through here (melee, Dadisms, thrown items) */
function m164Dmg(e,d){if(!e||!e.isBoss||!(d>0))return d;e.m164hit=1;if(e.m164w){e.m164w=0;M164_STATS.noBreak++;log(M164_LINES.noBreak,"dim");}const m=m164Mul(e);if(m===1)return d;return Math.max(1,Math.round(d*m));}
/* once per Dad turn, for every creature (enemyTurn) */
function m164Tick(e){if(e&&e.m164fe&&!m164Flu(e)){e.m164fe=0;if(e.hp>0)log(_m164Ln(M164_LINES.fluEnd,{n:e.def.name}),"dim");}}
/* the boss's own turn, after its stun check; true = the turn is used */
function m164Turn(e){if(!e||!e.isBoss||!(e.hp>0)||!e.def||typeof M164_TUNE==="undefined")return false;const T=M164_TUNE,L=M164_LINES,f=e.def.floor||0;
 if(!e.m164h&&f>=T.halfFrom&&f<=T.halfTo&&e.hp<e.maxhp*0.5){e.m164h=1;e.scaledAtk=Math.max(1,Math.round((e.scaledAtk||e.def.atk)*T.halfAtk));M164_STATS.half++;log(_m164Ln(L.half,{n:e.def.name}),"red");}
 if(e.def.id==="asst_manager"){
  if(e.m164b>0){e.m164b--;return true;}
  if(e.m164w){e.m164w=0;e.m164b=T.breakSit-1;M164_STATS.sit++;log(L.sit,"gold");m164Fluster(e,true);return true;}
  if(e.m91p)return false;
  if(m156DadIn(e)&&_m91Dist(e)<=T.breakNear){e.m164n=(e.m164n|0)+1;if(e.m164n>=T.breakEvery){e.m164n=0;e.m164w=1;log(L.warn,"gold");if(typeof addFX==="function")addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:10,color:"#f4d03f"});return true;}}}
 return false;}
/* a special the weak spot has taken away */
function m164Skip(e,sp){if(!e||!sp||!e.def)return false;const id=e.def.id,k=e.m164k|0;
 if(id==="floor_manager"&&sp.id==="upsell"&&e.m164s)return true;
 if(id==="tournament_director"&&((sp.id==="reseed"&&k>=1)||(sp.id==="squawk"&&k>=2)))return true;return false;}
/* a special announced last turn is about to land; true = handled here (the turn is used) */
function m164Pend(e,p,sp){if(m164Skip(e,sp)){M164_STATS.cancel++;log(_m164Ln(M164_LINES.cancel,{n:e.def.name,s:sp.name}),"dim");return true;}
 if(e.def.id==="permit_inspector"&&sp.id==="form"&&m164Cabs().length&&!_m91Sees(e)&&m156DadIn(e)){e.m164q=M164_TUNE.formQuiet;M164_STATS.fizzle++;log(M164_LINES.fizzle,"gold");m164Fluster(e,true);return true;}
 return false;}
/* WAIT (tryMove(0,0)): the Floor Manager */
function m164Wait(){if(!game||!Array.isArray(game.enemies))return;const e=game.enemies.find(z=>z.isBoss&&z.hp>0&&z.def&&z.def.id==="floor_manager");if(!e||e.m164s||!_m91Sees(e))return;const d=_m91Dist(e);
 if(e.hitDad||e.m164hit){if(!e.m164late&&d<=M164_TUNE.screwMax){e.m164late=1;log(M164_LINES.screwsLate,"dim");}return;}
 if(d<M164_TUNE.screwMin||d>M164_TUNE.screwMax)return;e.m164s=1;M164_STATS.screws++;log(M164_LINES.screws,"gold");m164Fluster(e,false);}
/* after Dad's melee hit lands (attack): the Tournament Director's walkies */
function m164Melee(e){if(!e||!(e.hp>0)||!e.def||e.def.id!=="tournament_director")return;if(Math.abs(e.x-game.px)!==1||Math.abs(e.y-game.py)!==1)return;if((e.m164k|0)>=M164_TUNE.walkies)return;
 e.m164k=(e.m164k|0)+1;e.scaledAtk=Math.max(1,(e.scaledAtk||e.def.atk)-1);M164_STATS.walkie++;log(M164_LINES.walkie,"gold");m164Fluster(e,false);}
/* the Garage's emergency release cord: {x,y} on the top wall of the boss room, or null */
function m164CordSpot(){if(!game||!game.floor||!Array.isArray(game.floor.rooms))return null;const k=(game.seed>>>0)+":"+game.depth+":"+(game.ascent?1:0);if(game._m164cs&&game._m164cs.k===k&&game._m164cs.f===game.floor)return game._m164cs.v;
 let v=null;const b=BOSSES.find(z=>z.floor===game.depth);const R=game.floor.rooms,rm=R[R.length-1],gr=game.floor.grid;
 if(b&&b.id==="garage_entity"&&rm){const wall=(x,y)=>!!gr[y]&&gr[y][x]===1&&!(game.secrets||[]).some(s=>s.x===x&&s.y===y),C=[];
  const add=(x,y,ix,iy,ax,ay)=>{if(!wall(x,y)||!wall(x+ax,y+ay)||!wall(x-ax,y-ay)||!gr[iy]||gr[iy][ix]!==0||doorAt(ix,iy))return;if(onStairs(ix,iy)||(ix===rm.cx&&iy===rm.cy-1))return;C.push({x:x,y:y,ix:ix,iy:iy});};
  for(let x=rm.x;x<rm.x+rm.w;x++){add(x,rm.y-1,x,rm.y,1,0);add(x,rm.y+rm.h,x,rm.y+rm.h-1,1,0);}
  for(let y=rm.y;y<rm.y+rm.h;y++){add(rm.x-1,y,rm.x,y,0,1);add(rm.x+rm.w,y,rm.x+rm.w-1,y,0,1);}
  const top=C.filter(c=>c.y===rm.y-1),L=top.length?top:C;/* the door track is on top when it can be */
  if(L.length){const r=mulberry32((((game.seed>>>0)^0x164C0D)+game.depth*7919+(game.ascent?17:0))>>>0);v=L[Math.floor(r()*L.length)];}}
 game._m164cs={k:k,f:game.floor,v:v};return v;}
function _m164Garage(){return (game.enemies||[]).find(z=>z.isBoss&&z.hp>0&&z.def&&z.def.id==="garage_entity")||null;}
function m164CordReady(){const e=_m164Garage();return !!e&&game.turn>=(e.m164c|0);}
/* Dad walks up into a wall tile (tryMove); true = handled */
function m164Cord(x,y){const c=m164CordSpot();if(!c||c.x!==x||c.y!==y||game.px!==c.ix||game.py!==c.iy)return false;const e=_m164Garage();if(!e){log(M164_LINES.cordDone,"dim");return true;}
 if(game.turn<(e.m164c|0)){log(_m164Ln(M164_LINES.cordWait,{t:(e.m164c|0)-game.turn}),"dim");return true;}
 e.m164c=game.turn+M164_TUNE.cordCd;e.stun=Math.max(e.stun|0,M164_TUNE.cordStun);M164_STATS.cord++;if(typeof dadAnimAttack==="function")dadAnimAttack(c.x-game.px,c.y-game.py);log(M164_LINES.cord,"gold");m164Fluster(e,false);endTurn();return true;}
/* the Permit Inspector's filing cabinets */
function m164Cabs(){const o=game&&game.m164o;return o&&o.d===game.depth&&Array.isArray(o.c)?o.c:[];}
function _m164Reach(gr){/* floor tiles reachable from the stairs (doors and water count as open) */const sx=game.stairs.x,sy=game.stairs.y,seen=new Uint8Array(MAP_W*MAP_H),q=[sx+sy*MAP_W];seen[q[0]]=1;let n=1;
 while(q.length){const i=q.pop(),x=i%MAP_W,y=(i-x)/MAP_W;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H)continue;const j=nx+ny*MAP_W;if(seen[j])continue;if(gr[ny][nx]===1&&!doorAt(nx,ny))continue;seen[j]=1;n++;q.push(j);}}return n;}
function _m164CabPick(){const R=game.floor.rooms,rm=R[R.length-1],gr=game.floor.grid,out=[];if(!rm||!game.stairs)return out;const C=[];
 for(let y=rm.y+1;y<=rm.y+rm.h-2;y++)for(let x=rm.x+1;x<=rm.x+rm.w-2;x++){if(x===rm.cx&&(y===rm.cy||y===rm.cy-1))continue;if(!gr[y]||gr[y][x]!==0||!_m26Ok(x,y))continue;
  if((game.fountains||[]).concat(game.healFountains||[],[game.vendor]).some(t=>t&&t.x===x&&t.y===y))continue;if(game.px===x&&game.py===y)continue;C.push({x:x,y:y});}
 const r=mulberry32((((game.seed>>>0)^0x164CAB)+game.depth*6151+(game.ascent?17:0))>>>0);let base=_m164Reach(gr);
 while(C.length&&out.length<M164_TUNE.cabinets){const c=C.splice(Math.floor(r()*C.length),1)[0];if(out.some(o=>Math.max(Math.abs(o.x-c.x),Math.abs(o.y-c.y))<2))continue;
  gr[c.y][c.x]=1;const n=_m164Reach(gr);gr[c.y][c.x]=0;if(n!==base-1)continue;/* it would cut something off */base=n;gr[c.y][c.x]=1;out.push(c);}
 for(const c of out)gr[c.y][c.x]=0;return out;}
function _m164CabApply(){for(const c of m164Cabs())if(game.floor.grid[c.y])game.floor.grid[c.y][c.x]=1;}
/* the end of buildFloor */
function m164Place(){game.m164o=null;game._m164cs=null;if(typeof M164_TUNE==="undefined")return;
 for(const e of game.enemies||[])if(e.isBoss&&e.def&&typeof discovered!=="undefined"&&discovered&&discovered[e.def.id])e.m164kn=1;
 const b=BOSSES.find(z=>z.floor===game.depth);if(b&&b.id==="permit_inspector"&&(game.enemies||[]).some(e=>e.isBoss&&e.def&&e.def.id==="permit_inspector")){game.m164o={d:game.depth,c:_m164CabPick()};_m164CabApply();}}
/* the end of _restoreFloorFromCache: the cabinets come back where they were (an older cache places them again) */
function m164Restore(cache){game._m164cs=null;const o=cache&&cache.m164o;
 if(o&&o.d===game.depth&&Array.isArray(o.c)){game.m164o={d:o.d,c:o.c.filter(c=>c&&Number.isInteger(c.x)&&Number.isInteger(c.y)&&game.floor.grid[c.y]&&game.floor.grid[c.y][c.x]===0&&!(game.px===c.x&&game.py===c.y)).map(c=>({x:c.x,y:c.y}))};_m164CabApply();return;}
 m164Place();}
/* Continue: Dad is put back where he stood; a cabinet never sits on him */
function m164Settle(){const o=game&&game.m164o;if(!o||!Array.isArray(o.c))return;o.c=o.c.filter(c=>{if(c.x===game.px&&c.y===game.py){game.floor.grid[c.y][c.x]=0;return false;}return true;});}
function m164InspectAt(x,y){if(typeof M164_LINES==="undefined")return null;const c=m164CordSpot();
 if(c&&c.x===x&&c.y===y){const e=_m164Garage(),w=e?(e.m164c|0)-game.turn:0;return {t:M164_LINES.cordT,b:M164_LINES.cordB+(w>0?_m164Ln(M164_LINES.cordBWait,{t:w}):"")};}
 if(m164Cabs().some(k=>k.x===x&&k.y===y))return {t:M164_LINES.cabT,b:M164_LINES.cabB};return null;}
function m164InspectTxt(e){if(!e||!e.isBoss||typeof M164_LINES==="undefined")return "";const L=M164_LINES,P=[],pl=n=>n===1?"":"s";
 if(m164Has(e)){const B=_m164Band(e);if(m164Flu(e)){const t=e.m164fu-game.turn+1;P.push(_m164Ln(L.fluTxt,{p:Math.round(B.flu*100),t:t,s:pl(t)}));}else if(B.comp<1)P.push(_m164Ln(L.comp,{p:Math.round(B.comp*100)}));}
 if(e.m164h)P.push(L.halfTxt);
 if(e.def.id==="asst_manager"){if(e.m164w)P.push(L.warnTxt);else if(e.m164b>0)P.push(_m164Ln(L.breakTxt,{t:e.m164b,s:pl(e.m164b)}));}
 if(e.m164q>0)P.push(_m164Ln(L.formsTxt,{t:e.m164q,s:pl(e.m164q)}));
 if(e.def.id==="tournament_director")P.push(_m164Ln(L.walkTxt,{k:M164_TUNE.walkies-(e.m164k|0)}));
 if(e.def.id==="floor_manager"&&e.m164s)P.push(L.screwTxt);
 if(e.m164kn&&L.hints[e.def.id])P.push(L.hints[e.def.id]);
 return P.join(" - ");}
function m91BossTurn(e){const L=e.def&&M91_SPECIALS[e.def.id];if(!L)return false;if(e.def.id==="hoa_president")return m126Turn(e);/* MOB-126 */_m119Drawing(e);/* MOB-119 */
 if(e.m91p){const p=e.m91p;e.m91p=null;const sp=L.find(s=>s.id===p.id);e.m91cd=(sp&&sp.cd)||(e.m164h?M164_TUNE.halfCd:M91_CD);/* MOB-119: per-special cooldown; MOB-164: Second Half */if(!sp)return false;if(m164Pend(e,p,sp))return true;/* MOB-164 */
  if(p.cells){sp.land(e,p);_m119Second(e,sp,p);}else if(sp.ok(e)){sp.land(e,p);_m119Second(e,sp,p);}else{log(e.def.name+" winds up the "+sp.name+" and finds you are not where you were. "+(e.def.id==="pta_president"?"She":"He")+" makes a note of it.","dim");}
  return true;}
 if(e.m164q>0){e.m164q--;return false;}/* MOB-164: Out of Forms */
 if((e.m91cd||0)>0){e.m91cd--;return false;}
 for(const sp of L){if(!sp.ok(e))continue;if(m164Skip(e,sp))continue;/* MOB-164 */if(Math.random()>=sp.ch)continue;const m=sp.mark?sp.mark(e):null;e.m91p={id:sp.id};if(m){e.m91p.cells=m.cells;e.m91p.sx=m.sx;e.m91p.sy=m.sy;}log(sp.tele,"gold");addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:10,color:"#f4d03f"});return true;}
 return false;}
/* Moolah a boss was holding drops where it fell, as soon as no living boss is left on that floor (any kill: Dad, companion, trap, status) */
function m91HeldSweep(){const H=game.m91Held;if(!H)return;const k=String(game.depth),h=H[k];if(!h||!(h.g>0))return;const b=game.enemies.find(e=>e.isBoss&&e.hp>0);if(b){h.x=b.x;h.y=b.y;return;}
 game.loot.push({x:h.x,y:h.y,item:{kind:"gold",amount:h.g,name:"your Moolah, returned"}});log((h.n||"The boss")+" drops the "+h.g+" Moolah "+(h.n==="The HOA President"?"she":"he")+" was holding for you. It comes with a receipt. You did not ask for the receipt.","gold");delete H[k];}
function m91StopWork(){if((game.m91Stop||0)>game.turn){log("Stop-work order. No throwing and no trap-setting until it expires. The sticker is very orange.","red");return true;}return false;}
/* MOB-92: on-map comedy scenes (M92_SCENES in js/data.js). At most one per floor, rolled on its own seeded stream, so floor layouts,
   creatures and loot are unchanged (Seeded and Daily runs see the same scene plan). A scene starts only when its trigger happens in
   Dad's view; it changes creatures only. game.m92Floors (saved) lists floors whose scene has played (and "once:<id>" for once-per-run
   scenes); a scene in progress (m92Act) is not saved, so Continue resumes the floor without it. Hooks: endTurn (m92Tick, before
   enemyTurn), enemyTurn (m92Unit), attack (m92Hit), doorOpen/kickDoor/pickLock (m92DoorOpened). */
var M92_RATE=0.2;var m92Act=null,m92Quiet=null;
function _m92Key(){return (game.seed>>>0)+":"+_comedyKey();}
function _m92Scene(id){return (typeof M92_SCENES!=="undefined")?M92_SCENES.find(s=>s.id===id)||null:null;}
function m92Plan(){if(!game||typeof M92_SCENES==="undefined")return null;const d=game.depth;if(d%10===0||d<=2||isVendorFloor(d))return null;
 const r=mulberry32((((game.seed>>>0)^0x5CE7E592)+d*2654435761+(game.ascent?13:0))>>>0);if(r()>=M92_RATE)return null;
 const b=keyBiomeFor(d),used=game.m92Floors||[];const L=M92_SCENES.filter(s=>(!s.biomes||!s.biomes.length||s.biomes.indexOf(b)>=0)&&!(s.once&&used.indexOf("once:"+s.id)>=0));
 if(!L.length)return null;const sc=L[Math.min(L.length-1,Math.floor(r()*L.length))];return {sc:sc,r2:r()};}
function _m92Seen(){return !!(game.m92Floors&&game.m92Floors.indexOf(_comedyKey())>=0);}
function _m92Vis(x,y){return !!(game.vis&&game.vis[y]&&game.vis[y][x]);}
function _m92Cheb(a,x,y){return Math.max(Math.abs(a.x-x),Math.abs(a.y-y));}
function _m92Foes(){return game.enemies.filter(e=>e&&e.hp>0&&!e.isDog&&!e.isBoss&&_m92Vis(e.x,e.y));}
function _m92Ln(sc,k,e,t){let s=(sc&&sc.lines&&sc.lines[k])||"";if(e)s=s.split("{n}").join(e.def.name);if(t)s=s.split("{t}").join(t);return s;}
function _m92Mark(sc){if(!game.m92Floors)game.m92Floors=[];if(game.m92Floors.indexOf(_comedyKey())<0)game.m92Floors.push(_comedyKey());if(sc&&sc.once&&game.m92Floors.indexOf("once:"+sc.id)<0)game.m92Floors.push("once:"+sc.id);}
function _m92Bang(x,y,t){addFX({kind:"bang",x:x,y:y,text:t,t:0,life:22});}
function _m92Room(x,y){const R=game.floor&&game.floor.rooms;if(!R)return null;for(const r of R)if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)return r;return null;}
function _m92InRoom(r,x,y){return !!r&&x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;}
/* a creature taken out by a scene: half XP; its Moolah stays on its tile */
function m92Hurt(e,dmg,src){if(!game.enemies.includes(e)||!(dmg>0))return false;e.hp-=dmg;e.shownHP=true;discover(e.def,game.depth);if(e.hp>0)return false;
 game.kills=(game.kills||0)+1;const xp=Math.max(1,Math.floor((e.def.xp||0)/2)),g=e.def.gold||0;game.enemies=game.enemies.filter(z=>z!==e);
 if(g>0)game.loot.push({x:e.x,y:e.y,item:{kind:"gold",amount:g,name:g+" Moolah"}});
 log(e.def.name+" is removed from the situation by "+src+". +"+xp+" XP (half: he was technically present)"+(g>0?"; its "+g+" Moolah stays where it fell.":"."),"gold");
 addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:10,color:"#b89a6a"});gainXP(xp);tryCompleteHuntQuest(e);return true;}
function _m92Hit(a,o){const dmg=Math.max(1,roll(a.scaledAtk||a.def.atk)-Math.floor((o.def.def||0)/2));_m92Bang(o.x,o.y,"-"+dmg);return {dmg:dmg,dead:m92Hurt(o,dmg,"a colleague with a grievance")};}
/* one greedy 4-way step for creature e toward (tx,ty), or away from it when away=true */
function _m92Step(e,tx,ty,away){if(e.root>0||e.stun>0)return false;let best=null,bd=Math.abs(e.x-tx)+Math.abs(e.y-ty);
 for(const[dx,dy]of[[0,-1],[1,0],[0,1],[-1,0]]){const nx=e.x+dx,ny=e.y+dy;if(!canMoveEnemy(e,nx,ny))continue;const d=Math.abs(nx-tx)+Math.abs(ny-ty);if(away?d>bd:d<bd){bd=d;best=[nx,ny];}}
 if(!best)return false;e.x=best[0];e.y=best[1];return true;}
function _m92End(k){const A=m92Act;if(!A)return;m92Act=null;const sc=_m92Scene(A.id);
 if(A.id==="halftime"&&k==="end"){for(const e of game.enemies)if(A.ids.indexOf(e.uid)>=0&&e.hp>0){e.hp=Math.min(e.maxhp,e.hp+3);_m92Bang(e.x,e.y,"+3");}}
 for(const e of game.enemies)if(A.ids&&A.ids.indexOf(e.uid)>=0){e.m92Away=null;}
 const t=_m92Ln(sc,k);if(t)log(t,k==="hit"?"red":"gold");}
function _m92Start(sc,a){_m92Mark(sc);m92Act=Object.assign({id:sc.id,key:_m92Key(),start:game.turn,ids:[]},a||{});return m92Act;}
/* door hook (scenes 1 and 2): Dad, outside a closed room, opens one of its doors; 3+ creatures inside */
function m92DoorOpened(d){try{if(!game||!d||mode!==State.PLAY||m92Act||_m92Seen())return;const P=m92Plan();if(!P||(P.sc.id!=="loadbearing"&&P.sc.id!=="dispute"))return;
 const R=game.floor&&game.floor.rooms;if(!R||!(d.ri>=0)||!R[d.ri]||!R[d.ri].closed)return;const r=R[d.ri];if(_m92InRoom(r,game.px,game.py))return;
 const ins=game.enemies.filter(e=>e&&e.hp>0&&!e.isDog&&!e.isBoss&&_m92InRoom(r,e.x,e.y));if(ins.length<3||!ins.some(e=>_m92Vis(e.x,e.y)))return;
 if(P.sc.id==="loadbearing"){_m92Start(P.sc,{room:d.ri,r2:P.r2});}
 else{_m92Start(P.sc,{t:3,ids:ins.map(e=>e.uid)});for(const e of ins)_m92Bang(e.x,e.y,"!?");log(_m92Ln(P.sc,"start"),"gold");}}catch(err){m92Act=null;}}
/* scene 1, the turn after the door opens */
function _m92LoadBearing(A){if(game.turn<A.start+2)return;const sc=_m92Scene(A.id),r=game.floor.rooms[A.room];m92Act=null;if(!r)return;
 const ins=game.enemies.filter(e=>e&&e.hp>0&&!e.isDog&&!e.isBoss&&_m92InRoom(r,e.x,e.y));if(!ins.length)return;
 ins.sort((a,b)=>(Math.abs(a.x-r.cx)+Math.abs(a.y-r.cy))-(Math.abs(b.x-r.cx)+Math.abs(b.y-r.cy)));const c=ins[0];
 const TD=TRAPS_DEF.filter(t=>t.id!=="poop_bomb"),td=TD[Math.min(TD.length-1,Math.floor((A.r2||0)*TD.length))];
 const old=game.traps.find(t=>t.x===c.x&&t.y===c.y);if(old){old.sprung=true;old.known=true;}else game.traps.push({x:c.x,y:c.y,def:td,sprung:true,known:true});
 const A2=game.ally,L=_m82Cells(c.x,c.y,1).filter(p=>!(p.x===game.px&&p.y===game.py)&&!doorAt(p.x,p.y)&&!(A2&&A2.following&&A2.x===p.x&&A2.y===p.y));
 addFX({kind:"blast",cells:L,t:0,life:16,color:"#ffb347"});addFX({kind:"ring",cx:c.x,cy:c.y,r:2,t:0,life:14,big:true});_m92Bang(c.x,c.y,"KA-BOOM");
 log(_m92Ln(sc,"start"),"gold");for(const e of game.enemies.slice())if(!e.isDog&&!e.isBoss&&_m82In(L,e.x,e.y))m92Hurt(e,Math.ceil(e.maxhp/2),"the trap");}
/* scene 3: a chasing creature next to an unsprung floor trap steps onto it */
function _m92Review(sc){const F=_m92Foes();for(const e of F){if(e.stun>0||e.root>0||_m92Cheb(e,game.px,game.py)>7)continue;
  for(const[dx,dy]of[[0,-1],[1,0],[0,1],[-1,0]]){const t=game.traps.find(z=>!z.sprung&&!z.fromPlayer&&z.x===e.x+dx&&z.y===e.y+dy);if(!t||!_m92Vis(t.x,t.y)||!canMoveEnemy(e,t.x,t.y))continue;
   _m92Mark(sc);e.x=t.x;e.y=t.y;t.sprung=true;t.known=true;const id=t.def.id;addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:14,color:t.def.fxColor||"#e0453a"});
   const ln=sc.lines[id]?_m92Ln(sc,id,e):_m92Ln(sc,"other",e,t.def.name);log(ln,"gold");
   if(id==="lego"){e.stun=Math.max(e.stun||0,2);_m92Bang(e.x,e.y,"OW");}
   else if(id==="wet_floor"||id==="brown_substance_trap"){_m92Bang(e.x,e.y,"WHEE");for(let i=0;i<3;i++){const nx=e.x+dx,ny=e.y+dy,o=game.enemies.find(z=>z!==e&&z.x===nx&&z.y===ny);
     if(o){const ox=o.x+dx,oy=o.y+dy;if(!o.isBoss&&canMoveEnemy(o,ox,oy)){o.x=ox;o.y=oy;_m92Bang(o.x,o.y,"OOF");}}if(!canMoveEnemy(e,nx,ny))break;e.x=nx;e.y=ny;}}
   else if(id==="wires"){_m92Bang(e.x,e.y,"ZAP");const N=game.enemies.filter(o=>o!==e&&!o.isDog&&!o.isBoss&&_m92Cheb(o,e.x,e.y)===1);m92Hurt(e,3,"the extension cords");for(const o of N)m92Hurt(o,3,"the extension cords");}
   else if(id==="hoa_notice"){e.stun=Math.max(e.stun||0,3);_m92Bang(e.x,e.y,"...");}
   else if(id==="popup_ad"){e.root=Math.max(e.root||0,2);_m92Bang(e.x,e.y,"0:15");}
   else if(id==="recall_notice"){e.stun=Math.max(e.stun||0,1);_m92Bang(e.x,e.y,"?");}
   else{_m92Bang(e.x,e.y,"!");m92Hurt(e,t.def.dmg||2,"the "+t.def.name);}
   return true;}}return false;}
/* scene 4: two creatures, both 2 tiles from Dad, can both lunge for the same free tile next to him */
function _m92Forehead(sc){const F=_m92Foes().filter(e=>!(e.stun>0)&&!(e.root>0)&&_m92Cheb(e,game.px,game.py)===2);if(F.length<2)return false;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const tx=game.px+dx,ty=game.py+dy;if(!canStep(tx,ty)||(game.ally&&game.ally.following&&game.ally.x===tx&&game.ally.y===ty))continue;
  const P=F.filter(e=>_m92Cheb(e,tx,ty)===1&&canMoveEnemy(e,tx,ty));if(P.length<2)continue;const a=P[0],b=P[1];_m92Mark(sc);
  a.stun=Math.max(a.stun||0,1);b.stun=Math.max(b.stun||0,1);_m92Bang(tx,ty,"BONK");addFX({kind:"blast",cells:[{x:tx,y:ty}],t:0,life:10,color:"#ffe14a"});log(_m92Ln(sc,"start"),"gold");
  m92Hurt(a,1,"a forehead");m92Hurt(b,1,"a forehead");return true;}return false;}
/* per-scene trigger checks, run each turn before the creatures act, while the floor's scene has not played */
var M92_TRIG={
 review:_m92Review,forehead:_m92Forehead,
 greg:function(sc){const e=_m92Foes().find(z=>!z.mood&&_m92Cheb(z,game.px,game.py)===1);if(!e)return false;_m92Start(sc,{t:4,ids:[e.uid]});e.m92Away=true;_m92Bang(e.x,e.y,"?");log(_m92Ln(sc,"start",e),"gold");return true;},
 replyall:function(sc){const F=_m92Foes();if(F.length<2)return false;_m92Mark(sc);for(const e of F){e.stun=Math.max(e.stun||0,1);_m92Bang(e.x,e.y,"BZZT");}log(_m92Ln(sc,"start"),"gold");return true;},
 halftime:function(sc){const F=_m92Foes();if(F.length<2)return false;_m92Start(sc,{t:2,ids:F.map(e=>e.uid)});
  for(const e of F){const r=_m92Room(e.x,e.y);let tg=null;if(r){const C=[[r.x,r.y],[r.x+r.w-1,r.y],[r.x,r.y+r.h-1],[r.x+r.w-1,r.y+r.h-1]];C.sort((p,q)=>(Math.abs(q[0]-game.px)+Math.abs(q[1]-game.py))-(Math.abs(p[0]-game.px)+Math.abs(p[1]-game.py)));tg=C[0];}e.m92Away=tg||"away";}
  _m92Bang(game.px,game.py,"TWEET");log(_m92Ln(sc,"start"),"gold");return true;},
 firedrill:function(sc){const F=_m92Foes();if(F.length<2)return false;_m92Start(sc,{t:3,ids:F.map(e=>e.uid)});for(const e of F){e.m92Away=[game.stairs.x,game.stairs.y];}_m92Bang(game.px,game.py,"RING");log(_m92Ln(sc,"start"),"gold");return true;},
 section4:function(sc){const F=_m92Foes().filter(e=>!e.keyHolder&&!e.isQuestElite&&!e.mood);if(!F.length)return false;F.sort((a,b)=>_m92Cheb(a,game.px,game.py)-_m92Cheb(b,game.px,game.py));const e=F[0];_m92Mark(sc);
  discover(e.def,game.depth);_m92Bang(e.x,e.y,"CITED");addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:16,color:"#e8e0c8"});log(_m92Ln(sc,"start",e),"gold");game.enemies=game.enemies.filter(z=>z!==e);return true;},
 popcorn:function(sc){const F=_m92Foes();for(const c of F){const G=F.filter(o=>_m92Cheb(o,c.x,c.y)<=2);if(G.length<3)continue;_m92Start(sc,{t:2,ids:G.map(e=>e.uid),x:c.x,y:c.y});log(_m92Ln(sc,"start"),"gold");return true;}return false;},
 cleanup:function(sc){const F=_m92Foes();const G=game.floor.grid,W=(x,y)=>x<0||y<0||x>=MAP_W||y>=MAP_H||G[y][x]===1;
  for(const e of F){if(!(W(e.x-1,e.y)||W(e.x+1,e.y)||W(e.x,e.y-1)||W(e.x,e.y+1)))continue;_m92Mark(sc);const A2=game.ally,L=_m82Cells(e.x,e.y,1).filter(p=>!(p.x===game.px&&p.y===game.py)&&!(A2&&A2.following&&A2.x===p.x&&A2.y===p.y));
   addFX({kind:"blast",cells:L,t:0,life:16,color:"#c8a060"});_m92Bang(e.x,e.y,"CRASH");log(_m92Ln(sc,"start"),"gold");
   for(const o of game.enemies.slice())if(!o.isDog&&!o.isBoss&&_m82In(L,o.x,o.y))m92Hurt(o,Math.ceil(o.maxhp/2),"a falling stack of flat-pack boxes");return true;}return false;},
 drawing:function(sc){const k=_m92Key();if(!m92Quiet||m92Quiet.key!==k)m92Quiet={key:k,n:0};if(game.enemies.some(e=>e&&e.hp>0&&!e.isDog&&_m92Vis(e.x,e.y))){m92Quiet.n=0;return false;}
  m92Quiet.n++;if(m92Quiet.n<5)return false;_m92Mark(sc);game.moxie=Math.min(game.maxmoxie,game.moxie+2);_m92Bang(game.px,game.py,"+2");log(_m92Ln(sc,"start"),"gold");return true;}
};
/* endTurn, before enemyTurn */
function m92Tick(){try{if(!game||mode!==State.PLAY||typeof M92_SCENES==="undefined")return;if(m92Act&&m92Act.key!==_m92Key())m92Act=null;
 if(m92Act){const A=m92Act;if(A.id==="loadbearing"){_m92LoadBearing(A);return;}
  if(A.t<=0){_m92End("end");return;}A.t--;
  if(A.id==="popcorn"){const sc=_m92Scene("popcorn"),L=_m82Cells(A.x,A.y,2);addFX({kind:"kern",cells:L,t:0,life:12});log(_m92Ln(sc,"pop"),"dim");for(const e of game.enemies.slice())if(!e.isDog&&!e.isBoss&&_m82In(L,e.x,e.y))m92Hurt(e,2,"the popcorn");}
  return;}
 if(_m92Seen())return;const P=m92Plan();if(!P)return;const f=M92_TRIG[P.sc.id];if(f&&f(P.sc)&&m92Act)m92Tick();}catch(err){m92Act=null;}}
/* enemyTurn: true when the scene moved (or held) this creature instead of its normal turn */
function m92Unit(e){const A=m92Act;if(!A||A.key!==_m92Key()||!A.ids||A.ids.indexOf(e.uid)<0||A.id==="popcorn")return false;if(e.stun>0||e.root>0)return false;
 if(A.id==="dispute"){if(_m92Cheb(e,game.px,game.py)<=2)return false;
  const o=game.enemies.find(z=>z!==e&&z.hp>0&&!z.isDog&&!z.isBoss&&_m92Cheb(z,e.x,e.y)===1);
  if(o){const h=_m92Hit(e,o);if(!A.logged||A.logged<3){A.logged=(A.logged||0)+1;if(!h.dead)log(e.def.name+" hits "+o.def.name+" for "+h.dmg+". It is a matter of principle.","dim");}return true;}
  let best=null,bd=1e9;for(const z of game.enemies)if(z!==e&&z.hp>0&&A.ids.indexOf(z.uid)>=0){const d=Math.abs(z.x-e.x)+Math.abs(z.y-e.y);if(d<bd){bd=d;best=z;}}if(best)_m92Step(e,best.x,best.y,false);return true;}
 if(A.id==="greg"){if(_m92Cheb(e,game.px,game.py)<=1||Math.random()<0.7)_m92Step(e,game.px,game.py,true);return true;}
 if(A.id==="halftime"){const tg=e.m92Away;if(Array.isArray(tg))_m92Step(e,tg[0],tg[1],false);else _m92Step(e,game.px,game.py,true);return true;}
 if(A.id==="firedrill"){const tg=e.m92Away;if(Array.isArray(tg))_m92Step(e,tg[0],tg[1],false);return true;}
 return false;}
/* attack: hitting a creature in a scene ends the scene */
function m92Hit(e){const A=m92Act;if(!A||!e||!A.ids||A.ids.indexOf(e.uid)<0)return;_m92End("hit");}
/* ===== MOB-117 run A: creature speed =====
   Each Dad turn a creature that is not normal adds speed x 10 / Dad's speed to e.spdC and takes one action per full 10, at most 2.
   No dice, so Seeded and Daily runs keep their floors; only the pacing changes. Pass 1 is the old enemy turn (a slow creature with no
   action this turn sits it out but its statuses, stun and root still count down, so they last the same number of Dad turns). Pass 2 gives
   the creatures with a second action one more STEP toward Dad: never an attack (a creature attacks at most once per Dad turn), never
   when it is already next to him, stunned, rooted, chilled, calm, in a comedy scene, a boss, the Dog Walker or the family dog.
   e.spdC lives on the creature (floor cache and save copy it); missing = 0. Dad's speed is 10 until run B adds Slowed/Hasted. */
/* ===== MOB-157 run C (2026-12-29): Dadvice that slows creatures, and companion speeds (data: M157_* in js/data.js).
   e.m157s = turns of half speed left on a creature (m117Spd halves its speed; enemyTurn counts it down once per Dad turn; floor cache
   and save copy it; missing = 0). Companion: game.ally.m157sl / m157hs / m157crash / spdC, in memory only (not in saveRun). */
var M157_STATS={cast:0,slowed:0,boss:0,allyActs:0,allyIdle:0,allyExtra:0,allySlow:0,allyHaste:0};
function _m157Ln(k,o){let t=(typeof M157_LINES!=="undefined"&&M157_LINES[k])||"";if(o)for(const q in o)t=t.split("{"+q+"}").join(o[q]);return t;}
function _m157Vis(e){return !!(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x]);}
function m157Slow(e,n){const t=e.isBoss?Math.max(1,Math.ceil(n*M157_TUNE.bossMul)):n;e.m157s=Math.max(+e.m157s||0,t);M157_STATS.slowed++;if(e.isBoss)M157_STATS.boss++;return t;}
function m157Tick(e){if(!(e.m157s>0))return;e.m157s--;if(e.m157s<=0){delete e.m157s;if(e.hp>0&&e.def&&_m157Vis(e))log(_m157Ln("slowOff",{foe:e.def.name}),"dim");}}
function m157Cast(d){const ch=e=>Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py));let T=[];
 if(d.reach==="adj")T=adjEnemies().filter(e=>!e.isDog&&e.hp>0).slice(0,1);
 else{const c=game.enemies.filter(e=>!e.isDog&&e.hp>0&&_m157Vis(e)&&ch(e)<=(d.r||3));if(d.reach==="one"){c.sort((a,b)=>ch(a)-ch(b));T=c.slice(0,1);}else T=c;}
 const key=d.reach==="adj"?"low":d.reach==="one"?"delay":"story";
 if(!T.length){log(_m157Ln(key+"None"),"dim");return false;}
 let boss=false,t=d.turns;for(const e of T){t=m157Slow(e,d.turns);if(e.isBoss)boss=true;if(e.def)discover(e.def,game.depth);addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:10,color:"#8fb0d8"});}
 M157_STATS.cast++;const one=T[0];
 log(_m157Ln(key,{n:T.length+" creature"+(T.length===1?"":"s"),t:(T.length===1?t:d.turns),foe:one.def?one.def.name:"It"})+(boss?_m157Ln("bossHalf"):""),"blu");if(typeof markDirty==="function")markDirty();return true;}
/* companion speed: Dad's speed without MOB-148's counters (enemyTurn already ran m117DadSpd this turn) */
function _m157DadSpd(){if(!game||!game.statuses)return 10;const T=M148_TUNE,S=game.statuses;if(S.chill)return 10;const sl=!!S.slowed,hs=!!S.hasted;if(sl&&!hs)return T.slow;if(hs&&!sl)return T.fast;return _m148Has("freshlaces")?T.laces:10;}
function m157AllyKind(A){return (A&&typeof M157_ALLY_SPD!=="undefined"&&M157_ALLY_SPD[A.defId])||"normal";}
function m157AllySpd(A){let s=(typeof M117_SPD_N!=="undefined"&&M117_SPD_N[m157AllyKind(A)])||10;const sl=A.m157sl>0,hs=A.m157hs>0;if(sl&&!hs)s*=M157_TUNE.allySlow;else if(hs&&!sl)s*=M157_TUNE.allyFast;return s;}
function m157AllySpdLabel(){const A=game&&game.ally;if(!A)return "Normal";const N=M157_ALLY_NAME[m157AllyKind(A)]||M157_ALLY_NAME.normal;let t=N[0];if(A.m157sl>0&&!(A.m157hs>0))t+=" (Dial-Up Legs "+A.m157sl+")";else if(A.m157hs>0&&!(A.m157sl>0))t+=" (Second Wind "+A.m157hs+")";return t;}
function m157AllySpdText(){const A=game&&game.ally;return (M157_ALLY_NAME[m157AllyKind(A)]||M157_ALLY_NAME.normal)[1];}
/* how many actions the companion gets this Dad turn (0, 1 or 2); its slow/haste timers count down once per Dad turn */
function m157AllyActs(){const A=game.ally;const s=m157AllySpd(A),ds=_m157DadSpd(),nm=allyName();
 if(A.m157sl>0){A.m157sl--;if(A.m157sl<=0){delete A.m157sl;if(!(A.m157hs>0))log(_m157Ln("allyOff",{name:nm}),"dim");}}
 if(A.m157hs>0){A.m157hs--;if(A.m157hs<=0){delete A.m157hs;if(A.m157crash){delete A.m157crash;A.m157sl=Math.max(+A.m157sl||0,M148_TUNE.crashTurns);log(_m157Ln("allyCrash",{name:nm,t:M148_TUNE.crashTurns}),"red");}else if(!(A.m157sl>0))log(_m157Ln("allyOff",{name:nm}),"dim");}}
 if(s===10&&ds===10){M157_STATS.allyActs++;return 1;}
 let c=(+A.spdC||0)+s*10/ds,n=0;while(c>=10&&n<2){c-=10;n++;}A.spdC=Math.min(c,9.99);if(n)M157_STATS.allyActs+=n;return n;}
/* an off turn: statuses, Frozen and the ability cooldown still count down; no move, no swing */
function m157AllyIdle(){const A=game.ally;const def=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===A.defId):null;if(!def)return;M157_STATS.allyIdle++;
 const _dt=dtTickUnit(A,true,def);if(_dt==="dead"){allyFall(def);return;}if(A.dFrozen>0)A.dFrozen--;allyAbilityTick(def);allySufferAdjacent(def);}
/* the second action of a quick or hasted companion: one step toward its target (an order, or the foe its stance would fight); never an attack */
function m157AllyExtra(){const A=game.ally;if(!A||!A.following||!(A.hp>0)||A.dFrozen>0)return;const md=e=>Math.abs(e.x-A.x)+Math.abs(e.y-A.y),o=game.allyOrder;let t=null;
 if(o&&o.type==="move"){if(!(A.x===o.x&&A.y===o.y)&&allyStepToward(o.x,o.y))M157_STATS.allyExtra++;return;}
 if(o&&o.type==="attack"&&o.target&&game.enemies.includes(o.target)&&o.target.hp>0)t=o.target;
 else{const st=allyStance();if(st==="passive")return;const foes=allyFoes(st);if(foes.some(e=>md(e)===1))return;t=foes.sort((a,b)=>md(a)-md(b))[0]||null;}
 if(!t||md(t)<=1)return;if(allyStepToward(t.x,t.y))M157_STATS.allyExtra++;}
/* a landed hit from one of the M148_HIT creatures slows the companion too (25%, 4 turns), like Dad */
function m157AllyHit(e,def){const A=game.ally;if(!A||!e||!e.def||typeof M148_HIT==="undefined"||!M148_HIT[e.def.id])return;if(!(Math.random()<M148_TUNE.hitPct))return;
 A.m157sl=Math.max(+A.m157sl||0,M148_TUNE.hitTurns);M157_STATS.allySlow++;log(_m157Ln("allySlow",{name:def.name,t:M148_TUNE.hitTurns}),"red");}
function m157AllyHaste(it){const A=game.ally;if(!A)return;const n=+it.haste||0;if(!(n>0))return;A.m157hs=Math.max(+A.m157hs||0,n);if(it.hasteCrash)A.m157crash=1;M157_STATS.allyHaste++;log(_m157Ln("allyHaste",{name:allyName(),t:A.m157hs}),"blu");}
function m117Kind(d){return (d&&typeof M117_SPEED!=="undefined"&&M117_SPEED[d.id])||"normal";}
function m117Spd(e){if(!e)return 10;const h=e.m157s>0?0.5:1;/* MOB-157: slowed by a Dadism, half speed */if(e.isBoss||e.isDog||!e.def||e.def.isDogWalker)return 10*h;const s=(typeof M117_SPD_N!=="undefined"&&M117_SPD_N[m117Kind(e.def)])||10;return (thZone()<0?s*M142_SLOW:s)*h;/* MOB-142: a cold floor */}
/* ===== MOB-148 run B (2026-12-26): Dad's speed. Slowed "Dial-Up Legs" (7), Hasted "Second Wind" (15), the "of Fresh Laces" mod (12).
   Both statuses live in game.statuses (already in the run save); the Buffering Wheel curse keeps a gear-held Slowed {turns:9999,gear:1}
   that m148Sync adds while the mod is worn and removes when it is not. Chilled (Cold Shoulder) wins: Dad is 10 while Chilled.
   Slowed + Hasted cancel. No dice except the 25% creature-hit roll (Math.random, like every other hit roll), so floors are unchanged. */
var M148_STATS={hit:0,trap:0,haste:0,crash:0,gear:0,slowTurns:0,fastTurns:0};
function _m148Ln(k,o){let t=(typeof M148_LINES!=="undefined"&&M148_LINES[k])||"";if(o)for(const q in o)t=t.split("{"+q+"}").join(o[q]);return t;}
function _m148Has(id){if(!game||!game.equip)return null;for(const g of eqList())if(g&&(g.affixes||[]).some(a=>a&&a.id===id))return g;return null;}
function m148Sync(){if(!game||!game.statuses)return;const g=_m148Has("buffering"),s=game.statuses.slowed;
 if(g){if(!s||!s.gear){game.statuses.slowed={turns:9999,gear:1};M148_STATS.gear++;log(_m148Ln("gearOn",{it:g.name}),"red");}}
 else if(s&&s.gear){delete game.statuses.slowed;log(_m148Ln("gearOff"),"grn");}}
function m148SlowFor(n,k,pad){if(!game||!(n>0))return false;const s=game.statuses.slowed;if(s&&s.gear)return false;/* the curse already holds it */
 if(m102Shrug("slowed"))return false;/* MOB-102: the G-paw shrugs it off */game.statuses.slowed={turns:Math.max(n+(pad?1:0),(s&&s.turns)||0)};/* pad: applied before this turn's status tick, so it still lasts n whole turns */if(k)log(_m148Ln(k,{n:n}),"red");return true;}
function m117DadSpd(){if(!game||!game.statuses)return 10;m148Sync();const T=M148_TUNE;if(game.statuses.chill)return 10;/* Chilled wins */
 const sl=!!game.statuses.slowed,hs=!!game.statuses.hasted;if(sl&&!hs){M148_STATS.slowTurns++;return T.slow;}if(hs&&!sl){M148_STATS.fastTurns++;return T.fast;}return _m148Has("freshlaces")?T.laces:10;}
/* a landed melee hit from one of the M148_HIT creatures: 25%, 4 turns */
function m148Hit(e){if(!e||!e.def||e.isBoss||typeof M148_HIT==="undefined"||!M148_HIT[e.def.id]||mode!==State.PLAY)return;if(!(Math.random()<M148_TUNE.hitPct))return;const was=!!game.statuses.slowed;
 if(m148SlowFor(M148_TUNE.hitTurns,null,1)){M148_STATS.hit++;log(M148_HIT[e.def.id]+(was?" (Dial-Up Legs: "+(game.statuses.slowed.turns-1)+" turns.)":" Dial-Up Legs for "+M148_TUNE.hitTurns+" turns."),"red");}}
/* a drink with haste:n (and hasteCrash:true for caffeine) */
function m148Haste(it){const n=+it.haste||0;if(!(n>0))return;const s=game.statuses.hasted,more=!!s;game.statuses.hasted={turns:Math.max(n+1,(s&&s.turns)||0),/* +1: this turn's status tick comes next */crash:!!(it.hasteCrash||(s&&s.crash))};M148_STATS.haste++;
 log(_m148Ln(more?"hasteMore":"haste",{n:game.statuses.hasted.turns-1}),"blu");if(game.statuses.chill)log("Cold Shoulder is in charge until it wears off. The Second Wind waits politely.","dim");}
/* Second Wind wore off: caffeine brings The Crash (2 turns of Dial-Up Legs) */
function m148Off(s){if(!s||!s.crash)return;if(m148SlowFor(M148_TUNE.crashTurns,"crash"))M148_STATS.crash++;}
function m117InspectTxt(e){if(!e||e.isDog)return "";let t="";if(!e.isBoss&&typeof M117_NAME!=="undefined"){const k=m117Kind(e.def);if(M117_NAME[k])t="Speed: "+M117_NAME[k];}if(e.m157s>0)t+=(t?" - ":"")+"Slowed: half speed, "+e.m157s+" turn"+(e.m157s===1?"":"s")+" left";/* MOB-157 */{const _m=m164InspectTxt(e);if(_m)t+=(t?" - ":"")+_m;}/* MOB-164 */return t;}
var _m117Logged="";
function _m117Note(e){const k=game.seed+":"+game.depth+":"+(game.ascent?1:0);if(_m117Logged===k)return;if(!game.vis||!game.vis[e.y]||!game.vis[e.y][e.x])return;_m117Logged=k;const sp=m117Kind(e.def);const L=(typeof M117_LINES!=="undefined"&&M117_LINES[e.def.id])||(e.def.name+((typeof M117_GENERIC!=="undefined"&&M117_GENERIC[sp])||" takes an extra step."));log(L,"dim");}
function _m117Extra(e,R){if(e.hp<=0||!game.enemies.includes(e))return;if(m124Busy(e))return;/* MOB-124 */if(e.thB===game.turn){thWork(e);return;}/* MOB-142 */if(e.stun>0||e.root>0||e.dChill>0||e.mood==="calm"||e.isBoss||e.isDog||(e.def&&e.def.isDogWalker))return;
 if(typeof m92Act!=="undefined"&&m92Act&&m92Act.ids&&m92Act.ids.indexOf(e.uid)>=0)return;
 if(m19Extra(e))return;/* MOB-19 */
 if(Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py))<=1)return;/* the attack-once rule: the extra action is only a step */
 const dist=Math.abs(e.x-game.px)+Math.abs(e.y-game.py);if(!(dist<=m144See()/* MOB-144 */||e.mood==="upset"||hasStatus("binder")))return;
 const ox=e.x,oy=e.y;if(!_m86Step(e,R)){const sx=e.x+Math.sign(game.px-e.x),sy=e.y+Math.sign(game.py-e.y);if(canMoveEnemy(e,sx,e.y))e.x=sx;else if(canMoveEnemy(e,e.x,sy))e.y=sy;}
 if(e.x!==ox||e.y!==oy){const _dd=doorAt(e.x,e.y);e.justCameThruDoor=!!(_dd&&_dd.open);_m117Note(e);const _pt=game.traps.find(t=>!t.sprung&&t.fromPlayer&&t.x===e.x&&t.y===e.y);if(_pt)springTrapOn(e,_pt);else m144Trap(e);/* MOB-144 */}}
/* ===== MOB-19: attack styles by lore. Most creatures charge (the old behavior). A thief hits once, takes one
   unequipped thing from the bag (or a little Moolah if the bag has nothing it wants) and runs; it drops the
   thing where it falls. A ranged creature throws from 2-4 tiles with a clear line, every other turn, and steps
   back when Dad is beside it; cornered, it fights like anyone else. Bosses, the dog, the Dog Walker, scene
   creatures and calm creatures are unchanged. Tables M19_* in js/data.js. Run save field m19 = what thieves on
   the current floor still held (the floor is rebuilt on Continue, so those things go back to the bag). ===== */
var M19_STATS={steal:0,gold:0,drop:0,throw:0,back:0};/* counts for the harness (not saved) */
function m19Style(e){if(!e||!e.def||e.isBoss||e.isDog||e.def.isDogWalker||e.mood==="calm"||typeof M19_STYLE==="undefined")return "charge";return M19_STYLE[e.def.id]||"charge";}
function m19InspectTxt(e){if(e&&e.lk&&typeof LK_FIGHTS!=="undefined")return "Fights: "+LK_FIGHTS;/* MOB-103 */if(e&&e.m128&&typeof M128_FIGHTS!=="undefined")return "Fights: "+M128_FIGHTS;/* MOB-128 */if(e&&e.def&&e.def.id==="dr_max_vigor"&&typeof M129_FIGHTS!=="undefined")return "Fights: "+M129_FIGHTS;/* MOB-129 */const s=m19Style(e);return (s!=="charge"&&typeof M19_NAME!=="undefined"&&M19_NAME[s])?"Fights: "+M19_NAME[s]:"";}
/* ===== MOB-123: creatures roam by their lore while idle (Dad more than 7 steps away, not upset, no binder; calm creatures keep the
   MOB-74 wander, thermostat workers the MOB-142 walk). Levels in M123_ROAM (js/data.js; missing = rooted, the old standing still).
   Home tile e.hx/e.hy (set in _settlePlacements, or on the first idle turn) and the m123* fields ride on the creature, so the floor
   cache keeps them; nothing is added to the run save (sda_save_v4 unchanged). Idle steps take the creature's normal turn, never open
   doors, never cross water (canMoveEnemy) and use Math.random like _m74Wander, so floor layouts and seeded floors are unchanged. ===== */
var M123_STATS={step:0,home:0,drift:0,patrol:0,back:0,arrive:0};
function m123Lv(e){if(!e||!e.def||e.isBoss||e.isDog||e.lk||e.m128||e.def.id==="dr_max_vigor"||typeof M123_ROAM==="undefined")return "";return M123_ROAM[e.def.id]||"rooted";}
function m123InspectTxt(e){const l=m123Lv(e);return (l&&typeof M123_NAME!=="undefined"&&M123_NAME[l])?"Roams: "+M123_NAME[l]:"";}
function m123Home(e){if(typeof e.hx!=="number"||typeof e.hy!=="number"){e.hx=e.x;e.hy=e.y;}}
function m123RoomAt(x,y){const R=game.floor&&game.floor.rooms;if(!R)return -1;for(let i=0;i<R.length;i++){const r=R[i];if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)return i;}return -1;}
function m123Go(e,x,y){e.x=x;e.y=y;const d=doorAt(x,y);e.justCameThruDoor=!!(d&&d.open);M123_STATS.step++;return true;}
/* one step along the shortest walkable route to (tx,ty): null = no route (closed door, water, walls), false = the next tile is taken */
function m123Step(e,tx,ty){if(e.x===tx&&e.y===ty)return false;const W=MAP_W,H=MAP_H,gr=game.floor.grid,aq=!!(e.def&&e.def.aquatic);if(tx<0||ty<0||tx>=W||ty>=H)return null;
 const prev=new Int32Array(W*H).fill(-1),s=e.y*W+e.x,t=ty*W+tx;prev[s]=s;const q=[s];let h=0,ok=false;
 while(h<q.length){const c=q[h++];if(c===t){ok=true;break;}const cx=c%W,cy=(c-cx)/W;
  for(const[dx,dy]of[[0,-1],[1,0],[0,1],[-1,0]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;if(prev[n]>=0)continue;const tl=gr[ny][nx];if(tl===1||(aq?tl!==2:tl===2))continue;const d=doorAt(nx,ny);if(d&&!d.open)continue;prev[n]=c;q.push(n);}}
 if(!ok)return null;let c=t;while(prev[c]!==s)c=prev[c];const nx=c%W,ny=(c-nx)/W;return canMoveEnemy(e,nx,ny)?m123Go(e,nx,ny):false;}
function m123Rand(e,okFn){const D=[[0,-1],[1,0],[0,1],[-1,0]];for(let i=0;i<4;i++){const j=i+Math.floor(Math.random()*(4-i));const t=D[i];D[i]=D[j];D[j]=t;}
 for(const[dx,dy]of D){const x=e.x+dx,y=e.y+dy;if(okFn(x,y)&&canMoveEnemy(e,x,y))return m123Go(e,x,y);}return false;}
function m123Pick(e){const R=game.floor&&game.floor.rooms;if(!R||R.length<2)return -1;const here=m123RoomAt(e.x,e.y);let r=Math.floor(Math.random()*R.length);if(r===here||r===e.m123r)r=(r+1+Math.floor(Math.random()*(R.length-1)))%R.length;return r;}
function m123Idle(e){const L=m123Lv(e);if(!L)return false;m123Home(e);const T=(typeof M123_TUNE!=="undefined")?M123_TUNE:{homeR:2,homeEvery:3,drift:2,corridorR:4,waitMin:1,waitMax:3,giveUp:8};
 e.m123t=(+e.m123t||0)+1;
 if(e.m123c){delete e.m123c;/* Dad got away: after the chase */if(L==="drifter"){e.hx=e.x;e.hy=e.y;}else if(L==="rooted"||L==="homebody")e.m123b=1;}
 if(e.m123b){const near=L==="homebody"?Math.max(Math.abs(e.x-e.hx),Math.abs(e.y-e.hy))<=T.homeR:(e.x===e.hx&&e.y===e.hy);
  if(near){delete e.m123b;}else{const r=m123Step(e,e.hx,e.hy);if(r){M123_STATS.back++;return true;}if(r===null||++e.m123b>T.giveUp){e.hx=e.x;e.hy=e.y;delete e.m123b;}return false;}}
 if(L==="rooted")return false;
 if(L==="homebody"){if(e.m123t%T.homeEvery)return false;const ok=m123Rand(e,(x,y)=>Math.max(Math.abs(x-e.hx),Math.abs(y-e.hy))<=T.homeR);if(ok)M123_STATS.home++;return ok;}
 if(L==="drifter"){if(e.m123t%T.drift)return false;const hr=m123RoomAt(e.hx,e.hy);const ok=m123Rand(e,(x,y)=>hr>=0?m123RoomAt(x,y)===hr:Math.max(Math.abs(x-e.hx),Math.abs(y-e.hy))<=T.corridorR);if(ok)M123_STATS.drift++;return ok;}
 /* patroller */
 const k=m117Kind(e.def);if(k!=="quick"&&k!=="fast"&&e.m123t%2)return false;
 if(e.m123w>0){e.m123w--;return false;}
 const R=game.floor&&game.floor.rooms;if(!R||R.length<2)return false;
 for(let a=0;a<3;a++){if(!(e.m123r>=0&&e.m123r<R.length))e.m123r=m123Pick(e);if(e.m123r<0)return false;const rm=R[e.m123r];
  if(Math.max(Math.abs(e.x-rm.cx),Math.abs(e.y-rm.cy))<=1){M123_STATS.arrive++;e.m123w=T.waitMin+Math.floor(Math.random()*(T.waitMax-T.waitMin+1));e.m123r=m123Pick(e);e.m123s=0;return false;}
  const r=m123Step(e,rm.cx,rm.cy);if(r){M123_STATS.patrol++;e.m123s=0;return true;}
  if(r===null){e.m123r=m123Pick(e);continue;}/* a closed door or water in the way: pick another room */
  if(++e.m123s>4){e.m123r=m123Pick(e);e.m123s=0;}return false;}
 return false;}
function _m19Ln(k,e,o){let s=(M19_LINES&&M19_LINES[k])||"";s=s.split("{n}").join(e&&e.def?e.def.name:"It");if(o)for(const q in o)s=s.split("{"+q+"}").join(o[q]);return s;}
function _m19Cheb(e){return Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py));}
function _m19Aware(e){const dist=Math.abs(e.x-game.px)+Math.abs(e.y-game.py);return dist<=m144See()/* MOB-144 */||e.mood==="upset"||hasStatus("binder");}
/* one step that leaves Dad farther away (4 directions, like the old chase step); false if no such step */
function m19Away(e){if(e.root>0)return false;const c0=_m19Cheb(e),m0=Math.abs(e.x-game.px)+Math.abs(e.y-game.py);let best=null,bs=c0*100+m0;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=e.x+dx,ny=e.y+dy;if(!canMoveEnemy(e,nx,ny))continue;if(game.enemies.some(o=>o!==e&&o.x===nx&&o.y===ny))continue;
  const sc=Math.max(Math.abs(nx-game.px),Math.abs(ny-game.py))*100+Math.abs(nx-game.px)+Math.abs(ny-game.py);if(sc>bs){bs=sc;best=[nx,ny];}}
 if(!best)return false;e.x=best[0];e.y=best[1];{const _dd=doorAt(e.x,e.y);e.justCameThruDoor=!!(_dd&&_dd.open);}
 const _pt=game.traps.find(t=>!t.sprung&&t.fromPlayer&&t.x===e.x&&t.y===e.y);if(_pt)springTrapOn(e,_pt);return true;}
/* what a thief may take: anything in the bag except a companion's quest item */
function _m19Pick(){const C=(game.inv||[]).filter(en=>en&&en.it&&!en.it.questFor&&en.it.kind!=="key");if(!C.length)return null;return C[Math.floor(Math.random()*C.length)];}
/* called after a thief's hit lands (melee branch of _m117Pass) */
function m19After(e){if(e&&e.lk&&e.hp>0&&mode===State.PLAY){lkAfterHit(e);return;}/* MOB-103 */if(e&&e.m128)return;/* MOB-128 */if(e&&e.def&&e.def.id==="dr_max_vigor"){if(e.hp>0&&mode===State.PLAY)m129Hit(e,"hit");return;}/* MOB-129 */if(m19Style(e)!=="thief"||e.m19f||e.hp<=0||mode!==State.PLAY)return;e.m19f=1;const en=_m19Pick();let it=null;
 if(en){if(en.qty>1){en.qty--;it=Object.assign({},en.it);}else{removeEntry(en,1);it=en.it;}M19_STATS.steal++;e.m19s=it;log(_m19Ln("steal",e,{i:itemDisplayName(it)}),"red");}
 else{const g=Math.min(game.gold||0,2+Math.floor(game.depth/2));if(g>0){game.gold-=g;it={kind:"gold",amount:g,name:g+" Moolah"};M19_STATS.gold++;e.m19s=it;log(_m19Ln("stealGold",e,{g:g}),"red");}else log(_m19Ln("nothing",e),"dim");}
 if(!game._m19T)game._m19T=[];if(game._m19T.indexOf(e)<0)game._m19T.push(e);if(typeof syncUI==="function")syncUI();}
/* a thief that is gone from the floor (defeated by any means) leaves its haul on its tile */
function m19Sweep(){const T=game._m19T;if(!T||!T.length)return;for(let i=T.length-1;i>=0;i--){const e=T[i];if(game.enemies.includes(e)&&e.hp>0)continue;T.splice(i,1);
 if(e.m19s){const it=e.m19s;e.m19s=null;M19_STATS.drop++;game.loot.push({x:e.x,y:e.y,item:it});log(_m19Ln("drop",e,{i:it.kind==="gold"?it.name:itemDisplayName(it)}),"gold");}}}
function m19Relist(){game._m19T=(game.enemies||[]).filter(e=>e&&e.m19s);}
/* the throw: same damage rule as a hit; drawn with the thrown-item effect */
function _m19Throw(e){M19_STATS.throw++;const ct=dtCreatureType(e);e.hitDad=true;/* MOB-28 */const cells=[];{let x0=e.x,y0=e.y;const x1=game.px,y1=game.py,dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let err=dx-dy,n=0;while((x0!==x1||y0!==y1)&&n++<12){const e2=2*err;if(e2>-dy){err-=dy;x0+=sx;}if(e2<dx){err+=dx;y0+=sy;}cells.push({x:x0,y:y0});}}
 if(typeof addFX==="function"&&typeof SPR_U_ODD!=="undefined")addFX({kind:"proj",cells:cells,i:0,life:cells.length*2+2,spr:SPR_U_ODD});
 const w=(typeof M19_THROW!=="undefined"&&M19_THROW[e.def.id])||"something";
 if(hasStatus("invincible")){log(_m19Ln("throwNo",e,{w:w}),"gold");return;}
 if(e.blind>0){e.blind--;if(Math.random()<0.6){log(_m19Ln("throwMiss",e,{w:w}),"dim");return;}}
 const dmg=m102Brittle(Math.max(1,roll(e.scaledAtk||e.def.atk)-Math.floor((ct==="psychic"?Math.max(0,effDef()-gearSum("def")):effDef())/2)));
 game.hp-=dmg;if(typeof sfxOof==="function")sfxOof();log(_m19Ln("throw",e,{w:w,d:dmg}),"red");if(ct!=="psychic")m153Hurt();/* MOB-153 */
 if(game.hp<=0&&!m88Brace()){die(e.def.name+", from a safe distance",e.isBoss?"boss":"creature");return;}
 if(e.def&&e.def.id==="dr_max_vigor")m129Hit(e,"throw");/* MOB-129: the coupon lands */
 if(ct&&Math.random()<DT_PROC_CREATURE){dtApplyDad(ct,e.def.name);}}
/* the creature's normal turn; true = handled (the old charge code is skipped) */
function m19Turn(e){if(e&&e.lk)return lkTurn(e);/* MOB-103 */if(e&&e.m128)return m128Turn(e);/* MOB-128 */const s=m19Style(e);if(s==="charge")return false;const c=_m19Cheb(e);
 if(s==="thief"){if(!e.m19f)return false;/* not yet: walks up and hits like anyone else */
  if(c<=8){if(m19Away(e))return true;return c>1;/* cornered next to Dad: fights */}return true;/* far away with the loot: stays put */}
 /* ranged */
 if(!_m19Aware(e))return false;
 if(c<=1){if(!(e.m19lb>=game.turn-1)&&m19Away(e)){e.m19lb=game.turn;/* backs away at most every other turn, so Dad gets his swing */M19_STATS.back++;if(!e.m19b){e.m19b=1;log(_m19Ln("back",e),"dim");}return true;}return false;}
 if(c<=4&&losClear(e.x,e.y,game.px,game.py)){if((e.m19cd||0)>0){e.m19cd--;return true;}e.m19cd=1;_m19Throw(e);return true;}
 if((e.m19cd||0)>0)e.m19cd--;return false;}
/* a quick or fast creature's extra step; true = handled */
function m19Extra(e){if(e&&e.lk)return lkExtra(e);/* MOB-103 */if(e&&e.m128){if(e.m128==="come"&&_m19Cheb(e)>1)lkStep(e);else if(e.m128==="run")m19Away(e);return true;}/* MOB-128 */const s=m19Style(e);if(s==="charge")return false;const c=_m19Cheb(e);
 if(s==="thief"){if(!e.m19f)return false;if(c<=8)m19Away(e);return true;}
 if(c<=1){if(!(e.m19lb>=game.turn-1)&&m19Away(e))e.m19lb=game.turn;return true;}if(c<=4&&losClear(e.x,e.y,game.px,game.py))return true;return false;}
/* saveRun / continueRun */
function m19SaveList(){return (game.enemies||[]).filter(e=>e&&e.m19s&&e.hp>0).map(e=>e.m19s);}
function m19Load(s){const L=Array.isArray(s&&s.m19)?s.m19:[];for(const it of L){if(!it||typeof it!=="object"||typeof it.kind!=="string")continue;_m95Relink(it,0);if(addItem(it))log(_m19Ln("back2",null,{i:it.kind==="gold"?it.name:itemDisplayName(it)}),"gold");else{game.loot.push({x:game.px,y:game.py,item:it});log(_m19Ln("back3",null,{i:it.kind==="gold"?it.name:itemDisplayName(it)}),"gold");}}}
/* ===== MOB-103: That Kid From Three Doors Down (the lawn kid). Tables LK_* in js/data.js.
   lkPlan() (end of buildFloor) rolls the floor on its own seeded stream: about 1 non-boss floor in 8 from floor 3 gets
   2 visits. lkTick() (start of enemyTurn) brings him in out of Dad's sight once the floor turn count passes game.lk.at,
   and notices when he has been defeated by any means (Dad, a throw, a Dadism, the companion, a trap). His turns
   (lkTurn/lkExtra, called from m19Turn/m19Extra): "come" = path straight to Dad, always aware of him; next to Dad he
   takes one swing (the normal hit; m19After calls lkAfterHit, 1 in 3 also takes a snack); then "run" = steps away
   (m19Away), and after LK_OUT of his own turns out of Dad's sight he goes home (removed from the floor, the snack with
   him). Cornered next to Dad he swings again. Dad's swings miss him half the time (lkDodge in attack). He never goes
   into the floor cache (stairs or Continue send him home). Run save field lk = {d,v,w,k} for the current floor;
   missing = the floor's own plan, so sda_save_v4 saves load. ===== */
var LK_STATS={plan:0,come:0,hit:0,steal:0,gone:0,down:0,dodge:0};/* counts for the harness (not saved) */
function lkDef(){return (typeof CREATURES!=="undefined")?(CREATURES.find(c=>c&&c.id==="lawn_kid")||null):null;}
function _lkPick(a){return Array.isArray(a)?a[Math.floor(Math.random()*a.length)]:String(a||"");}
function _lkLn(k,o){let t=_lkPick(typeof LK_LINES!=="undefined"?LK_LINES[k]:"");if(o)for(const q in o)t=t.split("{"+q+"}").join(o[q]);return t;}
function lkPlan(){if(game._lkE)LK_STATS.gone++;/* he went home when Dad took the stairs */game._lkE=null;const d=game.depth;let v=0,at=0;
 if(typeof LK_RATE!=="undefined"&&lkDef()&&d>=LK_MIN_FLOOR&&d%10!==0&&d<MAXDEPTH){const r=mulberry32((((game.seed>>>0)^0x1A3B5)+d*7919+(game.ascent?31:0))>>>0);
  if(r()<LK_RATE){v=LK_VISITS;at=LK_FIRST[0]+Math.floor(r()*(LK_FIRST[1]-LK_FIRST[0]+1));LK_STATS.plan++;}}
 game.lk={d:d,v:v,at:at,k:0};}
function lkNone(){if(game._lkE)LK_STATS.gone++;game._lkE=null;game.lk={d:game.depth,v:0,at:0,k:0};}/* a floor restored from the cache: he already had his chance there */
function lkSave(){const L=game.lk;if(!L||typeof L!=="object")return null;const w=game._lkE?LK_AGAIN[0]:Math.max(0,(L.at|0)-(game.floorTurns|0));return {d:L.d,v:L.v|0,w:w,k:L.k?1:0};}
function lkLoad(s){const o=s&&s.lk;if(!o||typeof o!=="object"||o.d!==game.depth)return;game._lkE=null;
 game.lk={d:game.depth,v:Math.max(0,Math.min(LK_VISITS,o.v|0)),at:(game.floorTurns|0)+Math.max(0,Math.min(200,o.w|0)),k:o.k?1:0};if(game.lk.k)game.lk.v=0;}
/* land tiles Dad could walk to (closed unlocked doors count), as walking distance from Dad */
function _lkDist(){const D=[];for(let y=0;y<MAP_H;y++)D.push(new Array(MAP_W).fill(-1));D[game.py][game.px]=0;const q=[[game.px,game.py]];
 while(q.length){const[cx,cy]=q.shift();for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H||D[ny][nx]>=0)continue;
  const t=game.floor.grid[ny][nx];if(t===1||t===2)continue;const dr=doorAt(nx,ny);if(dr&&dr.locked)continue;D[ny][nx]=D[cy][cx]+1;q.push([nx,ny]);}}return D;}
function lkSpawn(){const L=game.lk,def=lkDef();if(!def||!game.floor)return false;const D=_lkDist(),A=[],B=[];
 for(let y=0;y<MAP_H;y++)for(let x=0;x<MAP_W;x++){const d=D[y][x];if(d<6)continue;if(game.vis&&game.vis[y]&&game.vis[y][x])continue;if(!canStep(x,y))continue;
  if(game.stairs&&game.stairs.x===x&&game.stairs.y===y)continue;if(game.stairsUp&&game.stairsUp.x===x&&game.stairsUp.y===y)continue;if(game.traps.some(t=>t.x===x&&t.y===y&&!t.sprung))continue;
  (d>=10&&d<=30?A:B).push([x,y]);}
 const C=A.length?A:B;if(!C.length){L.at=(game.floorTurns|0)+10;return false;}
 const p=C[Math.floor(Math.random()*C.length)],e=mkEnemy(def,p[0],p[1],false),dp=game.depth;
 e.hp=e.maxhp=Math.max(1,Math.round((12+0.55*dp)*e.maxhp/Math.max(1,def.hp)));e.scaledAtk=Math.max(1,Math.round((2+Math.floor(dp/8))*e.scaledAtk/Math.max(1,def.atk)));
 e.lk="come";e.lkOut=0;e.talk=0;/* MOB-74: never a talker */game.enemies.push(e);game._lkE=e;L.v=Math.max(0,(L.v|0)-1);LK_STATS.come++;
 log(_lkLn("arrive"),"red");return true;}
function lkTick(){const E=game._lkE;if(E&&(E.hp<=0||!game.enemies.includes(E))){game._lkE=null;if(!E.lkHome)lkDefeat(E);}
 const L=game.lk;if(!L||L.d!==game.depth||!(L.v>0)||L.k||game._lkE||(game.floorTurns|0)<(L.at|0))return;if(mode!==State.PLAY)return;lkSpawn();}
function lkDefeat(e){LK_STATS.down++;const L=game.lk;if(L){L.k=1;L.v=0;}
 const pz=mkConsumable(LK_PRIZE[Math.floor(Math.random()*LK_PRIZE.length)]);if(pz&&pz.id){game.loot.push({x:e.x,y:e.y,item:pz});log(_lkLn("down",{i:itemDisplayName(pz)}),"gold");}
 if(e.lkS){const it=e.lkS;e.lkS=null;game.loot.push({x:e.x,y:e.y,item:it});log(_lkLn("drop",{i:itemDisplayName(it)}),"gold");}
 log(_lkLn("tip"),"grn");mugEv("lawnKid");if(typeof syncUI==="function")syncUI();}
function lkGoHome(e){e.lkHome=1;game.enemies=game.enemies.filter(x=>x!==e);if(game._lkE===e)game._lkE=null;LK_STATS.gone++;
 log(e.lkS?_lkLn("goneWith",{i:itemDisplayName(e.lkS)}):_lkLn("gone"),"dim");e.lkS=null;
 const L=game.lk;if(L&&L.v>0)L.at=(game.floorTurns|0)+LK_AGAIN[0]+Math.floor(Math.random()*(LK_AGAIN[1]-LK_AGAIN[0]+1));}
function _lkMoved(e){const _dd=doorAt(e.x,e.y);e.justCameThruDoor=!!(_dd&&_dd.open);const _pt=game.traps.find(t=>!t.sprung&&t.fromPlayer&&t.x===e.x&&t.y===e.y);if(_pt)springTrapOn(e,_pt);}
/* one step along the shortest walk to Dad; opens a closed, unlocked door in the way (that is the step) */
function lkStep(e){if(e.root>0)return false;const P=_bfsPath(e.x,e.y,game.px,game.py,false,true);
 if(P&&P.length){const nx=e.x+P[0][0],ny=e.y+P[0][1];if(canMoveEnemy(e,nx,ny)){e.x=nx;e.y=ny;_lkMoved(e);return true;}if(_m122OpenDoor(e,nx,ny))return true;}
 const sx=e.x+Math.sign(game.px-e.x),sy=e.y+Math.sign(game.py-e.y);if(canMoveEnemy(e,sx,e.y)){e.x=sx;_lkMoved(e);return true;}if(canMoveEnemy(e,e.x,sy)){e.y=sy;_lkMoved(e);return true;}return false;}
/* his normal turn; true = handled, false = the normal melee hit */
function lkTurn(e){const c=_m19Cheb(e);
 if(e.lk==="come"){if(!e.lkSw){if(c<=1){e.lkSw=1;return false;}lkStep(e);return true;}e.lk="run";}/* swung (hit or not): runs */
 m19Away(e);if(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x])e.lkOut=0;else e.lkOut=(e.lkOut|0)+1;
 if(e.lkOut>=LK_OUT){lkGoHome(e);return true;}return _m19Cheb(e)>1;/* cornered next to Dad: swings again */}
/* his second action (he is fast): a step, never a swing */
function lkExtra(e){if(e.lk==="come"&&!e.lkSw){if(_m19Cheb(e)>1)lkStep(e);return true;}m19Away(e);return true;}
/* after his swing lands (m19After) */
function lkAfterHit(e){LK_STATS.hit++;e.lk="run";e.lkSw=1;
 if(!e.lkS&&!e.lkSf&&Math.random()<LK_STEAL){e.lkSf=1;const C=(game.inv||[]).filter(en=>en&&en.it&&en.it.kind==="consumable"&&!en.it.questFor&&((en.it.nourish|0)>0||(en.it.hydrate|0)>0));
  if(C.length){const en=C[Math.floor(Math.random()*C.length)];let it;if(en.qty>1){en.qty--;it=Object.assign({},en.it);}else{removeEntry(en,1);it=en.it;}e.lkS=it;LK_STATS.steal++;log(_lkLn("steal",{i:itemDisplayName(it)}),"red");if(typeof syncUI==="function")syncUI();return;}}
 log(_lkLn("hit"),"dim");}
/* Dad's swing (attack): half of them miss him; true = missed (the turn is still used) */
function lkDodge(e){if(!e||!e.lk||typeof LK_DODGE==="undefined")return false;{const _r=Math.random();if(_r>=LK_DODGE||m141Steady(_r,LK_DODGE))return false;}/* MOB-141 */LK_STATS.dodge++;discover(e.def,game.depth);e.shownHP=true;log(_lkLn("dodge"),"dim");return true;}
/* ===== MOB-128 (KBP 2026-12-05; "Implement them all" 2026-12-06): money-only flirts. Tables M128_* in js/data.js.
   m128Plan() (end of buildFloor, new floors only) first bills Premium Membership once per new floor (game.m128sub.b remembers the
   floor billed, so a Continue never bills twice), may put the Cancel Subscription kiosk on the floor (M128_CANCEL_RATE, always
   once M128_CANCEL_SURE floors have been billed), then, only above M128_MIN moolah and never on Floor 1 or a boss floor, rolls the
   floor on its own seeded stream (the chance grows with the wallet, capped at M128_CAP) for one of: "server" (the Very Friendly
   Server, a visitor creature like the lawn kid: arrives out of sight, the kid-photos card when she is close and in view, Flattered
   and a cut of the wallet next to Dad, then runs and clocks out after M128_SV_OUT turns out of sight; the Wedding Ring sends her
   away; defeated, she drops what she took), "booth" (the Influencer: walk into it for Accept / Decline politely / Call your wife)
   or "sign" (looks like loot; walking into it starts Premium Membership; SCAN shows what it is, and a known sign is knocked over).
   Objects block their tile like a strange object (canStep, paths, throws) and walking into one takes no turn.
   Run save fields: m128 = this floor {d,k,v,w,o,c} (missing = the floor's own plan) and m128sub = {f,p,n,b} or null (missing = no
   membership), so sda_save_v4 saves load. The server never goes into the floor cache, and a floor restored from the cache gets none
   of this (m128None). ===== */
var M128_STATS={plan:0,server:0,booth:0,sign:0,come:0,ask:0,photos:0,ring:0,take:0,blocked:0,gone:0,down:0,accept:0,decline:0,wife:0,join:0,known:0,knock:0,fee:0,kiosk:0,cancel:0};/* harness counts (not saved) */
function m128Chance(g){g=+g||0;if(typeof M128_MIN==="undefined"||g<=M128_MIN)return 0;return Math.min(M128_CAP,M128_PER*(g-M128_MIN)/M128_STEP);}
function m128Def(){return (typeof CREATURES!=="undefined")?(CREATURES.find(c=>c&&c.id==="friendly_server")||null):null;}
function _m128Ln(k,o){let t=(typeof M128_LINES!=="undefined")?M128_LINES[k]:"";if(Array.isArray(t))t=t[Math.floor(Math.random()*t.length)];t=String(t||"");if(o)for(const q in o)t=t.split("{"+q+"}").join(o[q]);return t;}
function _m128Rng(salt){return mulberry32((((game.seed>>>0)^0x128F1A7)+game.depth*7919+salt*104729+(game.ascent?37:0))>>>0);}
function _m128Key(){return game.depth+(game.ascent?"a":"");}
function _m128Ring(){const q=game.equip||{};return [q.charm1,q.charm2,q.charm].some(c=>c&&c.id==="weddingring");}
function m128Fee(){const g=game.gold|0;return Math.min(g,Math.max(M128_FEE_MIN,Math.min(M128_FEE_MAX,Math.round(g*M128_FEE_PCT))));}
/* a free open tile for an object: a room (not the arrival room or a locked room) with open floor all around, away from stairs, doors, the vendor and anything already standing there */
function _m128Spot(r){const f=game.floor;if(!f||!f.rooms||f.rooms.length<2)return null;const gr=f.grid,near=(x,y,a)=>!!a&&Math.abs(x-a.x)<=1&&Math.abs(y-a.y)<=1;let vri=-1;
 {const ld=(game.doors||[]).find(d=>d.locked);if(ld&&ld.ri>=0)vri=ld.ri;const hs=(game.secrets||[]).find(z=>z.hiddenLock);if(hs&&hs.ri>=0)vri=hs.ri;}
 const startRi=game.ascent?f.rooms.length-1:0,M=game.m128||{},cand=[];
 for(let ri=0;ri<f.rooms.length;ri++){if(ri===startRi||ri===vri)continue;const rm=f.rooms[ri];
  for(let y=rm.y;y<rm.y+rm.h;y++)for(let x=rm.x;x<rm.x+rm.w;x++){let ok=true;
   for(let dy=-1;dy<=1&&ok;dy++)for(let dx=-1;dx<=1;dx++)if(!gr[y+dy]||gr[y+dy][x+dx]!==0){ok=false;break;}if(!ok)continue;
   if(f.rooms.some(r2=>r2.cx===x&&r2.cy===y))continue;if(near(x,y,game.stairs)||near(x,y,game.stairsUp)||near(x,y,game.vendor)||near(x,y,{x:game.px,y:game.py}))continue;
   if((game.doors||[]).some(d=>Math.abs(d.x-x)<=2&&Math.abs(d.y-y)<=2))continue;if((game.traps||[]).some(t=>t.x===x&&t.y===y))continue;
   if(game.enemies.some(e=>e.x===x&&e.y===y)||game.loot.some(l=>l.x===x&&l.y===y)||_m125At(x,y))continue;if(game.ally&&game.ally.x===x&&game.ally.y===y)continue;
   if(typeof thAt==="function"&&thAt(x,y))continue;if(typeof lawnAt==="function"&&lawnAt(x,y))continue;if(m27Keep(x,y))continue;/* MOB-27 */if(M.o&&M.o.x===x&&M.o.y===y)continue;if(M.c&&M.c.x===x&&M.c.y===y)continue;cand.push({x,y});}}
 if(!cand.length)return null;return cand[Math.floor(r()*cand.length)];}
function m128Plan(){game._m128E=null;const d=game.depth;game.m128={d:d,k:"",v:0,at:0,o:null,c:null};const M=game.m128;
 m128Bill();
 const S=game.m128sub;if(S&&S.f!==_m128Key()){const r=_m128Rng(2);if(r()<M128_CANCEL_RATE||(S.n|0)>=M128_CANCEL_SURE){const p=_m128Spot(_m128Rng(3));if(p){M.c={x:p.x,y:p.y};M128_STATS.kiosk++;}}}
 if(d<=1||d%10===0||d>=MAXDEPTH)return;const ch=m128Chance(game.gold);if(!(ch>0))return;const r=_m128Rng(1);if(!(r()<ch))return;
 const L=["server","booth"];if(!game.m128sub)L.push("sign");const k=L[Math.floor(r()*L.length)];
 if(k==="server"){if(!m128Def())return;M.k=k;M.v=1;M.at=M128_SV_FIRST[0]+Math.floor(r()*(M128_SV_FIRST[1]-M128_SV_FIRST[0]+1));}
 else{const p=_m128Spot(r);if(!p)return;M.k=k;M.o={x:p.x,y:p.y,k:k,rev:0};}
 M128_STATS.plan++;M128_STATS[k]++;}
/* once per new floor while Premium Membership runs (not the floor it started on) */
function m128Bill(){const S=game.m128sub,key=_m128Key();if(!S||S.f===key||S.b===key)return;S.b=key;const f=m128Fee();
 if(f>0){game.gold-=f;S.p=(S.p|0)+f;S.n=(S.n|0)+1;M128_STATS.fee++;log(_m128Ln("fee",{f:f}),"red");}else{S.n=(S.n|0)+1;log(_m128Ln("feeBroke"),"dim");}}
function m128None(){game._m128E=null;game.m128={d:game.depth,k:"",v:0,at:0,o:null,c:null};}
function m128Save(){const M=game.m128;if(!M||typeof M!=="object")return null;const w=(M.k==="server"&&M.v>0&&!game._m128E)?Math.max(0,(M.at|0)-(game.floorTurns|0)):0;
 return {d:M.d,k:M.k||"",v:game._m128E?0:(M.v|0),w:w,o:M.o?{x:M.o.x,y:M.o.y,k:M.o.k,rev:M.o.rev?1:0,seen:M.o.seen?1:0}:null,c:M.c?{x:M.c.x,y:M.c.y,seen:M.c.seen?1:0}:null};}
function _m128Tile(t,s){return !!(t&&typeof t.x==="number"&&typeof t.y==="number"&&t.x>=0&&t.y>=0&&t.x<MAP_W&&t.y<MAP_H&&game.floor.grid[t.y]&&game.floor.grid[t.y][t.x]===0&&!(s&&s.px===t.x&&s.py===t.y));}
function m128Load(s){const o=s&&s.m128;if(!o||typeof o!=="object"||o.d!==game.depth)return;game._m128E=null;
 const k=["server","booth","sign"].indexOf(o.k)>=0?o.k:"";game.m128={d:game.depth,k:k,v:k==="server"?Math.max(0,Math.min(1,o.v|0)):0,at:(game.floorTurns|0)+Math.max(0,Math.min(200,o.w|0)),o:null,c:null};
 if(o.o&&(o.o.k==="booth"||o.o.k==="sign")&&_m128Tile(o.o,s))game.m128.o={x:o.o.x,y:o.o.y,k:o.o.k,rev:o.o.rev?1:0,seen:o.o.seen?1:0};
 if(o.c&&_m128Tile(o.c,s))game.m128.c={x:o.c.x,y:o.c.y,seen:o.c.seen?1:0};}
function m128SubFrom(v){if(!v||typeof v!=="object"||typeof v.f!=="string")return null;return {f:v.f,p:Math.max(0,v.p|0),n:Math.max(0,v.n|0),b:typeof v.b==="string"?v.b:v.f};}
/* the object on a tile: the booth or sign, or the kiosk */
function m128At(x,y){const M=game&&game.m128;if(!M||M.d!==game.depth)return null;if(M.o&&M.o.x===x&&M.o.y===y)return M.o;if(M.c&&M.c.x===x&&M.c.y===y)return M.c;return null;}
function m128Spr(t){return !t?null:t.k==="booth"?SPR_M128_BOOTH:t.k==="sign"?SPR_M128_SIGN:SPR_M128_CANCEL;}
function m128Inspect(x,y){const t=m128At(x,y);if(!t)return null;
 if(t.k==="booth")return {t:"The Influencer at the Booth",b:_m128Ln("boothLook")};
 if(t.k==="sign")return t.rev?{t:"A Sign: Hot Singles in Your Cul-de-sac",b:_m128Ln("signKnown")}:{t:"Something Glittering",b:_m128Ln("signLook")+" ("+((typeof COMPACT!=="undefined"&&COMPACT)?"Tap SCAN, then tap it, to see what it is.":"SCAN it to see what it is.")+")"};
 return {t:_m128Ln("kioskName"),b:game.m128sub?_m128Ln("kioskLook"):_m128Ln("kioskIdle")};}
/* SCAN shows what the sign is (area scan in range and in view, or SCAN-tap on it); 1 = revealed now */
function m128Reveal(t){if(!t||t.k!=="sign"||t.rev)return 0;t.rev=1;M128_STATS.known++;log(_m128Ln("signScan"),"blu",true);return 1;}
function m128ScanHit(rc,full){const t=game.m128&&game.m128.o;if(!t||t.k!=="sign"||t.rev||!game.vis[t.y]||!game.vis[t.y][t.x])return 0;const dx=t.x-game.px,dy=t.y-game.py;if(!(full||dx*dx+dy*dy<=rc*rc))return 0;return m128Reveal(t);}
function m128TapScan(x,y){const t=m128At(x,y);if(t&&t.k==="sign"&&game.vis[y]&&game.vis[y][x])m128Reveal(t);}
/* walking into an object (no turn) */
function m128Bump(x,y){const t=m128At(x,y),M=game.m128;if(!t)return;game.clickPath=[];game.clickDoor=null;
 if(t.k==="booth"){const done=fn=>function(){if(M.o===t)M.o=null;fn();if(typeof saveRun==="function")saveRun();if(typeof syncUI==="function")syncUI();};
  openMenu('<span class="l-gold">'+_m128Ln("boothTitle")+'</span><br>'+_m128Ln("boothPitch"),[
   {label:_m128Ln("boothAccept"),fn:done(function(){const g=game.gold|0,take=g>0?Math.max(1,Math.round(g*M128_BOOTH_TAKE)):0;game.gold-=take;const it=mkObject("m128_starter_kit");if(!addItem(it))game.loot.push({x:game.px,y:game.py,item:it});M128_STATS.accept++;log(take>0?_m128Ln("boothYes",{g:take}):_m128Ln("boothBroke"),"red");})},
   {label:_m128Ln("boothDecline"),fn:done(function(){M128_STATS.decline++;log(_m128Ln("boothNo"),"dim");})},
   {label:_m128Ln("boothWife"),fn:done(function(){M128_STATS.wife++;applyStatus("grounded",M128_GROUNDED);log(_m128Ln("boothCall"),"grn");})}]);
  return;}
 if(t.k==="sign"){if(M.o===t)M.o=null;
  if(t.rev){M128_STATS.knock++;log(_m128Ln("signDown"),"dim");}
  else{M128_STATS.join++;game.m128sub={f:_m128Key(),p:0,n:0,b:_m128Key()};const f=Math.max(M128_FEE_MIN,Math.min(M128_FEE_MAX,Math.round((game.gold|0)*M128_FEE_PCT)));
   addFX({kind:"blast",cells:[{x:x,y:y}],t:0,life:10,color:"#ff6f9c"});openConfirm(_m128Ln("signAd",{f:f}),function(){},{title:_m128Ln("signTitle"),single:true,yes:_m128Ln("signOk")});log("Premium Membership started. Somewhere further down, a kiosk with one red button waits.","red");}
  if(typeof saveRun==="function")saveRun();if(typeof syncUI==="function")syncUI();return;}
 /* the kiosk */
 if(!game.m128sub){log(_m128Ln("kioskIdle"),"dim");if(typeof syncUI==="function")syncUI();return;}
 openConfirm(_m128Ln("kiosk1"),function(){openConfirm(_m128Ln("kiosk2"),function(){const S=game.m128sub;if(!S)return;game.m128sub=null;if(M.c===t)M.c=null;M128_STATS.cancel++;
   log(_m128Ln("kioskDone",{n:S.n|0,p:S.p|0}),"gold");log(_m128Ln("kioskTip"),"grn");if(typeof saveRun==="function")saveRun();if(typeof syncUI==="function")syncUI();},{title:_m128Ln("kioskTitle"),yes:_m128Ln("kiosk2Yes"),no:_m128Ln("kiosk2No")});},
  {title:_m128Ln("kioskTitle"),yes:_m128Ln("kiosk1Yes"),no:_m128Ln("kiosk1No")});}
/* the Very Friendly Server */
function m128Spawn(){const M=game.m128,def=m128Def();if(!def||!game.floor)return false;const D=_lkDist(),A=[],B=[];
 for(let y=0;y<MAP_H;y++)for(let x=0;x<MAP_W;x++){const d=D[y][x];if(d<6)continue;if(game.vis&&game.vis[y]&&game.vis[y][x])continue;if(!canStep(x,y))continue;
  if(game.stairs&&game.stairs.x===x&&game.stairs.y===y)continue;if(game.stairsUp&&game.stairsUp.x===x&&game.stairsUp.y===y)continue;if(game.traps.some(t=>t.x===x&&t.y===y&&!t.sprung))continue;
  (d>=10&&d<=30?A:B).push([x,y]);}
 const C=A.length?A:B;if(!C.length){M.at=(game.floorTurns|0)+10;return false;}
 const p=C[Math.floor(Math.random()*C.length)],e=mkEnemy(def,p[0],p[1],false);e.hp=e.maxhp=Math.max(1,Math.round(10+0.5*game.depth));e.scaledAtk=1;
 e.m128="come";e.m128Out=0;e.m128g=0;e.talk=0;/* MOB-74: never a talker */game.enemies.push(e);game._m128E=e;M.v=0;M128_STATS.come++;log(_m128Ln("svArrive"),"red");return true;}
function m128Tick(){const E=game._m128E;if(E&&(E.hp<=0||!game.enemies.includes(E))){game._m128E=null;if(!E.m128Home)m128Down(E);}
 const M=game.m128;if(!M||M.d!==game.depth||M.k!=="server"||!(M.v>0)||game._m128E||(game.floorTurns|0)<(M.at|0)||mode!==State.PLAY)return;m128Spawn();}
function m128Down(e){M128_STATS.down++;const M=game.m128;if(M)M.v=0;const g=e.m128g|0;e.m128g=0;
 if(g>0){game.loot.push({x:e.x,y:e.y,item:{kind:"gold",amount:g,name:g+" Moolah"}});log(_m128Ln("svDown",{g:g}),"gold");}log(_m128Ln("svTip"),"grn");if(typeof syncUI==="function")syncUI();}
function m128GoHome(e,line){e.m128Home=1;game.enemies=game.enemies.filter(x=>x!==e);if(game._m128E===e)game._m128E=null;const M=game.m128;if(M)M.v=0;M128_STATS.gone++;
 log(line||(e.m128g>0?_m128Ln("svGoneWith",{g:e.m128g}):_m128Ln("svGone")),"dim");e.m128g=0;if(typeof syncUI==="function")syncUI();}
/* next to Dad: the ring, or the compliments and the wallet */
function m128Pitch(e){discover(e.def,game.depth);if(_m128Ring()){M128_STATS.ring++;m128GoHome(e,_m128Ln("svRing"));return;}
 const g=game.gold|0;if(g<=0){m128GoHome(e,_m128Ln("svNothing"));return;}
 applyStatus("flattered",1);const a=M128_SV_TAKE[0],b=M128_SV_TAKE[1],take=Math.min(g,Math.max(1,Math.round(g*(a+Math.random()*(b-a)))));game.gold-=take;e.m128g=take;M128_STATS.take++;
 log(_m128Ln("svFlatter"),"red");log(_m128Ln("svTake",{g:take}),"red");if(typeof syncUI==="function")syncUI();}
/* her turn (from m19Turn): always handled, she never swings */
function m128Turn(e){if(e.m128==="come"){if(_m19Cheb(e)<=1){m128Pitch(e);if(game.enemies.includes(e))e.m128="run";return true;}lkStep(e);return true;}
 m19Away(e);if(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x])e.m128Out=0;else e.m128Out=(e.m128Out|0)+1;if(e.m128Out>=M128_SV_OUT)m128GoHome(e);return true;}
/* Dad's swing while Flattered (attack): true = he cannot do it (the turn is still used) */
function m128NoHit(e){if(!e||!e.m128||!hasStatus("flattered"))return false;M128_STATS.blocked++;log(_m128Ln("svNoHit"),"dim");return true;}
/* end of endTurn: first sight of an object, the ring at a distance, and the kid-photos card when she is close and in view */
function m128AskTick(){if(!game||mode!==State.PLAY||game.hp<=0||pendingMenu||pendingConfirm)return false;const M=game.m128;if(!M||M.d!==game.depth)return false;let ch=false;
 for(const t of [M.o,M.c])if(t&&!t.seen&&game.vis[t.y]&&game.vis[t.y][t.x]){t.seen=1;ch=true;if(t.k==="booth")log(_m128Ln("boothSee"),"gold");else if(!t.k)log(_m128Ln("kioskSee"),"gold");}
 const e=game._m128E;if(!e||e.m128!=="come"||e.m128Ask||e.hp<=0||!game.enemies.includes(e))return ch;if(!(game.vis[e.y]&&game.vis[e.y][e.x])||_m19Cheb(e)>M128_SV_ASK)return ch;
 e.m128Ask=1;discover(e.def,game.depth);if(_m128Ring()){M128_STATS.ring++;m128GoHome(e,_m128Ln("svRing"));return true;}M128_STATS.ask++;game.clickPath=[];game.clickDoor=null;if(typeof m150Talk==="function")m150Talk(e,true);/* MOB-150 */
 openConfirm(_m128Ln("svAsk"),function(){if(game.enemies.includes(e)){M128_STATS.photos++;m128GoHome(e,_m128Ln("svPhotosGo"));if(typeof saveRun==="function")saveRun();}},{title:_m128Ln("svTitle"),yes:_m128Ln("svPhotos"),no:_m128Ln("svHear")});return true;}
/* ===== MOB-129 (KBP 2026-12-05/06 "Implement them all"; part 2 of MOB-127): Dr. Max Vigor, Auto-Ship and the Vitality Billboard.
   Tables M129_* in js/data.js. m129Plan() (end of buildFloor, new floors only) first bills Auto-Ship once per new floor (game.m129.b
   remembers the floor billed, so a Continue never bills twice; the floor he enrolled on is never billed), then from Floor M129_MIN_FLOOR,
   not on boss floors or Floor 100, rolls the floor on its own seeded stream (M129_RATE) and puts Dr. Max Vigor in a room other than the
   arrival room, at least 8 tiles from Dad. He is an ordinary creature from then on (ranged style; kept in the floor cache like any other;
   e.m129 marks him), except that a coupon throw (_m19Throw) or a hit (m19After) that lands calls m129Hit: the first one enrolls Dad.
   The cancel lives at vendors (m129ShopHtml in js/ui.js -> m129AskCancel: M129_CANCEL, 4 screens; any No keeps it).
   The billboard: m129BbPick() (from _m125Place, own stream) and m129BbOpen() (from _m125Open); game.oddity.vb = 1 marks it;
   comedyShown "vb:<line>" = lines seen; it counts for the comedy mug. Run save field m129 = {f,p,n,b} or null (missing = not enrolled),
   so sda_save_v4 saves load. No new localStorage key. ===== */
var M129_STATS={plan:0,enroll:0,again:0,bill:0,paid:0,broke:0,cancel:0,kept:0,bb:0,bbOpen:0};/* harness counts (not saved) */
function m129Def(){return (typeof CREATURES!=="undefined")?(CREATURES.find(c=>c&&c.id==="dr_max_vigor")||null):null;}
function _m129Ln(k,o){let t=(typeof M129_LINES!=="undefined")?M129_LINES[k]:"";if(Array.isArray(t))t=t[Math.floor(Math.random()*t.length)];t=String(t||"");if(o)for(const q in o)t=t.split("{"+q+"}").join(o[q]);return t;}
function _m129Rng(salt){return mulberry32((((game.seed>>>0)^0x129ACE5)+game.depth*6151+salt*92821+(game.ascent?41:0))>>>0);}
function _m129Key(){return game.depth+(game.ascent?"a":"");}
function m129Plan(){m129Bill();if(typeof M129_MIN_FLOOR==="undefined")return;const d=game.depth;if(d<M129_MIN_FLOOR||d%10===0||d>=MAXDEPTH)return;
 const def=m129Def(),f=game.floor;if(!def||!f||!f.rooms||f.rooms.length<2)return;const r=_m129Rng(1);if(!(r()<M129_RATE))return;
 const startRi=game.ascent?f.rooms.length-1:0,cand=[];
 for(let ri=0;ri<f.rooms.length;ri++){if(ri===startRi)continue;const rm=f.rooms[ri];
  for(let y=rm.y;y<rm.y+rm.h;y++)for(let x=rm.x;x<rm.x+rm.w;x++){if(!canStep(x,y)||onStairs(x,y)||doorAt(x,y))continue;if(Math.max(Math.abs(x-game.px),Math.abs(y-game.py))<8)continue;
   if(game.vendor&&Math.abs(game.vendor.x-x)<=1&&Math.abs(game.vendor.y-y)<=1)continue;if(game.traps.some(t=>t.x===x&&t.y===y)||game.loot.some(l=>l.x===x&&l.y===y))continue;
   if(_m125At(x,y)||m128At(x,y))continue;if((game.fountains||[]).some(q=>q.x===x&&q.y===y)||(game.healFountains||[]).some(q=>q.x===x&&q.y===y))continue;cand.push([x,y]);}}
 if(!cand.length)return;const p=cand[Math.floor(r()*cand.length)],e=mkEnemy(def,p[0],p[1],false),k=e.maxhp/Math.max(1,def.hp);
 e.hp=e.maxhp=Math.max(1,Math.round((def.hp+M129_HP_PER*d)*k));e.scaledAtk=Math.max(1,Math.round((e.scaledAtk||def.atk)*(1+d/M129_ATK_PER)));
 e.talk=0;/* MOB-74: never a talker */e.m129=1;game.enemies.push(e);M129_STATS.plan++;log(_m129Ln("arrive"),"dim");}
function m129Hit(e,how){if(!game)return;if(!game.m129){const k=_m129Key();game.m129={f:k,p:0,n:0,b:k};M129_STATS.enroll++;log(_m129Ln(how==="throw"?"enroll":"enrollHit"),"red");log(_m129Ln("enrollHow"),"gold");}
 else{M129_STATS.again++;if(e&&!e.m129a){e.m129a=1;log(_m129Ln("again"),"dim");}}if(typeof syncUI==="function")syncUI();}
function m129Bill(){const S=game.m129,key=_m129Key();if(!S||S.f===key||S.b===key)return;S.b=key;const fee=(S.n|0)===0?M129_FEE_FIRST:M129_FEE,take=Math.min(Math.max(0,game.gold|0),fee);
 S.n=(S.n|0)+1;M129_STATS.bill++;if(take>0){game.gold-=take;S.p=(S.p|0)+take;M129_STATS.paid+=take;log(S.n===1?_m129Ln("billFirst",{f:take}):_m129Ln("bill",{n:S.n,f:take}),"red");}
 else{M129_STATS.broke++;log(_m129Ln("billBroke",{n:S.n}),"dim");}}
function m129From(v){if(!v||typeof v!=="object"||typeof v.f!=="string")return null;return {f:v.f,p:Math.max(0,v.p|0),n:Math.max(0,v.n|0),b:typeof v.b==="string"?v.b:v.f};}
/* the vendor's cancel: 4 screens; any No (or Esc) keeps the subscription */
function m129AskCancel(){if(!game||!game.m129){if(typeof syncUI==="function")syncUI();return;}const C=M129_CANCEL;
 const keep=function(k){M129_STATS.kept++;log(_m129Ln(k==="pause"?"pause":"kept"),"dim");if(typeof syncUI==="function")syncUI();};
 const step=function(i){if(!game.m129)return;if(i>=C.length){m129Cancel();return;}const c=C[i];openConfirm(c.b,function(){step(i+1);},{title:c.t,yes:c.y,no:c.n,onNo:function(){keep(c.k);}});};
 step(0);}
function m129Cancel(){const S=game.m129;if(!S)return false;game.m129=null;M129_STATS.cancel++;log(_m129Ln("done",{n:S.n|0,p:S.p|0}),"gold");log(_m129Ln("doneTip"),"grn");
 if(typeof saveRun==="function")saveRun();if(typeof shopOpen!=="undefined"&&shopOpen&&typeof buildShop==="function")buildShop();if(typeof syncUI==="function")syncUI();return true;}
/* the Vitality Billboard: which line this floor's billboard would show, or -1 (not this floor, too shallow, or every line seen) */
function m129BbPick(){if(typeof M129_BB_LINES==="undefined"||game.depth<M129_BB_MIN)return -1;const r=mulberry32((((game.seed>>>0)^0x0B1BB0A)+game.depth*49157+(game.ascent?19:0))>>>0);
 if(r()>=M129_BB_RATE)return -1;const sh=game.comedyShown||[],left=[];for(let i=0;i<M129_BB_LINES.length;i++)if(sh.indexOf("vb:"+i)<0)left.push(i);if(!left.length)return -1;
 return left[Math.min(left.length-1,Math.floor(r()*left.length))];}
function m129BbOpen(){const o=game&&game.oddity;if(!o||!o.vb||typeof M129_BB_LINES==="undefined")return false;const L=M129_BB_LINES[o.line];if(!L){game.oddity=null;return false;}
 if(!game.comedyFloors)game.comedyFloors=[];if(!game.comedyShown)game.comedyShown=[];const k=_comedyKey();if(game.comedyFloors.indexOf(k)<0)game.comedyFloors.push(k);
 if(game.comedyShown.indexOf("vb:"+o.line)<0)game.comedyShown.push("vb:"+o.line);mugEv("comedy");/* MOB-116 S27: counts as a comedy break */M129_STATS.bbOpen++;
 addFX({kind:"blast",cells:[{x:o.x,y:o.y}],t:0,life:10,color:"#e8e0c8"});addFX({kind:"ring",cx:o.x,cy:o.y,r:1,t:0,life:12});game.oddity=null;
 if(typeof openMenu==="function")openMenu('<span class="l-gold">'+M129_BB_TITLE+'</span><br>'+L+'<br><span class="dim">'+M129_BB_CRAYON+'</span>',[{label:"Carry on.",fn:function(){}}]);
 m88Star();/* MOB-88 */if(typeof saveRun==="function")saveRun();if(typeof syncUI==="function")syncUI();return true;}
function enemyTurn(){m19Sweep();/* MOB-19 */lkTick();/* MOB-103 */m128Tick();/* MOB-128 */if(mode!==State.PLAY)return;const two=[],ds=m117DadSpd();for(const e of game.enemies){if(e.m117Hold)delete e.m117Hold;const s=m117Spd(e);m157Tick(e);/* MOB-157: the slow counts down once per Dad turn */m164Tick(e);/* MOB-164 */if(s===10&&ds===10)continue;/* MOB-148: a slow or fast Dad changes every creature's pace */let c=(+e.spdC||0)+s*10/ds,n=0;while(c>=10&&n<2){c-=10;n++;}e.spdC=Math.min(c,9.99);if(n===0)e.m117Hold=true;else if(n===2&&!(e.stun>0)&&!(e.root>0))two.push(e);/* a creature stunned or rooted at the start of the turn gets no extra step */}
 _m117Pass();for(const e of game.enemies)if(e.m117Hold)delete e.m117Hold;if(mode!==State.PLAY||!two.length)return;const R=_m86Ring();for(const e of two){_m117Extra(e,R);if(mode!==State.PLAY)return;}}
function _m117Pass(){const _m86=_m86Ring();for(const e of game.enemies){if(e.isDog)continue;if(e.m117Hold){if(e.hp>0){const _dt=dtTickUnit(e,false);if(_dt!=="dead"){if(e.stun>0)e.stun--;else if(e.root>0)e.root--;}}continue;}/* MOB-117: a slow creature's off turn */if(e.hp<=0||!game.enemies.includes(e))continue;{const _dt=dtTickUnit(e,false);if(_dt)continue;}/* MOB-69 */if(m124Turn(e))continue;/* MOB-124 */if(e.mood==="calm"){_m74Wander(e);continue;}/* MOB-74 */if(m92Unit(e))continue;/* MOB-92 */if(e.thm&&thWork(e))continue;/* MOB-142 */
  // Dog Walker: moves and leaves poop bombs
  if(e.def&&e.def.isDogWalker){
    if(e.stun>0){e.stun--;continue;}
    const dist=Math.abs(e.x-game.px)+Math.abs(e.y-game.py);
    if(Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py))===1){/* MOB-65: diagonal too */e.hitDad=true;/* MOB-28 */if(hasStatus("invincible")){continue;}const dmg=m102Brittle(Math.max(1,roll(e.scaledAtk||e.def.atk)-Math.floor(effDef()/2)));/* MOB-102 */game.hp-=dmg;if(typeof sfxOof==="function")sfxOof();log(e.def.name+" hits you for "+dmg+".","red");m153Hurt();/* MOB-153 */if(game.hp<=0&&!m88Brace()/* MOB-88 */){die(e.def.name+", who he insists he was about to defeat",e.isBoss?"boss":"creature");return;}}
    else if(dist<=m144See()/* MOB-144 */&&e.root<=0){
      const ox=e.x,oy=e.y;
      const sx=e.x+Math.sign(game.px-e.x),sy=e.y+Math.sign(game.py-e.y);
      if(canMoveEnemy(e,sx,e.y))e.x=sx;else if(canMoveEnemy(e,e.x,sy))e.y=sy;
      if(e.x!==ox||e.y!==oy){const _dd=doorAt(e.x,e.y);e.justCameThruDoor=!!(_dd&&_dd.open);}
      if((e.x!==ox||e.y!==oy)&&Math.random()<0.25&&!game.traps.some(t=>t.x===ox&&t.y===oy&&!t.sprung)){
        const pd=TRAPS_DEF.find(t=>t.id==="poop_bomb");
        if(pd){game.traps.push({x:ox,y:oy,def:pd,sprung:false,known:false});log("The Dog Walker has left something behind. Watch your step.","dim");}
      }
      e.m123c=1;/* MOB-123 */
    }else if(e.root>0)e.root--;else m123Idle(e);/* MOB-123: the Dog Walker patrols while idle */
    const _pt=game.traps.find(t=>!t.sprung&&t.fromPlayer&&t.x===e.x&&t.y===e.y);if(_pt)springTrapOn(e,_pt);
    continue;
  }
  if(e.stun>0){e.stun--;continue;}if(e.isBoss&&m164Turn(e)){if(mode!==State.PLAY)return;continue;}/* MOB-164 */if(e.isBoss&&m26Turn(e)){if(mode!==State.PLAY)return;continue;}/* MOB-26 */if(e.isBoss&&m91BossTurn(e)){if(mode!==State.PLAY)return;continue;}/* MOB-91 */if(m19Turn(e)){if(mode!==State.PLAY)return;if(e.root>0)e.root--;e.m123c=1;/* MOB-123 */continue;}/* MOB-19 */if(e.isBoss&&m156Turn(e))continue;/* MOB-156 */const dist=Math.abs(e.x-game.px)+Math.abs(e.y-game.py);
  if(Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py))===1){/* MOB-65: any of the 8 tiles around Dad */e.hitDad=true;/* MOB-28 */if(hasStatus("invincible")){log(e.def.name+" cannot touch you. Maximum Dad Relief is in effect.","gold");continue;}if(e.blind>0){e.blind--;if(Math.random()<0.6){log(e.def.name+" swings wildly and misses.","dim");continue;}}const _ct=dtCreatureType(e);/* MOB-69: psychic hits ignore armor DEF */const dmg=m102Brittle(Math.max(1,roll(e.scaledAtk||e.def.atk)-Math.floor((_ct==="psychic"?Math.max(0,effDef()-gearSum("def")):effDef())/2)));/* MOB-102 */game.hp-=dmg;if(typeof sfxOof==="function")sfxOof();log(e.def.name+" hits you for "+dmg+"."+(_ct==="psychic"?" It went straight past the armor and into the feelings.":""),"red");if(_ct!=="psychic")m153Hurt();/* MOB-153 */if(game.hp<=0&&!m88Brace()/* MOB-88 */){die(e.def.name+", who he insists he was about to defeat",e.isBoss?"boss":"creature");return;}if(_ct&&Math.random()<DT_PROC_CREATURE){dtApplyDad(_ct,e.def.name);if(mode!==State.PLAY)return;}blindOnHitCheck(e);m148Hit(e);/* MOB-148 */m19After(e);/* MOB-19 */}
  else if(m162Try(e)){if(mode!==State.PLAY)return;}/* MOB-162: beside the companion, not Dad: it swings at the companion */
  else if((dist<=m144See()/* MOB-144 */||e.mood==="upset"/* MOB-74 */||hasStatus("binder")/* MOB-119 */)&&e.root<=0){const _ox=e.x,_oy=e.y;if(!_m86Step(e,_m86)/* MOB-86 */){const sx=e.x+Math.sign(game.px-e.x),sy=e.y+Math.sign(game.py-e.y);if(canMoveEnemy(e,sx,e.y))e.x=sx;else if(canMoveEnemy(e,e.x,sy))e.y=sy;else _m122OpenDoor(e,sx,sy);/* MOB-122 */}if(e.x!==_ox||e.y!==_oy){const _dd=doorAt(e.x,e.y);e.justCameThruDoor=!!(_dd&&_dd.open);}e.m123c=1;/* MOB-123: chasing */}else if(e.root>0)e.root--;else if(!m144Go(e))m123Idle(e);/* MOB-123: idle roaming; MOB-144: unless it is going to see about a noise */
  const _pt=game.traps.find(t=>!t.sprung&&t.fromPlayer&&t.x===e.x&&t.y===e.y);if(_pt)springTrapOn(e,_pt);else m144Trap(e);/* MOB-144 */}}
/* ===== BFS click-to-move pathfinding ===== */
/* MOB-02: a door does not swing shut on a creature, a companion, a vendor or an item lying in the doorway. */
function _doorOccupied(d){return game.enemies.some(e=>e.x===d.x&&e.y===d.y)||game.loot.some(l=>l.x===d.x&&l.y===d.y)||!!(game.ally&&game.ally.x===d.x&&game.ally.y===d.y)||!!(game.vendor&&game.vendor.x===d.x&&game.vendor.y===d.y);}
/* MOB-17: auto-walk routes around known, unsprung traps (the tapped tile itself is allowed); if that leaves no route, the old path is used. */
function _knownTrapAt(x,y){return game.traps.some(t=>t.known&&!t.sprung&&t.x===x&&t.y===y);}
/* MOB-67: doorsOk lets auto-travel route through closed, unlocked doors (continueClickPath opens them on the way). */
function bfsPath(x0,y0,x1,y1,doorsOk){if(game.traps&&game.traps.some(t=>t.known&&!t.sprung)){const p=_bfsPath(x0,y0,x1,y1,true,doorsOk);if(p)return p;}return _bfsPath(x0,y0,x1,y1,false,doorsOk);}
function _bfsPath(x0,y0,x1,y1,avoid,doorsOk){
 if(x0===x1&&y0===y1)return [];
 const dist=[];for(let y=0;y<MAP_H;y++)dist.push(new Array(MAP_W).fill(-1));
 dist[y0][x0]=0;const q=[[x0,y0]];
 while(q.length){const[cx,cy]=q.shift();if(cx===x1&&cy===y1)break;
  for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=cx+dx,ny=cy+dy;
   if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H||dist[ny][nx]>=0)continue;
   if(game.floor.grid[ny][nx]===1)continue;
   const d=doorAt(nx,ny);if(d&&!d.open&&!(doorsOk&&!d.locked))continue;/* MOB-28: a companion may route through closed, unlocked doors */
   if(avoid&&!(nx===x1&&ny===y1)&&_knownTrapAt(nx,ny))continue;
   if(!(nx===x1&&ny===y1)&&_m125At(nx,ny))continue;/* MOB-125: paths go around a strange object */if(!(nx===x1&&ny===y1)&&m128At(nx,ny))continue;/* MOB-128 */if(!(nx===x1&&ny===y1)&&m26At(nx,ny))continue;/* MOB-26: paths go around a box */if(!(nx===x1&&ny===y1)&&m27At(nx,ny))continue;/* MOB-27: and around puzzle boxes and the keeper */
   dist[ny][nx]=dist[cy][cx]+1;q.push([nx,ny]);}}
 if(dist[y1][x1]<0)return null;
 const path=[];let cx=x1,cy=y1;
 while(cx!==x0||cy!==y0){for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=cx+dx,ny=cy+dy;
  if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H)continue;
  if(dist[ny][nx]===dist[cy][cx]-1){path.unshift([cx-nx,cy-ny]);cx=nx;cy=ny;break;}}}
 return path;}
/* MOB-01: shortest path to a floor tile orthogonally next to closed door d (null if none reachable). */
function pathToDoor(d){let best=null;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=d.x+dx,ny=d.y+dy;if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H||game.floor.grid[ny][nx]===1)continue;const od=doorAt(nx,ny);if(od&&!od.open)continue;const p=bfsPath(game.px,game.py,nx,ny,true);if(p&&(!best||p.length<best.length))best=p;}return best;}
/* MOB-05: shortest path to an open tile next to wall (wx,wy), any of its 8 neighbors (null if none reachable). */
function pathToWall(wx,wy){let best=null;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]]){const nx=wx+dx,ny=wy+dy;if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H||game.floor.grid[ny][nx]===1)continue;const od=doorAt(nx,ny);if(od&&!od.open)continue;const p=bfsPath(game.px,game.py,nx,ny,true);if(p&&p.length&&(!best||p.length<best.length))best=p;}return best;}
/* MOB-01: the walk ended without a halt next to the tapped door: offer the door menu. */
function _doorArrive(){const cd=game.clickDoor;game.clickDoor=null;if(!cd||mode!==State.PLAY||pendingConfirm||pendingMenu)return;if(cd.th){const p=thAt(cd.x,cd.y);if(p&&game.py===p.y+1&&Math.abs(game.px-p.x)<=1)thBump(p);return;}/* MOB-142 */const d=doorAt(cd.x,cd.y);if(!d||d.open)return;if(Math.abs(d.x-game.px)+Math.abs(d.y-game.py)!==1)return;openDoorMenu(d);}
function continueClickPath(){
 if(!game||!game.clickPath||!game.clickPath.length)return;
 if(mode!==State.PLAY||pendingConfirm||pendingMenu)return;
 if(ovInv||ovDad||ovBest||ovInstr||aiming||placing||shopOpen)return;
 const[dx,dy]=game.clickPath[0];
 const lastHp=game.hp;
 const badBefore=badStatusCount();
 const _inView=e=>!!(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x]);const seenBefore=game.enemies.filter(_inView);
 const _ad=doorAt(game.px+dx,game.py+dy);/* MOB-67: a closed, unlocked door on the route is opened (1 turn, as by hand) and the walk goes on */
 if(_ad&&!_ad.open&&!_ad.locked&&Math.abs(dx)+Math.abs(dy)===1){if(napBlocked())return;doorOpen(_ad,"You open the door without breaking stride. Mostly. (1 turn)");}
 else{if(game.clickPath.length>1&&m26At(game.px+dx,game.py+dy)&&typeof M26_BOX!=="undefined"){log(M26_BOX.haltLn,"dim");game.clickPath=[];game.clickDoor=null;return;}/* MOB-26: a box landed on the route (a tapped box is the last step, so it gets hit) */if(game.clickPath.length>1&&m27At(game.px+dx,game.py+dy)&&typeof M27_TXT!=="undefined"){log(M27_TXT.halt,"dim");game.clickPath=[];game.clickDoor=null;return;}/* MOB-27: a pushed box on the route (a tapped box or keeper is the last step) */game.clickPath.shift();tryMove(dx,dy);}
 // M7: auto-travel also halts when an enemy that was not visible before this step comes into view.
 if(game&&game.clickPath&&game.clickPath.length&&mode===State.PLAY&&game.hp>=lastHp&&badStatusCount()<=badBefore&&game.enemies.some(e=>_inView(e)&&!seenBefore.includes(e))){log("Auto-travel halted. Something has entered the field of view. He stops, squints, and assumes a ready stance.","dim");game.clickPath=[];game.clickDoor=null;return;}
 // Auto-travel halts the moment anything goes wrong: HP loss OR any new negative status
 // (traps, thirst, the knee, the back, blindness — the universe's full catalogue of interruptions).
 if(game&&(game.hp<lastHp||badStatusCount()>badBefore)){if(game.clickPath.length)log("Auto-travel halted. Something went wrong, as it does. He proceeds on foot, alert and mildly betrayed.","dim");game.clickPath=[];game.clickDoor=null;}
 if(game&&game.clickDoor&&!game.clickPath.length&&mode===State.PLAY)_doorArrive();}
function badStatusCount(){if(!game||!game.statuses)return 0;let n=0;for(const id in game.statuses){if(game.statuses[id]&&STATUSES[id]&&STATUSES[id].bad)n++;}return n;}
/* ===== movement ===== */
function napBlocked(){if(hasStatus("backlock")){log("Your back has locked up. You cannot move. You wait for it to pass, as you always do.","dim");endTurn();return true;}if(hasStatus("nap")){log("You are one with the recliner. Cannot act.","dim");endTurn();return true;}if(hasStatus("coma")&&Math.random()<0.5){log("Free samples cloud your mind. Turn lost.","dim");endTurn();return true;}if(dtDadBlocked())return true;/* MOB-69 */return false;}
/* ===== inherent Dad-body pain: knee (on movement) + back (on bending to pick up) ===== */
function hasKneeRelief(){return eqList().some(g=>g&&g.kneeRelief);}
/* MOB-115: The Golden Orthopedic Insoles (backRelief): the back never goes out on a pickup and the knee-crack Dad Noise is silent. Both dice are still rolled, so seeded/Daily runs keep the same random sequence. */
function hasBackRelief(){return eqList().some(g=>g&&g.backRelief);}
// Pain odds grow PER FLOOR ONLY. Deeper into the suburbs, the body deteriorates further.
// No per-step escalation, no reset on each twinge — the floor sets the toll. Meds (line ~162) can still buy relief for the current floor.
function painChanceForFloor(depth){return Math.min(0.95,0.05+0.012*((depth||1)-1));}
function updatePainChances(){const c=painChanceForFloor(game.depth);game.kneeChance=c;game.backChance=c;}
var KNEE_BUCKLE_GAP=20;
function kneePainTick(){
 if(hasKneeRelief())return; // Knee Sleeves spare the knees their cracks and their toll
 if(Math.random()<0.10&&!hasBackRelief()){log("*knee crack* (Dad Noise)"+m144Say(m144Noise(game.px,game.py,"knee"))/* MOB-124, MOB-144 */,"dim");if(typeof sfxKneeCrack==="function")sfxKneeCrack();}
 // MOB-33: at most one buckle per KNEE_BUCKLE_GAP turns unless The Knee status is active. The roll is always made so seeded/Daily floors keep the same random sequence; _kneeLast is not saved (Continue resets it).
 if(Math.random()<(game.kneeChance||0.05)*(m102Gp()?2:1)/* MOB-102 That Hip */*m88Pain("knee")/* MOB-88 */&&(hasStatus("knee")||!(game._kneeLast>=0)||game.turn-game._kneeLast>=KNEE_BUCKLE_GAP)){game._kneeLast=game.turn;game.hp=Math.max(0,game.hp-1);log("The knee buckles. -1 HP. It comes when it comes.","red");m141Knee();/* MOB-141 */mugEv("knee");/* MOB-121 G12 */if(game.hp<=0){die("a knee that finally filed for early retirement, mid-step, on a floor that did nothing to deserve the blame","knee");return;}}}
function backPainTick(){
 if(Math.random()<(game.backChance||0.05)*m88Pain("back")/* MOB-88 */&&!hasBackRelief()){game.hp=Math.max(0,game.hp-1);log("Your back goes out as you straighten up. -1 HP. Of course it's now.","red");if(game.hp<=0){die("a back that gave out while bending down to pick up something that, in hindsight, was not worth it","back");return;}
  if(Math.random()<0.10){applyStatus("backlock",3);log("It SEIZES. You are paralyzed for 3 turns. You do not call for help. A man does not.","red");}}}
function waitTurn(){if(mode!==State.PLAY||pendingConfirm)return;if(game.statuses.zap){dtDadBlocked();return;}/* MOB-69 */log("You wait. The dread accumulates.","dim");endTurn();}
// Pick up a specific loot-array entry by index. Split out of tryMove so a tile piled with
// multiple items can offer a choice menu instead of silently grabbing whatever is first in the array.
function pickupLootAt(idx){const l=game.loot[idx];if(!l)return;if(l.item.kind==="note"){game.loot.splice(idx,1);readFridgeNote(l.item);if(typeof sfxPickup==="function")sfxPickup();syncUI();return;}/* M16 */if(l.item.kind==="gold"){game.gold+=l.item.amount;game.moolahEarned=(game.moolahEarned||0)+l.item.amount;log("Picked up "+l.item.amount+" moolah.","gold");game.loot.splice(idx,1);syncUI();return;}openConfirm("Pick up "+itemNameSlot(l.item)+"?",()=>{if(addItem(l.item)){log("Picked up "+itemNameSlot(l.item)+".","grn");garBins(l.item);/* MOB-140 */if(typeof sfxPickup==="function")sfxPickup();game.itemsFound=(game.itemsFound||0)+1;m141Pick();/* MOB-141 */mugEv("pick",l.item);tryCompleteFetchQuest(l.item);game.loot.splice(idx,1);backPainTick();}syncUI();});}
function tryMove(dx,dy){if(mode!==State.PLAY||pendingConfirm)return;game.m144s=0;/* MOB-144 */if(napBlocked())return;if(hasStatus("drunk")&&Math.random()<0.30){const rd=[[0,-1],[0,1],[-1,0],[1,0]][Math.floor(Math.random()*4)];dx=rd[0];dy=rd[1];log("Your feet navigate independently.","red");}clearScanMessages();if(!dx&&!dy)m164Wait();/* MOB-164 */const nx=game.px+dx,ny=game.py+dy;if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H)return;if(game.floor.grid[ny][nx]===1){if(m164Cord(nx,ny))return;/* MOB-164 */const _tp=dy===-1?thAt(nx,ny):null;if(_tp)thBump(_tp);return;}/* MOB-142: a thermostat on the wall */
 const d=doorAt(nx,ny);if(d&&!d.open){openDoorMenu(d);return;}
 if(game.vendor&&game.vendor.x===nx&&game.vendor.y===ny){/* MOB-53: ask first */if(typeof m150Talk==="function")m150Talk(game.vendor,true);/* MOB-150 */openConfirm("Trade with your neighbor?",()=>{openShop();},{title:game.vendor.def.name,yes:"Yes",no:"No"});return;}
 const fn=game.fountains&&game.fountains.find(f=>f.x===nx&&f.y===ny);if(fn){/* MOB-25: ask before drinking; an empty fountain just says so */if(fn.charges>0)openConfirm("Drink from the water fountain? It has "+fn.charges+" sip"+(fn.charges===1?"":"s")+" left. It has waited years for someone to ask.",()=>{useFountain(fn);syncUI();},{yes:"Drink",no:"Not now"});else useFountain(fn);return;}
 const hf=game.healFountains&&game.healFountains.find(f=>f.x===nx&&f.y===ny);if(hf){useHealFountain(hf);return;}
 if(m128At(nx,ny)){m128Bump(nx,ny);return;}/* MOB-128: walking into the booth, the sign or the kiosk (no turn) */
 if(_m125At(nx,ny)){_m125Bump();return;}/* MOB-125: walking into a strange object (no turn) */
 const e=game.enemies.find(e=>e.x===nx&&e.y===ny);if(e){if(e.isDog){dogEncounter(e);return;}if(attack(e))return;endTurn();return;}
 {const _b=m26At(nx,ny);if(_b){if(m26Hit(_b))return;endTurn();return;}}/* MOB-26: walking into a box hits it */
 if(m27Bump(nx,ny,dx,dy))return;/* MOB-27: walking into a puzzle box pushes it; into the keeper, he asks */
 // Reach weapon: check enemies further in the pressed direction
 {const wr=weaponReach();if(wr>1){
  for(let r=2;r<=wr;r++){
   const rx=game.px+dx*r,ry=game.py+dy*r;
   if(rx<0||ry<0||rx>=MAP_W||ry>=MAP_H)break;
   if(game.floor.grid[ry][rx]===1)break;
   if(r>2){const mx=game.px+dx*(r-1),my=game.py+dy*(r-1);
    if(game.floor.grid[my][mx]===1)break;
    const md=doorAt(mx,my);if(md&&!md.open)break;
    if(game.enemies.some(z=>z.x===mx&&z.y===my))break;if(m26At(mx,my))break;/* MOB-26 */if(m27At(mx,my))break;/* MOB-27 */}
   const re=game.enemies.find(z=>z.x===rx&&z.y===ry);
   if(re){if(re.isDog){dogEncounter(re);return;}
    const wn=game.equip&&game.equip.weapon?game.equip.weapon.name:"Your weapon";
    log(wn+" strikes at range "+r+"!","gold");
    if(attack(re))return;endTurn();return;}
  }
 }}
 // Check for unrecruited ally
 if(game.ally&&!game.ally.following&&game.ally.x===nx&&game.ally.y===ny){allyEncounter();return;}
 if(hasStatus("frozensolid")){/* MOB-69 */game.clickPath=[];game.clickDoor=null;const _ft=game.statuses.frozensolid.turns;log("Dad is Frozen Solid ("+_ft+" turn"+(_ft===1?"":"s")+" left). The feet are a sculpture now. Swinging is still allowed.","blu");endTurn();return;}
 if(hasStatus("rooted")){/* MOB-70: Frozen (Update Installing) holds Dad in place; attacks above still work */game.clickPath=[];game.clickDoor=null;const _rt=game.statuses.rooted.turns;log("Dad is Frozen. The update is still installing"+(_rt>0?" ("+_rt+" turn"+(_rt===1?"":"s")+" left)":"")+". The feet do not respond. There is no skip button. There is never a skip button.","dim");endTurn();return;}
 if(tryFumble("your footing"))return;
 m149Swap(nx,ny);/* MOB-149: Dad and his companion trade places (BUG-050) */
 game.px=nx;game.py=ny;if(game.sneak&&(dx||dy)){game.m144s=1;M144_STATS.sneak++;}/* MOB-144: a sneaking step costs 2 turns (endTurn) */kneePainTick();if(game.hp<=0)return;
 if(game.floor.grid[ny][nx]===2){applyStatus("soaked",3);log("You wade into the water. Socks: ruined.","blu");}
 const lMatches=[];for(let _i=0;_i<game.loot.length;_i++)if(game.loot[_i].x===nx&&game.loot[_i].y===ny)lMatches.push(_i);
 if(lMatches.length>1){openMenu("Several things are piled here. Grab which one?",lMatches.map(_i=>({label:itemNameSlot(game.loot[_i].item)+(game.loot[_i].item.kind==="gold"?" ("+game.loot[_i].item.amount+"g)":""),fn:function(){pickupLootAt(_i);}})));}
 else if(lMatches.length===1)pickupLootAt(lMatches[0]);
 else lawnStep(nx,ny);/* MOB-138 */
 // Traps ALWAYS trigger when stepped on — visible or not — unless the Light Step talent spares you.
 const ti=game.traps.findIndex(t=>t.x===nx&&t.y===ny&&!t.sprung);if(ti>=0){const t=game.traps[ti];if(game.lightStep)log("You step clean over the "+t.def.name+" without breaking stride. Light Step earns its keep.","dim");else{if(t.known)mugEv("trapSeen");springTrap(t);}}
 const _stairsAsk=()=>{if(nx===game.stairs.x&&ny===game.stairs.y){const _bb=bossBarsStairs();/* MOB-50 */if(_bb)log("The stairs down will not budge while "+_bb.def.name+" still stands. Some doors only open after a hard conversation.","red");else openConfirm("Descend to Floor "+(game.depth+1)+"?"+thStairs()/* MOB-142 */,doDescend);}if(game.stairsUp&&nx===game.stairsUp.x&&ny===game.stairsUp.y)openConfirm(game.ascent&&game.depth===1?"Push open the basement door and carry the Remote home?":"Ascend to Floor "+(game.depth-1)+"?"+thStairs()/* MOB-142 */,doAscend);};
 /* MOB-56: something lying on the stairs is offered first; the stairs question follows once that is answered (ui.js _m56Then) */
 if(onStairs(nx,ny)&&(pendingConfirm||pendingMenu))(pendingConfirm||pendingMenu).then=_stairsAsk;else _stairsAsk();
 computeVis();studfindCheck();if(game.m91Area){game.m91Area=0;log("While you were in the area, you looked at a rack of things you did not need. That cost a turn.","dim");endTurn();if(mode!==State.PLAY)return;}/* MOB-91 */endTurn();}
/* ===== studfinder passive detection ===== */
function studfindCheck(){
 if(!game||!game.equip)return;
 const hasSF=SLOTS.some(s=>{const g=game.equip[s];return g&&(g.id==="studfinder_charm"||g.id==="studfinder");});
 if(!hasSF)return;
 const R=7;let found=false;
 for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){
  if(dx*dx+dy*dy>R*R)continue;
  const x=game.px+dx,y=game.py+dy;if(x<0||y<0||x>=MAP_W||y>=MAP_H)continue;
  const t=game.traps.find(t=>t.x===x&&t.y===y&&!t.sprung&&!t.known);if(t){found=true;break;}
  if(game.secrets&&game.secrets.some(s=>s.x===x&&s.y===y)){found=true;break;}}
 if(found&&game.turn-(game.sfLastTurn||-20)>=8){game.sfLastTurn=game.turn;log("The Studfinder of Prophecy hums. Something concealed is nearby — structural or otherwise.","gold");}}
function closeDoor(d){d.open=false;log("You push the door shut. It creaks with quiet indignation. (1 turn)","dim");computeVis();endTurn();}
function endTurn(){if(game.m144s){game.m144s=0;if(mode===State.PLAY)m144Extra();if(mode!==State.PLAY){syncUI();return;}}/* MOB-144: the first of a sneaking step's two turns */m89Sweep();/* MOB-89 */returnTick();/* MOB-40 */huntQuestSweep();/* MOB-58 */keyHolderSweep();/* MOB-22 */game.turn++;mugEv("turn");/* MOB-110 */m141Tick();/* MOB-141 */if((game.kickCd||0)>0){game.kickCd--;if(game.kickCd===0&&game.cls&&game.cls.id==="gym")log("Your legs report back for duty. Kick it down is ready again.","grn");}/* MOB-94 */{const _m124z=hasStatus("nap");tickStatuses();if(_m124z&&!hasStatus("nap")&&mode===State.PLAY&&game.hp>0)m124NapEnd();/* MOB-124 */}survivalTick();_m82ZoneTick();/* MOB-82 popcorn */if(mode===State.PLAY)m92Tick();/* MOB-92 */if(mode===State.PLAY)enemyTurn();if(mode===State.PLAY)allyTurn();m89Sweep();/* MOB-89 */if(mode===State.PLAY)m91HeldSweep();if(mode===State.PLAY)m126Sweep();/* MOB-126 *//* MOB-91 */if(mode===State.PLAY)m119HardwareSweep();/* MOB-119 */if(mode===State.PLAY){let doorsChanged=false;for(const d of game.doors){if(d.open){const onDoor=(game.px===d.x&&game.py===d.y)||(game.ally&&game.ally.following&&game.ally.x===d.x&&game.ally.y===d.y);if(onDoor){d.playerWasOn=true;}else if(_doorOccupied(d)){/* MOB-02: something is standing (or lying) in the doorway; the door waits */}else{const turnsSinceOpen=game.turn-(d.openTurn||game.turn);if(d.playerWasOn||turnsSinceOpen>=3){d.open=false;d.playerWasOn=false;doorsChanged=true;}}}}if(doorsChanged)computeVis();}if(mode===State.PLAY)keyHolderSweep();/* MOB-22: a holder felled by the companion, a trap or the dog drops the key the same turn */if(mode===State.PLAY)hoaFinaleTick();if(mode===State.PLAY)saveRun();if(mode===State.PLAY&&game.clickPath&&game.clickPath.length)setTimeout(continueClickPath,120);if(mode===State.PLAY&&m74Tick())saveRun();/* MOB-74 */if(mode===State.PLAY&&m128AskTick())saveRun();/* MOB-128 */if(mode===State.PLAY&&comedyTick())saveRun();/* MOB-30 */if(mode===State.PLAY&&m127Tick())saveRun();/* MOB-127 */if(mode===State.PLAY&&thIntro())saveRun();/* MOB-142 */if(mode===State.PLAY)m99SightTick();/* MOB-99 */if(mode===State.PLAY)m88Tick();/* MOB-88 */syncUI();}
/* ===== throwing (+ trap disarm, persistent landing) ===== */
/* MOB-11: STR sets how far Dad can throw (2 + STR/2 tiles), capped by the item's own range (default 8).
   throwLine(): the tiles a throw passes over toward a target tile (or a straight direction), cut at that range;
   over=true when the chosen tile is beyond it. Geometry only: walls, doors and enemies stop the throw in doThrow / the aim preview. */
var THROW_OVERREACH=["Your arm files a formal objection. The {item} lands {n} tiles away, which is where it was always going to land.","You throw like it is still senior year. Your shoulder reminds you it is not. The {item} drops after {n} tiles.","Somewhere, your old gym teacher sighs. The {item} makes it {n} tiles.","You put your whole back into it. Your back would like that noted. {n} tiles, and not one more.","The {item} travels {n} tiles, then gives up, much like that gym membership.","Ambition: the far wall. Reality: {n} tiles. The gap between them is called middle age.","You wind up like a pro. The {item} lands like a dad. {n} tiles.","A noise escapes you that is not quite a grunt. The {item} covers {n} tiles. Respectable. Technically."];
function throwArm(){return 2+Math.floor(Math.max(0,(game.str||0)+(hasStatus("vigor")?2:0)/* MOB-127 */)/2);}
function throwRange(it){const ir=(it&&it.throw&&it.throw.range)||8;return Math.max(1,Math.min(ir,throwArm()));}
function throwLine(it,dx,dy,tx,ty){const rg=throwRange(it);let ddx=dx*rg,ddy=dy*rg;if(tx!==undefined&&ty!==undefined&&tx!==null&&ty!==null&&(tx!==game.px||ty!==game.py)){ddx=tx-game.px;ddy=ty-game.py;}
 const n=Math.max(Math.abs(ddx),Math.abs(ddy));if(n===0)return {cells:[],over:false,range:rg};const steps=Math.min(n,rg),cells=[];
 for(let i=1;i<=steps;i++)cells.push({x:game.px+Math.round(ddx*i/n),y:game.py+Math.round(ddy*i/n)});return {cells:cells,over:n>rg,range:rg};}
function startThrow(e){if(m91StopWork())return;/* MOB-91 */if(!e.it.throw){log(e.it.name+" isn't meant for throwing.","dim");return;}throwRef=e;aiming=true;closeOverlays();log("Throw "+e.it.name+" — up to "+throwRange(e.it)+" tiles. Pick a target."+(e.it.throw.boom==="area"?" The blast is "+(2*(e.it.throw.r||1)+1)+"x"+(2*(e.it.throw.r||1)+1)+" and does not check who is standing in it.":""),"blu");}
/* ===== MOB-82 Run A (2026-11-30): explosives =====
   Items with throw.boom go off where they land and are always used up. push: the creature hit takes the damage and is shoved
   straight away from Dad (throw.push tiles; bosses 1 at most); a wall or closed door stops it for +2 ("meets the drywall"), another
   creature stops it for 2 to both. single: only the creature hit (throw.skip = it loses that many turns; throw.veer = chance the
   aim slides one tile sideways). area: everything inside the (2r+1)x(2r+1) square takes the damage, Dad and the companion included
   (companion half); throw.pushOut shoves everything in it one tile out from the middle; throw.linger = a popping area that hits
   everything in it at the end of each turn for that many turns (game.m82Zones, kept for the current floor only, not saved).
   The family dog is never hurt. Uses Math.random only where doThrow already does (throws are player actions, not floor generation). */
function _m82Sign(n){return n>0?1:n<0?-1:0;}
var _m82PoolCache={};
function m82Found(o,depth){const f=o.found;if(!f)return true;if(f.min&&depth<f.min)return false;if(f.bands&&!f.bands.some(b=>depth>=b[0]&&depth<=b[1]))return false;return true;}
function m82ObjPool(depth){const k=depth|0;const c=_m82PoolCache[k];if(c&&c.n===OBJECTS.length)return c.L;const L=OBJECTS.filter(o=>m82Found(o,k));_m82PoolCache[k]={n:OBJECTS.length,L:L.length?L:OBJECTS};return _m82PoolCache[k].L;}
function m82KindLabel(it){const T=it&&it.throw;if(!T||!T.boom)return "";if(T.boom==="noise")return "noisemaker, wakes and draws creatures within "+M144_TUNE.horn+" tiles";/* MOB-144 */if(T.boom==="push")return "knockback "+(T.push||1);if(T.boom==="single")return "single target";const n=2*(T.r||1)+1;return "area "+n+"x"+n+", hits Dad too";}
function _m82Line(it,dx,dy,tx,ty,veer){const tl=throwLine(it,dx,dy,tx,ty);if(!veer||!tl.cells.length)return tl;const end=tl.cells[tl.cells.length-1];
 const vx=end.x-_m82Sign(end.y-game.py)*veer,vy=end.y+_m82Sign(end.x-game.px)*veer;if(vx===game.px&&vy===game.py)return tl;const t2=throwLine(it,0,0,vx,vy);return t2.cells.length?t2:tl;}
function _m82Path(tl){const path=[];let hitE=null;for(const c of tl.cells){const x=c.x,y=c.y;if(x<0||y<0||x>=MAP_W||y>=MAP_H||game.floor.grid[y][x]===1)break;const dr=doorAt(x,y);if(dr&&!dr.open)break;path.push({x:x,y:y});const en=game.enemies.find(e=>e.x===x&&e.y===y);if(en){hitE=en;break;}}return {path:path,hitE:hitE};}
function _m82Cells(cx,cy,r){const L=[];for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){if(x<0||y<0||x>=MAP_W||y>=MAP_H||game.floor.grid[y][x]===1)continue;L.push({x:x,y:y});}return L;}
function _m82In(L,x,y){return L.some(c=>c.x===x&&c.y===y);}
/* damage a creature; true if that finished it (kill credit as for any thrown object) */
function _m82Hurt(e,dmg,src){if(!game.enemies.includes(e))return true;dmg=m164Dmg(e,dmg);/* MOB-164 */e.hp-=dmg;e.shownHP=true;
 if(e.hp<=0){game.kills=(game.kills||0)+1;m141Kill(e);/* MOB-141 */const _g=e.def.gold||0;game.gold+=_g;game.moolahEarned=(game.moolahEarned||0)+_g;log(e.def.name+" is removed from the situation by "+src+". +"+e.def.xp+" XP"+(_g>0?", +"+_g+" moolah":""),"gold");gainXP(e.def.xp);m99Drop(e);/* MOB-99 */game.enemies=game.enemies.filter(z=>z!==e);return true;}return false;}
function _m82Push(e,sx,sy,n){if(!sx&&!sy)return;if(e.isBoss)n=Math.min(n,1);const x0=e.x,y0=e.y;
 for(let i=0;i<n;i++){const nx=e.x+sx,ny=e.y+sy;const dr=(nx>=0&&ny>=0&&nx<MAP_W&&ny<MAP_H)?doorAt(nx,ny):null;
  if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H||game.floor.grid[ny][nx]===1||(dr&&!dr.open)){log(e.def.name+" meets the drywall. +2 dmg.","gold");if(_m82Hurt(e,2,"the drywall"))return;break;}
  const o=game.enemies.find(z=>z!==e&&z.x===nx&&z.y===ny);
  if(o){log(e.def.name+" is introduced to "+o.def.name+" at speed. 2 dmg each.","gold");const d1=_m82Hurt(e,2,"a colleague");if(!o.isDog)_m82Hurt(o,2,"a colleague");if(d1)return;break;}
  if(!canMoveEnemy(e,nx,ny))break;e.x=nx;e.y=ny;}
 if(e.x!==x0||e.y!==y0)addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:8,color:"#b89a6a"});}
/* everything standing in L takes dmg (+status); the companion takes half; returns false if Dad died */
function _m82AreaHit(L,dmg,status,nm){
 for(const e of game.enemies.slice()){if(!_m82In(L,e.x,e.y)||!game.enemies.includes(e))continue;if(e.isDog){log("The family dog is somehow fine. The family dog is always somehow fine.","dim");continue;}discover(e.def,game.depth);if(!_m82Hurt(e,dmg,nm)&&status)applyTo(e,status);}
 const A=game.ally;if(A&&A.following&&A.hp>0&&_m82In(L,A.x,A.y)){const def=(typeof ALLIES!=="undefined")?ALLIES.find(a=>a.id===A.defId):null;const ad=Math.max(1,Math.floor(dmg/2));A.hp-=ad;mugEv("allyBlast");/* MOB-116 S10 */log((def?def.name:"Your companion")+" was standing in it. -"+ad+" HP. They will mention this.","red");if(A.hp<=0){if(def)allyFall(def);}else if(status&&def&&DMG_TYPES[status])dtApplyUnit(A,status,{ally:true,def:def});}
 if(_m82In(L,game.px,game.py)){if(hasStatus("invincible")){log("You are standing in it. Nothing happens to you. You will never be able to explain this.","dim");}
  else{game.hp-=dmg;log("You were standing in it. You knew you were standing in it. -"+dmg+" HP.","red");if(game.hp<=0){die("his own "+nm+", thrown with confidence and caught, with equal confidence, by himself","boom");return false;}if(status&&DMG_TYPES[status])dtApplyDad(status,"your own "+nm);}}
 return true;}
function _m82PushOut(L,c){for(const e of game.enemies){if(e.isDog||!_m82In(L,e.x,e.y))continue;const nx=e.x+_m82Sign(e.x-c.x),ny=e.y+_m82Sign(e.y-c.y);if((nx!==e.x||ny!==e.y)&&canMoveEnemy(e,nx,ny)){e.x=nx;e.y=ny;}}
 if(_m82In(L,game.px,game.py)){const nx=game.px+_m82Sign(game.px-c.x),ny=game.py+_m82Sign(game.py-c.y);if((nx!==game.px||ny!==game.py)&&canStep(nx,ny)&&!(game.ally&&game.ally.following&&game.ally.x===nx&&game.ally.y===ny)){game.px=nx;game.py=ny;log("The blast relocates you one tile. You meant to do that.","dim");computeVis();}}}
function _m82Throw(it,dx,dy,tx,ty){const T=it.throw,nm=itemDisplayName(it);const veer=(T.veer&&Math.random()<T.veer)?(Math.random()<0.5?-1:1):0;
 const P=_m82Path(_m82Line(it,dx,dy,tx,ty,veer)),path=P.path;
 addFX({kind:"proj",cells:path.slice(),i:0,life:path.length*2+2,spr:(typeof itemIconSprite==="function"?itemIconSprite(it):lootSprite(it))});
 if(veer)log("The "+nm+" veers. Mostly away.","blu");
 const c=P.hitE?{x:P.hitE.x,y:P.hitE.y}:(path.length?path[path.length-1]:{x:game.px,y:game.py});
 if(T.boom==="area"){const r=T.r||1,L=_m82Cells(c.x,c.y,r);
  addFX({kind:"blast",cells:L,t:0,life:14,color:"#f0a040"});addFX({kind:"ring",cx:c.x,cy:c.y,r:r+0.5,t:0,life:16,big:r>=2});
  if(!path.length)log("The "+nm+" meets the wall at point-blank range. He has made a decision, and it was this one.","red");
  if(T.linger){if(!game.m82Zones)game.m82Zones=[];game.m82Zones.push({x:c.x,y:c.y,r:r,t:T.linger,dmg:T.dmg,depth:game.depth,name:nm});log("The "+nm+" begins to pop. It will keep popping for "+T.linger+" turns. Everyone in the area receives some.","gold");}
  else{log("The "+nm+" goes off. The neighbors will be discussing this.","gold");if(_m82AreaHit(L,T.dmg,T.status||null,nm)&&T.pushOut)_m82PushOut(L,c);}}
 else if(P.hitE&&P.hitE.isDog){log("The "+nm+" goes off right next to the family dog. The family dog is somehow fine. The family dog is always somehow fine.","dim");}
 else if(P.hitE){const e=P.hitE;discover(e.def,game.depth);
  addFX({kind:"blast",cells:[c],t:0,life:10,color:T.boom==="push"?"#f0a040":"#ffffff"});addFX({kind:"bang",x:c.x,y:c.y,t:0,life:20,text:T.boom==="push"?"FWOOSH":"BANG"});
  log("You hurl "+nm+" at "+e.def.name+". "+T.dmg+" dmg!","gold");
  if(!_m82Hurt(e,T.dmg,nm)){if(T.status)applyTo(e,T.status);if(T.skip){e.stun=Math.max(e.stun||0,T.skip);log(e.def.name+" loses its next turn to the smell.","blu");}if(T.push)_m82Push(e,_m82Sign(c.x-game.px),_m82Sign(c.y-game.py),T.push);}}
 else{addFX({kind:"blast",cells:[c],t:0,life:8,color:"#f0a040"});log("The "+nm+" goes off with nothing to hit. It does it anyway, alone, for no one.","dim");}
 removeEntry(throwRef,1);throwRef=null;if(mode!==State.PLAY){syncUI();return;}endTurn();}
/* end of turn: popping areas hit everything in them; a zone from another floor is dropped */
function _m82ZoneTick(){if(!game||!game.m82Zones||!game.m82Zones.length||mode!==State.PLAY)return;const keep=[];
 for(const z of game.m82Zones){if(z.depth!==game.depth||!(z.t>0))continue;const L=_m82Cells(z.x,z.y,z.r);addFX({kind:"kern",cells:L,t:0,life:12});log("Pop. Pop pop. (The "+z.name+".)","dim");if(!_m82AreaHit(L,z.dmg,null,z.name)){game.m82Zones=[];return;}z.t--;if(z.t>0)keep.push(z);}
 game.m82Zones=keep;}
/* touch aim preview (render.js drawAimPreview, ui.js syncAimBar): the blast square at the tile the throw would reach,
   stopping at walls, closed doors and creatures Dad can see. dad = Dad is inside it. */
function m82AimArea(){if(typeof aimTgt==="undefined"||!aimTgt||!aiming||!throwRef||!throwRef.it||!throwRef.it.throw||throwRef.it.throw.boom!=="area"||!game||!game.floor)return null;
 const it=throwRef.it,tl=throwLine(it,aimTgt.dx,aimTgt.dy,aimTgt.x,aimTgt.y);let c=null;
 for(const q of tl.cells){if(q.x<0||q.y<0||q.x>=MAP_W||q.y>=MAP_H||game.floor.grid[q.y][q.x]===1)break;const dr=doorAt(q.x,q.y);if(dr&&!dr.open)break;c=q;if(game.vis[q.y]&&game.vis[q.y][q.x]&&game.enemies.some(e=>e.x===q.x&&e.y===q.y))break;}
 if(!c)c={x:game.px,y:game.py};const L=_m82Cells(c.x,c.y,it.throw.r||1);return {cx:c.x,cy:c.y,r:it.throw.r||1,cells:L,dad:_m82In(L,game.px,game.py)};}
function doThrow(dx,dy,tx,ty){aiming=false;const it=throwRef.it;mugEv("throw",it);/* MOB-110 */if(it.throw&&it.throw.boom==="noise"){m144Horn(it,dx,dy,tx,ty);return;}/* MOB-144 */if(it.throw&&it.throw.boom){_m82Throw(it,dx,dy,tx,ty);return;}/* MOB-82 */const _tl=throwLine(it,dx,dy,tx,ty);let x=game.px,y=game.py;const path=[];let hitE=null,hitT=null;
 for(const _c of _tl.cells){x=_c.x;y=_c.y;if(x<0||y<0||x>=MAP_W||y>=MAP_H||game.floor.grid[y][x]===1)break;const dr=doorAt(x,y);if(dr&&!dr.open)break;path.push({x,y});const en=game.enemies.find(e=>e.x===x&&e.y===y);if(en){hitE=en;break;}const tr=game.traps.find(t=>t.x===x&&t.y===y&&!t.sprung);if(tr){hitT=tr;break;}}
 addFX({kind:"proj",cells:path.slice(),i:0,life:path.length*2+2,spr:lootSprite(it)});
 let landed=null;
 if(hitE){const _hits=it.throw.hits||1;const dmg=m164Dmg(hitE,(it.throw.dmg||3)*_hits);/* MOB-164 */hitE.hp-=dmg;hitE.shownHP=true;discover(hitE.def,game.depth);log("You hurl "+itemDisplayName(it)+" at "+hitE.def.name+". "+(_hits>1?("It hits "+_hits+" times. "+dmg+" dmg total!"):(dmg+" dmg!")),"gold");if(it.throw.status){applyTo(hitE,it.throw.status);}if(it.throw.keep&&!it.throw.returns)landed={x:hitE.x,y:hitE.y};/* MOB-40 */if(hitE.hp<=0){game.kills=(game.kills||0)+1;m141Kill(hitE);/* MOB-141 */const _g=hitE.def.gold||0;game.gold+=_g;game.moolahEarned=(game.moolahEarned||0)+_g;log(hitE.def.name+" defeated by airborne object. +"+hitE.def.xp+" XP"+(_g>0?", +"+_g+" moolah":""),"gold");gainXP(hitE.def.xp);m99Drop(hitE);/* MOB-99 */game.enemies=game.enemies.filter(z=>z!==hitE);}}
 else if(hitT){const chance=0.55+effPer()*0.04;if(Math.random()<chance){hitT.sprung=true;log("Direct hit! You disarm the "+hitT.def.name+" from a safe distance.","gold");if(Math.random()<0.5){log(it.name+" is destroyed in the process.","dim");}else landed={x:hitT.x,y:hitT.y};}else{log("You miss the "+hitT.def.name+". It's still armed.","red");landed={x:hitT.x,y:hitT.y};}}
 else if(_tl.over&&path.length===_tl.cells.length&&path.length){log(THROW_OVERREACH[Math.floor(Math.random()*THROW_OVERREACH.length)].replace("{item}",itemDisplayName(it)).replace("{n}",String(path.length)),"blu");landed=path[path.length-1];}
 else{log("You throw "+itemDisplayName(it)+". It clatters to the floor.","dim");if(path.length)landed=path[path.length-1];}
 if(it.throw.returns){if(!game.returning)game.returning=[];game.returning.push({it:it,t:it.throw.returns});log("The "+it.name+" is on its way. It will be back in "+it.throw.returns+" turns. It always comes back.","blu");landed=null;}/* MOB-40 T1-03 */
 if(landed)game.loot.push({x:landed.x,y:landed.y,item:it});
 removeEntry(throwRef,1);throwRef=null;endTurn();}
function applyTo(e,st){if(st==="soaked"){if(!dtApplyUnit(e,"soaked"))return;/* MOB-69: immune creatures stay dry */e.blind=Math.max(e.blind,1);log(e.def.name+" is soaked and sputtering.","blu");}else if(st==="root"){e.root=Math.max(e.root||0,2);log(e.def.name+" is tangled up and cannot move.","blu");}else if(DMG_TYPES[st])dtApplyUnit(e,st);else e[st]=(e[st]||0)+2;}
/* ===== MOB-69 Run A: damage types (burning, shocked, chilled, bleeding, soaked, psychic) =====
   Creatures and the companion keep flat counters on themselves (dBurn, dBleed/dBleedN, dChill/dChillN/dChillAlt, dDoubt,
   dWet; companion also dZap, dFrozen); creature Shocked = stun and Frozen Solid = root (existing counters). Creatures are
   rebuilt from the seed or the floor cache, so they need no save change; Dad's effects live in game.statuses; the
   companion's counters are optional fields in the ally entry of the run save (old sda_save_v4 saves load with none). */
var DT_PROC_WEAPON=0.25,DT_PROC_POWERED=0.30,DT_PROC_CREATURE=0.20,DT_DOUBT_CHANCE=0.25;
var DT_SHAKE_LINES=["You walked it off. The kids saw. They will tell people.","It wore off. You never once asked for directions to the first-aid kit. Growth, of a kind.","Shaken off. Somewhere, a framed photo of you on a fridge looks a little prouder."];
function dtWeaponType(){const w=game.equip&&game.equip.weapon;return w&&typeof WEAPON_DTYPE!=="undefined"?(WEAPON_DTYPE[w.id]||null):null;}
function dtWeaponProc(){const w=game.equip&&game.equip.weapon;if(!w)return 0;const t=WEAPONS.find(x=>x.id===w.id);return t&&t.powered?DT_PROC_POWERED:DT_PROC_WEAPON;}
function dtCreatureType(e){return e&&e.def&&typeof CREATURE_DTYPE!=="undefined"?(CREATURE_DTYPE[e.def.id]||null):null;}
function dtResistCount(type){if(typeof ARMOR_RESIST==="undefined")return 0;let n=0;for(const it of eqList())if(it&&it.kind==="armor"&&ARMOR_RESIST[it.id]&&ARMOR_RESIST[it.id].indexOf(type)>=0)n++;return n;}
function dtSeen(u){return !!(game.vis&&game.vis[u.y]&&game.vis[u.y][u.x]);}
function dtHalf(n){return Math.max(1,Math.floor(n/2));}
/* Dad takes a damage type. src = what did it (for the log). Returns true if it landed. */
function dtApplyDad(type,src){const T=DMG_TYPES[type];if(!T)return false;const rc=dtResistCount(type);
 if(type==="soaked"){if(game.statuses.soaked||!applyStatus("soaked",T.turns))return false;log("You are Soaked. "+(src?"Courtesy of "+src+". ":"")+"Dignity: damp.","blu");return true;}
 if(rc>=2){log("Your gear shrugs off the "+T.name.toLowerCase()+". Two pieces of "+T.name+" protection: the one time over-preparing paid off.","dim");return false;}
 const half=rc===1;
 if(m102Gp()&&m102Shrug(type==="psychic"?"doubt":type))return false;/* MOB-102 Seen It All */
 if(type==="burn"){if(hasStatus("soaked")){log("Something tries to set you on fire. You are too damp to commit. Soaked has its uses.","blu");return false;}
  const tr=half?dtHalf(T.turns):T.turns,dm=Math.max(0,T.dmg-(half?1:0));if(game.statuses.chill||game.statuses.frozensolid){delete game.statuses.chill;delete game.statuses.frozensolid;log("The fire thaws you out. Technically a win.","dim");}
  game.statuses.burn={turns:tr,dmg:dm,len:tr};log("You are On Fire, Technically. "+(src?src+" saw to it. ":"")+tr+" turn"+(tr===1?"":"s")+". The apron people were right."+(half?" (Your gear takes the edge off.)":""),"red");return true;}
 if(type==="zap"){const wet=hasStatus("soaked");let n=wet?2:1;if(half)n=dtHalf(n);const cur=game.statuses.zap;game.statuses.zap={turns:9999,skip:Math.max(n,cur?cur.skip||0:0),len:n};
  if(wet){const ex=half?1:2;if(!hasStatus("invincible")){game.hp-=ex;}log("STATIC DISCHARGE. You were Soaked, which electricity regards as an invitation. -"+ex+" HP, and you lose "+n+" turn"+(n===1?"":"s")+".","red");}
  else log("STATIC DISCHARGE. "+(src?src+" ":"Something ")+"has given you a jolt. Your next turn is spent recalibrating.","red");
  if(game.hp<=0)die((src||"a static shock")+", which he is still describing as 'barely a tingle'","status");return true;}
 if(type==="chill"){if(game.statuses.burn){delete game.statuses.burn;log("A cold front meets the fire. They cancel out. You are, for once, room temperature.","dim");return false;}
  const cur=game.statuses.chill,cnt=(cur?cur.n||1:0)+1;if(cnt>=3){delete game.statuses.chill;game.statuses.frozensolid={turns:2,len:2};game.clickPath=[];log("FROZEN SOLID. Third chill in a row. Your feet are now a regional landmark. 2 turns. You can still swing.","blu");return true;}
  const tr=half?dtHalf(T.turns):T.turns;game.statuses.chill={turns:tr,n:cnt,alt:false,len:tr};log("You get the Cold Shoulder. "+(src?src+" did that. ":"")+"You act every other turn for "+tr+" turn"+(tr===1?"":"s")+"."+(cnt===2?" One more and you freeze solid.":""),"blu");return true;}
 if(type==="bleed"){const cur=game.statuses.bleed,n=Math.min(T.max,(cur?cur.n||1:0)+1),tr=half?dtHalf(T.turns):T.turns;game.statuses.bleed={turns:tr,n:n,red:half?1:0,len:tr};log("Paper Cut, Spiritually"+(n>1?" x"+n:"")+". "+(src?src+" opened a small, administrative wound. ":"")+"Any healing item will stop it.","red");return true;}
 if(type==="psychic"){let tr=T.turns-Math.max(0,effWis()-3);if(half)tr=Math.floor(tr/2);if(tr<=0){log((src||"Something")+" sends a pointed reminder. You read it, decide it can wait, and close the tab. Wisdom wins.","dim");return false;}
  game.statuses.doubt={turns:tr,len:tr};log("PER MY PREVIOUS EMAIL. "+(src?src+" has gotten into your head. ":"")+"For "+tr+" turn"+(tr===1?"":"s")+" you may stop to second-guess yourself. A Dadism would clear it.","red");return true;}
 return false;}
/* A creature (or the companion, opt.ally) takes a damage type. */
function dtApplyUnit(u,type,opt){opt=opt||{};const T=DMG_TYPES[type];const D=opt.def||u.def;if(!T||!u||!D)return false;const id=D.id,nm=D.name,seen=opt.ally||dtSeen(u);
 const L=(t,c)=>{if(seen&&!opt.quiet)log(t,c||"gold");};
 if(!opt.ally&&typeof CREATURE_IMMUNE!=="undefined"&&CREATURE_IMMUNE[id]&&CREATURE_IMMUNE[id].indexOf(type)>=0){L(nm+" is unbothered by "+T.name.toLowerCase()+". It has seen worse.","dim");return false;}
 let mult=(!opt.ally&&typeof CREATURE_WEAK!=="undefined"&&CREATURE_WEAK[id]&&CREATURE_WEAK[id].indexOf(type)>=0)?2:1;
 const dur=n=>{let d=n*mult;if(u.isBoss)d=dtHalf(d);return d;};
 if(mult>1)L(nm+" is especially vulnerable to "+T.name.toLowerCase()+". Double the trouble.","gold");
 if(type==="soaked"){u.dWet=Math.max(u.dWet||0,dur(T.turns));if(u.dBurn>0){u.dBurn=0;L(nm+" is no longer on fire. The water has filed its report.","dim");}if(!opt.quiet&&opt.ally)L(nm+" is soaked.","blu");return true;}
 if(type==="burn"){if(u.dWet>0){L(nm+" is too wet to catch fire.","dim");return false;}u.dBurn=dur(T.turns);u.dChill=0;u.dChillN=0;L(nm+" is On Fire, Technically.","gold");return true;}
 if(type==="zap"){const wet=u.dWet>0,n=dur(wet?2:1);if(opt.ally)u.dZap=Math.max(u.dZap||0,n);else{u.stun=Math.max(u.stun||0,n);u.dZapV=Math.max(u.dZapV||0,n);/* MOB-75: spark aura while this stun lasts */}if(wet){u.hp-=2;u.shownHP=true;L(nm+" was Soaked. Electricity noticed. +2 damage and "+n+" lost turn"+(n===1?"":"s")+".","gold");}else L(nm+" gets a Static Discharge and loses "+(n===1?"a turn":n+" turns")+".","gold");if(u.hp<=0&&!opt.ally)dtKill(u,"static");return true;}
 if(type==="chill"){if(u.dBurn>0){u.dBurn=0;L("The cold puts out "+nm+". Nobody wins.","dim");return false;}u.dChillN=(u.dChillN||0)+1;if(u.dChillN>=3){u.dChill=0;u.dChillN=0;const f=dur(2);if(opt.ally)u.dFrozen=Math.max(u.dFrozen||0,f);else{u.root=Math.max(u.root||0,f);u.dFrzV=Math.max(u.dFrzV||0,f);/* MOB-75: frozen look while this root lasts */}L(nm+" is FROZEN SOLID. It can still swing, but it is going nowhere.","blu");return true;}u.dChill=dur(T.turns);L(nm+" gets the Cold Shoulder and slows down.","blu");return true;}
 if(type==="bleed"){u.dBleedN=Math.min(T.max,(u.dBleedN||0)+1);u.dBleed=dur(T.turns);L(nm+" has a Paper Cut, Spiritually"+(u.dBleedN>1?" x"+u.dBleedN:"")+".","gold");return true;}
 if(type==="psychic"){u.dDoubt=dur(T.turns);L(nm+" starts second-guessing itself.","gold");return true;}
 return false;}
/* A creature finished off by a damage-type effect: same rewards as a trap kill. */
function dtKill(e,how){if(!game.enemies.includes(e))return;m99Drop(e);/* MOB-99 */game.kills=(game.kills||0)+1;m141Kill(e);/* MOB-141 */const _g=e.def.gold||0;game.gold+=_g;game.moolahEarned=(game.moolahEarned||0)+_g;if(dtSeen(e))log(e.def.name+" is finished off by "+(how==="burn"?"the fire":how==="bleed"?"a thousand small cuts":how==="static"?"the static":"its own lingering problems")+". +"+e.def.xp+" XP"+(_g>0?", +"+_g+" moolah":""),"gold");gainXP(e.def.xp);tryCompleteHuntQuest(e);game.enemies=game.enemies.filter(x=>x!==e);if(e.isBoss)log("The way down is clear.","gold");}
/* Start of a creature's / the companion's turn: per-turn damage, then whether it loses the turn. Returns "dead", "skip" or null. */
function dtTickUnit(u,ally,D){D=D||u.def;const nm=D?D.name:"It",seen=ally||dtSeen(u);let hurt=0,how=null;
 if(u.dWet>0)u.dWet--;
 if(u.dZapV>0)u.dZapV--;if(u.dFrzV>0)u.dFrzV--;/* MOB-75: visual counters for the aura (render.js) */
 if(u.dBurn>0){u.dBurn--;hurt+=DMG_TYPES.burn.dmg;how="burn";}
 if(u.dBleed>0){u.dBleed--;hurt+=DMG_TYPES.bleed.dmg*(u.dBleedN||1);how=how||"bleed";if(u.dBleed<=0)u.dBleedN=0;}
 if(hurt>0){u.hp-=hurt;u.shownHP=true;if(seen)log(nm+(how==="burn"?" burns":" bleeds a little")+" for "+hurt+".","dim");if(u.hp<=0){if(!ally)dtKill(u,how);return "dead";}}
 if(ally&&u.dZap>0){u.dZap--;if(seen)log(nm+" is still recalibrating after the shock.","dim");return "skip";}
 if(u.dChill>0){u.dChill--;u.dChillAlt=!u.dChillAlt;if(u.dChill<=0)u.dChillN=0;if(u.dChillAlt){if(seen)log(nm+" is too cold to do much this turn.","dim");return "skip";}}
 if(u.dDoubt>0){u.dDoubt--;if(Math.random()<DT_DOUBT_CHANCE){if(seen)log(nm+" stops to reconsider everything. Turn lost.","dim");return "skip";}}
 return null;}
/* Dad's turn-losing effects (called from napBlocked). */
function dtDadBlocked(){const z=game.statuses.zap;if(z){z.skip=(z.skip||1)-1;if(z.skip<=0)delete game.statuses.zap;log("Static Discharge: you spend this turn recalibrating. Hair: permanently opinionated.","dim");endTurn();return true;}
 const c=game.statuses.chill;if(c){c.alt=!c.alt;if(c.alt){log("Cold Shoulder: your joints decline this turn. They will reconsider next turn.","blu");endTurn();return true;}}
 if(hasStatus("doubt")&&Math.random()<DT_DOUBT_CHANCE){log("Per My Previous Email: you stop to reread something you said in 2019. Turn lost.","dim");endTurn();return true;}
 return false;}
function dtShakeOff(id,s){if(!s||(s.len||0)<3||["burn","chill","bleed","doubt","frozensolid"].indexOf(id)<0)return;if(game._dtCheer===game.depth)return;game._dtCheer=game.depth;log(DT_SHAKE_LINES[Math.floor(Math.random()*DT_SHAKE_LINES.length)],"grn");}
/* ===== crafting ===== */
/* combine-reference helpers — a combinable thing is either an inventory entry
   ({src:"inv",e}) or a worn item in an equipment slot ({src:"equip",slot}). */
function refItem(r){return !r?null:(r.src==="equip"?game.equip[r.slot]:(r.e?r.e.it:null));}
function refConsume(r){if(r.src==="equip"){const it=game.equip[r.slot];game.equip[r.slot]=null;return it;}removeEntry(r.e,1);return r.e?r.e.it:null;}
function sameRef(a,b){if(!a||!b)return false;if(a.src!==b.src)return false;return a.src==="equip"?a.slot===b.slot:a.e===b.e;}
/* MOB-57 (2026-11-15): a craft never loses its result. If a worn ingredient freed the slot the result fits, it goes straight on
   (so crafted Cargo Shorts keep their pockets); otherwise it goes in the bag, and if the bag is full it lands at Dad's feet. */
function _craftSlotFor(it){if(!it)return null;if(it.kind==="weapon")return["weapon"];if(it.kind==="armor")return it.slot?[it.slot]:null;if(it.kind==="charm")return["charm1","charm2"];return null;}
function _craftWear(it,freed){const sl=_craftSlotFor(it);if(!sl||!freed||!freed.length)return false;const s=sl.find(k=>freed.includes(k)&&!game.equip[k]);if(!s)return false;
 if(it.kind==="charm"){game.equip[s]=it;it.idd=true;}else equip(it,true);if(game.equip[s]!==it)return false;
 log("You put the "+it.name+" straight on, before anyone can ask what it is.","grn");return true;}
function _craftKeep(it){if(addItem(it))return true;let dx=game.px,dy=game.py;if(onStairs(dx,dy)){for(const[ox,oy]of[[0,1],[1,0],[0,-1],[-1,0]]){const nx=dx+ox,ny=dy+oy;if(nx>=0&&ny>=0&&nx<MAP_W&&ny<MAP_H&&game.floor.grid[ny][nx]===0&&!onStairs(nx,ny)){dx=nx;dy=ny;break;}}}
 game.loot.push({x:dx,y:dy,item:it});log("No room in the bag, so the "+it.name+" goes on the floor at your feet. It is fine. Floors are a kind of shelf.","gold");return false;}
/* MOB-90 (2026-11-23): three attempts in a row to combine items that do not combine (no other action between them) always
   blow up: 10% of max HP (at least 1), never below 1 HP. Transient (not saved). Any other tryCraft outcome resets the count;
   any action that spends a turn (game.turn changes) does too. */
var _m90Duds=0,_m90Turn=-1,_m90G=null;
function _m90Blowup(){const dmg=Math.max(1,Math.round((game.maxhp||1)*0.10));const real=Math.min(dmg,Math.max(0,game.hp-1));game.hp-=real;
 if(typeof sfxOof==="function")sfxOof();if(game.fx)game.fx.push({kind:"blast",cells:[{x:game.px,y:game.py}],t:0,life:10,color:"#ff9a3c"});
 log("Well, the third time was not the charm.","red");log("The pile goes off with a sound usually reserved for garage projects. -"+real+" HP.","red");_m90Duds=0;_m109Ash();/* MOB-109 */}
/* ===== MOB-109 (2026-11-30): explosives part 2 (Run B of the approved MOB-82 draft) =====
   A failed craft of an explosive recipe (explosive:true in RECIPES) blows up on 1 in 3 failures: a random 10-50% of max HP
   (DIY Dad and Tactical Dad 5-25%), at least 1; armor does not help (Maximum Dad Relief still does, as with Dad's own area
   blasts). It can kill (death headline "garage"). Both ingredients are gone and no duct tape is left; the recipe is still
   learned. Then "Covered in Ash" (STATUSES.ashy, look only, 10 turns; drawn by render.js drawAura). The first blow-up of a
   run (this one or the MOB-90 blast) adds the kids line; game.m109Boom is saved (old saves read it as false). */
var M109_BLOW_CHANCE=1/3,M109_ASH_TURNS=10;
function m109Range(){const c=game&&game.cls&&game.cls.id;return (c==="diy"||c==="tactical")?[0.05,0.25]:[0.10,0.50];}
function _m109Ash(){if(!game||game.hp<=0||mode!==State.PLAY)return;mugEv("boomSurvived");/* MOB-116 S11 */applyStatus("ashy",M109_ASH_TURNS);log("You are now Covered in Ash. It is cosmetic. Everyone will still ask.","dim");
 if(!game.m109Boom){game.m109Boom=true;log("For the record: the kids thought that was the coolest thing they have ever seen. Mom did not. Two out of three.","grn");}}
function _m109Blowup(rec){const R=m109Range(),pct=R[0]+Math.random()*(R[1]-R[0]);const dmg=Math.max(1,Math.round((game.maxhp||1)*pct));const nm=(rec&&rec.out&&rec.out.name)||"project";
 if(typeof sfxOof==="function")sfxOof();
 const C=[];for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const x=game.px+ox,y=game.py+oy;if(x>=0&&y>=0&&x<MAP_W&&y<MAP_H)C.push({x,y});}
 addFX({kind:"blast",cells:C,t:0,life:16,color:"#ff9a3c"});addFX({kind:"ring",cx:game.px,cy:game.py,r:1.5,t:0,life:16,big:true});addFX({kind:"bang",x:game.px,y:game.py,t:0,life:22,text:"KA-BOOM"});
 log("The craft fails. Then it keeps failing, loudly. The "+nm+" goes off on the workbench.","red");log("He had a vision. The vision had a fuse.","red");
 if(hasStatus("invincible")){log("You are at the center of it. Nothing happens to you. You will never be able to explain this.","dim");log("The duct tape was also involved.","dim");_m109Ash();return;}
 game.hp-=dmg;log("-"+dmg+" HP. Armor does not help. You cannot armor against your own garage. The duct tape was also involved.","red");
 if(game.hp<=0){if(typeof closeOverlays==="function")closeOverlays();die("his own garage project (an attempted "+nm+", which attempted him back)","garage");return;}
 _m109Ash();}
function tryCraft(refA,refB){
 const _m90Prev=(_m90G===game&&_m90Turn===game.turn)?_m90Duds:0;_m90Duds=0;_m161Last=null;/* MOB-161 */
 if(refA&&refA.it&&!refA.src)refA={src:"inv",e:refA};/* back-compat: raw inv entry */
 if(refB&&refB.it&&!refB.src)refB={src:"inv",e:refB};
 const itA=refItem(refA),itB=refItem(refB);
 if(!itA||!itB){log("There is nothing there to combine.","dim");return;}
 // Sticky Note of Identification: combine it onto WHICHEVER item you choose to identify that one.
 {const noteRef=(itA&&itA.identifySingle)?refA:((itB&&itB.identifySingle)?refB:null);
  const tgtRef=noteRef?(noteRef===refA?refB:refA):null;
  if(noteRef&&tgtRef){const tgt=refItem(tgtRef);
   if(!tgt){log("There is nothing there to identify.","dim");return;}
   if(tgt.identifySingle){log("Two sticky notes. They identify each other. Nothing is learned.","dim");return;}
   if(tgt.kind==="consumable"){if(consKnown(tgt)){log("That one's no mystery. The Sticky Note stays unused.","dim");return;}const alias=consAlias(tgt.id);revealConsumable(tgt.id);log("You stick the note to the "+alias+". It is, the label now confirms, "+tgt.name+".","gold");}
   else if(["weapon","armor","charm"].includes(tgt.kind)){if(tgt.idd){log("Already identified. The note has nothing to reveal.","dim");return;}tgt.idd=true;log("You stick the note to: "+tgt.name+". Revealed: "+((tgt.affixes||[]).length?tgt.affixes.map(a=>a.name).join(", "):"completely unmodified. Anticlimactic.")+".","gold");}
   else{log("The Sticky Note only identifies gear and consumables.","dim");return;}
   refConsume(noteRef);combineMark=null;if(typeof ovInv!=="undefined"&&ovInv)buildInv();syncUI();endTurn();return;}}
 {const kA=itA.upgradeKit?refA:(itB.upgradeKit?refB:null);/* MOB-97: a kit combined with a piece upgrades it */
  if(kA){const gR=kA===refA?refB:refA,gt=refItem(gR);combineMark=null;if(kA.src!=="inv"||!kA.e||!gt||gt.upgradeKit){log("Two upgrade kits. They upgrade each other into a mess. Nothing is learned.","dim");return;}m97Apply(kA.e,gt);return;}}
 if((refA.src==="equip"&&isCursed(itA))||(refB.src==="equip"&&isCursed(itB))){log("You cannot pry a cursed item off to combine it. The curse has opinions. (Remove the curse first.)","red");return;}
 if(m161Merge(refA,refB,itA,itB))return;/* MOB-161: two of the same */
 const a=craftId(itA),b=craftId(itB);const rec=RECIPES.find(r=>(r.a===a&&r.b===b)||(r.a===b&&r.b===a));
 if(!rec){/* MOB-40 S3: pairs that make nothing are remembered (never shown); a repeat attempt gets teased. No items are used. */const _pk=[a,b].sort().join("+");if(!game.triedPairs)game.triedPairs=[];
  _m90Duds=_m90Prev+1;_m90Turn=game.turn;_m90G=game;/* MOB-90 */
  if(_m90Duds>=3){if(!game.triedPairs.includes(_pk))game.triedPairs.push(_pk);_m90Blowup();combineMark=null;syncUI();return;}
  if(game.triedPairs.includes(_pk))log(CRAFT_TEASE[Math.floor(Math.random()*CRAFT_TEASE.length)],"dim");else{game.triedPairs.push(_pk);log("Those two do not combine. He tried. The garage saw.","dim");}
  combineMark=null;return;}
 if(rec.tier===2&&!craftKnown(rec)){log("You have not seen the video. You are not doing this without the video.","dim");combineMark=null;return;}/* MOB-40 S1 */if(rec.lock&&game.cls.id!==rec.lock){log("Only "+CLASSES.find(c=>c.id===rec.lock).name+" can make that.","red");return;}if(rec.classes&&!rec.classes.includes(game.cls.id)){log("Only the handy sorts (DIY, Tactical, Tech) can rig that.","red");return;}if(rec.m161&&m161Craft(rec,refA,refB,itA,itB))return;/* MOB-161 */let base=0.7;if(rec.bonus&&game.cls.id===rec.bonus)base=0.95;if(game.cls.craft!=="none"&&!rec.lock)base+=0.05;const wasEquipped=(refA.src==="equip"||refB.src==="equip");const _freed=[refA,refB].filter(r=>r.src==="equip").map(r=>r.slot);/* MOB-57 */refConsume(refA);refConsume(refB);if(wasEquipped)log("You strip a worn piece off to feed it into the project. Bold.","dim");if(Math.random()>base){mugEv("craftFail");/* MOB-110 */if(rec.explosive&&Math.random()<M109_BLOW_CHANCE){craftLearn(rec);combineMark=null;_m109Blowup(rec);return;}/* MOB-109 */if(_garUse("bench")){/* MOB-140 The Folding Workbench: worn pieces go back on, the rest back in the bag */for(const[r,it]of[[refA,itA],[refB,itB]])if(r.src==="equip")game.equip[r.slot]=it;for(const[r,it]of[[refA,itA],[refB,itB]])if(r.src!=="equip")_craftKeep(it);log("The craft fails. The Folding Workbench catches both pieces, and he starts over as if nobody saw. No tape this time.","gold");craftLearn(rec);combineMark=null;return;}log("The craft fails. A Learning Experience.","red");_craftKeep(mkObject("ducttape"));craftLearn(rec);/* MOB-40: the failure still teaches the recipe */combineMark=null;return;}const o=rec.out;let made;if(["weapon","armor","charm"].includes(o.kind))made=mkGear(o,o.kind,Math.random,true);else if(o.kind==="consumable")made=Object.assign({kind:"consumable"},o);else made=Object.assign({kind:"object"},o);made.crafted=true;/* MOB-40 F2 */if(!_craftWear(made,_freed))_craftKeep(made);if(typeof sfxCraft==="function")sfxCraft();log("CRAFTED: "+o.name+"!","gold");
 // Crafting a previously-undiscovered recipe records it in the Compendium.
 craftLearn(rec);mugEv("craftOk",rec);/* MOB-110; MOB-116 S14 reads rec.tier */
 combineMark=null;}
/* ===== MOB-40 (2026-11-17): expanded crafting helpers ===== */
/* Recipe id of an item: crafted results carry their own ids; saves from before MOB-40 hold a Reinforced Plunger / Taped-Up Rake under the base id. */
function craftId(it){if(!it)return null;if(it.id==="plunger"&&/Reinforced Plunger/.test(it.name||""))return "plunger_reinforced";if(it.id==="rake"&&/Taped-Up Rake/.test(it.name||""))return "rake_taped";return it.id;}
function craftKnown(rec){return (game.knownRecipes||[]).includes(rec.a+"+"+rec.b);}
function craftLearn(rec){const _rk=rec.a+"+"+rec.b;if(!game.knownRecipes)game.knownRecipes=[];if(!game.knownRecipes.includes(_rk)){game.knownRecipes.push(_rk);log("Recipe learned — now recorded in the "+kbTxt("Compendium [J].","Codex (MORE, then CODEX)."),"blu");}}
function craftTags(it){const id=craftId(it),t=[];for(const k in CRAFT_TAGS)if(CRAFT_TAGS[k].includes(id))t.push(k);if(it.kind==="armor"&&it.slot)t.push("GARMENT:"+it.slot);if(it.kind==="charm")t.push("POCKET");return t;}
function _craftTagsById(id){for(const L of[ARMORS,CHARMS]){const f=L.find(x=>x.id===id);if(f)return craftTags(Object.assign({kind:L===ARMORS?"armor":"charm"},f));}const r=RECIPES.find(x=>x.out&&x.out.id===id);if(r&&(r.out.kind==="armor"||r.out.kind==="charm"))return craftTags(r.out);return craftTags({id});}
/* Tag pairs that some recipe usable right now joins (tier 2 only once its video is known). */
function craftTagPairs(){const P=new Set();for(const r of RECIPES){if(r.tier===2&&!craftKnown(r))continue;const ta=_craftTagsById(r.a),tb=_craftTagsById(r.b);for(const x of ta)for(const y of tb){P.add(x+"|"+y);P.add(y+"|"+x);}}return P;}
/* MOB-40 S2: two items "might combine" when their tags pair up like a usable recipe's do; a tier 2 pair stays hidden until its video. */
function craftPairOK(itA,itB,P){if(!itA||!itB||itA===itB)return false;if(m161Twin(itA,itB))return true;/* MOB-161 */const a=craftId(itA),b=craftId(itB);const r=RECIPES.find(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a));if(r&&r.tier===2&&!craftKnown(r))return false;if(r)return true;P=P||craftTagPairs();const ta=craftTags(itA),tb=craftTags(itB);for(const x of ta)for(const y of tb)if(P.has(x+"|"+y))return true;return false;}
/* Carried or worn items that might combine with it (names, for the BAG hint and the MOB-41 picker). */
function craftPartners(it){const P=craftTagPairs(),out=[];for(const e of game.inv){if(e.it!==it&&craftPairOK(it,e.it,P))out.push(e.it);}for(const k in game.equip){const g=game.equip[k];if(g&&g!==it&&craftPairOK(it,g,P))out.push(g);}return out;}
function craftName(id){for(const L of[WEAPONS,ARMORS,CHARMS,CONSUMABLES,OBJECTS]){const f=L.find(x=>x.id===id);if(f)return f.name;}const r=RECIPES.find(x=>x.out&&x.out.id===id);return r?r.out.name:id;}
/* ===== MOB-161 (KBP 2026-12-26; draft docs/MOB-161_crafting_draft.txt): the bigger crafting book. Data in js/data.js (M161_*).
   m161Merge: two of the same weapon or armor piece (same craftId) always merge into the first-marked piece at condition 100;
   the other piece's help mods move over while there is room (M161_TUNE.maxMods), its curses do not; identified if either was;
   takes a turn; no success or curse roll. m161Craft: "mod" / "both" / "dose" recipes. Today's success roll (m161Base, same as
   tryCraft); on a failure the gear piece is kept and only the other part is used up (plus the usual duct tape). Then the Wisdom
   curse roll (m161CurseP, Math.random like the success roll, so floors are unchanged). _m161Last = the piece or item made, for
   the MOB-41 result card. m161HornTick: the Stuck Air Horn honks again on the next turns (game.m161Horn, not saved). ===== */
var _m161Last=null;
function m161Base(rec){let b=0.7;if(rec.bonus&&game.cls.id===rec.bonus)b=0.95;if(game.cls.craft!=="none"&&!rec.lock)b+=0.05;return b;}
function m161CurseP(w){const T=M161_TUNE;if(w===undefined)w=effWis();return Math.max(T.curseMin,T.curseBase-T.curseStep*w);}
function _m161Rar(g){const L=g.kind==="weapon"?WEAPONS:g.kind==="armor"?ARMORS:CHARMS;const t=L.find(x=>x.id===g.id);if(!(t&&t.baseRarity))g.rarity=rarityFromAffixes(g.affixes||[]);}
function m161Twin(a,b){return !!(a&&b&&a!==b&&(a.kind==="weapon"||a.kind==="armor")&&a.kind===b.kind&&craftId(a)===craftId(b));}
function m161Merge(refA,refB,itA,itB){if(!m161Twin(itA,itB))return false;
 refConsume(refB);if(refB.src==="equip"&&refA.src!=="equip"&&refA.e){removeEntry(refA.e,1);game.equip[refB.slot]=itA;}
 itA.cond=100;itA.affixes=itA.affixes||[];let moved=0;
 for(const a of (itB.affixes||[])){if(!a||a.type!=="help")continue;if(itA.affixes.length>=M161_TUNE.maxMods)break;if(itA.affixes.some(x=>x&&x.id===a.id))continue;itA.affixes.push(a);moved++;}
 if(itB.idd)itA.idd=true;_m161Rar(itA);if(typeof sfxCraft==="function")sfxCraft();
 log("CRAFTED: "+itA.name+", merged!","gold");log(M161_LINES.merge+" Condition 100."+(moved?" "+moved+" mod"+(moved>1?"s":"")+" moved over.":""),"grn");
 combineMark=null;_m161Last=itA;endTurn();return true;}
function _m161Fail(rec,keep){mugEv("craftFail");
 if(_garUse("bench")){for(const[r,it]of keep){if(r.src==="equip")game.equip[r.slot]=it;else _craftKeep(it);}log("The craft fails. The Folding Workbench catches the pieces, and he starts over as if nobody saw. No tape this time.","gold");craftLearn(rec);combineMark=null;return;}
 _craftKeep(mkObject("ducttape"));craftLearn(rec);combineMark=null;}
function m161Craft(rec,refA,refB,itA,itB){_m161Last=null;
 if(rec.m161==="dose"){refConsume(refA);refConsume(refB);
  if(Math.random()>m161Base(rec)){log("The craft fails. A Learning Experience.","red");_m161Fail(rec,[[refA,itA],[refB,itB]]);return true;}
  const cursed=Math.random()<m161CurseP(),o=rec.out;const made=JSON.parse(JSON.stringify(o));made.kind="consumable";made.crafted=true;if(o.sprite)made.sprite=o.sprite;
  if(cursed&&rec.cst){made.id=o.id+"_cx";made.name=o.name+" (He Followed the Video)";made.m161st={id:rec.cst.id,turns:rec.cst.turns,bad:true};made.desc=M161_LINES.cursedDose+" Cursed: "+_m161StNm(rec.cst)+" in place of the good part.";}
  revealConsumable(made.id);_craftKeep(made);if(typeof sfxCraft==="function")sfxCraft();log("CRAFTED: "+made.name+"!","gold");if(cursed)log(M161_LINES.curse,"red");
  craftLearn(rec);mugEv("craftOk",rec);combineMark=null;_m161Last=made;return true;}
 const gRef=craftId(itA)===rec.on?refA:(craftId(itB)===rec.on?refB:null);if(!gRef)return false;const oRef=gRef===refA?refB:refA;const g=refItem(gRef),other=refItem(oRef);
 if(!g||!["weapon","armor","charm"].includes(g.kind))return false;
 const M=AFFIXES.find(a=>a.id===rec.mod);if(!M)return false;const T=M.twin?AFFIXES.find(a=>a.id===M.twin):null;
 if((g.affixes||[]).some(a=>a&&(a.id===M.id||(T&&a.id===T.id)))){log(M161_LINES.dup,"dim");combineMark=null;return true;}
 if((g.affixes||[]).length>=M161_TUNE.maxMods){log(M161_LINES.full,"dim");combineMark=null;return true;}
 refConsume(oRef);if(oRef.src==="equip")log("You strip a worn piece off to feed it into the project. Bold.","dim");
 if(Math.random()>m161Base(rec)){log(M161_LINES.failKeep.replace("{g}",g.name),"red");_m161Fail(rec,[[oRef,other]]);return true;}
 const cursed=Math.random()<m161CurseP();const add=(cursed&&T)?T:M;
 g.affixes=(g.affixes||[]).concat([add]);g.idd=true;_m161Rar(g);if(typeof sfxCraft==="function")sfxCraft();
 log("CRAFTED: "+g.name+", now "+add.name+"!","gold");if(cursed)log(M161_LINES.curse+" ("+add.name+": "+add.desc.replace(/ A crafted mod gone wrong \(MOB-161\)\./,"")+")","red");
 let eat=null;
 if(rec.m161==="both"){const s=cursed?rec.cst:rec.st;if(s&&STATUSES[s.id]){applyStatus(s.id,s.turns);log("Dad: "+STATUSES[s.id].name+" ("+s.turns+" turns).",STATUSES[s.id].bad?"red":"grn");}
  const eid=cursed?rec.ceat:rec.eat;if(eid){const c=mkConsumable(eid);if(c&&c.id){if(!cursed&&rec.eatStrip)for(const k of rec.eatStrip)delete c[k];revealConsumable(eid);eat=c;}}}
 if(rec.line&&!cursed)log(rec.line,"dim");
 craftLearn(rec);mugEv("craftOk",rec);combineMark=null;_m161Last=g;
 if(eat)useConsumable({it:eat,qty:1});
 return true;}
function m161HornTick(){const H=game.m161Horn;if(!H)return;if(H.d!==game.depth||mode!==State.PLAY){game.m161Horn=null;return;}if(game.turn===H.t)return;H.t=game.turn;H.n--;
 addFX({kind:"ring",cx:H.x,cy:H.y,r:M144_TUNE.horn+0.5,t:0,life:20,big:true});addFX({kind:"bang",x:H.x,y:H.y,t:0,life:24,text:"HONK"});
 const n=m144Noise(H.x,H.y,"horn");log("The taped-down air horn is still going. HONK."+((n.w+n.s)?" Something else heard it.":""),"gold");if(H.n<=0){game.m161Horn=null;log("The air horn finally runs out of air. The silence is somehow louder.","dim");}}
/* MOB-40 T1-03: thrown items that come back on their own. */
function returnTick(){m161HornTick();/* MOB-161 */if(!game.returning||!game.returning.length)return;const keep=[];for(const r of game.returning){r.t--;if(r.t>0){keep.push(r);continue;}if(addItem(r.it))log("The "+r.it.name+" comes back. Return address included. It is in your bag.","gold");else{game.loot.push({x:game.px,y:game.py,item:r.it});log("The "+r.it.name+" comes back and lands at your feet. The bag is full. It does not judge.","gold");}}game.returning=keep;}
/* MOB-40 T2-12: worn gear with blindOnHit (percent) can blind a creature that hits Dad, for 3 turns. */
function blindOnHitCheck(e){for(const g of eqList()){if(g&&g.blindOnHit&&Math.random()*100<g.blindOnHit&&e.hp>0){e.blind=Math.max(e.blind||0,3);log("The "+g.name+" catches the light. "+e.def.name+" is blinded.","gold");return;}}}
/* ===== dadisms ===== */
function adjEnemies(){return game.enemies.filter(e=>Math.abs(e.x-game.px)+Math.abs(e.y-game.py)===1);}
/* MOB-44 (2026-11-13): on compact (phone) layouts in-game text names buttons, never keys. kbTxt(desktop,phone). */
function kbTxt(d,p){return (typeof COMPACT!=="undefined"&&COMPACT)?p:d;}
function weaponReach(){return(game.equip&&game.equip.weapon&&game.equip.weapon.reach)||1;}
/* MOB-08 (2026-11-16, reach rule A): a reach weapon strikes any visible enemy within its reach in any direction
   (Chebyshev distance, so diagonals count like the straight lines), when the straight line to it is clear: walls,
   closed doors, the vendor, fountains and other enemies in between block. Used by the phone target box (ui.js
   tgtTargets/tgtAttack) and by desktop click attacks (input.js canvasTap). Pressing a direction keeps its old rule. */
function reachLineClear(tx,ty){const x0=game.px,y0=game.py,ax=tx-x0,ay=ty-y0,n=Math.max(Math.abs(ax),Math.abs(ay));
 for(let i=1;i<n;i++){const x=x0+Math.sign(ax)*Math.round(Math.abs(ax)*i/n),y=y0+Math.sign(ay)*Math.round(Math.abs(ay)*i/n);
  if(x<0||y<0||x>=MAP_W||y>=MAP_H||game.floor.grid[y][x]===1)return false;
  const d=doorAt(x,y);if(d&&!d.open)return false;
  if(game.vendor&&game.vendor.x===x&&game.vendor.y===y)return false;
  if(game.fountains&&game.fountains.some(f=>f.x===x&&f.y===y))return false;
  if(game.healFountains&&game.healFountains.some(f=>f.x===x&&f.y===y))return false;
  if(_m125At(x,y))return false;/* MOB-125 */
  if(m128At(x,y))return false;/* MOB-128 */
  if(game.enemies.some(z=>z.x===x&&z.y===y))return false;}
 return true;}
function reachDist(e){return Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py));}
function inReach(e){if(!game||!e||e.isDog||!game.floor)return false;const r=reachDist(e);if(r<1||r>weaponReach())return false;
 if(!(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x]))return false;return r===1||reachLineClear(e.x,e.y);}
/* Strike enemy e if it is in reach. Returns true when the attempt was handled (a turn may have passed). Adjacent and
   straight-line targets go through tryMove (same step as pressing that direction); others strike directly. */
function reachStrike(e){if(mode!==State.PLAY||pendingConfirm||!inReach(e))return false;
 const ax=e.x-game.px,ay=e.y-game.py,r=reachDist(e);
 if(r===1||ax===0||ay===0||Math.abs(ax)===Math.abs(ay)){tryMove(Math.sign(ax),Math.sign(ay));return true;}
 if(napBlocked())return true;clearScanMessages();
 const wn=game.equip&&game.equip.weapon?game.equip.weapon.name:"Your weapon";
 log(wn+" strikes at range "+r+"!","gold");
 if(attack(e))return true;endTurn();return true;}
function castDadism(id){const d=m126Dz(m102Dz(DADISMS.find(x=>x.id===id)));/* MOB-102, MOB-126 */if(!d)return;if(game.moxie<d.cost){log("Not enough Patience for "+d.name+".","red");return;}mugEv("dzStart");/* MOB-121 G03 */game.moxie-=d.cost;if(game.statuses.doubt){delete game.statuses.doubt;log("You say the Dadism out loud. The email loses its grip. Per My Previous Email: cleared.","grn");}/* MOB-69 */
 if(d.kind==="dmg"){const t=adjEnemies()[0];if(!t){log("Nothing close enough.","dim");game.moxie+=d.cost;return;}const dm=m164Dmg(t,d.power+Math.floor(effWis()/2));/* MOB-164 */t.hp-=dm;t.shownHP=true;discover(t.def,game.depth);addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:10,color:"#f0a040"});log(d.name+"! "+t.def.name+" takes "+dm+".","gold");if(t.hp<=0){gainXP(t.def.xp);game.gold+=t.def.gold;m99Drop(t);/* MOB-99 */game.enemies=game.enemies.filter(x=>x!==t);}}
 else if(d.kind==="heal"){game.hp=Math.min(game.maxhp,game.hp+d.power);addFX({kind:"blast",cells:[{x:game.px,y:game.py}],t:0,life:10,color:"#5fbf4f"});log(d.name+". +"+d.power+" HP.","grn");
  if(d.id==="butterscotch"){const A=game.ally;if(A&&A.following&&A.hp>0&&A.hp<A.maxhp){const b=A.hp;A.hp=Math.min(A.maxhp,A.hp+d.power);addFX({kind:"blast",cells:[{x:A.x,y:A.y}],t:0,life:10,color:"#5fbf4f"});log(allyName()+" gets one too, from the other pocket. +"+(A.hp-b)+" HP ("+A.hp+"/"+A.maxhp+").","grn");}}/* MOB-102 (KBP 2026-12-09): the companion's share costs nothing extra */}
 else if(d.kind==="buff"){applyStatus(d.status,d.turns);log(d.name+" — "+STATUSES[d.status].name+".","blu");}
 else if(d.kind==="stun"){const t=adjEnemies()[0];if(!t){log("No target.","dim");game.moxie+=d.cost;return;}t.stun=d.turns;addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:10,color:"#7fb0e8"});log(d.name+". "+t.def.name+" freezes.","blu");}
 else if(d.kind==="rootall"){for(const e of game.enemies)e.root=d.turns;log(d.name+". Everything pauses to update.","blu");}
 else if(d.kind==="rootview"){/* MOB-102 This Was All Fields: foes in view stop */let n=0;for(const e of game.enemies)if(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x]){e.root=d.turns;n++;}if(!n){log("He describes the pasture to an empty room. It was a lovely pasture. Nobody was here to stop for it.","dim");game.moxie+=d.cost;return;}log(d.name+". "+n+" foe"+(n===1?"":"s")+" stop"+(n===1?"s":"")+" to picture the pasture. "+d.turns+" turns.","blu");}
 else if(d.kind==="blind"){for(const e of adjEnemies()){e.blind=d.turns;addFX({kind:"blast",cells:[{x:e.x,y:e.y}],t:0,life:8,color:"#ffffff"});}log(d.name+". Spots everywhere.","blu");}
 else if(d.kind==="scan"){for(let y=0;y<MAP_H;y++)for(let x=0;x<MAP_W;x++)game.seen[y][x]=true;game.globalReveal=true;log(d.name+". The whole floor, and every threat, revealed.","gold");}
 else if(d.kind==="repair"){if(!m146Dz(d)){game.moxie+=d.cost;return;}}/* MOB-146 */
 else if(d.kind==="slow"){if(!m157Cast(d)){game.moxie+=d.cost;return;}}/* MOB-157 */
 else if(d.kind==="aoe"){const cells=[];let n=0;for(const e of game.enemies)if(Math.abs(e.x-game.px)+Math.abs(e.y-game.py)<=3){e.hp-=m164Dmg(e,d.power);/* MOB-164 */e.shownHP=true;discover(e.def,game.depth);cells.push({x:e.x,y:e.y});n++;}game.enemies=game.enemies.filter(e=>e.hp>0);addFX({kind:"blast",cells:ringCells(game.px,game.py,3),t:0,life:12,color:"#b06fd0"});log(d.name+" hits "+n+" foe(s) for "+d.power+". Effects increase yearly.","gold");}
 else if(d.kind==="random"){const r=Math.random();if(r<0.60){
  // 60% — positive effects pool (randomized)
  const posRoll=Math.random();
  const t=adjEnemies()[0];
  if(posRoll<0.25&&t){t.hp-=12;t.shownHP=true;addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:10,color:"#f0c040"});log("Improvised Solution! A controlled blast: 12 damage to "+t.def.name+".","gold");if(t.hp<=0){gainXP(t.def.xp);game.gold+=t.def.gold;m99Drop(t);/* MOB-99 */game.enemies=game.enemies.filter(x=>x!==t);}}
  else if(posRoll<0.45){game.hp=Math.min(game.maxhp,game.hp+8);addFX({kind:"blast",cells:[{x:game.px,y:game.py}],t:0,life:8,color:"#5fbf4f"});log("Improvised field dressing! +8 HP. You would not recommend this to a physician.","grn");}
  else if(posRoll<0.60){applyStatus("guard",4);log("Improvised shield! DEF +2 for 4 turns. It's held together with duct tape. The duct tape is doing great.","blu");}
  else if(posRoll<0.73){game.moxie=Math.min(game.maxmoxie,game.moxie+4);log("Improvised confidence boost! +4 Patience. Sometimes you just need to commit to the bit.","blu");}
  else if(posRoll<0.85&&t){t.stun=3;addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:8,color:"#7fb0e8"});log("Improvised stun! "+t.def.name+" is confused for 3 turns. It worked exactly as intended, which was not intentional.","gold");}
  else{for(const e of game.enemies)if(Math.abs(e.x-game.px)+Math.abs(e.y-game.py)<=2){e.hp-=m164Dmg(e,6);/* MOB-164 */e.shownHP=true;}game.enemies=game.enemies.filter(e=>e.hp>0);addFX({kind:"blast",cells:ringCells(game.px,game.py,2),t:0,life:10,color:"#f09030"});log("Improvised area effect! Something explodes outward (6 dmg, radius 2). You did not plan this. It worked anyway.","gold");}
 }else if(r<0.95){
  // 35% — negative effects pool
  const negRoll=Math.random();
  if(negRoll<0.40){game.hp=Math.max(1,game.hp-4);log("It gets WORSE. -4 HP. The improvisation improvised back.","red");}
  else if(negRoll<0.65){applyStatus("hangry",3);log("Side effect: sudden onset irritability. ATK -1 for 3 turns. You're hungry now. Where did that come from.","red");}
  else if(negRoll<0.85){if(game.hunger<(game.hungerCap||100)-20)game.hunger=Math.min((game.hungerCap||100),game.hunger+20);log("Backfire: the solution consumed all your snacks somehow. Hunger up significantly.","red");}
  else{const slots=SLOTS.filter(s=>game.equip[s]);if(slots.length){const rs=slots[Math.floor(Math.random()*slots.length)];log("The improvisation attempts to improve your "+rs+" slot. Your "+rs+" slot does not improve. The "+rs+" slot is, if anything, worse now.","red");}else{game.hp=Math.max(1,game.hp-3);log("Improvised chaos: -3 HP. No equipment to punish. You'll do.","red");}}
 }else{
  // 5% — weird neutral/structural
  const weirdRoll=Math.random();
  if(weirdRoll<0.5){game.maxhp+=4;game.hp=game.maxhp;log("Somehow STRUCTURAL. +4 max HP. This should not have happened. Dad Science.","gold");}
  else{game.per++;log("The improvisation reveals a gap in the wall you'd never noticed. +1 PER permanently. You cannot replicate this.","gold");}
 }}
 else if(d.kind==="knockback"){const t=adjEnemies()[0];if(!t){log("Nothing adjacent to send flying.","dim");game.moxie+=d.cost;return;}const bx=Math.sign(t.x-game.px),by=Math.sign(t.y-game.py);let tx=t.x,ty=t.y,steps=0;while(steps<(d.power||3)){const nx=tx+bx,ny=ty+by;if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H||game.floor.grid[ny][nx]===1||game.enemies.some(z=>z!==t&&z.x===nx&&z.y===ny))break;tx=nx;ty=ny;steps++;}t.x=tx;t.y=ty;addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:10,color:"#c0c040"});log(d.name+"! "+t.def.name+" stumbles backward "+steps+" tile(s).","gold");}
 if(hasStatus("sec47")){delete game.statuses.sec47;log("Section 47: one Dadism, processed at double the Patience. The fee is non-refundable. The matter is closed.","dim");}/* MOB-126 */
 mugEv("dadism",id);/* MOB-110 */closeOverlays();endTurn();}
function ringCells(cx,cy,r){const a=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r)a.push({x:cx+dx,y:cy+dy});return a;}
function gainDadism(id){if(!id)return false;const d=DADISMS.find(x=>x.id===id);if(!d)return false;if(game.dadisms.includes(id)){log("You already know: "+d.name+". The scroll nods, impressed.","dim");return false;}game.dadisms.push(id);log("DADISM LEARNED: "+d.name+"! Added to the Book of Dadvice.","gold");if(ovDad&&typeof buildDad==="function")buildDad();syncUI();return true;}
/* ===== Family Dog encounter ===== */
function dogEncounter(e){
 const r=Math.random();
 const foods=["casserole","granola","jerky","meatball"];
 if(r<1/3){
  const foodId=foods[Math.floor(Math.random()*foods.length)];
  game.loot.push({x:e.x,y:e.y,item:mkConsumable(foodId)});
  log("The dog drops food at your feet. You elect not to ask where it came from. Good dog. Probably.","grn");
 }else if(r<2/3){
  const food=game.inv.find(en=>en.it.kind==="consumable"&&en.it.nourish);
  if(food){const nm=food.it.name;removeEntry(food,1);log("The dog steals your "+nm+" with catastrophic precision and does not look even slightly sorry.","red");}
  else{log("The dog sniffs your inventory, finds nothing edible, and judges you quietly for this.","dim");}
 }else{
  log("The dog licks your face once, solemnly, with great conviction. Nothing else happens. You feel strangely okay.","blu");
 }
 const nearby=game.enemies.filter(en=>en!==e&&Math.abs(en.x-e.x)+Math.abs(en.y-e.y)<=6);
 if(nearby.length){const tgt=nearby[Math.floor(Math.random()*nearby.length)];log("The dog chases the "+tgt.def.name+" with enormous enthusiasm. It will not be seen again on this floor.","gold");game.enemies=game.enemies.filter(x=>x!==tgt);}
 game.enemies=game.enemies.filter(x=>x!==e);
 log("The dog departs. Its alignment remains Chaotic Neutral.","dim");
 endTurn();}

/* ===== Ally recruit + follow + combat ===== */
function allyEncounter(){
 if(!game.ally)return;
 const def=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;
 if(!def)return;
 // Recruit side quest gate: must be completed before they'll follow.
 if(def.quest&&!game.ally.questDone){
  huntQuestSweep();/* MOB-58 */
  if(!game.ally.questDone){
  if(!game.ally.questOffered){game.ally.questOffered=true;log(def.name+": "+def.intro,"gold");log(def.name+": \""+def.quest.text+"\"","gold");}
  else{log(def.name+" is still waiting on you. \""+def.quest.text+"\"","dim");}
  if(def.quest.type==="fetch")_m111FetchHint(def);/* MOB-111 */
  if(def.quest.type==="hunt"){let el=_huntLive(def.id);const fresh=!el;if(!el)el=_spawnHuntElite(def,Math.random);
   if(el)log(def.name+(fresh?" squints into the distance. \"It moved. Big one, off to the ":" nods. \"Big one. Off to the ")+_huntDir(game.ally.x,game.ally.y,el.x,el.y)+". You'll know it when it hits you.\"","gold");}
  endTurn();return;}}
 if(!game.allyMet.includes(def.id))game.allyMet.push(def.id);
 game.ally.following=true;
 if(!game.ally.questOffered)log(def.name+": "+def.intro,"gold");
 if(def.quest)log(def.name+": \""+(def.quest.doneText||"Alright. Let's go.")+"\"","gold");
 log(def.name+" joins you. ATK "+def.atk+" DEF "+def.def+" HP "+def.hp+".","grn");mugEv("recruit");/* MOB-110 */
 endTurn();}
/* MOB-111 (2026-12-01): a fetch item no longer lies on the floor before the companion asks for it (a player found and drank
   Chad's beer first). buildFloor still makes the item with the same seeded draws but holds it in game._fetchHold (transient,
   not saved); the first time the companion asks, it is put down at the held spot (or a free spot elsewhere if that one is
   taken) and the companion points the way. If the item is gone later (or the hold was lost on Continue), a new one is placed.
   Uses Math.random only, so Seeded floors keep their layout. An item already in the bag from an older floor still counts. */
function _m111FetchItem(def){return game.loot.find(l=>l.item&&l.item.questFor===def.id)||null;}
function _m111FetchHint(def){if(!game.ally||game.ally.questDone)return;
 if(game.inv&&game.inv.some(e=>e&&e.it&&e.it.questFor===def.id)){game.ally.questDone=true;log(def.name+": \"Oh, you already HAVE one. Respect.\"","gold");return;}
 let l=_m111FetchItem(def);const f=game.floor;
 if(!l&&f&&f.rooms&&f.rooms.length){const h=game._fetchHold;game._fetchHold=null;
  const busy=(x,y)=>!(f.grid[y]&&f.grid[y][x]===0)||onStairs(x,y)||(x===game.px&&y===game.py)||game.enemies.some(e=>e.x===x&&e.y===y)||(game.ally&&game.ally.x===x&&game.ally.y===y)||game.loot.some(o=>o.x===x&&o.y===y)||(typeof doorAt==="function"&&doorAt(x,y))||(game.vendor&&game.vendor.x===x&&game.vendor.y===y);
  let it=(h&&h.id===def.id&&h.depth===game.depth)?h.item:null,x=-1,y=-1;
  if(it&&!busy(h.x,h.y)){x=h.x;y=h.y;}
  else{const rooms=f.rooms.slice().reverse();for(let t=0;t<60&&x<0;t++){const r=rooms[t%rooms.length];if(!r)continue;const cx=r.x+1+Math.floor(Math.random()*Math.max(1,r.w-2)),cy=r.y+1+Math.floor(Math.random()*Math.max(1,r.h-2));if(busy(cx,cy))continue;if(Math.max(Math.abs(cx-game.px),Math.abs(cy-game.py))<4&&t<40)continue;x=cx;y=cy;}}
  if(x>=0){if(!it){const tpl=def.quest.itemKind==="charm"?CHARMS.find(c=>c.id===def.quest.itemId):null;it=tpl?mkGear(tpl,"charm",Math.random,true):mkConsumable(def.quest.itemId);it.questFor=def.id;}
   l={x,y,item:it};game.loot.push(l);}}
 if(l){const d=_huntDir(game.ally.x,game.ally.y,l.x,l.y);log(d==="right here"?def.name+" points at the floor. \"Right there. How did you miss that.\"":def.name+" points vaguely to the "+d+". \"Pretty sure I saw one over that way.\"","gold");}}
// Fetch-quest completion check — called when the player picks up a floor item.
function tryCompleteFetchQuest(item){
 if(!item||!item.questFor||!game.ally||game.ally.following||game.ally.questDone)return;
 if(game.ally.defId!==item.questFor)return;
 const def=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===item.questFor):null;
 if(!def||!def.quest||def.quest.type!=="fetch")return;
 game.ally.questDone=true;
 log(def.name+": \"That's the one — nice work.\"","gold");}
/* MOB-58 (2026-11-15): the hunt target can go missing (the first spot was the stairs, the app was closed and the floor rebuilt on
   Continue, the family dog chased it off, or a Dadism or the companion finished it). huntQuestSweep() (start of endTurn and of
   allyEncounter) completes the quest when the tracked target died by any means; allyEncounter puts a new target on the floor
   when none is alive and says which way it is. game._huntRef is transient (not saved). No seeded RNG is used. */
function _huntLive(id){return game.enemies.find(e=>e.isQuestElite&&e.questFor===id&&e.hp>0)||null;}
function _spawnHuntElite(adef,rng){const f=game.floor;if(!f||!f.rooms||!f.rooms.length)return null;rng=rng||Math.random;
 const busy=(x,y)=>onStairs(x,y)||(x===game.px&&y===game.py)||game.enemies.some(e=>e.x===x&&e.y===y)||(game.ally&&game.ally.x===x&&game.ally.y===y)||!(f.grid[y]&&f.grid[y][x]===0)||(typeof doorAt==="function"&&doorAt(x,y));
 const rooms=f.rooms.slice().reverse();
 for(let t=0;t<60;t++){const r=rooms[t%rooms.length];if(!r)continue;const x=r.x+1+Math.floor(rng()*Math.max(1,r.w-2)),y=r.y+1+Math.floor(rng()*Math.max(1,r.h-2));
  if(busy(x,y))continue;if(Math.max(Math.abs(x-game.px),Math.abs(y-game.py))<4&&t<40)continue;
  const cdef=pickCreature(game.depth,rng);if(!cdef)return null;const qe=mkEnemy(cdef,x,y,false);qe.hp=Math.round(qe.hp*1.6);qe.maxhp=qe.hp;qe.scaledAtk=Math.round((qe.scaledAtk||cdef.atk)*1.3);qe.isQuestElite=true;qe.questFor=adef.id;game.enemies.push(qe);game._huntRef=qe;return qe;}
 return null;}
function _huntDir(fx,fy,tx,ty){const dx=tx-fx,dy=ty-fy;if(!dx&&!dy)return"right here";const a=(Math.atan2(dy,dx)*180/Math.PI+360+22.5)%360;return["east","southeast","south","southwest","west","northwest","north","northeast"][Math.floor(a/45)];}
function huntQuestSweep(){if(!game||!game.ally||game.ally.following||game.ally.questDone)return;const def=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;if(!def||!def.quest||def.quest.type!=="hunt")return;
 const el=_huntLive(def.id);if(el){game._huntRef=el;return;}const r=game._huntRef;if(r&&r.hp<=0&&r.questFor===def.id)tryCompleteHuntQuest(r);game._huntRef=null;}
// Hunt-quest completion check — called when a quest-tagged elite creature is defeated.
function tryCompleteHuntQuest(e){
 if(!e||!e.isQuestElite||!e.questFor||!game.ally||game.ally.following||game.ally.questDone)return;
 if(game.ally.defId!==e.questFor)return;
 const def=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===e.questFor):null;
 if(!def||!def.quest||def.quest.type!=="hunt")return;
 game.ally.questDone=true;
 log(def.name+": \"That's the one I meant. Nicely done.\"","gold");}

const ALLY_LEASH=3;
function allyName(){const def=typeof ALLIES!=="undefined"&&game.ally?ALLIES.find(a=>a.id===game.ally.defId):null;return def?def.name:"Your companion";}
// Issue a tactical order to the active ally. Does NOT cost the player a turn.
function orderAlly(x,y){
 if(!game.ally||!game.ally.following){log("No companion to direct right now.","dim");return false;}
 if(!(game.vis&&game.vis[y]&&game.vis[y][x])){log("You can't signal your companion to a place you can't see.","dim");return false;}
 const en=game.enemies.find(e=>e.x===x&&e.y===y&&!e.isDog);
 if(en){game.allyOrder={type:"attack",target:en};log(allyName()+": \"On it.\" — ordered to engage the "+en.def.name+".","grn");syncUI();return true;}
 const grid=game.floor&&game.floor.grid;const walkable=grid&&grid[y]&&grid[y][x]!==1&&grid[y][x]!==undefined&&!(doorAt(x,y)&&!doorAt(x,y).open);
 if(walkable||(x===game.px&&y===game.py)){game.allyOrder={type:"move",x,y};log(allyName()+": \"Heading there.\" — ordered to hold that position.","grn");syncUI();return true;}
 log("Your companion stares at the wall you just pointed at. Nothing happens.","dim");return false;}
function allyStepToward(tx,ty){
 const A=game.ally;const dx=Math.sign(tx-A.x),dy=Math.sign(ty-A.y);
 const adx=Math.abs(tx-A.x),ady=Math.abs(ty-A.y);
 const steps=adx>=ady?[[dx,0],[0,dy]]:[[0,dy],[dx,0]];
 for(const [mx,my] of steps){if(mx===0&&my===0)continue;const nx=A.x+mx,ny=A.y+my;if(canStep(nx,ny)){A.x=nx;A.y=ny;return true;}}
 return false;}
function allyHit(def,t){m89Tag(t);/* MOB-89 */if(typeof allyAnimAttack==="function"&&game.ally)allyAnimAttack(t.x-game.ally.x,t.y-game.ally.y);/* MOB-61 attack lunge (visual only) */
 const dmg=Math.max(1,allyAtk(def)-Math.floor(t.def.def/3));/* MOB-60: base ATK + worn gear */t.hp-=dmg;t.shownHP=true;addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:6,color:"#37b0b0"});log(def.name+" hits "+t.def.name+" for "+dmg+".","dim");if(def.dtype&&t.hp>0&&Math.random()<DT_PROC_CREATURE)dtApplyUnit(t,def.dtype);/* MOB-69 (no companion has a type yet) */
 if(t.hp<=0){log(t.def.name+" defeated by "+def.name+".","gold");gainXP(Math.floor(t.def.xp/2));t.m89Paid=true;if((t.def.xp||0)>0&&game.ally&&game.ally.following){log(def.name+" earns +"+t.def.xp+" companion XP for the finishing blow.","dim");m89Gain(t.def.xp);}/* MOB-89 */game.gold+=Math.floor(t.def.gold/2);tryCompleteHuntQuest(t);game.enemies=game.enemies.filter(x=>x!==t);if(game.allyOrder&&game.allyOrder.type==="attack"&&game.allyOrder.target===t)game.allyOrder=null;}}
function allySufferAdjacent(def){
 const A=game.ally;if(!A)return;/* MOB-162: creatures now hit the companion on their own turn (m162Try), so no damage is dealt here */
 if(A.hp<=0){allyFall(def);/* MOB-60: logs the defeat and drops the kit + bag */}}
function allyTurn(){if(!game.ally||!game.ally.following)return;const n=m157AllyActs();/* MOB-157: companion speed */if(n<1){m157AllyIdle();return;}_m157AllyTurn();if(n>1&&mode===State.PLAY)m157AllyExtra();}
function _m157AllyTurn(){
 if(!game.ally||!game.ally.following)return;
 const def=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;
 if(!def)return;
 const A=game.ally;
 // Little Timmy asks the questions every dad knows. You do not have to answer.
 if(def.id==="little_timmy"&&typeof TIMMY_QUESTIONS!=="undefined"&&Math.random()<0.12){log("Little Timmy: \""+TIMMY_QUESTIONS[Math.floor(Math.random()*TIMMY_QUESTIONS.length)]+"\"","dim");}
 {const _dt=dtTickUnit(A,true,def);/* MOB-69 */if(_dt==="dead"){allyFall(def);/* MOB-60 */return;}if(_dt==="skip"){allySufferAdjacent(def);return;}if(A.dFrozen>0){A.dFrozen--;const _fa=allyStance()!=="passive"?game.enemies.find(en=>!en.isDog&&Math.abs(en.x-A.x)+Math.abs(en.y-A.y)===1):null;log(def.name+" is Frozen Solid and stays put.","dim");if(_fa)allyHit(def,_fa);else allySufferAdjacent(def);return;}}
 allyAbilityTick(def);/* MOB-28 */
 // Validate any active order
 let order=game.allyOrder;
 if(order){
  if(order.type==="attack"){if(!order.target||!game.enemies.includes(order.target)||order.target.hp<=0){game.allyOrder=null;order=null;}}
  else if(order.type==="move"){if(A.x===order.x&&A.y===order.y){game.allyOrder=null;order=null;log(def.name+" holds the position you indicated.","dim");}}
 }
 // 1) Attack order — chase the named target, ignore the leash
 if(order&&order.type==="attack"){const t=order.target;if(Math.abs(t.x-A.x)+Math.abs(t.y-A.y)===1){allyHit(def,t);return;}allyStepToward(t.x,t.y);allySufferAdjacent(def);return;}
 // 2) Move order — walk to the spot, ignore the leash
 if(order&&order.type==="move"){allyStepToward(order.x,order.y);allySufferAdjacent(def);return;}
 // 3) MOB-28: stance AI. Aggressive: anything Dad can see (within ALLY_AGGRO_RANGE) or anything close to the companion. Neutral: only a creature that has attacked Dad. Passive: never attacks, keeps clear of creatures.
 const st=allyStance();
 if(st==="passive"){if(!allyKeepClear())allyCatchUp();allySufferAdjacent(def);return;}
 const foes=allyFoes(st);
 const adj=foes.find(en=>Math.abs(en.x-A.x)+Math.abs(en.y-A.y)===1);
 if(adj){allyHit(def,adj);return;}
 const tgt=foes.sort((a,b)=>(Math.abs(a.x-A.x)+Math.abs(a.y-A.y))-(Math.abs(b.x-A.x)+Math.abs(b.y-A.y)))[0];
 if(tgt){allyStepToward(tgt.x,tgt.y);allySufferAdjacent(def);return;}
 allyCatchUp();
 allySufferAdjacent(def);}
/* ===== MOB-28: companion stance, door following, abilities ===== */
const ALLY_AGGRO_RANGE=6,ALLY_PASSIVE_GAP=2,ALLY_ABILITY_GAP=[20,30];
const ALLY_STANCES=[["aggressive","Aggressive","attacks anything you can see, or anything that gets close"],["neutral","Neutral","only fights a creature that attacks you"],["passive","Passive","stays back and keeps out of fights"]];
const ALLY_STANCE_LINES={aggressive:'{name}: "Say no more." Stance: Aggressive. Anything you can see is now a personal matter.',neutral:'{name}: "I\'ve got your back." Stance: Neutral. They fight whatever fights you.',passive:'{name}: "I\'ll be over here. Supportively." Stance: Passive. They stay out of the fight.'};
// New companions and companions from older saves start Neutral.
function allyStance(){const s=game&&game.ally&&game.ally.stance;return s==="aggressive"||s==="passive"?s:"neutral";}
function allyStanceLabel(){const s=allyStance();return (ALLY_STANCES.find(x=>x[0]===s)||ALLY_STANCES[1])[1];}
function allyFoes(st){const A=game.ally;return game.enemies.filter(en=>{if(en.isDog||en.hp<=0||en.mood==="calm"/* MOB-74 */)return false;const md=Math.abs(en.x-A.x)+Math.abs(en.y-A.y);
 if(st==="aggressive"){const seen=!!(game.vis&&game.vis[en.y]&&game.vis[en.y][en.x]);return (seen&&md<=ALLY_AGGRO_RANGE)||Math.max(Math.abs(en.x-A.x),Math.abs(en.y-A.y))<=2;}
 return !!en.hitDad&&md<=ALLY_AGGRO_RANGE;});}
// Passive: when a creature is within ALLY_PASSIVE_GAP tiles, step to the free neighbouring tile farthest from creatures (ties: closer to Dad); true = it handled its turn.
function allyKeepClear(){const A=game.ally;const foes=game.enemies.filter(en=>!en.isDog&&en.hp>0);if(!foes.length)return false;
 const gap=(x,y)=>Math.min.apply(null,foes.map(en=>Math.max(Math.abs(en.x-x),Math.abs(en.y-y))));
 const cur=gap(A.x,A.y);if(cur>ALLY_PASSIVE_GAP)return false;
 let best=null,bg=cur,bd=Infinity;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=A.x+dx,ny=A.y+dy;if(!canStep(nx,ny))continue;const g=gap(nx,ny),dd=Math.max(Math.abs(nx-game.px),Math.abs(ny-game.py));if(g>bg||(g===bg&&g>cur&&dd<bd)){best=[nx,ny];bg=g;bd=dd;}}
 if(best){A.x=best[0];A.y=best[1];}return true;}
// Path for a following companion: like bfsPath, but closed unlocked doors count as passable (it opens them on the way).
function _allyPath(x0,y0,x1,y1){if(game.traps&&game.traps.some(t=>t.known&&!t.sprung)){const p=_bfsPath(x0,y0,x1,y1,true,true);if(p)return p;}return _bfsPath(x0,y0,x1,y1,false,true);}
function _allyOpenDoor(d){d.open=true;d.openTurn=game.turn;d.playerWasOn=false;computeVis();if(game.vis&&game.vis[d.y]&&game.vis[d.y][d.x])log(d.gate?allyName()+" opens the gate to keep up. Nobody in this family has ever closed a gate behind them either.":allyName()+" opens the door to keep up. Nobody in this family has ever closed a door behind them.","dim");}
// Each companion's own helpful ability, tried roughly every 20-30 turns while following (free action; waits until it would actually help).
function allyAbilityTick(def){const A=game.ally,ab=def.ability;if(!A||!ab)return;
 if(!(A.abCd>=0))A.abCd=12;if(A.abCd>0){A.abCd--;return;}
 const inView=en=>!en.isDog&&en.hp>0&&!!(game.vis&&game.vis[en.y]&&game.vis[en.y][en.x]);let used=false;
 if(ab.kind==="heal"){if(game.hp<game.maxhp*0.7){const n=Math.max(1,Math.round(game.maxhp*ab.pct));game.hp=Math.min(game.maxhp,game.hp+n);log(ab.text.replace("{n}",n),"grn");used=true;}}
 else if(ab.kind==="snack"){if(Number.isFinite(game.hunger)&&game.hunger>=(game.hungerCap||100)*0.4){game.hunger=Math.max(0,game.hunger-ab.amount);log(ab.text,"grn");used=true;}}
 else if(ab.kind==="status"){if(game.enemies.some(inView)&&!hasStatus(ab.status)){applyStatus(ab.status,ab.turns);log(ab.text,"grn");used=true;}}
 else if(ab.kind==="stun"){const t=game.enemies.filter(en=>inView(en)&&!en.isBoss).sort((a,b)=>(Math.abs(a.x-game.px)+Math.abs(a.y-game.py))-(Math.abs(b.x-game.px)+Math.abs(b.y-game.py)))[0];if(t){t.stun=Math.max(t.stun||0,ab.turns);log(ab.text.replace("{foe}",t.def.name),"grn");used=true;}}
 if(used)A.abCd=ALLY_ABILITY_GAP[0]+Math.floor(Math.random()*(ALLY_ABILITY_GAP[1]-ALLY_ABILITY_GAP[0]+1));}
// Stance chooser: MORE > COMPANION on phones, the COMPANION button or the O key on desktop. Costs no turn.
// MOB-60: those now open the companion card (stance, gear, bag); the plain stance list stays as _m60StanceList.
function openStanceMenu(){if(typeof openAllyCard==="function"&&game&&game.ally&&game.ally.following){openAllyCard();return;}_m60StanceList();}
function _m60StanceList(){if(!game||!game.ally||!game.ally.following){log("No companion to brief right now. You give the pep talk to yourself. It goes fine.","dim");syncUI();return;}
 const cur=allyStance();
 openMenu("COMPANION STANCE &mdash; "+allyName()+'<br><span class="dim">Now: '+allyStanceLabel()+". Changing it costs no turn.</span>",ALLY_STANCES.map(s=>({label:"<b>"+s[1].toUpperCase()+"</b> &mdash; "+s[2]+(s[0]===cur?" (current)":""),fn:function(){setAllyStance(s[0]);}})));}
function setAllyStance(s){if(!game||!game.ally||!game.ally.following)return;game.ally.stance=(s==="aggressive"||s==="passive")?s:"neutral";log(ALLY_STANCE_LINES[allyStance()].replace("{name}",allyName()),"grn");saveRun();syncUI();}
/* MOB-10: when not fighting, the companion stays within ALLY_LEASH tiles (8-way count) of Dad: farther than that, it follows the walkable path
   (not a straight line into a wall) and jogs up to 2 tiles a turn until it is back in range. In range but more than ALLY_LEASH walking steps away
   (the other side of a wall), it takes one step along the path so it does not get left behind the next time Dad moves. */
function allyCatchUp(){const A=game.ally;const far=()=>Math.max(Math.abs(A.x-game.px),Math.abs(A.y-game.py));
 const stepTo=(tx,ty)=>{const p=_allyPath(A.x,A.y,tx,ty);const s=p&&p[0];if(s&&p.length>=1){const nx=A.x+s[0],ny=A.y+s[1],d=doorAt(nx,ny);if(d&&!d.open&&!d.locked){_allyOpenDoor(d);return true;}/* MOB-28 */if(canStep(nx,ny)){A.x=nx;A.y=ny;return true;}}return false;};
 const step=()=>{const p=_allyPath(A.x,A.y,game.px,game.py);const s=p&&p[0];if(s&&p.length>1){const nx=A.x+s[0],ny=A.y+s[1],d=doorAt(nx,ny);if(d&&!d.open&&!d.locked){_allyOpenDoor(d);return true;}/* MOB-28 */if(canStep(nx,ny)){A.x=nx;A.y=ny;return true;}}return allyStepToward(game.px,game.py);};
 const M=m149State(A);
 /* MOB-149: a drift off on its own, by lore; it ends at once when a creature comes into view or Dad is hit */
 if(M.drift){const D=M.drift;if(D.depth!==game.depth||m149FoeInView()||game.hp<D.hp||D.left<=0){M.drift=null;M.cu=far()>1;}
  else{D.left--;D.hp=game.hp;if(!(A.x===D.x&&A.y===D.y))stepTo(D.x,D.y);return;}}
 /* MOB-149: catching up, it keeps coming (up to 2 tiles a turn) until it stands right beside Dad; in a corridor it takes the tile behind him */
 if(far()>ALLY_LEASH)M.cu=true;
 if(M.cu){const G=m149Goal();for(let i=0;i<2;i++){if(G&&A.x===G.x&&A.y===G.y)break;if(!G&&far()<=1)break;if(!(G?stepTo(G.x,G.y):step()))break;}
  if((G&&A.x===G.x&&A.y===G.y)||far()<=1)M.cu=false;else if(far()<=ALLY_LEASH&&!m149Reach(A))M.cu=false;return;}
 if(far()<=ALLY_LEASH){const p=bfsPath(A.x,A.y,game.px,game.py);if(p?p.length>ALLY_LEASH:(Math.abs(A.x-game.px)+Math.abs(A.y-game.py)>ALLY_LEASH||!!_allyPath(A.x,A.y,game.px,game.py))){step();return;}/* MOB-28: a closed door between them in range: keep coming */
  const G=m149Goal();if(G&&!(A.x===G.x&&A.y===G.y)&&Math.abs(A.x-G.x)+Math.abs(A.y-G.y)===1&&stepTo(G.x,G.y))return;/* MOB-149: corridor, slip in behind Dad */
  m149MaybeDrift(A);return;}
 for(let i=0;i<2&&far()>ALLY_LEASH;i++){if(!step())break;}}
/* ===== MOB-149: companion following (beside Dad, swap, corridors, wandering by lore) =====
   In-memory only (game.ally._m149 and game._m149p are never written by saveRun), so sda_save_v4 is unchanged. The wander rolls use their own
   seeded stream (m149Roll), never Math.random, so floor layouts, Seeded/Daily runs and the harness's random sequence are not shifted. */
const M149_WANDER={
 little_timmy:{every:12,dist:6,turns:[3,6],line:'Little Timmy: "Dad! DAD. Come look at this rock."'},
 chad:{every:15,dist:5,turns:[3,5],line:'Chad drifts off, typing. He says "one sec" without looking up.'},
 uncle_ron:{every:15,dist:5,turns:[4,8],line:"Uncle Ron wanders off to find somewhere to sit. There is nowhere to sit."},
 karen_s:{every:20,dist:4,turns:[2,4],line:"Sharon goes to check on something. She comes back with information."},
 officer_doug:{every:30,dist:3,turns:[2,3],line:"Officer Doug walks a short perimeter. Out of habit. He is off-duty."}};
function m149State(A){if(!A._m149||typeof A._m149!=="object")A._m149={cu:false,drift:null};return A._m149;}
function m149Roll(k){return mulberry32(((game.seed|0)+Math.imul(game.depth|0,104729)+Math.imul(game.turn|0,7919)+Math.imul(k|0,31337))>>>0)();}
function m149FoeInView(){return game.enemies.some(en=>!en.isDog&&en.hp>0&&en.mood!=="calm"&&!!(game.vis&&game.vis[en.y]&&game.vis[en.y][en.x]));}
function m149Open(x,y){return x>=0&&y>=0&&x<MAP_W&&y<MAP_H&&game.floor.grid[y][x]!==1;}
function m149Corridor(x,y){let n=0;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]])if(m149Open(x+dx,y+dy))n++;return n<=2;}
/* where the companion should end up: in a corridor, the tile Dad just came from (if it is free); otherwise null = any tile beside him */
function m149Goal(){const P=game._m149p;if(!P||P.d!==game.depth||!m149Corridor(game.px,game.py))return null;
 if(Math.max(Math.abs(P.x-game.px),Math.abs(P.y-game.py))!==1)return null;const A=game.ally;if(A&&A.x===P.x&&A.y===P.y)return P;return canStep(P.x,P.y)?P:null;}
function m149Reach(A){const p=_allyPath(A.x,A.y,game.px,game.py);return !!p;}
/* Dad steps onto his companion's tile: they trade places in the same turn (BUG-050) */
function m149Swap(nx,ny){game._m149p={x:game.px,y:game.py,d:game.depth};const A=game.ally;if(!A||!A.following||A.x!==nx||A.y!==ny)return false;
 A.x=game.px;A.y=game.py;const M=m149State(A);M.cu=false;M.drift=null;return true;}
function m149MaybeDrift(A){const W=M149_WANDER[A.defId];if(!W||game.allyOrder||m149FoeInView())return;
 const every=W.every*(allyStance()==="passive"?2:1);if(m149Roll(1)*every>=1)return;
 const cand=[];for(let y=game.py-W.dist;y<=game.py+W.dist;y++)for(let x=game.px-W.dist;x<=game.px+W.dist;x++){const c=Math.max(Math.abs(x-game.px),Math.abs(y-game.py));if(c<2||!canStep(x,y))continue;if(game.traps&&game.traps.some(t=>t.x===x&&t.y===y&&!t.sprung))continue;if(game.stairs&&game.stairs.x===x&&game.stairs.y===y)continue;cand.push([x,y]);}
 if(!cand.length)return;const M=m149State(A);
 for(let k=0;k<6;k++){const c=cand[Math.floor(m149Roll(10+k)*cand.length)];const p=_allyPath(A.x,A.y,c[0],c[1]);if(!p||p.length>W.dist+3)continue;
  const n=W.turns[0]+Math.floor(m149Roll(20)*(W.turns[1]-W.turns[0]+1));M.drift={x:c[0],y:c[1],left:n,depth:game.depth,hp:game.hp};M.cu=false;
  if(game.vis&&game.vis[A.y]&&game.vis[A.y][A.x])log(W.line,"dim");return;}}


/* ===== FX ===== */
function addFX(f){game.fx.push(f);}
/* ===== leveling ===== */
function gainXP(n){game.xp+=n;while(game.xp>=game.xpNext){game.xp-=game.xpNext;levelUp();}}
function levelUp(){if(typeof sfxVibe==="function")sfxVibe("level");/* MOB-81 */game.level++;mugEv("level");/* MOB-110 */game.xpNext=Math.floor(game.xpNext*1.4)+4;game.maxhp+=6+game.level;game.hp=game.maxhp;game.maxmoxie++;game.moxie=game.maxmoxie;
 const cp=v=>Math.max(v||100,Math.min(250,(v||100)+2));game.hungerCap=cp(game.hungerCap);game.hydraCap=cp(game.hydraCap);/* MOB-88: a limit raised past 250 by skills is not pulled back down */
 const n=m88PtsFor(game.level);game.skillPts=(game.skillPts||0)+n;/* MOB-88: points replace the random +1 stat and the 1-of-3 talent pick */
 log("LEVEL UP! Lv"+game.level+". +HP, +"+n+" Dad Point"+(n===1?"":"s")+". Stamina growing.","gold");
 if(game.level%5===0)log("MILESTONE! Level "+game.level+". Inventory expanded. He carries more than anyone should. He is, somehow, more prepared.","gold");
 m88Nag();if(typeof m89Check==="function")m89Check();/* MOB-89: a capped companion catches up */m127LevelSpam();/* MOB-127 */}
/* ===== talents (N10) — since MOB-88 bought as Milestone Perks (m88BuyPerk) ===== */
function talentTierMult(level){const tier=Math.floor(level/5);return Math.max(1,Math.ceil(tier/2));}function applyTalent(t){if(!t)return;const e=t.eff||{};const tm=talentTierMult(game.level);
 if(e.str)game.str+=e.str*tm;
 if(e.def)game.def+=e.def*tm;
 if(e.per)game.per+=e.per*tm;
 if(e.wis)game.wis+=e.wis*tm;
 if(e.maxhp){const mhp=e.maxhp*tm;game.maxhp+=mhp;game.hp=Math.min(game.maxhp,game.hp+mhp);}
 if(e.maxmoxie){const mm=e.maxmoxie*tm;game.maxmoxie+=mm;game.moxie=Math.min(game.maxmoxie,game.moxie+mm);}
 if(e.hydraSlow)game.hydraSlow=(game.hydraSlow||0)+e.hydraSlow*tm;
 if(e.hungerCap)game.hungerCap=Math.min(300,(game.hungerCap||100)+e.hungerCap*tm);
 if(e.hydraCap)game.hydraCap=Math.min(300,(game.hydraCap||100)+e.hydraCap*tm);
 /* MOB-88: kneeMul/backMul are applied at each roll (m88Pain); written into kneeChance they were lost at the next stairs (BUG-047) */
 if(e.foodLuck)game.foodLuck=Math.min(0.40,(game.foodLuck||0)+e.foodLuck);
 if(e.lightStep)game.lightStep=true;
 game.talents=game.talents||[];game.talents.push(t.id);
 const tierLabel=talentTierMult(game.level)>1?" (Tier "+talentTierMult(game.level)+" — enhanced effect)":"";log("MILESTONE PERK acquired: "+t.name+tierLabel+". "+t.desc,"gold");}
/* ===== MOB-88: DAD SKILLS (tables M88_TREE, M88_PERKS, M88_HAPPENS in js/data.js; the sheet is js/skills.js) =====
   Run fields: game.skillPts (unspent points) and game.skills {nodeId:rank, pk:{talentId:tier at purchase}, used:[floors where Structurally
   Sound fired]}; bought perks are also in game.talents. Missing in older saves = 0 and {}: no back-pay, but a talent pick still waiting in an old
   save becomes 2 points. Flat stats are added to the saved stats when bought; everything else is read from game.skills where it applies.
   The weird branch only moves thresholds, never the number of seeded draws, so floor layouts for a seed stay the same. */
function m88r(id){const s=(typeof game!=="undefined"&&game)?game.skills:null;return s&&s[id]>0?s[id]|0:0;}
function m88PtsFor(lv){return lv%5===0?3:1;}
function m88Branch(id){return M88_TREE.find(b=>b.nodes.some(n=>n.id===id))||null;}
function m88Spent(b){return b.nodes.reduce((a,n)=>a+m88r(n.id),0);}
/* "" when the node's requirements are met, else what it still needs */
function m88Lock(id){const b=m88Branch(id);if(!b)return "Unknown.";const i=b.nodes.findIndex(n=>n.id===id),N=b.nodes;
 if(i===1||i===2)return m88r(N[0].id)?"":"Needs 1 rank in "+N[0].name+".";
 if(i===3)return (m88r(N[1].id)||m88r(N[2].id))?"":"Needs 1 rank in "+N[1].name+" or "+N[2].name+".";
 if(i===4){const L=[];if(game.level<M88_CAP_LEVEL)L.push("Dad Level "+M88_CAP_LEVEL+" (he is "+game.level+")");const s=m88Spent(b);if(s<M88_CAP_SPENT)L.push(M88_CAP_SPENT+" points in this branch ("+s+" so far)");return L.length?"Needs "+L.join(" and ")+".":"";}
 return "";}
function m88Can(id){const b=m88Branch(id),n=b&&b.nodes.find(x=>x.id===id);return !!(n&&(game.skillPts|0)>=1&&m88r(id)<n.max&&!m88Lock(id));}
function m88Buy(id){if(!game||mode!==State.PLAY||!m88Can(id))return false;const n=m88Branch(id).nodes.find(x=>x.id===id);if(!game.skills)game.skills={};
 game.skillPts--;game.skills[id]=m88r(id)+1;
 if(id==="a1")game.str++;else if(id==="a2")game.def++;else if(id==="a3"){game.maxhp+=6;game.hp=Math.min(game.maxhp,game.hp+6);}
 else if(id==="b1")game.wis++;else if(id==="b2"){game.maxmoxie+=2;game.moxie=Math.min(game.maxmoxie,game.moxie+2);}
 else if(id==="c1"){game.per++;computeVis();}else if(id==="c4"){game.hungerCap=Math.min(300,(game.hungerCap||100)+25);game.hydraCap=Math.min(300,(game.hydraCap||100)+25);}
 log("DAD SKILL: "+n.name+(n.max>1?" "+m88r(id)+"/"+n.max:"")+". "+n.desc,"gold");saveRun();syncUI();return true;}
function m88PerkLv(id){const p=M88_PERKS.find(x=>x[0]===id);return p?p[1]:0;}
function m88PerkOwned(id){return (game.talents||[]).includes(id);}
function m88PerkCan(id){const lv=m88PerkLv(id);return !!(lv&&game.level>=lv&&!m88PerkOwned(id)&&(game.skillPts|0)>=M88_PERK_COST);}
function m88BuyPerk(id){if(!game||mode!==State.PLAY||!m88PerkCan(id))return false;const t=TALENTS.find(x=>x.id===id);if(!t)return false;if(!game.skills)game.skills={};if(!game.skills.pk)game.skills.pk={};
 game.skillPts-=M88_PERK_COST;game.skills.pk[id]=talentTierMult(game.level);applyTalent(t);computeVis();saveRun();syncUI();return true;}
/* the level-up reminder; tapping the line opens the sheet (js/skills.js) */
function m88Nag(){const n=game.skillPts|0;if(n<1)return;log(n+" Dad Point"+(n===1?"":"s")+" unspent. The tree awaits."+kbTxt(" [E]"," Tap here, or MORE, then SKILLS."),"blu");messages[messages.length-1].m88=1;}
/* what each skill does where it applies */
function m88Refill(){const t=game.moxTick,r=m88r("b3");if(m102Gp())return r>=2?true:r===1?t%3!==0:t%2===0;return t%(r>=2?2:r===1?3:4)===0;}
function m88Dz(d){if(!d)return d;const r=m88r("b4"),l=d.id==="backinmyday"&&m88r("b5");if(!r&&!l)return d;const o=Object.assign({},d);if(r)o.cost=Math.max(1,(d.cost||0)-1);if(l){o.cost=1;o.power=(d.power||0)*2;}return o;}
function m88Pain(k){let m=Math.pow(0.75,m88r("a4"))*(m140("mat")?0.85:1)/* MOB-140 */;for(const id of (game.talents||[])){const t=TALENTS.find(x=>x.id===id),v=t&&t.eff&&t.eff[k==="knee"?"kneeMul":"backMul"];if(v)m*=v;}return m;}
function m88Brace(){if(!m88r("a5"))return false;const u=Array.isArray(game.skills.used)?game.skills.used:(game.skills.used=[]),k=_comedyKey();if(u.includes(k))return false;u.push(k);game.hp=1;log("STRUCTURALLY SOUND. Something in his lower back made a decision. For once, it was the right one. 1 HP left.","gold");return true;}
function m88Star(){if(!m88r("d5"))return;game.moxie=Math.min(game.maxmoxie,game.moxie+1);let g=0;if(Math.random()<0.25){g=5+Math.floor(Math.random()*11);game.gold+=g;game.moolahEarned=(game.moolahEarned||0)+g;}log("Main Character Energy: +1 Patience"+(g?" and "+g+" moolah. The universe pays in exposure and loose change.":". The universe pays in exposure."),"grn");}
/* D4: next line 45-75 turns after the last (its own stream), held until a quiet moment. Not saved: a Continue starts a new wait. */
function m88Tick(){if(!m88r("d4")||typeof M88_HAPPENS==="undefined")return;let h=game._m88H;if(!h){const r=mulberry32(((game.seed>>>0)^0x88D4D4D4)+game.depth*7919+(game.kills|0)*31);h=game._m88H={r:r,at:game.turn+20+Math.floor(r()*31),last:-1};}
 if(game.turn<h.at||!_m127Quiet())return;let i=Math.floor(h.r()*M88_HAPPENS.length);if(i===h.last)i=(i+1)%M88_HAPPENS.length;h.last=i;h.at=game.turn+45+Math.floor(h.r()*31);log(M88_HAPPENS[i],"dim");}
/* Continue: read the two fields, drop anything malformed, rebuild the hunger and thirst limits the skills raised (the save has never stored them) */
function m88Load(s){const k={},o=(s.skills&&typeof s.skills==="object"&&!Array.isArray(s.skills))?s.skills:{};
 for(const b of M88_TREE)for(const n of b.nodes){const v=o[n.id];if(Number.isFinite(v)&&v>0)k[n.id]=Math.min(n.max,Math.floor(v));}
 if(o.pk&&typeof o.pk==="object")for(const p of M88_PERKS){const v=o.pk[p[0]];if(Number.isFinite(v)&&v>0){if(!k.pk)k.pk={};k.pk[p[0]]=Math.min(5,Math.floor(v));}}
 if(Array.isArray(o.used))k.used=o.used.filter(x=>typeof x==="string").slice(-200);
 game.skills=k;game.skillPts=(Number.isFinite(s.skillPts)&&s.skillPts>0)?Math.floor(s.skillPts):0;
 for(const c of ["hungerCap","hydraCap"]){let v=(game[c]||100)+25*(k.c4||0);for(const id in (k.pk||{})){const t=TALENTS.find(x=>x.id===id);if(t&&t.eff&&t.eff[c])v+=t.eff[c]*k.pk[id];}game[c]=Math.min(300,v);}
 const w=Number.isFinite(s.talentPicks)&&s.talentPicks>0?Math.floor(s.talentPicks):0;game.talentPicks=0;game.skillPts+=2*w;return w;}
function growPerception(key){if(game.inspectedKeys[key])return;game.inspectedKeys[key]=1;game.inspectPts++;if(game.inspectPts%INSPECT_PER_GROWTH===0){game.per++;log("Your Perception sharpens. (+1 PER)","gold");}}
/* ===== scan (radius inspect) + secret reveal ===== */
/* ===== scan + secret reveal ===== */
const SCAN_OBSESS=[
 "You have now scanned this exact spot five times. Something in you snaps. You slap the side of your own head to reset the mental register. It does not reset. -1 HP.",
 "Sixth scan. Same radius. Same results. Same dust. You thump your temple in frustration. The temple does not appreciate this. -1 HP.",
 "You scan again. The scan scans back, silently judging. You palm-strike your own forehead in self-correction. This was not corrective. -1 HP.",
 "At some point — possibly scan number four, possibly earlier — you lost the thread. You are now scanning for the scan. You headbutt nothing slightly. -1 HP.",
 "The area remains unchanged. You have changed, however — slightly stupider for the effort. A reflexive self-correction slap to the cranium confirms this. -1 HP.",
 "Seven scans. You have now mapped every mote of dust in this radius with scientific rigor. You smack yourself once, firmly, for wasting everyone’s time including your own. -1 HP.",
];
function revealSecretAt(x,y){const i=game.secrets.findIndex(s=>s.x===x&&s.y===y);if(i<0)return false;const sec=game.secrets[i];game.floor.grid[y][x]=0;game.secrets.splice(i,1);if(!game.openedSecrets)game.openedSecrets=[];game.openedSecrets.push({x,y});
 if(sec.hiddenLock){game.doors.push({x,y,locked:true,open:false,ri:sec.ri||0});computeVis();log("The scan finds a seam in the wall — and behind it, a locked door. Whoever hid it was committed to secrecy. The key you're carrying is starting to make a lot more sense.","gold");return true;}
 if(sec.room){computeVis();log("A hidden door grinds inward. Behind it: an entire room, walled off and unaccounted for by every contractor who ever cut a corner here. Whatever waits inside has had all the time in the world.","gold");return true;}
 game.loot.push({x,y,item:pickLoot(game.floor.rng,game.depth)});let guarded=false;if(game.floor.rng()<0.4&&!game.enemies.some(e=>e.x===x&&e.y===y)){const cdef=pickCreature(game.depth,game.floor.rng);if(cdef){game.enemies.push(mkEnemy(cdef,x,y,false));guarded=true;}}computeVis();log(guarded?"A loose panel! You uncover a hidden space — and something has been nesting in it, perched on the loot like it owns the place.":"A loose panel! You uncover a hidden space with something inside.","gold");return true;}
/* MOB-131: SCAN costs Patience (KBP 2026-12-09). Area scan 2, tap-to-identify (SCAN then a tap, phones) 1; each costs a turn.
   Short of Patience: refused with a line, no turn and no Patience spent. Lines rotate by turn (no Math.random, so seeded runs are unchanged). */
var M131_AREA=2,M131_TAP=1;
var M131_NOPE=["Dad does not have time for this nonsense. There is a gutter at home that needs looking at, and he is saving himself for it.",
 "Squinting at things costs Patience. Dad's Patience is wherever the good scissors went.",
 "He opens his mouth to say \u2018let me just take a look.\u2019 Nothing comes out. The looking department is closed until further notice.",
 "Dad will look into it later. He will not look into it later. He has said this about the garage since 2014.",
 "Scan it? With what Patience? He spent the last of it on the man who merged without signaling."];
function m131Nope(n){const p=(game&&game.moxie)||0;return M131_NOPE[((game&&game.turn)||0)%M131_NOPE.length]+" (Patience "+p+"; this takes "+n+".)";}
function m131Pay(n){if(!game||(game.moxie||0)<n)return false;game.moxie-=n;return true;}
function scanArea(){if(napBlocked())return;if(!m131Pay(M131_AREA)){log(m131Nope(M131_AREA),"red");if(typeof syncUI==="function")syncUI();return;}/* MOB-131 */mugEv("scan");/* MOB-110 */if(typeof m45Note==="function")m45Note("scan");/* MOB-45 */stationaryScanCount++;if(stationaryScanCount>5){const obsessMsg=SCAN_OBSESS[Math.min(stationaryScanCount-6,SCAN_OBSESS.length-1)];game.hp=Math.max(1,game.hp-1);log(obsessMsg,"red");}/* MOB-09: radius 1 + floor(PER/2), max 7; PER 14+ also scans every tile currently in view. */const _sp=effPer(),_sFull=scanFull()/* MOB-88 */,_sRc=Math.min(7,1+Math.floor(_sp/2));let R=_sRc;if(_sFull){for(let y=0;y<MAP_H;y++)for(let x=0;x<MAP_W;x++)if(game.vis[y][x])R=Math.max(R,Math.ceil(Math.hypot(x-game.px,y-game.py)));}addFX({kind:"pulse",cx:game.px,cy:game.py,r:R,t:0,life:R*2+6});let found=0;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const x=game.px+dx,y=game.py+dy;if(x<0||y<0||x>=MAP_W||y>=MAP_H)continue;if(dx*dx+dy*dy>_sRc*_sRc&&!(_sFull&&game.vis[y][x]))continue;const t=game.traps.find(t=>t.x===x&&t.y===y&&!t.sprung);if(t&&!t.known&&trapDetected(t)){t.known=true;found++;}if(game.floor.grid[y][x]===1){const s=game.secrets.find(s=>s.x===x&&s.y===y);if(s&&revealSecretAt(x,y)){found++;if(s.hiddenLock||s.room)mugEv("hiddenDoor");/* MOB-116 S29 */}}}if(found){log("Scan reveals "+found+" thing(s). Perception: "+effPer()+".","blu",true);if(typeof SCAN_HIT!=="undefined")log(SCAN_HIT[Math.floor(Math.random()*SCAN_HIT.length)],"dim",true);}else{log((_sFull?"Scan covers everything in view":"Scan radius "+R)+". Nothing new. Perception: "+effPer()+".","dim",true);if(typeof SCAN_MISS!=="undefined")log(SCAN_MISS[Math.floor(Math.random()*SCAN_MISS.length)],"dim",true);}const _m125s=_m125ScanHit(_sRc,_sFull);/* MOB-125 */m128ScanHit(_sRc,_sFull);/* MOB-128 */endTurn();if(_m125s&&mode===State.PLAY&&game.oddity)_m125Open();}
/* ===== floor transitions ===== */
function _cacheCurrentFloor(){return{enemies:game.enemies.filter(e=>!e.lk&&!e.m128)/* MOB-103: he goes home; MOB-128: so does she */.map(e=>Object.assign({},e)),loot:game.loot.slice(),traps:game.traps.map(t=>Object.assign({},t)),doors:game.doors.map(d=>Object.assign({},d)),secrets:game.secrets.slice(),openedSecrets:(game.openedSecrets||[]).slice(),fountains:game.fountains.map(f=>Object.assign({},f)),healFountains:game.healFountains.map(f=>Object.assign({},f)),vendor:game.vendor?Object.assign({},game.vendor):null,seen:game.seen.map(r=>r.slice()),stairsDown:{x:game.stairs.x,y:game.stairs.y},stairsUp:game.stairsUp?{x:game.stairsUp.x,y:game.stairsUp.y}:null,m37:game.floor&&game.floor.cwall?1:0,odd:game.oddity?Object.assign({},game.oddity):null/* MOB-125 */,m26:(game.m26||[]).filter(b=>b.hp>0).map(b=>({x:b.x,y:b.y,hp:b.hp,l:b.l}))/* MOB-26 */,m164o:m164Cabs().length?{d:game.depth,c:m164Cabs().map(c=>({x:c.x,y:c.y}))}:null/* MOB-164 */};}
function _restoreFloorFromCache(cache,fromBelow){lkNone();/* MOB-103 */m128None();/* MOB-128 */if(game.ally&&!game.ally.following)game.ally=null;const f=genFloor(game.depth,game.seed);if(!cache.m37)f.cwall=null;/* MOB-37: a floor cached before the Park change keeps its old walls */game.floor=f;game.doors=cache.doors;game.secrets=cache.secrets;game.openedSecrets=cache.openedSecrets||[];game.openedSecrets.forEach(p=>{if(f.grid[p.y]&&f.grid[p.y][p.x]!==undefined)f.grid[p.y][p.x]=0;});/* MOB-21: floors cached before the lock rule changed keep their own doors and hidden locks */(game.doors||[]).forEach(d=>{if(f.grid[d.y]&&f.grid[d.y][d.x]===1)f.grid[d.y][d.x]=0;});(game.secrets||[]).forEach(z=>{if(z.hiddenLock&&f.grid[z.y]&&f.grid[z.y][z.x]===0)f.grid[z.y][z.x]=1;});game.globalReveal=false;game.fx=[];game.vendor=cache.vendor;game.seen=cache.seen;game.vis=[];for(let y=0;y<MAP_H;y++)game.vis.push(new Array(MAP_W).fill(false));game.enemies=cache.enemies;game.loot=cache.loot;game.traps=cache.traps;game.m26=m26From(cache.m26);/* MOB-26 */game.fountains=cache.fountains;game.healFountains=cache.healFountains;game.stairs=cache.stairsDown;game.stairsUp=cache.stairsUp;game.px=fromBelow?cache.stairsDown.x:(cache.stairsUp?cache.stairsUp.x:f.rooms[0].cx);game.py=fromBelow?cache.stairsDown.y:(cache.stairsUp?cache.stairsUp.y:f.rooms[0].cy);if(game.ally&&game.ally.following){game.ally.x=game.px;game.ally.y=game.py;}_settlePlacements();_m125Restore(cache,f);/* MOB-125 */m27Place(f,false);/* MOB-27: rebuilt from the seed, so an unsolved puzzle starts over */thPlace();/* MOB-142 */lawnPlace();/* MOB-138 */game._kh=null;keyHolderSweep();/* MOB-22: track a cached floor's key holder from the moment you arrive */m19Relist();/* MOB-19 */m164Restore(cache);/* MOB-164 */computeVis();}
function doAscend(){if(game.depth<=1){if(game.ascent){ascentWin();return;}log("Floor 1. There is nowhere above. The sky is out there. It remains indifferent.","dim");return;}thLeave();/* MOB-142 */m153Floor();/* MOB-153 */m19Sweep();/* MOB-19 */game.floorCache[game.depth]=_cacheCurrentFloor();game.depth--;updatePainChances();log("You climb back up to Floor "+game.depth+". The structural issues are familiar.","gold");game.moxie=Math.min(game.maxmoxie,game.moxie+1);const _ac=game.floorCache[game.depth];if(!_ac){log("The floor above has been forgotten. Regenerating from memory.","dim");buildFloor();if(game.ascent)garArrive();/* MOB-140 */thIntro();/* MOB-142 */m27Intro();/* MOB-27 */saveRun();syncUI();return;}_restoreFloorFromCache(_ac,true);if(game.ascent)garArrive();/* MOB-140 */thIntro();/* MOB-142 */m27Intro();/* MOB-27 */saveRun();syncUI();}
/* ===== biome transition story clips (N21) ===== */
// Which biomes a run has, by floor depth, already visited (used to backfill old saves).
function biomesSeenUpTo(depth){const seen=[];for(let f=1;f<=(depth||1);f++){const b=keyBiomeFor(f);if(!seen.includes(b))seen.push(b);}return seen;}
// Show a brief, class-flavored intro the FIRST time the dad reaches each biome in a run.
// Reuses the mouse-dismissable openMenu modal (single "Onward" option; Esc also dismisses).
function showBiomeClip(){
 if(!game||typeof STORY_CLIPS==="undefined")return;
 const bid=keyBiomeFor(game.depth);
 if(!game.biomesSeen)game.biomesSeen=[];
 if(game.biomesSeen.includes(bid))return;
 game.biomesSeen.push(bid);
 const clip=STORY_CLIPS[bid];if(!clip||typeof openMenu!=="function")return;
 const clsId=game.cls&&game.cls.id;
 const tag=(typeof CLASS_CLIP_TAGS!=="undefined"&&clsId&&CLASS_CLIP_TAGS[clsId])?CLASS_CLIP_TAGS[clsId]:"";
 const _m16h=(typeof m16ClipHead==="function")?m16ClipHead(bid,clip):null;/* M16 biome title card (null = old title line) */
 const body=(_m16h?_m16h:(clip.title?('<span class="l-gold">'+clip.title+'</span><br>'):''))+(tag?('<i>'+tag+'</i><br><br>'):'')+clip.intro;
 /* MOB-18: the biome objective follows on its own short card (so the story card keeps its old size and its button stays on screen);
    on floor 1 a third card gives the floor-1 objective, separate from the class backstory shown at Choose. */
 const f1=(game.depth===1&&!game.ascent&&typeof FLOOR1_OBJECTIVE!=="undefined")?FLOOR1_OBJECTIVE:null;
 const ob=clip.objective?('<span class="l-gold">'+(clip.title?clip.title+' &middot; ':'')+'OBJECTIVE</span><br>'+clip.objective):'';
 const f1c=f1?('<span class="l-gold">'+f1.title+'</span><br>'+f1.text+(f1.note?('<br><br><i>'+f1.note+'</i>'):'')):'';
 const showF1=function(){if(f1c&&typeof openMenu==="function")openMenu(f1c,[{label:"Understood. Mostly.",fn:function(){}}]);};
 openMenu(body,[{label:"Onward, then.",fn:function(){if(ob&&typeof openMenu==="function")openMenu(ob,[{label:f1c?"Fine. What about today?":"Understood. Mostly.",fn:showF1}]);else showF1();}}]);
}
/* MOB-50: the biome boss (floors 10, 20 ... 100) bars the stairs down until it is defeated. Stepping or waiting on the stairs is the only way a player reaches doDescend. Descent only: the Ascent and the mid-biome bosses (floors 15, 25) are unchanged. No RNG. */
function bossBarsStairs(){if(typeof game==="undefined"||!game||game.ascent||game.depth%10!==0)return null;return (game.enemies||[]).find(e=>e.isBoss&&e.hp>0)||null;}
function doDescend(){if(game.ascent&&game.depth>=MAXDEPTH){log("The stairs down end in poured concrete. The Remote hums against your hip. Home is up.","dim");return;}thLeave();/* MOB-142 */m153Floor();/* MOB-153 */m19Sweep();/* MOB-19 */mugEv("floorDone",game.depth);/* MOB-110 */game.floorCache[game.depth]=_cacheCurrentFloor();game.depth++;if(game.depth>MAXDEPTH){lawnPass(game.depth-1);/* MOB-138 */win();return;}updatePainChances();log("You descend to Floor "+game.depth+".","gold");lawnPass(game.depth-1);/* MOB-138 */const _fb=(typeof FLOORBLURBS!=="undefined")&&FLOORBLURBS[game.depth];if(_fb)log(_fb,"blu");game.moxie=Math.min(game.maxmoxie,game.moxie+2);buildFloor();garArrive();/* MOB-140: the gate card, then showBiomeClip() */thIntro();/* MOB-142 */m27Intro();/* MOB-27 */saveRun();syncUI();}
function die(cause,kind){if(mode===State.DEAD)return;/* MOB-120: one death per run (a trap death used to reach survivalTick and die again as thirst) */mode=State.DEAD;
 if(game&&game.pickingLock){game.pickingLock=false;game._m116Pl=true;/* MOB-116 S06 */cause="the lock — specifically, while picking it. He expired mid-tension-wrench, one pin from glory, technically felled by "+(cause||"the sheer passage of time")+". The door remained locked. The door won.";}
 mugEv("die",{kind:kind||"",depth:game.depth});/* MOB-110 */
 // No 'death' — a Dad simply, shamefully, quits trying. Headline is specific to how he 'tapped out.'
 const HEAD={
  creature:"You did not die. You 'tapped out.' A creature you were absolutely about to beat got a lucky one in, and you have decided, for the record, that you let it.",
  boss:"You didn't lose. You executed a 'strategic withdrawal' from a boss fight you were, in your own telling, basically winning.",
  thirst:"You didn't fall — you got 'a little lightheaded' from declining to drink water, in a dungeon, like a man waving off the cups at a 5K.",
  hunger:"You didn't collapse — you 'ran out of gas,' having carried snacks the entire way and eaten precisely none of them.",
  trap:"You weren't beaten by a trap. You 'didn't see it' — which is somehow worse, given that scanning for exactly this is a button you own.",
  knee:"You did not go down in battle. Your knee 'just went,' the way it always threatens to, and this time it committed to the bit.",
  kick:"You did not die. You 'won the argument with the door.' The door is on the floor. So are you. Historians will call it a draw.",/* MOB-94 */
  back:"You're not defeated. Your back 'locked up' bending over, and you are now flat on a dungeon floor loudly insisting you are fine.",
  status:"You were not beaten. You 'let it run its course,' as you advise everyone to do, and it ran the whole course.",
  boom:"You did not die. You 'stood a little close' to your own handiwork, which, as you have told the kids many times, is how you know it works.",
  garage:"Killed by his own garage project. You did not die, technically. You and the project reached a mutual decision, and the project went first."/* MOB-109 */
 };
 const k=game.kills||0,c=game.consumed||0,m=game.moolahEarned||0,fe=game.foodEaten||0,dt=game.drinksTaken||0,itf=game.itemsFound||0;
 deathReport=[
  {c:"red",t:HEAD[kind]||"You didn't die. You 'quit while you were ahead' — a phrase doing a truly heroic amount of work right now."},
  {c:"gold",t:"— THE FINAL TALLY (Floor "+game.depth+") —"},
  {c:"ink",t:"Creatures vanquished: "+k+" "+(k===0?"(a pacifist to the last; the suburbs respected nothing about it)":k===1?"(one. It counted. It always counts.)":k>=40?"(an absolute menace; the HOA will not miss them)":"(each one, you maintain, started it)")+"."},
  {c:"ink",t:"Moolah acquired: "+m+" "+(m===0?"(not one coin; a monk's run, involuntarily)":m>=400?"(rich, briefly; dead, permanently)":"(earned, spent, hoarded — all of it academic now)")+"."},
  {c:"ink",t:"Food eaten: "+fe+" · Drinks taken: "+dt+" "+((fe+dt)===0?"(you packed provisions and touched none of them, which is its own tragedy)":"(the body was a temple; you operated it like a gas-station microwave)")+"."},
  {c:"ink",t:"Items discovered: "+itf+" "+(itf===0?"(you took nothing and somehow leave with less)":"(picked up, appraised, and now bequeathed to the floor)")+". Total things consumed: "+c+"."},
  {c:"red",t:"Cause of the, ahem, 'tactical pause': "+(cause||"causes the coroner has politely declined to itemize")+"."}
 ];
 garPay("dead");/* MOB-140 */saveGraveyardEntry({outcome:"dead",cls:game.cls.id,clsName:game.cls.name,depth:game.depth,kills:game.kills||0,moolah:game.moolahEarned||0,turns:game.turn||0,cause:cause||"",date:new Date().toLocaleDateString(),it:lawnBest()/* MOB-138 */});recordDailyResult("dead");clearRun();syncUI();}
function win(){mode=State.WIN;if(!game.hoaDone){game.hoaDone=true;const R=(typeof HOA_RESOLUTIONS!=="undefined")?HOA_RESOLUTIONS.default:null;if(R)for(const t of R)log(t,"gold");}log("THE REMOTE IS YOURS. Thermostat: 72. From upstairs: \"Daaad? Since you're up...?\"","gold");m102Unlock();/* MOB-102 */mugEv("win");/* MOB-121 */if(thWon())mugEv("thermo");/* MOB-142 */garPay("win");/* MOB-140 */saveGraveyardEntry({outcome:"win",cls:game.cls.id,clsName:game.cls.name,depth:game.depth,kills:game.kills||0,moolah:game.moolahEarned||0,turns:game.turn||0,cause:"",date:new Date().toLocaleDateString()});recordDailyResult("win");clearRun();syncUI();}
function startAscent(){if(game.ascent)return;game.ascent=true;game.ascentDone=false;mode=State.PLAY;game.depth=MAXDEPTH;game.floorCache={};game.ledger={};game.seed=((game.seed^0x5ADDAD)+1337)>>>0;log("You turn around. One hundred floors of suburbia stand between you and the thermostat, and every single one of them has heard about the Remote.","gold");log("Taped to the stairwell wall, in crayon: \"GO DAD GO. bring snacks.\"","grn");updatePainChances();game.moxie=game.maxmoxie;buildFloor();saveRun();syncUI();}
function ascentWin(){mode=State.WIN;game.ascentDone=true;log("DAYLIGHT. You emerge holding the Remote aloft. The lawn needs mowing. It can wait. Nothing waits like a dad can.","gold");m102Unlock();/* MOB-102 */mugEv("ascentWin");/* MOB-121 */if(thWon())mugEv("thermo");/* MOB-142 */garPay("ascentWin");/* MOB-140 */saveGraveyardEntry({outcome:"win",cls:game.cls.id,clsName:game.cls.name,depth:game.depth,kills:game.kills||0,moolah:game.moolahEarned||0,turns:game.turn||0,cause:"Ascent complete",date:new Date().toLocaleDateString()});clearRun();syncUI();}
/* ===== MOB-140: THE GARAGE (KBP 2026-12-13; tables M140_* in js/data.js; the sheet is js/garage.js) =====
   - Lifetime: localStorage GAR_KEY {v,parts,own:[upgrade ids],n:garage stops so far}. Parts are paid once when a run ends (garPay): tapping out = 1 per
     2 floors by the deepest floor (at least 1), a win = 25, an Ascent = 1 per 4 floors climbed. An abandoned run pays nothing.
   - The garage opens only at a biome gate: after the stairs down from floors 10, 20 ... 90 (in an Ascent, up to those floors), before the story card,
     once per gate per run. No other way in (KBP rule).
   - Run field game.gar {g:[gates used], at:"gate waiting or being visited", own:[upgrades in force], use:{bins,bench,car}}; missing = none, so older saves
     load. m140(id) = the upgrade works in this run. "at" stays set until Dad drives off, so closing the app at the garage does not lose the stop.
   - Daily runs: no gate card, no upgrades; only the day's counted run pays parts. Nothing here touches floor generation or a seeded stream. */
const GAR_KEY="sda_garage_v1";
function garUp(id){return M140_UP.find(u=>u.id===id)||null;}
function garIds(a){return Array.isArray(a)?M140_UP.filter(u=>a.includes(u.id)).map(u=>u.id):[];}
function garLoad(){let r=null;try{r=JSON.parse(localStorage.getItem(GAR_KEY));}catch(e){r=null;}if(!r||typeof r!=="object"||Array.isArray(r))r={};const n=(v,m)=>Number.isFinite(v)&&v>0?Math.min(m,Math.floor(v)):0;return {v:1,parts:n(r.parts,99999),own:garIds(r.own),n:n(r.n,99999)};}
function garSave(r){try{localStorage.setItem(GAR_KEY,JSON.stringify(r));return true;}catch(e){return false;}}
function m140(id){return !!(typeof game!=="undefined"&&game&&!game.isDaily&&game.gar&&Array.isArray(game.gar.own)&&game.gar.own.includes(id));}
function _garUse(k){if(!m140(k)||game.gar.use[k])return false;game.gar.use[k]=1;return true;}
/* a new run: every owned upgrade is in force from floor 1 (called after Dad has packed, before the first floor) */
function garStart(){game.gar={g:[],at:"",own:[],use:{}};if(game.isDaily)return;game.gar.own=garLoad().own;
 if(m140("radio")){game.maxmoxie++;game.moxie++;}
 if(m140("fridge2")){garCaps();game.hunger=10;}
 if(m140("fridge"))addItem(mkConsumable("water"));}
function garCaps(){for(const c of ["hungerCap","hydraCap"])game[c]=Math.max(game[c]||100,Math.min(300,(game[c]||100)+20));}
/* Continue: read the field, drop anything malformed, rebuild the two limits (the save has never stored them) */
function garFromSave(a){const o=(a&&typeof a==="object"&&!Array.isArray(a))?a:{},S=v=>typeof v==="string"&&/^[da]\d{2}$/.test(v),u=(o.use&&typeof o.use==="object")?o.use:{},G={g:Array.isArray(o.g)?o.g.filter(S).slice(0,18):[],at:S(o.at)?o.at:"",own:garIds(o.own),use:{}};
 for(const k of ["bins","bench","car"])if(u[k])G.use[k]=1;return G;}
/* upgrades Dad owns but this run does not have yet (just bought, or bought before this run could use them) */
function garSync(own){for(const id of own){if(game.gar.own.includes(id))continue;game.gar.own.push(id);if(id==="radio"){game.maxmoxie++;game.moxie=Math.min(game.maxmoxie,game.moxie+1);}else if(id==="fridge2")garCaps();}}
/* the gate card. Called once Dad stands on the new floor; the story card follows when he is done (or right away when there is no stop). */
function garArrive(){const up=!!game.ascent,k=up?(game.depth%10===0&&game.depth<MAXDEPTH?"a"+game.depth:""):(game.depth>1&&game.depth%10===1?"d"+(game.depth-1):"");
 if(!k||game.isDaily||!game.gar||game.gar.g.includes(k)){if(!up)showBiomeClip();return;}game.gar.at=k;garCard();}
function garCard(){if(typeof openMenu!=="function"){garLeave();return;}game.clickPath=[];
 openMenu('<span class="l-gold">A GARAGE</span><br>'+M140_GATE,[{label:"Pull in",fn:garEnter},{label:"Keep driving",fn:garLeave}]);if(pendingMenu){pendingMenu.onCancel=garLeave;pendingMenu.m140=true;if(typeof cfBtns!=="undefined"&&cfBtns)cfBtns.innerHTML="";/* Cancel would only repeat "Keep driving"; Esc still works */}}
function garEnter(){if(typeof openGarage==="function")openGarage();else garLeave();}
function garLeave(){if(!game||!game.gar||!game.gar.at)return;if(!game.gar.g.includes(game.gar.at))game.gar.g.push(game.gar.at);game.gar.at="";if(!game.ascent)showBiomeClip();thIntro();/* MOB-142 */m27Intro();/* MOB-27 */saveRun();syncUI();}
/* buying: "" when the tier is open, else what it still needs */
function garTier(own,t){return own.filter(id=>garUp(id).t===t).length;}
function garLock(u,own){if(u.t===2&&garTier(own,1)<2)return "Needs any 2 upgrades from Shelf 1 ("+garTier(own,1)+" so far).";if(u.t===3&&garTier(own,2)<3)return "Needs any 3 upgrades from Shelf 2 ("+garTier(own,2)+" so far).";return "";}
function garCan(id,r){const u=garUp(id);r=r||garLoad();return !!(u&&!r.own.includes(id)&&!garLock(u,r.own)&&r.parts>=M140_COST[u.t]);}
function garBuy(id){if(!game||mode!==State.PLAY||game.isDaily||!game.gar||!game.gar.at)return false;const r=garLoad(),u=garUp(id);if(!garCan(id,r))return false;r.parts-=M140_COST[u.t];r.own=garIds(r.own.concat(id));if(!garSave(r))return false;
 garSync(r.own);log("THE GARAGE: "+u.name+". "+u.desc,"gold");saveRun();syncUI();return true;}
/* the Project Car: 1 = it started, -1 = it did not, 0 = not now */
function garCar(){if(!game||mode!==State.PLAY||!game.gar||!game.gar.at||!_garUse("car"))return 0;const ok=Math.random()<0.75;
 if(ok){game.hp=game.maxhp;log("THE PROJECT CAR. "+M140_CAR_OK,"grn");}else{const h=Math.max(0,Math.min(10,game.hp-1));game.hp-=h;log("THE PROJECT CAR. "+M140_CAR_NO+" -"+h+" HP.","red");}
 saveRun();syncUI();return ok?1:-1;}
/* Labeled Bins: called with each item Dad picks up off the floor */
function garBins(it){if(!it||!m140("bins")||game.gar.use.bins)return;const gear=["weapon","armor","charm"].includes(it.kind);if(!(gear&&it.idd===false)&&!(it.kind==="consumable"&&!consKnown(it)))return;
 const was=it.kind==="consumable"?consAlias(it.id):"";game.gar.use.bins=1;if(gear)it.idd=true;else revealConsumable(it.id);const af=gear?(it.affixes||[]).map(a=>a.name).join(", "):"";
 log("LABELED BINS. "+(gear?"There is a bin for this. The label reads: "+it.name+(af?" ("+af+")":", completely unmodified")+".":"The "+was+" goes in the bin marked "+it.name+". So that is what it is."),"gold");}
/* Spare Parts for a finished run; returns how many. how = "dead" | "win" | "ascentWin" */
function garPay(how){if(!game)return 0;game._garGot=0;if(game.isDaily&&!(game.hd&&!game.hd.pr))return 0;const F=Object.keys(game.floorCache||{}).map(Number).filter(n=>n>=1&&n<=MAXDEPTH);F.push(Math.min(MAXDEPTH,Math.max(1,game.depth|0)));
 const n=how==="win"?25:game.ascent?Math.floor((how==="ascentWin"?MAXDEPTH:MAXDEPTH-Math.min.apply(null,F))/4):Math.max(1,Math.floor(Math.max.apply(null,F)/2));
 if(n<1)return 0;const r=garLoad();r.parts+=n;if(!garSave(r))return 0;game._garGot=n;game._garWon=how!=="dead";return n;}
/* a line for the end-of-run card (phones) and the end screen (desktop); "" when nothing was paid */
function garEndHtml(){const n=typeof game!=="undefined"&&game?game._garGot|0:0;if(!n)return "";const r=garLoad();
 return '<div class="m140-end"><b>'+n+' Spare Part'+(n===1?'':'s')+' recovered.</b> '+(game._garWon?'He finished it. For once there is almost nothing left over.':n===1?'It belongs to something. He will find out what when it stops working.':'They belong to something. He will find out what when it stops working.')
  +' <small>In the coffee can: '+r.parts+'. The garage is on the far side of Floor 10.</small></div>';}
/* ===== MOB-142: THERMOSTAT PANELS (KBP 2026-12-13; tables M142_* in js/data.js; the dial is js/thermostat.js) =====
   - Where: about 1 floor in 6 of the indoor biomes, never on boss floors (BOSSES floors) or Floor 1. thWant() rolls it from its own mulberry32 stream, so floor
     layouts and every other placement are unchanged, and a Daily has the same panels for everyone. A panel hangs on a wall tile above a dry room
     tile (its "foot"), so it never blocks anything. Dad changes it from the foot or the tiles beside the foot (tryMove into the panel).
   - Run field game.th {f:{floor key:[{x,y,s,t}]}, i:[floors whose pop-up was shown], bad:0|1}: s = start (55 or 88), t = reading now. An empty list means
     "decided: none here". Floors an older save already used get none. Missing = nothing seen, not spoiled.
   - The floor goes by the average reading: 62 and below cold, 76 and above hot, in between no effect.
   - Creatures with e.thm walk to a changed panel (instead of at Dad, unless he is next to them) and turn it back toward its start.
   - Mug P11 (KBP: the whole run, a high-level award): thLeave() marks the run bad when Dad takes any stairs off a floor with a panel not at 69;
     thWon() is asked when a run is won and also needs M142_FLOORS thermostat floors. */
function thNew(){return {f:{},i:[],bad:0};}
function thKey(){return (game.ascent?"a":"")+game.depth;}
function thHere(){const a=game&&game.th&&game.th.f[thKey()];return Array.isArray(a)?a:[];}
function thAt(x,y){return thHere().find(p=>p.x===x&&p.y===y)||null;}
function thFootAt(x,y){return thHere().some(p=>p.x===x&&p.y===y-1);}
/* null = no panels planned here, else {n,s,r}: how many, the starting reading, and the stream that picks the walls */
function thWant(){if(!game||game.depth<=1||!M142_IN.includes(keyBiomeFor(game.depth))||game.depth%10===0||BOSSES.some(b=>b.floor===game.depth))return null;
 const r=mulberry32((((game.seed>>>0)^0x069A0069)+game.depth*6151+(game.ascent?17:0))>>>0);if(r()>=M142_RATE)return null;return {n:r()<M142_TWO?2:1,s:r()<0.5?M142_COLD:M142_HOT,r:r};}
function thPlanned(){if(!game||!game.th)return false;const a=game.th.f[thKey()];return Array.isArray(a)?a.length>0:!!thWant();}
function thPlace(){if(!game||!game.floor)return;if(!game.th)game.th=thNew();const k=thKey(),f=game.floor,gr=f.grid,R=f.rooms||[];
 const wall=(x,y)=>!!gr[y]&&gr[y][x]===1&&!(game.secrets||[]).some(s=>s.x===x&&s.y===y),ok=(x,y)=>y>0&&wall(x,y)&&!!gr[y+1]&&gr[y+1][x]===0&&!doorAt(x,y+1);
 let L=game.th.f[k];
 if(Array.isArray(L)){L=game.th.f[k]=L.filter(p=>ok(p.x,p.y));}
 else{L=[];const w=thWant();if(w){const ld=(game.doors||[]).find(d=>d.locked)||(game.secrets||[]).find(z=>z.hiddenLock),vri=ld&&ld.ri>=0?ld.ri:-1,start=game.ascent?R.length-1:0;
   const busy=(x,y)=>onStairs(x,y)||[game.vendor].concat(game.fountains||[],game.healFountains||[],(game.traps||[]).filter(t=>!t.sprung)).some(t=>t&&t.x===x&&t.y===y);
   const C=[];R.forEach((rm,i)=>{if(i===vri||i===start)return;for(let x=rm.x;x<rm.x+rm.w;x++){const y=rm.y-1;if(ok(x,y)&&wall(x-1,y)&&wall(x+1,y)&&!busy(x,y+1))C.push({x:x,y:y,ri:i});}});
   for(let n=0;n<w.n;n++){const A=C.filter(c=>!L.some(p=>p.ri===c.ri));if(!A.length)break;const c=A[Math.floor(w.r()*A.length)];L.push({x:c.x,y:c.y,s:w.s,t:w.s,ri:c.ri});}
   L.forEach(p=>{delete p.ri;});}
  game.th.f[k]=L;}
 if(!L.length)return;
 /* who fights over it: same creatures every time this floor is built (own stream; the dog and quest creatures are left out) */
 if(game.enemies.some(e=>e.thm))return;const r=mulberry32((((game.seed>>>0)^0x7E3A9)+game.depth*4093+(game.ascent?29:0))>>>0),E=game.enemies.filter(e=>!e.isBoss&&!e.isDog&&!e.isQuestElite&&!e.keyHolder&&e.def&&!e.def.aquatic&&!e.def.isDogWalker);let n=0;
 for(const e of E)if(r()<M142_SHARE&&n<M142_CREW){e.thm=1;n++;}if(!n&&E.length)E[0].thm=1;}
/* the floor's reading, or null; and -1 cold, 0 comfortable, 1 hot */
function thTemp(){const L=thHere();return L.length?Math.round(L.reduce((a,p)=>a+p.t,0)/L.length):null;}
function thOf(t){return t===null?0:t<=M142_COLD_MAX?-1:t>=M142_HOT_MIN?1:0;}
function thZone(){return thOf(thTemp());}
function thName(z){return z<0?"cold":z>0?"hot":"ok";}
function thDef(e){return thZone()>0?0:e.def.def;}
function thHurt(d){return d>0&&thZone()>0?d+Math.max(1,Math.round(d*M142_FRENZY)):d;}
/* the pop-up on reaching a thermostat floor, once per floor; waits for any card already open */
function thIntro(){if(!game||mode!==State.PLAY||!game.th||!thHere().length||game.th.i.includes(thKey())||(game.gar&&game.gar.at)||typeof openMenu!=="function")return false;
 const open=pendingMenu||pendingConfirm;if(open){if(!open.then)open.then=thIntro;return false;}
 game.th.i.push(thKey());game.clickPath=[];const L=thHere(),z=thZone(),n=hashSeed("SDA_TH_"+game.seed+":"+thKey());
 openMenu('<span class="l-gold">A DISTURBANCE IN THE AIR</span><br>'+M142_INTRO[n%M142_INTRO.length]+'<br><br>'+(z<0?M142_FEEL.cold:z>0?M142_FEEL.hot:""),[{label:"He cracks his knuckles.",fn:()=>{}}]);if(typeof cfBtns!=="undefined"&&cfBtns)cfBtns.innerHTML="";
 log((L.length>1?"Two thermostats are":"A thermostat is")+" on a wall somewhere on this floor. "+(z<0?M142_FX.cold:z>0?M142_FX.hot:M142_FX.ok),"blu");return true;}
function thBump(p){game.clickPath=[];if(typeof openThermostat==="function")openThermostat(p);}
function thChanged(z0){const z=thZone();if(z!==z0)log(M142_TURN[thName(z)]+" "+M142_FX[thName(z)],z?"red":"grn");}
/* Dad sets a panel: one turn. Returns true when it changed. */
function thSet(p,deg){if(!game||mode!==State.PLAY||!p||!thHere().includes(p))return false;deg=Math.max(M142_LO,Math.min(M142_HI,Math.round(+deg)));if(!Number.isFinite(deg)||deg===p.t)return false;
 const z0=thZone();p.t=deg;log("Dad sets the thermostat to "+deg+"."+(deg===M142_GOOD?" Everyone agreed on this once. It was in writing.":""),"gold");{const _o=thHere().find(q=>q!==p);if(_o)log("The other thermostat on this floor still reads "+_o.t+", so the floor splits the difference: "+thTemp()+".","blu");}/* MOB-154 */thChanged(z0);endTurn();return true;}
/* ----- the creatures who want it back ----- */
var _thMap=null;
function thDist(p,x,y){const k=game.seed+":"+thKey()+":"+game.turn+":"+p.x+","+p.y;if(!_thMap||_thMap.g!==game||_thMap.t!==game.turn)_thMap={g:game,t:game.turn,m:{}};let D=_thMap.m[k];
 if(!D){D=_thMap.m[k]=new Map();const gr=game.floor.grid,q=[[p.x,p.y+1]];D.set(p.x+","+(p.y+1),0);
  for(let h=0;h<q.length;h++){const cx=q[h][0],cy=q[h][1],d=D.get(cx+","+cy);if(d>=M142_REACH)continue;for(const v of [[0,-1],[1,0],[0,1],[-1,0]]){const nx=cx+v[0],ny=cy+v[1],nk=nx+","+ny;if(D.has(nk)||!gr[ny]||gr[ny][nx]!==0)continue;const dr=doorAt(nx,ny);if(dr&&dr.locked&&!dr.open)continue;if(_m125At(nx,ny))continue;D.set(nk,d+1);q.push([nx,ny]);}}}
 const v=D.get(x+","+y);return v===undefined?-1:v;}
function thGoal(e){if(!e.thm||e.hp<=0||e.stun>0||e.root>0||e.mood==="calm"||e.mood==="upset"||Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py))<=1)return null;
 let b=null;for(const p of thHere()){if(p.t===p.s)continue;const d=thDist(p,e.x,e.y);if(d>=0&&(!b||d<b.d))b={p:p,d:d};}return b;}
/* one creature's turn when it has a panel to see to; false = it goes about its usual business */
function thWork(e){const g=thGoal(e);if(!g)return false;const see=(x,y)=>!!(game.vis&&game.vis[y]&&game.vis[y][x]);e.thB=game.turn;
 if(g.d===0){const p=g.p,z0=thZone();if(see(e.x,e.y))log(M142_BACK[(e.uid+game.depth)%M142_BACK.length].split("{n}").join(e.def.name),"red");else if(p.fb!==game.turn-1)log(M142_FAR,"dim");p.fb=game.turn;/* transient: one beep per visit */
  p.t=p.t>p.s?Math.max(p.s,p.t-M142_PUSH):Math.min(p.s,p.t+M142_PUSH);thChanged(z0);return true;}
 for(const v of [[0,-1],[1,0],[0,1],[-1,0]]){const nx=e.x+v[0],ny=e.y+v[1],d=thDist(g.p,nx,ny);if(d<0||d>=g.d)continue;const dr=doorAt(nx,ny);if(dr&&!dr.open){if(_m122OpenDoor(e,nx,ny))return true;continue;}
  if(!canMoveEnemy(e,nx,ny))continue;e.x=nx;e.y=ny;e.justCameThruDoor=!!(dr&&dr.open);const pt=game.traps.find(t=>!t.sprung&&t.fromPlayer&&t.x===nx&&t.y===ny);if(pt)springTrapOn(e,pt);return true;}
 return true;/* somebody is in the way: it waits */}
/* taking the stairs: the last look back */
function thLeave(){const L=thHere();if(!L.length||!game.th)return;if(L.every(p=>p.t===M142_GOOD)){log(M142_LEFT[game.depth%M142_LEFT.length],"grn");return;}if(!game.th.bad)log(M142_BAD,"dim");game.th.bad=1;}
function thStairs(){const L=thHere();if(!L.length)return "";const off=L.filter(p=>p.t!==M142_GOOD);return off.length?" The thermostat"+(L.length>1?"s read "+L.map(p=>p.t).join(" and "):" reads "+L[0].t)+". He has noticed.":" The thermostat"+(L.length>1?"s read":" reads")+" 69. It can be left.";}
function thCount(){return game&&game.th?Object.keys(game.th.f).filter(k=>game.th.f[k].length).length:0;}
function thWon(){return !!(game&&game.th&&!game.th.bad&&thCount()>=M142_FLOORS);}
function thSave(){if(!game.th)return null;const f={};for(const k in game.th.f)f[k]=game.th.f[k].map(p=>({x:p.x,y:p.y,s:p.s,t:p.t}));return {f:f,i:game.th.i,bad:game.th.bad?1:0};}
/* Continue. An older save (no field): the floors it already used, this one included, get no panels. */
function thFromSave(a){const T=thNew(),K=k=>/^a?\d{1,3}$/.test(k),I=(v,m)=>Number.isInteger(v)&&v>=0&&v<m;
 if(!a||typeof a!=="object"||Array.isArray(a)||!a.f||typeof a.f!=="object"){for(const d of Object.keys(game.floorCache||{}))T.f[(game.ascent?"a":"")+d]=[];T.f[thKey()]=[];return T;}
 for(const k of Object.keys(a.f))if(K(k)&&Array.isArray(a.f[k]))T.f[k]=a.f[k].filter(p=>p&&I(p.x,MAP_W)&&I(p.y,MAP_H)&&(p.s===M142_COLD||p.s===M142_HOT)&&Number.isInteger(p.t)&&p.t>=M142_LO&&p.t<=M142_HI).slice(0,2).map(p=>({x:p.x,y:p.y,s:p.s,t:p.t}));
 T.i=Array.isArray(a.i)?a.i.filter(k=>typeof k==="string"&&K(k)):[];T.bad=a.bad?1:0;return T;}
/* the HUD chip on a thermostat floor (tap or hover to read it), and the line in a creature's inspect text */
function thChip(){const t=thTemp();if(t===null||!game.th.i.includes(thKey()))return "";const z=thZone(),L=thHere(),w=z<0?"COLD":z>0?"HOT":"OK",tip=(L.length>1?"Two thermostats, average "+t+" ("+L.map(p=>p.t).join(" and ")+").":"The thermostat reads "+t+".")+" "+M142_FX[thName(z)]+" Walk into the panel on the wall to change it.";
 return '<span class="st-chip st-th '+(z?"st-bad":"st-good")+'" title="'+esc(tip)+'">'+t+'&deg; '+w+(L.length>1?' ('+L.map(p=>p.t).join('/')+')':'')/* MOB-154: two panels show both readings */+'<span class="st-tip"><b>The Air In Here</b><br>'+esc(tip)+'</span></span>';}
/* MOB-155 (player idea 2026-12-21): the SCAN / inspect pop-up says when a creature has not noticed Dad. Same rule enemyTurn uses to give chase:
   within 7 steps (walking distance, no diagonals), upset (MOB-74) or the Binder status (MOB-119). Calm creatures, bosses and the dog get no line. */
/* ===== MOB-124: sleeping creatures =====
   e.sl: 1 asleep, 0 awake (missing = not rolled yet; rolled in _settlePlacements, so floors cached by an older build roll on arrival).
   e.slh: HP when it fell asleep (any HP drop wakes it). e.m124g: turns left spent waking up. e.m124n: woken but has not acted yet
   (Caught Napping still works). All ride with the creature in the floor cache; nothing is added to the run save. */
var M124_STATS={placed:0,near:0,knee:0,nap:0,hurt:0,hit:0,napHits:0};/* counts for the harness (not saved) */
function m124Can(e){return !!(e&&e.def&&e.hp>0&&!e.isBoss&&!e.isDog&&!e.isQuestElite&&!e.keyHolder&&!e.thm&&!e.mood&&!e.lk&&!e.m128&&!e.def.isDogWalker&&!e.def.visitor);}
function m124Asleep(e){return !!(e&&e.sl===1&&m124Can(e));}
function m124Roll(e){if(!e||e.sl!==undefined)return;const S=(typeof M124_SLEEP!=="undefined")?M124_SLEEP:{},p=e.def&&S[e.def.id];if(!p||!m124Can(e)){e.sl=0;return;}
 const h=(((game.seed>>>0)^0x5EE9C0)+game.depth*7349+(game.ascent?613:0)+(e.hx|0)*131+(e.hy|0)*8191)>>>0;e.sl=mulberry32(h)()<p?1:0;if(e.sl){e.slh=e.hp;M124_STATS.placed++;}}
function m124Line(k,e){const L=M124_LINES[k];const s=Array.isArray(L)?L[Math.floor(Math.random()*L.length)]:L;return s.replace(/\{n\}/g,e&&e.def?e.def.name:"It");}
function m124Wake(e,why,grog){if(!m124Asleep(e))return false;e.sl=0;delete e.slh;e.m124g=grog;if(why==="hit")delete e.m124n;else e.m124n=1;M124_STATS[why]=(M124_STATS[why]||0)+1;
 if(game.vis&&game.vis[e.y]&&game.vis[e.y][e.x]){addFX({kind:"bang",x:e.x,y:e.y,text:"!",t:0,life:22});log(m124Line(why==="hit"||why==="hurt"?"hurt":"wake",e),"dim");}return true;}
/* a Dad Noise at (x,y): wakes every sleeper within r tiles (diagonals count); returns how many woke. [!] MOB-144 adds its radius table here. */
function m124Noise(x,y,r,why){let n=0;for(const e of game.enemies){if(!m124Asleep(e))continue;if(Math.max(Math.abs(e.x-x),Math.abs(e.y-y))<=r&&m124Wake(e,why,M124_TUNE.grog))n++;}return n;}
function m124NapEnd(){log(M124_LINES.napEnd+m144Say(m144Noise(game.px,game.py,"nap"))/* MOB-144 */,"dim");}
/* top of a creature's turn: true = the turn is spent (asleep or waking up); status counters still tick */
function m124Turn(e){if(m124Asleep(e)){let why=null;if(typeof e.slh==="number"&&e.hp<e.slh)why="hurt";else if(Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py))<=M124_TUNE.near)why="near";
  if(!why){if(e.stun>0)e.stun--;else if(e.root>0)e.root--;return true;}m124Wake(e,why,why==="hurt"?M124_TUNE.hurtGrog:M124_TUNE.grog);}
 if(e.m124g>0){e.m124g--;if(e.stun>0)e.stun--;else if(e.root>0)e.root--;return true;}
 if(e.m124n)delete e.m124n;return false;}
/* Caught Napping: Dad's melee hit on a sleeping creature, or one still waking that has not acted, from the next tile */
function m124Nap(e){return !!(e&&e.hp>0&&(m124Asleep(e)||(e.m124n&&m124Can(e)))&&Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py))===1);}
function m124Busy(e){return m124Asleep(e)||(e&&e.m124g>0);}
/* ===== MOB-144 (KBP 2026-12-13; built 2026-12-25): Dad Noise as a stealth system. Tables M144_TUNE / M144_LINES in js/data.js.
   m144Noise(x,y,why[,r][,skip]): a noise of kind why (knee, combat, fountain, nap, horn) wakes the sleepers in range (m124Noise, MOB-124)
   and sends every awake creature in range that has not noticed Dad to the noise tile (e.m144 {x,y,t}; rides the floor cache with the
   creature; missing = none). Range = Chebyshev tiles, no line of sight. Dad's own noises: halved (rounded down) while sneaking, minus
   M144_TUNE.quiet with quiet gear (the "with Orthopedic Insoles" mod or The Golden Orthopedic Insoles); the Air Horn is never reduced.
   m144Go(e): an idle creature with a noise to check walks toward it (doors as in the chase) and gives up on arrival or after seek turns.
   SNEAK (game.sneak, run save field sneak; missing = off; toggled with no turn): every step costs 2 turns (tryMove sets game.m144s,
   endTurn runs m144Extra first) and creatures notice Dad at sneakSee steps instead of see (m144See, used everywhere the chase rule is).
   m144Trap(e): a creature that ends a move on a trap Dad has found (t.known, not his own) sets it off. No random rolls anywhere here. ===== */
var M144_STATS={noise:0,wake:0,seek:0,arrive:0,giveup:0,trap:0,horn:0,sneak:0,extra:0};/* counts for the harness (not saved) */
function m144On(){return !!(game&&game.sneak);}
function m144See(){const T=(typeof M144_TUNE!=="undefined")?M144_TUNE:{see:7,sneakSee:4};return m144On()?T.sneakSee:T.see;}
function m144Quiet(){if(!game)return 0;if(hasBackRelief())return M144_TUNE.quiet;for(const g of eqList())if(g&&(g.affixes||[]).some(a=>a&&a.id==="insoles"))return M144_TUNE.quiet;return 0;}
function m144R(why){let r=M144_TUNE[why]||0;if(why==="horn")return r;if(m144On())r=Math.floor(r*M144_TUNE.sneakMul);return Math.max(0,r-m144Quiet());}
function m144Can(e){return !!(e&&e.def&&e.hp>0&&!e.isBoss&&!e.isDog&&!e.def.isDogWalker&&!e.def.visitor&&!e.lk&&!e.m128&&!e.thm&&!e.mood&&!m124Busy(e));}
function m144Aware(e){return Math.abs(e.x-game.px)+Math.abs(e.y-game.py)<=m144See()||hasStatus("binder");}
function m144Noise(x,y,why,r,skip){if(!game||!game.enemies)return {w:0,s:0,r:0};if(r===undefined)r=m144R(why);if(!(r>0))return {w:0,s:0,r:0};M144_STATS.noise++;
 let w=0;for(const e of game.enemies){if(e===skip||!m124Asleep(e))continue;if(Math.max(Math.abs(e.x-x),Math.abs(e.y-y))<=r&&m124Wake(e,why,M124_TUNE.grog)){w++;if(!m144Aware(e)&&!(e.x===x&&e.y===y))e.m144={x:x,y:y,t:M144_TUNE.seek};}}
 let s=0;for(const e of game.enemies){if(e===skip||!m144Can(e)||m144Aware(e))continue;if(Math.max(Math.abs(e.x-x),Math.abs(e.y-y))>r)continue;if(e.x===x&&e.y===y)continue;e.m144={x:x,y:y,t:M144_TUNE.seek};s++;}
 M144_STATS.wake+=w;M144_STATS.seek+=s;return {w:w,s:s,r:r};}
function m144Say(n){return (n&&n.w?M124_LINES.stirs:"")+(n&&n.s?M144_LINES.turn:"");}
function m144Go(e){const g=e&&e.m144;if(!g)return false;if(!m144Can(e)||typeof g.x!=="number"||typeof g.y!=="number"){delete e.m144;return false;}
 if(e.x===g.x&&e.y===g.y){delete e.m144;M144_STATS.arrive++;return false;}
 if(!(g.t>0)){delete e.m144;M144_STATS.giveup++;return false;}g.t--;
 const ox=e.x,oy=e.y,sx=e.x+Math.sign(g.x-e.x),sy=e.y+Math.sign(g.y-e.y);
 if(sx!==e.x&&canMoveEnemy(e,sx,e.y))e.x=sx;else if(sy!==e.y&&canMoveEnemy(e,e.x,sy))e.y=sy;else _m122OpenDoor(e,sx!==e.x?sx:e.x,sx!==e.x?e.y:sy);
 if(e.x!==ox||e.y!==oy){const _dd=doorAt(e.x,e.y);e.justCameThruDoor=!!(_dd&&_dd.open);}
 else if(Math.max(Math.abs(g.x-e.x),Math.abs(g.y-e.y))<=1){delete e.m144;M144_STATS.arrive++;}/* next to the spot and it is taken: close enough */
 e.m123c=1;/* MOB-123: not idle this turn */return true;}
function m144Trap(e){if(!e||e.hp<=0||e.isBoss||e.isDog||!game.enemies.includes(e))return false;const t=game.traps.find(t=>!t.sprung&&t.known&&!t.fromPlayer&&t.x===e.x&&t.y===e.y);if(!t)return false;
 if(t.placed){M144_STATS.trap++;M144_STATS.placed=(M144_STATS.placed||0)+1;delete e.m144;springTrapOn(e,t);return true;}/* one Dad placed himself (fromPlayer was never set, so these never went off on creatures: BUG-054) */
 t.sprung=true;M144_STATS.trap++;const d=t.def||{},dmg=d.dmg||4;e.hp-=dmg;e.shownHP=true;delete e.m144;if(typeof addFX==="function")addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:10,color:"#e0453a"});
 const L=M144_LINES;log(L.trap.replace("{t}",d.name||"trap").replace("{n}",e.def.name).replace("{d}",String(dmg)),"gold");
 if(e.hp>0){if(d.status==="nap"||d.status==="coma")e.stun=Math.max(e.stun||0,2);else if(d.status)e.root=Math.max(e.root||0,2);if(d.dtype)dtApplyUnit(e,d.dtype);}
 if(e.hp<=0&&game.enemies.includes(e)){game.kills=(game.kills||0)+1;m141Kill(e);/* MOB-141 */const _g=e.def.gold||0;game.gold+=_g;game.moolahEarned=(game.moolahEarned||0)+_g;log(L.trapDone.replace("{n}",e.def.name).replace("{x}",String(e.def.xp)),"gold");gainXP(e.def.xp);m99Drop(e);/* MOB-99 */game.enemies=game.enemies.filter(z=>z!==e);}
 return true;}
function m144Toggle(){if(!game||mode!==State.PLAY)return;game.sneak=!game.sneak;const T=M144_TUNE;log((game.sneak?M144_LINES.on:M144_LINES.off).replace("{s}",String(T.sneakSee)).replace("{w}",String(T.see)),game.sneak?"blu":"dim");saveRun();syncUI();}
/* the extra turn a sneaking step costs: time passes and everything else gets its turn (no door, save or tick-card bookkeeping; endTurn does that) */
function m144Extra(){M144_STATS.extra++;m89Sweep();returnTick();huntQuestSweep();keyHolderSweep();game.turn++;mugEv("turn");tickStatuses();survivalTick();_m82ZoneTick();if(mode===State.PLAY)enemyTurn();if(mode===State.PLAY)allyTurn();m89Sweep();if(mode===State.PLAY)keyHolderSweep();}
/* thrown Air Horn: flies like an explosive (stops at the first creature or wall), goes off where it stops */
function m144Horn(it,dx,dy,tx,ty){const nm=itemDisplayName(it);const P=_m82Path(_m82Line(it,dx,dy,tx,ty,0)),path=P.path;
 addFX({kind:"proj",cells:path.slice(),i:0,life:path.length*2+2,spr:(typeof itemIconSprite==="function"?itemIconSprite(it):lootSprite(it))});
 const c=P.hitE?{x:P.hitE.x,y:P.hitE.y}:(path.length?path[path.length-1]:{x:game.px,y:game.py});M144_STATS.horn++;
 addFX({kind:"ring",cx:c.x,cy:c.y,r:M144_TUNE.horn+0.5,t:0,life:20,big:true});addFX({kind:"bang",x:c.x,y:c.y,t:0,life:24,text:"HONK"});
 const n=m144Noise(c.x,c.y,"horn");if(it.throw&&it.throw.stuck>1)game.m161Horn={x:c.x,y:c.y,n:it.throw.stuck-1,d:game.depth,t:game.turn};/* MOB-161 */const H=M144_LINES.horn;let t=H[(game.turn+c.x+c.y)%H.length].replace("{i}",nm);
 t+=(n.w+n.s)?M144_LINES.hornSome.replace("{n}",String(n.w+n.s)):M144_LINES.hornNone;log(t,"gold");
 removeEntry(throwRef,1);throwRef=null;if(mode!==State.PLAY){syncUI();return;}endTurn();}
function m144Chip(){if(typeof document!=="undefined"&&document.querySelectorAll)try{document.querySelectorAll('[data-act="sneak"]').forEach(b=>{b.textContent=m144On()?"SNEAK \u2713":"SNEAK";b.classList.toggle("sneak-on",m144On());});}catch(_e){}
 if(!m144On())return "";const tip=M144_LINES.tip.replace("{s}",String(M144_TUNE.sneakSee)).replace("{w}",String(M144_TUNE.see));
 return '<span class="st-chip st-good st-m144" style="padding:0 4px;margin-bottom:0;line-height:1.1;vertical-align:baseline" title="'+esc(tip)+'">'+esc(M144_LINES.chip)+'<span class="st-tip"><b>'+esc(M144_LINES.chip)+'</b><br>'+esc(tip)+'</span></span>';}
function m155Unaware(e){if(!e||!game||e.isBoss||e.isDog||e.hp<=0||e.mood)return "";if(m124Asleep(e))return M124_LINES.insp;if(e.m124g>0||e.m124n)return M124_LINES.grog;/* MOB-124 */if(Math.abs(e.x-game.px)+Math.abs(e.y-game.py)<=m144See()||hasStatus("binder"))return "";if(e.m144)return M144_LINES.seek.replace("{d}",String(m144See()));/* MOB-144 */return "Unaware of Dad. Blissfully. (Notices him within "+m144See()+" steps.)";}
/* ===== MOB-156 (Field Report 2026-12-24, KBP 2026-12-26 "Yes to both"): a boss keeps its room. Its room is the floor room it stood in
   when first checked (the room it is placed in; an old save whose boss had already wandered off uses the floor's last room, where bosses are placed).
   Inside it, it fights as before; a step that would take it out of the room is refused (canMoveEnemy). Beside Dad it still swings, even at Dad in
   the doorway. With Dad outside the room it does not follow: it walks back to its start tile and heals M156_TUNE.heal of its max HP each of its
   turns, so hit-and-run costs Dad the progress. Specials and thrown things (MOB-26 boxes, MOB-91, the HOA finale) still come first and still
   reach Dad from inside the room. A boss knocked out of its room walks back in. Fields on the boss: m156r (room), m156h (start tile), m156o (Dad is
   out; for the log line). Missing = worked out again, so sda_save_v4 saves load. ===== */
var M156_TUNE={heal:0.05};
var M156_LINES={leave:"{n} will not follow you out of its room. It returns to its spot and pulls itself together.",
 full:"{n} is back to full strength. It has had time to think about what you did.",
 back:"{n} has been waiting. It looks rested."};
var M156_STATS={block:0,home:0,heal:0,leave:0,full:0};/* counts for the harness (not saved) */
function m156Room(e){if(!e||!e.isBoss||!game||!game.floor||!Array.isArray(game.floor.rooms))return null;const r0=e.m156r;if(r0&&r0.w>0&&r0.h>0)return r0;
 const R=game.floor.rooms;let r=R.find(q=>_m92InRoom(q,e.x,e.y)),home=null;if(r)home={x:e.x,y:e.y};else{r=R[R.length-1];if(!r)return null;home={x:r.cx,y:Math.max(r.y,r.cy-1)};}
 e.m156r={x:r.x,y:r.y,w:r.w,h:r.h};if(!e.m156h||!_m92InRoom(e.m156r,e.m156h.x,e.m156h.y))e.m156h=home;return e.m156r;}
/* true = the step from inside the room to (x,y) would leave it */
function m156Holds(e,x,y){const r=m156Room(e);if(!r||!_m92InRoom(r,e.x,e.y)||_m92InRoom(r,x,y))return false;M156_STATS.block++;return true;}
function m156DadIn(e){const r=m156Room(e);return !r||_m92InRoom(r,game.px,game.py);}
/* the boss's turn while Dad is out of its room; true = the turn is used */
function m156Turn(e){const r=m156Room(e);if(!r||e.hp<=0)return false;if(Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py))<=1)return false;/* beside Dad: it fights */
 if(_m92InRoom(r,game.px,game.py)){if(e.m156o){e.m156o=0;if(e.hp>=e.maxhp&&e.m156f)log(M156_LINES.back.replace("{n}",e.def.name),"red");e.m156f=0;}return false;}
 if(!e.m156o){e.m156o=1;M156_STATS.leave++;log(M156_LINES.leave.replace("{n}",e.def.name),"dim");}
 const h=e.m156h;if(e.root>0)e.root--;else if(h&&(e.x!==h.x||e.y!==h.y)){const sx=Math.sign(h.x-e.x),sy=Math.sign(h.y-e.y),ox=e.x,oy=e.y;
  for(const[dx,dy]of[[sx,sy],[sx,0],[0,sy]]){if(!dx&&!dy)continue;if(canMoveEnemy(e,e.x+dx,e.y+dy)){e.x+=dx;e.y+=dy;break;}}
  if(e.x!==ox||e.y!==oy){M156_STATS.home++;const _dd=doorAt(e.x,e.y);e.justCameThruDoor=!!(_dd&&_dd.open);}}
 if(e.hp<e.maxhp){const n=Math.min(e.maxhp-e.hp,Math.max(1,Math.ceil(e.maxhp*M156_TUNE.heal)));e.hp+=n;M156_STATS.heal+=n;if(e.hp>=e.maxhp){M156_STATS.full++;e.m156f=1;log(M156_LINES.full.replace("{n}",e.def.name),"red");}}
 return true;}
/* ===== MOB-141 (2026-12-25): the Confidence Meter. Tables M141_TUNE / M141_LINES in js/data.js.
   game.conf 0-100 (run save field conf; missing = 50). Rises: a kill +5 (a boss +15 instead), an item picked up +3. Falls (KBP 2026-12-25):
   (KBP 2026-12-26: the old 1 every 25 turns is replaced by a pull back toward 50 from either side, M141_TUNE.revT/revPct) a creature or boss hit -1, a trap set off -5 (damage or not), either one worth more than 20% of max HP -10 instead,
   a knee buckle -5. Overconfident (75+): melee x1.2, 1 swing in 10 fumbles (trip = turn lost,
   or an item drops from the bag and the swing goes on), a heal item 1 time in 10 is waved off. Second-Guessing (25 and below): melee x0.85,
   15 points off every miss chance, hidden traps within 2 tiles are found at the start of each turn. Rolls for fumbles and waved-off heals use
   m141Rng (seed + floor + a counter), never Math.random or the floor RNG; the steadier aim reuses the miss roll already made. ===== */
var M141_STATS={kill:0,boss:0,pick:0,big:0,knee:0,over:0,mid:0,low:0,trip:0,drop:0,heal:0,trap:0,steady:0,bad:0,up:0,down:0,drift:0,hit:0,sprung:0};
function m141Get(){const v=game?game.conf:undefined;return (typeof v==="number"&&isFinite(v))?Math.max(0,Math.min(M141_TUNE.max,Math.round(v))):M141_TUNE.start;}
function m141From(v){return (typeof v==="number"&&isFinite(v))?Math.max(0,Math.min(M141_TUNE.max,Math.round(v))):M141_TUNE.start;}
function m141Zone(v){if(v===undefined)v=m141Get();return v>=M141_TUNE.high?"over":v<=M141_TUNE.low?"low":"mid";}
function m141Rng(){if(!game)return 1;game._m141n=(game._m141n||0)+1;/* transient counter, not saved */return mulberry32(((game.seed|0)*31+game.depth*7919+game._m141n*104729+141)>>>0)();}
function m141Ln(k,o){let L=M141_LINES[k];if(Array.isArray(L))L=L[Math.floor(m141Rng()*L.length)];return String(L).replace(/\{(\w)\}/g,(m,c)=>o&&o[c]!==undefined?o[c]:m);}
function m141Add(n){if(!game||!n)return;const a=m141Get(),b=Math.max(0,Math.min(M141_TUNE.max,a+n));game.conf=b;if(n>0)M141_STATS.up+=b-a;else M141_STATS.down+=a-b;const za=m141Zone(a),zb=m141Zone(b);if(za!==zb){log(M141_LINES[zb==="over"?"toOver":zb==="low"?"toLow":"toMid"],zb==="over"?"gold":zb==="low"?"blu":"dim");if(zb==="low")m141Traps();}}
function m141Kill(e){if(!game||!e)return;if(e.isBoss){M141_STATS.boss++;m141Add(M141_TUNE.boss);}else{M141_STATS.kill++;m141Add(M141_TUNE.kill);}}
function m141Pick(){M141_STATS.pick++;m141Add(M141_TUNE.pick);}
function m141Big(d){return d>0&&game.maxhp>0&&d>M141_TUNE.bigPct*game.maxhp;}
function m141Hurt(d){if(!game||!(d>0))return;if(m141Big(d)){M141_STATS.big++;m141Add(-M141_TUNE.bigHit);}else{M141_STATS.hit++;m141Add(-M141_TUNE.hit);}}
/* any trap Dad sets off, including the ones that only leave a status */
function m141Trap(d){if(!game)return;M141_STATS.sprung++;if(m141Big(d)){M141_STATS.big++;m141Add(-M141_TUNE.bigHit);}else m141Add(-M141_TUNE.trapHit);}
function m141Knee(){M141_STATS.knee++;m141Add(-M141_TUNE.knee);}
function m141Dmg(d){const z=m141Zone();if(z==="over")return Math.max(1,Math.floor(d*M141_TUNE.overDmg));if(z==="low")return Math.max(1,Math.floor(d*M141_TUNE.lowDmg));return d;}
/* a miss roll r against chance c: true = Second-Guessing turns the miss into a hit (logged); same roll, so no extra random call */
function m141Steady(r,c){if(m141Zone()!=="low"||!(r<c)||r<c-M141_TUNE.steady)return false;M141_STATS.steady++;log(M141_LINES.steady,"dim");return true;}
/* Overconfident swing: true = the turn is lost (endTurn already called), false = the swing goes on (maybe minus an item) */
function m141Fumble(){if(m141Zone()!=="over"||m141Rng()>=M141_TUNE.fumble)return false;const C=(game.inv||[]).filter(en=>en&&en.it&&!en.it.questFor&&en.it.kind!=="key");
 if(C.length&&m141Rng()<0.5){const en=C[Math.floor(m141Rng()*C.length)];let it;if(en.qty>1){en.qty--;it=Object.assign({},en.it);}else{removeEntry(en,1);it=en.it;}game.loot.push({x:game.px,y:game.py,item:it});M141_STATS.drop++;log(m141Ln("drop",{i:itemDisplayName(it)}),"red");return false;}
 M141_STATS.trip++;log(m141Ln("trip"),"red");endTurn();return true;}
/* a known heal item used while Overconfident: 1 in 10 is waved off; the turn passes, the item stays */
function m141SkipHeal(e){if(!e||!e.it||!(e.it.heal>0)||!consKnown(e.it)||m141Zone()!=="over"||m141Rng()>=M141_TUNE.healSkip)return false;M141_STATS.heal++;log(m141Ln("heal",{i:e.it.name}),"red");endTurn();return true;}
function m141Traps(){if(!game||m141Zone()!=="low"||!game.traps)return 0;let n=0;for(const t of game.traps){if(t.known||t.sprung)continue;if(Math.max(Math.abs(t.x-game.px),Math.abs(t.y-game.py))>M141_TUNE.trapR)continue;t.known=true;n++;M141_STATS.trap++;log(m141Ln("trap",{t:(t.def&&t.def.name)||"a trap"}),"blu");}if(n&&typeof markDirty==="function")markDirty();return n;}
function m141Tick(){if(!game)return;const v=m141Get();if(game.conf!==v){if(game.conf!==undefined)M141_STATS.bad++;game.conf=v;}M141_STATS[m141Zone(v)]++;if(game.turn>0&&game.turn%(M141_TUNE.revT||25)===0&&v!==M141_TUNE.start){M141_STATS.drift++;const _d=M141_TUNE.start-v,_n=Math.max(1,Math.round(Math.abs(_d)*(M141_TUNE.revPct||0)));m141Add(Math.sign(_d)*Math.min(_n,Math.abs(_d)));}/* MOB-141 (KBP 2026-12-26): settles back toward 50 from either side */m141Traps();}
function m141Chip(){if(!game)return "";const v=m141Get(),z=m141Zone(v),tip=M141_LINES.name[z]+" ("+v+"/100). "+M141_LINES.tip[z]+" "+M141_LINES.how;
 return '<span class="st-chip st-m141 '+(z==="mid"?"st-good":"st-bad")+'" style="padding:0 4px;margin-bottom:0;line-height:1.1;vertical-align:baseline" title="'+esc(tip)+'">'+(z==="over"?"&#9650; ":z==="low"?"&#9660; ":"")+'Confidence '+v+'<span class="st-tip"><b>Confidence: '+M141_LINES.name[z]+'</b><br>'+esc(tip)+'</span></span>';}
function m141AttrTxt(){const v=m141Get(),z=m141Zone(v);return 'Confidence '+v+'/100: <b>'+M141_LINES.name[z]+'</b>. '+M141_LINES.tip[z]+' '+M141_LINES.how;}
function thInspect(e){if(!e||!thHere().length)return "";const z=thZone();return [z<0&&!e.isBoss&&!e.isDog?"Cold: moving at 70% speed":z>0&&!e.isDog?"Hot: hits 20% harder, DEF 0":"",e.thm?"It has strong feelings about the thermostat":""].filter(Boolean).join(". ");}
/* ===== MOB-138: NEIGHBOR'S LAWN (KBP 2026-12-13) =====
   A friend's grave code (js/neighbors.js) puts his headstone on the floor where he tapped out. No server.
   - localStorage LAWN_KEY {v,me:"my name",list:[{k,nm,c,f,w,e,it,b}]}, at most LAWN_MAX: k = id, nm = name, c = class id, f = floor, w = what got him,
     e = epitaph, it = "kind:id" of the item he was buried with ("" = nothing), b = 1 once Dad has gone deeper than him.
   - A new run copies the list into game.lawn (saved with the run; missing = none), so a code added mid-run waits for the next run. Per run: x,y (where the
     stone stands), got (item taken), seen, pass. Placement uses its own mulberry32 stream after everything else is placed: no other roll changes.
   - Headstones are walkable and never stand in the arrival room, a locked room, a doorway or on the stairs. Not in an Ascent. In a Daily run the stone
     can be read but its item stays put (everyone's Daily must be the same).
   - Everything in a code was typed by a player: lawnClean() checks and caps every field each time it is read, and every use in HTML goes through esc(). */
const LAWN_KEY="sda_neighbors_v1",LAWN_MAX=5;
function lawnTxt(s,n){return Array.from(String(s==null?"":s).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g," ").replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff<>]/g,"").replace(/\s+/g," ").trim()).slice(0,n).join("").trim();}
function lawnTpl(s){const m=/^(weapon|armor|charm|consumable):([a-z0-9_]{1,60})$/i.exec(typeof s==="string"?s:"");if(!m)return null;const L=m[1]==="weapon"?WEAPONS:m[1]==="armor"?ARMORS:m[1]==="charm"?CHARMS:CONSUMABLES,t=L.find(x=>x.id===m[2]);return t?{kind:m[1],t:t}:null;}
function lawnClean(o){if(!o||typeof o!=="object")return null;const f=o.f;if(typeof f!=="number"||!isFinite(f)||f!==Math.floor(f)||f<1||f>MAXDEPTH)return null;
 return {k:lawnTxt(o.k,16)||"x",nm:lawnTxt(o.nm,20),c:CLASSES.some(c=>c.id===o.c)?o.c:"",f:f,w:lawnTxt(o.w,160),e:lawnTxt(o.e,90),it:lawnTpl(o.it)?o.it:"",b:o.b?1:0};}
function lawnLoad(){let r=null;try{r=JSON.parse(localStorage.getItem(LAWN_KEY));}catch(e){r=null;}const L=[];if(r&&Array.isArray(r.list))for(const o of r.list){const n=lawnClean(o);if(n&&!L.some(x=>x.k===n.k)&&L.length<LAWN_MAX)L.push(n);}return {v:1,me:lawnTxt(r&&r.me,20),list:L};}
function lawnSave(r){try{localStorage.setItem(LAWN_KEY,JSON.stringify(r));return true;}catch(e){return false;}}
/* a Dad another player has not unlocked yet stays a secret (MOB-102) */
function lawnCls(n){const c=CLASSES.find(x=>x.id===n.c);return !c?"A Dad":classLocked(c)?"A Dad nobody will identify":c.name;}
function lawnName(n){return n.nm||lawnCls(n);}
function lawnFill(s,n,it){return s.split("{n}").join(esc(lawnName(n))).split("{it}").join(esc(it||""));}
function lawnPickLine(L,n){return L[hashSeed(n.k+":"+n.f)%L.length];}
function lawnStart(){return lawnLoad().list.map(n=>{delete n.b;return n;});}
function lawnFromSave(a){const out=[];if(Array.isArray(a))for(const o of a){const n=lawnClean(o);if(!n||out.length>=LAWN_MAX)continue;delete n.b;for(const k of ["got","seen","pass"])if(o[k])n[k]=1;if(Number.isInteger(o.x)&&Number.isInteger(o.y)){n.x=o.x;n.y=o.y;}out.push(n);}return out;}
function lawnHere(){return (game&&!game.ascent&&Array.isArray(game.lawn))?game.lawn.filter(n=>n.f===game.depth&&typeof n.x==="number"):[];}
function lawnAt(x,y){return lawnHere().find(n=>n.x===x&&n.y===y)||null;}
function lawnPlace(){if(!game||game.ascent||!game.floor||!Array.isArray(game.lawn))return;const f=game.floor,gr=f.grid,R=f.rooms||[];
 const open=(x,y)=>!!gr[y]&&gr[y][x]===0&&!onStairs(x,y)&&!doorAt(x,y);
 const ld=(game.doors||[]).find(d=>d.locked)||(game.secrets||[]).find(z=>z.hiddenLock),vri=ld&&ld.ri>=0?ld.ri:-1;
 const mine=game.lawn.filter(n=>n.f===game.depth);
 for(const n of mine){if(typeof n.x==="number"&&open(n.x,n.y))continue;delete n.x;delete n.y;
  const busy=(x,y)=>(x===game.px&&y===game.py)||game.loot.some(l=>l.x===x&&l.y===y)||(game.traps||[]).some(t=>t.x===x&&t.y===y)||(game.fountains||[]).concat(game.healFountains||[]).some(t=>t.x===x&&t.y===y)||(game.vendor&&game.vendor.x===x&&game.vendor.y===y)||(game.ally&&!game.ally.following&&game.ally.x===x&&game.ally.y===y)||_m125At(x,y)||mine.some(o=>o!==n&&o.x===x&&o.y===y)||thFootAt(x,y)/* MOB-142 */||m27Keep(x,y)/* MOB-27 */;
  const r=mulberry32((hashSeed("SDA_LAWN_"+n.k)^(game.seed>>>0))+game.depth*7919),C=[];
  R.forEach((rm,i)=>{if(!i||i===vri)return;for(let y=rm.y;y<rm.y+rm.h;y++)for(let x=rm.x;x<rm.x+rm.w;x++)if(open(x,y)&&!busy(x,y))C.push({x:x,y:y});});
  if(!C.length)continue;const c=C[Math.floor(r()*C.length)];n.x=c.x;n.y=c.y;}}
function lawnSay(){for(const n of lawnHere())if(!n.got)log("A headstone stands on this floor: "+esc(lawnName(n))+". Dad has seen his garage.","blu");}
/* the item as it is dug up: plain, identified, uncursed */
function lawnItem(n){const t=lawnTpl(n.it);if(!t)return null;return t.kind==="consumable"?mkConsumable(t.t.id):mkGear(t.t,t.kind,null,true);}
function lawnStone(n){return 'HERE LIES <b>'+esc(lawnName(n).toUpperCase())+'</b><br>'+(n.nm?esc(lawnCls(n))+' &middot; ':'')+'Floor '+n.f+'<br>Taken by: '+(n.w?esc(n.w):'causes the coroner has politely declined to itemize')+(n.e?'<br><i>&ldquo;'+esc(n.e)+'&rdquo;</i>':'');}
function lawnStep(x,y){const n=lawnAt(x,y);if(!n||n.got||typeof openMenu!=="function")return;const t=lawnTpl(n.it),take=t&&!game.isDaily;if(n.seen&&!take)return;
 game.clickPath=[];n.seen=1;const nm=esc(lawnName(n));
 const tail=!t?'He was buried with nothing. The note says this was a choice.':take?'Someone buried him with his '+esc(t.t.name)+'.':'Someone buried him with his '+esc(t.t.name)+'. It stays there today. Today there is a list, and the list is the same for every Dad.';
 const opts=[];if(take)opts.push({label:"Borrow the "+esc(t.t.name),fn:()=>lawnTake(n)});opts.push({label:take?"Leave it with him":"Straighten the flowers and move on",fn:()=>{log("Dad stands there a moment. He straightens the flowers. "+nm+" would have done the same, and then mentioned it.","dim");syncUI();}});
 openMenu(lawnStone(n)+'<br><br>'+tail,opts);}
function lawnTake(n){if(!n||n.got||game.isDaily)return false;const it=lawnItem(n);if(!it)return false;if(!addItem(it)){syncUI();return false;}
 n.got=1;if(it.kind==="consumable")revealConsumable(it.id);log(lawnFill(lawnPickLine(LAWN_TAKE,n),n,it.name),"gold");log("A rivalry has begun. "+esc(lawnName(n))+" has not been told.","blu");
 if(typeof sfxPickup==="function")sfxPickup();game.itemsFound=(game.itemsFound||0)+1;mugEv("pick",it);tryCompleteFetchQuest(it);saveRun();syncUI();return true;}
/* the stairs down from a neighbor's floor: Dad is now deeper than he ever got (once per run for each neighbor) */
function lawnPass(fl){if(game.ascent||!Array.isArray(game.lawn))return;for(const n of game.lawn){if(n.f!==fl||n.pass)continue;n.pass=1;log(lawnFill(lawnPickLine(LAWN_PASS,n),n),"gold");
  const r=lawnLoad(),o=r.list.find(z=>z.k===n.k);if(o&&!o.b){o.b=1;lawnSave(r);}mugEv("lawnPass",n.k);}}
/* the one item a Dad is buried with: the best-ranked weapon, armor piece or charm he had, else something from the snack pocket */
function lawnBest(){const L=[];const see=it=>{if(!it||it.questFor)return;const t=lawnTpl(it.kind+":"+it.id);if(!t)return;if(it.kind==="consumable"){L.push({s:-1,k:"consumable:"+it.id});return;}const A=it.kind==="weapon"?WEAPONS:it.kind==="armor"?ARMORS:CHARMS;L.push({s:_gearRanks(A,it.kind)[A.indexOf(t.t)],k:it.kind+":"+it.id});};
 try{for(const s of SLOTS)see(game.equip[s]);for(const e of game.inv)see(e.it);}catch(e){}let b=null;for(const o of L)if(!b||o.s>b.s)b=o;return b?b.k:"";}
/* ===== save / load ===== */
/* ===== N20: HOA finale — multi-phase final boss + class resolutions ===== */
function hoaFinaleTick(){
 if(typeof HOA_PHASES==="undefined"||!game)return;
 const e=game.enemies&&game.enemies.find(x=>x.def&&x.def.id==="hoa_president");
 if(e){
  game.hoaSeen=true;
  if(e.hoaPhase===undefined){e.hoaPhase=1;e.hoaBaseAtk=e.scaledAtk||e.def.atk;for(const t of HOA_PHASES[0].lines)log(t,"red");}
  const pct=e.hp/e.maxhp;
  for(let i=1;i<HOA_PHASES.length;i++){const P=HOA_PHASES[i];
   if(e.hoaPhase<i+1&&pct<=P.at){e.hoaPhase=i+1;
    e.scaledAtk=(e.hoaBaseAtk||e.def.atk)+HOA_PHASES.slice(1,i+1).reduce((a,p)=>a+(p.atkBonus||0),0);
    if(P.patienceCost)game.moxie=Math.max(0,game.moxie-P.patienceCost);
    if(P.patienceZero)game.moxie=0;
    for(const t of P.lines)log(t,"red");}}
 }else if(game.hoaSeen&&!game.hoaDone){
  game.hoaDone=true;game.hoaSeen=false;
  const R=(typeof HOA_RESOLUTIONS!=="undefined")?(HOA_RESOLUTIONS[game.cls.id]||HOA_RESOLUTIONS.default):null;
  if(R)for(const t of R)log(t,"gold");
 }
}
function saveRun(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({clsId:game.cls.id,skin:game.skin||0,seed:game.seed,isDaily:!!game.isDaily,ascent:!!game.ascent,ascentDone:!!game.ascentDone,dailyDate:game.dailyDate||null,depth:game.depth,diffId:game.diff?game.diff.id:"weekend_warrior",hp:game.hp,maxhp:game.maxhp,str:game.str,def:game.def,per:game.per,wis:game.wis,moxie:game.moxie,maxmoxie:game.maxmoxie,level:game.level,xp:game.xp,xpNext:game.xpNext,gold:game.gold,equip:game.equip,inv:game.inv,dadisms:game.dadisms,statuses:game.statuses,inspectPts:game.inspectPts,hydraSlow:game.hydraSlow,kneeChance:game.kneeChance,backChance:game.backChance,px:game.px,py:game.py,ally:game.ally?{defId:game.ally.defId,hp:game.ally.hp,maxhp:game.ally.maxhp,x:game.ally.x,y:game.ally.y,following:!!game.ally.following,questDone:!!game.ally.questDone,questOffered:!!game.ally.questOffered,stance:allyStance(),dBurn:game.ally.dBurn||0,dWet:game.ally.dWet||0,dZap:game.ally.dZap||0,dChill:game.ally.dChill||0,dChillN:game.ally.dChillN||0,dChillAlt:!!game.ally.dChillAlt,dFrozen:game.ally.dFrozen||0,dBleed:game.ally.dBleed||0,dBleedN:game.ally.dBleedN||0,dDoubt:game.ally.dDoubt||0/* MOB-69 */,kit:game.ally.kit||{},bag:game.ally.bag||[]/* MOB-60 */,lvl:allyLvl(),xp:game.ally.xp||0/* MOB-89 */}:null,allyMet:game.allyMet||[],biomesSeen:game.biomesSeen||[],knownRecipes:game.knownRecipes||[],triedPairs:game.triedPairs||[],returning:game.returning||[],knownConsumables:game.knownConsumables||[],keyring:game.keyring||[],floorCache:game.floorCache||{},ledger:game.ledger||{},kills:game.kills||0,consumed:game.consumed||0,talentPicks:game.talentPicks||0,talents:game.talents||[],skillPts:game.skillPts||0,skills:game.skills||{}/* MOB-88 */,foodLuck:game.foodLuck||0,lightStep:!!game.lightStep,foodEaten:game.foodEaten||0,drinksTaken:game.drinksTaken||0,moolahEarned:game.moolahEarned||0,itemsFound:game.itemsFound||0,notesFound:game.notesFound||0,comedyFloors:game.comedyFloors||[],comedyShown:game.comedyShown||[],hoaSeen:!!game.hoaSeen,hoaDone:!!game.hoaDone,kickCd:game.kickCd||0/* MOB-94 */,m109Boom:!!game.m109Boom/* MOB-109 */,mugRun:game.mugRun||{}/* MOB-110 */,m91Held:game.m91Held||{}/* MOB-91 */,m127:game.m127||{}/* MOB-127 */,m153:game.m153||{n:0}/* MOB-153 */,m19:m19SaveList()/* MOB-19 */,lk:lkSave()/* MOB-103 */,m128:m128Save(),m128sub:game.m128sub||null/* MOB-128 */,m129:game.m129||null/* MOB-129 */,m92Floors:game.m92Floors||[]/* MOB-92 */,waterFloors:game.waterFloors||[],fountainFloors:game.fountainFloors||[],healFountainFloors:game.healFountainFloors||[]/* MOB-132 */,hd:game.hd||null/* MOB-137 */,lawn:game.lawn||[]/* MOB-138 */,gar:game.gar||null/* MOB-140 */,th:thSave()/* MOB-142 */,m27:game.m27||null/* MOB-27 */,conf:m141Get()/* MOB-141 */,sneak:!!game.sneak/* MOB-144 */}));}catch(e){}}
function clearRun(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}}
function hasSave(){try{return !!localStorage.getItem(SAVE_KEY);}catch(e){return false;}}
/* MOB-95: a saved run stores each item's picture rows, so after Continue gear kept the picture it was saved with
   (and lost its atlas art). Re-point weapons, armor and charms at their template's sprite by id, so old saves pick up
   the MOB-95 pictures. Only the picture changes; stats, affixes and identification are untouched. */
function _m95Relink(o,d){if(!o||typeof o!=="object"||d>6)return;if(Array.isArray(o)){if(o.length&&typeof o[0]==="string")return;for(const v of o)_m95Relink(v,d+1);return;}
 if((o.kind==="weapon"||o.kind==="armor"||o.kind==="charm")&&typeof o.id==="string"&&Array.isArray(o.sprite)){const L=o.kind==="weapon"?WEAPONS:o.kind==="armor"?ARMORS:CHARMS;const t=L.find(x=>x.id===o.id);if(t&&Array.isArray(t.sprite))o.sprite=t.sprite;return;}
 if(o.kind==="object"&&typeof o.id==="string"&&(!o.sprite||Array.isArray(o.sprite))){const r=RECIPES.find(x=>x.out&&x.out.kind==="object"&&x.out.id===o.id&&Array.isArray(x.out.sprite));if(r){o.sprite=r.out.sprite;return;}/* MOB-114: crafted objects get their own picture (old saves had none) */
  const t=OBJECTS.find(x=>x.id===o.id);if(t&&Array.isArray(t.sprite))o.sprite=t.sprite;return;}/* MOB-134: plain objects keep their atlas art after Continue */
 if(o.kind==="consumable"&&typeof o.id==="string"&&Array.isArray(o.sprite)){const t=CONSUMABLES.find(x=>x.id===o.id);if(t&&Array.isArray(t.sprite)){o.sprite=t.sprite;return;}
  const r=RECIPES.find(x=>x.out&&x.out.kind==="consumable"&&x.out.id===o.id&&Array.isArray(x.out.sprite));if(r)o.sprite=r.out.sprite;return;}/* MOB-134: a saved drink or snack used to keep a copy of its picture rows, which has no atlas art, so it looked different from a fresh one */
 for(const k in o){const v=o[k];if(v&&typeof v==="object")_m95Relink(v,d+1);}}
/* MOB-132: which floors get a flooded room, a water fountain and a Cooler of Restoration. Rolled once per run in newRun
   (moved here unchanged: same draws in the same order). Saved with the run since MOB-132; before that saveRun dropped them and
   continueRun set all three to [], so after any Continue the rest of the run had no water rooms, fountains or coolers. */
function _m132Roll(rnd){const _dl=Array.from({length:MAXDEPTH},(_,i)=>i+1);
 for(let _i=_dl.length-1;_i>0;_i--){const _j=Math.floor(rnd()*(_i+1));[_dl[_i],_dl[_j]]=[_dl[_j],_dl[_i]];}
 const _wf=new Set(_dl.slice(0,5));_dl.slice(5).forEach(d=>{if(rnd()<0.15)_wf.add(d);});game.waterFloors=Array.from(_wf);
 const _ff=new Set();[[1,10],[11,20],[21,40],[41,60],[61,80],[81,100]].forEach(([a,b])=>{const r=Array.from({length:b-a+1},(_,i)=>a+i);_ff.add(r[Math.floor(rnd()*r.length)]);});
 const _rf=_dl.filter(d=>!_ff.has(d));if(_rf.length)_ff.add(_rf[Math.floor(rnd()*_rf.length)]);game.fountainFloors=Array.from(_ff);
 // Healing fountains: up to 8, 10-12 floors apart
 game.healFountainFloors=[];{let _hf=2+Math.floor(rnd()*5);while(game.healFountainFloors.length<8&&_hf<=MAXDEPTH){game.healFountainFloors.push(_hf);_hf+=10+Math.floor(rnd()*3);}}}
function _m132Ok(a){return Array.isArray(a)&&a.every(n=>typeof n==="number"&&n>=1&&n<=MAXDEPTH&&n===Math.floor(n));}
/* Continue: use the saved lists. A save made before MOB-132 has none: a Daily run (not in Ascent) replays its own seeded roll exactly;
   any other run re-rolls once from its seed (deterministic, so a second Continue before the next save matches) and keeps the new
   lists off the floors already visited (the floor cache and the floor he is standing on), which stay as he saw them. */
function _m132Load(s){if(_m132Ok(s.waterFloors)&&_m132Ok(s.fountainFloors)&&_m132Ok(s.healFountainFloors)){game.waterFloors=s.waterFloors.slice();game.fountainFloors=s.fountainFloors.slice();game.healFountainFloors=s.healFountainFloors.slice();return;}
 const _sd=(typeof s.seed==="number"&&isFinite(s.seed))?s.seed:0;
 if(s.isDaily&&!s.ascent){_m132Roll(mulberry32(_sd+424242));return;}
 _m132Roll(mulberry32(((_sd|0)^0x132132)>>>0));
 const _vis=new Set(Object.keys(game.floorCache||{}).map(Number));_vis.add(game.depth);
 game.waterFloors=game.waterFloors.filter(d=>!_vis.has(d));game.fountainFloors=game.fountainFloors.filter(d=>!_vis.has(d));game.healFountainFloors=game.healFountainFloors.filter(d=>!_vis.has(d));}
function continueRun(){let s;try{s=JSON.parse(localStorage.getItem(SAVE_KEY));}catch(e){return false;}if(!s)return false;
 const cls=CLASSES.find(c=>c.id===s.clsId)||CLASSES[0];
 game={cls,skin:(typeof s.skin==="number"?s.skin:0),seed:s.seed,isDaily:!!s.isDaily,ascent:!!s.ascent,ascentDone:!!s.ascentDone,dailyDate:s.dailyDate||null,diff:(typeof DIFFICULTY_MODES!=="undefined"?DIFFICULTY_MODES.find(d=>d.id===(s.diffId||"weekend_warrior")):null)||null,depth:s.depth,hp:s.hp,maxhp:s.maxhp,str:s.str,def:s.def,per:s.per,wis:s.wis,moxie:s.moxie,maxmoxie:s.maxmoxie,level:s.level,xp:s.xp,xpNext:s.xpNext,gold:s.gold,equip:s.equip||{weapon:null,head:null,torso:null,arms:null,legs:null,feet:null,charm1:null,charm2:null},inv:s.inv||[],dadisms:s.dadisms||[],statuses:s.statuses||{},inspectPts:s.inspectPts||0,inspectedKeys:{},moxTick:0,hydraSlow:s.hydraSlow||0,kneeChance:s.kneeChance||0.05,backChance:s.backChance||0.05,hunger:0,hydra:cls.startHydra||0,hungerCap:100,hydraCap:100,globalReveal:false,drunkStack:0,px:s.px,py:s.py,enemies:[],loot:[],traps:[],doors:[],secrets:[],fountains:[],healFountains:[],waterFloors:[],fountainFloors:[],healFountainFloors:[],vendor:null,stairs:{x:0,y:0},stairsUp:null,floorCache:s.floorCache||{},ledger:(s.ledger&&typeof s.ledger==="object")?s.ledger:{},floor:null,seen:null,vis:null,fx:[],turn:0,kills:s.kills||0,consumed:s.consumed||0,skills:(s.skills&&typeof s.skills==="object")?s.skills:{}/* MOB-88: checked by m88Load below */,foodLuck:s.foodLuck||0,lightStep:!!s.lightStep,foodEaten:s.foodEaten||0,drinksTaken:s.drinksTaken||0,moolahEarned:s.moolahEarned||0,itemsFound:s.itemsFound||0,notesFound:s.notesFound||0,comedyFloors:Array.isArray(s.comedyFloors)?s.comedyFloors:[],comedyShown:Array.isArray(s.comedyShown)?s.comedyShown:[],hoaSeen:!!s.hoaSeen,hoaDone:!!s.hoaDone,kickCd:(typeof s.kickCd==="number"&&s.kickCd>0)?s.kickCd:0/* MOB-94 */,m109Boom:!!s.m109Boom/* MOB-109 */,mugRun:(s.mugRun&&typeof s.mugRun==="object")?s.mugRun:{}/* MOB-110 */,m91Held:(s.m91Held&&typeof s.m91Held==="object")?s.m91Held:{},m127:(s.m127&&typeof s.m127==="object")?s.m127:{}/* MOB-127 */,m153:(s.m153&&typeof s.m153==="object")?s.m153:{n:0}/* MOB-153 */,m92Floors:Array.isArray(s.m92Floors)?s.m92Floors:[]/* MOB-92 *//* MOB-91 */,hd:(s.hd&&typeof s.hd==="object"&&Array.isArray(s.hd.c)&&Array.isArray(s.hd.s))?s.hd:null/* MOB-137 */};
 _m132Load(s);/* MOB-132 */game.lawn=lawnFromSave(s.lawn);/* MOB-138 */game.gar=garFromSave(s.gar);/* MOB-140 */game.th=thFromSave(s.th);/* MOB-142 */game.m128sub=m128SubFrom(s.m128sub);/* MOB-128: before buildFloor, so the floor is not billed twice */game.m129=m129From(s.m129);/* MOB-129: the same for Auto-Ship */game.m27=m27From(s.m27);/* MOB-27: before buildFloor, so a solved puzzle stays solved */game.conf=m141From(s.conf);/* MOB-141: missing = 50 */game.sneak=s.sneak===true;/* MOB-144: missing = off */buildFloor();lkLoad(s);/* MOB-103 */m128Load(s);/* MOB-128 */game.px=s.px;game.py=s.py;m164Settle();/* MOB-164 */m27Settle();/* MOB-27 */if(_m125At(game.px,game.py))game.oddity=null;/* MOB-125: an old save standing on the spot */{const _d54=doorAt(game.px,game.py);if(_d54)_d54.open=true;}/* MOB-54: a save made before the door rule changed can put Dad where a door now stands; that door starts open */
 if(s.ally){game.ally=s.ally;if(game.ally.following){game.ally.x=s.px;game.ally.y=s.py;}}
 game.allyOrder=null;
 game.allyMet=s.allyMet||[];game.knownRecipes=s.knownRecipes||[];game.triedPairs=s.triedPairs||[];game.returning=s.returning||[];game.knownConsumables=s.knownConsumables||[];game.keyring=s.keyring||[];game.talents=Array.isArray(s.talents)?s.talents:[];const _m88w=m88Load(s);/* MOB-88 */m146Load();/* MOB-146 */if(m140("fridge2"))garCaps();/* MOB-140 */game.biomesSeen=s.biomesSeen||biomesSeenUpTo(game.depth);_m95Relink(game.inv,0);_m95Relink(game.equip,0);_m95Relink(game.ally,0);_m95Relink(game.loot,0);_m95Relink(game.floorCache,0);/* MOB-95 */_settlePlacements();computeVis();messages=[];log("Run resumed. Floor "+game.depth+".","gold");m19Load(s);/* MOB-19 */if(_m88w)log("The talent he never picked is now "+(2*_m88w)+" Dad Points. Nobody asked him which one he wanted. They just gave him the points.","gold");m88Nag();/* MOB-88 */mode=State.PLAY;mugEv("continue");/* MOB-110 */if(game.gar.at)garCard();/* MOB-140: the app closed at the garage */thIntro();/* MOB-142 */syncUI();return true;}
/* ===== vendor / shop ===== */
// Worth of a gear item's stats (incl. affixes). Better stats -> higher value; curses (negative mods) drag it down.
function gearWorth(it){let v=0;const W={atk:3,def:3,per:2,wis:2,cap:4,reach:2};for(const k in W)if(it[k])v+=it[k]*W[k];for(const a of(it.affixes||[]))if(a.mods)for(const k in W)if(a.mods[k])v+=a.mods[k]*W[k];if(it.throw)v+=2;return v;}
function shopPrice(it){const p=_shopBase(it),r=m88r("c2"),c=m140("can");/* MOB-140: the Coffee Can of Screws, +5% */return ((!r&&!c)||(it.societyItem&&it.sellValue))?p:Math.max(1,c?Math.round(p*(1-0.1*r)*1.05):Math.floor(p*(1-0.1*r)));}/* MOB-88 Haggler: buying only; what vendors pay Dad uses the full price */
function _shopBase(it){if(it.societyItem&&it.sellValue)return it.sellValue;
 if(it.kind==="consumable"&&it.suspiciousPrice)return Math.max(3,Math.floor((8+Math.floor(game.depth*1.5))/3));/* MOB-127: a suspicious discount */
 if(it.kind==="consumable")return Math.max(4,8+Math.floor(game.depth*1.5)+(it.heal||0)+Math.floor(((it.nourish||0)+(it.hydrate||0))/6)+(it.cures?6:0)+(it.moxie||0)*2);
 if(it.kind==="key"||it.kind==="protip")return 10+Math.floor(game.depth*2);
 if(it.upgradeKit)return 20+Math.floor(game.depth*1.5)+(it.upgradeKit.to==="any"?25:0);/* MOB-97 */
 if(it.kind==="weapon")return Math.max(6,15+Math.floor(game.depth*2)+gearWorth(it));
 if(it.kind==="armor")return Math.max(6,12+Math.floor(game.depth*2)+gearWorth(it));
 if(it.kind==="charm")return Math.max(6,10+Math.floor(game.depth*1.5)+gearWorth(it));
 return 8+Math.floor(game.depth);}
// Sell value: identified gear is worth more than unidentified; upgraded > plain > cursed.
function sellPrice(it){if(it.societyItem&&it.sellValue)return it.sellValue;let p=_shopBase(it)*0.5;
 if(["weapon","armor","charm"].includes(it.kind)){
  if(it.idd===false)p=_shopBase(Object.assign({},it,{affixes:[]}))*0.5*0.55; // MOB-53: a mystery item is priced as the plain base item (hidden upgrades/curses do not move the price), and fetches less at the desk
  else{const hasHelp=(it.affixes||[]).some(a=>a.type==="help");const cursed=(it.affixes||[]).some(a=>a.type==="hinder")&&!it.uncursed;if(cursed)p*=0.15;else if(hasHelp)p*=1.3;}
 }
 if(m140("can"))p=p*1.1+1e-9;/* MOB-140 */return Math.max(1,Math.floor(p));}
function sellItem(idx,_ok){const e=game.inv[idx];if(!e)return;const it=e.it;if(!_ok&&m153Ask(it,function(){if(game.inv[idx]===e)sellItem(idx,true);},1))return;/* MOB-153: Old Faithful asks once more */const sp=sellPrice(it);const nm=itemDisplayName(it);const _m53u=["weapon","armor","charm"].includes(it.kind)&&it.idd===false;game.gold+=sp;removeEntry(e,1);mugEv("sell");/* MOB-110 */log("Sold "+nm+" for "+sp+" moolah. The vendor will resell it at a markup. That is the way of things.","grn");if(_m53u)log(_m53Reveal(it),"gold");buildShop();syncUI();}
/* MOB-53 (KBP 2026-11-13): unidentified gear stays unidentified to both of you until the sale is done; then he holds it up to the light */
function _m53Reveal(it){const af=it.affixes||[];if(!af.length)return "He holds the "+it.name+" up to the light. Completely unmodified. He looks relieved. You both move on.";const cur=af.some(a=>a.type==="hinder")&&!it.uncursed;const help=af.some(a=>a.type==="help");const names=af.map(a=>a.name).join(", ");
 if(cur)return "He holds the "+it.name+" up to the light: "+names+". It was cursed. He looks delighted. You decide not to ask what he does with these.";
 if(help)return "He holds the "+it.name+" up to the light: "+names+". He whistles. You do the math on what you just let go for "+sellPrice(Object.assign({},it,{idd:false}))+" moolah. Some lessons cost money.";
 return "He holds the "+it.name+" up to the light: "+names+". He shrugs. You shrug. A fair deal, technically.";}
function openShop(){shopOpen=true;try{_m53Tab=0;}catch(e){}buildShop();syncOverlays();}
/* MOB-72: vendor stock runs out. Counts are per run, per floor and per stock row, kept in memory (not in the save) */
var _shopSold={};
function shopStockQty(it){if(it.shopQty)return it.shopQty;/* MOB-135: a per-item count (YallTube videos: 1 per store) */const r=(it.rarity||"Common");if(r==="Mythic"||r==="Legendary"||r==="Epic")return 1;if(r==="Rare")return 2;if(r==="Uncommon")return 3;return 5;}
function _shopKey(i){return (game.seed||0)+":"+(game.ascent?"a":"d")+":"+game.depth+":"+i;}
function shopLeft(i,it){return Math.max(0,shopStockQty(it)-(_shopSold[_shopKey(i)]||0));}
function shopNoteSold(i){const k=_shopKey(i);_shopSold[k]=(_shopSold[k]||0)+1;}
/* ===== fountain ===== */
function useFountain(fn){if(fn.charges<=0){log("The fountain is empty. It gave all it had.","dim");return;}fn.charges--;mugEv("fountain");/* MOB-110 */game.hydra=Math.max(0,game.hydra-40);game.hunger=Math.max(0,game.hunger-10);log("You drink from the fountain. Hydration: restored. Dignity: intact.","blu");if(fn.charges===0)log("The fountain sputters and goes dry.","dim");endTurn();}
/* ===== healing fountain (The Cooler of Restoration) ===== */
function useHealFountain(fn){if(fn.charges<=0){log("The cooler holds only warm backwash now. You decline.","dim");return;}fn.charges--;mugEv("fountain");/* MOB-110 */const amt=Math.floor(game.maxhp*0.4)+8;game.hp=Math.min(game.maxhp,game.hp+amt);addFX({kind:"blast",cells:[{x:fn.x,y:fn.y},{x:game.px,y:game.py}],t:0,life:12,color:"#5fbf4f"});log("You drink the humming red liquid. +"+amt+" HP. Probably fine. Tastes like 2012."+m144Say(m144Noise(game.px,game.py,"fountain"))/* MOB-144: the cooler lid */,"grn");if(fn.charges===0)log("The Cooler of Restoration is spent. It did what it could.","dim");endTurn();}
/* ===== MOB-24 (KBP 2026-11-09): EXAMINE an unidentified weapon, armor piece or charm in the bag.
   Below WIS 5 (effective) nothing can be learned and no turn is spent. From WIS 5: one try per item per character level, costs a
   turn. Full identification 5% per WIS point above 4 (max 75%); failing that, 20% + 5% per WIS point above 5 (max 95%) to learn
   one hidden property (affix). Learned properties ride on the item itself (it.m24r = affix keys, it.m24lv = level of the last
   try), so they are kept in the run save with the bag; old sda_save_v4 saves have neither field and read as "never examined".
   Rolls use Math.random, never the floor seed, so Seeded and Daily floors are unchanged. */
const M24_BASE=5;
const M24_MISS=["You study the {it} for a long moment. It gives up nothing. Neither do you.",
 "You read the {it} like a contract. The fine print is in a language called Later.",
 "You hold the {it} at arm's length, then closer, then at arm's length again. Your reading glasses are on your head.",
 "You knock on the {it}. Nobody answers. You nod as if that told you something.",
 "You turn the {it} over twice and say \"Huh.\" That is the whole report."];
function m24Can(it){return !!(it&&["weapon","armor","charm"].includes(it.kind)&&it.idd===false);}
function m24Key(a){return String((a&&(a.id||a.name))||"");}
function m24Full(w){return w<M24_BASE?0:Math.min(0.75,0.05*(w-4));}
function m24Part(w){return w<M24_BASE?0:Math.min(0.95,0.20+0.05*(w-M24_BASE));}
function m24Known(it){const R=(it&&Array.isArray(it.m24r))?it.m24r:[];return ((it&&it.affixes)||[]).filter(a=>R.includes(m24Key(a)));}
function m24Tried(it){return !!(it&&typeof game!=="undefined"&&game&&it.m24lv===game.level);}
function m24Pct(x){return Math.round(x*100);}
/* the odds line under the bag item's buttons (ui.js); "" when the item is not one Examine can study */
function m24Odds(it){if(!m24Can(it))return "";const w=effWis();
 if(w<M24_BASE)return "Examine: Wisdom "+w+". It takes Wisdom "+M24_BASE+" to learn anything by looking.";
 if(m24Tried(it))return "Examine: already studied at level "+game.level+". Try again at level "+(game.level+1)+".";
 return "Examine (Wisdom "+w+", costs a turn, once per level): "+m24Pct(m24Full(w))+"% to identify it, else "+m24Pct(m24Part(w))+"% to learn one hidden property.";}
function m24Examine(e){const it=e&&e.it;if(!it)return false;
 if(!m24Can(it)){log(itemDisplayName(it)+" — "+(it.desc||it.kind),"dim");return false;}/* the old Examine: flavor text, no turn */
 const w=effWis();
 if(w<M24_BASE){log("You squint at the "+it.name+". It squints back. (Wisdom "+w+": it takes Wisdom "+M24_BASE+" to learn anything by looking.)","dim");return false;}
 if(m24Tried(it)){log("You have already stared at the "+it.name+" this level. It has nothing new to say until you are older and wiser. (Level "+(game.level+1)+".)","dim");return false;}
 it.m24lv=game.level;const R=Array.isArray(it.m24r)?it.m24r:[];const left=(it.affixes||[]).filter(a=>!R.includes(m24Key(a)));
 if(Math.random()<m24Full(w)){it.idd=true;const af=(it.affixes||[]).map(a=>a.name).join(", ");
  log("You turn the "+it.name+" over, find a stamped part number, and remember a manual you skimmed in 1998. Identified: "+(af||"nothing special about it, which is its own kind of special")+"."+(isCursed(it)?" It is cursed. Somehow you knew. You always know.":""),"grn");}
 else if(left.length&&Math.random()<m24Part(w)){const a=left[Math.floor(Math.random()*left.length)];it.m24r=R.concat([m24Key(a)]);
  log("You hold the "+it.name+" up to the light. One thing is certain: "+(a.type==="help"?"Upgrade: ":a.type==="hinder"?"Learning Experience: ":"")+a.name+"."+(left.length>1?" The rest is still a mystery.":" That may be all of it. May."),"grn");}
 else log(M24_MISS[Math.floor(Math.random()*M24_MISS.length)].replace("{it}",it.name),"dim");
 endTurn();return true;}
/* ===== identify (Owner's Manual) ===== */
function identifyAll(){let n=0;for(const e of game.inv){const it=e.it;if(["weapon","armor","charm"].includes(it.kind)&&!it.idd){it.idd=true;n++;}if(it.kind==="consumable"&&!consKnown(it)){revealConsumable(it.id);n++;}}for(const k of SLOTS){const g=game.equip[k];if(g)g.idd=true;}if(n)log("You read the manual. "+n+" item(s) revealed for what they truly are. Some you wish you hadn't asked.","gold");else log("You read the manual cover to cover. Nothing here was a mystery. You feel learned anyway.","dim");}
function useObject(e){const it=e.it;
 if(it.identify){closeOverlays();identifyAll();removeEntry(e,1);endTurn();return;}
 if(it.uncurse){uncurseSelected(e);return;}
 if(it.identifySingle){closeOverlays();identifySingleItem(e);return;}
 if(it.upgradeKit){closeOverlays();m97Pick(e);return;}/* MOB-97 */
 if(m133Is(it)){closeOverlays();m133Pick(e);return;}/* MOB-133 */
 if(it.revealRecipe){closeOverlays();revealRecipe(e);return;}
 if(it.attrBoost){closeOverlays();applyAttrBoost(it.attrBoost,e);return;}
 if(it.learnDadism){closeOverlays();const learnable=DADISMS.filter(d=>d.learnable&&!game.dadisms.includes(d.id));if(!learnable.length){log("You already know every Dadism on this scroll. The scroll folds itself back, impressed.","dim");return;}const ld=learnable[Math.floor(Math.random()*learnable.length)];if(gainDadism(ld.id)){removeEntry(e,1);endTurn();}return;}
 if(it.societyItem){log("You examine "+it.name+". I guess someone might find this useful. (Sell at a vendor for "+it.sellValue+"g.)","dim");return;}
 log(it.name+": "+it.desc,"dim");}
/* ===== MOB-97 (KBP 2026-11-26): universal upgrade kits (OBJECTS with upgradeKit {to:"weapon"|"armor"|"any", stat, amt}).
   The piece's own stat goes up and it keeps the count in g.up (and its plain name in g.baseName); both ride in the run save
   with the item, so an old sda_save_v4 save simply has no upgrades. At most M97_MAX a piece; a refused try costs nothing. ===== */
var M97_MAX=3;
function m97Fits(kit,g){if(!kit||!kit.upgradeKit||!g)return false;const t=kit.upgradeKit.to;return (g.kind==="weapon"&&(t==="weapon"||t==="any"))||(g.kind==="armor"&&(t==="armor"||t==="any"));}
function m97Stat(kit,g){if(kit.upgradeKit.stat)return kit.upgradeKit.stat;if(g.kind==="weapon")return "atk";let best="def",bv=g.def||0;for(const k of["atk","per","wis"])if((g[k]||0)>bv){best=k;bv=g[k];}return best;}
function m97Targets(kit){const L=[];for(const k of SLOTS){const g=game.equip[k];if(m97Fits(kit,g))L.push({g:g,worn:true});}for(const en of game.inv)if(m97Fits(kit,en.it))L.push({g:en.it,worn:false});return L;}
function m97Pick(e){const kit=e.it;const L=m97Targets(kit);
 if(!L.length){log("Nothing here for the "+kit.name+" to improve. It needs a "+(kit.upgradeKit.to==="any"?"weapon or armor piece":kit.upgradeKit.to==="armor"?"armor piece":"weapon")+".","dim");return;}
 openMenu("UPGRADE &mdash; pick the gear.<br><span class=\"dim\">"+kit.name+": +"+(kit.upgradeKit.amt||1)+" "+(kit.upgradeKit.stat?kit.upgradeKit.stat.toUpperCase():"to the main stat")+", up to +"+M97_MAX+" a piece. Takes a turn.</span>",
  L.map(function(t){const n=t.g.up||0;return {label:itemNameSlot(t.g)+(t.worn?" (worn)":"")+(n>=M97_MAX?" &mdash; maxed":" &mdash; +"+(kit.upgradeKit.amt||1)+" "+m97Stat(kit,t.g).toUpperCase()),fn:function(){m97Apply(e,t.g);}};}));}
function m97Apply(e,g){const kit=e&&e.it;if(!kit||!kit.upgradeKit||!game.inv.includes(e)){log("The kit is gone. Somebody borrowed it.","dim");return false;}
 if(!m97Fits(kit,g)){log("The "+kit.name+" does not fit that. Very little fits that.","dim");return false;}
 const n=g.up||0;if(n>=M97_MAX){log("The "+(g.baseName||g.name)+" is already +"+M97_MAX+". The "+kit.name+" has reached structural capacity. So has the "+(g.baseName||g.name)+".","dim");return false;}
 const st=m97Stat(kit,g),amt=kit.upgradeKit.amt||1;g[st]=(g[st]||0)+amt;g.up=n+1;if(!g.baseName)g.baseName=g.name;g.name=g.baseName+" +"+g.up;
 removeEntry(e,1);
 const L=["You apply the "+kit.name+" to the "+g.baseName+" with the confidence of a man who skipped the instructions. +"+amt+" "+st.toUpperCase()+". It is now the "+g.name+".",
  "The "+g.baseName+" is upgraded: +"+amt+" "+st.toUpperCase()+". It is now the "+g.name+". It has never been more itself.",
  "+"+amt+" "+st.toUpperCase()+". The "+g.name+" is a better tool than it was this morning. So, for the record, is he."];
 log("UPGRADED: "+g.name+"!","gold");log(L[(g.up-1)%L.length],"gold");if(g.up>=M97_MAX)log("That is as far as it goes. Any more and it becomes a different, worse object.","dim");
 mugEv("upgrade");if(typeof ovInv!=="undefined"&&ovInv)buildInv();syncUI();endTurn();return true;}
/* ===== MOB-133 (form 2026-12-10, KBP 2026-12-15): TAPE IT. The Half Roll of Duct Tape (OBJECTS tapeIt) adds the existing
   "Reinforced w/ Duct Tape" affix (+2 DEF) to one identified weapon, armor piece or charm, worn or in the bag; once a piece;
   the roll is used up; one turn. Cursed gear can be taped and stays cursed. Rarity is not changed. The affix rides in the run
   save with the item like any rolled affix, so sda_save_v4 is unchanged. ===== */
function m133Is(it){return !!(it&&(it.tapeIt||(it.kind==="object"&&it.id==="ducttape")));}/* a roll carried from a save made before MOB-133 has no tapeIt flag */
function m133Has(g){return (g&&g.affixes||[]).some(function(a){return a&&a.id==="reinforced";});}
function m133Fits(g){return !!(g&&["weapon","armor","charm"].includes(g.kind)&&g.idd&&!m133Has(g));}
function m133Targets(){const L=[];for(const k of SLOTS){const g=game.equip[k];if(m133Fits(g)||m146Wants(g))L.push({g:g,worn:true});}for(const en of game.inv)if(m133Fits(en.it)||m146Wants(en.it))L.push({g:en.it,worn:false});return L;}/* MOB-146: a worn weapon qualifies too */
function m133Pick(e){const L=m133Targets();
 if(!L.length){log("Nothing here wants taping. The tape needs an identified weapon, armor piece or charm that has not already been taped, or a weapon or armor piece that has seen some use.","dim");return;}
 openMenu("TAPE IT &mdash; pick the gear.<br><span class=\"dim\">Half Roll of Duct Tape: Reinforced w/ Duct Tape (+2 DEF), once a piece; on a worn weapon or armor piece, condition back to 100. Uses up the roll. Takes a turn.</span>",
  L.map(function(t){const P=[];if(m133Fits(t.g))P.push("+2 DEF");if(m146Wants(t.g))P.push("condition "+m146Show(t.g)+" &rarr; 100");/* MOB-146 */return {label:itemNameSlot(t.g)+(t.worn?" (worn)":"")+" &mdash; "+P.join(", "),fn:function(){m133Apply(e,t.g);}};}));}
function m133Apply(e,g){if(!e||!m133Is(e.it)||!game.inv.includes(e)){log("The tape is gone. It always is, when you need it.","dim");return false;}
 const _fits=m133Fits(g),_fix=m146Wants(g);/* MOB-146: a worn weapon can be taped again, to reset its condition */
 if(!_fits&&!_fix){log(m133Has(g)?"The "+g.name+" is already taped. A second layer is just a cry for help.":"The tape will not stick to that. It has standards, apparently.","dim");return false;}
 if(_fits){const af=AFFIXES.find(function(a){return a.id==="reinforced";});if(!af)return false;g.affixes=(g.affixes||[]).concat([af]);}
 if(_fix)g.cond=100;
 removeEntry(e,1);
 log(_fits?"TAPED: "+g.name+" is now Reinforced w/ Duct Tape (+2 DEF)."+(_fix?" Condition back to 100.":""):"TAPED: the "+g.name+" is back to condition 100. It was already Reinforced; this layer is purely structural.","gold");
 log(isCursed(g)?"The tape holds. So does the curse.":["He wraps it twice, then once more for luck. It will outlive the house.","Silver, eternal and load-bearing. The "+g.name+" has never been more committed.","Three passes of tape and a firm pat. Engineers weep. The "+g.name+" does not."][((game.turn|0)%3+3)%3],"gold");
 if(typeof ovInv!=="undefined"&&ovInv)buildInv();syncUI();endTurn();return true;}
/* ===== MOB-146 (KBP 2026-12-15): weapon wear, run A. Every weapon has a condition (w.cond), 100 = fine; missing = 100, so weapons
   in saves made before MOB-146 and every weapon found, bought or crafted start at 100 and sda_save_v4 is unchanged. A hit that lands
   on a creature takes 1 point x M146_WEAR (js/data.js: Sturdy 0.5, Normal 1, Flimsy 2); thrown things do not wear. 50-26 Worn: -1 ATK;
   25-1 Held Together by Hope: -2 ATK; 0 Broken: the weapon's own ATK counts as 1 until repaired (never destroyed or dropped). TAPE IT
   (MOB-133) sets a worn weapon back to 100; the repair Dadisms (DADISMS kind "repair") add a little. No dice are rolled, so floors and
   Seeded/Daily runs are unchanged. Armor wear, vendor repair, Old Faithful and rust are MOB-153 (run B). ===== */
const M146_STEPS=["Fine","Worn","Held Together by Hope","Broken"];
function m146C(w){const c=(w&&typeof w.cond==="number"&&isFinite(w.cond))?w.cond:100;return Math.max(0,Math.min(100,c));}
function m146Step(c){return c<=0?3:c<=25?2:c<=50?1:0;}
function m146Rate(w){const r=(w&&typeof M146_WEAR!=="undefined")?M146_WEAR[w.id]:0;return (typeof r==="number"&&r>0)?r:1;}
function m146Show(w){return Math.ceil(m146C(w));}
function m146Wants(g){return !!(g&&(g.kind==="weapon"||m153Wears(g))&&m146C(g)<100);}/* MOB-153: worn armor too */
function m146Pen(){const w=game&&game.equip&&game.equip.weapon;if(!w||w.kind!=="weapon")return 0;const s=m146Step(m146C(w));return s===3?Math.max(2,(w.atk||0)-1):s;}
function m146Line(w){if(w&&w.kind==="armor")return [m153ALine(w),m159Line(w)].filter(Boolean).join(", ");/* MOB-153; MOB-159 */if(!w||w.kind!=="weapon")return "";const P=[],c=m146C(w);if(c<100){const s=m146Step(c);P.push("Condition "+m146Show(w)+"/100"+(s?", "+M146_STEPS[s]+(s===3?" (its ATK counts as 1)":" (-"+s+" ATK)"):""));}if(w.oldF)P.push("Old Faithful (+1 ATK, half wear)");/* MOB-153 */{const _m159=m159Line(w);if(_m159)P.push(_m159);}/* MOB-159 */return P.join(", ");}
function m146Hit(){const w=game.equip&&game.equip.weapon;if(!w||w.kind!=="weapon")return;const b=m146C(w);if(b<=0)return;const s0=m146Step(b);
 {const _q=m159Q(w);w.cond=Math.round(Math.max(0,b-m146Rate(w)*m153Mul(w)*m159Mul(w)/* MOB-159 */)*_q)/_q;}/* MOB-153: Old Faithful halves, rust doubles */const s1=m146Step(w.cond);if(s1===s0)return;
 if(s1===1){log("The "+w.name+" has developed a wobble. It is now a feature. Worn: -1 ATK.","red");log("A Half Roll of Duct Tape sets it back to 100 (TAPE IT, from the bag).","dim");}
 else if(s1===2)log("The "+w.name+" is now Held Together by Hope. Hope is not a structural material. -2 ATK.","red");
 else log("The "+w.name+" is Broken. He keeps swinging it out of loyalty. Its ATK counts as 1 until it is taped or patched.","red");
 if(typeof ovInv!=="undefined"&&ovInv)buildInv();}
function m146Fix(w,amt){const b=m146C(w);w.cond=Math.min(100,Math.round((b+amt)*10)/10);return Math.round((w.cond-b)*10)/10;}
function m146Dz(d){const w=game.equip&&game.equip.weapon;
 if(!w||w.kind!=="weapon"){log("He has nothing in his hands to maintain. He maintains eye contact instead. (No Patience spent.)","dim");return false;}
 if(m146C(w)>=100){log("The "+w.name+" is in perfect condition. He taps it anyway, as a preventive measure. (No Patience spent.)","dim");return false;}
 const s0=m146Step(m146C(w)),gn=m146Fix(w,d.power||0),s1=m146Step(m146C(w));
 addFX({kind:"blast",cells:[{x:game.px,y:game.py}],t:0,life:8,color:"#c0c0c0"});
 log(d.name+". The "+w.name+": +"+gn+" condition ("+m146Show(w)+"/100"+(s1?", "+M146_STEPS[s1]:"")+").","grn");
 log(d.id==="wiggle"?"Righty-tighty. Lefty-loosey. Wiggly-fixy.":"He hits it against the wall. It is better. Nobody can explain why.","dim");
 if(s1<s0&&s0===3)log("It is no longer Broken. It is merely disappointing, which is a step up.","grn");
 return true;}
function m146Load(){if(!game||!game.cls||!Array.isArray(game.dadisms))return;for(const d of DADISMS)if((d.m146||d.m157/* MOB-157 */)&&d.classes.includes(game.cls.id)&&!game.dadisms.includes(d.id))game.dadisms.push(d.id);}/* a run saved before MOB-146 learns the repair Dadisms on Continue */
/* ===== MOB-153 (from MOB-146, KBP 2026-12-15 draft ideas A-D): wear, run B. No dice are rolled, so floors and Seeded/Daily runs
   are unchanged; the spray is vendor-only, so the loot pool is unchanged too.
   A. Armor wear ("Threadbare"): each creature hit that lands takes 1 condition point x M153_ARMOR_WEAR (missing = 1) from every
      equipped armor piece that gives DEF (psychic hits skip the armor, so they skip the wear). At 0 a piece gives half its DEF
      (rounded down; affixes such as Reinforced still count in full). TAPE IT and the vendor reset it. Missing cond = 100.
   B. "The Guy Who Knows a Guy": every vendor repairs the equipped weapon and armor: 1 moolah per missing point x (1 + floor/25),
      rounded up. No turn.
   C. Old Faithful: a weapon equipped on arrival at a floor and still equipped when Dad leaves it earns 1 floor (w.m153F; floors add
      up, they need not be in a row); at 10 it is Old Faithful (w.oldF): +1 ATK and half wear; dropping asks twice, selling asks once
      more after the usual sale question. game.m153 = {n: floors changed this run, dry: n of the floor the spray protects, rl: n of the
      floor the rust line was shown}; saved with the run (missing = {n:0}, so sda_save_v4 keeps loading).
   D. Rust: a metal weapon (M153_METAL) wears double while Dad stands on a water tile or is Soaked. Squeak-B-Gone Spray (vendor-only
      consumable): +50 condition on the equipped weapon and no rust for the rest of the floor. ===== */
function m153G(){if(!game.m153||typeof game.m153!=="object")game.m153={n:0};if(typeof game.m153.n!=="number"||!isFinite(game.m153.n))game.m153.n=0;return game.m153;}
function m153Wears(g){return !!(g&&g.kind==="armor"&&(g.def||0)>0);}
function m153Bare(g){return m153Wears(g)&&m146C(g)<=0;}
function m153ARate(g){const r=(g&&typeof M153_ARMOR_WEAR!=="undefined")?M153_ARMOR_WEAR[g.id]:0;return (typeof r==="number"&&r>0)?r:1;}
function m153OF(){const w=game&&game.equip&&game.equip.weapon;return (w&&w.kind==="weapon"&&w.oldF)?1:0;}
function m153Wet(){try{if(hasStatus("soaked"))return true;const r=game.floor&&game.floor.grid&&game.floor.grid[game.py];return !!(r&&r[game.px]===2);}catch(e){return false;}}
function m153Metal(w){return !!(w&&typeof M153_METAL!=="undefined"&&M153_METAL.indexOf(w.id)>=0);}
function m153Rusty(w){const M=m153G();return m153Metal(w)&&M.dry!==M.n&&m153Wet();}
function m153Mul(w){let k=1;if(w&&w.oldF)k*=0.5;if(m153Rusty(w)){k*=2;const M=m153G();if(M.rl!==M.n){M.rl=M.n;log("Water and metal. The "+w.name+" rusts while you watch: double wear while he is wet. (Squeak-B-Gone Spray stops it for the floor.)","red");}}return k;}
function m153Hurt(){for(const k of SLOTS){const g=game.equip[k];if(!m153Wears(g))continue;const b=m146C(g);if(b<=0)continue;{const _q=m159Q(g);g.cond=Math.round(Math.max(0,b-m153ARate(g)*m159Mul(g)/* MOB-159 */)*_q)/_q;}
  if(g.cond<=0)log("The "+g.name+" is Threadbare. It still technically counts as clothing. Half its DEF, until it is taped or repaired.","red");}
 if(typeof ovInv!=="undefined"&&ovInv&&typeof buildInv==="function")buildInv();}
function m153ALine(g){if(!m153Wears(g))return "";const c=m146C(g);if(c>=100)return "";return "Condition "+m146Show(g)+"/100"+(c<=0?", Threadbare (half its DEF)":"");}
function m153Mark(){const w=game.equip&&game.equip.weapon;if(w&&w.kind==="weapon")w.m153At=m153G().n;}
function m153Floor(){const M=m153G(),w=game.equip&&game.equip.weapon;
 if(w&&w.kind==="weapon"&&w.m153At===M.n&&!w.oldF){w.m153F=(w.m153F||0)+1;if(w.m153F>=10){w.oldF=true;log("Ten floors together. The "+w.name+" is now Old Faithful: +1 ATK, and it wears at half its rate. He would never say it out loud. He does not have to.","gold");}}
 M.n++;m153Mark();}
function m153Ask(it,go,n){if(!(it&&it.kind==="weapon"&&it.oldF))return false;
 const two=function(){openConfirm("Old Faithful. Ten floors. The "+it.name+" never once asked for anything. Really let it go?",go,{yes:"Let it go",no:"Keep it"});};
 openConfirm("You have been through a lot together. Are you sure?",n>=2?two:go,{yes:"I'm sure",no:"Keep it"});return true;}
function m153Price(g){return Math.max(1,Math.ceil((100-m146C(g))*(1+(game.depth||1)/25)));}
function m153RepList(){const L=[];for(const k of SLOTS){const g=game.equip[k];if(!g)continue;if((g.kind==="weapon"||m153Wears(g))&&m146C(g)<100)L.push({k:k,g:g,price:m153Price(g)});}return L;}
function m153AskRepair(k){const g=game.equip&&game.equip[k];if(!g||m146C(g)>=100){log("Nothing there needs fixing. He looks almost disappointed.","dim");syncUI();return;}const p=m153Price(g);
 openConfirm("Repair the "+g.name+" (condition "+m146Show(g)+"/100) for "+p+" moolah? He sucks air through his teeth. That is the price going up.",function(){m153Repair(k);},{yes:"Fix it",no:"Never mind"});}
function m153Repair(k){const g=game.equip&&game.equip[k];if(!g||m146C(g)>=100){syncUI();return false;}const p=m153Price(g);
 if(game.gold<p){log("Not enough moolah. Need "+p+" moolah. He says he can do it for less if you do not need it to work.","red");syncUI();return false;}
 game.gold-=p;g.cond=100;log("Repaired: the "+g.name+" is back to condition 100. -"+p+" moolah. He knows a guy. The guy was him.","grn");
 if(typeof buildShop==="function"&&typeof shopOpen!=="undefined"&&shopOpen)buildShop();syncUI();return true;}
function m153Spray(it){const M=m153G(),w=game.equip&&game.equip.weapon;M.dry=M.n;
 if(!w||w.kind!=="weapon"){log("He sprays the air. The air squeaks less. Nothing rusts for the rest of the floor, mostly because he has nothing to rust.","dim");return;}
 const gn=m146Fix(w,it.spray||50);log("Squeak-B-Gone. The "+w.name+": +"+gn+" condition ("+m146Show(w)+"/100). No rust for the rest of this floor.","grn");log("It smells like a garage in 1987. He breathes it in like a fine wine.","dim");}
/* ===== MOB-159 (KBP 2026-12-26): wear mods. AFFIXES (js/data.js) with a wear field multiply the condition a weapon or armor piece
   loses per hit: Built to Last x0.5, Over-Engineered x0.25 (mostly-metal gear only, so rarer), of Planned Obsolescence x2 and
   Some Assembly Required (Again) x1.5 (both curses: Goop-Gone and The Original Receipt remove them). Several multiply together and
   with Old Faithful and rust. Mods are saved with each piece, so sda_save_v4 is unchanged. No dice. ===== */
function m159Mul(g){let k=1;if(!g)return k;for(const a of (g.affixes||[])){if(!a)continue;const d=(typeof AFFIXES!=="undefined"&&AFFIXES.find(x=>x.id===a.id))||a;const w=d.wear;if(typeof w==="number"&&w>0&&isFinite(w))k*=w;}return k;}
function m159Q(g){return m159Mul(g)===1?10:100;}/* condition kept to 0.1 as before; to 0.01 when a wear mod is on, so a quarter rate is not rounded away */
function m159Line(g){if(!g||!g.idd||!(g.kind==="weapon"||m153Wears(g)))return "";const k=m159Mul(g);if(k===1)return "";return "Wears at x"+(Math.round(k*100)/100)+" (mods)";}
/* ===== MOB-160 (KBP 2026-12-26): The Doorway Effect trap (TRAPS_DEF id "doorway", forget:true). Dad forgets the map of the floor:
   every seen tile he cannot see right now goes back to unexplored (game.seen; the floor cache copies it). Known traps, the
   Bestiary and everything else stay. No damage; the MOB-141 trap Confidence loss applies. No dice. ===== */
var M160_STATS={n:0,tiles:0};
function m160Forget(){if(!game||!game.seen)return 0;let n=0;for(let y=0;y<MAP_H;y++){const S=game.seen[y],V=game.vis&&game.vis[y];if(!S)continue;for(let x=0;x<MAP_W;x++)if(S[x]&&!(V&&V[x])){S[x]=false;n++;}}
 if(typeof computeVis==="function")computeVis();M160_STATS.n++;M160_STATS.tiles+=n;
 log("You walked into this room for a reason, but can't remember why.","red");
 log(n?"The rest of the floor plan has left the building. What he can see right now, he still knows.":"There was not much of a map to forget. He forgets it anyway, on principle.","dim");
 if(typeof markDirty==="function")markDirty();return n;}
/* ===== MOB-162 (KBP 2026-12-26): creatures attack the companion. On its turn, a creature that is not beside Dad but is beside a
   following companion (straight lines, as before) swings at the companion instead of stepping: a log line and the MOB-73 lunge
   (render.js reads m162Lunge). Damage = creature ATK - the companion's DEF, as the silent end-of-turn damage was; that silent
   damage in allySufferAdjacent is gone, so nothing is hit twice. Bosses and the Dog Walker keep targeting Dad. A creature that hits
   the companion counts as having hit Dad for a neutral companion (e.hitDad), so it fights back. No save change. ===== */
var M162_STATS={hits:0,dmg:0,falls:0};
var _m162Lg=(typeof WeakMap==="function")?new WeakMap():null;
function m162Lunge(e){if(!_m162Lg||!e)return null;const r=_m162Lg.get(e);return (r&&r.t===(game&&game.turn))?r:null;}
function m162Try(e){const A=game.ally;if(!A||!A.following||!(A.hp>0)||!e||e.isBoss||e.isDog||(e.def&&e.def.isDogWalker))return false;
 if(Math.abs(e.x-A.x)+Math.abs(e.y-A.y)!==1)return false;const def=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===A.defId):null;if(!def)return false;
 e.hitDad=true;/* MOB-28: a neutral companion answers it */if(_m162Lg)_m162Lg.set(e,{t:game.turn,dx:Math.sign(A.x-e.x),dy:Math.sign(A.y-e.y)});
 if(e.blind>0){e.blind--;if(Math.random()<0.6){log(e.def.name+" swings at "+def.name+" and misses.","dim");return true;}}
 const dmg=Math.max(0,(e.scaledAtk||e.def.atk)-allyDefStat(def));M162_STATS.hits++;
 if(dmg>0){A.hp-=dmg;M162_STATS.dmg+=dmg;log(e.def.name+" hits "+def.name+" for "+dmg+".","red");const _ct=dtCreatureType(e);if(_ct&&A.hp>0&&Math.random()<DT_PROC_CREATURE)dtApplyUnit(A,_ct,{ally:true,def:def});/* MOB-69 */}
 else log(e.def.name+" swings at "+def.name+". It bounces off.","dim");
 if(dmg>0&&A.hp>0)m157AllyHit(e,def);/* MOB-157 */
 if(A.hp<=0){M162_STATS.falls++;allyFall(def);}
 if(typeof markDirty==="function")markDirty();return true;}
/* ===== Sticky Note / YallTube / AttrBoost helpers ===== */
function identifySingleItem(e){
 const target=game.inv.find(en=>en!==e&&((["weapon","armor","charm"].includes(en.it.kind)&&!en.it.idd)||(en.it.kind==="consumable"&&!consKnown(en.it))));
 if(!target){log("Nothing in inventory needs identifying. (Everything you carry is already known.)","dim");return;}
 if(target.it.kind==="consumable"){const alias=consAlias(target.it.id);revealConsumable(target.it.id);log("You apply the Sticky Note to the "+alias+". It is, the label now confirms, "+target.it.name+".","gold");}
 else{target.it.idd=true;log("You apply the Sticky Note to: "+target.it.name+". The truth is revealed: "+((target.it.affixes||[]).length?"it has "+(target.it.affixes.map(a=>a.name).join(", "))+".":"it's completely unmodified. Disappointing."),"gold");}
 removeEntry(e,1);if(ovInv)buildInv();syncUI();endTurn();}
function revealRecipe(e){
 const known=game.knownRecipes||[];
 let unknown=RECIPES.filter(r=>!known.includes(r.a+"+"+r.b));
 if(!unknown.length){log("You watch the YallTube video. You already know all those recipes. The comments remain disabled.","dim");removeEntry(e,1);endTurn();return;}
 /* MOB-40 S5: 75% of videos involve something he is carrying or wearing; after that, tier 2 half the time once one of its crafted ingredients has been made. */
 {const held=new Set();for(const en of game.inv)if(en!==e)held.add(craftId(en.it));for(const k in game.equip)if(game.equip[k])held.add(craftId(game.equip[k]));
  const withHeld=unknown.filter(r=>held.has(r.a)||held.has(r.b));if(withHeld.length&&Math.random()<0.75)unknown=withHeld;
  const made=new Set(RECIPES.filter(r=>known.includes(r.a+"+"+r.b)).map(r=>r.out.id));const t2=unknown.filter(r=>r.tier===2&&(made.has(r.a)||made.has(r.b)));if(t2.length&&Math.random()<0.5)unknown=t2;}
 const r=unknown[Math.floor(Math.random()*unknown.length)];
 if(!game.knownRecipes)game.knownRecipes=[];
 game.knownRecipes.push(r.a+"+"+r.b);
 log("YallTube reveals: "+r.desc+" Now shown in the "+kbTxt("Compendium [J].","Codex (MORE, then CODEX)."),"gold");
 removeEntry(e,1);endTurn();}
function applyAttrBoost(boost,e){
 if(boost.stat==="str"){game.str+=boost.amount;log("PERMANENT ATK +"+boost.amount+"! The gains are real.","gold");}
 else if(boost.stat==="def"){game.def+=boost.amount;log("PERMANENT DEF +"+boost.amount+"! Structural integrity improved.","gold");}
 else if(boost.stat==="per"){game.per+=boost.amount;log("PERMANENT PER +"+boost.amount+"! His powers of observation deepen.","gold");}
 else if(boost.stat==="wis"){game.wis+=boost.amount;log("PERMANENT WIS +"+boost.amount+"! Dadism power improved.","gold");}
 removeEntry(e.it?game.inv.find(x=>x===e):game.inv.find(x=>x.it===e.it),1);endTurn();}
/* ===== interactable doors (#28/#30) ===== */
/* MOB-94 (BUG-033): the Gym Dad's "Kick it down". 1 turn; the door (or Park gate) leaves the floor for good, locked or not.
   KBP 2026-11-25: one kick per KICK_COOLDOWN turns (game.kickCd counts down in endTurn, saved), and it costs HP:
   KICK_HURT for a door or gate, double for a locked door. */
const KICK_COOLDOWN=500,KICK_HURT=2;
function kickHurt(d){return d&&d.locked?KICK_HURT*2:KICK_HURT;}
function kickDoor(d){if(!d||!game.doors.includes(d))return;const wasLocked=!!d.locked,gate=!!d.gate;
 if((game.kickCd||0)>0){log("Your legs have filed for a recovery period. The paperwork says "+game.kickCd+" more turn(s). (no turn spent)","dim");return;}
 game.kickCd=KICK_COOLDOWN;
 game.doors=game.doors.filter(x=>x!==d);if(wasLocked)mugEv("lockOpen");/* MOB-116 S28 */
 if(typeof addFX==="function")addFX({kind:"blast",cells:[{x:d.x,y:d.y}],t:0,life:8,color:"#c8a060"});
 log(gate?"You kick the park gate clean off its hinges. Somewhere, a parks department form is being filled out in triplicate. (1 turn)":wasLocked?"Locked? Not anymore. You lower a shoulder and the door leaves its frame in one piece, which is more than can be said for the frame. The gym membership has finally paid for itself. (1 turn)":"You kick the door off its hinges. It was not locked. You knew that. It needed to learn anyway. (1 turn)",wasLocked?"gold":"dim");
 if(!hasStatus("invincible")){const _kh=kickHurt(d);game.hp-=_kh;log((wasLocked?"The door gave a little. So did your ankle, hamstring and lower back, in that order. -":"Your foot would like a word. Several, actually. -")+_kh+" HP. Your legs need "+KICK_COOLDOWN+" turns before they agree to that again.","red");
  if(game.hp<=0){computeVis();die(wasLocked?"a locked door he kicked in, which technically he won":"a door that was never locked, kicked anyway, as a matter of principle","kick");return;}}
 else log("Your legs need "+KICK_COOLDOWN+" turns before they agree to that again.","dim");
 computeVis();m92DoorOpened(d);/* MOB-92 */endTurn();}
function doorOpen(d,msg){d.open=true;d.openTurn=game.turn;d.playerWasOn=false;msg=msg||"You open the door. (1 turn)";if(d.gate)msg=msg.replace(/door/g,"gate");/* MOB-37 */log(msg,"dim");computeVis();m92DoorOpened(d);/* MOB-92 */endTurn();}
// Lockpicking (DIY class). Turn cost scales inversely with experience: green dads fumble for many
// turns, veterans breeze it. A picked door is opened but NOT unlocked — it may seal itself again.
function pickLock(d){if(game.pickingLock)return;
 const skill=(game.level||1)+Math.floor(effPer()/2);
 const turns=Math.max(1,7-Math.floor(skill/3));
 game.pickingLock=true;
 log("You kneel and work the lock. Estimated time: "+turns+" turn(s). Your knees register a formal complaint.","dim");
 let done=0;
 const step=function(){
  if(mode!==State.PLAY){game.pickingLock=false;return;}
  done++;
  endTurn(); // a turn passes: enemies close in, hunger and thirst tick, the universe gets a vote
  if(mode!==State.PLAY){game.pickingLock=false;return;} // died or left mid-pick; die() supplies the joke
  if(done>=turns){game.pickingLock=false;game._m116Lk=game.turn;mugEv("lockOpen");/* MOB-116 S06/S28 */d.open=true;d.openTurn=game.turn;d.playerWasOn=false;log("The lock yields. Picked, not unlocked — it is still very much a lock, and may seal itself again the moment you look away. For now, though: victory.","gold");computeVis();m92DoorOpened(d);/* MOB-92 */syncUI();return;}
  log("...still picking ("+done+"/"+turns+"). The tension wrench holds. Barely.","dim");
  setTimeout(step,140);
 };
 step();}
function doorOptions(d){const o=[];
 if(!d.locked)o.push({label:"Open it",fn:()=>doorOpen(d)});
 if(d.locked&&hasKey())o.push({label:"Use the key",fn:()=>{consumeKey();if(typeof sfxUnlock==="function")sfxUnlock();d.locked=false;mugEv("lockOpen");/* MOB-116 S28 */doorOpen(d,"You unlock it with the Mysterious Key. It stays unlocked now — permanently. It was this one after all.");}});
 if(d.locked&&game.cls.id==="diy")o.push({label:"Pick the lock",fn:()=>pickLock(d)});
 if(game.cls.id==="gym")o.push({label:(game.kickCd||0)>0?"Kick it down (legs recover in "+game.kickCd+" turns)":"Kick it down (-"+kickHurt(d)+" HP; then "+KICK_COOLDOWN+" turns to recover)",fn:()=>kickDoor(d)});
 o.push({label:"Do nothing",fn:()=>{}});
 return o;}
function openDoorMenu(d){if(typeof m45Note==="function")m45Note("door");/* MOB-104 */const opts=doorOptions(d);
 if(d.locked&&opts.length<=1){log("That door is locked. No key, no lock-picking, no kicking it in. You'll need another way.","red");return;}
 openMenu(d.locked?"A locked door blocks the way. What's the play?":d.gate?"A park gate. Waist-high, self-closing, and somehow still in charge. What's the play?":"A door. What's the play?",opts);}
/* ===== placeable traps (#24) — craft, carry (max 5/stack), place 1 per tile ===== */
function springTrapOn(e,t){t.sprung=true;const d=t.def;const dmg=d.dmg||4;e.hp-=dmg;e.shownHP=true;addFX({kind:"blast",cells:[{x:t.x,y:t.y}],t:0,life:10,color:"#e0453a"});log("Your "+d.name+" springs on "+e.def.name+"! "+dmg+" dmg.","gold");if(d.status==="nap"||d.status==="coma")e.stun=Math.max(e.stun||0,2);else if(d.status)e.root=Math.max(e.root||0,2);if(d.dtype&&e.hp>0)dtApplyUnit(e,d.dtype);/* MOB-69 */if(e.hp<=0&&game.enemies.includes(e)){const _g=e.def.gold||0;game.gold+=_g;game.moolahEarned=(game.moolahEarned||0)+_g;log(e.def.name+" is undone by your craftsmanship. +"+e.def.xp+" XP"+(_g>0?", +"+_g+" moolah":""),"gold");gainXP(e.def.xp);game.enemies=game.enemies.filter(x=>x!==e);}}
function startPlace(e){if(m91StopWork())return;/* MOB-91 */if(!e||!e.it.placeable){log("That can't be placed.","dim");return;}placeRef=e;placing=true;closeOverlays();log("Place "+e.it.name+kbTxt(" — press a direction (Esc cancels)."," — tap a tile next to you, then PLACE (CANCEL backs out)."),"blu");}
function quickPlace(){const e=game.inv.find(en=>en.it.placeable);if(!e){log("No traps to place. Craft one first (DIY/Tactical/Tech).","dim");return;}startPlace(e);}
function quickThrow(){if(m91StopWork())return;/* MOB-91 */const list=game.inv.filter(en=>en.it.throw);if(!list.length){log("Nothing throwable in the bag. Find or craft something aerodynamic.","dim");return;}/* MOB-11: pick what to throw first */
 openMenu("THROW &mdash; pick the projectile.<br><span class=\"dim\">Your arm: "+throwArm()+" tiles (STR "+game.str+").</span>",list.map(function(en){return {label:itemDisplayName(en.it)+(en.qty>1?" x"+en.qty:"")+" &mdash; "+(en.it.throw.boom==="noise"?"no damage":(en.it.throw.dmg||3)+" dmg")/* MOB-144 */+", "+throwRange(en.it)+" tiles"+(en.it.throw.boom?" &middot; "+m82KindLabel(en.it):""),fn:function(){startThrow(en);syncUI();}};}));}
function placeTrap(dx,dy){placing=false;const e=placeRef;placeRef=null;if(!e||!e.it.placeable||!game.inv.includes(e)){log("Nothing to place.","dim");return;}const tx=game.px+dx,ty=game.py+dy;if(tx<0||ty<0||tx>=MAP_W||ty>=MAP_H||game.floor.grid[ty][tx]===1){log("Can't place a trap there.","dim");return;}if(game.traps.some(t=>t.x===tx&&t.y===ty&&!t.sprung)){log("Something's already there.","dim");return;}removeEntry(e,1);const td=TRAPS_DEF.find(t=>t.id===e.it.trapId)||TRAPS_DEF[0];game.traps.push({def:td,x:tx,y:ty,sprung:false,known:true,placed:true/* MOB-116 S09 */});mugEv("placeTrap");/* MOB-110 */log("You carefully place the "+e.it.name+". Dad craftsmanship, deployed.","blu");computeVis();}
/* ===== inspect mode ===== */
const elInspect=document.getElementById("inspectbox");
function updateInspectBox(){if(!inspectOn){elInspect.classList.remove("show");return;}const r=inspectAt(insX,insY);if(r){elInspect.classList.add("show");elInspect.innerHTML='<div class="it">'+r.t+'</div><div>'+r.b+'</div>';}else{elInspect.classList.remove("show");}}
function showInspect(x,y){inspectOn=true;insX=x;insY=y;updateInspectBox();}
function toggleInspect(){inspectOn=!inspectOn;inspectKb=inspectOn;if(!inspectOn){elInspect.classList.remove("show");}else{insX=game.px;insY=game.py;showInspect(insX,insY);inspectKb=true;log("Inspect on— arrow keys to navigate, Esc to close.","dim");}}
function moveInspect(dx,dy){const nx=insX+dx,ny=insY+dy;if(nx<0||ny<0||nx>=MAP_W||ny>=MAP_H)return;insX=nx;insY=ny;showInspect(insX,insY);}
function clearMouseInspect(){if(!inspectKb&&inspectOn){inspectOn=false;elInspect.classList.remove("show");}}
