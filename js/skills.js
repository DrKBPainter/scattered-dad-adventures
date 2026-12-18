/* =======================================================================
   MOB-88: the DAD SKILLS sheet (#m88sk). Five tabs: four branches (M88_TREE) and the Milestone Perks (M88_PERKS), js/data.js.
   Rules, effects and buying live in the MOB-88 block of js/game.js; this file only draws the sheet and passes on taps.
   - openSkills() from: MORE > SKILLS, the [E] key, and the "unspent" line in the log (data-m88open).
   - body.m88-pts shows the gold dot on MORE (and on SKILLS in the drawer) while points are unspent. Opening or buying takes no turn.
   Loaded after honeydo.js; not in the harness ORDER. No Math.random.
   ======================================================================= */
var _m88Open=false,_m88Tab="a";
const M88_NOTES={
 a:"On the garage wall, in crayon, next to a pencil mark: “dad is THIS tall and THIS strong”",
 b:"Inside a birthday card: “I pretend I don't like your stories. I like your stories.”",
 c:"Sticky note on the glasses case: “They're on your head. Love you.”",
 d:"Caption under a blurry photo: “Nothing is ever boring when Dad is here.”",
 p:"Folded in the owner's manual: “You keep getting better at this. We can tell. — all of us”"};
/* what a perk gives if bought now (or gave when bought) */
function _m88PerkEff(t,m){const e=t.eff||{},p=[],A=(k,l)=>{if(e[k])p.push("+"+e[k]*m+" "+l);};
 A("str","STR");A("def","DEF");A("per","PER");A("wis","WIS");A("maxhp","max HP");A("maxmoxie","max Patience");A("hungerCap","hunger limit");A("hydraCap","thirst limit");
 if(e.hydraSlow)p.push("thirst rises more slowly");if(e.foodLuck)p.push("food turns up more often");if(e.kneeMul)p.push("knee pain half as likely");if(e.backMul)p.push("back pain half as likely");if(e.lightStep)p.push("steps over traps");
 const s=p.join(", ");return s.charAt(0).toUpperCase()+s.slice(1)+".";}
function _m88Card(o){return '<div class="m88-card'+(o.have?" has":"")+(o.can?" can":"")+(o.lock?" lock":"")+'"><div class="m88-t"><span class="m88-n">'+esc(o.name)+'</span> <span class="m88-r">'+o.rank+'</span><p>'+esc(o.eff)+'</p>'+(o.lock?'<p class="m88-l">'+esc(o.lock)+'</p>':'<p class="m88-d">'+esc(o.desc)+'</p>')+'</div>'
 +'<button type="button" class="m88-buy" data-m88buy="'+o.id+'"'+(o.can?'':' disabled')+' aria-label="'+esc((o.can?"Buy ":"")+o.name+", "+o.lbl)+'">'+o.lbl+(o.cost?'<small>'+o.cost+'</small>':'')+'</button></div>';}
function _m88Render(){const b=document.getElementById("m88body"),tb=document.getElementById("m88tabs"),pt=document.getElementById("m88pts");if(!b||!tb||!game)return;
 const n=game.skillPts|0;pt.textContent=n+" point"+(n===1?"":"s");pt.classList.toggle("z",!n);
 tb.innerHTML=M88_TREE.map(x=>[x.k,x.tab,m88Spent(x)+"/"+x.nodes.reduce((a,y)=>a+y.max,0)]).concat([["p","PERKS",M88_PERKS.filter(p=>m88PerkOwned(p[0])).length+"/"+M88_PERKS.length]])
  .map(t=>'<button type="button" role="tab" data-m88tab="'+t[0]+'" aria-selected="'+(t[0]===_m88Tab)+'">'+t[1]+'<small>'+t[2]+'</small></button>').join("");
 let h="";const B=M88_TREE.find(x=>x.k===_m88Tab),gp=m102Gp();
 if(B){h='<div class="m88-h">'+esc(B.name)+'</div><p class="m88-sub">'+esc(B.sub)+'</p>'+B.nodes.map((x,i)=>{const r=m88r(x.id),full=r>=x.max,lock=full?"":m88Lock(x.id),can=m88Can(x.id);
   return (i?'<div class="m88-link'+(lock?'':' on')+'"></div>':'')+_m88Card({id:x.id,name:x.name,rank:r+"/"+x.max,eff:gp&&x.gp?x.gp:x.eff,desc:x.desc,have:r>0,can:can,lock:lock,lbl:full?"DONE":lock?"LOCKED":"BUY",cost:full||lock?"":"1 point"});}).join("");}
 else{h='<div class="m88-h">Milestone Perks</div><p class="m88-sub">One-time deals, '+M88_PERK_COST+' points each. Stronger when bought from Level 15 on.</p>'+M88_PERKS.map(p=>{const t=TALENTS.find(x=>x.id===p[0]),own=m88PerkOwned(t.id),lock=!own&&game.level<p[1]?"Opens at Dad Level "+p[1]+" (he is "+game.level+").":"",m=own?((game.skills&&game.skills.pk&&game.skills.pk[t.id])||1):talentTierMult(Math.max(game.level,p[1]));
   return _m88Card({id:t.id,name:t.name,rank:"Level "+p[1],eff:_m88PerkEff(t,m),desc:t.desc.replace(/^(\+\d+ [^.]*|(Knee|Back) pain chance halved|Thirst fills [^.]*|Hunger fills [^.]*)\. /,""),have:own,can:m88PerkCan(t.id),lock:lock,lbl:own?"OWNED":lock?"LOCKED":"BUY",cost:own||lock?"":M88_PERK_COST+" points"});}).join("");}
 h+='<p class="dim">'+(n?"No refunds. The receipt was in the other pants.":"No points to spend. The next level brings "+m88PtsFor(game.level+1)+".")+'</p><p class="m88-note">'+esc(M88_NOTES[_m88Tab])+'</p>';
 b.innerHTML=h;}
function openSkills(){const s=document.getElementById("m88sk");if(!s||!game||mode!==State.PLAY||pendingMenu||pendingConfirm||aiming||placing)return;
 if(typeof _m8More!=="undefined"&&_m8More)setMoreOpen(false);game.clickPath=[];
 _m88Open=true;_m88Render();s.classList.add("show");document.getElementById("m88body").scrollTop=0;const c=s.querySelector(".m88-close");if(c)try{c.focus({preventScroll:true});}catch(e){}}
function closeSkills(){const s=document.getElementById("m88sk");if(!s)return;_m88Open=false;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}if(typeof markDirty==="function")markDirty();}
function m88Dot(){try{document.body.classList.toggle("m88-pts",!!(mode===State.PLAY&&game&&(game.skillPts|0)>0));}catch(e){}}
(function(){
 const s=document.getElementById("m88sk");
 if(s){s.addEventListener("click",ev=>{if(ev.target===s||ev.target.closest("[data-m88=close]")){closeSkills();return;}
   const t=ev.target.closest("[data-m88tab]");if(t){_m88Tab=t.dataset.m88tab;_m88Render();document.getElementById("m88body").scrollTop=0;const f=s.querySelector('[data-m88tab="'+_m88Tab+'"]');if(f)f.focus({preventScroll:true});return;}
   const b=ev.target.closest("[data-m88buy]");if(b&&!b.disabled){const id=b.dataset.m88buy;if(_m88Tab==="p")m88BuyPerk(id);else m88Buy(id);_m88Render();const f=s.querySelector('[data-m88buy="'+id+'"]');if(f&&!f.disabled)f.focus({preventScroll:true});else{const c=s.querySelector(".m88-close");if(c)c.focus({preventScroll:true});}}});
  s.addEventListener("keydown",ev=>{if(ev.key==="Escape"||ev.key==="e"||ev.key==="E"){closeSkills();ev.preventDefault();}ev.stopPropagation();});}
 /* While the sheet is open, game keys must not leak to the document handler. */
 document.addEventListener("keydown",ev=>{if(_m88Open&&s&&!s.contains(ev.target)){if(ev.key==="Escape")closeSkills();ev.stopImmediatePropagation();ev.preventDefault();}},true);
 /* the "unspent" log line opens the sheet (before the phone log's own tap-to-expand) */
 const l=document.getElementById("log");if(l)l.addEventListener("click",ev=>{if(ev.target.closest&&ev.target.closest("[data-m88open]")&&mode===State.PLAY){ev.stopImmediatePropagation();openSkills();}},true);
 const _o=syncUI;syncUI=function(){const r=_o.apply(this,arguments);m88Dot();return r;};m88Dot();
})();
