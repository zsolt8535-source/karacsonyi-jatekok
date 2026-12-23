// A „Ne ébreszd fel a Mikulást!” esti nappalija: kandalló, karácsonyfa, havas ablak, óra, szőnyeg, és a fotelben alvó nagy Mikulás.
// Ami nem mozog, néhány idommá olvad össze; a tűz és az ablak egy-egy kis árnyaló, így sok játékossal is gyors marad.
import * as T from '../../vendor/three.module.js';import {m,anyag} from '../allatok.js';import {faAlak,egok,fuzer,fenykorok} from '../vilag.js';
import {egybe,szakallAlak,sapkaAlak,gomb,gombK,heng,kup,doboz,HO} from './hobuli-alakok.js';
const P=0xc91f35,K=0x23252e,BOR=0xf0ae8c,ARANY=0xffc83d,FA=0x7a4526,FA2=0x5b3018;
const vaszon=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(o.ism){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.ism)}return t};
const csop=(sz,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);sz?.add(g);return g};
const ZAJ='float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}';
const VS='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const HATSO=-10;

export function szoba(sc){
  const t={value:0},B=new T.Group();sc.add(B);
  // --- padló, falak
  const deszka=vaszon(1024,1024,(g,w,h)=>{const sz=['#8a4f2b','#7d4525','#95582f','#84492a'];for(let i=0;i<8;i++){let x=-((i*377)%600);while(x<w){const l=420+((i*131+x*7)&255);g.fillStyle=sz[(i*3+(x/90|0)&3)];g.fillRect(x,i*128,l,128);g.globalAlpha=.16;for(let k=0;k<9;k++){g.strokeStyle=k%2?'#4a2410':'#c98550';g.lineWidth=1.5+k%3;g.beginPath();const y=i*128+10+k*13;g.moveTo(x,y);g.bezierCurveTo(x+l*.3,y+Math.sin(k+i)*9,x+l*.6,y-Math.cos(k*2+i)*9,x+l,y);g.stroke()}g.globalAlpha=1;g.fillStyle='#3a1c0c';g.fillRect(x+l-3,i*128,3,128);x+=l}g.fillStyle='#3a1c0c';g.fillRect(0,i*128,w,4)}},{ism:[2.6,2]});
  const padlo=new T.Mesh(new T.PlaneGeometry(46,36).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:deszka,roughness:.62}));padlo.position.set(0,0,6);padlo.receiveShadow=true;sc.add(padlo);
  const tap=vaszon(512,512,(g,w,h)=>{g.fillStyle='#1d5148';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle=i%2?'#1a4a42':'#22594f';g.fillRect(i*128,0,128,h)}const cs=(x,y,r)=>{g.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283,q=i%2?r*.38:i%4?r*.7:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};g.fillStyle='#d9b566';for(let i=0;i<4;i++)for(let k=0;k<4;k++)cs(64+i*128,64+k*128+(i%2)*64,(i+k)%2?15:9)},{ism:[5,2.2]});
  const falM=new T.MeshStandardMaterial({map:tap,roughness:.95});const fal=(w,x,z,r)=>{const q=new T.Mesh(new T.PlaneGeometry(w,18),falM);q.position.set(x,9,z);q.rotation.y=r;q.receiveShadow=true;sc.add(q);for(const[y,h,d,c]of[[1.7,3.4,.24,FA],[3.5,.3,.42,FA2],[.35,.7,.4,FA2],[17.4,1,.5,FA2]]){const l=m(doboz,c,0,0,0,w,h,d,B);l.position.set(x,y,z);l.rotation.y=r}for(let i=0;i<w/2.6-1;i++){const o=-w/2+1.3+i*2.6+.5,l=m(doboz,0x8a5230,x+Math.cos(r)*o,1.95,z-Math.sin(r)*o,2.05,2.2,.34,B);l.rotation.y=r}};
  fal(38,0,HATSO,0);fal(26,-18.5,2.5,Math.PI/2);fal(26,18.5,2.5,-Math.PI/2);
  // --- szőnyeg
  const szony=vaszon(1024,640,(g,w,h)=>{const el=(k,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(w/2,h/2,w/2*k,h/2*k,0,0,7);g.fill()};el(1,'#e9cf95');el(.965,'#7c1628');el(.86,'#e2b75c');el(.835,'#9d1f35');el(.6,'#d9a94e');el(.58,'#16473f');g.fillStyle='#f0d9a4';for(let i=0;i<36;i++){const a=i/36*6.283,x=w/2+Math.cos(a)*w/2*.91,y=h/2+Math.sin(a)*h/2*.91;g.beginPath();g.arc(x,y,9,0,7);g.fill()}
    for(let i=0;i<18;i++){const a=i/18*6.283;g.save();g.translate(w/2+Math.cos(a)*w/2*.72,h/2+Math.sin(a)*h/2*.72);g.fillStyle=i%2?'#f0d9a4':'#2c7a5c';for(let k=0;k<6;k++){g.rotate(1.0472);g.beginPath();g.ellipse(0,-17,6,15,0,0,7);g.fill()}g.restore()}
    g.save();g.translate(w/2,h/2);g.scale(1,.72);g.strokeStyle='#e2b75c';g.lineWidth=9;g.lineCap='round';for(let k=0;k<6;k++){g.rotate(1.0472);g.beginPath();g.moveTo(0,0);g.lineTo(0,-190);for(const y of[75,120,160]){g.moveTo(0,-y);g.lineTo(-34,-y-32);g.moveTo(0,-y);g.lineTo(34,-y-32)}g.stroke()}g.restore()});
  const sz=new T.Mesh(new T.CircleGeometry(1,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:szony,roughness:1}));sz.scale.set(14.5,1,6.2);sz.position.set(0,.03,4.4);sz.receiveShadow=true;sc.add(sz);
  // --- ablak: éj, hold, távoli dombok és sűrű hóesés
  const abl=new T.Mesh(new T.PlaneGeometry(9.4,7.6),new T.ShaderMaterial({uniforms:{t},vertexShader:VS,fragmentShader:`varying vec2 u;uniform float t;${ZAJ}
    void main(){vec2 p=u*vec2(1.24,1.);vec3 k=mix(vec3(.34,.4,.78),vec3(.05,.09,.33),smoothstep(.1,1.,u.y));k+=step(.985,h(floor(p*46.)))*.5*smoothstep(.45,.8,u.y);
    float d=length(p-vec2(.98,.8));k+=vec3(.75,.72,.6)*pow(max(0.,1.-d*1.7),4.)*.8;k=mix(k,vec3(1.,.96,.82),smoothstep(.078,.07,d));
    float b=.24+.07*sin(p.x*5.+1.)+.02*sin(p.x*17.);k=mix(k,vec3(.45,.53,.85),smoothstep(b+.008,b,u.y));float f=.13+.05*sin(p.x*3.7+4.);for(int i=0;i<7;i++){float x=float(i)*.19+.05,hh=.2+.09*h(vec2(float(i),3.));k=mix(k,vec3(.1,.2,.33),step(abs(p.x-x),(hh+.08-u.y)*.32)*step(u.y,hh+.08));}k=mix(k,vec3(.8,.87,1.),smoothstep(f+.01,f,u.y));
    for(int i=0;i<4;i++){float q=float(i),s=9.+q*6.;vec2 g=p*s+vec2(sin(t*.5+q*2.+p.y*3.)*.5,t*(2.2+.5*q)),c=floor(g);vec2 o=fract(g)-.5-.55*(vec2(h(c+q),h(c+q+9.))-.5);k+=smoothstep(.13,.02,length(o))*step(.45,h(c+q*5.))*(.95-.17*q);}
    float j=n(p*13.)*.5+n(p*31.)*.3;vec2 e=min(u,1.-u);k=mix(k,vec3(.85,.93,1.),smoothstep(.13,.0,min(e.x,e.y))*j*.9);gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    }`,toneMapped:false}));abl.position.set(0,10.2,HATSO+.08);sc.add(abl);
  for(const[x,y,w,h]of[[0,6.25,10.4,.5],[0,14.2,10.4,.5],[-4.95,10.2,.5,8.4],[4.95,10.2,.5,8.4],[0,10.2,.24,7.7],[0,10.9,9.6,.24]])m(doboz,0xe9dcc4,x,y,HATSO+.25,w,h,.45,B);m(doboz,0xe9dcc4,0,5.95,HATSO+.6,11.4,.32,1.2,B);
  for(const s of[-1,1]){for(let i=0;i<6;i++){const q=m(heng,i%2?0xa81c30:0x8d1526,s*(5.5+i*.42),9.9,HATSO+.6+(i%2)*.16,.3,10,.3,B);q.castShadow=false}m(heng,ARANY,s*6.5,8.2,HATSO+.72,1.35,.28,.5,B)}m(heng,ARANY,0,15.1,HATSO+.7,.14,17.5,.14,B).rotation.z=Math.PI/2;for(const s of[-1,1])m(gombK,ARANY,s*8.8,15.1,HATSO+.7,.32,.32,.32,B);
  for(let i=0;i<9;i++)m(doboz,i%2?0x8d1526:0xa81c30,-5.6+i*1.4,14.5-(i%2)*.12,HATSO+.62,1.42,1.5,.3,B).castShadow=false;
  // --- kandalló
  const kx=-11.6,ko=[0xa8968a,0x8f7f78,0xb8a596,0x9c877a];for(const s of[-1,1])for(let y=0;y<5;y++)for(let x=0;x<2;x++)m(doboz,ko[(y*3+x+(s>0?1:0))&3],kx+s*(2.45+(x-.5)*1.1),.62+y*1.2,HATSO+1.3,1.06,1.12,2.5+((y+x)%2)*.12,B);
  for(let i=0;i<6;i++)m(doboz,ko[(i*5+1)&3],kx-2.75+i*1.1,5.5,HATSO+1.3,1.06,1.05,2.6,B);m(doboz,FA2,kx,6.35,HATSO+1.4,7.7,.55,3.1,B);m(doboz,0x9b5a33,kx,6.72,HATSO+1.4,8,.22,3.3,B);
  for(let y=0;y<9;y++)for(let x=0;x<4;x++)m(doboz,ko[(y*7+x*3)&3],kx-2.1+x*1.36+(y%2)*.14,7.4+y*1.2,HATSO+.7,1.32,1.14,1.5,B);
  m(doboz,0x1c1210,kx,2.6,HATSO+.3,4,5,.4,B);m(doboz,0x55443c,kx,.14,HATSO+2.6,7,.28,3,B);for(const[x,r,z]of[[-.7,.25,1.5],[.6,-.3,1.4],[0,.05,2]]){const q=m(heng,0x4a2a18,kx+x,.65,HATSO+z,.3,2.5,.3,B);q.rotation.z=Math.PI/2+r}
  const tuz=new T.Mesh(new T.PlaneGeometry(4,4.4),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t},vertexShader:VS,fragmentShader:`varying vec2 u;uniform float t;${ZAJ}
    void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float a=0.;vec3 c=vec3(0.);for(int i=0;i<3;i++){float q=float(i),z=n(vec2(p.x*3.+q*7.,p.y*2.6-t*(2.1+q*.5)))*.6+n(vec2(p.x*7.+q,p.y*5.-t*4.))*.3,w=abs(p.x+(q-1.)*.34+(z-.45)*.6*p.y)-(.4-.07*q)*(1.-p.y*(1.15+.25*sin(t*3.+q*2.)));float f=smoothstep(.1,-.26,w)*smoothstep(1.,.45,p.y);c+=mix(vec3(1.,.2,.02),vec3(1.,.8,.28),f*f*(1.-p.y*.7))*f*.75;}
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`,toneMapped:false}));tuz.position.set(kx,2.55,HATSO+2);sc.add(tuz);
  // zoknik a párkányon, rajta gyertyák és kis fenyőgally
  [[-2.7,0xd8344a],[-1.35,0x2f8a5a],[1.35,0x2f6fd0],[2.7,0xe0a02c]].forEach(([x,c],i)=>{const g=csop(B,kx+x,5.95,HATSO+3.05);g.rotation.z=(i%2?-1:1)*.07;m(heng,c,0,-.75,0,.36,1.3,.24,g);m(gomb,c,.2,-1.5,.05,.55,.36,.3,g);m(heng,HO,0,0,0,.43,.38,.3,g);m(gombK,HO,.62,-1.5,.06,.2,.26,.28,g)});
  for(const[x,h]of[[-3.3,1.1],[-2.8,.7],[3.2,.9]]){m(heng,0xf3e3c4,kx+x,6.85+h/2,HATSO+1.7,.2,h,.2,B)}for(let i=0;i<15;i++){const q=m(kup,i%2?0x1f6a42:0x2c8a55,kx-2.2+i*.32,6.95+.1*(i%3),HATSO+2.1,.3,.75,.3,B);q.rotation.z=(i-7)*.12+(i%2?1:-1)*.7}for(let i=0;i<6;i++)m(gombK,P,kx-1.9+i*.77,7.05,HATSO+2.4,.16,.16,.16,B);
  // --- falióra a kéményen: a nagymutató éjfélre jár körbe, ez mutatja, mennyi van hátra
  const ora=csop(sc,kx,10.2,HATSO+1.55),lap=vaszon(512,512,g=>{g.fillStyle='#fff6df';g.beginPath();g.arc(256,256,256,0,7);g.fill();g.fillStyle='#d8344a';g.beginPath();g.moveTo(256,256);g.arc(256,256,236,-Math.PI/2-.55,-Math.PI/2);g.fill();g.fillStyle='#fff6df';g.beginPath();g.arc(256,256,150,0,7);g.fill();g.fillStyle='#3b1f12';g.font='900 62px Georgia,serif';g.textAlign='center';g.textBaseline='middle';for(let i=1;i<13;i++){const a=i/12*6.283-1.5708;g.fillText(i,256+Math.cos(a)*192,262+Math.sin(a)*192)}});
  const keret=new T.Mesh(new T.TorusGeometry(1.95,.26,12,40),anyag(ARANY,{metalness:.3,roughness:.35}));ora.add(keret);const szl=new T.Mesh(new T.CircleGeometry(1.95,48),new T.MeshBasicMaterial({map:lap,color:0xe6dccb}));ora.add(szl);const mut=(w,l,z)=>{const g=csop(ora,0,0,z);const q=m(doboz,0x3b1f12,0,l/2-.15,0,w,l,.05,g);q.castShadow=false;return g},nagym=mut(.13,1.55,.1),kism=mut(.19,1,.06);m(gombK,ARANY,0,0,.12,.16,.16,.08,ora);
  // --- karácsonyfa
  const fx=11.8,fz=-5.4,RET=[[4.3,4,3.1],[3.6,3.7,5.1],[2.85,3.4,7.1],[2.05,3,9],[1.2,2.6,10.7]],fg=faAlak(RET,13,{torzs:.55,zold:[0x0c4a2c,0x2f9a55],ho:.42}),fc=fg.attributes.color;for(let i=0;i<fc.count;i++)if(fc.getX(i)===1&&fc.getZ(i)===1)fc.setXYZ(i,.06,.3,.13);
  const faM=new T.Mesh(fg,new T.MeshStandardMaterial({vertexColors:true,roughness:.9}));faM.position.set(fx,.2,fz);faM.castShadow=true;faM.receiveShadow=true;sc.add(faM);
  const sug=y=>{let r=0;for(const[rr,h,c]of RET){const f=(c+h/2-y)/h;if(f>=0&&f<=1)r=Math.max(r,rr*(1-(1-f)**.645))}return r},hely=(y,a,k=.95)=>{const r=sug(y)*k+.08;return{x:fx+Math.cos(a)*r,y:y+.2,z:fz+Math.sin(a)*r}};
  const SZ=[0xffd23d,0xff5a4a,0x6fe08a,0x5ab8ff,0xff8ae0],izzo=[];for(let i=0;i<120;i++){const y=1.5+i/120*9.8;izzo.push({...hely(y,i*2.399),c:SZ[i%5]})}
  const izzoM=SZ.map((c,j)=>{const l=izzo.filter((_,i)=>i%5===j),mt=new T.MeshBasicMaterial({color:c,toneMapped:false}),g=new T.InstancedMesh(new T.SphereGeometry(.105,8,6),mt,l.length),M=new T.Matrix4();l.forEach((o,i)=>g.setMatrixAt(i,M.makeTranslation(o.x,o.y,o.z)));g.frustumCulled=false;sc.add(g);return[mt,c]});
  {const D=[];for(let i=0;i<58;i++)D.push(hely(1.7+i/58*8.6,i*2.399+1.2));const g=new T.InstancedMesh(new T.SphereGeometry(.27,16,12),new T.MeshStandardMaterial({roughness:.18,metalness:.25}),D.length),M=new T.Matrix4(),C=new T.Color(),DC=[P,ARANY,0xf4f0ff,0x2f7fe0,0xe85aa0];D.forEach((o,i)=>{g.setMatrixAt(i,M.makeTranslation(o.x,o.y-.12,o.z));g.setColorAt(i,C.set(DC[i%5]))});g.frustumCulled=false;sc.add(g)}
  const cs=new T.Shape();for(let i=0;i<10;i++){const a=i/10*6.2832+Math.PI/2,r=(i%2?.45:1)*.95;cs[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const csM=new T.Mesh(new T.ExtrudeGeometry(cs,{depth:.22,bevelSize:.07,bevelThickness:.08,bevelSegments:2}),new T.MeshBasicMaterial({color:0xffd860,toneMapped:false}));csM.position.set(fx,12.75,fz);sc.add(csM);
  m(heng,FA2,fx,.45,fz,1.1,.9,1.1,B);m(heng,P,fx,.06,fz,3.5,.1,3.5,B);m(heng,HO,fx,.04,fz,3.75,.08,3.75,B);
  // --- kisasztal tejjel, keksszel; szundító cica a tűznél
  const ax=-5.9,az=-5.2;m(heng,0x9b5a33,ax,2.5,az,1.45,.22,1.45,B);m(heng,FA2,ax,1.25,az,.22,2.5,.22,B);m(heng,FA2,ax,.12,az,.85,.24,.85,B);m(heng,0xdfe9f5,ax-.45,3.1,az+.2,.32,1,.32,B);m(heng,HO,ax-.45,3.02,az+.2,.335,.72,.335,B);m(heng,0xe7eef8,ax+.45,2.66,az+.35,.7,.08,.7,B);for(const[x,z,y]of[[.2,.2,0],[.65,.45,0],[.45,.3,.14]]){m(heng,0xc07a34,ax+x,2.77+y,az+z,.3,.12,.3,B);m(gombK,0x4a2412,ax+x+.08,2.84+y,az+z+.05,.06,.04,.06,B);m(gombK,0x4a2412,ax+x-.1,2.84+y,az+z-.08,.06,.04,.06,B)}
  const cica=csop(sc,kx+2.2,.05,-3.7);{const c=0xe89a4a,c2=0xb9682a;m(gomb,c,0,.62,0,1.35,.68,1.05,cica);for(let i=0;i<4;i++)m(gomb,c2,-.5+i*.34,.98-Math.abs(i-1.5)*.06,-.05,.09,.33,.72,cica);const f=csop(cica,.95,.62,.65);m(gomb,c,0,0,0,.56,.48,.48,f);for(const s of[-1,1]){m(kup,c,s*.3,.46,0,.2,.36,.13,f);m(gombK,HO,s*.13,-.12,.42,.17,.13,.12,f);const q=m(new T.TorusGeometry(.1,.025,5,10,Math.PI),K,s*.22,.06,.45,1,1,1,f);q.rotation.z=Math.PI}m(gombK,0xe88a98,0,-.02,.52,.06,.05,.05,f);for(let i=0;i<9;i++){const a=2.6-i*.33;m(gombK,i%3===2?c2:c,Math.cos(a)*1.3,.28,Math.sin(a)*1.08+.1,.24,.22,.24,cica)}egybe(cica)}
  // --- girland és égősor a fal tetején, fényudvarok
  const fu=[...fuzer({x:-18,y:16.6,z:HATSO+.8},{x:-6,y:16.4,z:HATSO+.8},13,1.3),...fuzer({x:-6,y:16.4,z:HATSO+.8},{x:6,y:16.4,z:HATSO+.8},13,.8),...fuzer({x:6,y:16.4,z:HATSO+.8},{x:18,y:16.6,z:HATSO+.8},13,1.3)];egok(sc,fu,.15);for(const o of fu)m(gombK,0x1f6a42,o.x,o.y+.18,o.z-.1,.62,.24,.24,B).castShadow=false;
  const lang=[[-3.3,1.1],[-2.8,.7],[3.2,.9]].map(([x,h])=>({x:kx+x,y:7.05+h,z:HATSO+1.7,c:0xffb040,s:1.6}));egok(sc,lang.map(o=>({...o,c:0xffe08a})),.13);
  const kor=fenykorok(sc,[...izzo.filter((_,i)=>i%3===0).map(o=>({...o,s:1.25})),...fu.map(o=>({...o,s:1.3})),...lang,{x:kx,y:2.2,z:HATSO+2.8,c:0xff7a28,s:13},{x:fx,y:12.9,z:fz+.4,c:0xffd060,s:5}]);
  egybe(B);B.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
  // --- fények: a tűz lobog, a fa melegen világít, az ablakból kék fény jön
  const kek=new T.HemisphereLight(0xffe2c0,0x6a4a6a,1.15);sc.add(kek);const f1=new T.PointLight(0xff8a3c,260,34,1.7);f1.position.set(kx+.6,3.4,HATSO+5);sc.add(f1);const f2=new T.PointLight(0xffd59a,120,26,1.7);f2.position.set(fx-2,7,fz+5);sc.add(f2);
  ora.scale.setScalar(.88);return{t,f1,f2,kek,ora(h){/* h: 0–1, a játékidő; fél 12-től éjfélig */nagym.rotation.z=-(Math.PI+h*Math.PI);kism.rotation.z=Math.PI/12*(1-h)},cica,
    frissit(ido,ebr){t.value=ido;f1.intensity=(235+45*Math.sin(ido*9)+35*Math.sin(ido*23.7+1)+25*Math.sin(ido*5.3))*(1-ebr*.25);for(const[j,[mt,c]]of izzoM.entries())mt.color.set(c).multiplyScalar(.6+.75*(Math.sin(ido*1.9+j*1.35)>-.25));cica.scale.set(1,1+.035*Math.sin(ido*1.7),1);csM.rotation.y=Math.sin(ido*.6)*.5;kor(ido)}}}

// A nagy Mikulás a fotelben. A mozgó részei: has (lélegzik), fej, bajusz, szemhéjak, szemgolyók, szemöldök, karok, lábujjak
export function fotelMikulas(sc){const G=csop(sc,0,0,-4.6),zold=0x7a1f3a,zold2=0x5e152b,fot=csop(G);
  // fotel
  m(gomb,zold,0,6.3,-1.9,3.6,4.4,1,fot);m(gomb,zold2,0,6.3,-1.35,2.8,3.6,.75,fot);m(doboz,zold,0,1.9,-.2,5.6,2.2,4.2,fot);m(gomb,zold2,0,3,.4,2.7,.7,2.3,fot);for(const s of[-1,1]){m(heng,zold,s*3.15,3.7,-.1,.98,4.2,.98,fot).rotation.x=Math.PI/2;m(doboz,zold,s*3.15,2.2,-.1,1.7,3,4.2,fot);m(heng,zold2,s*3.15,3.7,2.03,.8,.12,.8,fot).rotation.x=Math.PI/2;m(gombK,ARANY,s*3.15,3.7,2.12,.2,.2,.1,fot);m(gomb,zold,s*3,6.6,-1.1,.75,2.4,1.2,fot);m(heng,FA2,s*2.7,.4,1.6,.24,.8,.24,fot)}
  for(let i=0;i<9;i++){const a=.35+i/8*2.44;m(gombK,ARANY,Math.cos(a)*3.2,6.4+Math.sin(a)*3.95,-1.12,.12,.12,.12,fot)}
  // lábtartó, rajta a két talp a nézők felé: az egyik csizma, a másikon csíkos, lyukas zokni
  m(gomb,zold,0,1.55,4.6,2,.6,1.25,fot);m(doboz,FA2,0,.9,4.6,3,.5,1.7,fot);for(const x of[-1.2,1.2])m(heng,FA2,x,.35,4.9,.18,.7,.18,fot);
  for(const s of[-1,1]){const q=m(heng,P,s*.95,2.95,2.6,.66,3.6,.66,fot);q.rotation.x=Math.PI/2+.12;q.rotation.z=s*.03}
  m(gomb,HO,-1,2.72,4.1,.74,.74,.3,fot);m(gomb,K,-1.02,2.95,4.7,.62,1.05,.5,fot);m(gomb,0x3a3d4a,-1.02,2.95,4.98,.45,.85,.3,fot);
  m(gomb,HO,1,2.72,4.1,.74,.74,.3,fot);const talp=csop(G,1.05,2.7,4.6);for(let i=0;i<6;i++){const y=-.55+i*.3,r=Math.sqrt(Math.max(.05,1-((y-.25)/1.05)**2));m(gomb,i%2?HO:0x2f9a5a,0,y+.05,0,.58*r+.08,.24,.46,talp)}const ujj=csop(talp,0,1.12,.06);for(let i=0;i<4;i++)m(gombK,i===0?BOR:i%2?0x2f9a5a:HO,-.36+i*.23,i?-.02*i:.12,.08,i?.15:.24,i?.18:.27,.2,ujj);
  // törzs
  const has=csop(G,0,3,.2);m(gomb,P,0,1.35,0,2.3,2.35,1.85,has);for(let i=0;i<7;i++){const y=1.05+i*.24;m(gombK,HO,0,y,Math.sqrt(Math.max(0,1-((y-1.35)/2.35)**2))*1.85-.02,.32,.24,.14,has)}for(const y of[1.35,1.95,2.5])m(gombK,ARANY,.02,y,Math.sqrt(1-((y-1.35)/2.35)**2)*1.85+.13,.14,.14,.08,has);m(heng,K,0,.62,0,2.24,.42,1.82,has);m(doboz,ARANY,0,.62,1.8,.95,.72,.16,has);m(doboz,K,0,.62,1.87,.55,.36,.1,has);
  const kar=[-1,1].map(s=>{const a=csop(G,s*2,5.5,.35);m(gomb,P,s*.32,-.85,.3,.78,1.3,.82,a);m(gomb,P,s*-.12,-1.75,1.05,.66,.66,1.1,a);m(gomb,HO,s*-.62,-1.62,1.62,.52,.58,.4,a);m(gomb,K,s*-.98,-1.6,1.8,.56,.46,.42,a);m(gombK,K,s*-.75,-1.25,1.95,.2,.32,.2,a);return a});
  // fej
  const fej=csop(G,0,6.75,.35);m(gomb,BOR,0,0,0,1.42,1.34,1.3,fej);for(const s of[-1,1]){m(gomb,BOR,s*1.38,-.05,0,.26,.36,.22,fej);m(gomb,0xec7f74,s*.88,-.2,1,.36,.27,.17,fej);m(gomb,HO,s*1.12,-.45,.35,.42,.7,.5,fej)}
  m(gomb,0xe87668,0,-.12,1.4,.35,.31,.32,fej);
  const szaj=csop(fej,0,-.78,1.25);m(gomb,0x7a1f2a,0,0,0,.32,.26,.16,szaj);
  const szakall=szakallAlak(fej);szakall.scale.set(2.25,2,1.9);szakall.position.set(0,-1.25,1.25);
  const bajusz=[-1,1].map(s=>{const b=csop(fej,s*.08,-.45,1.38);m(gomb,HO,s*.42,-.04,0,.52,.24,.24,b);m(gomb,HO,s*.88,.06,-.12,.3,.17,.18,b);m(gombK,HO,s*1.12,.2,-.2,.15,.13,.13,b);return b});
  const kalap=sapkaAlak(fej);kalap.scale.setScalar(2.05);kalap.position.set(0,.82,-.06);kalap.rotation.set(-.1,0,-.12);
  const szemM=anyag(0xffffff,{roughness:.2}),golyo=[],hej=[],hejG=new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2);
  for(const s of[-1,1]){const x=s*.5,y=.3,z=1.02;m(gomb,szemM,x,y,z,.33,.37,.25,fej).castShadow=false;const p=csop(fej,x,y,z);m(gombK,0x2f6fb0,0,0,.2,.17,.19,.09,p);m(gombK,K,0,0,.25,.1,.12,.06,p);m(gombK,HO,.05,.07,.29,.045,.05,.03,p);golyo.push(p);
    const h=csop(fej,x,y,z);h.scale.set(.38,.42,.34);const q=new T.Mesh(hejG,anyag(BOR,{side:T.DoubleSide}));h.add(q);const pil=m(new T.TorusGeometry(.72,.09,6,14,Math.PI*.9),K,0,.74,.12,1,1,1,h);pil.rotation.set(Math.PI/2,0,.157);hej.push(h)}
  const szo=[-1,1].map(s=>{const b=csop(fej,s*.52,.78,1.12);m(gomb,HO,0,0,0,.4,.13,.15,b);m(gombK,HO,s*.3,-.06,-.05,.2,.11,.13,b);return b});
  egybe(G,[has,...kar,fej,szaj,szakall,kalap,...bajusz,...golyo,...hej,...szo,talp,ujj,fot]);for(const h of hej)h.traverse(o=>{if(o.isMesh){o.castShadow=false}});G.traverse(o=>{if(o.isMesh)o.receiveShadow=o.parent===fot||o.parent===has});
  // az orrbuborék: a horkolással nő, ébredéskor kipukkad
  const bub=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.42,roughness:.05,emissive:0x3a6a90,depthWrite:false}));bub.position.set(.42,-.28,1.75);fej.add(bub);
  return{G,has,kar,fej,szaj,szakall,bajusz,kalap,golyo,hej,szo,talp,ujj,bub}}
