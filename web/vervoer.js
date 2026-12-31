// Vervoer naar uitwedstrijden: wie rijdt, hoeveel plekken, wie stapt bij wie in. Groen zodra iedereen mee kan
window.VervoerSchermen=x=>{
'use strict';
const{U,L,db,ok,doe,draw,esc,nm,av,ic,P,A,F,kant,TEAMS,go}=x;
L.vv=async()=>{const{data,error}=await db.from('vervoer').select('*');U.geenvv=!!error;if(error&&!/vervoer/.test(error.message))throw error;x.C.vv=data||[]};
const uit=m=>!U.geenvv&&x.C.vv&&m.score_home==null&&kant(m)&&!TEAMS.includes(m.home);
const rijen=m=>x.C.vv.filter(v=>v.match_id===m.id&&P(v.player_id)?.active),ikV=m=>x.C.vv.find(v=>v.match_id===m.id&&v.player_id===x.C.me.id);
const stand=m=>{const R=rijen(m),ja=x.C.players.filter(p=>p.active&&p.team===m.team&&x.pres(m.id,p.id)==='ja').map(p=>p.id),autos=R.filter(v=>v.soort==='rijdt'),zelf=R.filter(v=>v.soort==='zelf').map(v=>v.player_id),in_=R.filter(v=>v.soort==='mee'&&v.auto),zoek=ja.filter(i=>!autos.some(a=>a.player_id===i)&&!zelf.includes(i)&&!in_.some(v=>v.player_id===i)),nodig=ja.length-zelf.length,plek=autos.reduce((t,a)=>t+1+a.plekken,0),te=nodig-plek;
return{ja,autos,zelf,in_,zoek,nodig,plek,te,k:!autos.length&&nodig>0||!ja.length?'leeg':te>0?'kort':ja.length<4?'wacht':'ok'}};
const mv=(n,a,b)=>`${n} ${n===1?a:b}`;
const kop=s=>({leeg:'Nog geen vervoer',kort:`Nog ${mv(s.te,'plek','plekken')} nodig`,wacht:'Genoeg plek tot nu toe',ok:'Vervoer is geregeld'})[s.k];
const sub=s=>s.k==='leeg'?(s.ja.length?`${mv(s.ja.length,'speler gaat','spelers gaan')} mee, nog niemand rijdt`:'Nog niemand heeft zich aangemeld'):s.autos.length?`${mv(s.autos.length,'auto',"auto's")} met ${mv(s.plek,'plek','plekken')} voor ${mv(s.nodig,'speler','spelers')}`:'Iedereen gaat op eigen gelegenheid';
const vink='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
x.vervoerKort=m=>{if(!uit(m)||m.team!==x.C.me.team)return'';const s=stand(m);return`<button class="plek knop vvk ${s.k}" data-a="vvga" data-id="${m.id}">${s.k==='ok'?vink:ic('auto')}<span>${kop(s)}<small>${sub(s)}</small></span>${ic('gt')}</button>`};
x.vervoer=m=>{if(!uit(m))return'';const s=stand(m),mijn=m.team===x.C.me.team,ik=ikV(m),f=U.vv?.id===m.id?U.vv:null,keus=f?'rijdt':ik?.soort||'';
return`<h2 id="vervoer">Vervoer</h2><div class="vvs ${s.k}">${s.k==='ok'?vink:ic('auto')}<div><b>${kop(s)}</b><span>${sub(s)}</span></div></div>
${mijn?`<div class="seg" role="group" aria-label="Hoe ga jij?">${[['rijdt','Ik rijd'],['mee','Ik rijd mee'],['zelf','Eigen vervoer']].map(([v,t])=>`<button data-a="vvk" data-id="${m.id}" data-v="${v}" aria-pressed="${keus===v}">${t}</button>`).join('')}</div>`:''}
${f?`<form id="fvv" data-id="${m.id}" class="lp"><p style="margin:0 0 4px"><b>Hoeveel mensen kunnen met je mee?</b></p><p class="mut sm" style="margin:0 0 10px">Jijzelf niet meegeteld.</p><div class="vvn"><button type="button" data-a="vvn" data-v="-1" aria-label="Eén minder" ${f.n<=0?'disabled':''}>−</button><b aria-live="polite">${f.n}</b><button type="button" data-a="vvn" data-v="1" aria-label="Eén meer" ${f.n>=8?'disabled':''}>+</button></div><label for="vvt" style="margin-top:14px">Vertrek, mag later<input id="vvt" maxlength="60" autocomplete="off" placeholder="20:15 bij Café Boskai" value="${esc(f.t)}"></label><button class="btn">Opslaan</button>${ik?`<button type="button" class="btn alt" style="margin-top:10px" data-a="vvx">Annuleren</button>`:''}</form>`:''}
${s.autos.map(a=>{const w=s.in_.filter(v=>v.auto===a.player_id),vrij=a.plekken-w.length,mij=a.player_id===x.C.me.id,erin=ik?.soort==='mee'&&ik.auto===a.player_id;
return`<section class="vva"><div class="row">${av(P(a.player_id))}<div class="g"><b>${mij?'Jouw auto':`Auto van ${esc(nm(a.player_id))}`}</b><span class="mut sm">${a.vertrek?esc(a.vertrek):'Vertrek nog niet bekend'}</span></div><span class="vvp ${vrij?'':'vol'}">${vrij?`${vrij} vrij`:'Vol'}</span></div><ul><li>${esc(nm(a.player_id))}, rijdt</li>${w.map(v=>`<li>${esc(nm(v.player_id))}</li>`).join('')}${Array(Math.max(0,vrij)).fill('<li class="vrij">vrij</li>').join('')}</ul>${!mijn||f?'':mij?`<button class="btn alt" data-a="vvk" data-id="${m.id}" data-v="rijdt">Plekken of vertrek aanpassen</button>`:erin?`<button class="btn alt" data-a="vvin" data-id="${m.id}" data-v="">Uitstappen</button>`:vrij&&ik?.soort!=='rijdt'?`<button class="btn" data-a="vvin" data-id="${m.id}" data-v="${a.player_id}">Stap in</button>`:''}</section>`}).join('')}
${s.zoek.length&&s.autos.length?`<p class="vvz"><b>Nog geen auto gekozen</b>${s.zoek.map(i=>esc(nm(i))).join(', ')}</p>`:''}${s.zelf.length?`<p class="vvz"><b>Eigen vervoer</b>${s.zelf.map(i=>esc(nm(i))).join(', ')}</p>`:''}${mijn?`<button class="tekstknop" style="margin-top:10px" data-go="vervoer">Vervoer van alle uitwedstrijden</button>`:''}`};
// Alle uitwedstrijden die nog komen, met per wedstrijd hoe het vervoer ervoor staat
x.V.vervoer=()=>{const l=x.C.matches.filter(m=>m.team===x.C.me.team&&uit(m)&&m.d-0>Date.now()-864e5).sort((a,b)=>a.d-b.d);
return x.top_('Vervoer','Alle uitwedstrijden die nog komen','agenda')+x.wrap(l.length?`<div class="lijst">${l.map(m=>{const s=stand(m),ik=ikV(m),w=ik?.soort==='rijdt'?'Jij rijdt':ik?.soort==='zelf'?'Jij gaat zelf':ik?.auto?`Jij rijdt mee met ${esc(nm(ik.auto))}`:'';return`<button class="li" data-a="vvga" data-id="${m.id}"><span class="day"><b>${new Date(m.d).getDate()}</b>${x.dt(m.d,{month:'short'})}</span>${x.logo(m.home)}<span class="g"><b>${esc(m.home)}</b><span class="mut sm">${w||(s.k==='leeg'?'Nog niemand rijdt':sub(s))}</span></span><span class="vvl ${s.k}">${s.k==='ok'?`${vink}<span class="sr">Geregeld</span>`:s.k==='kort'?`Nog ${s.te}`:s.k==='wacht'?'Genoeg':'Open'}</span></button>`}).join('')}</div><p class="sm mut">Je kunt nu al aangeven dat je rijdt, ook voor latere wedstrijden. Je staat dan meteen als aanwezig genoteerd.</p>`:'<p class="mut">Er staan geen uitwedstrijden meer gepland.</p>')};
x.vervoerKnop=()=>!U.geenvv&&x.C.vv;
const zet=(m,k,n,v,a)=>ok(db.rpc('zet_vervoer',{m,k,n,v,a})).then(async()=>{await Promise.all([L.vv(),L.att()])});
const naar=()=>setTimeout(()=>document.getElementById('vervoer')?.scrollIntoView({block:'start'}),60);
Object.assign(A,{
vvga(e){go('wedstrijd-'+e.id);naar()},
vvk(e){const ik=x.C.vv.find(v=>v.match_id===e.id&&v.player_id===x.C.me.id);
if(e.v==='rijdt'){U.vv={id:e.id,n:ik?.soort==='rijdt'?ik.plekken:3,t:ik?.vertrek||''};return draw()}
if(ik?.soort===e.v){U.vv=null;if(e.v==='mee')return draw();return doe(async()=>{await zet(e.id,null,null,null,null);draw()},'Keuze gewist.')}
const leeg=ik?.soort==='rijdt'&&x.C.vv.some(v=>v.match_id===e.id&&v.auto===x.C.me.id);if(leeg&&U.vvz!==e.id+e.v){U.vvz=e.id+e.v;setTimeout(()=>{U.vvz=0},5000);return x.toast('Er rijden mensen met je mee. Tik nog een keer om je auto weg te halen.')}
U.vv=null;return doe(async()=>{await zet(e.id,e.v,null,null,null);draw()},e.v==='mee'?'Genoteerd. Kies hieronder een auto.':'Genoteerd: je gaat zelf.')},
vvn(e){const f=U.vv;if(!f)return;f.t=document.getElementById('vvt')?.value??f.t;f.n=Math.min(8,Math.max(0,f.n+ +e.v));draw()},
vvx(){U.vv=null;draw()},
vvin:e=>doe(async()=>{await zet(e.id,'mee',null,null,e.v||null);draw()},e.v?'Je rijdt mee.':'Uitgestapt. Kies een andere auto.')});
F.fvv=f=>{const n=U.vv?.n??3,t=document.getElementById('vvt').value;return doe(async()=>{await zet(f.id_||f.id,'rijdt',n,t,null);U.vv=null;draw(1);naar()},n?`Opgeslagen: er ${n===1?'kan 1 persoon':`kunnen ${n} mensen`} met je mee.`:'Opgeslagen: je rijdt zonder extra plekken.')};
};
