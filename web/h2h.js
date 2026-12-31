// Onderling: hoe deden we het eerder tegen deze tegenstander, thuis, uit en in totaal, en wie scoort er tegen hen
window.OnderlingSchermen=x=>{
'use strict';
const{U,V,esc,nm,av,top_,wrap,dt,kant,pt,pm,M,P}=x,N=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:1});
const tgn=m=>kant(m)?m.home:m.away;
const duels=x.duels=(team,opp)=>{const h=(window.HISTORIE||[]).filter(r=>r[0]===team&&r[4]===opp).map(r=>({d:new Date(r[1]+'T21:00'),comp:r[2],uit:r[3]==='U',g:[r[5],r[6]],p:[r[7],r[8]]}));
x.C.matches.forEach(m=>{if(m.team===team&&m.score_home!=null&&tgn(m)===opp){const k=kant(m),a=[m.score_home,m.score_away],b=[m.goals_home,m.goals_away];h.push({id:m.id,d:m.d,comp:m.comp.split(',')[0],uit:!!k,p:[a[k],a[1-k]],g:b[0]==null?null:[b[k],b[1-k]]})}});
return h.map(q=>({...q,u:q.p[0]>q.p[1]?'W':q.p[0]<q.p[1]?'V':'G',regl:!!q.g&&Math.min(...q.g)===0&&Math.max(...q.g)===64})).sort((a,b)=>b.d-a.d)};
const tel=l=>{const n=k=>l.filter(q=>q.u===k).length,s=l.filter(q=>q.g&&!q.regl);return{n:l.length,W:n('W'),G:n('G'),V:n('V'),p:[0,1].map(i=>l.reduce((t,q)=>t+q.p[i],0)),g:s.length?[0,1].map(i=>s.reduce((t,q)=>t+q.g[i],0)/s.length):null}};
const balk=t=>`<div class="h2b" aria-hidden="true">${['W','G','V'].map(k=>t[k]?`<i class="${k}" style="flex:${t[k]}">${t[k]}</i>`:'').join('')}</div>`;
const zin=t=>`${t.W} gewonnen, ${t.G} gelijk, ${t.V} verloren`;
const tabel=l=>{const r=[['Thuis',l.filter(q=>!q.uit)],['Uit',l.filter(q=>q.uit)],['Totaal',l]].map(([n,q])=>[n,tel(q)]);
return`<div class="lijst"><table class="h2t"><thead><tr><th><span class="sr">Waar</span></th><th>Duels</th><th>W</th><th>G</th><th>V</th><th>Partijen</th></tr></thead><tbody>${r.map(([n,t])=>`<tr class="${n==='Totaal'?'us':''}"><td>${n}</td><td>${t.n}</td><td>${t.W}</td><td>${t.G}</td><td>${t.V}</td><td>${t.p[0]} – ${t.p[1]}</td></tr>`).join('')}</tbody></table></div>`};
const sz=d=>{const y=d.getFullYear()-(d.getMonth()<7);return`${y}-${y+1}`};
// Onder een komende wedstrijd
x.onderling=m=>{const o=tgn(m),l=duels(m.team,o),t=tel(l);return`<h2>Onderling</h2>${l.length?`${balk(t)}<p class="sm mut" style="margin:6px 0 12px">${zin(t)} tegen ${esc(o)}</p>${tabel(l)}`:`<p class="mut">Sinds september 2022 speelde ${esc(m.team)} niet eerder tegen ${esc(o)}.</p>`}<button class="btn alt" data-go="onderling-${m.id}">${l.length?'Alle duels, spelers en koppels':'Cijfers van spelers en koppels'}</button>`};
// Eén regel op Home
x.onderlingKort=m=>{const l=duels(m.team,tgn(m));return l.length?`<button class="plek knop h2k" data-go="onderling-${m.id}"><span>Onderling<small>${zin(tel(l))}</small></span>${x.ic('gt')}</button>`:''};
// Alle partijen van een team met spelers, uit de wedstrijden in de app
const partijen=f=>x.C.matches.filter(m=>m.games&&m.lineup&&f(m)).flatMap(m=>{const k=kant(m);return m.lineup.map((c,i)=>({m,duo:c.filter(Boolean),in:(m.subs?.[i]||[]).map(w=>w.in).filter(Boolean),u:'VGW'[pt(m.games[i][k],m.games[i][1-k])],s:m.games[i][k]-m.games[i][1-k]}))});
const bij=(R,k,q,o)=>{const r=R[k]??={k,W:0,G:0,V:0,s:0,W1:0,G1:0,V1:0,s1:0};r[q.u]++;r.s+=q.s;if(o){r[q.u+'1']++;r.s1+=q.s}};
const wgv=(a,b,c)=>a+b+c?`${a}-${b}-${c}`:'–';
const spelers=(team,opp,duo)=>{const R={};partijen(m=>m.team===team).forEach(q=>{const o=tgn(q.m)===opp;if(duo){if(q.duo.length===2)bij(R,[...q.duo].sort().join('+'),q,o)}else new Set([...q.duo,...q.in]).forEach(id=>bij(R,id,q,o))});
const pc=r=>(2*r.W+r.G)/(2*(r.W+r.G+r.V)),l=Object.values(R).filter(r=>r.k.split('+').every(id=>P(id)?.active)).sort((a,b)=>(b.W1+b.G1+b.V1>0)-(a.W1+a.G1+a.V1>0)||b.s1-a.s1||pc(b)-pc(a)||b.s-a.s);
if(!l.length)return'<p class="mut">Er staan nog geen partijen met spelers in de app.</p>';
return`<div class="lijst"><table class="h2t sp"><thead><tr><th>${duo?'Koppel':'Speler'}</th><th colspan="2">Tegen hen</th><th colspan="2">Dit seizoen</th></tr></thead><tbody>${l.map(r=>{const n=r.W1+r.G1+r.V1;return`<tr><td>${duo?`<span>${r.k.split('+').map(id=>esc(nm(id))).join(' en ')}</span>`:`<button data-go="speler-${r.k}">${esc(nm(r.k))}</button>`}</td><td>${wgv(r.W1,r.G1,r.V1)}</td><td class="${n?r.s1>0?'plus':r.s1<0?'min':'':''}">${n?pm(r.s1):''}</td><td>${wgv(r.W,r.G,r.V)}</td><td class="${r.s>0?'plus':r.s<0?'min':''}">${pm(r.s)}</td></tr>`}).join('')}</tbody></table></div><p class="sm mut">Gewonnen-gelijk-verloren, met het doelsaldo erachter. Spelers en koppels tellen vanaf seizoen 2026-2027.</p>`};
V.onderling=id=>{const m=M(id);if(!m)return V.agenda();const o=tgn(m),l=duels(m.team,o),t=tel(l),n=U.hh===id?l.length:6,W=l.filter(q=>q.u==='W'&&!q.regl).sort((a,b)=>b.p[0]-a.p[0]||(b.g?.[0]-b.g?.[1])-(a.g?.[0]-a.g?.[1]))[0],kv=(a,b)=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`;
return top_('Onderling',`${esc(m.team)} tegen ${esc(o)}`,'wedstrijd-'+id)+wrap(`<div class="h2l">${x.logo(m.team)}<b>${t.W}<small>gewonnen</small></b><b>${t.G}<small>gelijk</small></b><b>${t.V}<small>verloren</small></b>${x.logo(o)}</div>${l.length?`${balk(t)}<h2>Thuis, uit en totaal</h2>${tabel(l)}<div class="lijst">${kv('Gemiddelde uitslag',`${N(t.p[0]/t.n)} – ${N(t.p[1]/t.n)}`)}${t.g?kv('Goals per avond',`${N(t.g[0])} – ${N(t.g[1])}`):''}${W?kv('Beste uitslag',`${W.p[0]} – ${W.p[1]}, ${W.uit?'uit':'thuis'}, ${dt(W.d,{month:'short',year:'numeric'})}`):''}</div>
<h2>Alle duels</h2><div class="lijst">${l.slice(0,n).map(q=>{const b=`<span class="g"><b>${dt(q.d,{day:'numeric',month:'long',year:'numeric'})}</b><span class="mut sm">${q.uit?'uit':'thuis'}, ${esc(q.comp)}${q.regl?', reglementair':q.g?`, goals ${q.g[0]} – ${q.g[1]}`:''}</span></span><span class="ut ${q.u}" aria-label="${{W:'Gewonnen',V:'Verloren',G:'Gelijk'}[q.u]} met ${q.p[0]} tegen ${q.p[1]}">${q.p[0]} – ${q.p[1]}</span>`;return q.id?`<button class="li" data-go="wedstrijd-${q.id}">${b}</button>`:`<div class="li">${b}</div>`}).join('')}</div>${n<l.length?`<button class="btn alt" data-a="hh" data-id="${id}">Toon alle ${l.length} duels</button>`:''}`:`<p class="mut">Sinds september 2022 speelden deze teams niet eerder tegen elkaar.</p>`}
<h2>Spelers en koppels</h2><div class="seg" role="group" aria-label="Spelers of koppels">${[['','Spelers'],['1','Koppels']].map(([v,s])=>`<button data-a="hd" data-v="${v}" aria-pressed="${(U.hd||'')===v}">${s}</button>`).join('')}</div>${spelers(m.team,o,U.hd)}
<p class="sm mut">De eigen uitslag staat steeds vooraan. Uitslagen vanaf seizoen 2022-2023, van tafelvoetbal.nl. De beker van 2022-2023 ontbreekt.${l.some(q=>q.regl)?' Een reglementaire uitslag telt niet mee bij de goals.':''}</p>`)};
Object.assign(x.A,{hh(e){U.hh=e.id;x.draw(1)},hd(e){U.hd=e.v;x.draw(1)}});
// Op de spelerspagina: tegen welke teams ging het goed?
x.tegenWie=id=>{const R={};partijen(()=>true).forEach(q=>{if(q.duo.includes(id)||q.in.includes(id))bij(R,tgn(q.m),q)});const l=Object.values(R).sort((a,b)=>b.s-a.s);
return l.length?`<h2>Tegen wie</h2><div class="lijst">${l.map(r=>`<div class="mw_">${x.logo(r.k)}<b class="g">${esc(r.k)}</b><span class="mut sm">${wgv(r.W,r.G,r.V)}</span><b class="${r.s>0?'plus':r.s<0?'min':''}">${pm(r.s)}</b></div>`).join('')}</div><p class="sm mut">Gewonnen-gelijk-verloren, met het doelsaldo erachter.</p>`:''};
};
