// A Toronyépítő látványa: havas udvar, ajándéktornyok, hintázó dobozok. A dobozok összevontan rajzolódnak, a kamera csak függőlegesen mozog.
import * as T from '../../vendor/three.module.js';import {R,jel,eg,hoeses,fenyok,Reszek,vel,fenykorok,fuzer,egok,hegyek,haz,KONF} from '../vilag.js';import {figura,mozgat,anyag} from '../allatok.js';import {W,H,LOG,ESES,HAJL} from './torony-logika.js';
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),FEHER=new T.Color(0xffffff),NULLA=new T.Matrix4().makeScale(0,0,0);
const PAPIR=[0xe62c45,0x2c9a55,0x3a7fe0,0xf7b338,0x9650d6,0xf57fb0,0x2fb3a8].map(c=>new T.Color(c)),ARANY=new T.Color(0xf6cc62),SZAL=[ARANY,FEHER,ARANY,new T.Color(0xd8182f),ARANY,FEHER,FEHER];
const gombok=[[18,13],[12,9],[8,6]].map(([a,b])=>new T.SphereGeometry(1,a,b)),FENYES=new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),IZZO=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const ALAP=.36,MAXD=340,D=1.9,sima=u=>u<=0?0:u>=1?1:u*u*(3-2*u);

// --- összevonás: sok kis alakzatból egyetlen, csúcsonként színezett alakzat. l=[{g,mt,c}]
function olvaszt(l){let n=0,k=0;for(const o of l){n+=o.g.attributes.position.count;k+=o.g.index?o.g.index.count:o.g.attributes.position.count}const p=new Float32Array(n*3),q=new Float32Array(n*3),c=new Float32Array(n*3),ix=new Uint32Array(k),N=new T.Matrix3();let b=0,i=0;
  for(const o of l){const P=o.g.attributes.position,Nr=o.g.attributes.normal;N.getNormalMatrix(o.mt);for(let j=0;j<P.count;j++){V.fromBufferAttribute(P,j).applyMatrix4(o.mt).toArray(p,(b+j)*3);V.fromBufferAttribute(Nr,j).applyMatrix3(N).normalize().toArray(q,(b+j)*3);o.c.toArray(c,(b+j)*3)}
    if(o.g.index)for(let j=0;j<o.g.index.count;j++)ix[i++]=b+o.g.index.getX(j);else for(let j=0;j<P.count;j++)ix[i++]=b+j;b+=P.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(new T.BufferAttribute(ix,1));return g}
// Egy csoport saját darabjai (a külön mozgó részekbe nem lép be); a kicsi gömbök kevesebb lapból készülnek
function darabok(gy,resz=new Set(),szur){const inv=new T.Matrix4().copy(gy.matrixWorld).invert(),l=[];const jar=o=>{if(o!==gy&&resz.has(o))return;if(o.isMesh&&(!szur||szur(o.material))){const mt=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);let g=o.geometry;if(g.type==='SphereGeometry'&&g.parameters.radius===1){const s=mt.getMaxScaleOnAxis();g=gombok[s>.45?0:s>.17?1:2]}l.push({g,mt,c:o.material.color.clone()})}o.children.forEach(jar)};jar(gy);return l}
// A közös állatfigura kilenc mozgó részből álló változata; ugyanaz a mozgat() mozgatja
const RESZEK=u=>[u.test,u.fej,...u.kar,...u.lab,...u.szem,...(u.farok?[u.farok]:[])],figTar=new Map();
export function konnyuFigura(faj,szin){const k=faj+szin;if(!figTar.has(k)){const G=figura(faj,szin);G.updateMatrixWorld(true);const l=RESZEK(G.userData),resz=new Set(l);figTar.set(k,l.map(r=>({geo:olvaszt(darabok(r,resz)),p:r.position.clone(),q:r.rotation.clone(),szulo:l.indexOf(r.parent)})))}
  const G=new T.Group(),r=figTar.get(k).map((d,i)=>{const x=new T.Mesh(d.geo,FENYES);x.position.copy(d.p);x.rotation.copy(d.q);x.castShadow=i<4;return x});figTar.get(k).forEach((d,i)=>(d.szulo<0?G:r[d.szulo]).add(r[i]));Object.assign(G.userData,{test:r[0],fej:r[1],kar:[r[2],r[3]],lab:[r[4],r[5]],szem:[r[6],r[7]],farok:r[8]||null,ido:Math.random()*9});return G}

// Hová gurulnak a dobozok, ha ledől a torony: kis halom a talpnál [x,y,z,dőlés,fordulás]
const HALOM=[[-1.05,.78,.3,.16,.4],[1,.8,.1,-.2,-.5],[-.15,.72,2.1,.05,.7],[-.45,2.02,.7,-.42,.2],[.85,2.05,.9,.5,-.3],[.05,3.2,.5,-.25,.6]],G_=30,DOL=.42;
export const VH=18.9,SZEL=33.6;

export class Szin{
  constructor(){const sc=this.sc=new T.Scene();this.t=0;this.eg=eg(sc,{kodE:.0032,kod:0xa9b0e0});this.cam=new T.PerspectiveCamera(28,16/9,4,1500);this.ho=hoeses(sc,520,34);
    const s=this.eg.nap.shadow.camera;s.near=5;s.far=170;this.z0=0;this.r=new Reszek(sc,560);hegyek(sc,430,26);
    const f=new T.Mesh(new T.PlaneGeometry(900,420),new T.MeshStandardMaterial({color:0xd3defa,roughness:1}));f.rotation.x=-Math.PI/2;f.position.z=-120;f.receiveShadow=true;sc.add(f);
    const fh=[],hz=[[-21,-19,.5,0xa03a3a],[-6.5,-21,-.2,0x8c3d4e],[9.5,-20,.25,0xa8433a],[24,-22,-.45,0x8a4a3a]];for(let i=0;i<1600&&fh.length<62;i++){const z=vel(-52,-11.5),x=vel(-1,1)*(24-z*.62);if(hz.some(h=>Math.abs(h[0]-x)<5.4&&z>h[1]-5&&z<h[1]+9))continue;if(fh.some(q=>(q.x-x)**2+(q.z-z)**2<17))continue;fh.push({x,z,y:0,s:vel(1.25,1.75),l:z>-30})}this.lamp=fenyok(sc,fh);
    const vil=a=>a.isMeshBasicMaterial||a.emissiveIntensity>1&&a.emissive.getHex()>0;const hl=[],hv=[];for(const[x,z,r,sz]of hz){const g=haz(sz,1.15,true),b=new T.Group();g.position.set(x,0,z);g.rotation.y=r;b.add(g);b.updateMatrixWorld(true);hl.push(...darabok(b,undefined,a=>!vil(a)));hv.push(...darabok(b,undefined,vil))}const hm=new T.Mesh(olvaszt(hl),FENYES);hm.castShadow=true;sc.add(hm,new T.Mesh(olvaszt(hv),IZZO));
    const op=[];for(let i=0;i<=6;i++)op.push({x:(i/3-1)*30,y:8.6,z:-10.5});const rud=new T.InstancedMesh(new T.CylinderGeometry(.13,.17,8.8,8),anyag(0x5a3a2c),op.length);rud.castShadow=true;rud.frustumCulled=false;op.forEach((o,i)=>rud.setMatrixAt(i,M.makeTranslation(o.x,4.4,o.z)));sc.add(rud);const fz=[];for(let i=1;i<op.length;i++)fz.push(...fuzer(op[i-1],op[i],9,1.3));egok(sc,fz,.2);this.kor=fenykorok(sc,fz.map(o=>({...o,s:2.2})));
    // dobozok: papír (alj és fedél), szalag, masni; mind összevontan
    const kocka=(w,h,d,x,y,z,v=1)=>({g:new T.BoxGeometry(1,1,1),mt:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(w,h,d)),c:new T.Color(v,v,v)}),fl=.36;
    const pap=olvaszt([kocka(W-.16,H-fl,D-.16,0,-fl/2,0,.9),kocka(W,fl,D,0,H/2-fl/2,0,1)]),sza=olvaszt([kocka(.4,H-fl+.02,D-.1,0,-fl/2,0,.92),kocka(.4,fl+.05,D+.05,0,H/2-fl/2,0),kocka(W-.1,H-fl+.02,.4,0,-fl/2,0,.92),kocka(W+.05,fl+.05,.4,0,H/2-fl/2,0)]);
    const hur=ir=>({g:new T.TorusGeometry(.27,.085,7,14),mt:new T.Matrix4().compose(new T.Vector3(ir*.33,.24,0),new T.Quaternion().setFromEuler(new T.Euler(0,ir*.35,ir*-.45)),new T.Vector3(1.25,.85,1.5)),c:new T.Color(1,1,1)}),mas=olvaszt([hur(-1),hur(1),{g:gombok[2],mt:new T.Matrix4().compose(new T.Vector3(0,.1,0),new T.Quaternion(),new T.Vector3(.17,.14,.17)),c:new T.Color(.92,.92,.92)}]);
    const tomb=(g,a,n,arny,szin,kap)=>{const q=new T.InstancedMesh(g,a,n);q.castShadow=!!arny;q.receiveShadow=!!kap;q.frustumCulled=false;q.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let i=0;i<n;i++){q.setMatrixAt(i,NULLA);if(szin)q.setColorAt(i,FEHER)}if(szin)q.instanceColor.setUsage(T.DynamicDrawUsage);q.count=1;sc.add(q);return q};
    const pa=new T.MeshStandardMaterial({vertexColors:true,roughness:.55}),sa=new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.05});this.pap=tomb(pap,pa,MAXD,true,true,true);this.sza=tomb(sza,sa,MAXD,false,true,true);this.mas=tomb(mas,sa,30,true,true);
    this.kot=tomb(new T.CylinderGeometry(.055,.055,1,6),new T.MeshStandardMaterial({color:0x4a2f28,roughness:1}),16,false);this.talp=tomb(new T.BoxGeometry(3.3,ALAP,2.7),new T.MeshStandardMaterial({color:0x6b3a2b,roughness:.9}),16,true,false,true);
    const fel=olvaszt([[0,0,0,.85],[-.75,-.05,.1,.6],[.75,-.05,.1,.62],[.1,-.1,.5,.6]].map(([x,y,z,r])=>({g:gombok[1],mt:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(r,r*.55,r)),c:new T.Color(1,1,1)})));this.felho=tomb(fel,new T.MeshStandardMaterial({color:0xf2f6ff,roughness:1}),16,false);
    this.gyuru=tomb(new T.RingGeometry(.84,1,40),new T.MeshBasicMaterial({color:0xffe38a,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide,toneMapped:false}),16,false);this.gyuru.renderOrder=6;
    this.tor=[];this.k={y:7,vh:VH,vy:0,vv:0,cy:7,cv:VH,tart:0};this.kamera(0,null)}
  // l: a tornyok sorban {id,faj,szin}
  epit(l){for(const o of this.tor)this.sc.remove(o.G);const n=l.length,k=Math.min(7.2,31.2/n);this.tor=l.map((a,i)=>{const G=konnyuFigura(a.faj,a.szin);this.sc.add(G);return{id:a.id,X:(i-(n-1)/2)*k-.7,x:0,G,vx:[],dol:null,tok:-9,orom:0,le:-9}});Object.assign(this.k,{y:7,vh:VH,vy:0,vv:0,cy:7,cv:VH,tart:0});this.kamera(0,null)}
  t_(id){return this.tor.find(o=>o.id===id)}
  // Kamera: csak emelkedik és lassan távolodik, mindig a még álló tornyok tetejét mutatja
  kamera(dt,v){const k=this.k,c=this.cam,alap=Math.max(VH,SZEL/c.aspect);if(v){if(k.tart>0)k.tart-=dt;else{let a=1e9,b=0,db=0;for(const p of v.k)if(p.el){const m=ALAP+p.db*H;a=Math.min(a,m);b=Math.max(b,m);db++}if(db){k.cv=Math.max(alap,b-a+10.7);k.cy=Math.max(k.cv/2-2.45,b+6.8-k.cv/2)}}}else{k.cv=k.vh=alap;k.cy=k.y=alap/2-2.45}
    for(let m=Math.min(dt,.3);m>0;m-=.02){const d=Math.min(.02,m),w=2.3;k.vy+=((k.cy-k.y)*w*w-2*w*k.vy)*d;k.y+=k.vy*d;k.vv+=((k.cv-k.vh)*w*w-2*w*k.vv)*d;k.vh+=k.vv*d}
    c.position.set(0,k.y,k.vh/2/Math.tan(14*Math.PI/180));c.rotation.set(0,0,0);c.updateMatrixWorld();this.z=k.vh/alap*alap/VH;
    // Az árnyékvető fény egész árnyékképpontokkal lép, így nem remeg az árnyékok széle
    const n=this.eg.nap,sz=Math.ceil(Math.max(1,this.z)*4)/4,s=n.shadow.camera;if(sz!==this.z0){this.z0=sz;s.left=-23*sz;s.right=23*sz;s.top=23*sz;s.bottom=-23*sz;s.updateProjectionMatrix()}const L=Math.hypot(-34,52,34),fg=Math.hypot(34,34)/L,lep=46*sz/1024/fg*20,y=Math.round((k.y-4)/lep)*lep;n.target.position.set(0,y,0);n.position.set(-34,y+52,34);n.target.updateMatrixWorld()}
  // Képernyőhely 0..1-ben: x balról, y fentről
  kep(x,y,z=0){V.set(x,y,z).project(this.cam);return[(V.x+1)/2,(1-V.y)/2]}
  // --- egy doboz a rajzolási sorba
  _d(x,y,z,rz,ry,sy,szin,vil,mas,rx=0,m=1){if(y+3<this.also||y-3>this.felso)return;const i=this.nd;if(i>=MAXD)return;this.nd++;Q.setFromEuler(E.set(rx,ry,rz));M.compose(V.set(x,y-(1-sy)*H/2,z),Q,S.set(m,m*sy,m));this.pap.setMatrixAt(i,M);this.sza.setMatrixAt(i,M);this.pap.setColorAt(i,C.copy(PAPIR[szin]).lerp(FEHER,vil));this.sza.setColorAt(i,C.copy(SZAL[szin]).lerp(FEHER,vil));
    if(mas>0&&this.nm<30){V.set(0,H/2*sy*m,0).applyQuaternion(Q);V.x+=x;V.y+=y-(1-sy)*H/2;V.z+=z;this.mas.setMatrixAt(this.nm,M.compose(V,Q,S.setScalar(mas*m)));this.mas.setColorAt(this.nm++,SZAL[szin])}}
  // Ledőlés: fél másodpercig megdől, aztán a dobozok kiszámolt íven a halomba esnek
  ledol(p,v,leiras){const o=this.t_(p.id),n=p.db,ir=leiras.ir,l=[];for(let i=0;i<n;i++){const y=ALAP+(i+.5)*H,f=(i+1)/n;l.push({x0:o.vx[i]??v.dobozX(p,i,v.t),y0:y,szin:p.dob[i].szin,f,k:i})}
    if(leiras.melle)l.push({x0:leiras.x,y0:ALAP+(n+.5)*H,szin:leiras.szin,f:1,k:n,kint:true});const m=l.length;l.forEach((d,i)=>{const h=i<6-(leiras.melle?1:0)?i:d.kint?5:-1,q=h>=0?HALOM[h]:null;d.cel=q||[vel(-1.8,1.8)+ir*.4,.7,vel(.4,3.2),vel(-1,1),vel(-2,2)];d.marad=!!q;const fy=d.y0-d.cel[1];d.vy=d.kint?0:vel(1,4)*d.f;d.T=(d.vy+Math.sqrt(d.vy*d.vy+2*G_*Math.max(.05,fy)))/G_;d.kes=d.kint?0:DOL+(1-d.f)*.12;d.fr=Math.round(vel(.6,1.4)+d.T*.5)*Math.PI*2*(i%2?1:-1)*(d.y0>3?1:0);d.puff=false});o.dol={t:0,l,ir,n:m}}
  _romok(o,X,dt){const D2=o.dol;D2.t+=dt;for(const d of D2.l){if(d.vege)continue;const lx=d.kint?0:D2.ir*1.9*d.f**1.5,t=D2.t-d.kes,u=Math.min(1,Math.max(0,D2.t/d.kes));if(t<=0){const e=u*u;this._d(X+d.x0+lx*e,d.y0-.35*d.f*e,0,-D2.ir*.5*d.f*e,.1,1,d.szin,0,0);continue}
      const w=Math.min(1,t/d.T),y=t<d.T?d.y0-.35*d.f*(d.kint?0:1)+d.vy*t-G_/2*t*t:d.cel[1],h=t>=d.T?Math.abs(Math.sin((t-d.T)*9))*.55*Math.exp(-(t-d.T)*5):0;if(t>=d.T&&!d.puff){d.puff=true;if(d.k<14)this.r.szor(V.set(X+d.cel[0],.3,d.cel[2]+.8),d.marad?7:5,{ero:4,fel:4,m:.3,elet:.8})}
      let m=1;if(!d.marad&&t>d.T){m=1-(t-d.T)*2.6;if(m<=0){d.vege=true;continue}}
      this._d(X+(d.x0+lx)*(1-w)+d.cel[0]*w,Math.max(d.cel[1],y)+h,d.cel[2]*sima(w),-D2.ir*(d.kint?0:.5)*d.f*(1-w)+d.cel[3]*w+d.fr*w,.1*(1-w)+d.cel[4]*w,1,d.szin,0,d.k===D2.n-1?1:0,0,m)}}
  tokeletes(id,sor){const o=this.t_(id);o.tok=this.t;o.orom=1.3;this.r.szor(V.set(o.x+(o.vx.at(-1)||0),o.teto||1,1.2),14+Math.min(5,sor)*4,{szin:[0xffd34d,0xfff1b8,0xffffff],ero:6,fel:5,m:.2,elet:.9,szorodas:1.1})}
  konfetti(id){const o=this.t_(id);if(o)this.r.szor(V.set(o.x+2.35,o.gy+2.6,1.6),12,{szin:KONF,lap:1,fel:7,ero:3,elet:1.7,m:.24})}
  // v: a játszma; k: köztes állapot nélkül mindent az időből számol
  rajzol(dt,v,kesz=false){this.t+=dt;this.kamera(dt,v);const k=this.k,z=this.z,t=v?.t||0;this.also=k.y-k.vh/2;this.felso=k.y+k.vh/2;this.nd=this.nm=0;let nk=0,ng=0,nf=0;const as=1-Math.exp(-11*dt),fy=Math.max(0,this.also+k.vh*.128);
    this.tor.forEach((o,i)=>{const p=v?.k[i],X=o.x=o.X*z*Math.min(1,this.cam.aspect*9/16);this.talp.setMatrixAt(i,M.makeTranslation(X,ALAP/2,0));
      if(p){const n=p.db,la=p.el&&n?v.leng(p,t):0,vt=(this.t-o.tok)*26;
        if(o.dol)this._romok(o,X,dt);else{const rem=p.el&&p.s>.55?(p.s-.55)*.09*Math.sin(this.t*38+i):0;for(let j=0;j<n;j++){const d=p.dob[j],ny=o.vx[j]=o.vx[j]===undefined?d.x:o.vx[j]+(d.x-o.vx[j])*as,q=(j+1)**HAJL,x=ny+la*q+rem*(j+1)/n,l=t-d.t,sy=j===n-1&&l<.22?1-.16*Math.sin(l/.22*Math.PI):1,vi=vt<n+3&&o.tok>0?Math.max(0,1-Math.abs(vt-(n-1-j))/1.7)*.5:0;this._d(X+x,ALAP+(j+.5)*H,0,-la*HAJL*q/(j+1)/H*.8,.1+((j*7+i*3)%5-2)*.035,sy,d.szin,vi,j===n-1?1:j===n-2&&t-p.dob[n-1].t<.1?.5:0)}}
        const teto=o.teto=ALAP+n*H;let hx=null,hy=0;
        if(p.log&&p.el){if(p.es){const h=v.esoHely(p,t),ug=Math.exp(-(t-p.es.t)*9);this._d(X+h.x,teto+h.y+H/2,0,(p.es.x0*.13)*ug,.12,1,p.log.szin,0,1);const fel=(t-p.es.t)*16;hx=p.es.x0*(1-fel*.1);hy=teto+LOG+H+.35+fel}
          else if(t>=p.log.be){const e=1-sima((t-p.log.be)/(p.log.kesz-p.log.be)),x=v.hintaX(p,t),m=Math.max(0,3-(p.log.hat-t)),rz=x*.13+(p.gep?0:Math.sin(this.t*42)*.025*m);hy=teto+LOG+H+e*7;this._d(X+x,hy-H/2,0,rz,.12,1,p.log.szin,0,1);hx=x;hy+=.32}
          if(hx!==null){const L=9;V.set(X,hy+L*.97,0);const dx=-hx,dy=L*.97,ho=Math.hypot(dx,dy);Q.setFromEuler(E.set(0,0,Math.atan2(-dx,dy)));this.kot.setMatrixAt(nk++,M.compose(V.set(X+hx+dx/2,hy+dy/2,0),Q,S.set(1,ho,1)))}}
        if(vt<16&&o.tok>0){const u=vt/16;this.gyuru.setMatrixAt(ng++,M.compose(V.set(X+(o.vx[n-1]||0),teto-.5,1.3),Q.identity(),S.setScalar((1.1+u*1.5)*(u>.8?(1-u)*5:1))))}}
      // a figura a torony mellett; ha a kép feljebb megy, hófelhőn emelkedik vele
      const G=o.G,m=.7*z**.75;o.gy=fy;if(o.orom>0)o.orom-=dt;const mod=!p?'all':!p.el?'szomoru':o.orom>0||kesz===p.id?'orom':'all';mozgat(G,dt,mod);G.position.set(X+2.3*z**.5,fy+(fy>.05?.42*m:0),1.1);G.rotation.y=-.18;G.scale.setScalar(m);if(fy>.05)this.felho.setMatrixAt(nf++,M.compose(V.set(G.position.x,fy+.1+Math.sin(this.t*1.3+i)*.05,1.1),Q.identity(),S.setScalar(1.15*m)))});
    for(const[q,n]of [[this.pap,this.nd],[this.sza,this.nd],[this.mas,this.nm],[this.kot,nk],[this.gyuru,ng],[this.felho,nf],[this.talp,this.tor.length]]){if(!n)q.setMatrixAt(0,NULLA);q.count=Math.max(1,n);q.instanceMatrix.clearUpdateRanges();q.instanceMatrix.addUpdateRange(0,q.count*16);q.instanceMatrix.needsUpdate=true;if(q.instanceColor){q.instanceColor.clearUpdateRanges();q.instanceColor.addUpdateRange(0,q.count*3);q.instanceColor.needsUpdate=true}}
    this.eg.frissit(this.t,this.cam);this.ho(this.t,V.set(0,k.y+2,8));this.lamp(this.t);this.kor(this.t);this.r.frissit(dt)}
}
export {ALAP,V,T,R};
