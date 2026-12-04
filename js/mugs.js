/* =======================================================================
   Mugs of Pride (#m83mug): the achievement shelf.
   MOB-83 (run 1) built the shelf as 100 shadowed "???" mugs. MOB-110 (run 2a, KBP approved the list 2026-12-01):
   the 101 mugs live in MUGS (js/data.js); earned mugs are kept for life in localStorage "sda_mugs_v1"
   ({e:{"B01":"YYYY-MM-DD",...}, c:{lifetime counters}}; added to Save Backup in js/durable.js); per-run counters
   live in game.mugRun (saved with the run; a missing field reads as {}). The game files report events through
   mugEv(name,arg) -> mugNote(name,arg); run 2a wires the 40 bronze mugs, MOB-116 the 30 silver ones (gold and platinum next).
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
function _m110Clock(){const d=_m110D(),h=d.getHours(),w=d.getDay();if(w===0&&h>=18&&h<22)mugAward("B20");
 if(d.getMonth()===2&&d.getDate()===20)mugAward("S20");/* MOB-116: March 20, device date */
 const C=_m110Load().c,t=_m110Day(d);if(C.ld!==t){const y=_m110Day(new Date(d.getFullYear(),d.getMonth(),d.getDate()-1));C.ds=(C.ld===y)?(C.ds||0)+1:1;C.ld=t;_m110Save();}if((C.ds|0)>=7)mugAward("S21");}
var _m110Ph=null;/* thermostat phantoms alive on the current floor: {g,depth,list} (transient) */
function _m110Turn(){
 const R=_m110Run();if(!R)return;_m110Clock();
 try{if(game.floor&&game.floor.grid[game.py]&&game.floor.grid[game.py][game.px]===2){R.wd=(R.wd||0)+1;if(R.wd>=10)mugAward("B34");}}catch(e){}
 const alive=(game.enemies||[]).filter(e=>e&&e.def&&e.def.id==="thermostat_phantom"&&e.hp>0);
 if(_m110Ph&&_m110Ph.g===game&&_m110Ph.depth===game.depth){for(const e of _m110Ph.list)if(!alive.includes(e)){mugAward("B14");break;}}
 _m110Ph={g:game,depth:game.depth,list:alive};
 _m116Turn(R);}
/* ---------- MOB-116: the 30 silver mugs ----------
   Lifetime counters in sda_mugs_v1 c: ld/ds (last day played, days in a row), rc (recipes learned), cl (Dads played),
   al (companions recruited), lk (locked doors opened: key, picked, kicked), cb (comedy breaks), hd (hidden doors found by
   SCAN), gv (Graveyard entries; starts from the Graveyard list the first time). Per-run counters in game.mugRun: k5/s5
   (kills seen / kills since Dad last lost HP), kr, fs/fa (floor started / floor attacked on), cpI/cpN (companion and
   floors in a row), cg (floors finished in Cargo Shorts), sp (moolah spent at vendors). Transient: _m116B (bosses alive),
   _m116Hp, and game._m116Pl/_m116Lk/_m116Tp set in js/game.js (never saved). */
const M116_CARGO=["pt_legs","cargo_compression","cargo_singularity"];/* Cargo Shorts and the two pieces crafted from them */
var _m116B=null,_m116Hp=null,_m116Bn=-1,_m116Mc=null;
/* S18: the most bag slots gear can add (best cap piece per armor slot + the best cap charm twice); 10 today */
function _m116MaxCap(){if(_m116Mc!==null)return _m116Mc;const sl={};let ch=0;
 const see=(o,k)=>{if(!o||!(o.cap>0))return;if(k==="charm"){ch=Math.max(ch,o.cap);return;}const s=k==="weapon"?"weapon":o.slot;if(!s)return;sl[s]=Math.max(sl[s]||0,o.cap);};
 try{(typeof ARMORS!=="undefined"?ARMORS:[]).forEach(o=>see(o,"armor"));(typeof CHARMS!=="undefined"?CHARMS:[]).forEach(o=>see(o,"charm"));(typeof WEAPONS!=="undefined"?WEAPONS:[]).forEach(o=>see(o,"weapon"));
  (typeof RECIPES!=="undefined"?RECIPES:[]).forEach(r=>{if(r&&r.out)see(r.out,r.out.kind);});}catch(e){}
 let n=ch*2;for(const k in sl)n+=sl[k];_m116Mc=n;return n;}
/* S04: every creature of one biome (the goldfish's "water" does not count) is in the Bestiary */
function _m116Bio(){if(typeof CREATURES==="undefined"||typeof discovered==="undefined"||!discovered)return;const n=Object.keys(discovered).length;if(n===_m116Bn)return;_m116Bn=n;
 const B={};for(const c of CREATURES){if(!c||!c.biome||c.biome==="water")continue;(B[c.biome]=B[c.biome]||[]).push(c.id);}
 for(const b in B)if(B[b].every(id=>discovered[id])){mugAward("S04");return;}}
/* a boss alive at the last check and gone now was defeated (S01; gold mugs will reuse "bossDown") */
function _m116Boss(){const g=game,alive=(g.enemies||[]).filter(e=>e&&e.isBoss&&e.hp>0);
 if(_m116B&&_m116B.g===g&&_m116B.depth===g.depth)for(const e of _m116B.list)if(!alive.includes(e))mugNote("bossDown",e.def&&e.def.id);
 _m116B={g,depth:g.depth,list:alive};}
function _m116Turn(R){
 try{const d=game.depth|0;if(d>=11)mugAward("S02");if(d>=50)mugAward("S03");if(d>=30&&game.diff&&(game.diff.id==="hoa_approved"||game.diff.id==="dad_mode"))mugAward("S30");}catch(e){}
 try{_m116Boss();}catch(e){}
 try{const k=game.kills|0;if(typeof R.k5!=="number"||R.k5>k)R.k5=k;const hurt=!!(_m116Hp&&_m116Hp.g===game&&game.hp<_m116Hp.hp);
  R.s5=hurt?0:(R.s5||0)+(k-R.k5);R.k5=k;_m116Hp={g:game,hp:game.hp};if(R.s5>=10)mugAward("S05");}catch(e){}
 try{_m116Bio();}catch(e){}
 try{const K=game.knownRecipes||[];if(K.length!==R.kr){R.kr=K.length;const C=_m110Load().c,n0=Array.isArray(C.rc)?C.rc.length:0;let n=n0;for(const x of K)n=_m110Add(C,"rc",x);if(n!==n0)_m110Save();if(n>=25)mugAward("S13");}}catch(e){}
 try{if(typeof SLOTS!=="undefined"&&game.equip&&SLOTS.every(s=>game.equip[s]))mugAward("S22");}catch(e){}
 try{const mc=_m116MaxCap();if(mc>0&&typeof invCap==="function"&&typeof gearSum==="function"&&game.inv.length>=invCap()&&gearSum("cap")>=mc)mugAward("S18");}catch(e){}}
/* floor finished (before the stairs move Dad): S01 check, S12, S16, S23, S24 */
function _m116Floor(R,dep){try{_m116Boss();}catch(e){}
 if(typeof hasStatus==="function"&&hasStatus("ashy"))mugAward("S12");
 if(!game.ascent&&R.fs===dep&&R.fa!==dep)mugAward("S24");R.fs=dep+1;
 const A=game.ally;if(A&&A.following&&A.hp>0){if(R.cpI===A.defId)R.cpN=(R.cpN||0)+1;else{R.cpI=A.defId;R.cpN=1;}if(R.cpN>=10)mugAward("S16");}else{R.cpI=null;R.cpN=0;}
 const L=game.equip&&game.equip.legs;if(L&&M116_CARGO.includes(L.id)){R.cg=(R.cg||0)+1;if(R.cg>=30)mugAward("S23");}}
function _m116Die(k){
 if(game._m116Pl||(typeof game._m116Lk==="number"&&game.turn-game._m116Lk<=1))mugAward("S06");
 if(k==="thirst"&&((game.fountains||[]).some(f=>f&&f.charges>0)||(game.healFountains||[]).some(f=>f&&f.charges>0)))mugAward("S07");
 if(game.statuses&&game.statuses.hangry)mugAward("S08");
 if(k==="trap"&&game._m116Tp&&game._m116Tp.placed)mugAward("S09");}
function mugNote(n,a){
 const R=_m110Run(),C=_m110Load().c;let d;
 switch(n){
  case "start":{d=_m110D();const h=d.getHours();if(h<4)mugAward("B17");if(h>=5&&h<7)mugAward("B18");_m110Clock();_m110Ph=null;_m116B=null;_m116Hp=null;
   if(R)R.fs=1;if(game&&game.cls&&game.cls.id){_m110Add(C,"cl",game.cls.id);_m110Save();if(C.cl.length>=7)mugAward("S25");}break;}
  case "continue":mugAward("B40");_m110Clock();_m110Ph=null;_m116B=null;_m116Hp=null;break;
  case "turn":_m110Turn();break;
  case "floorDone":{if(!R)break;_m116Floor(R,a);if(a===1&&!game.ascent)mugAward("B01");d=_m110D();const w=d.getDay();if(w>=1&&w<=5&&d.getHours()===12)mugAward("B19");break;}
  case "level":if(R&&game.level>=2)mugAward("B04");break;
  case "die":{if(!R||game._m116Died)break;game._m116Died=true;/* MOB-116: count one death per run (a trap death also reached die() a second time as "thirst"; MOB-120) */const k=(a&&a.kind)||"";mugAward("B02");_m116Die(k);if(a&&a.depth===1)mugAward("B03");if(k==="garage")mugAward("B08");if(k==="knee")mugAward("B15");if(k==="boss")mugAward("B16");if(_m110D().getDay()===1)mugAward("B21");break;}
  case "pick":if(R&&a&&_m110Add(R,"pk",(a.kind||"")+":"+(a.id||a.name||""),60)>=25)mugAward("B05");break;
  case "craftFail":mugAward("B06");break;
  case "craftOk":mugAward("B07");if(a&&a.tier===2)mugAward("S14");break;
  case "note":C.notes=(C.notes||0)+1;_m110Save();if(C.notes>=10)mugAward("B09");break;
  case "food":if(R&&_m110D().getHours()<3)mugAward("S19");if(R&&a&&_m110Add(R,"fd",a.id||a.name,40)>=10)mugAward("B10");break;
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
  case "recruit":mugAward("B31");if(typeof game!=="undefined"&&game&&game.ally&&game.ally.defId){_m110Add(C,"al",game.ally.defId);_m110Save();if(C.al.length>=((typeof ALLIES!=="undefined"&&ALLIES.length)||5))mugAward("S15");}break;
  case "buy":if(a&&a.left===0)mugAward("B32");if(R&&a&&a.price>0){R.sp=(R.sp||0)+a.price;if(R.sp>=5000)mugAward("S17");}break;
  case "sell":if(R){R.sd=(R.sd||0)+1;if(R.sd>=25)mugAward("B33");}break;
  case "throw":if(R)R.fa=game.depth;if(R&&a&&_m110Add(R,"th",a.id||a.name,40)>=10)mugAward("B35");break;
  case "placeTrap":mugAward("B36");break;
  case "trapSeen":mugAward("B37");break;
  case "dadism":if(R&&typeof DADISMS!=="undefined"){const z=DADISMS.find(x=>x.id===a);if(z&&z.kind!=="buff"&&z.kind!=="heal"&&z.kind!=="scan")R.fa=game.depth;}if(R&&a&&_m110Add(R,"dz",a,40)>=10)mugAward("B38");break;
  case "fountain":mugAward("B39");break;
  /* MOB-116 silver */
  case "attack":if(R)R.fa=game.depth;break;
  case "bossDown":if(a==="garage_entity")mugAward("S01");break;
  case "lockOpen":C.lk=(C.lk||0)+1;_m110Save();if(C.lk>=100)mugAward("S28");break;
  case "allyBlast":mugAward("S10");break;
  case "boomSurvived":mugAward("S11");break;
  case "comedy":C.cb=(C.cb||0)+1;_m110Save();if(C.cb>=10)mugAward("S27");break;
  case "hiddenDoor":C.hd=(C.hd||0)+1;_m110Save();if(C.hd>=100)mugAward("S29");break;
  case "grave":{if(typeof C.gv!=="number"){let n=0;try{n=(typeof loadGraveyard==="function")?loadGraveyard().length:0;}catch(e){}C.gv=n;}C.gv++;_m110Save();if(C.gv>=25)mugAward("S26");break;}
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
