// A Karácsonyi Szókereső helyszíne: havas pálya mezőkkel, feldíszített kisautókkal. Egyszer épül fel, utána újrahasználjuk.
import * as T from '../../vendor/three.module.js';import {eg,hoeses,fenyok,haz,hegyek,nagyFa,Reszek,KONF,vel,disz,fenykorok,fuzer,egok} from '../vilag.js';import {auto,mozgat,anyag,m,hoember,figura} from '../allatok.js';import {mezoLepes} from './szokereso-logika.js';
const HOSSZ=44,BAL=-22,SAV=3.3,MELY=15,MERET=.84;// MELY: ennél mélyebb nem lehet a pálya (mögötte lámpák, közönség), ötnél több autónál a sávok keskenyednek, hétnél-nyolcnál az autók is kisebbek
const gomb=new T.SphereGeometry(1,12,10),heng=new T.CylinderGeometry(1,1,1,14),kocka=new T.BoxGeometry(1,1,1);
const vaszon=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const cukor=()=>vaszon(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#d8344a';for(let i=-1;i<2;i++){g.beginPath();g.moveTo(i*64,64);g.lineTo(i*64+32,64);g.lineTo(i*64+96,0);g.lineTo(i*64+64,0);g.fill()}});
export class Palya{
  constructor(){const sc=this.sc=new T.Scene();this.eg=eg(sc,{kod:0xa3b4e6,kodE:.0042});const n=this.eg.nap.shadow.camera;n.left=-36;n.right=36;n.top=30;n.bottom=-26;n.far=170;this.ho=hoeses(sc,1100,46);this.r=new Reszek(sc,420);
    this.cam=new T.PerspectiveCamera(32,16/9,1,1400);this.t=0;this.pal=this.palM=15;this.autok=new Map();
    // talaj: a pálya körül sima, hátrafelé lankás
    const g=new T.PlaneGeometry(420,300,100,72);g.rotateX(-Math.PI/2);const p=g.attributes.position,mag=(x,z)=>{const u=Math.min(1,Math.max(0,(-z-9)/60));return u*u*15*(.6+.4*Math.sin(x*.05+1))+Math.min(1,Math.max(0,(-z-9)/8))*.7*Math.sin(x*.21)*Math.sin(z*.17)-.06};for(let i=0;i<p.count;i++)p.setY(i,mag(p.getX(i),p.getZ(i)));g.computeVertexNormals();const f=new T.Mesh(g,new T.MeshStandardMaterial({color:0xf1f6ff,roughness:.97}));f.receiveShadow=true;sc.add(f);
    // sávok: egy minta = egy mező, a pálya hossza a minta ismétlődése
    this.mezo=vaszon(128,128,c=>{c.fillStyle='#eaf3ff';c.fillRect(0,0,128,128);c.fillStyle='#ffffff';c.beginPath();c.roundRect(7,8,114,112,20);c.fill();c.strokeStyle='#a9c1ee';c.lineWidth=5;c.stroke();c.strokeStyle='#d7e4fb';c.lineWidth=4;for(const[x,y]of[[30,96],[58,84],[84,100]]){c.beginPath();c.moveTo(x,y);c.lineTo(x+20,y-14);c.stroke()}});
    const sg=new T.PlaneGeometry(HOSSZ,SAV-.35);sg.rotateX(-Math.PI/2);this.sav=[0,1,2,3,4,5,6,7].map(()=>{const q=new T.Mesh(sg,new T.MeshStandardMaterial({map:this.mezo,roughness:.55}));q.receiveShadow=true;q.position.y=.04;sc.add(q);return q});
    const ck=cukor();ck.repeat.set(22,1);this.perem=[0,1].map(()=>{const q=new T.Mesh(new T.BoxGeometry(HOSSZ+1.4,.55,.5),new T.MeshStandardMaterial({map:ck,roughness:.35,emissive:0xffffff,emissiveMap:ck,emissiveIntensity:.16}));q.castShadow=true;q.position.y=.26;sc.add(q);return q});
    const sk=vaszon(64,256,c=>{for(let i=0;i<2;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#fff':'#1a2550';c.fillRect(i*32,j*32,32,32)}});this.rajt=new T.Mesh(new T.PlaneGeometry(.8,1).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:sk,roughness:.6}));this.rajt.position.y=.06;sc.add(this.rajt);
    // környezet
    const fh=[];for(let i=0;i<900&&fh.length<92;i++){const z=vel(-78,-13),x=vel(-34+z*.55,34-z*.55);if(fh.some(q=>(q.x-x)**2+(q.z-z)**2<22)||(z>-23&&Math.abs(Math.abs(x)-17)<8))continue;fh.push({x,z,y:mag(x,z)-.15,s:vel(1,1.9),l:z>-36&&Math.random()<.55})}this.lamp=fenyok(sc,fh);hegyek(sc,400,24);
    const hz=[[-21,-16,0x9a4b3c,.35],[-12.5,-18,0x3f6f8a,.1],[13,-17.5,0xb98037,-.12],[27.5,-16,0x7c4a7c,-.4]];for(const[x,z,c,r]of hz){const h=haz(c,1.15);h.position.set(x,mag(x,z)-.1,z);h.rotation.y=r;sc.add(h)}
    this.fa=nagyFa();this.fa.position.set(20.5,mag(20.5,-17)-.1,-17);this.fa.scale.setScalar(.92);sc.add(this.fa);
    const fk=[],osz=[];for(let i=0;i<8;i++){const x=-28+i*8,z=-8.6;m(heng,0x2a3354,x,2.1,z,.1,4.2,.1,sc);m(gomb,new T.MeshBasicMaterial({color:0xffdf95,toneMapped:false}),x,4.35,z,.36,.36,.36,sc).castShadow=false;m(gomb,0xffffff,x,4.7,z,.34,.15,.34,sc);osz.push({x,y:4.2,z});fk.push({x,y:4.35,z,c:0xffb04a,s:6})}
    const eg2=[];osz.forEach((a,i)=>osz[i+1]&&eg2.push(...fuzer(a,osz[i+1],12,1.3)));egok(sc,eg2,.16);fk.push(...eg2.map(o=>({...o,s:1.4})));for(const q of fh)if(q.l)fk.push({x:q.x,y:q.y+5.05*q.s,z:q.z,c:0xffcf60,s:3.2*q.s});for(const[x,z]of hz)fk.push({x,y:2.6,z:z+3,c:0xff9a3c,s:10});this.kor=fenykorok(sc,fk);
    for(const[x,z,s]of[[-31,-5,1],[31.5,-6.5,1.1]]){const h=hoember(s);h.position.set(x,0,z);h.rotation.y=x<0?.6:-.6;sc.add(h)}
    this.szurk=[['pingvin','#d8344a',-7],['nyuszi','#2f8a45',-1],['jegesmedve','#2f6fd0',5]].map(([fa,sz,x])=>{const a=figura(fa,sz);a.position.set(x,mag(x,-10.4),-10.4);a.scale.setScalar(.85);sc.add(disz(a));return a});
    const cs=[0xd8344a,0x2f8a45,0x3da9ff,0xffc83d];this.diszek=[];for(let i=0;i<9;i++){const G=new T.Group(),s=vel(.8,1.25),c=anyag(cs[i%4],{roughness:.45}),a=anyag(cs[(i+3)%4],{roughness:.4});m(kocka,c,0,s/2,0,s,s,s,G);m(kocka,a,0,s/2,0,s*1.02,s*1.02,s*.2,G);m(kocka,a,0,s/2,0,s*.2,s*1.02,s*1.02,G);for(const e of[-1,1])m(gomb,a,e*s*.17,s*1.08,0,s*.2,s*.11,s*.13,G);G.position.x=-26+i*6.5+vel(-1,1);G.rotation.y=vel(0,1.5);sc.add(disz(G));this.diszek.push(G)}
    this.kiosztas(4)}
  kiosztas(n){this.n=n;const S=this.S=Math.min(SAV,MELY/n);this.kics=Math.min(1,S/2.4);this.sav.forEach((q,i)=>{q.visible=i<n;q.scale.z=(S-.35)/(SAV-.35);q.position.z=this.savZ(i)});const sz=n*S/2+.2;this.perem.forEach((q,i)=>q.position.z=i?sz:-sz);this.rajt.scale.z=n*S-.3;this.diszek.forEach((d,i)=>d.position.z=sz+1.5+(i%3)*.5)}
  savZ(i){return(i-(this.n-1)/2)*this.S}
  x(p){return BAL+(p+.5)*HOSSZ/this.palM}
  // Új játék: régi autók el, pálya elölről
  ujra(){for(const a of this.autok.values())this.sc.remove(a.G);this.autok.clear();this.pal=this.palM=15;this.unnep=null}
  autoBe(k,faj,szin,i,p=0){const r=this.autok.get(k);if(r)this.sc.remove(r.G);const G=auto(faj,szin),u=G.userData;G.scale.setScalar(MERET*this.kics);G.rotation.y=Math.PI/2;
    // karácsonyi dísz: égősor a két oldalon, koszorú elöl, tolatólámpa hátul
    const L=[0xff4a4a,0xffc83d,0x4affa0,0x4ab8ff,0xff7ae0];for(const o of[-1,1])for(let j=0;j<8;j++)m(gomb,egoAnyag(L[j%5]),o*1.24,1.1-.1*Math.sin(j*1.57),-1.75+j*.5,.1,.1,.1,u.k).castShadow=false;
    const ks=m(koszoru,anyag(0x2f8a45,{roughness:.9}),0,.82,2.16,1,1,1,u.k);for(let j=0;j<6;j++)m(gomb,egoAnyag(L[j%2]),Math.cos(j*1.047)*.33,.82+Math.sin(j*1.047)*.33,2.28,.065,.065,.065,u.k).castShadow=false;m(gomb,0xd8344a,0,.5,2.28,.17,.1,.08,u.k);ks.castShadow=false;
    const tl=[-1,1].map(o=>{const q=m(gomb,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),o*.45,.95,-2.06,.17,.17,.1,u.k);q.castShadow=false;q.visible=false;return q});
    const a={k,G,u,i,p,cel:p,var:[],tl,v:0,rug:0,t:Math.random()*5};this.autok.set(k,a);this.sc.add(G);this.sav[i].material.color.set(szin).lerp(new T.Color(0xffffff),.62);return a}
  atnevez(regi,uj){const a=this.autok.get(regi);if(!a)return null;this.autok.delete(regi);a.k=uj;this.autok.set(uj,a);return a}
  halad(k,p){const a=this.autok.get(k);if(a){a.cel=p;a.hatra=false}}
  tolat(k,p){const a=this.autok.get(k);if(a){a.cel=p;a.hatra=true;a.kezd=.25;a.hv=Math.max(1/1.15,(a.p-p)/1.4);/* sok pontnál is belefér a döntés idejébe */a.tl.forEach(q=>q.visible=true)}}
  fej(k,V){const a=this.autok.get(k);return a?V.set(a.G.position.x,3.85*this.kics+a.G.position.y,a.G.position.z):null}
  frissit(dt,ny=dt){this.t+=dt;const t=this.t;this.palM+=(this.pal-this.palM)*Math.min(1,dt*2.2);if(Math.abs(this.pal-this.palM)<.01)this.palM=this.pal;const lep=mezoLepes(this.pal);this.mezo.repeat.x=this.palM/lep;this.rajt.position.x=BAL+HOSSZ*lep/this.palM;
    const W=HOSSZ/this.palM;for(const a of this.autok.values()){const G=a.G,u=a.u,e=a.p;let d=a.cel-a.p;a.t+=dt;
      if(a.hatra){if(a.kezd>0)a.kezd-=dt;else a.p-=Math.min(-d,dt*a.hv);if(a.p<=a.cel+1e-4){a.p=a.cel;a.hatra=false;a.tl.forEach(q=>q.visible=false)}}
      else if(d>0){const s=Math.max(1.6,d*3.2);a.p=Math.min(a.cel,a.p+s*dt);if(e===a.elozo&&d>.5){a.rug=1;this.r.szor({x:G.position.x-1.6,y:.2,z:G.position.z},5,{ero:3,fel:3.4,m:.17,elet:.7})}}
      a.elozo=a.p;const x=this.x(a.p),dx=x-G.position.x;G.position.set(x,0,this.savZ(a.i));for(const w of u.ker)w.rotation.x+=Math.max(-.6,Math.min(.6,dx/(.52*MERET)));
      a.rug=Math.max(0,a.rug-dt*2.2);const h=Math.sin(a.rug*Math.PI),un=this.unnep?.has(a.k);G.position.y=h*.45+(un?Math.abs(Math.sin(t*5+a.i))*.7:0);u.k.rotation.x=a.hatra?.05*Math.sin(t*22):-h*.13;u.k.rotation.z=a.hatra?.035*Math.sin(t*31):0;u.k.position.y=.025*Math.sin(a.t*13);if(a.hatra&&Math.random()<dt*9)this.r.szor({x:G.position.x+1.4,y:.2,z:G.position.z},1,{ero:2,fel:2.5,m:.16,elet:.6});
      if(u.ember)mozgat(u.f,dt,un?'orom':a.hatra?'szomoru':'vezet')}
    for(const a of this.szurk)if(a.visible)mozgat(a,dt,this.unnep?'orom':'all');if(this.unnep&&Math.random()<dt*3.2)this.konfetti(vel(-24,24),24);
    const eg=[0xff4a4a,0xffc83d,0x4affa0,0x4ab8ff,0xff7ae0];eg.forEach((c,j)=>egoAnyag(c).color.set(c).multiplyScalar(.55+.6*(Math.sin(t*4+j*1.5)>-.1)));
    const c=this.cam;const k=Math.max(1,1.7778/c.aspect);c.position.set(Math.sin(t*.13)*.8,9.2+11.8*k,50*k);c.lookAt(0,9.2,0);this.eg.frissit(t,c);this.ho(t,c.position);this.lamp(t);this.kor(t);this.fa.userData.frissit(t);this.r.frissit(dt)}
  konfetti(x,db){this.r.szor({x,y:9,z:vel(-3,3)},db,{szin:KONF,ero:6,m:.3,elet:2.6,fel:5,lap:1,szorodas:2})}
}
const koszoru=new T.TorusGeometry(.33,.12,8,18),ea=new Map(),egoAnyag=c=>{if(!ea.has(c))ea.set(c,new T.MeshBasicMaterial({color:c,toneMapped:false}));return ea.get(c)};
