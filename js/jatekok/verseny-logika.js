// Az autóverseny szabályai rajzolás nélkül. s = megtett út a pálya mentén (m), x = oldalra (m, jobbra pozitív).
export const FEL=8.2,MAXV=24,SZEL=FEL-1.15;
const PONT=[[0,-92,0],[58,-98,0],[106,-72,3],[118,-16,6],[98,30,7],[92,78,4],[52,108,1],[2,98,0],[-38,70,2],[-84,58,5],[-118,14,6],[-104,-44,3],[-58,-80,0]];
export function palyaKeszit(P=PONT){const n=P.length,nyers=[];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let i=0;i<n;i++)for(let j=0;j<120;j++){const t=j/120,q=k=>cr(P[(i+n-1)%n][k],P[i][k],P[(i+1)%n][k],P[(i+2)%n][k],t);nyers.push([q(0),q(2),q(1)])}
  let L=0;const h=[0];for(let i=1;i<=nyers.length;i++){const a=nyers[i-1],b=nyers[i%nyers.length];L+=Math.hypot(b[0]-a[0],b[2]-a[2]);h.push(L)}
  const N=Math.round(L),X=[],Y=[],Z=[];for(let i=0,j=0;i<N;i++){const c=i/N*L;while(h[j+1]<c)j++;const u=(c-h[j])/(h[j+1]-h[j]),a=nyers[j],b=nyers[(j+1)%nyers.length];X.push(a[0]+(b[0]-a[0])*u);Y.push(a[1]+(b[1]-a[1])*u);Z.push(a[2]+(b[2]-a[2])*u)}
  const l=L/N,TX=[],TZ=[],K0=[];for(let i=0;i<N;i++){const a=(i+N-2)%N,b=(i+2)%N,dx=X[b]-X[a],dz=Z[b]-Z[a],d=Math.hypot(dx,dz);TX.push(dx/d);TZ.push(dz/d)}
  for(let i=0;i<N;i++){const b=(i+1)%N;K0.push((TX[b]-TX[i])/l*-TZ[i]+(TZ[b]-TZ[i])/l*TX[i])}
  const K=K0.map((_,i)=>{let s=0;for(let j=-6;j<=6;j++)s+=K0[(i+j+N)%N];return s/13});
  const mint=(A,s)=>{const q=((s/l)%N+N)%N,i=Math.floor(q),u=q-i;return A[i]*(1-u)+A[(i+1)%N]*u};
  return{hossz:L,N,l,X,Y,Z,TX,TZ,gorb:s=>mint(K,s),hely(s,x=0){const tx=mint(TX,s),tz=mint(TZ,s);return{x:mint(X,s)-tz*x,y:mint(Y,s),z:mint(Z,s)+tx*x,tx,tz}}}}
const kozt=(a,b,c)=>Math.max(a,Math.min(b,c));
export class Verseny{
  constructor(palya,indulok,{korok=3,rnd=Math.random}={}){Object.assign(this,{palya,korok,rnd,t:0,esem:[],golyok:[],bombak:[],kesz:[],vege:false,elsoIdo:0});const L=palya.hossz;
    this.cel=korok*L;this.autok=indulok.map((o,i)=>({id:o.id,robot:!!o.robot,gep:!!o.robot,ugyes:o.ugyes??.93,segit:o.segit!==false,sur:0,vissza:0,tetlen:0,s:-5-Math.floor(i/3)*6,x:(i%3-1)*4.4,v:0,vx:0,st:0,golyo:1,lend:0,porog:0,vedett:0,szan:0,ido:0,hely:i+1,fal:0,gt:0}));
    const rac=(db,f)=>Array.from({length:db},(_,i)=>f(i));
    this.ajandek=rac(7,i=>i).flatMap(i=>[-4.6,0,4.6].filter((_,j)=>(i+j)%3!==0).map(x=>({s:(i+.55)/7*L,x,ki:0})));
    this.gyors=rac(5,i=>({s:(i+.25)/5*L,x:[-4,3.5,0,4,-3][i]}));
    this.hoember=rac(8,i=>({s:(i+.95)/8*L-14,x:[3.4,-4.4,.5,5,-2.2,-5,2,-.6][i],ki:0}));}
  auto(id){return this.autok.find(a=>a.id===id)}
  tav(s,a){const L=this.palya.hossz;let d=(s-a)%L;if(d<-L/2)d+=L;if(d>L/2)d-=L;return d}
  aktiv(){return this.autok.filter(a=>!a.ido)}
  dob(id){const a=this.auto(id);if(!a||a.ido||a.golyo<1||a.szan>0||a.porog>0)return false;a.golyo--;this.golyok.push({id,s:a.s+3,x:a.x,v:a.v+34,t:0});this.esem.push({t:'dobas',id});return true}
  nezoDob(ki,celId){const a=this.auto(celId);if(!a||a.ido)return false;const T=1.25;this.bombak.push({ki,s:a.s+a.v*T,x:kozt(-FEL+1,FEL-1,a.x+(this.rnd()-.5)*5),t:T,T});return true}
  talal(a,ki){if(a.vedett>0||a.szan>0||a.ido)return;a.v*=.4;a.porog=.9;a.vedett=5;this.esem.push({t:'talalat',id:a.id,ki})}
  gondol(a,dt){a.gt-=dt;if(a.gt>0)return;a.gt=.12+this.rnd()*.12;let cel=kozt(-5,5,a.x*.6+Math.sign(this.palya.gorb(a.s+15))*Math.min(4,Math.abs(this.palya.gorb(a.s+15))*180)*.5),kozel=99;
    for(const o of [...this.gyors,...this.ajandek])if(!o.ki){const d=this.tav(o.s,a.s);if(d>3&&d<32&&d<kozel&&Math.abs(o.x-a.x)<d*.4){kozel=d;cel=o.x}}
    for(const o of this.hoember)if(!o.ki){const d=this.tav(o.s,a.s);if(d>0&&d<20&&Math.abs(o.x-cel)<3)cel=o.x+(a.x>=o.x?3.6:-3.6)}
    for(const b of this.bombak){const d=this.tav(b.s,a.s);if(d>0&&d<26&&Math.abs(b.x-a.x)<2.6&&this.rnd()<.35)cel=b.x+(a.x>=b.x?4:-4)}
    const e=kozt(-FEL+1.4,FEL-1.4,cel)-a.x;a.st=Math.abs(e)<.5?0:kozt(-1,1,e*.5);if(a.golyo&&this.rnd()<.02&&this.autok.some(b=>b!==a&&!b.ido&&b.s-a.s>4&&b.s-a.s<40))this.dob(a.id)}
  // Kormánysegéd: az ujj kis vagy nagy mozdulatából oldalsebességet (m/s) csinál. A kanyart nagyrészt ő tartja, a fal előtt
  // finoman visszafogja a kifelé kormányzást, elengedett kormánynál a sáv közepe felé húz, a hóember mellett pedig elsegíti.
  // Aki sokáig a hófalnak nyomja az autót, azt visszahozza az útra. Gyorsítani nem tud: a gyorsítócsíkért és a belső ívért menni kell.
  // Aki 5 mp-ig hozzá sem ér a kormányhoz, az is végigmegy, csak kicsit lassabban, mint aki vezet.
  seged(a,dt){a.tetlen=a.st===0?a.tetlen+dt:0;const k=Math.sign(a.x),bent=SZEL-.45-Math.abs(a.x);
    a.sur=bent<.35&&a.st*k>.15?a.sur+dt:Math.max(0,a.sur-dt*2);if(a.sur>1.4){a.sur=0;a.vissza=.9}
    if(a.vissza>0){a.vissza-=dt;return-k*4.5}
    const laza=Math.max(0,1-Math.abs(a.st)*3);let w=a.st*10+(Math.abs(a.x)>2.5?-(a.x-k*2.5)*.8*laza:0);
    for(const o of this.hoember)if(!o.ki){const d=this.tav(o.s,a.s),e=a.x-o.x;if(d>0&&d<20&&Math.abs(e)<2.8){const f=(e||-o.x)>=0?1:-1,b=Math.max(laza,.7);w=w*(1-b)+(Math.abs(o.x+f*2.8)<SZEL-.4?f:-f)*4.5*b}}
    if(w*k>0)w=k*Math.min(Math.abs(w),Math.max(0,bent)*3);return w}
  frissit(dt){this.t+=dt;const P=this.palya,akt=this.aktiv();if(!akt.length){this.vege=true;return}
    const elso=Math.max(...akt.map(a=>a.s));
    for(const l of [this.ajandek,this.hoember])for(const o of l)if(o.ki>0)o.ki=Math.max(0,o.ki-dt);
    for(const a of this.autok){
      for(const k of ['lend','porog','vedett','fal'])a[k]=Math.max(0,a[k]-dt);
      if(a.ido){a.v+=(MAXV*.7-a.v)*dt;a.s+=a.v*dt;a.x+=(5.5-a.x)*dt;continue}
      if(a.szan>0){a.szan-=dt;const tobbi=akt.filter(b=>b!==a&&!(b.szan>0)&&elso-b.s<40).map(b=>b.s),ide=Math.min(elso-13,Math.min(...tobbi,elso)-6);const u=1-Math.max(0,a.szan)/1.7;a.s=a.sz0+(Math.max(a.sz0,ide)-a.sz0)*u*u*(3-2*u);a.x*=1-dt*2;if(a.szan<=0){a.szan=0;a.v=MAXV*.9;a.vedett=2}continue}
      if(a.gep)this.gondol(a,dt);
      const k=P.gorb(a.s),le=elso-a.s,band=akt.length>1?1+kozt(0,.13,le/240)-(le<.01?.03:0):1;
      const seg=!a.gep&&a.segit;let cel=MAXV*band*(a.gep?a.ugyes:1);if(seg&&Math.abs(a.x)>SZEL-1)cel*=.9;if(seg&&a.tetlen>5)cel*=.96;if(a.lend>0)cel*=1.38;if(a.porog>0)cel*=.35;
      a.v+=kozt(-22*dt,(a.lend>0?30:13)*dt,cel-a.v);
      a.vx+=((a.porog>0?0:seg?this.seged(a,dt):a.st*11.5)*kozt(.35,1,a.v/MAXV)-a.vx)*Math.min(1,dt*9);
      a.x+=(a.vx-k*a.v*a.v*(seg?.02:.13)-(a.st===0?a.x*.18:0))*dt;
      const h=SZEL;if(Math.abs(a.x)>h){a.x=Math.sign(a.x)*h;if(Math.abs(a.vx)>4&&!a.fal){a.v*=.78;a.fal=1.5;this.esem.push({t:'fal',id:a.id})}else a.v*=1-dt*.55;a.vx=0}
      a.s+=a.v*dt/kozt(.75,1.3,1-k*a.x);
      for(const o of this.ajandek)if(!o.ki&&Math.abs(this.tav(o.s,a.s))<2.3&&Math.abs(o.x-a.x)<2.3){o.ki=5;a.golyo=Math.min(3,a.golyo+1);this.esem.push({t:'ajandek',id:a.id,o})}
      for(const o of this.gyors)if(a.lend<.9&&Math.abs(this.tav(o.s,a.s))<2.6&&Math.abs(o.x-a.x)<2.4){a.lend=1.3;this.esem.push({t:'lendulet',id:a.id})}
      for(const o of this.hoember)if(!o.ki&&Math.abs(this.tav(o.s,a.s))<1.9&&Math.abs(o.x-a.x)<2){o.ki=6;if(!a.vedett){a.v*=.4;a.porog=.7;a.vedett=2.2}this.esem.push({t:'hoember',id:a.id,o})}
      if(elso-a.s>42&&a.s<this.cel-60){a.szan=1.7;a.sz0=a.s;a.porog=0;this.esem.push({t:'szan',id:a.id})}
      if(a.s>=this.cel){a.ido=this.t;this.kesz.push(a.id);if(this.kesz.length===1)this.elsoIdo=this.t;this.esem.push({t:'cel',id:a.id,hely:this.kesz.length})}
      else{const kr=Math.floor(Math.max(0,a.s)/P.hossz);if(kr>(a.kor||0)){a.kor=kr;this.esem.push({t:'kor',id:a.id,kor:kr})}}
    }
    for(let i=0;i<akt.length;i++)for(let j=i+1;j<akt.length;j++){const a=akt[i],b=akt[j];if(a.szan>0||b.szan>0)continue;const ds=a.s-b.s,dx=a.x-b.x;if(Math.abs(ds)<4&&Math.abs(dx)<2.6){const e=(2.6-Math.abs(dx))*(dx>=0?1:-1)*Math.min(1,dt*7);a.x=kozt(-FEL,FEL,a.x+e*.5);b.x=kozt(-FEL,FEL,b.x-e*.5);const h=ds>0?b:a;if(Math.abs(dx)<1.7&&Math.abs(ds)>2)h.v*=1-dt*1.4}}
    for(const g of this.golyok){g.t+=dt;const c=akt.filter(a=>a.id!==g.id&&a.s>g.s-1&&a.s-g.s<65).sort((p,q)=>p.s-q.s)[0];if(c)g.x+=kozt(-10*dt,10*dt,c.x-g.x);g.s+=g.v*dt;for(const a of akt)if(a.id!==g.id&&Math.abs(a.s-g.s)<2.4&&Math.abs(a.x-g.x)<1.9){this.talal(a,g.id);g.t=9;break}}
    this.golyok=this.golyok.filter(g=>g.t<1.7);
    for(const b of this.bombak){b.t-=dt;if(b.t<=0){let t=0;for(const a of akt)if(Math.abs(this.tav(b.s,a.s))<3&&Math.abs(a.x-b.x)<2.5){this.talal(a,b.ki);t=1}this.esem.push({t:'puff',b,t2:t})}}
    this.bombak=this.bombak.filter(b=>b.t>0);
    [...this.kesz.map(i=>this.auto(i)),...this.aktiv().sort((a,b)=>b.s-a.s)].forEach((a,i)=>a.hely=i+1);
    // Ha már csak robotok vannak úton, vagy az első után letelt 18 mp, vége.
    if(!this.aktiv().some(a=>!a.robot)||(this.kesz.length&&this.t-this.elsoIdo>18))this.vege=true}
  sorrend(){return[...this.autok].sort((a,b)=>a.hely-b.hely)}
}
