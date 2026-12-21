/* =======================================================================
   MOB-140: the Garage sheet (#m140gar). Spare Parts buy upgrades that carry over between runs.
   - Rules, prices and effects: the MOB-140 block of js/game.js and M140_* in js/data.js. This file only draws the sheet and passes on taps.
   - openGarage() is called by the gate card's "Pull in" and nowhere else (KBP rule: the garage opens only between biomes).
   - "Back on the road" (or Esc) ends the stop: garLeave() marks the gate used and shows the story card. A stray tap outside the panel does nothing,
     because a stop cannot be reopened. Nothing here takes a turn.
   Loaded after neighbors.js; not in the harness ORDER. No Math.random.
   ======================================================================= */
var _garOpen=false,_garWall="",_garFirst=false;
const GAR_SHELF={1:"SHELF 1",2:"SHELF 2",3:"SHELF 3, UNDER A TARP"};
function _garMsg(t,c){const m=document.getElementById("m140msg");if(m){m.textContent=t||"";m.className="m140-msg"+(c?" "+c:"");}}
function _garCard(u,r){const own=r.own.includes(u.id),lock=own?"":garLock(u,r.own),can=!own&&garCan(u.id,r),cost=M140_COST[u.t],car=own&&u.id==="car",used=car&&!!game.gar.use.car;
 const lbl=car?(used?"DONE":"TRY IT"):own?"OWNED":lock?"LOCKED":"BUY",on=can||(car&&!used),sub=car?(used?"this run":"turn the key"):own?"":cost+" parts";
 return '<div class="m140-card'+(own?" has":"")+(can?" can":"")+(lock?" lock":"")+'"><div class="m140-t"><span class="m140-n">'+esc(u.name)+'</span><p>'+esc(u.eff)+'</p>'+(u.bad?'<p class="m140-bad">The catch: '+esc(u.bad)+'</p>':'')+'<p class="m140-d">'+esc(u.desc)+'</p></div>'
  +'<button type="button" class="m140-buy" data-m140="'+(car?"car":"buy:"+u.id)+'"'+(on?'':' disabled')+' aria-label="'+esc((car?"Try to start ":can?"Buy ":"")+u.name+", "+lbl+(sub?", "+sub:""))+'">'+lbl+(sub?'<small>'+sub+'</small>':'')+'</button></div>';}
function _garRender(){const b=document.getElementById("m140body"),p=document.getElementById("m140pts");if(!b||!p||!game||!game.gar)return;const r=garLoad();
 p.textContent=r.parts+" part"+(r.parts===1?"":"s");p.classList.toggle("z",!r.parts);
 let h=(_garFirst?'<p>'+esc(M140_FIRST)+'</p>':'')+'<div class="m140-wall"><small>ON THE WALL</small>'+esc(_garWall)+'</div>';
 for(const t of [1,2,3]){const L=M140_UP.filter(u=>u.t===t),k=garLock(L[0],r.own);h+='<h2>'+GAR_SHELF[t]+' <small>'+M140_COST[t]+' parts each</small></h2>'+(k?'<p class="dim">'+esc(k)+'</p>':'')+L.map(u=>_garCard(u,r)).join("");}
 h+='<p class="dim">Bought once, kept for good, working from Floor 1 of every later run. No refunds. Spare Parts come from runs that end.</p>';
 b.innerHTML=h;}
function openGarage(){const s=document.getElementById("m140gar");if(!s||!game||!game.gar||!game.gar.at||mode!==State.PLAY)return;
 const r=garLoad();_garFirst=r.n===0;_garWall=M140_WALL[r.n%M140_WALL.length];r.n++;garSave(r);garSync(r.own);
 _garOpen=true;_garMsg("");_garRender();s.classList.add("show");document.getElementById("m140body").scrollTop=0;syncUI();const c=s.querySelector(".m140-go");if(c)try{c.focus({preventScroll:true});}catch(e){}}
function closeGarage(){const s=document.getElementById("m140gar");if(!s||!_garOpen)return;_garOpen=false;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}garLeave();if(typeof markDirty==="function")markDirty();}
function _garDo(a,s){
 if(a==="leave"){closeGarage();return;}
 if(a==="car"){const v=garCar();if(v)_garMsg(v>0?M140_CAR_OK:M140_CAR_NO+" HP "+game.hp+" of "+game.maxhp+".",v>0?"ok":"warn");}
 else if(a.indexOf("buy:")===0){const u=garUp(a.slice(4));if(u)_garMsg(garBuy(u.id)?u.name+" installed.":"That did not go through. The parts are still in the can.",game.gar.own.includes(u.id)?"ok":"warn");}
 const id=a;_garRender();const f=s.querySelector('[data-m140="'+id+'"]:not([disabled])')||s.querySelector(".m140-go");if(f)f.focus({preventScroll:true});}
(function(){
 const s=document.getElementById("m140gar");
 if(s){s.addEventListener("click",ev=>{const b=ev.target.closest("[data-m140]");if(b&&!b.disabled)_garDo(b.dataset.m140,s);});
  s.addEventListener("keydown",ev=>{if(ev.key==="Escape"){closeGarage();ev.preventDefault();}ev.stopPropagation();});}
 /* While the sheet is open, game keys must not leak to the document handler. */
 document.addEventListener("keydown",ev=>{if(_garOpen&&s&&!s.contains(ev.target)){if(ev.key==="Escape")closeGarage();ev.stopImmediatePropagation();ev.preventDefault();}},true);
})();
