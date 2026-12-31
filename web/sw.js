// Altijd eerst de nieuwste versie; zonder internet de bewaarde schermen
const C='boskai-2',F=['./','app.js','toernooi.js','koning.js','regels.js','toernooi-motor.js','qr.js','stijl.css','config.js','schild.png','tafel-licht.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
// Meldingen: tonen, en bij aantikken het juiste scherm openen
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}e.waitUntil(self.registration.showNotification(d.title||'TVC Boskai',{body:d.body||'',tag:d.tag||undefined,renotify:!!d.tag,icon:'icon-192.png',badge:'badge.png',lang:'nl',data:{hash:d.hash||'home'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const h=e.notification.data?.hash||'home';e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();c.postMessage({hash:h})}else await self.clients.openWindow(self.registration.scope+'#'+h)}))});
