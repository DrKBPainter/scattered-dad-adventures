/* =======================================================================
   MOB-142: the thermostat dial (#m142th).
   - Rules, effects and lines: the MOB-142 block of js/game.js and M142_* in js/data.js. This file only draws the dial and passes on the answer.
   - openThermostat(p) is called when Dad walks into (or taps) a panel. Turning the dial is free; "Set it" takes the turn (thSet).
   Loaded before garage.js; not in the harness ORDER. No Math.random.
   ======================================================================= */
var _thOpen=false,_thP=null,_thV=0;
function _thRender(){const $=i=>document.getElementById(i),z=thOf(_thV),n=thName(z),L=thHere(),s=$("m142th");if(!s||!_thP)return;
 $("m142deg").innerHTML=_thV+"&deg;";$("m142word").textContent=z<0?"COLD":z>0?"HOT":"OK";$("m142scr").className="m142-scr "+n;const r=$("m142rng");if(+r.value!==_thV)r.value=_thV;r.setAttribute("aria-valuetext",_thV+" degrees");
 let t=M142_FX[n];if(L.length>1){const a=Math.round(L.reduce((x,p)=>x+(p===_thP?_thV:p.t),0)/L.length);t="Two panels on this floor. The other reads "+L.find(p=>p!==_thP).t+", so the floor would sit at "+a+". "+M142_FX[thName(thOf(a))];}
 $("m142fx").textContent=t;s.querySelector(".m142-go").disabled=_thV===_thP.t;}
function openThermostat(p){const s=document.getElementById("m142th");if(!s||_thOpen||!p||!game||mode!==State.PLAY||pendingMenu||pendingConfirm)return;
 _thP=p;_thV=p.t;_thOpen=true;document.getElementById("m142note").textContent=M142_NOTES[(game.depth*7+p.x)%M142_NOTES.length];_thRender();s.classList.add("show");s.querySelector(".m142-panel").scrollTop=0;
 const c=document.getElementById("m142rng");if(c)try{c.focus({preventScroll:true});}catch(e){}}
function closeThermostat(){const s=document.getElementById("m142th");if(!s||!_thOpen)return;_thOpen=false;_thP=null;s.classList.remove("show");try{const f=document.activeElement;if(f&&s.contains(f)&&f.blur)f.blur();}catch(e){}if(typeof markDirty==="function")markDirty();}
function _thDo(a){if(a==="close"){closeThermostat();return;}if(a==="set"){const p=_thP,v=_thV;closeThermostat();thSet(p,v);return;}_thV=Math.max(M142_LO,Math.min(M142_HI,_thV+(+a)));_thRender();}
(function(){
 const s=document.getElementById("m142th");let down=false;
 if(s){s.addEventListener("pointerdown",()=>{down=true;});
  /* the click that ends the map tap must not land on the dial (it opens over the map): a real click counts only if its press began here */
  s.addEventListener("click",ev=>{const real=ev.detail>0&&!down;down=false;if(real)return;const b=ev.target.closest("[data-m142]");if(b&&!b.disabled)_thDo(b.dataset.m142);});
  s.addEventListener("input",ev=>{if(ev.target.id==="m142rng"&&_thOpen){_thV=Math.max(M142_LO,Math.min(M142_HI,Math.round(+ev.target.value)));_thRender();}});
  s.addEventListener("keydown",ev=>{if(ev.key==="Escape"){closeThermostat();ev.preventDefault();}else if(ev.key==="Enter"&&ev.target.id==="m142rng"&&_thV!==_thP.t){_thDo("set");ev.preventDefault();}ev.stopPropagation();});}
 /* While the dial is open, game keys must not leak to the document handler. */
 document.addEventListener("keydown",ev=>{if(_thOpen&&s&&!s.contains(ev.target)){if(ev.key==="Escape")closeThermostat();ev.stopImmediatePropagation();ev.preventDefault();}},true);
})();
