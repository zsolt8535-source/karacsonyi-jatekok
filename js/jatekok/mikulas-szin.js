// A „Ne ébreszd fel a Mikulást!” színpada: a szoba, a horkoló Mikulás mozgása, a lopakodó figurák, a csomagok és a mókás balesetek.
import * as T from '../../vendor/three.module.js';import {m,anyag} from '../allatok.js';import {Reszek,KONF,jel} from '../vilag.js';
import {allat,egybe,eldob,gomb,gombK,heng,doboz,HO} from './hobuli-alakok.js';import {szoba,fotelMikulas} from './mikulas-szoba.js';
const V=new T.Vector3(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),S=new T.Vector3(),C=new T.Color(),lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sima=x=>x*x*(3-2*x),fele=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const DSZ=[0xd8263f,0x2f7fe0,0x2fa35a,0xffb21f,0x9b4fd0,0xf0609a,0xf3ead8,0x19a7a7],SZAL=[0xffe08a,0xffffff,0xe3283f,0xd8263f,0xffe08a,0xffffff,0xd8263f,0xffffff];
export const KEZD=7.6,VEG=2.1;
// Csomagok egyetlen közös készletben: test és szalag, minden képkockán újra kirakva
class Csomagok{constructor(sc,n){this.n=n;this.i=0;const dg=new T.BoxGeometry(1,1,1),G=new T.Group();m(doboz,HO,0,0,0,1.03,1.03,.22,G);m(doboz,HO,0,0,0,.22,1.03,1.03,G);for(const s of[-1,1])m(gombK,HO,s*.2,.58,0,.21,.13,.12,G).rotation.z=s*.5;m(gombK,HO,0,.56,0,.09,.09,.09,G);egybe(G);const sg=G.children[0].geometry;
    this.a=new T.InstancedMesh(dg,new T.MeshStandardMaterial({roughness:.5}),n);this.b=new T.InstancedMesh(sg,new T.MeshStandardMaterial({roughness:.4}),n);for(const q of[this.a,this.b]){q.frustumCulled=false;q.castShadow=q===this.a;for(let i=0;i<n;i++)q.setColorAt(i,C.set(0xffffff));sc.add(q)}}
  kezd(){this.i=0}
  rak(x,y,z,s,szin,ry=0,rx=0,rz=0,sy=1){if(this.i>=this.n)return;const i=this.i++;M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(s,s*sy,s));this.a.setMatrixAt(i,M);this.b.setMatrixAt(i,M);this.a.setColorAt(i,C.set(DSZ[szin%8]));this.b.setColorAt(i,C.set(SZAL[szin%8]))}
  kesz(){for(const q of[this.a,this.b]){q.count=this.i;q.instanceMatrix.needsUpdate=q.instanceColor.needsUpdate=true}}}
const kep=(w,f)=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
export class Szin{
  constructor(){const sc=this.sc=new T.Scene();sc.background=new T.Color(0x1a0f16);this.cam=new T.PerspectiveCamera(34,16/9,1,120);this.t=0;this.f=new Map();this.repul=[];this.hang=()=>{};this.razas=0;this.ebr=0;this.hf=0;this.kacsint=0;this.tuszT=9;
    this.szoba=szoba(sc);this.mi=fotelMikulas(sc);const n=this.nap=new T.DirectionalLight(0xffd9b0,1.75);n.position.set(-9,24,19);n.target.position.set(0,0,0);n.castShadow=true;n.shadow.mapSize.setScalar(jel.arny||1024);const s=n.shadow.camera;s.left=-19;s.right=19;s.top=17;s.bottom=-15;s.near=1;s.far=60;n.shadow.bias=-.0007;n.shadow.normalBias=.06;sc.add(n,n.target);
    this.r=new Reszek(sc,320);
    // a kiborult zsák és az ajándékkupac a fotel körül
    const zs=new T.Group();zs.position.set(6.9,0,-3.4);zs.rotation.y=-.5;const z1=0x9a6b3c,z2=0x7f5429;m(gomb,z1,0,1.5,-1.1,1.9,1.55,2,zs);m(gomb,z1,0,1.25,.4,1.5,1.25,1.5,zs);m(new T.TorusGeometry(1.2,.24,8,20),z2,0,1.22,1.5,1,1,1,zs);m(new T.CircleGeometry(1.15,20),0x2a1608,0,1.22,1.6,1,1,1,zs);m(doboz,0xd8263f,.9,2.35,-.9,.8,.8,.1,zs).rotation.set(-.9,.4,.2);egybe(zs);zs.children.forEach(q=>q.receiveShadow=true);sc.add(zs);
    this.kupac=new Csomagok(sc,130);{const k=this.kupac;let i=0;const R=q=>{const x=Math.sin(q*127.1)*43758.5453;return x-Math.floor(x)};for(const[db,y,sz]of[[74,0,1],[38,.85,.72],[14,1.62,.45]])for(let j=0;j<db;j++,i++){const o=i%2?1:-1,s=.72+R(i+3)*.42,x=o*(2.9+R(i)*5.6*sz),z=-1.6+(R(i+9)-.5)*5.6*sz+(1-Math.abs(x)/9)*1.2;if(o>0&&x>5.2&&z<-1.2)continue;k.rak(x,y+s*.42,z,s,i*5+j,R(i+5)*3,(R(i+6)-.5)*.3*(y?1:0),(R(i+7)-.5)*.3*(y?1:0),.7+R(i+2)*.45)}k.kesz();k.a.receiveShadow=true}
    this.cs=new Csomagok(sc,420);
    // kosarak: fonott test és a játékos színű perem
    const kG=new T.CylinderGeometry(1,.78,1,18,1,true),fon=kep(128,g=>{g.fillStyle='#b98243';g.fillRect(0,0,128,128);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?'#d3a05c':'#94622c';g.fillRect(x*16+1,y*16+2,14,12)}});fon.wrapS=fon.wrapT=T.RepeatWrapping;fon.repeat.set(4,1);this.kT=new T.InstancedMesh(kG,new T.MeshStandardMaterial({map:fon,side:T.DoubleSide,roughness:.9}),15);this.kP=new T.InstancedMesh(new T.TorusGeometry(1,.13,8,24).rotateX(Math.PI/2),new T.MeshStandardMaterial({roughness:.6}),15);for(const q of[this.kT,this.kP]){q.count=0;q.frustumCulled=false;q.castShadow=true;q.setColorAt(0,C.set(0xffffff));sc.add(q)}
    // a fejre húzott zokni és a csomagolópapír mintapéldánya
    const zo=new T.Group();for(let i=0;i<6;i++)m(heng,i%2?HO:0x2f9a5a,0,-.12+i*.36,0,1.13-.03*i,.37,1.1-.03*i,zo);m(heng,HO,0,-.42,0,1.22,.42,1.18,zo);m(gomb,0x2f9a5a,.5,2.15,.05,1.35,.78,.9,zo);m(gomb,HO,1.45,2.1,.05,.62,.66,.74,zo);m(gombK,0xf0ae8c,1.95,2.2,.2,.2,.24,.24,zo);this.zokniP=egybe(zo).children[0];
    const bo=new T.Group();m(doboz,HO,0,1.12,0,2.3,2.1,2.1,bo);for(let y=0;y<3;y++)for(let x=0;x<3;x++)m(gombK,(x+y)%2?0xff8ab0:0x6fd0ff,(x-1)*.75+.18,.45+y*.68,1.05,.16,.16,.03,bo);for(let y=0;y<3;y++)for(let x=0;x<3;x++)for(const s of[-1,1])m(gombK,(x+y)%2?0xff8ab0:0x6fd0ff,s*1.15,.45+y*.68,(x-1)*.65,.03,.16,.16,bo);m(doboz,0xe3283f,0,1.12,0,.42,2.14,2.16,bo);m(doboz,0xe3283f,0,1.12,0,2.36,2.14,.42,bo);for(const s of[-1,1]){const q=m(gomb,0xff4a5e,s*.55,1.75,1.25,.58,.36,.2,bo);q.rotation.z=s*.45}m(gombK,0xe3283f,0,1.7,1.32,.2,.2,.18,bo);this.dobozP=egybe(bo).children[0];
    // álombeli „Z” betűk
    const zt=kep(96,g=>{g.font='900 84px "Avenir Next",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=14;g.strokeStyle='#14204a';g.strokeText('Z',48,52);g.fillStyle='#bfe6ff';g.fillText('Z',48,52)});this.z=Array.from({length:8},()=>{const q=new T.Sprite(new T.SpriteMaterial({map:zt,transparent:true,depthWrite:false,toneMapped:false}));q.visible=false;sc.add(q);return{q,t:9}});this.zi=0;
    const n2=kep(128,g=>{const a=g.createRadialGradient(64,64,4,64,64,62);a.addColorStop(0,'#0009');a.addColorStop(.7,'#0004');a.addColorStop(1,'#0000');g.fillStyle=a;g.fillRect(0,0,128,128)});this.arny=new T.InstancedMesh(new T.PlaneGeometry(2.6,2.2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:n2,transparent:true,depthWrite:false}),15);this.arny.count=0;this.arny.frustumCulled=false;sc.add(this.arny);
    this.kamera()}
  kamera(){const c=this.cam,a=c.aspect=innerWidth/innerHeight,k=a<1.7?1.7/a:1;const q=k*(this.oldalt?1.36:1.08);c.position.set(0,5+9.6*q,-1+27.5*q);this.nez=new T.Vector3(0,3.95,0);c.lookAt(this.nez);if(this.oldalt)c.setViewOffset(innerWidth,innerHeight,-innerWidth*.115,0,innerWidth,innerHeight);else c.clearViewOffset();c.updateProjectionMatrix();this.cp=c.position.clone()}
  // --- ösvények: a kosaraktól legyező alakban a kupacig
  jatekosok(lista){const ids=new Set(lista.map(j=>j.id));for(const[id,o]of this.f)if(!ids.has(id)){this.sc.remove(o.hely);eldob(o.a.G);this.f.delete(id)}
    const n=lista.length;this.s=n<=4?.98:n<=8?.82:n<=11?.7:.62;const koz=Math.min(5,24.5/n);
    lista.forEach((j,i)=>{let o=this.f.get(j.id);if(o&&(o.faj!==j.faj||o.szin!==j.szin)){this.sc.remove(o.hely);eldob(o.a.G);o=null}
      if(!o){const a=allat(j.faj,j.szin),hely=new T.Group();hely.add(a.G);const z=this.zokniP.clone(),d=this.dobozP.clone();z.visible=d.visible=false;z.position.y=.35;a.fej.add(z);hely.add(d);this.sc.add(hely);o={a,hely,z,d,faj:j.faj,szin:j.szin,ry:0,ph:Math.random()*6,orom:0,x:null,resz:0};this.f.set(j.id,o)}
      o.x0=(i-(n-1)/2)*koz;o.xv=o.x0*(n<5?.8:n<9?.7:.82);o.zv=VEG+(n>8&&i%2?1.1:0)+Math.abs(o.x0)*.02;o.zk=KEZD-(n>8&&i%2?.9:0);o.i=i})}
  pont(o,u,cel=V){return cel.set(o.xe+(o.xve-o.xe)*sima(u),0,o.zk+(o.zv-o.zk)*u)}
  fejhely(id,cel){const o=this.f.get(id);return o&&cel.set(o.hely.position.x,(4.1+(o.z.visible?1.1:0))*this.s+o.hely.position.y,o.hely.position.z)}
  orom(id){const o=this.f.get(id);if(o)o.orom=1.3}
  hatas(id,f,n){const o=this.f.get(id);if(!o)return;const p=o.hely.position;for(let i=0;i<n;i++)this.repul.push({t:-i*.05,ido:.8,a:[p.x,1.6*this.s+i*.4,p.z],b:[(i%2?1:-1)*(3.2+Math.random()*3),.5,-.4+Math.random()],mag:3+Math.random()*2,szin:o.i*3+i,s:.6});
    if(f==='zokni')this.repul.push({t:0,ido:.5,a:[1,3.4,.4],b:[p.x,3*this.s,p.z],mag:3.5,zokni:o});
    if(f==='csomag')this.r.szor(V.set(p.x,1.6,p.z),16,{szin:KONF,ero:4,fel:7,m:.2,elet:1.1,lap:1})}
  tusszent(){this.tuszT=0}
  unnep(){for(const x of[-9,0,9])this.r.szor(V.set(x,8,3),34,{szin:KONF,ero:7,fel:6,m:.26,elet:2.6,lap:1})}
  urit(){this.jatekosok([]);this.repul.length=0;this.ebr=0;this.hf=0;this.tuszT=9;this.cs.kezd();this.cs.kesz();this.kT.count=this.kP.count=this.arny.count=0;for(const z of this.z){z.t=9;z.q.visible=false}}
  // --- a Mikulás: alszik (horkol) → jel (elhallgat, rándul, résnyire nyílik a szeme) → néz
  mikulas(dt,m,o={}){const q=this.mi,t=this.t,al=m.a==='alszik',jl=m.a==='jel',nz=m.a==='nez',k=jl?lim(m.t/m.ig):0;this.ebr=fele(this.ebr,nz?1:0,nz?14:5,dt);const e=this.ebr;
    if(al){const elo=this.hf;this.hf+=dt/3.1;if(Math.floor(elo)!==Math.floor(this.hf)||elo===0)this.hang('be');const h=this.hf%1,eh=elo%1;if(eh<.45&&h>=.45){this.hang('ki');for(let i=0;i<2;i++){const z=this.z[this.zi++%8];z.t=-i*.35;z.o=Math.random()}}}
    else this.hf=0;const h=al?this.hf%1:0,be=al?(h<.42?sima(h/.42):1-sima(lim((h-.45)/.5))):fele(this.be||0,.3,3,dt);this.be=be;
    q.has.scale.set(1+.035*be,1+.03*be,1+.09*be);q.kar.forEach((a,i)=>{const s=i?1:-1;a.rotation.set(-.07*be-(e*.32)*(1+.25*Math.sin(t*5+i)),0,s*(.03*be+e*.22))});
    // a szakálla és a bajusza lebeg a kilégzéstől; ébredés előtt rándul
    const ki=al&&h>.45?Math.sin((h-.45)/.55*Math.PI):0,ran=jl?(Math.sin(t*31)*(Math.sin(t*7.3)>-.2?1:.1))*(.6+.4*k):0;q.bajusz.forEach((b,i)=>{const s=i?1:-1;b.rotation.set(-ki*.3,0,s*(ki*.22+Math.sin(t*24)*ki*.06+Math.abs(ran)*.42+e*.12))});q.szakall.rotation.x=-ki*.1;q.szaj.scale.set(1,.35+be*.7*(al?1:.3)+e*.5,1);
    q.ujj.rotation.z=Math.sin(t*1.3)*.05+(jl?Math.sin(t*22)*.3:0);q.talp.rotation.z=Math.sin(t*.9)*.05+(jl?Math.sin(t*13)*.07:0);
    const hr=m.a==='nez'&&this.tuszT<1.3?(this.tuszT<.6?-.42*sima(this.tuszT/.6):.5*Math.max(0,1-(this.tuszT-.62)/.5)):0;const nezY=o.fok!=null?lim(Math.atan2(o.fok,11),-.8,.8):Math.sin(m.t*2.3+.4)*.62;this.ny=fele(this.ny||0,nz?nezY:0,9,dt);
    q.fej.rotation.set((1-e)*(.17+.05*be)+e*.04+hr+(jl?-.05*k:0),this.ny*.75,(1-e)*(.2+.03*Math.sin(t*.8)));q.fej.position.y=7-(1-e)*.2+be*.05+e*.12;
    // szemhéj: 90° csukva, 57° résnyire (előbb az egyik szeme), −40° tágra nyitva
    const res=jl&&k>.42?sima(lim((k-.42)/.25)):0;q.hej.forEach((x,i)=>{const c=nz?-.7:1.57-(i?.62:.12)*res;x.rotation.x=fele(x.rotation.x||1.57,this.tuszT<.75?1.5:c,nz?26:14,dt)});q.golyo.forEach(g=>{g.rotation.set(nz?.16:.1,nz?this.ny*.5:Math.sin(t*9)*.25,0)});q.szo.forEach((b,i)=>{b.position.y=.78+e*.24+(i?res*.1:0);b.rotation.z=(i?1:-1)*(-.12-e*.18)});
    const bm=al&&h>.02?.06+.5*be:0;this.bm=fele(this.bm||0,bm,al?12:30,dt);q.bub.visible=this.bm>.03;q.bub.scale.setScalar(this.bm);if(jl&&!this.pukkadt){this.pukkadt=true;if(m.t<.3)this.hang('pukk')}if(al)this.pukkadt=false;
    this.tuszT+=dt;if(this.tuszT-dt<.62&&this.tuszT>=.62){this.razas=.55;this.r.szor(V.set(0,6.3,-2.4),60,{szin:[0xffffff,0xdff0ff,0xbfe0ff],ero:3,fel:5,m:.24,elet:1.2,szorodas:.8});for(const o of this.r.a)if(o&&o.t===0)o.vz+=16}
    for(const z of this.z){if(z.t>2.6)continue;z.t+=dt;const u=z.t/2.6;z.q.visible=u>0&&u<1;if(!z.q.visible)continue;z.q.position.set(1.7+u*2.4+Math.sin(z.t*3+z.o*6)*.35,8.2+u*4.6,-3.4);z.q.scale.setScalar(.7+u*1.1);z.q.material.opacity=Math.min(1,(1-u)*2.2)}}
  frissit(dt,este,o={}){this.t+=dt;const t=this.t,s=this.s||1,c=this.cs;const n=this.nap;n.shadow.intensity=jel.arny?1:0;if(jel.arny&&n.shadow.mapSize.x!==jel.arny){n.shadow.mapSize.setScalar(jel.arny);n.shadow.map?.dispose();n.shadow.map=null}
    this.mikulas(dt,o.m||este.m,o);this.szoba.frissit(t,this.ebr);this.szoba.ora(lim(este.gyakorlo?0:este.t/este.ido));this.nap.intensity=1.75-.35*this.ebr;this.szoba.kek.intensity=1.15-.25*this.ebr;
    c.kezd();let k=0;for(const p of este.k){const f=this.f.get(p.id);if(!f)continue;if(f.x===null){f.x=f.xe=f.x0;f.xve=f.xv}f.xe=fele(f.xe,f.x0,6,dt);f.xve=fele(f.xve,f.xv,6,dt);const h=f.hely,a=f.a;this.pont(f,p.u,h.position);h.scale.setScalar(s);f.orom=Math.max(0,f.orom-dt);
      const hat=p.hat,fut=p.megy,pak=fut&&p.ir>0&&p.u>=1;f.ph+=dt*(fut?pak?9:Math.min(9,4+p.seb*22):0);const ph=f.ph,visz=p.n>0,cel=o.vege?0:p.ir>0?Math.PI:0;let d=cel-f.ry;f.ry+=d*(1-Math.exp(-(fut||!p.u||o.vege?9:3)*dt));
      let y=0,rx=0,rz=0,ry=f.ry;const csom=hat?.f==='csomag'&&hat.t>.12&&hat.t<hat.ig-.12,zok=hat?.f==='zokni'&&hat.t>.5;
      if(f.z.visible!==!!zok){f.z.visible=!!zok;this.r.szor(V.copy(h.position).setY(3*s),8,{ero:3,fel:4,m:.16,elet:.7})}if(f.d.visible!==!!csom){f.d.visible=!!csom;if(!csom)this.r.szor(V.copy(h.position).setY(1.5),14,{szin:KONF,ero:4,fel:6,m:.17,elet:1,lap:1})}
      a.G.visible=true;a.lab.forEach(l=>l.visible=!csom);a.kar.forEach(l=>l.visible=!csom);
      if(hat){if(hat.f==='tusszentes'){const q=lim((hat.t-.62)/.9);if(q>0&&q<1){y=Math.sin(q*Math.PI)*2.6;rx=q*Math.PI*4;ry=0}else ry=q>=1?0:f.ry;f.ry=ry}else if(csom){const q=hat.t;h.scale.setScalar(s*(1+.25*Math.max(0,1-(q-.12)*5)));y=Math.abs(Math.sin(q*7))*.35;rz=Math.sin(q*7)*.13;ry=f.ry=fele(f.ry,.0,8,dt)}else if(zok){ry=f.ry+Math.sin(hat.t*3)*1.3;rz=Math.sin(hat.t*8)*.12}}
      // lábujjhegyen: magasra emelt térd, előrenyúló mancsok; megdermedve ott marad félmozdulatban, és alig láthatóan inog
      const lep=Math.sin(ph),nyugi=!p.u&&!fut;a.lab.forEach((l,i)=>{const w=i?lep:-lep;l.rotation.x=nyugi||hat?0:-w*.6;l.position.y=.35+(nyugi||hat?0:Math.max(0,w)*.42)});
      const orom=o.vege?1:Math.min(1,f.orom*2);if(orom&&!hat)y+=Math.abs(Math.sin(t*8+f.i))*.75*orom;
      a.test.rotation.set(nyugi||hat?0:.1,0,(nyugi?0:lep*.075)+(!fut&&!nyugi&&!hat?Math.sin(t*17+f.i)*.012*(1+p.n):0));a.test.position.y=nyugi?Math.sin(t*2.2+f.i)*.035:Math.abs(lep)*.1;
      a.fej.rotation.set(hat?-.1:0,nyugi?Math.sin(t*.8+f.i)*.25:fut&&!visz?Math.sin(ph*.5)*.3:0,0);a.kar.forEach((q,i)=>{const w=i?1:-1;if(zok)q.rotation.set(-1.5+Math.sin(hat.t*9+i*2)*.4,0,w*.5);else if(hat)q.rotation.set(0,0,w*(2.3+Math.sin(t*20+i)*.3));else if(orom&&!visz)q.rotation.set(0,0,w*(2.5+Math.sin(t*12)*.3));else if(visz)q.rotation.set(-1.35,0,w*-.05);else if(nyugi)q.rotation.set(Math.sin(t*2+i)*.1,0,w*.35);else q.rotation.set(-1.1+(i?lep:-lep)*.3,0,w*.16)});
      const sp=(t*1+f.i*1.7)%3.9;a.szem.forEach(z=>z.scale.y=!fut&&!nyugi&&!hat?1.18:sp<.12?.12:1);if(a.farok)a.farok.rotation.y=Math.sin(t*(fut?9:3)+f.i)*(fut||nyugi?.35:.03);
      h.rotation.set(0,ry,0);a.G.position.y=0;h.position.y=y;if(rx||rz){h.rotation.set(rx,ry,rz);if(rx)h.position.y+=1.2*s}f.d.rotation.y=0;
      // a cipelt torony: előtte, billegve
      const cx=Math.sin(ry),cz=Math.cos(ry),px=h.position.x,pz=h.position.z,g=.78*s;for(let i=0;i<p.n;i++){const w=(fut?Math.sin(ph*.5+i*.5)*.05:Math.sin(t*9+i)*.012)*i;c.rak(px+cx*1.25*s+cz*w,(1.05+i*.76)*s+Math.abs(lep)*.08*s,pz+cz*1.25*s-cx*w,g,f.i*3+i+p.raktar,ry+(i%2?.18:-.14),0,w*.5,.95)}
      // kosár a rajtnál, benne a hazavitt zsákmány
      const R=.88*s,kz=f.zk+1.75*s,kx=f.xe+(this.f.size<9?1.55*s:0);this.kT.setMatrixAt(k,M.compose(V.set(kx,.45*s,kz),Q.identity(),S.set(R,.9*s,R)));M.compose(V.set(kx,.9*s,kz),Q,S.set(R,R,R));this.kP.setMatrixAt(k,M);this.kP.setColorAt(k,C.set(f.szin));M.compose(V.set(px,.06,pz),Q,S.setScalar(s*Math.max(.4,1-y*.2)));this.arny.setMatrixAt(k,M);k++;
      for(let i=0,db=Math.min(16,p.raktar);i<db;i++){const e=i<4?0:i<8?1:i<11?2:i<13?3:4+i-13,r=e>3?0:.42*R*(1-e*.13),w=i*1.571+e*.7,g=.56*s;c.rak(kx+Math.cos(w)*r,(.55+e*.5)*s,kz+Math.sin(w)*r,g,f.i*3+i,w*.6+e,0,0,.85)}}
    this.kT.count=this.kP.count=this.arny.count=k;for(const q of[this.kT,this.kP,this.arny]){q.instanceMatrix.needsUpdate=true}this.kP.instanceColor.needsUpdate=true;
    // röpködő tárgyak
    this.repul=this.repul.filter(r=>{r.t+=dt;const u=r.t/r.ido;if(u<0)return true;if(u>=1)return false;const x=r.a[0]+(r.b[0]-r.a[0])*u,y=r.a[1]+(r.b[1]-r.a[1])*u+Math.sin(u*Math.PI)*r.mag,z=r.a[2]+(r.b[2]-r.a[2])*u;if(r.zokni){(this.rz??=(()=>{const q=this.zokniP.clone();this.sc.add(q);return q})());this.rzT=t;this.rz.visible=true;this.rz.position.set(x,y,z);this.rz.scale.setScalar(s*.8);this.rz.rotation.set(u*9,0,u*7)}else c.rak(x,y,z,r.s,r.szin,u*6,u*8);return true});if(this.rz&&this.rzT!==t)this.rz.visible=false;c.kesz();this.r.frissit(dt);
    this.razas=Math.max(0,this.razas-dt);const z=this.razas*.5;this.cam.position.set(this.cp.x+Math.sin(t*.22)*.35+Math.sin(t*61)*z,this.cp.y+Math.sin(t*53)*z,this.cp.z);this.cam.lookAt(this.nez)}
}
