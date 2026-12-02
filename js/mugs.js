/* =======================================================================
   Mugs of Pride (#m83mug): the achievement shelf.
   MOB-83 (run 1) built the shelf as 100 shadowed "???" mugs. MOB-110 (run 2a, KBP approved the list 2026-12-01):
   the 101 mugs live in MUGS (js/data.js); earned mugs are kept for life in localStorage "sda_mugs_v1"
   ({e:{"B01":"YYYY-MM-DD",...}, c:{lifetime counters}}; added to Save Backup in js/durable.js); per-run counters
   live in game.mugRun (saved with the run; a missing field reads as {}). The game files report events through
   mugEv(name,arg) -> mugNote(name,arg); run 2a wires the 40 bronze mugs, later runs wire silver, gold and platinum.
   Unearned mugs of every tier show only "???" (KBP 2026-12-02); name, line and date appear once earned.
   An earned mug is a flash card (KBP 2026-12-02): tapping it turns it over to show what it was earned for and when;
   tapping again turns it back. Unearned mugs do not flip. Flips are not saved (the shelf opens with every mug front up).
   A new mug shows a small "MUG EARNED" card (#m110card), once, never while a pop-up, sheet or boss fight is on screen.
   No Math.random anywhere in this file (seeded floors stay the same).
   Opened by openMugs() from: the desktop title row [M], The Dad Manual (a page button), and the MORE drawer (MUGS).
   The protected title cover, Dad deck and Bestiary cards are not changed. Loaded after soundmotion.js; not in the harness ORDER.
   ======================================================================= */
var _m83Open=false;// var: syncUI may ask before this file runs
const MUG_KEY="sda_mugs_v1";
const MUG_TIERS=[
 {k:"bronze",name:"BRONZE",sub:"The most common. Earned by showing up, which is most of it."},
 {k:"silver",name:"SILVER",sub:"Earned by doing something on purpose. Or close enough."},
 {k:"gold",name:"GOLD",sub:"Earned the hard way. Dad will mention it at Thanksgiving."},
 {k:"platinum",name:"PLATINUM",sub:"The rarest. Kept on the top shelf, out of reach of everyone, including Dad."}];
const M83_NOTES=[
 "Written on the bottom of a mug in permanent marker: “#1 DAD. This one is not a joke mug. We checked.”",
 "Sticky note on the cabinet: “Dad, you don't need a mug to prove anything. But you will get one anyway.”",
 "Crayon on a paper towel: “My dad drinks his coffee cold because he was busy helping us. Every day.”",
 "Card tucked behind the coffee maker: “Thanks for being the first one up. We notice. — the household”"];
/* every button in the MORE drawer, plus MORE itself (B24 Pressed Every Button) */
const M110_BTNS=["inv","scan","wait","throw","dad","map","attrs","codex","instr","place","zoomin","zoomout","pad","audio","backup","share","feedback","mugs","stance","barcfg","quit","more"];
function _m83Esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function _m110List(){return (typeof MUGS!=="undefined"&&Array.isArray(MUGS))?MUGS:[];}
function _m110Tier(k){return _m110List().filter(m=>m.t===k);}
function mugTotal(){return _m110List().length||100;}
/* ---------- lifetime record ---------- */
var _m110Rec=null;
function _m110Load(){if(_m110Rec)return _m110Rec;let r=null;try{r=JSON.parse(localStorage.getItem(MUG_KEY));}catch(e){r=null;}
 if(!r||typeof r!=="object")r={};if(!r.e||typeof r.e!=="object")r.e={};if(!r.c||typeof r.c!=="object")r.c={};r.v=1;_m110Rec=r;return r;}
function _m110Save(){try{localStorage.setItem(MUG_KEY,JSON.stringify(_m110Load()));}catch(e){}}
/* Save Backup (Restore) or another tab can replace the key: read it fresh whenever the shelf opens */
function _m110Reload(){_m110Rec=null;return _m110Load();}
function mugEarned(n){return !!_m110Load().e[n];}
function mugEarnedCount(){const e=_m110Load().e;return _m110List().filter(m=>e[m.n]).length;}
var _m110Now=null;/* tests may set a function returning a Date */
function _m110D(){try{return _m110Now?_m110Now():new Date();}catch(e){return new Date();}}
function _m110Day(d){const p=x=>(x<10?"0":"")+x;return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate());}
var _m110Q=[];
function mugAward(n){const m=_m110List().find(x=>x.n===n);if(!m)return false;const r=_m110Load();if(r.e[n])return false;
 r.e[n]=_m110Day(_m110D());_m110Save();_m110Q.push(m);
 try{if(typeof game!=="undefined"&&game&&typeof mode!=="undefined"&&mode===State.PLAY&&typeof log==="function")log("A mug has been earned: "+m.name+". It goes on the shelf, front and center.","gold");}catch(e){}
 if(_m83Open)_m83Render();_m110Flush();return true;}
/* ---------- events (from mugEv in js/game.js and the hooks in ui.js, input.js, audio.js, durable.js, share.js, feedback.js) ---------- */
function _m110Run(){if(typeof game==="undefined"||!game)return null;if(!game.mugRun||typeof game.mugRun!=="object")game.mugRun={};return game.mugRun;}
function _m110Add(o,k,v,cap){if(!Array.isArray(o[k]))o[k]=[];if(!o[k].includes(v)){o[k].push(v);if(cap&&o[k].length>cap)o[k].shift();}return o[k].length;}
function _m110InPlay(){return typeof mode!=="undefined"&&typeof State!=="undefined"&&mode===State.PLAY&&typeof game!=="undefined"&&!!game;}
function _m110Clock(){const d=_m110D(),h=d.getHours(),w=d.getDay();if(w===0&&h>=18&&h<22)mugAward("B20");}
var _m110Ph=null;/* thermostat phantoms alive on the current floor: {g,depth,list} (transient) */
function _m110Turn(){
 const R=_m110Run();if(!R)return;_m110Clock();
 try{if(game.floor&&game.floor.grid[game.py]&&game.floor.grid[game.py][game.px]===2){R.wd=(R.wd||0)+1;if(R.wd>=10)mugAward("B34");}}catch(e){}
 const alive=(game.enemies||[]).filter(e=>e&&e.def&&e.def.id==="thermostat_phantom"&&e.hp>0);
 if(_m110Ph&&_m110Ph.g===game&&_m110Ph.depth===game.depth){for(const e of _m110Ph.list)if(!alive.includes(e)){mugAward("B14");break;}}
 _m110Ph={g:game,depth:game.depth,list:alive};}
function mugNote(n,a){
 const R=_m110Run(),C=_m110Load().c;let d;
 switch(n){
  case "start":{d=_m110D();const h=d.getHours();if(h<4)mugAward("B17");if(h>=5&&h<7)mugAward("B18");_m110Clock();_m110Ph=null;break;}
  case "continue":mugAward("B40");_m110Clock();_m110Ph=null;break;
  case "turn":_m110Turn();break;
  case "floorDone":{if(!R)break;if(a===1&&!game.ascent)mugAward("B01");d=_m110D();const w=d.getDay();if(w>=1&&w<=5&&d.getHours()===12)mugAward("B19");break;}
  case "level":if(R&&game.level>=2)mugAward("B04");break;
  case "die":{if(!R)break;const k=(a&&a.kind)||"";mugAward("B02");if(a&&a.depth===1)mugAward("B03");if(k==="garage")mugAward("B08");if(k==="knee")mugAward("B15");if(k==="boss")mugAward("B16");if(_m110D().getDay()===1)mugAward("B21");break;}
  case "pick":if(R&&a&&_m110Add(R,"pk",(a.kind||"")+":"+(a.id||a.name||""),60)>=25)mugAward("B05");break;
  case "craftFail":mugAward("B06");break;
  case "craftOk":mugAward("B07");break;
  case "note":C.notes=(C.notes||0)+1;_m110Save();if(C.notes>=10)mugAward("B09");break;
  case "food":if(R&&a&&_m110Add(R,"fd",a.id||a.name,40)>=10)mugAward("B10");break;
  case "drink":if(R&&a&&_m110Add(R,"dk",a.id||a.name,40)>=10)mugAward("B11");break;
  case "map":{if(!R||!_m110InPlay()||typeof keyBiomeFor!=="function")break;const b=keyBiomeFor(game.depth);if(!R.mp||typeof R.mp!=="object")R.mp={};R.mp[b]=(R.mp[b]||0)+1;if(R.mp[b]>=10)mugAward("B12");break;}
  case "scan":C.scan=(C.scan||0)+1;_m110Save();if(C.scan>=300)mugAward("B13");break;
  case "manual":if(a&&a.of>0){_m110Add(C,"man",a.n);_m110Save();let all=true;for(let i=0;i<a.of;i++)if(!C.man.includes(i)){all=false;break;}if(all)mugAward("B22");}break;
  case "tutSkip":mugAward("B23");break;
  case "btn":if(M110_BTNS.includes(a)){_m110Add(C,"btn",a);_m110Save();if(M110_BTNS.every(x=>C.btn.includes(x)))mugAward("B24");}break;
  case "belt":mugAward("B25");break;
  case "backup":mugAward("B26");break;
  case "share":C.share=(C.share||0)+1;_m110Save();if(C.share>=5)mugAward("B27");break;
  case "feedback":mugAward("B28");break;
  case "musicOff":if(R&&_m110InPlay()){if(!R.id)R.id=Date.now();if(_m110Add(C,"mr",R.id,8)>=3)mugAward("B29");_m110Save();}break;
  case "zoom":{if(!R||!_m110InPlay()||typeof zoomStep==="undefined")break;try{if(zoomStep===ZOOM_STEPS.length-1&&!zoomOut)R.zi=1;if(zoomStep===0&&zoomOut>0&&!canZoomOut())R.zo=1;}catch(e){}if(R.zi&&R.zo)mugAward("B30");break;}
  case "recruit":mugAward("B31");break;
  case "buy":if(a&&a.left===0)mugAward("B32");break;
  case "sell":if(R){R.sd=(R.sd||0)+1;if(R.sd>=25)mugAward("B33");}break;
  case "throw":if(R&&a&&_m110Add(R,"th",a.id||a.name,40)>=10)mugAward("B35");break;
  case "placeTrap":mugAward("B36");break;
  case "trapSeen":mugAward("B37");break;
  case "dadism":if(R&&a&&_m110Add(R,"dz",a,40)>=10)mugAward("B38");break;
  case "fountain":mugAward("B39");break;
 }}
/* ---------- the MUG EARNED card ---------- */
function _m110Busy(){
 try{if(typeof pendingMenu!=="undefined"&&pendingMenu)return true;if(typeof pendingConfirm!=="undefined"&&pendingConfirm)return true;}catch(e){}
 if(typeof document==="undefined")return true;
 for(const id of["m59end","m12save","m12ios","m43man","m18share","m81snd","m83mug","m42fb","dadsel","titlecov","m96diff","barcfg","splash"]){const el=document.getElementById(id);if(!el)continue;
  if(id==="splash"||id==="dadsel"||id==="titlecov"||id==="m96diff"){if(getComputedStyle(el).display!=="none")return true;}else if(el.classList.contains("show"))return true;}
 try{if(typeof _m45!=="undefined"&&_m45&&_m45.el&&_m45.el.classList.contains("show"))return true;}catch(e){}
 if(!_m110InPlay())return true;
 try{for(const e of game.enemies||[])if(e&&e.isBoss&&e.hp>0&&game.vis&&game.vis[e.y]&&game.vis[e.y][e.x])return true;}catch(e){}
 return false;}
var _m110Card=null,_m110Hide=0;
function _m110Flush(){const c=document.getElementById("m110card");if(!c)return;
 if(_m110Card){if(Date.now()>=_m110Hide||_m110Busy())_m110Close();return;}
 if(!_m110Q.length||_m110Busy())return;
 const m=_m110Q.shift();_m110Card=m;_m110Hide=Date.now()+6000;
 c.className="m110-"+m.t+" show";
 c.innerHTML='<div class="m110-mug">'+_m110Svg(true)+'</div><div class="m110-txt"><b>MUG EARNED</b><span class="m110-tier">'+m.t.toUpperCase()+'</span><span class="m110-name">'+_m83Esc(m.name)+'</span><i>'+_m83Esc(m.line)+'</i></div>';
 if(typeof markDirty==="function")markDirty();}
function _m110Close(){const c=document.getElementById("m110card");_m110Card=null;if(c){c.classList.remove("show");c.innerHTML="";}if(typeof markDirty==="function")markDirty();}
/* ---------- the shelf ---------- */
/* a mug: earned = full tier color with steam; unearned = shadowed body with a "?" */
function _m110Svg(on){
 return '<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false">'+
 (on?'<path d="M13 7c0-2 2-2 2-4M18 7c0-2 2-2 2-4M23 7c0-2 2-2 2-4" fill="none" stroke="#c9ced8" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>':'')+
 '<path d="M8 10h20v19a5 5 0 0 1-5 5h-10a5 5 0 0 1-5-5z" fill="'+(on?'currentColor':'#20232b')+'" stroke="currentColor" stroke-width="1.5"/>'+
 '<path d="M28 14h3a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-3" fill="none" stroke="'+(on?'currentColor':'#20232b')+'" stroke-width="4"/>'+
 '<path d="M28 14h3a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-3" fill="none" stroke="currentColor" stroke-width="1"/>'+
 '<rect x="8" y="9" width="20" height="3" rx="1" fill="'+(on?'#ffffff':'currentColor')+'" opacity=".55"/>'+
 (on?'<path d="M18 19l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.5 3.5-.5z" fill="#1b1d24" opacity=".55"/>':
  '<text x="18" y="26" text-anchor="middle" font-size="9" font-weight="bold" font-family="monospace" fill="#5b606e">?</text>')+'</svg>';}
const M83_SVG=_m110Svg(false);
function _m83Render(){
 const b=document.getElementById("m83body");if(!b)return;
 const E=_m110Load().e,tot=mugTotal(),got=mugEarnedCount();
 let h='<p>Every mug on this shelf is earned. The shadowed ones will not say how. You will know it when it happens. Probably. Tap an earned mug to turn it over and read the fine print.</p>'+
  '<p class="m83-count"><b>'+got+'</b> of <b>'+tot+'</b> earned</p>';
 for(const r of MUG_TIERS){const L=_m110Tier(r.k),g=L.filter(m=>E[m.n]).length;
  h+='<section class="m83-tier m83-'+r.k+'" aria-label="'+r.name+' mugs"><h2><span class="m83-sw"></span>'+r.name+' <small>'+g+' / '+L.length+' mugs</small></h2><p class="dim">'+_m83Esc(r.sub)+'</p><div class="m83-grid">';
  for(const m of L){const on=!!E[m.n];
   if(on)h+=_m110Fc(r,m,E[m.n]);/* MOB-110 (KBP 2026-12-02): earned mugs flip like flash cards */
   else h+='<div class="m83-mug" title="??? (not earned)" aria-label="'+r.name.toLowerCase()+' mug '+m.n+': not earned">'+M83_SVG+'<span>???</span></div>';}/* MOB-110 (KBP 2026-12-02): every mug stays "???" until earned */
  h+='</div></section>';}
 h+='<p class="m83-note">'+_m83Esc(M83_NOTES[Date.now()%M83_NOTES.length])+'</p>';
 b.innerHTML=h;}
/* MOB-110 flash card: front = mug, name, line, date (unchanged look); back = what it was earned for */
function _m110How(t){t=String(t||"").trim();return t?t.charAt(0).toUpperCase()+t.slice(1)+(/[.!?]$/.test(t)?"":"."):"Reasons unclear. The mug is not giving them up.";}
function _m110Fc(r,m,dt){
 const lbl=r.name.toLowerCase()+' mug '+m.n+', '+m.name+', earned '+dt;
 return '<button type="button" class="m83-mug m110-on m110-fc" data-m110f="'+_m83Esc(m.n)+'" aria-pressed="false" title="'+_m83Esc(m.name+": "+m.line+" (tap to turn over)")+'" aria-label="'+_m83Esc(lbl+'. Tap to read what it was earned for.')+'">'+
  '<span class="m110-in"><span class="m110-face m110-front">'+_m110Svg(true)+'<span class="m110-nm">'+_m83Esc(m.name)+'</span><span class="m110-ln">'+_m83Esc(m.line)+'</span><span class="m110-dt">'+_m83Esc(dt)+'</span></span>'+
  '<span class="m110-face m110-back" aria-hidden="true"><span class="m110-bh">EARNED FOR</span><span class="m110-bw">'+_m83Esc(_m110How(m.how))+'</span><span class="m110-bd">Shelved <b>'+_m83Esc(dt)+'</b></span><span class="m110-bt">'+_m83Esc(m.n)+' &middot; '+r.name+'</span></span></span></button>';}
function _m110Flip(c){if(!c)return;const on=!c.classList.contains("m110-flip");c.classList.toggle("m110-flip",on);c.setAttribute("aria-pressed",on?"true":"false");
 const f=c.querySelector(".m110-front"),b=c.querySelector(".m110-back");if(f)f.setAttribute("aria-hidden",on?"true":"false");if(b)b.setAttribute("aria-hidden",on?"false":"true");}
function openMugs(){
 const s=document.getElementById("m83mug");if(!s)return;
 if(typeof setMoreOpen==="function"&&typeof _m8More!=="undefined"&&_m8More)setMoreOpen(false);
 _m110Reload();_m83Open=true;_m83Render();s.classList.add("show");
 const p=s.querySelector(".m83-panel");if(p)p.scrollTop=0;
 const c=s.querySelector(".m83-close");if(c)try{c.focus({preventScroll:true});}catch(e){}}
function closeMugs(){const s=document.getElementById("m83mug");if(!s)return;_m83Open=false;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}/* focus must leave the hidden sheet, or its keydown guard would swallow game keys */if(typeof markDirty==="function")markDirty();}
(function(){
 const s=document.getElementById("m83mug");
 if(s){
  s.addEventListener("click",ev=>{if(ev.target===s){closeMugs();return;}const b=ev.target.closest("[data-m83]");if(b&&b.dataset.m83==="close"){closeMugs();return;}const f=ev.target.closest("[data-m110f]");if(f&&s.contains(f))_m110Flip(f);});
  s.addEventListener("keydown",ev=>{if(ev.key==="Escape"){closeMugs();ev.preventDefault();}ev.stopPropagation();});}
 /* While the shelf is open, game keys must not leak to the document handler. */
 document.addEventListener("keydown",ev=>{if(_m83Open&&s&&!s.contains(ev.target)){if(ev.key==="Escape")closeMugs();ev.stopImmediatePropagation();ev.preventDefault();}},true);
 document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-m83open]");if(b){ev.preventDefault();openMugs();}});
 const c=document.getElementById("m110card");
 if(c)c.addEventListener("click",ev=>{ev.stopPropagation();_m110Close();});
 setInterval(_m110Flush,700);
})();
