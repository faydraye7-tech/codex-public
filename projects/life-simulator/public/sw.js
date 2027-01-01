const key='life-shell-72',assets=['/life.js','/life.css','/summer.webp','/title.woff','/offline.html','/game.webmanifest','/favicon.svg','/life192.png','/life512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(let k of await caches.keys())if(k!==key&&k.startsWith('life-shell-'))await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return
if(e.request.mode==='navigate'&&u.pathname==='/')e.respondWith(fetch(e.request).catch(()=>caches.match('/offline.html')))
else if(assets.includes(u.pathname))e.respondWith(fetch(e.request).catch(()=>caches.match(u.pathname)))})
