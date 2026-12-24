// A nyitókép: kivilágított karácsonyi falu este, a nagy fa körül a játék állatfiguráival, kisvasúttal és a repülő szánnal.
// A „Kezdjük!” után ugyanez a falu a menü háttere: a menube() ide hozza át a színpad játékosait, a menubol() visszaviszi őket. Gyorsaság: a falu néhány összeolvasztott idom, a lámpák fénye
// a hó képére van festve (nem valódi fényforrás), az izzás fényudvarokból áll.
import * as T from '../vendor/three.module.js';
import {eg,hoeses,fenyok,hegyek,nagyFa,Reszek,fenykorok,fuzer,egok,R} from './vilag.js';
import {figura,mozgat,anyag,m,hoember,egyben,FAJNEVEK,SZINEK,sapkaG,SAPKACSUCS} from './allatok.js';
// MODELLEK: a letöltött díszletmodellek (js/modellek.js). false = a régi, csak kódból rakott nyitókép, a modellek be sem töltődnek.
// A falu így is a régi idomokkal épül fel azonnal, és csak a sikeres betöltés után cserél; hiba esetén magától a régi kép marad. Próbához a címsorba írt ?regikep is a régit adja.
const MODELLEK=true&&!globalThis.location?.search.includes('regikep');
const MODELLNEVEK=['train_locomotive','train_tender_empty','train_tender_presents_A','train_tender_presents_B','train_wagon','snowman_A','snowman_B','present_A_red','present_C_green','present_B_blue','present_E_yellow','present_D_white','present_F_red','present_B_green','present_A_yellow','present_A_white','present_sphere_A_blue','present_sphere_B_red','candycane_small','lantern_decorated','wreath','snowball_pile','gingerbread_man','gingerbread_house_decorated','bell_decorated'];
const doboz=new T.BoxGeometry(1,1,1),gomb=new T.SphereGeometry(1,16,12),heng=new T.CylinderGeometry(1,1,1,14),kup=new T.ConeGeometry(1,1,14),szemcse=new T.OctahedronGeometry(1);
const PI=Math.PI,LAMPA=[0xff4a4a,0xffc83d,0x4affa0,0x4ab8ff,0xff7ae0],HO=0xf6faff,FA=0x5b3626,V=new T.Vector3(),W=new T.Vector3();
// mindig ugyanaz a falu épül, mert a véletlen is előre meghatározott
let mag=7;const vel=(a,b)=>{mag=(mag*16807)%2147483647;return a+mag/2147483647*(b-a)};
const izzoTar=new Map(),izzo=c=>{if(!izzoTar.has(c))izzoTar.set(c,new T.MeshBasicMaterial({color:c,toneMapped:false}));return izzoTar.get(c)};
const vaszon=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// --- a helyszín méretei
const TO={x:0,z:.2,a:13,b:5.4},SIN={x:0,z:-26,a:24,b:18.2},FAHELY={x:0,z:-19.5};
// A domb a falu mögött és mellett emelkedik; ugyanez a képlet a házak árnyalójában is szerepel
const domb=(x,z)=>{const q=Math.hypot(x/1.12,z+21)-32,e=Math.min(1,Math.max(0,(8-z)/16));return q<=0?0:15*(1-Math.exp(-q*.03))*e*e*(3-2*e)};
const DOMB=`float domb(vec2 p){float q=length(vec2(p.x/1.12,p.y+21.))-32.,e=clamp((8.-p.y)/16.,0.,1.);return q<=0.?0.:15.*(1.-exp(-q*.03))*e*e*(3.-2.*e);}`;

// ---------- épületek: mind a +z felé néznek
const ABLAK=[[0xffb347,0xffe39a],[0xff9a3c,0xffd47a],[0xffc661,0xfff0b8]];
function ablak(G,x,y,z,w,h,{tabla=0,osztott=1,ho=1}={}){const[a,b]=ABLAK[vel(0,3)|0];m(doboz,0xfff4e2,x,y,z,w+.24,h+.24,.1,G);m(doboz,izzo(a),x,y,z+.05,w,h,.06,G);m(doboz,izzo(b),x,y-h*.1,z+.07,w*.66,h*.56,.05,G);
  if(osztott){m(doboz,0xfff4e2,x,y,z+.11,.07,h,.05,G);m(doboz,0xfff4e2,x,y+h*.08,z+.11,w,.07,.05,G)}if(ho)m(gomb,HO,x,y-h/2-.12,z+.13,w*.66,.12,.2,G);
  if(tabla)for(const s of[-1,1])m(doboz,tabla,x+s*(w/2+.3),y,z+.03,.32,h+.14,.09,G)}
function ajto(G,x,z,szin,h=2.5){m(doboz,0xfff4e2,x,h/2+.06,z,1.5,h+.2,.1,G);m(doboz,szin,x,h/2,z+.06,1.22,h,.1,G);m(doboz,izzo(0xffc661),x,h*.8,z+.12,.7,.34,.04,G);m(gomb,0xffc83d,x+.42,h*.45,z+.17,.08,.08,.08,G);const k=m(new T.TorusGeometry(.27,.1,6,12),0x2f8a45,x,h*.56,z+.17,1,1,1,G);k.castShadow=false;m(gomb,0xd8344a,x,h*.56-.26,z+.24,.11,.09,.07,G);m(doboz,HO,x,.08,z+.6,1.9,.16,1.1,G)}
const teto=(w,mg,d)=>{const s=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,mg)]),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.2,bevelThickness:.16,bevelSegments:2});g.translate(0,0,-d/2);return g};
const egosor=(G,a,b,z0,z1,y0,y1,kozel)=>{const n=Math.max(5,Math.round(Math.hypot(b-a,y1-y0,z1-z0)/.52));for(let i=0;i<=n;i++){const u=i/n,q=m(kozel?gomb:szemcse,izzo(LAMPA[i%5]),a+(b-a)*u,y0+(y1-y0)*u-.1*Math.abs(Math.sin(i*1.5)),z0+(z1-z0)*u,.115,.115,.115,G);q.castShadow=false}};
// o: w,d szélesség és mélység, h: szintmagasság, sz: szintek, szin, fajta: 'orom' | 'eresz' | 'gerenda' | 'bolt'
function epulet(o){const{w=5.6,d=5,h=3.3,sz=1,szin=0x9a4b3c,fajta='orom',kozel=1}=o,G=new T.Group(),H=h*sz,z=d/2,sot=new T.Color(szin).multiplyScalar(.62).getHex(),gerenda=fajta==='gerenda',fal=gerenda?0xf0dcc0:szin,keret=gerenda?0x6b3f28:0xfff1dc,tabla=[0x2f7a4a,0xa82f3c,0x2f5f8f,0x6b3f28][vel(0,4)|0];
  m(doboz,fal,0,H/2,0,w,H,d,G);m(doboz,0x6f6a78,0,.2,0,w+.24,.4,d+.24,G);for(const s of[-1,1])m(doboz,keret,s*w/2,H/2,z,.28,H,.28,G);
  if(!gerenda&&kozel)for(let y=.8;y<H;y+=.62)m(doboz,sot,0,y,0,w+.04,.05,d+.04,G);for(let i=1;i<=sz;i++)m(doboz,keret,0,h*i-.08,z+.04,w+.1,.2,.14,G);
  const nyereg=fajta==='eresz',mg=nyereg?d*.62:w*.56;
  const tet=(g,c,y,r)=>{const q=m(g,c,0,y,0,1,1,1,G);if(r)q.rotation.y=PI/2;return q};
  if(nyereg){tet(teto(d+1.2,mg,w+.7),sot,H,1);tet(teto(d+1.3,mg+.16,w+.5),HO,H+.26,1);
    // tetőablakok
    for(const x of w>6?[-w*.24,w*.24]:[0]){m(doboz,fal,x,H+mg*.42,z*.62,1.5,1.5,1.7,G);ablak(G,x,H+mg*.42,z*.62+.86,.8,.85,{osztott:kozel,ho:0});m(teto(1.9,.8,1.8),HO,x,H+mg*.42+.72,z*.62,1,1,1,G)}egosor(G,-w/2-.4,w/2+.4,z+.9,z+.9,H-.02,H-.02,kozel)}
  else{tet(teto(w+1.1,mg,d+.9),sot,H);tet(teto(w+1.2,mg+.14,d+.6),HO,H+.3);m(teto(w-.1,mg-.32,.1),fal,0,H-.02,z+.42,1,1,1,G);
    if(gerenda)for(const s of[-1,1]){const q=m(doboz,keret,s*w*.2,H+mg*.3,z+.68,.18,mg*.72,.08,G);q.rotation.z=s*.75}ablak(G,0,H+mg*.33,z+.66,.95,1.05,{osztott:kozel});
    for(const s of[-1,1])egosor(G,s*(w/2+.62),0,z+.86,z+.86,H-.02,H+mg+.08,kozel)}
  if(gerenda)for(let i=0;i<sz;i++)for(const s of[-1,1]){const q=m(doboz,keret,s*w*.43,h*(i+.5),z+.02,.17,h*1.04,.08,G);q.rotation.z=s*.32;m(doboz,keret,s*w*.17,h*(i+.5),z+.02,.17,h,.08,G)}
  const n=w>6.4?3:2;for(let i=sz>1||fajta!=='bolt'?0:sz;i<sz;i++){if(!i&&fajta==='bolt')continue;for(let j=0;j<n;j++){const x=(j-(n-1)/2)*w*(n===3?.31:.52);if(!i&&n===3&&j===1)continue;ablak(G,x,h*i+h*.52,z+.04,1.05,1.35,{tabla:kozel&&n<3&&w>5.4?tabla:0,osztott:kozel})}}
  if(fajta==='bolt'){// kirakat, csíkos ponyva
    ablak(G,-w*.2,1.55,z+.04,w*.46,1.7,{osztott:0});ajto(G,w*.3,z+.02,sot,2.4);for(const x of[-.9,0,.9])m([doboz,gomb,kup][Math.round(x+1)%3],[0xd8344a,0x2f8a45,0x2f6fd0][Math.round(x+1)%3],-w*.2+x*w*.15,1.12,z+.2,.32,.42,.12,G);const cs=Math.round(w/.55);for(let i=0;i<cs;i++){const q=m(doboz,i%2?0xfff4e2:szin===0xa8323e?0x2f7a4a:0xd8344a,-w/2+(i+.5)*w/cs,2.95,z+.62,w/cs,.12,1.35,G);q.rotation.x=.42;m(gomb,i%2?0xfff4e2:szin===0xa8323e?0x2f7a4a:0xd8344a,-w/2+(i+.5)*w/cs,2.64,z+1.24,w/cs/2,.2,.07,G)}m(gomb,HO,0,3.22,z+.3,w*.5,.13,.45,G)}
  else ajto(G,n===3?0:w*(kozel?0:0),z+.02,tabla,2.35);
  const kx=w*.27;m(doboz,0x7a4436,kx,H+mg*.85,-d*.12,.85,mg*.9+.9,.85,G);m(doboz,HO,kx,H+mg*1.3+.5,-d*.12,1.08,.24,1.08,G);
  if(kozel){for(const s of[-1,1])m(gomb,HO,s*(w/2+.15),0,z*.6,.75,.45,d*.34,G);for(let i=0;i<6;i++){const q=m(kup,0xdceaff,-w/2+(i+.6)*w/6.2,H-.28,z+(nyereg?.72:.6),.07,.3+.25*Math.abs(Math.sin(i*2.3)),.07,G);q.rotation.x=PI;q.castShadow=false}}
  G.userData={kemeny:[kx,H+mg*1.3+.8,-d*.12],feny:[0,h*.55,z+.9]};return G}
// Templom: hajó, előtte torony órával, világító harangablakkal és csillaggal
function templom(){const G=new T.Group(),f=0xf3e3cb,k=0xc9a27c,t=0x9c3440;m(doboz,f,0,3,-4,7.4,6,9,G);m(teto(8.4,5,9.6),t,0,6,-4,1,1,1,G);m(teto(8.5,5.1,9.2),HO,0,6.3,-4,1,1,1,G);
  m(doboz,f,0,6.5,1.4,4,13,4,G);for(const s of[-1,1]){m(doboz,k,s*2,6.5,3.4,.34,13,.34,G);ablak(G,s*2.85,3,.55,.8,2.6,{osztott:0})}for(const y of[4.6,8.9,13])m(doboz,k,0,y,1.4,4.4,.3,4.4,G);m(doboz,HO,0,13.25,1.4,4.7,.24,4.7,G);
  const s1=m(new T.ConeGeometry(1,1,4),t,0,16,1.4,3.1,5.4,3.1,G);s1.rotation.y=PI/4;const s2=m(new T.ConeGeometry(1,1,4),HO,0,16.9,1.4,2.55,4.4,2.55,G);s2.rotation.y=PI/4;
  m(doboz,izzo(0xffc661),0,11,3.42,1.5,2,.06,G);m(kup,0xe0a93a,0,10.8,3.5,.5,1,.14,G);m(heng,0xfff4e2,0,6.8,3.46,1.12,.16,1.12,G).rotation.x=PI/2;m(heng,izzo(0xfff0c4),0,6.8,3.5,.95,.16,.95,G).rotation.x=PI/2;for(const[r,l]of[[.5,.72],[-1.25,.5]]){const q=m(doboz,0x33261f,Math.sin(-r)*l*.45,6.8+Math.cos(r)*l*.45,3.62,.1,l,.05,G);q.rotation.z=r}
  ajto(G,0,3.4,0x6b2f26,3);egosor(G,-2.3,2.3,3.75,3.75,12.8,12.8,1);egosor(G,-2.3,2.3,3.75,3.75,4.4,4.4,1);G.userData={feny:[0,2,4.6]};return G}
// Karácsonyi vásári bódé
function bode(szin){const G=new T.Group();m(doboz,0x7a4a2f,0,.75,0,4.2,1.5,2,G);m(doboz,0xa56a42,0,1.55,.15,4.5,.16,2.5,G);for(const x of[-2,2])for(const z of[-.9,.95])m(doboz,0xfff1dc,x,2.1,z,.16,4.2,.16,G);m(doboz,izzo(0xffb95a),0,2.6,-.94,3.9,1.9,.05,G);
  for(let i=0;i<9;i++){const c=i%2?0xfff4e2:szin,x=-2.4+i*.6;const q=m(doboz,c,x,4.3,.75,.6,.14,1.9,G);q.rotation.x=.42;const p=m(doboz,c,x,4.3,-.85,.6,.14,1.7,G);p.rotation.x=-.42;m(gomb,c,x,3.88,1.62,.3,.24,.09,G)}m(gomb,HO,0,4.72,-.02,2.6,.24,.62,G);
  for(let i=0;i<6;i++)m([gomb,doboz,kup][i%3],[0xd8344a,0xffc83d,0x2f8a45,0xe07a3a,0x2f6fd0,0xfff4e2][i],-1.7+i*.68,1.85,.75,.22,.24,.22,G);egosor(G,-2.5,2.5,1.72,1.72,3.62,3.62,1);G.userData={feny:[0,2.4,1.4]};return G}
function lampaOszlop(){const G=new T.Group(),k=0x2b3350;m(heng,k,0,.25,0,.3,.5,.3,G);m(heng,k,0,2.4,0,.1,4.4,.1,G);m(heng,k,0,4.55,0,.34,.12,.34,G);m(heng,izzo(0xffe0a0),0,4.98,0,.27,.72,.27,G);m(kup,k,0,5.55,0,.5,.45,.5,G);m(gomb,HO,0,5.68,0,.4,.2,.4,G);const q=m(new T.TorusGeometry(.36,.12,6,14),0x2f8a45,0,3.5,.16,1,1,1,G);m(gomb,0xd8344a,0,3.16,.3,.16,.13,.1,G);return G}
const ajandek=(G,x,y,z,w,h,a,b)=>{m(doboz,a,x,y+h/2,z,w,h,w,G);m(doboz,b,x,y+h/2,z,w*1.04,h*1.03,w*.2,G);m(doboz,b,x,y+h/2,z,w*.2,h*1.03,w*1.04,G);for(const s of[-1,1])m(gomb,b,x+s*w*.17,y+h*1.08,z,w*.18,w*.1,w*.11,G)};

// ---------- a szán: négylábú rénszarvasok, szán, Mikulás; előre a +z néz
function renszarvas(){const G=new T.Group(),a=0xa8683c,b=0xf0d8b4,s=0x5f3a22;m(gomb,a,0,1.5,0,.52,.6,1,G);m(gomb,b,0,1.6,-.98,.24,.28,.26,G);const ny=m(gomb,a,0,2.05,.82,.32,.75,.34,G);ny.rotation.x=.5;m(gomb,a,0,2.68,1.25,.4,.4,.55,G);m(gomb,b,0,2.55,1.7,.27,.24,.3,G);m(gomb,izzo(0xff4038),0,2.62,1.98,.15,.15,.15,G);
  for(const x of[-1,1]){m(gomb,0x17181f,x*.31,2.84,1.52,.07,.1,.08,G);const f=m(gomb,a,x*.48,2.88,1,.26,.11,.13,G);f.rotation.z=x*.5;const t=m(heng,0xf0cf90,x*.36,3.3,.95,.055,.9,.055,G);t.rotation.z=-x*.4;for(const[y,r]of[[3.25,.9],[3.55,-.7]]){const q=m(heng,0xf0cf90,x*(.36+(y-3)*.42+.14*Math.sign(r)),y+.16,.95,.045,.42,.045,G);q.rotation.z=-x*r}}
  const ov=m(new T.TorusGeometry(.42,.09,6,14),0xd8344a,0,1.85,.62,1,1,1,G);ov.rotation.x=.9;const L=[];for(const[x,z]of[[-.27,.62],[.27,.62],[-.27,-.62],[.27,-.62]]){const l=new T.Group();l.position.set(x,1.15,z);m(heng,s,0,-.45,0,.11,.95,.11,l);m(heng,0x33221a,0,-.95,0,.14,.2,.14,l);G.add(l);L.push(l)}egyben(G,L,'nyito-szarvas');G.userData.lab=L;return G}
function szan(){const G=new T.Group(),p=0xc8233a,ar=0xffcf5a;m(doboz,p,0,1.05,-.3,2.2,.9,3,G);m(gomb,p,0,1.35,1.15,1.1,.75,.7,G);m(doboz,p,0,1.95,-1.7,2.2,1.5,.35,G);m(gomb,p,0,2.6,-1.7,1.1,.4,.18,G);for(const y of[.62,1.5])m(doboz,ar,0,y,-.3,2.26,.1,3.04,G);
  for(const s of[-1,1]){m(doboz,ar,s*.9,.12,0,.14,.14,4.2,G);const q=m(new T.TorusGeometry(.5,.07,6,12,PI),ar,s*.9,.62,2.05,1,1,1,G);q.rotation.set(0,PI/2,0);q.rotation.z=-PI/2;for(const z of[-1.2,.9])m(doboz,ar,s*.9,.4,z,.1,.6,.1,G)}
  m(gomb,0x9a6a3c,0,2.2,-.95,.95,.95,.7,G);ajandek(G,-.55,2.7,-.95,.7,.7,0x2f6fd0,0xffc83d);ajandek(G,.45,2.75,-.9,.6,.8,0x2f8a45,0xfff4e2);
  // Mikulás
  const b=0xf2b693,f=0xffffff,M=new T.Group();M.position.set(0,1.2,.35);m(gomb,p,0,.75,0,.8,.9,.7,M);m(gomb,b,0,1.95,.05,.5,.48,.48,M);m(gomb,f,0,1.62,.32,.52,.5,.32,M);for(const s of[-1,1]){m(gomb,f,s*.17,1.84,.5,.22,.11,.11,M);m(gomb,0x23252e,s*.17,2.08,.48,.06,.08,.05,M);m(gomb,0xe77a7a,s*.32,1.94,.4,.11,.08,.07,M)}m(gomb,0xe88a98,0,1.96,.55,.1,.09,.09,M);
  m(heng,f,0,2.3,0,.5,.18,.5,M);m(sapkaG,p,0,2.34,0,.48,.95,.48,M);m(gomb,f,.48*SAPKACSUCS[0],2.36+.95*SAPKACSUCS[1],0,.17,.17,.17,M);const bal=m(gomb,p,-.72,1.05,.4,.24,.24,.6,M);bal.rotation.x=.2;m(gomb,f,-.72,.95,.95,.2,.2,.2,M);
  const kar=new T.Group();kar.position.set(.68,1.3,0);m(gomb,p,.05,.42,0,.24,.58,.24,kar);m(gomb,f,.08,.98,0,.26,.13,.26,kar);m(gomb,0x2f7a4a,.09,1.2,0,.22,.25,.18,kar);M.add(kar);G.add(M);egyben(G,[kar]);G.userData.kar=kar;return G}

// ---------- a kisvasút; előre a +z néz
function kocsi(i){const G=new T.Group(),ar=0xffcf5a,k=0x23262f,K=[];const c=[0xc8233a,0x2f6fd0,0x2f8a45,0xe0a52e][i];m(doboz,k,0,.62,0,1.7,.24,i?3.6:4.2,G);for(const s of[-1,1])for(const z of i?[-1.1,1.1]:[-1.3,0,1.3]){const w=new T.Group();w.position.set(s*.86,.41,z);m(heng,k,0,0,0,.29,.18,.29,w).rotation.z=PI/2;m(heng,ar,s*.06,0,0,.16,.16,.16,w).rotation.z=PI/2;m(doboz,k,s*.13,0,0,.04,.26,.05,w);m(doboz,k,s*.13,0,0,.04,.05,.26,w);G.add(w);K.push(w)}
  if(!i){m(heng,c,0,1.55,.75,.82,2.7,.82,G).rotation.x=PI/2;m(heng,ar,0,1.55,2.12,.86,.12,.86,G).rotation.x=PI/2;m(heng,k,0,1.55,2.16,.7,.12,.7,G).rotation.x=PI/2;m(heng,izzo(0xfff0b8),0,1.95,2.26,.3,.16,.3,G).rotation.x=PI/2;m(heng,k,0,2.75,1.5,.26,1.1,.26,G);m(new T.CylinderGeometry(1,.62,1,14),c,0,3.4,1.5,.48,.4,.48,G);m(gomb,ar,0,2.42,.5,.34,.34,.34,G);
    m(doboz,c,0,2.1,-1.25,1.9,2.6,1.7,G);for(const s of[-1,1])m(doboz,izzo(0xffc661),s*.96,2.55,-1.25,.04,.9,.95,G);m(doboz,izzo(0xffc661),0,2.75,-.38,1.2,.6,.04,G);m(doboz,k,0,3.45,-1.25,2.2,.16,2.1,G);m(gomb,HO,0,3.55,-1.25,1.05,.24,1,G);const e=m(kup,ar,0,.5,2.4,.9,.8,.5,G);e.rotation.x=.5}
  else{m(doboz,c,0,1.25,0,1.9,1.1,3.4,G);m(doboz,ar,0,1.8,0,2,.13,3.5,G);m(doboz,ar,0,.8,0,1.96,.1,3.46,G);for(const s of[-1,1])egosor(G,s*1.02,s*1.02,-1.6,1.6,1.62,1.62,1);if(i===2){ajandek(G,-.35,1.5,.9,.9,.9,0xd8344a,0xffc83d);ajandek(G,.3,1.5,-.2,1,1.2,0x2f6fd0,0xfff4e2);ajandek(G,-.2,1.5,-1.2,.8,.8,0xffc83d,0xd8344a)}}
  egyben(G,K);G.userData.ker=K;return G}
const ivh=(()=>{const n=720,l=[0];let x=SIN.a,z=0;for(let i=1;i<=n;i++){const a=i/n*2*PI,u=Math.cos(a)*SIN.a,v=Math.sin(a)*SIN.b;l.push(l[i-1]+Math.hypot(u-x,v-z));x=u;z=v}return{n,l,o:l[n]}})();
// a vágány egy pontja a megtett út szerint
function vagany(s,ki){s=((s%ivh.o)+ivh.o)%ivh.o;let a=0,b=ivh.n;while(b-a>1){const c=a+b>>1;ivh.l[c]>s?b=c:a=c}const u=(a+(s-ivh.l[a])/(ivh.l[b]-ivh.l[a]))/ivh.n*2*PI;return ki.set(SIN.x+Math.cos(u)*SIN.a,0,SIN.z+Math.sin(u)*SIN.b)}

// ---------- füst: puha gomolyok a kéményekből, egyetlen rajzolással
function fustok(sc,l,db=7){const n=l.length*db,p=new Float32Array(n*3),q=new Float32Array(n);l.forEach((o,i)=>{for(let k=0;k<db;k++){p.set([o.x,o.y,o.z],(i*db+k)*3);q[i*db+k]=k/db+i*.37}});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('q',new T.BufferAttribute(q,1));
  const mt=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},h:{value:1000}},vertexShader:'attribute float q;uniform float t,h;varying float a;void main(){float u=fract(t*.13+q);vec3 p=position+vec3(u*u*2.6+sin(q*30.+t*.5)*.3*u,u*5.2,0.);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=(.7+2.6*u)*h*projectionMatrix[1][1]*.5/-v.z;a=.3*smoothstep(0.,.12,u)*(1.-u);}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.78,.8,.95,a*smoothstep(1.,.1,r));}'});
  const o=new T.Points(g,mt);o.frustumCulled=false;o.renderOrder=4;sc.add(o);return(t,h)=>{mt.uniforms.t.value=t;mt.uniforms.h.value=h}}

// a menü képe: honnan néz a kamera, hol állnak a hóemberek, mekkora a fa
const MENU={x:0,y:8.5,z:37,cx:0,cy:1.2,cz:-2},HOK=[[-11.6,0,-3.4],[12.4,0,-3.4]],MENUFA=.77;
export class Nyito{
  constructor(){mag=7;const sc=this.sc=new T.Scene(),cam=this.cam=new T.PerspectiveCamera(38.5,innerWidth/innerHeight,1,1400);this.t=0;
    this.eg=eg(sc,{fent:0x0c1c62,kozep:0x2c4bb4,lent:0x9a80d2,kod:0x6076c8,kodE:.0036,hold:[.36,.105,-.9]});
    const nap=this.eg.nap;nap.color.set(0xc4d5ff);nap.intensity=2;nap.position.set(-22,40,14);nap.target.position.set(0,0,-10);const s=nap.shadow.camera;s.left=-34;s.right=34;s.top=30;s.bottom=-24;s.near=1;s.far=110;
    for(const o of sc.children)if(o.isHemisphereLight){o.color.set(0xb4c6ff);o.groundColor.set(0x9a88cc);o.intensity=1.55}
    const utca=new T.DirectionalLight(0xffcb9c,1.35);utca.position.set(6,9,30);sc.add(utca);/* az utcai lámpák meleg visszfénye mindenen, ami a kamera felé néz */
    for(const[x,z]of[[-12.5,14.5],[12.5,14.5]]){const l=new T.PointLight(0xffb866,80,24,1.8);l.position.set(x,5.6,z);sc.add(l)}
    this.falu(sc);this.elet(sc);this.r=new Reszek(sc,260);this.ho=hoeses(sc,1700,44);this.ho2=hoeses(sc,900,20);this.hoK2=new T.Vector3(0,12,20);this.hoK=new T.Vector3(0,14,2);cam.position.set(0,13,46);this.frissit(.016);
    if(MODELLEK)import('./unnep.js').then(({unnepiEg})=>this.egi=unnepiEg(sc)).catch(e=>console.warn('Az ünnepi ég nem töltődött be.',e));
    if(MODELLEK)this.diszlet().catch(e=>console.warn('A díszletmodellek nem töltődtek be, marad a kódból rakott nyitókép.',e))}

  falu(sc){const fenyek=[],kemenyek=[],udvar=[],kozeli=new T.Group(),tavoli=new T.Group(),foglalt=this.foglalt=[];// fenyek: a hóra festett fényfoltok; foglalt: ahová a domboldalon már nem fér dísz
    const tesz=(G,x,z,ry,sk,hova)=>{if(hova===tavoli)foglalt.push({x,z,r:4.5});G.position.set(x,domb(x,z)-.05,z);G.rotation.y=ry;G.scale.setScalar(sk);hova.add(G);G.updateMatrixWorld(true);const u=G.userData;if(u.feny){V.set(...u.feny).applyMatrix4(G.matrixWorld);fenyek.push({x:V.x,z:V.z,r:5.2*sk,c:'255,160,70',a:.62});udvar.push({x:V.x,y:V.y,z:V.z,c:0xff9a3c,s:7*sk})}if(u.kemeny){V.set(...u.kemeny).applyMatrix4(G.matrixWorld);kemenyek.push(V.clone())}};
    const SZ=[0xa8323e,0x35688f,0xc07a34,0x7b4a86,0x3f7d5a,0xb5553a,0x4a5a9a,0xb98a3a];
    // a tér körüli házak
    [[-23.75,-11.75,.72,{fajta:'bolt',szin:SZ[0],sz:2,w:6.2}],[-17.5,-24,.5,{fajta:'gerenda',sz:2,w:5.8}],[-10.2,-31.5,.25,{fajta:'orom',szin:SZ[1],sz:2,w:5.6}],[10.4,-31.5,-.25,{fajta:'eresz',szin:SZ[2],sz:2,w:6.8}],[17.6,-24,-.5,{fajta:'orom',szin:SZ[4],sz:2,w:5.8}],[23.75,-11.75,-.72,{fajta:'bolt',szin:SZ[3],sz:2,w:6.4}]].forEach(([x,z,r,o])=>tesz(epulet(o),x,z,r,1.08,kozeli));
    tesz(templom(),0,-34,0,1,kozeli);tesz(bode(0xd8344a),-10.6,-14.2,.42,1,kozeli);tesz(bode(0x2f7a4a),10.6,-14.2,-.42,1,kozeli);
    // domboldal: sorokban egyre feljebb, köztük fenyők
    const FT=['orom','eresz','gerenda','bolt','orom'],fenyo=[];let k=0;[[37,8.6],[46,9],[56,9.6],[67,10.5]].forEach(([r,koz],sor)=>{const n=Math.floor(PI*1.06*r/koz);for(let i=0;i<=n;i++){const a=PI*(1.03-1.06*(i+(sor%2)*.5)/n),x=Math.cos(a)*r*1.12+vel(-.8,.8),z=-21-Math.sin(a)*r+vel(-1,1);k++;if(k%5===3||sor===3&&k%2){for(let j=0;j<2;j++)fenyo.push({x:x+j*2.6-1.3,z:z+vel(-2,2),y:domb(x,z)-.2,s:vel(1,1.7),l:k%2&&!j});continue}
      tesz(epulet({fajta:FT[k*3%5],szin:SZ[k*5%8],sz:k%3?1:2,w:vel(5,6.8),d:4.6,kozel:0}),x,z,(x>0?-1:1)*Math.min(.9,Math.abs(x)/52),vel(.95,1.12),tavoli)}});
    for(const[x,z,s2]of[[-27.5,-3,1.75],[-31,-9,2],[27.5,-3,1.75],[31.5,-9.5,2.05],[-23.5,-4.4,1.15],[23.7,-4.2,1.2],[-7,-27,1.2],[7,-27,1.15],[-14.6,-29.5,1.35],[14.8,-29.5,1.4]])fenyo.push({x,z,y:domb(x,z)-.1,s:s2,l:1});
    for(let i=0;i<46;i++){const a=PI*vel(.02,.98),r=vel(72,96),x=Math.cos(a)*r*1.12,z=-21-Math.sin(a)*r;fenyo.push({x,z,y:domb(x,z)-.4,s:vel(1.7,2.8),l:i%6===0})}
    this.lamp=fenyok(sc,fenyo);for(const f of fenyo)foglalt.push({x:f.x,z:f.z,r:2*f.s});for(const f of fenyo)if(f.l)udvar.push({x:f.x,y:f.y+5.05*f.s,z:f.z,c:0xffcf60,s:2.6*f.s});
    // lámpaoszlopok a tó és a tér körül
    const LO=[[-14.8,-5.9],[14.8,-5.9],[-17.4,4.2],[17.4,4.2],[-7.4,-10.2],[7.4,-10.2],[-13,-19.5],[13,-19.5]];for(const[x,z]of LO){tesz(lampaOszlop(),x,z,0,1.12,kozeli);fenyek.push({x,z,r:7.5,c:'255,190,100',a:.85});udvar.push({x,y:5.6,z:z+.3,c:0xffb54a,s:6.5})}
    // ajándékhalom a fa alatt; a modellek mellett külön csoport, hogy a csere ki tudja venni (ajHely: ugyanoda kerülnek az újak)
    const AJ=[0xd8344a,0x2f8a45,0x2f6fd0,0xffc83d,0x9b6bff,0xfff4e2],ajG=this.regiAj=MODELLEK?new T.Group():kozeli;this.ajHely=[];for(let i=0;i<15;i++){const a=.15+i/14*2.85,G=new T.Group(),w=vel(.9,1.5);ajandek(G,0,0,0,w,vel(.7,1.4),AJ[i%6],AJ[(i+3)%6]);G.position.set(FAHELY.x+Math.cos(a)*vel(5,6),0,FAHELY.z+Math.sin(a)*vel(4.6,5.4));G.rotation.y=vel(0,2);ajG.add(G);this.ajHely.push([G.position.x,G.position.z,G.rotation.y,w])}
    // a tó hópartja, talpfák
    for(let i=0;i<70;i++){const a=i/70*2*PI+vel(-.04,.04),q=m(gomb,HO,TO.x+Math.cos(a)*(TO.a+.35),0,TO.z+Math.sin(a)*(TO.b+.3),1.3+vel(0,1),.16+vel(0,.2),.7+vel(0,.6),kozeli);q.rotation.y=-a+PI/2;q.castShadow=false}
    const nt=Math.round(ivh.o/1.25);for(let i=0;i<nt;i++){vagany(i*1.25,V);vagany(i*1.25+.1,W);const q=m(doboz,0x5a4032,V.x,.09,V.z,2.5,.16,.42,kozeli);q.rotation.y=Math.atan2(W.x-V.x,W.z-V.z)}
    // a házak alja melegebb színű, mintha az utca fénye verődne rájuk
    egyben(kozeli);egyben(tavoli);if(MODELLEK)egyben(ajG);for(const G of MODELLEK?[kozeli,tavoli,ajG]:[kozeli,tavoli]){sc.add(G);G.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;if(G===tavoli)o.castShadow=false;else o.receiveShadow=o.castShadow;if(!o.material.isMeshStandardMaterial)return;if(!this.falAnyag){const a=this.falAnyag=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});a.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vTal;'+DOMB).replace('#include <project_vertex>','#include <project_vertex>\nvec4 vil=modelMatrix*vec4(transformed,1.);vTal=vil.y-domb(vil.xz);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTal;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.52,.2)*.62*exp(-max(vTal,0.)*.24);')};}o.material=this.falAnyag})}
    const sin=anyag(0xb9c4dd,{metalness:.7,roughness:.35});for(const e of[-.78,.78]){const p=[];for(let i=0;i<120;i++){const a=i/120*2*PI;p.push(new T.Vector3(SIN.x+Math.cos(a)*(SIN.a+e),.24,SIN.z+Math.sin(a)*(SIN.b+e)))}const g=new T.TubeGeometry(new T.CatmullRomCurve3(p,true),240,.08,5,true);sc.add(new T.Mesh(g,sin))}
    // a tér fölött: füzérek a fától a házakig és a lámpák között
    const F=[];const huz=(a,b,db,be)=>F.push([a,b,db,be]);
    huz({x:-14.8,y:5.9,z:-5.9},{x:-7.4,y:5.9,z:-10.2},10,.9);huz({x:14.8,y:5.9,z:-5.9},{x:7.4,y:5.9,z:-10.2},10,.9);huz({x:-17.4,y:5.9,z:4.2},{x:-14.8,y:5.9,z:-5.9},11,1);huz({x:17.4,y:5.9,z:4.2},{x:14.8,y:5.9,z:-5.9},11,1);
    const pontok=F.flatMap(f=>fuzer(...f)),drot=[];for(const[a,b,,be]of F)for(let i=0;i<16;i++)for(const u of[i/16,(i+1)/16])drot.push(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u-Math.sin(u*PI)*be+.14,a.z+(b.z-a.z)*u);egok(sc,pontok,.2);const dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(drot,3));sc.add(new T.LineSegments(dg,new T.LineBasicMaterial({color:0x1b2350})));
    udvar.push(...pontok.map(o=>({...o,s:1.9})),{x:0,y:13.7,z:FAHELY.z+1,c:0xffd060,s:11},{x:0,y:5,z:FAHELY.z+5.5,c:0xff9a40,s:15});this.kor=fenykorok(sc,udvar);this.fust=fustok(sc,kemenyek.filter((_,i)=>i<6||i%3===0));
    fenyek.push({x:0,z:FAHELY.z+3,r:17,c:'255,170,80',a:.95});for(const o of pontok)fenyek.push({x:o.x,z:o.z,r:1.9,c:new T.Color(o.c).getStyle().slice(4,-1),a:.16});
    this.talaj(sc,fenyek);
    this.fa=nagyFa();this.fa.position.set(FAHELY.x,0,FAHELY.z);sc.add(this.fa);hegyek(sc,420,24,.62)}

  // A letöltött modellekből rakott díszlet: ajándékhalom, hóemberek, hosszabb vonat, mézeskalács házak és táncosok, lámpások, cukorbotok, koszorúk, hógolyók, harang.
  // Előbb minden elkészül, és csak a végén, egy lépésben cserél, ezért hiba esetén a régi kép érintetlen marad. Az álló díszek három rajzolás (közeli, távoli, izzó), a táncosok egy tömb.
  async diszlet(){const{modellek,olvaszt}=await import('./modellek.js'),{geo,ma,izzo}=await modellek(MODELLNEVEK),sc=this.sc,E=new T.Euler(),Q=new T.Quaternion(),S=new T.Vector3(),M=new T.Matrix4(),P=new T.Vector3();
    const kozel=[],tavol=[],elol=[],izzok=[],udvar=[],foltok=[],mag=n=>geo[n].h.boundingBox;
    // egy modell a helyén: a talpa az y magasságra (alapból a hóra) kerül; M0: ha egy épülethez képest adjuk meg a helyét
    const hely=(n,x,z,s=1,ry=0,y=domb(x,z),M0)=>{const e={n,M:new T.Matrix4().compose(new T.Vector3(x,y-mag(n).min.y*s,z),new T.Quaternion().setFromEuler(E.set(0,ry,0)),new T.Vector3(s,s,s))};if(M0)e.M.premultiply(M0);return e};
    const tomb=(l,a=ma,resz='h',arny=true)=>{const o=new T.Mesh(olvaszt(l.map(e=>({g:geo[e.n][resz],M:e.M}))),a);o.castShadow=o.receiveShadow=arny;o.frustumCulled=false;return o};
    const lampas=(hova,x,z,s)=>{const e=hely('lantern_decorated',x,z,s);hova.push(e);izzok.push(e);udvar.push({x,y:domb(x,z)+3.33*s,z,c:0xffb54a,s:4.4*s});foltok.push({x,z,r:5.2*s,c:'255,190,100',a:.7})};
    // ajándékhalom a fa alatt, a régiek helyén; a lapos dobozok tetejére még egy kisebb kerül
    const AJM=[['present_A_red',2.3],['present_C_green',1.9],['present_B_blue',2.3],['present_E_yellow',1.3],['present_D_white',1.5],['present_F_red',.95],['present_B_green',2.3],['present_A_yellow',2.3]],FENT=[['present_sphere_A_blue',1.5],['present_A_white',1.4],['present_sphere_B_red',1.15]];
    this.ajHely.forEach(([x,z,ry,w],i)=>{if(i%2)return;const[n,s0]=AJM[i%8],s=s0*(.8+w*.17);kozel.push(hely(n,x,z,s,ry));if(mag(n).max.y<.5){const[n2,s2]=FENT[(i>>1)%3];kozel.push(hely(n2,x,z,s2,ry+.7,mag(n).max.y*s))}});
    for(const s of[-1,1]){
      // a fa két oldalán és a hóemberek mellett cukorbot, a hógolyózók mellett hógolyókupac, a tér szélén mézeskalács ház és lámpás
      
      
      // koszorú a bódék ponyváján
      const B=new T.Matrix4().compose(P.set(s*10.6,-.05,-14.2),Q.setFromEuler(E.set(0,-s*.42,0)),S.set(1,1,1));kozel.push(hely('wreath',0,1.95,.95,0,4-.62,B));
      // elöl kapu két nagy cukorbotból, a tövükben ajándék: a menü alatt nem látszik, mert a játékosok elé lógna
      elol.push(hely('candycane_small',s*7.3,7.4,6,s>0?PI:0,-.2),hely('present_A_red',s*5.7,8,1.9,s*.4),hely('present_C_green',s*8.3,6.6,1.5,-s*.5))}
    // a dombtetőn, a fenyők között: óriás hóemberek, mézeskalács házak, cukorbotok és lámpások, ahol épp van hely
    const TAV=[['lantern_decorated',3],['gingerbread_house_decorated',5.5],['candycane_small',15],['lantern_decorated',3],['gingerbread_house_decorated',5]],fog=[...this.foglalt];let db=0;
    for(const r of[76,84,92])for(let i=0;i<14&&db<4;i++){const a=PI*(.25+.5*((i*5)%14+.5)/14),x=Math.cos(a)*r*1.12,z=-21-Math.sin(a)*r;if(fog.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+(o.uj?12:1.5)))continue;fog.push({x,z,r:0,uj:1});
      const[n,s]=TAV[db++%TAV.length],ry=(x>0?-1:1)*Math.min(.9,Math.abs(x)/52),y=domb(x,z)-.3;if(n[0]==='l')lampas(tavol,x,z,s);else tavol.push(hely(n,x,z,s,ry,y));if(n[0]==='g')udvar.push({x,y:y+1.2*s,z:z+.9*s,c:0xff9a3c,s:2*s})}
    const allo=tomb(kozel),messze=tomb(tavol,ma,'h',false),fenylo=tomb(izzok,izzo,'g',false),kapu=tomb(elol);
    // hóemberek: finoman ringanak
    const hok=[[-20.2,6.2,.5,'snowman_B',1.5],[20.2,6,-.5,'snowman_A',1.75]].map(([x,z,r,n,s])=>{const o=new T.Mesh(geo[n].h,ma);o.position.set(x,0,z);o.rotation.y=r;o.scale.setScalar(s);o.userData.s=s;o.castShadow=true;return o});
    // táncoló mézeskalács emberkék a bódék előtt (a modell fekszik: felállítjuk, a talpa kerül a földre)
    const mg=geo.gingerbread_man.h.clone().rotateX(PI/2);mg.translate(0,mag('gingerbread_man').max.z,0);const TANC=[];for(const s of[-1,1])for(const k of[-s])TANC.push(new T.Vector3(k*1.3,0,2.6).applyMatrix4(M.compose(P.set(s*10.6,0,-14.2),Q.setFromEuler(E.set(0,-s*.42,0)),S.set(1,1,1))));
    const tanc=new T.InstancedMesh(mg,ma,TANC.length);tanc.castShadow=true;tanc.frustumCulled=false;
    // harang a templomtorony világító ablaka előtt: a füle körül leng
    const hg=geo.bell_decorated.h.clone();hg.translate(0,-.58,0);const harang=new T.Mesh(hg,ma);harang.position.set(0,11.95,-29.94);harang.scale.setScalar(1.25);
    // vonat: mozdony és öt kocsi; a kocsik hossza a modellből jön
    const K=4.4;let hatra=0,elozo=0;const vonat=['train_locomotive','train_tender_empty','train_tender_presents_A','train_tender_empty'].map((n,i)=>{const G=new T.Group(),b=mag(n),l=(b.max.z-b.min.z)*K;
      for(const[g,a]of[[geo[n].h,ma],[geo[n].g,izzo]])if(g){const o=new T.Mesh(g,a);o.scale.setScalar(K);o.position.z=-(b.max.z+b.min.z)/2*K;o.castShadow=a===ma;G.add(o)}if(i)hatra+=elozo/2+l/2+.2;elozo=l;G.userData={ker:[],hatra,fel:Math.min(1.2,l*.3)};return G});
    const uj=[allo,messze,fenylo,kapu,...hok,tanc,harang,...vonat],elo=new T.Group();
    // az új anyagok előre lefordulnak, hogy a csere pillanatában ne akadjon meg a kép
    try{elo.add(...uj);await R?.compileAsync(elo,this.cam,sc)}catch(e){}
    // --- a csere: innentől csak áthelyezés
    const regi=[this.regiAj,...this.hoemberek,...this.vonat];[['egér',1],['koala',3]].forEach(([f,i])=>{vonat[i].add(this.f[f]);this.f[f].position.set(0,1,0)});sc.remove(...regi);for(const o of regi)o.traverse(c=>c.geometry?.dispose());
    sc.add(...uj);this.vonat=vonat;this.vonatY=.32;this.kemeny.set(0,.649*K+.3,(.158-.0465)*K);this.hoemberek=[...hok,kapu];for(const o of this.hoemberek)o.visible=!this.menu;this.kor2=fenykorok(sc,udvar);this.fenyFest(foltok);
    this.mozgo=t=>{hok.forEach((o,i)=>{o.rotation.z=Math.sin(t*1.7+i*2)*.07;o.scale.y=o.userData.s*(1+Math.sin(t*3.4+i)*.025)});
      TANC.forEach((p,i)=>{const u=t*4.2+i*1.9;tanc.setMatrixAt(i,M.compose(P.set(p.x,Math.abs(Math.sin(u))*.6,p.z),Q.setFromEuler(E.set(0,Math.sin(t*1.3+i)*.45,Math.sin(u)*.2)),S.setScalar(3.4)))});tanc.instanceMatrix.needsUpdate=true;harang.rotation.z=Math.sin(t*2.3)*.55};this.mozgo(this.t)}

  // A hó: domborzat, rá festett utak, lábnyomok és a lámpák fényfoltjai; a tó tükröződő fényei is festettek
  talaj(sc,fenyek){const X0=-64,Z0=-84,SZ=128,N=2048,px=x=>(x-X0)/SZ*N,pz=z=>(z-Z0)/SZ*N,E=N/SZ;
    const szin=vaszon(N,N,g=>{g.fillStyle='#cddaff';g.fillRect(0,0,N,N);for(let i=0;i<320;i++){const x=vel(80,N-80),y=vel(80,N-80),r=vel(20,75),a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,i%2?'#ffffff99':'#b4c6f488');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)}
      // letaposott tér és utak
      g.filter='blur(7px)';g.fillStyle='#c3c9e6';g.beginPath();g.ellipse(px(0),pz(-19.5),16*E,9.2*E,0,0,7);g.fill();g.strokeStyle='#c3c9e6';g.lineCap='round';g.lineWidth=4*E;for(const l of[[[-19,-10],[-14,-16],[0,-12]],[[19,-10],[14,-16],[0,-12]],[[-17,8],[-19,-2],[-17,-12]],[[17,8],[19,-2],[17,-12]],[[-20,9],[0,9.5],[20,9]]]){g.beginPath();g.moveTo(px(l[0][0]),pz(l[0][1]));g.quadraticCurveTo(px(l[1][0]),pz(l[1][1]),px(l[2][0]),pz(l[2][1]));g.stroke()}
      g.lineWidth=2.9*E;g.strokeStyle='#a9acc6';g.beginPath();g.ellipse(px(SIN.x),pz(SIN.z),SIN.a*E,SIN.b*E,0,0,7);g.stroke();g.filter='none';
      g.fillStyle='#8f9ccb';for(let n=0;n<26;n++){let x=px(vel(-22,22)),y=pz(vel(-14,12)),a=vel(0,6.3);for(let i=0;i<14;i++){a+=Math.sin(i+n)*.22;x+=Math.cos(a)*13;y+=Math.sin(a)*13;g.beginPath();g.ellipse(x-Math.sin(a)*(i%2?5:-5),y+Math.cos(a)*(i%2?5:-5),4.4,3,a,0,7);g.fill()}}});
    const folt=(g,l)=>{g.globalCompositeOperation='lighter';for(const f of l){const x=px(f.x)/2,y=pz(f.z)/2,r=f.r*E/2,a=g.createRadialGradient(x,y,0,x,y,r);for(let i=0;i<=6;i++)a.addColorStop(i/6,`rgba(${f.c},${(f.a*(1-i/6)**2).toFixed(3)})`);g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)}};
    const feny=vaszon(1024,1024,g=>{g.fillStyle='#000';g.fillRect(0,0,1024,1024);folt(g,fenyek)});this.fenyFest=l=>{folt(feny.image.getContext('2d'),l);feny.needsUpdate=true};/* a később érkező lámpások fényfoltjai */
    const g=new T.PlaneGeometry(280,220,140,110).rotateX(-PI/2).translate(0,0,-50),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=domb(x,z);p.setY(i,d+(d>.2?Math.min(1,d*.3)*.5*Math.sin(x*.31+z*.17):0)-.02);uv.setXY(i,(x-X0)/SZ,1-(z-Z0)/SZ)}g.computeVertexNormals();
    const f=new T.Mesh(g,new T.MeshStandardMaterial({map:szin,emissive:0xffffff,emissiveMap:feny,emissiveIntensity:.95,roughness:.95}));f.receiveShadow=true;sc.add(f);
    // jég: a fa és a lámpák elnyúló, színes tükröződése, korcsolyanyomok
    const jeg=vaszon(1024,512,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#5d8fd6');a.addColorStop(1,'#2f5fae');g.fillStyle=a;g.fillRect(0,0,w,h);g.strokeStyle='#e4f1ff';for(let i=0;i<46;i++){g.globalAlpha=vel(.15,.45);g.lineWidth=vel(1,2.4);g.beginPath();g.ellipse(vel(150,w-150),vel(90,h-90),vel(40,300),vel(20,110),vel(-.3,.3),vel(0,6),vel(1,3)+5);g.stroke()}});
    const fj=vaszon(1024,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';g.filter='blur(12px)';const cs=(x,sz,m2,c,a)=>{const q=g.createLinearGradient(0,0,0,h*m2);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-sz/2,0,sz,h*m2)};cs(w*.5,300,1,'255,165,75',.75);cs(w*.5,110,1.1,'255,220,140',.9);for(const[x,c,a,sz]of[[.24,'255,180,90',1,60],[.76,'255,180,90',1,60],[.33,'255,190,100',.9,44],[.67,'255,190,100',.9,44],[.29,'255,80,80',.7,24],[.4,'80,255,160',.7,26],[.6,'80,180,255',.8,26],[.71,'255,120,220',.7,24],[.18,'255,150,60',.8,50],[.82,'255,150,60',.8,50]])cs(w*x,sz,.95,c,a)});
    const jg=new T.CircleGeometry(1,64).rotateX(-PI/2).scale(TO.a+.3,1,TO.b+.3),j=new T.Mesh(jg,new T.MeshStandardMaterial({map:jeg,emissive:0xffffff,emissiveMap:fj,emissiveIntensity:1.15,roughness:.16,metalness:.1}));j.position.set(TO.x,.05,TO.z);j.receiveShadow=true;sc.add(j)}

  // Az élő szereplők: mind a tizenhat állatfigura, hóemberek, vonat, szán
  elet(sc){this.f={};this.hoemberek=[];const fig=(faj,x,z,ry=0,sk=1)=>{const i=FAJNEVEK.indexOf(faj),sz=SZINEK[(i*4+(i>14?1:0))%15],G=figura(faj,sz),u=G.userData;egyben(G,[u.test,u.fej,...u.kar,...u.lab,...u.szem,...(u.farok?[u.farok]:[])],faj+sz);G.position.set(x,0,z);G.rotation.y=ry;G.scale.setScalar(sk);u.ido=i*1.7;sc.add(G);return this.f[faj]=G};
    fig('róka',-13.6,8.2,.42,1.12);fig('nyuszi',-9.9,9.3,.22,1.12);fig('medve',9.9,9.3,-.22,1.12);fig('panda',13.7,8.1,-.42,1.12);
    fig('cica',-16.6,-1,1.45);fig('kutya',16.6,-1,-1.45);for(const f of['béka','jegesmedve','oroszlán','unikornis','pingvin'])fig(f,0,0);for(const f of['bagoly','rénszarvas','tigris'])fig(f,0,0,0,.95);
    // korcsolyák
    for(const f of['béka','jegesmedve','oroszlán','unikornis','pingvin'])for(const l of this.f[f].userData.lab){m(doboz,anyag(0xdfe8f5,{metalness:.7,roughness:.3}),0,-.37,.14,.08,.12,.95,l)}
    // csomag, lámpás a sétálók kezében
    const cs=new T.Group();ajandek(cs,0,0,0,.95,.8,0x2f6fd0,0xffc83d);egyben(cs);cs.position.set(0,.95,.95);this.f['bagoly'].userData.test.add(cs);const cs2=new T.Group();ajandek(cs2,0,0,0,.9,1,0xd8344a,0xfff4e2);egyben(cs2);cs2.position.set(0,.95,.95);this.f['rénszarvas'].userData.test.add(cs2);
    for(const[x,z,s,r]of[[-20.2,6.2,1.02,.5],[20.2,6,.95,-.5]]){const h=hoember(s);h.position.set(x,0,z);h.rotation.y=r;egyben(h);sc.add(h);this.hoemberek.push(h)}
    this.golyo=[0,1].map(i=>{const g=m(gomb,HO,0,-9,0,.36,.36,.36,sc);return{g,i,t:i?-1.7:0,ki:this.f[i?'kutya':'cica'],kit:this.f[i?'cica':'kutya'],talalt:9}});
    this.vonat=[0,1,2,3].map(i=>{const G=kocsi(i);G.userData.hatra=i?4.6+(i-1)*4.1:0;sc.add(G);return G});this.vonatY=.2;this.kemeny=new T.Vector3(0,3.9,1.5);/* hatra: a mozdony mögött ennyivel; vonatY: a kerék talpa; kemeny: innen száll a füst */[['egér',1],['koala',3]].forEach(([f,i])=>{const G=fig(f,0,0,0,.82);G.position.set(0,.98,0);G.userData.lab.forEach(l=>l.visible=false);this.vonat[i].add(G)});
    const S=this.szan=new T.Group();this.szanT=szan();this.szanT.position.z=-4.4;S.add(this.szanT);this.szarvasok=[[0,5.6],[-.95,2.4],[.95,2.4]].map(([x,z])=>{const G=renszarvas();G.position.set(x,0,z);S.add(G);return G});const gy=new T.Group();for(const s of[-1,1])m(heng,0xffcf5a,s*.55,1.5,1,.035,9,.035,gy).rotation.x=PI/2;egyben(gy);S.add(gy);S.traverse(o=>{o.castShadow=false});S.scale.setScalar(.92);sc.add(S);this.porT=0;this.fustT=0;this.p1=new T.Vector3();this.p2=new T.Vector3()}

  lep(G,t,seb=1){const u=G.userData;u.lab.forEach((l,i)=>{const s=t*seb+(i?PI:0);l.position.z=.05+Math.sin(s)*.34;l.position.y=.35+Math.max(0,Math.cos(s))*.22});u.test.position.y=Math.abs(Math.sin(t*seb))*.09;u.test.rotation.z=Math.sin(t*seb)*.05}
  frissit(dt){dt=Math.min(.05,dt);this.t+=dt;const t=this.t,f=this.f,c=this.cam,KAR=(G,a,b)=>{G.userData.kar[0].rotation.set(...a);G.userData.kar[1].rotation.set(...b)};
    if(!this.menu)this.allatok(dt,t,f,KAR);this.jarmuvek(dt,t,f);
    // lassan ringó kamera; az első másodpercekben közelebb úszik
    if(!this.menu){const be=Math.min(1,t/7),k=1-(1-be)**3;c.position.set(Math.sin(t*.11)*6*k,13+Math.sin(t*.17)*.9,46-8*k);c.lookAt(this.p1.set(Math.sin(t*.11)*1.6*k,7.1,-13))}
    this.mozgo?.(t);this.kor2?.(t);this.fa.userData.frissit(t);this.lamp(t);this.kor(t);this.fust(t,innerHeight);this.ho(t,this.hoK);this.ho2(t+40,this.hoK2);this.r.frissit(dt);this.egi?.(t,innerHeight,this.menu);this.eg.frissit(t,this.menu?this.szincam:c)}
  allatok(dt,t,f,KAR){
    // elöl: integetnek, néha ugranak
    [['róka',0],['nyuszi',1.4],['medve',2.6],['panda',4]].forEach(([n,e])=>{const G=f[n],p=(t+e)%7;mozgat(G,dt,p<4.6?'integet':p<6?'orom':'all')});
    // tó: négyen köröznek, az unikornis középen forog
    [['béka',0,.85,.66,.62],['jegesmedve',1.7,.82,.6,.62],['oroszlán',3.3,.86,.66,.62],['pingvin',4.8,.8,.62,.62]].forEach(([n,e,a,b,s])=>{const G=f[n],w=t*s+e,u=G.userData;mozgat(G,dt,'all');G.position.set(TO.x+Math.cos(w)*TO.a*a,.42,TO.z-.9+Math.sin(w)*TO.b*b);G.rotation.set(0,Math.atan2(-Math.sin(w)*TO.a*a,Math.cos(w)*TO.b*b),0);const r=Math.sin(t*3.1+e*2);u.test.rotation.z=.12+r*.13;u.test.rotation.x=.16;u.test.position.y=0;KAR(G,[r*.7,0,-1.05],[-r*.7,0,1.05]);u.lab.forEach((l,i)=>{const q=(i?1:-1)*r;l.position.z=.05-Math.max(0,-q)*.6;l.position.y=.35+Math.max(0,-q)*.28;l.rotation.x=Math.max(0,-q)*.6})});
    {const G=f['unikornis'],u=G.userData,p=t%9,forog=p<5;mozgat(G,dt,'all');G.position.set(TO.x+Math.sin(t*.35)*2.6,.42,TO.z-.4+Math.cos(t*.5)*1);u.porog=(u.porog||0)+dt*(forog?9*Math.sin(Math.min(1,p/5)*PI):0);G.rotation.y=u.porog+Math.sin(t*.4)*.5;const k=forog?2.75:1.2+Math.sin(t*3)*.2;KAR(G,[0,0,-k],[0,0,k]);u.lab[1].position.y=forog?.72:.35;u.lab[1].position.z=forog?-.25:.05}
    // hógolyózók a tó két partján
    for(const o of this.golyo){o.t+=dt;o.talalt+=dt;const ki=o.ki,u=ki.userData,H=this.golyo[1-o.i];mozgat(ki,dt,H.talalt<.8?'szomoru':H.talalt<2?'orom':'all');if(o.t>3.4){o.t-=3.4;o.volt=0}const p=o.t;if(p>=0&&p<.55&&H.talalt>1)u.kar[1].rotation.set(p<.4?-2.4*p/.4:-2.4+(p-.4)*22,0,.4);
      if(p>.45&&p<1.9){const v=(p-.45)/1.45,a=ki.position,b=o.kit.position;o.g.position.set(a.x+(b.x-a.x)*v,2.2+Math.sin(v*PI)*4.6,a.z+(b.z-a.z)*v+.6)}else{if(p>=1.9&&!o.volt){o.volt=1;o.talalt=0;this.r.szor(o.g.position,22,{ero:4,fel:4,m:.24})}o.g.position.y=-9}}
    // sétálók a fa körül
    [['bagoly',0],['rénszarvas',2.1],['tigris',4.2]].forEach(([n,e],i)=>{const G=f[n],s=1,w=s*t*.13+e;/* egy irányba sétálnak, így nem mennek át egymáson */mozgat(G,dt,n==='tigris'?'integet':'all');G.position.set(FAHELY.x+Math.cos(w)*8.3,0,FAHELY.z+Math.sin(w)*7.4);G.rotation.y=Math.atan2(-s*Math.sin(w)*8.3,s*Math.cos(w)*7.4);this.lep(G,t+e,6.5);if(n!=='tigris')KAR(G,[-1.25,0,.12],[-1.25,0,-.12])});
  }
  jarmuvek(dt,t,f){
    // vonat
    const ut=t*4.8+16;this.vonat.forEach((G,i)=>{const u=G.userData,s=ut-u.hatra,h=u.fel||1.2;vagany(s-h,this.p1);vagany(s+h,this.p2);G.position.set((this.p1.x+this.p2.x)/2,this.vonatY+Math.sin(t*9+i)*.02,(this.p1.z+this.p2.z)/2);G.rotation.y=Math.atan2(this.p2.x-this.p1.x,this.p2.z-this.p1.z);for(const w of u.ker)w.rotation.x=ut/.29});mozgat(f['egér'],dt,'integet');mozgat(f['koala'],dt,'integet');
    if((this.fustT+=dt)>.22){this.fustT=0;V.copy(this.kemeny).applyMatrix4(this.vonat[0].matrixWorld);this.r.szor(V,2,{szin:0xd5dcf5,ero:.6,fel:2.4,m:.42,elet:1.5,lap:0,szorodas:.15})}
    // a szán a fa körül kering, elöl alacsonyabban
    const w=t*.24+2.4,hely=(w,ki)=>ki.set(Math.cos(w)*24,15.9+Math.sin(w)*-.45+Math.sin(w*3)*.3,-18+Math.sin(w)*9);hely(w,this.szan.position);hely(w+.05,this.p1);this.szan.lookAt(this.p1);this.szan.rotateZ(-.12);this.szarvasok.forEach((G,i)=>{G.position.y=Math.sin(t*5+i*1.3)*.22;G.userData.lab.forEach((l,j)=>{l.rotation.x=Math.sin(t*9+i+(j%3?PI:0))*.75})});this.szanT.userData.kar.rotation.z=-.35+Math.sin(t*7)*.3;
    if(!this.menu&&(this.porT+=dt)>.06){this.porT=0;V.set(0,.3,-6.5).applyMatrix4(this.szan.matrixWorld);this.r.szor(V,2,{szin:[0xffe28a,0xffffff,0xffc83d],ero:.7,fel:.3,m:.17,elet:1.7,lap:1,szorodas:.7})}
  }
  // A játékválasztó alatt a játékosok a tó jegén állnak; a falu saját állatai ilyenkor nem látszanak, hogy ne keveredjenek velük
  mozgok(sz){return[sz.r.g,sz.lepcso,sz.szegely,...sz.hok.map(h=>h.G),...[...sz.f.values()].flatMap(o=>[o.G,o.talp]),...sz.golyok.map(g=>g.g),...sz.lebegok.map(l=>l.g)]}
  menube(sz){sz.nezet={...MENU};if(this.menu)return;if(!this.regi)sz.cam.position.copy(this.cam.position);this.menu=true;this.regi=sz.sc;for(const o of this.mozgok(sz))this.sc.add(o);sz.sc=this.sc;this.szincam=sz.cam;
    for(const[n,G]of Object.entries(this.f))if(n!=='egér'&&n!=='koala')G.visible=false;for(const g of this.golyo)g.g.visible=false;for(const h of this.hoemberek)h.visible=false;this.szan.visible=false;/* a cím és a tábla fölött csak kilógna a képből */this.hokHely=sz.hok.map(h=>h.G.position.clone());sz.hok.forEach((h,i)=>h.G.position.set(...HOK[i]));this.fa.scale.setScalar(MENUFA)}
  menubol(sz){if(!this.menu)return;this.menu=false;for(const o of this.mozgok(sz))this.regi.add(o);sz.sc=this.regi;sz.hok.forEach((h,i)=>h.G.position.copy(this.hokHely[i]))}
}
