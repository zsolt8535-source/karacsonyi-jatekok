// Nagy meglepetések: pár gombnyomás után maguktól jönnek, a végén tűzijátékos finálé. Mind azt mutatja, amit a felvett mondata mond.
// Egyszerre egy fut; a kulcsa 'meg', a rendrakás (rendbe) a végén vagy félbeszakításkor mindent visszatesz.
import * as T from '../../vendor/three.module.js';import {m,anyag} from '../allatok.js';import {KONF} from '../vilag.js';
import * as A from './hobuli-alakok.js';
export const MEGLEPETESEK=['csuszas','lapitas','torta','nagyi','szakall'];
// [mikor szólal meg a bemondó a jelenet elejéhez képest, a jelenet hossza]
const IDO={csuszas:[.3,5.8],lapitas:[0,6.2],torta:[1.15,6.2],nagyi:[.2,6],szakall:[.6,6.6],finale:[.2,8.6]};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),vel=(a,b)=>a+Math.random()*(b-a),lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sima=q=>q*q*(3-2*q);
const pont=()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),a=g.createRadialGradient(32,32,2,32,32,30);a.addColorStop(0,'#fff');a.addColorStop(.45,'#ffffffdd');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)};

export class Meglepetesek{
  constructor(S){this.S=S;this.nev=null;const sc=S.sc,ho=anyag(A.HO,{roughness:.9});
    // óriás hógolyó kavicsokkal és gallyakkal, hogy látsszon, hogy gurul
    const L=this.labda=new T.Group();const g=m(A.gomb,ho,0,0,0,3.1,3.1,3.1,L);g.castShadow=false;
    for(let i=0;i<22;i++){const y=1-(i+.5)/11,r=Math.sqrt(1-y*y),a=i*2.4,p=V(Math.cos(a)*r,y,Math.sin(a)*r).multiplyScalar(3.08);
      m(i%3?A.gombK:A.heng,anyag(i%3?0x5b6270:0x6b4a2f),p.x,p.y,p.z,i%3?.26:.09,i%3?.2:1,i%3?.26:.09,L)}
    L.visible=false;sc.add(L);
    // háromemeletes torta
    const K=this.torta=new T.Group();[[1.15,.6,-.55,0xc4813c],[1.18,.16,-.2,0xffffff],[.85,.55,.12,0xff8fb8],[.88,.14,.42,0xffffff],[.55,.45,.7,0xc4813c],[.58,.12,.95,0xffffff]].forEach(([r,h,y,c])=>m(A.heng,anyag(c,{roughness:.5}),0,y,0,r,h,r,K));
    m(A.gombK,anyag(0xd8263f,{roughness:.3}),0,1.18,0,.24,.24,.24,K);for(let i=0;i<8;i++)m(A.gombK,anyag(0xffffff),Math.cos(i*.785)*.95,-.2,Math.sin(i*.785)*.95,.25,.25,.25,K);K.visible=false;sc.add(K);
    // hab a Mikulás képén (a fejéhez tartozik, együtt mozog vele)
    const H=this.hab=new T.Group(),feher=anyag(0xffffff,{roughness:.35,emissive:0x555a66}),krem=anyag(0xffd3e2,{roughness:.35,emissive:0x44222c});
    [[0,-.05,.62,.5,.42,.3],[-.38,.2,.5,.26,.3,.2],[.36,-.22,.55,.3,.26,.22],[.1,.42,.5,.24,.2,.2],[-.15,-.55,.6,.42,.36,.26],[.3,-.75,.45,.24,.3,.2],[-.42,-.3,.5,.22,.4,.18],[.45,.22,.42,.2,.24,.18]].forEach(([x,y,z,a,b,c],i)=>m(A.gombK,i%3===2?krem:feher,x,y,z,a,b,c,H));
    m(A.gombK,anyag(0xd8263f,{roughness:.3}),0,-.02,.98,.16,.16,.16,H);H.visible=false;S.miki.fej.add(H);
    this.lopott=A.szakallAlak(sc);const perem=anyag(0x7f8cb5,{roughness:1});
    // bajusz és száj is, hogy szakállnak látsszon, ne hógolyónak
    for(const x of [-1,1])m(A.gombK,anyag(A.HO),x*.3,.4,.36,.42,.17,.16,this.lopott).rotation.z=x*.25;m(A.gombK,anyag(0xc0303f),0,.17,.38,.2,.13,.08,this.lopott);
    for(const c of [...this.lopott.children].slice(0,4)){const q=c.clone();q.material=perem;q.position.z-=.2;q.scale.multiplyScalar(1.17);this.lopott.add(q)}this.lopott.visible=false;
    // tűzijáték: előre elkészített pontfelhők és felszálló rakéták
    const tex=pont();this.tuzek=Array.from({length:14},()=>{const n=110,geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
      const o=new T.Points(geo,new T.PointsMaterial({map:tex,size:.8,transparent:true,depthWrite:false,toneMapped:false,fog:false}));o.visible=false;o.frustumCulled=false;o.renderOrder=9;sc.add(o);return{o,v:new Float32Array(n*3),e:0,d:1}});this.tu=0;
    this.raketa=new T.Sprite(new T.SpriteMaterial({map:tex,color:0xfff2b0,transparent:true,depthWrite:false,toneMapped:false,fog:false}));this.raketa.scale.setScalar(1.3);this.raketa.visible=false;sc.add(this.raketa)}
  get aktiv(){return this.nev!==null}
  // visszaadja, hány másodperc múlva szólaljon meg a bemondó
  indit(nev){const S=this.S,[kesl,ido]=IDO[nev];S.b.alaphelyzet();for(const s of S.mind)s.t={};this.nev=nev;this['m_'+nev]();S.vegul('meg',ido,()=>this.rendbe());return kesl}
  rendbe(){const S=this.S,b=S.b;this.nev=null;
    for(const s of S.mind){s.hx=s.ox;s.hz=s.oz;s.ry=-s.ox*.025;delete s.t.fut;delete s.t.kanalaz;delete s.t.fenek;delete s.t.palacsinta;delete s.t.tanc}
    this.labda.visible=this.torta.visible=this.hab.visible=this.lopott.visible=false;this.hab.scale.setScalar(1);S.miki.szakall.visible=true;S.nagyi.kanal.scale.setScalar(1);
    b.hoemberHaza();for(const o of [b.haz.G,b.ajandek.G,b.tramb.G,b.bors.G])o.scale.setScalar(1);this.raketa.visible=false;S.eg.nap.intensity=2.7;S.kozelit(null)}
  urit(){this.nev=null;for(const t of this.tuzek){t.e=0;t.o.visible=false}this.raketa.visible=false}
  // --- 1. a Mikulás elcsúszik és a fenekén szánkázik körbe
  m_csuszas(){const S=this.S,M=S.miki,ut=new T.CatmullRomCurve3([[M.ox,M.oz],[-11,1.5],[-7,7],[0,8],[7,7.4],[11,2.5],[6,-.8],[0,7.8],[-8,5.5],[M.ox,M.oz]].map(([x,z])=>V(x,0,z)));
    S.indul(M,'meglep',.7);M.vy=10;S.hang('boing');S.kozelit(V(M.x*.5,3,0),.25);
    S.kesobb(.6,()=>{S.hang('huppan');S.hang('szan');S.indul(M,'fenek',4.3);S.razas=.5;
      S.anim('meg',4.3,(q,dt,t)=>{const p=ut.getPoint(q);M.x=M.hx=p.x;M.z=M.hz=p.z;M.ry=t*7;S.kozelit(V(p.x*.55,2.4,p.z*.5),.32);
        if(Math.random()<dt*45)S.r.szor(V(p.x,.3,p.z),3,{ero:5,fel:4,m:.32,elet:.8});
        for(const s of S.mind)if(s!==M&&s.y===0&&Math.hypot(s.x-p.x,s.z-p.z)<2.7){s.vy=11;S.indul(s,'meglep',.8);S.hang('boing')}},
      ()=>{M.ry=-M.ox*.025;M.vy=9;S.poff(M,34);S.hang('pukk');S.hang('hoho');S.kozelit(null);for(const s of S.jatekos.values())S.indul(s,'nevet',.9)})},'meg')}
  // --- 2. óriás hógolyó gurul át mindenen, mindenki lapos lesz, aztán visszapattan
  m_lapitas(){const S=this.S,L=this.labda,b=S.b,volt=new Set(),targyak=[b.haz.G,b.ajandek.G,b.tramb.G,b.bors.G,b.hoember.G],alap=targyak.map(o=>o.scale.x),VISSZA=5.1;
    for(const s of S.mind)S.indul(s,'meglep',1.4);L.position.set(-30,3,2.2);
    S.kesobb(.9,()=>{L.visible=true;S.hang('huppan');
      S.anim('meg',3.8,(q,dt,t)=>{const x=-25+q*50;L.position.set(x,3+Math.abs(Math.sin(t*9))*.25,2.2);L.rotation.z=-x/3.1;S.razas=Math.max(S.razas,.55);S.hang('huppan');
        if(Math.random()<dt*30)S.r.szor(V(x,.4,2.2),4,{ero:6,fel:5,m:.34,elet:.9});
        for(const s of S.mind)if(!volt.has(s)&&x>s.x-1.6){volt.add(s);S.indul(s,'palacsinta',VISSZA-.9-t);S.hang('puff');S.poff(s,10)}
        targyak.forEach((o,i)=>{if(!volt.has(o)&&x>o.position.x-1.6){volt.add(o);o.scale.set(alap[i]*1.35,alap[i]*.16,alap[i]*1.35);S.hang('doboz')}})},()=>{L.visible=false})},'meg');
    S.kesobb(VISSZA-.25,()=>{S.hang('boing');S.hang('nagy');targyak.forEach((o,i)=>S.anim('meg',.6,q=>{const y=.16+.84*sima(q)+Math.sin(q*Math.PI*2.5)*(1-q)*.45,x=1.35-.35*q;o.scale.set(alap[i]*x,alap[i]*y,alap[i]*x)},()=>o.scale.setScalar(alap[i])))},'meg');
    S.kesobb(VISSZA+.2,()=>{S.hang('nevet');for(const s of S.mind)if(s.y===0)s.vy=8},'meg')}
  // --- 3. torta a Mikulás képébe
  m_torta(){const S=this.S,M=S.miki,K=this.torta,arc=V();M.hx=0;M.hz=8;M.ry=0;M.vy=9;S.hang('boing');S.kozelit(V(0,3.3,8),.6);
    const kep=()=>{M.fej.updateWorldMatrix(true,false);return arc.set(0,-.1,1).applyMatrix4(M.fej.matrixWorld)};
    S.kesobb(.45,()=>{K.visible=true;K.scale.setScalar(1.25);const a=V(-11,2.5,9);S.hang('dobas');
      S.anim('meg',.75,q=>{S.iv(K,a,kep(),q,2.5);K.rotation.set(q*6.283,0,q*-12.566)},()=>{K.visible=false;this.hab.visible=true;S.razas=1.1;S.hang('pukk');S.hang('puff');
        const p=kep().clone();S.r.szor(p,90,{szin:['#ffffff','#ffffff','#ffd3e2','#c4813c','#d8263f'],ero:9,fel:6,m:.34,elet:1.4});
        S.indul(M,'szedul',2.4);S.indul(M,'meglep',.9);for(const s of S.jatekos.values())S.indul(s,'nevet',1.8)})},'meg');
    S.kesobb(2.1,()=>{S.indul(M,'tapogat',2.4);S.hang('nevet')},'meg');
    S.kesobb(1.3,()=>S.anim('meg',3,(q,dt)=>{if(Math.random()<dt*16){const p=kep();S.r.szor(V(p.x+vel(-.5,.5),p.y-vel(.2,.9),p.z),1,{ero:.5,fel:0,m:.2,elet:.9})}},()=>{}),'meg');
    S.kesobb(4.5,()=>{S.hang('nyam');S.indul(M,'nevet',1.4);S.anim('meg',.9,q=>this.hab.scale.setScalar(Math.max(.001,1-q)),()=>{this.hab.visible=false;S.csillam(S.fejHely(M),25);S.hang('csiri')})},'meg');
    S.kesobb(5.3,()=>{M.hx=M.ox;M.hz=M.oz;M.ry=-M.ox*.025;M.vy=7;S.kozelit(null)},'meg')}
  // --- 4. a nagyi a fakanállal végigkergeti a társaságot
  m_nagyi(){const S=this.S,N=S.nagyi,D=5.2,l=[...S.jatekos.values(),S.miki,S.papa],koz=Math.min(.62,4.2/l.length),indul=Math.PI*.9,mind=[...l,N];
    N.kanal.scale.setScalar(1.9);S.hang('hoho');S.indul(N,'kanalaz',D+.3);for(const s of l){S.indul(s,'fut',D+.3);S.indul(s,'meglep',.8)}
    const hol=(u,p)=>p.set(Math.cos(u)*11,0,.6+Math.sin(u)*4.4),p=V(),honnan=mind.map(s=>V(s.x,0,s.z));let puff=0;
    S.anim('meg',D,(q,dt,t)=>{const u=indul+q*Math.PI*2.5,w=sima(lim(t/.8));
      mind.forEach((s,i)=>{const a=s===N?u-(l.length+.6)*koz:u-i*koz;hol(a,p);p.lerpVectors(honnan[i],p,w);const dx=p.x-s.x,dz=p.z-s.z;s.x=s.hx=p.x;s.z=s.hz=p.z;if(Math.hypot(dx,dz)>.02)s.ry=Math.atan2(dx,dz)});
      if((puff+=dt)>.22){puff=0;S.r.szor(V(N.x,.3,N.z),6,{ero:3,fel:3,m:.3,elet:.6});const s=l[Math.random()*l.length|0];if(s&&s.y===0){s.vy=9;S.hang('boing')}S.hang('doboz')}
      S.kozelit(V(N.x*.3,2.8,0),.16)},
    ()=>{for(const s of mind){s.hx=s.ox;s.hz=s.oz;s.ry=-s.ox*.025;s.vy=7}N.kanal.scale.setScalar(1);S.hang('nevet');S.kozelit(null)})}
  // --- 5. a hóember ellopja a Mikulás szakállát
  m_szakall(){const S=this.S,M=S.miki,H=S.b.hoember,G=H.G,sz=this.lopott,itt=G.position.clone(),mellette=V(M.ox+2.5,0,M.oz+1.4),elol=V(1.8,0,8),szaj=V(),arc=V();
    // a botkezével magasra tartja és lengeti: a fehér hóember előtt nem látszana
    const fent=()=>szaj.set(G.position.x+1.8,G.position.y+3.8,G.position.z+.5),mikiArc=()=>{M.fej.updateWorldMatrix(true,false);return arc.set(0,-.62,.5).applyMatrix4(M.fej.matrixWorld)};
    const ugral=(a,b,ido,db,vege)=>S.anim('meg',ido,q=>{G.position.lerpVectors(a,b,q);G.position.y=Math.abs(Math.sin(q*Math.PI*db))*1.5;G.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)*Math.sin(q*Math.PI)*.45},()=>{G.position.copy(b);vege?.()});
    S.kozelit(V(0,3,-1),.3);S.hang('boing');
    ugral(itt,mellette,1.2,3,()=>{S.hang('csiri');M.szakall.visible=false;sz.visible=true;const a=mikiArc().clone();S.indul(M,'meglep',1);M.vy=10;
      S.anim('meg',.45,q=>{H.kar[1].rotation.z=q*.4;S.iv(sz,a,fent(),q,1.5);sz.scale.setScalar(M.alap*1.15);sz.rotation.z=q*6.283},()=>{S.hang('hoho');
        // elszalad vele előre, ott riszálja magát, a Mikulás meg utána
        ugral(mellette,elol,1.1,3,()=>S.anim('meg',1.4,(q,dt,t)=>{G.position.y=Math.abs(Math.sin(t*9))*.7;G.rotation.y=Math.sin(t*7)*.4;H.fej.rotation.z=Math.sin(t*9)*.3},()=>{H.fej.rotation.z=0;
          H.kar[1].rotation.z=0;const c=sz.position.clone();S.hang('dobas');S.anim('meg',.7,q=>{S.iv(sz,c,mikiArc(),q,3);sz.rotation.z=(1-q)*6.283},()=>{sz.visible=false;M.szakall.visible=true;S.csillam(S.fejHely(M),30);S.hang('csiri')});
          ugral(G.position.clone(),itt,1,3,()=>{G.rotation.y=-.3})}));
        S.indul(M,'fut',2.6);M.hx=-1.8;M.hz=7.4;M.ry=1.1;S.kozelit(V(0,2.8,7.5),.5);S.kesobb(2.6,()=>{M.hx=M.ox;M.hz=M.oz;M.ry=-M.ox*.025},'meg')});
      S.anim('meg',2.9,()=>{if(sz.visible&&M.t.fut){const t=S.t;H.kar[1].rotation.z=.4+Math.sin(t*11)*.25;sz.position.copy(fent());sz.position.y+=Math.sin(t*11)*.35;sz.rotation.set(0,0,Math.sin(t*11)*.5)}},()=>{})});
    S.kesobb(4.6,()=>{S.kozelit(null);S.indul(M,'nevet',1.6);S.hang('nevet')},'meg')}
  // --- finálé: tűzijáték, mindenki táncol
  m_finale(){const S=this.S,D=8.4,R=this.raketa;let kov=.15,n=0,cel=null,t0=0;const a=V();
    S.kozelit(V(0,6.2,-4),.22);S.mind.forEach((s,i)=>{S.indul(s,'tanc',D);s.stilus=i%3});S.hang('tancdal');
    S.anim('meg',D,(q,dt,t)=>{S.eg.nap.intensity=2.7-1.5*lim(t*2)*lim((D-t)*2);
      if(!cel&&t>=kov&&t<D-1.4){cel=V(vel(-11,11),vel(6.8,9.8),vel(-7,-2));a.set(cel.x*.8,0,cel.z);t0=t;R.visible=true}
      if(cel){const k=(t-t0)/.34;R.position.lerpVectors(a,cel,Math.min(1,k));if(k>=1){R.visible=false;this.robban(cel,n);if(n%2)this.robban(V(-cel.x+vel(-2,2),vel(6.5,9.8),vel(-7,-2)),n+2);S.razas=Math.max(S.razas,.3);S.hang('pukk');if(n%3===2)S.hang('csiri');n++;cel=null;kov=t+.12}}
      if(Math.random()<dt*22)S.r.szor(V(vel(-13,13),11,vel(-3,5)),1,{szin:KONF,lap:1,ero:1,fel:0,m:.34,elet:2});
      if(Math.random()<dt*5){const l=S.mind,s=l[Math.random()*l.length|0];if(s.y===0)s.vy=vel(7,12)}},
    ()=>{for(const s of S.mind){s.vy=9;S.indul(s,'nevet',1.2)}S.hang('nevet');S.kozelit(null)})}
  robban(p,n){const t=this.tuzek[this.tu++%this.tuzek.length],P=t.o.geometry.attributes.position,ero=vel(6,9);
    for(let i=0;i<P.count;i++){const y=1-2*(i+.5)/P.count,r=Math.sqrt(1-y*y),a=i*2.39996,k=ero*(i%5?1:.55);P.setXYZ(i,p.x,p.y,p.z);t.v[i*3]=Math.cos(a)*r*k;t.v[i*3+1]=y*k;t.v[i*3+2]=Math.sin(a)*r*k*.6}
    t.o.material.color.setHex([0xffd23d,0xff4d6a,0x5ad1ff,0x6dff8a,0xff7ae0,0xffffff][n%6]);t.e=t.d=1.7;t.o.visible=true}
  frissit(dt){for(const t of this.tuzek){if(!t.o.visible)continue;if((t.e-=dt)<=0){t.o.visible=false;continue}const P=t.o.geometry.attributes.position,a=P.array,f=Math.exp(-dt*2.1);
      for(let i=0;i<a.length;i+=3){t.v[i]*=f;t.v[i+1]=t.v[i+1]*f-4.5*dt;t.v[i+2]*=f;a[i]+=t.v[i]*dt;a[i+1]+=t.v[i+1]*dt;a[i+2]+=t.v[i+2]*dt}
      P.needsUpdate=true;const q=t.e/t.d;t.o.material.opacity=Math.min(1,q*2);t.o.material.size=.8+q*.9}}
}
