// A Morcos figurája: saját tervezésű, mogorva ünneprontó manó. Lila bőr, mustárszínű foltos kabát, narancs szemöldökbozont, málnapiros
// krumpliorr, ősz szakáll, felemás csizma, a derekán ellopott égősor, a hátán zsák. Zöld szőr és a filmbeli arc szándékosan nincs rajta.
import * as T from '../../vendor/three.module.js';import {m,anyag,egyben,sapkaG,SAPKACSUCS} from '../allatok.js';
const g=new T.SphereGeometry(1,24,18),gk=new T.SphereGeometry(1,12,10),kup=new T.ConeGeometry(1,1,12),hg=new T.CylinderGeometry(1,1,1,16),dob=new T.BoxGeometry(1,1,1);
const BOR=0xb9a2d6,BOR2=0x9a80bd,KABAT=0xe0a024,SOTET=0x8a5a14,SZILVA=0x5b2a63,TURKIZ=0x2aa3a0,NARANCS=0xf07f22,OSZ=0xe6e2ee,ORR=0xe2476b;
const gyuru=(r,v,c,x,y,z,szulo,o)=>{const q=new T.Mesh(new T.TorusGeometry(r,v,9,28),anyag(c,o));q.position.set(x,y,z);q.rotation.x=Math.PI/2;q.castShadow=true;szulo.add(q);return q};
export function mano(){const G=new T.Group(),test=new T.Group(),fej=new T.Group(),szemo=new T.Group();G.add(test);
  // kabát: lefelé szélesedő, foltos, elnyűtt szegéllyel
  m(g,KABAT,0,.98,0,.8,.92,.7,test);m(g,KABAT,0,.68,0,.98,.6,.84,test);gyuru(.86,.13,SOTET,0,.42,0,test).scale.set(1.05,.9,1);
  m(dob,SOTET,0,.95,.73,.07,1.05,.12,test).rotation.x=-.12;
  for(const[x,y,z,c,r,f]of[[.44,.72,.7,SZILVA,.2,.55],[-.46,1.12,.6,TURKIZ,-.25,-.62]]){const p=m(dob,c,x,y,z,.36,.34,.06,test);p.rotation.set(-.1,f,r);for(const k of[-1,1])m(dob,0xffffff,x+k*.13,y+.15,z+.05-k*x*.12,.03,.1,.03,test).rotation.z=r}
  m(gk,ORR,.12,1.32,.68,.085,.085,.05,test);m(gk,0x3c66c8,.13,1,.79,.085,.085,.05,test);
  // ellopott égősor a hasán: néhány égő már kiégett
  const zs=gyuru(.93,.028,0x24473a,0,.84,0,test);zs.scale.set(1.02,.9,1);zs.rotation.set(Math.PI/2+.13,.1,0);
  for(let i=0;i<13;i++){const a=i/13*6.283,c=[0xff4a4a,0xffc83d,0x4affa0,0x4ab8ff,0xff7ae0][i%5];m(gk,i%4===3?anyag(0x4a4a58):new T.MeshBasicMaterial({color:c,toneMapped:false}),Math.cos(a)*.97,.83-Math.sin(a)*.12,Math.sin(a)*.87,.085,.1,.085,test).castShadow=false}
  gyuru(.55,.2,SZILVA,0,1.62,0,test,{roughness:1});
  // zsák a hátán, kilóg belőle a zsákmány
  m(g,0x9c6b3f,.25,1.35,-.95,.78,.85,.62,test);gyuru(.3,.09,0x6e4726,.25,2.12,-.95,test);m(gk,anyag(0xf0304a,{roughness:.2}),.12,2.35,-.95,.23,.23,.23,test);m(gk,anyag(0xffc83d,{roughness:.2}),.5,2.28,-.9,.18,.18,.18,test);const zo=m(hg,0xffffff,.33,2.46,-1.05,.06,.75,.06,test);zo.rotation.z=-.25;for(let i=0;i<3;i++)m(hg,ORR,.27+i*.065,2.24+i*.24,-1.05,.066,.1,.066,test).rotation.z=-.25;
  const kar=[-1,1].map(s=>{const k=new T.Group();k.position.set(s*.68,1.36,.05);m(g,KABAT,s*.13,-.32,.05,.23,.48,.25,k);gyuru(.17,.075,SOTET,s*.16,-.66,.07,k);m(g,0x595468,s*.17,-.82,.09,.22,.18,.22,k);for(const i of[-1,0,1])m(gk,BOR,s*.17+i*.11,-.98,.13,.066,.12,.07,k);k.rotation.z=s*.35;test.add(k);return k});
  // felemás csizmák, pöndör orral
  const lab=[-1,1].map((s,j)=>{const k=new T.Group(),c=j?0x3c66c8:0xc92f45;k.position.set(s*.4,.32,.05);m(g,c,0,-.1,.16,.29,.25,.46,k);m(gk,c,0,.06,.62,.13,.17,.14,k);m(gk,0xffc83d,0,.24,.66,.08,.08,.08,k);G.add(k);return k});
  // fej: széles, előreugró állal
  fej.position.y=2.42;test.add(fej);m(g,BOR,0,.05,0,1.04,.86,.9,fej);m(g,BOR,0,-.4,.14,.86,.5,.78,fej);
  for(const s of[-1,1]){m(g,0xd98bb8,s*.63,-.14,.6,.2,.14,.12,fej);const f=new T.Group();f.position.set(s*.95,.1,-.05);f.rotation.z=-s*1.95;m(kup,BOR,0,.42,0,.23,1.05,.13,f);m(kup,BOR2,0,.36,.07,.14,.8,.09,f);if(s>0){gyuru(.09,.022,0xffd773,0,.84,.04,f,{metalness:.6,roughness:.3}).rotation.set(0,.4,0);m(gk,anyag(0x3da9ff,{roughness:.2}),.12,.95,.04,.14,.14,.14,f)}fej.add(f)}
  // szakáll: ritkás, csapzott tincsek; oldalt narancsszín haj
  for(let i=0;i<9;i++){const u=i/8*2-1,q=m(kup,i%3===1?0xcfc8de:OSZ,u*.8,-.86-.2*(1-u*u)-(i%2)*.08,.84-.5*u*u,.19,.58+(i%2)*.16,.17,fej);q.rotation.set(Math.PI-.16,0,-u*.42)}
  for(const s of[-1,1])for(let i=0;i<3;i++){const q=m(kup,NARANCS,s*(.93-.05*i),.42-i*.17,.12-.1*i,.12,.42,.12,fej);q.rotation.z=-s*(1.15+i*.3)}
  // száj: lefelé görbül, egyetlen kilógó foggal
  const sz=m(new T.TorusGeometry(.3,.05,7,18,Math.PI*.86),0x4a2348,0,-.72,.84,1,.8,1,fej);sz.rotation.z=Math.PI*.07;m(dob,0xfff6da,.17,-.5,.89,.12,.17,.06,fej).rotation.z=.12;
  // orr
  m(g,ORR,0,-.13,1,.3,.3,.32,fej);m(g,ORR,0,-.24,1.2,.24,.23,.2,fej);m(gk,anyag(0xffffff,{roughness:.2}),-.1,-.1,1.32,.055,.045,.03,fej);m(gk,0xc22f55,.17,.03,1.2,.055,.055,.045,fej);
  // szemek félig leeresztett, haragos szemhéjjal
  const szem=[-1,1].map(s=>{const k=new T.Group();k.position.set(s*.37,.19,.72);m(g,0xffffff,0,0,0,.25,.24,.18,k);m(gk,anyag(0x232a55,{roughness:.2}),-s*.05,-.05,.15,.1,.11,.06,k);m(gk,anyag(0xffffff,{emissive:0xffffff,emissiveIntensity:.5}),-s*.05+.035,-.01,.2,.03,.03,.02,k);const h=m(new T.SphereGeometry(1,18,8,0,6.284,0,Math.PI/2),BOR2,0,.01,.005,.275,.26,.21,k);h.rotation.z=s*.38;h.rotation.x=.18;fej.add(k);return k});
  for(const s of[-1,1])m(g,0xa889c4,s*.38,-.04,.74,.22,.06,.1,fej).rotation.z=-s*.2;
  // összenőtt szemöldök: bozontos, középen lehúzva
  szemo.position.set(0,.45,.8);for(let i=0;i<11;i++){const u=i/10*2-1,q=m(kup,i%2?0xff9a3c:NARANCS,u*.66,.3*Math.abs(u)-.1,-.2*u*u+.02,.145,.36,.13,szemo);q.rotation.set(.35,0,-u*.75);m(gk,NARANCS,u*.62,.3*Math.abs(u)-.18,-.2*u*u+.04,.13,.12,.11,szemo)}fej.add(szemo);
  // sapka: szilvakék, megtört csúcs, folt, a végén kókadt fenyőág-bojt helyett félbetört gömb
  const sp=new T.Group();sp.position.set(-.02,.72,-.12);sp.rotation.set(-.2,Math.PI,-.12);gyuru(.66,.17,TURKIZ,0,0,0,sp,{roughness:1});for(let i=0;i<12;i++){const a=i/12*6.283;m(gk,0x7fd6cf,Math.cos(a)*.76,0,Math.sin(a)*.76,.05,.13,.05,sp).castShadow=false}
  m(sapkaG,SZILVA,0,.04,0,.72,1.5,.72,sp);m(gk,anyag(0xffc83d,{roughness:.25,metalness:.3}),.72*SAPKACSUCS[0]+.06,1.5*SAPKACSUCS[1]-.05,0,.17,.17,.17,sp);const ft=m(dob,ORR,-.1,.62,-.5,.3,.28,.05,sp);ft.rotation.set(-.42,0,.25);fej.add(sp);
  egyben(G,[test,fej,szemo,...kar,...lab,...szem]);Object.assign(G.userData,{test,fej,szemo,kar,lab,szem,ido:0});return G}
// mod: morcos | nevet | duhos | leses
export function manoMozog(G,dt,mod='morcos'){const u=G.userData;u.ido+=dt;const t=u.ido,p=(t%4.1)<.13?.1:1;u.szem.forEach(s=>s.scale.y=p);u.test.position.set(0,0,0);u.test.rotation.set(0,0,0);u.lab.forEach(l=>l.rotation.set(0,0,0));
  if(mod==='morcos'){u.fej.rotation.set(.08,Math.sin(t*1.1)*.28,Math.sin(t*.8)*.05);u.szemo.position.y=.45+Math.sin(t*2.6)*.035;u.kar.forEach((k,i)=>{const s=i?1:-1;k.rotation.set(-.15,-s*.5,s*(.95+Math.sin(t*2)*.04))});u.lab[1].rotation.x=-Math.max(0,Math.sin(t*9))*.32;u.test.scale.y=1+Math.sin(t*2)*.012}
  if(mod==='nevet'){const h=Math.abs(Math.sin(t*8));u.test.position.y=h*.22;u.fej.rotation.set(-.22+h*.12,Math.sin(t*2)*.2,Math.sin(t*4)*.12);u.szemo.position.y=.5+h*.07;u.kar.forEach((k,i)=>k.rotation.set(-.3,0,(i?1:-1)*(1.5+h*.7)))}
  if(mod==='duhos'){u.test.rotation.z=Math.sin(t*17)*.05;u.test.position.y=Math.abs(Math.sin(t*7))*.18;u.fej.rotation.set(.12,Math.sin(t*9)*.32,0);u.szemo.position.y=.38+Math.sin(t*15)*.03;u.kar.forEach((k,i)=>k.rotation.set(-1.6+Math.sin(t*15+i*3)*.35,0,(i?1:-1)*.35))}
  if(mod==='leses'){u.fej.rotation.set(0,Math.sin(t*2.2)*.6,Math.sin(t*1.3)*.12);u.szemo.position.y=.45+Math.max(0,Math.sin(t*3))*.12;u.kar.forEach((k,i)=>k.rotation.set(-1.1,0,(i?1:-1)*.2))}}
