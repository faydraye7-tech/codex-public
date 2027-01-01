
const cacheKey='shiguang-static-v9'
self.addEventListener('install',ev=>ev.waitUntil(self.skipWaiting()))
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('shiguang-static-')&&k!==cacheKey)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url)
 if(ev.request.method!=='GET'||url.origin!==self.location.origin||url.search||!/^\/(?:(?:assets|js|vendor)\/[^/]+|style\.css|studio\.css|index\.html|manifest\.webmanifest)?$/.test(url.pathname))return
 ev.respondWith((async()=>{
 const cache=await caches.open(cacheKey)
 try{const response=await fetch(ev.request);if(response.ok&&!response.redirected)await cache.put(ev.request,response.clone()).catch(()=>{});return response}
 catch{return (await cache.match(ev.request))||Response.error()}
 })())
})
