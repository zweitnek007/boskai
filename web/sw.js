// Altijd eerst de nieuwste versie; zonder internet de bewaarde schermen
const C='boskai-2',F=['./','app.js','toernooi.js','koning.js','regels.js','oproep.js','logos.js','historie.js','h2h.js','vervoer.js','kurk.png','toernooi-motor.js','qr.js','stijl.css','config.js','schild.png','tafel-licht.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
// Meldingen: tonen, en bij aantikken het juiste scherm openen.
// Een oproep heeft achter ~ zijn nummer en tijd: die blijft staan en komt terug tot de speler bevestigt
try{self.window=self;importScripts('config.js')}catch(e){}
const deel=h=>{const[hash,op,ts]=String(h||'home').split('~');return{hash,op,oud:!!op&&Date.now()/1000-ts>100}};
const ramen=()=>self.clients.matchAll({type:'window',includeUncontrolled:true}),roep=async()=>{for(const c of await ramen())c.postMessage({oproep:1})};
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}const{hash,op,oud}=deel(d.hash);
e.waitUntil(Promise.all([self.registration.showNotification(d.title||'TVC Boskai',{body:d.body||'',tag:d.tag||undefined,renotify:!!d.tag&&!oud,icon:op?'kurk.png':'icon-192.png',badge:'badge.png',lang:'nl',data:{hash,op},...(op?{requireInteraction:true,actions:[{action:'ok',title:'Ik kom eraan'}],...(oud?{silent:true}:{vibrate:[500,150,500,150,800]})}:{})}),op&&roep()]))});
const open_=async h=>{const c=(await ramen()).find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();c.postMessage({hash:h});c.postMessage({oproep:1})}else await self.clients.openWindow(self.registration.scope+'#'+h)};
self.addEventListener('notificationclick',e=>{e.notification.close();const{hash='home',op}=e.notification.data||{};
e.waitUntil(e.action==='ok'&&op?(async()=>{try{const b=self.BOSKAI,r=await fetch(b.url+'/rest/v1/rpc/oproep_ok',{method:'POST',headers:{'Content-Type':'application/json',apikey:b.key},body:JSON.stringify({i:op})});if(!r.ok)throw 0;await roep()}catch(x){await open_(hash)}})():open_(hash))});
