// Manócsúzli: saját, kétdimenziós fizika, várépítés, manók és gépi ellenfél. Kép és hang nincs benne, Node-ból is fut (teszt/manocsuzli-szabaly.mjs).
// Egység: kb. fél méter. A bal vár közepe x=-13, a jobbé x=+13, a talaj y=0. A várak lövés előtt mozdulatlanul alszanak, csak találat ébreszti fel őket.
export const G=14,VMAX=23,DT=1/120,VARX=13,CSUZLIX=7.2,CSUZLIY=2.5,SZOGMIN=.05,SZOGMAX=1.36;
export const rng=s=>{s=s>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// suly: tömeg négyzetegységenként; elet: mennyi ütést bír; mu: súrlódás
export const ANYAG={jeg:{nev:'Jég',suly:2,elet:26,mu:.38,db:4,mire:'Nehéz, de reped.'},fa:{nev:'Fa',suly:1.35,elet:48,mu:.6,db:2,mire:'Ez bírja a legtöbbet.'},mez:{nev:'Mézeskalács',suly:1.1,elet:13,mu:.95,db:5,mire:'Finom, de gyenge.'},ajandek:{nev:'Robbanó ajándék',suly:1.2,elet:9,mu:.6,db:0,mire:'Ha eltalálják, felrobban. Dugd messze a királytól!'}};
export const ANYAGOK=['jeg','fa','mez','ajandek'];
export const MANOK={sulyos:{nev:'Dömper',mire:'Nehéz. Koppintásra lezuhan, mint a kő.',gomb:'Zuhanj!',r:.62,m:2.9},harmas:{nev:'Hármaska',mire:'Koppintásra háromfelé válik.',gomb:'Válj háromfelé!',r:.43,m:1},bombas:{nev:'Durranó',mire:'Koppintásra a levegőben robban.',gomb:'Robbanj!',r:.52,m:1.2},furo:{nev:'Fúrócska',mire:'Átfúrja magát. Koppintásra turbózik.',gomb:'Turbó!',r:.46,m:1.5},pattogo:{nev:'Pattogi',mire:'Pattog. Koppintásra nagyot ugrik.',gomb:'Ugorj!',r:.5,m:1.5},csomagos:{nev:'Csomagos',mire:'Koppintásra robbanó csomagot ejt.',gomb:'Ejtsd a csomagot!',r:.5,m:1.3},bumi:{nev:'Bumi',mire:'Koppintásra visszafordul, és hátulról támad.',gomb:'Fordulj vissza!',r:.46,m:1.4}};
export const MANOLISTA=Object.keys(MANOK);
// Várformák. e: elemek [x,y közép, szélesség, magasság], alulról felfelé; +x mindig az ellenfél felé néz. k: hová állhat a Jégkirály (talp)
const o=(x,y,w,h)=>[x,y+h/2,w,h];
export const FORMAK=[
  {nev:'Torony',e:[o(-1.5,0,1,1.5),o(0,0,1,1.5),o(1.5,0,1,1.5),o(0,1.5,4.2,.55),o(-1.4,2.05,.95,1.6),o(1.4,2.05,.95,1.6),o(0,3.65,3.9,.55),o(-1.25,4.2,.9,1.6),o(1.25,4.2,.9,1.6),o(0,5.8,3.5,.5),o(-1.2,6.3,.9,.9),o(1.2,6.3,.9,.9)],k:[[0,2.05],[0,4.2],[0,6.3]]},
  {nev:'Kapu',e:[o(-2.4,0,1.5,1.2),o(2.4,0,1.5,1.2),o(-2.4,1.2,1.4,1.2),o(2.4,1.2,1.4,1.2),o(0,0,1.2,2.4),o(0,2.4,6.6,.55),o(-2.8,2.95,.85,1.65),o(-.94,2.95,.75,1.65),o(.94,2.95,.75,1.65),o(2.8,2.95,.85,1.65),o(-1.88,4.6,2.75,.5),o(1.88,4.6,2.75,.5),o(-1.88,5.1,1.1,1),o(1.88,5.1,1.1,1)],k:[[0,2.95],[-1.845,2.95],[1.845,2.95]]},
  {nev:'Palota',e:[o(-2.7,0,1,1.4),o(-.95,0,1,1.4),o(.95,0,1,1.4),o(2.7,0,1,1.4),o(-2.13,1.4,2.2,.5),o(0,1.4,2,.5),o(2.13,1.4,2.2,.5),o(-2.45,1.9,1.1,1),o(2.45,1.9,1.1,1),o(-1.15,1.9,.95,1.6),o(1.15,1.9,.95,1.6),o(0,3.5,3.4,.55),o(-1.15,4.05,1,.9),o(1.15,4.05,1,.9)],k:[[0,1.9],[0,4.05],[-2.45,2.9]]}];
export const HELYEK=[{azon:'to',nev:'Befagyott tó'},{azon:'padlas',nev:'Nagyi padlása'},{azon:'muhely',nev:'Mikulás műhelye'}];
// a királynak három szíve van; egy lövés legfeljebb egyet vihet el: ha leesik a helyéről, vagy nagyot kap
export const KIRALY={hx:.5,hy:.72,m:2.6,sziv:3,seb:9};
const xe=(cs,x)=>cs?VARX-x:-VARX+x;
// mennyi jut az egyes anyagokból: pontosan annyi elem van, ahány üres hely
export const keszlet=f=>{const n=FORMAK[f].e.length,a=2,j=Math.round((n-a)*.36),h=Math.round((n-a)*.36);return{jeg:j,fa:h,mez:n-a-j-h,ajandek:a}};
export class Var{constructor(forma=0){this.formaz(forma)}
  formaz(f){this.forma=f;this.e=FORMAK[f].e.map(()=>null);this.k=0;this.volt=false;this.regi=[]}
  // lerakás úgy, hogy a „Vissza” gombbal visszavehető legyen
  allit(i,t){const r=[[...this.e],this.k];if(!this.rak(i,t))return false;if(r[1]!==this.k||r[0].some((q,j)=>q!==this.e[j]))this.regi.push(r);return true}
  visszavon(){const r=this.regi.pop();if(!r)return false;[this.e,this.k]=r;return true}
  maradt(){const m=keszlet(this.forma);for(const t of this.e)if(t)m[t]--;return m}
  get ures(){return this.e.filter(t=>!t).length}
  rak(i,t){if(t==='kiraly'){if(!FORMAK[this.forma].k[i])return false;this.k=i;this.volt=true;return true}if(!(i in this.e)||!ANYAG[t])return false;if(this.e[i]===t)return true;if(this.maradt()[t]<1)return false;this.e[i]=t;this.volt=true;return true}
  // a maradék helyek feltöltése; okos: az ajándék messze kerül a királytól, alulra fa jut
  kitolt(r=Math.random,okos=false){const F=FORMAK[this.forma],K=F.k[this.k],m=this.maradt(),h=this.e.map((t,i)=>t?-1:i).filter(i=>i>=0);if(okos){h.sort((a,b)=>Math.hypot(F.e[b][0]-K[0],F.e[b][1]-K[1])-Math.hypot(F.e[a][0]-K[0],F.e[a][1]-K[1])+(r()-.5));for(const t of ['ajandek','mez','jeg','fa'])while(m[t]-->0&&h.length)this.e[h.shift()]=t}else for(const t of ANYAGOK)while(m[t]-->0&&h.length)this.e[h.splice(r()*h.length|0,1)[0]]=t;return this}}

// --- fizika: dobozok és golyók, impulzusos megoldó, a lövések között alvó világ
const SLOP=.012;
class Test{constructor(id,o){Object.assign(this,{id,x:0,y:0,a:0,vx:0,vy:0,w:0,hx:0,hy:0,r:0,m:1,mu:.6,e:0,cs:-1,fajta:'elem',all:0,kor:0},o);const I=this.r?this.m*this.r*this.r/2:this.m*(this.hx*this.hx+this.hy*this.hy)/3;this.im=this.all?0:1/this.m;this.ii=this.all?0:1/I;this.R=this.r||Math.hypot(this.hx,this.hy);this.c=Math.cos(this.a);this.s=Math.sin(this.a)}}
const lok=(b,px,py,ax,ay)=>{b.vx+=px*b.im;b.vy+=py*b.im;b.w+=(ax*py-ay*px)*b.ii};
// doboz–doboz: a legkisebb átfedés tengelye, majd a szemközti él levágása. Eredmény: [nx,ny,[[x,y,mélység,azonosító]…]], n A-tól B felé
function dobozok(A,B){const dx=B.x-A.x,dy=B.y-A.y,c=A.c*B.c+A.s*B.s,s=A.c*B.s-A.s*B.c,ac=Math.abs(c),as=Math.abs(s),ax=A.c*dx+A.s*dy,ay=-A.s*dx+A.c*dy,bx=B.c*dx+B.s*dy,by=-B.s*dx+B.c*dy;
  const s0=Math.abs(ax)-A.hx-(ac*B.hx+as*B.hy);if(s0>0)return null;const s1=Math.abs(ay)-A.hy-(as*B.hx+ac*B.hy);if(s1>0)return null;const s2=Math.abs(bx)-B.hx-(ac*A.hx+as*A.hy);if(s2>0)return null;const s3=Math.abs(by)-B.hy-(as*A.hx+ac*A.hy);if(s3>0)return null;
  let t=0,q=s0;if(s1>.95*q+.01*A.hy){t=1;q=s1}if(s2>.95*q+.01*B.hx){t=2;q=s2}if(s3>.95*q+.01*B.hy){t=3;q=s3}
  const P=t<2?A:B,I=t<2?B:A,yl=t&1,l=t<2?(yl?ay:ax):(yl?-by:-bx),j=l<0?-1:1,nx=(yl?-P.s:P.c)*j,ny=(yl?P.c:P.s)*j,tx=-ny,ty=nx,e=yl?P.hy:P.hx,f=yl?P.hx:P.hy;
  const lx=-(I.c*nx+I.s*ny),ly=-(-I.s*nx+I.c*ny);let p1x,p1y,p2x,p2y,el;if(Math.abs(lx)>Math.abs(ly)){const k=lx>0?1:-1;el=lx>0?0:1;p1x=p2x=k*I.hx;p1y=-I.hy;p2y=I.hy}else{const k=ly>0?1:-1;el=ly>0?2:3;p1y=p2y=k*I.hy;p1x=-I.hx;p2x=I.hx}
  const vil=(x,y)=>[I.x+I.c*x-I.s*y-P.x,I.y+I.s*x+I.c*y-P.y];let[ux,uy]=vil(p1x,p1y),[wx,wy]=vil(p2x,p2y),u=ux*tx+uy*ty,w=wx*tx+wy*ty,un=ux*nx+uy*ny,wn=wx*nx+wy*ny;if(u>w){[u,w]=[w,u];[un,wn]=[wn,un]}if(u>f||w<-f)return null;const d=w-u||1e-9,M=(wn-un)/d;let u2=u,un2=un,w2=w,wn2=wn;if(u<-f){un2=un+M*(-f-u);u2=-f}if(w>f){wn2=un+M*(f-u);w2=f}
  const ki=[];if(un2-e<=0)ki.push([P.x+tx*u2+nx*(un2+e)/2,P.y+ty*u2+ny*(un2+e)/2,un2-e,t*16+el*4]);if(wn2-e<=0)ki.push([P.x+tx*w2+nx*(wn2+e)/2,P.y+ty*w2+ny*(wn2+e)/2,wn2-e,t*16+el*4+1]);if(!ki.length)return null;return t<2?[nx,ny,ki]:[-nx,-ny,ki]}
function golyoDoboz(g,D){const dx=g.x-D.x,dy=g.y-D.y,x=D.c*dx+D.s*dy,y=-D.s*dx+D.c*dy;let px=Math.max(-D.hx,Math.min(D.hx,x)),py=Math.max(-D.hy,Math.min(D.hy,y)),ux=x-px,uy=y-py,d=Math.hypot(ux,uy),s;if(d>g.r)return null;
  if(d<1e-6){const a=D.hx-Math.abs(x),b=D.hy-Math.abs(y);if(a<b){ux=x<0?-1:1;uy=0;px=ux*D.hx;s=-a-g.r}else{ux=0;uy=y<0?-1:1;py=uy*D.hy;s=-b-g.r}}else{ux/=d;uy/=d;s=d-g.r}// n a golyótól a doboz felé
  return[-(D.c*ux-D.s*uy),-(D.s*ux+D.c*uy),[[D.x+D.c*px-D.s*py,D.y+D.s*px+D.c*py,s,0]]]}
function utkozik(A,B){if(A.r&&B.r){const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1e-6;if(d>A.r+B.r)return null;return[dx/d,dy/d,[[A.x+dx/d*A.r,A.y+dy/d*A.r,d-A.r-B.r,0]]]}if(A.r)return golyoDoboz(A,B);if(B.r){const k=golyoDoboz(B,A);return k&&[-k[0],-k[1],k[2]]}return dobozok(A,B)}

// Helyszínenként egy akadály középen: hódomb, ugrálós matrac, magas játékhalom
export const AKADALY=[[{x:0,y:-4.2,r:6.2,mu:.3,fajta:'domb'}],[{x:0,y:.45,hx:3.1,hy:.45,mu:.5,e:1.02,fajta:'matrac'}],[{x:0,y:1.15,hx:1.7,hy:1.15,mu:.6,fajta:'halom'},{x:0,y:3.2,hx:.95,hy:.9,mu:.6,fajta:'halom'}]];
export class Vilag{
  constructor(hely=0,mag=1){this.hely=hely;this.mag=mag;this.r=rng(mag);this.t=0;this.id=1;this.b=[];this.par=new Map();this.esem=[];this.ebren=[false,false];this.lassu=[0,0];this.kesik=[];this.lov=null;this.kir=[null,null];this.uj({x:0,y:-3,hx:80,hy:3,mu:.75,all:1,fajta:'fold'});for(const a of AKADALY[hely])this.uj({...a,all:1})}
  uj(o){const t=new Test(this.id++,o);this.b.push(t);return t}
  // kész pálya (manocsuzli-palyak.js): emelvények, rombolható elemek és hókoboldok a jobb oldalon
  palya(P){this.maxDarab=170;for(const[x,w,h]of P.sz)this.uj({x,y:h/2,hx:w/2,hy:h/2,all:1,mu:.75,fajta:'szikla'});for(const[a,x,y,w,h]of P.e)this.elem(1,a,x,y+h/2,w,h).elet*=.6;for(const[x,y]of P.k)this.uj({x,y:y+KOBOLD.r,r:KOBOLD.r,m:KOBOLD.m,mu:.8,cs:1,fajta:'kobold',elet:KOBOLD.elet,y0:y+KOBOLD.r});this.alap()}
  get koboldok(){return this.b.filter(t=>t.fajta==='kobold').length}
  kinyir(t){if(t.nincs)return;this.torol(t);this.ebreszt(t.cs);this.esem.push({t:'kobold',id:t.id,x:t.x,y:t.y})}
  torol(t){t.nincs=1;const i=this.b.indexOf(t);if(i>=0)this.b.splice(i,1)}
  epit(cs,var_){const F=FORMAK[var_.forma];F.e.forEach(([x,y,w,h],i)=>{const t=var_.e[i];if(t)this.elem(cs,t,xe(cs,x),y,w,h,i)});const[x,y]=F.k[var_.k];this.kir[cs]=this.uj({x:xe(cs,x),y:y+KIRALY.hy,hx:KIRALY.hx,hy:KIRALY.hy,m:KIRALY.m,mu:.7,cs,fajta:'kiraly',elet:1,sziv:KIRALY.sziv,seb:0,y0:y+KIRALY.hy,elo:true})}
  elem(cs,t,x,y,w,h,hely){const A=ANYAG[t];return this.uj({x,y,hx:w/2,hy:h/2,m:A.suly*w*h,mu:A.mu,cs,anyag:t,elet:A.elet*(.75+.25*Math.min(2,w*h)),e:.04,hely})}
  alap(){this.n0=[0,1].map(c=>this.b.filter(t=>t.cs===c&&t.anyag&&t.fajta==='elem').length)}
  all(cs){return this.b.filter(t=>t.cs===cs&&t.anyag&&t.fajta==='elem').length}
  // --- lövés
  loves(cs,manó,szog,ero,orias=false){const M=MANOK[manó],k=orias?1.32:1,v=VMAX*Math.max(.12,Math.min(1,ero)),i=cs?-1:1;szog=Math.max(SZOGMIN,Math.min(SZOGMAX,szog));this.lov={cs,mano:manó,t:0,golyok:[],tort:0,robbant:0,kiraly:false,ert:false,maxh:0};const g=this.uj({x:-i*CSUZLIX,y:CSUZLIY,vx:Math.cos(szog)*v*i,vy:Math.sin(szog)*v,r:M.r*k,m:M.m*k*k*(orias?1.25:1),mu:.4,e:manó==='pattogo'?.82:.12,fajta:'mano',mano:manó,orias,lovo:cs,w:-i*3,furas:orias?5:3});this.lov.golyok.push(g);this.ebren[cs]=false;return g}
  get mozog(){return!!this.lov||this.ebren[0]||this.ebren[1]||this.kesik.length>0}
  ebreszt(cs){if(cs<0)return;this.ebren[cs]=true;this.lassu[cs]=0}
  serul(t,d,ok){if(t.nincs||!(d>0)||t.fajta==='mano'||t.fajta==='szilank'||t.all)return;if(t.fajta==='kiraly'){t.seb+=d;if(t.seb>=KIRALY.seb)this.bukik(t,'talalat');return}
    if(t.fajta==='kobold'){t.elet-=d;if(t.elet<=0)this.kinyir(t);return}
    t.elet-=d;
    if(t.elet<=0){if(t.anyag==='ajandek')this.gyujt(t,.05);else this.tor(t)}else if(d>1.5)this.esem.push({t:'reped',id:t.id})}
  gyujt(t,ms){if(t.ég)return;t.ég=1;this.kesik.push({t:ms,id:t.id});this.esem.push({t:'sziszeg',id:t.id,x:t.x,y:t.y})}
  bukik(k,ok){if(!k.elo||k.most)return;k.most=1;k.sziv--;k.elo=k.sziv>0;this.esem.push({t:'kiraly',cs:k.cs,x:k.x,y:k.y,ok,sziv:k.sziv});if(this.lov)this.lov.kiraly=true}
  // lövés után a király feltápászkodik: a legmagasabb vízszintes helyre áll a saját vára fölött (de nem feljebb, mint ahonnan esett). Visszaadja, honnan hová ugrik
  talpra(cs){const k=this.kir[cs];if(!k)return null;k.seb=0;k.most=0;const dolt=Math.abs(k.s)>.12;if(!k.elo||!dolt&&k.y>k.y0-.5){if(k.elo&&!dolt)k.y0=Math.min(k.y0,k.y);return null}
    const B=this.b.filter(t=>t!==k&&!t.vege&&!t.r&&(t.cs===cs||t.fajta==='fold')),G0=this.b.filter(t=>t.r&&!t.vege),kp=xe(cs,0);const J=[];for(let x=kp-4;x<=kp+4.01;x+=.1)for(const t of B){const f=t.fajta==='fold',ny=Math.abs(t.s)<.05||Math.abs(t.c)<.05;if(!ny)continue;const w=Math.abs(t.s)<.05?t.hx:t.hy,h=Math.abs(t.s)<.05?t.hy:t.hx,y=t.y+h;if(!f&&Math.abs(x-t.x)>w-KIRALY.hx*.75)continue;if(y+KIRALY.hy>k.y0+.3)continue;
      const p={x,y:y+KIRALY.hy+.004,c:1,s:0,hx:KIRALY.hx+.04,hy:KIRALY.hy-.02,R:1};if(G0.some(g=>Math.abs(g.x-x)<g.r+p.hx&&Math.abs(g.y-p.y)<g.r+p.hy)||B.some(q=>q!==t&&Math.abs(q.x-x)<q.R+1&&Math.abs(q.y-p.y)<q.R+1&&dobozok(p,q)))continue;J.push({x,y:p.y,e:y-Math.abs(x-kp)*.15,f})}
    // a legmagasabb helyeket előbb kipróbálja egy másolaton: ha ott két másodpercen belül megbillenne, lejjebb keres. A föld a végső menedék
    J.sort((a,b)=>b.e-a.e);const jeloltek=[];for(const q of J)if(jeloltek.length<6&&!q.f&&jeloltek.every(w=>Math.abs(w.x-q.x)+Math.abs(w.y-q.y)>.45))jeloltek.push(q);for(const q of J)if(q.f&&jeloltek.filter(w=>w.f).length<4&&jeloltek.every(w=>Math.abs(w.x-q.x)+Math.abs(w.y-q.y)>1.1))jeloltek.push(q);
    const tesz=(q,j)=>Object.assign(q,{x:j.x,y:j.y,a:0,c:1,s:0,vx:0,vy:0,w:0,y0:j.y});let jo=null;for(const j of jeloltek){const w=this.masolat(),q=w.kir[cs];tesz(q,j);w.ebreszt(cs);w.ebreszt(1-cs);for(let i=0;i<250;i++)w.lep();if(q.sziv===k.sziv&&Math.hypot(q.x-j.x,q.y-j.y)<.3&&Math.abs(q.s)<.12){jo=j;break}}jo??=jeloltek.at(-1);
    if(!jo)return null;const r={cs,x0:k.x,y0:k.y,a0:k.a,x:jo.x,y:jo.y};tesz(k,jo);return r}
  tor(t){if(t.nincs)return;this.torol(t);this.ebreszt(t.cs);if(this.lov)this.lov.tort++;this.esem.push({t:'tor',id:t.id,anyag:t.anyag,x:t.x,y:t.y,w:t.hx*2,h:t.hy*2,a:t.a,cs:t.cs});
    const A=ANYAG[t.anyag],n=A.db,hossz=t.hx>=t.hy,k=t.anyag==='fa'?[n,1]:hossz?[Math.ceil(n/2)+1,2]:[2,Math.ceil(n/2)+1],sw=t.hx/k[0],sh=t.hy/k[1];if(this.b.length>(this.maxDarab||110))return;const[nx,ny]=t.anyag==='fa'&&!hossz?[1,n]:k,wx=t.hx/nx,wy=t.hy/ny;
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const lx=(2*i+1-nx)*wx,ly=(2*j+1-ny)*wy;this.uj({x:t.x+t.c*lx-t.s*ly,y:t.y+t.s*lx+t.c*ly,a:t.a,vx:t.vx+(this.r()-.5)*4,vy:t.vy+this.r()*3,w:t.w+(this.r()-.5)*8,hx:wx*.88,hy:wy*.88,m:A.suly*wx*wy*4,mu:.6,cs:t.cs,fajta:'szilank',anyag:t.anyag,elet:1,vege:2.2+this.r()*1.6,e:.15})}}
  robban(x,y,R,ero,seb,forras){this.esem.push({t:'robban',x,y,R,forras});if(this.lov)this.lov.robbant++;for(const t of [...this.b]){if(t.all||t.nincs)continue;const dx=t.x-x,dy=t.y-y,d=Math.max(.01,Math.hypot(dx,dy)-Math.min(t.R,.6)*.6);if(d>R)continue;const k=1-d/R,h=Math.hypot(dx,dy)||1;this.ebreszt(t.cs);const J=ero*k*Math.min(1.6,.5+t.m*.6);t.vx+=dx/h*J*t.im;t.vy+=(dy/h*J+J*.35)*t.im;t.w+=(this.r()-.5)*7*k;if(t.anyag==='ajandek'&&t.fajta==='elem')this.gyujt(t,.12+d*.06);else this.serul(t,seb*k*(t.fajta==='kiraly'?.8:1))}}
  lep(){const dt=DT;this.t+=dt;const L=this.lov,B=this.b;if(L)L.t+=dt;
    for(let i=this.kesik.length;i--;){const k=this.kesik[i];k.t-=dt;if(k.t<=0){this.kesik.splice(i,1);const t=B.find(q=>q.id===k.id);if(t){this.torol(t);this.robban(t.x,t.y,3.7,11,32,'ajandek')}}}
    for(let i=B.length;i--;){const t=B[i];if(t.vege&&(t.vege-=dt)<=0){this.torol(t);if(t.fajta==='mano')this.esem.push({t:'pukk',x:t.x,y:t.y,id:t.id})}}
    const el=t=>!t.all&&(t.fajta==='mano'||t.fajta==='szilank'||t.cs>=0&&this.ebren[t.cs]);
    for(const t of B)if(t.el=el(t)){t.vy-=G*dt;const k=t.fajta==='kobold';t.vx*=1-(k?1.2:.05)*dt;t.w*=1-(k?3:t.r?1.2:.35)*dt}
    if(L)this.manok(L,dt);
    // ütközések
    const uj=new Map(),D=[...B],N=D.length;for(let i=0;i<N;i++){const A=D[i];for(let j=i+1;j<N&&!A.nincs;j++){const C=D[j];if(!A.el&&!C.el||C.nincs)continue;const nagy=A.fajta==='fold'||C.fajta==='fold';if(!nagy){const dx=A.x-C.x,dy=A.y-C.y,r=A.R+C.R;if(dx*dx+dy*dy>r*r)continue}else{const q=A.fajta==='fold'?C:A;if(q.y-q.R>0)continue}
      if(A.fajta==='mano'&&C.fajta==='mano'||A.fajta==='szilank'&&C.fajta==='szilank')continue;const u=utkozik(A,C);if(!u)continue;if(this.elsoErintes(A,C,u))continue;const k=A.id*65536+C.id,r=this.par.get(k);uj.set(k,{A,C,nx:u[0],ny:u[1],mu:Math.sqrt(A.mu*C.mu),e:Math.max(A.e,C.e),p:u[2].map(([x,y,s,id])=>{const q=r?.p.find(z=>z.id===id);return{x,y,s,id,pn:q?.pn||0,pt:q?.pt||0}})})}}
    this.par=uj;const P=[...uj.values()].filter(p=>!p.A.nincs&&!p.C.nincs);
    for(const p of P){const{A,C,nx,ny}=p,tx=-ny,ty=nx;for(const c of p.p){c.ax=c.x-A.x;c.ay=c.y-A.y;c.bx=c.x-C.x;c.by=c.y-C.y;const an=c.ax*ny-c.ay*nx,bn=c.bx*ny-c.by*nx,at=c.ax*ty-c.ay*tx,bt=c.bx*ty-c.by*tx;const ai=A.el?A.im:0,ci=C.el?C.im:0,aI=A.el?A.ii:0,cI=C.el?C.ii:0;c.mn=1/(ai+ci+an*an*aI+bn*bn*cI||1e9);c.mt=1/(ai+ci+at*at*aI+bt*bt*cI||1e9);
        const vn=(C.vx-c.by*C.w-A.vx+c.ay*A.w)*nx+(C.vy+c.bx*C.w-A.vy-c.ax*A.w)*ny;c.cel=Math.min(2.5,.18/dt*Math.max(0,-c.s-SLOP))+(vn<-1.6?-vn*p.e:0);const px=nx*c.pn+tx*c.pt,py=ny*c.pn+ty*c.pt;if(A.el)lok(A,-px,-py,c.ax,c.ay);if(C.el)lok(C,px,py,c.bx,c.by)}}
    for(let k=0;k<12;k++)for(const p of P){const{A,C,nx,ny}=p,tx=-ny,ty=nx;for(const c of p.p){let vx=C.vx-c.by*C.w-A.vx+c.ay*A.w,vy=C.vy+c.bx*C.w-A.vy-c.ax*A.w,d=c.mn*(c.cel-vx*nx-vy*ny),r=c.pn;c.pn=Math.max(0,r+d);d=c.pn-r;if(A.el)lok(A,-nx*d,-ny*d,c.ax,c.ay);if(C.el)lok(C,nx*d,ny*d,c.bx,c.by);
        vx=C.vx-c.by*C.w-A.vx+c.ay*A.w;vy=C.vy+c.bx*C.w-A.vy-c.ax*A.w;d=-c.mt*(vx*tx+vy*ty);r=c.pt;const h=p.mu*c.pn;c.pt=Math.max(-h,Math.min(h,r+d));d=c.pt-r;if(A.el)lok(A,-tx*d,-ty*d,c.ax,c.ay);if(C.el)lok(C,tx*d,ty*d,c.bx,c.by)}}
    for(const t of B)if(t.el){const v=Math.hypot(t.vx,t.vy);if(v>40){t.vx*=40/v;t.vy*=40/v}t.x+=t.vx*dt;t.y+=t.vy*dt;t.a+=t.w*dt;t.c=Math.cos(t.a);t.s=Math.sin(t.a);if(Math.abs(t.x)>27||t.y<-2){if(t.fajta==='kiraly')this.bukik(t,'esett');if(t.fajta!=='kiraly')this.torol(t);else{t.x=Math.sign(t.x)*26.5;t.vx=0;t.y=Math.max(t.y,.7)}}}
    // ütések ereje: ami nagyot kap, reped vagy törik
    for(const p of P){let J=0;for(const c of p.p)J+=c.pn;const{A,C}=p,ko=A.fajta==='kobold'||C.fajta==='kobold';if(J<(ko?2:5))continue;const mano=A.fajta==='mano'?A:C.fajta==='mano'?C:null,x=p.p[0].x,y=p.p[0].y;if(J>6)this.esem.push({t:'utes',x,y,e:J,mano:!!mano,ny:Math.abs(p.ny)});const d=Math.max(0,J-5)*(mano?mano.mano==='sulyos'?1.15:mano.mano==='pattogo'?1.35:1.1:.4),mi=t=>t.fajta==='kobold'?(J-2)*1.5:t.fajta==='kiraly'&&!mano?d*.8:d;this.serul(A,mi(A));this.serul(C,mi(C))}
    // a kobold, amelyik nagyot esik, kiesett a játékból
    for(let i=B.length;i--;){const t=B[i];if(t&&t.fajta==='kobold'&&t.el&&t.y<t.y0-1.6)this.kinyir(t)}
    // a király bukása: leesett a helyéről
    for(const k of this.kir)if(k&&k.elo&&k.el&&k.y<k.y0-1.1)this.bukik(k,'esett');
    // elalvás: ha egy vár minden darabja megnyugodott
    for(const c of [0,1])if(this.ebren[c]){let m=0;for(const t of B)if(t.cs===c&&t.el&&t.fajta!=='szilank')m=Math.max(m,Math.hypot(t.vx,t.vy)+Math.abs(t.w)*.5);this.lassu[c]=m<.16?this.lassu[c]+dt:0;this.ebido=(this.ebido||0);if(this.lassu[c]>.45||L&&L.t>13)this.alszik(c)}
    if(L&&!L.golyok.some(g=>!g.nincs)&&!this.ebren[0]&&!this.ebren[1]&&!this.kesik.length)this.lov=null;
    if(!L&&(this.ebren[0]||this.ebren[1])){this.tulora=(this.tulora||0)+dt;if(this.tulora>10){this.alszik(0);this.alszik(1)}}else this.tulora=0}
  alszik(c){this.ebren[c]=false;for(const t of this.b)if(t.cs===c&&t.fajta!=='szilank'){t.vx=t.vy=t.w=0}}
  // a manó első érintése: fúrás, robbanás, ébresztés. true: ezt az ütközést nem kell megoldani
  elsoErintes(A,C,u){const g=A.fajta==='mano'?A:C.fajta==='mano'?C:null,t=g===A?C:A;if(!g){// omló darab ébreszti a szomszéd várat is
      if(A.cs!==C.cs&&A.cs>=0&&C.cs>=0&&A.fajta!=='szilank'&&C.fajta!=='szilank')for(const q of [A,C])if(!q.el)this.ebreszt(q.cs);return false}
    if(t.fajta==='szilank')return true;const L=this.lov,v=Math.hypot(g.vx,g.vy);if(t.cs>=0){if(!this.ebren[t.cs]&&v>.7){this.ebreszt(t.cs);t.el=true}if(L&&!L.ert){L.ert=true;this.esem.push({t:'becsap',x:g.x,y:g.y,v,mano:g.mano,cs:t.cs})}}
    if(!g.vege)g.vege=g.mano==='pattogo'?4.2:2.6;
    if(g.mano==='bombas'&&!g.nincs){this.torol(g);this.robbant(g);return true}
    if(g.mano==='furo'&&t.fajta==='elem'&&g.furas>0&&v>5){g.furas--;g.vx*=.86;g.vy*=.86;if(t.anyag==='ajandek')this.gyujt(t,.05);else this.tor(t);this.esem.push({t:'furas',x:g.x,y:g.y});return true}
    return false}
  robbant(g){const k=g.csomag;this.robban(g.x,g.y,g.orias?4.6:k?3.2:3.6,g.orias?16:11,g.orias?46:k?28:32,'mano')}
  szetvalik(L,g){g.szet=1;const v=Math.hypot(g.vx,g.vy),a=Math.atan2(g.vy,g.vx);this.esem.push({t:'szet',x:g.x,y:g.y});for(const d of [-.13,.13]){const h=this.uj({x:g.x,y:g.y+d*2,vx:Math.cos(a+d)*v*(1+d*.15),vy:Math.sin(a+d)*v+d*3,r:g.r,m:g.m,mu:g.mu,e:g.e,fajta:'mano',mano:'harmas',orias:g.orias,lovo:g.lovo,szet:1,w:g.w});L.golyok.push(h);h.el=true}}
  // a lövő koppintása repülés közben: minden manónak saját trükkje van, lövésenként egyszer
  bevet(){const L=this.lov,g=L?.golyok[0];if(!g||L.bevetve||g.nincs||g.vege&&g.mano!=='pattogo')return false;const m=g.mano,v=Math.hypot(g.vx,g.vy)||1,x=g.x,y=g.y;
    if(m==='sulyos'){g.vx*=.35;g.vy=-30}
    else if(m==='harmas'){if(g.szet)return false;this.szetvalik(L,g)}
    else if(m==='bombas'){this.torol(g);this.robbant(g)}
    else if(m==='furo'){const k=Math.min(38,v*1.6)/v;g.vx*=k;g.vy*=k;g.furas+=2}
    else if(m==='pattogo'){g.vy=Math.max(g.vy,0)*.4+15}
    else if(m==='csomagos'){const h=this.uj({x,y:y-g.r-.5,vx:g.vx*.3,vy:-17,r:.4,m:1,mu:.4,e:.1,fajta:'mano',mano:'bombas',csomag:1,orias:g.orias,lovo:g.lovo,w:0});L.golyok.push(h);h.el=true;g.vy=Math.max(g.vy,0)+9}
    else if(m==='bumi'){g.vx*=-1.15;g.vy=Math.max(g.vy,0)+5;g.w*=-1}
    else return false;
    L.bevetve=1;this.esem.push({t:'bevet',x,y,mano:m});return true}
  manok(L){for(const g of L.golyok){if(g.nincs)continue;L.maxh=Math.max(L.maxh,g.y);// aki nem koppint, annak a Hármaska lefelé jövet magától szétválik
      if(g.mano==='harmas'&&!g.szet&&!g.vege&&L.t>.35&&(g.vy<-6||g.vy<1.5&&Math.abs(g.x-xe(1-g.lovo,0))<9)){this.szetvalik(L,g);break}
      if(L.t>9&&!g.vege)g.vege=.1}}
  // egy teljes lövés lejátszása kép nélkül (próbához és a gép gondolkodásához)
  vegig(max=16){let n=max/DT;while(this.mozog&&n-->0)this.lep();return this}
  masolat(){const v=Object.create(Vilag.prototype);Object.assign(v,this,{b:this.b.map(t=>Object.assign(Object.create(Test.prototype),t)),par:new Map(),esem:[],ebren:[...this.ebren],lassu:[...this.lassu],kesik:this.kesik.map(k=>({...k})),lov:null,r:rng(this.id*7+1)});v.kir=this.kir.map(k=>k&&v.b.find(t=>t.id===k.id));return v}
  kep(){return this.b.map(t=>t.all?null:[t.id,+t.x.toFixed(3),+t.y.toFixed(3),+t.a.toFixed(3)]).filter(Boolean)}}
// --- röppálya: pontok a célzóívhez, akadály nélkül
export function iv(cs,szog,ero,db=40,lep=.06){const i=cs?-1:1,v=VMAX*Math.max(.12,Math.min(1,ero)),ki=[];szog=Math.max(SZOGMIN,Math.min(SZOGMAX,szog));for(let k=0;k<db;k++){const t=k*lep,y=CSUZLIY+Math.sin(szog)*v*t-G*t*t/2;if(y<0)break;ki.push([-i*CSUZLIX+Math.cos(szog)*v*t*i,y])}return ki}
// húzás -> szög és erő. Mindig az ellenfél felé repül: aki rossz irányba húzza, annak is
export const celzas=(x,y)=>{const a=Math.atan2(y,Math.abs(x)+1e-6);return Math.max(SZOGMIN,Math.min(SZOGMAX,a))};
export function eroKell(cs,cx,cy,szog){const dx=Math.abs(cx-(cs?CSUZLIX:-CSUZLIX)),dy=cy-CSUZLIY,n=2*Math.cos(szog)**2*(dx*Math.tan(szog)-dy);return n<=0?9:Math.sqrt(G*dx*dx/n)/VMAX}
const akad=(hely,cs,szog,ero,cx)=>iv(cs,szog,ero,90,.03).some(([x,y])=>Math.abs(x)<Math.abs(cx)-1&&AKADALY[hely].some(a=>a.r?Math.hypot(x-a.x,y-a.y)<a.r+.6:Math.abs(x-a.x)<a.hx+.6&&Math.abs(y-a.y)<a.hy+.6));
// --- gépi lövő. szint: 0 könnyű, 1 közepes, 2 nehéz. A jelölteket adja; nehéz szinten mindet kipróbálja egy másolaton (lepesenkent: egy hívás = egy próba)
export const SZORAS=[[.14,.11],[.042,.034],[.012,.01]];
export class Gep{constructor(v,cs,szint,manok,r=Math.random,orias=false){this.v=v;this.cs=cs;this.szint=szint;this.r=r;this.orias=orias;this.legjobb=null;const e=1-cs,K=v.kir[e],cel=[];if(K)cel.push([K.x,K.y,3]);for(const t of v.b)if(t.cs===e&&t.fajta==='kobold')cel.push([t.x,t.y,3]);else if(t.cs===e&&t.fajta==='elem'){if(t.anyag==='ajandek')cel.push([t.x,t.y,2]);else cel.push([t.x,t.y,t.y<3?1:.6])}
    const J=[];for(const[x,y,s]of cel)for(const a of [.3,.5,.72,.95,1.15]){const p=eroKell(cs,x,y,a);if(p>1||p<.3||akad(v.hely,cs,a,p,x))continue;J.push({szog:a,ero:p,s:s*(.4+r()),mano:manok[r()*manok.length|0]})}
    J.sort((a,b)=>b.s-a.s);if(!J.length)J.push({szog:.75,ero:.85,s:1,mano:manok[0]});this.j=J.slice(0,szint===2?9:szint===1?2:1);if(szint===0&&r()<.5)this.j=[J[r()*J.length|0]]}
  // apró lépésekben gondolkodik, hogy a kép közben ne akadjon; ha kész, a választott lövést adja vissza
  lep(db=30){let c=this.c;if(!c&&this.j.length){const q=this.j.shift();c=this.c={q,pont:q.s};if(this.szint){const m=c.m=this.v.masolat();c.a=m.all(1-this.cs);c.n=600;m.loves(this.cs,q.mano,q.szog,q.ero,this.orias)}}
    if(c?.m){const m=c.m;while(db-->0&&c.n-->0&&m.mozog)m.lep();if(c.n>0&&m.mozog)return null;const K=m.kir[1-this.cs];c.pont=(K?.most?60:0)+(c.a-m.all(1-this.cs))*3+(K?.seb||0)}
    if(c){this.c=null;if(!this.legjobb||c.pont>this.legjobb.pont)this.legjobb={...c.q,pont:c.pont}}
    if(this.j.length)return null;const b=this.legjobb,[sa,sp]=SZORAS[this.szint],n=()=>this.r()+this.r()+this.r()-1.5;return{mano:b.mano,szog:Math.max(SZOGMIN,Math.min(SZOGMAX,b.szog+n()*sa*1.6)),ero:Math.max(.2,Math.min(1,b.ero*(1+n()*sp*1.6)))}}}
// --- kész pályák
export const KOBOLD={r:.55,m:1.2,elet:6};
// --- szabályok
export const KOROK=8,ORIASTOL=5,NYERES=2,MANODB=2;
export const manoKeszlet=()=>Object.fromEntries(MANOLISTA.map(m=>[m,MANODB]));
// ha senki nem döntötte le a királyt: akinek a királyának több szíve maradt, aztán akinek több eleme áll
export function dontes(v){const k=[0,1].map(c=>v.kir[c]?.sziv||0),a=[0,1].map(c=>v.all(c)/(v.n0?.[c]||1));return k[0]+a[0]===k[1]+a[1]?-1:k[0]+a[0]>k[1]+a[1]?0:1}
