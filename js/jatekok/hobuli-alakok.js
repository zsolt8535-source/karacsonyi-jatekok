// A Hóbuli alakjai és tárgyai. Minden figura mozgó részenként egyetlen idommá olvad össze, hogy sok is elférjen.
import * as T from '../../vendor/three.module.js';import {figura,m,anyag,mosoly,sapkaG,SAPKACSUCS} from '../allatok.js';import {faAlak} from '../vilag.js';
export const gomb=new T.SphereGeometry(1,18,14),gombK=new T.SphereGeometry(1,10,8),heng=new T.CylinderGeometry(1,1,1,14),kup=new T.ConeGeometry(1,1,16),doboz=new T.BoxGeometry(1,1,1),HO=0xf8fbff;
export const SZINES=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});
const gombA=new T.SphereGeometry(1,9,7),K=0x23252e,P=0xd8263f,BOR=0xf2b693;

// Egy alak idomait mozgó részenként egy-egy alakzattá olvasztja (a színek a csúcsokra kerülnek). Saját anyaggal az egész alak külön villogtatható.
export function egybe(G,reszek=[],mat=SZINES){G.updateMatrixWorld(true);const kulon=new Set(reszek),C=new T.Color();
  for(const r of [G,...reszek]){const l=[],jar=o=>{for(const c of o.children){if(kulon.has(c))continue;if(c.isMesh)l.push(c);jar(c)}};jar(r);if(!l.length)continue;
    const inv=r.matrixWorld.clone().invert(),Pz=[],N=[],S=[],I=[];
    for(const o of l){const mt=inv.clone().multiply(o.matrixWorld),g=(o.geometry.type==='SphereGeometry'&&mt.getMaxScaleOnAxis()<.24?gombA:o.geometry).clone();g.applyMatrix4(mt);const b0=Pz.length/3,ix=g.index,p=g.attributes.position,n=g.attributes.normal;
      C.copy(o.material.color);if(o.material.emissiveIntensity&&o.material.emissive?.getHex())C.lerp(o.material.emissive,.4);
      for(let i=0,k=(ix||p).count;i<k;i++)I.push(b0+(ix?ix.getX(i):i));for(let i=0;i<p.count;i++){Pz.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));S.push(C.r,C.g,C.b)}g.dispose()}
    for(const o of l)o.removeFromParent();
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Pz,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(S,3));g.setIndex(I);
    g.computeBoundingSphere();const q=new T.Mesh(g,mat);q.castShadow=g.boundingSphere.radius>.25;r.add(q)}
  return G}
export const eldob=G=>G.traverse(o=>{if(o.isMesh&&o.material===SZINES)o.geometry.dispose()});
// szem csillanással; pirosító, szemöldök a felnőttekre
const csillan=(q,r)=>{m(gombK,HO,r*.32,r*.45,r*.55,r*.34,r*.36,r*.25,q);m(gombK,HO,-r*.35,-r*.4,r*.58,r*.16,r*.17,r*.15,q)};
const csop=(sz,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);sz?.add(g);return g};

// --- figurák: mind ugyanazokat a mozgó részeket adja vissza (test, fej, kar, lab, szem)
export function allat(faj,szin){const G=figura(faj,szin),u=G.userData,r={G,test:u.test,fej:u.fej,kar:u.kar,lab:u.lab,szem:u.szem,farok:u.farok,
    kez:s=>new T.Vector3(s*.14,-.68,.08),orr:s=>new T.Vector3(s*.06,2.18,1.12),vall:s=>new T.Vector3(s*.62,1.3,.05),alapZ:s=>s*.35,fejTeto:.95};
  egybe(G,[u.test,u.fej,...u.kar,...u.lab,...u.szem,u.farok].filter(Boolean));return r}

// a Mikulás sapkája és szakálla külön is megvan, hogy elrepülhessen
export function sapkaAlak(sz){const k=csop(sz);m(heng,HO,0,.02,0,.68,.24,.68,k);for(let i=0;i<14;i++){const a=i/14*6.283;m(gombK,HO,Math.cos(a)*.62,.02+.03*Math.sin(i*3),Math.sin(a)*.62,.17,.16,.17,k)}m(sapkaG,P,0,.06,0,.62,1.3,.62,k);m(gomb,HO,.62*SAPKACSUCS[0]+.05,.08+1.3*SAPKACSUCS[1],0,.24,.24,.24,k);return k}
export function szakallAlak(sz){const k=csop(sz);m(gomb,HO,0,0,0,.62,.6,.38,k);m(gomb,HO,0,-.42,-.04,.4,.34,.28,k);for(const s of [-1,1])m(gombK,HO,s*.42,.22,-.06,.24,.3,.2,k);for(let i=0;i<13;i++){const a=-.35+i/12*3.84,r=i%2?.5:.56;m(gombK,HO,Math.cos(a)*r,-.12-Math.sin(a)*r*.98,.02,.17,.17,.2,k)}for(const [x,y] of [[-.2,-.28],[.18,-.32],[0,-.55]])m(gombK,HO,x,y,.24,.19,.19,.14,k);return k}
export function mikulas(){const G=new T.Group(),test=csop(G),fej=new T.Group();
  const lab=[-1,1].map(s=>{const l=csop(G,s*.4,.75,0);m(heng,P,0,-.22,0,.3,.55,.3,l);m(gomb,HO,0,-.36,.02,.36,.11,.36,l);m(gomb,K,0,-.55,.14,.34,.23,.48,l);return l});
  m(gomb,P,0,1.65,0,1.02,1.05,.86,test);m(heng,K,0,1.4,0,1,.22,.85,test);m(doboz,0xffc83d,0,1.4,.86,.44,.36,.08,test);m(doboz,K,0,1.4,.89,.24,.18,.06,test);m(gomb,HO,0,.98,0,.98,.2,.85,test);for(let i=0;i<5;i++){const y=1.62+i*.16;m(gombK,HO,0,y,Math.sqrt(Math.max(0,1-((y-1.65)/1.05)**2))*.86-.02,.15,.13,.07,test)}for(const y of [1.72,2.05])m(gombK,0xffc83d,0,y,.91-(y-1.72)*.42,.075,.075,.05,test);
  const kar=[-1,1].map(s=>{const a=csop(test,s*.86,2.15,.05);m(gomb,P,0,-.42,0,.27,.55,.27,a);m(gomb,HO,0,-.92,0,.3,.14,.3,a);m(gomb,K,0,-1.18,0,.26,.27,.23,a);a.rotation.z=s*.4;return a});
  fej.position.y=3.05;test.add(fej);m(gomb,BOR,0,0,0,.66,.62,.62,fej);
  const szem=[-1,1].map(s=>{const q=csop(fej,s*.24,.12,.57);m(gombK,K,0,0,0,.098,.118,.06,q);csillan(q,.1);return q});
  for(const s of [-1,1]){m(gombK,0xf08a86,s*.41,-.06,.51,.15,.11,.07,fej);m(gombK,BOR,s*.64,.02,.02,.12,.16,.1,fej);m(gomb,HO,s*.23,-.25,.62,.32,.14,.14,fej);m(gombK,HO,s*.24,.3,.55,.17,.07,.07,fej)}
  m(gombK,0xee8f92,0,-.07,.68,.15,.13,.12,fej);m(gombK,0xc9434f,0,-.4,.63,.13,.09,.07,fej);
  const kalap=sapkaAlak(fej);kalap.position.set(0,.45,0);const szakall=szakallAlak(fej);szakall.position.set(0,-.62,.34);
  egybe(G,[test,fej,kalap,szakall,...kar,...lab,...szem]);
  return{G,test,fej,kalap,szakall,kar,lab,szem,kez:()=>new T.Vector3(0,-1.18,0),orr:s=>new T.Vector3(s*.05,3,.82),vall:s=>new T.Vector3(s*.86,2.15,.05),alapZ:s=>s*.4,fejTeto:1.3}}

export function kanalAlak(sz){const k=csop(sz);const f=0xc99052;m(heng,f,0,.45,0,.09,.9,.09,k);m(gomb,f,0,1.05,0,.26,.34,.12,k);m(gomb,0xa9743a,0,1.07,.06,.18,.24,.08,k);return k}
// nagymama (kontyos, kötényes, fakanállal) és nagypapa (kopasz, bajuszos)
export function nagyszulo(noi){const G=new T.Group(),test=csop(G),fej=new T.Group(),ruha=noi?0x8b4fc9:0x2f8a6a,haj=0xd9d9e2;
  const lab=[-1,1].map(s=>{const l=csop(G,s*.34,.7,0);m(heng,noi?BOR:0x3d4a6b,0,-.22,0,.22,.55,.22,l);m(gomb,noi?0xd8344a:0x5a3a24,0,-.55,.14,.28,.18,.4,l);return l});
  m(gomb,ruha,0,1.55,0,.86,1.02,.72,test);if(noi){m(kup,ruha,0,1.1,0,1.05,1.2,.9,test);m(gomb,HO,0,1.45,.62,.5,.72,.16,test);for(let i=0;i<9;i++){const a=3.45+i/8*2.53;m(gombK,HO,Math.cos(a)*.5,1.45+Math.sin(a)*.72,.6,.1,.1,.08,test)}for(const s of [-1,1])m(gombK,P,s*.07,1.44,.78,.1,.1,.05,test).rotation.z=s*.6;m(gombK,P,0,1.34,.77,.09,.11,.05,test).rotation.z=.78;for(let i=0;i<10;i++){const a=i*.628+.3;m(gombK,0xe9c8ff,Math.cos(a)*.9,.78+(i%2)*.2,Math.sin(a)*.78,.06,.06,.06,test)}m(gomb,0xf6d9e6,0,2.3,.02,.62,.26,.54,test);m(gombK,0xffc83d,0,2.26,.55,.09,.09,.06,test)}else{for(const [y,c] of [[1.28,HO],[1.44,P],[1.6,HO]]){const f=Math.sqrt(1-((y-1.55)/1.02)**2)*1.012;m(heng,c,0,y,0,.86*f,.09,.72*f,test)}for(const y of [1.85,2.12])m(gombK,0xffc83d,0,y,.72-(y-1.7)*.25,.08,.08,.05,test);m(gomb,HO,0,2.36,.04,.42,.16,.36,test);for(const s of [-1,1])m(gombK,P,s*.15,2.3,.47,.16,.1,.07,test).rotation.z=s*.35;m(gombK,0x8f1427,0,2.3,.51,.06,.07,.05,test)}
  const kar=[-1,1].map(s=>{const a=csop(test,s*.74,2.05,.05);m(gomb,ruha,0,-.4,0,.22,.52,.22,a);m(gomb,BOR,0,-.95,0,.2,.22,.18,a);a.rotation.z=s*.4;return a});
  let kanal=null;if(noi){kanal=kanalAlak(kar[1]);kanal.position.set(0,-1.05,.05);kanal.rotation.z=-2.5}
  fej.position.y=2.95;test.add(fej);m(gomb,BOR,0,0,0,.64,.62,.6,fej);
  const szem=[-1,1].map(s=>{const q=csop(fej,s*.23,.08,.56);m(gombK,K,0,0,0,.09,.108,.05,q);csillan(q,.092);return q});
  const keret=new T.TorusGeometry(.16,.028,6,16);for(const s of [-1,1]){m(keret,0x6b5a3a,s*.23,.08,.62,1,1,1,fej);m(gombK,0xf08a86,s*.4,-.15,.47,.14,.1,.06,fej);m(gombK,BOR,s*.63,-.02,0,.1,.15,.1,fej);const sz=m(gombK,haj,s*.24,.31,.52,.15,.045,.06,fej);sz.rotation.z=-s*.18}
  m(gombK,0xe8958a,0,-.08,.62,.12,.11,.1,fej);
  if(noi){m(gomb,haj,0,.25,-.12,.7,.52,.62,fej);m(gomb,haj,0,.82,-.15,.34,.31,.32,fej);const gu=m(new T.TorusGeometry(.25,.06,6,14),P,0,.66,-.14,1,1,1,fej);gu.rotation.x=Math.PI/2;for(let i=0;i<5;i++)m(gombK,haj,(i-2)*.2,.44-Math.abs(i-2)*.05,.36-Math.abs(i-2)*.05,.17,.13,.14,fej);for(const s of [-1,1])m(gombK,0xffc83d,s*.66,-.22,.02,.055,.07,.05,fej);mosoly(fej,-.29,.565,1.15,0xb5455a)}
  else{for(const s of [-1,1]){m(gomb,haj,s*.54,.02,-.12,.24,.36,.34,fej);m(gomb,haj,s*.17,-.24,.6,.24,.12,.11,fej);m(gombK,haj,s*.36,-.21,.54,.11,.08,.08,fej)}m(gombK,0xc9434f,0,-.38,.53,.1,.06,.05,fej)}
  egybe(G,[test,fej,...kar,...lab,...szem,...(kanal?[kanal]:[])]);
  return{G,test,fej,kanal,kar,lab,szem,kez:()=>new T.Vector3(0,-.95,0),orr:s=>new T.Vector3(s*.05,2.87,.76),vall:s=>new T.Vector3(s*.74,2.05,.05),alapZ:s=>s*.4,fejTeto:.8}}

// --- a hat „tilos” tárgy (mindegyik saját anyaggal, hogy villoghasson) és a kellékek
export function hoemberTargy(){const mat=SZINES.clone(),G=new T.Group(),k=0x20222a,test=csop(G),fej=new T.Group();
  m(gomb,HO,0,.85,0,1.1,.95,1.1,test);m(gomb,HO,0,2.1,0,.8,.75,.8,test);for(const y of [1.8,2.1,2.4])m(gombK,k,0,y,.8-(y-2.1)**2*.6,.09,.09,.07,test);
  const sal=new T.Mesh(new T.TorusGeometry(.52,.15,8,20),anyag(0xd8344a));sal.rotation.x=Math.PI/2;sal.position.y=2.66;test.add(sal);const sv=m(doboz,0xd8344a,.3,2.3,.74,.27,.7,.1,test);sv.rotation.set(-.12,0,.16);for(const y of [2.06,2.2])m(doboz,HO,.33-(y-2.06)*.15,y,.8-(y-2.06)*.1,.28,.05,.1,test).rotation.z=.16;m(gomb,HO,0,.16,0,1.35,.24,1.3,test);
  const kar=[-1,1].map(s=>{const a=csop(test,s*.7,2.3,0);const q=m(heng,0x6b4a2f,s*.55,.25,0,.07,1.3,.07,a);q.rotation.z=-s*1.15;m(heng,0x6b4a2f,s*1.05,.62,0,.05,.45,.05,a).rotation.z=s*.3;m(gomb,0x2f8a45,s*1.18,.56,0,.2,.23,.16,a);m(gombK,0x2f8a45,s*1.03,.68,.05,.08,.13,.08,a);m(heng,HO,s*1.06,.48,0,.15,.1,.15,a).rotation.z=-s*1.15;return a});
  fej.position.y=3.15;test.add(fej);m(gomb,HO,0,0,0,.62,.6,.62,fej);for(const s of [-1,1]){const q=csop(fej,s*.21,.14,.55);m(gombK,k,0,0,0,.1,.12,.06,q);csillan(q,.1);m(gombK,0xffa3ac,s*.38,-.06,.47,.12,.085,.06,fej)}for(let i=-2;i<3;i++)m(gombK,k,i*.11,-.27+i*i*.028,.56,.045,.045,.04,fej);
  const orr=csop(fej,0,-.06,.86);m(kup,0xff8a2b,0,0,0,.13,.72,.13,orr).rotation.x=Math.PI/2;
  const kalap=csop(fej,0,.5,0);m(heng,k,0,.04,0,.6,.1,.6,kalap);m(heng,k,0,.42,0,.4,.72,.4,kalap);m(heng,0xd8344a,0,.18,0,.42,.16,.42,kalap);for(const s of [-1,1])m(gombK,0x2f8a45,.12+s*.14,.23,.4,.16,.07,.05,kalap).rotation.z=s*.5;for(const [x,y] of [[.07,.2],[.17,.21],[.12,.29]])m(gombK,0xff3d50,x,y,.45,.06,.06,.05,kalap);
  egybe(G,[test,fej,orr,kalap,...kar],mat);return{G,mat,test,fej,orr,kalap,kar}}
export function ajandekTargy(){const mat=SZINES.clone(),G=new T.Group(),sz=0xffc83d,teto=new T.Group();
  m(doboz,P,0,1.1,0,2.5,2.2,2.5,G);m(doboz,sz,0,1.1,0,2.56,2.22,.46,G);m(doboz,sz,0,1.1,0,.46,2.22,2.56,G);
  teto.position.y=2.35;G.add(teto);m(doboz,0xc01f37,0,0,0,2.8,.45,2.8,teto);m(doboz,sz,0,.02,0,2.84,.47,.46,teto);m(doboz,sz,0,.02,0,.46,.47,2.84,teto);for(const s of [-1,1]){const q=m(new T.TorusGeometry(.42,.14,8,16),sz,s*.42,.55,0,1,1,1,teto);q.rotation.z=s*.6}m(gombK,sz,0,.34,0,.22,.2,.22,teto);
  egybe(G,[teto],mat);return{G,mat,teto}}
export function bekaAlak(){const G=new T.Group(),z=0x4cbb3c;m(gomb,z,0,.6,0,.9,.65,.85,G);m(gomb,0xd9f5a0,0,.45,.35,.68,.45,.55,G);for(const s of [-1,1]){m(gombK,z,s*.42,1.22,.2,.32,.34,.3,G);m(gombK,HO,s*.42,1.26,.44,.22,.24,.12,G);m(gombK,K,s*.42,1.26,.55,.11,.13,.06,G);m(gomb,z,s*.82,.25,.15,.3,.22,.55,G);m(gombK,z,s*.5,.12,.72,.26,.12,.3,G)}
  m(heng,0xb0213a,0,.62,.83,.34,.07,.07,G).rotation.z=Math.PI/2;return egybe(G)}
export function zokniAlak(){const G=new T.Group(),rug=csop(G),zok=new T.Group();for(let i=0;i<6;i++){const q=m(new T.TorusGeometry(.5,.09,6,18),0xb8c2d6,0,.15+i*.34,0,1,1,1,rug);q.rotation.x=Math.PI/2+(i%2?.14:-.14)}
  G.add(zok);const c=[0x2f8a45,HO];for(let i=0;i<5;i++)m(heng,c[i%2],0,i*.48+.25,0,.6,.48,.6,zok);m(gomb,0x2f8a45,.55,.12,0,1.05,.52,.66,zok);m(gomb,0xd8344a,1.3,.12,0,.42,.45,.56,zok);m(heng,0xd8344a,0,2.62,0,.68,.3,.68,zok);
  egybe(G,[rug,zok]);return{G,rug,zok}}
export function fenyoTargy(){const mat=SZINES.clone(),G=new T.Group();G.add(new T.Mesh(faAlak([0,1,2,3].map(i=>[3.3-i*.68,2.6,2.1+i*1.62]),13,{torzs:.55,iv:1.12,ho:.6,zold:[0x14603a,0x3cb368]}),mat));G.children[0].castShadow=true;return{G,mat}}
export function csillagAlak(r=.85){const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}
  const g=new T.ExtrudeGeometry(s,{depth:r*.3,bevelEnabled:false});g.translate(0,0,-r*.15);return new T.Mesh(g,anyag(0xffd23d,{emissive:0xffa800,emissiveIntensity:.9}))}
export function hazTargy(){const mat=SZINES.clone(),G=new T.Group(),b=0xa9652e,c=0x8a4d1f;m(doboz,b,0,1.05,0,3,2.1,2.4,G);
  const s=new T.Shape();s.moveTo(-1.5,0);s.lineTo(1.5,0);s.lineTo(0,1.45);const o=new T.ExtrudeGeometry(s,{depth:2.4,bevelEnabled:false});o.translate(0,2.1,-1.2);m(o,b,0,0,0,1,1,1,G);
  for(const i of [-1,1]){const q=m(doboz,c,i*.86,2.86,0,2.35,.22,2.9,G);q.rotation.z=-i*.77;for(let k=0;k<6;k++)m(gombK,HO,i*1.72,2.04,-1.3+k*.52,.2,.24,.2,G);for(let k=0;k<9;k++)m(gombK,HO,i*(1.72-k*.205),2.16+k*.2,1.5,.15,.15+.05*(k%2),.1,G);m(doboz,HO,i*.86,2.99,0,2.1,.07,2.5,G).rotation.z=-i*.77;for(let k=0;k<6;k++)m(gomb,[0xd8344a,0x3ec46d,0xffc83d,0x4ab0ff,0xff7ac0,0x9b6bff][k],i*(.5+(k%3)*.42),3.34-(k%3)*.41,k<3?.75:-.55,.17,.17,.17,G);m(heng,HO,i*1.47,1.05,1.2,.09,2.1,.09,G);m(gomb,HO,i*1.3,.02,1.2,.75,.2,.5,G)}for(let k=0;k<9;k++)m(gombK,HO,(k-4)*.105,1.28+.22*Math.cos((k-4)*.36),1.29,.06,.06,.04,G);m(gombK,0xffc83d,.25,.62,1.3,.06,.06,.05,G);
  m(doboz,HO,0,3.63,0,.34,.24,3,G);m(doboz,c,0,.65,1.22,.8,1.3,.1,G);for(const i of [-1,1]){m(doboz,0xffe27a,i*.95,1.25,1.22,.6,.6,.08,G);m(doboz,HO,i*.95,1.25,1.27,.66,.08,.04,G);m(doboz,HO,i*.95,1.25,1.27,.08,.66,.04,G)}
  [0xd8344a,0x2f8a45,0x2f6fd0,0xd8344a,0xffc83d].forEach((sz,i)=>m(gombK,sz,(i-2)*.45,2.35+(i===2?.45:Math.abs(i-2)===1?.2:0),1.25,.19,.19,.12,G));
  egybe(G,[],mat);return{G,mat}}
export function trambulinTargy(){const mat=SZINES.clone(),G=new T.Group();for(let i=0;i<6;i++){const a=i/6*6.283;m(heng,0x55607a,Math.cos(a)*1.55,.35,Math.sin(a)*1.55,.12,.75,.12,G)}
  m(heng,0x20222a,0,.74,0,1.55,.1,1.55,G);const q=m(new T.TorusGeometry(1.68,.27,10,30),0xe23b4e,0,.78,0,1,1,1,G);q.rotation.x=Math.PI/2;m(heng,0x2f6fd0,0,.8,0,.65,.04,.65,G);
  egybe(G,[],mat);return{G,mat}}
export function borsTargy(){const mat=SZINES.clone(),G=new T.Group();m(heng,0x8a5a33,0,.85,0,.82,1.7,.82,G);m(gomb,0x8a5a33,0,1.7,0,.82,.42,.82,G);m(heng,0xc9ced8,0,2.18,0,.6,.55,.6,G);m(gomb,0xc9ced8,0,2.45,0,.6,.3,.6,G);
  for(let i=0;i<7;i++){const a=i/7*6.283;m(gombK,K,Math.cos(a)*.3,2.72,Math.sin(a)*.3,.08,.05,.08,G)}m(gombK,K,0,2.75,0,.08,.05,.08,G);m(doboz,HO,0,1,.8,.8,.7,.08,G);for(const [x,y] of [[-.18,1.14],[.16,1.04],[-.04,.84],[.2,.86]])m(gombK,K,x,y,.86,.08,.08,.04,G);
  egybe(G,[],mat);return{G,mat}}
export function bejgliAlak(){const G=new T.Group();m(heng,0xc4813c,0,.75,0,.78,2.9,.78,G).rotation.z=Math.PI/2;for(const s of [-1,1]){m(gomb,0xc4813c,s*1.45,.75,0,.3,.78,.78,G);for(const r of [.56,.34,.14]){const q=m(new T.TorusGeometry(r,.07,6,20),0x3a2416,s*1.74,.75,0,1,1,1,G);q.rotation.y=Math.PI/2}}
  for(const x of [-.8,0,.8])m(doboz,0xe3a75e,x,1.52,0,.35,.08,.8,G);return egybe(G)}
// vonat: mozdony és három kocsi, a +x irányba néznek
export function vonatKocsi(i){const mat=SZINES.clone(),G=new T.Group(),sz=[0xd8344a,0x2f6fd0,0xffc83d,0x2f8a45][i];
  for(const x of [-.45,.45])for(const z of [-.46,.46]){const q=m(heng,K,x,.28,z,.28,.16,.28,G);q.rotation.x=Math.PI/2;m(gombK,0xffc83d,x,.28,z*1.2,.09,.09,.05,G)}
  m(doboz,K,0,.42,0,1.5,.16,.8,G);
  if(!i){m(heng,sz,.2,.86,0,.42,1.05,.42,G).rotation.z=Math.PI/2;m(doboz,sz,-.5,1.05,0,.6,1.15,.86,G);m(doboz,K,-.5,1.7,0,.82,.14,1,G);m(heng,K,.45,1.45,0,.14,.5,.14,G);m(heng,0xffc83d,.45,1.72,0,.22,.12,.22,G);m(gombK,0xffc83d,.75,.86,0,.12,.18,.18,G);m(doboz,HO,-.5,1.2,.44,.34,.34,.04,G)}
  else{m(doboz,sz,0,.78,0,1.35,.6,.86,G);m(doboz,HO,0,1.1,0,1.42,.08,.94,G);const c=[[0xd8344a,0x2f8a45],[0x9b6bff,0xff5fa2],[0x19c9c0,0xd8344a]][i-1];c.forEach((q,k)=>{m(doboz,q,(k?.32:-.3),1.38,0,.48,.48,.48,G);m(doboz,HO,(k?.32:-.3),1.38,0,.12,.5,.5,G)})}
  egybe(G,[],mat);return{G,mat}}
export function szanAlak(){const G=new T.Group(),r=0xb0213a;m(doboz,r,0,.7,0,3,.7,1.5,G);m(doboz,r,-1.35,1.35,0,.35,1.3,1.5,G);for(const z of [-.7,.7]){m(doboz,0xffc83d,0,.1,z,3.6,.14,.14,G);const q=m(new T.TorusGeometry(.42,.07,6,14,Math.PI),0xffc83d,1.8,.52,z,1,1,1,G);q.rotation.z=-Math.PI/2;for(const x of [-.9,.9])m(heng,0xffc83d,x,.32,z,.06,.45,.06,G)}
  return egybe(G)}
