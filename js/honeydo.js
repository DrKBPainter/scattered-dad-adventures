/* =======================================================================
   MOB-137: the Daily Honey-Do List (#m137hd). The Daily Challenge as three chores, Dad Mode only.
   - Everyone gets the same floors (dailySeedFor, js/game.js) and the same 3 chores each UTC day. Chores come from
     HONEYDO_CHORES (js/data.js): one "go" (get somewhere), one "no" (a restriction), one "do" (an errand), drawn by the date only.
   - The first run started on a date is the one that counts; later runs that day are practice (same floors, same chores, not recorded).
   - Per-run progress: game.hd {d:date, c:[3 ids], s:[0 open | 1 done | -1 failed], n:{event counts}, t:turns, pr:practice, end:1 when over},
     saved with the run (missing in older saves = no list). Results: localStorage "sda_honeydo_v1" {date:{c,s,cls,f:floor,o:"open"|"dead"|"win"}},
     newest 60 dates, carried by Save Backup.
   - Events: this file wraps mugNote (every mugEv in js/game.js), endTurn, openShop and newRun. No Math.random anywhere, so floors are unchanged.
   - openHoneyDo() from: Daily Challenge on the title screen, MORE > HONEY-DO, and the end-of-run card. Loaded after mugs.js; not in the harness ORDER.
   ======================================================================= */
var _hdOpen=false;
const HD_KEY="sda_honeydo_v1",HD_KEEP=60;
const HD_SCORE=[
 "The list has been moved to next weekend, where it will be comfortable.",
 "One is more than none. Dad will be bringing this up.",
 "Wife unconvinced.",
 "The list is complete. A longer list was found underneath it."];
const HD_NOTES=[
 "Bottom of the list, in crayon: “also play with us. that one is not a chore. love, the kids”",
 "On the back of the list: “You do more than is on here. We know. — everyone”",
 "Sticky note on the sticky note: “It is OK if you only do one, Dad. You always come back for the rest.”",
 "Written in the margin: “Thanks for fixing the thing. We forgot to say it when you fixed the thing.”"];
function _hdEsc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
/* ---------- the day's list ---------- */
function hdChore(id){return HONEYDO_CHORES.find(c=>c.id===id)||null;}
function hdDraw(date){const r=mulberry32(hashSeed("SDA_HONEYDO_"+date)),out=[],used=[];
 for(const g of ["no","go","do"]){const L=HONEYDO_CHORES.filter(c=>c.g===g&&!(c.tags||[]).some(t=>used.includes(t)));const c=L[Math.floor(r()*L.length)];out.push(c);for(const t of c.tags||[])used.push(t);}
 return [out[1],out[0],out[2]].map(c=>c.id);}
/* ---------- lifetime record ---------- */
function hdLoad(){try{const r=JSON.parse(localStorage.getItem(HD_KEY));return (r&&typeof r==="object"&&!Array.isArray(r))?r:{};}catch(e){return {};}}
function _hdSave(r){try{const ks=Object.keys(r).sort();while(ks.length>HD_KEEP)delete r[ks.shift()];localStorage.setItem(HD_KEY,JSON.stringify(r));}catch(e){}}
function hdRecord(date){const e=hdLoad()[date];return (e&&Array.isArray(e.c)&&Array.isArray(e.s)&&e.c.length===3&&e.s.length===3&&e.c.every(hdChore))?e:null;}
function _hdStore(out){const H=game.hd;if(!H||H.pr)return;const r=hdLoad();r[H.d]={c:H.c,s:H.s.slice(),cls:game.cls.name,f:Math.min(game.depth,MAXDEPTH),o:out};_hdSave(r);}
function hdCount(s){return (s||[]).filter(x=>x===1).length;}
/* ---------- rules ---------- */
function _hdOk(){return typeof game!=="undefined"&&!!game&&game.isDaily&&!game.ascent&&!!game.hd&&Array.isArray(game.hd.c)&&!game.hd.end;}
function _hdSum(H,evs){return evs.reduce((a,e)=>a+(H.n[e]|0),0);}
/* arrive = the floor Dad is about to stand on (stairs taken), else 0. Returns 1 done, -1 failed, 0 still open. */
function _hdJudge(c,H,arrive){
 switch(c.k){
  case "reach":if(c.tm&&H.t>=c.tm)return -1;return arrive>=c.n?1:0;
  case "without":if(_hdSum(H,c.ev)>0)return -1;return arrive>=c.n?1:0;
  case "count":return _hdSum(H,c.ev)>=c.n?1:0;
  case "stat":return (game[c.stat]|0)>=c.n?1:0;
  case "boss":return (H.n["boss:"+c.n]|0)>0?1:0;}
 return 0;}
function _hdCheck(arrive){const H=game.hd;let ch=false;H.n.kill=game.kills|0;
 H.c.forEach((id,i)=>{if(H.s[i])return;const c=hdChore(id);if(!c)return;const v=_hdJudge(c,H,arrive);if(!v)return;H.s[i]=v;ch=true;
  if(typeof log==="function"&&mode===State.PLAY)log(v>0?"CHORE DONE: "+c.t+" "+(c.done||"Crossed off with more force than the pen required."):"CHORE FAILED: "+c.t+" "+(c.fail||"It has been noted. It is always noted."),v>0?"gold":"red");});
 if(ch){_hdStore("open");if(_hdOpen)_hdRender();}}
/* how far along an open chore is, for the list */
function hdProgress(c,H){
 if(c.k==="count")return Math.min(c.n,_hdSum(H,c.ev))+" / "+c.n;
 if(c.k==="stat")return Math.min(c.n,game[c.stat]|0)+" / "+c.n;
 if(c.k==="boss")return "Floor "+game.depth+" / "+c.n;
 return "Floor "+game.depth+" / "+c.n+(c.tm?", turn "+H.t+" of "+c.tm:"");}
function hdNote(n,a){
 if(n==="start"){game.hd=null;if(!game.isDaily)return;const d=game.dailyDate||dailyDateStr();
  game.hd={d:d,c:hdDraw(d),s:[0,0,0],n:{},t:0,pr:hdLoad()[d]?1:0};_hdStore("open");return;}
 if(!_hdOk())return;const H=game.hd;if(!H.n||typeof H.n!=="object")H.n={};
 if((n==="turnEnd"||n==="die"||n==="floorDone")&&game.hp*2<game.maxhp)H.n.hurt=1;/* a turn ended below half HP */
 if(n==="turnEnd"){if(H.n.hurt===1){H.n.hurt=2;_hdCheck(0);}return;}
 if(n==="turn"){H.t=(H.t|0)+1;_hdCheck(0);return;}
 if(n==="die"||n==="win"){_hdCheck(0);H.end=1;_hdStore(n==="win"?"win":"dead");return;}
 if(n==="floorDone"){
  /* the biome bosses hold the stairs shut (MOB-50), so leaving a boss floor by the stairs means the boss is down */
  if(typeof BOSSES!=="undefined"&&BOSSES.some(b=>b.floor===a))H.n["boss:"+a]=1;
  _hdCheck(a+1);return;}
 H.n[n]=(H.n[n]|0)+1;if(n==="bossDown")H.n["boss:"+game.depth]=1;
 _hdCheck(0);}
(function(){
 if(typeof endTurn==="function"){const _o=endTurn;endTurn=function(){const r=_o.apply(this,arguments);try{hdNote("turnEnd");}catch(e){}return r;};}
 if(typeof mugNote==="function"){const _o=mugNote;mugNote=function(n,a){try{hdNote(n,a);}catch(e){}return _o(n,a);};}
 if(typeof openShop==="function"){const _o=openShop;openShop=function(){const r=_o.apply(this,arguments);try{hdNote("shop");}catch(e){}return r;};}
 if(typeof newRun==="function"){const _o=newRun;newRun=function(){const r=_o.apply(this,arguments);
  try{const H=game&&game.hd;if(H){log("THE HONEY-DO LIST, "+H.d+(H.pr?" (practice: today's result is already on the fridge)":"")+": "+H.c.map((id,i)=>(i+1)+". "+hdChore(id).t).join(" "),"gold");log(kbTxt("The list is in the junk drawer.","The list is in the junk drawer: MORE, then HONEY-DO."),"dim");syncUI();}}catch(e){}return r;};}
})();
/* the saved run is today's counted run (so Continue finishes it) */
function _hdSaved(d){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");return !!(s&&s.isDaily&&s.hd&&s.hd.d===d&&!s.hd.pr&&!s.hd.end);}catch(e){return false;}}
/* ---------- result text ---------- */
function hdScoreLine(s){const n=hdCount(s);return "Completed "+n+" of 3 chores. "+HD_SCORE[n];}
function hdCode(d,e){return "HD-"+d.replace(/-/g,"")+"-"+e.s.map(x=>x===1?1:0).join("")+"-F"+(e.f|0);}
function hdShareText(d,e){return "Scattered Dad Adventures: the Honey-Do List, "+d+"\n"+e.s.map(x=>x===1?"[X]":"[ ]").join(" ")+" "+hdScoreLine(e.s)+"\n"+e.cls+", Floor "+e.f+", Dad Mode"+(e.o==="win"?", Remote recovered":"")+"\nCode: "+hdCode(d,e);}
/* a block for the end-of-run card (phones) and the end screen (desktop); "" when the run had no list */
function hdEndHtml(){const H=typeof game!=="undefined"&&game&&game.hd;if(!H||!Array.isArray(H.c))return "";
 return '<div class="m137-end"><b>'+(H.pr?"HONEY-DO LIST (PRACTICE)":"HONEY-DO LIST")+'</b>'+_hdRows(H.c,H.s,null)+'<div class="m137-line">'+_hdEsc(hdScoreLine(H.s))+'</div></div>';}
/* ---------- the sheet ---------- */
function _hdRows(c,s,H){return '<ul class="m137-list">'+c.map((id,i)=>{const x=hdChore(id),v=s?s[i]:0;if(!x)return "";
  const st=v===1?"Done":v===-1?"Failed":H?hdProgress(x,H):"";
  return '<li class="'+(v===1?"ok":v===-1?"no":"")+'"><span class="m137-box" aria-hidden="true">'+(v===1?"&#10003;":v===-1?"&#10007;":"")+'</span><span>'+_hdEsc(x.t)+(st?' <small>'+_hdEsc(st)+'</small>':'')+'</span></li>';}).join("")+'</ul>';}
function _hdRender(){
 const b=document.getElementById("m137body");if(!b)return;const today=dailyDateStr();
 const inRun=mode===State.PLAY&&!!game,H=(inRun||mode===State.DEAD||mode===State.WIN)&&game&&game.hd?game.hd:null;
 const d=H?H.d:today,rec=hdRecord(d),B=(a,t,p)=>'<button type="button" class="m137-btn'+(p?" m137-pri":"")+'" data-m137="'+a+'">'+t+'</button>';
 let h='<p class="m137-date">'+_hdEsc(d)+(H&&H.pr?' &middot; PRACTICE':'')+'</p>';
 if(H){h+=_hdRows(H.c,H.s,H.end?null:H)+(H.end?'<p class="m137-line">'+_hdEsc(hdScoreLine(H.s))+'</p>':'');
  if(H.pr)h+='<p class="dim">Today\'s result is already on the fridge. This run is for pride.</p>';}
 else{
  h+='<p>Three chores. One day. The same list and the same floors for every Dad, as if they had all married the same person.</p>'+_hdRows(rec?rec.c:hdDraw(d),rec?rec.s:null,null);
  if(rec)h+='<p class="m137-line">'+(rec.o==="open"?"Started as "+_hdEsc(rec.cls)+", last seen on Floor "+(rec.f|0)+". "+hdCount(rec.s)+" of 3 so far.":_hdEsc(hdScoreLine(rec.s)))+'</p>';
  if(inRun){h+=(game.diff&&game.diff.id==="dad_mode")?'<p class="dim">This run is not the one on the list. Start today\'s list from the main menu.</p>'
    :'<p class="m137-lock">LOCKED. This list is for Dad Mode. The other modes get a sticky note.</p>';}
  else h+='<p class="dim">Dad Mode only. '+(rec?"Today's counted attempt has been used. Another run is practice and is not recorded.":"The first attempt is the one that counts. Anything after that today is practice.")+(_hdSaved(d)?" Your counted run is still saved: use Continue to finish it. A practice run would replace it.":hasSave()?" Starting a new run replaces the saved one.":"")+'</p><div class="m137-row">'+B("start",rec?"Practice run":"Start today's list",1)+'</div>';}
 if(rec&&rec.o!=="open"){h+='<div class="m137-code">'+_hdEsc(hdShareText(d,rec)).replace(/\n/g,"<br>")+'</div><div class="m137-row">'+B("copy","Copy result",1)+(typeof navigator!=="undefined"&&typeof navigator.share==="function"?B("share","Share&hellip;"):"")+'</div>';}
 h+='<p class="m137-note">'+_hdEsc(HD_NOTES[hashSeed(d)%HD_NOTES.length])+'</p>';
 b.innerHTML=h;_hdMsg("");}
function _hdMsg(t,c){const m=document.getElementById("m137msg");if(m){m.textContent=t||"";m.className="m137-msg"+(c?" "+c:"");}}
function openHoneyDo(){const s=document.getElementById("m137hd");if(!s)return;
 if(typeof setMoreOpen==="function"&&typeof _m8More!=="undefined"&&_m8More)setMoreOpen(false);
 _hdOpen=true;_hdRender();s.classList.add("show");const p=s.querySelector(".m137-panel");if(p)p.scrollTop=0;
 const c=s.querySelector(".m137-close");if(c)try{c.focus({preventScroll:true});}catch(e){}}
function closeHoneyDo(){const s=document.getElementById("m137hd");if(!s)return;_hdOpen=false;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}if(typeof markDirty==="function")markDirty();}
async function _hdDo(a){
 if(a==="close"){closeHoneyDo();return;}
 if(a==="start"){if(mode!==State.TITLE)return;closeHoneyDo();pendingDaily=true;mode=State.CLASS;syncUI();return;}
 const H=mode!==State.TITLE&&game&&game.hd?game.hd:null,d=H?H.d:dailyDateStr(),rec=hdRecord(d);if(!rec)return;
 const t=hdShareText(d,rec);
 if(a==="copy"){const ok=await shareCopyText(t+"\n"+SDA_SHARE_URL);_hdMsg(ok?"Copied. Post it where the other Dads can see it and say nothing.":"Press and hold the result above to copy it.",ok?"ok":"");}
 if(a==="share"){const r=await shareSendText(t,SDA_SHARE_URL);_hdMsg(r==="ok"?"Sent. The other Dads have been informed.":r==="no"?"The Share menu did not open. Copy the result instead.":"",r==="ok"?"ok":"");}}
(function(){
 const s=document.getElementById("m137hd");
 if(s){s.addEventListener("click",ev=>{if(ev.target===s){closeHoneyDo();return;}const b=ev.target.closest("[data-m137]");if(b)_hdDo(b.dataset.m137);});
  s.addEventListener("keydown",ev=>{if(ev.key==="Escape"){closeHoneyDo();ev.preventDefault();}ev.stopPropagation();});}
 /* While the list is open, game keys must not leak to the document handler. */
 document.addEventListener("keydown",ev=>{if(_hdOpen&&s&&!s.contains(ev.target)){if(ev.key==="Escape")closeHoneyDo();ev.stopImmediatePropagation();ev.preventDefault();}},true);
})();
