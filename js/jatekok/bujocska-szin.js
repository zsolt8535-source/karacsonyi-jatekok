// „Ki van a hóemberben?” látványa: ünnepi tér, rajta egyforma hóemberek egy tömbben, és a lelepleződött játékosok figurái.
import * as T from '../../vendor/three.module.js';import {eg,hoeses,fenyok,haz,nagyFa,Reszek,vel,fenykorok,fuzer,egok,KONF} from '../vilag.js';import {hoember,anyag,m,egyben} from '../allatok.js';import {konnyuFigura,mozdul} from './hogolyo-szin.js';import {W,H,FAK} from './bujocska-logika.js';
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),FEL=new T.Vector3(0,1,0),DB=50,NAGY=.86;
const kozt=(a,b,c)=>Math.max(a,Math.min(b,c)),puha=t=>1-(1-t)**3,rugo=t=>t>=1?1:1+Math.sin(t*9)*(1-t)**2*.35-(1-t)**3;
// egy összevont alak idomai (matt, fényes, izzó), tömbben rajzoláshoz
const idom=G=>{egyben(G);G.updateMatrixWorld(true);return G.children.filter(o=>o.isMesh).map(o=>({g:o.geometry,a:o.material}))};
export class Szin{
  constructor(){const sc=this.sc=new T.Scene();this.t=0;this.f=new Map();this.meleg=0;this.melegCel=0;
    this.eg=eg(sc,{kodE:.0024,kod:0xb4bce6});const s=this.eg.nap.shadow.camera;s.left=-26;s.right=26;s.top=20;s.bottom=-20;s.far=150;this.eg.nap.position.set(-30,54,20);this.cam=new T.PerspectiveCamera(28,16/9,5,900);this.ho=hoeses(sc,380,34);this.r=new Reszek(sc,560);
    this.pa='';const f=new T.Mesh(new T.PlaneGeometry(240,170),new T.MeshStandardMaterial({color:0xc3d2f2,roughness:1}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;sc.add(f);
    // a letaposott tér kicsit más árnyalatú, körülötte hókupacok
    const k=new T.Shape(),w=W+.9,h=H+.9,r=3.2;k.moveTo(-w+r,-h);k.lineTo(w-r,-h);k.quadraticCurveTo(w,-h,w,-h+r);k.lineTo(w,h-r);k.quadraticCurveTo(w,h,w-r,h);k.lineTo(-w+r,h);k.quadraticCurveTo(-w,h,-w,h-r);k.lineTo(-w,-h+r);k.quadraticCurveTo(-w,-h,-w+r,-h);const ter=this.ter=new T.Mesh(new T.ShapeGeometry(k,10),new T.MeshStandardMaterial({color:0xaebfe8,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));ter.rotation.x=-Math.PI/2;ter.position.y=.01;ter.receiveShadow=true;sc.add(ter);
    const kp=k.getSpacedPoints(74),ku=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({color:0xd6e2fb,roughness:1}),kp.length);kp.forEach((p,i)=>{const b=(i*7%5)*.09;ku.setMatrixAt(i,M.compose(V.set(p.x*1.03,.08,-p.y*1.05),Q.identity(),S.set(.95+b,.5+b*.7,.95+b)))});ku.castShadow=ku.receiveShadow=true;sc.add(ku);
    // hátul házak és a nagy fa, oldalt erdő, fent égősor
    for(const[x,z,c,s2,ry]of[[-16.5,-H-9.5,0x9a4b3c,1.25,.22],[-8.6,-H-11.5,0x3f6f8f,1.1,.08],[9,-H-11.5,0x8a5a2f,1.15,-.08],[17,-H-9.5,0x5d7a45,1.25,-.22]]){const o=haz(c,s2);o.position.set(x,0,z);o.rotation.y=ry;sc.add(o)}
    this.fa=nagyFa();this.fa.scale.setScalar(.78);this.fa.position.set(0,0,-H-9.5);sc.add(this.fa);
    const fh=[];for(let i=0;i<900&&fh.length<46;i++){const x=vel(-46,46),z=vel(-H-30,H+4);if(z>-H-15&&Math.abs(x)<W+7.5+Math.max(0,z+4)*.3)continue;if(fh.some(q=>(q.x-x)**2+(q.z-z)**2<16))continue;fh.push({x,z,y:0,s:vel(1.3,1.9),l:fh.length%2===0})}this.lamp=fenyok(sc,fh);
    const op=[];for(let i=0;i<=5;i++)op.push({x:(i/2.5-1)*(W+3.4),z:-H-3.6});const rud=new T.InstancedMesh(new T.CylinderGeometry(.13,.16,5.2,8),anyag(0x5a3a2c),op.length);rud.castShadow=true;op.forEach((o,i)=>rud.setMatrixAt(i,M.makeTranslation(o.x,2.6,o.z)));sc.add(rud);const fz=[];for(let i=1;i<op.length;i++)fz.push(...fuzer({...op[i-1],y:5.1},{...op[i],y:5.1},9,.9));egok(sc,fz,.17);this.kor=fenykorok(sc,fz.map(o=>({...o,s:1.7})));
    const tomb=(g,a,n,{arny=false,kap=false,ro=0,szin=false}={})=>{const q=new T.InstancedMesh(g,a,n);q.castShadow=arny;q.receiveShadow=kap;q.renderOrder=ro;q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);if(szin)q.setColorAt(0,C.set(0xffffff));sc.add(q);return q};this.tomb=tomb;
    this.he=idom(hoember(NAGY)).map((d,i)=>tomb(d.g,d.a,DB,{arny:i===0}));
    // ajándék: külön a doboz (színes) és a masni (arany)
    const B=new T.BoxGeometry(1,1,1),dob=new T.Group();m(B,0xffffff,0,.5,0,1.25,1,1.25,dob);m(B,0xffffff,0,1.06,0,1.4,.26,1.4,dob);const ma=new T.Group(),ar=anyag(0xffd04a,{roughness:.4});m(B,ar,0,.6,0,.26,1.24,1.44,ma);m(B,ar,0,.6,0,1.44,1.24,.26,ma);for(const o of[-1,1]){const t=new T.Mesh(new T.TorusGeometry(.26,.1,8,14),ar);t.position.set(o*.27,1.42,0);t.rotation.z=o*.5;ma.add(t)}
    const anySz=new T.MeshStandardMaterial({color:0xffffff,roughness:.55});this.dob=tomb(idom(dob)[0].g,anySz,48,{arny:true,szin:true});this.masni=tomb(idom(ma)[0].g,ar,48);
    const t=new T.CircleGeometry(1,20);t.rotateX(-Math.PI/2);this.tocsa=tomb(t,new T.MeshStandardMaterial({color:0x7fb6ea,roughness:.12,metalness:.1,transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),40);this.toI=0;
    // ásás jelzője: fogyó hókupac az ajándék körül
    const gy=new T.RingGeometry(1.25,1.55,36);gy.rotateX(-Math.PI/2);this.gyuru=tomb(gy,new T.MeshBasicMaterial({color:0xffd860,transparent:true,opacity:.9,depthWrite:false}),12);
    // a fenyőliget fái a tér közepén (csak azon a pályán látszanak)
    const erdo=this.erdo=new T.Group(),zold=anyag(0x2f7d4a),ho2=anyag(0xf4f8ff,{roughness:1}),torzs=anyag(0x6b4430);for(const o of FAK){const g=new T.Group();m(new T.CylinderGeometry(.28,.36,1,10),torzs,0,.5,0,1,1,1,g);for(const[y,r,h]of[[1.7,1.3,1.8],[2.7,1,1.6],[3.6,.7,1.3]]){m(new T.ConeGeometry(r,h,12),zold,0,y,0,1,1,1,g);m(new T.ConeGeometry(r*.55,h*.5,12),ho2,0,y+h*.27,0,1,1,1,g)}g.position.set(o.x,0,-o.y);g.traverse(q=>{if(q.isMesh)q.castShadow=true});erdo.add(g)}erdo.visible=false;sc.add(erdo);
    this.oldalt=false;this.kamera()}
  // a kör pályája: jégtükör, éjszaka vagy fenyőliget
  palya(cs){this.pa=cs;this.erdo.visible=cs==='liget';const a=this.ter.material;a.color.set(cs==='jeg'?0x74c3ea:0xaebfe8);a.roughness=cs==='jeg'?.18:1;a.metalness=cs==='jeg'?.15:0;a.needsUpdate=true}
  // Az egész tér mindig beleférjen; oldalt: a bal oldali szabálylap mellé húzva
  kamera(){const c=this.cam,bal=this.oldalt?-.42:-.97,el=(bal+.97)/2;c.clearViewOffset();if(this.oldalt)c.setViewOffset(1000,1000/c.aspect,-el*500,0,1000,1000/c.aspect);const d=new T.Vector3(0,Math.sin(.8),Math.cos(.8));c.updateProjectionMatrix();
    for(let t=34;t<190;t+=.6)for(const e of [-9,-8,-7,-6,-5,-4,-3.2,-2.4,-1.6,-.8,0]){c.position.copy(d).multiplyScalar(t).add(V.set(0,0,e));c.lookAt(0,0,e);c.updateMatrixWorld();let jo=true;for(const[x,y,z]of[[-W-.6,0,H+.6],[W+.6,0,H+.6],[-W-.6,3.6,-H],[W+.6,3.6,-H],[0,4.2,-H]]){V.set(x,y,z).project(c);if(V.x<bal||V.x>.97||V.y>.64||V.y<-.93)jo=false}if(jo)return}}
  urit(){for(const o of this.f.values())this.sc.remove(o);this.f.clear();for(const q of[...this.he,this.dob,this.masni,this.tocsa,this.gyuru])q.count=0;this.toI=0;this.melegCel=this.meleg=0}
  jatekosok(l){const kell=new Set(l.map(o=>o.id));for(const[id,o]of this.f)if(!kell.has(id)||l.find(q=>q.id===id).kulcs!==o.kulcs){this.sc.remove(o);this.f.delete(id)}for(const o of l)if(!this.f.has(o.id)){const G=konnyuFigura(o.faj,o.szin);G.kulcs=o.kulcs;G.p={vx:0,vy:0,dt0:9,gyur:0};G.visible=false;this.sc.add(G);this.f.set(o.id,G)}}
  // elokeszit: minden egyszer látsszon, hogy az első mozdulat se akadjon
  minta(){const l=[0,1,2].map(i=>({x:i*3-3,y:0,a:-1.57,vx:0,vy:0,no:1,szet:0,olv:0,bol:0,kint:0,ut:0,ki:null}));this.rajzol({h:l,k:[],aj:[{x:0,y:3,t:9,as:.5,sz:1}],lathato:()=>false},0);this.tocsaba(5,5);return this}
  puff(x,y,db=20,o={}){this.r.szor(V.set(x,1.4,-y),db,{ero:5,fel:7,m:.34,elet:.9,szorodas:.9,...o})}
  szetesik(x,y){this.puff(x,y,34);this.r.szor(V.set(x,2.6,-y),5,{szin:[0x20222a,0xff8a2b,0xd8344a],ero:4,fel:9,m:.26,elet:1.1})}
  csillag(x,y,db=14){this.r.szor(V.set(x,2.4,-y),db,{szin:[0xffd860,0xfff2b0],ero:4,fel:7,m:.2,elet:.9})}
  tocsaba(x,y){this.tocsa.setMatrixAt(this.toI%40,M.compose(V.set(x,.02,-y),Q.identity(),S.set(vel(1.1,1.7),1,vel(.8,1.2))));this.toI++;this.tocsa.count=Math.min(40,this.toI);this.tocsa.instanceMatrix.needsUpdate=true}
  konfetti(){for(let i=0;i<5;i++)this.r.szor(V.set(vel(-W,W),8,-vel(-H,H)),26,{szin:KONF,ero:6,fel:5,m:.24,elet:2.4,lap:1,szorodas:2})}
  // a hóember járása: ringó, kicsit pattogó; a bökésnél előrebólint
  rajzol(b,dt,mod){let n=0,g=0,y=0;const sz=[0xe8384f,0x2f9bff,0x39c46b,0x9b6bff,0xff7ad1];
    for(const a of b.h){if(n>=DB)break;if(b.lathato(a)&&(!a.kint||a.kint<=1e9))continue;const v=Math.hypot(a.vx,a.vy),e=Math.min(1,v/2),l=a.ut*2.35,bo=a.bol>0?Math.sin((1-a.bol/.45)*Math.PI):0,nn=rugo(a.no);let sx=1,sy=1;if(a.szet){sx=1+a.szet*.7;sy=Math.max(.02,1-puha(a.szet))}if(a.olv){sx=1+a.olv*.65;sy=Math.max(.02,1-a.olv**1.4)}
      E.set(.07*e+bo*.62,a.a+Math.PI/2,Math.sin(l)*.13*e,'YXZ');M.compose(V.set(a.x+Math.cos(a.a)*bo*.5,Math.abs(Math.cos(l))*.2*e,-a.y-Math.sin(a.a)*bo*.5),Q.setFromEuler(E),S.set(nn*sx,nn*sy,nn*sx));for(const q of this.he)q.setMatrixAt(n,M);n++}
    for(const q of this.he){q.count=n;q.instanceMatrix.needsUpdate=true}
    for(const o of b.aj){if(g>=48)break;const s=o.eso?1:rugo(Math.min(1,o.t/.5)),mag=o.eso?Math.max(0,15*(1-(o.t/.75)**2)):0,r=o.as>0?Math.sin(this.t*38)*.09:0,sul=o.eso?0:-.42+.42*Math.min(1,o.as);E.set(0,o.sz*1.7,r);M.compose(V.set(o.x,mag+sul+(o.as>0?Math.abs(Math.sin(this.t*19))*.12:0),-o.y),Q.setFromEuler(E),S.setScalar(1.12*s));this.dob.setMatrixAt(g,M);if(o.arany){M.compose(V.set(o.x,mag+sul+Math.abs(Math.sin(this.t*3))*.5,-o.y),Q.setFromEuler(E.set(0,this.t*2.5,r)),S.setScalar(1.45*s));this.dob.setMatrixAt(g,M)}this.dob.setColorAt(g,C.set(o.arany?0xffc400:sz[o.sz%5]));this.masni.setMatrixAt(g,M);if(o.arany&&Math.random()<.25)this.csillag(o.x,o.y,1);g++;if(o.as>.02&&!o.eso&&y<12)this.gyuru.setMatrixAt(y++,M.compose(V.set(o.x,.06,-o.y),Q.identity(),S.setScalar(1.5-.5*o.as)))}
    this.dob.count=this.masni.count=g;this.gyuru.count=y;this.dob.instanceMatrix.needsUpdate=this.masni.instanceMatrix.needsUpdate=this.gyuru.instanceMatrix.needsUpdate=true;if(this.dob.instanceColor)this.dob.instanceColor.needsUpdate=true;
    for(const p of b.k){const G=this.f.get(p.id);if(!G)continue;const a=p.a,f=G.p;f.dt0+=dt;let lat=false;
      if(a&&b.lathato(a)){lat=true;G.position.set(a.x,0,-a.y);G.rotation.set(0,a.a+Math.PI/2,0);G.scale.setScalar(1.12);f.vx=a.vx;f.vy=a.vy;if(a.bol>.4&&f.dt0>.4)f.dt0=0;mozdul(G,f,dt,mod)}
      else if(p.all==='repul'&&p.hol){const t=2.7-p.t;lat=t<2.25;G.position.set(p.hol.x,0,-p.hol.y);G.rotation.set(0,0,0);G.scale.setScalar(1.25);if(t<1.35)mozdul(G,f,dt,'szomoru');else{const u=(t-1.35)/.9;G.position.y=u*9-u*u*2;G.rotation.y=u*14;G.scale.setScalar(1.25*(1-u*.75));mozdul(G,f,dt,'orom')}}
      G.visible=lat}}
  fejhely(id,v){const G=this.f.get(id);if(!G?.visible)return null;return v.set(G.position.x,G.position.y+4.1*G.scale.y,G.position.z)}
  frissit(dt,b,mod){this.t+=dt;this.meleg+=(this.melegCel-this.meleg)*Math.min(1,dt*.9);const n=this.eg.nap,k=this.meleg;n.intensity=3+k*1.5;if(this.pa==='ejjel')n.intensity*=.45+.55*Math.min(1,k);n.color.set(0xffd3a3).lerp(C.set(0xffc05a),k);
    this.eg.frissit(this.t,this.cam);this.ho(this.t,V.set(0,14,4));this.lamp(this.t);this.kor(this.t);this.fa.userData.frissit(this.t);this.r.frissit(dt);if(b)this.rajzol(b,dt,mod)}
}
