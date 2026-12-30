"use strict";
const CACHE = "leng-hai-static-v9";
const files = [
  "./","./index.html","./styles.css?v=9","./guide.css?v=9","./almanac.css?v=9","./game.js?v=9",
  "./engine.js?v=9","./cards.js?v=9","./guide.js?v=9","./assets/qr-generator.js",
  "./manifest.webmanifest","./assets/app-icon.svg","./assets/app-icon-192.png",
  "./assets/app-icon-512.png","./assets/leng-hai-offline.html",
  ...["harbor","fjord","scenes","studies","waterfront","energy","port","governance","campus","entity-project-waste-to-energy",
    "entity-event-port-power-peak","entity-role-energy-water-engineer","entity-paradox-oil-dividend"]
    .map(name=>"./assets/"+name+".webp")
];
const urls=new Set(files.map(file=>new URL(file,self.registration.scope).href));
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("leng-hai-static-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET" || !req.url.startsWith(self.registration.scope))return;
  const path = new URL(req.url); path.search="";
  if(!urls.has(req.url)&&!urls.has(path.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(req)||await cache.match(path.href);
    if(cached && req.mode!=="navigate")return cached;
    try{
      const response=await fetch(req);
      if(!response.ok&&cached)return cached;
      if(response.ok) await cache.put(urls.has(req.url)?req:path.href,response.clone()).catch(()=>{});
      return response;
    }catch{return cached||Response.error()}
  })());
});
