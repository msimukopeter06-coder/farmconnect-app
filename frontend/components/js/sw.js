/* FarmConnect Zambia service worker.
   Repeat visits load from the phone's cache and the site keeps working with no signal.
   - pages: network first, cached copy when offline
   - styles and scripts: cached copy at once, refreshed in the background
   - images: cached after the first view
   - public lists (market, land, transport, alerts): latest copy you saw when offline
   Accounts and personal data are never cached. Change VERSION to force every phone to refresh. */
const VERSION="fc-v3",SHELL=VERSION+"-shell",IMG=VERSION+"-img",DATA=VERSION+"-data";
const PRECACHE=["/","/weather.html","/market.html","/land.html","/transport.html","/help.html","/about.html","/account.html",
 "/css/style.css","/js/data.js","/js/icons.js","/js/common.js","/js/home.js","/js/weather.js","/js/market.js","/js/land.js","/js/transport.js","/js/help.js","/js/about.js","/js/account.js","/images/favicon.svg"];
const LISTS=/^\/api\/(listings|lands|transport|alerts|rains|stats)$/;

self.addEventListener("install",e=>{
 e.waitUntil(caches.open(SHELL).then(c=>Promise.allSettled(PRECACHE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>!k.startsWith(VERSION)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});

function timeout(ms){return new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))}
async function networkFirst(req,cacheName,ms){
 const cache=await caches.open(cacheName);
 try{const res=await Promise.race([fetch(req),timeout(ms)]);if(res&&res.ok)cache.put(req,res.clone());return res}
 catch(err){const hit=await cache.match(req);if(hit)return hit;throw err}}
async function staleWhileRevalidate(req){
 const cache=await caches.open(SHELL),hit=await cache.match(req);
 const net=fetch(req).then(res=>{if(res&&res.ok)cache.put(req,res.clone());return res}).catch(()=>hit);
 return hit||net}
async function cacheFirst(req){
 const cache=await caches.open(IMG),hit=await cache.match(req);if(hit)return hit;
 const res=await fetch(req);if(res&&res.ok)cache.put(req,res.clone());return res}

self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==location.origin)return;
 const p=url.pathname;
 if(LISTS.test(p)){e.respondWith(networkFirst(req,DATA,4000));return}
 if(p.startsWith("/api/")||p==="/admin"||p==="/healthz")return;
 if(req.mode==="navigate"||p.endsWith(".html")){
  e.respondWith(networkFirst(req,SHELL,4000).catch(()=>caches.match("/")));return}
 if(/\.(css|js)$/.test(p)){e.respondWith(staleWhileRevalidate(req));return}
 if(/\.(webp|jpg|jpeg|png|svg|gif|ico)$/.test(p)){e.respondWith(cacheFirst(req))}});
