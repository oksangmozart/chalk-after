'use strict';
const VERSION='1.17.16';
const CACHE_PREFIX='after-school-app:'+self.registration.scope+':';
const CACHE=CACHE_PREFIX+VERSION;
const SHELL=['./','./index.html','./style.css','./game.js','./buildings.js','./chemistry.js','./monsters.js','./pwa.js','./manifest.webmanifest','./assets/icon-180.png','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-maskable.png'];
const freshRequests=paths=>paths.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(freshRequests(SHELL))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(CACHE_PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  if(event.request.mode==='navigate'){
    event.respondWith(caches.open(CACHE).then(async cache=>await cache.match('./index.html')||fetch(event.request)));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(event.request)||fetch(event.request)));
});
self.addEventListener('message',event=>{
  if(event.data==='CHECK_OFFLINE')event.waitUntil(caches.open(CACHE).then(async cache=>{
    let results=await Promise.all(SHELL.map(path=>cache.match(path)));
    // If an individual resource was evicted, try to repair only missing items.
    if(results.some(item=>!item)){
      try{await cache.addAll(freshRequests(SHELL.filter((path,index)=>!results[index])));}catch(e){}
      results=await Promise.all(SHELL.map(path=>cache.match(path)));
    }
    if(event.ports[0])event.ports[0].postMessage({ready:results.every(Boolean),version:VERSION});
  }));
});
