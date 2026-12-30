// Losse tv-pagina: toont een code, wacht op een telefoon en laat dan het toernooi zien.
// Praat zonder supabase-js met Supabase, zodat ook oudere tv-browsers het aankunnen. tv-klaar.js wordt gemaakt met ./bouw-tv.sh
(()=>{
'use strict';
const cfg=window.BOSKAI,S=document.getElementById('s'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}return''};
const niks=()=>{},x={U:{},L:{},V:{},A:{},F:{},SOORT:[],TEAMS:[],C:{me:null,tns:[],players:[]},db:{rpc:niks},ok:niks,doe:niks,draw:niks,go:niks,esc,nm:()=>'',mag:()=>false,dt:()=>'',top_:()=>'',wrap:h=>h,toast:niks,route:()=>['los'],stat:niks};
window.ToernooiSchermen(x);
let nr=ls('boskai-tv-nr');if(!/^\d{4}$/.test(nr)){nr=String(1000+Math.floor(Math.random()*9000));ls('boskai-tv-nr',nr)}
let code=(location.hash.match(/^#([0-9a-f]{16})$/)||[])[1]||ls('boskai-tv-t'),t=null,ruw='',lijn=false,net=true,vorig='';

const pas=()=>{const s=Math.min(innerWidth/1600,innerHeight/900);S.style.transform=`scale(${s}) translate(-50%,-50%)`;
document.querySelectorAll('.pas').forEach((p,i)=>{const d=p.firstElementChild,w=p.clientWidth,h=p.clientHeight;let q=1.6;for(;;q-=.05){d.style.width=w/q+'px';if(q<=.7||d.scrollWidth<=w/q+1&&(d.scrollHeight*q<=h||i&&q<=.95))break}
d.style.transition='none';d.style.transform=`scale(${q})`;const te=d.scrollHeight*q-h;if(te>4)setTimeout(()=>{d.style.transition='transform 7s linear';d.style.transform=`translateY(${-te}px) scale(${q})`},2500)})};
const teken=()=>{const h=t?x.groot(t)+`<span class="tvv">${net?'Tv '+nr:'Geen verbinding, dit is de laatste stand'}</span>`:`<div class="kop_"><img src="schild.png" alt="TVC Boskai"><h1>Toernooi op dit scherm</h1><p>Open het toernooi in de Boskai-app op je telefoon,<br>tik op <b>Op de tv tonen</b> en vul deze code in:</p><div class="cod">${lijn?nr:'····'}</div><p>${lijn?'':'Verbinding maken...'}</p></div>`;if(h!==vorig){vorig=h;S.innerHTML=h;pas()}};
const haal=async()=>{if(!code)return;const c=code;try{const r=await fetch(cfg.url+'/rest/v1/rpc/tn_gast',{method:'POST',headers:{apikey:cfg.key,'Content-Type':'application/json'},body:JSON.stringify({code:c})});if(!r.ok)throw 0;const d=await r.json();if(c!==code)return;net=true;
if(!d||Date.now()-new Date(d.gemaakt)>2*864e5)return leeg();const n=JSON.stringify(d);if(n!==ruw){ruw=n;t={...d,id:'tv',gast:true,ikke:'',link:c}}}catch(e){net=false}teken()};
const leeg=()=>{code='';t=null;ruw='';x.U={};ls('boskai-tv-t','');teken()};
const toon=c=>{if(c!==code){code=c;t=null;ruw=''}ls('boskai-tv-t',c);haal()};

// Rechtstreekse lijn: de telefoon stuurt 'toon' of 'stop', wij antwoorden 'ok'
let ws,klop,wacht=1000;const top='realtime:tv-'+nr;
const zeg=(topic,event,payload)=>ws.send(JSON.stringify({topic,event,payload,ref:String(Date.now()),join_ref:topic===top?'1':null}));
const bel=()=>{ws=new WebSocket(cfg.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(cfg.key)+'&vsn=1.0.0');
ws.onopen=()=>{ws.send(JSON.stringify({topic:top,event:'phx_join',payload:{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[],private:false}},ref:'1',join_ref:'1'}));clearInterval(klop);klop=setInterval(()=>{if(ws.readyState===1)zeg('phoenix','heartbeat',{})},25000)};
ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(f){return}if(m.topic!==top)return;if(m.event==='phx_reply'&&m.ref==='1'){if(m.payload?.status==='ok'){lijn=true;wacht=1000;teken()}else ws.close()}
else if(m.event==='phx_error'||m.event==='phx_close')ws.close();
else if(m.event==='broadcast'){const p=m.payload||{},c=p.payload?.code;if(p.event==='toon'&&/^[0-9a-f]{16}$/.test(c))toon(c);else if(p.event==='stop')leeg();else return;zeg(top,'broadcast',{type:'broadcast',event:'ok',payload:{}})}};
ws.onclose=()=>{clearInterval(klop);lijn=false;if(!t)teken();setTimeout(bel,wacht);wacht=Math.min(wacht*2,30000)}};

const wakker=()=>{if(!document.hidden&&navigator.wakeLock)navigator.wakeLock.request('screen').catch(niks)};
const vol=()=>{const d=document.documentElement;if(!document.fullscreenElement)try{const p=(d.requestFullscreen||d.webkitRequestFullscreen||niks).call(d);if(p&&p.catch)p.catch(niks)}catch(e){}};
document.addEventListener('click',vol);document.addEventListener('keydown',e=>{if(e.key==='Enter')vol()});document.addEventListener('visibilitychange',wakker);addEventListener('resize',pas);
setInterval(haal,5000);setInterval(()=>{if(t&&!x.klaar(t))x.U.tvp=(x.U.tvp||0)+1;if(t)teken()},12000);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(pas);
wakker();teken();haal();bel();
})();
