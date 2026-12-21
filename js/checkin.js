/* =======================================================================
   MOB-147 (2026-12-15, KBP request): Check-ins, the game's feedback loop.
   1. Spot a player who got stuck. Detectors run on this device only, by wrapping existing game functions
      (no core file is edited, so the harness never sees this file):
        bump          walked into the same wall 4 times in a row
        deadtap       3 map taps in 8 s that did nothing (no move, no path, no card)
        bounce:<x>    opened a panel 3 times in 2 min and closed it within 4 s with nothing done
                      (x = inv, dad, best, codex, shop, more, belt; the MAP is left out: peeking at it is normal)
        scancancel    armed SCAN 3 times in 3 min and cancelled it without tapping anything
        death:<n>     tapped out on Floor n twice within 14 days
        abandon       started a new run while a run on Floor 3+ was saved
        quit:<x>      the page closed while a shop, a question card, or a throw/trap aim was open
        error:<h>     the same script error twice in one session
   2. Ask about it, at most once every 7 days per device: a memo card says what the game saw, then makes one
      guess that is wrong on purpose (players correct a wrong guess more readily than they fill in a blank form).
   3. A reply is posted to the existing Field Report Google Form (js/feedback.js FEEDBACK_FORM) with
      "[CHECKIN:<cause>]" at the start of "What happened?". Offline replies wait in a queue and go later.
      The nightly notes run files these rows in feedback-loop/corrections.md (rules: feedback-loop/RULES.md).
   4. When a fix ships, add {cause, since:"YYYY-MM-DD", mob:"MOB-NN"} to CI_FIXED. A player who hit that cause before
      `since` gets one line, "Hey, this is fixed.", with a Still broken button that posts "[STILL:<cause>]".
      A cause seen again after its fix date can be asked about again.
   Storage: localStorage "sda_checkin_v1" (random device tag, event log, last message time, reply queue).
   Off switches: the card's "Stop asking" (saved), or ?noci in the URL (tests). Loaded after mugs.js; not in the harness ORDER.
   ======================================================================= */
var CI_KEY="sda_checkin_v1";
var CI_WEEK=7*24*3600*1000;      // never more than one card per device per 7 days
var CI_DELAY=3*60*1000;          // an event waits 3 minutes before it can be asked about
var CI_SESSION_MIN=20*1000;      // and never in the first 20 s after the page loads
/* Fixed causes. A cause ending in "*" matches every cause that starts with the text before it ("death:*").
   Example: {cause:"bounce:belt",since:"2026-12-20",mob:"MOB-150"} */
var CI_FIXED=[];
var _ciOff=(function(){try{return /[?&]noci\b/.test(location.search);}catch(e){return false;}})();
var _ciT0=Date.now(),_ciOpen=false,_ciCur=null,_ciInTap=false,_ciTapMoved=false;
var CI_LABEL={inv:"the BAG",dad:"the Dad sheet",best:"the Bestiary",codex:"the Codex",shop:"the shop",more:"the MORE drawer",belt:"the Tool Belt"};
var CI_GUESS={
 bump:["Guessing you were trying to dig a new hallway with your forehead?","Guessing you were testing the drywall on behalf of the HOA?"],
 deadtap:["Guessing you were swatting a fly that landed on the screen?","Guessing you were trying to pet the floor tiles?"],
 bounce:["Guessing you were just admiring the font in there?","Guessing you were looking for the Wi-Fi password in there?","Guessing it was too tidy in there and that felt suspicious?"],
 scancancel:["Guessing you wanted SCAN to find your reading glasses?","Guessing the SCAN button just looked lonely?"],
 death:["Guessing the floor was too easy and you got bored?","Guessing you were letting the creatures win to build their confidence?"],
 abandon:["Guessing the old Dad needed a nap more than he needed a quest?","Guessing the old Dad's cargo shorts were simply out of style?"],
 quit:["Guessing the prices made you need to lie down?","Guessing the game was going too well and you wanted to quit while ahead?"],
 error:["Guessing you broke it on purpose to see if anyone was watching? (Someone was.)","Guessing you were stress-testing it for a government contract?"]};
var CI_NOTES=["Crayon on the back of the memo: “you are doing grate dad”",
 "Sticky note: “Thanks for telling us. Most people just sigh at the screen and keep going.”",
 "Written in the margin: “Reminder: you are allowed to sit down for this.”"];

function _ciNow(){return Date.now();}
/* Random device tag. crypto, not Math.random: the game's Math.random stream (and seeded tests) must not shift. */
function _ciNewId(){const a="abcdefghijklmnopqrstuvwxyz0123456789";let id="";
 try{const r=new Uint8Array(8);crypto.getRandomValues(r);for(let i=0;i<8;i++)id+=a[r[i]%36];return id;}catch(e){}
 const t=(Date.now()+performance.now()).toString(36).replace(/\W/g,"");return (t+"00000000").slice(-8);}
function _ciLoad(){let s=null;try{s=JSON.parse(localStorage.getItem(CI_KEY));}catch(e){}
 if(!s||typeof s!=="object")s={};
 if(typeof s.id!=="string"||!/^[a-z0-9]{8}$/.test(s.id))s.id=_ciNewId();
 if(!s.ev||typeof s.ev!=="object")s.ev={};if(!s.fixed||typeof s.fixed!=="object")s.fixed={};
 if(!s.deaths||typeof s.deaths!=="object")s.deaths={};if(!Array.isArray(s.q))s.q=[];
 if(typeof s.last!=="number")s.last=0;s.off=!!s.off;return s;}
function _ciSave(s){try{localStorage.setItem(CI_KEY,JSON.stringify(s));}catch(e){}}
function _ciActive(){if(_ciOff)return false;try{return !_ciLoad().off;}catch(e){return false;}}
function _ciDepth(){return (typeof game!=="undefined"&&game&&game.depth)?game.depth:0;}
function _ciPlay(){return typeof mode!=="undefined"&&typeof State!=="undefined"&&mode===State.PLAY&&typeof game!=="undefined"&&!!game;}
function _ciFixFor(cause){for(const f of CI_FIXED){if(!f||!f.cause)continue;const c=String(f.cause);
  if(c.endsWith("*")?cause.indexOf(c.slice(0,-1))===0:c===cause)return f;}return null;}
function _ciSince(f){const t=Date.parse(f.since+"T00:00:00");return isFinite(t)?t:0;}
/* Record one stuck event. saw = what the card says the game saw; detail = extra evidence for the report. */
function ciNote(cause,saw,detail){if(!_ciActive())return;const s=_ciLoad(),now=_ciNow();let e=s.ev[cause];
 const f=_ciFixFor(cause);
 if(e&&f&&e.first<_ciSince(f)&&now>=_ciSince(f)){e.prevFirst=e.first;e.first=now;e.n=0;e.asked=0;e.afterFix=f.since;}/* hit again after the fix: may ask again */
 if(!e){e=s.ev[cause]={first:now,n:0,asked:0};}
 e.last=now;e.n=(e.n||0)+1;e.depth=_ciDepth();e.saw=String(saw||"").slice(0,200);e.detail=String(detail||"").slice(0,200);
 const keys=Object.keys(s.ev);if(keys.length>40){keys.sort((a,b)=>(s.ev[a].last||0)-(s.ev[b].last||0));for(const k of keys.slice(0,keys.length-40))delete s.ev[k];}
 _ciSave(s);}

/* ---------- detectors ---------- */
function _ciSnap(){const g=game;return {px:g?g.px:0,py:g?g.py:0,turn:g?(g.turn||0):0,depth:g?g.depth:0,play:_ciPlay(),
 ask:(typeof pendingConfirm!=="undefined"&&!!pendingConfirm)||(typeof pendingMenu!=="undefined"&&!!pendingMenu)};}
function _ciSame(a,b){return a.play&&b.play&&a.px===b.px&&a.py===b.py&&a.turn===b.turn&&a.depth===b.depth&&!(b.ask&&!a.ask);}
var _ciBump={dx:9,dy:9,n:0,t:0};
function _ciAfterMove(dx,dy,pre){if(_ciInTap)_ciTapMoved=true;if(!dx&&!dy)return;const post=_ciSnap();const now=_ciNow();
 if(!_ciSame(pre,post)||(typeof _thOpen!=="undefined"&&_thOpen)/* MOB-142: he walked into a thermostat, on purpose */){_ciBump.n=0;return;}
 if(now-_ciBump.t<250)return;/* held key auto-repeat is not four separate attempts */
 if(_ciBump.dx!==dx||_ciBump.dy!==dy||now-_ciBump.t>8000)_ciBump={dx,dy,n:0,t:now};
 _ciBump.n++;_ciBump.t=now;
 if(_ciBump.n>=4){_ciBump.n=0;ciNote("bump","Saw you walk into the same wall 4 times in a row on Floor "+post.depth+".","dir "+dx+","+dy+" at "+post.px+","+post.py);}}
var _ciTaps=[];
function _ciOverlayUp(){return (typeof ovInv!=="undefined"&&(ovInv||ovDad||ovBest||ovMap||ovCodex||ovInstr||ovGrave||shopOpen))||
 (typeof aiming!=="undefined"&&(aiming||placing))||(typeof inspectOn!=="undefined"&&inspectOn);}
function _ciScanPopUp(){try{const p=document.getElementById("scanpop");return !!p&&(p.classList.contains("show")||p.classList.contains("on")||getComputedStyle(p).display!=="none");}catch(e){return false;}}
function _ciAfterTap(pre,wasScan){if(wasScan||_ciTapMoved)return;const post=_ciSnap();
 if(!_ciSame(pre,post)||post.ask)return;if(game&&((game.clickPath&&game.clickPath.length)||game.clickDoor))return;
 if(_ciOverlayUp()||_ciScanPopUp()||(typeof _thOpen!=="undefined"&&_thOpen)/* MOB-142 */)return;
 const now=_ciNow();if(_ciTaps.length&&now-_ciTaps[_ciTaps.length-1]<200)return;
 _ciTaps.push(now);_ciTaps=_ciTaps.filter(t=>now-t<=8000);
 if(_ciTaps.length>=3){_ciTaps=[];ciNote("deadtap","Saw 3 taps on the map within a few seconds on Floor "+post.depth+" that did not move Dad.","at "+post.px+","+post.py);}}
var _ciOv={},_ciBounces={};
function _ciBounce(name){const now=_ciNow();const a=(_ciBounces[name]||[]).filter(t=>now-t<=120000);a.push(now);_ciBounces[name]=a;
 if(a.length>=3){_ciBounces[name]=[];ciNote("bounce:"+name,"Saw you open "+CI_LABEL[name]+" 3 times and close it right away without doing anything.","floor "+_ciDepth());}}
function _ciSig(){const g=game;if(!g)return "";try{return (g.inv?g.inv.length:0)+"|"+JSON.stringify(g.equip||{}).length+"|"+(g.gold||0)+"|"+(g.turn||0);}catch(e){return "";}}
function _ciWatchOverlays(){if(!_ciPlay())return;const now=_ciNow();
 const st={inv:typeof ovInv!=="undefined"&&ovInv,dad:typeof ovDad!=="undefined"&&ovDad,best:typeof ovBest!=="undefined"&&ovBest,
  codex:typeof ovCodex!=="undefined"&&ovCodex,shop:typeof shopOpen!=="undefined"&&shopOpen};
 for(const k in st){const o=_ciOv[k];
  if(st[k]&&!o)_ciOv[k]={t:now,sig:_ciSig()};
  else if(!st[k]&&o){delete _ciOv[k];if(now-o.t<4000&&o.sig===_ciSig())_ciBounce(k);}}}
var _ciMore=null,_ciBelt=null,_ciScanArm=null,_ciScanCancels=[];
function _ciScanCancel(){const now=_ciNow();_ciScanCancels=_ciScanCancels.filter(t=>now-t<=180000);_ciScanCancels.push(now);
 if(_ciScanCancels.length>=3){_ciScanCancels=[];ciNote("scancancel","Saw you arm SCAN 3 times and cancel it without tapping anything.","floor "+_ciDepth());}}
function _ciDeath(){const d=_ciDepth();if(!d||!_ciActive())return;const s=_ciLoad(),now=_ciNow();
 const k=String(d);const a=(s.deaths[k]||[]).filter(t=>now-t<=14*24*3600*1000);a.push(now);s.deaths[k]=a;
 for(const x of Object.keys(s.deaths)){s.deaths[x]=s.deaths[x].filter(t=>now-t<=14*24*3600*1000);if(!s.deaths[x].length)delete s.deaths[x];}
 _ciSave(s);
 if(a.length>=2){const cls=(game&&game.cls&&game.cls.name)||"";ciNote("death:"+d,"Saw Dad tap out on Floor "+d+" "+a.length+" times in the last two weeks.",cls?"last as "+cls:"");}}
var _ciErr={};
function _ciError(msg){msg=String(msg||"").replace(/\s+/g," ").slice(0,120);if(!msg||/^Script error\.?$/i.test(msg))return;
 let h=0;for(let i=0;i<msg.length;i++)h=(h*31+msg.charCodeAt(i))>>>0;const k=(h%46656).toString(36);
 _ciErr[k]=(_ciErr[k]||0)+1;if(_ciErr[k]===2)ciNote("error:"+k,"Saw the game trip over its own shoelaces twice (a script error) on Floor "+_ciDepth()+".",msg);}

function _ciWrap(name,make){try{const f=window[name];if(typeof f!=="function")return false;const w=make(f);w._ciOrig=f;window[name]=w;return true;}catch(e){return false;}}
function _ciInstall(){
 _ciWrap("tryMove",f=>function(dx,dy){const pre=_ciSnap();const r=f.apply(this,arguments);try{_ciAfterMove(dx,dy,pre);}catch(e){}return r;});
 _ciWrap("canvasTap",f=>function(ev,touchy){const pre=_ciSnap();const wasScan=typeof scanPick!=="undefined"&&!!scanPick;const r0=_ciInTap;_ciInTap=true;_ciTapMoved=false;let r;
  try{r=f.apply(this,arguments);}finally{_ciInTap=r0;}try{if(pre.play)_ciAfterTap(pre,wasScan);}catch(e){}return r;});
 _ciWrap("syncOverlays",f=>function(){const r=f.apply(this,arguments);try{_ciWatchOverlays();}catch(e){}return r;});
 _ciWrap("setMoreOpen",f=>function(on){const was=typeof _m8More!=="undefined"&&_m8More;const r=f.apply(this,arguments);try{const now_=typeof _m8More!=="undefined"&&_m8More;
  if(!was&&now_)_ciMore={t:_ciNow(),acted:false};else if(was&&!now_&&_ciMore){const m=_ciMore;_ciMore=null;if(!m.acted&&_ciNow()-m.t<4000&&_ciPlay())_ciBounce("more");}}catch(e){}return r;});
 _ciWrap("barAction",f=>function(a){if(_ciMore&&a!=="more")_ciMore.acted=true;return f.apply(this,arguments);});
 _ciWrap("openBarCfg",f=>function(on){const was=typeof _barCfgOpen!=="undefined"&&_barCfgOpen;const changed=typeof _barCfgChanged!=="undefined"&&!!_barCfgChanged;const r=f.apply(this,arguments);
  try{const now_=typeof _barCfgOpen!=="undefined"&&_barCfgOpen;if(!was&&now_)_ciBelt={t:_ciNow()};else if(was&&!now_&&_ciBelt){const b=_ciBelt;_ciBelt=null;if(!changed&&_ciNow()-b.t<6000&&_ciPlay())_ciBounce("belt");}}catch(e){}return r;});
 _ciWrap("setScanPick",f=>function(on){const was=typeof scanPick!=="undefined"&&!!scanPick;const r=f.apply(this,arguments);
  try{if(!was&&on)_ciScanArm=_ciNow();else if(was&&!on){if(!_ciInTap&&_ciPlay())_ciScanCancel();_ciScanArm=null;}}catch(e){}return r;});
 _ciWrap("die",f=>function(){const before=typeof mode!=="undefined"?mode:null;const r=f.apply(this,arguments);try{if(before!==State.DEAD&&mode===State.DEAD)_ciDeath();}catch(e){}return r;});
 _ciWrap("newRun",f=>function(){let saved=null;try{if(typeof mode!=="undefined"&&mode!==State.PLAY)saved=JSON.parse(localStorage.getItem(SAVE_KEY));}catch(e){}
  const r=f.apply(this,arguments);
  try{if(saved&&saved.depth>=3)ciNote("abandon","Saw you start a new run while a run on Floor "+saved.depth+" was still saved.","old run floor "+saved.depth+(saved.clsId?" as "+saved.clsId:""));}catch(e){}return r;});
 try{window.addEventListener("pagehide",()=>{try{if(!_ciPlay()||!(game.turn>0))return;
  let k="",what="";if(typeof shopOpen!=="undefined"&&shopOpen){k="shop";what="the shop";}
  else if(typeof aiming!=="undefined"&&(aiming||placing)){k="aim";what=aiming?"a throw aim":"a trap placement";}
  else if((typeof pendingConfirm!=="undefined"&&pendingConfirm)||(typeof pendingMenu!=="undefined"&&pendingMenu)){k="question";what="a question card";}
  if(k)ciNote("quit:"+k,"Saw the game close on Floor "+game.depth+" while "+what+" was open.","turn "+game.turn);}catch(e){}});}catch(e){}
 try{window.addEventListener("error",ev=>{try{const fn=String(ev&&ev.filename||"");if(fn&&fn.indexOf(location.origin)!==0)return;_ciError(ev&&ev.message);}catch(e){}});
  window.addEventListener("unhandledrejection",ev=>{try{const r=ev&&ev.reason;_ciError(r&&r.message?r.message:String(r));}catch(e){}});
  const cw=console.warn;console.warn=function(){try{const a=arguments;if(a&&String(a[0]).indexOf("render skipped frame")===0)_ciError("render skipped frame: "+String(a[1]&&a[1].message||a[1]));}catch(e){}return cw.apply(console,arguments);};}catch(e){}
}

/* ---------- the card ---------- */
function _ciEsc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function _ciHash(t){let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return h;}
function ciGuess(cause,id){const base=cause.split(":")[0];const pool=CI_GUESS[base]||CI_GUESS.bounce;return pool[_ciHash(String(id)+cause)%pool.length];}
function _ciBusy(){if(_ciOverlayUp())return true;if((typeof pendingConfirm!=="undefined"&&pendingConfirm)||(typeof pendingMenu!=="undefined"&&pendingMenu))return true;
 if(typeof _m8More!=="undefined"&&_m8More)return true;if(typeof _barCfgOpen!=="undefined"&&_barCfgOpen)return true;
 if(typeof _m42Open!=="undefined"&&_m42Open)return true;if(typeof _m43Open!=="undefined"&&_m43Open)return true;
 try{if(document.querySelector("#m12save.show,#m18share.show,#m81snd.show,#m83mug.show,#m137hd.show,#m88sk.show,#m138nb.show,#m140gar.show,#m142th.show,#m12ios.show,#swup.show"))return true;}catch(e){}
 if(game&&game.clickPath&&game.clickPath.length)return true;
 try{if(game.enemies&&game.vis&&game.enemies.some(e=>game.vis[e.y]&&game.vis[e.y][e.x]))return true;}catch(e){}
 return false;}
/* Pick what to show: a "fixed" line first, then the oldest unasked event that has waited CI_DELAY. */
function _ciPick(s,now){
 for(const c of Object.keys(s.ev)){const e=s.ev[c],f=_ciFixFor(c);if(!f||s.fixed[c])continue;const since=_ciSince(f);
  if(since&&now>=since&&e.first<since)return {kind:"fixed",cause:c,ev:e,fix:f};}
 let best=null;for(const c of Object.keys(s.ev)){const e=s.ev[c];if(e.asked||now-(e.last||0)<CI_DELAY)continue;if(!best||e.first<best.ev.first)best={kind:"ask",cause:c,ev:e};}
 return best;}
function ciTryShow(force){if(!_ciActive()||_ciOpen)return false;const now=_ciNow();
 if(!force){if(now-_ciT0<CI_SESSION_MIN)return false;if(!_ciPlay()||_ciBusy())return false;
  try{if(document.visibilityState&&document.visibilityState!=="visible")return false;}catch(e){}}
 const s=_ciLoad();if(!force&&now-s.last<CI_WEEK)return false;const p=_ciPick(s,force?Infinity:now);if(!p)return false;
 s.last=now;if(p.kind==="fixed")s.fixed[p.cause]=now;else p.ev.asked=now;_ciSave(s);
 _ciCur={kind:p.kind,cause:p.cause,saw:p.ev.saw||"",guess:p.kind==="ask"?ciGuess(p.cause,s.id):"",ev:Object.assign({},p.ev),fix:p.fix||null};
 _ciRender("main");const el=document.getElementById("m147ci");if(!el)return false;el.classList.add("show");_ciOpen=true;
 if(typeof markDirty==="function")markDirty();return true;}
function _ciRender(step){const b=document.getElementById("m147body");if(!b||!_ciCur)return;const c=_ciCur;
 const B=(a,t,cls)=>'<button type="button" class="m147-btn'+(cls?" "+cls:"")+'" data-ci="'+a+'">'+t+'</button>';
 const note='<p class="m147-note">'+_ciEsc(CI_NOTES[_ciHash(c.cause)%CI_NOTES.length])+'</p>';
 const foot='<p class="dim m147-foot">Your answer goes to the Field Report form with the game details (version, build, floor, Dad, screen) and a random device tag. No name, no email. You will hear from us at most once a week.</p>';
 if(c.kind==="fixed"){
  if(step==="still"){b.innerHTML='<p>Sorry about that. What did you see this time? (Optional.)</p><textarea id="m147txt" maxlength="500" rows="4" placeholder="It still..."></textarea><div class="m147-row">'+B("sendstill","Send","m147-pri")+B("close","Never mind")+'</div>'+foot;return;}
  b.innerHTML='<p class="m147-big">Hey, this is fixed.</p><p class="dim">(Earlier: '+_ciEsc(c.saw)+')</p><div class="m147-row">'+B("close","Nice","m147-pri")+B("still","Still broken")+'</div>'+note;return;}
 if(step==="nope"){b.innerHTML='<p>'+_ciEsc(c.saw)+'</p><p>What was actually going on?</p><textarea id="m147txt" maxlength="500" rows="4" placeholder="I was trying to..."></textarea><div class="m147-row">'+B("sendnope","Send","m147-pri")+B("back","Back")+'</div>'+foot;return;}
 if(step==="sent"){b.innerHTML='<p class="m147-big">Filed.</p><p>The Department of Dad Affairs thanks you. A real person reads every one of these, usually while standing in front of an open fridge.</p><div class="m147-row">'+B("close","Back to the descent","m147-pri")+'</div>';return;}
 if(step==="off"){b.innerHTML='<p>Understood. No more memos from this office. (The Field Report form in FEEDBACK still works whenever you want it.)</p><div class="m147-row">'+B("close","Close","m147-pri")+'</div>';return;}
 b.innerHTML='<p class="m147-big">'+_ciEsc(c.saw)+'</p><p class="m147-guess">'+_ciEsc(c.guess)+'</p><div class="m147-row">'+B("yep","Yep, that's it")+B("nope","Nope. Actually...","m147-pri")+'</div><div class="m147-row">'+B("close","Not now")+B("off","Stop asking","m147-quiet")+'</div>'+note+foot;}
function ciClose(){const el=document.getElementById("m147ci");if(el)el.classList.remove("show");_ciOpen=false;_ciCur=null;
 try{const f=document.activeElement;if(f&&el&&el.contains(f)&&f.blur)f.blur();}catch(e){}if(typeof markDirty==="function")markDirty();}

/* ---------- posting replies to the Field Report form ---------- */
function _ciFormPost(){try{if(typeof FEEDBACK_FORM==="undefined"||!FEEDBACK_FORM.url)return "";return FEEDBACK_FORM.url.replace(/\/viewform(\?.*)?$/,"/formResponse");}catch(e){return "";}}
var CI_ENTRY={type:"entry.752949783",what:"entry.1364053977",before:"entry.552450274"};/* Field Report question entry ids (read from the live form 2026-12-15) */
function ciPayload(tag,reply){const c=_ciCur;if(!c)return null;const s=_ciLoad();const e=c.ev||{};const D=x=>x?new Date(x).toISOString().slice(0,10):"";
 const what="["+tag+":"+c.cause+"] Reply: "+reply+" | Saw: "+c.saw+(c.guess?" | Guess: "+c.guess:"");
 const before="device "+s.id+"; seen "+(e.n||1)+"x; first "+D(e.first)+"; last "+D(e.last)+"; floor "+(e.depth||"?")+(e.detail?"; "+e.detail:"")+(e.afterFix?"; seen again after the fix of "+e.afterFix:"")+(c.fix&&c.fix.mob?"; fix "+c.fix.mob:"");
 const p={};p[CI_ENTRY.type]="__other_option__";p[CI_ENTRY.type+".other_option_response"]=tag==="STILL"?"Check-in: still broken":"Check-in reply";
 p[CI_ENTRY.what]=what.slice(0,900);p[CI_ENTRY.before]=before.slice(0,500);
 try{const d=typeof feedbackDetails==="function"?feedbackDetails():null;if(d&&typeof FEEDBACK_FORM!=="undefined")for(const k of Object.keys(FEEDBACK_FORM.entries)){if(d[k])p[FEEDBACK_FORM.entries[k]]=String(d[k]);}}catch(e){}
 p.fvv="1";p.pageHistory="0";return p;}
function _ciQueue(p){if(!p)return;const s=_ciLoad();s.q.push(p);if(s.q.length>10)s.q=s.q.slice(-10);_ciSave(s);ciFlush();}
var _ciFlushing=false;
function ciFlush(){if(_ciFlushing)return;const url=_ciFormPost();if(!url||typeof fetch!=="function")return;
 try{if(navigator.onLine===false)return;}catch(e){}
 const s=_ciLoad();if(!s.q.length)return;_ciFlushing=true;const p=s.q[0];
 const body=new URLSearchParams();for(const k of Object.keys(p))body.append(k,p[k]);
 /* no-cors: Google Forms accepts the post but the reply is opaque; a network failure rejects and the reply stays queued */
 fetch(url,{method:"POST",mode:"no-cors",body:body}).then(()=>{const t=_ciLoad();if(t.q.length&&JSON.stringify(t.q[0])===JSON.stringify(p)){t.q.shift();_ciSave(t);}_ciFlushing=false;if(t.q.length)setTimeout(ciFlush,1500);})
  .catch(()=>{_ciFlushing=false;});}

(function(){
 if(_ciOff)return;
 _ciInstall();
 const el=document.getElementById("m147ci");
 if(el){el.addEventListener("click",ev=>{const b=ev.target.closest("[data-ci]");if(!b)return;const a=b.dataset.ci;const tx=()=>{const t=document.getElementById("m147txt");return t?String(t.value||"").trim().slice(0,500):"";};
   if(a==="close"){ciClose();return;}
   if(a==="yep"){_ciQueue(ciPayload("CHECKIN","Yep (the guess was right)"));_ciRender("sent");return;}
   if(a==="nope"){_ciRender("nope");setTimeout(()=>{const t=document.getElementById("m147txt");if(t)try{t.focus();}catch(e){}},50);return;}
   if(a==="back"){_ciRender("main");return;}
   if(a==="sendnope"){const t=tx();_ciQueue(ciPayload("CHECKIN",t?"Nope: "+t:"Nope (no details)"));_ciRender("sent");return;}
   if(a==="still"){_ciRender("still");return;}
   if(a==="sendstill"){const t=tx();_ciQueue(ciPayload("STILL",t?"Still broken: "+t:"Still broken (no details)"));_ciRender("sent");return;}
   if(a==="off"){const s=_ciLoad();s.off=true;_ciSave(s);_ciRender("off");return;}});
  /* game keys must not leak out of the card (typing in the box would walk Dad around) */
  el.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ciClose();ev.preventDefault();}ev.stopPropagation();});
  document.addEventListener("keydown",ev=>{if(_ciOpen&&!el.contains(ev.target)){if(ev.key==="Escape")ciClose();ev.stopImmediatePropagation();ev.preventDefault();}},true);}
 setInterval(()=>{try{ciTryShow(false);}catch(e){}},4000);
 window.addEventListener("online",()=>{try{ciFlush();}catch(e){}});
 setTimeout(()=>{try{ciFlush();}catch(e){}},5000);
})();
