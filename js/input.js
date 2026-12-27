/* ===== SCATTERED DAD ADVENTURES — input.js =====
   Keyboard and mouse event handlers, game loop start.
   Depends on: everything else
   =============================================== */

function tileFromEvent(ev){const r=canvas.getBoundingClientRect();const sx=(VIEW_W*TILE)/r.width,sy=(VIEW_H*TILE)/r.height;/* M5: logical px (backing store is RENDER_SCALE x larger) */const cxp=(ev.clientX-r.left)*sx,cyp=(ev.clientY-r.top)*sy;return {x:camX+Math.floor(cxp/TILE),y:camY+Math.floor(cyp/TILE)};}
/* M7: canvasTap() is the single tap/click action, fed by the Pointer Events layer below (mouse, touch and pen).
   touchy=true (touch/pen): aiming taps set a target that the aim bar CONFIRM button fires; tapping your own tile waits. */
function canvasTap(ev,touchy){if(mode!==State.PLAY)return;
 // Mouse aiming (handled BEFORE the overlay guard). Click a tile to set throw direction / trap tile.
 // Esc or the on-screen CANCEL button aborts; keyboard aiming path stays intact.
 if(aiming){const t=tileFromEvent(ev);const dx=Math.sign(t.x-game.px),dy=Math.sign(t.y-game.py);if(dx===0&&dy===0){log("Aim away from yourself — click a tile in the throw direction.","dim");return;}if(touchy){_m7SetAim(dx,dy,t.x,t.y);return;}clearMouseInspect();doThrow(dx,dy,t.x,t.y);return;}
 if(placing){const t=tileFromEvent(ev);const dx=t.x-game.px,dy=t.y-game.py;if(Math.max(Math.abs(dx),Math.abs(dy))!==1){log("Traps go on an adjacent tile — click a square right next to you.","dim");return;}if(touchy){_m7SetAim(dx,dy,t.x,t.y);return;}clearMouseInspect();placeTrap(dx,dy);return;}
 if(pendingConfirm||pendingMenu||ovInv||ovDad||ovBest||ovInstr||ovMap)return;const {x,y}=tileFromEvent(ev);if(x<0||y<0||x>=MAP_W||y>=MAP_H)return;
 if(scanPick){setScanPick(false);if(game){game.clickPath=[];game.clickDoor=null;}clearMouseInspect();m131TapScan(x,y);return;}// MOB-36: armed SCAN, this tap identifies the tile in a pop-up; MOB-131: 1 Patience and a turn
 // Shift+click directs the active companion: shift+click an enemy = attack it, shift+click a tile = move there.
 if(ev.shiftKey&&game&&game.ally&&game.ally.following){game.clickPath=[];orderAlly(x,y);return;}
 if(game&&game.ally&&game.ally.following&&game.ally.x===x&&game.ally.y===y&&!(x===game.px&&y===game.py)&&game.vis&&game.vis[y]&&game.vis[y][x]&&typeof openAllyCard==="function"){game.clickPath=[];game.clickDoor=null;clearMouseInspect();openAllyCard();return;}// MOB-60: tap or click the companion = its card (orders, gear, bag)
 if(game){game.clickPath=[];game.clickDoor=null;}// cancel any existing path
 // Doors auto-close; clicking an open door inspects it
 const _dr=doorAt(x,y);if(_dr&&_dr.open&&!touchy){showInspect(x,y);return;}// MOB-36: on touch only SCAN identifies things; tapping an open door walks to it
 // Adjacency = Chebyshev distance 1, so all 8 neighbours (orthogonal AND diagonal) route to tryMove.
 // tryMove attacks an occupying enemy or steps into an empty tile — this gives click-to-attack on diagonals.
 if(touchy&&x===game.px&&y===game.py){clearMouseInspect();tryMove(0,0);return;}// M7: tap your own tile = wait (or take the stairs you stand on)
 const _dxa=Math.abs(x-game.px),_dya=Math.abs(y-game.py);const _th=thAt(x,y),adj=Math.max(_dxa,_dya)===1&&!(_th&&y!==game.py-1);/* MOB-142: a thermostat works from the room side only */
 if(adj){clearMouseInspect();tryMove(Math.sign(x-game.px),Math.sign(y-game.py));}
 else if(!touchy&&game.enemies.some(z=>z.x===x&&z.y===y&&inReach(z))){clearMouseInspect();reachStrike(game.enemies.find(z=>z.x===x&&z.y===y));}// MOB-08 rule A: click an enemy in weapon reach to strike it
 else if((game.vis&&game.vis[y]&&game.vis[y][x])||(game.seen&&game.seen[y]&&game.seen[y][x])){
  // Visible or discovered (MOB-12: shaded tiles too) non-adjacent tile: pathfind toward it
  // MOB-01: a closed door is never a path tile, so walk to the tile beside it, then ask what to do.
  const _cd=(_dr&&!_dr.open)?_dr:null;const _wl=!_cd&&game.floor.grid[y][x]===1;/* MOB-05: a tapped wall walks to the nearest floor tile beside it */const path=_cd?pathToDoor(_cd):_th?bfsPath(game.px,game.py,x,y+1,true):_wl?pathToWall(x,y):bfsPath(game.px,game.py,x,y,true);/* MOB-67: routes may pass closed, unlocked doors */
  if(path&&path.length){game.clickPath=path;if(_cd)game.clickDoor={x:_cd.x,y:_cd.y};else if(_th)game.clickDoor={x:x,y:y,th:1};/* MOB-142 */if(typeof m45Note==="function")m45Note("walk");/* MOB-104: the Walking card */continueClickPath();}
  else if(touchy)_m36NoWay();else{showInspect(x,y);}
 }else if(touchy)_m36NoWay();else{showInspect(x,y);}}
/* ===== M7 touch input layer =====
   Pointer Events give mouse, touch and pen one code path on the canvas.
   Mouse: left button = canvasTap (same as the old click). Right button stays on contextmenu (inspect).
   Touch/pen: tap = canvasTap; swipe (>=24 CSS px, <0.9 s) = one 8-direction step; press and hold (480 ms, no drag) = inspect.
   A second finger cancels the gesture. */
const M7_SWIPE=24,M7_SLOP=10,M7_LONG=480;let _m7P=null;
function _m7Busy(){return !!(pendingConfirm||pendingMenu||ovInv||ovDad||ovBest||ovInstr||ovMap||ovCodex||ovGrave||shopOpen);}
function _m7Dir(dx,dy){const o=Math.round(Math.atan2(dy,dx)/(Math.PI/4));const D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];return D[(o+8)%8];}
function _m7SetAim(dx,dy,tx,ty){aimTgt={dx:dx,dy:dy,x:tx,y:ty};clearMouseInspect();if(typeof markDirty==="function")markDirty();syncAimBar();}
function _m7Swipe(dx,dy){if(mode!==State.PLAY||_m7Busy()||!game)return;
 if(scanPick)setScanPick(false);
 if(aiming||placing){const _r=(aiming&&throwRef)?throwRange(throwRef.it):1;_m7SetAim(dx,dy,game.px+dx*_r,game.py+dy*_r);return;}
 game.clickPath=[];clearMouseInspect();tryMove(dx,dy);}
function _m7End(){const p=_m7P;if(p&&p.timer)clearTimeout(p.timer);_m7P=null;}
/* MOB-04: two fingers on the map = pinch zoom. Fingers together = zoom out, apart = zoom in (one ZOOM_STEPS step per 25% change in spread).
   The second finger cancels the one-finger tap/swipe/hold, so a pinch never moves Dad. Mouse and keyboard zoom are unchanged. */
const M4P_STEP=1.25;const _m4Pts=new Map();let _m4Pinch=null;
function _m4Dist(){const a=Array.from(_m4Pts.values());return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);}
function _m4Move(){if(!_m4Pinch||_m4Pts.size!==2||mode!==State.PLAY||_m7Busy()||!game)return;const d=_m4Dist();if(_m4Pinch.d0<1){_m4Pinch.d0=d;return;}const r=d/_m4Pinch.d0;
 if(r>=M4P_STEP){_m4Pinch.d0=d;if(zoomOut>0||zoomStep<ZOOM_STEPS.length-1)doZoom(1);}else if(r<=1/M4P_STEP){_m4Pinch.d0=d;if(canZoomOut())doZoom(-1);}}
function _m4Up(ev){if(!_m4Pts.has(ev.pointerId))return;_m4Pts.delete(ev.pointerId);if(_m4Pts.size<2)_m4Pinch=null;}
canvas.addEventListener("pointermove",(ev)=>{if(!_m4Pts.has(ev.pointerId))return;_m4Pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});_m4Move();});
document.addEventListener("pointerup",_m4Up,true);document.addEventListener("pointercancel",_m4Up,true);
canvas.addEventListener("pointerdown",(ev)=>{
 if(ev.pointerType!=="mouse"){_m4Pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});if(_m4Pts.size>=2){_m7End();try{canvas.setPointerCapture(ev.pointerId);}catch(e){}_m4Pinch=_m4Pts.size===2?{d0:_m4Dist()}:null;return;}}
 if(!ev.isPrimary){_m7End();return;}
 if(ev.pointerType==="mouse"&&ev.button!==0){_m7End();return;}
 _m7End();const p={id:ev.pointerId,type:ev.pointerType,x0:ev.clientX,y0:ev.clientY,t0:Date.now(),moved:false,long:false,timer:null};_m7P=p;
 try{canvas.setPointerCapture(ev.pointerId);}catch(e){}
 if(ev.pointerType!=="mouse"){p.timer=setTimeout(()=>{p.timer=null;if(_m7P!==p||p.moved)return;p.long=true;
  /* MOB-36 (KBP 2026-11-10): on touch, SCAN then tap is the only way to identify a thing, so press-and-hold no longer opens the inspect box; it just does nothing (no move). */},M7_LONG);}});
canvas.addEventListener("pointermove",(ev)=>{const p=_m7P;if(!p||ev.pointerId!==p.id||p.moved)return;
 if(Math.hypot(ev.clientX-p.x0,ev.clientY-p.y0)>M7_SLOP){p.moved=true;if(p.timer){clearTimeout(p.timer);p.timer=null;}}});
canvas.addEventListener("pointerup",(ev)=>{const p=_m7P;if(!p||ev.pointerId!==p.id)return;_m7End();if(p.long)return;
 if(p.type==="mouse"){canvasTap(ev,false);return;}
 const dx=ev.clientX-p.x0,dy=ev.clientY-p.y0,d=Math.hypot(dx,dy);
 if(d>=M7_SWIPE&&Date.now()-p.t0<900){const v=_m7Dir(dx,dy);_m7Swipe(v[0],v[1]);return;}
 if(d<=M7_SLOP*2)canvasTap({clientX:p.x0,clientY:p.y0,shiftKey:false},true);});
canvas.addEventListener("pointercancel",()=>{_m7End();});
// M7: status chips show their tooltip on tap (touch has no :hover). Tap again, or anywhere else, to close.
function _m7CloseTips(keep){try{document.querySelectorAll(".st-chip.st-open").forEach(c=>{if(c!==keep)c.classList.remove("st-open");});}catch(e){}}
elStatuses.addEventListener("click",(ev)=>{const chip=ev.target.closest(".st-chip");if(!chip)return;const open=!chip.classList.contains("st-open");_m7CloseTips(chip);chip.classList.toggle("st-open",open);if(!open)return;
 const tip=chip.querySelector(".st-tip");if(!tip)return;tip.style.left="";tip.style.top="";tip.style.bottom="";
 const _bx=typeof m101Box==="function"?m101Box():{left:0,width:document.documentElement.clientWidth||window.innerWidth},L0=_bx.left,vw=_bx.left+_bx.width;let r=tip.getBoundingClientRect();/* MOB-101: clamp to the phone column on a computer */
 if(r.right>vw-4)tip.style.left=(-(r.right-(vw-4)))+"px";r=tip.getBoundingClientRect();if(r.left<L0+4)tip.style.left=((parseFloat(tip.style.left)||0)+(L0+4-r.left))+"px";
 if(r.top<4){tip.style.bottom="auto";tip.style.top="130%";}});
document.addEventListener("pointerdown",(ev)=>{const t=ev.target;if(!(t&&t.closest&&t.closest(".st-chip")))_m7CloseTips(null);},true);
canvas.addEventListener("contextmenu",(ev)=>{ev.preventDefault();if(mode===State.PLAY){const {x,y}=tileFromEvent(ev);if(x<0||y<0||x>=MAP_W||y>=MAP_H)return;/* MOB-04: a zoomed-out view can extend past the map */showInspect(x,y);}});
// click inventory / dadism rows
oInv.addEventListener("click",(ev)=>{
 // Bag-item action buttons (mouse-only): route to the SAME invAction() branch the keys use. Examine ("x") studies unidentified gear (MOB-24) or logs the item's flavor.
 const m9b=ev.target.closest("[data-m9]");if(m9b){_m9Act(m9b.dataset.m9);return;}// M9: worn-item sheet buttons + sheet Close
 const act=ev.target.closest("[data-invact]");
 const _cp=(typeof COMPACT!=="undefined"&&COMPACT);
 if(act){const a=act.dataset.invact;const e=game.inv[invSel];
  if(a==="x"){invAction("x");/* MOB-24: Examine studies unidentified gear (WIS); anything else still logs its flavor */return;}
  invAction(a);if(_cp&&ovInv){if(game.inv[invSel]!==e)_m9Det=false;buildInv();}return;}
 const row=ev.target.closest("[data-inv]");if(!row)return;invSel=+row.dataset.inv;if(_cp){_m9Slot=null;_m9Det=!!game.inv[invSel];}buildInv();});
// Dadism list: clicking a row selects it; clicking its Cast button casts it (mouse-only casting).
oD.addEventListener("click",(ev)=>{const cast=ev.target.closest("[data-cast]");if(cast){const kn=DADISMS.filter(d=>game.dadisms.includes(d.id));const ci=+cast.dataset.cast;if(kn[ci])castDadism(kn[ci].id);return;}const row=ev.target.closest("[data-dad]");if(!row)return;dadSel=+row.dataset.dad;buildDad();});
// Confirm dialog + option menus: clickable Yes/No (data-cf) and numbered rows (data-menu; -1 = cancel).
/* BUG-049 (MOB-138 run): in phone landscape the card opens over the map, and the click that ends the map tap landed on one of its buttons. A real click (detail>0) now counts only if the press also began on the card; keyboard and scripted clicks (detail 0) are unaffected. */
var _cfDown=false;document.addEventListener("pointerdown",ev=>{_cfDown=!!(ev.target&&ev.target.nodeType&&cf.contains(ev.target));},true);
cf.addEventListener("click",(ev)=>{if(ev.detail>0&&!_cfDown&&window.PointerEvent)return;const cb=ev.target.closest("[data-cf]");if(cb){resolveConfirm(cb.dataset.cf==="y");return;}const mb=ev.target.closest("[data-menu]");if(mb){resolveMenu(parseInt(mb.dataset.menu,10));return;}});
/* Title menu actions, shared by the HUD rows (desktop) and the compact comic cover (js/titlecover.js). */
/* MOB-87 parked the Daily Challenge ("Daily Challenge / TBD", grayed out); MOB-137 brought it back as the Honey-Do List. Set true to park it again. */
var DAILY_TBD=false;
function doTitleAction(a){
  if(a==="new"){pendingDaily=false;mode=State.CLASS;syncUI();}
  else if(a==="continue"){if(hasSave()){if(!continueRun()){mode=State.CLASS;syncUI();}}}
  else if(a==="daily"){if((typeof DAILY_TBD!=="undefined"&&DAILY_TBD))return;/* MOB-87 */if(typeof openHoneyDo==="function"){openHoneyDo();return;}/* MOB-137: today's list first; its button goes on to the Dads */pendingDaily=true;mode=State.CLASS;syncUI();}
  else if(a==="help"){closeOverlays();ovInstr=true;buildInstr();syncOverlays();}
  else if(a==="best"){closeOverlays();ovBest=true;buildBest();syncOverlays();}
  else if(a==="grave"){closeOverlays();ovGrave=true;buildGraveyard();syncOverlays();}
  else if(a==="backup"){if(typeof openSaveBackup==="function")openSaveBackup();}
  else if(a==="share"){if(typeof openShare==="function")openShare();}
  else if(a==="feedback"){if(typeof openFeedback==="function")openFeedback();}
  else if(a==="mugs"){if(typeof openMugs==="function")openMugs();}/* MOB-83 */
}
/* MOB-59 (2026-11-15): end-of-run actions, shared by the log rows (desktop) and the phone pop-up (#m59end). "again" = Choose Your Dad. */
function doEndAction(a){if(mode!==State.DEAD&&mode!==State.WIN)return;
  if(a==="title"){mode=State.TITLE;messages=[];syncUI();}
  else if(a==="again"){messages=[];doTitleAction("new");}
  else if(a==="best"){closeOverlays();ovBest=true;buildBest();syncOverlays();}
  else if(a==="share"){if(typeof openShare==="function")openShare();}
  else if(a==="honeydo"){if(typeof openHoneyDo==="function")openHoneyDo();}/* MOB-137 */
  else if(a==="gravecode"){if(typeof openNeighbors==="function")openNeighbors(0);}/* MOB-138 */
  else if(a==="feedback"){if(typeof openFeedback==="function")openFeedback();}
  else if(a==="ascent"&&mode===State.WIN&&!game.ascentDone&&!game.ascent&&typeof startAscent==="function"){startAscent();}}
// Title / class / difficulty / end-screen options: click the same rows the keys trigger.
elLog.addEventListener("click",(ev)=>{
 if(mode===State.TITLE){const opt=ev.target.closest("[data-title]");if(!opt)return;doTitleAction(opt.dataset.title);return;}
 if(mode===State.CLASS){const cr=ev.target.closest("[data-class]");if(!cr)return;classCursor=+cr.dataset.class;syncUI();openClassConfirm(CLASSES[classCursor]);return;}
 if(mode===State.DIFF){const dr=ev.target.closest("[data-diff]");if(!dr)return;if(dr.dataset.diff==="back"){mode=State.CLASS;syncUI();return;}diffStart(+dr.dataset.diff);return;}
 if(mode===State.DEAD||mode===State.WIN){const en=ev.target.closest("[data-end]");if(!en)return;doEndAction(en.dataset.end);return;}
});
// M6 compact shell: during play the log is collapsed to its last 2 lines; tap it to expand/collapse.
elLog.addEventListener("click",()=>{if(mode!==State.PLAY||!document.body.classList.contains("m-compact"))return;const open=!elLog.classList.contains("log-open");elLog.classList.toggle("log-open",open);const h=document.getElementById("hud");if(h)h.classList.toggle("log-open-host",open);if(open)elLog.scrollTop=elLog.scrollHeight;});
// Skin-tone swatch/arrows on the Dad-select screen (rendered in the status line).
elStatuses.addEventListener("click",(ev)=>{if(mode!==State.CLASS)return;const s=ev.target.closest("[data-skin]");if(!s||typeof SKIN_SWATCHES==="undefined")return;if(s.dataset.skin==="prev")skinCursor=(skinCursor+SKIN_SWATCHES.length-1)%SKIN_SWATCHES.length;else skinCursor=(skinCursor+1)%SKIN_SWATCHES.length;syncUI();});
// On-screen action bar: Scan, Zoom +/-, and Menu(save+quit) — same handlers as their keys.
const oAct=document.getElementById("actionbar");
// Keep the SOUND button label in sync with the mute state (mirrors the [U] key).
function syncMuteBtn(){const muted=(typeof SFX_MUTED!=="undefined"&&SFX_MUTED);if(document.querySelectorAll)document.querySelectorAll('[data-act="mute"]').forEach(b=>{b.textContent=muted?"SOUND ✕":"SOUND";b.title=(muted?"Unmute":"Mute")+" sound (U)";});}
// M8: one dispatcher shared by the action bar and the compact MORE drawer.
/* MOB-36: on phones SCAN arms a one-thing scan: the next map tap shows what is there (no turn, like press-and-hold).
   Tapping SCAN again while armed runs the area scan (one turn, as before). Any other button or a swipe disarms it. Desktop SCAN is unchanged. */
var scanPick=false;// var, not let: syncUI (ui.js) may read it before this line runs
/* MOB-36 (KBP 2026-11-10): the armed SCAN tap shows what is there in a pop-up card (#scanpop) in the middle of the map, e.g. "A Wall / Load-bearing. Probably. Do not test this.".
   The next tap anywhere (or any key) closes it; a closing tap on the map does nothing else. This is the only identify pop-up on touch screens. */
var elScanPop=document.getElementById("scanpop");
function showScanPop(x,y){if(!elScanPop||!game)return;if(typeof mugNote==="function")try{mugNote("scan");}catch(_e){}/* MOB-110 */const r=inspectAt(x,y)||{t:"Too Dark to Tell",b:"Dad squints at it. It squints back. Get a little closer first."};if(r.item&&m163CardOK(r.item)){m163ShowCard(r.item);return;}/* MOB-163 */m163TextMode();const t=elScanPop.querySelector(".sp-t"),b=elScanPop.querySelector(".sp-b");if(t)t.innerHTML=r.t;if(b)b.innerHTML=r.b;elScanPop.classList.add("show");m163Hint();if(typeof markDirty==="function")markDirty();}
/* ===== MOB-163 (KBP 2026-12-26): SCAN on a tile holding one item shows a mini card that flips. Front: kind and rarity, the item's
   picture, its name and its line. Back: what Dad knows about it (attack or DEF, reach, condition, wear, mods, needs, sell price, one
   known recipe partner) and a narrator line. Hidden things (an unidentified item's mods, reach and price; an unknown drink's
   effect) show "?", like the undiscovered Bestiary cards. A tap on the card flips it; a tap outside closes it, as before.
   Phone landscape uses a wide card. A text pop-up that is taller than the screen (BUG-051) is capped at 84% of the screen
   height and scrolls; a tap inside it scrolls instead of closing. Display only: no turn, no RNG, nothing saved. ===== */
var M163_SP_HTML='<div class="sp-t"></div><div class="sp-b"></div><div class="sp-h">Tap anywhere to close</div>';
var M163_NOTES=["The receipt is long gone. The confidence remains.","He holds it up to the light. The light has no comment.","Somewhere, a manual for this exists. It is in a drawer. The drawer is in another house.","It is not much. Neither was the first apartment. Look how that turned out.","He has carried worse. He has carried a sleeping kid through a parking lot. This is nothing.","Every Dad down here is figuring it out as he goes. You are doing better than you think.","Made in a factory. Improved, he insists, by him.","He will tell this story later. It will be longer."];
function m163CardOK(it){return !!(it&&it.kind&&it.kind!=="note"&&it.kind!=="gold"&&(it.name||it.id));}
function m163TextMode(){if(!elScanPop)return;try{document.body.classList.remove("m163-card");}catch(e){}elScanPop.classList.remove("m163","m163-flip");if(!elScanPop.querySelector(".sp-t"))elScanPop.innerHTML=M163_SP_HTML;try{elScanPop.scrollTop=0;}catch(e){}}
function m163Hint(){try{const h=elScanPop&&elScanPop.querySelector(".sp-h");if(!h)return;const over=elScanPop.scrollHeight>elScanPop.clientHeight+2;h.textContent=over?"Swipe to read more \u00b7 tap outside to close":"Tap anywhere to close";elScanPop.classList.toggle("m163-scroll",over);}catch(e){}}
function _m163E(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function _m163Try(f,d){try{const v=f();return (v===undefined||v===null||v==="")?d:v;}catch(e){return d;}}
function _m163Unid(it){return !!(it&&["weapon","armor","charm"].includes(it.kind)&&it.idd===false);}
function _m163Rar(it){return _m163Try(function(){return rarClass(it);},(it&&it.rarity)||"Common");}
function _m163Kind(it){const k=String(it.kind||"item");const L={weapon:"Weapon",armor:"Armor",charm:"Charm",consumable:"Remedy",object:"Object",key:"Key"};let s=L[k]||(k.charAt(0).toUpperCase()+k.slice(1));if(k==="armor"&&it.slot)s+=" ("+it.slot+")";return s;}
function _m163Partner(it){return _m163Try(function(){const id=craftId(it);const r=RECIPES.find(function(x){return (x.a===id||x.b===id)&&!(x.tier===2&&!craftKnown(x));});if(!r)return "Nothing known yet";return craftName(r.a===id?r.b:r.a);},"Nothing known yet");}
function _m163Mods(it){if(_m163Unid(it)){const K=_m163Try(function(){return m24Known(it);},[]);return K.length?K.map(function(a){return _m163E(a.name);}).join(", ")+", ?":"? (equip it or Examine it)";}const A=(it.affixes||[]).filter(function(a){return a&&a.type!=="nothing";});return A.length?A.map(function(a){return _m163E(a.name);}).join(", "):"None";}
function _m163Wear(it){const r=_m163Try(function(){return (it.kind==="weapon"?m146Rate(it):m153ARate(it))*m159Mul(it)*(it.oldF?0.5:1);},1);return Math.round(r*100)/100+" a hit";}
function _m163Cond(it){return _m163Try(function(){const c=m146Show(it);const s=it.kind==="weapon"?m146Step(m146C(it)):0;return c+" / 100"+(s?" ("+M146_STEPS[s]+")":(it.kind==="armor"&&m146C(it)<=0?" (Threadbare)":""));},"100 / 100");}
function _m163Needs(it){return _m163Try(function(){const L=weaponReqLevel(it),S=weaponReqStats(it);const P=(L?["Level "+L]:[]).concat(S.map(function(q){return q.label+" "+q.need;}));return P.length?P.join(", "):"Nothing";},"Nothing");}
function _m163Sell(it){if(_m163Unid(it))return "? (a vendor will say)";return _m163Try(function(){const p=Math.max(0,Math.round(sellPrice(it)));return p>0?p+" moolah":"Not for sale";},"Not for sale");}
function m163Rows(it){const R=[],unid=_m163Unid(it),k=it.kind;
 if(k==="weapon"){R.push(["Attack",(it.atk>0?"+":"")+(it.atk||0)]);R.push(["Reach",unid?"?":((it.reach||1)+" tile"+((it.reach||1)===1?"":"s"))]);R.push(["Condition",_m163Cond(it)]);R.push(["Wears",_m163Wear(it)]);R.push(["Needs",_m163Needs(it)]);if(!unid){const d=_m163Try(function(){return dtWeaponLine(it.id);},"");if(d)R.push(["Damage",_m163E(d)]);}}
 else if(k==="armor"){R.push(["DEF",(it.def>0?"+":"")+(it.def||0)]);R.push(["Slot",_m163E(it.slot||"?")]);if(_m163Try(function(){return m153Wears(it);},false)){R.push(["Condition",_m163Cond(it)]);R.push(["Wears",_m163Wear(it)]);}if(!unid){const d=_m163Try(function(){return dtArmorLine(it.id);},"");if(d)R.push(["Damage",_m163E(d)]);}}
 else if(k==="charm"){R.push(["Gives",_m163Try(function(){return [["atk","ATK"],["def","DEF"],["per","PER"],["wis","WIS"],["cap","slots"]].filter(function(p){return it[p[0]];}).map(function(p){return (it[p[0]]>0?"+":"")+it[p[0]]+" "+p[1];}).join(", ");},"")||"Moral support"]);}
 else if(k==="consumable"){const known=_m163Try(function(){return consKnown(it);},true);if(!known)R.push(["Effect","? (drink it to find out)"]);else{const e=[];if(it.heal)e.push("+"+it.heal+" HP");if(it.nourish)e.push("food");if(it.hydrate)e.push("drink");if(it.cures)e.push("cures "+it.cures.join("/"));R.push(["Effect",e.length?_m163E(e.join(", ")):"Something. Probably."]);}if(it.throw)R.push(["Throw","Yes"]);}
 else{if(it.throw)R.push(["Throw","Yes"]);if(it.placeable)R.push(["Trap","Can be placed"]);if(!R.length)R.push(["Use","Walk over it to pick it up"]);}
 if(["weapon","armor","charm"].includes(k))R.push(["Mods",_m163Mods(it)]);
 R.push(["Sells for",_m163Sell(it)]);R.push(["Crafts with",(unid||(k==="consumable"&&!_m163Try(function(){return consKnown(it);},true)))?"?":_m163E(_m163Partner(it))]);
 return R;}
function _m163Note(it){const s=String(it.id||it.name||"");let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return M163_NOTES[h%M163_NOTES.length];}
function m163CardHtml(it){const nm=_m163Try(function(){return itemDisplayName(it);},it.name)||it.name||"Something";const rar=_m163Rar(it);const desc=(it.kind==="consumable"&&!_m163Try(function(){return consKnown(it);},true))?"An unlabeled container. It could be anything. It is probably fine.":(it.desc||"");
 const rows=m163Rows(it).map(function(r){return '<div class="m163r"><span>'+r[0]+'</span><b>'+r[1]+'</b></div>';}).join("");
 return '<div class="m163c"><div class="m163in">'
  +'<div class="m163f m163front"><div class="m163tag">'+_m163E(_m163Kind(it))+' &middot; '+_m163E(_m163Unid(it)?"Unidentified":rar)+'</div><canvas class="m163pic" width="96" height="96"></canvas><div class="m163nm r-'+_m163E(rar)+'">'+_m163E(nm)+'</div><div class="m163ds">'+_m163E(desc)+'</div><div class="m163hint">Tap the card to flip &#x21bb;</div></div>'
  +'<div class="m163f m163back"><div class="m163tag">'+_m163E(nm)+'</div><div class="m163rows">'+rows+'</div><div class="m163note">'+_m163E(_m163Note(it))+'</div><div class="m163hint">Tap to flip back &#x21bb; &middot; tap outside to close</div></div>'
  +'</div></div>';}
function m163Paint(cv,it){if(!cv)return;const cx=cv.getContext&&cv.getContext("2d");if(!cx)return;cx.imageSmoothingEnabled=false;cx.clearRect(0,0,96,96);let spr=null;try{spr=itemIconSprite(it);}catch(e){spr=null;}if(!spr)return;
 if(typeof _uiSprImg==="function"&&_uiSprImg(cx,spr,96,96))return;const n=spr.length||32,sc=96/n;for(let y=0;y<spr.length;y++){const row=spr[y];for(let x=0;x<row.length;x++){const col=PAL[row[x]];if(!col)continue;cx.fillStyle=col;cx.fillRect(Math.floor(x*sc),Math.floor(y*sc),Math.ceil(sc),Math.ceil(sc));}}}
function m163ShowCard(it){elScanPop.classList.remove("m163-flip","m163-scroll");elScanPop.classList.add("m163");elScanPop.innerHTML=m163CardHtml(it);m163Paint(elScanPop.querySelector("canvas.m163pic"),it);elScanPop.classList.add("show");try{document.body.classList.add("m163-card");}catch(e){}/* the Dad Manual card steps aside while the item card is up (it covers its lower half on phones) */if(typeof markDirty==="function")markDirty();}
function m163Flip(){if(!elScanPop||!elScanPop.classList.contains("m163"))return false;elScanPop.classList.toggle("m163-flip");return true;}
/* a tap inside the SCAN pop-up: flips the card, or scrolls a long text pop-up; returns true when the pop-up should stay open */
function m163Inside(ev){if(!elScanPop||!elScanPop.classList.contains("show")||!elScanPop.contains||!elScanPop.contains(ev.target))return false;if(elScanPop.classList.contains("m163")){m163Flip();ev.preventDefault();return true;}return elScanPop.classList.contains("m163-scroll");}
/* MOB-131: the armed SCAN tap costs 1 Patience and a turn; short of Patience, the pop-up says so and nothing is spent. */
function m131TapScan(x,y){if(!game)return;if(typeof napBlocked==="function"&&napBlocked()){syncUI();return;}
 if(!m131Pay(M131_TAP)){const msg=m131Nope(M131_TAP);if(elScanPop){if(typeof m163TextMode==="function")m163TextMode();const t=elScanPop.querySelector(".sp-t"),b=elScanPop.querySelector(".sp-b");if(t)t.innerHTML="No Time for This";if(b)b.innerHTML=msg;elScanPop.classList.add("show");if(typeof markDirty==="function")markDirty();}log(msg,"red");syncUI();return;}
 const _m125t=(typeof _m125At==="function"&&_m125At(x,y)&&game.vis&&game.vis[y]&&game.vis[y][x]&&(_m125Def()||{}).how==="scan");/* MOB-125 (KBP 2026-12-15): SCAN, then a tap on a SCAN object in view opens its card after the turn */
 if(typeof m128TapScan==="function")m128TapScan(x,y);/* MOB-128: SCAN-tap shows what the glittering sign is */if(_m125t){if(typeof mugNote==="function")try{mugNote("scan");}catch(_e){}}else showScanPop(x,y);endTurn();if(_m125t&&mode===State.PLAY&&game.oddity){const _o=game.oddity;setTimeout(function(){if(game&&mode===State.PLAY&&game.oddity===_o&&!pendingMenu&&!pendingConfirm)_m125Open();},350);}/* opened a moment later, so the click that ends this tap cannot land on the card (landscape: the card sits over the map) */syncUI();}
function hideScanPop(){try{document.body.classList.remove("m163-card");}catch(e){}/* MOB-163 */if(elScanPop&&elScanPop.classList&&elScanPop.classList.contains("show")){elScanPop.classList.remove("show");if(typeof markDirty==="function")markDirty();return true;}return false;}
function _m36NoWay(){log("Dad cannot find a way there. To see what it is, tap SCAN, then tap it.","dim");syncUI();}
document.addEventListener("pointerdown",(ev)=>{if(m163Inside(ev)){ev.stopPropagation();return;}/* MOB-163 */if(!hideScanPop())return;const t=ev.target;if(t===canvas||(elScanPop&&elScanPop.contains&&elScanPop.contains(t))||(t&&t.closest&&t.closest("#tgtbox"))){/* MOB-08: a tap on the target box only closes the card too */ev.stopPropagation();ev.preventDefault();}},true);
document.addEventListener("keydown",()=>{hideScanPop();},true);
function setScanPick(on){scanPick=!!on;try{document.querySelectorAll('#actionbar [data-act="scan"]').forEach(b=>b.classList.toggle("scan-armed",scanPick));}catch(e){}if(typeof markDirty==="function")markDirty();}
function barAction(a){if(typeof mugNote==="function")try{mugNote("btn",a);}catch(_e){}/* MOB-110 */
 // Mute is a global toggle (like its key) — handle it BEFORE the play-mode guard so it always works when the bar is visible.
 if(a==="mute"){if(typeof sfxToggleMute==="function"){sfxToggleMute();syncMuteBtn();if(mode===State.PLAY)log("Sound "+(SFX_MUTED?"muted":"unmuted")+". Click SOUND or press [U] to toggle.","dim");}return;}
 // M15: MOTION (screen shake, glides, damage numbers, walk frames) is a global preference like SOUND; the drawer stays open.
 if(a==="motion"){if(typeof toggleJuiceMotion==="function"){const on=toggleJuiceMotion();if(mode===State.PLAY)log(on?"Motion effects on. The world resumes its theatrics.":"Motion effects off. The world holds still, as you have always asked it to.","dim");}return;}
 // MOB-78: MUSIC is a global preference like SOUND and MOTION; the drawer stays open.
 if(a==="music"){if(typeof musicToggle==="function"){const on=musicToggle();if(mode===State.PLAY)log(on?"Music on. Somewhere, a tiny orchestra resumes its vigil.":"Music off. The tiny orchestra packs up without complaint.","dim");}return;}
 if(mode!==State.PLAY||pendingConfirm||pendingMenu||aiming||placing||ovInv||ovDad||ovBest||ovInstr||ovMap||ovCodex||ovGrave||shopOpen)return;
 if(a==="more"){setMoreOpen(!_m8More);return;}
 if(a==="backup"){setMoreOpen(false);if(typeof openSaveBackup==="function")openSaveBackup();return;}
 if(a==="audio"){setMoreOpen(false);if(typeof openSoundSheet==="function")openSoundSheet();return;}/* MOB-81 */
 if(a==="share"){setMoreOpen(false);if(typeof openShare==="function")openShare();return;}
 if(a==="feedback"){setMoreOpen(false);if(typeof openFeedback==="function")openFeedback();return;}
 if(a==="mugs"){setMoreOpen(false);if(typeof openMugs==="function")openMugs();return;}/* MOB-83 */
 if(a==="skills"){setMoreOpen(false);if(typeof openSkills==="function")openSkills();return;}/* MOB-88 */
 if(a==="honeydo"){setMoreOpen(false);if(typeof openHoneyDo==="function")openHoneyDo();return;}/* MOB-137 */
 if(a==="neighbors"){setMoreOpen(false);if(typeof openNeighbors==="function")openNeighbors("list");return;}/* MOB-138 */
 if(a==="barcfg"){setMoreOpen(false);if(typeof openBarCfg==="function")openBarCfg(true);return;}
 if(a!=="pad")setMoreOpen(false);
 if(a!=="scan"&&scanPick)setScanPick(false);
 if(a==="wait"){if(game)game.clickPath=[];clearMouseInspect();tryMove(0,0);return;}
 if(a==="sneak"){if(typeof m144Toggle==="function")m144Toggle();return;}/* MOB-144 */
 if(a==="attrs"){if(typeof openAttributes==="function")openAttributes();return;}
 if(a==="stance"){openStanceMenu();return;}/* MOB-28 */
 if(a==="scan"){if(typeof COMPACT!=="undefined"&&COMPACT&&!scanPick){setScanPick(true);clearMouseInspect();log("Tap something to scan it (1 Patience). Tap SCAN again to scan the whole area (2 Patience).","dim");syncUI();}else{setScanPick(false);scanArea();}}else if(a==="zoomin")doZoom(1);else if(a==="zoomout")doZoom(-1);else if(a==="quit")quitToMenu();else if(a==="throw")quickThrow();else if(a==="pad")toggleDpadPref();else if(a==="place")quickPlace();else if(a==="inv"||a==="dad"||a==="map"||a==="best"||a==="codex"||a==="instr"||a==="grave")openOverlayByName(a);}
if(oAct)oAct.addEventListener("click",(ev)=>{const btn=ev.target.closest("[data-act]");if(btn)barAction(btn.dataset.act);});
const oMore=document.getElementById("moresheet");
/* MOB-06: apply the saved bar layout, and wire the Customize bar sheet */
if(typeof applyBarLayout==="function")applyBarLayout();
const oBarCfg=document.getElementById("barcfg");
if(oBarCfg)oBarCfg.addEventListener("click",(ev)=>{barCfgTap(ev.target);});
if(oMore)oMore.addEventListener("click",(ev)=>{if(ev.target===oMore||ev.target.closest("[data-more=close]")){setMoreOpen(false);return;}const btn=ev.target.closest("[data-act]");if(btn)barAction(btn.dataset.act);});
// Floating Close button (mouse-only): dismisses any open overlay/shop, same as Esc.
const oClose=document.getElementById("ovClose");
if(oClose)oClose.addEventListener("click",()=>{closeOverlays();if(inspectOn&&typeof toggleInspect==="function")toggleInspect();syncUI();});
// Aim/place CANCEL bar: clears aiming/placing (same effect as pressing Esc) and refreshes the HUD.
const oAim=document.getElementById("aimbar");
if(oAim)oAim.addEventListener("click",(ev)=>{const btn=ev.target.closest("[data-aim]");if(!btn)return;
 if(btn.dataset.aim==="confirm"){const t=aimTgt;aimTgt=null;if(t){clearMouseInspect();if(aiming)doThrow(t.dx,t.dy,t.x,t.y);else if(placing)placeTrap(t.dx,t.dy);}syncUI();return;}// M7: fire the tapped target
 if(aiming){aiming=false;throwRef=null;log("Throw cancelled.","dim");}
 else if(placing){placing=false;placeRef=null;log("Placement cancelled.","dim");}
 syncUI();});
// On-screen D-pad: each button fires the same tryMove() as its key. Center (0,0) = wait/pass turn.
// Single-step tryMove calls never auto-travel, so the "stop on negative effect" rule (continueClickPath) is inherently honoured.
const oDpad=document.getElementById("dpad");
if(oDpad)oDpad.addEventListener("click",(ev)=>{const btn=ev.target.closest("[data-dx]");if(!btn)return;
 if(mode!==State.PLAY||pendingConfirm||pendingMenu||aiming||placing||ovInv||ovDad||ovBest||ovInstr||ovMap||shopOpen)return;
 if(game)game.clickPath=[];clearMouseInspect();
 tryMove(parseInt(btn.dataset.dx,10),parseInt(btn.dataset.dy,10));});

/* MOB-29: iOS Safari ignores user-scalable=no; block its page pinch so only the map zooms (canvas pinch = doZoom, MOB-04). */
try{document.addEventListener("gesturestart",e=>{e.preventDefault();},{passive:false});}catch(e){}
/* ===== boot ===== */
fitCanvas();render();syncUI();if(typeof syncMuteBtn==="function")syncMuteBtn();if(typeof syncMotionBtn==="function")syncMotionBtn();if(typeof syncMusicBtn==="function")syncMusicBtn();/* MOB-78 */
/* MOB-08: target box. Horizontal swipe (>= M7_SWIPE px) = choose the next (left) or previous (right) enemy;
   a tap on an arrow does the same; any other tap attacks the chosen enemy (tgtAttack in ui.js). The box sits over
   the canvas but outside it, so the map's tap/swipe/pinch handlers never see these touches. */
(function(){const b=document.getElementById("tgtbox");if(!b||!b.addEventListener)return;let p=null;
 b.addEventListener("pointerdown",(ev)=>{ev.stopPropagation();if(ev.pointerType==="mouse"&&ev.button!==0){p=null;return;}if(!ev.isPrimary){p=null;return;}
  const ar=ev.target&&ev.target.closest?ev.target.closest("[data-tb]"):null;p={id:ev.pointerId,x:ev.clientX,y:ev.clientY,ar:ar?ar.dataset.tb:null};try{b.setPointerCapture(ev.pointerId);}catch(e){}});
 b.addEventListener("pointerup",(ev)=>{ev.stopPropagation();const q=p;p=null;if(!q||q.id!==ev.pointerId)return;const dx=ev.clientX-q.x,dy=ev.clientY-q.y;
  if(Math.abs(dx)>=M7_SWIPE&&Math.abs(dx)>Math.abs(dy)){tgtCycle(dx<0?1:-1);return;}
  if(Math.hypot(dx,dy)>M7_SLOP*2)return;
  if(q.ar){tgtCycle(q.ar==="next"?1:-1);return;}
  tgtAttack();});
 b.addEventListener("pointercancel",()=>{p=null;});
 b.addEventListener("contextmenu",(ev)=>{ev.preventDefault();});})();
