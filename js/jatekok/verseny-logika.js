// Az autóverseny szabályai rajzolás nélkül. s = megtett út a pálya mentén (m), x = oldalra (m, jobbra pozitív).
export const FEL=8.2,MAXV=24,SZEL=FEL-1.15;
const PONT=[[0,-115,0],[28.4,-115.3,2.1],[49.8,-94.8,3.5],[58.2,-65.7,4],[63.8,-44,4.7],[79.3,-30.1,7.1],[100.5,-12.2,11.4],[111.1,13.5,16.6],[104.1,39.5,20.9],[87.7,60.6,23.3],[69.5,78.4,24],[48.1,91.6,24.5],[23,93.5,25.9],[-0,85,28],[-19.5,78.9,29.2],[-43.2,82.2,28.3],[-74.4,84,25],[-100.8,69.6,20.6],[-107.7,40.8,17],[-98,11.9,14.8],[-87.5,-10.6,13.2],[-82.9,-31.4,11],[-76.8,-53,7.4],[-63.1,-71.3,3],[-44.8,-85.4,-0.3],[-24.8,-100.7,-1.2]];
// A három pálya. A helyek a pálya hosszának hányadában: jeg=[ettől, eddig, oldalra, félszélesség] csúszós folt,
// ugrato=bukkanó, gurulo=[hely, 'pingvin'?] keresztben mozgó akadály, hid=szakadék fölötti fahíd, to=befagyott tó, alagut=jégívek.
export const PALYAK=[{id:'erdo',nev:'Hegyi szerpentin',pont:PONT,hid:[.45,.56],alagut:.66,
    jeg:[[.17,.22,-3.5,4],[.29,.34,3,4],[.62,.66,-3.8,4],[.67,.71,3.8,4],[.85,.9,-2.5,4.5]],ugrato:[.25,.76],gurulo:[[.1,'szarvas'],[.39],[.81]],
    fa:[[.135,-1],[.575,1],[.925,-1]],torlasz:[[.273,.29,-3.6,3.4],[.833,.848,3.6,3.4]],szivarvany:[[.728,.752,0,2.8]],
    trambulin:[[.418,3.4]],sanc:[.955],lavina:[.615],pajzs:[[.16,0],[.57,-4]]},
  {id:'to',nev:'Jégtó',pont:[[0,-116.3,0],[29,-117.8,1.6],[53.4,-101.7,5.7],[66.6,-75.2,10.2],[73.9,-51,12.8],[83.8,-31.8,12.3],[93.3,-11.3,8.8],[93.3,11.3,4.2],[83.8,31.8,0.7],[73.9,51,0],[66.6,75.2,0],[53.4,101.7,0],[29,117.8,0],[-0,116.3,0],[-25.8,104.8,0],[-49,93.3,0],[-71,80.1,0],[-85.6,59.1,0],[-87,33,0.6],[-81.7,9.9,3.5],[-81.7,-9.9,7.5],[-87,-33,10.4],[-85.6,-59.1,10.8],[-71,-80.1,8.6],[-49,-93.3,4.8],[-25.8,-104.8,1.4]],to:{f:.5,r:64},alagut:.14,
    jeg:[[.42,.47,-3.8,4],[.53,.58,3.8,4],[.1,.13,3,4],[.77,.83,-3,4.5],[.91,.94,0,4]],ugrato:[.22,.72,.88],gurulo:[[.46,'pingvin'],[.54,'pingvin'],[.69],[.76,'medve']],
    lek:[[.415,3.6],[.492,-3.2],[.575,-3.6]],forgo:[.31,.625],szivarvany:[[.33,.355,0,2.8],[.962,.985,0,2.8]],
    trambulin:[[.262,-3.2],[.845,3]],agyu:[[.39,0]],torlasz:[[.662,.678,-3.6,3.4]],fa:[[.75,-1]],pajzs:[[.065,3],[.6,3.2]]},
  {id:'falu',nev:'Dimbes-dombos falu',pont:[[0,-115.3,0],[27,-109.6,3.1],[47.6,-90.6,8.7],[61.9,-69.9,10.2],[76.8,-53,6.7],[94.7,-35.9,3.6],[108.2,-13.1,5.9],[108.2,13.1,11],[94.7,35.9,12.4],[76.8,53,7.8],[61.9,69.9,2.3],[47.6,90.6,2],[27,109.6,6.3],[-0,115.3,9],[-25.4,103.1,6.3],[-42.9,81.7,2],[-56.3,63.6,2.3],[-74.8,51.6,7.8],[-99.1,37.6,12.4],[-117.6,14.3,11],[-117.6,-14.3,5.9],[-99.1,-37.6,3.6],[-74.8,-51.6,6.7],[-56.3,-63.6,10.2],[-42.9,-81.7,8.7],[-25.4,-103.1,3.1]],
    jeg:[[.15,.2,-3.5,4],[.43,.47,-3.5,4],[.57,.61,3,4],[.73,.77,3.5,4]],ugrato:[.1,.3,.5,.9],gurulo:[[.265,'szanko'],[.37],[.64],[.83],[.875,'szanko']],
    forgo:[.135,.545,.71],torlasz:[[.02,.035,3.6,3.4],[.228,.243,-3.6,3.4],[.475,.49,3.6,3.4]],agyu:[[.405,-3.2]],
    trambulin:[[.338,3.4]],fa:[[.665,1]],sanc:[.958],szivarvany:[[.855,.875,0,2.8]],pajzs:[[.32,-3],[.785,3]]}];
export function palyaKeszit(P=PONT,elem=PALYAK.find(p=>p.pont===P)??{}){const n=P.length,nyers=[];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let i=0;i<n;i++)for(let j=0;j<120;j++){const t=j/120,q=k=>cr(P[(i+n-1)%n][k],P[i][k],P[(i+1)%n][k],P[(i+2)%n][k],t);nyers.push([q(0),q(2),q(1)])}
  let L=0;const h=[0];for(let i=1;i<=nyers.length;i++){const a=nyers[i-1],b=nyers[i%nyers.length];L+=Math.hypot(b[0]-a[0],b[2]-a[2]);h.push(L)}
  const N=Math.round(L),X=[],Y=[],Z=[];for(let i=0,j=0;i<N;i++){const c=i/N*L;while(h[j+1]<c)j++;const u=(c-h[j])/(h[j+1]-h[j]),a=nyers[j],b=nyers[(j+1)%nyers.length];X.push(a[0]+(b[0]-a[0])*u);Y.push(a[1]+(b[1]-a[1])*u);Z.push(a[2]+(b[2]-a[2])*u)}
  const l=L/N,TX=[],TZ=[],K0=[];for(let i=0;i<N;i++){const a=(i+N-2)%N,b=(i+2)%N,dx=X[b]-X[a],dz=Z[b]-Z[a],d=Math.hypot(dx,dz);TX.push(dx/d);TZ.push(dz/d)}
  for(let i=0;i<N;i++){const b=(i+1)%N;K0.push((TX[b]-TX[i])/l*-TZ[i]+(TZ[b]-TZ[i])/l*TX[i])}
  const K=K0.map((_,i)=>{let s=0;for(let j=-6;j<=6;j++)s+=K0[(i+j+N)%N];return s/13});
  const mint=(A,s)=>{const q=((s/l)%N+N)%N,i=Math.floor(q),u=q-i;return A[i]*(1-u)+A[(i+1)%N]*u};
  return{hossz:L,N,l,X,Y,Z,TX,TZ,elem,gorb:s=>mint(K,s),meredek:s=>(mint(Y,s+4)-mint(Y,s-4))/8,hely(s,x=0){const tx=mint(TX,s),tz=mint(TZ,s);return{x:mint(X,s)-tz*x,y:mint(Y,s),z:mint(Z,s)+tx*x,tx,tz}}}}
const kozt=(a,b,c)=>Math.max(a,Math.min(b,c));
// ugyanaz a pálya visszafelé: a pontok fordított sorrendben, az elemek tükrözve (hely: 1-f, oldal: -x)
export function visszafele(d){const f=a=>(1-a)%1,hely=l=>(l??[]).map(f),old=l=>(l??[]).map(([a,x,...t])=>[f(a),-x,...t]),sav=l=>(l??[]).map(([a,b,x,w])=>[1-b,1-a,-x,w]);
  return{...d,pont:[d.pont[0],...d.pont.slice(1).reverse()],hid:d.hid&&[1-d.hid[1],1-d.hid[0]],to:d.to&&{...d.to,f:f(d.to.f)},alagut:d.alagut==null?d.alagut:1-d.alagut-.05,
    jeg:sav(d.jeg),torlasz:sav(d.torlasz),szivarvany:sav(d.szivarvany),ugrato:hely(d.ugrato),sanc:hely(d.sanc),lavina:hely(d.lavina),forgo:hely(d.forgo),
    gurulo:(d.gurulo??[]).map(([a,mi])=>[f(a),mi]),fa:old(d.fa),lek:old(d.lek),trambulin:old(d.trambulin),agyu:old(d.agyu),pajzs:old(d.pajzs)}}
// bajnokság: a futamok sorban. p = pálya, vissza = fordított irány, ejjel, vihar (oldalszél), arany (aranyeső)
export const FORDULOK={
  3:[{p:0},{p:1,vihar:true},{p:2,arany:true,korok:4}],
  6:[{p:0},{p:1},{p:2},{p:0,vissza:true,ejjel:true},{p:1,vihar:true},{p:2,vissza:true,arany:true,korok:4}],
  9:[{p:0},{p:1},{p:2},{p:0,vissza:true,ejjel:true},{p:1,vihar:true},{p:2,vissza:true},{p:0,vihar:true},{p:1,vissza:true,ejjel:true},{p:2,ejjel:true,arany:true,korok:4}]};
// csillagkarika a bukkanók fölött: aki átrepül rajta, turbót kap; a levegőben nem lehet kormányozni, előtte kell célozni
export const karikak=(palya,e=palya.elem)=>(e.ugrato??[]).map((f,i)=>({s:f*palya.hossz+9,x:[-3.6,3.4,0,-2.6][i%4]}));
// gyerek mód: az egyszerű pálya (jég, ugratók, hógolyók), az új elemek nélkül
const egyszeru=e=>({...e,fa:[],lek:[],forgo:[],lavina:[],torlasz:[],szivarvany:[],pajzs:[],agyu:[],sanc:[],trambulin:[],gurulo:(e.gurulo??[]).filter(([,mi])=>!mi||mi==='pingvin')});
export class Verseny{
  constructor(palya,indulok,{korok=3,rnd=Math.random,mod='felnott',vihar=false,arany=false}={}){const gyerek=mod==='gyerek';Object.assign(this,{palya,korok,rnd,mod,t:0,esem:[],golyok:[],bombak:[],kesz:[],vege:false,elsoIdo:0});const L=palya.hossz;
    this.cel=korok*L;this.autok=indulok.map((o,i)=>({id:o.id,robot:!!o.robot,gep:!!o.robot,ugyes:o.ugyes??.93,segit:o.segit!==false,sur:0,vissza:0,tetlen:0,s:-5-Math.floor(i/3)*6,x:(i%3-1)*4.4,v:0,vx:0,st:0,golyo:1,psi:0,lend:0,porog:0,vedett:0,szan:0,ido:0,hely:i+1,pajzs:0,magas:4.8,salto:false,repul:false,tl:false,sv:false,fal:0,gt:0,lev:0,levT:1,csusz:0,raketa:0,orias:0,nitro:gyerek?0:1,nitroT:0,bomba:gyerek?0:1,robb:0}));
    const e=gyerek?egyszeru(palya.elem):palya.elem;this.jeg=(e.jeg??[]).map(([a,b,x,w])=>({a:a*L,b:b*L,x,w}));this.ugrato=(e.ugrato??[]).map(f=>f*L);this.gurulo=(e.gurulo??[]).map(([f,mi],i)=>({s:f*L,x:0,fazis:i*2.3,mi,pingvin:mi==='pingvin'}));
    this.karika=karikak(palya);this.vihar=vihar;this.szel=0;this.kuszob=arany?[.12,.3,.48,.66,.84]:[.3,(korok-1)/korok+.02];this.arany=(arany?[.1,.25,.4,.55,.7,.85]:[.2,.68]).map((f,i)=>({s:f*L,x:i%2?-2:2,ki:0,le:0,egyszer:false}));this.mikulasDb=0;this.ejt=null;this.aknak=[];
    const rac=(db,f)=>Array.from({length:db},(_,i)=>f(i));
    this.ajandek=rac(7,i=>i).flatMap(i=>[-4.6,0,4.6].filter((_,j)=>(i+j)%3!==0).map(x=>({s:(i+.55)/7*L,x,ki:0})));
    this.gyors=rac(5,i=>({s:(i+.25)/5*L,x:[-4,3.5,0,4,-3][i]}));
    this.hoember=rac(8,i=>({s:(i+.95)/8*L-14,x:[3.4,-4.4,.5,5,-2.2,-5,2,-.6][i],ki:0,r:2}));
    const sav=([a,b,x,w])=>({a:a*L,b:b*L,x,w});this.torlasz=(e.torlasz??[]).map(sav);this.szivarvany=(e.szivarvany??[]).map(sav);
    this.fa=(e.fa??[]).map(([f,o])=>({s:f*L,x:o*4.6,r:3.2}));this.lek=(e.lek??[]).map(([f,x])=>({s:f*L,x,r:2.2}));
    this.forgo=(e.forgo??[]).map((f,i)=>({s:f*L,a:i*1.7,w:i%2?-1.5:1.5}));this.lavina=(e.lavina??[]).map((f,i)=>({s0:f*L,s:f*L,x:0,i}));
    this.pajzsok=(e.pajzs??[]).map(([f,x])=>({s:f*L,x,ki:0}));this.agyu=(e.agyu??[]).map(([f,x])=>({s:f*L,x}));
    this.sanc=(e.sanc??[]).map(f=>f*L);this.trambulin=(e.trambulin??[]).map(([f,x])=>({s:f*L,x}));
    // ahol új elem van, onnan a régi hóember, csík és ajándék elmarad, hogy ne legyen zsúfolt
    const uj=[...this.fa,...this.lek,...this.forgo,...this.agyu,...this.trambulin,...this.pajzsok,...this.sanc.map(s=>({s})),...this.lavina.map(o=>({s:o.s0}))],szabad=d=>o=>!uj.some(u=>Math.abs(this.tav(u.s,o.s))<d);
    this.hoember=this.hoember.filter(szabad(18));this.gyors=this.gyors.filter(szabad(14));this.ajandek=this.ajandek.filter(szabad(7));}
  bent(l,s){const m=((s%this.palya.hossz)+this.palya.hossz)%this.palya.hossz;return l.find(j=>m>=j.a&&m<=j.b)}
  sav(l,s,x){const j=this.bent(l,s);return!!j&&Math.abs(x-j.x)<j.w}
  // ugrás: meddig és milyen magasra repül
  repit(a,mp,magas,fajta){a.lev=a.levT=mp;a.magas=magas;a.salto=fajta==='sanc';a.repul=fajta==='agyu';if(a.repul)a.psi=0;this.esem.push({t:fajta,id:a.id})}
  lassit(a,v,porog,vedett){if(a.vedett>0)return false;a.v*=v;a.porog=porog;a.vedett=vedett;return true}
  auto(id){return this.autok.find(a=>a.id===id)}
  tav(s,a){const L=this.palya.hossz;let d=(s-a)%L;if(d<-L/2)d+=L;if(d>L/2)d-=L;return d}
  aktiv(){return this.autok.filter(a=>!a.ido)}
  jegen(s,x){const L=this.palya.hossz,m=((s%L)+L)%L;return this.jeg.some(j=>m>=j.a&&m<=j.b&&Math.abs(x-j.x)<j.w)}
  dob(id){const a=this.auto(id);if(!a||a.ido||a.golyo<1||a.szan>0||a.porog>0)return false;a.golyo--;this.golyok.push({id,s:a.s+3,x:a.x,v:a.v+34,t:0});this.esem.push({t:'dobas',id});return true}
  nitroz(id){const a=this.auto(id);if(!a||a.ido||a.nitro<1||a.nitroT>0||a.szan>0)return false;a.nitro--;a.nitroT=1.6;a.porog=0;this.esem.push({t:'nitro',id});return true}
  // bomba az autó mögé: aki utánunk jön és ráhajt, annak felrobban (a sajátunk nem bánt)
  lerak(id){const a=this.auto(id);if(!a||a.ido||a.bomba<1||a.szan>0)return false;a.bomba--;this.aknak.push({ki:id,s:a.s-4,x:a.x,t:0,vege:false});if(this.aknak.length>8)this.aknak.shift();this.esem.push({t:'lerak',id});return true}
  nezoDob(ki,celId){const a=this.auto(celId);if(!a||a.ido)return false;const T=1.25;this.bombak.push({ki,s:a.s+a.v*T,x:kozt(-FEL+1,FEL-1,a.x+(this.rnd()-.5)*5),t:T,T});return true}
  talal(a,ki){if(a.vedett>0||a.szan>0||a.ido||a.raketa>0||a.orias>0||a.pajzs>0)return;a.v*=.4;a.porog=.9;a.vedett=5;this.esem.push({t:'talalat',id:a.id,ki})}
  gondol(a,dt){a.gt-=dt;if(a.gt>0)return;a.gt=.12+this.rnd()*.12;let cel=kozt(-5,5,a.x*.6+Math.sign(this.palya.gorb(a.s+15))*Math.min(4,Math.abs(this.palya.gorb(a.s+15))*180)*.5),kozel=99;
    for(const o of [...this.gyors,...this.ajandek,...this.pajzsok,...this.trambulin,...this.agyu])if(!o.ki){const d=this.tav(o.s,a.s);if(d>3&&d<32&&d<kozel&&Math.abs(o.x-a.x)<d*.4){kozel=d;cel=o.x}}
    for(const o of this.arany)if(!o.ki){const d=this.tav(o.s,a.s);if(d>3&&d<40&&Math.abs(o.x-a.x)<d*.5)cel=o.x}
    this.karika.forEach((k,i)=>{const d=this.tav(k.s,a.s);if(d>9&&d<42&&(i+(a.kor||0)+a.id.charCodeAt(a.id.length-1))%2===0)cel=k.x});
    for(const l of [this.szivarvany])for(const j of l){const d=this.tav(j.a,a.s);if(d>-20&&d<24)cel=j.x}
    for(const o of this.hoember)if(!o.ki){const d=this.tav(o.s,a.s);if(d>0&&d<20&&Math.abs(o.x-cel)<3)cel=o.x+(a.x>=o.x?3.6:-3.6)}
    for(const o of [...this.fa,...this.lek]){const d=this.tav(o.s,a.s);if(d>0&&d<24&&Math.abs(o.x-cel)<o.r+1.2)cel=o.x-Math.sign(o.x)*(o.r+1.4)}
    for(const j of this.torlasz){const d=this.tav(j.a,a.s);if(d>-12&&d<22&&Math.abs(j.x-cel)<j.w+.5)cel=j.x-Math.sign(j.x)*(j.w+1.4)}
    for(const o of this.forgo){const d=this.tav(o.s,a.s);if(d>0&&d<18&&this.rnd()<.75)cel=a.x>=0?6.8:-6.8}
    for(const o of this.lavina){const d=this.tav(o.s,a.s);if(d>0&&d<34&&Math.abs(o.x-cel)<3.2)cel=o.x>0?o.x-4:o.x+4}
    for(const b of this.bombak){const d=this.tav(b.s,a.s);if(d>0&&d<26&&Math.abs(b.x-a.x)<2.6&&this.rnd()<.35)cel=b.x+(a.x>=b.x?4:-4)}
    for(const g of this.gurulo){const d=this.tav(g.s,a.s);if(d>0&&d<18&&Math.abs(g.x-cel)<3)cel=g.x>0?g.x-4:g.x+4}
    for(const o of this.aknak)if(o.ki!==a.id){const d=this.tav(o.s,a.s);if(d>0&&d<20&&Math.abs(o.x-cel)<2.6&&this.rnd()<.5)cel=o.x+(a.x>=o.x?3.6:-3.6)}
    if(a.nitro&&this.rnd()<.004)this.nitroz(a.id);if(a.bomba&&this.rnd()<.02&&this.autok.some(b=>b!==a&&!b.ido&&a.s-b.s>5&&a.s-b.s<28))this.lerak(a.id);
    const e=kozt(-FEL+1.4,FEL-1.4,cel)-a.x;a.st=Math.abs(e)<.5?0:kozt(-1,1,e*.5);if(this.jegen(a.s,a.x))a.st*=.8;if(a.golyo&&this.rnd()<.02&&this.autok.some(b=>b!==a&&!b.ido&&b.s-a.s>4&&b.s-a.s<40))this.dob(a.id)}
  // Kormánysegéd: az ujj kis vagy nagy mozdulatából oldalsebességet (m/s) csinál. A kanyart nagyrészt ő tartja, a fal előtt
  // finoman visszafogja a kifelé kormányzást, elengedett kormánynál a sáv közepe felé húz, a hóember mellett pedig elsegíti.
  // Aki sokáig a hófalnak nyomja az autót, azt visszahozza az útra. Gyorsítani nem tud: a gyorsítócsíkért és a belső ívért menni kell.
  // Aki 5 mp-ig hozzá sem ér a kormányhoz, az is végigmegy, csak kicsit lassabban, mint aki vezet.
  seged(a,dt){a.tetlen=a.st===0?a.tetlen+dt:0;const k=Math.sign(a.x),bent=SZEL-.45-Math.abs(a.x);
    a.sur=bent<.35&&a.st*k>.15?a.sur+dt:Math.max(0,a.sur-dt*2);if(a.sur>1.4){a.sur=0;a.vissza=.9}
    if(a.vissza>0){a.vissza-=dt;return-k*4.5}
    const laza=Math.max(0,1-Math.abs(a.st)*3);let w=a.st*10+(Math.abs(a.x)>2.5?-(a.x-k*2.5)*.8*laza:0);
    for(const o of [...this.hoember,...this.fa,...this.lek])if(!o.ki){const d=this.tav(o.s,a.s),e=a.x-o.x,r=o.r+.8;if(d>0&&d<20&&Math.abs(e)<r){const f=(e||-o.x)>=0?1:-1,b=Math.max(laza,o.r>2?.55:.7);w=w*(1-b)+(Math.abs(o.x+f*r)<SZEL-.4?f:-f)*4.5*b}}
    if(w*k>0)w=k*Math.min(Math.abs(w),Math.max(0,bent)*3);return w}
  frissit(dt){this.t+=dt;const P=this.palya,akt=this.aktiv();if(!akt.length){this.vege=true;return}
    const elso=Math.max(...akt.map(a=>a.s));
    for(const l of [this.ajandek,this.hoember])for(const o of l)if(o.ki>0)o.ki=Math.max(0,o.ki-dt);
    for(const g of this.gurulo)g.x=5.6*Math.sin(this.t*(g.mi==='szarvas'?.9:1.15)+g.fazis);
    for(const o of this.forgo)o.a+=o.w*dt;
    for(const o of this.lavina){const u=this.t*13+o.i*37,k=Math.floor(u/75);o.s=o.s0-(u-k*75);o.x=[-4,.0,4][(k+o.i)%3]}
    for(const o of this.pajzsok)if(o.ki>0)o.ki=Math.max(0,o.ki-dt);
    for(const o of this.arany){if(o.ki>0)o.ki=Math.max(0,o.ki-dt);if(o.le>0)o.le=Math.max(0,o.le-dt)}
    // hóvihar: hullámzó oldalszél (m/s, jobbra pozitív), közben szélcsend is van
    if(this.vihar){const w=Math.sin(this.t*.45)+.5*Math.sin(this.t*1.1+2),uj=Math.abs(w)<.35?0:Math.sign(w)*(Math.abs(w)-.35)*3.4;if(uj&&!this.szel)this.esem.push({t:'szel',ir:Math.sign(uj)});this.szel=uj}
    const kuszob=this.kuszob[this.mikulasDb];
    if(kuszob!==undefined&&elso>this.cel*kuszob){this.mikulasDb++;this.ejt=1.5;this.esem.push({t:'mikulas'})}
    if(this.ejt!==null&&(this.ejt-=dt)<=0){this.ejt=null;for(const x of [-4.5,0,4.5])this.arany.push({s:Math.min(...akt.map(b=>b.s))+38,x,ki:0,le:.9,egyszer:true})}
    for(const a of this.autok){
      for(const k of ['lend','porog','vedett','fal','raketa','orias','nitroT','robb','pajzs'])a[k]=Math.max(0,a[k]-dt);
      if(a.ido){a.v+=(MAXV*.7-a.v)*dt;a.s+=a.v*dt;a.x+=(5.5-a.x)*dt;continue}
      if(a.szan>0){a.szan-=dt;a.psi=0;const tobbi=akt.filter(b=>b!==a&&!(b.szan>0)&&elso-b.s<40).map(b=>b.s),ide=Math.min(elso-13,Math.min(...tobbi,elso)-6);const u=1-Math.max(0,a.szan)/1.7;a.s=a.sz0+(Math.max(a.sz0,ide)-a.sz0)*u*u*(3-2*u);a.x*=1-dt*2;if(a.szan<=0){a.szan=0;a.v=MAXV*.9;a.vedett=2}continue}
      if(a.gep)this.gondol(a,dt);
      const volt=a.lev;a.lev=Math.max(0,a.lev-dt);if(volt&&!a.lev){a.salto=a.repul=false;a.magas=4.8;this.esem.push({t:'landol',id:a.id})}
      const jg=!a.lev&&!a.raketa&&this.jegen(a.s,a.x);
      const k=P.gorb(a.s),le=elso-a.s,band=akt.length>1?1+kozt(0,.13,le/240)-(le<.01?.03:0):1;
      // felnőtt módban a játékos autója nem kanyarodik magától (rakétával igen, az jutalom)
      const val=this.mod==='felnott'&&!a.gep&&!(a.raketa>0),seg=!a.gep&&a.segit&&!val;let cel=MAXV*band*(a.gep?a.ugyes-(this.mod==='felnott'?.02:0):1);if(seg&&Math.abs(a.x)>SZEL-1)cel*=.9;if(seg&&a.tetlen>5)cel*=.96;if(a.lend>0)cel*=1.38;if(a.raketa>0)cel*=1.45;if(a.nitroT>0)cel*=1.45;if(a.porog>0)cel*=.35;if(a.repul)cel*=1.7;
      // mély hóban lassú, a szivárványsávon repeszt
      const tl=!a.lev&&!a.raketa&&!a.orias&&!a.pajzs&&this.sav(this.torlasz,a.s,a.x);if(tl){cel*=.55;if(!a.tl)this.esem.push({t:'torlasz',id:a.id})}a.tl=tl;
      const sv=!a.lev&&this.sav(this.szivarvany,a.s,a.x);if(sv){a.lend=Math.max(a.lend,.6);if(!a.sv)this.esem.push({t:'szivarvany',id:a.id})}a.sv=sv;cel*=kozt(1-P.meredek(a.s)*1.1,.82,1.22);
      a.v+=kozt(-22*dt,(a.lend>0||a.raketa>0||a.nitroT>0||a.repul?30:13)*dt,cel-a.v);
      // levegőben nem lehet kormányozni; jégen lassan reagál a kormány, a kanyarban kifelé csúszik
      if(val){// psi = az autó iránya az úthoz képest: a kormány fordítja, a kanyarodó út elfordul alóla
        if(!a.lev){const d=a.porog>0?-a.psi*3:a.st*2.2*(jg?.45:1)*kozt(.45,1,a.v/MAXV)-k*a.v-a.psi*(jg?.35:1.2);a.psi=kozt(-.55,.55,a.psi+d*dt);a.vx=a.v*Math.sin(a.psi);a.x+=a.vx*dt}}
      else{a.psi=0;
        if(!a.lev)a.vx+=((a.porog>0?0:seg?this.seged(a,dt):a.st*11.5)*kozt(.35,1,a.v/MAXV)-a.vx)*Math.min(1,dt*(jg?1.2:9));
        a.x+=(a.vx-(a.lev?0:k*a.v*a.v*(jg?(seg?.085:.17):(seg?.02:.13)))-(a.st===0&&!jg&&!a.lev?a.x*.18:0))*dt}
      if(this.szel&&!a.lev&&!a.raketa&&!a.orias)a.x+=this.szel*(seg?.4:1)*kozt(.35,1,a.v/MAXV)*dt;
      // aki jégen sokáig teljesen elfordítja a kormányt, megpördül
      a.csusz=jg&&Math.abs(a.st)>.9&&a.v>15?a.csusz+dt:Math.max(0,a.csusz-dt);
      if(a.csusz>.85&&!a.vedett){a.csusz=0;a.porog=.8;a.vedett=2.2;a.v*=.7;this.esem.push({t:'csuszas',id:a.id})}
      const h=SZEL;if(val&&Math.abs(a.x)>h){a.x=Math.sign(a.x)*h;if(Math.abs(a.vx)>3&&!a.fal){a.v*=.5;a.fal=1.2;this.esem.push({t:'fal',id:a.id})}else a.v*=1-dt*2.6;a.psi=-Math.sign(a.x)*.03;a.vx=0}
      if(Math.abs(a.x)>h){a.x=Math.sign(a.x)*h;if(Math.abs(a.vx)>4&&!a.fal){a.v*=.78;a.fal=1.5;this.esem.push({t:'fal',id:a.id})}else a.v*=1-dt*.55;a.vx=0}
      const s0=a.s;a.s+=a.v*dt/kozt(.75,1.3,1-k*a.x);
      if(a.lev)for(const c of this.karika)if(this.tav(c.s,s0)>0&&this.tav(c.s,a.s)<=0&&Math.abs(c.x-a.x)<2.5){a.lend=Math.max(a.lend,elso-a.s<4?.6:1.8);this.esem.push({t:'karika',id:a.id,c})}
      for(const o of this.aknak)if(!o.vege&&o.ki!==a.id&&o.t>.35&&!a.lev&&Math.abs(this.tav(o.s,a.s))<2&&Math.abs(o.x-a.x)<2.2){const ved=a.raketa>0||a.orias>0||a.pajzs>0;if(a.vedett>0&&!ved)continue;o.vege=true;if(!ved){a.v*=.3;a.porog=.9;a.vedett=3;a.robb=.8}this.esem.push({t:'robban',id:a.id,ki:o.ki,o,ved})}
      for(const o of this.arany)if(!o.ki&&!o.le&&!a.lev&&Math.abs(this.tav(o.s,a.s))<2.6&&Math.abs(o.x-a.x)<2.5){o.ki=o.egyszer?1e9:14;
        const mi=elso-a.s>4&&this.rnd()<.75?'raketa':'orias';a.raketa=mi==='raketa'?2.2:0;a.orias=mi==='orias'?4.5:0;a.porog=0;this.esem.push({t:'erd',id:a.id,mi})}
      for(const o of this.ajandek)if(!o.ki&&Math.abs(this.tav(o.s,a.s))<2.3&&Math.abs(o.x-a.x)<2.3){o.ki=5;{const f=this.mod==='gyerek'?['golyo']:['golyo','bomba','nitro'],min=Math.min(...f.map(n=>a[n])),v=f.filter(n=>a[n]===min),mi=v[this.rnd()*v.length|0];a[mi]=Math.min(3,a[mi]+1)}this.esem.push({t:'ajandek',id:a.id,o})}
      for(const o of this.gyors)if(a.lend<.9&&Math.abs(this.tav(o.s,a.s))<2.6&&Math.abs(o.x-a.x)<2.4){a.lend=1.3;this.esem.push({t:'lendulet',id:a.id})}
      const atment=u=>{const d=this.tav(u,a.s);return d<=0&&d>-a.v*dt*1.5-.5},itt=(o,r)=>Math.abs(this.tav(o.s,a.s))<r&&Math.abs(o.x-a.x)<r,erinthetetlen=a.raketa>0||a.orias>0||a.pajzs>0;
      if(!a.lev&&a.v>12&&this.ugrato.some(atment))this.repit(a,.45+a.v/55,4.8,'ugras');
      if(!a.lev&&a.v>8&&this.sanc.some(atment))this.repit(a,1.35,8,'sanc');
      if(!a.lev&&this.trambulin.some(o=>itt(o,2.6))){this.repit(a,1.2,7.5,'trambulin');a.vx*=.3}
      if(!a.lev&&this.agyu.some(o=>itt(o,2.6))){this.repit(a,1.9,10,'agyu');a.vx=0;a.porog=0;a.v=Math.max(a.v,MAXV)}
      for(const o of this.pajzsok)if(!o.ki&&!a.lev&&itt(o,2.4)){o.ki=12;a.pajzs=7;this.esem.push({t:'pajzs',id:a.id})}
      if(!a.lev){
        for(const o of this.fa)if(Math.abs(this.tav(o.s,a.s))<1.5&&Math.abs(o.x-a.x)<o.r){if(!erinthetetlen&&this.lassit(a,.4,.6,2.2))this.esem.push({t:'fa',id:a.id,o})}
        for(const o of this.lek)if(Math.hypot(this.tav(o.s,a.s),o.x-a.x)<o.r){if(!erinthetetlen&&this.lassit(a,.3,1,2.6))this.esem.push({t:'lek',id:a.id,o})}
        for(const o of this.forgo){const r=this.tav(a.s,o.s);if(Math.abs(r)>7)continue;const si=Math.sin(o.a),co=Math.cos(o.a),p=kozt(-5.2,5.2,r*si+a.x*co);if(Math.hypot(r-p*si,a.x-p*co)<1.25&&!erinthetetlen&&this.lassit(a,.45,.9,2.6))this.esem.push({t:'forgo',id:a.id,o})}
        for(const o of this.lavina)if(itt(o,2.5)&&!erinthetetlen&&this.lassit(a,.35,.9,2.8))this.esem.push({t:'lavina',id:a.id,o})}
      for(const g of this.gurulo)if(!a.lev&&!a.vedett&&!erinthetetlen&&Math.abs(this.tav(g.s,a.s))<2.2&&Math.abs(g.x-a.x)<2.2){a.v*=.45;a.porog=.7;a.vedett=2.2;this.esem.push({t:'gurulo',id:a.id,g})}
      for(const o of this.hoember)if(!a.lev&&!o.ki&&Math.abs(this.tav(o.s,a.s))<1.9&&Math.abs(o.x-a.x)<2){o.ki=6;if(erinthetetlen)this.esem.push({t:'szetrug',id:a.id,o});else{if(!a.vedett){a.v*=.4;a.porog=.7;a.vedett=2.2}this.esem.push({t:'hoember',id:a.id,o})}}
      if(elso-a.s>45&&a.s<this.cel-60){a.szan=1.7;a.sz0=a.s;a.porog=0;this.esem.push({t:'szan',id:a.id})}
      if(a.s>=this.cel){a.ido=this.t;this.kesz.push(a.id);if(this.kesz.length===1)this.elsoIdo=this.t;this.esem.push({t:'cel',id:a.id,hely:this.kesz.length})}
      else{const kr=Math.floor(Math.max(0,a.s)/P.hossz);if(kr>(a.kor||0)){a.kor=kr;this.esem.push({t:'kor',id:a.id,kor:kr})}}
    }
    for(let i=0;i<akt.length;i++)for(let j=i+1;j<akt.length;j++){const a=akt[i],b=akt[j];if(a.szan>0||b.szan>0||a.lev||b.lev)continue;const ds=a.s-b.s,dx=a.x-b.x;
      if(!(a.orias>0)!==!(b.orias>0)){const nagy=a.orias>0?a:b,kicsi=nagy===a?b:a;if(Math.abs(ds)<5&&Math.abs(dx)<3.6&&!kicsi.vedett&&!kicsi.raketa){kicsi.porog=.45;kicsi.vedett=2.5;kicsi.v*=.8;kicsi.x=kozt(-SZEL,SZEL,kicsi.x+(kicsi.x>=nagy.x?2.2:-2.2));this.esem.push({t:'elsodor',id:kicsi.id,ki:nagy.id})}continue}
      if(Math.abs(ds)<4&&Math.abs(dx)<2.6){const e=(2.6-Math.abs(dx))*(dx>=0?1:-1)*Math.min(1,dt*7);a.x=kozt(-FEL,FEL,a.x+e*.5);b.x=kozt(-FEL,FEL,b.x-e*.5);const h=ds>0?b:a;if(Math.abs(dx)<1.7&&Math.abs(ds)>2)h.v*=1-dt*1.4}}
    for(const g of this.golyok){g.t+=dt;const c=akt.filter(a=>a.id!==g.id&&a.s>g.s-1&&a.s-g.s<65).sort((p,q)=>p.s-q.s)[0];if(c)g.x+=kozt(-10*dt,10*dt,c.x-g.x);g.s+=g.v*dt;for(const a of akt)if(a.id!==g.id&&Math.abs(a.s-g.s)<2.4&&Math.abs(a.x-g.x)<1.9){this.talal(a,g.id);g.t=9;break}}
    this.golyok=this.golyok.filter(g=>g.t<1.7);
    for(const o of this.aknak)o.t+=dt;this.aknak=this.aknak.filter(o=>!o.vege&&o.t<25);
    for(const b of this.bombak){b.t-=dt;if(b.t<=0){let t=0;for(const a of akt)if(Math.abs(this.tav(b.s,a.s))<3&&Math.abs(a.x-b.x)<2.5){this.talal(a,b.ki);t=1}this.esem.push({t:'puff',b,t2:t})}}
    this.bombak=this.bombak.filter(b=>b.t>0);
    [...this.kesz.map(i=>this.auto(i)),...this.aktiv().sort((a,b)=>b.s-a.s)].forEach((a,i)=>a.hely=i+1);
    // Ha már csak robotok vannak úton, vagy az első után letelt 18 mp, vége.
    if(!this.aktiv().some(a=>!a.robot)||(this.kesz.length&&this.t-this.elsoIdo>18))this.vege=true}
  sorrend(){return[...this.autok].sort((a,b)=>a.hely-b.hely)}
}
