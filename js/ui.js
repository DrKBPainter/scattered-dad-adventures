/* ===== SCATTERED DAD ADVENTURES — ui.js =====
   HUD sync, overlay builders (inventory, shop, bestiary, map, dadisms),
   confirm dialog, inspect helpers.
   Depends on: sprites.js, data.js, game.js, render.js
   =========================================== */

function renderClassPreview(cls){const cv=document.getElementById("classSprPv");if(!cv)return;const cx=cv.getContext("2d");cx.imageSmoothingEnabled=false;cx.fillStyle="#06070b";cx.fillRect(0,0,64,64);const id=cls?cls.id:"";const spr=id==="grill"?SPR_DAD_GRILL:id==="diy"?SPR_DAD_DIY:id==="tech"?SPR_DAD_TECH:id==="gym"?SPR_DAD_GYM:id==="tactical"?SPR_DAD_TACTICAL:id==="sports"?SPR_DAD_SPORTS:id==="yard"?SPR_DAD_YARD:id==="gpaw"?SPR_DAD_GPAW:SPR_DAD;if(!spr)return;if(_uiSprImg(cx,spr,64,64))return;const sc=2;for(let y=0;y<spr.length;y++){const row=spr[y];for(let x=0;x<row.length;x++){const ch=row[x];const col=PAL[ch];if(!col)continue;cx.fillStyle=col;cx.fillRect(x*sc,y*sc,sc,sc);}}}
function bar(cls,v,m){return '<span class="bar '+cls+'"><span style="width:'+Math.max(0,Math.min(100,100*v/m))+'%"></span></span>';}
/* MOB-35: the Hunger / Thirst label turns red once its meter is 90% of the way to causing damage. */
function _survLbl(t,pct){return pct>=90?'<span class="l-red surv-warn">'+t+'</span>':t;}
function meter(cls,v){return '<span class="meter '+cls+'"><span style="width:'+Math.max(0,Math.min(100,v))+'%"></span></span>';}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
/* MOB-75 (MOB-69 Run B, plan P10): damage-type pictograms on the status chips, and damage type / resistances on item
   cards and the Codex. DT_STATUS maps a Dad status id to its damage type; the 8x8 pixel icons are inline SVG. */
var DT_STATUS={burn:"burn",zap:"zap",chill:"chill",frozensolid:"frozensolid",bleed:"bleed",doubt:"psychic"};
var DT_ICON={burn:[["#ff8a1e","M3 0h2v1h1v2h1v4h-1v1h-4v-1h-1v-4h1v-2h1z"],["#ffe94a","M3 4h2v3h-2z"]],
 zap:[["#ffe94a","M4 0h3v1h-1v2h2v1h-1v1h-1v1h-1v1h-1v1h-1v-2h1v-1h-2v-1h1v-1h1v-1h1z"]],
 chill:[["#bfe8ff","M3 0h2v3h3v2h-3v3h-2v-3h-3v-2h3z"],["#ffffff","M3 3h2v2h-2z"]],
 frozensolid:[["#5aa0ff","M0 0h8v8h-8z"],["#bfe8ff","M1 1h2v1h-1v1h-1zM3 3h2v2h-2zM5 6h2v1h-2z"]],
 bleed:[["#d0202a","M3 0h2v2h1v2h1v3h-1v1h-4v-1h-1v-3h1v-2h1z"],["#ff8a8a","M2 4h1v2h-1z"]],
 psychic:[["#b070ff","M0 1h1v1h1v-1h1v1h1v-1h1v1h1v-1h1v1h1v1h-1v-1h-1v1h-1v-1h-1v1h-1v-1h-1v1h-1z"],["#e8dcff","M1 5h1v1h-1zM3 5h1v1h-1zM5 5h1v1h-1z"]]};
function dtIconSVG(t){const P=DT_ICON[t];if(!P)return "";return '<svg class="st-dti" width="10" height="10" viewBox="0 0 8 8" aria-hidden="true" shape-rendering="crispEdges">'+P.map(p=>'<path fill="'+p[0]+'" d="'+p[1]+'"/>').join("")+'</svg>';}
function dtName(t){return (typeof DMG_TYPES!=="undefined"&&DMG_TYPES[t])?DMG_TYPES[t].name:t;}
function dtWeaponLine(id){const t=(typeof WEAPON_DTYPE!=="undefined")?WEAPON_DTYPE[id]:null;if(!t)return "";const w=(typeof WEAPONS!=="undefined")?WEAPONS.find(x=>x.id===id):null;const pc=Math.round(((w&&w.powered)?(typeof DT_PROC_POWERED!=="undefined"?DT_PROC_POWERED:0.3):(typeof DT_PROC_WEAPON!=="undefined"?DT_PROC_WEAPON:0.25))*100);return "Deals "+dtName(t)+" ("+pc+"% of hits)";}
function dtArmorLine(id){const r=(typeof ARMOR_RESIST!=="undefined")?ARMOR_RESIST[id]:null;if(!r||!r.length)return "";return "Resists "+r.map(dtName).join(", ")+(r.indexOf("soaked")>=0?" (keeps it off by itself)":"");}
function dtCreatureLines(id){const L=[];const a=(typeof CREATURE_DTYPE!=="undefined")?CREATURE_DTYPE[id]:null,im=(typeof CREATURE_IMMUNE!=="undefined")?CREATURE_IMMUNE[id]:null,wk=(typeof CREATURE_WEAK!=="undefined")?CREATURE_WEAK[id]:null;if(a)L.push("Attacks can cause "+dtName(a));if(im&&im.length)L.push("Immune to "+im.map(dtName).join(", "));if(wk&&wk.length)L.push("Weak to "+wk.map(dtName).join(", "));return L;}
function dtThrowName(it){const s=it&&it.throw&&it.throw.status;return (s&&typeof DMG_TYPES!=="undefined"&&DMG_TYPES[s])?dtName(s):"";}
function statusChip(id){const S=STATUSES[id];if(!S)return "";const shakes=(id==="thirst"&&game.statuses[id]&&game.statuses[id].craving>=6);const nm=esc(S.name)+(shakes?" (the shakes)":"");const tip=esc((S.name+(shakes?" (the shakes)":""))+" — "+S.desc);const _dt=DT_STATUS[id],_bn=(id==="bleed"&&game.statuses.bleed&&game.statuses.bleed.n>1)?" x"+game.statuses.bleed.n:"";/* MOB-75 */return '<span class="st-chip '+(S.bad?"st-bad":"st-good")+(_dt?' st-dt st-dt-'+_dt:'')+'" title="'+tip+'">'+(_dt?dtIconSVG(_dt):'')+esc(S.icon||S.name)+_bn+'<span class="st-tip"><b>'+nm+'</b><br>'+esc(S.desc)+'</span></span>';}
/* MOB-44 (2026-11-13): on compact (phone) layouts strip keyboard-shortcut tags such as [ENTER], [Y], [1], [Esc]. */
function kbStrip(h){return (typeof COMPACT!=="undefined"&&COMPACT)?String(h).replace(/\[(?:[A-Z]|[0-9]+|ENTER|Esc)\]\s?/g,""):h;}
function syncUI(){
 if(mode===State.DIFF)_hdForce();/* MOB-137 */
 if(typeof musicUpdate==="function")musicUpdate();/* MOB-78: background music follows the run state (js/audio.js) */
 if(typeof m45Tick==="function")m45Tick();/* MOB-45: first-run tutorial cards */
 try{document.body.classList.toggle("has-ally",!!(mode===State.PLAY&&game&&game.ally&&game.ally.following));}catch(e){}/* MOB-28: COMPANION button only with a following companion */
 if(typeof scanPick!=="undefined"&&scanPick&&mode!==State.PLAY)setScanPick(false);// MOB-36
 if(typeof _m6SetMode==="function")_m6SetMode(mode===State.PLAY);
 if(mode===State.PLAY&&game&&!_m7Hinted&&typeof COMPACT!=="undefined"&&COMPACT){_m7Hinted=true;if(!(typeof m45Active==="function"&&m45Active()))/* MOB-45: the tutorial cards replace this line while they run */log("Field manual: swipe the map to step, tap a tile to walk there, tap your Dad (or WAIT) to wait, press and hold to inspect, tap a status chip to read it. MORE opens the junk drawer: map, Dadvice, codex, traps, zoom, sound. Taped inside the cover, in crayon: \"you are the best dad.\"","dim");}
 if(mode===State.TITLE){const n=Object.keys(discovered).length;const gn=loadGraveyard().length;const dRec=todaysDailyRecord();const dStat=dRec?('best: <b class="l-gold">'+(dRec.outcome==="win"?"WON":"Floor "+dRec.depth)+'</b> as '+dRec.clsName+' ('+dRec.attempts+' attempt'+(dRec.attempts===1?"":"s")+')'):'not yet attempted';elStat.innerHTML='<b style="font-size:16px">SCATTERED DAD ADVENTURES</b> <span class="dim">v'+GAME_VERSION+'</span>';elStatuses.innerHTML="";elLog.innerHTML=kbStrip('<div class="ti-opt" data-title="new">[ENTER] New Adventure</div>'+(hasSave()?'<div class="ti-opt" data-title="continue">[C] Continue Run</div>':'')+((typeof DAILY_TBD!=="undefined"&&DAILY_TBD)?'<div class="m87-tbd" style="color:#777;opacity:.6;cursor:default;line-height:1.25">Daily Challenge<br>TBD</div>'/* MOB-87 */:'<div class="ti-opt" data-title="daily">[D] Daily Challenge: the Honey-Do List ('+dailyDateStr()+') &middot; <span class="l-dim">'+dStat+'</span></div>')+'<div><span class="ti-opt" data-title="help">[H] The Dad Manual</span> &nbsp; <span class="ti-opt" data-title="best">[B] Discovered Creatures ('+n+'/'+(CREATURES.length+BOSSES.length)+')</span> &nbsp; <span class="ti-opt" data-title="grave">[G] Graveyard ('+gn+')</span> &nbsp; <span class="ti-opt" data-title="backup">[S] Save Backup</span> &nbsp; <span class="ti-opt" data-title="share">[Q] Share the Game</span> &nbsp; <span class="ti-opt" data-title="feedback">[F] Send Feedback</span> &nbsp; <span class="ti-opt" data-title="mugs">[M] Mugs of Pride</span></div>'+'<div class="ti-opt l-dim" data-title="feedback" style="margin-top:6px">BETA EDITION: Some assembly required. Several parts left over. Press [F] (Send Feedback) if Dad finds one.</div>'/* MOB-77 */);}
 else if(mode===State.CLASS){elStat.innerHTML='<b>CHOOSE YOUR DAD'+(pendingDaily?' &mdash; DAILY CHALLENGE':'')+'</b> <span class="dim">'+((typeof COMPACT!=="undefined"&&COMPACT)?'(tap a Dad to choose &middot; tap the arrows to change skin)':'(UP/DOWN pick Dad, [ / ] pick skin, ENTER)')+'</span>';const _sk=(typeof SKIN_SWATCHES!=="undefined")?SKIN_SWATCHES[((skinCursor%SKIN_SWATCHES.length)+SKIN_SWATCHES.length)%SKIN_SWATCHES.length]:null;elStatuses.innerHTML=_sk?('<div>Skin Tone: <b>'+_sk.name+'</b> <span class="ti-opt" data-skin="next" title="Click to cycle skin tone" style="display:inline-block;width:12px;height:12px;vertical-align:middle;border:1px solid #000;background:'+_sk.f+'"></span> <span class="l-dim"><span class="ti-opt" data-skin="prev">&larr; [</span> &nbsp; <span class="ti-opt" data-skin="next">] &rarr;</span></span></div>'):"";let h="";CLASSES.forEach((c,i)=>{if(typeof classLocked==="function"&&classLocked(c)){h+='<div class="ti-opt '+(i===classCursor?"l-gold":"")+'" data-class="'+i+'">'+(i===classCursor?"&#9654; ":"&nbsp;&nbsp; ")+'<b>???</b> &mdash; HP? STR? DEF? PER? WIS? &middot; <span class="l-dim">Beat Dad Mode to call Grandpa.</span></div>';return;}/* MOB-102 */h+='<div class="ti-opt '+(i===classCursor?"l-gold":"")+'" data-class="'+i+'">'+(i===classCursor?"&#9654; ":"&nbsp;&nbsp; ")+'<b>'+c.name+'</b> &mdash; HP'+c.hp+' STR'+c.str+' DEF'+c.def+' PER'+c.per+' WIS'+c.wis+' &middot; <span class="l-dim">'+c.blurb+'</span></div>';});elLog.innerHTML=h;}
 else if(mode===State.DIFF){elStat.innerHTML='<b>CHOOSE DIFFICULTY'+(pendingDaily?' &mdash; DAILY CHALLENGE':'')+'</b> <span class="dim">'+kbTxt('(UP/DOWN, ENTER &middot; Esc = back)','(tap a difficulty)')+'</span>';elStatuses.innerHTML='<span class="dim">Chosen dad: <b class="l-gold">'+(pendingClass?pendingClass.name:'')+'</b></span>';let h='';DIFFICULTY_MODES.forEach((d,i)=>{h+='<div class="ti-opt '+(i===diffCursor?'l-gold':'')+'" data-diff="'+i+'">'+(i===diffCursor?'&#9654; ':'&nbsp;&nbsp; ')+'<b>'+d.name+'</b> &mdash; <span class="l-dim">'+(hdLocked(i)?'LOCKED. '+M137_LOCK:d.blurb)+'</span></div>';});h+='<div class="ti-opt l-dim" data-diff="back" style="margin-top:6px">&larr; Back to Dad select</div>';elLog.innerHTML=h;}
 else if(mode===State.PLAY){elStat.innerHTML=(game.ascent?'<span class="l-gold">[ASCENT] </span>':'')+(game.isDaily?'<span class="l-gold">[DAILY '+(game.dailyDate||"")+']</span> ':'')+'<b>'+game.cls.name+'</b> Lv'+game.level+' '+bar("hp",game.hp,game.maxhp)+' <span class="l-red">'+Math.max(0,game.hp)+'/'+game.maxhp+'</span> &nbsp;Patience '+bar("mox",game.moxie,game.maxmoxie)+' '+game.moxie+'/'+game.maxmoxie+' &nbsp;XP '+bar("xp",game.xp,game.xpNext)+' &nbsp;<span class="l-blu">Floor '+game.depth+'/'+MAXDEPTH+'</span> &nbsp;<b>'+game.gold+' moolah</b> '+((typeof COMPACT!=="undefined"&&COMPACT)?'':'&nbsp;STR '+game.str+' ATK '+effAtk()+' DEF '+effDef()+' PER '+effPer()+' WIS '+effWis()+' ')+'&nbsp;'+_survLbl("Hunger",100*game.hunger/(game.hungerCap||100))+' '+meter("hun",100*game.hunger/(game.hungerCap||100))+' '+_survLbl("Thirst",100*game.hydra/(game.hydraCap||100))+' '+meter("thi",100*game.hydra/(game.hydraCap||100));
  if(typeof m148Sync==="function")m148Sync();/* MOB-148: the Buffering Wheel curse shows as Dial-Up Legs */const ss=Object.keys(game.statuses);let statusHTML=ss.length?('<span class="st-lbl">Status:</span> '+ss.map(id=>statusChip(id)).join("")):'<span class="dim">No active conditions.</span>';{const _tc=thChip();if(_tc)statusHTML=ss.length?statusHTML+_tc:_tc;}/* MOB-142 */{const _cc=(typeof m141Chip==="function")?m141Chip():"";if(_cc)statusHTML+=" "+_cc;}/* MOB-141: the Confidence Meter, always shown in a run */{const _sk=(typeof m144Chip==="function")?m144Chip():"";if(_sk)statusHTML+=" "+_sk;}/* MOB-144: Sneaking */if(game.ally&&game.ally.following){const adef=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;if(adef){let ord='';if(game.allyOrder){if(game.allyOrder.type==="attack"&&game.allyOrder.target&&game.allyOrder.target.def)ord=' &middot; <span class="l-gold">ordered: attack '+game.allyOrder.target.def.name+'</span>';else if(game.allyOrder.type==="move")ord=' &middot; <span class="l-gold">ordered: hold position</span>';}else{ord=kbTxt(' <span class="dim">(Shift+click to direct)</span>','');/* MOB-44 */}statusHTML+=' &nbsp;&#9733; <span class="st-good">Ally: '+adef.name+(typeof allyLvl==="function"?' Lv'+allyLvl():'')/* MOB-89 */+' HP '+Math.max(0,game.ally.hp)+'/'+game.ally.maxhp+' &middot; '+allyStanceLabel()+'</span>'+ord;/* MOB-28 stance */}}else if(game.ally&&!game.ally.following){const pdef=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;const questPending=pdef&&pdef.quest&&!game.ally.questDone;statusHTML+=' &nbsp;<span class="dim">('+(questPending?"Friendly nearby — quest pending: "+pdef.quest.summary:"Friendly nearby — walk into them to recruit")+')</span>';}elStatuses.innerHTML=statusHTML;
  elLog.innerHTML=messages.map(m=>'<div class="l-'+m.c+'"'+(m.m88?' data-m88open="1"':'')/* MOB-88 */+'>'+m.t+'</div>').join("");}
 else if(mode===State.DEAD||mode===State.WIN){const won=mode===State.WIN;elStat.innerHTML='<b style="font-size:16px" class="'+(won?"l-grn":"l-red")+'">'+(won?"VICTORY":"YOU TAPPED OUT")+(game.isDaily?' <span class="l-gold" style="font-size:12px">— DAILY CHALLENGE ('+(game.dailyDate||"")+')</span>':'')+'</b>';elStatuses.innerHTML=(won?'<span class="dim">'+(game.ascentDone?'The Remote is home. Daylight confirmed. Someone has already mentioned the gutters.':'The Remote is recovered. Thermostat: 72.')+'</span>':'<span class="dim">Not defeated. Merely... done for the day. Reached floor '+game.depth+'.</span>')+(game.isDaily?' <span class="dim">'+(game.hd&&game.hd.pr?'Practice run; the first result stands.':'Daily result recorded.')+'</span>':'');elLog.innerHTML=garEndHtml()/* MOB-140 */+(typeof hdEndHtml==="function"?hdEndHtml():'')/* MOB-137 */+(won?'<div class="l-grn">All discovered creatures retained.</div>':((typeof deathReport!=="undefined"&&deathReport)?deathReport.map(m=>'<div class="l-'+m.c+'">'+m.t+'</div>').join(''):'<div class="l-grn">All discovered creatures retained.</div>'))+kbStrip('<div class="l-gold"><span class="ti-opt" data-end="title">[ENTER] Title</span> &nbsp; <span class="ti-opt" data-end="best">[B] Bestiary</span> &nbsp; <span class="ti-opt" data-end="share">[Q] Share the Game</span> &nbsp; <span class="ti-opt" data-end="feedback">[F] Send Feedback</span>'+(game.hd?' &nbsp; <span class="ti-opt" data-end="honeydo">Honey-Do List</span>':'')/* MOB-137 */+(won?'':' &nbsp; <span class="ti-opt" data-end="gravecode">Make a Grave Code</span>')/* MOB-138 */+(won&&!game.ascentDone&&!game.ascent?' &nbsp; <span class="ti-opt" data-end="ascent">[A] ASCENT &mdash; carry it home (everything is angrier)</span>':'')+'</div>');}
 if(typeof syncDadSelect==="function")syncDadSelect();
 if(typeof syncDiffSelect==="function")syncDiffSelect();/* MOB-96 */
 if(typeof syncTitleCover==="function")syncTitleCover();
 if(typeof syncDurable==="function")syncDurable();
 syncOverlays();}
/* ===== MOB-96 (2026-11-27): phone Choose Difficulty screen. Compact layouts only (desktop keeps the text list).
   Comic panels like the Dad deck: tap a panel to pick it, the gold button starts the run, Back returns to the deck.
   Keys still work (UP/DOWN + ENTER via the existing DIFF key handler; this screen follows diffCursor). ===== */
var _m96El=null,_m96On=false,_m96Shown=-1;
const M96_ACC=["#3fae5a","#3b82d6","#e8862a","#d0021b"];
function _m96Pct(v){return Math.round((v||1)*100)+"%";}
function _m96Build(){if(_m96El||typeof document==="undefined"||!document.body)return;const el=document.createElement("div");el.id="m96diff";el.setAttribute("aria-label","Choose difficulty");
 let h='<div class="m96-head"><span class="m96-daily">DAILY CHALLENGE</span><b>CHOOSE DIFFICULTY</b><span class="m96-dad"></span></div><div class="m96-list">';
 DIFFICULTY_MODES.forEach((d,i)=>{let pips="";for(let p=0;p<DIFFICULTY_MODES.length;p++)pips+='<i'+(p<=i?' class="on"':'')+'></i>';
  h+='<button type="button" class="m96-card" data-m96="'+i+'" style="--m96-acc:'+M96_ACC[i%M96_ACC.length]+'"><span class="m96-pick">PICKED</span><span class="m96-name">'+d.name+'</span><span class="m96-blurb">'+d.blurb+'</span><span class="m96-threat"><span class="m96-tl">THREAT</span><span class="m96-pips">'+pips+'</span></span><span class="m96-num">Creature HP '+_m96Pct(d.hpMul)+' &middot; Hits '+_m96Pct(d.atkMul)+' &middot; Crowds '+_m96Pct(d.cntMul)+'</span></button>';});
 h+='</div><div class="m96-note">Taped to the fridge, in crayon: &ldquo;Any setting is the right setting, Dad. You showed up.&rdquo;</div><div class="ds-btns m96-btns"><button type="button" class="ds-back" data-m96="back">&#9664; Back</button><button type="button" class="ds-go m96-go" data-m96="go">Start</button></div>';
 el.innerHTML=h;document.body.appendChild(el);_m96El=el;
 el.addEventListener("click",ev=>{const b=ev.target.closest("[data-m96]");if(!b||mode!==State.DIFF)return;const v=b.dataset.m96;
  if(v==="back"){mode=State.CLASS;syncUI();return;}
  if(v==="go"){diffStart(diffCursor);return;}
  diffCursor=+v;syncUI();});}
/* Same start as the desktop row click (input.js) and ENTER: log the flavor line, then newRun. */
/* MOB-137: the Daily is Dad Mode only; the other modes stay on screen, locked */
function hdLocked(i){return !!pendingDaily&&!!DIFFICULTY_MODES[i]&&DIFFICULTY_MODES[i].id!=="dad_mode";}
function _hdForce(){if(pendingDaily&&hdLocked(diffCursor)){const k=DIFFICULTY_MODES.findIndex(d=>d.id==="dad_mode");if(k>=0)diffCursor=k;}}
const M137_LOCK="This list is for Dad Mode. The other modes get a sticky note.";
function diffStart(i){if(mode!==State.DIFF||!pendingClass)return;if(hdLocked(i)){_hdForce();syncUI();return;}diffCursor=i;const _diff=DIFFICULTY_MODES[diffCursor];log(pendingClass.name+" on "+_diff.name+": "+_diff.flavor,"gold");const _dseed=pendingDaily?dailySeedFor(dailyDateStr()):undefined;pendingDaily=false;newRun(pendingClass,_diff,_dseed);}
function syncDiffSelect(){if(typeof document==="undefined"||!document.body)return;
 const want=(mode===State.DIFF)&&(typeof COMPACT!=="undefined"&&COMPACT);
 if(!want){if(_m96On){_m96On=false;document.body.classList.remove("m-diffsel");}return;}
 _m96Build();if(!_m96El)return;const first=!_m96On;if(first){_m96On=true;document.body.classList.add("m-diffsel");}
 _m96El.classList.toggle("daily",!!pendingDaily);
 const dn=_m96El.querySelector(".m96-dad");if(dn)dn.textContent=pendingClass?("Chosen Dad: "+pendingClass.name):"";
 _m96El.querySelectorAll(".m96-card").forEach(c=>{const on=+c.dataset.m96===diffCursor;c.classList.toggle("on",on);c.setAttribute("aria-pressed",on?"true":"false");const lk=hdLocked(+c.dataset.m96);c.classList.toggle("m137-lk",lk);c.disabled=lk;/* MOB-137 */});
 {const nt=_m96El.querySelector(".m96-note");if(nt){if(!nt.dataset.t)nt.dataset.t=nt.innerHTML;nt.innerHTML=pendingDaily?M137_LOCK:nt.dataset.t;}}
 const go=_m96El.querySelector(".m96-go");if(go&&DIFFICULTY_MODES[diffCursor])go.textContent="Start on "+DIFFICULTY_MODES[diffCursor].name;
 if(first||_m96Shown!==diffCursor){_m96Shown=diffCursor;const c=_m96El.querySelector('.m96-card[data-m96="'+diffCursor+'"]');if(c&&c.scrollIntoView&&(!first||pendingDaily/* MOB-137: Dad Mode is last on the list */))try{c.scrollIntoView({block:"nearest"});}catch(e){}}}
/* ===== overlays ===== */
const oI=document.getElementById("ovInstr"),oInv=document.getElementById("ovInv"),oD=document.getElementById("ovDad"),oShop=document.getElementById("ovShop"),oB=document.getElementById("ovBest"),oMap=document.getElementById("ovMap"),oCodex=document.getElementById("ovCodex"),oGrave=document.getElementById("ovGrave"),cf=document.getElementById("confirm"),cfT=document.getElementById("cf-text"),cfBtns=document.getElementById("cf-btns");
const elStat=document.getElementById("statline"),elStatuses=document.getElementById("statuses"),elLog=document.getElementById("log");
function syncOverlays(){try{if(document.body&&document.body.classList.contains("m163"))document.body.classList.toggle("m163-still",typeof juiceMotion==="function"&&!juiceMotion());}catch(e){}/* MOB-163: no pop-in or flip motion with MOTION off */oI.classList.toggle("show",ovInstr);oInv.classList.toggle("show",ovInv);oD.classList.toggle("show",ovDad);oShop.classList.toggle("show",shopOpen);oB.classList.toggle("show",ovBest);oMap.classList.toggle("show",ovMap);oCodex.classList.toggle("show",ovCodex);oGrave.classList.toggle("show",ovGrave);cf.classList.toggle("show",!!pendingConfirm||!!pendingMenu);const _oc=document.getElementById("ovClose");if(_oc)_oc.style.display=(ovInstr||ovInv||ovDad||shopOpen||ovBest||ovMap||ovCodex||ovGrave)&&!pendingConfirm&&!pendingMenu?"block":"none";syncDpad();syncActionBar();syncAimBar();_m9Body();syncTgtBox();/* MOB-08 */syncEndCard();/* MOB-59 */if(typeof m45Tick==="function")m45Tick();/* MOB-45 */}
/* MOB-59 (2026-11-15): on phones the end of a run (tapped out, or victory) is a pop-up card with one button per next step, in place of
   the tap-the-log-row menu. Desktop keeps the log rows. Hidden while an overlay or confirm is open (Bestiary, etc.); the Share and
   Feedback sheets sit above it. Buttons call doEndAction() in input.js. */
var _m59Key="";
function syncEndCard(){const el=typeof document!=="undefined"&&document.getElementById("m59end");if(!el)return;
 const end=(mode===State.DEAD||mode===State.WIN)&&!!game&&typeof COMPACT!=="undefined"&&COMPACT;
 const busy=ovInstr||ovInv||ovDad||shopOpen||ovBest||ovMap||ovCodex||ovGrave||!!pendingConfirm||!!pendingMenu;
 const on=end&&!busy;if(!end){_m59Key="";el.classList.remove("show");try{document.body.classList.remove("m59-on");}catch(e){}return;}
 const won=mode===State.WIN,asc=won&&!game.ascentDone&&!game.ascent;const rep=(!won&&typeof deathReport!=="undefined"&&deathReport)?deathReport:null;
 const key=(won?"W":"D")+game.depth+"|"+(asc?1:0)+"|"+(rep?rep.length+":"+(rep[0]&&rep[0].t):"");
 if(key!==_m59Key){_m59Key=key;
  const head=won?(game.ascentDone?"The Remote is home. Daylight confirmed. Someone has already mentioned the gutters.":"The Remote is recovered. Thermostat: 72. All discovered creatures retained."):(rep&&rep[0]?rep[0].t:"Not defeated. Merely... done for the day.");
  const rows=rep?rep.slice(1).map(m=>'<div class="l-'+m.c+'">'+m.t+'</div>').join(""):"";
  const B=(a,t,c)=>'<button type="button" class="m59-btn'+(c?" "+c:"")+'" data-m59="'+a+'">'+t+'</button>';
  el.innerHTML='<div class="m59-panel"><div class="m59-card"><div class="atc-mast"><span>'+(won?"VICTORY":"TAPPED OUT")+'</span><span class="atc-who">'+(game.cls?game.cls.name:"")+' &middot; Floor '+game.depth+'</span></div>'
   +'<div class="atc-body"><div class="m59-head">'+head+'</div>'+(game.isDaily?'<div class="atc-sub">Daily Challenge ('+(game.dailyDate||"")+'). '+(game.hd&&game.hd.pr?'Practice run; the first result stands.':'Result recorded.')+'</div>':'')+garEndHtml()/* MOB-140 */+(typeof hdEndHtml==="function"?hdEndHtml():'')/* MOB-137 */
   +(rows?'<details class="m59-tally"><summary>The Final Tally</summary><div class="m59-rows">'+rows+'</div></details>':'')+(won?'':'<div class="atc-flav">On the fridge, in crayon: "its ok dad. you can try agen tomorow. or now."</div>')+'</div></div>'
   +'<div class="m59-btns">'+(asc?B("ascent","Ascent: carry it home","m59-go"):"")+B("again","Try again: choose a Dad",asc?"":"m59-go")+(game.hd?B("honeydo","Today's Honey-Do List"):"")/* MOB-137 */+(won?"":B("gravecode","Make a grave code"))/* MOB-138 */+B("title","Title screen")+B("best","Bestiary")+B("share","Share the game")+B("feedback","Send feedback")+'</div></div>';}
 el.classList.toggle("show",on);try{document.body.classList.toggle("m59-on",on);}catch(e){}}
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("click",ev=>{const b=ev.target&&ev.target.closest&&ev.target.closest("#m59end [data-m59]");if(!b)return;ev.preventDefault();if(typeof doEndAction==="function")doEndAction(b.dataset.m59);});/* #m59end sits after the scripts in the HTML, so delegate */
// Overlay-open shared by the I/K/M/H/B/J keys and the on-screen action-bar panel buttons.
// Opens the named overlay via the SAME closeOverlays()+build+syncOverlays() path the keys use, so behaviour is identical.
function openOverlayByName(name){
 if((name==="inv"||name==="dad"||name==="map")&&mode!==State.PLAY)return;
 if(name==="inv"){ovInv=!ovInv;if(ovInv){closeOverlays();ovInv=true;invSel=Math.min(invSel,Math.max(0,game.inv.length-1));buildInv();}syncOverlays();return;}
 if(name==="dad"){ovDad=!ovDad;if(ovDad){closeOverlays();ovDad=true;dadSel=0;buildDad();}syncOverlays();return;}
 if(name==="map"){ovMap=!ovMap;if(ovMap){closeOverlays();ovMap=true;buildMap();if(typeof mugNote==="function")try{mugNote("map");}catch(_e){}/* MOB-110 */}syncOverlays();return;}
 if(name==="instr"){ovInstr=!ovInstr;if(ovInstr){closeOverlays();ovInstr=true;buildInstr();}syncOverlays();return;}
 if(name==="best"){ovBest=!ovBest;if(ovBest){closeOverlays();ovBest=true;buildBest();}syncOverlays();return;}
 if(name==="codex"){ovCodex=!ovCodex;if(ovCodex){closeOverlays();ovCodex=true;buildCodex();}syncOverlays();return;}
 if(name==="grave"){ovGrave=!ovGrave;if(ovGrave){closeOverlays();ovGrave=true;buildGraveyard();}syncOverlays();return;}
}
// On-screen D-pad: visible only during live play, hidden whenever a modal/overlay is up.
/* M7: on-screen D-pad is optional. Preference in localStorage "sda_dpad" ("1" show / "0" hide); default: shown on desktop, hidden on compact/touch layouts (swipe instead). */
var aimTgt=null,_m7Hinted=false;
function dpadOn(){let p=null;try{p=localStorage.getItem("sda_dpad");}catch(e){}if(p==="1")return true;if(p==="0")return false;return !(typeof COMPACT!=="undefined"&&COMPACT);}
function toggleDpadPref(){const on=!dpadOn();try{localStorage.setItem("sda_dpad",on?"1":"0");}catch(e){}if(typeof _m6CtlMax!=="undefined"){_m6HudMax=0;_m6CtlMax=0;}
 log(on?"The D-pad unfolds. Tradition is honored.":"The D-pad folds away. Swipe the map to step; tap your Dad to wait.","dim");syncUI();if(typeof _m6Refit==="function"&&typeof COMPACT!=="undefined"&&COMPACT)_m6Refit();}
function syncDpad(){if(document.querySelectorAll)document.querySelectorAll('[data-act="pad"]').forEach(pb=>{pb.textContent=dpadOn()?"D-PAD \u2713":"D-PAD";});try{document.body.classList.toggle("m-nopad",!dpadOn());}catch(e){}const dp=document.getElementById("dpad");if(!dp)return;const anyOv=ovInv||ovDad||ovBest||ovInstr||ovMap||ovCodex||ovGrave||shopOpen||!!pendingConfirm||!!pendingMenu||aiming||placing;dp.style.display=(mode===State.PLAY&&!anyOv&&dpadOn())?"grid":"none";}
// On-screen action bar (Scan / Zoom / Menu): same visibility rules as the D-pad.
function syncActionBar(){const ab=document.getElementById("actionbar");if(!ab)return;const anyOv=ovInv||ovDad||ovBest||ovInstr||ovMap||ovCodex||ovGrave||shopOpen||!!pendingConfirm||!!pendingMenu||aiming||placing;const cpt=(typeof COMPACT!=="undefined"&&COMPACT);const vis=mode===State.PLAY&&!anyOv;ab.style.display=vis?(cpt?"grid":"flex"):"none";if(_m8More&&(!vis||!cpt))setMoreOpen(false);if(_barCfgOpen&&(!vis||!cpt))openBarCfg(false);}
/* MOB-06: compact action bar = 2 rows x 4 buttons: 7 player-chosen slots + MORE (always last). Layout saved in localStorage
   "sda_bar_v1" as a JSON array of 7 action names (or 3 for a one-row bar, MOB-46); a missing or invalid value falls back to the default. Actions not on the bar
   stay in the MORE drawer. Desktop: the m-pri class and --mo order only apply under body.m-compact, so the full row is unchanged. */
const BAR_KEY="sda_bar_v1";
const BAR_DEFAULT=["inv","scan","wait","throw","dad","map","place"];
const BAR_POOL=[["inv","BAG"],["scan","SCAN"],["wait","WAIT"],["throw","THROW"],["dad","DADVICE"],["map","MAP"],["place","PLACE TRAP"],["sneak","SNEAK"]/* MOB-144 */,["attrs","STATS"],["codex","CODEX"],["instr","MANUAL"],["zoomin","ZOOM +"],["zoomout","ZOOM \u2212"],["pad","D-PAD"],["audio","SOUND &amp; MOTION"],["backup","BACKUP"],["share","SHARE"],["feedback","FEEDBACK"],["quit","MENU"]];
var _barCfgOpen=false,_barCfgSel=0,_barCfgChanged=false;
function barLayout(){let a=null;try{a=JSON.parse(localStorage.getItem(BAR_KEY)||"null");}catch(e){a=null;}
 if(!Array.isArray(a)||(a.length!==7&&a.length!==3))return BAR_DEFAULT.slice();/* MOB-46: 3 actions = one row (3 + MORE), 7 = two rows */const ok=BAR_POOL.map(p=>p[0]),seen={};
 a=_m81BarMap(a);/* MOB-81: old SOUND / MOTION / MUSIC slots become the one SOUND & MOTION slot */
 for(const k of a){if(typeof k!=="string"||ok.indexOf(k)<0||seen[k])return BAR_DEFAULT.slice();seen[k]=1;}return a.slice();}
function _m81BarMap(a){const old={mute:1,motion:1,music:1};if(!a.some(k=>old[k]))return a;let used=a.indexOf("audio")>=0;const out=[];
 for(const k of a){if(!old[k]){out.push(k);continue;}if(!used){out.push("audio");used=true;}else out.push(null);}
 const fill=BAR_DEFAULT.concat(BAR_POOL.map(p=>p[0]));for(let i=0;i<out.length;i++)if(out[i]===null){const f=fill.find(x=>out.indexOf(x)<0);out[i]=f||"quit";}return out;}
function applyBarLayout(){if(typeof document==="undefined"||!document.querySelectorAll)return;const L=barLayout();
 try{document.querySelectorAll("#actionbar [data-act]").forEach(b=>{const a=b.dataset.act;if(a==="more"){b.style.setProperty("--mo","8");return;}const i=L.indexOf(a);b.classList.toggle("m-pri",i>=0);if(i>=0)b.style.setProperty("--mo",String(i+1));else b.style.removeProperty("--mo");});
  document.querySelectorAll("#moresheet .ms-grid [data-act]").forEach(b=>{b.classList.toggle("ms-onbar",L.indexOf(b.dataset.act)>=0);});}catch(e){}}
function saveBarLayout(L){try{localStorage.setItem(BAR_KEY,JSON.stringify(L));}catch(e){}applyBarLayout();}
function _barLbl(a){for(const p of BAR_POOL)if(p[0]===a)return p[1];return a;}
function openBarCfg(on){on=!!on&&(typeof COMPACT!=="undefined"&&COMPACT)&&mode===State.PLAY;const was=_barCfgOpen;_barCfgOpen=on;
 try{document.body.classList.toggle("m-barcfg",on);const s=document.getElementById("barcfg");if(s)s.setAttribute("aria-hidden",on?"false":"true");if(on){_barCfgSel=0;_barCfgChanged=false;renderBarCfg();}}catch(e){}
 if(was&&!on&&_barCfgChanged&&typeof log==="function"){_barCfgChanged=false;log("The tool belt has been rearranged. Nobody else will understand the system. That is the point.","dim");}
 if(typeof markDirty==="function")markDirty();}
function renderBarCfg(){const b=document.getElementById("bqBody");if(!b)return;const L=barLayout();
 if(_barCfgSel>=L.length)_barCfgSel=0;const one=L.length===3;
 let h='<div class="bq-lab">ROWS</div><div class="bq-rows"><button type="button" class="bq-row'+(one?' bq-sel':'')+'" data-bq="rows1">1 ROW<small>3 + MORE</small></button><button type="button" class="bq-row'+(one?'':' bq-sel')+'" data-bq="rows2">2 ROWS<small>7 + MORE</small></button></div>'
  +'<div class="bq-lab">YOUR BAR &middot; tap a slot</div><div class="bq-bar">';
 L.forEach((a,i)=>{h+='<button type="button" class="bq-slot'+(i===_barCfgSel?' bq-sel':'')+'" data-bqslot="'+i+'">'+_barLbl(a)+'</button>';});
 h+='<button type="button" class="bq-slot bq-lock" disabled>MORE &#9776;</button></div><div class="bq-lab">PUT IN SLOT '+(_barCfgSel+1)+' &middot; tap a tool</div><div class="bq-pool">';
 for(const p of BAR_POOL){const i=L.indexOf(p[0]);h+='<button type="button" class="bq-tool'+(i===_barCfgSel?' bq-sel':(i>=0?' bq-used':''))+'" data-bqact="'+p[0]+'">'+p[1]+'<small>'+(i>=0?'slot '+(i+1):'drawer')+'</small></button>';}
 b.innerHTML=h+'</div>';}
/* MOB-46 (KBP 2026-11-11): one row keeps the first 3 slots (the other 4 go back to the drawer); two rows refills slots 4-7 from the default order, then the rest of the pool. */
function barSetRows(n){let L=barLayout();if(n===1&&L.length!==3)L=L.slice(0,3);else if(n===2&&L.length!==7){for(const k of BAR_DEFAULT.concat(BAR_POOL.map(p=>p[0])))if(L.length<7&&L.indexOf(k)<0)L.push(k);}else return;
 saveBarLayout(L);_barCfgChanged=true;_barCfgSel=0;renderBarCfg();if(typeof _m6Refit==="function")try{_m6Refit();}catch(e){}if(typeof markDirty==="function")markDirty();}
/* Tap a slot to select it; tap a tool to put it there (a tool already in another slot swaps places with it); selection moves on. */
function barCfgTap(t){if(!t||!t.closest)return;const s=t.closest("[data-bqslot]"),p=t.closest("[data-bqact]"),c=t.closest("[data-bq]");
 if(s){_barCfgSel=+s.dataset.bqslot;renderBarCfg();return;}
 if(p){const L=barLayout(),a=p.dataset.bqact,j=L.indexOf(a);if(j!==_barCfgSel){if(j>=0)L[j]=L[_barCfgSel];L[_barCfgSel]=a;saveBarLayout(L);_barCfgChanged=true;if(typeof mugNote==="function")try{mugNote("belt");}catch(_e){}/* MOB-110 */}_barCfgSel=(_barCfgSel+1)%L.length;renderBarCfg();return;}
 if(c&&(c.dataset.bq==="rows1"||c.dataset.bq==="rows2")){barSetRows(c.dataset.bq==="rows1"?1:2);return;}
 if(c){if(c.dataset.bq==="reset"){try{localStorage.removeItem(BAR_KEY);}catch(e){}applyBarLayout();_barCfgSel=0;_barCfgChanged=true;renderBarCfg();}else if(c.dataset.bq==="done")openBarCfg(false);return;}
 if(t.id==="barcfg")openBarCfg(false);}
/* M8: compact "More" drawer (#moresheet). Opened by the MORE button; closes on backdrop tap, Close, Esc, or any action except SOUND / D-PAD. */
var _m8More=false;
/* The sheet sits just above the action bar (portrait) or left of the side column (landscape), so the bar stays visible and tappable. */
function _m8Place(){const s=document.getElementById("moresheet"),ab=document.getElementById("actionbar");if(!s||!ab)return;const de=document.documentElement,_bx=typeof m101Box==="function"?m101Box():null,vw=_bx?_bx.width:(de.clientWidth||window.innerWidth),vh=_bx?_bx.height:(de.clientHeight||window.innerHeight);/* MOB-101: column size on a computer */
 if(typeof LANDSCAPE_UI!=="undefined"&&LANDSCAPE_UI){const h=document.getElementById("hud");const l=Math.min(h?h.getBoundingClientRect().left:vw,ab.getBoundingClientRect().left);s.style.setProperty("--ms-b","0px");s.style.setProperty("--ms-r",Math.max(0,Math.round(vw-l+4))+"px");}
 else{const t=ab.getBoundingClientRect().top-(_bx?_bx.top:0);s.style.setProperty("--ms-b",Math.max(0,Math.round(vh-t+4))+"px");s.style.setProperty("--ms-r","0px");}}
const M8_NOTES=["Taped to the drawer, in crayon: \"DAD YOU ARE THE STRONGEST. EVEN YOUR BACK SAYS SO.\"","A sticky note in a child's handwriting: \"thank you for fixing my bike. it is the fastest bike now.\"","A drawing of a stick figure holding a wrench. The caption reads: \"BEST DAD (TRIED HIS BEST)\".","On the back of a receipt: \"we know you are tired. we noticed. love you.\"","Glitter glue, still damp: \"You are doing a good job, Dad. Mom said so too.\"","Folded twice: \"you always come back up the stairs. that is the bravest part.\""];
/* MOB-23: ATTRIBUTES (MORE drawer on phones): live stats and what each one does, from the rules as coded.
   MOB-34: drawn as a comic card (.atc-*, modeled on the Bestiary cards; the Bestiary itself is untouched). Each stat shows
   its base value and the gear/status bonus in brackets, e.g. ATK = 4 [+10]; the bracket is left out when the bonus is 0.
   Base: STR for STR and ATK, the Dad's own DEF/PER/WIS for the others. Bonus = effective value minus base. */
function _atcVal(k,b,e){const d=e-b;return '<span class="atc-eq">'+k+' = '+b+(d?' <i class="'+(d>0?'atc-up':'atc-dn')+'">['+(d>0?'+':'')+d+']</i>':'')+'</span>';}
/* MOB-48 (KBP 2026-11-11): XP on the attributes card. Same numbers as the HUD XP bar (game.xp / game.xpNext; gainXP/levelUp in game.js). */
function _atcXp(){const x=Math.max(0,game.xp|0),n=Math.max(1,game.xpNext|0),pc=Math.max(0,Math.min(100,Math.round(x*100/n)));
 return '<div class="atc-row atc-xp"><span class="atc-eq">XP = '+x+' / '+n+'</span><div class="atc-xpbar" aria-hidden="true"><i style="width:'+pc+'%"></i></div><div class="atc-t">Experience, earned the hard way: by defeating things. '+(n-x)+' more and Dad reaches LV '+((game.level|0)+1)+': more HP, more Patience, a full heal and '+m88PtsFor((game.level|0)+1)+' Dad Point'+(m88PtsFor((game.level|0)+1)===1?'':'s')+' ('+(game.skillPts|0)+' unspent; spend them in '+kbTxt('DAD SKILLS [E]','MORE, then SKILLS')+').</div></div>';}/* MOB-88 */
function openAttributes(){if(!game||mode!==State.PLAY)return;const P=effPer(),R=Math.min(7,1+Math.floor(P/2)),row=(k,b,e,t)=>'<div class="atc-row">'+_atcVal(k,b,e)+'<div class="atc-t">'+t+'</div></div>';
 const who=(game.cls&&game.cls.name?game.cls.name:'Dad')+(game.level?' &middot; LV '+game.level:'');
 openMenu('<div class="atc"><div class="atc-mast"><span>ATTRIBUTES</span><span class="atc-who">'+who+'</span></div>'
  +'<div class="atc-body"><div class="atc-sub">A frank assessment of Dad, conducted by Dad. Bonuses from gear, food, drink and the state of your back are in [brackets].</div>'
  +_atcXp()
  +((typeof m141AttrTxt==="function")?'<div class="atc-sub">'+m141AttrTxt()+'</div>':'')/* MOB-141 */
  +row('STR',game.str,game.str,'Raw lifting power. STR plus your weapon and any boosts make your ATK. It also sets how far you can throw: '+throwArm()+' tiles.')
  +row('ATK',game.str,effAtk(),'Hitting things. Each swing deals up to ATK damage, minus half the target&#39;s DEF.')
  +row('DEF',game.def,effDef(),'Taking it. Every hit you take is cut by half your DEF (it always stings at least 1).')
  +row('PER',game.per,P,'Noticing. Sight range, SCAN radius ('+(scanFull()/* MOB-88 */?'everything in view':R+' tile'+(R===1?'':'s'))+'), spotting traps, disarming traps with a throw, reading enemy HP (from '+SHOW_HP_PER+'), and faster lock picking.')
  +row('WIS',game.wis,effWis(),'Knowing better. Damaging Dadisms hit harder (+1 per 2 WIS). From WIS 5, Examine an unidentified item in the bag to learn what it is. Also deployed for &quot;I told you so.&quot;')
  +'<div class="atc-flav">Taped to the inside of the drawer, in crayon: &quot;MY DAD IS 100 STRONG.&quot;</div></div></div>',
  []);}
function setMoreOpen(on){on=!!on&&(typeof COMPACT!=="undefined"&&COMPACT)&&mode===State.PLAY;_m8More=on;try{if(on)_m8Place();document.body.classList.toggle("m-more",on);const s=document.getElementById("moresheet");if(s)s.setAttribute("aria-hidden",on?"false":"true");
 if(on){const n=document.getElementById("msNote");if(n)n.textContent=(Math.random()<0.5)?M8_NOTES[Math.floor(Math.random()*M8_NOTES.length)]:"";}}catch(e){}if(typeof markDirty==="function")markDirty();}
// Aim/place bar: visible only while aiming a throw or placing a trap. Prompts the player to click a target tile.
function syncAimBar(){const ab=document.getElementById("aimbar");if(!ab)return;const on=mode===State.PLAY&&(aiming||placing);if(!on)aimTgt=null;ab.style.display=on?"flex":"none";const go=document.getElementById("aimGo");if(go){go.style.display=(on&&aimTgt)?"":"none";go.textContent=aiming?"THROW":"PLACE";}if(on){const lbl=document.getElementById("aimlabel");const cp=(typeof COMPACT!=="undefined"&&COMPACT);const _m82dad=!!(aiming&&aimTgt&&typeof m82AimArea==="function"&&(m82AimArea()||{}).dad);/* MOB-82 */if(lbl)lbl.classList.toggle("m82-dad",_m82dad);if(lbl)lbl.textContent=cp?(aiming?(aimTgt?("Throw there?"+(_m82dad?" INCLUDES DAD":""))/* MOB-11 (2026-11-13): no "too far" warning; the aim preview and the red box show the reach */:"Aiming throw — tap a tile or swipe"):(aimTgt?"Place it there?":"Placing trap — tap an adjacent tile")):(aiming?"Aiming throw — click a tile":"Placing trap — click an adjacent tile");}}
// Zoom helper shared by +/- keys and the on-screen ZOOM buttons (respects ZOOM_STEPS cap). MOB-04: below 100% it widens the view (zoomOut) up to the whole floor.
/* MOB-110: the mug check reads the zoom state after each zoom */
function doZoom(dir){_m110DoZoom(dir);if(typeof mugNote==="function")try{mugNote("zoom");}catch(_e){}}
function _m110DoZoom(dir){if(dir>0&&zoomOut>0){zoomOut--;fitCanvas();log(zoomOut?"Zoom: a little closer. The floor plan regains some detail.":"Zoom: 100%. Back to the view he was issued.","dim");return;}if(dir>0){if(zoomStep<ZOOM_STEPS.length-1){zoomStep++;fitCanvas();log("Zoom: "+Math.round(ZOOM_STEPS[zoomStep]*100)+"%. His reading glasses are no longer required.","dim");}else{log("Maximum zoom. The tiles are as large as they can be without becoming a safety concern.","dim");}}else{if(zoomStep>0){zoomStep--;fitCanvas();log("Zoom: "+Math.round(ZOOM_STEPS[zoomStep]*100)+"%. He can now see slightly more of his impending doom.","dim");}else if(canZoomOut()){zoomOut++;fitCanvas();log(zoomOutIsFull()?"Zoom: the whole floor. He surveys his domain like a man on a ladder he was told not to climb.":"Zoom: wider view. He steps back from the problem, which is also how he paints.","dim");}else{log("The whole floor is already in view. There is no further back to stand.","dim");}}}
// Quit-to-menu (save + return to title) shared by the Q key and the on-screen MENU button.
function quitToMenu(){closeOverlays();openConfirm("Abandon the descent and return to the main menu? Your progress is saved — you can Continue this run later.",()=>{if(typeof saveRun==="function")saveRun();closeOverlays();mode=State.TITLE;messages=[];syncUI();});}
function closeOverlays(){if(_m43Open&&typeof closeManualPage==="function")closeManualPage();ovInv=ovDad=ovBest=ovInstr=ovMap=ovCodex=ovGrave=shopOpen=false;combineMark=null;_m9Det=false;_m9Slot=null;syncOverlays();}
function openConfirm(t,fn,lbl){pendingConfirm={fn,no:(lbl&&typeof lbl.onNo==="function")?lbl.onNo:null/* MOB-129: optional No callback */};if(lbl&&lbl.title){cfT.innerHTML='<b class="cf-title">'+esc(lbl.title)+'</b>'+esc(t);}else cfT.textContent=t;cfT.classList.toggle("cf-story",!!(lbl&&lbl.story));const _y=(lbl&&lbl.yes)||"Yes",_n=(lbl&&lbl.no)||"No";cfBtns.innerHTML=(lbl&&lbl.single)?'<button type="button" class="cf-btn cf-yes cf-single" data-cf="y">'+_y+'</button>':'<button type="button" class="cf-btn cf-yes" data-cf="y">'+kbTxt('[Y] ','')+_y+'</button><button type="button" class="cf-btn" data-cf="n">'+kbTxt('[N] ','')+_n+'</button>';try{cfT.scrollTop=0;}catch(e){}syncOverlays();}
/* Dad-select story card: shown only after a Dad is chosen (tap card deck "Choose", click a row, or ENTER). One Continue button -> difficulty. Esc/N dismisses. */
function openClassConfirm(c){if(typeof classLocked==="function"&&classLocked(c)){openConfirm("Beat Dad Mode to call Grandpa.",()=>{},{title:"???",single:true,yes:"OK"});return;}/* MOB-102 */openConfirm(c.backstory||c.blurb,()=>{pendingClass=c;mode=State.DIFF;diffCursor=1;syncUI();},{title:c.name.toUpperCase(),story:true,single:true,yes:"Continue \u25B8"});}
function resolveConfirm(y){if(!pendingConfirm)return;const fn=pendingConfirm.fn,_no=pendingConfirm.no,_th=pendingConfirm.then;pendingConfirm=null;syncOverlays();if(y&&fn)fn();else if(!y&&_no)_no();/* MOB-129 */_m56Then(_th);}
/* MOB-56: run a follow-up question (e.g. the stairs) after this one, or hand it on to the next question it opened */
function _m56Then(th){if(!th)return;if(typeof mode!=="undefined"&&mode!==State.PLAY)return;if(!game||game.hp<=0)return;if(pendingConfirm)pendingConfirm.then=th;else if(pendingMenu)pendingMenu.then=th;else th();}
/* MOB-163 (KBP 2026-12-26, Option A 'Polished Gold Frame'): a short plain menu title (no markup, up to 64 characters, before any <br>)
   becomes the gold title bar (.cf-title); the rest stays as the bold prompt, as before. Titles that start with markup (story clips,
   ATTRIBUTES, SPAM FOLDER cards) are unchanged; their leading gold label gets the bar look from CSS instead. Display only. */
function _m163MenuHead(title){const s=(typeof title==="string")?title:String(title==null?"":title);
 if(typeof document!=="undefined"&&document.body&&document.body.classList&&document.body.classList.contains("m163")&&!/^\s*</.test(s)){const i=s.indexOf("<br>");const h=i<0?s:s.slice(0,i),r=i<0?"":s.slice(i+4);
  if(!/[<>]/.test(h)&&h.replace(/&[a-z#0-9]+;/gi,"x").trim().length<=64&&h.trim().length)return '<b class="cf-title cf-mt">'+h+'</b>'+(r?'<b class="cf-mb">'+r+'</b><br>':'');}
 return '<b>'+s+'</b><br>';}
function m163On(){try{return !/[?&]nopolish(?:[=&]|$)/.test(location.search||"");}catch(e){return true;}}
/* ===== option menu (doors, etc.) ===== */
// Options render as clickable rows (data-menu index) plus a cancel button (data-menu="-1"); keys 1-9/Esc still work.
function openMenu(title,options){pendingMenu={options};cfT.innerHTML=_m163MenuHead(title)+options.map((o,i)=>'<button type="button" class="cf-menu" data-menu="'+i+'">'+kbTxt('<span class="key">['+(i+1)+']</span> ','')+o.label+'</button>').join('');cfBtns.innerHTML=kbStrip('<button type="button" class="cf-btn" data-menu="-1">[Esc] Cancel</button>');if(typeof m16PaintStrips==="function")m16PaintStrips(cfT);syncOverlays();}
function resolveMenu(i){if(!pendingMenu)return;const opts=pendingMenu.options,_th=pendingMenu.then,_cx=pendingMenu.onCancel,_ask=!!pendingMenu.m74;if(_ask)_m74Blur();pendingMenu=null;syncOverlays();if(_ask)_m74Kb();/* MOB-74 */if(i>=0&&i<opts.length&&opts[i].fn)opts[i].fn();else if(_cx)_cx();_m56Then(_th);}
/* MOB-74: the question card (shared; MOB-27's bridge keeper can reuse it). Uses the confirm sheet (#confirm) and the menu state, so every
   "a card is open" check in the game already covers it. o={who,q,type:"yn"|"mc"|"typed",options:[{label,fn}],onCancel,yn:{y,n}}.
   Typed: a text box (phone keyboard) + Answer; Enter answers. Say nothing / Esc / closing = onCancel. While the phone keyboard is up the
   sheet is fitted to the visible area (visualViewport) so the question and the box stay above the keyboard. */
function openAsk(o){pendingMenu={options:o.options,onCancel:o.onCancel||null,m74:true,yn:o.yn||null,typed:o.type==="typed"};
 let h='<b class="cf-title">'+esc(o.who).toUpperCase()+'</b><span class="m74-q">“'+esc(o.q)+'”</span>';
 if(o.type==="typed")h+='<input id="m74in" class="m74-in" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="40" aria-label="Your answer" placeholder="Your answer"><button type="button" class="cf-menu m74-opt m74-go" data-menu="0">'+esc(o.options[0].label)+'</button>';
 else h+=o.options.map((x,i)=>'<button type="button" class="cf-menu m74-opt" data-menu="'+i+'">'+kbTxt('<span class="key">['+(o.type==="yn"?(i===0?"Y":"N"):(i+1))+']</span> ','')+esc(x.label)+'</button>').join('');
 cfT.innerHTML=h;cfT.classList.remove("cf-story");cfBtns.innerHTML='<button type="button" class="cf-btn m74-hush" data-menu="-1">'+kbTxt('[Esc] ','')+'Say nothing</button>';
 try{cfT.scrollTop=0;}catch(e){}syncOverlays();
 if(o.type==="typed"){const i=document.getElementById("m74in");if(i&&i.focus){try{i.focus({preventScroll:true});}catch(e){}}}_m74Kb();}
function m74Value(){const i=document.getElementById("m74in");return i&&typeof i.value==="string"?i.value:"";}
var _m74KbOn=false;
function _m74Kb(){if(typeof window==="undefined"||typeof document==="undefined")return;const vv=window.visualViewport,box=document.getElementById("confirm");if(!box||!box.style)return;
 if(vv&&!_m74KbOn&&vv.addEventListener){_m74KbOn=true;vv.addEventListener("resize",_m74Kb);vv.addEventListener("scroll",_m74Kb);}
 const up=!!(vv&&pendingMenu&&pendingMenu.typed&&document.body&&document.body.classList.contains("m-compact")&&document.activeElement&&document.activeElement.id==="m74in"&&vv.height<(document.documentElement.clientHeight||window.innerHeight)-40);
 if(up){box.style.top=Math.round(vv.offsetTop)+"px";box.style.height=Math.round(vv.height)+"px";box.style.bottom="auto";}else if(box.style.height){box.style.top="";box.style.height="";box.style.bottom="";}}
function _m74Blur(){try{const a=document.activeElement;if(a&&a.id==="m74in"&&a.blur)a.blur();}catch(e){}}
/* MOB-44 (KBP 2026-11-11): on compact (phone) layouts the manual has touch instructions only; no keyboard shortcuts. Desktop text unchanged.
   MOB-43 (KBP 2026-11-12): "How to Play" is now THE DAD MANUAL: buildInstr() shows one comic page button per <h2> section of
   _m43Raw() (text unchanged), plus Save Backup, Share and Feedback; a page opens in the #m43man pop-up as a comic card. */
var _m43Open=false,_m43Wired=false,_m43Last=null;
var M43_TAGS={"The Situation":"Why you are here. It involves the Remote.","Touch Controls":"Tap, swipe, pinch. Mostly tap.","Controls":"Keys, for the keyboard dad.","Mouse-Only Play":"For the dad who never learned the shortcuts.","Sight & Scanning":"What Dad sees, and what he squints at.","Survival":"Hunger, thirst, and the snack drawer.","Gear":"Wear it, wield it, regret it.","Combat & Throwing":"Hit things. Throw things. Miss things.","Trap-Crafting":"Junk, assembled with intent.","Dadisms & Vendors":"Spend Patience. Spend moolah.","Leveling":"XP, levels, and a full heal.","Dad Skills":"Dad Points, four branches, no refunds.","The Garage":"Spare Parts, shelves, and a car that might run.","Thermostats":"Who touched it, and what it does."/* MOB-142 */,"Weapon Wear":"Everything he swings is slowly giving up.","Armor, Repairs and Rust":"Armor wears too. He knows a guy."/* MOB-146 */};
var M43_NOTE="Inside the front cover, in pencil: \u201cNobody reads the manual. You did. That is why you are the one going down there. \u2014 the family\u201d";
function _m43Pages(){return _m43Raw().split('<h2>').slice(1).map((c,i)=>{const j=c.indexOf('</h2>'),t=c.slice(0,j);return {n:i,t:t,h:c.slice(j+5),s:M43_TAGS[t.replace(/&amp;/g,"&")]||""};});}
function buildInstr(){const cp=(typeof COMPACT!=="undefined"&&COMPACT),K=(d,m)=>cp?m:d,P=_m43Pages();_m43Last=P;
 const pg=(at,cl,t,s)=>'<button type="button" class="m43-pg'+cl+'" '+at+'><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</button>';
 oI.innerHTML='<h1>THE DAD MANUAL</h1><p class="m43-intro dim">'+K('Click','Tap')+' a page to open it. Everything a Dad needs to know, and several things he will claim he already knew.</p>'
 +'<div class="m43-grid">'+P.map(p=>pg('data-m43="'+p.n+'"','',p.t,p.s)).join('')
 +(typeof openSaveBackup==="function"?pg('data-m12open="1" title="Back up, restore, or install"',' m43-util','Save Backup &amp; Install','Copy your saves to a code or file, restore them on another device, or install the game.'):'')
 +pg('data-m18open="1" title="QR code and link"',' m43-util','Share the Game','A QR code and a link, for recruiting other dads.')
 +(typeof openFeedback==="function"?pg('data-m42open="1" title="Report a bug or idea"',' m43-util','Send Feedback','Found a bug or have an idea? Opens a short form; the game fills in its version, floor and screen size.'):'')
 +(typeof openMugs==="function"?pg('data-m83open="1" title="The achievement shelf"',' m43-util','Mugs of Pride','A shelf of 103 achievement mugs, bronze to platinum. Earn one and it fills with coffee.'):'')/* MOB-83 */
 +(typeof openNeighbors==="function"?pg('data-m138open="list" title="Grave codes"',' m43-util','The Neighbors','Paste a friend\'s grave code and his headstone turns up on the floor that got him, with something worth borrowing.'):'')/* MOB-138 */
 +(typeof m45Replay==="function"?pg('data-m45replay="1" title="Show the floor-1 tutorial again"',' m43-util','Replay the Tutorial','The floor-1 coach cards, again, for the dad who skipped them. Every dad skips them.'):'')/* MOB-45 */
 +'</div><p class="m43-note">'+M43_NOTE+'</p>'+_m80Credit()+K('<p class="dim">Press H or Esc to return.</p>','<p class="dim">Tap &#10005; Close to return.</p>');
 _m43Wire();}
/* MOB-80: CC BY 4.0 credit for the background music (titles from the MUSIC table, only loops present in the game) */
function _m80Credit(){if(typeof MUSIC==="undefined")return "";const t=[];Object.keys(MUSIC).forEach(k=>["main","boss","rare"].forEach(r=>{const m=MUSIC[k][r];if(m&&m.have&&t.indexOf(m.title)<0)t.push(m.title);}));if(!t.length)return "";
 return '<p class="m43-note dim m80-credit">Music: '+(typeof MUSIC_AUTHOR!=="undefined"?MUSIC_AUTHOR:"Kevin MacLeod (incompetech.com)")+', licensed under '+(typeof MUSIC_LICENSE!=="undefined"?MUSIC_LICENSE:"Creative Commons: By Attribution 4.0")+' (creativecommons.org/licenses/by/4.0). Tracks, shortened to loops: '+t.join(', ')+'.</p>';}
function openManualPage(n){const P=_m43Last||_m43Pages(),p=P[n],s=typeof document!=="undefined"&&document.getElementById("m43man");if(!p||!s)return;if(typeof mugNote==="function")try{mugNote("manual",{n:n,of:P.length});}catch(_e){}/* MOB-110 */
 _m43Wire();_m43Open=true;document.getElementById("m43title").innerHTML=p.t;
 document.getElementById("m43body").innerHTML='<div class="atc m43-card"><div class="atc-mast"><span>DAD MANUAL</span><span class="atc-who">Page '+(n+1)+' of '+P.length+'</span></div><div class="atc-body">'+p.h+'</div></div>';
 s.classList.add("show");const pn=s.querySelector(".m43-panel");if(pn)pn.scrollTop=0;const c=s.querySelector(".m43-close");if(c)try{c.focus({preventScroll:true});}catch(e){}
 if(typeof markDirty==="function")markDirty();}
function closeManualPage(){const s=typeof document!=="undefined"&&document.getElementById("m43man");_m43Open=false;if(!s)return;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}if(typeof markDirty==="function")markDirty();}
function _m43Wire(){if(_m43Wired||typeof document==="undefined"||!document.getElementById)return;_m43Wired=true;
 if(oI&&oI.addEventListener)oI.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-m43]");if(b){ev.preventDefault();openManualPage(+b.dataset.m43);}
  const r=ev.target.closest&&ev.target.closest("[data-m45replay]");if(r&&typeof m45Replay==="function"){ev.preventDefault();const sm=r.querySelector("small");const msg=m45Replay();if(sm)sm.textContent=msg;}/* MOB-45 */});
 const s=document.getElementById("m43man");
 if(s)s.addEventListener("click",ev=>{if(ev.target===s||(ev.target.closest&&ev.target.closest("[data-m43c]")))closeManualPage();});
 /* While a page is open, game keys must not reach the game; Esc closes only the page. */
 document.addEventListener("keydown",ev=>{if(!_m43Open)return;ev.stopImmediatePropagation();if(ev.key==="Escape"){closeManualPage();ev.preventDefault();return;}if(!(s&&s.contains(ev.target)))ev.preventDefault();},true);}
function _m43Raw(){const cp=(typeof COMPACT!=="undefined"&&COMPACT),K=(d,m)=>cp?m:d;return ''
 +'<h2>The Situation</h2>'
 +'<p>It is Saturday. The Remote of Ultimate Authority is missing, the thermostat is stuck at 81&deg;. You are Dad. This is not a situation. This is a quest.</p>'
 +'<p>The descent spans <b>100 floors</b> across 10 distinct biomes — each one a suburban battlefield you have visited before, under far less dire circumstances:</p>'
 +'<p><b>Floors 1-10: The House</b> — Your own domain, inexplicably hostile. The dog has sides now.<br>'
 +'<b>Floors 11-20: Lowe &amp; Behold</b> — The hardware store. A labyrinth. You have never left in under 40 minutes.<br>'
 +'<b>Floors 21-30: The Park</b> — Deceptively wholesome. Do not let the geese fool you.<br>'
 +'<b>Floors 31-40: Vastco</b> — The bulk-goods warehouse. Every aisle is a commitment. Every cart is a siege engine.<br>'
 +'<b>Floors 41-50: The Soccer Complex</b> — Six fields. Zero parking. Infinite travel sports parents.<br>'
 +'<b>Floors 51-60: The School</b> — Drop-off was this morning. It\'s still this morning somehow.<br>'
 +'<b>Floors 61-70: The Family Restaurant</b> — Wait is 45 minutes. Kitchen noise is permanent. Bread basket strategy is required.<br>'
 +'<b>Floors 71-80: IDKEA</b> — Ancient Swedish labyrinth. The map helps no one. The meatballs are not the reward.<br>'
 +'<b>Floors 81-90: The Neighborhood</b> — Everyone knows your name and opinions about your lawn.<br>'
 +'<b>Floors 91-100: The HOA Dominion</b> — Final biome. The HOA President awaits. Bring documentation.</p>'
 +'<p>Descend '+MAXDEPTH+' floors. Recover the Remote. Fix the thermostat. Return a hero. (They will ask you to clean the gutters. This is already scheduled.)</p>'
 +(cp?_m44Touch():(''
 +'<h2>Controls</h2><p>On the Dad-select screen, <span class="key">[</span> and <span class="key">]</span> cycle your skin tone (the default is a proud suburban orange no flooring dares to wear). <span class="key">Arrows/WASD</span> move (bump to attack). <span class="key">7/9/1/3 or Home/PgUp/End/PgDn</span> move diagonally. <span class="key">Space</span> wait. <span class="key">Click</span> a tile to inspect; click adjacent to move/attack.</p>'
 +'<p><span class="key">I</span> Inventory &middot; <span class="key">K</span> Book of Dadvice &middot; <span class="key">X</span> Scan (radius perception sweep) &middot; <span class="key">T</span> Throw &middot; <span class="key">M</span> Map &middot; <span class="key">H</span> Help &middot; <span class="key">B</span> Bestiary &middot; <span class="key">Q</span> Quit to main menu (run saved) &middot; <span class="key">U</span> Mute/unmute sound &middot; <span class="key">V</span> Sound &amp; Motion settings &middot; <span class="key">L</span> Music on/off &middot; <span class="key">+/=</span> Zoom in &middot; <span class="key">-</span> Zoom out (7 steps: 100%–250%) &middot; <span class="key">Esc</span> close.</p>'
 +'<h2>Mouse-Only Play</h2><p>Every action is reachable with the mouse alone &mdash; no keyboard required. Use the on-screen <b>D-pad</b> to move/wait, and the action-bar buttons under it: <b>SCAN / ZOOM +/&minus; / THROW / PLACE</b> to scan, zoom, throw an item, or place a trap; <b>BAG / DADVICE / MAP / BESTIARY / CODEX / MANUAL</b> to open each panel; and <b>MENU</b> to save-and-quit. Any open panel is dismissed with the &#10005; <b>Close</b> button (top-right). Click any title, class, difficulty, skin-tone, menu, or Yes/No option directly. To throw or place, press <b>THROW</b> or <b>PLACE</b> (or the Throw/Place button on a bag item), then click the target tile &mdash; a throw travels toward the tile you click, a trap drops on the adjacent tile you click, and <b>CANCEL</b> aborts. Cast Dadisms with the <b>Cast</b> button in the Book of Dadvice. Keyboard shortcuts still work if you prefer them.</p>'
 ))
 +'<h2>Sight &amp; Scanning</h2><p>You only see what is in line of sight &mdash; walls and closed doors block your view. '+K('<span class="key">Scan (X)</span> sweeps a radius that grows with Perception, marking traps, revealing hidden spaces, and noting items; it costs 2 <b>Patience</b> and a turn. Inspecting things also grows Perception over time. Inspect a suspicious wall to find <span class="key">hidden spaces</span>.','Tap <b>SCAN</b> twice to sweep a radius that grows with Perception, marking traps, revealing hidden spaces, and noting items (2 <b>Patience</b> and a turn). <b>SCAN</b> then a tap on one tile tells you what is there (1 Patience and a turn). Looking closely at things also grows Perception over time; a suspicious wall deserves a look for <span class="key">hidden spaces</span>.')+'</p>'
 +'<h2>Survival</h2><p>Watch <span class="key">Hunger</span> and <span class="key">Thirst</span> meters &mdash; let either fill and you take damage. Eat food, drink fluids. (The alcoholism-themed "The Thirst" is a separate <i>Learning Experience</i>, not the hydration meter.)</p>'
 +'<h2>Gear</h2><p>Equip a weapon plus armor on <span class="key">head, torso, arms, legs, feet</span>, and up to <span class="key">2 charms</span> (neck/ring/hair). Found gear rolls affixes: <span class="tag t-help">Upgrade</span> helps, <span class="tag t-hinder">Learning Experience</span> hinders, <span class="tag t-nothing">no effect</span> does nothing.</p>'
 +'<h2>Combat &amp; Throwing</h2><p>Damage is rolled randomly up to your potential, reduced by the foe\'s defense. Some creatures are not on Dad\'s schedule: Fast ones move twice a turn, Quick ones get a second step every other turn, and Slow ones act every other turn. None of them hits more than once a turn, and inspecting a creature shows its speed. Dad has a pace too: Dial-Up Legs (a few creatures\' hits, spilled syrup, the Buffering Wheel curse, the crash after caffeine) slows him, so everything else gets the odd extra step; Second Wind (energy drinks, gas station coffee, sports drinks) speeds him up, so ordinary creatures sit out about one turn in three; Fresh Laces help a little. Throw objects ('+K('<span class="key">T</span>','<b>THROW</b>')+', then pick one from the list) to damage foes or to <span class="key">disarm traps</span> from afar (the object may break). Dropped and thrown items stay on the floor.</p>'
 +'<h2>Trap-Crafting</h2><p>Handy classes (<span class="key">DIY, Tactical, Tech</span>) can <span class="key">combine</span> junk into placeable traps, then <span class="key">place</span> them ('+K('<span class="key">P</span>, then a direction','<b>PLACE TRAP</b>, then tap a tile next to Dad')+') on an adjacent tile &mdash; one trap per tile. Pursuing foes that step on your trap spring it. Stack up to 5 of the same trap per inventory slot.</p>'
 +'<h2>Dadisms &amp; Vendors</h2><p>Cast <b>Dadisms</b> from the <b>Book of Dadvice</b> ('+K('<span class="key">K</span>','<b>DADVICE</b>')+') using <b>Patience</b>. <b>Pro Tips</b> grant permanent upgrades. <b>Vendors</b> appear every 10 floors &mdash; spend moolah.</p>'
 +'<h2>Leveling</h2><p>Defeating foes grants XP; every level raises HP and Patience, heals you, and gives <b>1 Dad Point</b> (3 at every 5th level). Perception grows from inspecting/scanning.</p>'
 +'<h2>Dad Skills</h2><p>Spend Dad Points in '+K('DAD SKILLS: press <span class="key">E</span>, or MORE, then SKILLS','DAD SKILLS: tap MORE, then SKILLS')+'. Spending takes no turn. Points never expire. A gold dot on MORE means some are waiting.</p><p>Four branches: <b>Body</b>, <b>Wisdom</b>, <b>Glasses</b> and <b>Weird</b>. Start at the top of a branch and work down; a locked skill says what it needs. The last one in each branch needs Dad Level '+M88_CAP_LEVEL+' and '+M88_CAP_SPENT+' points in that branch.</p><p><b>Perks</b> are one-time deals at '+M88_PERK_COST+' points each, opening at Levels 5, 10, 15 and 20. They are stronger from Level 15.</p><p>There are no refunds. The receipt was in the other pants.</p>'
 +'<h2>The Garage</h2><p>Every run that ends leaves <b>Spare Parts</b>: 1 for every 2 floors down, more for a win. Parts outlive the Dad who earned them.</p><p>The garage opens only between neighborhoods: take the stairs down from Floor 10, 20 and so on, then choose <b>Pull in</b>. One stop per gate, per run.</p><p>Parts buy upgrades that are kept for good and work from Floor 1 of every later run. Some have a catch. All of them have an opinion.</p><p>Daily runs do not stop at the garage, and upgrades stay home.</p>'/* MOB-140 */
 +'<h2>Thermostats</h2><p>Some indoor floors have a <b>thermostat</b> on a wall, sometimes two. It always starts at an extreme. '+K('Walk into','Tap')+' the panel to open the dial; setting it takes a turn. The chip by your conditions shows the reading. With two, the floor goes by the average.</p><p><b>62 and below, cold:</b> creatures move at 70% speed, and Thirst builds half again as fast.</p><p><b>76 and above, hot:</b> creatures hit 20% harder but stop defending themselves (DEF 0), and Hunger builds half again as fast.</p><p><b>63 to 75:</b> nothing happens, comfortably.</p><p>Some creatures liked it the way it was. They will walk over and turn it back. A Dad standing in front of the panel is in their way, which is the traditional use of a Dad.</p><p>Outdoors there is no thermostat. He has checked.</p>'/* MOB-142 */
 +'<h2>Weapon Wear</h2><p>Every weapon has a <b>condition</b>, 100 when new. Each hit that lands takes a point off: half a point for sturdy things (cast iron, steel, bricks), two for flimsy ones (foam, plastic, paper). Thrown things do not wear. The bag shows the condition once it drops below 100.</p><p><b>50 and below, Worn:</b> -1 ATK. <b>25 and below, Held Together by Hope:</b> -2 ATK. <b>0, Broken:</b> the weapon&rsquo;s own ATK counts as 1. A broken weapon is never lost; he just keeps swinging it.</p><p>A <b>Half Roll of Duct Tape</b> ('+K('open the bag, pick the roll, Tape It','tap the roll in the bag, then Tape It')+') sets a worn weapon back to 100, taped before or not. The Dadism <b>Percussive Maintenance</b> adds 15; the DIY Dad&rsquo;s <b>It Just Needs a Wiggle</b> adds 10.</p>'/* MOB-146 */
 +'<h2>Armor, Repairs and Rust</h2><p>Armor that gives DEF wears too: each hit that lands takes a point off every such piece (half a point for sturdy gear, two for flimsy). At 0 a piece is <b>Threadbare</b> and gives half its DEF. Duct Tape resets armor the same way.</p><p>Every <b>vendor</b> repairs the weapon and armor Dad is wearing: 1 moolah per missing point, a little more the deeper he goes.</p><p>A weapon kept in hand for 10 whole floors becomes <b>Old Faithful</b>: +1 ATK, and it wears at half its rate. He asks twice before he drops it.</p><p><b>Rust:</b> metal weapons wear double while Dad stands in water or is Soaked. <b>Squeak-B-Gone Spray</b> (sold by vendors) adds 50 condition and stops rust for the rest of the floor.</p>'/* MOB-153 */;}
function _m44Touch(){return '<h2>Touch Controls</h2><p><b>Tap</b> a tile next to Dad to step there, or to attack whatever is standing on it (diagonals count). <b>Tap</b> a distant tile you have seen and he walks there on his own; he stops if something hostile comes into view or anything goes wrong, as it does. <b>Swipe</b> the map for one step in any of 8 directions. <b>Tap Dad</b> (or <b>WAIT</b>) to pass a turn, or to take the stairs he is standing on. <b>Pinch</b> the map to zoom. <b>Tap a status chip</b> to read it.</p>'
 +'<p>By default the bar holds <b>BAG, SCAN, WAIT, THROW</b> and <b>DADVICE, MAP, PLACE TRAP, MORE</b>. <b>MORE</b> opens the junk drawer: Attributes, Codex, zoom, D-pad, sound, motion, backup, share, feedback, and <b>SAVE &amp; MENU</b> (the run is saved). <b>CUSTOMIZE BAR</b> in the drawer lets you choose which buttons live on the bar. Any open panel closes with the &#10005; <b>Close</b> button.</p>'
 +'<p><b>THROW</b>: pick what to throw from the list, then tap the target tile (or swipe toward it) and confirm. STR decides how far it flies; aim past that and it lands short. <b>PLACE TRAP</b>: tap a tile next to Dad, then confirm. <b>CANCEL</b> backs out of either. In the <b>BAG</b>, tap an item for Use, Equip, Drop, Throw or Combine. Cast Dadisms with the <b>Cast</b> button in the Book of Dadvice.</p>';}
function rarClass(it){return (it&&["weapon","armor","charm"].includes(it.kind)&&it.idd===false)?"Common":((it&&it.rarity)||"Common");}
function affixHTML(g){if(g&&["weapon","armor","charm"].includes(g.kind)&&g.idd===false){const _K=(typeof m24Known==="function")?m24Known(g):[];/* MOB-24: properties learned by Examine show beside the ??? tag */return '<span class="tag t-nothing">??? unidentified — equip it, Examine it, or read the Owner&rsquo;s Manual</span>'+(_K.length?_afxTags(_K):'');}return _afxTags(g.affixes||[]);}
function _afxTags(L){return L.map(a=>{const mods=(a.type!=="nothing"&&a.mods)?Object.entries(a.mods).filter(([k])=>["atk","def","per","wis"].includes(k)).map(([k,v])=>(v>0?"+":"")+v+k.toUpperCase()).join(", "):"";/* MOB-52: Upgrades show their numbers too; every tag opens the mod card */return '<span class="tag t-'+a.type+' afx-tap" data-afx="'+String(a.id||"").replace(/[^a-z0-9_]/gi,"")+'" title="What does this do?">'+(a.type==="help"?"Upgrade: ":a.type==="hinder"?"Learning Exp: ":"")+a.name+(mods?" ("+mods+")":"")+"</span>";}).join("");}
function gearStat(g){return [["atk","ATK"],["def","DEF"],["per","PER"],["wis","WIS"],["cap","slots"]].filter(p=>g[p[0]]).map(p=>(g[p[0]]>0?"+":"")+g[p[0]]+" "+p[1]).join(" ")+((typeof m146Line==="function"&&m146Line(g))?" &middot; "+m146Line(g):"")/* MOB-146 */;}
/* MOB-98: the weapon card lists its level and stat bars; anything Dad falls short of shows in red with his own number */
function _m98Req(it){if(typeof weaponReqLevel!=="function"||!game)return "";const L=weaponReqLevel(it),S=weaponReqStats(it);if(!L&&!S.length)return "";const tb=(game.cls&&game.cls.id==="tactical"&&L>1)?1:0,lv=L?[{t:"Level "+L,no:game.level<L-tb,have:"Lv "+game.level}]:[];const P=lv.concat(S.map(q=>({t:q.label+" "+q.need,no:q.have<q.need,have:q.have})));return ' &middot; Requires '+P.map(p=>p.no?'<span style="color:#ff6b5e">'+p.t+' (you: '+p.have+')</span>':p.t).join(', ');}
function itemMeta(it){if(["weapon","armor","charm"].includes(it.kind)){let reach="";if(it.kind==="weapon"&&it.idd!==false){const r=it.reach||1;reach=' &middot; Reach '+r+' tile'+(r===1?'':'s');}if(it.kind==="weapon")reach+=_m98Req(it);if(it.idd!==false){const _dl=it.kind==="weapon"?dtWeaponLine(it.id):it.kind==="armor"?dtArmorLine(it.id):"";if(_dl)reach+=' &middot; <span class="dt-ln">'+_dl+'</span>';}/* MOB-75 */return gearStat(it)+reach+(it.wear?(" ("+it.wear+")"):"")+" "+affixHTML(it);}if(it.kind==="consumable"){if(!consKnown(it))return '<span class="tag t-nothing">??? unidentified — drink it to find out, or use the Owner&rsquo;s Manual / Sticky Note of Identification</span>'+(it.throw?' &middot; throwable':'');const e=[];if(it.heal)e.push("+"+it.heal+"HP");if(it.nourish)e.push("food");if(it.hydrate)e.push("drink");if(it.cures)e.push("cures "+it.cures.join("/"));if(it.throw)e.push("throwable"+(dtThrowName(it)?" ("+dtThrowName(it)+")":""));/* MOB-75 */return e.join(" &middot; ")+" — "+it.desc;}return (it.throw?"throwable"+(dtThrowName(it)?" ("+dtThrowName(it)+")":"")+" &middot; ":"")+(it.placeable?"placeable trap &middot; ":"")+(it.desc||"");}
/* M9 (compact only): item detail is a bottom sheet. _m9Det = sheet open; _m9Slot = worn slot shown (else the selected bag item). */
var _m9Det=false,_m9Slot=null;
const M9_SLOTNAME={weapon:"Weapon",head:"Head",torso:"Torso",arms:"Arms",legs:"Legs",feet:"Feet",charm1:"Charm 1",charm2:"Charm 2"};
function _m9Detail(sel,acts,unid){let inner="";
 if(_m9Slot&&!game.equip[_m9Slot])_m9Slot=null;
 if(_m9Slot){const g=game.equip[_m9Slot];const marked=combineMark&&combineMark.src==="equip"&&combineMark.slot===_m9Slot;
  inner='<span class="m9-dn r-'+rarClass(g)+'">'+itemDisplayName(g)+'</span> <span class="meta">[worn: '+M9_SLOTNAME[_m9Slot]+']</span> '+affixHTML(g)+'<br><span class="meta">'+itemMeta(g)+'</span>'+(g.desc?'<div class="meta" style="margin-top:4px">'+g.desc+'</div>':'')
   +'<div class="invacts"><button type="button" class="cf-btn" data-m9="un">Remove</button><button type="button" class="cf-btn" data-m9="cmb">'+(marked?'Combine (marked)':'Combine')+'</button></div>';}
 else if(sel){inner='<span class="m9-dn r-'+rarClass(sel.it)+'">'+itemDisplayName(sel.it)+'</span>'+(sel.qty>1?' <span class="meta">&times;'+sel.qty+'</span>':'')+(unid?' <span class="meta">(unidentified)</span>':'')+' <span class="meta">['+(itemSlotLabel(sel.it)||sel.it.kind)+']</span><br><span class="meta">'+itemMeta(sel.it)+'</span>'+acts;}
 else _m9Det=false;
 if(!_m9Det)return '<div class="detail"></div>';
 const m=messages.length?messages[messages.length-1]:null;
 return '<div class="detail m9-open"><div class="m9-dh"><span class="m9-grip"></span><button type="button" class="cf-btn" data-m9="x">&#10005; Close</button></div>'+inner+(m?'<div class="m9-last"><b>Latest:</b> '+esc(m.t)+'</div>':'')+'</div>';}
function _m9Body(){try{document.body.classList.toggle("m9-det",!!(ovInv&&_m9Det&&typeof COMPACT!=="undefined"&&COMPACT));}catch(e){}}
function _m9Pad(){_m9Body();if(typeof COMPACT==="undefined"||!COMPACT){if(oInv.style&&oInv.style.paddingBottom)oInv.style.paddingBottom="";return;}try{const d=oInv.querySelector(".detail.m9-open");oInv.style.paddingBottom=d?(d.offsetHeight+16)+"px":"";oInv.style.scrollPaddingBottom=d?(d.offsetHeight+8)+"px":"";}catch(e){}}
function _m9Act(a){if(a==="x"){_m9Det=false;_m9Slot=null;buildInv();return;}
 if(a==="un"&&_m9Slot){const sl=_m9Slot;unequip(sl);if(!game.equip[sl]){_m9Det=false;_m9Slot=null;}buildInv();syncUI();return;}// cursed gear stays on: keep the sheet open so its "Latest" line explains why
 if(a==="cmb"&&_m9Slot){markCombineEquip(_m9Slot);return;}}
function buildInv(){const SL=[["weapon","Weapon"],["head","Head"],["torso","Torso"],["arms","Arms"],["legs","Legs"],["feet","Feet"],["charm1","Charm 1"],["charm2","Charm 2"]];
 let h='<h1>INVENTORY &amp; EQUIPMENT</h1><div class="slots">';for(const[k,lab]of SL){const g=game.equip[k];const eqMark=(combineMark&&combineMark.src==="equip"&&combineMark.slot===k)?" mark":"";h+='<div class="slot'+eqMark+(g?' rb-'+rarClass(g):'')+'" data-slot="'+k+'"><div class="sl">'+lab+'</div>'+(g?('<span class="r-'+rarClass(g)+'">'+g.name+'</span> '+affixHTML(g)+'<br><span class="meta">'+gearStat(g)+((typeof COMPACT!=="undefined"&&COMPACT)?'':' &middot; click to remove &middot; shift-click to combine')+'</span>'):'<span class="meta">— empty —</span>')+'</div>';}
 h+='</div>'+((typeof COMPACT!=="undefined"&&COMPACT)?'<p class="dim m9-tip">Tap an item for its options. Tap a worn slot to remove it or combine it. Slots '+game.inv.length+'/'+invCap()+'</p>':'<p class="dim">arrows select &middot; [E] use/equip &middot; [T] throw &middot; [P] place trap &middot; [C] combine (opens the combine card; shift-click a worn slot to start from it) &middot; [F] feed a healing item to your companion &middot; [D] drop &middot; [X] examine &middot; click a worn slot to unequip &middot; [Esc] close &nbsp; Slots '+game.inv.length+'/'+invCap()+'</p>');
 h+='<div class="invgrid">';const cap=invCap();for(let i=0;i<cap;i++){const e=game.inv[i];if(e){const it=e.it;h+='<div class="cell k-'+it.kind+' rb-'+rarClass(it)+(i===invSel?" sel":"")+((combineMark&&combineMark.src==="inv"&&combineMark.e===e)?" mark":"")+'" data-inv="'+i+'"><canvas class="ic" width="32" height="32"></canvas>'+(it.throw?'<div class="thr" title="Throwable" aria-label="Throwable">&#8599;</div>':'')/* MOB-112 */+(e.qty>1?'<div class="q">'+e.qty+'</div>':'')+'</div>';}else h+='<div class="cell" data-inv="'+i+'"></div>';}
 h+='</div>';
 {const kr=(game.keyring||[]).slice().sort((a,b)=>(a.floor||0)-(b.floor||0));h+='<div class="keyring"><div class="sl">KEY RING'+(kr.length?'':' — empty')+'</div>';if(kr.length){h+='<div class="keys">';kr.forEach(k=>{const cur=k.floor===game.depth;h+='<span class="keytag'+(cur?' cur':'')+'" title="'+(k.desc||'').replace(/"/g,'&quot;')+'">🔑 '+(k.floor?('Fl '+k.floor):'Mystery')+(cur?' ✓':'')+'</span>';});h+='</div>';}else{h+='<span class="meta">No keys yet. Dads label them in Sharpie; you have nothing to label.</span>';}h+='</div>';}
 const sel=game.inv[invSel];const unid=sel&&["weapon","armor","charm"].includes(sel.it.kind)&&sel.it.idd===false;const consUnid=sel&&sel.it.kind==="consumable"&&!consKnown(sel.it);
 // Mouse-only action strip for the selected bag item — each button fires the SAME invAction() branch as its key (no duplicated logic). Examine studies unidentified gear (MOB-24) or logs the item's flavor.
 let _acts='';if(sel){const _it=sel.it;const _useLbl=["weapon","armor","charm"].includes(_it.kind)?"Equip":((typeof m133Is==="function"&&m133Is(_it))?"Tape It":"Use");/* MOB-133 */const _marked=combineMark&&combineMark.src==="inv"&&combineMark.e===sel;_acts='<div class="invacts" style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">'+'<button type="button" class="cf-btn" data-invact="e">'+_useLbl+'</button>'+((typeof allyCanTakeHeal==="function"&&allyCanTakeHeal(_it))?'<button type="button" class="cf-btn" data-invact="f" title="Give it to '+allyName()+'">Give to Companion</button>':'')/* MOB-84 */+(_it.throw?'<button type="button" class="cf-btn" data-invact="t">Throw</button>':'')+(_it.placeable?'<button type="button" class="cf-btn" data-invact="p">Place</button>':'')+'<button type="button" class="cf-btn" data-invact="c">'+(_marked?'Combine (marked)':'Combine')+'</button>'+'<button type="button" class="cf-btn" data-invact="d">Drop</button>'+'<button type="button" class="cf-btn" data-invact="x">Examine</button>'+'</div>';{const _o=(typeof m24Odds==="function")?m24Odds(_it):"";if(_o)_acts+='<div class="meta m24-odds" style="margin-top:6px">&#128269; '+_o+'</div>';}/* MOB-24 */
  /* MOB-40 S2: workshop hint */if(typeof craftPartners==="function"){const _pp=craftPartners(_it);if(_pp.length){const _nm=[];_pp.forEach(x=>{const n=itemDisplayName(x);if(!_nm.includes(n))_nm.push(n);});_acts+='<div class="meta craft-hint" style="margin-top:6px">&#9874; Might combine with: '+_nm.join(', ')+'</div>';}}}
 if(typeof COMPACT!=="undefined"&&COMPACT)h+=_m9Detail(sel,_acts,unid||consUnid);else h+='<div class="detail">'+(sel?('<span class="r-'+rarClass(sel.it)+'">'+itemDisplayName(sel.it)+'</span>'+((unid||consUnid)?' <span class="meta">(unidentified)</span>':'')+' <span class="meta">['+(itemSlotLabel(sel.it)||sel.it.kind)+']</span><br><span class="meta">'+itemMeta(sel.it)+'</span>'+_acts):'<span class="dim">Empty slot.</span>')+'</div>';
 oInv.innerHTML=h;_m9Pad();
 oInv.querySelectorAll('.invgrid .cell[data-inv]').forEach(cell=>{const e=game.inv[+cell.dataset.inv];if(!e)return;const cv=cell.querySelector('canvas.ic');if(!cv)return;const cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;const spr=itemIconSprite(e.it);const sc=spr.length===32?1:2;cx.clearRect(0,0,32,32);if(_uiSprImg(cx,spr,32,32))return;for(let y=0;y<spr.length;y++){const row=spr[y];for(let x=0;x<row.length;x++){const col=PAL[row[x]];if(!col)continue;cx.fillStyle=col;cx.fillRect(x*sc,y*sc,sc,sc);}}});}
function shortName(n){return n.length>22?n.slice(0,21)+"…":n;}
function buildDad(){let h='<h1>BOOK OF DADVICE</h1><p class="dim">Dadisms cost Patience ('+game.moxie+'/'+game.maxmoxie+'). '+kbTxt('arrows select &middot; [ENTER] cast &middot; [Esc] close','Tap Cast to use one.')+'</p>';const known=DADISMS.filter(d=>game.dadisms.includes(d.id)).map(d=>m126Dz((typeof m102Dz==="function")?m102Dz(d):d));/* MOB-102: shows the G-paw's real costs; MOB-126: double under Section 47 */if(!known.length)h+='<p class="dim">No Dadisms.</p>';known.forEach((d,i)=>{const can=game.moxie>=d.cost;h+='<div class="row'+(i===dadSel?" sel":"")+'" data-dad="'+i+'"><div><span class="nm" style="'+(can?"":"opacity:.5")+'">'+d.name+'</span><div class="meta">'+d.desc+'</div></div><div class="meta">'+d.cost+' Patience'+(can?' <button type="button" class="cf-btn" data-cast="'+i+'">Cast</button>':'')+'</div></div>';});oD.innerHTML=h;}
/* MOB-153: the vendor REPAIR list (equipped weapon and armor below condition 100). Desktop: list rows; phone: buttons above the BUY cards. */
function m153RepHtml(mob){if(typeof m153RepList!=="function"||!game||!game.equip)return "";const L=m153RepList();if(!L.length)return "";
 let h=(mob?'<h2 class="m153-h">REPAIRS</h2>':'<h1 style="margin-top:14px">REPAIRS</h1>')+'<p class="dim">"I know a guy." He is the guy. 1 moolah per missing point, more the deeper you go.</p>';
 if(mob)h+='<div class="m153-rep" style="display:flex;flex-direction:column;gap:6px;margin:4px 0 12px">'+L.map(function(r){return '<button type="button" class="cf-btn" data-m153rep="'+r.k+'">REPAIR '+esc(r.g.name)+' ('+m146Show(r.g)+'/100) &middot; '+r.price+'g</button>';}).join("")+'</div>';
 else L.forEach(function(r){h+='<div class="row" data-m153rep="'+r.k+'"><div><span class="nm r-'+rarClass(r.g)+'">'+itemNameSlot(r.g)+'</span><div class="meta">Condition '+m146Show(r.g)+'/100 &rarr; 100</div></div><div class="meta">'+r.price+'g</div></div>';});
 return h;}
/* MOB-129: the vendor's Auto-Ship row while Dad is enrolled. Desktop: a list row; phone: a button above the BUY cards. */
function m129ShopHtml(mob){if(!game||!game.m129||typeof M129_LINES==="undefined")return "";const S=game.m129,t=_m129Ln("shopTxt",{n:S.n|0,p:S.p|0});
 if(mob)return '<h2 class="m153-h">'+_m129Ln("shopTitle")+'</h2><p class="dim">'+esc(t)+'</p><div style="display:flex;flex-direction:column;gap:6px;margin:4px 0 12px"><button type="button" class="cf-btn" data-m129cancel="1">'+_m129Ln("shopBtn")+'</button></div>';
 return '<h1 style="margin-top:14px">'+_m129Ln("shopTitle")+'</h1><div class="row" data-m129cancel="1"><div><span class="nm">'+_m129Ln("shopBtn")+'</span><div class="meta">'+esc(t)+'</div></div><div class="meta">4 steps</div></div>';}
function buildShop(){if(_m14On()){_m53Cards();return;}const v=game.vendor.def;let h='<h1>'+v.name+'</h1><p class="dim">'+v.greet+'</p><p><b>'+game.gold+' moolah</b> &middot; '+kbTxt('click an item to buy &middot; [Esc] leave','tap an item to buy')+'</p>';v.stock.forEach((id,i)=>{const it=mkById(id);if(!it)return;const price=shopPrice(it);const qty=shopLeft(i,it);/* MOB-72 */h+='<div class="row'+(qty?'':' sold-out')+'" data-shop="'+i+'"'+(qty?'':' style="opacity:.5"')+'><div><span class="nm r-'+(it.rarity||"Common")+'">'+it.name+itemSlotSuffix(it)+'</span><div class="meta">'+itemMeta(it)+'</div></div><div class="meta">'+price+'g &middot; <span class="dim">'+(qty?'In stock: '+qty:'Sold out')+'</span></div></div>';});
 h+=m153RepHtml(false);/* MOB-153 */h+=m129ShopHtml(false);/* MOB-129 */
 h+='<h1 style="margin-top:14px">SELL ANYTHING</h1><p class="dim">"I\'ll take it off your hands." click an item to sell &middot; he buys everything</p>';
 if(!game.inv.length)h+='<p class="dim">Your pockets are empty. Nothing to sell.</p>';
 game.inv.forEach((e,i)=>{const it=e.it;const sp=sellPrice(it);h+='<div class="row" data-sell="'+i+'"><div><span class="nm r-'+rarClass(it)+'">'+itemNameSlot(it)+(e.qty>1?' &times;'+e.qty:'')+'</span><div class="meta">'+(isCursed(it)&&it.idd!==false/* MOB-53 */?'<span class="tag t-hinder">CURSED — hex-tax ('+sp+'g)</span>':itemMeta(it))+'</div></div><div class="meta l-gold">+'+sp+'g</div></div>';});
 oShop.innerHTML=h;}

/* MOB-53 (KBP 2026-11-13): phone shop as Codex-style comic cards (bc-card pieces, js/ui.js _m14Card), BUY and SELL tabs.
   Tap a card to flip it; the button on the back buys or sells. Unidentified gear shows as the bag shows it. Desktop keeps the list. */
var _m53Tab=0;
function _m53Pal(it){return it.kind==="weapon"?M14_PAL.weapon:it.kind==="armor"?M14_PAL.armor:it.kind==="charm"?M14_PAL.charm:it.kind==="consumable"?M14_PAL.cons:M14_PAL.recipe;}
function _m53Entry(it,o){const gear=["weapon","armor","charm"].includes(it.kind);const unid=gear&&it.idd===false;const cunk=!o.buy&&it.kind==="consumable"&&!consKnown(it);/* stock is named and shown in full, as the old list did; buying identifies it */const st=[],ln=[];
 if(gear){if(it.atk)st.push(['ATK',(it.kind==="weapon"?'':'+')+it.atk]);if(it.def)st.push(['DEF','+'+it.def]);if(it.per)st.push(['PER','+'+it.per]);if(it.wis)st.push(['WIS','+'+it.wis]);if(it.cap)st.push(['SLOTS','+'+it.cap]);
  if(unid)ln.push('??? unidentified');else{ln.push(it.rarity||'Common');if(it.kind==="weapon"){const r=it.reach||1;if(r>1)ln.push('Reach '+r);}const af=(it.affixes||[]).map(a=>(a.type==="help"?"Upgrade: ":a.type==="hinder"?"Learning Exp: ":"")+esc(a.name));if(af.length)ln.push(af.join(', '));if(isCursed(it))ln.push('<b style="color:#b0021b">CURSED</b> (hex-tax)');}}
 else if(it.kind==="consumable"){if(cunk)ln.push('??? unidentified');else{if(it.heal)st.push(['HP','+'+it.heal]);if(it.harm)st.push(['HP','-'+it.harm]);if(it.nourish)st.push(['FOOD',it.nourish]);if(it.hydrate)st.push(['DRINK',it.hydrate]);if(it.cures)ln.push('Cures: '+it.cures.join('/'));}if(it.throw)ln.push('throwable');}
 else{if(it.throw)ln.push('throwable');if(it.placeable)ln.push('placeable trap');}
 ln.push(o.note);const slot=itemSlotLabel(it);
 return {met:true,pal:_m53Pal(it),tag:o.tag,name:esc(o.buy?it.name:itemDisplayName(it))+(o.qty>1?' &times;'+o.qty:''),spr:(o.buy&&it.kind==="consumable"&&it.sprite)?it.sprite/* MOB-62: stock is named in full */:itemIconSprite(it),stats:st.slice(0,4),lines:ln,flav:(unid||cunk)?'':(it.desc||''),
  combo:'<button type="button" class="cf-btn m53-act'+(o.off?' m53-off':'')+'" '+o.attr+(o.off?' aria-disabled="true"':'')+'>'+o.btn+'</button>'+(slot?'<div class="bc-seen">Slot: '+slot+'</div>':'')};}
function _m53Cards(){const v=game.vendor.def;_m14Sprs=[];let h='<h1>'+v.name+'</h1><p class="dim">'+v.greet+'</p><p><b>'+game.gold+' moolah</b> &middot; tap a card to flip it, then tap the button on the back</p>';
 h+='<div class="cdx-tabs"><button type="button" class="cdx-tab'+(_m53Tab===0?' cdx-tab-sel':'')+'" data-m53tab="0">BUY</button><button type="button" class="cdx-tab'+(_m53Tab===1?' cdx-tab-sel':'')+'" data-m53tab="1">SELL ('+game.inv.length+')</button></div>';
 const list=[];
 if(_m53Tab===0){h+=m153RepHtml(true);/* MOB-153 */h+=m129ShopHtml(true);/* MOB-129 */v.stock.forEach((id,i)=>{const it=mkById(id);if(!it)return;const price=shopPrice(it);const qty=shopLeft(i,it);list.push(_m53Entry(it,{buy:true,tag:price+'g',note:qty?'In stock: '+qty:'Sold out',attr:'data-shop="'+i+'"',btn:qty?'BUY '+price+'g':'SOLD OUT',off:!qty}));});
  if(!list.length)h+='<p class="dim">The shelves are bare. He apologizes in a way that suggests it is your fault.</p>';}
 else{game.inv.forEach((e,i)=>{const it=e.it;const sp=sellPrice(it);list.push(_m53Entry(it,{tag:'+'+sp+'g',note:'He pays: '+sp+' moolah',attr:'data-sell="'+i+'"',btn:'SELL +'+sp+'g',qty:e.qty}));});
  if(!list.length)h+='<p class="dim">Your pockets are empty. Nothing to sell. Travel light, they said. You listened.</p>';}
 h+='<div class="bc-grid cdx-bc m53-grid">'+list.map(_m14Card).join('')+'</div>';
 if(_m53Tab===1&&list.length)h+='<p class="dim cx-hint">"I\'ll take it off your hands." He buys everything. Unidentified things are a mystery to him too, until the deal is done.</p>';
 oShop.innerHTML=h;
 oShop.querySelectorAll('canvas[data-cxspr]').forEach(cv=>{const spr=_m14Sprs[+cv.dataset.cxspr];if(!spr)return;const cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;cx.clearRect(0,0,cv.width,cv.height);if(_uiSprImg(cx,spr,cv.width,cv.height))return;const s=Math.floor(cv.width/spr.length);for(let y=0;y<spr.length;y++){const row=spr[y];for(let x=0;x<row.length;x++){const col=PAL[row[x]];if(!col)continue;cx.fillStyle=col;cx.fillRect(x*s,y*s,s,s);}}});}

/* ===== DAD'S COMPENDIUM (Codex) ===== */
const CODEX_TABS=["Weapons","Armor","Charms","Consumables","Creatures","Bosses","Recipes"];
/* MOB-14: on phones (compact layouts) every Codex tab is a grid of comic flip cards in the Bestiary look (.bc-* CSS;
   js/bestcards.js itself is not changed). Front: number, tag, picture, name banner. Tap flips to the back: stat boxes,
   details, description. Recipes: the result's name on the front, the combination on the back. Entries not yet met
   (MOB-07 rules) are dark "?" cards that do not flip. Desktop keeps the original Codex list. Nothing is saved. */
var _m14Sprs=[];
var M14_PAL={weapon:{top:'#2a1a10',bot:'#4a2c18',acc:'#d97a2b'},armor:{top:'#0a1a2e',bot:'#14304e',acc:'#5fa8e0'},charm:{top:'#1a0a2a',bot:'#341650',acc:'#b06fd0'},cons:{top:'#062a10',bot:'#0e4a1e',acc:'#9be88a'},recipe:{top:'#2a2008',bot:'#4a3810',acc:'#f4c430'},beast:{top:'#2a1a10',bot:'#4a2c18',acc:'#d97a2b'}};
function _m14On(){return typeof COMPACT!=="undefined"&&!!COMPACT;}
function _m14Stats(st){if(!st.length)return '';const n=Math.min(4,st.length);const wide=st.some(s=>String(s[0]).length>4);const cols=wide?Math.min(2,n):n;
 return '<div class="bc-stats" style="grid-template-columns:repeat('+cols+',1fr)">'+st.map(s=>'<div class="bc-st"><b>'+s[1]+'</b><span>'+s[0]+'</span></div>').join('')+'</div>';}
function _m14Card(e,i){const no='No. '+(i+1);
 if(!e.met)return '<div class="bc-card bc-und"><div class="bc-face bc-front"><div class="bc-mast"><span>'+no+'</span><span>'+(e.utag||'???')+'</span></div><div class="bc-art"><span class="bc-q">?</span><span class="bc-stamp">'+e.stamp+'</span></div><div class="bc-name">? ? ?</div></div></div>';
 const p=e.pal||M14_PAL.weapon;const k=_m14Sprs.length;_m14Sprs.push(e.spr||null);
 return '<div class="bc-card'+(e.boss?' bc-boss':'')+'" data-cx="'+i+'" style="--dc-top:'+p.top+';--dc-bot:'+p.bot+';--dc-acc:'+p.acc+'"><div class="bc-inner">'
  +'<div class="bc-face bc-front"><div class="bc-mast"><span>'+no+'</span><span class="bc-where">'+e.tag+'</span></div>'
   +'<div class="bc-art"><canvas class="bc-spr" width="64" height="64" data-cxspr="'+k+'"></canvas>'+(e.boss?'<div class="bc-burst"><span>BOSS!</span></div>':'')+'</div>'
   +'<div class="bc-name">'+e.name+'</div></div>'
  +'<div class="bc-face bc-back"><div class="bc-bhead">'+e.name+'</div><div class="bc-bbody">'
   +(e.combo||'')+_m14Stats(e.stats||[])
   +(e.lines&&e.lines.length?'<div class="bc-seen">'+e.lines.join(' &middot; ')+'</div>':'')
   +(e.flav?'<div class="bc-flav">'+e.flav+'</div>':'')+'</div></div>'
 +'</div></div>';}
function _m14ItemName(id){const f=x=>x.id===id;const it=(typeof CONSUMABLES!=="undefined"&&CONSUMABLES.find(f))||(typeof OBJECTS!=="undefined"&&OBJECTS.find(f))||WEAPONS.find(f)||ARMORS.find(f)||CHARMS.find(f);if(!it&&typeof craftName==="function")return craftName(id);/* MOB-40: crafted ingredients */return it?it.name:id;}
function _m14OutSpr(o){if(o.sprite)return o.sprite;const f=x=>x.id===o.id;const src=o.kind==="weapon"?WEAPONS:o.kind==="armor"?ARMORS:o.kind==="charm"?CHARMS:(typeof CONSUMABLES!=="undefined"?CONSUMABLES:[]);const it=src.find(f);
 if(it&&it.sprite)return it.sprite;return typeof lootSprite==="function"?lootSprite(o):null;}
function _m14Body(tab,gHas){_m14Sprs=[];let list=[],head='';
 const cnt=(arr,fn)=>arr.filter(fn).length;
 if(tab===0){head='Found: '+cnt(WEAPONS,w=>gHas("weapon",w.id))+' / '+WEAPONS.length+'. Retained across all runs, as in the Bestiary. The rest: somewhere out there, in a garage, they wait.';
  list=WEAPONS.map(w=>{if(!gHas("weapon",w.id))return {met:false,stamp:'NOT YET<br>FOUND',utag:'WEAPON'};
   const st=[['ATK',w.atk]];if(w.reach&&w.reach>1)st.push(['REACH',w.reach]);if(w.throw){st.push(['THROW',w.throw.dmg]);st.push(['TILES',(w.throw.range||8)]);}
   const rar=w.baseRarity||'Common';return {met:true,pal:M14_PAL.weapon,tag:'WEAPON',name:w.name,spr:w.sprite,stats:st,lines:[rar+(w.throw?' &middot; throwable':'')].concat(dtWeaponLine(w.id)?[dtWeaponLine(w.id)]:[]),flav:w.desc,boss:false};/* MOB-75 */});}
 else if(tab===1||tab===2){const arm=tab===1,arr=arm?ARMORS:CHARMS,kind=arm?"armor":"charm";
  head='Found: '+cnt(arr,x=>gHas(kind,x.id))+' / '+arr.length+'. Retained across all runs, as in the Bestiary. '+(arm?'The rest: possibly in the back of a closet. Possibly still in the box.':'The rest: rumored to exist. So is a clean junk drawer.');
  list=arr.map(a=>{if(!gHas(kind,a.id))return {met:false,stamp:'NOT YET<br>FOUND',utag:arm?'ARMOR':'CHARM'};
   const st=[];if(a.def)st.push(['DEF','+'+a.def]);if(a.atk)st.push(['ATK','+'+a.atk]);if(a.per)st.push(['PER','+'+a.per]);if(a.wis)st.push(['WIS','+'+a.wis]);if(a.cap)st.push(['SLOTS','+'+a.cap]);
   const where=arm?a.slot:a.wear;const ln=[(arm?'Slot: ':'Worn: ')+where];if(arm&&dtArmorLine(a.id))ln.push(dtArmorLine(a.id));/* MOB-75 */if(st.length>4)ln.push(st.slice(4).map(s=>s[0]+' '+s[1]).join(', '));
   return {met:true,pal:arm?M14_PAL.armor:M14_PAL.charm,tag:(arm?'ARMOR':'CHARM')+' &middot; '+String(where||'').toUpperCase(),name:a.name,spr:a.sprite||(typeof lootSprite==="function"?lootSprite(a):null),stats:st.slice(0,4),lines:ln,flav:a.desc};});}
 else if(tab===3){const kc=(typeof game!=="undefined"&&game&&game.knownConsumables)||[];
  head='Identified this run: '+cnt(CONSUMABLES,c=>kc.includes(c.id))+' / '+CONSUMABLES.length+'. Forgotten at the start of every run, like the grocery list. Consume one or read the manual. Nobody reads the manual.';
  list=CONSUMABLES.map(c=>{if(!kc.includes(c.id))return {met:false,stamp:'NOT YET<br>IDENTIFIED',utag:'CONSUMABLE'};
   const st=[];if(c.heal)st.push(['HP','+'+c.heal]);if(c.harm)st.push(['HP','-'+c.harm]);if(c.nourish)st.push(['NOURISH',c.nourish]);if(c.hydrate)st.push(['HYDRATE',c.hydrate]);if(c.moxie)st.push(['PATIENCE','+'+c.moxie]);
   const ln=[];if(c.cures)ln.push('Cures: '+c.cures.join('/'));if(c.causes)ln.push('Causes: '+c.causes);if(c.alcohol)ln.push('Alcohol');if(c.throw)ln.push('Throwable ('+c.throw.dmg+' dmg'+(dtThrowName(c)?', '+dtThrowName(c):'')+')');/* MOB-75 */if(!st.length&&!ln.length)ln.push('No effect');
   return {met:true,pal:M14_PAL.cons,tag:'CONSUMABLE',name:c.name,spr:c.sprite||(typeof lootSprite==="function"?lootSprite(c):null),stats:st,lines:ln,flav:c.desc};});}
 else if(tab===4||tab===5){const boss=tab===5,arr=boss?BOSSES:CREATURES;
  head='Logged: '+cnt(arr,c=>discovered[c.id])+' / '+arr.length+'. Retained across all runs, as in the Bestiary.';
  list=arr.map(c=>{const d=discovered[c.id];if(!d)return {met:false,stamp:'NOT YET<br>ENCOUNTERED',utag:boss?'BOSS':'???'};
   const cfg=(typeof _bcCfg==="function")?_bcCfg(c):M14_PAL.beast;
   return {met:true,boss:boss,pal:cfg,tag:boss?('FLOOR '+c.floor):(cfg.tag||esc(c.biome||'')),name:esc(c.name),spr:c.sprite,stats:[['HP',c.hp],['ATK',c.atk],['DEF',c.def],['XP',c.xp]],
    lines:['Seen <b>'+d.count+'&times;</b>','first on floor <b>'+d.firstFloor+'</b>'].concat(c.pack?['travels in packs']:[]).concat(boss?[]:dtCreatureLines(c.id)),/* MOB-75 */flav:esc(c.flavor||'')};});}
 else{const known=(typeof game!=="undefined"&&game&&game.knownRecipes)?game.knownRecipes:[];const R=(typeof RECIPES!=="undefined"&&RECIPES)||[];
  const shown=r=>known.includes(r.a+"+"+r.b)||(r.tier!==2&&(!!r.classes||!!r.lock));/* MOB-40 F3 */
  head='Known: '+cnt(R,shown)+' / '+R.length+'. The rest are hidden until you find a YallTube DIY Video. Recipes that build on something already crafted cannot even be attempted until you have seen their video.';
  list=R.map(r=>{if(!shown(r))return {met:false,stamp:'FIND A<br>YALLTUBE VIDEO',utag:'RECIPE'};
   const o=r.out,ln=[];const who=r.lock?CLASSES.find(c=>c.id===r.lock).name:r.classes?r.classes.map(id=>CLASSES.find(c=>c.id===id).name).join('/'):'';
   if(who)ln.push(who+' only');ln.push(o.kind==='mod'?'Adds a crafted mod':'Makes: '+(o.kind||'item'));/* MOB-161 */
   const st=[];if(o.atk)st.push(['ATK',o.atk]);if(o.def)st.push(['DEF','+'+o.def]);if(o.heal)st.push(['HP','+'+o.heal]);if(o.throw)st.push(['THROW',o.throw.dmg]);
   return {met:true,pal:M14_PAL.recipe,tag:who?'RECIPE &middot; '+who.toUpperCase():'RECIPE',name:o.name,spr:_m14OutSpr(o),
    combo:'<div class="cx-combo"><b>'+_m14ItemName(r.a)+'</b><i>+</i><b>'+_m14ItemName(r.b)+'</b><i>=</i><b class="cx-out">'+o.name+'</b></div>',stats:st.slice(0,4),lines:ln,flav:o.desc||r.desc};});}
 return '<p class="dim">'+head+'</p><p class="dim cx-hint">Tap a card to flip it.</p><div class="bc-grid cdx-bc">'+list.map(_m14Card).join('')+'</div>'+(tab===6?'<p class="dim cx-hint">Every project you finish is one more than the guy who never started. Keep building.</p>':'');}
function _m14Paint(host,draw){host.querySelectorAll('canvas[data-cxspr]').forEach(cv=>{const s=_m14Sprs[+cv.dataset.cxspr];if(s)draw(cv,s);});
 if(!host._cxWired){host._cxWired=true;host.addEventListener('click',ev=>{const card=ev.target.closest&&ev.target.closest('.bc-card[data-cx]');if(card&&host.contains(card))card.classList.toggle('flipped');});}}
function buildCodex(){
 /* ---- sprite renderer helper (works for 16x16 and 32x32) ---- */
 function renderSpr(cv,spr){
  if(!spr||!cv)return;
  const cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
  cx.clearRect(0,0,cv.width,cv.height);
  if(_uiSprImg(cx,spr,cv.width,cv.height))return;
  const s=Math.floor(cv.width/spr.length);
  for(let y=0;y<spr.length;y++){const row=spr[y];for(let x=0;x<row.length;x++){const col=PAL[row[x]];if(!col)continue;cx.fillStyle=col;cx.fillRect(x*s,y*s,s,s);}}
 }
 /* ---- tab header ---- */
 let h='<h1>THE DAD\'S COMPENDIUM</h1>';
 h+='<div class="cdx-tabs">';
 CODEX_TABS.forEach((t,i)=>h+='<button class="cdx-tab'+(i===codexTab?' cdx-tab-sel':'')+'" data-tab="'+i+'">['+((i+1))+'] '+t+'</button>');
 h+='</div><div class="cdx-body">';
 /* MOB-07: Weapons/Armor/Charms list only gear ever held (lifetime, like the Bestiary); the rest are "???" cards. Gear held right now is recorded first (covers runs saved before the record existed). */
 if(typeof game!=="undefined"&&game&&typeof noteGearSeen==="function"){(game.inv||[]).forEach(e=>noteGearSeen(e&&e.it));if(game.equip)Object.keys(game.equip).forEach(s=>noteGearSeen(game.equip[s]));}
 const _gs=(typeof loadCodexSeen==="function")?loadCodexSeen():{};
 const _gHas=(kind,id)=>!!_gs[kind+":"+id];
 const _gHead=(list,kind)=>'<p class="dim">Found: '+list.filter(x=>_gHas(kind,x.id)).length+' / '+list.length+'. Retained across all runs, as in the Bestiary.</p>';
 const _gUnk=(what,line)=>'<div class="cdx-card cdx-unk" style="opacity:.5"><canvas class="cdx-ic" width="64" height="64"></canvas><div class="cdx-nm">??? ? ?</div><div class="cdx-st">'+what+' not yet found</div><div class="cdx-ds">'+line+'</div></div>';
 /* ---- content per tab ---- */
 const _m14=_m14On();
 if(_m14){h+=_m14Body(codexTab,_gHas);}
 else if(codexTab===0){/* Weapons */
  h+=_gHead(WEAPONS,"weapon");
  h+='<div class="cdx-grid cdx-grid-item">';
  WEAPONS.forEach(w=>{
   if(!_gHas("weapon",w.id)){h+=_gUnk('Weapon','Somewhere out there, in a garage, it waits.');return;}
   const extra=[];
   if(w.reach&&w.reach>1)extra.push('Reach '+w.reach);
   if(w.throw)extra.push('Throw '+w.throw.dmg+' dmg / '+((w.throw.range||8))+' tiles');
   if(dtWeaponLine(w.id))extra.push(dtWeaponLine(w.id));/* MOB-75 */
   const rar=w.baseRarity||'Common';
   h+='<div class="cdx-card" data-wpn="'+w.id+'">'
    +'<canvas class="cdx-ic" width="64" height="64" data-spr-wpn="'+w.id+'"></canvas>'
    +'<div class="cdx-nm r-'+rar+'">'+w.name+'</div>'
    +'<div class="cdx-st">ATK '+w.atk+(extra.length?' &bull; '+extra.join(' &bull; '):'')+'</div>'
    +'<div class="cdx-ds">'+w.desc+'</div>'
    +'</div>';
  });
  h+='</div>';
 }else if(codexTab===1){/* Armor */
  h+=_gHead(ARMORS,"armor");
  h+='<div class="cdx-grid cdx-grid-item">';
  ARMORS.forEach(a=>{
   if(!_gHas("armor",a.id)){h+=_gUnk('Armor','Possibly in the back of a closet. Possibly still in the box.');return;}
   const stats=[]; if(a.def)stats.push('DEF +'+a.def); if(a.atk)stats.push('ATK +'+a.atk); if(a.per)stats.push('PER +'+a.per); if(a.wis)stats.push('WIS +'+a.wis); if(a.cap)stats.push('Slots +'+a.cap);
   h+='<div class="cdx-card">'
    +'<canvas class="cdx-ic" width="64" height="64" data-spr-item="'+a.id+'"></canvas>'
    +'<div class="cdx-nm">'+a.name+'</div>'
    +'<div class="cdx-st">['+a.slot+'] '+(stats.join(' &bull; ')||'—')+(dtArmorLine(a.id)?' &bull; '+dtArmorLine(a.id):'')+'</div>'/* MOB-75 */
    +'<div class="cdx-ds">'+a.desc+'</div>'
    +'</div>';
  });
  h+='</div>';
 }else if(codexTab===2){/* Charms */
  h+=_gHead(CHARMS,"charm");
  h+='<div class="cdx-grid cdx-grid-item">';
  CHARMS.forEach(c=>{
   if(!_gHas("charm",c.id)){h+=_gUnk('Charm','Rumored to exist. So is a clean junk drawer.');return;}
   const stats=[]; if(c.def)stats.push('DEF +'+c.def); if(c.atk)stats.push('ATK +'+c.atk); if(c.per)stats.push('PER +'+c.per); if(c.wis)stats.push('WIS +'+c.wis);
   h+='<div class="cdx-card">'
    +'<canvas class="cdx-ic" width="64" height="64" data-spr-item="'+c.id+'"></canvas>'
    +'<div class="cdx-nm">'+c.name+'</div>'
    +'<div class="cdx-st">['+c.wear+'] '+(stats.join(' &bull; ')||'—')+'</div>'
    +'<div class="cdx-ds">'+c.desc+'</div>'
    +'</div>';
  });
  h+='</div>';
 }else if(codexTab===3){/* Consumables */
  /* MOB-07: only consumables identified in this run are listed; the rest are "???" cards. */
  const _kc=(typeof game!=="undefined"&&game&&game.knownConsumables)||[];
  h+='<p class="dim">Identified this run: '+CONSUMABLES.filter(c=>_kc.includes(c.id)).length+' / '+CONSUMABLES.length+'. Forgotten at the start of every run, like the grocery list.</p>';
  h+='<div class="cdx-grid cdx-grid-item">';
  CONSUMABLES.forEach(c=>{
   if(!_kc.includes(c.id)){h+='<div class="cdx-card" style="opacity:.5"><canvas class="cdx-ic" width="64" height="64"></canvas><div class="cdx-nm">??? ? ?</div><div class="cdx-st">Not yet identified this run</div><div class="cdx-ds">Consume one or read the manual. Nobody reads the manual.</div></div>';return;}
   const eff=[];
   if(c.heal)eff.push('+'+c.heal+' HP');if(c.harm)eff.push('-'+c.harm+' HP');
   if(c.nourish)eff.push('Nourish '+c.nourish);
   if(c.hydrate)eff.push('Hydrate '+c.hydrate);
   if(c.moxie)eff.push('+'+c.moxie+' Patience');
   if(c.cures)eff.push('Cures: '+c.cures.join('/'));
   if(c.causes)eff.push('Causes: '+c.causes);
   if(c.alcohol)eff.push('Alcohol');
   if(c.throw)eff.push('Throwable ('+c.throw.dmg+' dmg'+(dtThrowName(c)?', '+dtThrowName(c):'')+')');/* MOB-75 */
   h+='<div class="cdx-card">'
    +'<canvas class="cdx-ic" width="64" height="64" data-spr-item="'+c.id+'"></canvas>'
    +'<div class="cdx-nm">'+c.name+'</div>'
    +'<div class="cdx-st">'+(eff.join(' &bull; ')||'No effect')+'</div>'
    +'<div class="cdx-ds">'+c.desc+'</div>'
    +'</div>';
  });
  h+='</div>';
 }else if(codexTab===4){/* Creatures */
  /* MOB-07: matches the Bestiary: only creatures you have ever encountered; the rest are "???" cards. */
  h+='<p class="dim">Logged: '+CREATURES.filter(c=>discovered[c.id]).length+' / '+CREATURES.length+'. Retained across all runs, as in the Bestiary.</p>';
  h+='<div class="beast-grid">';
  CREATURES.forEach(c=>{
   if(!discovered[c.id]){h+='<div class="bcard und"><canvas width="64" height="64"></canvas><div class="bn">??? ? ?</div><div class="bs">Not yet encountered</div><div class="bd">Venture deeper.</div></div>';return;}
   h+='<div class="bcard" data-cid="'+c.id+'">'
    +'<canvas width="64" height="64" data-spr-cr="'+c.id+'"></canvas>'
    +'<div class="bn">'+c.name+'</div>'
    +'<div class="bs">'+c.biome+' &bull; HP '+c.hp+' ATK '+c.atk+' DEF '+c.def+'</div>'
    +(dtCreatureLines(c.id).length?'<div class="bs dt-ln">'+dtCreatureLines(c.id).join(' &bull; ')+'</div>':'')/* MOB-75 */
    +'<div class="bd">'+c.flavor+'</div>'
    +'</div>';
  });
  h+='</div>';
 }else if(codexTab===5){/* Bosses */
  /* MOB-07: matches the Bestiary: only bosses you have ever encountered. */
  h+='<p class="dim">Logged: '+BOSSES.filter(b=>discovered[b.id]).length+' / '+BOSSES.length+'. Retained across all runs, as in the Bestiary.</p>';
  h+='<div class="beast-grid">';
  BOSSES.forEach(b=>{
   if(!discovered[b.id]){h+='<div class="bcard und"><canvas width="64" height="64"></canvas><div class="bn">??? ? ?</div><div class="bs">BOSS &bull; Not yet encountered</div><div class="bd">Venture deeper.</div></div>';return;}
   h+='<div class="bcard" data-bid="'+b.id+'">'
    +'<canvas width="64" height="64" data-spr-cr="'+b.id+'"></canvas>'
    +'<div class="bn r-Legendary">'+b.name+' <span class="r-Common">[BOSS &bull; Floor '+b.floor+']</span></div>'
    +'<div class="bs">HP '+b.hp+' ATK '+b.atk+' DEF '+b.def+'</div>'
    +'<div class="bd">'+b.flavor+'</div>'
    +'</div>';
  });
  h+='</div>';
 }else if(codexTab===6){/* Recipes */
  const known=typeof game!=="undefined"&&game&&game.knownRecipes?game.knownRecipes:[];
  h+='<div class="cdx-list">';
  if(!RECIPES||!RECIPES.length){h+='<p class="dim">No recipes defined.</p>';}
  else{RECIPES.forEach(r=>{
   const key=r.a+"+"+r.b;
   const isKnown=known.includes(key)||(r.tier!==2&&(r.classes||r.lock));/* MOB-40 F3 */
   // Basic recipes always shown; class-locked shown w/ class; YallTube recipes hidden until found
   const alwaysVisible=r.tier!==2&&!!(r.lock||r.classes);
   const needsVideo=!isKnown&&!alwaysVisible&&!r.lock&&!r.classes;
   const aName=(typeof CONSUMABLES!=="undefined"?CONSUMABLES.find(c=>c.id===r.a):null)||(typeof OBJECTS!=="undefined"?OBJECTS.find(o=>o.id===r.a):null);
   const bName=(typeof CONSUMABLES!=="undefined"?CONSUMABLES.find(c=>c.id===r.b):null)||(typeof OBJECTS!=="undefined"?OBJECTS.find(o=>o.id===r.b):null);
   const aLabel=aName?aName.name:_m14ItemName(r.a);const bLabel=bName?bName.name:_m14ItemName(r.b);
   if(needsVideo){h+='<div class="cdx-recipe locked"><span class="dim">??? + ??? → ???</span><div class="meta">Find a YallTube DIY Video to unlock.</div></div>';}
   else{h+='<div class="cdx-recipe">'
    +'<span class="r-'+(r.lock||r.classes?"Uncommon":"Common")+'">'+aLabel+' + '+bLabel+'</span>'
    +' → <span class="l-gold">'+r.out.name+'</span>'
    +(r.lock?' <span class="meta">['+CLASSES.find(c=>c.id===r.lock).name+' only]</span>':'')
    +(r.classes?' <span class="meta">['+r.classes.map(id=>CLASSES.find(c=>c.id===id).name).join('/')+'  only]</span>':'')
    +'<div class="meta">'+r.desc+'</div></div>';}
  });}
  h+='</div><p class="dim">Every project you finish is one more than the guy who never started. Keep building.</p>';
 }
 h+=_m14?'</div>':'</div><p class="dim" style="margin-top:8px">1-7 switch tab &bull; J or Esc close &bull; Scroll to browse</p>';
 oCodex.innerHTML=h;
 if(_m14)_m14Paint(oCodex,renderSpr);
 /* ---- render weapon sprites (32x32) ---- */
 oCodex.querySelectorAll('canvas[data-spr-wpn]').forEach(cv=>{
  const w=WEAPONS.find(x=>x.id===cv.dataset.sprWpn);
  if(w&&w.sprite)renderSpr(cv,w.sprite);
 });
 /* ---- render per-item sprites (armor / charm / consumable) ---- */
 oCodex.querySelectorAll('canvas[data-spr-item]').forEach(cv=>{
  const id=cv.dataset.sprItem;
  const it=ARMORS.find(x=>x.id===id)||CHARMS.find(x=>x.id===id)||CONSUMABLES.find(x=>x.id===id);
  const spr=(it&&it.sprite)?it.sprite:(it?lootSprite(it):null);
  if(spr)renderSpr(cv,spr);
 });
 /* ---- render creature / boss sprites (16x16 at 4x) ---- */
 oCodex.querySelectorAll('canvas[data-spr-cr]').forEach(cv=>{
  const c=CREATURES.concat(BOSSES).find(x=>x.id===cv.dataset.sprCr);
  if(c)renderSpr(cv,c.sprite);
 });
 /* ---- tab click ---- */
 oCodex.querySelectorAll('.cdx-tab').forEach(btn=>{btn.addEventListener('click',()=>{codexTab=+btn.dataset.tab;buildCodex();});});
}
function buildGraveyard(){const entries=loadGraveyard();let h='<h1>THE GRAVEYARD</h1><p class="dim">Every run recorded here. Every dad who tapped out &mdash; or, improbably, succeeded. '+(entries.length?entries.length+' runs on record.':'No runs yet. That changes immediately.')+'</p><p><button type="button" class="grave-btn" data-m138open="list">THE NEIGHBORS</button></p>';/* MOB-138 */
 if(!entries.length){oGrave.innerHTML=h+kbTxt('<p class="dim">[G] or [Esc] to return.</p>','');return;}
 h+='<div class="grave-list">';
 entries.forEach(function(e,i){const won=e.outcome==="win";h+='<div class="grave-entry'+(won?" grave-win":"")+'">'+'<div class="grave-hd"><span class="'+(won?"l-grn":"l-red")+'">'+(won?"&#9733; VICTORY":"&#8224; TAPPED OUT")+'</span> &nbsp;<b>'+esc(e.clsName||e.cls)+'</b> &middot; Floor '+esc(String(e.depth))+(won?" &middot; <span class=\"l-grn\">The Remote recovered</span>":"")+'</div>'+'<div class="grave-st">Kills '+e.kills+' &nbsp;&middot;&nbsp; Moolah '+e.moolah+' &nbsp;&middot;&nbsp; Turns '+e.turns+(e.cause?' &nbsp;&middot;&nbsp; <span style="color:#ff8a7a">'+esc(e.cause)+'</span>':'')+'<span class="dim"> &nbsp;&mdash; '+esc(e.date)+'</span></div>'+(won?'':'<button type="button" class="grave-btn" data-m138open="'+i+'">GRAVE CODE</button>')/* MOB-138 */+'</div>';});
 h+='</div><p class="dim" style="margin-top:8px">'+kbTxt('[G] or [Esc] to return &bull; ','')+'Stores last 20 runs</p>';
 oGrave.innerHTML=h;}
function buildBest(){if(typeof COMPACT!=="undefined"&&COMPACT&&typeof buildBestCards==="function"){buildBestCards(oB);return;}oB.classList.remove("bc-host");let h='<h1>DISCOVERED CREATURES</h1><p class="dim">Logged: '+Object.keys(discovered).length+' / '+(CREATURES.length+BOSSES.length)+'. Retained across all runs, deaths, victories.</p><div class="beast-grid">';for(const c of CREATURES.concat(BOSSES)){const d=discovered[c.id];const where=c.biome?c.biome:("BOSS &middot; Floor "+c.floor);if(d)h+='<div class="bcard"><canvas width="64" height="64" data-spr="'+c.id+'"></canvas><div class="bn">'+c.name+'</div><div class="bs">'+where+' &middot; seen '+d.count+'&times; &middot; first floor '+d.firstFloor+'</div><div class="bd">'+c.flavor+'</div></div>';else h+='<div class="bcard und"><canvas width="64" height="64"></canvas><div class="bn">??? ? ?</div><div class="bs">Not yet encountered</div><div class="bd">Venture deeper.</div></div>';}h+='</div>'+kbTxt('<p class="dim">Press B or Esc to return.</p>','');oB.innerHTML=h;oB.querySelectorAll('canvas[data-spr]').forEach(cv=>{const c=CREATURES.concat(BOSSES).find(x=>x.id===cv.dataset.spr);const cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;if(_uiSprImg(cx,c.sprite,cv.width,cv.height))return;const s=4;for(let y=0;y<c.sprite.length;y++){const row=c.sprite[y];for(let x=0;x<row.length;x++){const col=PAL[row[x]];if(!col)continue;cx.fillStyle=col;cx.fillRect(x*s,y*s,s,s);}}});}
function buildMap(){const cv=document.getElementById("mapcv");const cx=cv.getContext("2d");cx.imageSmoothingEnabled=false;const s=Math.max(4,Math.floor(Math.min(cv.width/MAP_W,cv.height/MAP_H)));cx.fillStyle="#06070b";cx.fillRect(0,0,cv.width,cv.height);
 for(let y=0;y<MAP_H;y++)for(let x=0;x<MAP_W;x++){if(!game.seen[y][x])continue;let c="#1b263b";if(game.floor.grid[y][x]===1)c="#2e3a59";else if(game.floor.grid[y][x]===2)c="#1a3a6b";const dr=doorAt(x,y);if(dr)c=dr.locked?"#9c2b2b":"#7a5230";cx.fillStyle=c;cx.fillRect(x*s,y*s,s,s);}
 if(game.seen[game.stairs.y][game.stairs.x]){cx.fillStyle="#f4c430";cx.fillRect(game.stairs.x*s,game.stairs.y*s,s,s);}
 if(game.vendor&&game.seen[game.vendor.y][game.vendor.x]){cx.fillStyle="#5fbf4f";cx.fillRect(game.vendor.x*s,game.vendor.y*s,s,s);}
 for(const e of game.enemies)if(game.vis[e.y][e.x]){cx.fillStyle="#e0453a";cx.fillRect(e.x*s,e.y*s,s,s);}
 if(game.healFountains)for(const fn of game.healFountains){if(game.seen[fn.y][fn.x]){cx.fillStyle=fn.charges>0?"#d44c4c":"#5a2020";cx.fillRect(fn.x*s,fn.y*s,s,s);}}
 cx.fillStyle="#7fb0e8";cx.fillRect(game.px*s,game.py*s,s,s);if(game.fountains)for(const fn of game.fountains){if(game.seen[fn.y][fn.x]){cx.fillStyle=fn.charges>0?"#37b0b0":"#1e4040";cx.fillRect(fn.x*s,fn.y*s,s,s);}}buildLedger();}
/* MOB-49: FLOOR LEDGER inside MAP: one row per floor of the current biome, only what Dad has seen there (game.ledger, see ledgerNote() in game.js). */
function buildLedger(){const el=document.getElementById("m49ledger");if(!el||!game)return;const L=game.ledger||{},d=game.depth,b0=Math.floor((d-1)/10),lo=b0*10+1,hi=Math.min(MAXDEPTH,lo+9);
 const chip=(c,t)=>'<span class="lg-chip"><i style="background:'+c+'"></i>'+t+'</span>';
 let h='<h2>FLOOR LEDGER &middot; '+esc(LEDGER_BIOMES[b0]||"Parts Unknown")+' (Floors '+lo+'&ndash;'+hi+')</h2><div class="lg-list">';
 for(let f=lo;f<=hi;f++){const e=L[f],here=f===d;let t=[];
  if(e){if(e.b)t.push(chip(e.b.x?"#5a5a5a":"#e0453a",(e.b.x?"Boss beaten: ":"Boss: ")+esc(e.b.n)));
   if(e.m)t.push(chip("#5fbf4f","Merchant: "+esc(e.m)));
   if(e.a)t.push(chip("#c890ff",(e.a.j?"Met (joined you): ":"Companion: ")+esc(e.a.n)));
   if(typeof e.w==="number")t.push(chip(e.w>0?"#37b0b0":"#1e4040","Water fountain"+(e.w>0?" ("+e.w+" sip"+(e.w===1?"":"s")+" left)":" (dry)")));
   if(typeof e.h==="number")t.push(chip(e.h>0?"#d44c4c":"#5a2020","Cooler of Restoration"+(e.h>0?" ("+e.h+" left)":" (empty)")));
   if(e.l)t.push(chip("#9c2b2b",e.l===2?"Locked door (opened)":"Locked door"));
   if(e.k)t.push(chip("#f4c430","Key spotted"));
   if(!t.length)t.push('<span class="dim">Nothing of note. Carpet. Regret.</span>');}
  else t.push('<span class="dim">?</span>');
  h+='<div class="lg-row'+(here?" lg-here":"")+'"><b class="lg-f">F'+f+'</b><span class="lg-it">'+t.join("")+(here?'<span class="lg-you">you are here</span>':'')+'</span></div>';}
 h+='</div><p class="dim lg-foot">Kept in Dad&rsquo;s own handwriting. Only what he has seen with his own eyes. You are doing better than the ledger suggests.</p>';el.innerHTML=h;}
/* ===== inventory actions ===== */
function invAction(k){const e=game.inv[invSel];const COLS=8;
 if(k==="ArrowUp"){invSel=Math.max(0,invSel-COLS);buildInv();}
 else if(k==="ArrowDown"){invSel=Math.min(game.inv.length-1,invSel+COLS);buildInv();}
 else if(k==="ArrowLeft"){invSel=Math.max(0,invSel-1);buildInv();}
 else if(k==="ArrowRight"){invSel=Math.min(game.inv.length-1,invSel+1);buildInv();}
 else if(k==="e"||k==="E"){if(!e)return;if(["weapon","armor","charm"].includes(e.it.kind)){equip(e);buildInv();syncUI();}else if(e.it.kind==="consumable"){useConsumable(e);if(ovInv){invSel=Math.min(invSel,Math.max(0,game.inv.length-1));buildInv();}syncUI();}else if(e.it.kind==="protip"){closeOverlays();useProtip(e);}else if(e.it.kind==="object"){useObject(e);if(ovInv)buildInv();syncUI();}else log(e.it.name+": "+e.it.desc,"dim");}
 else if(k==="f"||k==="F"){if(!e)return;if(typeof allyCanTakeHeal==="function"&&allyCanTakeHeal(e.it)){giveToAlly(e);if(ovInv){invSel=Math.min(invSel,Math.max(0,game.inv.length-1));buildInv();}syncUI();}else log(game.ally&&game.ally.following?"Your companion can only take healing items you have already identified.":"No companion to give it to.","dim");}/* MOB-84 */
 else if(k==="t"||k==="T"){if(e&&e.it.throw){startThrow(e);}else log("Not throwable.","dim");}
 else if(k==="c"||k==="C"){if(!e)return;combineMark=null;openCombineCard({src:"inv",e});/* MOB-41: the flash card replaces mark-two */}
 else if(k==="d"||k==="D"){if(e){dropItem(e);invSel=Math.max(0,Math.min(invSel,game.inv.length-1));buildInv();syncUI();}}
 else if(k==="p"||k==="P"){if(e&&e.it.placeable){startPlace(e);}else log("That item can't be placed. Craft a trap first.","dim");}
 else if(k==="x"||k==="X"){if(e){m24Examine(e);if(ovInv)buildInv();syncUI();}}/* MOB-24 */}
/* ===== input ===== */
document.addEventListener("keydown",(e)=>{const k=e.key;
 if(_barCfgOpen){if(k==="Escape")openBarCfg(false);e.preventDefault();return;}// MOB-06: the Customize bar sheet takes the keys while open
 if(_m8More&&k==="Escape"){setMoreOpen(false);e.preventDefault();return;}// M8: Esc closes the More drawer first
 if(pendingMenu&&pendingMenu.m74){/* MOB-74 question card: typing goes to the answer box; Y/N answer yes/no questions */if(e.target&&e.target.id==="m74in"){if(k==="Enter"){resolveMenu(0);e.preventDefault();}else if(k==="Escape"){resolveMenu(-1);e.preventDefault();}return;}
  if(pendingMenu.yn&&(k==="y"||k==="Y")){resolveMenu(pendingMenu.yn.y);e.preventDefault();return;}if(pendingMenu.yn&&(k==="n"||k==="N")){resolveMenu(pendingMenu.yn.n);e.preventDefault();return;}
  if(pendingMenu.typed&&k!=="Escape"){const _i=document.getElementById("m74in");if(_i&&_i.focus)_i.focus();return;}}
 if(pendingMenu){if(k==="Escape"||k==="n"||k==="N")resolveMenu(-1);else if(/^[1-9]$/.test(k))resolveMenu(parseInt(k,10)-1);e.preventDefault();return;}
 if(pendingConfirm){if(k==="y"||k==="Y"||k==="Enter")resolveConfirm(true);else if(k==="n"||k==="N"||k==="Escape")resolveConfirm(false);e.preventDefault();return;}
 if(aiming){if(["ArrowUp","w","W"].includes(k))doThrow(0,-1);else if(["ArrowDown","s","S"].includes(k))doThrow(0,1);else if(["ArrowLeft","a","A"].includes(k))doThrow(-1,0);else if(["ArrowRight","d","D"].includes(k))doThrow(1,0);else if(k==="7"||k==="Home")doThrow(-1,-1);else if(k==="9"||k==="PageUp")doThrow(1,-1);else if(k==="1"||k==="End")doThrow(-1,1);else if(k==="3"||k==="PageDown")doThrow(1,1);else if(k==="Escape"){aiming=false;throwRef=null;log("Throw cancelled.","dim");}e.preventDefault();return;}
 if(placing){if(["ArrowUp","w","W"].includes(k))placeTrap(0,-1);else if(["ArrowDown","s","S"].includes(k))placeTrap(0,1);else if(["ArrowLeft","a","A"].includes(k))placeTrap(-1,0);else if(["ArrowRight","d","D"].includes(k))placeTrap(1,0);else if(k==="Escape"){placing=false;placeRef=null;log("Placement cancelled.","dim");}e.preventDefault();return;}
 if(shopOpen){if(k==="Escape"){shopOpen=false;syncOverlays();}e.preventDefault();return;}
 if(k==="h"||k==="H"){ovInstr=!ovInstr;if(ovInstr){closeOverlays();ovInstr=true;buildInstr();}syncOverlays();e.preventDefault();return;}
 if(k==="b"||k==="B"){ovBest=!ovBest;if(ovBest){closeOverlays();ovBest=true;buildBest();}syncOverlays();e.preventDefault();return;}
 if(k==="g"||k==="G"){ovGrave=!ovGrave;if(ovGrave){closeOverlays();ovGrave=true;buildGraveyard();}syncOverlays();e.preventDefault();return;}
 if(k==="j"||k==="J"){ovCodex=!ovCodex;if(ovCodex){closeOverlays();ovCodex=true;buildCodex();}syncOverlays();e.preventDefault();return;}
 if(mode===State.PLAY&&(k==="m"||k==="M")){ovMap=!ovMap;if(ovMap){closeOverlays();ovMap=true;buildMap();if(typeof mugNote==="function")try{mugNote("map");}catch(_e){}/* MOB-110 */}syncOverlays();e.preventDefault();return;}
 if(mode===State.PLAY&&(k==="i"||k==="I")){ovInv=!ovInv;if(ovInv){closeOverlays();ovInv=true;invSel=Math.min(invSel,Math.max(0,game.inv.length-1));buildInv();}syncOverlays();e.preventDefault();return;}
 if(mode===State.PLAY&&(k==="k"||k==="K")){ovDad=!ovDad;if(ovDad){closeOverlays();ovDad=true;dadSel=0;buildDad();}syncOverlays();e.preventDefault();return;}
 if(mode===State.PLAY&&(k==="q"||k==="Q")){quitToMenu();e.preventDefault();return;}
 if(k==="l"||k==="L"){if(typeof musicToggle==="function"){const on=musicToggle();if(mode===State.PLAY)log(on?"Music on. Somewhere, a tiny orchestra resumes its vigil. [L] to toggle.":"Music off. The tiny orchestra packs up without complaint. [L] to toggle.","dim");}e.preventDefault();return;}/* MOB-78 */
 if(k==="u"||k==="U"){if(typeof sfxToggleMute==="function"){sfxToggleMute();if(typeof syncMuteBtn==="function")syncMuteBtn();if(mode===State.PLAY)log("Sound "+(SFX_MUTED?"muted":"unmuted")+". [U] to toggle.","dim");}e.preventDefault();return;}
 if(k==="Escape"){closeOverlays();if(inspectOn)toggleInspect();return;}
 if(ovInv){invAction(k);e.preventDefault();return;}
 if(ovDad){const kn=DADISMS.filter(d=>game.dadisms.includes(d.id));if(k==="ArrowUp"){dadSel=(dadSel+kn.length-1)%kn.length;buildDad();}else if(k==="ArrowDown"){dadSel=(dadSel+1)%kn.length;buildDad();}else if(k==="Enter"){if(kn[dadSel])castDadism(kn[dadSel].id);}e.preventDefault();return;}
 if(ovCodex){if(/^[1-7]$/.test(k)){codexTab=parseInt(k,10)-1;buildCodex();e.preventDefault();}return;}
 if(ovBest||ovInstr||ovMap)return;
 if(mode===State.PLAY&&(k==="x"||k==="X")){scanArea();e.preventDefault();return;}
 if(mode===State.PLAY&&(k==="p"||k==="P")){quickPlace();e.preventDefault();return;}
 if(mode===State.PLAY&&(k==="t"||k==="T")){quickThrow();e.preventDefault();return;}
 if(mode===State.PLAY&&(k==="o"||k==="O")){openStanceMenu();e.preventDefault();return;}/* MOB-28 */
 if(mode===State.PLAY&&(k==="n"||k==="N")){if(typeof m144Toggle==="function")m144Toggle();e.preventDefault();return;}/* MOB-144: SNEAK */
 if(mode===State.PLAY&&(k==="e"||k==="E")){if(typeof openSkills==="function")openSkills();e.preventDefault();return;}/* MOB-88 */
 if(inspectKb){if(k==="ArrowUp"||k==="w"||k==="W"){moveInspect(0,-1);}else if(k==="ArrowDown"||k==="s"||k==="S"){moveInspect(0,1);}else if(k==="ArrowLeft"||k==="a"||k==="A"){moveInspect(-1,0);}else if(k==="ArrowRight"||k==="d"||k==="D"){moveInspect(1,0);}e.preventDefault();return;}
 if(mode===State.TITLE){if(k==="Enter"){pendingDaily=false;mode=State.CLASS;syncUI();}else if((k==="c"||k==="C")&&hasSave()){if(!continueRun()){mode=State.CLASS;syncUI();}}else if((k==="d"||k==="D")&&!(typeof DAILY_TBD!=="undefined"&&DAILY_TBD)/* MOB-87 */){if(typeof doTitleAction==="function")doTitleAction("daily");e.preventDefault();/* MOB-137 */}else if(k==="g"||k==="G"){ovGrave=true;closeOverlays();ovGrave=true;buildGraveyard();syncOverlays();}else if((k==="s"||k==="S")&&typeof openSaveBackup==="function"){openSaveBackup();e.preventDefault();}else if((k==="q"||k==="Q")&&typeof openShare==="function"){openShare();e.preventDefault();}else if((k==="f"||k==="F")&&typeof openFeedback==="function"){openFeedback();e.preventDefault();}else if((k==="m"||k==="M")&&typeof openMugs==="function"){openMugs();e.preventDefault();}/* MOB-83 */return;}
 if(mode===State.CLASS){if((k==="ArrowLeft"||k==="ArrowRight")&&typeof dadSelectStep==="function"){dadSelectStep(k==="ArrowLeft"?-1:1);return;}if((k===" "||k==="f"||k==="F")&&typeof dadSelectActive==="function"&&dadSelectActive()){dadSelectFlip();return;}if(k==="ArrowUp"||k==="w"||k==="W"){classCursor=(classCursor+CLASSES.length-1)%CLASSES.length;syncUI();}else if(k==="ArrowDown"||k==="s"||k==="S"){classCursor=(classCursor+1)%CLASSES.length;syncUI();}else if(k==="["&&typeof SKIN_SWATCHES!=="undefined"){skinCursor=(skinCursor+SKIN_SWATCHES.length-1)%SKIN_SWATCHES.length;syncUI();}else if(k==="]"&&typeof SKIN_SWATCHES!=="undefined"){skinCursor=(skinCursor+1)%SKIN_SWATCHES.length;syncUI();}else if(k==="Enter"){openClassConfirm(CLASSES[classCursor]);}return;}
 if(mode===State.DIFF){if(k==="ArrowUp"||k==="w"||k==="W"){diffCursor=(diffCursor+DIFFICULTY_MODES.length-1)%DIFFICULTY_MODES.length;syncUI();}else if(k==="ArrowDown"||k==="s"||k==="S"){diffCursor=(diffCursor+1)%DIFFICULTY_MODES.length;syncUI();}else if(k==="Enter"){diffStart(diffCursor);}else if(k==="Escape"||k==="b"||k==="B"){mode=State.CLASS;syncUI();}return;}
 if(mode===State.PLAY){if(game)game.clickPath=[];clearMouseInspect();if(k==="ArrowUp"||k==="w"||k==="W"){tryMove(0,-1);e.preventDefault();}else if(k==="ArrowDown"||k==="s"||k==="S"){tryMove(0,1);e.preventDefault();}else if(k==="ArrowLeft"||k==="a"||k==="A"){tryMove(-1,0);e.preventDefault();}else if(k==="ArrowRight"||k==="d"||k==="D"){tryMove(1,0);e.preventDefault();}
 // Diagonal movement: numpad corners (7/9/1/3) or Home/End/PageUp/PageDown
 else if(k==="7"||k==="Home"){tryMove(-1,-1);e.preventDefault();}else if(k==="9"||k==="PageUp"){tryMove(1,-1);e.preventDefault();}else if(k==="1"||k==="End"){tryMove(-1,1);e.preventDefault();}else if(k==="3"||k==="PageDown"){tryMove(1,1);e.preventDefault();}else if(k===" "){tryMove(0,0);e.preventDefault();}
 // Zoom in/out: + or = zooms in, - zooms out
 else if(k==="+"||k==="="){doZoom(1);e.preventDefault();}else if(k==="-"||k==="_"){doZoom(-1);e.preventDefault();}return;}
 if(mode===State.DEAD||mode===State.WIN){if(k==="Enter"){mode=State.TITLE;messages=[];syncUI();}else if((k==="q"||k==="Q")&&typeof openShare==="function"){openShare();e.preventDefault();}else if((k==="f"||k==="F")&&typeof openFeedback==="function"){openFeedback();e.preventDefault();}else if(mode===State.WIN&&(k==="a"||k==="A")&&!game.ascentDone&&!game.ascent&&typeof startAscent==="function"){startAscent();}return;}
});

/* ===== mouse (shop buy + slot unequip) ===== */
oShop.addEventListener("click",(ev)=>{
 const _tb=ev.target.closest("[data-m53tab]");if(_tb){_m53Tab=+_tb.dataset.m53tab;buildShop();return;}/* MOB-53: cards flip first; the back's button buys or sells */
 const _cd=ev.target.closest(".bc-card[data-cx]");if(_cd){if(!_cd.classList.contains("flipped")){_cd.classList.add("m93t","flipped");return;}if(!ev.target.closest("[data-sell],[data-shop]")){_cd.classList.add("m93t");_cd.classList.remove("flipped");return;}if(ev.target.closest(".m53-off")){log("Sold out. He checks the back. He returns with nothing and a long story about his supplier.","dim");syncUI();return;}}
 const _m153r=ev.target.closest("[data-m153rep]");if(_m153r){m153AskRepair(_m153r.dataset.m153rep);return;}/* MOB-153: vendor repair */
 if(ev.target.closest("[data-m129cancel]")){m129AskCancel();return;}/* MOB-129: cancel Auto-Ship */
 const sellRow=ev.target.closest("[data-sell]");
 if(sellRow){const idx=+sellRow.dataset.sell;const e=game.inv[idx];if(!e)return;const sp=sellPrice(e.it);openConfirm("Sell "+itemNameSlot(e.it)+" for "+sp+" moolah?"+kbTxt(" ([Y] confirm / [N] cancel)",""),()=>sellItem(idx));return;}
 const buyRow=ev.target.closest("[data-shop]");if(!buyRow)return;
 const bidx=+buyRow.dataset.shop;const it=mkById(game.vendor.def.stock[bidx]);if(!it)return;const price=shopPrice(it);
 if(!shopLeft(bidx,it)){log("Sold out. He checks the back. He returns with nothing and a long story about his supplier.","dim");syncUI();return;}/* MOB-72 */
 openConfirm("Buy "+it.name+" for "+price+" moolah?"+kbTxt(" ([Y] confirm / [N] cancel)",""),()=>{if(!shopLeft(bidx,it)){syncUI();return;}if(game.gold<price){log("Not enough moolah. Need "+price+" moolah.","red");syncUI();return;}if(!addItem(it)){syncUI();return;}game.gold-=price;shopNoteSold(bidx);if(typeof mugNote==="function")try{mugNote("buy",{left:shopLeft(bidx,it),price:price});/* MOB-116 S17: price */}catch(_e){}/* MOB-110 */if(it.kind==="consumable")revealConsumable(it.id);log("Purchased: "+it.name+" for "+price+" moolah.","grn");if(it.shopLine)log(it.shopLine,"dim");/* MOB-127 */buildShop();syncUI();});
});
oInv.addEventListener("click",(ev)=>{const sl=ev.target.closest("[data-slot]");if(sl){const slot=sl.dataset.slot;if(typeof COMPACT!=="undefined"&&COMPACT){_m9Slot=game.equip[slot]?slot:null;_m9Det=!!_m9Slot;buildInv();return;}if(ev.shiftKey){markCombineEquip(slot);return;}unequip(slot);buildInv();syncUI();}});
function markCombineEquip(slot){if(!game.equip[slot]){log("Nothing worn there to combine.","dim");return;}combineMark=null;openCombineCard({src:"equip",slot});/* MOB-41 */}
/* M13: draw a sprite's PNG art (N21 pipeline) into a UI canvas when one is registered; false = caller draws the ASCII pixels as before */
function _uiSprImg(cx,spr,w,h){if(typeof hasSpriteImage!=="function"||typeof _sprCached!=="function"||!hasSpriteImage(spr))return false;let e=null;try{e=_sprCached(spr,null,null);}catch(err){e=null;}if(!e||!e.img)return false;cx.imageSmoothingEnabled=false;cx.drawImage(e.cv,0,0,w,h);return true;}

/* ===== M16 UI skin =====
   body.m16 turns on the CSS skin (pixel font, 9-slice frames, rarity borders); ?noskin leaves the pre-M16 look (m16On() in render.js).
   m16ClipHead() builds the biome title card shown at the top of each STORY_CLIPS card (game.js showBiomeClip); m16PaintStrips() paints its
   strip (two rows of that biome's wall/floor tile art, the Dad, and the biome's boss waiting at the far end) after openMenu() fills #cf-text.
   ASCII sprites are used when the tile art is not loaded (?ascii, or the sheets are still loading). */
const M16_BIOME_TC={"House":["#d97a2b","#1e130a"],"Lowe & Behold":["#f0a040","#17130c"],"Park":["#5fbf4f","#0c180a"],"Vastco":["#5fa8e0","#0b1420"],"Soccer Complex":["#7fd060","#0d1a0b"],"School":["#e0453a","#1c0d0c"],"Family Restaurant":["#f4c430","#1f180a"],"IDKEA":["#4f8fe0","#0c1222"],"Neighborhood":["#b06fd0","#170e1e"],"HOA":["#c8c8c8","#141518"]};
(function(){try{if(typeof document!=="undefined"&&document.body&&document.body.classList&&typeof m16On==="function"&&m16On())document.body.classList.add("m16");
 if(typeof document!=="undefined"&&document.body&&document.body.classList&&typeof m163On==="function"&&m163On())document.body.classList.add("m163");/* MOB-163: polished pop-ups; ?nopolish = old look */
 if(typeof document!=="undefined"&&document.fonts&&document.fonts.load&&typeof m16On==="function"&&m16On())document.fonts.load('16px "Silkscreen"').then(function(){if(typeof markDirty==="function")markDirty();},function(){});}catch(e){}})();
function m16ClipHead(bid,clip){if(typeof m16On!=="function"||!m16On()||!clip||!clip.title||!game)return null;
 const parts=String(clip.title).split(" &middot; "),fl=parts.length>1?parts[0]:"",nm=parts.length>1?parts.slice(1).join(" &middot; "):parts[0];
 const ch=Math.max(1,Math.min(10,Math.floor(((game.depth||1)-1)/10)+1)),c=M16_BIOME_TC[bid]||["#f4c430","#11131a"];
 return '<span class="m16-tc" style="--tca:'+c[0]+';--tcb:'+c[1]+'"><span class="m16-tch"><span>CHAPTER '+ch+'</span><span>'+fl+'</span></span><canvas class="m16-strip" width="320" height="64" data-m16d="'+((ch-1)*10+1)+'"></canvas><span class="m16-tct" style="display:block">'+nm+'</span></span>';}
function m16PaintStrips(root){try{if(!root||!root.querySelectorAll)return;root.querySelectorAll("canvas.m16-strip").forEach(function(cv){const d=+cv.dataset.m16d||1,cx=cv.getContext("2d");if(!cx)return;cx.imageSmoothingEnabled=false;cx.fillStyle="#06070b";cx.fillRect(0,0,320,64);
  const ts=(typeof _tileSet==="function")?_tileSet(d):null,bs=(typeof getBiomeSprites==="function")?getBiomeSprites(d):[SPR_FLOOR,SPR_WALL];
  const spr=function(s,x,y,map){if(!s||typeof _sprCached!=="function")return;const e=_sprCached(s,null,map||null);if(e&&e.cv)cx.drawImage(e.cv,0,0,e.w,e.h,x,y,32,32);};
  for(let i=0;i<10;i++){const h=(typeof _tileHash==="function")?_tileHash(i,0,d):i;
   if(ts){cx.drawImage(ts.wa[h%ts.wa.length],i*32,0,32,32);if(ts.eS)cx.drawImage(ts.eS,i*32,0,32,32);cx.drawImage(ts.fl[(h>>>8)%ts.fl.length],i*32,32,32,32);if(ts.sN)cx.drawImage(ts.sN,i*32,32,32,32);}
   else{spr(bs[1],i*32,0);spr(bs[0],i*32,32);}}
  const dad=(typeof dadSprite==="function")?dadSprite():null;spr(dad,32,32,(typeof skinColorMap==="function")?skinColorMap():null);
  const boss=(typeof BOSSES!=="undefined")?BOSSES.find(function(b){return b.floor===d+9;}):null;if(boss)spr(boss.sprite,256,32);
  const g=cx.createLinearGradient(0,0,0,64);g.addColorStop(0,"rgba(0,0,0,.35)");g.addColorStop(.5,"rgba(0,0,0,0)");cx.fillStyle=g;cx.fillRect(0,0,320,64);});}catch(e){}}
/* ===== MOB-08: target box (compact layouts only) =====
   Lists the enemies Dad can hit right now with his weapon: whatever stands on one of the 8 neighbouring tiles, plus
   reach-weapon targets further along a straight line. The rules mirror tryMove() exactly (walls, closed doors, the
   vendor, fountains and an enemy in between all block), so tapping the box attacks with the same step a swipe in that
   direction would make. Swipe the box left/right (or tap its arrows) to choose; tap it to attack. Visible enemies only;
   the family dog is never a target. The chosen enemy gets gold corner marks on the map (render.js _tgtDrawMark).
   Desktop never shows the box. Nothing here is saved. */
var _tgtSel=null,_tgtMark=null,_tgtKey="";
const TGT_DIRS=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
function tgtTargets(){if(!game||!game.floor||!game.enemies||!game.enemies.length)return[];const out=[];
 /* MOB-08 (2026-11-16, reach rule A): every visible enemy within weapon reach in any direction with a clear straight
    line (game.js inReach). Nearest first; ties clockwise from north. */
 for(const e of game.enemies){if(!inReach(e))continue;const ax=e.x-game.px,ay=e.y-game.py;
  out.push({e:e,dx:Math.sign(ax),dy:Math.sign(ay),r:reachDist(e),a:(Math.atan2(ax,-ay)+2*Math.PI)%(2*Math.PI)});}
 out.sort((p,q)=>p.r-q.r||p.a-q.a);
 return out;}
function _tgtBusy(){return !!(ovInv||ovDad||ovBest||ovInstr||ovMap||ovCodex||ovGrave||shopOpen||pendingConfirm||pendingMenu||aiming||placing);}
function _tgtSpr(cv,spr){if(!cv||!cv.getContext||!spr)return;const cx=cv.getContext("2d");if(!cx)return;cx.imageSmoothingEnabled=false;cx.clearRect(0,0,cv.width,cv.height);if(_uiSprImg(cx,spr,cv.width,cv.height))return;
 const s=Math.max(1,Math.floor(cv.width/spr.length));for(let y=0;y<spr.length;y++){const row=spr[y];for(let x=0;x<row.length;x++){const col=PAL[row[x]];if(!col)continue;cx.fillStyle=col;cx.fillRect(x*s,y*s,s,s);}}}
function syncTgtBox(){const b=document.getElementById("tgtbox");if(!b||!b.classList)return;
 const on=(typeof COMPACT!=="undefined"&&COMPACT)&&mode===State.PLAY&&!!game&&!_tgtBusy();
 const L=on?tgtTargets():[];const was=_tgtMark;
 if(!L.length){_tgtMark=null;b.classList.toggle("show",false);_tgtKey="";if(was&&typeof markDirty==="function")markDirty();return;}
 let i=L.findIndex(t=>t.e===_tgtSel);if(i<0){i=0;_tgtSel=L[0].e;}
 const e=L[i].e;_tgtMark=e;const known=showEnemyHP(e),hp=Math.max(0,e.hp),mx=e.maxhp||1;
 const key=[i,L.length,e.def.id,known?hp:"?",mx,e.isBoss?1:0].join("|");
 if(key!==_tgtKey){_tgtKey=key;const many=L.length>1;
  b.classList.toggle("tb-boss",!!e.isBoss);
  b.innerHTML='<div class="tb-h">'+(e.isBoss?'BOSS IN REACH':'IN REACH')+(many?' <span class="tb-n">'+(i+1)+'/'+L.length+'</span>':'')+'</div>'
   +'<div class="tb-row">'+(many?'<span class="tb-ar" data-tb="prev" aria-label="Previous target">&#8249;</span>':'')+'<canvas class="tb-spr" width="32" height="32"></canvas>'+(many?'<span class="tb-ar" data-tb="next" aria-label="Next target">&#8250;</span>':'')+'</div>'
   +'<div class="tb-nm">'+e.def.name+'</div>'
   +'<div class="tb-hp"><i style="width:'+(known?Math.round(100*hp/mx):100)+'%"'+(known?'':' class="tb-unk"')+'></i></div>'
   +'<div class="tb-hpt">HP '+(known?hp+'/'+mx:'?')+'</div>'
   +'<div class="tb-go">TAP TO ATTACK'+(many?' &middot; SWIPE TO CHOOSE':'')+'</div>';
  if(b.querySelector)_tgtSpr(b.querySelector(".tb-spr"),e.def.sprite);}
 b.classList.toggle("show",true);_tgtPlace(b,e,L);
 if(was!==e&&typeof markDirty==="function")markDirty();}
/* MOB-68: the box sits in the lower-right corner of the map, over 2-3 tiles. When that corner would cover the chosen
   target, Dad or another thing in view (enemy, item), it moves to the corner that covers least: lower-left (class
   tb-left), then upper-right (tb-top), then upper-left (both); weights: target or Dad 4, other target in reach 2,
   other visible enemy or item 1; a tie keeps the earlier corner, so it stays lower-right unless moving helps.
   Uses the camera rule of drawWorld (render.js) for the end-of-turn positions. Layout only; nothing is saved. */
function _tgtPlace(b,e,L){try{b.classList.remove("tb-left","tb-top");const cv=document.getElementById("screen");if(!cv||!cv.getBoundingClientRect||!b.getBoundingClientRect)return;
 const c=cv.getBoundingClientRect(),R=b.getBoundingClientRect();if(!c.width||!R.width)return;const sc=c.width/(VIEW_W*TILE),z=TILE*sc;
 const cx0=VIEW_W>MAP_W?-Math.floor((VIEW_W-MAP_W)/2):Math.max(0,Math.min(MAP_W-VIEW_W,game.px-Math.floor(VIEW_W/2)));
 const cy0=VIEW_H>MAP_H?-Math.floor((VIEW_H-MAP_H)/2):Math.max(0,Math.min(MAP_H-VIEW_H,game.py-Math.floor(VIEW_H/2)));
 const st=b.offsetParent,sr=st&&st.getBoundingClientRect?st.getBoundingClientRect():c,lx=sr.left+((st&&st.clientLeft)||0)+4,ty=sr.top+((st&&st.clientTop)||0)+4;
 const hit=(x0,y0,x,y)=>{const l=c.left+(x-cx0)*z,t=c.top+(y-cy0)*z;return Math.max(0,Math.min(l+z,x0+R.width)-Math.max(l,x0))*Math.max(0,Math.min(t+z,y0+R.height)-Math.max(t,y0))>z*z*0.25;};
 const V=(x,y)=>!!(game.vis&&game.vis[y]&&game.vis[y][x]),inR=new Set(L.map(t=>t.e));
 const score=(x0,y0)=>{let n=0;if(hit(x0,y0,e.x,e.y))n+=4;if(hit(x0,y0,game.px,game.py))n+=4;
  for(const o of game.enemies){if(o===e||!V(o.x,o.y))continue;if(hit(x0,y0,o.x,o.y))n+=inR.has(o)?2:1;}
  for(const l of (game.loot||[])){if(V(l.x,l.y)&&hit(x0,y0,l.x,l.y))n+=1;}return n;};
 let best=null,bs=score(R.left,R.top);if(!bs)return;
 for(const k of [[lx,R.top,"tb-left"],[R.left,ty,"tb-top"],[lx,ty,"tb-left tb-top"]]){if(k[0]>R.left||k[1]>R.top)continue;const n=score(k[0],k[1]);if(n<bs){bs=n;best=k[2];}}
 if(best)b.classList.add(...best.split(" "));}catch(err){}}
/* ===== MOB-52 (2026-11-20): tap a mod tag to read what it does (#m52afx) =====
   Any rolled-mod tag drawn by affixHTML() (BAG list and detail, worn slots and the worn-slot sheet, vendor buy/sell rows)
   carries data-afx="<id>". A capture-phase click opens this card instead of the row's own action (no buy, sell, select
   or unequip happens). The card: kind banner, name, the numbers in words, what it turns up on (AFFIXES[].fit via
   GEAR_TAG_WORDS), the existing desc and the flavor line. Unidentified gear shows "???" and has no tappable tags.
   Esc / Enter / Space / Close / a tap outside closes it; while open it takes the keys. Nothing is saved. */
var _m52Open=false;
var M52_KIND={help:"UPGRADE",hinder:"LEARNING EXPERIENCE",nothing:"NO EFFECT"};
var M52_STAT={atk:"Attack",def:"Defense",per:"Perception",wis:"Dadism power",cap:"Bag space"};
function _m52Def(id){return (typeof AFFIXES!=="undefined"&&AFFIXES.find(a=>a.id===id))||null;}
function _m52Numbers(a){const L=Object.entries(a.mods||{}).filter(([k,v])=>M52_STAT[k]&&v).map(([k,v])=>M52_STAT[k]+" "+(v>0?"+":"")+v);return L.length?L.join(", "):"Nothing. Nothing at all.";}
function _m52Where(a){if(a.crafted)return "Only from crafting: see the recipes in the Compendium.";/* MOB-161 */const need=a.fit||(a.req?[a.req]:null);if(!need)return "Anything: weapons, armor and charms.";
 const w=need.map(t=>(typeof GEAR_TAG_WORDS!=="undefined"&&GEAR_TAG_WORDS[t])||t);return w.join("; ").replace(/^./,c=>c.toUpperCase())+".";}
function openAffixCard(id){const s=document.getElementById("m52afx"),b=document.getElementById("m52body");const a=_m52Def(id);if(!s||!b||!a)return false;
 const kind=a.type||"nothing";
 b.innerHTML='<div class="m52-card m52-'+kind+'"><div class="m52-kind">'+(M52_KIND[kind]||"MOD")+'</div><div class="m52-name">'+esc(a.name)+'</div>'
  +'<div class="m52-row"><span class="m52-lab">DOES</span><span class="m52-val">'+esc(_m52Numbers(a))+'</span></div>'
  +'<div class="m52-row"><span class="m52-lab">TURNS UP ON</span><span class="m52-val">'+esc(_m52Where(a))+'</span></div>'
  +(a.desc?'<p class="m52-desc">'+esc(a.desc)+'</p>':'')
  +(a.flavor?'<p class="m52-flav">&ldquo;'+esc(a.flavor)+'&rdquo;</p>':'')+'</div>'
  +'<div class="m52-acts"><button type="button" class="m52-btn" data-m52="close">Got it</button></div>';
 _m52Open=true;s.classList.add("show");try{const c=s.querySelector('[data-m52="close"]');if(c)c.focus({preventScroll:true});}catch(e){}
 if(typeof markDirty==="function")markDirty();return true;}
function closeAffixCard(){const s=document.getElementById("m52afx");_m52Open=false;if(!s)return;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}if(typeof markDirty==="function")markDirty();}
if(typeof document!=="undefined"&&document.addEventListener){
 document.addEventListener("click",ev=>{const t=ev.target;if(!t||!t.closest)return;
  const s=document.getElementById("m52afx");if(s&&s.contains(t)){if(t===s||t.closest('[data-m52="close"]')){ev.stopPropagation();closeAffixCard();}return;}
  const tag=t.closest(".afx-tap");if(!tag)return;ev.stopPropagation();ev.preventDefault();openAffixCard(tag.dataset.afx);},true);
 document.addEventListener("keydown",ev=>{if(!_m52Open)return;const k=ev.key;if(k==="Tab")return;
  if(k==="Escape"||k==="Enter"||k===" ")closeAffixCard();ev.stopImmediatePropagation();ev.preventDefault();},true);}
/* ===== MOB-41 (2026-11-19): COMBINE flash card (#m41cmb) =====
   COMBINE (bag button, worn-slot button, [C] key, shift-click a worn slot) opens a card laid out like a multiplication
   flash card: the starting item on top, "x" and an empty box below, a rule, then the result line. Tapping the box lists
   only items that might combine with the top item (craftPartners(), MOB-40; tier 2 partners only after their video;
   Sticky Notes for unidentified things). The result line shows a known recipe's result, or "???" for anything not yet
   learned (a pair that makes nothing also shows "???": MOB-40 S3 keeps those unrecorded for the player).
   CONFIRM calls tryCraft(), so every crafting rule (curses, class locks, full bag, MOB-57) is unchanged.
   MOB-41 follow-up (2026-11-22, KBP + field report 11/22): after CONFIRM the card stays up as a result pop-up that shows
   the outcome and the log lines of that attempt (no need to close the bag to read the log). The big X appears ONLY here,
   when the attempt failed; before CONFIRM an unlearned or dud pair still shows "???". */
var _m41={open:false,top:null,pick:null,list:false,res:null};
function _m41Ref(it){if(!it)return null;for(const e of game.inv)if(e.it===it)return{src:"inv",e};for(const k in game.equip)if(game.equip[k]===it)return{src:"equip",slot:k};return null;}
function _m41Unid(it){return !!it&&((["weapon","armor","charm"].includes(it.kind)&&it.idd===false)||(it.kind==="consumable"&&!consKnown(it)));}
function combinePartners(top){const it=refItem(top);if(!it)return[];let L=[];
 if(it.identifySingle){for(const e of game.inv)if(!e.it.identifySingle&&_m41Unid(e.it))L.push(e.it);for(const k in game.equip){const g=game.equip[k];if(g&&_m41Unid(g))L.push(g);}}
 else if(it.upgradeKit&&typeof m97Targets==="function"){for(const t of m97Targets(it))if((t.g.up||0)<M97_MAX)L.push(t.g);}/* MOB-97 */
 else{L=(typeof craftPartners==="function"?craftPartners(it):[]).slice();if(_m41Unid(it))for(const e of game.inv)if(e.it.identifySingle)L.push(e.it);if(typeof m97Fits==="function"&&(it.up||0)<M97_MAX)for(const e of game.inv)if(m97Fits(e.it,it))L.push(e.it);/* MOB-97 */}
 const out=[];for(const x of L){if(x===it||out.some(p=>p.it===x))continue;const r=_m41Ref(x);if(!r)continue;if(r.src==="equip"&&isCursed(x))continue;out.push({it:x,ref:r});}return out;}
/* {known:true,name} for a result the player already knows, else {known:false} ("???"). */
function combineResult(top,pick){const a=refItem(top),b=refItem(pick);if(!a||!b)return null;
 if(a.identifySingle||b.identifySingle){const t=a.identifySingle?b:a;return{known:true,name:"The truth about the "+itemDisplayName(t)};}
 if(a.upgradeKit||b.upgradeKit){const k=a.upgradeKit?a:b,t=k===a?b:a;return{known:true,name:(t.baseName||t.name)+" +"+((t.up||0)+1)+" (+"+(k.upgradeKit.amt||1)+" "+m97Stat(k,t).toUpperCase()+")"};}/* MOB-97 */
 if(typeof m161Twin==="function"&&m161Twin(a,b))return{known:true,name:(a.name||"")+" (two merged into one, condition 100)"};/* MOB-161 */
 const x=craftId(a),y=craftId(b);const rec=RECIPES.find(r=>(r.a===x&&r.b===y)||(r.a===y&&r.b===x));
 if(rec&&craftKnown(rec)){let who="";if(rec.lock&&game.cls.id!==rec.lock){const c=CLASSES.find(c=>c.id===rec.lock);who=" (only "+(c?c.name:"one Dad")+" can make it)";}else if(rec.classes&&!rec.classes.includes(game.cls.id))who=" (only the handy sorts can rig it)";return{known:true,name:rec.out.name,who,out:rec.out};}
 return{known:false};}
function _m41Icon(cv,it){try{if(!cv||!it)return;const cx=cv.getContext("2d");cx.imageSmoothingEnabled=false;cx.clearRect(0,0,32,32);const spr=itemIconSprite(it);if(!spr)return;if(_uiSprImg(cx,spr,32,32))return;const sc=spr.length===32?1:2;for(let y=0;y<spr.length;y++){const row=spr[y];for(let x=0;x<row.length;x++){const col=PAL[row[x]];if(!col)continue;cx.fillStyle=col;cx.fillRect(x*sc,y*sc,sc,sc);}}}catch(err){}}
const M41_NOTES=["Index card, Dad's handwriting: “Measure twice. Combine once. Apologize to the garage after.”",
 "Crayon, back of a flash card: “You are good at fixing stuff. Most of the time. We still like the wobbly shelf.” — the kids",
 "Pencil, very small: “Show your work.” — Mrs. Kowalski, fourth grade math, still watching"];
function _m41Render(){const s=document.getElementById("m41cmb");if(!s)return;const b=document.getElementById("m41body");if(!b)return;
 if(_m41.res){_m41RenderResult(b);return;}
 const top=refItem(_m41.top);if(!top){closeCombineCard();return;}
 if(_m41.pick&&!refItem(_m41.pick))_m41.pick=null;
 const P=combinePartners(_m41.top);const pk=_m41.pick?refItem(_m41.pick):null;const res=pk?combineResult(_m41.top,_m41.pick):null;
 const nm=it=>esc(itemDisplayName(it));const worn=r=>r&&r.src==="equip"?' <span class="m41-w">(worn)</span>':'';
 let h='<div class="m41-card"><div class="m41-line m41-topline"><canvas class="m41-ic" data-ic="top" width="32" height="32"></canvas><span class="m41-nm">'+nm(top)+'</span>'+worn(_m41.top)+'</div>'
  +'<div class="m41-line m41-opline"><span class="m41-op" aria-hidden="true">&times;</span><button type="button" class="m41-box'+(pk?' full':'')+(_m41.list?' open':'')+'" data-m41="box" aria-expanded="'+(_m41.list?'true':'false')+'">'
  +(pk?'<canvas class="m41-ic" data-ic="pick" width="32" height="32"></canvas><span class="m41-nm">'+nm(pk)+'</span>'+worn(_m41.pick):'<span class="m41-empty">'+(P.length?'tap to pick a partner':'nothing to pair it with')+'</span>')+'</button></div>'
  +'<div class="m41-rule"></div><div class="m41-line m41-res">'
  +(!pk?'<span class="m41-q dim">&nbsp;</span>':(res&&res.known?'<span class="m41-out">'+esc(res.name)+'</span>'+(res.who?'<span class="m41-who">'+esc(res.who)+'</span>':''):'<span class="m41-q">???</span>'))+'</div></div>';
 if(_m41.list){h+='<div class="m41-list" role="listbox">';if(!P.length)h+='<p class="dim">Nothing you are carrying or wearing looks like it would combine with this. He checks his pockets twice anyway.</p>';
  P.forEach((p,i)=>{h+='<button type="button" class="m41-opt'+(pk===p.it?' sel':'')+'" data-m41p="'+i+'" role="option"><canvas class="m41-ic" data-ic="o'+i+'" width="32" height="32"></canvas><span class="r-'+rarClass(p.it)+'">'+nm(p.it)+'</span>'+worn(p.ref)+(i<9&&!(typeof COMPACT!=="undefined"&&COMPACT)?' <span class="key dim">['+(i+1)+']</span>':'')+'</button>';});h+='</div>';}
 h+='<div class="m41-acts"><button type="button" class="m41-btn m41-pri" data-m41="ok"'+(pk?'':' disabled')+'>CONFIRM COMBINE</button><button type="button" class="m41-btn" data-m41="close">Cancel</button></div>'
  +(typeof COMPACT!=="undefined"&&COMPACT?'':'<p class="dim m41-keys">[Enter] or [Space] open the box &middot; [1]-[9] pick &middot; [Enter] confirm once picked &middot; [Esc] cancel</p>')
  +'<p class="m41-note">'+esc(M41_NOTES[(game.turn||0)%M41_NOTES.length])+'</p>';
 b.innerHTML=h;
 _m41Icon(b.querySelector('[data-ic="top"]'),top);if(pk)_m41Icon(b.querySelector('[data-ic="pick"]'),pk);if(_m41.list)P.forEach((p,i)=>_m41Icon(b.querySelector('[data-ic="o'+i+'"]'),p.it));}
function openCombineCard(ref){const s=document.getElementById("m41cmb");const it=refItem(ref);if(!s||!it)return;
 if(typeof combinePartners==="function"&&!_m41Bound)_m41Bind(s);
 _m41.open=true;_m41.top=ref;_m41.pick=null;_m41.list=false;_m41Render();s.classList.add("show");
 try{const bx=s.querySelector('[data-m41="box"]');if(bx)bx.focus({preventScroll:true});}catch(e){}}
function closeCombineCard(){const s=document.getElementById("m41cmb");_m41.open=false;_m41.top=_m41.pick=null;_m41.list=false;_m41.res=null;if(!s)return;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}if(typeof markDirty==="function")markDirty();}
function _m41Pick(i){const P=combinePartners(_m41.top);if(!P[i])return;_m41.pick=P[i].ref;_m41.list=false;_m41Render();try{const ok=document.querySelector('#m41cmb [data-m41="ok"]');if(ok)ok.focus({preventScroll:true});}catch(e){}}
function _m41Confirm(){if(!_m41.open||_m41.res||!_m41.top||!_m41.pick)return;const a=_m41.top,b=_m41.pick;const iA=refItem(a),iB=refItem(b);if(!iA||!iB)return;
 const res={aIt:iA,bIt:iB,aName:itemDisplayName(iA),bName:itemDisplayName(iB),ok:false,made:null,name:"",lines:[]};
 const before=messages.slice();tryCraft(a,b);combineMark=null;
 res.lines=messages.filter(m=>!before.includes(m));
 const cr=res.lines.find(m=>/^CRAFTED: /.test(m.t)),idl=res.lines.find(m=>/^You stick the note/.test(m.t));
 if(cr){res.ok=true;res.name=cr.t.replace(/^CRAFTED: /,"").replace(/!$/,"");const all=game.inv.map(e=>e.it).concat(Object.values(game.equip||{}));res.made=all.filter(x=>x&&x.crafted&&x.name===res.name).pop()||null;if(!res.made&&typeof _m161Last!=="undefined"&&_m161Last)res.made=_m161Last;/* MOB-161 */}
 else if(idl){res.ok=true;res.name="Identified";}
 else{const up=res.lines.find(m=>/^UPGRADED: /.test(m.t));if(up){res.ok=true;res.name=up.t.replace(/^UPGRADED: /,"").replace(/!$/,"");res.made=(iA.upgradeKit?iB:iA);}}/* MOB-97 */
 if(!res.lines.length)res.lines=[{t:"Nothing happens. Not even a noise. Somehow that is worse.",c:"dim"}];
 invSel=Math.min(invSel,Math.max(0,game.inv.length-1));if(typeof _m9Det!=="undefined"){_m9Det=false;_m9Slot=null;}if(typeof ovInv!=="undefined"&&ovInv)buildInv();syncUI();
 const s=document.getElementById("m41cmb");if(!s){closeCombineCard();return;}
 _m41.res=res;_m41.list=false;_m41.open=true;_m41Render();s.classList.add("show");
 try{const ok=s.querySelector('[data-m41="done"]');if(ok){ok.focus({preventScroll:true});ok.scrollIntoView({block:"nearest"});}}catch(e){}}
/* MOB-41 follow-up: the result pop-up (same flash card, answered). Failed attempt = big X; success = what was made. */
function _m41RenderResult(b){const r=_m41.res;
 let h='<div class="m41-card m41-done'+(r.ok?' m41-win':' m41-fail')+'"><div class="m41-line m41-topline"><canvas class="m41-ic" data-ic="ra" width="32" height="32"></canvas><span class="m41-nm">'+esc(r.aName)+'</span></div>'
  +'<div class="m41-line m41-opline"><span class="m41-op" aria-hidden="true">&times;</span><div class="m41-box full"><canvas class="m41-ic" data-ic="rb" width="32" height="32"></canvas><span class="m41-nm">'+esc(r.bName)+'</span></div></div>'
  +'<div class="m41-rule"></div><div class="m41-line m41-res" role="status">'
  +(r.ok?((r.made?'<canvas class="m41-ic" data-ic="rm" width="32" height="32"></canvas>':'')+'<span class="m41-out">'+esc(r.name)+'</span>')
       :'<span class="m41-bigx" role="img" aria-label="Did not combine">&#10005;</span>')+'</div></div>'
  +'<div class="m41-log">'+r.lines.map(m=>'<div class="l-'+m.c+'">'+m.t+'</div>').join("")+'</div>'
  +'<div class="m41-acts"><button type="button" class="m41-btn m41-pri" data-m41="done">OK</button></div>'
  +(typeof COMPACT!=="undefined"&&COMPACT?'':'<p class="dim m41-keys">[Enter] or [Esc] close</p>');
 b.innerHTML=h;_m41Icon(b.querySelector('[data-ic="ra"]'),r.aIt);_m41Icon(b.querySelector('[data-ic="rb"]'),r.bIt);if(r.made)_m41Icon(b.querySelector('[data-ic="rm"]'),r.made);}
var _m41Bound=false;
function _m41Bind(s){_m41Bound=true;
 s.addEventListener("click",ev=>{if(ev.target===s){closeCombineCard();return;}
  const o=ev.target.closest("[data-m41p]");if(o){_m41Pick(+o.dataset.m41p);return;}
  const b=ev.target.closest("[data-m41]");if(!b)return;const a=b.dataset.m41;
  if(a==="close"||a==="done")closeCombineCard();else if(_m41.res)return;else if(a==="box"){_m41.list=!_m41.list;_m41Render();}else if(a==="ok")_m41Confirm();});}
/* While the card is open it takes the keys (game keys must not move Dad behind it). */
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("keydown",ev=>{if(!_m41.open)return;const k=ev.key;
 if(_m41.res){if(k==="Escape"||k==="Enter"||k===" ")closeCombineCard();if(k!=="Tab"){ev.stopImmediatePropagation();ev.preventDefault();}return;}
 if(k==="Escape"){if(_m41.list){_m41.list=false;_m41Render();}else closeCombineCard();}
 else if(/^[1-9]$/.test(k)){if(!_m41.list){_m41.list=true;_m41Render();}else _m41Pick(parseInt(k,10)-1);}
 else if(k==="Enter"||k===" "){const t=ev.target;if(t&&t.closest&&t.closest("#m41cmb button")){ev.stopImmediatePropagation();/* the focused button clicks itself (default action kept) */return;}if(_m41.pick)_m41Confirm();else{_m41.list=!_m41.list;_m41Render();}}
 else if(k==="Tab")return;
 ev.stopImmediatePropagation();ev.preventDefault();},true);
function tgtCycle(n){const L=tgtTargets();if(L.length<2){syncTgtBox();return;}let i=L.findIndex(t=>t.e===_tgtSel);if(i<0)i=0;_tgtSel=L[((i+n)%L.length+L.length)%L.length].e;syncTgtBox();}
function tgtAttack(){if(mode!==State.PLAY||!game||_tgtBusy())return;const L=tgtTargets();const t=L.find(x=>x.e===_tgtSel)||L[0];if(!t){syncTgtBox();return;}_tgtSel=t.e;
 if(typeof scanPick!=="undefined"&&scanPick&&typeof setScanPick==="function")setScanPick(false);
 game.clickPath=[];game.clickDoor=null;clearMouseInspect();reachStrike(t.e);syncUI();}
/* MOB-45 (KBP 2026-11-11; draft approved 2026-11-24, plus a closing card): a quirky first-run tutorial on floor 1.
   Coach cards (#m45tut, built here; CSS in the HTML) show once each, the first time their trigger happens on floor 1,
   sit above the bottom of the map, never block movement, and close with one tap (OK) or "Skip the manual" (all, for good).
   Lifetime key sda_tut_v1 = {v:1,seen:[ids],done:bool}; done is set when the closing card (t9) is dismissed or the manual
   is skipped. Leaving floor 1 before the end shows t9 on arrival below. No DOM (harness) = no tutorial. Replay: The Dad Manual.
   MOB-104 (KBP 2026-12-01): the manual now runs on floor 1 of EVERY fresh run (a new run, not a Continue); done/seen are per run
   (still mirrored to sda_tut_v1). Cards that ask for something (M104_WIN) start a watch when they first show; if the asked-for
   thing is not done within the window (turns), a scolding card replaces it (3 levels, no OK button: it stays until Dad does it or
   skips the whole manual); after the 3rd, Dad is put back where the card first appeared, with a "Do Over" card (Fine), and the
   reminders start again at 1. Skip gets a parting card. Voice: a gloomy, put-upon manual.
   MOB-104 follow-up (KBP 2026-12-01): no card has an OK button any more; each closes only when Dad does what it asks (t2 Walking:
   a tap-to-walk path, noted from input.js) or it can no longer be done, or with Skip. Only the closing card (t9) has Fine. */
var M45_KEY="sda_tut_v1";
var _m45={st:null,g:null,base:null,fired:{},cur:null,scan:false,el:null,n:{},w:[],rc:null,part:null,painted:null,replay:false,invWas:false,lastH:0,lastY:0,wd:{}};
var M45_STEPS=[
 {id:"t1",t:"Chapter One",d:"You are Dad. This is the House. Somewhere below lies the Remote. The arrow keys (or WASD) take one step. A click on a tile works too.",m:"You are Dad. This is the House. Somewhere below lies the Remote. Swipe the map, or tap a tile next to Dad, to take one step."},
 {id:"t2",t:"Walking",d:"Superb walking. Click any tile you have seen and Dad walks there himself, stopping the moment something goes wrong. Something will go wrong.",m:"Superb walking. Tap any tile you have seen and Dad walks there himself, stopping the moment something goes wrong. Something will go wrong."},
 {id:"t3",t:"Hostiles",d:"A creature. Bump it with the arrow keys to attack. Diagonals count. Feelings do not.",m:"A creature. Walk into it to attack. Diagonals count. Feelings do not."},
 {id:"t4",t:"Loot",d:"Loot. It lives in the BAG (I opens it). Click an item there to Use, Equip, Drop, Throw or Combine it. Unidentified things are a gamble. So was the minivan.",m:"Loot. It lives in the BAG. Tap an item there to Use, Equip, Drop, Throw or Combine it. Unidentified things are a gamble. So was the minivan."},
 {id:"t5",t:"Doors",d:"A door. Walk into it and Dad asks what to do about it. It will not hold itself open for you. Nobody here will.",m:"A door. Walk into it, or tap it, and Dad asks what to do about it. It will not hold itself open for you. Nobody here will."},
 {id:"t6",t:"Snacks",d:"Those meters are Hunger and Thirst. Let either fill and Dad takes damage. Eat food. Drink fluids. This also works outside the game.",m:"Those meters are Hunger and Thirst. Let either fill and Dad takes damage. Eat food. Drink fluids. This also works outside the game."},
 {id:"t7",t:"Scanning",d:"X (or the SCAN button) sweeps the area for traps, hidden spaces and items. A suspicious wall deserves suspicion.",m:"SCAN, tapped twice, sweeps the area for traps, hidden spaces and items. SCAN, then a tap on one tile, says what is there. A suspicious wall deserves suspicion."},
 {id:"t8",t:"The Stairs",d:"The stairs. Step onto them and Dad asks whether to go down; if you say not now, Space on the stairs asks again. Every floor is worse than the last. You are ready anyway. Somebody small thinks you are the best dad, and they have checked.",m:"The stairs. Step onto them and Dad asks whether to go down; if you say not now, tap Dad (or WAIT) on the stairs to be asked again. Every floor is worse than the last. You are ready anyway. Somebody small thinks you are the best dad, and they have checked."},
 {id:"t9",t:"The End",d:"The rest you'll probably figure out. Who needs instructions anyway?",m:"The rest you'll probably figure out. Who needs instructions anyway?"}];
function _m45Load(){if(_m45.st)return _m45.st;/* MOB-104: per run; until a run is seen, nothing to show */return {v:1,seen:[],done:true};}
function _m45Save(){try{localStorage.setItem(M45_KEY,JSON.stringify(_m45.st));}catch(e){}}
function _m45Dom(){return typeof document!=="undefined"&&!!document.body&&typeof window!=="undefined";}
function m45Active(){return _m45Dom()&&!_m45Load().done&&mode===State.PLAY&&!!game&&!game.ascent;}
function m45Note(what){if(what==="scan")_m45.scan=true;_m45.n[what]=(_m45.n[what]||0)+1;}
function _m45Blocked(){return !!(pendingConfirm||pendingMenu||ovInstr||ovInv||ovDad||shopOpen||ovBest||ovMap||ovCodex||ovGrave||_m43Open||_barCfgOpen||_m8More||(typeof _m41!=="undefined"&&_m41.open)||(typeof _m52Open!=="undefined"&&_m52Open)||!game||game.hp<=0);}
function _m45Vis(x,y){return !!(game.vis&&game.vis[y]&&game.vis[y][x]);}
function _m45Check(){const g=game,b=_m45.base,F=_m45.fired,S=_m45.st.seen;
 F.t1=true;
 if(S.indexOf("t1")>=0&&(g.px!==b.x||g.py!==b.y))F.t2=true;
 if((g.enemies||[]).some(e=>_m45Vis(e.x,e.y)))F.t3=true;
 if((g.itemsFound||0)>b.it)F.t4=true;
 if((g.doors||[]).some(d=>!d.open&&Math.max(Math.abs(d.x-g.px),Math.abs(d.y-g.py))===1&&g.seen&&g.seen[d.y]&&g.seen[d.y][d.x]))F.t5=true;
 if((g.hunger||0)>=(g.hungerCap||100)*0.7||(g.hydra||0)>=(g.hydraCap||100)*0.7)F.t6=true;
 if(!_m45.scan&&(g.turn||0)-b.turn>=25)F.t7=true;
 if(g.stairs&&_m45Vis(g.stairs.x,g.stairs.y))F.t8=true;}
function m45Tick(){if(!_m45Dom())return;
 if(mode!==State.PLAY||!game||game.ascent){_m45Show(false);return;}
 if(_m45.g!==game){_m45.g=game;/* MOB-104: a fresh run (newRun sets game._m104Fresh) or a replay gets the manual; a Continue does not */
  const fresh=_m45.replay||(!!game._m104Fresh&&game.depth===1);_m45.bk=!_m45.replay&&!!game._m104Fresh&&game.depth===1;/* MOB-121 G21: a fresh run, not a replay */_m45.replay=false;_m45.st={v:1,seen:[],done:!fresh};_m45Save();
  _m45.base={x:game.px,y:game.py,it:game.itemsFound||0,turn:game.turn||0};_m45.fired={};_m45.cur=null;_m45.scan=false;
  _m45.n={};_m45.wd={};_m45.w=[];_m45.rc=null;_m45.part=null;_m45.painted=null;_m45.invWas=false;_m45.lastH=game.hunger||0;_m45.lastY=game.hydra||0;}
 const st=_m45Load();
 if(_m45.part){_m104Key("p:"+_m45.part);return;}/* MOB-104: the parting card after Skip */
 if(st.done){_m45.painted=null;_m45Show(false);return;}
 if(game.depth===1)_m45Check();else if(!st.seen.length){_m45Show(false);return;}/* never started (an old run below floor 1): wait for floor 1 of a later run */else if(_m45.cur!=="t9"||_m45.w.length||_m45.rc){_m45.fired={t9:true};_m45.cur=null;_m45.w=[];_m45.rc=null;}
 _m104Eval();
 if(_m45.rc){_m104Key("r:"+_m45.rc);return;}
 const sw=_m45.w.find(w=>w.lvl>0);if(sw){_m104Key("s:"+sw.id+":"+sw.lvl);return;}
 if(!_m45.cur){const nx=M45_STEPS.find(s=>_m45.fired[s.id]&&st.seen.indexOf(s.id)<0&&!(s.id==="t9"&&_m45.w.length));_m45.cur=nx?nx.id:null;}
 if(_m45.cur&&M104_WIN[_m45.cur]&&!_m45.w.some(w=>w.id===_m45.cur)&&!_m45.wd[_m45.cur])_m104Watch(_m45.cur);
 _m104Key(_m45.cur);}
/* MOB-104: turns allowed per reminder, per card that asks for something */
var M104_WIN={t1:4,t2:8,t3:6,t4:8,t5:8,t6:12,t7:10,t8:12};
var M104_SCOLD={
 t1:["You haven't moved. I understand. Moving is overrated. The manual says one step, though. I didn't write the manual. I just have to read it to you.",
  "Still standing there. I've worked out the odds of you taking a step on your own. I won't tell you what they are. It would only depress us both.",
  "One step. That's all it asks. I could have taken four hundred by now, but nobody asks me. Nobody ever asks me."],
 t2:["Tap a tile further away. Dad will walk there by himself. It saves steps. Not mine. I don't get to take any.",
  "Still walking one square at a time. Very thorough. Tap somewhere far away and let Dad do the walking. I'll wait. Waiting is my best thing.",
  "Tap. A. Distant. Tile. I've asked three times now. I'd ask a fourth, but I can already see how that goes."],
 t3:["The creature is still there. So are you. Walk into it. I'd do it myself, but I'm a manual. I have no legs. I have never had legs.",
  "You are ignoring the creature. The creature is not ignoring you. This is how it usually goes.",
  "Walk. Into. It. That's three times now, which is three more times than anyone has ever listened to me."],
 t4:["You picked something up and simply carried on. Open the BAG. Look at it. Appreciate it. Somebody should appreciate something.",
  "The BAG is still closed. It has a zipper. Zippers are not hard. So I'm told.",
  "Open the BAG. I won't say please. Saying please has never once worked for me."],
 t5:["The door is still there. Doors usually are. Walk into it and Dad will ask what to do about it. He always asks. Nobody answers.",
  "Still not trying the door. The door doesn't mind. Doors have no feelings. I envy doors.",
  "The door. Walk into the door. I'm only saying it so that later, when it all goes wrong, I can say I said it."],
 t6:["You're hungry, or thirsty, or both, and you're carrying the cure. Open the BAG and use it. I can't eat. I'm paper. That isn't a complaint. It's a fact, which is worse.",
  "Still not eating. An interesting strategy. It will end badly, and I'll be the only one who isn't surprised.",
  "The snack. In the BAG. Use it. I would sigh, but nobody gave me lungs."],
 t7:["You haven't scanned anything. SCAN, please. There may be traps. There are always traps. Life is mostly traps.",
  "SCAN. The button is right there. I've been staring at it for ages. Mostly because I can't look away.",
  "Third reminder. SCAN. I'd be amazed if you did it, but I lost the ability to be amazed some time ago."],
 t8:["The stairs are right there. Step onto them. Or keep standing here. Standing here is also a choice. Just a worse one.",
  "We are still not on the stairs. I'm counting the turns. I'm always counting. It's all I have.",
  "The stairs. Step on them. I'd carry you, but nobody built me with arms. Nobody built me with anything."]};
var M104_RESET={
 t1:"Back to where you were standing, which, to be fair, is where you were already standing. I hope you know what you're doing. The evidence says otherwise.",
 t2:"Back where we started. Tap a tile far away this time and watch Dad walk there on his own. It's like magic, only sadder. I hope you know what you're doing.",
 t3:"I've put you back where you first saw the creature. Let's try again, slowly, the way you'd explain it to a houseplant. I hope you know what you're doing. I doubt it.",
 t4:"Back you go. The BAG hasn't moved either. You two have a lot in common. I hope you know what you're doing. I've seen no sign of it.",
 t5:"Back to the door. The door waited. The door is more patient than I am, and I have endless patience, which is the whole problem. I hope you know what you're doing.",
 t6:"Back to where the hunger started. Same snacks, same Dad, same outcome, probably. I hope you know what you're doing. I've stopped hoping, actually.",
 t7:"Back to where I first mentioned SCAN. I'll mention it again. And again. That's what I'm for, apparently. I hope you know what you're doing. You don't.",
 t8:"Back to where you first saw the stairs. They are still stairs. You are still you. I hope you know what you're doing. Neither of us believes it."};
var M104_SKIP="Skipping the manual. Of course you are. I hope you know what you're doing. You don't, but I'll hope anyway. Hoping is the one thing nobody has stopped me from doing.";
function _m104Food(){return (game.inv||[]).some(en=>en&&en.it&&en.it.kind==="consumable"&&(en.it.nourish||en.it.hydrate));}
function _m104Snap(){return {walk:_m45.n.walk||0,attack:_m45.n.attack||0,door:_m45.n.door||0,scan:_m45.n.scan||0,bag:_m45.n.bag||0,eat:_m45.n.eat||0};}
function _m104Watch(id){_m45.w.push({id:id,ox:game.px,oy:game.py,t0:game.turn||0,lvl:0,resets:0,s:_m104Snap()});}
/* null = not done yet; true = done; "gone" = can no longer be done here (watch dropped quietly) */
function _m104Done(w){const g=game,n=_m45.n,s=w.s;
 if(w.id==="t1")return (g.px!==w.ox||g.py!==w.oy)||null;
 if(w.id==="t2")return (n.walk||0)>(s.walk||0)||null;
 if(w.id==="t3"){if((n.attack||0)>s.attack)return true;return (g.enemies||[]).length?null:"gone";}
 if(w.id==="t4")return (n.bag||0)>s.bag||null;
 if(w.id==="t5"){if((n.door||0)>s.door)return true;return (g.doors||[]).some(d=>!d.open&&g.seen&&g.seen[d.y]&&g.seen[d.y][d.x])?null:"gone";}
 if(w.id==="t6"){if((n.eat||0)>s.eat)return true;return _m104Food()?null:"gone";}
 if(w.id==="t7")return (n.scan||0)>s.scan||null;
 if(w.id==="t8"){if(!g.stairs)return "gone";return (g.px===g.stairs.x&&g.py===g.stairs.y)||null;}
 return true;}
function _m104Press(w){const g=game;
 if(w.id==="t3")return (g.enemies||[]).some(e=>_m45Vis(e.x,e.y));
 if(w.id==="t5")return (g.doors||[]).some(d=>!d.open&&_m45Vis(d.x,d.y));
 if(w.id==="t8")return !!(g.stairs&&_m45Vis(g.stairs.x,g.stairs.y));
 return true;}
function _m104Eval(){const g=game,st=_m45.st,t=g.turn||0;
 if(ovInv&&!_m45.invWas)_m45.n.bag=(_m45.n.bag||0)+1;_m45.invWas=!!ovInv;
 const h=g.hunger||0,y=g.hydra||0;if(h<_m45.lastH||y<_m45.lastY)_m45.n.eat=(_m45.n.eat||0)+1;_m45.lastH=h;_m45.lastY=y;
 if(g.depth!==1)return;
 for(let i=_m45.w.length-1;i>=0;i--){const w=_m45.w[i],d=_m104Done(w);
  if(d){_m45.w.splice(i,1);_m45.wd[w.id]=true;/* MOB-104 (KBP 2026-12-01): no OK button, so doing the thing (or it becoming impossible) is what closes the card */if(st.seen.indexOf(w.id)<0)st.seen.push(w.id);if(w.id==="t8")_m45.fired.t9=true;_m45Save();if(_m45.cur===w.id){_m45.cur=null;_m45.painted=null;}if(_m45.rc===w.id)_m45.rc=null;continue;}
  if(!_m104Press(w)){w.t0=t;continue;}/* the clock only runs while the thing is in front of him */
  if(t-w.t0<M104_WIN[w.id])continue;
  w.t0=t;_m45.bk=false;/* MOB-121 G21: a Reminder or Do Over card */if(w.lvl<3){w.lvl++;if(st.seen.indexOf(w.id)<0)st.seen.push(w.id);if(w.id==="t8")_m45.fired.t9=true;_m45Save();if(_m45.cur===w.id)_m45.cur=null;}
  else{w.lvl=1;w.resets++;_m104Home(w.ox,w.oy);_m45.rc=w.id;}/* after the Do Over, the reminders start again at 1 */}}
/* the Do Over: Dad goes back to where the card first appeared (or the nearest free tile within 3) */
function _m104Home(x,y){const g=game;if(!g||g.depth!==1||!g.floor)return false;
 const ok=(a,b)=>a>=0&&b>=0&&a<MAP_W&&b<MAP_H&&g.floor.grid[b][a]!==1&&!((typeof doorAt==="function")&&doorAt(a,b)&&!doorAt(a,b).open)&&!(g.enemies||[]).some(e=>e.x===a&&e.y===b)&&!(g.ally&&g.ally.x===a&&g.ally.y===b)&&!(g.vendor&&g.vendor.x===a&&g.vendor.y===b);
 let p=null;for(let r=0;r<=3&&!p;r++)for(let dy=-r;dy<=r&&!p;dy++)for(let dx=-r;dx<=r&&!p;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(ok(x+dx,y+dy))p={x:x+dx,y:y+dy};}
 if(!p)return false;g.px=p.x;g.py=p.y;g.clickPath=[];g.clickDoor=null;if(typeof computeVis==="function")computeVis();if(typeof markDirty==="function")markDirty();return true;}
function _m104Key(key){if(key!==_m45.painted){_m45.painted=key;if(key){if(key.indexOf(":")<0)_m45Paint();else _m104Paint(key);}}_m45Show(!!key&&!_m45Blocked());}
function _m104Paint(key){const el=_m45El(),k=key.split(":"),id=k[1],s=M45_STEPS.find(x=>x.id===id);let t,sub,txt,btn;
 const skipB='<button type="button" class="m45-skip" data-m45="skip">Skip the manual</button>',fineB='<button type="button" class="m45-ok" data-m45="fine">Fine</button>';
 if(k[0]==="p"){t="Skipped";sub="no refunds";txt=M104_SKIP;btn=fineB;}
 else if(k[0]==="r"){const w=_m45.w.find(x=>x.id===id);t="Do Over";sub=(s?s.t:"")+(w&&w.resets>1?" &middot; again":"");txt=M104_RESET[id]||M104_SKIP;btn=fineB;}
 else{const lv=+k[2]||1;t="Reminder "+lv+" of 3";sub=(s?s.t:"");txt=(M104_SCOLD[id]||[])[lv-1]||"";btn=skipB;}
 el.innerHTML='<div class="atc m45-card m104-'+k[0]+'"><div class="atc-mast"><span>DAD MANUAL</span><span class="atc-who">'+t+' &middot; '+sub+'</span></div><div class="atc-body"><div class="m45-txt">'+txt+'</div><div class="m45-btns">'+btn+'</div></div></div>';}
function _m45El(){if(_m45.el)return _m45.el;const d=document.createElement("div");d.id="m45tut";d.setAttribute("role","status");d.setAttribute("aria-live","polite");
 d.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-m45]");if(!b)return;ev.preventDefault();ev.stopPropagation();m45Dismiss(b.dataset.m45);});
 document.body.appendChild(d);_m45.el=d;if(window.addEventListener)window.addEventListener("resize",()=>{if(_m45.el&&_m45.el.classList.contains("show"))_m45Place();});return d;}
function _m45Paint(){const s=M45_STEPS.find(x=>x.id===_m45.cur);if(!s)return;const el=_m45El(),cp=(typeof COMPACT!=="undefined"&&COMPACT),n=M45_STEPS.indexOf(s)+1;
 el.innerHTML='<div class="atc m45-card"><div class="atc-mast"><span>DAD MANUAL</span><span class="atc-who">'+s.t+' &middot; '+n+' of '+M45_STEPS.length+'</span></div><div class="atc-body"><div class="m45-txt">'+(cp?s.m:s.d)+'</div>'
 +'<div class="m45-btns">'+(s.id!=="t9"?'<button type="button" class="m45-skip" data-m45="skip">Skip the manual</button>':'<button type="button" class="m45-ok" data-m45="ok">Fine</button>')+'</div></div></div>';}/* MOB-104 (KBP 2026-12-01): no OK button; a card closes when Dad does what it asks, or with Skip; only the closing card (t9) has Fine */
function _m45Place(){const el=_m45.el,cv=document.getElementById("screen");if(!el||!cv)return;const _bx=typeof m101Box==="function"?m101Box():{left:0,top:0,width:window.innerWidth||1200,height:window.innerHeight||800};
 /* MOB-101: rects are window-relative; the card is placed inside m101Box() (the phone column on a computer) */
 const _r0=cv.getBoundingClientRect(),r={left:_r0.left-_bx.left,right:_r0.right-_bx.left,top:_r0.top-_bx.top,bottom:_r0.bottom-_bx.top,width:_r0.width,height:_r0.height},H=_bx.height||800,W=_bx.width||1200;
 const w=Math.max(220,Math.min(440,r.width-12,W-16));el.style.width=w+"px";el.style.left=Math.max(8,Math.min(W-w-8,r.left+(r.width-w)/2))+"px";el.style.top="auto";
 /* compact portrait: just above the action bar (over the HUD), so the map stays clear; otherwise over the bottom of the map */
 const ab=document.getElementById("actionbar"),_ab0=ab&&ab.getBoundingClientRect(),abr=_ab0&&{top:_ab0.top-_bx.top,height:_ab0.height},land=document.body.classList.contains("m-land");
 const cp=(typeof COMPACT!=="undefined"&&COMPACT);let bot=(cp&&!land&&abr&&abr.height>0&&abr.top>r.top+40)?H-abr.top+6:H-Math.min(r.bottom,H)+8;el.style.bottom=Math.max(8,bot)+"px";
 /* never cover Dad: if his tile is under the card, move the card to the top of the map */
 try{if(game&&typeof camX==="number"&&typeof VIEW_W==="number"&&VIEW_W>0){const ts=r.width/VIEW_W,dx=r.left+(game.px-camX)*ts,dy=r.top+(game.py-camY)*ts,_c0=el.getBoundingClientRect(),c={left:_c0.left-_bx.left,right:_c0.right-_bx.left,top:_c0.top-_bx.top,bottom:_c0.bottom-_bx.top,height:_c0.height};
  if(c.height>0&&dx<c.right&&dx+ts>c.left&&dy-4<c.bottom&&dy+ts+4>c.top){el.style.bottom="auto";el.style.top=Math.max(8,r.top+8)+"px";}}}catch(e){}}
function _m45Show(on){const el=on?_m45El():_m45.el;if(!el)return;if(on){el.classList.add("show");_m45Place();/* the layout settles after syncUI (play-mode HUD, glide): place again next frame */if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>{if(el.classList.contains("show"))_m45Place();});}else el.classList.remove("show");}
function m45Dismiss(kind){const st=_m45Load(),skip=(kind===true||kind==="skip");
 /* MOB-104: Skip ends the manual for this run (any card), then a parting card; Fine closes the parting or Do Over card */
 if(skip){if(typeof mugNote==="function")try{mugNote("tutSkip");}catch(_e){}/* MOB-110 */_m45.bk=false;/* MOB-121 */st.done=true;_m45.w=[];_m45.rc=null;_m45.part="skip";_m45Save();_m45.cur=null;_m45.painted=null;m45Tick();if(typeof markDirty==="function")markDirty();return;}
 if(_m45.part){_m45.part=null;_m45.painted=null;_m45Show(false);m45Tick();if(typeof markDirty==="function")markDirty();return;}
 if(_m45.rc){_m45.rc=null;_m45.painted=null;_m45Show(false);m45Tick();if(typeof markDirty==="function")markDirty();return;}
 const id=_m45.cur;if(!id)return;if(M104_WIN[id])return;/* MOB-104: only the closing card closes with a button */
 {if(st.seen.indexOf(id)<0)st.seen.push(id);if(id==="t8")_m45.fired.t9=true;if(id==="t9"){st.done=true;if(_m45.bk&&typeof mugNote==="function")try{mugNote("byTheBook");}catch(_e){}/* MOB-121 G21 */_m45.bk=false;}}
 _m45Save();_m45.cur=null;_m45Show(false);m45Tick();if(typeof markDirty==="function")markDirty();}
function m45Replay(){_m45.st={v:1,seen:[],done:false};_m45Save();_m45.g=null;_m45.replay=true;_m45.cur=null;_m45.part=null;_m45.rc=null;_m45.painted=null;_m45Show(false);
 return (mode===State.PLAY&&game&&game.depth===1&&!game.ascent)?"Done. The manual starts again when you close this.":"Done. The manual returns on floor 1 of your next run.";}
