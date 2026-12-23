// A hógolyócsata látványa: havas udvar, fedezékek, figurák. Minden összevontan rajzolódik, hogy 15 játékossal se akadozzon.
import * as T from '../../vendor/three.module.js';import {R,jel,eg,hoeses,fenyok,Reszek,vel,fenykorok,fuzer,egok} from '../vilag.js';import {figura,mozgat,anyag,m,hoember} from '../allatok.js';import {W,H} from './hogolyo-logika.js';
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),NULLA=new T.Matrix4().makeScale(0,0,0);
const gombok=[[18,13],[12,9],[8,6]].map(([a,b])=>new T.SphereGeometry(1,a,b)),gomb=gombok[0];
const FENYES=new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),VILLANO=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,emissive:0x8fa4d8,emissiveIntensity:.75}),IZZO=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});

// --- összevonás: sok kis alakzatból egyetlen, csúcsonként színezett alakzat. l=[{g,mt,c}]
function olvaszt(l){let n=0,k=0;for(const o of l){n+=o.g.attributes.position.count;k+=o.g.index?o.g.index.count:o.g.attributes.position.count}const p=new Float32Array(n*3),q=new Float32Array(n*3),c=new Float32Array(n*3),ix=new Uint32Array(k),N=new T.Matrix3();let b=0,i=0;
  for(const o of l){const P=o.g.attributes.position,Nr=o.g.attributes.normal,sz=o.g.attributes.color;N.getNormalMatrix(o.mt);for(let j=0;j<P.count;j++){V.fromBufferAttribute(P,j).applyMatrix4(o.mt).toArray(p,(b+j)*3);V.fromBufferAttribute(Nr,j).applyMatrix3(N).normalize().toArray(q,(b+j)*3);c[(b+j)*3]=o.c.r*(sz?sz.getX(j):1);c[(b+j)*3+1]=o.c.g*(sz?sz.getY(j):1);c[(b+j)*3+2]=o.c.b*(sz?sz.getZ(j):1)}
    if(o.g.index)for(let j=0;j<o.g.index.count;j++)ix[i++]=b+o.g.index.getX(j);else for(let j=0;j<P.count;j++)ix[i++]=b+j;b+=P.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(new T.BufferAttribute(ix,1));return g}
// Egy csoport saját darabjai (a külön mozgó részekbe nem lép be); a kicsi gömbök kevesebb lapból készülnek
function darabok(gy,resz,szur){const inv=new T.Matrix4().copy(gy.matrixWorld).invert(),l=[];const jar=o=>{if(o!==gy&&resz.has(o))return;if(o.isMesh&&(!szur||szur(o.material))){const db=o.isInstancedMesh?o.count:1;for(let i=0;i<db;i++){const mt=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,M);mt.multiply(M)}const c=o.material.color.clone();if(o.isInstancedMesh&&o.instanceColor){o.getColorAt(i,C);c.multiply(C)}let g=o.geometry;if(g.type==='SphereGeometry'){const s=mt.getMaxScaleOnAxis();g=gombok[s>.45?0:s>.17?1:2]}l.push({g,mt,c})}}o.children.forEach(jar)};jar(gy);return l}
// A közös állatfigura kilenc mozgó részből álló változata; ugyanaz a mozgat() mozgatja
const RESZEK=u=>[u.test,u.fej,...u.kar,...u.lab,...u.szem,...(u.farok?[u.farok]:[])],figTar=new Map();
export function konnyuFigura(faj,szin){const k=faj+szin;if(!figTar.has(k)){const G=figura(faj,szin);G.updateMatrixWorld(true);const l=RESZEK(G.userData),resz=new Set(l);figTar.set(k,l.map(r=>({geo:olvaszt(darabok(r,resz)),p:r.position.clone(),q:r.rotation.clone(),szulo:l.indexOf(r.parent)})));}
  const G=new T.Group(),r=figTar.get(k).map((d,i)=>{const x=new T.Mesh(d.geo,FENYES);x.position.copy(d.p);x.rotation.copy(d.q);x.castShadow=i<4;x.renderOrder=2;return x});figTar.get(k).forEach((d,i)=>(d.szulo<0?G:r[d.szulo]).add(r[i]));Object.assign(G.userData,{test:r[0],fej:r[1],kar:[r[2],r[3]],lab:[r[4],r[5]],szem:[r[6],r[7]],farok:r[8]||null,ido:Math.random()*9,lep:0});return G}
// Sebezhetetlenség: a figura villogva kivilágosodik, de sosem tűnik el
export function vilagit(G,b){if(!!G.vil===b)return;G.vil=b;G.traverse(o=>{if(o.isMesh)o.material=b?VILLANO:FENYES})}

export class Szin{
  constructor(){const sc=this.sc=new T.Scene();this.t=0;this.eg=eg(sc,{kodE:.0022,kod:0xb9c0e6});const s=this.eg.nap.shadow.camera;s.left=-27;s.right=27;s.top=21;s.bottom=-21;s.far=150;this.eg.nap.position.set(-34,56,16);this.cam=new T.PerspectiveCamera(28,16/9,5,900);this.ho=hoeses(sc,420,34);this.r=new Reszek(sc,520);
    const f=new T.Mesh(new T.PlaneGeometry(220,160),new T.MeshStandardMaterial({color:0xc6d5f3,roughness:1}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;sc.add(f);
    // erdő és égősor az udvar körül
    const fh=[];for(let i=0;i<900&&fh.length<64;i++){const x=vel(-46,46),z=vel(-H-27,H+5);if(z>-H-6.5&&Math.abs(x)<W+6.5+Math.max(0,z+4)*.35)continue;if(fh.some(q=>(q.x-x)**2+(q.z-z)**2<15))continue;fh.push({x,z,y:0,s:vel(1.35,1.95),l:fh.length%2===0})}this.lamp=fenyok(sc,fh);
    const op=[];for(let i=0;i<=6;i++)op.push({x:(i/3-1)*(W+5),z:-H-4.6});const rud=new T.InstancedMesh(new T.CylinderGeometry(.13,.16,4.9,8),anyag(0x5a3a2c),op.length);rud.castShadow=true;op.forEach((o,i)=>rud.setMatrixAt(i,M.makeTranslation(o.x,2.4,o.z)));sc.add(rud);const fz=[];for(let i=1;i<op.length;i++)fz.push(...fuzer({...op[i-1],y:4.8},{...op[i],y:4.8},9,.8));egok(sc,fz,.17);this.kor=fenykorok(sc,fz.map(o=>({...o,s:1.7})));
    // hósánc: a négy oldala húzódik beljebb, amikor szűkül a pálya
    const ho=this.hoA=new T.MeshStandardMaterial({color:0xd3e0fb,roughness:1});this.sanc=[0,1,2,3].map(i=>{const G=new T.Group(),fu=i<2,h=(fu?H:W)*2+12,n=Math.round(h/1.35),l=[],go=[];l.push({g:new T.BoxGeometry(fu?26:h+40,.7,fu?h+40:26),mt:new T.Matrix4().makeTranslation(fu?(i?13.3:-13.3):0,0,fu?0:(i===3?13.3:-13.3)),c:new T.Color(1,1,1)});
      for(let k=0;k<n;k++){const o=((k+.5)/n-.5)*h,b=(k*7%5)*.07;go.push({o:Math.abs(o),mt:new T.Matrix4().compose(new T.Vector3(fu?(i?.55:-.55)+b*(i?1:-1):o,.1,fu?o:(i===3?.55+b:-.55-b)),new T.Quaternion(),new T.Vector3(1+b,.62+b*.6,1+b))})}
      const q=new T.Mesh(olvaszt(l),ho);q.receiveShadow=true;const k=new T.InstancedMesh(gombok[1],ho,n);go.sort((a,b)=>a.o-b.o).forEach((g,j)=>k.setMatrixAt(j,g.mt));k.castShadow=i<3;k.receiveShadow=true;k.frustumCulled=false;G.add(q,k);G.hossz=x=>{let c=0;while(c<n&&go[c].o<x)c++;k.count=c};sc.add(G);return G});
    const tomb=(g,a,n,{arny=false,kap=false,ro=0,szin=false}={})=>{const q=new T.InstancedMesh(g,a,n);q.castShadow=arny;q.receiveShadow=kap;q.renderOrder=ro;q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);if(szin)q.setColorAt(0,C.set(0xffffff));sc.add(q);return q};
    this.gombok=tomb(gomb,this.hoA,130,{arny:true,kap:true});
    // a pályán álló fenyők: a közös fenyők egyetlen alakzattá olvasztva
    const fa=new T.Group();fenyok(fa,[{x:0,y:0,z:0,s:.74,l:1}]);fa.updateMatrixWorld(true);const ures=new Set(),alap=a=>a.isMeshBasicMaterial;this.fak=[tomb(olvaszt(darabok(fa,ures,a=>!alap(a))),FENYES,8,{arny:true}),tomb(olvaszt(darabok(fa,ures,alap)),IZZO,8)];
    const he=hoember(.84);he.updateMatrixWorld(true);this.hoemberek=tomb(olvaszt(darabok(he,ures)),FENYES,16,{arny:true,ro:2});
    const ny=new T.CircleGeometry(1,12);ny.rotateX(-Math.PI/2);this.nyomok=tomb(ny,new T.MeshBasicMaterial({color:0x93a0cf,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),260);this.nyI=0;
    // talpkarika a játékos színében: fa mögül is átlátszik, így mindenki megtalálja magát
    const kr=new T.RingGeometry(.92,1.16,30);kr.rotateX(-Math.PI/2);this.karikak=tomb(kr,new T.MeshBasicMaterial({depthTest:false,depthWrite:false}),16,{ro:1,szin:true});
    this.golyok=tomb(gombok[1],new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),64,{arny:true,ro:3});this.csova=tomb(gombok[2],new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.34,depthWrite:false}),420,{ro:4});this.akad=[];this.kamera()}
  // Álló kamera: az egész udvar, a szélén álló hóemberekkel együtt, mindig beleférjen
  kamera(){const c=this.cam,d=new T.Vector3(0,Math.sin(.93),Math.cos(.93));for(let t=34;t<130;t+=.5){for(const e of [-3,-2.5,-2,-1.5,-1,-.5,0]){c.position.copy(d).multiplyScalar(t).add(V.set(0,0,e));c.lookAt(0,0,e);c.updateMatrixWorld();let jo=true;for(const[x,y,z,ym]of[[-W-2.9,2.5,H*.4,-1],[W+2.9,2.5,H*.4,-1],[-W-2,0,H,-.95],[W+2,0,H,-.95],[-W-2.2,0,-H-1.2,-1],[W+2.2,4.2,-H-1.2,-1],[0,5,-H-1.2,-1]]){V.set(x,y,z).project(c);if(Math.abs(V.x)>.97||V.y>.86||V.y<ym)jo=false}if(jo)return}}}
  epit(akad){this.akad=akad.map(o=>({o,s:1}));this.nyomok.count=0;this.nyI=0;this.fedezek()}
  fedezek(){let n=0,f=0;for(const{o,s}of this.akad){const y0=-(1-s)*1.6;if(o.t==='fal'){const db=Math.max(3,Math.round(o.h*2/1.02)+1),c=Math.cos(o.a),q=Math.sin(o.a);for(let r=0;r<2;r++)for(let i=0;i<db-r;i++){const u=((i+r*.5)/(db-1)*2-1)*o.h,j=((i*5+r*3)%4)*.03;this.gombok.setMatrixAt(n++,M.compose(V.set(o.x+c*u,y0+(r?1.38:.5),-(o.y+q*u)),Q.identity(),S.setScalar((r?.72:.84)+j)))}}
      if(o.t==='kupac')this.gombok.setMatrixAt(n++,M.compose(V.set(o.x,y0+.05,-o.y),Q.identity(),S.set(o.r*1.16,1.5,o.r)));
      if(o.t==='fenyo'){M.compose(V.set(o.x,0,-o.y),Q.setFromEuler(E.set(0,o.x*2,0)),S.setScalar(Math.max(.001,s)));this.fak.forEach(q=>q.setMatrixAt(f,M));f++}}
    this.gombok.count=n;this.gombok.instanceMatrix.needsUpdate=true;this.fak.forEach(q=>{q.count=f;q.instanceMatrix.needsUpdate=true})}
  elnyel(o){const a=this.akad.find(a=>a.o===o);if(a)a.ki=true;this.r.szor(V.set(o.x,1,-o.y),18)}
  nyom(x,z,r){const n=this.nyomok;n.setMatrixAt(this.nyI,M.compose(V.set(x,.015,z),Q.setFromEuler(E.set(0,r,0)),S.set(.2,1,.29)));this.nyI=(this.nyI+1)%260;n.count=Math.max(n.count,this.nyI||260);n.instanceMatrix.needsUpdate=true}
  frissit(dt,w,h){this.t+=dt;const s=this.sanc;s[0].position.x=-w-.1;s[1].position.x=w+.1;s[2].position.z=-h-.1;s[3].position.z=h+.1;for(let i=0;i<4;i++)s[i].hossz((i<2?h:w)+.9);let v=false;for(const a of this.akad)if(a.ki){a.s-=dt*1.6;v=true}if(v){this.akad=this.akad.filter(a=>a.s>0);this.fedezek()}
    this.eg.frissit(this.t,this.cam);this.ho(this.t,V.set(0,14,4));this.lamp(this.t);this.kor(this.t);this.r.frissit(dt)}
}
// Járás, dobás, találat: a közös mozgásokra épül
export function mozdul(G,p,dt,mod){const u=G.userData;if(mod){mozgat(G,dt,mod);u.test.rotation.x=0;for(const l of u.lab)l.rotation.x=0;return}
  const seb=Math.hypot(p.vx,p.vy);mozgat(G,dt,'all');u.lep+=seb*dt*2.1;const l=Math.sin(u.lep),e=Math.min(1,seb/3);u.lab[0].rotation.x=l*.85*e;u.lab[1].rotation.x=-l*.85*e;u.test.position.y=e?Math.abs(Math.cos(u.lep))*.12*e:u.test.position.y;u.test.rotation.x=.13*e;u.test.rotation.y=0;if(e)u.fej.rotation.set(-.08*e,0,l*.05);
  u.kar[0].rotation.set(-l*.8*e,0,-.35);const d=p.dt0/.3;if(d<1){u.kar[1].rotation.set(-2.7+d*3,0,.25);u.test.rotation.y=.5-d*.6;u.test.rotation.x=.25*(1-d)}else u.kar[1].rotation.set(p.gyur>0?-.7+Math.sin(u.lep*2+u.ido*14)*.25:-.95,0,.3);if(p.gyur>0&&d>=1)u.kar[0].rotation.set(-.7-Math.sin(u.ido*14)*.25,0,-.1)}
export {M,Q,E,V,S,C,T,R,jel,NULLA};
