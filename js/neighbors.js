/* =======================================================================
   MOB-138: The Neighbors (#m138nb). Grave codes: a friend's headstone on your floors, passed along as plain text. No server.
   - The rules (placing the stone, taking the item, the rivalry) are the MOB-138 block of js/game.js; this file has the code format and the sheet.
   - Code: "SDAG1:" + base64url(JSON [1,name,class id,floor,cause,epitaph,"kind:id"]) + "." + checksum. A code with a wrong checksum, an unknown
     version or a bad field is refused. Everything in it is player-typed data: lawnClean() caps and strips each field, the sheet prints it through
     _nbEsc() only, and nothing in it is ever run.
   - openNeighbors("list") from MORE > NEIGHBORS, the Graveyard and The Dad Manual; openNeighbors(i) = make a code for Graveyard entry i (the end-of-run
     card uses 0, the Dad who just tapped out). Loaded after skills.js; not in the harness ORDER. No Math.random.
   ======================================================================= */
var _nbOpen=false,_nbView="list",_nbCode="";
const NB_NOTES=[
 "Tucked under a flowerpot: “Every dad on this street thinks the other dads have it figured out. None of them do. You are doing great.”",
 "Crayon on a paper plate, taped to the fence: “my dad is the best naybor. he waves at evrybody”",
 "A note in the borrowed-tools drawer: “Thanks for always showing up when somebody needs a second pair of hands. — the whole block”"];
function _nbEsc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
/* ---------- the code ---------- */
function _nbSum(p){return hashSeed("SDAG1|"+p).toString(36);}
function nbEncode(o){const a=[1,o.nm,o.c,o.f,o.w,o.e,o.it],u=new TextEncoder().encode(JSON.stringify(a));let s="";for(const b of u)s+=String.fromCharCode(b);
 const p=btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");return "SDAG1:"+p+"."+_nbSum(p);}
const NB_BAD="That code has been tampered with, or the group text ate part of it. Ask for it again.";
/* text = the code, or a whole message with the code in it. Returns a clean entry or throws an Error with a player-facing message. */
function nbDecode(text){text=String(text||"").slice(0,6000);const re=/SDAG1:([A-Za-z0-9_-]{8,1800})\.([a-z0-9]{1,8})/;let m=null;
 if(text.indexOf("SDAG1:")<0)throw new Error(/SDA1G?:/.test(text)?"That is a Save Backup code, which holds a whole garage. A grave code starts with SDAG1.":"That is not a grave code. A grave code starts with SDAG1.");
 for(const t of [text,text.replace(/\s+/g,"")]){const x=re.exec(t);if(x&&_nbSum(x[1])===x[2]){m=x;break;}}
 if(!m)throw new Error(NB_BAD);
 let a=null;try{const s=atob(m[1].replace(/-/g,"+").replace(/_/g,"/")),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);a=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(u));}catch(e){a=null;}
 if(!Array.isArray(a)||a.length<7)throw new Error(NB_BAD);
 if(a[0]!==1)throw new Error("That code is from a newer edition of the game. Reload to get it, then try again.");
 const n=lawnClean({k:m[2],nm:a[1],c:a[2],f:a[3],w:a[4],e:a[5],it:a[6]});if(!n)throw new Error(NB_BAD);return n;}
function nbAdd(text){const n=nbDecode(text),r=lawnLoad();
 if(r.list.some(x=>x.k===n.k))throw new Error(lawnName(n)+" is already out there. One headstone per Dad.");
 if(r.list.length>=LAWN_MAX)throw new Error("The lawn is full at "+LAWN_MAX+" headstones, and the HOA has opinions about the first one. Remove one first.");
 r.list.push(n);if(!lawnSave(r))throw new Error("This browser would not save it. Storage may be full or turned off.");return n;}
/* ---------- making a code ---------- */
function nbFrom(i,nm,ep){const e=loadGraveyard()[i];if(!e||e.outcome==="win")return null;
 return lawnClean({k:"x",nm:nm,c:e.cls,f:Math.max(1,Math.min(MAXDEPTH,e.depth|0)),w:e.cause,e:ep,it:e.it});}
function _nbEpi(i){const e=loadGraveyard()[i]||{};return LAWN_EPITAPHS[hashSeed(String(e.cls)+e.depth+"/"+e.turns+"/"+e.kills)%LAWN_EPITAPHS.length];}
function nbShareText(n){return "HERE LIES "+lawnName(n).toUpperCase()+"\nFloor "+n.f+(n.nm?", "+lawnCls(n):"")+(n.w?"\nTaken by: "+n.w:"")+(n.e?"\n\""+n.e+"\"":"")+"\nIn Scattered Dad Adventures: MORE, then NEIGHBORS, then paste this whole message.\n"+nbEncode(n);}
/* ---------- the sheet ---------- */
function _nbStone(n){const t=lawnTpl(n.it);return '<div class="m138-stone">HERE LIES<br><b>'+_nbEsc(lawnName(n).toUpperCase())+'</b><br>'+(n.nm?_nbEsc(lawnCls(n))+' &middot; ':'')+'Floor '+n.f+'<br>Taken by: '+(n.w?_nbEsc(n.w):'causes the coroner has politely declined to itemize')+(n.e?'<br><i>&ldquo;'+_nbEsc(n.e)+'&rdquo;</i>':'')+'<small>'+(t?'Buried with: '+_nbEsc(t.t.name):'Buried with nothing. He says it was a choice.')+'</small></div>';}
const _nbB=(a,t,p)=>'<button type="button" class="m138-btn'+(p?" m138-pri":"")+'" data-m138="'+a+'">'+t+'</button>';
function _nbRender(){const b=document.getElementById("m138body");if(!b)return;const r=lawnLoad();let h="";
 if(_nbView==="list"){const G=loadGraveyard(),gi=G.findIndex(e=>e&&e.outcome!=="win");
  h='<p>A friend tapped out somewhere below. Paste his grave code and his headstone will stand on that floor in your next run, with whatever they buried him with. Dads call this borrowing.</p>'
   +'<label for="nbIn">Paste a grave code</label><textarea id="nbIn" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="The whole message is fine. The code starts with SDAG1."></textarea><div class="m138-row">'+_nbB("add","Put up the headstone",1)+'</div>'
   +'<h2>ON THE LAWN ('+r.list.length+' of '+LAWN_MAX+')</h2>'
   +(r.list.length?r.list.map((n,i)=>_nbStone(n)+(n.b?'<p class="dim">Dad has gone deeper than this one. He has mentioned it.</p>':'')+'<div class="m138-row">'+_nbB("rm:"+i,"Remove")+'</div>').join(""):'<p class="dim">Nobody yet. The grass is immaculate and a little lonely.</p>')
   +'<p class="dim">Changes count from the next run you start. Daily runs: you can read the headstone, but the item stays.</p>'
   +'<h2>YOUR OWN HEADSTONE</h2>'+(gi>=0?'<p>Send your friends the last place a Dad of yours was seen upright. Any Dad in the Graveyard will do.</p><div class="m138-row">'+_nbB("make:"+gi,"Make a grave code")+'</div>':'<p class="dim">No Dad of yours has tapped out yet. Grave codes are issued afterward.</p>');}
 else{const e=loadGraveyard()[_nbView];
  if(!e||e.outcome==="win"){_nbView="list";_nbRender();return;}
  h='<label for="nbNm">Your name</label><input id="nbNm" type="text" maxlength="20" autocomplete="off" placeholder="As it should appear in stone" value="'+_nbEsc(r.me)+'">'
   +'<label for="nbEp">Epitaph</label><input id="nbEp" type="text" maxlength="90" autocomplete="off" value="'+_nbEsc(_nbEpi(_nbView))+'">'
   +'<div id="nbPrev"></div><div class="m138-row">'+_nbB("copy","Copy grave code",1)+(typeof navigator!=="undefined"&&typeof navigator.share==="function"?_nbB("share","Share&hellip;"):"")+_nbB("list","All neighbors")+'</div>'
   +'<div id="nbCode" class="m138-code"></div><p class="dim">The code holds only what is on the stone. Anyone you send it to can read it.</p>';}
 h+='<p class="m138-note">'+_nbEsc(NB_NOTES[hashSeed(String(_nbView)+r.list.length)%NB_NOTES.length])+'</p>';
 b.innerHTML=h;_nbMsg("");if(_nbView!=="list")_nbPrev();}
function _nbNow(){const a=document.getElementById("nbNm"),b=document.getElementById("nbEp");return a&&b?nbFrom(_nbView,a.value,b.value):null;}
function _nbPrev(){const n=_nbNow(),p=document.getElementById("nbPrev"),c=document.getElementById("nbCode");if(!n||!p||!c)return;p.innerHTML=_nbStone(n);_nbCode=nbShareText(n);c.innerHTML=_nbEsc(_nbCode).replace(/\n/g,"<br>");}
function _nbMsg(t,c){const m=document.getElementById("m138msg");if(m){m.textContent=t||"";m.className="m138-msg"+(c?" "+c:"");if(t)try{m.scrollIntoView({block:"nearest"});}catch(e){}}}
function openNeighbors(v){const s=document.getElementById("m138nb");if(!s)return;
 if(typeof setMoreOpen==="function"&&typeof _m8More!=="undefined"&&_m8More)setMoreOpen(false);
 _nbView=typeof v==="number"&&v>=0?v:"list";_nbOpen=true;_nbRender();s.classList.add("show");const p=s.querySelector(".m138-panel");if(p)p.scrollTop=0;
 const c=s.querySelector(".m138-close");if(c)try{c.focus({preventScroll:true});}catch(e){}}
function closeNeighbors(){const s=document.getElementById("m138nb");if(!s)return;_nbOpen=false;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}if(typeof markDirty==="function")markDirty();}
async function _nbDo(a){
 const go=v=>{_nbView=v;_nbRender();const p=document.querySelector("#m138nb .m138-panel");if(p)p.scrollTop=0;};
 if(a==="close"){closeNeighbors();return;}
 if(a==="list"){go("list");return;}
 if(a.indexOf("make:")===0){go(+a.slice(5));return;}
 if(a.indexOf("rm:")===0){const r=lawnLoad(),x=r.list.splice(+a.slice(3),1)[0];lawnSave(r);_nbRender();if(x)_nbMsg(lawnName(x)+" has been moved. The grass there will never be quite right.","ok");return;}
 if(a==="add"){const t=document.getElementById("nbIn");if(!t)return;if(!t.value.trim()){_nbMsg("Paste a grave code first.","warn");return;}
  try{const n=nbAdd(t.value);_nbRender();_nbMsg(lawnName(n)+" will be on Floor "+n.f+" of the next run you start. Wave when you go by.","ok");}catch(e){_nbMsg(e.message,"warn");}return;}
 const n=_nbNow();if(!n)return;_nbPrev();{const r=lawnLoad();if(n.nm!==r.me){r.me=n.nm;lawnSave(r);}}
 if(a==="copy"){const ok=await shareCopyText(_nbCode);_nbMsg(ok?"Copied. Send it to a Dad who will do better than you did, and hear about it.":"Press and hold the code above to copy it.",ok?"ok":"");}
 if(a==="share"){const r=await shareSendText(_nbCode);_nbMsg(r==="ok"?"Sent. The neighborhood has been notified.":r==="no"?"The Share menu did not open. Copy the code instead.":"",r==="ok"?"ok":"");}}
(function(){
 const s=document.getElementById("m138nb");
 if(s){s.addEventListener("click",ev=>{if(ev.target===s){closeNeighbors();return;}const b=ev.target.closest("[data-m138]");if(b)_nbDo(b.dataset.m138);});
  s.addEventListener("input",ev=>{if(ev.target.id==="nbNm"||ev.target.id==="nbEp")_nbPrev();});
  s.addEventListener("keydown",ev=>{if(ev.key==="Escape"){closeNeighbors();ev.preventDefault();}ev.stopPropagation();});}
 document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-m138open]");if(b){ev.preventDefault();openNeighbors(b.dataset.m138open==="list"?"list":+b.dataset.m138open);}});
 /* While the sheet is open, game keys must not leak to the document handler. */
 document.addEventListener("keydown",ev=>{if(_nbOpen&&s&&!s.contains(ev.target)){if(ev.key==="Escape")closeNeighbors();ev.stopImmediatePropagation();ev.preventDefault();}},true);
})();
