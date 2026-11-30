/* =======================================================================
   MOB-83 (run 1 of 2): "Mugs of Pride" shelf (#m83mug) -- placeholder only.
   100 achievement mugs in four tiers (40 bronze, 30 silver, 20 gold, 10 platinum), every one shown as a
   shadowed "???" mug until KBP approves the list (MOB-110). Nothing can be earned yet, nothing is saved,
   and there is no localStorage key yet; run 2 adds the earn rules, the lifetime record and a "mug earned" pop-up.
   Opened by openMugs() from: the desktop title row [M], The Dad Manual (a page button), and the MORE drawer (MUGS).
   The protected title cover, Dad deck and Bestiary cards are not changed. Loaded after soundmotion.js; not in the harness ORDER.
   ======================================================================= */
var _m83Open=false;// var: syncUI may ask before this file runs
const MUG_TIERS=[
 {k:"bronze",name:"BRONZE",n:40,sub:"The most common. Earned by showing up, which is most of it."},
 {k:"silver",name:"SILVER",n:30,sub:"Earned by doing something on purpose. Or close enough."},
 {k:"gold",name:"GOLD",n:20,sub:"Earned the hard way. Dad will mention it at Thanksgiving."},
 {k:"platinum",name:"PLATINUM",n:10,sub:"The rarest. Kept on the top shelf, out of reach of everyone, including Dad."}];
const M83_NOTES=[
 "Written on the bottom of a mug in permanent marker: “#1 DAD. This one is not a joke mug. We checked.”",
 "Sticky note on the cabinet: “Dad, you don't need a mug to prove anything. But you will get one anyway.”",
 "Crayon on a paper towel: “My dad drinks his coffee cold because he was busy helping us. Every day.”",
 "Card tucked behind the coffee maker: “Thanks for being the first one up. We notice. — the household”"];
function _m83Esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
/* one shadowed mug: dark body and handle, a thin rim in the tier color, steam left out (it has not been brewed) */
const M83_SVG='<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">'+
 '<path d="M8 10h20v19a5 5 0 0 1-5 5h-10a5 5 0 0 1-5-5z" fill="#20232b" stroke="currentColor" stroke-width="1.5"/>'+
 '<path d="M28 14h3a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-3" fill="none" stroke="#20232b" stroke-width="4"/>'+
 '<path d="M28 14h3a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-3" fill="none" stroke="currentColor" stroke-width="1"/>'+
 '<rect x="8" y="9" width="20" height="3" rx="1" fill="currentColor" opacity=".55"/>'+
 '<text x="18" y="26" text-anchor="middle" font-size="9" font-weight="bold" font-family="monospace" fill="#5b606e">?</text></svg>';
function mugTotal(){let t=0;for(const r of MUG_TIERS)t+=r.n;return t;}
function _m83Render(){
 const b=document.getElementById("m83body");if(!b)return;
 const tot=mugTotal();let h='<p>Every mug on this shelf is earned. None of them are earned yet: the list is still at the kiln. When it is final, each mug shows its name and how it was won.</p>'+
  '<p class="m83-count"><b>0</b> of <b>'+tot+'</b> earned</p>';
 for(const r of MUG_TIERS){
  h+='<section class="m83-tier m83-'+r.k+'" aria-label="'+r.name+' mugs"><h2><span class="m83-sw"></span>'+r.name+' <small>'+r.n+' mugs</small></h2><p class="dim">'+_m83Esc(r.sub)+'</p><div class="m83-grid">';
  for(let i=0;i<r.n;i++){h+='<div class="m83-mug" title="??? (not earned)" aria-label="'+r.name.toLowerCase()+' mug '+(i+1)+': not earned">'+M83_SVG+'<span>???</span></div>';}
  h+='</div></section>';}
 h+='<p class="m83-note">'+_m83Esc(M83_NOTES[Date.now()%M83_NOTES.length])+'</p>';
 b.innerHTML=h;}
function openMugs(){
 const s=document.getElementById("m83mug");if(!s)return;
 if(typeof setMoreOpen==="function"&&typeof _m8More!=="undefined"&&_m8More)setMoreOpen(false);
 _m83Open=true;_m83Render();s.classList.add("show");
 const p=s.querySelector(".m83-panel");if(p)p.scrollTop=0;
 const c=s.querySelector(".m83-close");if(c)try{c.focus({preventScroll:true});}catch(e){}}
function closeMugs(){const s=document.getElementById("m83mug");if(!s)return;_m83Open=false;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}/* focus must leave the hidden sheet, or its keydown guard would swallow game keys */if(typeof markDirty==="function")markDirty();}
(function(){
 const s=document.getElementById("m83mug");
 if(s){
  s.addEventListener("click",ev=>{if(ev.target===s){closeMugs();return;}const b=ev.target.closest("[data-m83]");if(b&&b.dataset.m83==="close")closeMugs();});
  s.addEventListener("keydown",ev=>{if(ev.key==="Escape"){closeMugs();ev.preventDefault();}ev.stopPropagation();});}
 /* While the shelf is open, game keys must not leak to the document handler. */
 document.addEventListener("keydown",ev=>{if(_m83Open&&s&&!s.contains(ev.target)){if(ev.key==="Escape")closeMugs();ev.stopImmediatePropagation();ev.preventDefault();}},true);
 document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-m83open]");if(b){ev.preventDefault();openMugs();}});
})();
