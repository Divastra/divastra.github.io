"use strict";
const base=self.registration.scope;
const prefix="divastra-notebook:"+base+":";
const version=prefix+"81dcdcc6e93a9ba9";
const assets={"index.html":"119f1604aa450d245ae774c80c9c65e2c051e65e18282e2945761a8c315e35d4","manifest.webmanifest":"8035898bafd841be7cb277e20efa99503cf3a4eafe80cf6a40564b59aae3c2dd","icon-180.png":"99aa0ea44be65bfdca153a0cf37bccf54480361f22d04809d3260d7d859bfc46","icon-192.png":"c0c971865d3bd79140476ba0d7b9f20a13318019b85d27f4cd90a1151afef517","icon-512.png":"7da5644f46863ee8b453a0be827b2bcfc64f0b216b0f0bd9e1bfa153b9592609","counselling.html":"3806588e5fe986843141525b5b4805a56c2409fb541aabbeba9ab571bb9f151b","rankPredictor.html":"2d10cc231add30aefb468466beff2c2333f8bf5ab58ea1e1597c34aee596d0a6","admissions.js":"b43534bd755a579cac1bb05c839603bf151367c7303ff2e8675d4619d0867f54"};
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
