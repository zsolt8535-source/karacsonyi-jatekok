// Közös téli világ: ég, hóesés, fenyők, házak, hegyek, részecskék.
import * as T from '../vendor/three.module.js';import {anyag,m,hoember,egyben} from './allatok.js';
export let R;
// jel: a minőségszabályzó aktuális beállításai; napok: a jelenetek árnyékot vető fényei; diszek: ami könnyű grafikánál elmarad
export const jel={px:1,maxPx:1920*1080,resz:1,ho:1,konnyu:false,arny:2048};const napok=[],diszek=[];
export const disz=o=>{diszek.push(o);o.visible=!jel.konnyu;return o};
export function konnyuGrafika(b){jel.konnyu=b;for(const o of diszek)o.visible=!b}
// A rajzolt képpontok száma korlátos, a böngésző nagyítja fel a tévé méretére
export function meretez(w=innerWidth,h=innerHeight){R.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(jel.maxPx/(w*h))));R.setSize(w,h,false);jel.px=R.domElement.height/1080}
export function minosegBe(s){jel.maxPx=s.px;jel.arny=s.arny;jel.resz=s.resz;jel.ho=s.ho;R.shadowMap.autoUpdate=s.arny>0;for(const n of napok){n.shadow.intensity=s.arny?1:0;if(s.arny&&n.shadow.mapSize.x!==s.arny){n.shadow.mapSize.set(s.arny,s.arny);n.shadow.map?.dispose();n.shadow.map=null}}meretez()}
export function motor(vaszon){R=new T.WebGLRenderer({canvas:vaszon,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.1;meretez();return R}
export const vel=(a,b)=>a+Math.random()*(b-a);
// hold: merre álljon a hold az égen
export function eg(sc,{fent=0x070f3c,kozep=0x3b3f9e,lent=0xffa27c,kod=0x8b9bdc,kodE=.0052,hold=[-.34,.3,-.88]}={}){
  sc.fog=new T.FogExp2(kod,kodE);
  const g=new T.Mesh(new T.SphereGeometry(900,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0},a:{value:new T.Color(fent)},b:{value:new T.Color(kozep)},c:{value:new T.Color(lent)},hd:{value:new T.Vector3(...hold).normalize()}},
    vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform float t;uniform vec3 a,b,c,hd;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
    void main(){vec3 q=normalize(v);float y=q.y;vec3 k=mix(c,mix(c,b,.6)+vec3(.05,0.,.05),smoothstep(-.02,.1,y));k=mix(k,b,smoothstep(.07,.24,y));k=mix(k,a,smoothstep(.2,.62,y));
    float an=atan(q.z,q.x);vec2 p=vec2(an*60.,y*90.),i=floor(p);float s=h(i);vec2 f=fract(p)-.5-.3*(vec2(h(i+3.),h(i+7.))-.5);float r=length(f);k+=step(.9,s)*(smoothstep(.13,.0,r)+.25*smoothstep(.42,.0,r)*step(.975,s))*smoothstep(.1,.34,y)*(.65+.35*sin(t*2.+s*60.))*vec3(1.,.95,.88);
    float w=sin(an*3.+t*.12)*.06+sin(an*7.-t*.2)*.025,d=y-.34-w,au=exp(-abs(d)*11.)*smoothstep(-.02,.06,d+.03)*(.6+.4*sin(an*22.+t*.7+sin(an*9.)*2.));k+=au*mix(vec3(.1,.8,.6),vec3(.55,.28,.95),smoothstep(0.,.2,d))*.42;
    float m=dot(q,hd),mk=smoothstep(.99885,.99905,m);k+=vec3(1.,.82,.6)*(pow(max(m,0.),900.)*.55+pow(max(m,0.),60.)*.2);k=mix(k,vec3(1.,.95,.82)*(.93+.07*n(q.xy*90.)),mk);
    vec2 fp=vec2(an*4.+t*.006,y*26.);float fh=smoothstep(.52,.86,n(fp)*.62+n(fp*2.3+5.)*.38)*smoothstep(.0,.07,y)*smoothstep(.42,.16,y);k=mix(k,mix(c,vec3(1.,.9,.92),.45)*mix(1.,.6,smoothstep(.1,.36,y)),fh*.5);
    k+=(h(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    }`}));g.renderOrder=1;/* a tömör tárgyak után: így csak a szabadon maradt képpontokat számolja */g.frustumCulled=false;sc.add(g);
  const hf=new T.HemisphereLight(0xc9dcff,0x9a93d0,1.75);sc.add(hf);const nap=new T.DirectionalLight(0xffd3a3,3);nap.position.set(-45,60,30);nap.castShadow=true;nap.shadow.mapSize.setScalar(jel.arny||1024);nap.shadow.intensity=jel.arny?1:0;nap.shadow.bias=-.0006;nap.shadow.normalBias=.06;nap.shadow.radius=2;napok.push(nap);sc.add(nap,nap.target);
  return{nap,frissit(t,cam){g.material.uniforms.t.value=t;g.position.copy(cam.position)}}}
export function hoeses(sc,n=1400,d=70){const p=new Float32Array(n*3),q=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=vel(-d,d);p[i*3+1]=vel(0,50);p[i*3+2]=vel(-d,d);q[i]=Math.random()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('q',new T.BufferAttribute(q,1));
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},o:{value:new T.Vector3()},d:{value:d},px:{value:1}},vertexShader:'attribute float q;uniform float t,d,px;uniform vec3 o;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*(3.+3.*q),50.);p.x+=sin(t*(.5+q)+q*40.)*1.6;p.xz=mod(p.xz-o.xz+d,2.*d)-d+o.xz;p.y+=o.y-14.;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(9.,(60.+70.*q)/-v.z)*px;a=smoothstep(2.,9.,-v.z)*.85;}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,a*smoothstep(.5,.1,r));}'});
  const o=new T.Points(g,mat);o.frustumCulled=false;sc.add(o);return(t,k)=>{mat.uniforms.t.value=t;mat.uniforms.o.value.copy(k);mat.uniforms.px.value=jel.px;g.setDrawRange(0,n*jel.ho|0)}}
const LAMPA=[0xff4a4a,0xffc83d,0x4affa0,0x4ab8ff,0xff7ae0];
// Egy fenyő egyetlen idom: lelógó, cakkos ágszintek, rajtuk hó, alul törzs; a színek a csúcsokon. ret=[[sugár,magasság,közép y]…], ag: ágak száma
const FAIV=1.55,faU=(f)=>1-(1-Math.min(1,Math.max(0,f)))**(1/FAIV);
const faSugar=(ret,y)=>{let r=0;for(const[rr,h,cy]of ret){const f=(cy+h/2-y)/h;if(f>=0&&f<=1)r=Math.max(r,rr*faU(f))}return r};
export function faAlak(ret,ag,{torzs=.27,zold=[0x17503a,0x3f9a62],ho=1,egyszeru=false,iv=FAIV}={}){const P=[],N=[],C=[],I=[],sz=ag*2,A=new T.Color(zold[0]),B=new T.Color(zold[1]),F=new T.Color(0xffffff),K=new T.Color(),
    lap=(gy,szin,zart)=>{const p=[],ix=[];gy.forEach(g=>g.forEach(v=>p.push(...v)));for(let k=0;k+1<gy.length;k++)for(let i=0;i<sz;i++){const a=k*sz+i,b=k*sz+(i+1)%sz;const el=(m,n)=>Math.hypot(p[m*3]-p[n*3],p[m*3+2]-p[n*3+2])>1e-4;if(el(a+sz,b+sz))ix.push(a,a+sz,b+sz);if(el(a,b))ix.push(a,b+sz,b)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const q=g.attributes.normal;const b0=P.length/3;for(const j of ix)I.push(b0+j);for(const x of p)P.push(x);for(const x of q.array)N.push(x);for(let j=0;j<p.length/3;j++){const c=szin(j/sz|0,j%sz);C.push(c.r,c.g,c.b)}},
    kor=f=>Array.from({length:sz},(_,i)=>{const a=i/sz*6.2832,[r,y]=f(i);return[Math.cos(a)*r,y,-Math.sin(a)*r]});
  ret.forEach(([r,h,cy],e)=>{const t=cy+h/2,y=u=>t-h*(1-(1-u)**iv),zaj=i=>.5+.5*Math.sin(i*2.7+e*1.9),el=e*1.3|0;
    // ágak: felül sötét, a lelógó hegyük világos
    lap([kor(()=>[r*.3,y(.3)]),...(egyszeru?[]:[kor(i=>[r*(.72+.03*zaj(i)),y(.72)])]),kor(i=>i%2?[r*.83,y(.86)]:[r*(1+.05*zaj(i)),y(1)-h*.05])],(k,i)=>k===0?A:K.copy(A).lerp(B,k===1&&!egyszeru?.45:i%2?.5:1));
    lap([kor(i=>i%2?[r*.83,y(.86)]:[r*(1+.05*zaj(i)),y(1)-h*.05]),kor(()=>[0,y(.8)])],k=>K.copy(A).multiplyScalar(k?.45:.8));
    // hó a szint tetején, szabálytalan széllel
    const m=e===ret.length-1?1.25:1;lap([kor(()=>[0,t+.03*r]),...(egyszeru?[]:[kor(()=>[r*.26,y(.26)+.07*r])]),kor(i=>{const u=((i+el)%2?.42:.66)*(.86+.28*zaj(i*1.7))*ho*m;return[r*u,y(u)+.035*r]})],()=>F)});
  const al=ret[0][1]*.45+ret[0][2]-ret[0][1]/2;lap([kor(()=>[torzs*.8,al]),kor(()=>[torzs,0])],()=>K.set(0x6a4a33));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const csillagG=(k=1,v=.3)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*6.2832+Math.PI/2,r=(i%2?.47:1)*k;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const g=new T.ExtrudeGeometry(s,{depth:v,bevelSize:.07*k,bevelThickness:.09*k,bevelSegments:2});g.translate(0,0,-v/2);return g};
// körbe is csillagnak látszik: két, egymást keresztező lap
const keresztCsillag=()=>{const a=csillagG(),b=a.clone().rotateY(Math.PI/2),g=new T.BufferGeometry();for(const n of ['position','normal'])g.setAttribute(n,new T.Float32BufferAttribute([...a.attributes[n].array,...b.attributes[n].array],3));return g};
const FENYO=[[1.8,1.9,1.45],[1.45,1.75,2.4],[1.08,1.55,3.3],[.7,1.3,4.2]];const fenyoG={};
// Fenyők egy tömbben: helyek=[{x,y,z,s,l}] ; l: legyen-e rajta égősor
export function fenyok(sc,h){const N=h.length;if(!N)return()=>{};const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),fel=new T.Vector3(0,1,0);
  const tomb=(g,mat,n,arny=true)=>{const i=new T.InstancedMesh(g,mat,n);i.castShadow=arny;i.receiveShadow=false;i.frustumCulled=false;sc.add(i);return i};
  const C=new T.Color(),lamp=[],F=tomb(fenyoG[N>150]??=faAlak(FENYO,7,{egyszeru:N>150}),new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),N);
  h.forEach((f,i)=>{const s=f.s,v=1+.07*Math.sin(i*5.3);F.setMatrixAt(i,M.compose(V.set(f.x,f.y,f.z),Q.setFromAxisAngle(fel,i*1.7),S.set(s*v,s,s*v)));F.setColorAt(i,C.setRGB(.93+.07*Math.sin(i*3),.95+.05*Math.sin(i*7),.93+.07*Math.cos(i*4)));
    if(f.l)for(let k=0;k<30;k++){const y=.85+k/30*3.75,a=k*2.4,rr=faSugar(FENYO,y)*.95*v+.05;lamp.push([f.x+Math.cos(a)*rr*s,f.y+y*s,f.z+Math.sin(a)*rr*s,s*(k%3?.085:.115),k])}});Q.identity();
  if(lamp.length){const g=new T.SphereGeometry(1,8,6),cs=LAMPA.map((c,j)=>{const l=lamp.filter(x=>x[4]%5===j),mt=new T.MeshBasicMaterial({color:c,toneMapped:false}),i=tomb(g,mt,l.length,false);l.forEach((x,k)=>i.setMatrixAt(k,M.compose(V.set(x[0],x[1],x[2]),Q,S.setScalar(x[3]))));return mt});
    const cl=h.filter(f=>f.l),cst=tomb(keresztCsillag(),new T.MeshBasicMaterial({color:0xffdf6e,toneMapped:false}),cl.length,false);cl.forEach((f,i)=>cst.setMatrixAt(i,M.compose(V.set(f.x,f.y+5.08*f.s,f.z),Q,S.setScalar(.36*f.s))));
    return t=>cs.forEach((c,j)=>c.color.set(LAMPA[j]).multiplyScalar(.65+.55*(Math.sin(t*3+j*1.6)>-.2)))}
  return()=>{}}
// Izzó fényudvarok egyetlen rajzolással: l=[{x,y,z,c,s}], s = átmérő méterben
export function fenykorok(sc,l){const n=l.length,p=new Float32Array(n*3),c=new Float32Array(n*3),s=new Float32Array(n),C=new T.Color();l.forEach((o,i)=>{p.set([o.x,o.y,o.z],i*3);C.set(o.c);c.set([C.r,C.g,C.b],i*3);s[i]=o.s});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('szin',new T.BufferAttribute(c,3));g.setAttribute('m',new T.BufferAttribute(s,1));
  const mt=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},h:{value:1000}},vertexShader:'attribute vec3 szin;attribute float m;uniform float t,h;varying vec3 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(400.,m*h*projectionMatrix[1][1]*.5/-v.z);c=szin*(.85+.15*sin(t*2.+position.x*3.));}',fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.4);gl_FragColor=vec4(c*a*.62,1.);}'});const o=new T.Points(g,mt);o.frustumCulled=false;o.renderOrder=5;sc.add(disz(o));const v=new T.Vector2();return t=>{mt.uniforms.t.value=t;R.getDrawingBufferSize(v);mt.uniforms.h.value=v.y}}
// Fényfüzér két pont között, középen belógva; a visszaadott pontok kapnak fényudvart
export function fuzer(a,b,db,be=1.2){return Array.from({length:db},(_,i)=>{const u=(i+.5)/db;return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u-Math.sin(u*Math.PI)*be,z:a.z+(b.z-a.z)*u,c:LAMPA[i%5]}})}
export function egok(sc,l,r=.13){const g=new T.InstancedMesh(new T.SphereGeometry(r,8,6),new T.MeshBasicMaterial({toneMapped:false}),l.length),M=new T.Matrix4();l.forEach((o,i)=>{g.setMatrixAt(i,M.makeTranslation(o.x,o.y,o.z));g.setColorAt(i,new T.Color(o.c))});g.frustumCulled=false;sc.add(g)}
// Faház vastag hótetővel, jégcsapokkal, padlásablakkal. darabos: külön idomokban adja vissza (aki maga olvasztja össze)
export function haz(szin=0x9a4b3c,s=1,darabos=false){const G=new T.Group(),B=new T.BoxGeometry(1,1,1),ho=anyag(0xf8fbff,{roughness:1}),ab=anyag(0xffd98a,{emissive:0xffb648,emissiveIntensity:1.7}),sot=new T.Color(szin).multiplyScalar(.72).getHex(),gk=new T.SphereGeometry(1,10,8),cs=new T.ConeGeometry(1,1,6);m(B,szin,0,1.7,0,5,3.4,4.4,G);for(const y of [.75,1.5,2.25,3])m(B,sot,0,y,0,5.06,.06,4.46,G);for(const x of [-2.5,2.5])m(B,sot,x,1.7,2.2,.3,3.4,.3,G);
  const t=new T.Shape([new T.Vector2(-3.2,0),new T.Vector2(3.2,0),new T.Vector2(0,2.7)]),tg=new T.ExtrudeGeometry(t,{depth:5.2,bevelEnabled:true,bevelSize:.26,bevelThickness:.22,bevelSegments:3});tg.translate(0,0,-2.6);m(tg,ho,0,3.4,0,1,1,1,G);
  const or=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-2.35,0),new T.Vector2(2.35,0),new T.Vector2(0,1.98)]),{depth:.08,bevelEnabled:false});m(or,szin,0,3.55,2.8,1,1,1,G);const kor=new T.CylinderGeometry(1,1,1,16);for(const[c,r,z]of[[0xffffff,.46,2.88],[ab,.35,2.92]]){const q=m(kor,c,0,4.28,z,r,.07,r,G);q.rotation.x=Math.PI/2}m(B,0xffffff,0,4.28,2.97,.07,.7,.03,G);m(B,0xffffff,0,4.28,2.97,.7,.07,.03,G);
  for(const x of [-1.4,1.4]){m(B,0xffffff,x,1.9,2.2,1.25,1.35,.08,G);m(B,ab,x,1.9,2.25,1,1.1,.08,G);m(B,0xffffff,x,1.9,2.3,.08,1.1,.06,G);m(B,0xffffff,x,1.9,2.3,1,.08,.06,G);m(gk,ho,x,1.24,2.34,.72,.13,.2,G);for(const o of [-1,1])m(B,0x2f7a4a,x+o*.77,1.9,2.24,.26,1.3,.08,G)}
  m(B,0x5b3626,0,1.05,2.22,.95,2.1,.1,G);m(gk,0xffc83d,.33,1,2.3,.07,.07,.07,G);const k=new T.Mesh(new T.TorusGeometry(.27,.1,8,16),anyag(0x2f8a45));k.position.set(0,1.55,2.32);G.add(k);m(gk,0xd8344a,0,1.28,2.42,.1,.08,.06,G);m(B,0x7a4436,1.5,5.2,-.8,.8,1.9,.8,G);m(gk,ho,1.5,6.2,-.8,.62,.28,.62,G);
  for(const o of [-1,1]){for(let i=0;i<7;i++){const h=.3+.28*Math.abs(Math.sin(i*2.3+o)),q=m(cs,0xdfeeff,o*3.28,3.22-h/2,-2.4+i*.8,.09,h,.09,G);q.rotation.x=Math.PI}m(gk,ho,o*2.6,0,1.2,.9,.42,1.5,G)}m(gk,ho,-1.5,0,2.4,1.1,.34,.6,G);m(gk,ho,1.6,0,2.4,1.2,.3,.6,G);
  for(let i=0;i<13;i++){const q=m(new T.SphereGeometry(.11,6,5),new T.MeshBasicMaterial({color:LAMPA[i%5],toneMapped:false}),-3.1+i*.516,3.35-.12*Math.sin(i*1.5),2.93,1,1,1,G);q.castShadow=false}
  if(!darabos)egyben(G);G.scale.setScalar(s);return G}
// Havas hegylánc egyetlen idomban: tört sziklalapok, csipkés hóhatár, a tövük a köd színébe olvad
export function hegyek(sc,r=420,n=26,mag=1){const P=[],C=[],sz=13,gy=6,szikla=new T.Color(0x5f68b4),arnyek=new T.Color(0x8a86d2),ho=new T.Color(0xf4f3ff),kod=(sc.fog?.color.clone()??new T.Color(0x93a6ea)).lerp(new T.Color(0xffffff),.12),K=new T.Color();
  for(let q=0;q<n;q++){const a=q/n*6.283+vel(-.08,.08),h=vel(52,112)*mag,wx=vel(78,122),wz=vel(78,122),cx=Math.cos(a)*r,cz=Math.sin(a)*r,f=q*7.3,pont=(k,i)=>{const u=k/gy,j=i%sz,b=j/sz*6.283,g=.8+.2*Math.sin(b*3+f)+.13*Math.sin(b*7+f*2+k),rr=k?u**1.12*g:0;return[cx+Math.cos(b)*rr*wx,h*(1-u)*(1+(k&&k<gy?.09*Math.sin(j*4.1+k*2.7+f):0))-22*mag,cz+Math.sin(b)*rr*wz]};
    const lap=(A,B,D,v)=>{P.push(...A,...B,...D);const m=(A[1]+B[1]+D[1])/3,e=(m+22*mag)/h;K.copy(szikla).lerp(arnyek,.5+.5*Math.sin(v*2.3+f));if(e>.5+.13*Math.sin(v*1.9+f))K.copy(ho);K.lerp(kod,.14+.86*Math.max(0,1-e*1.5)*.95);for(let i=0;i<3;i++)C.push(K.r,K.g,K.b)};
    for(let k=0;k<gy;k++)for(let i=0;i<sz;i++){const A=pont(k,i),B=pont(k+1,i),D=pont(k+1,i+1),E=pont(k,i+1);lap(A,D,B,i+k*3);if(k)lap(A,E,D,i+k*3+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,fog:false}));o.frustumCulled=false;sc.add(o)}
// A nagy karácsonyfa: egy idom a fa, a gömbök és az égők tömbben, körben arany füzér
export function nagyFa(){const G=new T.Group(),FA=[[5.3,4.6,3.3],[4.5,4.2,5.5],[3.65,3.9,7.6],[2.75,3.5,9.6],[1.75,3,11.5]],M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),E=new T.Euler();
  const fa=new T.Mesh(faAlak(FA,15,{torzs:.85,zold:[0x0d4a30,0x35a05c],ho:.62}),new T.MeshStandardMaterial({vertexColors:true,roughness:.9}));fa.castShadow=true;fa.receiveShadow=true;G.add(fa);
  const L=LAMPA.map(()=>[]),D=[],hely=(y,a,t=.08)=>{const r=faSugar(FA,y)*.94+t;return[Math.cos(a)*r,y,Math.sin(a)*r]};
  for(let i=0;i<150;i++)L[i%5].push(hely(1.5+i/150*10.8,i*2.399));for(let i=0;i<54;i++)D.push(hely(1.6+i/54*9.8,i*2.399+1.1,.12));
  const gg=new T.SphereGeometry(1,16,12),go=new T.InstancedMesh(gg,new T.MeshStandardMaterial({metalness:.35,roughness:.18}),D.length);D.forEach((p,i)=>{const s=.34-.12*i/54;go.setMatrixAt(i,M.compose(V.set(...p),Q,S.setScalar(s)));go.setColorAt(i,C.set([0xf0304a,0xffbe32,0x2f9bff,0xf6f1ff,0xb04bff][i%5]))});go.castShadow=true;go.frustumCulled=false;G.add(go);
  const kis=new T.SphereGeometry(1,8,6),mt=L.map((l,j)=>{const a=new T.MeshBasicMaterial({color:LAMPA[j],toneMapped:false}),q=new T.InstancedMesh(kis,a,l.length);l.forEach((p,i)=>q.setMatrixAt(i,M.compose(V.set(...p),Q,S.setScalar(.125))));q.frustumCulled=false;G.add(q);return a});
  const fz=[];for(let i=0;i<=230;i++){const u=i/230,y=1.55+u*10.6,a=u*6.283*6.2;fz.push(new T.Vector3(...hely(y+.16*Math.sin(a*4),a,.1)))}const tu=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(fz),460,.085,5),anyag(0xffcf5a,{metalness:.35,roughness:.3,emissive:0x9a5a00,emissiveIntensity:.45}));G.add(tu);
  const c=new T.Mesh(csillagG(1.15,.34),new T.MeshBasicMaterial({color:0xffe07a,toneMapped:false}));c.position.set(0,13.6,0);G.add(c);const f=new T.PointLight(0xffc37a,85,30,1.7);f.position.set(0,5,6.5);G.add(f);
  G.userData.frissit=t=>{mt.forEach((a,j)=>a.color.set(LAMPA[j]).multiplyScalar(.5+.7*(Math.sin(t*2.5+j*1.3)>0)));c.rotation.y=Math.sin(t)*.5};return G}
// Szétszóródó darabok (hó, csillag, konfetti)
const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),E=new T.Euler();
export class Reszek{constructor(sc,n=500){this.n=n;this.i=0;this.a=[];this.g=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0xffffff,roughness:.8}),n);this.g.frustumCulled=false;sc.add(this.g);const M=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++){this.g.setMatrixAt(i,M);this.g.setColorAt(i,new T.Color(1,1,1));this.a.push(null)}}
  szor(p,db,{szin=0xffffff,ero=7,m:mt=.28,elet=1.1,fel=6,lap=0,szorodas=.4}={}){db*=jel.resz;db=Math.floor(db)+(Math.random()<db%1?1:0);if(!db)return;for(let k=0;k<db;k++){const i=this.i++%this.n,a=vel(0,6.283),r=vel(.2,1)*ero;this.a[i]={x:p.x+vel(-1,1)*szorodas,y:p.y+vel(0,1)*szorodas,z:p.z+vel(-1,1)*szorodas,vx:Math.cos(a)*r,vy:vel(.4,1)*fel,vz:Math.sin(a)*r,e:elet*vel(.7,1.2),t:0,m:mt*vel(.5,1.2),lap,r:vel(0,6)};this.g.setColorAt(i,new T.Color(Array.isArray(szin)?szin[k%szin.length]:szin))}this.g.instanceColor.needsUpdate=true}
  frissit(dt){let el=false;for(let i=0;i<this.n;i++){const o=this.a[i];if(!o)continue;el=true;o.t+=dt;if(o.t>o.e){this.a[i]=null;this.g.setMatrixAt(i,M.makeScale(0,0,0));continue}o.vy-=(o.lap?5:16)*dt;if(o.lap){o.vx*=.98;o.vz*=.98;o.vy=Math.max(o.vy,-3.5)}o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;const s=o.m*Math.min(1,(o.e-o.t)*4);Q.setFromEuler(E.set(o.r+o.t*5,o.r,o.t*7));this.g.setMatrixAt(i,M.compose(V.set(o.x,o.y,o.z),Q,o.lap?S.set(s,s*.15,s*.7):S.setScalar(s)))}if(el)this.g.instanceMatrix.needsUpdate=true}}
export const KONF=[0xffc83d,0xe8384f,0x3da9ff,0x39c46b,0xff7ae0,0xffffff];
export function takarit(sc){sc.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isLight)o.shadow?.map?.dispose()});sc.clear()}
