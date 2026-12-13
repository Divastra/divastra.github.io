"use strict";
const base=self.registration.scope;
const prefix="divastra-notebook:"+base+":";
const version=prefix+"f9c7e5c4072b3a6f";
const assets={"index.html":"140b828c4bcc0912de22423d36f492fea1df014ca10cfad2e5dfb3863b723627","manifest.webmanifest":"8035898bafd841be7cb277e20efa99503cf3a4eafe80cf6a40564b59aae3c2dd","icon-180.png":"99aa0ea44be65bfdca153a0cf37bccf54480361f22d04809d3260d7d859bfc46","icon-192.png":"c0c971865d3bd79140476ba0d7b9f20a13318019b85d27f4cd90a1151afef517","icon-512.png":"7da5644f46863ee8b453a0be827b2bcfc64f0b216b0f0bd9e1bfa153b9592609","counselling.html":"f2710e011969042da4b1cddab980238650e0c70bb3b4a5c0034a57a34b18489f","rankPredictor.html":"0cc8d71a7e460461cbb89ca487f1598613a6fe21829f3505edf0ecc39c354721","admissions.js":"f01475f121296ad85f4436539f21234f1ec9765e42f89785540fd57d8bea211a"};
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
