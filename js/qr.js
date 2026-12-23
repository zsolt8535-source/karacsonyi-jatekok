// Saját QR-kód rajzoló (bájt mód, M hibajavítás, 1–10. verzió). Vissza: true/false négyzetrács.
const ECC=[10,16,26,18,24,16,18,22,22,26],BL=[1,1,1,2,2,4,4,4,5,5];
const nyers=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11d);z^=((y>>>i)&1)*x}return z&255};
function rsOszto(n){const r=Array(n).fill(0);r[n-1]=1;let g=1;for(let i=0;i<n;i++){for(let j=0;j<n;j++){r[j]=mul(r[j],g);if(j+1<n)r[j]^=r[j+1]}g=mul(g,2)}return r}
function rsMar(d,o){const r=o.map(()=>0);for(const b of d){const f=b^r.shift();r.push(0);o.forEach((c,i)=>r[i]^=mul(c,f))}return r}
export function qr(szoveg){
  const adat=[...new TextEncoder().encode(szoveg)];let v=1,cap;
  for(;;v++){if(v>10)throw Error('Túl hosszú a cím');cap=(nyers(v)>>3)-ECC[v-1]*BL[v-1];if(4+(v<10?8:16)+adat.length*8<=cap*8)break}
  const bit=[],tesz=(x,n)=>{for(let i=n-1;i>=0;i--)bit.push((x>>>i)&1)};
  tesz(4,4);tesz(adat.length,v<10?8:16);adat.forEach(b=>tesz(b,8));tesz(0,Math.min(4,cap*8-bit.length));tesz(0,(8-bit.length%8)%8);
  for(let p=0xec;bit.length<cap*8;p^=0xec^0x11)tesz(p,8);
  const kod=[];for(let i=0;i<bit.length;i+=8)kod.push(parseInt(bit.slice(i,i+8).join(''),2));
  const nb=BL[v-1],e=ECC[v-1],ossz=nyers(v)>>3,rovid=nb-ossz%nb,rh=Math.floor(ossz/nb),blk=[],oszto=rsOszto(e);
  for(let i=0,k=0;i<nb;i++){const d=kod.slice(k,k+rh-e+(i<rovid?0:1));k+=d.length;const c=rsMar(d,oszto);if(i<rovid)d.push(null);blk.push(d.concat(c))}
  const veg=[];for(let i=0;i<blk[0].length;i++)for(const b of blk)if(b[i]!==null)veg.push(b[i]);
  const N=v*4+17,M=Array.from({length:N},()=>Array(N).fill(false)),F=Array.from({length:N},()=>Array(N).fill(false));
  const f=(x,y,s)=>{if(x>=0&&y>=0&&x<N&&y<N){M[y][x]=!!s;F[y][x]=true}};
  for(let i=0;i<N;i++){f(6,i,i%2==0);f(i,6,i%2==0)}
  for(const [cx,cy] of [[3,3],[N-4,3],[3,N-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));f(cx+dx,cy+dy,d!=2&&d!=4)}
  if(v>1){const n=Math.floor(v/7)+2,st=Math.ceil((v*4+4)/(n*2-2))*2,p=[6];for(let q=N-7;p.length<n;q-=st)p.splice(1,0,q);
    p.forEach((a,i)=>p.forEach((b,j)=>{if((i==0&&j==0)||(i==0&&j==n-1)||(i==n-1&&j==0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)f(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!=1)}))}
  const forma=m=>{const d=0<<3|m;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=(d<<10|r)^0x5412,g=i=>(b>>>i)&1;
    for(let i=0;i<=5;i++)f(8,i,g(i));f(8,7,g(6));f(8,8,g(7));f(7,8,g(8));for(let i=9;i<15;i++)f(14-i,8,g(i));
    for(let i=0;i<8;i++)f(N-1-i,8,g(i));for(let i=8;i<15;i++)f(8,N-15+i,g(i));f(8,N-8,1)};
  forma(0);
  if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1f25);const b=v<<12|r;for(let i=0;i<18;i++){const s=(b>>>i)&1,a=N-11+i%3,c=Math.floor(i/3);f(a,c,s);f(c,a,s)}}
  let k=0;for(let r=N-1;r>=1;r-=2){if(r==6)r=5;for(let t=0;t<N;t++)for(let j=0;j<2;j++){const x=r-j,y=((r+1)&2)==0?N-1-t:t;if(!F[y][x]&&k<veg.length*8){M[y][x]=((veg[k>>3]>>>(7-(k&7)))&1)==1;k++}}}
  const mk=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  const xor=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&mk[m](x,y)==0)M[y][x]=!M[y][x]};
  const bunt=()=>{let p=0;for(let i=0;i<N;i++)for(const s of [M[i],M.map(r=>r[i])]){let h=1;for(let j=1;j<=N;j++){if(j<N&&s[j]==s[j-1])h++;else{if(h>=5)p+=h-2;h=1}}}
    for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++)if(M[y][x]==M[y][x+1]&&M[y][x]==M[y+1][x]&&M[y][x]==M[y+1][x+1])p+=3;
    const s=M.flat().filter(Boolean).length;return p+Math.floor(Math.abs(s*20-N*N*10)/(N*N))*10};
  let jo=0,min=1e9;for(let m=0;m<8;m++){forma(m);xor(m);const b=bunt();if(b<min){min=b;jo=m}xor(m)}
  forma(jo);xor(jo);return M;
}
export function qrVaszon(szoveg,meret=600){const m=qr(szoveg),n=m.length+8,c=document.createElement('canvas'),s=Math.max(4,Math.floor(meret/n));c.width=c.height=s*n;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#10204a';m.forEach((r,y)=>r.forEach((b,x)=>{if(b)g.fillRect((x+4)*s,(y+4)*s,s,s)}));return c}
