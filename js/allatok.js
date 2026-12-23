// Saját állatfigurák és szánautó, minden kódból épül.
import * as T from '../vendor/three.module.js';
// Minden világított anyag közös szépítése: puha, bársonyos peremfény az alakokon, és finoman csillogó, hullámos árnyalatú friss hó.
T.ShaderChunk.opaque_fragment=`#ifdef STANDARD
{vec3 fel=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float fny=dot(normal,fel),szeg=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
outgoingLight+=(diffuseColor.rgb*.75+.05)*vec3(.92,.86,1.1)*(szeg*szeg*szeg*.62*(1.-smoothstep(.86,.98,fny)));
float hoe=smoothstep(.34,.6,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))*smoothstep(.75,.95,fny);
if(hoe>.01){vec2 hp=(transpose(mat3(viewMatrix))*(-vViewPosition)+cameraPosition).xz;float hw=max(length(dFdx(hp)),length(dFdy(hp)));
float hl=sin(hp.x*.31+sin(hp.y*.23)*1.7)*sin(hp.y*.27+sin(hp.x*.19)*1.3);outgoingLight*=mix(vec3(1.),mix(vec3(.9,.94,1.03),vec3(1.05,1.03,1.),.5+.5*hl),hoe);
vec2 hc=hp*5.,hi=floor(hc);float hh=fract(sin(dot(hi,vec2(127.1,311.7)))*43758.5453);vec2 hf=fract(hc)-.5-.5*(vec2(fract(hh*57.),fract(hh*131.))-.5);
outgoingLight+=hoe*step(.965,hh)*smoothstep(.2,.05,length(hf))*(1.-smoothstep(.05,.13,hw))*vec3(.75,.85,1.);}}
#endif
`+T.ShaderChunk.opaque_fragment;
export const FAJOK={
  'róka':{a:0xe8752a,b:0xfff3e6,ful:'hegyes',orr:'hegyes',farok:'bojt',fv:0xffffff},
  'medve':{a:0x8d5b36,b:0xd9b48c,ful:'kerek',orr:'pofa',farok:'pici'},
  'nyuszi':{a:0xe3d3c6,b:0xffffff,ful:'hosszu',orr:'pici',farok:'pamacs',fog:1},
  'cica':{a:0x9aa2b1,b:0xf4f5f8,ful:'hegyes',orr:'pici',farok:'hosszu',bajusz:1,csik:0x6f7788},
  'béka':{a:0x5cbd47,b:0xd8f2b8,ful:'nincs',orr:'beka',szem:'fent'},
  'bagoly':{a:0x8c6c4c,b:0xe9d6b6,ful:'toll',orr:'csor',szem:'nagy'},
  'panda':{a:0xf7f8fa,b:0xffffff,ful:'kerek',fulszin:0x23252e,orr:'pofa',farok:'pici',folt:0x23252e,vegtag:0x23252e},
  'oroszlán':{a:0xecb24c,b:0xfbe3b4,ful:'kerek',orr:'pofa',farok:'hosszu',sorény:0xa9571f},
  'egér':{a:0xb3b8c6,b:0xf1f1f5,ful:'nagy',fulbelso:0xf2a9b8,orr:'pici',orrszin:0xf0889c,farok:'hosszu',bajusz:1},
  'koala':{a:0x96a2b4,b:0xe9edf2,ful:'nagy',fulbelso:0xe9edf2,orr:'koala',farok:'pici'},
  'pingvin':{a:0x27344f,b:0xffffff,ful:'nincs',orr:'csor',arc:1,vegtag:0x27344f},
  'rénszarvas':{a:0x9c6b42,b:0xe8cfae,ful:'oldal',orr:'pofa',orrszin:0xff2d2d,agancs:1,farok:'pici'},
  'jegesmedve':{a:0xf1f6fc,b:0xffffff,ful:'kerek',orr:'pofa',farok:'pici'},
  'unikornis':{a:0xfcf3ff,b:0xffe0f1,ful:'hegyes',orr:'pofa',orrszin:0xe79ac0,szarv:1,haj:0xff8ac4,farok:'bojt',fv:0xb48cff},
  'tigris':{a:0xf28c30,b:0xfff1de,ful:'kerek',orr:'pofa',farok:'hosszu',csik:0x2b211d,bajusz:1},
  'kutya':{a:0xc99160,b:0xfff4e4,ful:'logo',fulszin:0x7d5132,orr:'pofa',farok:'hosszu',egyfolt:0x7d5132}
};
export const FAJNEVEK=Object.keys(FAJOK);
export const SZINEK=['#ffb81f','#ff5fa2','#2fa8ff','#39c46b','#ff6a3d','#9b6bff','#19c9c0','#e8384f','#b6e034','#ff9ed8','#5b7cff','#c98a4b','#8fe3ff','#f4f6ff','#7a8aa8'];
const gomb=new T.SphereGeometry(1,24,18),gombK=new T.SphereGeometry(1,12,10),kup=new T.ConeGeometry(1,1,18),heng=new T.CylinderGeometry(1,1,1,18);
const cache=new Map();export const anyag=(c,o={})=>{const k=c+JSON.stringify(o);if(!cache.has(k))cache.set(k,new T.MeshStandardMaterial({color:c,roughness:.75,...o}));return cache.get(k)};
export function m(geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,szulo){const q=new T.Mesh(geo,typeof mat==='number'||typeof mat==='string'?anyag(mat):mat);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.castShadow=true;szulo?.add(q);return q}

// Egy alak idomait mozgó részenként összeolvasztja (matt, fényes, izzó), így sokkal kevesebb a rajzolnivaló; a színek a csúcsokra kerülnek
const OSSZE=[new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),new T.MeshStandardMaterial({vertexColors:true,roughness:.22}),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})],osszeTar=new Map(),gombA=new T.SphereGeometry(1,10,8);/* az apró gömböknek kevesebb lap is elég */
export function egyben(G,reszek=[],kulcs){const kulon=new Set(reszek),K=[G,...reszek];let kesz=kulcs&&osszeTar.get(kulcs);if(!kesz)G.updateMatrixWorld(true);
  const uj=kesz||[];K.forEach((r,ri)=>{const l=[],jar=o=>{for(const c of o.children){if(kulon.has(c))continue;if(c.isMesh)l.push(c);jar(c)}};jar(r);
    if(!kesz){const inv=r.matrixWorld.clone().invert(),V=new T.Vector3(),N=new T.Matrix3(),M=new T.Matrix4();uj[ri]=[0,1,2].map(f=>{const d=l.filter(o=>{const a=o.material;return f===(a.isMeshBasicMaterial||a.emissiveIntensity>1&&a.emissive.getHex()?2:a.roughness<=.35?1:0)});if(!d.length)return null;
      const ge=d.map(o=>{M.multiplyMatrices(inv,o.matrixWorld);return o.geometry.type==='SphereGeometry'&&M.getMaxScaleOnAxis()<.24?gombA:o.geometry});let n=0,ni=0;for(const g of ge){n+=g.attributes.position.count;ni+=(g.index||g.attributes.position).count}const P=new Float32Array(n*3),Q=new Float32Array(n*3),C=new Float32Array(n*3),I=new Uint32Array(ni);let k=0,ki=0;
      for(const[di,o]of d.entries()){M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);const g=ge[di],p=g.attributes.position,q=g.attributes.normal,ix=g.index,a=o.material,c=f===2&&a.emissive?a.color.clone().lerp(a.emissive,.35):a.color;const b0=k/3,db=(ix||p).count;for(let i=0;i<db;i++)I[ki++]=b0+(ix?ix.getX(i):i);for(let j=0;j<p.count;j++,k+=3){V.fromBufferAttribute(p,j).applyMatrix4(M).toArray(P,k);V.fromBufferAttribute(q,j).applyMatrix3(N).normalize().toArray(Q,k);C[k]=c.r;C[k+1]=c.g;C[k+2]=c.b}}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(I,1));return g})}
    for(const o of l)o.removeFromParent();uj[ri].forEach((g,f)=>{if(!g)return;const o=new T.Mesh(g,OSSZE[f]);o.castShadow=f===0;r.add(o)})});
  if(kulcs)osszeTar.set(kulcs,uj);return G}
// Manósapka: hajlított, visszabukó csúcs (a hossza 1, a csúcsa: SAPKACSUCS)
export const SAPKACSUCS=[.5,.72],sapkaG=(()=>{const g=new T.ConeGeometry(1,1,16,7),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,r=(1-t)*.98+.13*Math.sin(t*3.14);const a=Math.atan2(p.getZ(i),p.getX(i)),q=Math.hypot(p.getX(i),p.getZ(i))>1e-6?r:0;p.setXYZ(i,Math.cos(a)*q+SAPKACSUCS[0]*t*t*1.02,t*1.02-.3*t**3,Math.sin(a)*q)}g.computeVertexNormals();return g})();
const mosolyG=new T.TorusGeometry(.085,.02,5,9,Math.PI);
export const mosoly=(szulo,y,z,k=1,szin=0x4a2f2c)=>{for(const s of [-1,1]){const q=m(mosolyG,szin,s*.083*k,y,z,k,k,k,szulo);q.rotation.z=Math.PI;q.rotation.y=s*.15;q.castShadow=false}};
export function figura(faj,szin){
  const f=FAJOK[faj]||FAJOK['medve'],G=new T.Group(),A=f.a,B=f.b,V=f.vegtag??A,test=new T.Group(),fej=new T.Group();G.add(test);
  m(gomb,A,0,.95,0,.72,.82,.62,test);m(gomb,B,0,.9,.2,.52,.62,.48,test);
  const kar=[-1,1].map(s=>{const k=new T.Group();k.position.set(s*.62,1.3,.05);m(gomb,V,s*.12,-.32,.06,.2,.42,.22,k);m(gomb,0xffffff,s*.14,-.68,.08,.21,.2,.22,k);k.rotation.z=s*.35;test.add(k);return k});
  const lab=[-1,1].map(s=>{const k=new T.Group();k.position.set(s*.34,.35,.05);m(gomb,V,0,-.1,.13,.3,.26,.4,k);for(const x of [-.13,0,.13])m(gombK,B,x,-.06-Math.abs(x)*.35,.5-Math.abs(x)*.35,.055,.07,.05,k).castShadow=false;G.add(k);return k});
  // sál a játékos színében
  const sal=new T.Mesh(new T.TorusGeometry(.5,.17,10,24),anyag(szin,{roughness:.9}));sal.rotation.x=Math.PI/2;sal.position.y=1.58;sal.castShadow=true;test.add(sal);const vg=m(new T.BoxGeometry(1,1,1),anyag(szin,{roughness:.9}),.3,1.2,.57,.26,.66,.1,test);vg.rotation.z=.15;const vh=m(new T.BoxGeometry(1,1,1),anyag(szin,{roughness:.9}),.1,1.28,.6,.24,.5,.1,test);vh.rotation.z=-.18;for(const y of [1.02,1.14])m(new T.BoxGeometry(1,1,1),0xffffff,.33-(y-1.02)*.15,y,.575,.27,.055,.1,test).rotation.z=.15;for(const x of [-.09,0,.09])m(gombK,anyag(szin,{roughness:.9}),.36+x,.85+x*.15,.57,.045,.09,.04,test);
  fej.position.y=2.35;test.add(fej);
  if(f.sorény){for(let i=0;i<13;i++){const a=i/13*6.283;m(gombK,f.sorény,Math.cos(a)*.92,Math.sin(a)*.88+.02,-.12,.36,.36,.34,fej)}}
  m(gomb,A,0,0,0,1,.92,.92,fej);
  if(f.arc)m(gomb,0xffffff,0,-.1,.2,.8,.68,.8,fej);
  const ful=(x,y,z,g)=>{for(const s of [-1,1]){const k=new T.Group();k.position.set(s*x,y,z);g(k,s);fej.add(k)}},fsz=f.fulszin??A,fb=f.fulbelso??0xf6b8b8;
  if(f.ful==='hegyes')ful(.58,.82,0,(k,s)=>{k.rotation.z=-s*.35;m(kup,fsz,0,.12,0,.34,.8,.22,k);m(kup,fb,0,.06,.1,.2,.55,.14,k)});
  if(f.ful==='kerek')ful(.7,.72,-.05,k=>{m(gomb,fsz,0,0,0,.32,.32,.2,k);if(!f.fulszin)m(gomb,f.b,0,0,.12,.19,.19,.12,k)});
  if(f.ful==='nagy')ful(.88,.5,-.05,k=>{m(gomb,fsz,0,.05,0,.5,.5,.18,k);m(gomb,fb,0,.05,.12,.34,.34,.1,k)});
  if(f.ful==='hosszu')ful(.34,1.35,-.1,(k,s)=>{k.rotation.z=-s*.14;m(gomb,fsz,0,0,0,.21,.75,.16,k);m(gomb,fb,0,0,.09,.11,.56,.1,k)});
  if(f.ful==='logo')ful(.88,.2,0,(k,s)=>{k.rotation.z=s*.22;m(gomb,fsz,0,-.12,0,.2,.56,.32,k)});
  if(f.ful==='oldal')ful(.95,.32,-.05,(k,s)=>{k.rotation.z=-s*1.15;m(gomb,fsz,0,.15,0,.17,.38,.12,k)});
  if(f.ful==='toll')ful(.6,.85,0,(k,s)=>{k.rotation.z=-s*.55;m(kup,fsz,0,.1,0,.22,.6,.2,k)});
  if(f.agancs)ful(.38,.95,-.1,(k,s)=>{k.rotation.z=-s*.3;m(heng,0xd9b98a,0,.3,0,.065,.8,.065,k);for(const [y,r] of [[.35,s*-.9],[.6,s*.8]]){const q=m(heng,0xd9b98a,-Math.sin(r)*.18,y+.12,0,.05,.42,.05,k);q.rotation.z=r}});
  if(f.szarv){const q=m(kup,anyag(0xffd15c,{metalness:.35,roughness:.35}),0,1.05,.42,.13,.75,.13,fej);q.rotation.x=.4}
  if(f.haj)for(let i=0;i<5;i++)m(gombK,i%2?0xb48cff:f.haj,.12*Math.sin(i*2),.85-i*.32,-.45-.12*Math.sin(i*.8)*3,.32,.3,.3,fej);
  // szemek
  const szem=[];const sz=(s,x,y,z,r)=>{const k=new T.Group();k.position.set(s*x,y,z);m(gomb,anyag(0x17181f,{roughness:.2}),0,0,0,r,r*1.15,r*.6,k);const f2=anyag(0xffffff,{emissive:0xffffff,emissiveIntensity:.5});m(gombK,f2,r*.34,r*.46,r*.46,r*.33,r*.36,r*.2,k);m(gombK,f2,-r*.36,-r*.42,r*.48,r*.15,r*.16,r*.12,k);fej.add(k);szem.push(k)};
  if(f.szem==='fent')for(const s of [-1,1]){m(gomb,A,s*.45,.78,.2,.36,.36,.34,fej);m(gomb,0xffffff,s*.45,.82,.36,.27,.27,.24,fej);sz(s,.45,.83,.56,.17)}
  else if(f.szem==='nagy')for(const s of [-1,1]){m(gomb,B,s*.38,.12,.68,.4,.42,.24,fej);m(gomb,0xffffff,s*.38,.12,.78,.28,.3,.18,fej);sz(s,.37,.12,.94,.185)}
  else for(const s of [-1,1]){if(f.folt)m(gomb,f.folt,s*.4,.1,.68,.27,.31,.2,fej).rotation.z=s*.5;if(f.egyfolt&&s>0)m(gomb,f.egyfolt,s*.42,.16,.62,.34,.38,.26,fej);sz(s,.37,.13,f.folt||f.egyfolt?.87:.81,.178)}
  const orsz=f.orrszin??0x2a2226,fenyl={roughness:.25,...(f.orrszin===0xff2d2d?{emissive:0xff1a1a,emissiveIntensity:1.1}:{})};
  if(f.orr==='pofa'){m(gomb,B,0,-.28,.74,.42,.32,.34,fej);m(gomb,anyag(orsz,fenyl),0,-.14,1.05,f.orrszin===0xff2d2d?.2:.14,f.orrszin===0xff2d2d?.2:.1,.1,fej);mosoly(fej,f.orrszin===0xff2d2d?-.38:-.28,1.065)}
  if(f.orr==='hegyes'){for(const s of [-1,1])m(gomb,B,s*.4,-.3,.5,.45,.36,.42,fej);const q=m(kup,A,0,-.2,1,.3,.7,.24,fej);q.rotation.x=Math.PI/2;m(gomb,anyag(orsz,fenyl),0,-.18,1.36,.13,.13,.13,fej);mosoly(fej,-.5,.86,1.1)}
  if(f.orr==='pici'){for(const s of [-1,1])m(gomb,B,s*.16,-.3,.82,.22,.18,.16,fej);m(gomb,anyag(f.orrszin??0xe88a98,fenyl),0,-.16,.96,.1,.08,.08,fej);if(!f.fog)mosoly(fej,-.27,.985,.9)}
  if(f.orr==='koala')m(gomb,anyag(0x2c3140,{roughness:.35}),0,-.1,.93,.2,.32,.16,fej),mosoly(fej,-.48,.85);
  if(f.orr==='csor'){const q=m(kup,anyag(0xffa62b,{roughness:.5}),0,-.18,1.02,.2,.42,.16,fej);q.rotation.x=Math.PI/2+.25}
  if(f.orr==='beka'){const q=new T.Mesh(new T.TorusGeometry(.5,.035,6,20,Math.PI*.8),anyag(0x24541c));q.position.set(0,-.05,.72);q.rotation.z=Math.PI*1.1;fej.add(q);for(const s of [-1,1])m(gomb,0xff9aa8,s*.62,-.18,.62,.14,.09,.08,fej)}
  else if(!['csor','koala'].includes(f.orr))for(const s of [-1,1])m(gomb,0xff9aa2,s*.64,-.17,.62,.16,.105,.08,fej);
  if(f.fog)m(new T.BoxGeometry(1,1,1),0xffffff,0,-.47,.86,.17,.17,.05,fej);
  if(f.bajusz)for(const s of [-1,1])for(const j of [-1,0,1]){const q=m(heng,0xffffff,s*.72,-.26+j*.1,.72,.012,.55,.012,fej);q.rotation.z=Math.PI/2+s*j*.22;q.castShadow=false}
  if(f.csik)for(const [x,y,z,r] of [[0,.86,.34,0],[.26,.8,.38,-.35],[-.26,.8,.38,.35]]){const q=m(gomb,f.csik,x,y,z,.06,.2,.1,fej);q.rotation.z=r;q.rotation.x=-.9}
  if(f.farok){const k=new T.Group();k.position.set(0,.55,-.5);if(f.farok==='bojt'){m(gomb,A,0,.35,-.4,.26,.6,.28,k).rotation.x=-.6;m(gomb,f.fv,0,.75,-.68,.2,.32,.2,k).rotation.x=-.5}else if(f.farok==='hosszu')for(let i=0;i<6;i++)m(gombK,f.csik&&i%2?f.csik:A,0,i*.16,-.12-.3*Math.sin(i*.5),.1,.13,.1,k);else m(gomb,f.farok==='pamacs'?0xffffff:A,0,0,-.12,.2,.2,.2,k);test.add(k);G.userData.farok=k}
  // sapka a játékos színében, oldalra billentve
  const sp=new T.Group(),sm=anyag(szin,{roughness:.9}),fh=anyag(0xffffff,{roughness:1});sp.position.set(.05,f.szem==='fent'?.86:.8,-.12);sp.rotation.set(-.18,0,-.2);const pr=m(new T.TorusGeometry(.42,.15,10,22),fh,0,0,0,1,1,1,sp);pr.rotation.x=Math.PI/2;m(sapkaG,sm,0,.02,0,.47,1.12,.47,sp);m(gomb,fh,.47*SAPKACSUCS[0]+.05,1.12*SAPKACSUCS[1]+.03,0,.19,.19,.19,sp);if(f.szarv)sp.position.z=-.4;fej.add(sp);
  Object.assign(G.userData,{test,fej,kar,lab,szem,ido:Math.random()*9});return G;
}
// Élő mozgás: mod = 'all' | 'orom' | 'vezet' | 'szomoru'
export function mozgat(G,dt,mod='all'){const u=G.userData;u.ido+=dt;const t=u.ido;const p=(t%3.7)<.12?.12:1;u.szem.forEach(s=>s.scale.y=p);
  if(mod==='all'){u.test.position.y=Math.sin(t*2.2)*.035;u.fej.rotation.set(Math.sin(t*1.1)*.05,Math.sin(t*.7)*.22,Math.sin(t*1.3)*.05);u.kar.forEach((k,i)=>{const s=i?1:-1;k.rotation.set(Math.sin(t*2+i)*.1,0,s*.35)})}
  if(mod==='orom'){u.test.position.y=Math.abs(Math.sin(t*6))*.45;u.fej.rotation.set(-.1,Math.sin(t*3)*.25,Math.sin(t*6)*.1);u.kar.forEach((k,i)=>{const s=i?1:-1;k.rotation.set(0,0,s*(2.5+Math.sin(t*12)*.3))});u.test.rotation.y=Math.sin(t*3)*.3}else if(mod!=='vezet')u.test.rotation.y=0;
  if(mod==='szomoru'){u.fej.rotation.set(.35,Math.sin(t)*.1,0);u.kar.forEach((k,i)=>k.rotation.set(0,0,(i?1:-1)*.1))}
  // a várakozó lap gombjai: tánc és integetés
  if(mod==='tanc'){u.test.position.y=Math.abs(Math.sin(t*8))*.3;u.test.rotation.y=Math.sin(t*3.5)*1.5;u.test.rotation.z=Math.sin(t*8)*.2;u.fej.rotation.set(0,Math.sin(t*4+1)*.3,Math.sin(t*8+.6)*.24);u.kar.forEach((k,i)=>k.rotation.set(Math.sin(t*8+(i?0:3.14))*.5,0,(i?1:-1)*(1.5+Math.sin(t*8+(i?0:3.14))*1.1)));u.dol=1}else if(u.dol){u.test.rotation.z=0;u.dol=0}
  if(mod==='integet'){u.test.position.y=Math.abs(Math.sin(t*3))*.08;u.fej.rotation.set(0,0,Math.sin(t*5)*.12);u.kar[0].rotation.set(0,0,-.35);u.kar[1].rotation.set(0,0,2.55+Math.sin(t*13)*.5)}
  if(mod==='vezet'){u.kar.forEach((k,i)=>k.rotation.set(-1.15,0,(i?1:-1)*.05))}
  if(u.farok)u.farok.rotation.y=Math.sin(t*(mod==='orom'?14:4))*.3}
const kerekito=(w,h,d,r)=>{const s=new T.Shape(),x=w/2-r,y=h/2-r;s.absarc(x,y,r,0,Math.PI/2);s.absarc(-x,y,r,Math.PI/2,Math.PI);s.absarc(-x,-y,r,Math.PI,Math.PI*1.5);s.absarc(x,-y,r,Math.PI*1.5,Math.PI*2);const g=new T.ExtrudeGeometry(s,{depth:d-r*.8,bevelEnabled:true,bevelSize:r*.4,bevelThickness:r*.4,bevelSegments:3,curveSegments:6});g.translate(0,0,-(d-r*.8)/2);return g};
const G1=kerekito(2.3,.62,3.9,.28),G2=kerekito(1.9,.5,1.1,.22),G3=kerekito(1.7,.9,.35,.16),D1=new T.BoxGeometry(1,1,1);
export function auto(faj,szin){const G=new T.Group(),k=new T.Group();G.add(k);const sm=anyag(szin,{roughness:.32,metalness:.15}),so=anyag(new T.Color(szin).multiplyScalar(.45).getStyle(),{roughness:.5}),ar=anyag(0xffd773,{metalness:.6,roughness:.3});
  m(G1,sm,0,.72,0,1,1,1,k);m(G2,sm,0,1.05,1.35,1,1,1,k);m(G3,so,0,1.4,-1,1,1,1,k);m(D1,0xffffff,0,1.09,.15,.34,.02,3.7,k);m(D1,ar,0,.55,2.02,2.2,.16,.2,k);m(D1,ar,0,.55,-2.02,2.2,.16,.2,k);
  for(const s of [-1,1]){m(gombK,anyag(0xfff6c9,{emissive:0xffe9a0,emissiveIntensity:1.6}),s*.72,.95,1.98,.2,.2,.12,k);m(gombK,anyag(0xff3030,{emissive:0xff1515,emissiveIntensity:1.2}),s*.8,.85,-1.98,.16,.12,.08,k);const p=m(heng,ar,s*.5,.62,-2.15,.13,.5,.13,k);p.rotation.x=Math.PI/2}
  // csomag hátul
  m(D1,0xd8344a,0,1.55,-1.55,.85,.7,.7,k);m(D1,ar,0,1.55,-1.55,.88,.72,.16,k);m(D1,ar,0,1.55,-1.55,.16,.72,.73,k);m(gombK,ar,.14,1.97,-1.55,.17,.1,.1,k);m(gombK,ar,-.14,1.97,-1.55,.17,.1,.1,k);
  const ker=[];for(const [x,z] of [[-1.2,1.25],[1.2,1.25],[-1.2,-1.25],[1.2,-1.25]]){const w=new T.Group();w.position.set(x,.5,z);const g=m(heng,0x23262f,0,0,0,.52,.46,.52,w);g.rotation.z=Math.PI/2;const c=m(heng,0xf5f5f7,0,0,0,.28,.48,.28,w);c.rotation.z=Math.PI/2;m(D1,sm,0,0,0,.5,.44,.1,w);k.add(w);ker.push(w)}
  const korm=new T.Mesh(new T.TorusGeometry(.34,.07,8,18),anyag(0x23262f));korm.position.set(0,1.62,.62);korm.rotation.x=-.5;k.add(korm);
  let f;if(faj==='hóember')f=hoember(.62);else f=figura(faj,szin);f.position.set(0,faj==='hóember'?1:.72,-.32);if(faj!=='hóember'){f.scale.setScalar(.82);f.userData.lab.forEach(l=>l.visible=false)}k.add(f);
  const u=f.userData;egyben(G,[k,...ker,korm,f,...(u.test?[u.test,u.fej,...u.kar,...u.lab,...u.szem,...(u.farok?[u.farok]:[])]:[])],'auto'+faj+szin);Object.assign(G.userData,{k,ker,korm,f,ember:faj!=='hóember'});return G}
export function hoember(s=1){const G=new T.Group(),f=anyag(0xffffff,{roughness:.95}),k=anyag(0x20222a);m(gomb,f,0,.85,0,1,.95,1,G);m(gomb,f,0,2.1,0,.74,.72,.74,G);m(gomb,f,0,3.05,0,.55,.54,.55,G);for(const x of [-.19,.19])m(gombK,k,x,3.17,.48,.07,.07,.05,G);for(const x of [-.19,.19])m(gombK,0xffffff,x+.025,3.2,.52,.022,.022,.02,G);for(const s of [-1,1])m(gombK,0xffa3ac,s*.33,3.0,.42,.09,.06,.05,G);for(let i=-2;i<3;i++)m(gombK,k,i*.085,2.92+i*i*.014,.515-i*i*.008,.03,.03,.03,G);const o=m(kup,anyag(0xff8a2b),0,3.05,.75,.1,.6,.1,G);o.rotation.x=Math.PI/2;for(const y of [1.9,2.2,2.5])m(gombK,k,0,y,.72-(y-2.2)**2*.5,.07,.07,.05,G);m(heng,k,0,3.55,0,.6,.07,.6,G);m(heng,k,0,3.85,0,.38,.6,.38,G);m(heng,0xd8344a,0,3.66,0,.4,.14,.4,G);for(const s of [-1,1]){const q=m(gombK,0x2f8a45,.1+s*.11,3.72,.38,.13,.06,.05,G);q.rotation.z=s*.5}m(gombK,0xff3d50,.1,3.7,.42,.06,.06,.06,G);for(const s2 of [-1,1]){const q=m(heng,0x6b4a2f,s2*1.05,2.3,0,.05,.95,.05,G);q.rotation.z=-s2*1.1;m(gomb,0xd8344a,s2*1.5,2.52,0,.17,.2,.14,G);m(gombK,0xd8344a,s2*1.38,2.64,.06,.07,.11,.07,G)}
  const sal=new T.Mesh(new T.TorusGeometry(.5,.13,8,20),anyag(0xd8344a));sal.rotation.x=Math.PI/2;sal.position.y=2.68;sal.castShadow=true;G.add(sal);m(new T.BoxGeometry(1,1,1),0xd8344a,.27,2.38,.66,.24,.6,.1,G).rotation.set(-.12,0,.15);G.scale.setScalar(s);return G}
// Arckép a telefonokra és a táblákra
let rk,js,jk;const kepek=new Map();
export function arckep(faj,szin){const k=faj+szin;if(kepek.has(k))return kepek.get(k);if(!rk){const c=document.createElement('canvas');rk=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});rk.setSize(144,144,false);rk.toneMapping=T.ACESFilmicToneMapping;rk.toneMappingExposure=1.15;js=new T.Scene();js.add(new T.HemisphereLight(0xffffff,0x8899cc,2.2));const d=new T.DirectionalLight(0xfff2dd,2.6);d.position.set(3,5,6);js.add(d);jk=new T.PerspectiveCamera(26,1,.1,50);jk.position.set(1.5,3,7.6);jk.lookAt(0,2.42,0)}
  const f=faj==='hóember'?hoember(.9):figura(faj,szin);if(f.userData.szem)f.userData.fej.rotation.y=.12;js.add(f);rk.render(js,jk);js.remove(f);const u=rk.domElement.toDataURL('image/webp',.85);kepek.set(k,u);return u}
