"use strict";
const base=self.registration.scope;
const prefix="divastra-notebook:"+base+":";
const version=prefix+"bedb6f770cbf3ff7";
const assets={"index.html":"ae84a5c0a7e7a78c642be0af7f2f5004aa2c6053557a70d5cbafbf5ec89f35e0","manifest.webmanifest":"8035898bafd841be7cb277e20efa99503cf3a4eafe80cf6a40564b59aae3c2dd","icon-180.png":"99aa0ea44be65bfdca153a0cf37bccf54480361f22d04809d3260d7d859bfc46","icon-192.png":"c0c971865d3bd79140476ba0d7b9f20a13318019b85d27f4cd90a1151afef517","icon-512.png":"7da5644f46863ee8b453a0be827b2bcfc64f0b216b0f0bd9e1bfa153b9592609","counselling.html":"510f222c850be013f72898dd2035ed4048cef288308400ed0176005036db0c19","rankPredictor.html":"e8a0d2c96bdbd2b5607d820e978db98c7287ca83b221631ae069a66e9060adb0","admissions.js":"c597a76ea5c57bb0ba17c1800a616690c334c03c75879789947287056949d144"};
const page=new URL("index.html",base).href;
const urls=new Map(Object.keys(assets).map(path=>[new URL(path,base).href,path]));
// Cache only the public application files. Never intercept third-party requests.
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 try{
  for(const [url,path] of urls){
   const response=await fetch(url,{cache:"no-store",credentials:"omit",redirect:"error"});
   if(!response.ok)throw Error("Unavailable asset: "+path);
   const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer()));
   const hex=Array.from(hash,n=>n.toString(16).padStart(2,"0")).join("");
   if(hex!==assets[path])throw Error("Incomplete release: "+path);
   await cache.put(url,response);
  }
 }catch(e){await caches.delete(version);throw e}
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
})()));
self.addEventListener("message",event=>{if(event.data==="use-update")event.waitUntil(self.skipWaiting())});
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET"||req.headers.has("range"))return;
 const url=new URL(req.url);url.search="";url.hash="";
 const key=url.href===base?page:url.href;
 if(!urls.has(key))return;
 event.respondWith((async()=>{
  const hit=await (await caches.open(version)).match(key);
  if(hit)return hit;
  try{return await fetch(req)}catch{
   return new Response("Divastra needs one online visit to prepare this device. Reconnect and refresh.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
  }
 })());
});
