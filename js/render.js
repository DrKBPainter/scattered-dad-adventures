/* ===== SCATTERED DAD ADVENTURES -- render.js =====
   Canvas rendering: drawSprite, drawWorld, drawFX, inspect display.
   Depends on: sprites.js, data.js, game.js
   =============================================== */

/* M3 SPRITE CACHE (mobile plan). Each ASCII sprite is rasterized ONCE per (remap,colorMap) variant to an
   offscreen canvas; drawSprite/drawSpriteRemap then issue a single drawImage instead of ~1,024 fillRects.
   Falls back to the original per-pixel path when no offscreen canvas exists (node harness, old browsers).
   N21 PNG PIPELINE: registerSpriteImage(spr,img) attaches image art (an Image or canvas whose size is the
   ASCII grid size times an integer k, 1-8) to a sprite. _sprCached then returns the image for every draw:
   plain draws use it as-is; skin colorMap / curse remap variants are baked once per variant by recoloring
   the image pixels whose ASCII cell char changes color (luminance ratio vs the PAL source color, so the
   shading ramp is kept), and cached. If the pixels cannot be read (file:// taint) or the image is missing,
   that draw falls back to the cached ASCII raster. Loader: js/spriteimg.js + assets/sprites/atlas.js. */
const _sprIdCache=new WeakMap(),_sprKeyCache=new Map(),_sprImg=new WeakMap();let _sprCacheOK=null;
function _sprPx(spr,remap,colorMap,put){for(let y=0;y<spr.length;y++){const row=spr[y];for(let x=0;x<row.length;x++){let ch=row[x];if(remap&&remap[ch])ch=remap[ch];const c=(colorMap&&colorMap[ch])?colorMap[ch]:PAL[ch];if(!c)continue;put(c,x,y);}}}
function _sprDirect(spr,dx,dy,sc,remap,colorMap){_sprPx(spr,remap,colorMap,(c,x,y)=>{ctx.fillStyle=c;ctx.fillRect(dx+x*sc,dy+y*sc,sc,sc);});}
function _sprNewCanvas(w,h){try{if(typeof document==="undefined"||!document.createElement)return null;const c=document.createElement("canvas");if(!c||typeof c.getContext!=="function")return null;c.width=w;c.height=h;const x=c.getContext("2d");if(!x||typeof x.fillRect!=="function")return null;return{c,x};}catch(e){return null;}}
function _sprVKey(remap,colorMap){let k="";if(remap)for(const a of Object.keys(remap).sort())k+=a+remap[a];k+="|";if(colorMap)for(const a of Object.keys(colorMap).sort())k+=a+colorMap[a]+",";return k;}
function _sprRecord(spr){let r=_sprIdCache.get(spr);if(r)return r;const ck=spr.join("\n");r=_sprKeyCache.get(ck);if(!r){let w=0;for(const row of spr)if(row.length>w)w=row.length;r={w,h:spr.length,v:new Map()};if(_sprKeyCache.size>4000)_sprKeyCache.clear();_sprKeyCache.set(ck,r);}_sprIdCache.set(spr,r);return r;}
function _sprCached(spr,remap,colorMap){const r=_sprRecord(spr);const vk=_sprVKey(remap,colorMap);const ie=_sprImg.get(spr);if(ie){const iv=_sprImgVariant(ie,spr,remap,colorMap,vk);if(iv)return{cv:iv,w:r.w,h:r.h,img:true};}let cv=r.v.get(vk);if(cv)return{cv,w:r.w,h:r.h};const o=_sprNewCanvas(r.w||1,r.h||1);if(!o)return null;_sprPx(spr,remap,colorMap,(c,x,y)=>{o.x.fillStyle=c;o.x.fillRect(x,y,1,1);});cv=o.c;if(r.v.size>64)r.v.clear();r.v.set(vk,cv);return{cv,w:r.w,h:r.h};}
function _sprBlit(spr,dx,dy,sc,remap,colorMap){sc=sc||1;if(!spr||!spr.length)return;if(_sprCacheOK===null)_sprCacheOK=!!_sprNewCanvas(1,1);if(!_sprCacheOK){_sprDirect(spr,dx,dy,sc,remap,colorMap);return;}const e=_sprCached(spr,remap,colorMap);if(!e){_sprDirect(spr,dx,dy,sc,remap,colorMap);return;}ctx.imageSmoothingEnabled=false;ctx.drawImage(e.cv,dx,dy,e.w*sc,e.h*sc);}
function _sprImgDims(img){return{w:img.naturalWidth||img.width||0,h:img.naturalHeight||img.height||0};}
function registerSpriteImage(spr,img){if(!spr||typeof spr!=="object"||!spr.length||!img)return false;if(img.complete===false){if(img.addEventListener)img.addEventListener("load",()=>registerSpriteImage(spr,img),{once:true});return false;}
 const r=_sprRecord(spr),d=_sprImgDims(img),k=r.w?d.w/r.w:0;if(!(k>=1&&k<=8&&k===Math.floor(k)&&d.h===r.h*k)){if(typeof console!=="undefined"&&console.warn)console.warn("sprite image rejected: "+d.w+"x"+d.h+" does not fit a "+r.w+"x"+r.h+" grid");return false;}
 const chars=new Set();for(const row of spr)for(const ch of row)chars.add(ch);_sprImg.set(spr,{img,k,W:d.w,H:d.h,chars,v:new Map()});if(typeof markDirty==="function")markDirty();return true;}
function unregisterSpriteImage(spr){if(spr&&_sprImg.has(spr)){_sprImg.delete(spr);if(typeof markDirty==="function")markDirty();}}
/* M14: environment tile art. Keys tile:<biome>:floor|wall:<n>, tile:<biome>:edge:n|e|s|w, tile:<biome>:shade:n|w,
   tile:all:water:<n> (assets/sprites/tiles.png via spriteimg.js). A biome draws tile art only when its floor:0 and wall:0
   are registered; otherwise drawWorld keeps the ASCII floor/wall sprites (so ?ascii and file-less runs are unchanged).
   Variant picks hash the map cell + depth (no RNG). Edges/shades only look at SEEN neighbours (no map info leak). */
const _tileArt=new Map(),_tileSets=new Map();
function registerTileImage(key,img){if(typeof key!=="string"||!/^tile:[a-z]+:[a-z]+:[a-z0-9]+$/.test(key)||!img)return false;const d=_sprImgDims(img);if(d.w!==TILE||d.h!==TILE){if(typeof console!=="undefined"&&console.warn)console.warn("tile image rejected: "+key+" "+d.w+"x"+d.h);return false;}_tileArt.set(key,img);_tileSets.clear();if(typeof markDirty==="function")markDirty();return true;}
function tileArtStats(){return{tiles:_tileArt.size};}
function _tileSlug(depth){const L=(typeof TILE_BIOMES!=="undefined")?TILE_BIOMES:null;if(!L)return null;return L[Math.max(0,Math.min(L.length-1,Math.floor(((depth||1)-1)/10)))];}
function _tileSet(depth){if(!_tileArt.size)return null;const b=_tileSlug(depth);if(!b)return null;if(_tileSets.has(b))return _tileSets.get(b);
 const g=k=>_tileArt.get("tile:"+b+":"+k)||null,list=(kind,pre)=>{const a=[];for(let n=0;n<8;n++){const i=_tileArt.get(pre+kind+":"+n);if(i)a.push(i);else break;}return a;};
 const fl=list("floor","tile:"+b+":"),wa=list("wall","tile:"+b+":"),cw=list("cwall","tile:"+b+":");/* MOB-37 */
 const ts=(fl.length&&wa.length)?{fl,wa,wt:list("water","tile:all:"),eN:g("edge:n"),eE:g("edge:e"),eS:g("edge:s"),eW:g("edge:w"),sN:g("shade:n"),sW:g("shade:w"),cw}:null;
 _tileSets.set(b,ts);return ts;}
function _tileHash(x,y,z){let h=(x*374761393+y*668265263+z*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0;}
function _tilePick(a,h,common){if(a.length<2)return a[0];if(h%100<common)return a[0];return a[1+((h>>>8)%(a.length-1))];}
/* draws the base tile (+ wall edges / floor shade) for one map cell; false = caller draws the ASCII sprite */
function _drawTileArt(ts,tg,mx,my,px,py){const G=game.floor.grid,S=game.seen,h=_tileHash(mx,my,game.depth|0);
 const sw=(x,y)=>x>=0&&y>=0&&x<MAP_W&&y<MAP_H&&G[y][x]===1&&S[y][x],so=(x,y)=>x>=0&&y>=0&&x<MAP_W&&y<MAP_H&&G[y][x]!==1&&S[y][x];
 ctx.imageSmoothingEnabled=false;const d=i=>{if(i)ctx.drawImage(i,px,py,TILE,TILE);};
 if(tg===1){const _cw=ts.cw&&ts.cw.length&&_m37cw(mx,my);d(_tilePick(_cw?ts.cw:ts.wa,h,80));if(so(mx,my-1))d(ts.eN);if(so(mx+1,my))d(ts.eE);if(so(mx,my+1))d(ts.eS);if(so(mx-1,my))d(ts.eW);return true;}
 if(tg===2){if(!ts.wt.length)return false;d(ts.wt[h%ts.wt.length]);}else d(_tilePick(ts.fl,h,70));
 if(sw(mx,my-1))d(ts.sN);if(sw(mx-1,my))d(ts.sW);return true;}
/* MOB-37: true for a wall cell in a Park closed room's concrete ring (genFloor cwall) */
function _m37cw(x,y){const c=game&&game.floor&&game.floor.cwall;return !!(c&&c[y*MAP_W+x]);}
function hasSpriteImage(spr){return !!(spr&&typeof spr==="object"&&_sprImg.get(spr));}
const _sprHexC=new Map();function _sprHex(h){let v=_sprHexC.get(h);if(v)return v;const m=/^#?([0-9a-f]{6})$/i.exec(h||"");v=m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:[0,0,0];_sprHexC.set(h,v);return v;}
/* image variant for (remap,colorMap): the image itself when no cell changes color; a baked recolor otherwise; null = use ASCII */
function _sprImgVariant(e,spr,remap,colorMap,vk){const ch=new Map();for(const c of e.chars){const src=PAL[c];if(!src)continue;const c2=(remap&&remap[c])?remap[c]:c;const t=(colorMap&&colorMap[c2])?colorMap[c2]:PAL[c2];if(t!==src)ch.set(c,t||null);}
 if(!ch.size)return e.img;if(e.v.has(vk))return e.v.get(vk);if(e.v.size>64)e.v.clear();
 const o=_sprNewCanvas(e.W,e.H);if(!o){e.v.set(vk,null);return null;}let d;try{o.x.drawImage(e.img,0,0);d=o.x.getImageData(0,0,e.W,e.H);}catch(err){e.v.set(vk,null);return null;}
 const a=d.data,k=e.k;for(let gy=0;gy<spr.length;gy++){const row=spr[gy];for(let gx=0;gx<row.length;gx++){const c=row[gx];if(!ch.has(c))continue;const t=ch.get(c),s=_sprHex(PAL[c]),ls=0.299*s[0]+0.587*s[1]+0.114*s[2]+1,tc=t?_sprHex(t):null;
  for(let yy=gy*k;yy<gy*k+k;yy++)for(let xx=gx*k;xx<gx*k+k;xx++){const i=(yy*e.W+xx)*4;if(!a[i+3])continue;if(!tc){a[i+3]=0;continue;}const f=(0.299*a[i]+0.587*a[i+1]+0.114*a[i+2]+1)/ls;a[i]=Math.min(255,Math.round(tc[0]*f));a[i+1]=Math.min(255,Math.round(tc[1]*f));a[i+2]=Math.min(255,Math.round(tc[2]*f));}}}
 o.x.putImageData(d,0,0);e.v.set(vk,o.c);return o.c;}
function spriteCacheStats(){let variants=0;for(const r of _sprKeyCache.values())variants+=r.v.size;return{enabled:!!_sprCacheOK,sprites:_sprKeyCache.size,variants};}
function drawSprite(spr,dx,dy,sc){_sprBlit(spr,dx,dy,sc||1,null,null);}
/* Draw sprite with palette-char substitution. remap = {fromChar:toChar,...} */
function drawSpriteRemap(spr,dx,dy,sc,remap,colorMap){const hasR=remap&&Object.keys(remap).length;_sprBlit(spr,dx,dy,sc,hasR?remap:null,colorMap||null);}
/* skinColorMap: direct char->hex override for the dad's skin chars 'f'/'F'.
   In PLAY uses game.skin; on the CLASS-select screen uses skinCursor. */
function skinColorMap(){let idx=0;if(typeof game!=="undefined"&&game&&typeof game.skin==="number")idx=game.skin;else if(typeof skinCursor!=="undefined"&&typeof skinCursor==="number")idx=skinCursor;const list=(typeof SKIN_SWATCHES!=="undefined")?SKIN_SWATCHES:null;const s=list?list[((idx%list.length)+list.length)%list.length]:null;return s?{'f':s.f,'F':s.F}:null;}
/* Select the 32x32 sprite for the current class */
function dadSprite(){let id;if(typeof game==="undefined"||!game||!game.cls){if(typeof CLASSES!=="undefined"&&typeof classCursor!=="undefined"&&CLASSES[classCursor])id=CLASSES[classCursor].id;else return SPR_DAD;}else{id=game.cls.id;}if(id==="grill")return SPR_DAD_GRILL;if(id==="diy")return SPR_DAD_DIY;if(id==="tech")return SPR_DAD_TECH;if(id==="gym")return SPR_DAD_GYM;if(id==="tactical")return SPR_DAD_TACTICAL;if(id==="sports")return SPR_DAD_SPORTS;if(id==="yard")return SPR_DAD_YARD;if(id==="gpaw")return SPR_DAD_GPAW;return SPR_DAD;}
/* Build palette remap for cursed state (turns grays/blues red) */
function dadVisRemap(){const remap={};const hasCurse=game&&game.equip&&typeof SLOTS!=="undefined"&&SLOTS.some(s=>typeof isCursed==="function"&&isCursed(game.equip[s]));if(hasCurse){remap['s']='r';remap['S']='R';remap['2']='R';}return remap;}
/* Draw the hero sprite (32x32) with cursed remap and equipped-weapon indicator */
function drawDad(dx,dy,sc){sc=sc||1;const spr=dadSprite();const remap=(typeof game!=="undefined"&&game)?dadVisRemap():{};drawSpriteRemap(spr,dx,dy,sc,remap,skinColorMap());if(typeof game==="undefined"||!game)return;if(game.equip&&game.equip.weapon){ctx.fillStyle=PAL['y'];ctx.fillRect(dx+24*sc,dy+18*sc,sc,sc);ctx.fillRect(dx+24*sc,dy+19*sc,sc,sc);}}
/* N29 PLAYER ANIMATION (mobile plan). A 4-frame walk cycle (left step, pass, right step, pass) and a basic attack
   frame (lunge + lean toward the target, with a short swing streak), cut at draw time from the Dad's cached sprite
   (PNG art or ASCII raster, skin/curse variant included): the sprite is drawn as 3 slices (left leg, right leg,
   upper body) with per-frame pixel offsets (the leg slices start as many rows higher as the body is raised, so no seam opens). The leg split is found once per sprite from the ASCII grid (lowest rows
   with a gap between the legs). Purely visual: a step is detected in drawWorld when game.px/py moves by one tile on
   the same floor; attack(e) in game.js calls dadAnimAttack(dx,dy). Each plays ~200 ms via requestAnim (M4), then the
   idle frame is the unchanged drawDad(). Off with ?noanim or prefers-reduced-motion. dadAnimStats() for tests. */
const DAD_STEP_MS=110,DAD_WALK_MS=200,DAD_LUNGE_MS=130,DAD_ATK_MS=200,DAD_SLASH_MS=90;
const _daGeo=new WeakMap();let _daOff=null,_daLast=null,_daWalk=null,_daAtk=null,_daStep=0,_daWalks=0,_daAtks=0,_daFrames=0;
function _daOn(){if(_daOff===null){_daOff=false;try{if(typeof location!=="undefined"&&location&&/[?&]noanim(?:[=&]|$)/.test(location.search||""))_daOff=true;}catch(e){}}return !_daOff&&juiceMotion();}/* M15: the MOTION toggle / prefers-reduced-motion (juiceMotion) also governs the walk + attack frames */
function _daLegs(spr){let g=_daGeo.get(spr);if(g)return g;const H=spr.length;let top=-1,mid=0,n=0;
 for(let y=H-1;y>=0;y--){const row=spr[y]||"";let a=-1,b=-1;for(let x=0;x<row.length;x++)if(row[x]!=="."){if(a<0)a=x;b=x;}
  if(a<0){if(top<0)continue;break;}let best=null;for(let x=a+1;x<b;x++){if(row[x]!==".")continue;let e=x;while(e+1<b&&row[e+1]===".")e++;const m=(x+e)/2;if(!best||Math.abs(m-15.5)<Math.abs(best-15.5))best=m;x=e;}
  if(best===null||Math.abs(best-15.5)>6)break;top=y;mid+=best;n++;}
 if(top<0||H-top<4){top=H-8;g={top:top,split:16};}else{if(H-top>14)top=H-14;g={top:top,split:Math.ceil(mid/n)};}
 _daGeo.set(spr,g);return g;}
function dadAnimAttack(dx,dy){if(!_daOn())return;_daAtk={t0:_rNow(),dx:Math.sign(dx||0),dy:Math.sign(dy||0)};_daWalk=null;_daAtks++;requestAnim(DAD_ATK_MS+40);}
function _daTrack(){if(typeof game==="undefined"||!game)return;const L=_daLast;if(L&&L.g===game&&L.d===game.depth){const ddx=game.px-L.x,ddy=game.py-L.y;if((ddx||ddy)&&Math.abs(ddx)<=1&&Math.abs(ddy)<=1&&_daOn()){_daStep++;_daWalks++;_daWalk={t0:_rNow(),left:(_daStep&1)===1};_daAtk=null;requestAnim(DAD_WALK_MS+40);}}else{_daWalk=null;_daAtk=null;}
 _daLast={g:game,d:game.depth,x:game.px,y:game.py};}
function _daFrame(){if(!_daOn())return null;const n=_rNow();
 if(_daAtk){const t=n-_daAtk.t0,a=_daAtk;if(t>=0&&t<DAD_ATK_MS){const lg=t<DAD_LUNGE_MS;const L=lg?5:2;return{k:lg?"attack":"recover",x:a.dx*L,y:a.dy*L,b:0,bx:a.dx*(lg?2:1),by:a.dy*(lg?1:0),l:0,r:0,slash:t<DAD_SLASH_MS?a:null};}_daAtk=null;}
 if(_daWalk){const t=n-_daWalk.t0;if(t>=0&&t<DAD_WALK_MS){if(t<DAD_STEP_MS)return _daWalk.left?{k:"stepL",x:0,y:0,b:-1,bx:0,by:0,l:-2,r:0}:{k:"stepR",x:0,y:0,b:-1,bx:0,by:0,l:0,r:-2};return{k:"pass",x:0,y:0,b:1,bx:0,by:0,l:0,r:0};}_daWalk=null;}
 return null;}
function dadAnimStats(){const f=_daFrame();return{on:_daOn(),walks:_daWalks,attacks:_daAtks,frames:_daFrames,frame:f?f.k:"idle"};}
function _daBlit(e,sx,sy,sw,sh,dx,dy,sc){if(sw<=0||sh<=0)return;const k=_sprImgDims(e.cv).w/e.w||1;ctx.drawImage(e.cv,sx*k,sy*k,sw*k,sh*k,dx+sx*sc,dy+sy*sc,sw*sc,sh*sc);}
/* drawWorld's Dad: the animated frame when one is playing, else exactly drawDad() */
function drawDadAnim(dx,dy,sc){sc=sc||1;_daTrack();const f=_daFrame();if(!f){drawDad(dx,dy,sc);return;}
 const spr=dadSprite();const remap=dadVisRemap();const hasR=remap&&Object.keys(remap).length;if(_sprCacheOK===null)_sprCacheOK=!!_sprNewCanvas(1,1);
 const e=_sprCacheOK?_sprCached(spr,hasR?remap:null,skinColorMap()):null;if(!e||!e.cv){drawDad(dx,dy,sc);return;}
 const g=_daLegs(spr),W=e.w,H=e.h,lt=Math.max(0,g.top-Math.max(0,-(f.b+f.by))),ox=dx+f.x*sc,oy=dy+f.y*sc;ctx.imageSmoothingEnabled=false;_daFrames++;
 _daBlit(e,0,lt,g.split,H-lt,ox,oy+f.l*sc,sc);_daBlit(e,g.split,lt,W-g.split,H-lt,ox,oy+f.r*sc,sc);
 const bx=ox+f.bx*sc,by=oy+(f.b+f.by)*sc;_daBlit(e,0,0,W,g.top,bx,by,sc);
 if(game.equip&&game.equip.weapon){ctx.fillStyle=PAL['y'];ctx.fillRect(bx+24*sc,by+18*sc,sc,sc);ctx.fillRect(bx+24*sc,by+19*sc,sc,sc);}
 if(f.slash&&(f.slash.dx||f.slash.dy)){const a=f.slash,cx=dx+16*sc+a.dx*22*sc,cy=dy+16*sc+a.dy*22*sc,px=-a.dy,py=a.dx;ctx.fillStyle="#f4f1e8";
  for(let i=-3;i<=3;i++){const bend=-Math.abs(i);ctx.fillRect(Math.round(cx+(px*i*2+a.dx*bend)*sc)-sc,Math.round(cy+(py*i*2+a.dy*bend)*sc)-sc,2*sc,2*sc);}}}
/* MOB-61 (2026-11-16): the companion gets the Dad's N29 walk cycle and attack lunge, cut the same way from its own
   cached sprite (_daLegs/_daBlit). A step is detected at draw time when game.ally moves one tile on the same floor;
   allyHit() in game.js calls allyAnimAttack(dx,dy). Same switches as the Dad: off with ?noanim, the MOTION toggle or
   prefers-reduced-motion (_daOn). Purely visual; allyAnimStats() for tests. */
let _alLast=null,_alWalk=null,_alAtk=null,_alStep=0,_alWalks=0,_alAtks=0,_alFrames=0;
function allyAnimAttack(dx,dy){if(!_daOn())return;_alAtk={t0:_rNow(),dx:Math.sign(dx||0),dy:Math.sign(dy||0)};_alWalk=null;_alAtks++;requestAnim(DAD_ATK_MS+40);}
function _alTrack(){if(typeof game==="undefined"||!game)return;const A=game.ally,L=_alLast;
 if(A&&L&&L.a===A&&L.d===game.depth){const ddx=A.x-L.x,ddy=A.y-L.y;if((ddx||ddy)&&Math.abs(ddx)<=1&&Math.abs(ddy)<=1&&_daOn()){_alStep++;_alWalks++;_alWalk={t0:_rNow(),left:(_alStep&1)===1};_alAtk=null;requestAnim(DAD_WALK_MS+40);}}
 else if(!L||L.a!==A||L.d!==game.depth){_alWalk=null;if(!L||L.a!==A)_alAtk=null;}
 _alLast=A?{a:A,d:game.depth,x:A.x,y:A.y}:null;}
function _alFrame(){if(!_daOn())return null;const n=_rNow();
 if(_alAtk){const t=n-_alAtk.t0,a=_alAtk;if(t>=0&&t<DAD_ATK_MS){const lg=t<DAD_LUNGE_MS;const L=lg?5:2;return{k:lg?"attack":"recover",x:a.dx*L,y:a.dy*L,b:0,bx:a.dx*(lg?2:1),by:a.dy*(lg?1:0),l:0,r:0};}_alAtk=null;}
 if(_alWalk){const t=n-_alWalk.t0;if(t>=0&&t<DAD_WALK_MS){if(t<DAD_STEP_MS)return _alWalk.left?{k:"stepL",x:0,y:0,b:-1,bx:0,by:0,l:-2,r:0}:{k:"stepR",x:0,y:0,b:-1,bx:0,by:0,l:0,r:-2};return{k:"pass",x:0,y:0,b:1,bx:0,by:0,l:0,r:0};}_alWalk=null;}
 return null;}
function allyAnimStats(){const f=_alFrame();return{on:_daOn(),walks:_alWalks,attacks:_alAtks,frames:_alFrames,frame:f?f.k:"idle"};}
/* drawWorld's companion: the animated frame when one is playing, else exactly drawSprite(). */
function drawAllyAnim(spr,dx,dy){_alTrack();const f=_alFrame();if(!f||!spr){drawSprite(spr,dx,dy,1);return;}
 if(_sprCacheOK===null)_sprCacheOK=!!_sprNewCanvas(1,1);const e=_sprCacheOK?_sprCached(spr,null,null):null;if(!e||!e.cv){drawSprite(spr,dx,dy,1);return;}
 const g=_daLegs(spr),W=e.w,H=e.h,lt=Math.max(0,g.top-Math.max(0,-(f.b+f.by))),ox=dx+f.x,oy=dy+f.y;ctx.imageSmoothingEnabled=false;_alFrames++;
 _daBlit(e,0,lt,g.split,H-lt,ox,oy+f.l,1);_daBlit(e,g.split,lt,W-g.split,H-lt,ox,oy+f.r,1);
 _daBlit(e,0,0,W,g.top,ox+f.bx,oy+f.b+f.by,1);}
/* MOB-73 CREATURE MOTION (2026-11-28, run 1 of 2: the draw-time kit; run 2 = MOB-106 (2026-11-30): 7 creatures swap to a
   second sprite frame from CREATURE_FRAMES, timed by the "frame" token; see _cmFrame).
   Every creature and boss gets an idle move and an attack move by lore, from CREATURE_MOTION in js/data.js
   ("idle+idle|attack" tokens; bosses keyed "boss:<id>"). Purely visual and drawn at draw time, as M15/N29: no game
   state changes, no Math.random (each creature's phase and jitter come from its uid via _tileHash), so seeded floors,
   saves and the harness are untouched.
   Idle kit: bob, breathe, wobble, jitter, hover (shadow stays on the floor), flutter, fade, glint, puff (smoke/steam/
   stink), face (mirror toward Dad; face:scan looks left and right), stride (the N29 walk cycle cut from the creature's
   own sprite when it steps; stride:always walks in place), plus a few lore extras: skitter (Robo-Vac), creep (Car Pool
   Line), tint (Thermostat Phantom warm/cold), beam (Watch Captain flashlight), rage (HOA President in her last phase).
   Attacks (about 200 ms, once per hit): lunge (default), ram, slam (with a dust puff), swarm, hop; ram:veer drifts left.
   An attack is detected when the turn advances and a creature next to Dad held its tile (in enemyTurn an adjacent
   creature attacks instead of moving); calm talkers, the family dog and stunned creatures do not lunge.
   Idle motion steps every CM_IDLE_MS (8 a second) and only while an animated creature is in view in PLAY with the page
   visible; it is off with MOTION off, reduced motion, ?noanim or ?nojuice, and for the page load once the M17 governor
   trips (attacks still play). Idle-only frames do not count toward the governor (as MOB-75 auras). The Bestiary cards
   (protected) are drawn elsewhere and stay still. creatureMotionStats() for tests. */
const CM_IDLE_MS=125,CM_ATK_MS=210;let _cmLive=false,_cmNext=0,_cmSeen=false,_cmSpec=new Map(),_cmRec=new WeakMap(),_cmTint=new WeakMap(),_cmGlint=new WeakMap();
const _cmStats={drawn:0,idle:0,attacks:0,strides:0,frames:0,frame2:0,last:[]};
const CM_PUFF={green:"#8fbf5a",stink:"#a39a52",steam:"#e9edf2",volcano:"#b7a58f",fog:"#d3dae4",exhaust:"#7a7a7a"};
function _cmParse(s){const o={idle:{},atk:"lunge",am:""};if(typeof s!=="string")return o;const p=s.split("|");
 for(const t of (p[0]||"").split("+")){if(!t)continue;const q=t.split(":");o.idle[q[0]]=q.slice(1).join(":")||true;}
 if(p[1]){const q=p[1].split(":");o.atk=q[0]||"lunge";o.am=q[1]||"";}return o;}
function _cmFor(e){const d=e&&e.def;if(!d)return null;const k=(e.isBoss?"boss:":"")+d.id;let s=_cmSpec.get(k);if(s!==undefined)return s;
 const T=(typeof CREATURE_MOTION!=="undefined")?CREATURE_MOTION:null;s=T&&T[k]!==undefined?_cmParse(T[k]):(e.isDog?null:_cmParse("|lunge"));_cmSpec.set(k,s);return s;}
function _cmIdleOn(){if(!_daOn()||!juiceOn())return false;if(typeof _rGov!=="undefined"&&_rGov.tripped)return false;try{if(typeof document!=="undefined"&&document.visibilityState&&document.visibilityState!=="visible")return false;}catch(e){}return true;}
function _cmH(e,i){return _tileHash((e.uid|0)+7,i|0,73);}
function _cmSin(t,per,ph){return Math.sin(((t+ph)%per)/per*Math.PI*2);}
/* MOB-106: did Dad change tiles on the last turn? (the Motion-Sensor Light is lit while he moves, dark when he held
   still). Tracked every drawn frame from game.turn and his position; a new floor or run counts as moved. */
let _cmDad={g:null,d:-1,t:-1,x:0,y:0,moved:true};
function _cmDadMoved(){if(typeof game==="undefined"||!game)return true;const T=game.turn|0;
 if(_cmDad.g!==game||_cmDad.d!==game.depth){_cmDad={g:game,d:game.depth,t:T,x:game.px,y:game.py,moved:true};return true;}
 if(T!==_cmDad.t){_cmDad.moved=game.px!==_cmDad.x||game.py!==_cmDad.y;_cmDad.t=T;_cmDad.x=game.px;_cmDad.y=game.py;}return _cmDad.moved;}
/* MOB-106: which sprite frame to draw: the creature's own, or its CREATURE_FRAMES second frame per the "frame" token */
function _cmFrame(e,S,spr,tq,ph,idleOn){const I=S&&S.idle;if(!I||!I.frame||e.isBoss)return spr;
 const F=(typeof CREATURE_FRAMES!=="undefined"&&CREATURE_FRAMES)?CREATURE_FRAMES[e.def.id]:null;if(!Array.isArray(F))return spr;
 if(I.frame==="moved")return(_daOn()&&juiceOn()&&!_cmDadMoved())?F:spr;
 if(!idleOn)return spr;const ms=Math.max(CM_IDLE_MS,+I.frame||500);return(Math.floor((tq+ph)/ms)&1)?F:spr;}
function _cmBegin(){_cmSeen=false;_cmDadMoved();}
function _cmEnd(){_cmLive=_cmSeen&&_cmIdleOn();if(_cmLive)_cmNext=_rNow()+CM_IDLE_MS;_cmStats.frames++;}
function creatureMotionStats(){return{on:_daOn()&&juiceOn(),idleOn:_cmIdleOn(),live:_cmLive,drawn:_cmStats.drawn,idle:_cmStats.idle,attacks:_cmStats.attacks,strides:_cmStats.strides,frames:_cmStats.frames,frame2:_cmStats.frame2,last:_cmStats.last.slice()};}
function creatureMotionSpec(e){return _cmFor(e);}
/* attack + step detection against what the previous drawn frame saw */
function _cmTrack(e,S){if(typeof game==="undefined"||!game)return null;const r=_cmRec.get(e),n=_rNow(),T=game.turn|0;let a=r&&r.atk||null,w=r&&r.walk||null;
 if(r&&r.d===game.depth&&r.g===game){const mv=e.x!==r.x||e.y!==r.y;
  if(mv&&S&&S.idle.stride&&Math.abs(e.x-r.x)<=1&&Math.abs(e.y-r.y)<=1&&_daOn()){w={t0:n,left:!(r.walk&&r.walk.left)};_cmStats.strides++;requestAnim(DAD_WALK_MS+40);}
  if(T!==r.t&&!mv&&_daOn()&&S&&S.atk!=="none"&&!e.isDog&&e.mood!=="calm"&&!(e.stun>0)&&e.hp>0&&(Math.max(Math.abs(e.x-game.px),Math.abs(e.y-game.py))===1||(typeof m162Lunge==="function"&&m162Lunge(e)))){/* MOB-162: a swing at the companion too */
   const _m162=(typeof m162Lunge==="function")?m162Lunge(e):null;
   const dl=(typeof _daAtk!=="undefined"&&_daAtk)?Math.max(0,DAD_ATK_MS-(n-_daAtk.t0)-40):0;/* let Dad's own swing land first */
   a={t0:n+dl,dx:_m162?_m162.dx:Math.sign(game.px-e.x),dy:_m162?_m162.dy:Math.sign(game.py-e.y)};_cmStats.attacks++;requestAnim(dl+CM_ATK_MS+60);}}
 else{a=null;w=null;}
 const o={g:game,d:game.depth,x:e.x,y:e.y,t:T,atk:a,walk:w};_cmRec.set(e,o);return o;}
/* attack offsets: {x,y,sy (squash, 1 = none),j (jitter px)} */
function _cmAtkPose(S,a,n,e){const t=n-a.t0;if(t<0)return null;const slow=S.am==="slow";const D=CM_ATK_MS*(slow?1.5:1);if(t>=D)return false;const p=t/D;let L=S.am==="short"?3:S.am==="tiny"?2:5,x=0,y=0,sy=1,jx=0,jy=0,dust=false;
 const k=S.atk;const out=p<0.62?p/0.62:1-(p-0.62)/0.38;
 if(k==="ram"){L=7;x=a.dx*L*out;y=a.dy*L*out;jx=(_cmH(e,t>>5)&1)?1:-1;if(S.am==="veer")x-=2*out;}
 else if(k==="slam"){if(p<0.4){sy=1-0.2*(p/0.4);}else if(p<0.7){sy=1;y=-3*Math.sin((p-0.4)/0.3*Math.PI);}else dust=true;}
 else if(k==="swarm"){if(p<0.4){jx=(_cmH(e,t>>4)&1)?1:-1;jy=(_cmH(e,(t>>4)+9)&1)?1:-1;}else{const q=(p-0.4)/0.6,o2=q<0.6?q/0.6:1-(q-0.6)/0.4;x=a.dx*L*o2;y=a.dy*L*o2;}}
 else if(k==="hop"){x=a.dx*L*out;y=a.dy*L*out-4*Math.sin(Math.min(1,p/0.62)*Math.PI);}
 else{x=a.dx*L*out;y=a.dy*L*out;}
 return{x:Math.round(x+jx),y:Math.round(y+jy),sy:sy,dust:dust,p:p};}
function _cmTinted(e,col){let m=_cmTint.get(e.cv);if(!m){m={};_cmTint.set(e.cv,m);}if(m[col]!==undefined)return m[col];
 const W=_sprImgDims(e.cv).w||e.w,H=_sprImgDims(e.cv).h||e.h,o=_sprNewCanvas(W,H);if(!o){m[col]=null;return null;}
 try{o.x.drawImage(e.cv,0,0);o.x.globalCompositeOperation="source-atop";o.x.globalAlpha=0.32;o.x.fillStyle=col;o.x.fillRect(0,0,W,H);o.x.globalAlpha=1;o.x.globalCompositeOperation="source-over";}catch(err){m[col]=null;return null;}
 m[col]={cv:o.c,w:e.w,h:e.h};return m[col];}
function _cmGlintSpot(spr){let g=_cmGlint.get(spr);if(g)return g;g={x:22,y:8};for(let y=0;y<spr.length;y++){const r=spr[y]||"";let hit=-1;for(let x=r.length-1;x>=0;x--)if(r[x]!=="."){hit=x;break;}if(hit>=0){g={x:Math.max(2,hit-3),y:y+2};break;}}_cmGlint.set(spr,g);return g;}
/* draws one creature; returns the drawn top-left [x,y] so the M15 flash, the MOB-75 aura and the HP bar follow it */
function drawCreatureAnim(e,px,py){const spr=e.def&&e.def.sprite;const S=_cmFor(e);if(!S||!spr){drawSprite(spr,px,py,1);return[px,py];}
 _cmStats.drawn++;const r=_cmTrack(e,S);const n=_rNow(),I=S.idle,idleOn=_cmIdleOn();
 let anyIdle=false;for(const k in I){if((k!=="stride"||I[k]==="always")&&!(k==="frame"&&I[k]==="moved")){anyIdle=true;break;}}if(I.face||I.rage)anyIdle=true;
 if(_sprCacheOK===null)_sprCacheOK=!!_sprNewCanvas(1,1);let E=_sprCacheOK?_sprCached(spr,null,null):null;
 let ap=null;if(r&&r.atk){ap=_cmAtkPose(S,r.atk,n,e);if(ap===false){r.atk=null;ap=null;}}
 let wf=null;if(r&&r.walk){const t=n-r.walk.t0;if(t>=0&&t<DAD_WALK_MS)wf=t<DAD_STEP_MS?(r.walk.left?{l:-2,r:0,b:-1}:{l:0,r:-2,b:-1}):{l:0,r:0,b:1};else r.walk=null;}
 const tq=Math.floor(n/CM_IDLE_MS)*CM_IDLE_MS,ph=_cmH(e,1)%4000;
 const fr=_cmFrame(e,S,spr,tq,ph,idleOn&&anyIdle);if(fr!==spr){E=_sprCacheOK?_sprCached(fr,null,null):null;_cmStats.frame2++;}/* MOB-106 */
 let ox=0,oy=0,rot=0,sy=1,fx=false,al=1,shadow=false,tint=null;
 if(idleOn&&anyIdle){_cmSeen=true;_cmStats.idle++;
  if(I.bob){oy-=Math.round((1+_cmSin(tq,I.bob==="fast"?600:1200,ph))/2);}
  if(I.breathe){const per=I.breathe==="slow"?2000:I.breathe==="vslow"?3200:I.breathe==="heavy"?2400:1600;sy*=1+(I.breathe==="heavy"?0.05:0.035)*_cmSin(tq,per,ph);}
  if(I.wobble){const A=I.wobble==="tiny"?2:I.wobble==="slow"?3:4,per=I.wobble==="slow"?2400:I.wobble==="tiny"?2000:1400;rot+=A*Math.PI/180*_cmSin(tq,per,ph);}
  if(I.jitter||(I.rage&&e.hoaPhase>=3)){const s=Math.floor(tq/CM_IDLE_MS);if(I.jitter==="fast"||I.rage||(_cmH(e,s)%3)!==0){ox+=(_cmH(e,s*2)%3)-1;oy+=(_cmH(e,s*2+1)%3)-1;}}
  if(I.hover){oy+=-1-Math.round(_cmSin(tq,1800,ph));shadow=true;}
  if(I.flutter){oy-=(Math.floor((tq+ph)/250)&1);rot+=3*Math.PI/180*_cmSin(tq,500,ph);}
  if(I.fade){const mn=I.fade===true?0.6:Math.max(0.2,Math.min(0.9,(+I.fade||60)/100));al*=mn+(1-mn)*(0.5+0.5*_cmSin(tq,2600,ph));}
  if(I.skitter){ox+=Math.round(1.5*_cmSin(tq,1000,ph));rot+=6*Math.PI/180*_cmSin(tq,700,ph);}
  if(I.creep){ox+=Math.round(_cmSin(tq,3000,ph));}
  if(I.tint)tint=_cmSin(tq,3000,ph)>=0?"#ff7a3a":"#58a8ff";
  if(I.stride==="always"&&!wf){const t=(tq+ph)%400;wf=t<200?(Math.floor((tq+ph)/400)&1?{l:-2,r:0,b:-1}:{l:0,r:-2,b:-1}):{l:0,r:0,b:1};}}
 if(I.face&&idleOn&&typeof game!=="undefined"&&game){if(I.face==="scan")fx=idleOn?(Math.floor((tq+ph)/2500)&1)===1:false;else fx=game.px<e.x;}
 if(ap){ox+=ap.x;oy+=ap.y;sy*=ap.sy;}
 if(wf&&!I.stride)wf=null;
 const X=px+ox,Y=py+oy;
 if(shadow){ctx.fillStyle="rgba(0,0,0,0.28)";ctx.fillRect(px+9,py+30,14,2);}
 if(!E||!E.cv){drawSprite(fr,X,Y,1);}
 else{if(tint){const T2=_cmTinted(E,tint);if(T2)E=T2;}ctx.imageSmoothingEnabled=false;
  const tr=rot||sy!==1||fx||al!==1;if(tr){ctx.save();if(al!==1)ctx.globalAlpha=al;ctx.translate(X+16,Y+32);if(rot)ctx.rotate(rot);if(sy!==1||fx)ctx.scale(fx?-1:1,sy);ctx.translate(-16,-32);}
  const bx=tr?0:X,by=tr?0:Y;
  if(wf){const g=_daLegs(spr),W=E.w,H=E.h,lt=Math.max(0,g.top-Math.max(0,-wf.b));_daBlit(E,0,lt,g.split,H-lt,bx,by+wf.l,1);_daBlit(E,g.split,lt,W-g.split,H-lt,bx,by+wf.r,1);_daBlit(E,0,0,W,g.top,bx,by+wf.b,1);}
  else ctx.drawImage(E.cv,bx,by,E.w,E.h);
  if(tr)ctx.restore();}
 /* extras drawn on top */
 if(idleOn&&I.glint){const c=Math.floor((tq+ph)/CM_IDLE_MS)%13;if(c<2){const g=_cmGlintSpot(spr);ctx.fillStyle="#ffffff";const gx=X+g.x,gy=Y+g.y;ctx.fillRect(gx,gy,1,1);if(c===0){ctx.fillRect(gx-1,gy,3,1);ctx.fillRect(gx,gy-1,1,3);}}}
 if(idleOn&&I.puff){const q=String(I.puff).split(":"),col=CM_PUFF[q[0]]||"#d0d0d0",mode2=q[1]||"",cyc=Math.floor((tq+ph)/1200);
  if(mode2!=="rare"||cyc%4===0){const np=mode2==="steady"?3:2;ctx.globalAlpha=0.7;ctx.fillStyle=col;for(let i=0;i<np;i++){const t=((tq+ph+i*400)%1200)/1200,hx=(_cmH(e,cyc*5+i)%9)-4;ctx.fillRect(Math.round(X+15+hx+t*3),Math.round(Y+6-t*9),t<0.5?2:3,t<0.5?2:3);}ctx.globalAlpha=1;}}
 if(I.beam){ctx.fillStyle="rgba(255,236,140,0.22)";ctx.beginPath();const d=fx?-1:1,bx0=X+16+d*10,by0=Y+14;ctx.moveTo(bx0,by0);ctx.lineTo(bx0+d*20,by0-7);ctx.lineTo(bx0+d*20,by0+9);ctx.closePath();ctx.fill();}
 if(ap&&ap.dust){ctx.fillStyle="rgba(190,180,160,0.8)";ctx.fillRect(X+5,Y+29,2,2);ctx.fillRect(X+25,Y+29,2,2);ctx.fillRect(X+2,Y+27,1,1);ctx.fillRect(X+29,Y+27,1,1);}
 if(ap&&S.am==="card"&&ap.p<0.7){ctx.fillStyle="#f4d020";ctx.fillRect(X+22,Y-2,5,7);}
 if(_cmStats.last.length>=8)_cmStats.last.shift();_cmStats.last.push({id:e.def.id,ox:ox,oy:oy,rot:+rot.toFixed(3),sy:+sy.toFixed(3),fx:fx,al:+al.toFixed(2),atk:ap?S.atk:null,walk:!!wf,f2:fr!==spr});
 return[X,Y];}
/* ===== M15 GAME FEEL ("juice", mobile plan) =====
   Purely visual: no game state is changed and Math.random is never called (all jitter comes from _tileHash), so
   seeded runs and the harness are unaffected. Everything is detected at draw time in drawWorld by comparing each
   entity with what the previous drawn frame saw (position, hp, presence), so every damage source is covered
   without hooks in game.js:
   - tweened movement (JUICE_TWEEN_MS): Dad, camera, enemies and the companion glide one tile instead of jumping;
   - hit flash (white silhouette) + knockback nudge on enemies, floating numbers (-n red/white, +n green, KO gold);
   - death puff particles when a visible enemy disappears (gold and bigger for bosses);
   - small screen shake on big hits, boss kills and HOA phase changes; red edge vignette when the Dad is hurt;
   - boss banner when a boss first comes into view, and on each HOA finale phase change;
   - smooth FOV falloff: a radial darkening toward the edge of the Dad's sight radius (not motion; stays on).
   Motion (everything except lighting and a static banner) follows juiceMotion(): the in-game MOTION toggle
   (localStorage sda_motion "1"/"0"), else off under prefers-reduced-motion. N29's walk/attack frames use the same
   switch. ?nojuice turns all of M15 off (frames identical to the pre-M15 build); ?nolight turns off only the
   lighting. juiceStats() for tests. */
const JUICE_TWEEN_MS=80,JUICE_FLASH_MS=110,JUICE_KNOCK_MS=120,JUICE_FLOAT_MS=650,JUICE_PUFF_MS=450,JUICE_VIG_MS=280,JUICE_BANNER_MS=1800;
const JUICE_BOSS_SUBS=["It has been expecting you. It has a clipboard.","It has read the reviews. It wrote some of them.","There is no appointment. It does not need one.","It knows about the garage. Everyone knows about the garage.","It was here first. It will remind you of this."];
let _jzOff=null,_jzNoLight=null,_jzKey=null,_jzE=new WeakMap(),_jzPrev=[],_jzCam=null,_jzDad=null,_jzAlly=null,_jzFx=[],_jzShake=null,_jzVig=null,_jzBanner=null,_jzBossSeen=new WeakSet();
const _jzStats={tweens:0,flashes:0,floats:0,puffs:0,shakes:0,banners:0,vignettes:0,knocks:0,lit:0};let _jzLast={cam:[0,0],dad:[0,0],shake:[0,0]};
const _jzSilC=new WeakMap();
function _jzQ(re){try{return typeof location!=="undefined"&&location&&re.test(location.search||"");}catch(e){return false;}}
function juiceOn(){if(_jzOff===null)_jzOff=_jzQ(/[?&]nojuice(?:[=&]|$)/);return !_jzOff;}
function _jzLightOn(){if(_jzNoLight===null)_jzNoLight=_jzQ(/[?&]nolight(?:[=&]|$)/);return juiceOn()&&!_jzNoLight;}
function juiceMotion(){let p=null;try{p=localStorage.getItem("sda_motion");}catch(e){}if(p==="1")return true;if(p==="0")return false;
 try{if(typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches)return false;}catch(e){}return true;}
function setJuiceMotion(on){try{localStorage.setItem("sda_motion",on?"1":"0");}catch(e){}if(!on){_jzFx=[];_jzShake=null;_jzVig=null;_jzCam=null;_jzDad=null;_jzAlly=null;_daWalk=null;_daAtk=null;}if(typeof syncMotionBtn==="function")syncMotionBtn();markDirty();}
function toggleJuiceMotion(){const on=!juiceMotion();setJuiceMotion(on);return on;}
function syncMotionBtn(){try{if(typeof document==="undefined"||!document.querySelectorAll)return;const on=juiceMotion();document.querySelectorAll('[data-act="motion"]').forEach(b=>{b.textContent=on?"MOTION":"MOTION ✕";b.title=(on?"Turn off":"Turn on")+" motion effects (screen shake, sliding, damage numbers)";});}catch(e){}}
function juiceStats(){return{on:juiceOn(),motion:juiceMotion(),light:_jzLightOn(),active:_jzFx.length,banner:_jzBanner?_jzBanner.title:null,cam:_jzLast.cam.slice(),dad:_jzLast.dad.slice(),shake:_jzLast.shake.slice(),..._jzStats};}
function _jzEase(p){p=Math.max(0,Math.min(1,p));return 1-(1-p)*(1-p);}
/* a glide from (fx,fy) to (x,y) in tiles; restarting mid-glide starts from where it is drawn now */
function _jzTw(rec,x,y,n,max){if(!rec)return{x:x,y:y,fx:x,fy:y,t0:-1e9};if(rec.x!==x||rec.y!==y){const c=_jzTwAt(rec,n);const far=Math.abs(x-rec.x)>max||Math.abs(y-rec.y)>max;rec.fx=far?x:c[0];rec.fy=far?y:c[1];rec.x=x;rec.y=y;rec.t0=n;if(!far){_jzStats.tweens++;requestAnim(JUICE_TWEEN_MS+30);}}return rec;}
function _jzTwAt(rec,n){if(!rec)return[0,0];const p=(n-rec.t0)/JUICE_TWEEN_MS;if(p>=1)return[rec.x,rec.y];const e=_jzEase(p);return[rec.fx+(rec.x-rec.fx)*e,rec.fy+(rec.y-rec.fy)*e];}
function _jzAdd(f){_jzFx.push(f);if(_jzFx.length>80)_jzFx.splice(0,_jzFx.length-80);requestAnim((f.ms||600)+40);}
function _jzFloat(x,y,txt,col,n){let k=0;for(const f of _jzFx)if(f.k==="float"&&f.x===x&&f.y===y&&n-f.t0<JUICE_FLOAT_MS)k++;_jzAdd({k:"float",x:x,y:y,txt:txt,col:col,t0:n,ms:JUICE_FLOAT_MS,dy:k*11});_jzStats.floats++;}
function _jzShakeAt(amp,ms,n){if(!_jzShake||n-_jzShake.t0>=_jzShake.ms||amp>=_jzShake.amp){_jzShake={amp:amp,ms:ms,t0:n};}_jzStats.shakes++;requestAnim(ms+30);}
function _jzBannerAt(title,sub,n){_jzBanner={title:title,sub:sub||"",t0:n,ms:JUICE_BANNER_MS};_jzStats.banners++;requestAnim(JUICE_BANNER_MS+40);}
function _jzSil(cv,col){let m=_jzSilC.get(cv);if(!m){m=new Map();_jzSilC.set(cv,m);}let s=m.get(col);if(s)return s;const d=_sprImgDims(cv);const nc=_sprNewCanvas(d.w,d.h);if(!nc)return null;const x=nc.x;x.drawImage(cv,0,0);x.globalCompositeOperation="source-in";x.fillStyle=col;x.fillRect(0,0,d.w,d.h);s=nc.c;m.set(col,s);return s;}
/* called once per drawWorld after the camera is known: updates trackers, spawns effects, applies the world offset */
function _jzBegin(){if(!juiceOn())return null;const n=_rNow(),mo=juiceMotion();
 if(!_jzKey||_jzKey.g!==game||_jzKey.f!==game.floor||_jzKey.w!==VIEW_W||_jzKey.h!==VIEW_H){const fresh=!_jzKey||_jzKey.g!==game||_jzKey.f!==game.floor;_jzKey={g:game,f:game.floor,w:VIEW_W,h:VIEW_H};_jzCam=null;_jzDad=null;if(fresh){_jzE=new WeakMap();_jzPrev=[];_jzAlly=null;_jzFx=[];_jzDad=null;_jzKey.hp=game.hp;}}
 /* Dad + camera glides */
 if(mo){_jzCam=_jzTw(_jzCam,camX,camY,n,1);_jzDad=_jzTw(_jzDad,game.px,game.py,n,1);}else{_jzCam=null;_jzDad=null;}
 const cam=mo?_jzTwAt(_jzCam,n):[camX,camY],dad=mo?_jzTwAt(_jzDad,n):[game.px,game.py];
 /* Dad hp */
 if(typeof _jzKey.hp!=="number")_jzKey.hp=game.hp;const dh=game.hp-_jzKey.hp;
 if(dh&&mo){if(dh<0){_jzFloat(game.px,game.py,String(dh),"#ff5a4a",n);_jzVig={t0:n,ms:JUICE_VIG_MS,a:Math.min(0.55,0.25+(-dh)/Math.max(1,game.maxhp))};_jzStats.vignettes++;requestAnim(JUICE_VIG_MS+30);if(-dh>=Math.max(8,game.maxhp*0.25))_jzShakeAt(3,200,n);}else _jzFloat(game.px,game.py,"+"+dh,"#7be36a",n);}
 _jzKey.hp=game.hp;
 /* enemies: glide, hit flash, knockback, numbers, boss banners */
 const cur=[];for(const e of game.enemies){let r=_jzE.get(e);const v=!!(game.vis[e.y]&&game.vis[e.y][e.x]);
  if(!r){r={tw:null,hp:e.hp,fl:-1e9,kn:null,ph:e.hoaPhase};_jzE.set(e,r);}
  if(mo)r.tw=_jzTw(r.tw,e.x,e.y,n,2);else r.tw=null;
  if(e.hp!==r.hp&&v&&mo){const d=e.hp-r.hp;if(d<0){r.fl=n;_jzStats.flashes++;_jzFloat(e.x,e.y,String(d),"#ffffff",n);requestAnim(JUICE_FLASH_MS+30);
    const kx=Math.sign(e.x-game.px),ky=Math.sign(e.y-game.py);if((kx||ky)&&Math.abs(e.x-game.px)<=1&&Math.abs(e.y-game.py)<=1){r.kn={dx:kx,dy:ky,t0:n};_jzStats.knocks++;requestAnim(JUICE_KNOCK_MS+30);}
    if(-d>=Math.max(6,(e.maxhp||1)*0.4))_jzShakeAt(e.isBoss?3:2,150,n);}else _jzFloat(e.x,e.y,"+"+d,"#7be36a",n);}
  r.hp=e.hp;
  if(e.isBoss&&v&&!_jzBossSeen.has(e)){_jzBossSeen.add(e);if(typeof sfxVibe==="function")sfxVibe("boss");/* MOB-81 */_jzBannerAt("BOSS: "+(e.def.name||"Something Large").toUpperCase(),JUICE_BOSS_SUBS[_tileHash(game.depth|0,7,3)%JUICE_BOSS_SUBS.length],n);}
  if(e.hoaPhase!==r.ph){if(r.ph!==undefined&&e.hoaPhase>r.ph&&typeof HOA_PHASES!=="undefined"&&HOA_PHASES[e.hoaPhase-1]){const P=HOA_PHASES[e.hoaPhase-1];_jzBannerAt("PHASE "+e.hoaPhase+": "+String(P.name||"").toUpperCase(),"The meeting is not over. The meeting is never over.",n);if(mo)_jzShakeAt(4,350,n);}r.ph=e.hoaPhase;}
  cur.push({e:e,x:e.x,y:e.y,boss:!!e.isBoss,v:v});}
 /* a visible enemy that vanished from the same floor was defeated: puff + KO */
 if(_jzPrev.length){const now=new Set(game.enemies);for(const p of _jzPrev){if(now.has(p.e)||!p.v)continue;if(mo){_jzAdd({k:"puff",x:p.x,y:p.y,boss:p.boss,t0:n,ms:JUICE_PUFF_MS*(p.boss?1.5:1),seed:_tileHash(p.x,p.y,(game.turn|0)+(game.depth|0)*977)});_jzStats.puffs++;_jzFloat(p.x,p.y,"KO","#f4c430",n);if(p.boss)_jzShakeAt(4,400,n);}}}
 _jzPrev=cur;
 /* companion glide + hp */
 const A=game.ally;if(A&&typeof A.x==="number"){if(!_jzAlly||_jzAlly.a!==A)_jzAlly={a:A,tw:null,hp:A.hp};if(mo)_jzAlly.tw=_jzTw(_jzAlly.tw,A.x,A.y,n,2);else _jzAlly.tw=null;
  if(typeof A.hp==="number"&&A.hp!==_jzAlly.hp&&mo&&game.vis[A.y]&&game.vis[A.y][A.x]){const d=A.hp-_jzAlly.hp;_jzFloat(A.x,A.y,d<0?String(d):"+"+d,d<0?"#ffa64a":"#7be36a",n);}_jzAlly.hp=A.hp;}else _jzAlly=null;
 /* world offset = camera glide + shake (whole logical px, so tiles never get seams) */
 let ox=Math.round((camX-cam[0])*TILE),oy=Math.round((camY-cam[1])*TILE),sx=0,sy=0;
 if(_jzShake&&mo){const t=n-_jzShake.t0;if(t<_jzShake.ms){const a=_jzShake.amp*(1-t/_jzShake.ms),k=Math.floor(t/32),h=_tileHash(k,_jzShake.t0|0,5);sx=Math.round(((h%3)-1)*a);sy=Math.round((((h>>>4)%3)-1)*a);if(!sx&&!sy)sx=Math.round(a)*(k&1?1:-1);}else _jzShake=null;}
 ox+=sx;oy+=sy;_jzLast={cam:[ox-sx,oy-sy],dad:[Math.round((dad[0]-game.px)*TILE),Math.round((dad[1]-game.py)*TILE)],shake:[sx,sy]};
 if((ox||oy)&&ctx.translate)ctx.translate(ox,oy);
 const J={n:n,mo:mo,ox:ox,oy:oy,dad:dad,grad:null,md:mo?_jzLast.dad.slice():[0,0]};/* MOB-39: md = Dad glide offset; the light/fog mask is drawn with it */
 if(_jzLightOn()&&typeof ctx.createRadialGradient==="function"){const R=Math.max(4,Math.min(8,4+Math.floor((typeof effPer==="function"?effPer():0)/3)));const cx=(dad[0]-camX)*TILE+TILE/2,cy=(dad[1]-camY)*TILE+TILE/2,rp=(R+0.5)*TILE;
  const g=ctx.createRadialGradient(cx,cy,rp*0.42,cx,cy,rp);g.addColorStop(0,"rgba(4,5,9,0)");g.addColorStop(0.55,"rgba(4,5,9,0.12)");g.addColorStop(1,"rgba(4,5,9,0.36)");J.grad=g;}
 return J;}
/* MOB-39: while Dad glides, the field-of-view shading (dim for out-of-sight tiles, soft light for the rest) moves
   with him instead of jumping a tile ahead at the start of each step and sliding back (on phones this read as the
   light around him flickering during auto-travel). Static frames never call this, so they are unchanged. */
function _jzMask(J,ext){const ax=J.md[0],ay=J.md[1],e=ext+1;
 for(let vy=-e;vy<VIEW_H+e;vy++)for(let vx=-e;vx<VIEW_W+e;vx++){const mx=camX+vx,my=camY+vy,px=vx*TILE+ax,py=vy*TILE+ay;
  if(mx>=0&&my>=0&&mx<MAP_W&&my<MAP_H&&game.vis[my][mx])_jzLight(J,px,py);else{ctx.fillStyle="rgba(4,5,9,0.55)";ctx.fillRect(px,py,TILE,TILE);}}}
function _jzLight(J,px,py){if(J&&J.grad){ctx.fillStyle=J.grad;ctx.fillRect(px,py,TILE,TILE);_jzStats.lit++;}}
/* where an entity is drawn this frame (logical px, world space), incl. glide + knockback */
function _jzPos(J,e,px,py){if(!J||!J.mo)return[px,py];const r=_jzE.get(e);if(!r)return[px,py];let x=px,y=py;if(r.tw){const c=_jzTwAt(r.tw,J.n);x+=Math.round((c[0]-e.x)*TILE);y+=Math.round((c[1]-e.y)*TILE);}
 if(r.kn){const t=(J.n-r.kn.t0)/JUICE_KNOCK_MS;if(t<1){const s=Math.round(3*Math.sin(Math.PI*t));x+=r.kn.dx*s;y+=r.kn.dy*s;}else r.kn=null;}return[x,y];}
function _jzAllyPos(J,px,py){if(!J||!J.mo||!_jzAlly||!_jzAlly.tw||!game.ally)return[px,py];const c=_jzTwAt(_jzAlly.tw,J.n);return[px+Math.round((c[0]-game.ally.x)*TILE),py+Math.round((c[1]-game.ally.y)*TILE)];}
function _jzDadPos(J,px,py){if(!J||!J.mo)return[px,py];return[px+Math.round((J.dad[0]-game.px)*TILE),py+Math.round((J.dad[1]-game.py)*TILE)];}
function _jzFlash(J,e,x,y){if(!J||!J.mo)return;const r=_jzE.get(e);if(!r)return;const t=(J.n-r.fl)/JUICE_FLASH_MS;if(t<0||t>=1)return;if(_sprCacheOK===null)_sprCacheOK=!!_sprNewCanvas(1,1);if(!_sprCacheOK)return;
 const c=_sprCached(e.def.sprite,null,null);if(!c||!c.cv)return;const s=_jzSil(c.cv,"#ffffff");if(!s)return;ctx.globalAlpha=0.85*(1-t);ctx.drawImage(s,x,y,c.w,c.h);ctx.globalAlpha=1;}
/* world-space effects (after drawFX): puffs and floating numbers */
function _jzWorldFx(J){if(!J)return;const n=J.n;
 for(let i=_jzFx.length-1;i>=0;i--){const f=_jzFx[i],t=(n-f.t0)/f.ms;if(t>=1){_jzFx.splice(i,1);continue;}if(t<0)continue;const bx=(f.x-camX)*TILE+TILE/2,by=(f.y-camY)*TILE+TILE/2;
  if(f.k==="puff"){const N=f.boss?18:10,sp=(f.boss?22:16)*_jzEase(t),sz=Math.max(2,Math.round((f.boss?5:4)*(1-t*0.6)));ctx.globalAlpha=Math.max(0,0.9*(1-t));
   for(let q=0;q<N;q++){const h=_tileHash(q,f.seed&0xffff,f.seed>>>16),ang=(q/N)*Math.PI*2+((h%100)/100-0.5)*0.7,v=0.6+((h>>>8)%40)/100;ctx.fillStyle=(q%3===0)?(f.boss?"#fff2b0":"#ffffff"):(f.boss?"#f4c430":"#cfc9bb");
    ctx.fillRect(Math.round(bx+Math.cos(ang)*sp*v)-1,Math.round(by+Math.sin(ang)*sp*v-4*t)-1,sz,sz);}ctx.globalAlpha=1;}
  else if(f.k==="float"){const y=Math.round(by-17-12*_jzEase(t)-f.dy),a=t<0.6?1:Math.max(0,1-(t-0.6)/0.4);ctx.globalAlpha=a;ctx.font="bold 11px monospace";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=3;ctx.strokeStyle="#0b0b10";ctx.strokeText(f.txt,Math.round(bx),y);ctx.fillStyle=f.col;ctx.fillText(f.txt,Math.round(bx),y);ctx.globalAlpha=1;ctx.textAlign="start";ctx.textBaseline="alphabetic";}}}
/* screen-space effects (after the world offset is undone): hurt vignette and the boss banner */
function _jzScreenFx(J){if(!J)return;const n=J.n,CW=VIEW_W*TILE,CH=VIEW_H*TILE;
 if(_jzVig&&J.mo&&typeof ctx.createRadialGradient==="function"){const t=(n-_jzVig.t0)/_jzVig.ms;if(t<1){const g=ctx.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*0.32,CW/2,CH/2,Math.max(CW,CH)*0.72);g.addColorStop(0,"rgba(200,30,30,0)");g.addColorStop(1,"rgba(200,30,30,"+(_jzVig.a*(1-t)).toFixed(3)+")");ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);}else _jzVig=null;}
 if(_jzBanner){const B=_jzBanner,t=n-B.t0;if(t>=B.ms||t<0){_jzBanner=null;return;}const H=36,y=Math.round(CH*0.16);let x=0,a=1;
  if(J.mo){if(t<180)x=-Math.round(CW*(1-_jzEase(t/180)));if(t>B.ms-300)a=Math.max(0,(B.ms-t)/300);}
  ctx.globalAlpha=a*0.9;ctx.fillStyle="#2a0b0b";ctx.fillRect(x,y,CW,H);ctx.globalAlpha=a;ctx.fillStyle="#f4c430";ctx.fillRect(x,y,CW,2);ctx.fillRect(x,y+H-2,CW,2);
  ctx.textAlign="center";ctx.textBaseline="middle";let fs=14;ctx.font="bold "+fs+"px monospace";while(fs>8&&ctx.measureText&&ctx.measureText(B.title).width>CW-12){fs--;ctx.font="bold "+fs+"px monospace";}
  ctx.fillStyle="#f4c430";ctx.fillText(B.title,x+CW/2,y+13);let ss=9;ctx.font=ss+"px monospace";while(ss>6&&ctx.measureText&&ctx.measureText(B.sub).width>CW-10){ss--;ctx.font=ss+"px monospace";}ctx.fillStyle="#f4f1e8";ctx.fillText(B.sub,x+CW/2,y+27);
  ctx.globalAlpha=1;ctx.textAlign="start";ctx.textBaseline="alphabetic";}}
function _jzEnd(J){if(!J)return;if((J.ox||J.oy)&&ctx.setTransform)ctx.setTransform(RENDER_SCALE,0,0,RENDER_SCALE,0,0);_jzScreenFx(J);}
function lootSprite(it){return it.kind==="note"&&typeof SPR_FRIDGE_NOTE!=="undefined"?SPR_FRIDGE_NOTE:it.kind==="weapon"?SPR_GEAR_W:it.kind==="armor"?SPR_GEAR_A:it.kind==="charm"?SPR_CHARM:it.kind==="key"?SPR_KEY:it.kind==="object"?SPR_OBJECT:SPR_POTION;}
/* itemIconSprite: returns 32x32 sprite for inventory icon if available, else 16x16 fallback */
/* MOB-62 (KBP 2026-11-15, 2026-11-23): until an item is identified it shows one shared picture for its type:
   gear by slot (all unidentified trousers look the same), consumables by kind (food, drink, medicine, odd stuff). */
var CONS_UNID_TYPE={rehab:"odd",binder:"odd"};
function consUnidType(it){if(!it)return "odd";if(CONS_UNID_TYPE[it.id])return CONS_UNID_TYPE[it.id];const d=(typeof CONSUMABLES!=="undefined"&&CONSUMABLES.find(c=>c.id===it.id))||it;
 const n=d.nourish||0,h=d.hydrate||0;if(d.alcohol||h>n)return "drink";if(n>0)return "food";if(d.heal||d.cures||d.defBuff)return "medicine";return "odd";}
function unidItemSprite(it){if(!it)return null;
 if((it.kind==="weapon"||it.kind==="armor"||it.kind==="charm")&&it.idd===false){
  if(it.kind==="weapon")return typeof SPR_U_WEAPON!=="undefined"?SPR_U_WEAPON:null;if(it.kind==="charm")return typeof SPR_U_CHARM!=="undefined"?SPR_U_CHARM:null;
  const s=it.slot;return s==="head"&&typeof SPR_U_HEAD!=="undefined"?SPR_U_HEAD:s==="torso"&&typeof SPR_U_TORSO!=="undefined"?SPR_U_TORSO:s==="arms"&&typeof SPR_U_ARMS!=="undefined"?SPR_U_ARMS:s==="legs"&&typeof SPR_U_LEGS!=="undefined"?SPR_U_LEGS:s==="feet"&&typeof SPR_U_FEET!=="undefined"?SPR_U_FEET:null;}
 if(it.kind==="consumable"&&typeof consKnown==="function"&&!consKnown(it)){const k=consUnidType(it);
  return k==="food"&&typeof SPR_U_FOOD!=="undefined"?SPR_U_FOOD:k==="drink"&&typeof SPR_U_DRINK!=="undefined"?SPR_U_DRINK:k==="medicine"&&typeof SPR_U_MEDICINE!=="undefined"?SPR_U_MEDICINE:typeof SPR_U_ODD!=="undefined"?SPR_U_ODD:null;}
 return null;}
function itemIconSprite(it){const u=unidItemSprite(it);if(u)return u;return(it&&it.sprite)?it.sprite:lootSprite(it);}
function showEnemyHP(e){return game.globalReveal||e.shownHP||effPer()>=SHOW_HP_PER;}
/* M4 FRAME LOOP (mobile plan). render() is the requestAnimationFrame callback, but it only redraws when
   something may have changed: markDirty() was called, an animation window from requestAnim(ms) is open, or the
   RENDER_IDLE_MS safety net has elapsed. Any input event (capture phase), resize/rotation, visibility change and
   every setTimeout callback (click-path auto-walk, etc.) marks the frame dirty, so game logic needs no changes.
   Turn logic stays discrete; animation (M15) is purely visual and uses requestAnim(ms). Idle CPU ~0. */
const RENDER_IDLE_MS=1000;let _rDirty=true,_rAnimUntil=0,_rLastDraw=-1e9,_rFrames=0,_rSkipped=0;
function _rNow(){return(typeof performance!=="undefined"&&performance&&typeof performance.now==="function")?performance.now():Date.now();}
function markDirty(){_rDirty=true;}
function requestAnim(ms){const n=_rNow();if(n+(ms||0)>_rAnimUntil)_rAnimUntil=n+(ms||0);_rDirty=true;}
function renderStats(){return{frames:_rFrames,skipped:_rSkipped,dirty:_rDirty,animating:_rNow()<_rAnimUntil};}
(function _installDirtyHooks(){try{const h=()=>{_rDirty=true;};
 if(typeof window!=="undefined"&&window&&typeof window.addEventListener==="function"){
  ["keydown","keyup","pointerdown","pointerup","pointermove","pointercancel","mousedown","mouseup","mousemove","click","contextmenu","wheel","touchstart","touchend","resize","orientationchange","focus","pageshow"].forEach(t=>window.addEventListener(t,h,true));
  if(typeof window.setTimeout==="function"&&!window.__sdaTimeoutHooked){const _st=window.setTimeout.bind(window);
   window.setTimeout=function(fn,ms){const a=Array.prototype.slice.call(arguments,2);if(typeof fn!=="function")return _st.apply(null,arguments);return _st(function(){try{return fn.apply(this,a);}finally{_rDirty=true;}},ms);};
   window.__sdaTimeoutHooked=true;}}
 if(typeof document!=="undefined"&&document&&typeof document.addEventListener==="function")document.addEventListener("visibilitychange",h,true);
}catch(e){}})();
function drawFrame(){const CW=VIEW_W*TILE,CH=VIEW_H*TILE;try{if(ctx.setTransform)ctx.setTransform(RENDER_SCALE,0,0,RENDER_SCALE,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle="#06070b";ctx.fillRect(0,0,CW,CH);if(mode===State.PLAY&&game&&game.floor&&game.seen&&game.vis&&isFinite(game.px)&&isFinite(game.py))drawWorld();else drawMenuBackdrop();}catch(err){/* A draw error must never kill the loop (prevents the frozen-map / vanished-dad freeze). */if(typeof console!=="undefined")console.warn("render skipped frame:",err);}}
function render(){const n=_rNow();/* MOB-03: effects advance one step per drawn frame, so keep drawing while any are playing (the scan pulse used to wait for the next tap) */const _fxOn=typeof game!=="undefined"&&game&&game.fx&&game.fx.length>0&&typeof mode!=="undefined"&&mode===State.PLAY;const _au=((_auLive&&n>=_auNext)||(_cmLive&&n>=_cmNext))&&typeof mode!=="undefined"&&mode===State.PLAY;/* MOB-73: creature idle steps share the aura cadence *//* MOB-75: aura step (about 8 a second, only while one is on screen) */if(_rDirty||_fxOn||n<_rAnimUntil||_au||n-_rLastDraw>=RENDER_IDLE_MS){if(!(_au&&!_rDirty&&!_fxOn&&n>=_rAnimUntil))_rGovern(n);/* MOB-75: aura-only frames do not count toward the M17 governor */_rDirty=false;_rLastDraw=n;_rFrames++;drawFrame();}else _rSkipped++;requestAnimationFrame(render);}

/* M17: frame-rate governor. The M15 soft-light falloff is a radial-gradient fill on every lit tile; on a
   software-rasterised canvas (low-end Android, GPU blocklisted) it halves the frame rate during animation.
   While frames are drawn back to back, the average interval over 45 frames is measured; if it stays above
   RENDER_GOV_MS the lighting is switched off for this page load only (nothing saved; same as ?nolight).
   Fast devices never trip it, so their frames are unchanged. ?nogov disables the governor. */
const RENDER_GOV_MS=26,RENDER_GOV_N=45;
var _rGov={n:0,sum:0,off:null,tripped:false,avg:0};
function _rGovern(n){if(_rGov.tripped)return;if(_rGov.off===null){_rGov.off=(typeof _jzQ==="function")&&_jzQ(/[?&]nogov(?:[=&]|$)/);}if(_rGov.off)return;
 if(typeof _jzLightOn!=="function"||!_jzLightOn()){_rGov.n=0;_rGov.sum=0;return;}
 const dt=n-_rLastDraw;let vis=true;try{vis=typeof document==="undefined"||!document.visibilityState||document.visibilityState==="visible";}catch(e){}
 if(!vis||dt<=0||dt>=250){_rGov.n=0;_rGov.sum=0;return;}
 _rGov.n++;_rGov.sum+=dt;if(_rGov.n<RENDER_GOV_N)return;
 _rGov.avg=_rGov.sum/_rGov.n;_rGov.n=0;_rGov.sum=0;
 if(_rGov.avg>RENDER_GOV_MS){_rGov.tripped=true;_jzNoLight=true;try{console.info("[M17] slow frames (avg "+_rGov.avg.toFixed(1)+" ms): soft lighting off for this session");}catch(e){}}}
function renderGovStats(){return{tripped:_rGov.tripped,avg:_rGov.avg,off:!!_rGov.off,light:typeof _jzLightOn==="function"?_jzLightOn():null};}

/* ===== CLASS SELECT PORTRAITS =====
   Per-class illustrated backdrop drawn at 6× sprite scale (192×192) centered
   in the VIEW_W*TILE x VIEW_H*TILE canvas (480×320 desktop, 288×416 portrait) during State.CLASS. Scene elements fill the full canvas.
   ============================================================= */
const PORTRAIT_CFG={
  grill:   {top:'#2a0d00',bot:'#6a2200',accent:'#d97a2b'},
  diy:     {top:'#120c04',bot:'#2e1c0a',accent:'#c9a227'},
  tech:    {top:'#04080e',bot:'#0a1220',accent:'#37b0b0'},
  gym:     {top:'#160404',bot:'#360a0a',accent:'#e0453a'},
  tactical:{top:'#070d07',bot:'#111c11',accent:'#5fbf4f'},
  sports:  {top:'#050e05',bot:'#0a2010',accent:'#5fa8e0'},
  yard:    {top:'#060e04',bot:'#102808',accent:'#3a7d34'},
  gpaw:    {top:'#140c06',bot:'#3a2414',accent:'#c8c8c8'},/* MOB-102 */
};
function drawPortraitScene(id,CW,CH){
  switch(id){
    case 'grill':{
      const fg=ctx.createRadialGradient(CW/2,CH,0,CW/2,CH,CH*0.85);
      fg.addColorStop(0,'rgba(200,80,0,0.55)');fg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=fg;ctx.fillRect(0,0,CW,CH);
      ctx.fillStyle='#4a1a00';ctx.fillRect(0,CH*0.72,CW,CH*0.28);
      const fw=Math.ceil(CW/10);
      for(let i=0;i<10;i++){
        const fx=Math.round(i*CW/9);const fh=28+(i%3)*18;
        ctx.fillStyle='#c96a1a';ctx.fillRect(fx,CH-fh,fw,fh);
        ctx.fillStyle='#f09030';ctx.fillRect(fx+Math.round(fw*0.3),CH-Math.round(fh*0.6),Math.round(fw*0.4),Math.round(fh*0.6));
        ctx.fillStyle='#f4c430';ctx.fillRect(fx+Math.round(fw*0.4),CH-Math.round(fh*0.28),Math.round(fw*0.2),Math.round(fh*0.28));
      }
      ctx.fillStyle='rgba(70,70,70,0.18)';
      ctx.fillRect(Math.round(CW*0.18),0,36,Math.round(CH*0.62));
      ctx.fillRect(Math.round(CW*0.58),0,28,Math.round(CH*0.55));
      break;}
    case 'diy':{
      ctx.strokeStyle='rgba(42,58,90,0.38)';ctx.lineWidth=1;
      for(let x=0;x<CW;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,CH);ctx.stroke();}
      for(let y=0;y<CH;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(CW,y);ctx.stroke();}
      ctx.strokeStyle='rgba(95,168,224,0.28)';ctx.lineWidth=1;
      [[120,80],[360,80],[120,240],[360,240]].forEach(([x,y])=>{
        ctx.beginPath();ctx.moveTo(x-10,y);ctx.lineTo(x+10,y);ctx.stroke();
        ctx.beginPath();ctx.moveTo(x,y-10);ctx.lineTo(x,y+10);ctx.stroke();
      });
      ctx.fillStyle='#3a2208';ctx.fillRect(0,Math.round(CH*0.8),CW,Math.round(CH*0.2));
      for(let i=0;i<3;i++){ctx.fillStyle='#4a2e10';ctx.fillRect(0,Math.round(CH*0.8)+i*9,CW,5);}
      break;}
    case 'tech':{
      ctx.fillStyle='rgba(55,176,176,0.05)';
      for(let y=0;y<CH;y+=10){ctx.fillRect(0,y,CW,5);}
      const sg=ctx.createRadialGradient(CW/2,CH*0.38,0,CW/2,CH*0.38,CW*0.55);
      sg.addColorStop(0,'rgba(55,176,176,0.14)');sg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=sg;ctx.fillRect(0,0,CW,CH);
      ctx.fillStyle='rgba(95,191,79,0.22)';
      [[0.08,0.18,0.18],[0.10,0.27,0.13],[0.08,0.36,0.24],[0.10,0.45,0.10],[0.08,0.70,0.20],[0.10,0.79,0.14]].forEach(([xr,yr,wr])=>{ctx.fillRect(Math.round(CW*xr),Math.round(CH*yr),Math.round(CW*wr),3);});
      ctx.fillStyle='rgba(95,168,224,0.28)';
      [[0.70,0.18,0.16],[0.74,0.36,0.11],[0.71,0.79,0.13]].forEach(([xr,yr,wr])=>{ctx.fillRect(Math.round(CW*xr),Math.round(CH*yr),Math.round(CW*wr),3);});
      break;}
    case 'gym':{
      const gl=ctx.createRadialGradient(CW/2,CH*0.32,16,CW/2,CH*0.5,CW*0.6);
      gl.addColorStop(0,'rgba(224,69,58,0.18)');gl.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=gl;ctx.fillRect(0,0,CW,CH);
      ctx.fillStyle='#2e1a0a';ctx.fillRect(0,Math.round(CH*0.8),CW,Math.round(CH*0.2));
      ctx.fillStyle='#1a0a04';
      for(let x=0;x<CW;x+=28){ctx.fillRect(x,Math.round(CH*0.8),2,Math.round(CH*0.2));}
      const dw=64,by=Math.round(CH*0.8)-14;
      [[36,by],[CW-36-dw,by]].forEach(([bx,by2])=>{
        ctx.fillStyle='#2a2a2a';ctx.fillRect(bx,by2,dw,12);
        ctx.fillStyle='#e0453a';ctx.fillRect(bx,by2,18,12);ctx.fillRect(bx+dw-18,by2,18,12);
        ctx.fillStyle='#3a3a3a';ctx.fillRect(bx+18,by2,dw-36,12);
      });
      break;}
    case 'tactical':{
      [['rgba(18,34,14,0.65)',0,0,160,120],['rgba(10,22,8,0.45)',240,0,240,100],
       ['rgba(26,46,20,0.38)',0,180,180,140],['rgba(8,18,6,0.55)',300,160,180,160],
       ['rgba(18,34,14,0.50)',100,70,120,90]].forEach(([c,x,y,w,h])=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);});
      ctx.strokeStyle='rgba(95,191,79,0.11)';ctx.lineWidth=1;
      for(let x=0;x<CW;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,CH);ctx.stroke();}
      for(let y=0;y<CH;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(CW,y);ctx.stroke();}
      const rcx=CW/2,rcy=CH/2,rr=22;
      ctx.strokeStyle='rgba(95,191,79,0.22)';ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(rcx,rcy,rr,0,Math.PI*2);ctx.stroke();
      [[rcx-rr-12,rcy,rcx-rr+6,rcy],[rcx+rr-6,rcy,rcx+rr+12,rcy],
       [rcx,rcy-rr-12,rcx,rcy-rr+6],[rcx,rcy+rr-6,rcx,rcy+rr+12]].forEach(([x1,y1,x2,y2])=>{
        ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();});
      break;}
    case 'sports':{
      ctx.fillStyle='#0a1e08';ctx.fillRect(0,Math.round(CH*0.6),CW,Math.round(CH*0.4));
      ctx.strokeStyle='rgba(95,191,79,0.28)';ctx.lineWidth=2;
      ctx.strokeRect(28,Math.round(CH*0.62),CW-56,Math.round(CH*0.36));
      ctx.beginPath();ctx.moveTo(CW/2,Math.round(CH*0.62));ctx.lineTo(CW/2,CH);ctx.stroke();
      ctx.beginPath();ctx.arc(CW/2,Math.round(CH*0.8),36,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.028)';
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(CW*0.28,0);ctx.lineTo(CW*0.68,CH);ctx.lineTo(CW*0.38,CH);ctx.closePath();ctx.fill();
      break;}
    case 'yard':{
      ctx.fillStyle='#143808';ctx.fillRect(0,Math.round(CH*0.68),CW,Math.round(CH*0.32));
      ctx.fillStyle='#3a7d34';
      for(let x=4;x<CW;x+=8){ctx.fillRect(x,Math.round(CH*0.65),4,Math.round(CH*0.06));}
      ctx.fillStyle='#5fbf4f';
      for(let x=8;x<CW;x+=12){ctx.fillRect(x,Math.round(CH*0.66),2,Math.round(CH*0.04));}
      ctx.fillStyle='#7a4a8c';
      [[28,0.60,6,20],[52,0.57,5,24],[CW-42,0.61,6,18],[CW-62,0.58,5,22]].forEach(([x,yr,w,h])=>{
        ctx.fillRect(x,Math.round(CH*yr),w,h);ctx.fillRect(x-4,Math.round(CH*yr)-10,w+8,12);});
      ctx.fillStyle='#b06fd0';
      [[33,0.56,6,6],[CW-38,0.57,6,6]].forEach(([x,yr,w,h])=>{ctx.fillRect(x,Math.round(CH*yr),w,h);});
      ctx.fillStyle='rgba(244,196,48,0.048)';
      ctx.beginPath();ctx.moveTo(CW,0);ctx.lineTo(CW*0.58,0);ctx.lineTo(0,CH*0.68);
      ctx.lineTo(0,CH);ctx.lineTo(CW*0.28,CH);ctx.lineTo(CW,CH*0.28);ctx.closePath();ctx.fill();
      break;}
  }
}
/* ===== M16: illustrated class-select card (desktop only; the compact Choose-Your-Dad deck is protected and draws its own cards) =====
   A comic-style trading card over the dimmed procedural scene: name banner, the Dad (PNG art when loaded, live skin) on a sunburst +
   halftone in his PORTRAIT_CFG colours, stat strip, issue number, and arrows hinting at the other Dads. Text in the Silkscreen pixel font
   (falls back to monospace until the font loads; ui.js redraws when it does). ?noskin keeps the pre-M16 portrait. */
function m16On(){try{return !(typeof location!=="undefined"&&location&&/[?&]noskin\b/.test(location.search||""));}catch(e){return true;}}
const M16_PIX='Impact,Haettenschweiler,"Arial Black",sans-serif'; /* MOB-31: comic face, no pixel font */
function _m16Txt(t,x,y,size,col,align,maxW,shadow){let z=size;ctx.font=z+'px '+M16_PIX;while(maxW&&z>8&&ctx.measureText(t).width>maxW){z-=4;ctx.font=z+'px '+M16_PIX;}ctx.textAlign=align||'center';ctx.textBaseline='top';if(shadow){ctx.fillStyle=shadow;ctx.fillText(t,x+1,y+1);}ctx.fillStyle=col;ctx.fillText(t,x,y);return z;}
/* the card shows the Dad and skin being chosen (dadSprite()/skinColorMap() prefer a finished run's game.cls/game.skin, BUG-012) */
function _m16ClsSprite(cls){const m={grill:SPR_DAD_GRILL,diy:SPR_DAD_DIY,tech:SPR_DAD_TECH,gym:SPR_DAD_GYM,tactical:SPR_DAD_TACTICAL,sports:SPR_DAD_SPORTS,yard:SPR_DAD_YARD,gpaw:SPR_DAD_GPAW};return (cls&&m[cls.id])||SPR_DAD;}
function _m16SkinMap(){const L=(typeof SKIN_SWATCHES!=='undefined')?SKIN_SWATCHES:null;if(!L)return null;const i=(typeof skinCursor==='number')?skinCursor:0;const sw=L[((i%L.length)+L.length)%L.length];return sw?{'f':sw.f,'F':sw.F}:null;}
function m16ClassCard(cls,CW,CH,cfg){if(!m16On()||(typeof COMPACT!=="undefined"&&COMPACT))return false;
  const bg=ctx.createLinearGradient(0,0,0,CH);bg.addColorStop(0,cfg.top);bg.addColorStop(1,cfg.bot);ctx.fillStyle=bg;ctx.fillRect(0,0,CW,CH);
  drawPortraitScene(cls.id,CW,CH);ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(0,0,CW,CH);
  const ch=Math.min(CH-20,Math.round(CW*0.9)),cw=Math.round(ch*0.7),x0=Math.floor((CW-cw)/2),y0=Math.floor((CH-ch)/2);
  ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(x0+6,y0+6,cw,ch);
  ctx.fillStyle='#000';ctx.fillRect(x0,y0,cw,ch);ctx.fillStyle=cfg.accent;ctx.fillRect(x0+2,y0+2,cw-4,ch-4);ctx.fillStyle='#f3ecd6';ctx.fillRect(x0+5,y0+5,cw-10,ch-10);
  /* name banner */
  const bx=x0+9,bw=cw-18,by=y0+9,bh=26;ctx.fillStyle='#000';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle='#ffe14a';ctx.fillRect(bx+2,by+2,bw-4,bh-4);
  const nm=String(cls.name||'').toUpperCase();_m16Txt(nm,x0+cw/2,by+6,16,'#111','center',bw-12,null);
  /* art window: sunburst + halftone, Dad at 4x standing on the bottom edge */
  const wx=bx,wy=by+bh+4,ww=bw,wh=Math.max(64,ch-(wy-y0)-50);ctx.fillStyle='#000';ctx.fillRect(wx,wy,ww,wh);ctx.save();ctx.beginPath();ctx.rect(wx+2,wy+2,ww-4,wh-4);ctx.clip();
  ctx.fillStyle=cfg.bot;ctx.fillRect(wx+2,wy+2,ww-4,wh-4);const ccx=wx+ww/2,ccy=wy+wh*0.55,R=Math.max(ww,wh);ctx.fillStyle=cfg.accent;ctx.globalAlpha=0.35;
  for(let i=0;i<16;i+=2){const a0=i*Math.PI/8,a1=(i+1)*Math.PI/8;ctx.beginPath();ctx.moveTo(ccx,ccy);ctx.lineTo(ccx+Math.cos(a0)*R,ccy+Math.sin(a0)*R);ctx.lineTo(ccx+Math.cos(a1)*R,ccy+Math.sin(a1)*R);ctx.closePath();ctx.fill();}
  ctx.globalAlpha=0.18;ctx.fillStyle='#000';for(let yy=wy+4;yy<wy+wh;yy+=6)for(let xx=wx+4+((yy/6)%2?3:0);xx<wx+ww;xx+=6)ctx.fillRect(xx,yy,2,2);ctx.globalAlpha=1;
  const SC=Math.max(2,Math.min(5,Math.floor(Math.min(ww-8,wh-6)/SPR_SIZE))),SW=SPR_SIZE*SC,spx=Math.floor(ccx-SW/2),spy=wy+wh-2-SW;
  ctx.fillStyle='rgba(0,0,0,0.35)';ctx.fillRect(spx+8,wy+wh-8,SW-16,6);drawSpriteRemap(_m16ClsSprite(cls),spx,spy,SC,null,_m16SkinMap());ctx.restore();
  /* stat strip */
  const sy=wy+wh+6;_m16Txt('HP '+cls.hp+'  MOXIE '+(cls.moxie||0),x0+cw/2,sy,8,'#d0021b','center',bw,null);
  _m16Txt('STR '+cls.str+'  DEF '+cls.def+'  PER '+cls.per+'  WIS '+cls.wis,x0+cw/2,sy+12,8,'#111','center',bw,null);
  const idx=(typeof CLASSES!=='undefined')?Math.max(0,CLASSES.indexOf(cls)):0,tot=(typeof CLASSES!=='undefined')?CLASSES.length:1;
  ctx.fillStyle='#111';ctx.fillRect(bx,y0+ch-21,bw,12);_m16Txt('NO. '+(idx+1)+' OF '+tot,bx+4,y0+ch-19,8,'#ffe14a','left',0,null);_m16Txt(String(cls.craft||'').toUpperCase(),bx+bw-4,y0+ch-19,8,'#ffe14a','right',bw/2,null);
  /* arrows */
  if(tot>1){const ay=y0+ch/2-8;_m16Txt('<',x0-22,ay,16,cfg.accent,'center',0,'#000');_m16Txt('>',x0+cw+22,ay,16,cfg.accent,'center',0,'#000');}
  ctx.textAlign='left';ctx.textBaseline='alphabetic';return true;}
/* Main portrait compositor: gradient BG → scene → 6× sprite → accent frame */
function drawClassPortrait(cls,CW,CH){
  if(typeof classLocked==="function"&&classLocked(cls)){/* MOB-102: the locked G-paw (desktop ?desktop list) */ctx.fillStyle="#0b0b0f";ctx.fillRect(0,0,CW,CH);ctx.textAlign="center";ctx.fillStyle="#ffe14a";ctx.font="bold 28px sans-serif";ctx.fillText("???",CW/2,CH/2-8);ctx.fillStyle="#c8c8c8";ctx.font="12px sans-serif";ctx.fillText("Beat Dad Mode to call Grandpa.",CW/2,CH/2+16);ctx.textAlign="left";return;}
  const cfg=PORTRAIT_CFG[cls.id]||{top:'#0d1b2a',bot:'#1b263b',accent:'#f4c430'};
  if(m16ClassCard(cls,CW,CH,cfg))return;
  const bg=ctx.createLinearGradient(0,0,0,CH);
  bg.addColorStop(0,cfg.top);bg.addColorStop(1,cfg.bot);
  ctx.fillStyle=bg;ctx.fillRect(0,0,CW,CH);
  drawPortraitScene(cls.id,CW,CH);
  const SC=6,SW=SPR_SIZE*SC,SH=SPR_SIZE*SC;
  const px=Math.floor((CW-SW)/2),py=Math.floor((CH-SH)/2);
  /* drop shadow */
  ctx.fillStyle='rgba(0,0,0,0.45)';ctx.fillRect(px+6,py+6,SW,SH);
  /* sprite at 6× — transparent pixels let the scene show through; skin previewed live */
  drawSpriteRemap(dadSprite(),px,py,SC,null,skinColorMap());
  /* accent border + inner highlight */
  ctx.strokeStyle=cfg.accent;ctx.lineWidth=3;ctx.strokeRect(px-2,py-2,SW+4,SH+4);
  ctx.strokeStyle='rgba(255,255,255,0.08)';ctx.lineWidth=1;ctx.strokeRect(px-1,py-1,SW+2,SH+2);
}
function drawMenuBackdrop(){const CW=VIEW_W*TILE,CH=VIEW_H*TILE;if(typeof mode!=="undefined"&&mode===State.CLASS&&typeof classCursor!=="undefined"&&typeof CLASSES!=="undefined"&&CLASSES[classCursor]){drawClassPortrait(CLASSES[classCursor],CW,CH);}else{ctx.fillStyle="#11131a";ctx.fillRect(0,0,CW,CH);for(let i=0;i<80;i++){ctx.fillStyle="#1c2030";ctx.fillRect((i*53)%CW,(i*37)%CH,2,2);}drawDad(Math.floor(CW/2)-16,Math.floor(CH/2)-16,1);}}
/* ===== MOB-75 (MOB-69 Run B, plan P9): damage-type auras =====
   Drawn on top of whoever carries a MOB-69 effect (creatures, the companion, the Dad), in sprite and ASCII modes:
   Burning = orange flames from the base; Shocked = two-frame yellow zigzag sparks; Chilled = pale-blue frost ring with
   a slow snowflake; Frozen Solid = the ring plus a blue tint; Bleeding = red drips (one per cut, up to 3); Soaked =
   blue droplets; Psychic = purple wavy ring with a "..." bubble. ASCII mode (no PNG for that sprite) also tints the
   sprite in the first effect's color. With motion on, auras step every AURA_MS (about 8 a second) and only while one
   is on screen; with motion off (MOTION toggle or reduced motion) they hold a still frame. Purely visual.
   auraStats() for tests. */
const AURA_MS=125;let _auLive=false,_auNext=0,_auSeen=false;const _auStats={units:0,tints:0,frames:0,last:[]};
const AURA_COL={ash:"#3b3733",/* MOB-109 */burn:"#ff8a1e",zap:"#ffe94a",chill:"#bfe8ff",frozensolid:"#5aa0ff",bleed:"#d0202a",soaked:"#4aa8ff",psychic:"#b070ff"};
function auraTypes(u,who){const L=[];if(!u)return L;
 if(who==="dad"){const S=(game&&game.statuses)||{};if(S.burn)L.push("burn");if(S.zap)L.push("zap");if(S.frozensolid)L.push("frozensolid");else if(S.chill)L.push("chill");if(S.bleed)L.push("bleed");if(S.soaked)L.push("soaked");if(S.doubt)L.push("psychic");if(S.ashy)L.push("ash");/* MOB-109 */return L;}
 const al=who==="ally";if(u.dBurn>0)L.push("burn");if(al?u.dZap>0:(u.stun>0&&u.dZapV>0))L.push("zap");
 if(al?u.dFrozen>0:(u.root>0&&u.dFrzV>0))L.push("frozensolid");else if(u.dChill>0)L.push("chill");
 if(u.dBleed>0)L.push("bleed");if(u.dWet>0)L.push("soaked");if(u.dDoubt>0)L.push("psychic");return L;}
function auraStats(){return{units:_auStats.units,tints:_auStats.tints,frames:_auStats.frames,live:_auLive,last:_auStats.last.slice()};}
function _auTint(spr,x,y,col,a){if(!spr)return false;if(_sprCacheOK===null)_sprCacheOK=!!_sprNewCanvas(1,1);if(!_sprCacheOK)return false;const c=_sprCached(spr,null,null);if(!c||!c.cv)return false;const s=_jzSil(c.cv,col);if(!s)return false;ctx.globalAlpha=a;ctx.drawImage(s,x,y,c.w,c.h);ctx.globalAlpha=1;_auStats.tints++;return true;}
function _auPx(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h);}
/* u = the unit, who = "dad" | "ally" | "unit", (x,y) = its drawn top-left, spr = its sprite (for the tint) */
function drawAura(u,who,x,y,spr){const T=auraTypes(u,who);if(!T.length)return 0;_auSeen=true;_auStats.units++;_auStats.last.push(who+":"+T.join("+"));if(_auStats.last.length>12)_auStats.last.shift();
 const mo=(typeof juiceMotion==="function")?juiceMotion():true,ph=mo?Math.floor(_rNow()/AURA_MS):0;
 const k=Math.max(1,Math.round(TILE/16)),P=(ox,oy,w,h,col)=>_auPx(x+ox*k,y+oy*k,w*k,h*k,col);/* the art below is laid out on a 16x16 grid and scaled to the tile */
 const asc=!(typeof hasSpriteImage==="function"&&hasSpriteImage(spr));
 if(T.indexOf("ash")>=0)_auTint(spr,x,y,AURA_COL.ash,0.58);/* MOB-109: soot gray over the whole sprite */
 if(T.indexOf("frozensolid")>=0)_auTint(spr,x,y,AURA_COL.frozensolid,0.45);else if(asc&&T[0]!=="ash")_auTint(spr,x,y,AURA_COL[T[0]],0.32);
 const stack=who==="dad"?((game.statuses.bleed&&game.statuses.bleed.n)||1):(u.dBleedN||1);
 for(const t of T){
  if(t==="burn"){for(let i=0;i<3;i++){const fx=3+i*4,h=2+((ph+i*2)%3);P(fx,15-h,2,h,"#ff8a1e");P(fx,15-h,1,1,"#ffe94a");P(fx+1,14,1,1,"#c8401a");}}
  else if(t==="zap"){const f=ph%2,Z=f?[[13,1],[12,2],[13,3],[12,4],[2,9],[3,10],[2,11],[3,12]]:[[2,1],[3,2],[2,3],[3,4],[13,9],[12,10],[13,11],[12,12]];for(let i=0;i<Z.length;i++)P(Z[i][0],Z[i][1],1,1,i%4===1?"#ffffff":"#ffe94a");}
  else if(t==="chill"||t==="frozensolid"){ctx.globalAlpha=0.85;for(let q=0;q<16;q+=3){P(q,0,1,1,"#bfe8ff");P(15-q,15,1,1,"#bfe8ff");P(0,15-q,1,1,"#bfe8ff");P(15,q,1,1,"#bfe8ff");}ctx.globalAlpha=1;
   const q=Math.floor(ph/4)%4,sx=(q===1||q===2?12:1),sy=(q>=2?11:1);P(sx+1,sy,1,3,"#e8f6ff");P(sx,sy+1,3,1,"#e8f6ff");if(t==="frozensolid")P(sx+1,sy+1,1,1,"#5aa0ff");}
  else if(t==="bleed"){const xs=[4,11,8],n=Math.max(1,Math.min(3,stack));for(let i=0;i<n;i++){const dy=(ph*2+i*5)%10;P(xs[i],5+dy,1,2,"#d0202a");P(xs[i],7+dy,1,1,"#7a0d14");}}
  else if(t==="ash"){/* MOB-109: a few bright specks and a small smoke wisp; still with motion off */const sp=[[5,6,"#ffd27a"],[10,9,"#ffffff"],[7,12,"#ff9a3c"],[11,4,"#ffd27a"]];for(let i=0;i<sp.length;i++)if(!mo||(ph+i)%3)P(sp[i][0],sp[i][1],1,1,sp[i][2]);
   const w=mo?Math.floor((ph%8)/2):0;ctx.globalAlpha=0.75;P(8,1-w,1,2,"#8a8580");P(9-(w%2),-1-w,1,1,"#b0aba5");P(7+(w%2),-2-w,1,1,"#d6d1cb");ctx.globalAlpha=1;}
  else if(t==="soaked"){const a=ph%4,b=(ph+2)%4;P(3,1+a,1,2,"#4aa8ff");P(3,1+a,1,1,"#bfe0ff");P(12,2+b,1,2,"#4aa8ff");P(12,2+b,1,1,"#bfe0ff");}
  else if(t==="psychic"){for(let i=0;i<6;i++){const ang=i*Math.PI/3+ph*0.35;P(8+Math.round(Math.cos(ang)*6),2+Math.round(Math.sin(ang)*2+Math.sin(ang*2+ph)*0.6),1,1,"#b070ff");}
   P(10,-2,6,4,"#1a1030");P(11,0,1,1,"#e8dcff");if(!mo||ph%3>0)P(13,0,1,1,"#e8dcff");if(!mo||ph%3>1)P(15,0,1,1,"#e8dcff");}
 }
 return T.length;}
function _auBegin(){_auSeen=false;}
function _auEnd(){const mo=(typeof juiceMotion==="function")?juiceMotion():true;_auLive=_auSeen&&mo;if(_auLive)_auNext=_rNow()+AURA_MS;_auStats.frames++;}
function drawWorld(){camX=VIEW_W>MAP_W?-Math.floor((VIEW_W-MAP_W)/2):Math.max(0,Math.min(MAP_W-VIEW_W,game.px-Math.floor(VIEW_W/2)));camY=VIEW_H>MAP_H?-Math.floor((VIEW_H-MAP_H)/2):Math.max(0,Math.min(MAP_H-VIEW_H,game.py-Math.floor(VIEW_H/2)));/* MOB-04: a view wider/taller than the floor centers it */
 const _J=_jzBegin();/* M15 */_auBegin();/* MOB-75 */_cmBegin();/* MOB-73 */
 const [flrSpr,wallSpr]=(typeof getBiomeSprites==="function")?getBiomeSprites(game.depth):[SPR_FLOOR,SPR_WALL];const _tset=_tileSet(game.depth);/* M14 */
 const _ext=_J&&_J.mo?1:0;/* M15: one spare ring of tiles for the camera glide */const _jzMd=!!(_J&&(_J.md[0]||_J.md[1]));
 for(let vy=-_ext;vy<VIEW_H+_ext;vy++)for(let vx=-_ext;vx<VIEW_W+_ext;vx++){const mx=camX+vx,my=camY+vy;if(mx<0||my<0||mx>=MAP_W||my>=MAP_H)continue;const px=vx*TILE,py=vy*TILE;if(!game.seen[my][mx]){ctx.fillStyle="#06070b";ctx.fillRect(px,py,TILE,TILE);continue;}const _tg=game.floor.grid[my][mx];if(!_tset||!_drawTileArt(_tset,_tg,mx,my,px,py))drawSprite(_tg===1?((typeof SPR_WALL_CONCRETE!=="undefined"&&_m37cw(mx,my))?SPR_WALL_CONCRETE:wallSpr):_tg===2?SPR_WATER:flrSpr,px,py,1);const dr=doorAt(mx,my);if(dr){if(dr.gate&&typeof SPR_GATE!=="undefined")drawSprite(dr.open?SPR_GATE_OPEN:SPR_GATE,px,py,1);/* MOB-37 */else if(!dr.open)drawSprite(dr.locked?SPR_DOOR_L:SPR_DOOR,px,py,1);else drawSprite(SPR_DOOR_OPEN,px,py,1);}if(_jzMd)continue;if(!game.vis[my][mx]){ctx.fillStyle="rgba(4,5,9,0.55)";ctx.fillRect(px,py,TILE,TILE);}else if(_J)_jzLight(_J,px,py);}
 if(_jzMd)_jzMask(_J,_ext);
 const sx=(game.stairs.x-camX)*TILE,sy=(game.stairs.y-camY)*TILE;const _gDn=game.depth%10===0&&typeof SPR_BIOME_GATE!=="undefined",_gUp=game.depth%10===1&&game.depth>1&&typeof SPR_BIOME_GATE_UP!=="undefined";/* MOB-15: biome gates on the floors where the stairs cross into another biome */if(game.seen[game.stairs.y][game.stairs.x])drawSprite(_gDn?SPR_BIOME_GATE:SPR_STAIRS,sx,sy,1);if(game.stairsUp&&game.seen[game.stairsUp.y]&&game.seen[game.stairsUp.y][game.stairsUp.x]){drawSprite(_gUp?SPR_BIOME_GATE_UP:SPR_STAIRS_UP,(game.stairsUp.x-camX)*TILE,(game.stairsUp.y-camY)*TILE,1);}
 for(const t of game.traps){if(t.sprung||!game.vis[t.y][t.x])continue;if(t.known)drawSprite(t.def.sprite||SPR_TRAP,(t.x-camX)*TILE,(t.y-camY)*TILE,1);}
 _m27DrawFloor();/* MOB-27 */
 for(const l of game.loot){if(!game.vis[l.y][l.x])continue;const px=(l.x-camX)*TILE,py=(l.y-camY)*TILE;if(l.item.kind==="gold"){ctx.fillStyle="#f4c430";ctx.fillRect(px+5,py+6,6,5);ctx.fillStyle="#c9a227";ctx.fillRect(px+5,py+10,6,2);}else drawSprite(itemIconSprite(l.item),px,py,1);}
 if(game.vendor&&game.seen[game.vendor.y][game.vendor.x])drawSprite(SPR_VENDOR,(game.vendor.x-camX)*TILE,(game.vendor.y-camY)*TILE,1);
 if(game.fountains)for(const fn of game.fountains){if(game.seen[fn.y][fn.x]){if(fn.charges>0)drawSprite(SPR_FOUNTAIN,(fn.x-camX)*TILE,(fn.y-camY)*TILE,1);else drawSpriteRemap(SPR_FOUNTAIN,(fn.x-camX)*TILE,(fn.y-camY)*TILE,1,{'B':'S','b':'s','C':'m'});}}
 if(game.healFountains)for(const fn of game.healFountains){if(game.seen[fn.y][fn.x]){if(fn.charges>0)drawSprite(SPR_HEALFOUNTAIN,(fn.x-camX)*TILE,(fn.y-camY)*TILE,1);else drawSpriteRemap(SPR_HEALFOUNTAIN,(fn.x-camX)*TILE,(fn.y-camY)*TILE,1,{'r':'m','R':'M','O':'s','o':'m'});}}
 _m125Draw();/* MOB-125 */
 _m26Draw();/* MOB-26 */
 _m27Draw();/* MOB-27 */
 _m128Draw();/* MOB-128 */
 for(const n of lawnHere())if(game.seen[n.y]&&game.seen[n.y][n.x])drawSprite(SPR_GRAVE,(n.x-camX)*TILE,(n.y-camY)*TILE,1);/* MOB-138 */
 for(const p of thHere())if(game.seen[p.y]&&game.seen[p.y][p.x])drawSprite(p.t<=M142_COLD_MAX?SPR_THERMO_COLD:p.t>=M142_HOT_MIN?SPR_THERMO_HOT:p.t===M142_GOOD?SPR_THERMO_69:SPR_THERMO_OK,(p.x-camX)*TILE,(p.y-camY)*TILE,1);/* MOB-142 */
 _m164Draw();/* MOB-164 */
 _m91DrawMarks();/* MOB-91 */
 for(const e of game.enemies){if(!game.vis[e.y][e.x])continue;const [_qx,_qy]=_jzPos(_J,e,(e.x-camX)*TILE,(e.y-camY)*TILE);const [px,py]=drawCreatureAnim(e,_qx,_qy);/* MOB-73 */_jzFlash(_J,e,px,py);drawAura(e,"unit",px,py,e.def.sprite);/* MOB-75 */if(typeof _tgtMark!=="undefined"&&_tgtMark===e)_tgtDrawMark(px,py);/* MOB-08 */if(e.m91p)_m91Bang(px,py);/* MOB-91 */if(showEnemyHP(e)){const w=TILE-2;ctx.fillStyle="#3a0d0d";ctx.fillRect(px+1,py-3,w,2);ctx.fillStyle=e.isBoss?"#f0a040":"#5fbf4f";ctx.fillRect(px+1,py-3,Math.max(0,w*e.hp/e.maxhp),2);}if(typeof m124Asleep==="function"&&m124Asleep(e))_m124Z(e,px,py);/* MOB-124 */}
 // Draw unrecruited ally on map (solid cyan bar = friendly)
 if(game.ally&&!game.ally.following){const [ax,ay]=_jzAllyPos(_J,(game.ally.x-camX)*TILE,(game.ally.y-camY)*TILE);if(game.vis[game.ally.y]&&game.vis[game.ally.y][game.ally.x]){const adef=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;if(adef){drawAllyAnim(adef.sprite,ax,ay);drawAura(game.ally,"ally",ax,ay,adef.sprite);}/* MOB-61, MOB-75 */ctx.fillStyle="#37b0b0";ctx.fillRect(ax+1,ay-3,TILE-2,2);}}
 // Draw active following ally with HP bar
 if(game.ally&&game.ally.following){const [ax,ay]=_jzAllyPos(_J,(game.ally.x-camX)*TILE,(game.ally.y-camY)*TILE);if(game.vis[game.ally.y]&&game.vis[game.ally.y][game.ally.x]){const adef=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;if(adef){drawAllyAnim(adef.sprite,ax,ay);drawAura(game.ally,"ally",ax,ay,adef.sprite);/* MOB-61, MOB-75 */const w=TILE-2;ctx.fillStyle="#1a3a1a";ctx.fillRect(ax+1,ay-3,w,2);ctx.fillStyle="#37b0b0";ctx.fillRect(ax+1,ay-3,Math.max(0,w*game.ally.hp/game.ally.maxhp),2);}}}
 {const _dp=_jzDadPos(_J,(game.px-camX)*TILE,(game.py-camY)*TILE);drawDadAnim(_dp[0],_dp[1],1);drawAura(game,"dad",_dp[0],_dp[1],dadSprite());}/* N29 + M15 glide; MOB-75 aura */
 drawFX();_jzWorldFx(_J);_m150Draw(_J);/* MOB-150 */
 if(inspectOn){const px=(insX-camX)*TILE,py=(insY-camY)*TILE;ctx.strokeStyle="#f4c430";ctx.lineWidth=1;ctx.strokeRect(px+0.5,py+0.5,TILE-1,TILE-1);}
 drawAimPreview();_auEnd();/* MOB-75 */_cmEnd();/* MOB-73 */_jzEnd(_J);}
/* M7: touch aiming preview. aimTgt is set by a tap/swipe while aiming/placing; the aim bar CONFIRM fires it. */
function drawAimPreview(){if(typeof aimTgt==="undefined"||!aimTgt||!(aiming||placing)||!game)return;
 ctx.fillStyle="rgba(244,196,48,0.22)";ctx.strokeStyle="#f4c430";ctx.lineWidth=2;let last=null;
 let _over=false;if(aiming){const _tl=throwRef?throwLine(throwRef.it,aimTgt.dx,aimTgt.dy,aimTgt.x,aimTgt.y):{cells:[],over:false};_over=_tl.over;let x=game.px,y=game.py;
  for(const _c of _tl.cells){x=_c.x;y=_c.y;if(x<0||y<0||x>=MAP_W||y>=MAP_H||game.floor.grid[y][x]===1)break;const dr=doorAt(x,y);if(dr&&!dr.open)break;
   ctx.fillRect((x-camX)*TILE,(y-camY)*TILE,TILE,TILE);last={x:x,y:y};if(game.vis[y]&&game.vis[y][x]&&game.enemies.some(e=>e.x===x&&e.y===y))break;}}
 else{const x=game.px+aimTgt.dx,y=game.py+aimTgt.dy;ctx.fillRect((x-camX)*TILE,(y-camY)*TILE,TILE,TILE);last={x:x,y:y};}
 if(last)ctx.strokeRect((last.x-camX)*TILE+1,(last.y-camY)*TILE+1,TILE-2,TILE-2);
 if(_over&&aimTgt.x!==undefined){ctx.strokeStyle="#e05050";ctx.strokeRect((aimTgt.x-camX)*TILE+3,(aimTgt.y-camY)*TILE+3,TILE-6,TILE-6);}
 /* MOB-82: area explosives show the blast square; red when Dad is inside it */
 const _ma=(aiming&&typeof m82AimArea==="function")?m82AimArea():null;if(_ma){ctx.fillStyle=_ma.dad?"rgba(224,69,58,0.32)":"rgba(240,160,64,0.20)";for(const q of _ma.cells)ctx.fillRect((q.x-camX)*TILE,(q.y-camY)*TILE,TILE,TILE);ctx.strokeStyle=_ma.dad?"#ff5a4a":"#f0a040";ctx.lineWidth=2;const _n=2*_ma.r+1;ctx.strokeRect((_ma.cx-_ma.r-camX)*TILE+1,(_ma.cy-_ma.r-camY)*TILE+1,_n*TILE-2,_n*TILE-2);}}
/* MOB-82: explosive effects. ring = blast edge growing out (shakes the screen once; MOTION off: drawn still at full size);
   bang = floating BANG/FWOOSH; kern = popcorn kernels hopping on a popping area. Deterministic (no Math.random). */
function _m82DrawFx(f){const mo=(typeof juiceMotion==="function")?juiceMotion():true;const p=mo?Math.min(1,f.t/f.life):0.6;ctx.save();
 if(f.kind==="ring"){if(f.t===0&&mo&&typeof _jzShakeAt==="function")_jzShakeAt(f.big?4:2,f.big?280:170,(typeof performance!=="undefined"?performance.now():0));const rad=(mo?(0.25+0.75*p):1)*f.r*TILE;ctx.globalAlpha=Math.max(0.1,0.95*(1-p));ctx.strokeStyle="#ffd27a";ctx.lineWidth=f.big?3:2;ctx.beginPath();ctx.arc((f.cx-camX)*TILE+TILE/2,(f.cy-camY)*TILE+TILE/2,rad,0,Math.PI*2);ctx.stroke();}
 else if(f.kind==="bang"){const x=(f.x-camX)*TILE+TILE/2,y=(f.y-camY)*TILE-(mo?p*10:3);ctx.globalAlpha=Math.max(0,1-p*0.9);ctx.font="bold 9px sans-serif";ctx.textAlign="center";ctx.fillStyle="#1a1a1a";ctx.fillText(f.text,x+1,y+1);ctx.fillStyle="#ffe14a";ctx.fillText(f.text,x,y);}
 else if(f.kind==="kern"){ctx.fillStyle="#fff6d8";const k=mo?Math.floor(f.t/3):0;for(const c of f.cells){const h=_tileHash(c.x+k,c.y,7);const hop=mo&&((f.t+(h&3))%4<2)?2:0;ctx.fillRect((c.x-camX)*TILE+2+(h%11),(c.y-camY)*TILE+3+((h>>>4)%10)-hop,2,2);ctx.fillRect((c.x-camX)*TILE+3+((h>>>8)%10),(c.y-camY)*TILE+2+((h>>>12)%11),2,2);}}
 ctx.restore();}
/* MOB-91: a boss winding up a special: marked tiles (Black Friday line) in warning yellow, and a "!" above the boss */
function _m91DrawMarks(){if(typeof game==="undefined"||!game||!game.enemies)return;for(const e of game.enemies){const p=e.m91p;if(!p||!p.cells)continue;ctx.fillStyle="rgba(244,208,63,0.28)";for(const c of p.cells){if(!(game.vis[c.y]&&game.vis[c.y][c.x]))continue;const x=(c.x-camX)*TILE,y=(c.y-camY)*TILE;ctx.fillRect(x,y,TILE,TILE);}ctx.fillStyle="#f4d03f";for(const c of p.cells){if(!(game.vis[c.y]&&game.vis[c.y][c.x]))continue;const x=(c.x-camX)*TILE,y=(c.y-camY)*TILE;ctx.fillRect(x,y,TILE,1);ctx.fillRect(x,y+TILE-1,TILE,1);ctx.fillRect(x,y,1,TILE);ctx.fillRect(x+TILE-1,y,1,TILE);}}}
/* MOB-124: a small drifting "z" over a sleeping creature (canvas text, no atlas cell); it drifts on the MOB-75 aura cadence, still when MOTION is off */
function _m124Z(e,px,py){const mo=(typeof juiceMotion==="function")?juiceMotion():true;if(mo)_auSeen=true;const ph=mo?((_rNow()/900+((e.uid|0)%7)/7)%1):0.35;ctx.save();ctx.textAlign="center";for(let i=0;i<2;i++){const q=(ph+i*0.5)%1,x=px+TILE-6+q*5,y=py+4-q*9;ctx.globalAlpha=Math.max(0,0.95-q*0.8);ctx.font="bold "+(7+Math.round(q*3))+"px sans-serif";ctx.fillStyle="#1a1a1a";ctx.fillText("z",x+1,y+1);ctx.fillStyle="#cfe6ff";ctx.fillText("z",x,y);}ctx.restore();}
function _m91Bang(px,py){const x=px+TILE/2-2,y=py-12;ctx.fillStyle="#1a1206";ctx.fillRect(x-1,y-1,6,12);ctx.fillStyle="#f4d03f";ctx.fillRect(x,y,4,6);ctx.fillRect(x,y+8,4,2);}
function drawFX(){for(let i=game.fx.length-1;i>=0;i--){const f=game.fx[i];if(f.kind==="proj"){const idx=Math.min(Math.floor(f.i/2),f.cells.length-1);const c=f.cells[idx];if(c)drawSprite(f.spr,(c.x-camX)*TILE,(c.y-camY)*TILE,1);f.i++;if(f.i>=f.life)game.fx.splice(i,1);}else if(f.kind==="pulse"){const prog=f.t/f.life;const rad=prog*f.r;ctx.globalAlpha=Math.max(0,0.85*(1-prog));ctx.fillStyle="#7fd0ff";for(let a=0;a<360;a+=10){const x=f.cx+Math.cos(a*Math.PI/180)*rad,y=f.cy+Math.sin(a*Math.PI/180)*rad;ctx.fillRect((x-camX)*TILE+TILE/2-1,(y-camY)*TILE+TILE/2-1,2,2);}ctx.globalAlpha=1;f.t++;if(f.t>=f.life)game.fx.splice(i,1);}else if(f.kind==="ring"||f.kind==="bang"||f.kind==="kern"){_m82DrawFx(f);f.t++;if(f.t>=f.life)game.fx.splice(i,1);}else{const a=0.5*(1-f.t/f.life);ctx.fillStyle=f.color;ctx.globalAlpha=Math.max(0,a);for(const c of f.cells){if(c.x>=camX&&c.y>=camY)ctx.fillRect((c.x-camX)*TILE,(c.y-camY)*TILE,TILE,TILE);}ctx.globalAlpha=1;f.t++;if(f.t>=f.life)game.fx.splice(i,1);}}}
/* ===== inspect ===== */
function qualHP(e){const f=e.hp/e.maxhp;return f>0.75?"barely scratched":f>0.4?"roughed up":f>0.15?"badly hurt":"about to drop";}
/* MOB-125: the floor's strange object (game.oddity), drawn where Dad has seen it, with a small gold twinkle that alternates corners each turn while it is in view. */
/* MOB-128: the Influencer's booth, the Hot Singles sign (with the same twinkle until it has been scanned) and the Cancel Subscription kiosk */
function _m128Draw(){const M=typeof game!=="undefined"&&game&&game.m128;if(!M||M.d!==game.depth||typeof m128Spr!=="function")return;for(const t of [M.o,M.c]){if(!t||!game.seen[t.y]||!game.seen[t.y][t.x])continue;const ox=(t.x-camX)*TILE,oy=(t.y-camY)*TILE;drawSprite(m128Spr(t),ox,oy,1);
 if(t.k==="sign"&&!t.rev&&game.vis[t.y]&&game.vis[t.y][t.x]){const tw=(game.turn|0)%2,sx=tw?ox+TILE-4:ox+1,sy=tw?oy+1:oy+TILE-5;ctx.fillStyle="#f4c430";ctx.fillRect(sx,sy+1,3,1);ctx.fillRect(sx+1,sy,1,3);}}}
/* MOB-27: puzzle floors, where Dad has seen them: the mats (floor level; green once a box is on one), then the tied bundle, the boxes and the keeper (the G-paw's picture in a purple bathrobe) */
function _m27DrawFloor(){const P=typeof game!=="undefined"&&game&&game.m27p;if(!P||P.t!=="boxes")return;
 for(const p of P.P){if(!game.seen[p.y]||!game.seen[p.y][p.x])continue;const ox=(p.x-camX)*TILE,oy=(p.y-camY)*TILE,on=!!m27BoxAt(p.x,p.y);ctx.fillStyle=on?"#2f5a24":"#5e3a1e";ctx.fillRect(ox+1,oy+2,TILE-2,TILE-4);ctx.fillStyle=on?"#8fd16a":"#c98a4a";ctx.fillRect(ox+2,oy+3,TILE-4,1);ctx.fillRect(ox+2,oy+TILE-4,TILE-4,1);ctx.fillRect(ox+2,oy+3,1,TILE-6);ctx.fillRect(ox+TILE-3,oy+3,1,TILE-6);}}
function _m27Draw(){const P=typeof game!=="undefined"&&game&&game.m27p;if(!P)return;const sn=(x,y)=>game.seen[y]&&game.seen[y][x];
 if(P.t==="keeper"){if(sn(P.x,P.y)&&typeof SPR_DAD_GPAW!=="undefined")drawSpriteRemap(SPR_DAD_GPAW,(P.x-camX)*TILE,(P.y-camY)*TILE,1,{'D':'P','d':'p','s':'p','m':'p'});return;}
 if(!P.solved&&sn(P.z.x,P.z.y)){const ox=(P.z.x-camX)*TILE,oy=(P.z.y-camY)*TILE;ctx.fillStyle="#4a5a7a";ctx.fillRect(ox+3,oy+5,10,8);ctx.fillStyle="#2e3a59";ctx.fillRect(ox+3,oy+11,10,2);ctx.fillStyle="#f4c430";ctx.fillRect(ox+7,oy+5,2,8);ctx.fillRect(ox+3,oy+8,10,1);ctx.fillRect(ox+6,oy+3,4,2);}
 if(typeof SPR_M26_BOX!=="undefined")for(const b of P.B)if(sn(b.x,b.y))drawSprite(SPR_M26_BOX,(b.x-camX)*TILE,(b.y-camY)*TILE,1);}
/* MOB-26: the Garage's boxes, drawn where Dad has seen them, with a small HP bar once a box has been hit */
function _m26Draw(){const B=typeof game!=="undefined"&&game&&game.m26;if(!B||!B.length||typeof SPR_M26_BOX==="undefined")return;const mx=(typeof M26_BOX!=="undefined"&&M26_BOX.hp)||10;
 for(const b of B){if(!(b.hp>0)||!game.seen[b.y]||!game.seen[b.y][b.x])continue;const ox=(b.x-camX)*TILE,oy=(b.y-camY)*TILE;drawSprite(SPR_M26_BOX,ox,oy,1);
  if(b.hp<mx&&game.vis[b.y]&&game.vis[b.y][b.x]){const w=TILE-4;ctx.fillStyle="#1a1206";ctx.fillRect(ox+2,oy+TILE-3,w,2);ctx.fillStyle="#f4c430";ctx.fillRect(ox+2,oy+TILE-3,Math.max(1,Math.round(w*b.hp/mx)),2);}}}
function _m164Draw(){if(typeof m164CordSpot!=="function")return;const c=m164CordSpot();
 if(c&&game.seen[c.y]&&game.seen[c.y][c.x]){const ox=(c.x-camX)*TILE,oy=(c.y-camY)*TILE;ctx.fillStyle="#9a8a6a";ctx.fillRect(ox+7,oy,2,11);ctx.fillStyle=m164CordReady()?"#d8342a":"#6a3a30";ctx.fillRect(ox+4,oy+10,8,3);ctx.fillStyle="#f4e6c0";ctx.fillRect(ox+5,oy+10,2,1);}
 for(const k of m164Cabs()){if(!game.seen[k.y]||!game.seen[k.y][k.x])continue;const ox=(k.x-camX)*TILE,oy=(k.y-camY)*TILE;ctx.fillStyle="#2a2e34";ctx.fillRect(ox+2,oy+1,TILE-4,TILE-1);ctx.fillStyle="#7a828c";ctx.fillRect(ox+3,oy+2,TILE-6,TILE-3);ctx.fillStyle="#3c4148";for(let i=1;i<3;i++)ctx.fillRect(ox+3,oy+2+i*4,TILE-6,1);ctx.fillStyle="#e8dcb0";for(let i=0;i<3;i++)ctx.fillRect(ox+6,oy+3+i*4,4,1);}}/* MOB-164: the Garage's cord, the Permit Inspector's cabinets */
function _m125Draw(){const o=game&&game.oddity;if(!o||!game.seen[o.y]||!game.seen[o.y][o.x]||typeof _m125Def!=="function")return;const d=_m125Def();if(!d||!d.sprite)return;const ox=(o.x-camX)*TILE,oy=(o.y-camY)*TILE;drawSprite(d.sprite,ox,oy,1);
 if(game.vis[o.y]&&game.vis[o.y][o.x]){const tw=(game.turn|0)%2,sx=tw?ox+TILE-4:ox+1,sy=tw?oy+1:oy+TILE-5;ctx.fillStyle="#f4c430";ctx.fillRect(sx,sy+1,3,1);ctx.fillRect(sx+1,sy,1,3);}}
function inspectAt(x,y){if(x<0||y<0||x>=MAP_W||y>=MAP_H||!game.seen[y][x])return null;
 const e=game.enemies.find(e=>e.x===x&&e.y===y);if(e){growPerception("e"+e.uid);if(effPer()>=3)e.shownHP=true;const hp=showEnemyHP(e)?("HP "+Math.max(0,e.hp)+"/"+e.maxhp):("looks "+qualHP(e)+" (raise Perception for exact HP)");const _sp=[(typeof m117InspectTxt==="function")?m117InspectTxt(e):"",(typeof m19InspectTxt==="function")?m19InspectTxt(e):""/* MOB-19 */,(typeof m123InspectTxt==="function")?m123InspectTxt(e):""/* MOB-123 */,thInspect(e)/* MOB-142 */,(typeof m155Unaware==="function")?m155Unaware(e):""/* MOB-155 */].filter(Boolean).join("<br>");/* MOB-117 */return {t:e.def.name+(e.isBoss?" [BOSS]":"")+(e.isDog?" [CHAOTIC NEUTRAL]":""),b:"max ATK "+e.def.atk+" \xb7 DEF "+e.def.def+" \xb7 "+hp+(_sp?"<br>"+_sp:"")+"<br>"+e.def.flavor};}
 if(game.vendor&&game.vendor.x===x&&game.vendor.y===y)return {t:game.vendor.def.name,b:game.vendor.def.greet+" Walk into the stall to shop."};
 const fn=game.fountains&&game.fountains.find(f=>f.x===x&&f.y===y);if(fn)return {t:fn.charges>0?"Water Fountain":"Water Fountain (Empty)",b:fn.charges>0?"Working fountain. "+fn.charges+" charge(s). Walk into it to interact.":"It tried its best. It gave all "+5+" charges. It has no more to give."};
 const hfn=game.healFountains&&game.healFountains.find(f=>f.x===x&&f.y===y);if(hfn)return {t:hfn.charges>0?"The Cooler of Restoration":"The Cooler (Empty)",b:hfn.charges>0?"A roadside cooler of humming red liquid. "+hfn.charges+" sip(s) left. Walk into it to drink and heal.":"Empty. Whatever it was, it's gone. The cooler keeps its secrets."};
 if(typeof _m125At==='function'&&_m125At(x,y)){const _od=_m125Def();if(_od)return {t:"STRANGE OBJECT: "+_od.name,b:_od.look+(_od.how==="scan"?" It might respond to being looked at properly. ("+((typeof COMPACT!=="undefined"&&COMPACT)?"Tap SCAN, then tap it.":"SCAN it.")+")":" It is waiting to be walked into. (BUMP it.)")};}/* MOB-125 */
 {const _b=(typeof m26At==="function")?m26At(x,y):null;if(_b&&typeof M26_BOX!=="undefined")return {t:M26_BOX.name,b:_m26Ln(M26_BOX.look,{l:M26_BOX.labels[_b.l]||M26_BOX.labels[0],h:_b.hp,m:M26_BOX.hp})};}/* MOB-26 */
 {const _m128=(typeof m128Inspect==="function")?m128Inspect(x,y):null;if(_m128)return _m128;}/* MOB-128 */
 {const _m27=(typeof m27Inspect==="function")?m27Inspect(x,y):null;if(_m27)return _m27;}/* MOB-27 */
 const lStack=game.loot.filter(l=>l.x===x&&l.y===y);if(lStack.length){growPerception("l"+x+","+y);if(lStack.length>1)return {t:lStack.length+" items piled here",b:"Walk onto the tile to choose which to grab: "+lStack.map(l=>(l.item.name||"Gold")+(typeof itemSlotSuffix==="function"?itemSlotSuffix(l.item):"")).join(", ")+"."};const it=lStack[0].item;if(it.kind==="note")return {t:"Fridge Drawing",b:"Crayon on construction paper, signed by the kids. Walk over it to read it. It weighs nothing and carries a great deal."};/* M16 */return {t:(it.name||"Gold")+(typeof itemSlotSuffix==="function"?itemSlotSuffix(it):""),b:(it.desc||"")+(it.rarity?" \xb7 "+it.rarity:""),item:it/* MOB-163: SCAN mini card */};}
 {const n=lawnAt(x,y);if(n)return {t:"A Headstone: "+esc(lawnName(n)),b:(n.nm?esc(lawnCls(n))+". ":"")+(n.e?"\u201c"+esc(n.e)+"\u201d ":"")+(n.got?"The ground is freshly disturbed. Dad does not know anything about that.":"Step onto it to pay respects.")};}/* MOB-138 */
 const t=game.traps.find(t=>t.x===x&&t.y===y&&!t.sprung);if(t){growPerception("t"+x+","+y);if(trapDetected(t)){t.known=true;return {t:"TRAP: "+t.def.name,b:t.def.desc+" (Throw an object at it to disarm.)"};}return {t:"The floor here",b:"Looks... fine? Your Perception isn't sharp enough to be sure."};}
 const dr=doorAt(x,y);if(dr&&dr.gate)return {t:"A Park Gate",b:dr.open?"Open. It will swing shut on its own; park gates have one job.":"Shut. Bump it to open. You can see straight through it, which somehow makes it worse."};/* MOB-37 */if(dr)return {t:dr.locked?"A Locked Door":"A Door",b:dr.locked?"You'll need a key.":(dr.open?"Open. Left-click it to close (costs 1 turn).": "Closed. Bump it to open.")};
 if(x===game.stairs.x&&y===game.stairs.y)return {t:"The Stairs Down",b:"Deeper suburban peril. Step on them to descend."};if(game.stairsUp&&x===game.stairsUp.x&&y===game.stairsUp.y)return game.ascent&&game.depth===1?{t:"The Basement Door",b:"Daylight leaks under it. Home. The thermostat. Destiny."}:{t:"The Stairs Up",b:"Floor "+(game.depth-1)+" awaits above. Whatever you left behind is still there. Step on them to ascend."};
 if(x===game.px&&y===game.py)return {t:"You, "+game.cls.name,b:"HP "+game.hp+"/"+game.maxhp+"  Gold: "+game.gold+"g"};
 if(game.ally&&!game.ally.following&&game.ally.x===x&&game.ally.y===y){const adef=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;if(adef){const questPending=adef.quest&&!game.ally.questDone;return {t:"ALLY: "+adef.name,b:adef.flavor+(questPending?" Quest: "+adef.quest.summary+".":" Walk into them to recruit.")};}}
 if(game.ally&&game.ally.following&&game.ally.x===x&&game.ally.y===y){const adef=typeof ALLIES!=="undefined"?ALLIES.find(a=>a.id===game.ally.defId):null;if(adef)return {t:"ALLY (Active): "+adef.name+(typeof allyLvl==="function"?" (Lv "+allyLvl()+")":"")/* MOB-89 */,b:"HP "+Math.max(0,game.ally.hp)+"/"+game.ally.maxhp+". "+adef.flavor};}
 if(game.floor.grid[y][x]===2){const notes=["The sock situation is irreversible. Whatever was in there before is no longer a sock.",
  "Technically this could be a water feature. Nobody permitted this water feature.",
   "This puddle has dreams of becoming a lake. You respect the ambition. You do not step in it.",
  "There is a rainbow sheen on this. Someone has been meaning to look into that. That someone is you. You have not looked into it."];return {t:"Standing Water",b:notes[(x*7+y*13)%4]+" You search for the source of the leak. You do not find the source. The search has become the point."};}
 {const _m164=(typeof m164InspectAt==="function")?m164InspectAt(x,y):null;if(_m164)return _m164;}/* MOB-164 */
 {const p=thAt(x,y);if(p)return {t:"A Thermostat",b:"It reads "+p.t+". "+(p.t===p.s?"Nobody will say who did this.":p.t===M142_GOOD?"As agreed.":"Dad has been here.")+" Stand under it and walk into it to change it."};}/* MOB-142 */
 if(game.floor.grid[y][x]===1)return {t:"A Wall",b:"Load-bearing. Probably. Do not test this."};
 return _m76FloorScan(x,y);}
/* MOB-76 (KBP 2026-11-21): scanning a plain floor tile describes that biome's floor (two lines per biome, picked by tile). */
const _M76_FLOORS={"House":["Carpet","Wall-to-wall beige. It has absorbed eleven years of juice boxes and one incident nobody discusses.","Plush. A single toy brick lurks somewhere in this carpet. It knows exactly where your foot will be."],
 "Lowe & Behold":["Sealed Concrete","Polished warehouse concrete. A forklift has been here. A forklift is always somewhere nearby.","A drip of orange paint, shaped vaguely like the project you said you would finish this weekend."],
 "Park":["Grass","Someone else's grass. It is greener. Of course it is.","Mowed by the city on a schedule nobody has ever seen posted. You respect it. You resent it."],
 "Vastco":["Warehouse Floor","Bulk-grade tile, sold by the pallet. You could buy forty square feet of it right now. You are thinking about it.","A sample cup lies here, licked clean. A trail of crumbs leads toward a five-pound tub of hummus."],
 "Soccer Complex":["Artificial Turf","Rubber pellets. They will live in your shoes, your car and your dryer until the heat death of the universe.","Lined for U8. Also for U10. Also for lacrosse. Nobody knows which line is which."],
 "School":["Linoleum","Suspiciously ordinary linoleum, waxed to a shine by a custodian who has seen things.","Scuffed with the heel marks of four hundred indoor recesses. One of them is yours, from 1989."],
 "Family Restaurant":["Checkered Tile","Sticky. Not dirty, exactly. Just committed to holding onto you.","Black and white squares. A crayon rolls slowly across them toward a destiny under the booth."],
 "IDKEA":["Laminate Wood","Click-lock laminate. Twelve planks of it. The box said fourteen.","A painted arrow on blond wood insists you keep going. The arrow has never once been wrong. Or right."],
 "Neighborhood":["Asphalt","Blacktop, faintly chalked. The hopscotch grid stops at 7 for reasons the kids will not explain.","A crack you have meant to fill since spring. The crack has meant to widen. It is winning."],
 "HOA":["Luxury Carpet","Deep-pile carpet in an approved neutral. Shoes are to be removed. Yours were not. This has been noted.","Vacuumed in perfect stripes. Stepping on it is technically a violation of Section 4.2(b)."]};
function _m76FloorScan(x,y){const k=typeof keyBiomeFor==="function"&&game?keyBiomeFor(game.depth|0):"";const f=_M76_FLOORS[k];if(!f)return {t:"Floor",b:"Suspiciously ordinary linoleum."};return {t:f[0],b:f[1+((x*7+y*13)%2)]};}
/* MOB-08: gold corner marks on the enemy chosen in the target box (compact layouts only; _tgtMark is null otherwise). */
function _tgtDrawMark(x,y){const t=TILE,l=4;ctx.fillStyle="#f4c430";ctx.fillRect(x,y,l,1);ctx.fillRect(x,y,1,l);ctx.fillRect(x+t-l,y,l,1);ctx.fillRect(x+t-1,y,1,l);ctx.fillRect(x,y+t-1,l,1);ctx.fillRect(x,y+t-l,1,l);ctx.fillRect(x+t-l,y+t-1,l,1);ctx.fillRect(x+t-1,y+t-l,1,l);}
/* MOB-150 (KBP 2026-12-16): a speech bubble with three dots pops up over whoever is talking to Dad, so the player can see who it is.
   m150Talk(ent,card) points it at a creature, the companion or the vendor (anything on the floor with x,y). card:true keeps it up while the
   card it opened is showing (question card, vendor confirm, shop) and for M150_LINGER ms after it closes (the reply lines land then);
   otherwise it stays M150_MS ms. m150Heard(t) is called by log(): a line that starts with the companion's name (full, short or first word),
   or with the name of a creature in view, and speaks (a colon right after the name, or a quote in the line) points the bubble at it.
   Drawing only: no game state, no RNG, nothing saved. The dots take turns with MOTION on (still with it off); redraws ride a 260 ms timer. */
var _m150B=null,_m150T=0;var M150_MS=2600,M150_LINGER=1500,M150_STEP=260;
function m150Talk(ent,card){if(!ent||typeof game==="undefined"||!game)return;_m150B={ent:ent,d:game.depth,t0:_rNow(),card:!!card,shut:0};_rDirty=true;}
function m150Clear(){_m150B=null;}
function _m150Names(n){if(!n)return[];const a=[n],s=n.split(" (")[0],f=n.split(" ")[0];if(s!==n)a.push(s);if(f!==n&&f!==s)a.push(f);return a;}
function m150Heard(t){if(typeof game==="undefined"||!game||typeof t!=="string"||t.length<3)return;
 const q=t.indexOf('"')>=0,says=n=>{if(t.indexOf(n)!==0)return false;const c=t.charAt(n.length);return c===":"||(q&&(c===" "||c===""));};
 const A=game.ally;if(A&&typeof ALLIES!=="undefined"){const ad=ALLIES.find(a=>a.id===A.defId);if(ad&&_m150Names(ad.name).some(says)){m150Talk(A,false);return;}}
 if(!game.enemies||!game.vis)return;
 for(const e of game.enemies){if(e.hp>0&&e.def&&e.def.name&&says(e.def.name)&&game.vis[e.y]&&game.vis[e.y][e.x]){m150Talk(e,false);return;}}}
function _m150Card(){return !!pendingMenu||!!pendingConfirm||!!shopOpen;}
function _m150Live(){const b=_m150B;if(!b)return null;const e=b.ent,n=_rNow();
 const here=e===game.ally||e===game.vendor||(game.enemies&&game.enemies.indexOf(e)>=0);
 if(b.d!==game.depth||!here||(typeof e.hp==="number"&&e.hp<=0)){_m150B=null;return null;}
 if(b.card){if(_m150Card())b.shut=0;else{if(!b.shut)b.shut=n;if(n-b.shut>M150_LINGER){_m150B=null;return null;}}}
 else if(n-b.t0>M150_MS){_m150B=null;return null;}
 return b;}
function _m150Draw(J){const b=_m150Live();if(!b)return;const e=b.ent;
 if(typeof setTimeout==="function"&&!_m150T)_m150T=setTimeout(function(){_m150T=0;_rDirty=true;},M150_STEP);
 const g=e===game.vendor?game.seen:game.vis;if(!g||!g[e.y]||!g[e.y][e.x])return;
 let px=(e.x-camX)*TILE,py=(e.y-camY)*TILE;
 if(e===game.ally){const p=_jzAllyPos(J,px,py);px=p[0];py=p[1];}else if(e!==game.vendor){const p=_jzPos(J,e,px,py);px=p[0];py=p[1];}
 const w=12,h=7,CW=VIEW_W*TILE;let bx=Math.round(px+TILE-6),up=py-10>=0,by=Math.round(up?py-10:py+TILE+3);if(bx+w+1>CW)bx=Math.round(px-w+6);if(bx<1)bx=1;
 const ink="#1b1b22",paper="#f4f1e6";
 ctx.fillStyle=ink;ctx.fillRect(bx,by-1,w,h+2);ctx.fillRect(bx-1,by,w+2,h);
 const tx=bx+2;if(up){ctx.fillRect(tx,by+h,4,2);ctx.fillRect(tx-1,by+h+2,2,1);}else{ctx.fillRect(tx,by-3,4,2);ctx.fillRect(tx-1,by-4,2,1);}
 ctx.fillStyle=paper;ctx.fillRect(bx+1,by,w-2,h);ctx.fillRect(bx,by+1,w,h-2);if(up)ctx.fillRect(tx+1,by+h,2,1);else ctx.fillRect(tx+1,by-1,2,1);
 const on=(typeof juiceMotion==="function"&&juiceMotion())?Math.floor((_rNow()-b.t0)/M150_STEP)%3:-1;
 for(let i=0;i<3;i++){ctx.fillStyle=(on<0||on===i)?ink:"#9a9486";ctx.fillRect(bx+2+i*3,by+2,2,2);}}

/* MOB-151: canvas recovery after the app comes back from the background. Phones can throw away canvas memory while
   the app sits unseen (Chrome fires contextlost/contextrestored; some browsers just hand back blank canvases). Every
   sprite, tile and card picture lives in its own small offscreen canvas, so afterwards the map drew black, the creatures
   and walls vanished and the title cover had no Dad, until the page was reloaded (form report 12/15/2026 17:45:16).
   A 32x32 sentinel canvas holds an opaque fill. When the page comes back (visibilitychange to visible, pageshow, focus,
   contextrestored on the sentinel or the map canvas; re-checked 0.6 s and 2 s later) and also every 5 s while visible,
   the sentinel and one tile picture are read (one pixel each); the map canvas is read only on those return events.
   If any reads blank, every cached picture is rebuilt: ASCII rasters regenerate on their next draw, the PNG atlas is cut
   again from the sheets already loaded (spriteimg.js spriteImageReload), the title cover / Dad deck / Bestiary canvases
   are redrawn, and the map canvas gets a fresh backing store. Pictures only: no game state, save data or layout. */
let _m151S=null,_m151N=0,_m151Why="",_m151T=0;
function _m151Fill(){try{if(!_m151S)return;_m151S.x.fillStyle="#3c78d8";_m151S.x.fillRect(0,0,32,32);}catch(e){}}
function _m151Init(){if(_m151S!==null)return;_m151S=false;try{const o=_sprNewCanvas(32,32);if(!o||typeof o.x.getImageData!=="function")return;_m151S=o;_m151Fill();
 if(o.c.addEventListener)o.c.addEventListener("contextrestored",function(){_m151Check("contextrestored",true);});
 if(typeof canvas!=="undefined"&&canvas&&canvas.addEventListener)canvas.addEventListener("contextrestored",function(){_m151Check("contextrestored",true);});}catch(e){_m151S=false;}}
function _m151Blank(cv,x,y){try{const c=cv.getContext("2d");if(!c||typeof c.getImageData!=="function")return false;const d=c.getImageData(x|0,y|0,1,1);return !!(d&&d.data&&d.data[3]===0);}catch(e){return false;}}
function _m151Lost(withMap){if(!_m151S)return "";if(_m151Blank(_m151S.c,16,16))return "sentinel";
 for(const t of _tileArt.values()){if(t&&t.getContext&&_m151Blank(t,(TILE/2)|0,(TILE/2)|0))return "tile";break;}
 if(withMap&&_rFrames>0&&typeof canvas!=="undefined"&&canvas&&canvas.width>0&&_m151Blank(canvas,0,0))return "map";
 return "";}
function m151Recover(why){_m151N++;_m151Why=why||"manual";
 try{for(const r of _sprKeyCache.values())r.v.clear();}catch(e){}
 try{_tileSets.clear();}catch(e){}
 try{_cmTint=new WeakMap();}catch(e){}
 try{if(typeof canvas!=="undefined"&&canvas){const w=canvas.width;canvas.width=w;}if(typeof fitCanvas==="function")fitCanvas();}catch(e){}
 try{if(typeof spriteImageReload==="function")spriteImageReload();}catch(e){}
 _m151Fill();_rDirty=true;if(typeof requestAnim==="function")requestAnim(300);
 try{if(typeof console!=="undefined"&&console.info)console.info("MOB-151: canvas pictures rebuilt ("+_m151Why+")");}catch(e){}}
function _m151Check(why,withMap){_m151Init();const l=_m151Lost(!!withMap);if(l)m151Recover(why+":"+l);return l;}
function _m151Back(why){if(typeof document!=="undefined"&&document&&document.visibilityState==="hidden")return;_m151Check(why,true);
 if(typeof setTimeout==="function"){setTimeout(function(){_m151Check(why+"+0.6s",true);},600);setTimeout(function(){_m151Check(why+"+2s",true);},2000);}}
function m151Stats(){return{sentinel:!!_m151S,recoveries:_m151N,last:_m151Why};}
(function _m151Install(){try{if(typeof window==="undefined"||!window||typeof window.addEventListener!=="function")return;
 _m151Init();
 window.addEventListener("pageshow",function(){_m151Back("pageshow");});
 window.addEventListener("focus",function(){_m151Back("focus");});
 if(typeof document!=="undefined"&&document&&typeof document.addEventListener==="function")document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")_m151Back("visible");});
 if(typeof setInterval==="function"&&!_m151T)_m151T=setInterval(function(){if(typeof document!=="undefined"&&document&&document.visibilityState==="hidden")return;_m151Check("interval",false);},5000);
}catch(e){}})();
