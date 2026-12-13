"use strict";
const base=self.registration.scope;
const prefix="divastra-notebook:"+base+":";
const version=prefix+"c53ea2662e14f03c";
const assets={"index.html":"6323eb8cde8f0565e7e1a7ee15bc46cb0ce399b1fc374114c9f9299a6c038cfb","manifest.webmanifest":"8035898bafd841be7cb277e20efa99503cf3a4eafe80cf6a40564b59aae3c2dd","icon-180.png":"99aa0ea44be65bfdca153a0cf37bccf54480361f22d04809d3260d7d859bfc46","icon-192.png":"c0c971865d3bd79140476ba0d7b9f20a13318019b85d27f4cd90a1151afef517","icon-512.png":"7da5644f46863ee8b453a0be827b2bcfc64f0b216b0f0bd9e1bfa153b9592609","counselling.html":"3390aaa272f54c62047a40b199d5d9b060a4ba1e51a59f87d7a6d29b7588f0d5","rankPredictor.html":"31e97f18bc3c0aa85ead1751bc1f53b5ca85b3ea748be20b3a19fdb26d139925","admissions.js":"94176794e8072d99be0dd82d664e8645a203cb4a95de8583483ee90ed9f86d3f"};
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
