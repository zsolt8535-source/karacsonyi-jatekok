// „Sarki hatpróba” látványa: befagyott tó a falu előtt, rajta pályánként más: jégtáblák, kerek jégszínpad,
// futárpálya, színes csempék, tükörjég. A figurák alatt színes karika és árnyék, hogy ugrás közben is látsszon, hol vannak.
import * as T from '../../vendor/three.module.js';import {eg,hoeses,fenyok,haz,nagyFa,Reszek,vel,fenykorok,fuzer,egok,KONF} from '../vilag.js';import {anyag,m} from '../allatok.js';import {konnyuFigura,mozdul} from './hogolyo-szin.js';import {W,H,R,SZINEK,RACS,KOR,SZAN,RAKTAR} from './hatproba-logika.js';
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color();
const kozt=(a,b,c)=>Math.max(a,Math.min(b,c)),NAGY=.82;
const teglalap=(w,h,r)=>{const k=new T.Shape();k.moveTo(-w+r,-h);k.lineTo(w-r,-h);k.quadraticCurveTo(w,-h,w,-h+r);k.lineTo(w,h-r);k.quadraticCurveTo(w,h,w-r,h);k.lineTo(-w+r,h);k.quadraticCurveTo(-w,h,-w,h-r);k.lineTo(-w,-h+r);k.quadraticCurveTo(-w,-h,-w+r,-h);return k};
const fektet=g=>{g.rotateX(-Math.PI/2);return g};

export class Szin{
  constructor(){const sc=this.sc=new T.Scene();this.t=0;this.f=new Map();this.pa=null;
    this.eg=eg(sc,{kodE:.0022,kod:0xb4bce6});const s=this.eg.nap.shadow.camera;s.left=-26;s.right=26;s.top=20;s.bottom=-20;s.far=150;this.eg.nap.position.set(-28,54,24);this.cam=new T.PerspectiveCamera(28,16/9,5,900);this.ho=hoeses(sc,340,34);this.r=new Reszek(sc,600);
    // havas part, közepén a tó helye kivágva
    const part=teglalap(120,85,4),lyuk=teglalap(W+1.8,H+1.4,3.2);part.holes.push(lyuk);const hf=new T.Mesh(fektet(new T.ShapeGeometry(part,12)),new T.MeshStandardMaterial({color:0xc3d2f2,roughness:1}));hf.receiveShadow=true;sc.add(hf);
    const viz=this.viz=new T.Mesh(fektet(new T.PlaneGeometry(2*W+8,2*H+7)),new T.MeshStandardMaterial({color:0x1d4f8f,roughness:.15,metalness:.25}));viz.position.y=-1.25;viz.receiveShadow=true;sc.add(viz);
    const fal=new T.MeshStandardMaterial({color:0x8fb4e8,roughness:.6});for(const[x,z,w,d]of[[0,-H-1.65,2*W+4,.5],[0,H+1.65,2*W+4,.5],[-W-2.05,0,.5,2*H+2.8],[W+2.05,0,.5,2*H+2.8]]){const o=m(new T.BoxGeometry(1,1,1),fal,x,-.75,z,w,1.45,d,sc);o.castShadow=false;o.receiveShadow=true}
    const kp=lyuk.getSpacedPoints(80),ku=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({color:0xdde7fd,roughness:1}),kp.length);kp.forEach((p,i)=>{const b=(i*7%5)*.09;ku.setMatrixAt(i,M.compose(V.set(p.x*1.03,.02,-p.y*1.06),Q.identity(),S.set(.85+b,.42+b*.7,.85+b)))});ku.castShadow=ku.receiveShadow=true;sc.add(ku);
    // fedett jég (a fallal határolt pályákhoz)
    this.fed=new T.Mesh(fektet(new T.ShapeGeometry(teglalap(W+1.8,H+1.4,3.2),10)),new T.MeshStandardMaterial({color:0xaebfe8,roughness:1}));this.fed.position.y=-.005;this.fed.receiveShadow=true;sc.add(this.fed);
    // falu és erdő
    for(const[x,z,c,s2,ry]of[[-16.5,-H-9,0x9a4b3c,1.2,.22],[-8.6,-H-11,0x3f6f8f,1.1,.08],[9,-H-11,0x8a5a2f,1.15,-.08],[17,-H-9,0x5d7a45,1.2,-.22]]){const o=haz(c,s2);o.position.set(x,0,z);o.rotation.y=ry;sc.add(o)}
    this.fa=nagyFa();this.fa.scale.setScalar(.74);this.fa.position.set(0,0,-H-9);sc.add(this.fa);
    const fh=[];for(let i=0;i<900&&fh.length<46;i++){const x=vel(-46,46),z=vel(-H-30,H+5);if(z>-H-14&&Math.abs(x)<W+8+Math.max(0,z+4)*.3)continue;if(fh.some(q=>(q.x-x)**2+(q.z-z)**2<16))continue;fh.push({x,z,y:0,s:vel(1.3,1.9),l:fh.length%2===0})}this.lamp=fenyok(sc,fh);
    const op=[];for(let i=0;i<=5;i++)op.push({x:(i/2.5-1)*(W+3.4),z:-H-3.6});const rud=new T.InstancedMesh(new T.CylinderGeometry(.13,.16,5.2,8),anyag(0x5a3a2c),op.length);rud.castShadow=true;op.forEach((o,i)=>rud.setMatrixAt(i,M.makeTranslation(o.x,2.6,o.z)));sc.add(rud);const fz=[];for(let i=1;i<op.length;i++)fz.push(...fuzer({...op[i-1],y:5.1},{...op[i],y:5.1},9,.9));egok(sc,fz,.17);this.kor=fenykorok(sc,fz.map(o=>({...o,s:1.7})));
    const tomb=(g,a,n,{arny=false,kap=false,szin=false,ro=0}={})=>{const q=new T.InstancedMesh(g,a,n);q.castShadow=arny;q.receiveShadow=kap;q.renderOrder=ro;q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);if(szin)q.setColorAt(0,C.set(0xffffff));sc.add(q);return q};
    // csempék / jégtáblák
    this.csempe=tomb(new T.BoxGeometry(1,.7,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.45}),60,{kap:true,arny:true,szin:true});this.sully=new Float32Array(60);
    // kerek színpad a botos és a koronás pályához
    const szinpad=this.szinpad=new T.Group();m(new T.CylinderGeometry(1,1.04,1.1,64),anyag(0x9fc6ee,{roughness:.35}),0,-.56,0,1,1,1,szinpad);const teteje=m(new T.CircleGeometry(1,64),anyag(0xdcebff,{roughness:.55}),0,.002,0,1,1,1,szinpad);teteje.rotation.x=-Math.PI/2;teteje.receiveShadow=true;const perem=m(new T.TorusGeometry(1,.028,10,80),anyag(0xe8384f),0,0,0,1,1,1,szinpad);perem.rotation.x=Math.PI/2;const gyur=m(new T.RingGeometry(.5,.53,64),anyag(0xb9d4f6),0,.01,0,1,1,1,szinpad);gyur.rotation.x=-Math.PI/2;sc.add(szinpad);
    // forgó cukorbot: piros-fehér szakaszok; a magas bot zöld-arany
    const bot=(c1,c2,y,hossz,vast)=>{const G=new T.Group(),db=14;for(let i=0;i<db;i++){const q=m(new T.CylinderGeometry(vast,vast,1,14),anyag(i%2?c1:c2,{roughness:.4}),-hossz+(i+.5)*(2*hossz/db),y,0,1,2*hossz/db,1,G);q.rotation.z=Math.PI/2}for(const o of[-1,1])m(new T.SphereGeometry(vast*1.5,14,10),anyag(c1),o*hossz,y,0,1,1,1,G);G.visible=false;sc.add(G);return G};
    this.rudA=bot(0xe8384f,0xffffff,.55,KOR.bot+.3,.3);this.rudF=bot(0x1f8f4e,0xffd04a,2.55,KOR.bot+.3,.26);this.oszlop=m(new T.CylinderGeometry(.55,.7,3,20),anyag(0xe8384f),0,1.3,0,1,1,1,sc);this.oszlop.visible=false;
    // görgetegek, pingvinek
    this.golyo=tomb(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xf4f8ff,roughness:.9,flatShading:true}),48,{arny:true});
    this.pingvin=[];for(let i=0;i<8;i++){const G=new T.Group(),fek=anyag(0x20263c,{roughness:.6});m(new T.SphereGeometry(1,20,14),fek,0,.55,0,1.15,.6,.68,G);m(new T.SphereGeometry(1,16,12),anyag(0xffffff),.05,.38,0,.95,.45,.6,G);m(new T.SphereGeometry(.45,16,12),fek,1.05,.85,0,1,1,1,G);const cs=m(new T.ConeGeometry(.16,.45,10),anyag(0xffa02b),1.55,.8,0,1,1,1,G);cs.rotation.z=-Math.PI/2;for(const o of[-1,1]){m(new T.SphereGeometry(.1,8,6),anyag(0xffffff,{emissive:0x666666}),1.35,1.03,o*.22,1,1,1,G);const sz=m(new T.SphereGeometry(1,10,8),fek,-.1,.55,o*.72,.55,.12,.3,G);sz.rotation.x=o*.5;m(new T.BoxGeometry(.4,.12,.26),anyag(0xffa02b),-1.2,.2,o*.3,1,1,1,G)}G.traverse(q=>{if(q.isMesh)q.castShadow=true});G.visible=false;sc.add(G);this.pingvin.push(G)}
    // csillagok
    const cs=new T.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,r=i%2?.36:.8;i?cs.lineTo(Math.cos(a)*r,Math.sin(a)*r):cs.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const cg=new T.ExtrudeGeometry(cs,{depth:.22,bevelEnabled:true,bevelSize:.06,bevelThickness:.08,bevelSegments:2});cg.translate(0,0,-.11);
    this.csill=tomb(cg,new T.MeshStandardMaterial({color:0xffffff,roughness:.3,metalness:.3,emissive:0x5a3c00}),40,{arny:true,szin:true});
    // futár: ajándékhalmok és a szán
    const ajandek=(c,s2)=>{const G=new T.Group(),B=new T.BoxGeometry(1,1,1),ar=anyag(0xffd04a,{roughness:.4});m(B,c,0,.5,0,1,1,1,G);m(B,ar,0,.51,0,.2,1.04,1.04,G);m(B,ar,0,.51,0,1.04,1.04,.2,G);G.scale.setScalar(s2);return G};this.ajandek=ajandek;
    const futar=this.futar=new T.Group();for(const r of RAKTAR){const G=new T.Group(),sz=[0xe8384f,0x2f9bff,0x39c46b,0x9b6bff,0xff7ad1];for(const[i,[x,y,z]]of[[0,[-.75,0,0]],[1,[.75,0,.2]],[2,[0,0,-.7]],[3,[0,.95,-.2]],[4,[.1,0,.8]]]){const a=ajandek(sz[i],.95);a.position.set(x,y,z);a.rotation.y=i*.7;G.add(a)}const g=m(new T.RingGeometry(1.55,1.85,40),new T.MeshBasicMaterial({color:0x7dffb0,transparent:true,opacity:.75,depthWrite:false}),0,.03,0,1,1,1,G);g.rotation.x=-Math.PI/2;G.position.set(r.x,0,-r.y);futar.add(G)}
    const szan=new T.Group(),pir=anyag(0xc92c3f,{roughness:.45}),ar=anyag(0xffd04a,{roughness:.3,metalness:.4}),B=new T.BoxGeometry(1,1,1);m(B,pir,0,.75,0,3.2,.35,1.7,szan);m(B,pir,-1.55,1.35,0,.3,1.2,1.7,szan);m(B,pir,0,1.1,-.85,3.2,.6,.18,szan);for(const o of[-.75,.75]){const t=m(new T.CylinderGeometry(.09,.09,3.8,8),ar,.1,.18,o,1,1,1,szan);t.rotation.z=Math.PI/2;for(const x of[-1,1])m(B,ar,x,.42,o,.1,.5,.1,szan)}szan.position.set(SZAN.x,0,-SZAN.y);const sg=m(new T.RingGeometry(SZAN.r-.25,SZAN.r+.1,48),new T.MeshBasicMaterial({color:0xffd860,transparent:true,opacity:.85,depthWrite:false}),SZAN.x,.03,-SZAN.y,1,1,1,futar);sg.rotation.x=-Math.PI/2;futar.add(szan);futar.traverse(q=>{if(q.isMesh&&!q.material.transparent)q.castShadow=true});futar.visible=false;sc.add(futar);
    // a vitt csomagok a fejek fölött
    this.visz=[];for(let i=0;i<16;i++){const a=ajandek([0xe8384f,0x2f9bff,0x39c46b,0x9b6bff][i%4],.85);a.visible=false;sc.add(a);this.visz.push(a)}
    // korona
    const kor=this.korona=new T.Group(),any=anyag(0xffc61a,{roughness:.25,metalness:.55,emissive:0x6b4800});const abr=m(new T.CylinderGeometry(.62,.55,.45,20,1,true),any,0,.22,0,1,1,1,kor);abr.material.side=T.DoubleSide;for(let i=0;i<6;i++){const a=i/6*Math.PI*2;m(new T.ConeGeometry(.17,.55,8),any,Math.cos(a)*.58,.7,Math.sin(a)*.58,1,1,1,kor);m(new T.SphereGeometry(.1,8,6),anyag(i%2?0xe8384f:0x2f9bff,{roughness:.2}),Math.cos(a)*.58,.98,Math.sin(a)*.58,1,1,1,kor)}const fk=m(new T.RingGeometry(.9,1.2,32),new T.MeshBasicMaterial({color:0xffd860,transparent:true,opacity:.7,depthWrite:false}),0,.03,0,1,1,1,sc);fk.rotation.x=-Math.PI/2;fk.visible=false;this.kfeny=fk;kor.visible=false;sc.add(kor);
    // árnyék és saját színű karika a figurák alatt
    this.arny=tomb(fektet(new T.CircleGeometry(.75,20)),new T.MeshBasicMaterial({color:0x14204a,transparent:true,opacity:.3,depthWrite:false}),32,{ro:1});
    this.karika=tomb(fektet(new T.RingGeometry(.78,1.05,28)),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false}),32,{ro:1,szin:true});
    this.oldalt=false;this.palya('');this.kamera()}
  // a pálya díszlete; a kamera a pálya méretéhez igazodik
  palya(p){this.pa=p;const racs=RACS[p],kor=KOR[p];this.fed.visible=!racs&&!kor;const a=this.fed.material;a.color.set(p==='csuszka'?0x7cc6ec:0xaebfe8);a.roughness=p==='csuszka'?.16:1;a.metalness=p==='csuszka'?.15:0;a.needsUpdate=true;
    this.szinpad.visible=!!kor;if(kor)this.szinpad.scale.set(kor,1,kor);this.rudA.visible=this.oszlop.visible=p==='bot';this.rudF.visible=false;this.futar.visible=p==='futar';this.korona.visible=this.kfeny.visible=p==='korona';this.csempe.count=0;this.sully.fill(0);this.golyo.count=this.csill.count=0;for(const g of this.pingvin)g.visible=false;for(const g of this.visz)g.visible=false;this.arany=0;this.kamera()}
  // a pálya mindig beleférjen; oldalt: a bal oldali szabálylap mellé húzva
  kamera(){const c=this.cam,bal=this.oldalt?-.42:-.97,el=(bal+.97)/2,kor=KOR[this.pa],ex=kor?kor+1:W+.4,ey=kor?kor*.98:H+.3;c.clearViewOffset();if(this.oldalt)c.setViewOffset(1000,1000/c.aspect,-el*500,0,1000,1000/c.aspect);const d=new T.Vector3(0,Math.sin(.86),Math.cos(.86));c.updateProjectionMatrix();
    for(let t=30;t<190;t+=.6)for(const e of [-9,-8,-7,-6,-5,-4,-3.2,-2.4,-1.6,-.8,0,.8]){c.position.copy(d).multiplyScalar(t).add(V.set(0,0,e));c.lookAt(0,0,e);c.updateMatrixWorld();let jo=true;for(const[x,y,z]of[[-ex,0,ey],[ex,0,ey],[-ex,2.6,-ey],[ex,2.6,-ey],[0,4.4,-ey]]){V.set(x,y,z).project(c);if(V.x<bal||V.x>.97||V.y>.66||V.y<-.93)jo=false}if(jo)return}}
  urit(){for(const o of this.f.values())this.sc.remove(o);this.f.clear();this.palya('')}
  jatekosok(l){const kell=new Set(l.map(o=>o.id));for(const[id,o]of this.f)if(!kell.has(id)||l.find(q=>q.id===id).kulcs!==o.kulcs){this.sc.remove(o);this.f.delete(id)}for(const o of l)if(!this.f.has(o.id)){const G=konnyuFigura(o.faj,o.szin);G.kulcs=o.kulcs;G.c=new T.Color(o.szin);G.p={vx:0,vy:0,dt0:9,gyur:0};this.sc.add(G);this.f.set(o.id,G)}}
  // minden alak egyszer a videókártyára, hogy menet közben ne akadjon meg
  minta(be){for(const q of[this.fed,this.szinpad,this.rudA,this.rudF,this.oszlop,this.futar,this.korona,this.kfeny,...this.pingvin,...this.visz])q.visible=be;for(const q of[this.csempe,this.golyo,this.csill,this.arny,this.karika]){q.count=be?1:0;if(be){q.setMatrixAt(0,M.identity());q.instanceMatrix.needsUpdate=true}}}
  puff(x,y,db=20,o={}){this.r.szor(V.set(x,.6,-y),db,{ero:4,fel:6,m:.28,elet:.8,szorodas:.7,...o})}
  csobban(x,y){this.r.szor(V.set(x,-.9,-y),26,{szin:[0x9fd0ff,0xffffff,0x5aa8ee],ero:3.5,fel:11,m:.3,elet:1})}
  szikra(x,y,z=1.6,db=12){this.r.szor(V.set(x,z,-y),db,{szin:[0xffd860,0xfff2b0],ero:4,fel:6,m:.19,elet:.8})}
  konfetti(){for(let i=0;i<5;i++)this.r.szor(V.set(vel(-W,W),8,-vel(-H,H)),26,{szin:KONF,ero:6,fel:5,m:.24,elet:2.4,lap:1,szorodas:2})}

  rajzol(b,dt,mod){
    // csempék: jégtábla (repedezik, lesüllyed) vagy színes padló
    if(b.csempe){const r=RACS[b.palya],n=b.csempe.length;for(let i=0;i<n;i++){const c=b.csempe[i];this.sully[i]+=((c.all===0?1:0)-this.sully[i])*Math.min(1,dt*(c.all===0?7:4));const s=this.sully[i],raz=c.all===2?Math.sin(this.t*48+i)*.07:0;
          M.compose(V.set(c.x+raz,-.35-s*2.4,-c.y),Q.setFromEuler(E.set(s*.5*((i%3)-1),0,s*.4*((i%2)*2-1)+raz*.4)),S.set(r.a-.16,1,r.a-.16));this.csempe.setMatrixAt(i,M);
          if(b.palya==='padlo')C.set(SZINEK[c.sz].hex);else C.set(c.all===2?0x7fa4d8:(i+((i/RACS.jeg.n)|0))%2?0xdff0ff:0xc4e2ff);this.csempe.setColorAt(i,C)}
      this.csempe.count=n;this.csempe.instanceMatrix.needsUpdate=true;this.csempe.instanceColor.needsUpdate=true}else this.csempe.count=0;
    if(b.rud){this.rudA.rotation.y=b.rud.a;this.rudF.visible=!!b.rud.fent;if(b.rud.fent)this.rudF.rotation.y=b.rud.fent.a}
    let n=0;for(const g of b.golyo){if(n>=48)break;V.set(g.x,g.r*.95,-g.y);Q.setFromEuler(E.set(-g.a*(g.vy/(Math.hypot(g.vx,g.vy)||1)),0,-g.a*(g.vx/(Math.hypot(g.vx,g.vy)||1))));this.golyo.setMatrixAt(n++,M.compose(V,Q,S.setScalar(g.r)))}this.golyo.count=n;this.golyo.instanceMatrix.needsUpdate=true;
    this.pingvin.forEach((G,i)=>{const g=b.pingvin[i];G.visible=!!g;if(g){G.position.set(g.x,0,-g.y);G.rotation.set(Math.sin(this.t*9+i)*.08,g.vx>0?0:Math.PI,0)}});
    n=0;for(const c of b.csillag){if(n>=40)break;const s=Math.min(1,c.t/.3)*(c.arany?1.3:1);this.csill.setMatrixAt(n,M.compose(V.set(c.x,1.15+Math.sin(this.t*3+c.x)*.18,-c.y),Q.setFromEuler(E.set(-.35,this.t*2+c.y,0)),S.setScalar(s)));this.csill.setColorAt(n,C.set(c.arany?0xff7a1a:0xffd020));n++}this.csill.count=n;this.csill.instanceMatrix.needsUpdate=true;if(this.csill.instanceColor)this.csill.instanceColor.needsUpdate=true;
    let a=0,k=0,v=0;for(const p of b.k){const G=this.f.get(p.id);if(!G)continue;const f=G.p;f.dt0+=dt;const jar=p.z<.1&&p.all==='el';f.vx=jar?p.vx:0;f.vy=jar?p.vy:0;
      G.position.set(p.x,p.z,-p.y);G.scale.setScalar(NAGY);G.rotation.set(0,p.a+Math.PI/2,0);
      if(p.all==='esik')G.rotation.set(p.t*7,p.t*5,0);else if(p.vet>0)G.rotation.x=.8;else if(p.lok>0)G.rotation.z=Math.sin(this.t*30)*.35;
      mozdul(G,f,dt,p.all==='esik'?'szomoru':mod);
      G.visible=!(p.ved>0&&p.all==='el'&&Math.sin(this.t*24)<-.35)&&p.z>-4;
      if(p.all==='el'&&b.talaj(p.x,p.y)){const q=kozt(.45,1,1-p.z*.18);this.arny.setMatrixAt(a++,M.compose(V.set(p.x,.025,-p.y),Q.identity(),S.setScalar(q)));this.karika.setMatrixAt(k,M.compose(V.set(p.x,.04,-p.y),Q.identity(),S.setScalar(1)));this.karika.setColorAt(k,G.c);k++}
      if(p.visz&&v<16){const o=this.visz[v++];o.visible=true;o.position.set(p.x,p.z+3.1+Math.sin(this.t*6)*.1,-p.y);o.rotation.y=this.t*2}}
    this.arny.count=a;this.karika.count=k;this.arny.instanceMatrix.needsUpdate=this.karika.instanceMatrix.needsUpdate=true;if(this.karika.instanceColor)this.karika.instanceColor.needsUpdate=true;
    for(;v<16;v++)this.visz[v].visible=false;
    if(b.kor){const q=b.kor.ki,y=q?q.z+3.25:.5+Math.abs(Math.sin(this.t*3))*.6;this.korona.visible=true;this.korona.position.set(q?q.x:b.kor.x,y,-(q?q.y:b.kor.y));this.korona.rotation.y=this.t*1.6;this.korona.scale.setScalar(q?1:1.35);this.kfeny.visible=true;this.kfeny.position.set(q?q.x:b.kor.x,.05,-(q?q.y:b.kor.y));this.kfeny.scale.setScalar(1+Math.sin(this.t*5)*.12)}}
  fejhely(id,v){const G=this.f.get(id);if(!G||G.position.y<-1)return null;return v.set(G.position.x,G.position.y+3.5,G.position.z)}
  frissit(dt,b,mod){this.t+=dt;this.viz.position.y=-1.25+Math.sin(this.t*1.3)*.05;this.eg.frissit(this.t,this.cam);this.ho(this.t,V.set(0,14,4));this.lamp(this.t);this.kor(this.t);this.fa.userData.frissit(this.t);this.r.frissit(dt);if(b)this.rajzol(b,dt,mod)}
}
