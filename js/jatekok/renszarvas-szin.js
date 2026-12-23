// A Rénszarvasterelés látványa: havas tisztás fenyőkkel, kivilágított karám, a Mikulás, rénszarvasok és a játékosok figurái.
// Gyorsaság: minden figura egyetlen rajzolás (összeolvasztott idomok), a rénszarvasok teste és lába két rajzolás,
// árnyék helyett lapos korong van alattuk. Így 15 játékossal és két tucat rénszarvassal is sima marad.
import * as T from '../../vendor/three.module.js';import {R,eg,hoeses,fenyok,fenykorok,egok,fuzer,Reszek,KONF} from '../vilag.js';import {figura,m,anyag} from '../allatok.js';
import {L,H,helyi,vissza} from './renszarvas-logika.js';
const V=new T.Vector3(),W=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),S=new T.Vector3();
const vaszon=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const gomb=new T.SphereGeometry(1,14,10),gombK=new T.SphereGeometry(1,8,6),heng=new T.CylinderGeometry(1,1,1,9),kup=new T.ConeGeometry(1,1,10),doboz=new T.BoxGeometry(1,1,1);
// egy csoport összes idomát egy alakzatba olvasztja, az idomok színét a csúcsokra írja
function olvaszt(G){G.updateMatrixWorld(true);const P=[],Nn=[],C=[],C2=new T.Color();G.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);const p=g.attributes.position,n=g.attributes.normal;C2.copy(o.material.color);if(o.material.emissiveIntensity&&o.material.emissive?.getHex())C2.lerp(o.material.emissive,.4);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Nn.push(n.getX(i),n.getY(i),n.getZ(i));C.push(C2.r,C2.g,C2.b)}g.dispose()});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
const SZINES=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.8});
// négylábú rénszarvas, orral a +x felé
function szarvasAlak(){const G=new T.Group(),a=0xb06f3f,b=0xf0d8b4,s=0x6b4228,agancs=0xf3ca7a;
  m(gomb,a,0,1.25,0,1.05,.68,.62,G);m(gomb,b,.15,1.02,0,.8,.45,.56,G);m(gomb,b,-.95,1.45,0,.28,.3,.3,G);
  const ny=m(gomb,a,.85,1.75,0,.36,.66,.34,G);ny.rotation.z=-.55;m(gomb,b,1.05,1.5,0,.28,.5,.3,G).rotation.z=-.5;
  m(gomb,a,1.28,2.28,0,.5,.45,.45,G);m(gomb,b,1.7,2.14,0,.36,.28,.3,G);m(gombK,0xd8344a,2.04,2.2,0,.17,.17,.17,G);
  for(const z of [-1,1]){m(gombK,0x17181f,1.57,2.44,z*.33,.09,.11,.08,G);m(gombK,0xffffff,1.62,2.49,z*.36,.033,.033,.033,G);
    const f=m(gomb,a,1.03,2.55,z*.52,.13,.3,.09,G);f.rotation.x=z*.95;m(gombK,0xf2b3bd,1.08,2.57,z*.52,.07,.19,.07,G).rotation.x=z*.95;
    const t=m(heng,agancs,1.1,3.05,z*.36,.07,.95,.07,G);t.rotation.set(z*.42,0,.28);
    for(const [x,y,zz,h,rz,rx] of [[1.2,3.05,.55,.5,-.85,.55],[.86,3.35,.55,.55,.8,.6],[.98,3.55,.56,.4,.1,.75]]){const q=m(heng,agancs,x,y,z*zz,.05,h,.05,G);q.rotation.set(z*rx,0,rz)}}
  m(heng,0xd8344a,.93,1.82,0,.41,.16,.41,G).rotation.z=-.55;m(gombK,0xffc83d,1.33,1.66,0,.12,.13,.12,G);
  return olvaszt(G)}
function labAlak(){const G=new T.Group();m(heng,0x9a5f36,0,-.35,0,.15,.72,.15,G);m(heng,0x4a2e1d,0,-.78,0,.17,.2,.17,G);return olvaszt(G)}
function mikulas(){const G=new T.Group(),p=0xd8263f,f=0xffffff,b=0xf2b693,k=0x23252e;
  for(const x of [-.35,.35]){m(gomb,k,x,.2,.12,.32,.22,.42,G);m(heng,p,x,.65,0,.27,.8,.27,G)}
  m(gomb,p,0,1.6,0,.95,1,.8,G);m(heng,k,0,1.35,0,.93,.2,.79,G);m(doboz,0xffc83d,0,1.35,.8,.36,.3,.08,G);m(gomb,f,0,.98,0,.84,.16,.72,G);
  m(gomb,b,0,2.75,0,.58,.55,.55,G);for(const s of [-1,1]){m(gombK,k,s*.22,2.86,.5,.075,.09,.06,G);m(gombK,0xe77a7a,s*.36,2.68,.46,.12,.09,.07,G);m(gomb,f,s*.2,2.52,.54,.27,.12,.12,G)}
  m(gomb,f,0,2.22,.36,.56,.56,.34,G);m(gombK,0xe88a98,0,2.68,.57,.12,.11,.1,G);
  m(heng,f,0,3.2,0,.6,.22,.6,G);m(kup,p,.08,3.68,0,.55,.9,.55,G).rotation.z=-.2;m(gombK,f,.3,4.12,0,.2,.2,.2,G);
  const test=new T.Mesh(olvaszt(G),SZINES()),K=new T.Group(),kar=new T.Group();m(gomb,p,0,.5,0,.27,.62,.27,kar);m(gomb,f,0,1.05,0,.3,.14,.3,kar);m(gomb,k,0,1.3,0,.25,.27,.22,kar);
  const karM=new T.Mesh(olvaszt(kar),test.material);karM.position.set(.82,1.95,0);K.add(test,karM);
  const bal=new T.Mesh(karM.geometry,test.material);bal.position.set(-.82,1.95,0);bal.rotation.z=2.5;K.add(bal);K.userData.kar=karM;return K}
export class Szin{
  constructor(){const sc=this.sc=new T.Scene(),cam=this.cam=new T.PerspectiveCamera(34,innerWidth/innerHeight,1,2000);this.t=0;this.figurak=new Map();this.szarvas=[];this.felirat=[];this.kameraKulcs='';
    this.eg=eg(sc,{kod:0x8393da,kodE:.0028});this.eg.nap.castShadow=false;this.ho=hoeses(sc,450,44);
    // a havas tisztás
    const fold=new T.Mesh(new T.PlaneGeometry(500,400).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xa9b9ef,roughness:1}));fold.position.y=-.06;sc.add(fold);
    const ho=vaszon(1024,576,(g,w,h)=>{g.fillStyle='#e9f1ff';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=(i*397)%w,y=(i*251)%h,r=12+(i*53)%46,a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,i%3?'#ffffffcc':'#c9d8f7aa');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)}
      g.fillStyle='#b9caf0';for(let n=0;n<14;n++){let x=(n*331)%w,y=(n*197)%h,a=n*1.7;for(let i=0;i<16;i++){a+=Math.sin(i+n)*.25;x+=Math.cos(a)*17;y+=Math.sin(a)*17;g.beginPath();g.ellipse(x-Math.sin(a)*(i%2?5:-5),y+Math.cos(a)*(i%2?5:-5),4,2.6,a,0,7);g.fill()}}});
    const mezo=new T.Mesh(new T.PlaneGeometry(2*L+1.2,2*H+1.2).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:ho,roughness:1}));sc.add(mezo);
    const hel=[];for(let i=0;i<15;i++)hel.push({x:-L-4+i*(2*L+8)/14+(i%2),y:-.05,z:-H-3.4-(i%3)*2.2,s:1.15+(i%3)*.2,l:i%2});for(const s of [-1,1])for(let i=0;i<6;i++)hel.push({x:s*(L+3.2+(i%2)*3),y:-.05,z:-H+1+i*4,s:1+(i%3)*.15,l:1});
    this.lamp=fenyok(sc,hel);for(const o of sc.children)o.castShadow=false;
    // alacsony kerítés és égősor a mező körül
    const oszlop=[],A=anyag(0x7a5238,{roughness:.9}),ho2=anyag(0xf8fbff,{roughness:1});for(let x=-L-.9;x<=L+.91;x+=(2*L+1.8)/16)oszlop.push([x,-H-.9],[x,H+.9]);for(let z=-H+1.6;z<=H-1.5;z+=(2*H-3.2)/6)oszlop.push([-L-.9,z],[L+.9,z]);
    const oi=new T.InstancedMesh(new T.CylinderGeometry(.2,.24,.9,8),A,oszlop.length),hi=new T.InstancedMesh(new T.SphereGeometry(.26,8,6),ho2,oszlop.length);oszlop.forEach(([x,z],i)=>{oi.setMatrixAt(i,M.makeTranslation(x,.4,z));hi.setMatrixAt(i,M.makeTranslation(x,.9,z))});sc.add(oi,hi);
    const izzo=[];for(let i=0;i<8;i++){const a=-L-.9+i*(2*L+1.8)/8,b=a+(2*L+1.8)/8;izzo.push(...fuzer({x:a,y:.95,z:-H-.9},{x:b,y:.95,z:-H-.9},6,.35))}egok(sc,izzo,.15);this.fk=fenykorok(sc,izzo.map(o=>({...o,s:1.3})));
    // árnyékok, gyűrűk a figurák alatt
    const kor=new T.CircleGeometry(1,24).rotateX(-Math.PI/2),tomb=(mat,n)=>{const q=new T.InstancedMesh(kor,mat,n);q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(q);return q};
    this.arny=tomb(new T.MeshBasicMaterial({color:0x34498f,transparent:true,opacity:.28,depthWrite:false}),64);this.gyuru=tomb(new T.MeshBasicMaterial({transparent:true,opacity:.78,depthWrite:false,toneMapped:false}),16);this.gyuru.setColorAt(0,new T.Color());
    // rénszarvasok
    const sm=SZINES(),resz=(g,n)=>{const q=new T.InstancedMesh(g,sm,n);q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(q);return q};this.test=resz(szarvasAlak(),40);this.lab=resz(labAlak(),160);
    this.figAnyag=SZINES();this.r=new Reszek(sc,420);
    this.mikulas=mikulas();this.mikulas.scale.setScalar(1.25);sc.add(this.mikulas);this.karam=new T.Group();sc.add(this.karam);
    // ugráló nyíl a karám bejárata előtt
    const ny=new T.Shape([[-.9,.45],[.2,.45],[.2,1.15],[1.6,0],[.2,-1.15],[.2,-.45],[-.9,-.45]].map(([x,y])=>new T.Vector2(x,y)));this.nyil=new T.Mesh(new T.ExtrudeGeometry(ny,{depth:.3,bevelEnabled:true,bevelSize:.12,bevelThickness:.12}),new T.MeshBasicMaterial({color:0xffb31f,toneMapped:false}));this.nyil.geometry.rotateX(-Math.PI/2);sc.add(this.nyil);
    // a meglepett és a boldog rénszarvas fölött felugró kép
    const kep=f=>new T.SpriteMaterial({map:vaszon(128,128,f),toneMapped:false,depthTest:false,transparent:true}),kerek=(g,c)=>{g.fillStyle='#14204a';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(64,64,52,0,7);g.fill()};
    this.jelek={riad:kep(g=>{kerek(g,'#ffd23d');g.fillStyle='#14204a';for(const x of [44,84]){g.beginPath();g.ellipse(x,48,9,13,0,0,7);g.fill()}g.beginPath();g.ellipse(64,89,15,18,0,0,7);g.fill();g.fillStyle='#ff6a7a';g.beginPath();g.ellipse(64,98,9,7,0,0,7);g.fill()}),
      haza:kep(g=>{kerek(g,'#39c46b');g.strokeStyle='#14204a';g.fillStyle='#14204a';g.lineWidth=10;g.lineCap='round';for(const x of [42,86]){g.beginPath();g.arc(x,50,9,0,7);g.fill()}g.beginPath();g.arc(64,66,28,.25,Math.PI-.25);g.stroke()})};
    for(let i=0;i<14;i++){const s=new T.Sprite(this.jelek.riad);s.visible=false;s.renderOrder=9;sc.add(s);this.felirat.push({s,e:0})}this.fi=0;
    this.karamBe({o:'j',c:0,w:4.2,m:5});this.kamera()}
  // a karámot körönként máshova rakjuk át
  karamBe(P){const k=P.o+P.w+P.m;if(k===this.kameraKulcs)return;this.kameraKulcs=k;this.P=P;const G=this.karam;G.traverse(o=>{if(o.userData.sajat)o.geometry.dispose()});G.clear();
    const fa=anyag(0x8a5530,{roughness:.85}),ho=anyag(0xf8fbff,{roughness:1}),piros=anyag(0xd8263f,{roughness:.5}),p=(u,s,y)=>{const[x,z]=vissza(P,u,s);return new T.Vector3(x,y,-z)};
    const rud=(a,b,y,r,mat)=>{const A=p(a[0],a[1],y),B=p(b[0],b[1],y),h=A.distanceTo(B),q=new T.Mesh(heng,mat);q.position.copy(A).add(B).multiplyScalar(.5);q.scale.set(r,h,r);q.quaternion.setFromUnitVectors(W.set(0,1,0),V.copy(B).sub(A).normalize());G.add(q)};
    const oszl=(u,s,h,mat)=>{const q=m(heng,mat,0,0,0,.24,h,.24,G);q.position.copy(p(u,s,h/2));m(gomb,ho,0,0,0,.36,.26,.36,G).position.copy(p(u,s,h+.05))};
    const sarok=[[P.m,-P.w],[0,-P.w],[0,P.w],[P.m,P.w]];
    for(let i=0;i<3;i++){const a=sarok[i],b=sarok[i+1];for(const y of [.55,1.15])rud(a,b,y,.11,fa);const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.7);for(let j=i?1:0;j<=n;j++)oszl(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,1.45,fa)}
    // a kapu két cukorbot-oszlopa és a szalma
    for(const s of [-P.w,P.w]){for(let i=0;i<8;i++)m(heng,i%2?piros:ho,0,0,0,.34,.42,.34,G).position.copy(p(P.m,s,.21+i*.42));m(gomb,anyag(0xffc83d,{emissive:0xffa81f,emissiveIntensity:1.2}),0,0,0,.52,.52,.52,G).position.copy(p(P.m,s,3.75))}
    for(let i=0;i<26;i++){const q=m(heng,anyag(0xe9c36a),0,0,0,.05,.9,.05,G);q.position.copy(p(.7+((i*37)%100)/100*(P.m-1.6),-P.w+.6+((i*61)%100)/100*(2*P.w-1.2),.1));q.rotation.set(Math.PI/2,0,i*2.3)}
    const padlo=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.38,depthWrite:false}));padlo.position.copy(p(P.m/2,0,.03));padlo.scale.set(P.o==='f'?2*P.w:P.m,1,P.o==='f'?P.m:2*P.w);G.add(padlo);
    // a Mikulás a karám mögött-mellett áll, a mező felé fordulva
    const mk=this.mikulas;if(P.o==='f'){mk.position.set(P.c+P.w+2,0,-H+1);mk.rotation.y=-.25}else{const x=P.o==='j'?L+1.4:-L-1.4;mk.position.set(x,0,-P.w-2);mk.rotation.y=P.o==='j'?-.55:.55}}
  // Fix, enyhén döntött kamera: a mező mindig teljesen látszik, fölötte marad hely az állásnak
  kamera(){const c=this.cam,d=new T.Vector3(0,Math.sin(.98),Math.cos(.98));c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();for(let t=30;t<170;t+=.5)for(let e=-6;e<=2;e+=.5){c.position.copy(d).multiplyScalar(t);c.position.z+=e;c.lookAt(0,0,e);c.updateMatrixWorld();let jo=true;for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]]){V.set(x*(L+1.2),z<0?2.6:0,z*(H+.9)).project(c);if(Math.abs(V.x)>.985||V.y>.74||V.y<-.975)jo=false}if(jo)return}}
  // --- játékosok
  figura(id,faj,szin,nagy){let f=this.figurak.get(id);if(f){f.nagy=nagy;return f}const G=figura(faj,szin),g=olvaszt(G),o=new T.Mesh(g,this.figAnyag);this.sc.add(o);f={o,szin:new T.Color(szin),nagy,a:0,lep:0,orom:0};this.figurak.set(id,f);return f}
  figuraKi(id){const f=this.figurak.get(id);if(!f)return;this.sc.remove(f.o);f.o.geometry.dispose();this.figurak.delete(id)}
  urit(){for(const id of [...this.figurak.keys()])this.figuraKi(id);this.szarvas.length=0;this.test.count=this.lab.count=this.arny.count=this.gyuru.count=0;for(const f of this.felirat){f.s.visible=false;f.e=0}}
  jel(x,y,tipus){const f=this.felirat[this.fi++%this.felirat.length];f.e=1;f.s.material=this.jelek[tipus];f.s.position.set(x,4.3,-y);f.s.visible=true}
  // sok játékosnál se lepje el a képet: egyszerre csak néhány meglepett arc ugrik fel
  riad(d,id){const f=this.figurak.get(id);if(this.t-(this.riadT||0)>.45&&!(f&&this.t-f.jelT<1.6)){this.riadT=this.t;if(f)f.jelT=this.t;this.jel(d.x,d.y,'riad')}this.r.szor(V.set(d.x,.4,-d.y),9,{ero:4,fel:5,m:.3,elet:.6});if(f)f.orom=1}
  haza(d,id){this.jel(d.x,d.y,'haza');this.r.szor(V.set(d.x,1.5,-d.y),30,{szin:KONF,lap:1,fel:9,ero:5,elet:1.6,m:.4});const f=this.figurak.get(id);if(f)f.orom=1}
  tuzijatek(){for(let i=-2;i<3;i++)this.r.szor(V.set(i*7,2,0),50,{szin:KONF,lap:1,fel:13,ero:8,elet:2.8,m:.45})}
  // v: a szabályok állapota; a rénszarvasokat és a figurákat a helyükre teszi
  mozog(v,dt,{nyil=false,futty=false,orul=false}={}){const t=this.t;this.karamBe(v.P);let a=0,n=0;const arny=(x,z,s)=>this.arny.setMatrixAt(a++,M.compose(V.set(x+.2,.05,z+.2),Q.identity(),S.set(s,1,s)));
    v.k.forEach(p=>{const f=this.figurak.get(p.id);if(!f)return;const s=f.nagy,seb=Math.hypot(p.vx,p.vy);if(seb>.6){const cel=Math.atan2(p.vx,-p.vy);let d=cel-f.a;d=Math.atan2(Math.sin(d),Math.cos(d));f.a+=d*Math.min(1,dt*12)}else f.a+=(0-Math.atan2(Math.sin(f.a),Math.cos(f.a)))*Math.min(1,dt*2);
      f.lep+=dt*(3+seb*1.1);f.orom=Math.max(0,f.orom-dt*1.8);const ug=seb>.6?Math.abs(Math.sin(f.lep))*.35:0,o=f.o;o.position.set(p.x,ug*s+Math.sin(f.orom*Math.PI)*1.3+(orul?Math.abs(Math.sin(t*6+n))*1.1:0),-p.y);o.rotation.set(seb>.6?.14:0,f.a,seb>.6?Math.sin(f.lep)*.1:0);o.scale.setScalar(s*(1+Math.sin(f.orom*Math.PI)*.18));
      arny(p.x,-p.y,.9*s);this.gyuru.setMatrixAt(n,M.compose(V.set(p.x,.07,-p.y),Q,S.set(1.35*s,1,1.35*s)));this.gyuru.setColorAt(n,f.szin);n++});
    this.gyuru.count=n;this.gyuru.instanceMatrix.needsUpdate=true;if(this.gyuru.instanceColor)this.gyuru.instanceColor.needsUpdate=true;
    let i=0;for(const d of v.d){const seb=Math.hypot(d.vx,d.vy),u=this.szarvas[d.i]||(this.szarvas[d.i]={a:d.a,lep:d.lep||0});let k=d.a-u.a;k=Math.atan2(Math.sin(k),Math.cos(k));u.a+=k*Math.min(1,dt*9);u.lep+=dt*(seb>.3?5+seb*1.6:1.5);
      const fut=Math.min(1,seb/3),y=fut*Math.abs(Math.sin(u.lep))*.3+(d.bent&&orul?Math.abs(Math.sin(t*7+d.i))*.8:0),s=1.05;M.compose(V.set(d.x,y,-d.y),Q.setFromEuler(E.set(0,u.a,fut*Math.sin(u.lep*2)*.07,'YZX')),S.setScalar(s));this.test.setMatrixAt(i,M);
      for(let j=0;j<4;j++){const lx=j<2?.58:-.58,lz=j%2?.34:-.34,leng=fut*Math.sin(u.lep+(j<2?0:Math.PI)+(j%2?.5:0))*.75;N.compose(V.set(lx,.9,lz),Q.setFromEuler(E.set(0,0,leng)),S.setScalar(1));this.lab.setMatrixAt(i*4+j,N.premultiply(M))}
      arny(d.x,-d.y,1.05);i++}
    this.test.count=i;this.lab.count=i*4;this.test.instanceMatrix.needsUpdate=this.lab.instanceMatrix.needsUpdate=true;this.arny.count=a;this.arny.instanceMatrix.needsUpdate=true;
    const P=v.P,[nx,nz]=vissza(P,P.m+2.4+Math.abs(Math.sin(t*4))*1.2,0);this.nyil.visible=nyil;this.nyil.position.set(nx,.5,-nz);this.nyil.rotation.y=P.o==='j'?0:P.o==='b'?Math.PI:Math.PI/2;this.nyil.scale.setScalar(1.25);
    const mk=this.mikulas,kar=mk.userData.kar;kar.rotation.z=futty?-.35+Math.sin(t*9)*.5:-.5+Math.sin(t*3)*.35;mk.position.y=futty||orul?Math.abs(Math.sin(t*7))*.6:0}
  frissit(dt){this.t+=dt;this.eg.frissit(this.t,this.cam);this.ho(this.t,V.set(0,14,0));this.lamp(this.t);this.fk(this.t);this.r.frissit(dt);for(const f of this.felirat){if(!f.s.visible)continue;f.e-=dt*1.1;f.s.position.y+=dt*1.4;const q=Math.min(1,(1-f.e)*7);f.s.scale.setScalar(1.75*q);if(f.e<=0)f.s.visible=false}}
}
