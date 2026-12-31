// Jij bent aan de beurt: groot scherm met Harrie, tot de speler bevestigt. Voor leden en voor gasten.
window.OproepScherm=x=>{
'use strict';
const{U,L,db,esc,go,toast,route}=x;
const ls=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
const klaar=new Set,wacht=new Set;let nu=null,sinds=0,bezig=false,geen=0,tril;
const el=document.createElement('div');el.id='roep';el.hidden=true;el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','roepk');document.body.append(el);
const buzz=()=>{if(!document.hidden)navigator.vibrate?.([500,150,500,150,800])};
const toon=o=>{if(o?.id===nu?.id)return;nu=o||null;clearInterval(tril);el.hidden=!o;document.getElementById('app').inert=!!o;if(!o){el.innerHTML='';return}
sinds=Date.now();const t=/^Tafel (\d+), (.*)\.$/s.exec(o.tekst),k=/^(.*?): jij speelt (tegen .*)\.$/s.exec(o.tekst);
el.innerHTML=`<img src="kurk.png" alt="Harrie van Café Boskai"><p class="ra">${o.naam?`Hé ${esc(o.naam)}!`:'Hé!'}</p><h1 id="roepk">Jij bent aan de beurt</h1>${t?`<p class="rt">Tafel ${t[1]}</p><p class="rn">${esc(t[2])}</p>`:k?`<p class="rt klein">${esc(k[2][0].toUpperCase()+k[2].slice(1))}</p><p class="rn">${esc(k[1])}</p>`:`<p class="rn">${esc(o.tekst)}</p>`}<button>Ik kom eraan!</button>`;
el.querySelector('button').focus({preventScroll:true});buzz();tril=setInterval(buzz,6000)};
const meld=async id=>{wacht.add(id);try{const{error}=await db.rpc('oproep_ok',{i:id});if(error)throw error;wacht.delete(id);return true}catch(e){return false}};
const kijk=x.oproep=async()=>{const[v,c]=route();if(bezig||document.hidden||v==='tv'||Date.now()<geen||!x.C.me&&!['gast','koning'].includes(v))return;bezig=true;
try{for(const id of[...wacht])await meld(id);const g=v==='gast',{data,error}=await db.rpc('oproep_mijn',{c:g?c:null,n:g?ls('boskai-gast-'+c)||null:null,s:ls('boskai-kt-sleutel')||null});
if(error){if(/oproep_mijn/.test(error.message))geen=Date.now()+6e5;return}
U.oproep_=true;toon((data||[]).find(o=>!klaar.has(o.id)))}catch(e){}finally{bezig=false}};
el.addEventListener('click',async e=>{if(!e.target.closest('button')||Date.now()-sinds<700||!nu)return; // een tik die al onderweg was telt niet
const o=nu;klaar.add(o.id);toon(null);navigator.vibrate?.(0);if(x.C.me||route()[0]!=='gast')go(o.hash);
const goed=await meld(o.id);x.komtNu?.();toast(goed?'Top, tot zo aan tafel!':'Geen verbinding. We geven het zo nog eens door.');
try{const r=await navigator.serviceWorker?.getRegistration();(await r?.getNotifications?.({tag:o.tag})||[]).forEach(n=>n.close())}catch(_){}kijk()});
// Meteen kijken als er iets verandert, en vaker zolang er gespeeld wordt
for(const k of['tn','kt'])if(L[k]){const oud=L[k];L[k]=async()=>{await oud();kijk()}}
const speelt=()=>['tn','gast','koning'].includes(route()[0])||(x.C.kts||[]).some(k=>k.open)||(x.C.tns||[]).some(t=>Date.now()-new Date(t.gemaakt)<864e5&&!x.klaar?.(t));
setInterval(()=>{if(nu||wacht.size||speelt())kijk()},8000);
document.addEventListener('visibilitychange',()=>setTimeout(kijk,150));window.addEventListener('focus',kijk);window.addEventListener('hashchange',()=>setTimeout(kijk,300));
try{navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.oproep)kijk()})}catch(e){}
setTimeout(kijk,900);
};
