// Szabotázs minigolf: a pályák és a szabályok, rajz nélkül (a tévé, a telefon térképe és a próbák is ezt használják).
// Egység: méter; x jobbra, z a néző felé nő. A labda sugara SUG.
export const SUG=.42,LYUK=.78,LERAK_TAV=.95;
export const CSAPDAK=['banan','szel','hoember','ugrato','mez'];
export const CSAPDANEV={banan:'Banánhéj',szel:'Ventilátor',hoember:'Dühös hóember',ugrato:'Ugratópad',mez:'Ragacsos méz'};
const HATOTAV={banan:1.15,szel:2.3,hoember:1.7,ugrato:1.15,mez:1.35};
export const HARAP=3,HELYPONT=[10,8,6,5,4,3,2,2,1,1,1,1,1,1,1],CSAPDAPONT=2;
const kor=(cx,cz,rx,rz,n,f=()=>1)=>Array.from({length:n},(_,i)=>{const a=i/n*6.28318,k=f(a);return[cx+Math.cos(a)*rx*k,cz+Math.sin(a)*rz*k]});
// ut: a legrövidebb út a rajttól a lyukig (a gépi játékos, a „ki áll közelebb” és a „visszafelé” irány ebből van)
export const PALYAK=[
  {nev:'Mézeskalács kanyar',rajt:[-13.6,-4.5],lyuk:[-13.2,4.6],ut:[[-13.6,-4.5],[9.5,-4.5],[12.6,-1.6],[12.6,1.6],[9.5,4.6],[-13.2,4.6]],
    szel:[[-16,-8],[12.5,-8],[16,-4.5],[16,4.5],[12.5,8],[-16,8],[-16,1.1],[8.6,1.1],[9.6,0],[8.6,-1.1],[-16,-1.1]],kor:[{x:-1,z:-2.9,r:.75,b:1},{x:2,z:6.3,r:.75,b:1}]},
  {nev:'Cukorbot-malom',rajt:[-13.6,0],lyuk:[13.4,0],ut:[[-13.6,0],[-7,0],[-3,5.6],[3,5.6],[7.5,2.4],[13.4,0]],
    szel:[[-16,-4.6],[-7,-4.6],[-3.6,-8],[3.6,-8],[7,-4.6],[16,-4.6],[16,4.6],[7,4.6],[3.6,8],[-3.6,8],[-7,4.6],[-16,4.6]],kor:[{x:9.6,z:0,r:.8,b:1},{x:-8.2,z:-2.6,r:.65,b:1},{x:-8.2,z:2.6,r:.65,b:1}],malom:[{x:0,z:0,h:4.6,kar:3,w:.85}]},
  {nev:'Befagyott tó',rajt:[-13.2,0],lyuk:[13.2,-3.2],ut:[[-13.2,0],[-6,2],[0,4.2],[6,1],[13.2,-3.2]],
    szel:kor(0,0,16.2,8.3,28,a=>1+.05*Math.sin(a*3+1)-.04*Math.cos(a*5)),jeg:[{x:0,z:0,rx:9.6,rz:5.7}],kor:[{x:-4.4,z:-2.6,r:1,b:1},{x:.4,z:.6,r:1.25,b:1},{x:4.6,z:-3.2,r:.9,b:1},{x:5.4,z:3.6,r:.9,b:1},{x:9.6,z:-.4,r:.7,b:1}]},
  {nev:'Szánkódomb',rajt:[-13.6,4.8],lyuk:[13.5,-4.8],ut:[[-13.6,4.8],[-2.5,4.8],[0,2],[0,-2],[2.5,-4.8],[13.5,-4.8]],
    szel:[[-16,1.6],[-5.2,1.6],[-5.2,-5],[-2.4,-8],[16,-8],[16,-1.6],[5.2,-1.6],[5.2,5],[2.4,8],[-16,8]],lejto:[{x0:-5.2,x1:5.2,z0:-1.7,z1:1.9,gz:5.4}],kor:[{x:-8.5,z:3.3,r:.7,b:1}],szanko:[{x:8.6,z0:-6.6,z1:-3,r:1.05,w:1.25}]},
  {nev:'Karácsonyi káosz',rajt:[-13.6,0],lyuk:[13.2,0],ut:[[-13.6,0],[-8.4,2.6],[-6,5.5],[1,5.6],[7,5.4],[11.4,4],[13.2,0]],
    szel:[[-16,-5],[-13,-8.3],[13,-8.3],[16,-5],[16,5],[13,8.3],[-13,8.3],[-16,5]],jeg:[{x:6.4,z:-5.4,rx:3.2,rz:2.2}],sziget:[[[-6.6,-2.9],[-5.6,-2.9],[-5.6,2.9],[-6.6,2.9]],[[9.1,-2.1],[10,-2.1],[10,2.1],[9.1,2.1]]],
    kor:[{x:-.6,z:0,r:2.5,b:0,fa:1},{x:-9.8,z:-5.2,r:.8,b:1},{x:-9.8,z:5.4,r:.7,b:1},{x:5.4,z:1.2,r:.7,b:1},{x:5.4,z:-1.6,r:.7,b:1}],malom:[{x:2.6,z:5.5,h:1.85,kar:4,w:1.1},{x:2.6,z:-5.5,h:1.85,kar:4,w:-1.1}]}
];
const bent=(p,x,z)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,c]=p[i],[d,e]=p[j];if((c>z)!==(e>z)&&x<(d-a)*(z-c)/(e-c)+a)b=!b}return b};
const szakTav=(x,z,s)=>{const dx=s[2]-s[0],dz=s[3]-s[1],u=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1)));return[x-s[0]-dx*u,z-s[1]-dz*u,u]};
const hurok=l=>l.map((a,i)=>{const b=l[(i+1)%l.length];return[a[0],a[1],b[0],b[1]]});
for(const p of PALYAK){p.jeg??=[];p.lejto??=[];p.kor??=[];p.malom??=[];p.szanko??=[];p.sziget??=[];p.falak=[hurok(p.szel),...p.sziget.map(hurok)].flat();
  // az út egyméteres lépésekben, mindegyikhez a hátralévő távolság és a haladás iránya
  p.lep=[];let ossz=0;for(let i=0;i+1<p.ut.length;i++){const[a,b]=p.ut[i],[c,d]=p.ut[i+1],h=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(h));for(let k=0;k<n;k++)p.lep.push({x:a+(c-a)*k/n,z:b+(d-b)*k/n,dx:(c-a)/h,dz:(d-b)/h,ut:ossz+h*k/n});ossz+=h}
  const u=p.lep.at(-1);p.lep.push({x:p.lyuk[0],z:p.lyuk[1],dx:u.dx,dz:u.dz,ut:ossz});p.hossz=ossz}
export const jegen=(p,x,z)=>p.jeg.some(j=>((x-j.x)/j.rx)**2+((z-j.z)/j.rz)**2<1);
export const belul=(p,x,z)=>bent(p.szel,x,z)&&!p.sziget.some(s=>bent(s,x,z));
const falTav=(p,x,z)=>{let t=1e9;for(const s of p.falak){const[a,b]=szakTav(x,z,s);t=Math.min(t,Math.hypot(a,b))}return t};
// Ide tehető-e csapda: a pályán, nem a rajtnál, nem a lyuknál, nem tárgyon, nem másik csapdán
export function lerakhato(p,x,z,masok=[]){if(!belul(p,x,z)||falTav(p,x,z)<LERAK_TAV)return false;if(Math.hypot(x-p.rajt[0],z-p.rajt[1])<3.6||Math.hypot(x-p.lyuk[0],z-p.lyuk[1])<2.3)return false;
  if(p.kor.some(k=>Math.hypot(x-k.x,z-k.z)<k.r+.95)||p.malom.some(k=>Math.hypot(x-k.x,z-k.z)<1.2)||p.szanko.some(k=>Math.abs(x-k.x)<2&&z>k.z0-1.6&&z<k.z1+1.6))return false;return!masok.some(m=>Math.hypot(x-m.x,z-m.z)<1.75)}
export function legkozelebbi(p,x,z,masok=[]){if(lerakhato(p,x,z,masok))return{x,z};for(let r=.4;r<30;r+=.4)for(let i=0,n=Math.ceil(r*7);i<n;i++){const a=i/n*6.283,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(lerakhato(p,X,Z,masok))return{x:X,z:Z}}return null}
export function veletlenHely(p,masok=[],rnd=Math.random){const l=p.lep.filter(q=>q.ut>4&&p.hossz-q.ut>3),q=l[rnd()*l.length|0];return legkozelebbi(p,q.x+(rnd()-.5)*4,q.z+(rnd()-.5)*4,masok)||legkozelebbi(p,q.x,q.z,[])}

// gurulás: állandó és sebességfüggő fékezés; ebből számolható, milyen messzire megy egy ütés
const FEK=4,LEG=.45,JEGFEK=.22;export const VMAX=22,VMIN=2.5;
const messze=v=>v/LEG-FEK/LEG**2*Math.log(1+LEG*v/FEK);
export const seb=p=>VMIN+(VMAX-VMIN)*Math.max(0,Math.min(1,p));
export const eroHez=d=>{let a=0,b=1;for(let i=0;i<14;i++){const k=(a+b)/2;messze(seb(k))<d?a=k:b=k}return b};
const LEP=1/120,G=24;
export class Golf{
  // jatekosok: [{id,robot,ugyes}], csapdak: [{id,tip,x,z}] ; id: aki lerakta
  constructor(palya,jatekosok,csapdak=[],{ido=75,rnd=Math.random}={}){this.p=typeof palya==='number'?PALYAK[palya]:palya;this.rnd=rnd;this.ido=ido;this.t=0;this.marad=0;this.esem=[];this.vege=false;this.hajra=false;this.sor=[];
    this.cs=csapdak.map(c=>({...c,nyitva:false,harap:0,volt:new Set(),el:true,ut:-9}));
    const n=jatekosok.length,h=this.p.lep[0];this.b=jatekosok.map((j,i)=>{const o=i%5,s=i/5|0,db=Math.min(5,n-s*5),k=(o-(db-1)/2)*1.02,m=-s*1.05+.6;return{...j,x:this.p.rajt[0]+h.dx*m-h.dz*k,z:this.p.rajt[1]+h.dz*m+h.dx*k,y:0,vx:0,vz:0,vy:0,all:true,utes:0,bent:0,ragad:0,fel:0,fuj:0,ki:0,utT:-9,kap:0,szerez:0,gondol:.4+rnd()*1.6}});for(const b of this.b){b.bx=b.x;b.bz=b.z}
    this.m=this.p.malom.map((m,i)=>({...m,a:i*.6}));this.sz=this.p.szanko.map(s=>({...s,z:s.z0,vz:0}))}
  j(id){return this.b.find(b=>b.id===id)}
  uthet(b){return b.all&&!b.bent&&!b.ki&&this.t>=b.ragad&&!this.vege}
  tav(b){const i=this.hol(b),l=this.p.lep[i];return b.bent?0:this.p.hossz-l.ut+Math.hypot(b.x-l.x,b.z-l.z)*.3}
  hol(b){let k=0,t=1e9;this.p.lep.forEach((l,i)=>{const d=(l.x-b.x)**2+(l.z-b.z)**2;if(d<t){t=d;k=i}});return k}
  ut(b,dx,dz,p){const h=Math.hypot(dx,dz);if(!this.uthet(b)||!(h>1e-6)||!Number.isFinite(p))return false;let v=seb(p);if(b.lassu){v*=.6;b.lassu=0}b.vx=dx/h*v;b.vz=dz/h*v;b.all=false;b.utes++;b.utT=this.t;b.bx=b.x;b.bz=b.z;this.esem.push({t:'ut',b,p});return true}
  // hógolyó azoktól, akik már bent vannak: aprót lök azon, aki még játszik
  lok(b,dx,dz){if(b.bent||b.ki)return;b.vx+=dx*5;b.vz+=dz*5;b.all=false;b.utT=this.t}
  frissit(dt){if(this.vege)return;this.marad+=Math.min(.25,dt);while(this.marad>=LEP&&!this.vege){this.marad-=LEP;this.lepes(LEP)}}
  lepes(dt){this.t+=dt;const p=this.p;for(const m of this.m)m.a+=m.w*dt;for(const s of this.sz){const f=t=>s.z0+(s.z1-s.z0)*(.5-.5*Math.cos(t*s.w)),z=f(this.t);s.vz=(z-s.z)/dt;s.z=z}
    for(const b of this.b){if(b.bent)continue;if(b.ki){if((b.ki-=dt)<=0){b.ki=0;b.x=b.bx;b.z=b.bz;b.y=0;b.vx=b.vz=b.vy=0;b.all=true;this.esem.push({t:'vissza',b})}continue}
      if(b.robot||b.gep)this.gondol(b,dt);
      const v=Math.hypot(b.vx,b.vz);
      if(b.y>0||b.vy>0){b.vy-=G*dt;b.y+=b.vy*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;if(b.y<=0){b.y=0;if(!belul(p,b.x,b.z)||p.kor.some(k=>k.fa&&Math.hypot(b.x-k.x,b.z-k.z)<k.r)){this.kint(b);continue}b.vy=b.vy<-6?-b.vy*.25:0;b.vx*=.75;b.vz*=.75;this.esem.push({t:'huppan',b})}if(b.y>.7)continue}
      if(b.fuj>0){b.fuj-=dt;b.vx+=b.fx*15*dt;b.vz+=b.fz*15*dt;b.all=false}
      let lej=0;for(const l of p.lejto)if(b.x>l.x0&&b.x<l.x1&&b.z>l.z0&&b.z<l.z1){lej=1;b.vz+=l.gz*dt;if(b.all&&!b.ragadE){b.all=false;b.utT=this.t}}
      if(!b.all||v>0){const f=(FEK+LEG*v)*(jegen(p,b.x,b.z)?JEGFEK:1)*dt,u=v>0?Math.max(0,1-f/v):0;b.vx*=u;b.vz*=u;b.x+=b.vx*dt;b.z+=b.vz*dt}
      // lyuk: kicsit magához húzza a lassú labdát
      const hx=p.lyuk[0]-b.x,hz=p.lyuk[1]-b.z,hd=Math.hypot(hx,hz);if(hd<1.7&&v<9&&hd>.01&&(v>.05||hd<1)){b.vx+=hx/hd*9*dt;b.vz+=hz/hd*9*dt;b.all=false}
      if(hd<LYUK&&v<13&&b.y<.3){b.bent=this.sor.push(b);b.ido=this.t;b.vx=b.vz=b.vy=b.y=0;b.x=p.lyuk[0];b.z=p.lyuk[1];this.esem.push({t:'lyuk',b,hely:b.bent});continue}
      this.falak(b);this.csapdak(b);
      if(b.y<=0&&!b.vy&&!belul(p,b.x,b.z)){this.kint(b);continue}
      const v2=Math.hypot(b.vx,b.vz);if(!b.all&&((v2<.3&&!lej&&b.fuj<=0&&hd>=1)||this.t-b.utT>7)){if(v2<.3)b.vx=b.vz=0;b.all=true;b.gondol=.5+this.rnd()*1.7;this.esem.push({t:'megall',b})}}
    // labda a labdának
    // akit még nem ütöttek el, azt nem lehet kilökni a rajtból: különben célzás közben veszne el az első ütése
    const l=this.b;for(let i=0;i<l.length;i++){const a=l[i];if(a.bent||a.ki||a.y>.7)continue;for(let k=i+1;k<l.length;k++){const b=l[k];if(b.bent||b.ki||b.y>.7||!a.utes||!b.utes)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=SUG*2||d<1e-6)continue;const nx=dx/d,nz=dz/d,f=(SUG*2-d)/2;a.x-=nx*f;a.z-=nz*f;b.x+=nx*f;b.z+=nz*f;const r=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(r<=0)continue;const q=r*.93;a.vx-=q*nx;a.vz-=q*nz;b.vx+=q*nx;b.vz+=q*nz;for(const o of [a,b])if(o.all&&q>.4){o.all=false;o.utT=this.t}if(r>1.5)this.esem.push({t:'koccan',a,b,v:r})}}
    // vége: mindenki bent, vagy lejárt az idő; ha a fele már bent van, a többieknek rövidebb a hátra
    const n=l.length,be=this.sor.length;if(!this.hajra&&be>=Math.max(1,Math.ceil(n/2))&&n>1&&this.ido-this.t>25){this.ido=this.t+25;this.hajra=true;this.esem.push({t:'hajra'})}
    if(be===n||this.t>=this.ido){this.vege=true;this.esem.push({t:'vege',mind:be===n})}}
  kint(b){b.ki=1.3;b.y=0;b.vx=b.vz=b.vy=0;b.fuj=0;this.esem.push({t:'kint',b})}
  pattan(b,nx,nz,f,e,ux=0,uz=0){b.x+=nx*f;b.z+=nz*f;const r=(b.vx-ux)*nx+(b.vz-uz)*nz;if(r>=0)return 0;b.vx-=(1+e)*r*nx;b.vz-=(1+e)*r*nz;if(b.all&&r<-.4){b.all=false;b.utT=this.t}return-r}
  falak(b){const p=this.p;for(const s of p.falak){const[dx,dz]=szakTav(b.x,b.z,s),d=Math.hypot(dx,dz);if(d<SUG+.12&&d>1e-6){const v=this.pattan(b,dx/d,dz/d,SUG+.12-d,.72);if(v>1.5)this.esem.push({t:'fal',b,v})}}
    for(const k of p.kor){const dx=b.x-k.x,dz=b.z-k.z,d=Math.hypot(dx,dz);if(d<SUG+k.r&&d>1e-6){let v=this.pattan(b,dx/d,dz/d,SUG+k.r-d,k.b?1:.6);if(v>1&&k.b){const s=Math.hypot(b.vx,b.vz),u=Math.min(17,Math.max(6,s*1.1))/(s||1);b.vx*=u;b.vz*=u;this.esem.push({t:'gumi',b,k,v})}}}
    for(const m of this.m)for(let i=0;i<m.kar;i++){const a=m.a+i/m.kar*6.28318,[dx,dz,u]=szakTav(b.x,b.z,[m.x,m.z,m.x+Math.cos(a)*m.h,m.z+Math.sin(a)*m.h]),d=Math.hypot(dx,dz);if(d<SUG+.26&&d>1e-6){const r=u*m.h,v=this.pattan(b,dx/d,dz/d,SUG+.26-d,.8,-Math.sin(a)*r*m.w*1.6,Math.cos(a)*r*m.w*1.6);if(v>1.5)this.esem.push({t:'fal',b,v})}}
    for(const s of this.sz){const dx=b.x-s.x,dz=b.z-s.z,d=Math.hypot(dx,dz);if(d<SUG+s.r&&d>1e-6){const v=this.pattan(b,dx/d,dz/d,SUG+s.r-d,1,0,s.vz*1.6);if(v>1)this.esem.push({t:'gumi',b,k:s,v})}}}
  csapdak(b){const v=Math.hypot(b.vx,b.vz);if(v<.8||this.t<b.kap)return;for(const c of this.cs){if(!c.el||c.volt.has(b.id))continue;if(Math.hypot(b.x-c.x,b.z-c.z)>HATOTAV[c.tip])continue;
      c.volt.add(b.id);c.nyitva=true;c.harap++;c.ut=this.t;b.kap=this.t+.7;const h=this.p.lep[this.hol(b)],R=this.rnd,ford=(x,z,a)=>[x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)],pm=()=>R()<.5?-1:1;let ux=b.vx/v,uz=b.vz/v;
      if(c.tip==='banan'){[ux,uz]=ford(ux,uz,pm()*(.7+R()*1.7));const s=Math.min(18,Math.max(9,v*1.1));b.vx=ux*s;b.vz=uz*s}
      if(c.tip==='szel'){[b.fx,b.fz]=ford(-h.dx,-h.dz,(R()-.5)*.6);b.fuj=1}
      if(c.tip==='hoember'){[ux,uz]=ford(-h.dx,-h.dz,(R()-.5)*1.3);const s=11+R()*4;b.vx=ux*s;b.vz=uz*s}
      if(c.tip==='ugrato'){[ux,uz]=ford(ux,uz,(R()-.5)*1.3);const s=Math.min(11,Math.max(6,v*.8));b.vx=ux*s;b.vz=uz*s;b.vy=10.5;b.y=.05}
      if(c.tip==='mez'){b.x+=(c.x-b.x)*.5;b.z+=(c.z-b.z)*.5;b.vx=b.vz=0;b.all=true;b.ragad=this.t+3;b.lassu=1;b.gondol=3.4;b.fuj=0}
      const sajat=c.id===b.id,ado=!sajat&&this.j(c.id);if(ado)ado.szerez++;this.esem.push({t:'csapda',c,b,sajat,db:c.harap});if(c.harap>=HARAP){c.el=false;c.elT=this.t}return}}
  // gépi játékos: az út legtávolabbi, még rálátható pontja felé üt, kis tévedéssel
  gondol(b,dt){if(!this.uthet(b)||(b.gondol-=dt)>0)return;const p=this.p,L=p.lep,s=this.hol(b),tiszta=q=>{const d=Math.hypot(q.x-b.x,q.z-b.z),n=Math.ceil(d/.5);for(let i=1;i<=n;i++){const x=b.x+(q.x-b.x)*i/n,z=b.z+(q.z-b.z)*i/n;if(i*.5>.8&&falTav(p,x,z)<.62&&Math.hypot(x-p.lyuk[0],z-p.lyuk[1])>1)return false;if(p.kor.some(k=>Math.hypot(x-k.x,z-k.z)<k.r+.5))return false}return true};
    let q=null;for(let i=L.length-1;i>=s;i--)if(Math.hypot(L[i].x-b.x,L[i].z-b.z)<21&&tiszta(L[i])){q=L[i];break}q??=L[Math.min(L.length-1,s+4)];
    const d=Math.hypot(q.x-b.x,q.z-b.z),u=b.ugyes??.09,a=Math.atan2(q.z-b.z,q.x-b.x)+(this.rnd()+this.rnd()-1)*u*2;let e=eroHez(d+(q===L.at(-1)?1.1:.4));if(p.lejto.some(l=>b.z>l.z0&&q.z<l.z1&&q.x>l.x0-1&&q.x<l.x1+1))e*=1.3;let jegut=0;for(let i=1;i<10;i++)if(jegen(p,b.x+(q.x-b.x)*i/10,b.z+(q.z-b.z)*i/10))jegut++;e*=1-jegut*.045;
    this.ut(b,Math.cos(a),Math.sin(a),Math.min(1,Math.max(.03,e*(1+(this.rnd()-.5)*u*2))));b.gondol=.6}
  sorrend(){return[...this.b].sort((a,b)=>(a.bent||99)-(b.bent||99)||this.tav(a)-this.tav(b))}
  pontok(b){return(b.bent?HELYPONT[Math.min(14,b.bent-1)]:0)+b.szerez*CSAPDAPONT}
}
