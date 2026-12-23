// A Hóvárak háborúja látványa: hatszögekből álló havas térkép, várak, nyilak, repülő hógolyók. A kamera áll; a mezők, golyók és burák összevontan rajzolódnak.
import * as T from '../../vendor/three.module.js';import {jel,eg,hoeses,fenyok,Reszek,vel,haz} from '../vilag.js';import {figura,mozgat} from '../allatok.js';
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),FEHER=new T.Color(0xffffff),NULLA=new T.Matrix4().makeScale(0,0,0),EGY=new T.Vector3(1,1,1);
const gombok=[[18,13],[12,9],[8,6]].map(([a,b])=>new T.SphereGeometry(1,a,b)),FENYES=new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),IZZO=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const HX=4,MAG=1.15,MAXG=150,MAXNY=12,sima=u=>u<=0?0:u>=1?1:u*u*(3-2*u),KW=new T.Color(0xefedfb),KE=new T.Color(0xdcd9f2);

// --- összevonás: sok kis alakzatból egyetlen, csúcsonként színezett alakzat. l=[{g,mt,c}]
function olvaszt(l){let n=0,k=0;for(const o of l){n+=o.g.attributes.position.count;k+=o.g.index?o.g.index.count:o.g.attributes.position.count}const p=new Float32Array(n*3),q=new Float32Array(n*3),c=new Float32Array(n*3),ix=new Uint32Array(k),N=new T.Matrix3();let b=0,i=0;
  for(const o of l){const P=o.g.attributes.position,Nr=o.g.attributes.normal;N.getNormalMatrix(o.mt);for(let j=0;j<P.count;j++){V.fromBufferAttribute(P,j).applyMatrix4(o.mt).toArray(p,(b+j)*3);V.fromBufferAttribute(Nr,j).applyMatrix3(N).normalize().toArray(q,(b+j)*3);o.c.toArray(c,(b+j)*3)}
    if(o.g.index)for(let j=0;j<o.g.index.count;j++)ix[i++]=b+o.g.index.getX(j);else for(let j=0;j<P.count;j++)ix[i++]=b+j;b+=P.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(new T.BufferAttribute(ix,1));return g}
function darabok(gy,resz=new Set(),szur){const inv=new T.Matrix4().copy(gy.matrixWorld).invert(),l=[];const jar=o=>{if(o!==gy&&resz.has(o))return;if(o.isMesh&&(!szur||szur(o.material))){const mt=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);let g=o.geometry;if(g.type==='SphereGeometry'&&g.parameters.radius===1){const s=mt.getMaxScaleOnAxis();g=gombok[s>.45?1:2]}l.push({g,mt,c:o.material.color.clone()})}o.children.forEach(jar)};jar(gy);return l}
// A közös állatfigura kilenc mozgó részből álló változata; ugyanaz a mozgat() mozgatja
const RESZEK=u=>[u.test,u.fej,...u.kar,...u.lab,...u.szem,...(u.farok?[u.farok]:[])],figTar=new Map();
function konnyuFigura(faj,szin){const k=faj+szin;if(!figTar.has(k)){const G=figura(faj,szin);G.updateMatrixWorld(true);const l=RESZEK(G.userData),resz=new Set(l);figTar.set(k,l.map(r=>({geo:olvaszt(darabok(r,resz)),p:r.position.clone(),q:r.rotation.clone(),szulo:l.indexOf(r.parent)})))}
  const G=new T.Group(),r=figTar.get(k).map((d,i)=>{const x=new T.Mesh(d.geo,FENYES);x.position.copy(d.p);x.rotation.copy(d.q);x.castShadow=i<2;return x});figTar.get(k).forEach((d,i)=>(d.szulo<0?G:r[d.szulo]).add(r[i]));Object.assign(G.userData,{test:r[0],fej:r[1],kar:[r[2],r[3]],lab:[r[4],r[5]],szem:[r[6],r[7]],farok:r[8]||null,ido:Math.random()*9});return G}
// Egy vár: öregtorony csipkékkel, négy saroktorony színes süveggel, kapu, zászló
const varTar=new Map(),KOCKA=new T.BoxGeometry(1,1,1);
function varAlak(szin){if(varTar.has(szin))return varTar.get(szin);const sz=new T.Color(szin),l=[],be=(g,c,x,y,z,sx=1,sy=sx,sz2=sx,ry=0,rz=0)=>l.push({g,mt:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,rz)),new T.Vector3(sx,sy,sz2)),c}),heng=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n);
  be(heng(1.72,1.82,.22,22),KW,0,.11,0);be(heng(1.16,1.3,1.35,18),KW,0,.85,0);for(let i=0;i<9;i++){const a=i/9*6.283+.35;be(KOCKA,KW,Math.sin(a)*1.06,1.68,Math.cos(a)*1.06,.42,.36,.3,a)}
  const tor=heng(.42,.46,1,12),csucs=new T.ConeGeometry(.6,1,14);for(const[x,z,h]of [[-1.22,-.82,2.25],[1.22,-.82,2.25],[-1.3,.72,1.85],[1.3,.72,1.85]]){be(tor,KW,x,h/2+.1,z,1,h,1);be(heng(.5,.5,.16,12),KE,x,h+.08,z);be(csucs,sz,x,h+.65,z,1,1.05,1)}
  const barna=new T.Color(0x5f3a30);be(KOCKA,barna,0,.6,1.28,.62,.85,.14);be(heng(.31,.31,.14,14).rotateX(Math.PI/2),barna,0,1.02,1.28);
  be(heng(.05,.06,3.9,6),new T.Color(0x6b4436),-.98,3,-1,1,1,1,0,.06);const lap=new T.Shape([new T.Vector2(0,0),new T.Vector2(1.35,.06),new T.Vector2(1.1,.42),new T.Vector2(1.35,.78),new T.Vector2(0,.82)]);be(new T.ExtrudeGeometry(lap,{depth:.05,bevelEnabled:false}),sz,-1.08,4.05,-1.02);
  const g=olvaszt(l);varTar.set(szin,g);return g}

export class Szin{
  constructor(){const sc=this.sc=new T.Scene();this.t=0;this.eg=eg(sc,{kodE:.0026,kod:0xb9bbe6});this.cam=new T.PerspectiveCamera(27,16/9,6,700);this.ho=hoeses(sc,420,34);this.r=new Reszek(sc,520);
    const n=this.eg.nap,s=n.shadow.camera;s.near=5;s.far=170;n.position.set(-30,62,26);n.target.position.set(0,0,-3);n.target.updateMatrixWorld();
    const f=new T.Mesh(new T.PlaneGeometry(500,360),new T.MeshStandardMaterial({color:0xccd2f2,roughness:1}));f.rotation.x=-Math.PI/2;f.position.set(0,-.02,-60);f.receiveShadow=true;sc.add(f);
    // háttér: három ház és a fenyves; az első sor díszítve
    const hz=[[-15.5,-15.6,.28,0xa83a46],[.5,-16.8,-.03,0x4b63b4],[16.5,-15.8,-.25,0x4d8a57]],fh=[];for(const[x,z,m]of [[-23.5,-15,1.35],[-8.4,-15.2,1.3],[8.3,-15.4,1.3],[24.5,-15.2,1.3],[-31,-10,1.5],[32,-10.5,1.45],[-36,1,1.55],[37,2,1.5],[-42,-13,1.7],[43,-13,1.7]])fh.push({x,z,y:0,s:m,l:true});
    for(let i=0;i<2400&&fh.length<96;i++){const z=vel(-78,-20.5),x=vel(-1,1)*(34-z*.75);if(hz.some(h=>Math.abs(h[0]-x)<5.6&&z>h[1]-5))continue;if(fh.some(q=>(q.x-x)**2+(q.z-z)**2<15))continue;fh.push({x,z,y:0,s:vel(1.5,2.1),l:z>-34})}this.lamp=fenyok(sc,fh);
    const vil=a=>a.isMeshBasicMaterial||a.emissiveIntensity>1&&a.emissive.getHex()>0,hl=[],hv=[];for(const[x,z,r,sz]of hz){const g=haz(sz,.92,true),b=new T.Group();g.position.set(x,0,z);g.rotation.y=r;b.add(g);b.updateMatrixWorld(true);hl.push(...darabok(b,undefined,a=>!vil(a)));hv.push(...darabok(b,undefined,vil))}const hm=new T.Mesh(olvaszt(hl),FENYES);hm.castShadow=true;sc.add(hm,new T.Mesh(olvaszt(hv),IZZO));
    // mezők: színes tömb és rajta halványabb, havas lap
    const hat=r=>{const s=new T.Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return s},kie=(r,h,b)=>{const g=new T.ExtrudeGeometry(hat(r-b),{depth:h-b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2});g.rotateX(-Math.PI/2);return g};
    const tomb=(g,a,n,{arny=false,szin=false,kap=false}={})=>{const q=new T.InstancedMesh(g,a,n);q.castShadow=arny;q.receiveShadow=kap;q.frustumCulled=false;q.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let i=0;i<n;i++){q.setMatrixAt(i,NULLA);if(szin)q.setColorAt(i,FEHER)}q.count=1;sc.add(q);return q};
    const R0=HX/Math.sqrt(3);this.alj=tomb(kie(R0*.985,MAG,.09),new T.MeshStandardMaterial({color:0xffffff,roughness:.62}),60,{arny:true,szin:true,kap:true});this.lap=tomb(kie(R0*.8,.12,.04),new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),60,{szin:true,kap:true});
    this.golyok=tomb(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),MAXG,{arny:true});
    const bg=new T.SphereGeometry(1,26,12,0,Math.PI*2,0,Math.PI/2);this.bura=tomb(bg,new T.MeshStandardMaterial({color:0xb9ecff,roughness:.15,metalness:.05,transparent:true,opacity:.34,depthWrite:false,emissive:0x5fb8e8,emissiveIntensity:.25,side:T.DoubleSide}),12);this.bura.renderOrder=4;
    // nyilak: előre elkészített anyagok, a cső alakja körönként új
    const ures=new T.BufferGeometry();ures.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));ures.setAttribute('normal',new T.BufferAttribute(new Float32Array(9),3));this.ures=ures;const hegy=new T.ConeGeometry(.78,1.7,16);hegy.translate(0,.35,0);
    this.nyilak=Array.from({length:MAXNY},()=>{const a=new T.MeshStandardMaterial({color:0xf0283f,roughness:.5,emissive:0xc8102a,emissiveIntensity:.45,transparent:true}),cso=new T.Mesh(ures,a),h=new T.Mesh(hegy,a);cso.frustumCulled=h.frustumCulled=false;cso.castShadow=true;cso.visible=h.visible=false;cso.renderOrder=h.renderOrder=5;sc.add(cso,h);return{a,cso,h,el:false}});
    this.szalagA=new T.MeshStandardMaterial({color:0xffc93c,roughness:.35,metalness:.25,emissive:0xb87400,emissiveIntensity:.35});this.szalagok=[];this.repul=[];this.varak=[];this.mezok=[];this.b=[];this.aspekt=0}

  // T_: a térkép (hovar-logika.terkep), l: a várak [{szin,figurak:[{faj,szin}]}]
  epit(T_,l,tul){for(const v of this.varak)this.sc.remove(v.G);this.torol();this.szalagoz([]);this.repul=[];this.T=T_;const y0=(Math.min(...T_.mezok.map(m=>m.y))+Math.max(...T_.mezok.map(m=>m.y)))/2;this.mezok=T_.mezok.map((m,i)=>({x:m.x*HX,z:(m.y-y0)*HX,ki:tul[i],uj:-1,t:9}));
    this.varak=l.map((a,i)=>{const G=new T.Group(),m=this.mezok[T_.var[i]],test=new T.Mesh(varAlak(a.szin),FENYES);test.castShadow=test.receiveShadow=true;G.add(test);G.position.set(m.x,MAG+.02,m.z);G.rotation.y=-m.x*.008;this.sc.add(G);return{G,figs:this.allatok(G,a.figurak),szin:new T.Color(a.szin),x:m.x,z:m.z,mod:'all',bura:0,cel:0,rug:9,hatul:T_.mezok[T_.var[i]].r<2}});
    this.lapok=this.varak.map(v=>v.szin.clone().lerp(FEHER,.5));this.alj.count=this.lap.count=this.mezok.length;this.friss=true;const mx=Math.max(...this.mezok.map(m=>Math.abs(m.x)))+3,c=this.eg.nap.shadow.camera;c.left=-mx-9;c.right=mx+9;c.top=mx*.72+12;c.bottom=-mx*.72-6;c.updateProjectionMatrix();this.igazit()}
  allatok(G,l){const n=l.length,s=n>2?.44:n>1?.52:.66;return l.map((f,k)=>{const F=konnyuFigura(f.faj,f.szin);F.position.set((k-(n-1)/2)*(n>2?.78:1.02),1.52,.12+(n>2&&k===1?.35:0));F.scale.setScalar(s);G.add(F);return F})}
  // Játék közben új gazda (visszatérő vagy beszálló játékos) állatai a váron
  figurak(i,l){const v=this.varak[i];v.figs.forEach(f=>v.G.remove(f));v.figs=this.allatok(v.G,l)}
  // A kamera beállítása: a térkép kitölti a képet, felül hely marad a házaknak és a névtábláknak
  igazit(){const c=this.cam;this.aspekt=c.aspect;if(!this.mezok.length)return;const p=[];for(const m of this.mezok)for(const s of [-1,1])p.push([m.x+s*2,.3,m.z+s*2.2]);for(const v of this.varak)p.push([v.x,v.hatul?5.2:1,v.z]);let d=70,z=0;const a=41*Math.PI/180;
    for(let k=0;k<70;k++){c.position.set(0,Math.sin(a)*d,z+Math.cos(a)*d);c.lookAt(0,0,z);c.updateMatrixWorld();let x1=0,y0=9,y1=-9;for(const q of p){V.set(...q).project(c);x1=Math.max(x1,Math.abs(V.x));y0=Math.min(y0,V.y);y1=Math.max(y1,V.y)}
      d*=1+(Math.max(x1/.935,(y1-y0)/1.07)-1)*.6;z-=((y0+y1)/2+.13)*d*.3}
    this.hol=this.varak.map(v=>{V.set(v.x,v.hatul?MAG+5:MAG*.6,v.z+(v.hatul?-1:2.25)).project(c);return{x:(V.x+1)/2,y:(1-V.y)/2,felul:v.hatul}})}
  kep(x,y,z){V.set(x,y,z).project(this.cam);return[(V.x+1)/2,(1-V.y)/2]}
  // --- mezők gazdát cserélnek: felugrik, átfordul, új színnel esik vissza
  fordit(m,ki){const q=this.mezok[m];q.uj=ki;q.t=0;this.r.szor(V.set(q.x,MAG,q.z),10,{ero:5,fel:5,m:.3,elet:.9})}
  mind(tul){tul.forEach((t,i)=>{const q=this.mezok[i];if(q.ki!==t&&q.uj!==t||q.uj>=0&&q.uj!==t){q.ki=t;q.uj=-1;q.t=9}});this.friss=true}
  // --- nyíl i várától c felé; eddig: meddig ér el (1 = a várig), golyo: hány hógolyó repül rajta
  nyil(i,c,{eddig=1}={}){const n=this.nyilak.find(n=>!n.el);if(!n)return null;const a=this.varak[i],b=this.varak[c],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,h=MAG+4.6+L*.13,p0=new T.Vector3(a.x+ux*1.5,MAG+2.5,a.z+uz*1.5+.4),p3=new T.Vector3(b.x-ux*2.35,MAG+1.9,b.z-uz*2.35+.4),p1=new T.Vector3(a.x+dx*.3,h,a.z+dz*.3+.4),p2=new T.Vector3(a.x+dx*.7,h,a.z+dz*.7+.4);
    const g=new T.CubicBezierCurve3(p0,p1,p2,p3);n.cso.geometry!==this.ures&&n.cso.geometry.dispose();n.cso.geometry=new T.TubeGeometry(g,44,.27,8,false);n.db=n.cso.geometry.index.count;Object.assign(n,{el:true,g,t:0,eddig,halv:0,cel:1,ut:0});n.a.opacity=1;n.cso.visible=n.h.visible=true;return n}
  halvanyit(){for(const n of this.nyilak)if(n.el)n.cel=.22}
  torol(){for(const n of this.nyilak)if(n.el){n.el=false;n.cso.visible=n.h.visible=false}for(const v of this.varak){v.cel=0;v.mod='all'}}
  // becsapódás a vár körül
  puff(c,db=16){const v=this.varak[c];v.rug=0;this.r.szor(V.set(v.x,MAG+2,v.z+1.2),db,{ero:7,fel:6,m:.42,elet:1.1,szorodas:1.2})}
  puffHely(p,db=24){this.r.szor(p,db,{ero:7,fel:5,m:.45,elet:1.1,szorodas:.8})}
  vedelem(c,b){this.varak[c].cel=b?1:0}
  // gyűjtés: kis hógolyók ugranak a földről a várba
  gyujt(i,db){const v=this.varak[i];for(let k=0;k<db*2;k++){const a=k*2.4+.6,p=new T.Vector3(v.x+Math.cos(a)*2.6,MAG+.2,v.z+Math.sin(a)*2+.6),q=new T.Vector3(v.x,MAG+2.2,v.z+.6);this.repul.push({g:new T.QuadraticBezierCurve3(p,p.clone().lerp(q,.45).setY(MAG+5),q),t:-k*.13,T:.62,eddig:1,m:.36,no:1})}}
  // --- szövetségek: arany szalag a két vár között
  szalagoz(l){for(const s of this.szalagok){if(l.some(([a,b])=>s.k===a+'-'+b))continue;this.sc.remove(s.o);s.o.geometry.dispose();s.ki=true}this.szalagok=this.szalagok.filter(s=>!s.ki);
    for(const[a,b]of l){const k=a+'-'+b;if(this.szalagok.some(s=>s.k===k))continue;const A=this.varak[a],B=this.varak[b],L=Math.hypot(A.x-B.x,A.z-B.z),p=x=>new T.Vector3(x.x,MAG+2.6,x.z+.1),g=new T.QuadraticBezierCurve3(p(A),new T.Vector3((A.x+B.x)/2,MAG+4.4+L*.12,(A.z+B.z)/2),p(B)),o=new T.Mesh(new T.TubeGeometry(g,30,.12,6,false),this.szalagA);o.castShadow=true;o.frustumCulled=false;this.sc.add(o);this.szalagok.push({k,o})}}
  szalagSzakad(a,b){const k=Math.min(a,b)+'-'+Math.max(a,b),s=this.szalagok.find(s=>s.k===k);if(!s)return;const A=this.varak[a],B=this.varak[b];for(let i=1;i<6;i++)this.r.szor(V.set(A.x+(B.x-A.x)*i/6,MAG+4,A.z+(B.z-A.z)*i/6),4,{szin:[0xffc93c,0xfff1b8],ero:3,fel:3,m:.26,elet:1});this.sc.remove(s.o);s.o.geometry.dispose();this.szalagok=this.szalagok.filter(x=>x!==s)}
  unnepel(i,szin){const v=this.varak[i];v.mod='orom';this.r.szor(V.set(v.x,MAG+5,v.z),60,{szin,lap:1,fel:10,ero:8,elet:3})}

  rajzol(dt){this.t+=dt;const t=this.t;if(this.cam.aspect!==this.aspekt){this.igazit();this.ujHely=true}
    let mozog=this.friss;for(const q of this.mezok)if(q.t<.8)mozog=true;
    if(mozog){this.friss=false;this.mezok.forEach((q,i)=>{let y=0,rx=0;if(q.t<.8){q.t+=dt;const u=Math.min(1,q.t/.8);y=Math.sin(u*Math.PI)*2.6;rx=sima(u)*Math.PI*2;if(u>.5&&q.uj>=0){q.ki=q.uj;q.uj=-1}if(u>=1){q.t=9;y=rx=0}this.friss=true}
      Q.setFromEuler(E.set(rx,0,0));M.compose(V.set(q.x,y,q.z),Q,EGY);this.alj.setMatrixAt(i,M);V.set(0,MAG,0).applyQuaternion(Q);M.compose(V.set(q.x+V.x,y+V.y,q.z+V.z),Q,EGY);this.lap.setMatrixAt(i,M);this.alj.setColorAt(i,this.varak[q.ki].szin);this.lap.setColorAt(i,this.lapok[q.ki])});
      for(const q of [this.alj,this.lap]){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}}
    let nb=0;this.varak.forEach((v,i)=>{v.figs.forEach(f=>mozgat(f,dt,v.mod));v.bura+=(v.cel-v.bura)*(1-Math.exp(-7*dt));if(v.rug<1){v.rug+=dt;const u=v.rug;v.G.scale.set(1+Math.sin(u*22)*.05*Math.exp(-u*5),1-Math.sin(u*22)*.08*Math.exp(-u*5),1);if(u>=1)v.G.scale.set(1,1,1)}if(v.bura>.02){const m=2.35*v.bura*(1+(v.rug<1?Math.sin(v.rug*30)*.05*Math.exp(-v.rug*4):0));this.bura.setMatrixAt(nb++,M.compose(V.set(v.x,MAG,v.z),Q.identity(),S.set(m,m*1.62,m*.98)))}});this.bura.count=Math.max(1,nb);if(!nb)this.bura.setMatrixAt(0,NULLA);this.bura.instanceMatrix.needsUpdate=true;
    for(const n of this.nyilak)if(n.el){n.t+=dt;const u=sima(n.t/.55)*n.eddig,k=Math.max(6,(n.db*u/48|0)*48);n.cso.geometry.setDrawRange(0,k);n.g.getPoint(u,V);n.h.position.copy(V);n.g.getTangent(Math.min(1,u),S);Q.setFromUnitVectors(M0,S.normalize());n.h.quaternion.copy(Q);n.a.opacity+=(n.cel-n.a.opacity)*(1-Math.exp(-6*dt))}
    let ng=0;for(const g of this.repul){g.t+=dt;const u=g.t/g.T;if(u>=1){g.vege=true;continue}if(u<0){if(!g.no)continue}if(ng>=MAXG)continue;const w=Math.max(0,u);g.g.getPoint(w*g.eddig,V);const m=g.m*(g.no?Math.min(1,(g.t+.5)*3)*(w>.85?(1-w)/.15:1):Math.min(1,w*8));if(m<=0)continue;this.golyok.setMatrixAt(ng++,M.compose(V,Q.identity(),S.setScalar(m)))}
    for(const n of this.nyilak)if(n.el&&n.cel===1&&n.t>.25)for(let k=0;k<3;k++){const w=(n.t*.85+k/3)%1,x=w*n.eddig;if(x>sima(n.t/.55)*n.eddig||ng>=MAXG)continue;n.g.getPoint(x,V);V.y+=.5;const m=.42*Math.min(1,w*7,(1-w)*7);if(m>.01)this.golyok.setMatrixAt(ng++,M.compose(V,Q.identity(),S.setScalar(m)))}
    if(this.repul.some(g=>g.vege))this.repul=this.repul.filter(g=>!g.vege);if(!ng)this.golyok.setMatrixAt(0,NULLA);this.golyok.count=Math.max(1,ng);this.golyok.instanceMatrix.needsUpdate=true;
    this.eg.frissit(t,this.cam);this.ho(t,V.set(0,4,0));this.lamp(t);this.r.frissit(dt)}
}
const M0=new T.Vector3(0,1,0);
export {T,V,MAG};
