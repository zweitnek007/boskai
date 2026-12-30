// Toernooimotor: rekent alles uit op basis van de loting (deelnemers en rondes) en de ingevoerde uitslagen.
// Een kant is een lijst met nummers van deelnemers; een lege lijst betekent vrije ronde, null betekent nog niet bekend.
(root=>{
'use strict';
const VRIJ=[],vast=z=>()=>({z,t:0}),leeg=vast(VRIJ);
const kans=n=>{const c=root.crypto;if(!c?.getRandomValues)return Math.floor(Math.random()*n);const g=2**32-2**32%n,b=new Uint32Array(1);do c.getRandomValues(b);while(b[0]>=g);return b[0]%n};
const hussel=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=kans(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
const macht=n=>{let s=1;while(s<n)s*=2;return s};
// Plaatsing in het schema: nummer 1 en 2 komen elkaar pas in de finale tegen
const plek=s=>{let l=[0];while(l.length<s){const n=l.length*2;l=l.flatMap(x=>[x,n-1-x])}return l};
const ronde=n=>n===2?'Finale':n===4?'Halve finale':n===8?'Kwartfinale':n===16?'Achtste finale':'Laatste '+n;

function bouw(o,n,rondes,R){
 const M=[],K={},sec=[];
 const nieuw=(k,sa,sb,x)=>{const m={k,sa,sb,...x};M.push(m);K[k]=m;return m};
 const val=m=>{if(m.v)return m;m.v=1;const a=m.sa(),b=m.sb();m.A=a?.z??null;m.B=b?.z??null;m.klaar=m.auto=m.weg=false;m.w=m.l=null;
  if(a&&b){m.vanaf=Math.max(a.t,b.t);if(!a.z.length||!b.z.length){m.auto=m.klaar=true;m.t=m.vanaf;m.w=a.z.length?a.z:b.z;m.l=VRIJ}
   else{const r=R[m.k];if(r?.s){if(m.ko?r.s!=='x':r.s==='x'){m.klaar=m.weg=true;m.t=r.t;if(m.ko){m.w=r.s==='a'?a.z:b.z;m.l=r.s==='a'?b.z:a.z}}} // verwijderd: telt niet mee, in de knock-out gaat één kant door
    else if(r&&(r.a!==r.b||m.gelijk)){m.a=r.a;m.b=r.b;m.t=r.t;m.klaar=true;if(r.a>r.b){m.w=a.z;m.l=b.z}else if(r.b>r.a){m.w=b.z;m.l=a.z}}}}
  return m};
 const win=m=>()=>{val(m);return m.klaar?{z:m.w,t:m.t}:null},ver=m=>()=>{val(m);return m.klaar?{z:m.l,t:m.t}:null};
 const zaai=s=>{const S=macht(s.length);return plek(S).map(i=>s[i]||leeg)};
 const ko=(slots,p,og,naam=ronde)=>{let l=slots,r=0;const kol=[];while(l.length>1){const N=l.length,ms=[];for(let i=0;i<N/2;i++)ms.push(nieuw(`${p}${r+1}-${i}`,l[2*i],l[2*i+1],{o:og+r*2,naam:naam(N),ko:true}));kol.push({t:naam(N),m:ms});l=ms.map(win);r++}return{kol,w:l[0]}};
 const derde=(kol,p,og,t='Derde plaats')=>{const h=kol[kol.length-2];if(!h||!o.derde)return null;const m=nieuw(p+'3',ver(h.m[0]),ver(h.m[1]),{o:og,naam:t,ko:true});kol.push({t,m:[m],los:true});return m};
 let rang=()=>[];
 const eind=(s,p,og,titel,dub)=>{ // afvalronde met deelnemers s (nummer 1 eerst); geeft de rangschikking terug
  if(s.length<2)return()=>s.length?[s[0]]:[];
  if(dub){const S=macht(s.length),W=ko(zaai(s),p+'W',og,N=>N===2?'Finale winnaars':ronde(N)),kol=[];let vorig=[];let nr=0;
   const lr=ps=>{const naam='Verliezers '+(++nr),ms=ps.map(([a,b],i)=>nieuw(`${p}L${nr}-${i}`,a,b,{o:og+nr*2-(nr>1?1:0),naam,ko:true}));kol.push({t:naam,m:ms});return ms.map(win)};
   const L1=W.kol[0].m;if(S>2){vorig=lr(Array.from({length:S/4},(_,i)=>[ver(L1[2*i]),ver(L1[2*i+1])]));
    for(let r=1;r<W.kol.length;r++){let v=W.kol[r].m.map(ver);const c=v.length;if(r%2)v=v.reverse();else v=[...v.slice(c/2),...v.slice(0,c/2)];vorig=lr(vorig.map((x,i)=>[x,v[i]]));if(c>1)vorig=lr(Array.from({length:c/2},(_,i)=>[vorig[2*i],vorig[2*i+1]]))}
    kol[kol.length-1].t='Finale verliezers';kol[kol.length-1].m[0].naam='Finale verliezers'}
   const lk=S>2?vorig[0]:ver(L1[0]),g=nieuw(p+'GF',W.w,lk,{o:og+90,naam:'Grote finale',ko:true}),fk=[{t:'Grote finale',m:[g]}];let top=g;
   if(o.herk){const nodig=()=>{val(g);return g.klaar?!g.auto&&g.w===g.B:null};const s2=(k)=>()=>{const x=nodig();return x===null?null:{z:x?g[k]:VRIJ,t:g.t}};const g2=nieuw(p+'GF2',s2('A'),s2('B'),{o:og+91,naam:'Beslissende finale',ko:true});fk.push({t:'Beslissende finale',m:[g2],alsnodig:true});top={w:()=>{const x=nodig();return x===null?null:x?win(g2)():win(g)()},l:()=>{const x=nodig();return x===null?null:x?ver(g2)():ver(g)()}}}
   else top={w:win(g),l:ver(g)};
   sec.push({t:titel?titel+', winnaars':'Winnaarsronde',kol:W.kol});if(kol.length)sec.push({t:'Verliezersronde',kol});sec.push({t:'Finale',kol:fk});
   return()=>[top.w,top.l,...(kol.length?[ver(kol[kol.length-1].m[0])]:[]),...(kol.length>1?[ver(kol[kol.length-2].m[0])]:[])]}
  const b=ko(zaai(s),p,og),d=derde(b.kol,p,og+b.kol.length*2-3);sec.push({t:titel||'Schema',kol:b.kol});
  const f=b.kol.filter(x=>!x.los).pop().m[0];return()=>[b.w,ver(f),...(d?[win(d),ver(d)]:[])]};
 const tel=(ids,ms,per)=>{const T=new Map(ids.map(i=>[i,{i,g:0,w:0,l:0,v:0,voor:0,tegen:0,p:0,teg:[]}]));
  ms.forEach(m=>{val(m);if(!m.klaar||m.weg)return;if(m.auto){if(m.w.length&&!per)m.w.forEach(i=>{const r=T.get(i);if(r){r.g++;r.w++;r.p+=2;r.vrij=true}});return}
   [[m.A,m.B,m.a,m.b],[m.B,m.A,m.b,m.a]].forEach(([z,x,a,b])=>z.forEach(i=>{const r=T.get(i);if(!r)return;r.g++;r.voor+=a;r.tegen+=b;r.teg.push(...x);if(a>b){r.w++;r.p+=2}else if(a===b){r.l++;r.p++}else r.v++}))});
  const l=[...T.values()];l.forEach(r=>{r.ds=r.voor-r.tegen;r.pc=r.g?r.p/(2*r.g):0;r.bh=r.teg.reduce((s,i)=>s+(T.get(i)?.p||0),0)});return l};
 const rijen=(l,ms,s)=>{const on=(a,b)=>{const m=ms.find(m=>m.klaar&&!m.auto&&(m.A[0]===a.i&&m.B[0]===b.i||m.A[0]===b.i&&m.B[0]===a.i));return m&&m.w?(m.w[0]===a.i?-1:1):0};
  return l.sort((a,b)=>s==='pc'?b.pc-a.pc||b.ds-a.ds||b.voor-a.voor||a.i-b.i:b.p-a.p||(s==='bh'?b.bh-a.bh:0)||b.ds-a.ds||b.voor-a.voor||on(a,b)||a.i-b.i)};
 const alle=Array.from({length:n},(_,i)=>i),ALLE=alle.map(i=>vast([i]));
 const af=ms=>{let t=0;for(const m of ms){val(m);if(!m.klaar)return null;t=Math.max(t,m.t)}return t};
 const stand=[];let extra={};

 if(o.v==='ko')rang=eind(ALLE,'W',1,'',false);
 if(o.v==='dko')rang=eind(ALLE,'',1,'',true);
 if(o.v==='troost'){const S=macht(n),b=ko(zaai(ALLE),'W',1),d=derde(b.kol,'W',b.kol.length*2-2);sec.push({t:'Hoofdschema',kol:b.kol});const f=b.kol.filter(x=>!x.los).pop().m[0];
  rang=()=>[b.w,ver(f),...(d?[win(d),ver(d)]:[])];
  if(S>2){const E=b.kol[0].m,T=b.kol[1].m; // wie vrij was in ronde 1 en daarna meteen verliest, krijgt ook zijn tweede kans
   const sl=E.map((m,i)=>()=>{val(m);if(!m.klaar)return null;if(!m.auto)return{z:m.l,t:m.t};const w=T[i>>1];val(w);return!w.klaar?null:{z:w.l===m.w?m.w:VRIJ,t:w.t}});
   const B=ko(sl,'B',2,N=>N===2?'Troostfinale':N===sl.length?'Troostronde 1':'Troost '+ronde(N).toLowerCase());sec.push({t:'Tweede kans',kol:B.kol});extra.troost=B.w}}
 if(o.v==='plaats'){const S=macht(n),eindp=[];
  const deel=(l,lo,og)=>{const N=l.length;if(N===1){eindp[lo]=l[0];return}
   const kol=[];let cur=l,q=0;const los=[];while(cur.length>1){const c=cur.length,naam=lo===0?ronde(c):c===2?`Plaats ${lo+1} en ${lo+2}`:`Plaats ${lo+1} t/m ${lo+c}`;const ms=[];for(let i=0;i<c/2;i++)ms.push(nieuw(`P${lo}_${c}-${i}`,cur[2*i],cur[2*i+1],{o:og+q*2,naam:lo===2&&c===2?'Derde plaats':naam,ko:true}));kol.push({t:ms[0].naam,m:ms});los.push([ms.map(ver),lo+c/2,og+q*2+2]);cur=ms.map(win);q++}
   eindp[lo]=cur[0];sec.push({t:lo===0?'Hoofdschema':lo===2&&N===2?'Derde plaats':`Om plaats ${lo+1} t/m ${lo+N}`,kol});los.reverse().forEach(x=>deel(...x))};
  deel(zaai(ALLE),0,1);rang=()=>eindp;extra.S=S}
 if(o.v==='poule'){const G=Math.max(1,Math.min(o.G||1,Math.floor(n/2))),P=Array.from({length:G},()=>[]);alle.forEach(i=>{const r=Math.floor(i/G),c=i%G;P[r%2?G-1-c:c].push(i)});
  const src=(g,p)=>()=>{const x=stand[g];return x.af===null?null:{z:x.l[p]?[x.l[p].i]:VRIJ,t:x.af}};
  P.forEach((ids,g)=>{const ms=[],l=ids.length%2?[...ids,-1]:[...ids],N=l.length,nm=G>1?'Poule '+'ABCDEFGHIJKLMNOP'[g]:'Iedereen tegen iedereen';
   for(let x=0;x<(o.dubbel?2:1);x++){let c=[...l];for(let r=0;r<N-1;r++){for(let i=0;i<N/2;i++){let a=c[i],b=c[N-1-i];if(a<0||b<0)continue;if((r+(i?0:r)+x)%2)[a,b]=[b,a];ms.push(nieuw(`G${g}-${x*(N-1)+r+1}-${i}`,vast([a]),vast([b]),{o:x*(N-1)+r+1+i/100,naam:nm,sub:'Ronde '+(x*(N-1)+r+1),gelijk:!!o.gelijk}))}c=[c[0],c[N-1],...c.slice(1,N-1)]}}
   ms.sort((a,b)=>a.o-b.o);const s={t:nm,ms,l:rijen(tel(ids,ms),ms,'p'),af:af(ms),door:0};stand.push(s)});
  const kl=Math.min(...P.map(x=>x.length)),gr=Math.max(...P.map(x=>x.length)),Q=Math.min(o.Q||0,gr);
  const tier=(van,tot)=>{let uit=[];for(let p=van;p<tot;p++){const g=[...Array(G).keys()].filter(i=>P[i].length>p);let best=null,bk=1e9;
    const opt=g.flatMap((_,r)=>{const a=[...g.slice(r),...g.slice(0,r)];return[a,[...a].reverse()]});for(const a of opt){const l=[...uit,...a.map(i=>[i,p])],S=macht(l.length),q=plek(S);let k=0;for(let i=0;i<S;i+=2){const x=l[q[i]],y=l[q[i+1]];if(x&&y&&x[0]===y[0])k++}if(k<bk){bk=k;best=a}}
    if(best)uit.push(...best.map(i=>[i,p]))}return uit.map(([g,p])=>src(g,p))};
  if(Q>0&&(G>1||Q>1)){stand.forEach(s=>s.door=Q);const A=tier(0,Q);rang=eind(A,'W',1001,o.B?'A-finale':'Eindronde',o.eind==='dko');
   if(o.B&&gr>Q){const B=tier(Q,gr);if(B.length>1){const b=ko(zaai(B),'B',1002,N=>'B, '+ronde(N).toLowerCase());sec.push({t:'B-finale',kol:b.kol});extra.B=b.w}}}
  else if(G===1)rang=()=>stand[0].af===null?[]:stand[0].l.map(r=>vast([r.i]));extra.kl=kl}
 if(['swiss','mdyp','lms'].includes(o.v)){const ms=[];let t0=0;const per=o.v!=='swiss';
  rondes.forEach((r,q)=>{const rm=r.map(([a,b],i)=>{const tt=t0;return nieuw(`R${q+1}-${i}`,()=>({z:a,t:tt}),()=>({z:b,t:tt}),{o:q+1,naam:'Ronde '+(q+1),rn:q+1,gelijk:!!o.gelijk&&o.v!=='lms'})});ms.push(...rm);const t=af(rm);t0=t===null?t0:t});
  const l=tel(alle,ms,per),open=ms.some(m=>!m.klaar);let S;
  if(o.v==='lms'){l.forEach(r=>{r.lev=Math.max(0,(o.levens||3)-r.v);r.uit=0;if(!r.lev){let c=0;for(const m of ms){if(m.klaar&&m.l?.includes(r.i)&&++c===(o.levens||3)){r.uit=m.rn;break}}}});l.sort((a,b)=>b.lev-a.lev||b.uit-a.uit||b.pc-a.pc||b.ds-a.ds||a.i-b.i);const lv=l.filter(r=>r.lev);S={t:'Levens',ms,l,af:lv.length<=1&&!open?af(ms):null,lms:true,door:0};stand.push(S);rang=()=>S.af===null?[]:l.map(r=>vast([r.i]))}
  else{rijen(l,ms,o.v==='swiss'?'bh':'pc');const vol=rondes.length>=(o.rondes||1)&&!open;S={t:'Tussenstand',ms,l,af:vol?af(ms):null,pc:per,bh:!per,door:0};stand.push(S);const T=Math.min(o.top||0,n);
   const src=p=>()=>S.af===null?null:{z:l[p]?[l[p].i]:VRIJ,t:S.af};
   if(per&&T>=4){const h=Math.floor(T/2);S.door=2*h;rang=eind(Array.from({length:h},(_,i)=>()=>S.af===null?null:{z:[l[i].i,l[2*h-1-i].i],t:S.af}),'W',1001,'Finale',false)}
   else if(!per&&T>1){S.door=T;rang=eind(Array.from({length:T},(_,i)=>src(i)),'W',1001,'Eindronde',o.eind==='dko')}
   else rang=()=>S.af===null?[]:l.map(r=>vast([r.i]))}
  extra.ms=ms}
 M.forEach(val);
 const echt=M.filter(m=>!m.auto),wacht=['swiss','mdyp'].includes(o.v)?rondes.length<(o.rondes||1):o.v==='lms'?stand[0].l.filter(r=>r.lev).length>1:false;
 const klaar=echt.length>0&&echt.every(m=>m.klaar)&&!wacht;
 const pl=rang().map(f=>f()).map(x=>x?.z).filter((z,i)=>i<2||z);const plaats=klaar?pl.filter(z=>z&&z.length):[];
 const bij={};if(klaar){const t=extra.troost?.()?.z,b=extra.B?.()?.z;if(t?.length)bij.troost=t;if(b?.length)bij.B=b}
 const speel=M.filter(m=>!m.auto&&m.A&&m.B&&!m.klaar).sort((a,b)=>a.o-b.o||a.vanaf-b.vanaf);
 return{M,K,sec,stand,klaar,plaats,bij,speel,echt,nieuweRonde:wacht&&extra.ms.every(m=>m.klaar),tafels:tafels(o,echt)};
}
// Wie staat waar: speel de avond na in volgorde van de uitslagen. Een vrije tafel krijgt de eerstvolgende partij waarvan niemand al speelt.
function tafels(o,ms){const T=Array(Math.max(1,o.tafels||1)).fill(null),bek=ms.filter(m=>m.A&&m.B).sort((a,b)=>a.o-b.o||a.vanaf-b.vanaf),af=new Set;
 const vul=nu=>{for(let t=0;t<T.length;t++){if(T[t])continue;const bz=new Set(T.filter(Boolean).flatMap(m=>[...m.A,...m.B]));const m=bek.find(m=>!af.has(m)&&!T.includes(m)&&m.vanaf<=nu&&![...m.A,...m.B].some(i=>bz.has(i)));if(!m)return;T[t]=m}};
 vul(0);for(const m of bek.filter(m=>m.klaar).sort((a,b)=>a.t-b.t||(a.k<b.k?-1:1))){af.add(m);const i=T.indexOf(m);if(i>=0)T[i]=null;vul(m.t)}
 return T}
// Volgende ronde voor Zwitsers, Monster DYP en Last man standing
function loting(o,n,rondes,R){const b=bouw(o,n,rondes,R);if(rondes.length&&!b.nieuweRonde)return null;const l=b.stand[0].l,q=rondes.length;
 if(o.v==='swiss'){if(q>=(o.rondes||1))return null;const had=new Set(rondes.flat().flatMap(([a,c])=>c.length?[a[0]+'-'+c[0],c[0]+'-'+a[0]]:[])),vrij=new Set(rondes.flat().filter(x=>!x[1].length).map(x=>x[0][0]));let r=l.map(x=>x.i),uit=[];
  if(!q){r=[...Array(n).keys()];if(n%2){uit.push([[r.pop()],[]])}const h=r.length/2;return[...r.slice(0,h).map((a,i)=>[[a],[r[h+i]]]),...uit]}
  if(n%2){const i=[...r].reverse().find(i=>!vrij.has(i))??r[r.length-1];r=r.filter(x=>x!==i);uit.push([[i],[]])}
  let stap=0;const zoek=(l,streng)=>{if(!l.length)return[];if(++stap>20000)return null;const[a,...rest]=l;for(let i=0;i<rest.length;i++){if(streng&&had.has(a+'-'+rest[i]))continue;const v=zoek(rest.filter((_,j)=>j!==i),streng);if(v)return[[[a],[rest[i]]],...v]}return null};
  let p=zoek(r,true);if(!p){stap=0;p=zoek(r,false)}return[...p,...uit]}
 if(o.v==='mdyp'&&q>=(o.rondes||1))return null;
 const mee=o.v==='lms'?l.filter(x=>x.lev).map(x=>x.i):[...Array(n).keys()];if(mee.length<2)return null;
 const sp={},pa={},te={};const tel=(m,a,b)=>{const k=a<b?a+'-'+b:b+'-'+a;m[k]=(m[k]||0)+1},zie=(m,a,b)=>m[a<b?a+'-'+b:b+'-'+a]||0;
 rondes.forEach((r,ri)=>r.forEach(([a,c])=>{[...a,...c].forEach(i=>{sp[i]=(sp[i]||0)+1});if(a[1]!==undefined)tel(pa,a[0],a[1]);if(c[1]!==undefined)tel(pa,c[0],c[1]);a.forEach(x=>c.forEach(y=>tel(te,x,y)))}));
 const per=mee.length>=4?4:2,aantal=Math.floor(mee.length/per)*per;const doen=hussel(mee).sort((a,b)=>(sp[a]||0)-(sp[b]||0)).slice(0,aantal);
 if(per===2)return[[[doen[0]],[doen[1]]]];
 let best=null,bk=Infinity;for(let x=0;x<400&&bk>0;x++){const h=hussel(doen),r=[];let k=0;for(let i=0;i<h.length;i+=4){const[a,c,d,e]=h.slice(i,i+4);r.push([[a,c],[d,e]]);k+=20*(zie(pa,a,c)**2+zie(pa,d,e)**2)+zie(te,a,d)**2+zie(te,a,e)**2+zie(te,c,d)**2+zie(te,c,e)**2}if(k<bk){bk=k;best=r}}return best}
// Deelnemers indelen: s = [{i|g, s: sterkte}]; geeft de deelnemers in volgorde van plaatsing
function koppels(o,s){const st=x=>x.s??.45;let E;
 if(['mdyp','lms'].includes(o.v)||o.team==='enkel')E=s.map(x=>[x]);
 else if(o.team==='duo'){E=[];for(let i=0;i+1<s.length;i+=2)E.push([s[i],s[i+1]])}
 else if(o.koppel==='eerlijk'){const l=hussel(s).sort((a,b)=>st(b)-st(a)),h=l.length/2,z=hussel(l.slice(h));E=l.slice(0,h).map((x,i)=>[x,z[i]])}
 else{const l=hussel(s);E=[];for(let i=0;i+1<l.length;i+=2)E.push([l[i],l[i+1]])}
 E=hussel(E);if(o.zaai==='sterk')E.sort((a,b)=>b.reduce((t,x)=>t+st(x),0)/b.length-a.reduce((t,x)=>t+st(x),0)/a.length);
 return E}
const teams=(o,s)=>['mdyp','lms'].includes(o.v)||o.team==='enkel'?s:Math.floor(s/2);
const geldig=(o,m,a,b)=>{if(![a,b].every(x=>Number.isInteger(x)&&x>=0&&x<=99))return false;const f=m.ko,sets=f?o.setsF:o.sets;if(sets>1){const d=(sets+1)/2;return Math.max(a,b)===d&&a!==b}if(o.spel==='tijd')return a!==b||!!m.gelijk;const d=f?o.doelF||o.doel:o.doel;return a===d&&b<d||b===d&&a<d||!!m.gelijk&&d>1&&a===d-1&&b===d-1};
const doel=(o,m)=>{const s=m.ko?o.setsF:o.sets;return s>1?(s+1)/2:m.ko?o.doelF||o.doel:o.doel};
// Wat verandert er mee als deze uitslag verandert of verdwijnt? nw = {a,b,s} of null. Latere partijen met andere teams vervallen.
function gevolg(o,n,rondes,R,k,nw){const v=bouw(o,n,rondes,R),R2={...R},weg=[],zo=m=>JSON.stringify([m?.A,m?.B]),rn=v.K[k]?.rn;let r=rondes;
 if(nw)R2[k]={...nw,t:R[k]?.t??1e9};else delete R2[k];
 if(o.v==='lms'&&rn&&rn<rondes.length){r=rondes.slice(0,rn);for(const q of Object.keys(R2))if(+q.match(/^R(\d+)-/)?.[1]>rn){delete R2[q];weg.push(q)}}
 for(;;){const w=bouw(o,n,r,R2),fout=Object.keys(R2).filter(q=>q!==k&&(!w.K[q]?.klaar||w.K[q].auto||zo(v.K[q])!==zo(w.K[q])));if(!fout.length)return{R:R2,rondes:r,weg};fout.forEach(q=>{delete R2[q];weg.push(q)})}}
// Hoe lang duurt het? Speel het hele toernooi een keer na met willekeurige uitslagen
function schat(o,n){const R={},r=[];let t=1,p=0,sl=0;if(n<2)return null;for(let x=0;x<3000;x++){let b=bouw(o,n,r,R);if(b.klaar)return{partijen:b.echt.length,min:Math.round(sl*(o.min||10)/5)*5};if(b.nieuweRonde){const l=loting(o,n,r,R);if(!l)return null;r.push(l);continue}
  const nu=b.tafels.filter(Boolean);if(!nu.length)return null;sl++;nu.forEach(m=>{const w=kans(2);R[m.k]={a:w?2:1,b:w?1:2,t:t++};p++})}return null}
root.Motor={bouw,loting,koppels,teams,geldig,doel,gevolg,schat,hussel,kans};
})(typeof window!=='undefined'?window:globalThis);
