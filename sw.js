const CACHE='msingi-v20',FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./badge-96.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
// Remove older saved copies so they can never be served again
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('msingi-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
// Open from the saved copy at once, then fetch any update for next time
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.url.endsWith('push.json')||new URL(q.url).origin!==location.origin)return;
const fresh=fetch(q,{cache:'no-cache'}).then(r=>{if(!r.ok)return r;const copy=r.clone();return caches.open(CACHE).then(c=>c.put(q,copy)).then(()=>r)});
e.waitUntil(fresh.catch(()=>{}));
e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||fresh.catch(()=>c.match('./index.html')))))});
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Msingi Biashara',{body:'Close the day: record your sales and expenses.',icon:'icon-192.png',badge:'badge-96.png',tag:'msingi-close'})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
