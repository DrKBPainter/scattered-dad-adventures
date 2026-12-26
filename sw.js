/* Scattered Dad Adventures -- service worker (M11).
   Cache-first app shell so a full run works offline (airplane mode).
   The cache name carries GAME_VERSION plus a content hash of every shell file.
   After ANY change to a file in ASSETS, run:  node tools/tools_sw_stamp.js
   (it rewrites the BUILD line below; `--check` exits 1 if BUILD is stale).
   A changed sw.js installs in the background and WAITS; the page shows a
   "New version available" banner and only swaps when the player taps Reload,
   so a run in progress is never switched to new code mid-floor. */
const BUILD="1.0.0-4f83b50576";
const CACHE="sda-shell-"+BUILD;
const ASSETS=[
 "./",
 "index.html",
 "ShatteredDadAdventure.html",
 "manifest.webmanifest",
 "js/config.js",
 "js/sprites.js",
 "js/data.js",
 "js/audio.js",
 "js/game.js",
 "js/render.js",
 "assets/sprites/atlas.js",
 "assets/sprites/items.png",
 "assets/sprites/heroes.png",
 "assets/sprites/bosses.png",
 "assets/sprites/creatures-house-lowe.png",
 "assets/sprites/creatures-park-vastco.png",
 "assets/sprites/creatures-soccer-school.png",
 "assets/sprites/creatures-resto-idkea.png",
 "assets/sprites/creatures-hood-hoa.png",
 "assets/sprites/tiles.png",
 "assets/fonts/Silkscreen-Regular.woff2",
 "assets/fonts/Silkscreen-Bold.woff2",
 "assets/ui/frame-panel.png",
 "assets/ui/frame-gold.png",
 "js/spriteimg.js",
 "js/ui.js",
 "js/dadselect.js",
 "js/titlecover.js",
 "js/bestcards.js",
 "js/input.js",
 "js/durable.js",
 "js/share.js",
 "js/feedback.js",
 "js/soundmotion.js",
 "js/mugs.js",
 "js/honeydo.js",
 "js/skills.js",
 "js/neighbors.js",
 "js/garage.js",
 "js/thermostat.js",
 "js/checkin.js",
 "assets/ui/qr-share.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-512-maskable.png",
 "icons/apple-touch-icon.png",
 "icons/favicon-32.png",
 "assets/music/house-main.mp3",
 "assets/music/house-boss.mp3",
 "assets/music/house-rare.mp3"
];
/* MOB-80: the other biomes' music loops are cached the first time they play (MUSIC_CACHE, kept across updates),
   so the first download stays small and music still works offline after that. Bump MUSIC_CACHE if a loop file changes. */
const MUSIC_CACHE="sda-music-1";
const BASE=new URL("./",self.location).href;
const SHELL=new Set(ASSETS.map(a=>new URL(a,BASE).href));
self.addEventListener("install",ev=>{
 ev.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(a,{cache:"reload"})))));
 /* no skipWaiting here: the page decides when to swap (update banner) */
});
self.addEventListener("activate",ev=>{
 ev.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.indexOf("sda-shell-")===0&&k!==CACHE)||(k.indexOf("sda-music-")===0&&k!==MUSIC_CACHE)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("message",ev=>{
 const d=ev.data||{};
 if(d.type==="SKIP_WAITING")self.skipWaiting();
 else if(d.type==="GET_BUILD"&&ev.source)ev.source.postMessage({type:"BUILD",build:BUILD,cache:CACHE});
});
function shellKey(url){
 const u=new URL(url);u.search="";u.hash="";
 return u.href;
}
self.addEventListener("fetch",ev=>{
 const req=ev.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 if(url.pathname.endsWith("/sw.js"))return;
 const key=shellKey(req.url);
 const isNav=req.mode==="navigate";
 if(!SHELL.has(key)&&!isNav&&/\/assets\/music\/[a-z]+-(main|boss|rare)\.mp3$/.test(url.pathname)){
  ev.respondWith((async()=>{
   const c=await caches.open(MUSIC_CACHE);const hit=await c.match(key);if(hit)return hit;
   try{const net=await fetch(req);if(net&&net.ok&&net.status===200)c.put(key,net.clone());return net;}
   catch(e){return new Response("",{status:503});}
  })());
  return;
 }
 if(!SHELL.has(key)&&!isNav)return; /* not part of the shell: plain network */
 ev.respondWith((async()=>{
  const c=await caches.open(CACHE);
  let hit=SHELL.has(key)?await c.match(key):null;
  if(!hit&&isNav){
   try{const net=await fetch(req);if(net&&net.ok)return net;}catch(e){}
   hit=await c.match(new URL("ShatteredDadAdventure.html",BASE).href);
  }
  if(hit)return hit;
  try{
   const net=await fetch(req);
   if(net&&net.ok&&SHELL.has(key))c.put(key,net.clone());
   return net;
  }catch(e){
   return new Response("Offline, and this file was never cached. Connect once and reload.",{status:503,headers:{"Content-Type":"text/plain"}});
  }
 })());
});
