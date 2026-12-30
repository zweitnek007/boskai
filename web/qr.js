// Kleine QR-maker: tekst tot 106 tekens, versie 4 of 5, foutcorrectie L. Geeft een lijst rijen met 0 en 1.
window.QR=tekst=>{
const D=[...new TextEncoder().encode(tekst)],V=D.length<=78?4:5,N=17+4*V,dn=V===4?80:108,en=V===4?20:26;if(D.length>106)return null;
const ex=[],lg=[];let v=1;for(let i=0;i<255;i++){ex[i]=v;lg[v]=i;v<<=1;if(v>255)v^=285}const mul=(a,b)=>a&&b?ex[(lg[a]+lg[b])%255]:0;
const bit=[];const zet=(w,n)=>{for(let i=n-1;i>=0;i--)bit.push(w>>i&1)};zet(4,4);zet(D.length,8);D.forEach(b=>zet(b,8));zet(0,Math.min(4,dn*8-bit.length));while(bit.length%8)bit.push(0);
const c=[];for(let i=0;i<bit.length;i+=8)c.push(parseInt(bit.slice(i,i+8).join(''),2));for(let i=0;c.length<dn;i++)c.push(i%2?17:236);
let g=[1];for(let i=0;i<en;i++){const h=Array(g.length+1).fill(0);g.forEach((x,j)=>{h[j]^=x;h[j+1]^=mul(x,ex[i])});g=h}
const r=[...c,...Array(en).fill(0)];for(let i=0;i<dn;i++){const f=r[i];if(f)g.forEach((x,j)=>r[i+j]^=mul(x,f))}const al=[...c,...r.slice(dn)];
const M=Array.from({length:N},()=>Array(N).fill(null)),vol=(y,x,z)=>{if(y>=0&&x>=0&&y<N&&x<N)M[y][x]=z};
for(const[y,x]of[[0,0],[0,N-7],[N-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++)vol(y+i,x+j,i>=0&&i<7&&j>=0&&j<7&&(i%6===0||j%6===0||i>1&&i<5&&j>1&&j<5)?1:0);
const a=N-7;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)M[a+i][a+j]=Math.max(Math.abs(i),Math.abs(j))!==1?1:0;
for(let i=8;i<N-8;i++)M[6][i]=M[i][6]=i%2?0:1;
const F=[];for(let i=0;i<9;i++){if(i!==6)F.push([8,i],[i,8])}for(let i=0;i<8;i++)F.push([8,N-1-i],[N-1-i,8]);F.forEach(([y,x])=>{if(M[y][x]===null)M[y][x]=0});M[N-8][8]=1;
const vrij=M.map(l=>l.map(z=>z===null)),bits=al.flatMap(b=>[7,6,5,4,3,2,1,0].map(i=>b>>i&1));let k=0,op=true;
for(let x=N-1;x>0;x-=2){if(x===6)x--;for(let s=0;s<N;s++){const y=op?N-1-s:s;for(const q of[x,x-1])if(vrij[y][q])M[y][q]=bits[k++]||0}op=!op}
const mk=[(y,x)=>(y+x)%2,(y)=>y%2,(y,x)=>x%3,(y,x)=>(y+x)%3,(y,x)=>((y>>1)+Math.floor(x/3))%2,(y,x)=>y*x%2+y*x%3,(y,x)=>(y*x%2+y*x%3)%2,(y,x)=>((y+x)%2+y*x%3)%2];
const maak=m=>{const Q=M.map((l,y)=>l.map((z,x)=>vrij[y][x]&&!mk[m](y,x)?z^1:z));let f=8|m,w=f<<10;for(let i=4;i>=0;i--)if(w>>(i+10)&1)w^=1335<<i;w=(f<<10|w)^21522;const b=i=>w>>i&1;
for(let i=0;i<6;i++)Q[i][8]=b(i);Q[7][8]=b(6);Q[8][8]=b(7);Q[8][7]=b(8);for(let i=9;i<15;i++)Q[8][14-i]=b(i);for(let i=0;i<8;i++)Q[8][N-1-i]=b(i);for(let i=8;i<15;i++)Q[N-15+i][8]=b(i);Q[N-8][8]=1;return Q};
const straf=Q=>{let p=0,d=0;const lijn=l=>{let n=1;for(let i=1;i<=N;i++){if(l[i]===l[i-1])n++;else{if(n>4)p+=n-2;n=1}}p+=40*((l.join('').match(/(?=10111010000|00001011101)/g)||[]).length)};for(let i=0;i<N;i++){lijn(Q[i]);lijn(Q.map(r=>r[i]));for(let j=0;j<N;j++){d+=Q[i][j];if(i&&j&&Q[i][j]===Q[i-1][j]&&Q[i][j]===Q[i][j-1]&&Q[i][j]===Q[i-1][j-1])p+=3}}return p+10*Math.floor(Math.abs(d*20/(N*N)-10))};
return[0,1,2,3,4,5,6,7].map(maak).reduce((a,b)=>straf(b)<straf(a)?b:a)};
