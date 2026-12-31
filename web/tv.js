// Losse tv-pagina: toont een code, wacht op een telefoon en laat dan het toernooi zien.
// Praat zonder supabase-js met Supabase, zodat ook oudere tv-browsers het aankunnen. tv-klaar.js wordt gemaakt met ./bouw-tv.sh
(()=>{
'use strict';
const cfg=window.BOSKAI,S=document.getElementById('s'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}return''};
const niks=()=>{},x={losseTv:true,U:{},L:{},V:{},A:{},F:{},SOORT:[],TEAMS:[],C:{me:null,tns:[],players:[]},db:{rpc:niks},ok:niks,doe:niks,draw:niks,go:niks,esc,nm:()=>'',mag:()=>false,dt:()=>'',top_:()=>'',wrap:h=>h,toast:niks,route:()=>['los'],stat:niks};
window.ToernooiSchermen(x);window.KoningSchermen(x);
let nr=ls('boskai-tv-nr');if(!/^\d{4}$/.test(nr)){nr=String(1000+Math.floor(Math.random()*9000));ls('boskai-tv-nr',nr)}
let code=(location.hash.match(/^#([0-9a-f]{16})$/)||[])[1]||ls('boskai-tv-t'),t=null,ruw='',lijn=false,net=true,vorig='',vol=ls('boskai-tv-vol')==='ja',sec=+ls('boskai-tv-sec')||15,wis,extra=0,tafs='',soort=ls('boskai-tv-s');

const pas=()=>{const s=Math.min(innerWidth/1600,innerHeight/900);S.style.transform=`scale(${s}) translate(-50%,-50%)`;
extra=0;document.querySelectorAll('.pas').forEach(p=>{const i=p.classList.contains('rol');const d=p.firstElementChild,w=p.clientWidth,h=p.clientHeight;let q=vol?2.2:1.6;for(;;q-=.05){d.style.width=w/q+'px';if(q<=.7||d.scrollWidth<=w/q+1&&(d.scrollHeight*q<=h||i&&q<=.95))break}
d.style.transition='none';d.style.transform=`scale(${q})`;const te=d.scrollHeight*q-h;if(te>4){const n=Math.max(sec-4,te/110);extra=Math.max(extra,n+4);setTimeout(()=>{d.style.transition=`transform ${n}s linear`;d.style.transform=`translateY(${-te}px) scale(${q})`},2000)}})};
const teken=()=>{const h=t&&soort?x.ktTv(t)+(net?'':'<span class="tvv">Geen verbinding, dit is de laatste stand</span>'):t?x.groot(t,'',vol)+(x.kaal&&net?'':`<span class="tvv">${net?'Tv '+nr:'Geen verbinding, dit is de laatste stand'}</span>`):`<div class="kop_"><img src="schild.png" alt="TVC Boskai"><h1>Toernooi op dit scherm</h1><p>Open het toernooi in de Boskai-app op je telefoon,<br>tik op <b>Op de tv tonen</b> en vul deze code in:</p><div class="cod">${lijn?nr:'····'}</div><p>${lijn?'':'Verbinding maken...'}</p></div>`;const z=h.replace(/<b class="klk">.*?<\/b>/,'');if(z!==vorig){vorig=z;S.innerHTML=h;pas();return true}const k=S.querySelector('.klk');if(k)k.textContent=h.match(/<b class="klk">(.*?)<\/b>/)[1]};
// Wisselen tussen de onderdelen; een lange lijst krijgt de tijd om uit te rollen
const straks=()=>{clearTimeout(wis);wis=setTimeout(()=>{if(t&&!soort&&!x.klaar(t)&&x.delen>1){x.U.tvp=((x.U.tvp||0)+1)%x.delen;teken()}straks()},Math.max(sec,extra)*1000)};
const haal=async()=>{if(!code)return;const c=code;try{const r=await fetch(cfg.url+'/rest/v1/rpc/'+(soort?'kt_zie':'tn_gast'),{method:'POST',headers:{apikey:cfg.key,'Content-Type':'application/json'},body:JSON.stringify(soort?{c,s:null}:{code:c})});if(!r.ok)throw 0;const d=await r.json();if(c!==code)return;net=true;if(soort){if(!d)return leeg();t=d;return void teken()}
if(!d||Date.now()-new Date(d.gemaakt)>2*864e5)return leeg();const n=JSON.stringify(d);if(n!==ruw){ruw=n;t={...d,id:'tv',gast:true,ikke:'',link:c};const f=x.opTafel(t);if(f!==tafs){tafs=f;if(vol){x.U.tvp=0;vorig=''}}teken();straks();return}}catch(e){net=false}teken()};
const leeg=()=>{code='';t=null;ruw='';x.U={};ls('boskai-tv-t','');soort='';ls('boskai-tv-s','');teken()};
const kleur=k=>{document.documentElement.dataset.thema=['club','zand','retro'].includes(k)?'club':'score'};kleur(ls('boskai-tv-kleur'));
const toon=(c,p)=>{if(p.thema){kleur(p.thema);ls('boskai-tv-kleur',document.documentElement.dataset.thema);pas()}const v=p.vol===true,s=Math.min(120,Math.max(5,+p.sec||15));if(v!==vol||s!==sec){vol=v;sec=s;ls('boskai-tv-vol',v?'ja':'nee');ls('boskai-tv-sec',String(s));x.U.tvp=0;vorig='';if(t)teken();straks()}if(c!==code){code=c;t=null;ruw='';soort=p.soort==='koning'?'koning':'';ls('boskai-tv-s',soort)}ls('boskai-tv-t',c);haal()};

// Filmpje over het hele scherm, altijd zonder geluid. Alleen links uit onze eigen opslag
let fv,fw;const filmWeg=()=>{clearTimeout(fw);if(fv){fv.onerror=fv.onended=fv.onplaying=null;fv.pause();fv.removeAttribute('src');fv.load();fv.remove();fv=null}};
const film=p=>{if(typeof p.url!=='string'||p.url.indexOf(cfg.url+'/storage/v1/object/sign/tv/')!==0)return;filmWeg();const v=fv=document.createElement('video');let gemeld=false;const meld=e=>{if(!gemeld){gemeld=true;try{antw(e)}catch(f){}}};v.className='film';v.muted=v.defaultMuted=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.autoplay=true;v.loop=p.lus===true;
v.onplaying=()=>{clearTimeout(fw);if(v.videoWidth)meld('ok');else{meld('mis');filmWeg()}};v.onerror=()=>{meld('mis');filmWeg()};v.onended=filmWeg;fw=setTimeout(()=>{meld('mis');filmWeg()},30000);v.src=p.url;document.body.appendChild(v);const q=v.play();if(q&&q.catch)q.catch(niks)};
const antw=event=>zeg(top,'broadcast',{type:'broadcast',event,payload:{}});

// Rechtstreekse lijn: de telefoon stuurt 'toon' of 'stop', wij antwoorden 'ok'
let ws,klop,wacht=1000;const top='realtime:tv-'+nr;
const zeg=(topic,event,payload)=>ws.send(JSON.stringify({topic,event,payload,ref:String(Date.now()),join_ref:topic===top?'1':null}));
const bel=()=>{ws=new WebSocket(cfg.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(cfg.key)+'&vsn=1.0.0');
ws.onopen=()=>{ws.send(JSON.stringify({topic:top,event:'phx_join',payload:{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[],private:false}},ref:'1',join_ref:'1'}));clearInterval(klop);klop=setInterval(()=>{if(ws.readyState===1)zeg('phoenix','heartbeat',{})},25000)};
ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(f){return}if(m.topic!==top)return;if(m.event==='phx_reply'&&m.ref==='1'){if(m.payload?.status==='ok'){lijn=true;wacht=1000;teken()}else ws.close()}
else if(m.event==='phx_error'||m.event==='phx_close')ws.close();
else if(m.event==='broadcast'){const p=m.payload||{},c=p.payload?.code;if(p.event==='toon'&&/^[0-9a-f]{16}$/.test(c))toon(c,p.payload);else if(p.event==='stop'){filmWeg();leeg()}else if(p.event==='filmstop')filmWeg();else{if(p.event==='film')film(p.payload||{});return}antw('ok')}};
ws.onclose=()=>{clearInterval(klop);lijn=false;if(!t)teken();setTimeout(bel,wacht);wacht=Math.min(wacht*2,30000)}};

const wakker=()=>{if(!document.hidden&&navigator.wakeLock)navigator.wakeLock.request('screen').catch(niks)};
const heel=()=>{const d=document.documentElement;if(!document.fullscreenElement)try{const p=(d.requestFullscreen||d.webkitRequestFullscreen||niks).call(d);if(p&&p.catch)p.catch(niks)}catch(e){}};
document.addEventListener('click',heel);document.addEventListener('keydown',e=>{if(e.key==='Enter')heel()});document.addEventListener('visibilitychange',wakker);addEventListener('resize',pas);
setInterval(haal,5000);setInterval(()=>{if(t)teken()},10000);straks();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pas);
wakker();teken();haal();bel();
})();
