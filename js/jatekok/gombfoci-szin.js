// A gombfoci látványa: a téli falu előtti tavon álló nagy zöld posztós asztal, fakeret, két háló, fényes gombok a
// játékosok arcával, a labda egy kis fehér gomb. Célzáskor nyíl mutatja a lövést, a kész gomb alatt fénykarika ég.
import * as T from '../../vendor/three.module.js';import {Szin as Alap} from './hatproba-szin.js';import {anyag,m} from '../allatok.js';import {KONF} from '../vilag.js';import {W,H,RG,RL,KAPU} from './gombfoci-logika.js';
const V=new T.Vector3();
export const CSAPAT=[{nev:'Pirosak',hex:'#e8384f',c:0xe8384f},{nev:'Kékek',hex:'#2f7fff',c:0x2f7fff}];
const vaszon=(w,h,rajz)=>{const c=document.createElement('canvas');c.width=w;c.height=h;rajz(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};

export class Szin extends Alap{
  constructor(){super();const sc=this.sc,asztal=this.asztal=new T.Group();sc.add(asztal);this.g=new Map();this.kepek=new Map();
    // posztó a vonalakkal
    const poszto=this.poszto=vaszon(1600,890,(g,w,h)=>{for(let i=0;i<10;i++){g.fillStyle=i%2?'#2c9a52':'#258a49';g.fillRect(i*w/10,0,w/10+1,h)}
      for(let i=0;i<9000;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}
      const x=v=>(v+W)/(2*W)*w,y=v=>(v+H)/(2*H)*h;g.strokeStyle='#f4fff4';g.lineWidth=7;g.strokeRect(x(-W)+8,y(-H)+8,w-16,h-16);g.beginPath();g.moveTo(x(0),8);g.lineTo(x(0),h-8);g.stroke();g.beginPath();g.arc(x(0),y(0),h*.16,0,7);g.stroke();g.fillStyle='#f4fff4';g.beginPath();g.arc(x(0),y(0),11,0,7);g.fill();
      for(const s of[-1,1]){g.strokeRect(s<0?8:w-8-w*.13,y(-4.6),w*.13,y(4.6)-y(-4.6));g.beginPath();g.arc(x(s*(W-5.2)),y(0),8,0,7);g.fill()}});
    const lap=this.lap=new T.Mesh(new T.PlaneGeometry(2*W,2*H),new T.MeshStandardMaterial({map:poszto,roughness:.95}));lap.rotation.x=-Math.PI/2;lap.position.y=.03;lap.receiveShadow=true;asztal.add(lap);
    const alja=m(new T.BoxGeometry(1,1,1),anyag(0x1d6b39),0,-.28,0,2*W+4.6,.6,2*H+.2,asztal);alja.receiveShadow=true;
    const fa=anyag(0x9a5b2e,{roughness:.45}),B=new T.BoxGeometry(1,1,1),lec=(x,z,w,d)=>{const o=m(B,fa,x,.35,z,w,.9,d,asztal);o.castShadow=o.receiveShadow=true};
    for(const s of[-1,1]){lec(0,s*(H+.45),2*W+1.8,.9);const h=(H-KAPU)+.9;for(const t of[-1,1])lec(s*(W+.45),t*(KAPU+h/2),.9,h)}
    // kapuk: fehér kapufák és háló; a vándorló kapu együtt mozog
    const halo=vaszon(128,128,(g,w)=>{g.strokeStyle='#ffffffd0';g.lineWidth=3;for(let i=0;i<=w;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,w);g.moveTo(0,i);g.lineTo(w,i);g.stroke()}}),ha=new T.MeshBasicMaterial({map:halo,transparent:true,side:T.DoubleSide,depthWrite:false}),feher=anyag(0xffffff,{roughness:.3});
    this.kapu=[-1,1].map(s=>{const G=new T.Group();for(const t of[-1,1]){const o=m(new T.CylinderGeometry(.24,.24,1.9,12),feher,0,.95,t*KAPU,1,1,1,G);o.castShadow=true}const k=m(new T.CylinderGeometry(.16,.16,2*KAPU,10),feher,0,1.9,0,1,1,1,G);k.rotation.x=Math.PI/2;
      const hatso=m(new T.PlaneGeometry(2*KAPU,1.9),ha,s*1.7,.95,0,1,1,1,G);hatso.rotation.y=Math.PI/2;const teto=m(new T.PlaneGeometry(1.7,2*KAPU),ha,s*.85,1.9,0,1,1,1,G);teto.rotation.x=-Math.PI/2;for(const t of[-1,1])m(new T.PlaneGeometry(1.7,1.9),ha,s*.85,.95,t*KAPU,1,1,1,G);
      const sz=m(new T.PlaneGeometry(1.7,2*KAPU),new T.MeshBasicMaterial({color:CSAPAT[s<0?0:1].c,transparent:true,opacity:.75}),s*.9,.05,0,1,1,1,G);sz.rotation.x=-Math.PI/2;G.position.x=s*W;asztal.add(G);return G});
    // kapusok: ívelt tömb a csapat színében
    this.kapus=CSAPAT.map(c=>{const G=new T.Group(),a=anyag(c.c,{roughness:.3}),o=m(new T.CapsuleGeometry(.36,.6,6,16),a,0,.55,0,1,1,1,G);o.rotation.x=Math.PI/2;o.castShadow=true;m(new T.SphereGeometry(.3,14,10),anyag(0xffffff),0,1,0,1,1,1,G);asztal.add(G);return G});
    // labda: kis fehér gomb négy lyukkal
    const gombrajz=vaszon(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.strokeStyle='#f0a030';g.lineWidth=12;g.beginPath();g.arc(64,64,52,0,7);g.stroke();g.fillStyle='#3a2b20';for(const[x,y]of[[48,48],[80,48],[48,80],[80,80]]){g.beginPath();g.arc(x,y,9,0,7);g.fill()}});
    this.labda=[0,1].map(()=>{const o=new T.Group(),a=m(new T.CylinderGeometry(RL,RL*1.06,.42,28),anyag(0xfff6e0,{roughness:.25}),0,.24,0,1,1,1,o);a.castShadow=true;const f=m(new T.CircleGeometry(RL*.94,28),new T.MeshBasicMaterial({map:gombrajz,toneMapped:false}),0,.455,0,1,1,1,o);f.rotation.x=-Math.PI/2;const r=m(new T.RingGeometry(RL*1.3,RL*1.75,28),new T.MeshBasicMaterial({color:0xffe37a,transparent:true,opacity:.55,depthWrite:false}),0,.06,0,1,1,1,o);r.rotation.x=-Math.PI/2;asztal.add(o);return o});
    // hóember akadályok
    this.ember=[...Array(4)].map(()=>{const G=new T.Group(),ho=anyag(0xffffff,{roughness:.9});for(const[y,r]of[[.55,.8],[1.45,.55],[2.1,.36]]){const o=m(new T.SphereGeometry(r,20,14),ho,0,y,0,1,1,1,G);o.castShadow=true}const orr=m(new T.ConeGeometry(.1,.45,8),anyag(0xff8a1f),0,2.12,.48,1,1,1,G);orr.rotation.x=Math.PI/2;m(new T.CylinderGeometry(.27,.27,.34,14),anyag(0x20263c),0,2.55,0,1,1,1,G);G.visible=false;asztal.add(G);return G});
    this.nyilAlak=(()=>{const k=new T.Shape();k.moveTo(0,-.17);k.lineTo(.72,-.17);k.lineTo(.72,-.4);k.lineTo(1,0);k.lineTo(.72,.4);k.lineTo(.72,.17);k.lineTo(0,.17);const g=new T.ShapeGeometry(k);g.rotateX(-Math.PI/2);return g})();
    this.kamera()}
  palya(p){super.palya('');if(!this.asztal)return;/* az ős építése közben is meghívja */this.fed.visible=true;this.kamera()}
  kamera(){const c=this.cam,bal=this.oldalt?-.42:-.97,el=(bal+.97)/2;c.clearViewOffset();if(this.oldalt)c.setViewOffset(1000,1000/c.aspect,-el*500,0,1000,1000/c.aspect);const d=new T.Vector3(0,Math.sin(1.02),Math.cos(1.02)),ex=W+2.2,ey=H+1.1;c.updateProjectionMatrix();
    for(let t=30;t<190;t+=.6)for(const e of[-5,-4,-3.2,-2.4,-1.6,-.8,0,.8]){c.position.copy(d).multiplyScalar(t).add(V.set(0,0,e));c.lookAt(0,0,e);c.updateMatrixWorld();let jo=true;for(const[x,y,z]of[[-ex,0,ey],[ex,0,ey],[-ex,1.9,-ey],[ex,1.9,-ey]]){V.set(x,y,z).project(c);if(V.x<bal||V.x>.97||V.y>.7||V.y<-.93)jo=false}if(jo)return}}
  urit(){for(const o of this.g.values())this.asztal.remove(o);this.g.clear();super.urit()}
  // a gomb teteje: csapatszínű karima, benne a játékos képe
  teto(o){const kulcs=o.kep+o.cs;let t=this.kepek.get(kulcs);if(t)return t;const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    const alap=img=>{g.fillStyle=CSAPAT[o.cs].hex;g.fillRect(0,0,160,160);g.fillStyle='#fff';g.beginPath();g.arc(80,80,62,0,7);g.fill();if(img){g.save();g.beginPath();g.arc(80,80,58,0,7);g.clip();const s=Math.max(116/img.width,116/img.height);g.drawImage(img,80-img.width*s/2,80-img.height*s/2,img.width*s,img.height*s);g.restore()}t.needsUpdate=true};
    alap();const img=new Image();img.onload=()=>alap(img);img.src=o.kep;this.kepek.set(kulcs,t);return t}
  gombok(l){const kell=new Set(l.map(o=>o.id));for(const[id,G]of this.g){const o=l.find(q=>q.id===id);if(!kell.has(id)||o.kep+o.cs!==G.kulcs){this.asztal.remove(G);this.g.delete(id)}}
    for(const o of l)if(!this.g.has(o.id)){const G=new T.Group(),a=anyag(CSAPAT[o.cs].c,{roughness:.22,metalness:.15});
      const test=m(new T.CylinderGeometry(RG*.93,RG,.46,32),a,0,.27,0,1,1,1,G);test.castShadow=true;const per=m(new T.TorusGeometry(RG*.84,.09,10,32),a,0,.5,0,1,1,1,G);per.rotation.x=Math.PI/2;
      const teto=m(new T.CircleGeometry(RG*.8,32),new T.MeshBasicMaterial({map:this.teto(o),toneMapped:false}),0,.515,0,1,1,1,G);teto.rotation.x=-Math.PI/2;
      G.kesz=m(new T.RingGeometry(RG*1.12,RG*1.34,36),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}),0,.07,0,1,1,1,G);G.kesz.rotation.x=-Math.PI/2;
      G.nyil=new T.Mesh(this.nyilAlak,new T.MeshBasicMaterial({color:0xfff07a,transparent:true,opacity:.95,depthTest:false}));G.nyil.renderOrder=5;G.nyil.visible=false;G.add(G.nyil);G.kulcs=o.kep+o.cs;G.gep=o.gep;this.asztal.add(G);this.g.set(o.id,G)}}
  puff(x,y,db=14,o={}){this.r.szor(V.set(x,.6,y),db,{ero:3,fel:5,m:.2,elet:.7,szorodas:.5,...o})}
  golUnnep(cs){const s=cs?-1:1;this.r.szor(V.set(s*W,1.6,this.gy||0),70,{szin:[CSAPAT[cs].c,0xffffff,0xffd860],ero:8,fel:10,m:.34,elet:1.8,lap:1,szorodas:1.4});for(let i=0;i<4;i++)this.r.szor(V.set((Math.random()-.5)*24,7,(Math.random()-.5)*12),20,{szin:KONF,ero:5,fel:4,m:.22,elet:2.2,lap:1,szorodas:2})}
  // a logika y tengelye a képernyőn felfelé mutat: a térben ez a -z
  rajzol(b,dt){this.gy=-b.gy;
    for(const p of b.k){const G=this.g.get(p.id);if(!G)continue;G.position.set(p.x,0,-p.y);const k=G.kesz;k.visible=p.tolt<=0&&!G.gep;if(k.visible)k.scale.setScalar(1+Math.sin(this.t*5)*.04);
      const c=p.cel;G.nyil.visible=!!c&&p.tolt<=0;if(G.nyil.visible){const h=Math.min(1,Math.hypot(c.x,c.y)),a=Math.atan2(c.y,c.x),L=1.2+h*4.6;G.nyil.position.set(Math.cos(a)*RG,.75,-Math.sin(a)*RG);G.nyil.rotation.y=a;G.nyil.scale.set(L,1,.8+h*.5);G.nyil.material.color.setHSL(.15-.15*h,1,.55)}}
    this.labda.forEach((o,i)=>{const l=b.lab[i];o.visible=!!l;if(l){o.position.set(l.x,0,-l.y);o.rotation.y+=Math.hypot(l.vx,l.vy)*dt*.7;o.children[2].material.color.set(b.arany?0xffb400:0xffe37a);o.children[2].scale.setScalar(b.arany?1.25+Math.sin(this.t*8)*.2:1)}});
    b.kapus.forEach((g,i)=>this.kapus[i].position.set(g.x,0,-g.y));this.kapu.forEach(G=>G.position.z=-b.gy);
    this.ember.forEach((G,i)=>{const o=b.akadaly[i];G.visible=!!o;if(o){if(o.u>0)o.u-=dt;G.position.set(o.x,0,-o.y);G.rotation.z=o.u>0?Math.sin(this.t*40)*.2:0}})}
  fejhely(id,v){const G=this.g.get(id);return G?v.set(G.position.x,1.35,G.position.z):null}
  frissit(dt,b){super.frissit(dt);if(b)this.rajzol(b,dt)}
}
