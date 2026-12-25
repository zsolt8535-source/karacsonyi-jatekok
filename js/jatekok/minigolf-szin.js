// A Szabotázs minigolf tévés képe: tizenöt pálya, a labdán egyensúlyozó figurák, a csapdák és a kamera.
import * as T from '../../vendor/three.module.js';import {eg,hoeses,fenyok,haz,hegyek,nagyFa,Reszek,KONF,vel,disz,fenykorok,fuzer,egok} from '../vilag.js';import {figura,mozgat,anyag,m,hoember,egyben} from '../allatok.js';
import {PALYAK,SUG} from './minigolf-logika.js';import {doboz,gomb,heng,kup,csapdaAlak,rejtek,cukorbot,szanko,mezesHaz} from './minigolf-csapda.js';
const P0=0xe0314b,V=new T.Vector3(),TEN=new T.Vector3(),Q=new T.Quaternion(),lagy=(a,b,k,dt)=>a+(b-a)*Math.min(1,k*dt);
const vaszonT=(w,h,f,ism=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(ism)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const hopihe=(g,x,y,r)=>{g.save();g.translate(x,y);for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,r);g.moveTo(0,r*.6);g.lineTo(r*.25,r*.85);g.moveTo(0,r*.6);g.lineTo(-r*.25,r*.85);g.stroke()}g.restore()};
const alak=l=>new T.Shape(l.map(([x,z])=>new T.Vector2(x,-z)));
export class Szin{
  constructor(){const sc=this.sc=new T.Scene();this.cam=new T.PerspectiveCamera(36,16/9,.5,1400);this.eg=eg(sc,{hold:[-.3,.2,-.93]});this.eg.nap.position.set(-16,30,16);const s=this.eg.nap.shadow.camera;s.left=-24;s.right=24;s.top=18;s.bottom=-16;s.far=80;this.t=0;this.r=new Reszek(sc,420);this.ho=hoeses(sc,800,40);this.f=new Map();this.cs=[];this.golyok=[];this.mod='kozel';this.razT=0;
    const g=new T.PlaneGeometry(280,200,80,60);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.max(0,Math.hypot(x/1.5,z*1.15)-17);p.setY(i,-.62+Math.min(7,d*.1)*(1+.35*Math.sin(x*.21+z*.13)))}g.computeVertexNormals();const f=m(g,anyag(0xf2f7ff,{roughness:.95}),0,0,0,1,1,1,sc);f.castShadow=false;f.receiveShadow=true;
    const fa=this.fa=nagyFa();fa.position.set(0,-.4,-20);fa.scale.setScalar(.95);sc.add(fa);[[-17,-17,.5,0x9a4b3c],[17.5,-17,-.5,0x3f6f8a],[-31,-22,.6,0xb98037],[31,-22,-.6,0x7c4a7c]].forEach(([x,z,r,c])=>{const h=haz(c,1.2);h.position.set(x,0,z);h.rotation.y=r;sc.add(h)});
    const fh=[];for(let i=0;i<60;i++){const a=vel(Math.PI*1.02,Math.PI*1.98),r=vel(34,75);fh.push({x:Math.cos(a)*r*1.2,z:Math.sin(a)*r+4,y:1.8,s:vel(1.3,2.5),l:i%5===0})}[[-9.5,-15.5],[9.5,-15.5],[-22.5,-11],[23,-11],[-23.5,3],[24,3]].forEach(([x,z])=>fh.push({x,z,y:-.4,s:1.15,l:1}));this.lamp=fenyok(sc,fh);hegyek(sc);
    const fz=[...fuzer({x:-21,y:5.6,z:-11.5},{x:0,y:6.6,z:-13},20),...fuzer({x:0,y:6.6,z:-13},{x:21,y:5.6,z:-11.5},20)];egok(sc,fz,.15);const fk=[...fz.map(o=>({...o,s:1.6})),{x:0,y:12.5,z:-19.6,c:0xffd060,s:7}];for(const q of fh)if(q.l)fk.push({x:q.x,y:q.y+5.05*q.s,z:q.z,c:0xffcf60,s:3*q.s});for(const[x,z]of[[-17,-15],[17.5,-15]])fk.push({x,y:2.4,z:z+1,c:0xffa040,s:8});this.kor=fenykorok(sc,fk);
    const hb=[[-20,8,.8,.7],[20.5,7.6,.75,-.7]].map(([x,z,k,r])=>{const h=hoember(k);h.position.set(x,-.5,z);h.rotation.y=r;egyben(h);sc.add(h);return h});this.hb=hb;
    // anyagok: nyírt gyepszőnyeg hópelyhekkel, karcos jég, lefelé mutató nyilak
    this.gyep=new T.MeshStandardMaterial({roughness:.95,map:vaszonT(512,512,(g,w)=>{g.fillStyle='#23965a';g.fillRect(0,0,w,w);g.fillStyle='#2aa666';for(let i=0;i<4;i++)g.fillRect(i*128,0,64,w);for(let i=0;i<5000;i++){g.fillStyle=i%2?'#ffffff0b':'#0000000d';g.fillRect(Math.random()*w,Math.random()*w,2,4)}g.strokeStyle='#ffffff2e';g.lineWidth=4;for(const[x,y,r]of[[120,130,34],[380,330,42],[330,90,22],[110,400,26]])hopihe(g,x,y,r)})});this.gyep.map.repeat.set(1/9,1/9);
    this.jeg=new T.MeshStandardMaterial({roughness:.08,metalness:.15,polygonOffset:true,polygonOffsetFactor:-1,map:vaszonT(512,512,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,40,w/2,w/2,w*.7);q.addColorStop(0,'#d9f3ff');q.addColorStop(1,'#8fd2f7');g.fillStyle=q;g.fillRect(0,0,w,w);g.strokeStyle='#ffffffb0';for(let i=0;i<34;i++){g.lineWidth=1+Math.random()*2;g.beginPath();const x=Math.random()*w,y=Math.random()*w;g.moveTo(x,y);g.quadraticCurveTo(x+vel(-90,90),y+vel(-60,60),x+vel(-170,170),y+vel(-120,120));g.stroke()}},false)});
    this.lejt=new T.MeshStandardMaterial({roughness:.9,polygonOffset:true,polygonOffsetFactor:-1,map:vaszonT(128,128,(g,w)=>{g.fillStyle='#177a48';g.fillRect(0,0,w,w);g.strokeStyle='#d8ffe6';g.lineWidth=15;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(34,44);g.lineTo(64,80);g.lineTo(94,44);g.stroke()})});
    this.szalagA=new T.MeshStandardMaterial({roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,map:vaszonT(128,128,(g,w)=>{g.fillStyle='#333a55';g.fillRect(0,0,w,w);g.fillStyle='#262c44';g.fillRect(0,0,w,14);g.strokeStyle='#ffc83d';g.lineWidth=17;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(30,46);g.lineTo(64,86);g.lineTo(98,46);g.stroke()})});
    this.viz=new T.MeshStandardMaterial({color:0x123a78,roughness:.06,metalness:.35,emissive:0x061a3c,polygonOffset:true,polygonOffsetFactor:-2});
    // a fekvő hóember pályája havas: jégkék alap fehér pelyhekkel
    this.hoGyep=new T.MeshStandardMaterial({roughness:.95,map:vaszonT(512,512,(g,w)=>{g.fillStyle='#9cc2ee';g.fillRect(0,0,w,w);g.fillStyle='#a9ccf3';for(let i=0;i<4;i++)g.fillRect(i*128,0,64,w);for(let i=0;i<5000;i++){g.fillStyle=i%2?'#ffffff30':'#2a4a8014';g.fillRect(Math.random()*w,Math.random()*w,3,3)}g.strokeStyle='#ffffff90';g.lineWidth=4;for(const[x,y,r]of[[120,130,34],[380,330,42],[330,90,22],[110,400,26]])hopihe(g,x,y,r)})});this.hoGyep.map.repeat.set(1/9,1/9);
    this.palyak=PALYAK.map((p,i)=>this.palyaEpit(p,i));this.palya(0);
    // közös eszközök: célzónyíl és talpgyűrű alakja
    const ny=new T.Shape([[0,.16],[.72,.16],[.72,.42],[1,0],[.72,-.42],[.72,-.16],[0,-.16]].map(q=>new T.Vector2(...q)));this.nyilG=new T.ShapeGeometry(ny);this.nyilG.rotateX(-Math.PI/2);this.gyuruG=new T.RingGeometry(.52,.7,28);this.gyuruG.rotateX(-Math.PI/2);this.labdaG=new T.SphereGeometry(SUG,24,18);this.labdaT=vaszonT(128,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#c4c4cc';g.fillRect(0,h*.4,w,h*.2);g.fillStyle='#fff';for(let i=0;i<8;i++){g.beginPath();g.arc(8+i*16,h/2,4,0,7);g.fill()}});
    this.arny=new T.MeshBasicMaterial({color:0x0a1030,transparent:true,opacity:.4,depthWrite:false});this.korG=new T.CircleGeometry(.5,20);this.korG.rotateX(-Math.PI/2)}
  palyaEpit(p,i){const G=new T.Group(),D=new T.Group();this.sc.add(G);const o={G,p,kor:[],malom:[],szanko:[]};
    // alap: hófehér tábla mézeskalács peremmel, rajta a gyep
    const al=new T.ExtrudeGeometry(alak(p.szel),{depth:.5,bevelEnabled:true,bevelSize:.62,bevelThickness:.08,bevelSegments:2});al.rotateX(-Math.PI/2);const a=m(al,anyag([0xb9692f,0xc22d3f,0x4f7fc9,0x8a5230,0x6a3fb0,0x7a4a22,0x2f5fa8,0xd14f8f,0x9a6b3a,0x1e6b3e,0x3b3f57,0xa33a2a,0x2d86a8,0x35508f,0x5b2f86][i],{roughness:.8}),0,-.67,0,1,1,1,G);a.receiveShadow=true;
    const sg=new T.ShapeGeometry(alak(p.szel));sg.rotateX(-Math.PI/2);const gy=m(sg,p.ho?this.hoGyep:this.gyep,0,0,0,1,1,1,G);gy.castShadow=false;gy.receiveShadow=true;
    for(const j of p.jeg){const g=new T.CircleGeometry(1,40);g.rotateX(-Math.PI/2);const q=m(g,this.jeg,j.x,.012,j.z,j.rx,1,j.rz,G);q.castShadow=false;q.receiveShadow=true;for(let k=0;k<26;k++){const b=k/26*6.283;m(gomb,0xffffff,j.x+Math.cos(b)*j.rx,0,j.z+Math.sin(b)*j.rz,vel(.35,.6),.07,vel(.3,.5),D)}}
    for(const l of p.lejto){const w=l.x1-l.x0,h=l.z1-l.z0,g=new T.PlaneGeometry(w,h);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*w/1.75,u.getY(k)*h/1.75);const q=m(g,this.lejt,(l.x0+l.x1)/2,.014,(l.z0+l.z1)/2,1,1,1,G);q.castShadow=false;q.receiveShadow=true}
    // cukorcsíkos perem
    const perem=l=>l.forEach((q,k)=>{const b=l[(k+1)%l.length],h=Math.hypot(b[0]-q[0],b[1]-q[1]),n=Math.max(1,Math.round(h/.8)),an=Math.atan2(b[1]-q[1],b[0]-q[0]);for(let e=0;e<n;e++){const u=(e+.5)/n,c=m(heng,(e+k)%2?0xffffff:P0,q[0]+(b[0]-q[0])*u,.2,q[1]+(b[1]-q[1])*u,.27,h/n*1.01,.27,D);c.rotation.set(0,-an,Math.PI/2)}m(gomb,0xffffff,q[0],.2,q[1],.3,.3,.3,D)});perem(p.szel);
    for(const s of p.sziget){perem(s);const g=new T.ExtrudeGeometry(alak(s),{depth:.4,bevelEnabled:false});g.rotateX(-Math.PI/2);m(g,0xffffff,0,0,0,1,1,1,D)}
    if(i===0){for(let k=0;k<6;k++){const h=mezesHaz(1.05+.12*(k%2),[0xb86b32,0xa85a28,0xc67a3c][k%3]);h.position.set(-14+k*4.3,.1,.05);h.rotation.y=.1*(k%3-1);D.add(h)}m(doboz,0xffffff,-3.6,.08,0,24.4,.3,1.9,D)}
    if(i===3)for(const[x,z]of[[-11,-4.6],[-8.6,-6.2],[11,4.4],[8.4,6]]){const h=mezesHaz(1.25,0x9a5a34);h.position.set(x,-.6,z);h.rotation.y=x<0?.5:-.5;D.add(h)}
    if(i===1)for(const s of [-1,1])for(const z of [-7.2,7.2]){const c=cukorbot(3.4,.26);c.rotation.z=Math.PI/2;c.position.set(s*10.5,-.6,z);D.add(c);const t=new T.Mesh(new T.TorusGeometry(.62,.26,8,14,Math.PI),anyag(P0));t.position.set(s*10.5+.62*s,2.8,z);D.add(t)}
    if(i===2)for(const[x,z]of[[-12,-7.6],[12.5,7.4]])for(let k=0;k<3;k++){const c=m(new T.OctahedronGeometry(1),anyag(0xbfe9ff,{roughness:.1}),x+k*1.1-1,.1+k%2*.5,z+(k%2)*.5,.55,1.3+k%2*.6,.55,D);c.rotation.y=k}
    if(i>4)this.diszek(i,D);
    // futószalagok: sötét gumi, futó sárga nyilak
    for(const s of p.szalag){const fuggo=Math.abs(s.vz)>Math.abs(s.vx),sz=fuggo?s.x1-s.x0:s.z1-s.z0,h=fuggo?s.z1-s.z0:s.x1-s.x0,g=new T.PlaneGeometry(sz,h);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*Math.max(1,Math.round(sz/1.9)),u.getY(k)*h/1.9);const q=m(g,this.szalagA,(s.x0+s.x1)/2,.02,(s.z0+s.z1)/2,1,1,1,G);q.rotation.y=Math.atan2(s.vx,s.vz);q.castShadow=false;q.receiveShadow=true;
      for(const o of [-1,1])m(doboz,0x8d95ad,(s.x0+s.x1)/2+(fuggo?o*(sz/2+.14):0),.07,(s.z0+s.z1)/2+(fuggo?0:o*(sz/2+.14)),fuggo?.28:h,.14,fuggo?h:.28,D)}
    // kéményalagút: téglakürtő a bejáratnál, ugyanolyan színű karika és nyíl a kijáratnál
    p.kapu.forEach((k,q)=>{const c=[0xff4f8b,0x32c5ff][q%2],v=anyag(c,{emissive:c,emissiveIntensity:.9});const gy=(x,z,r,va)=>{const t=new T.Mesh(new T.TorusGeometry(r,va,10,28),v);t.rotation.x=Math.PI/2;t.position.set(x,.16,z);D.add(t)};
      m(heng,0x0a0f24,k.x,.03,k.z,1.05,.05,1.05,D);gy(k.x,k.z,1.15,.2);for(let e=0;e<10;e++){const a=e/10*6.283;m(doboz,e%2?0xb5522f:0x8e3b22,k.x+Math.cos(a)*1.45,.22,k.z+Math.sin(a)*1.45,.55,.44,.55,D).rotation.y=-a}
      gy(k.kx,k.kz,.85,.14);const h=Math.hypot(k.ix,k.iz),an=-Math.atan2(k.iz/h,k.ix/h);const ny=m(kup,c,k.kx+k.ix/h*1.6,.2,k.kz+k.iz/h*1.6,.42,.9,.42,D);ny.rotation.set(0,an,-Math.PI/2)});
    // lék: sötét víz fehér jégperemmel
    for(const l of p.lek){if(l.r){const g=new T.CircleGeometry(l.r,32);g.rotateX(-Math.PI/2);const w=m(g,this.viz,l.x,.022,l.z,1,1,1,G);w.castShadow=false;for(let e=0,n=Math.round(l.r*9);e<n;e++){const a=e/n*6.283;m(gomb,0xeaf7ff,l.x+Math.cos(a)*(l.r+.06),.02,l.z+Math.sin(a)*(l.r+.06),.26,.14,.26,D)}}
      else{const w=l.x1-l.x0,h=l.z1-l.z0,g=new T.PlaneGeometry(w,h);g.rotateX(-Math.PI/2);const q=m(g,this.viz,(l.x0+l.x1)/2,.022,(l.z0+l.z1)/2,1,1,1,G);q.castShadow=false;for(let z=l.z0+.3;z<l.z1;z+=.62)for(const x of [l.x0,l.x1])m(gomb,0xeaf7ff,x,.02,z,.3,.15,.34,D);
        for(let e=0;e<7;e++)m(doboz,0xffffff,l.x0+.7+(e*1.37)%(w-1.4),.03,l.z0+1+(e*2.9)%(h-2),.7,.05,.1,D)}}
    // síugrósánc: emelkedő csíkos lap az ugrás irányába
    for(const r of p.rampa){const hx=r.x1-r.x0,sz=r.z1-r.z0,ir=Math.sign(r.vx)||1,al2=new T.Shape([new T.Vector2(-hx/2,0),new T.Vector2(hx/2,0),new T.Vector2(hx/2,.55)]),g=new T.ExtrudeGeometry(al2,{depth:sz,bevelEnabled:false});g.translate(0,0,-sz/2);const q=m(g,anyag(0xff8a2a),(r.x0+r.x1)/2,.01,(r.z0+r.z1)/2,ir,1,1,D);if(ir<0)q.material=anyag(0xff8a2a,{side:T.DoubleSide});
      const ferde=Math.atan2(.55,hx);for(let z=r.z0+.6;z<r.z1-.3;z+=1.2){const c=m(doboz,0xffffff,(r.x0+r.x1)/2,.31,z,Math.hypot(hx,.55)*.96,.04,.4,D);c.rotation.z=ferde*ir}
      for(const z of [r.z0,r.z1]){m(heng,0xffffff,(r.x0+r.x1)/2+ir*hx/2,.8,z,.09,1.6,.09,D);m(gomb,0xe0314b,(r.x0+r.x1)/2+ir*hx/2,1.65,z,.2,.2,.2,D)}}
    // gumicukor-pattintók, malmok, szánkó
    const cuk=[0xff5fa2,0x3da9ff,0xffc83d,0x9b6bff,0x39c46b];p.kor.forEach((k,q)=>{const K=new T.Group();K.position.set(k.x,0,k.z);if(k.fa){const f=nagyFa();f.scale.setScalar(.42);f.children.filter(c=>c.isLight).forEach(c=>c.removeFromParent());K.add(f);m(heng,0xffffff,0,.12,0,k.r,.3,k.r,K);o.fa=f}else{m(heng,0xffffff,0,.12,0,k.r*1.06,.24,k.r*1.06,K);m(gomb,anyag(p.korSzin?new T.Color(p.korSzin).getHex():cuk[(q+i)%5],{roughness:.2}),0,.22,0,k.r,k.r*.95,k.r,K);for(let e=0;e<(p.korSzin?0:6);e++)m(gomb,anyag(0xffffff,{roughness:.3}),Math.cos(e*1.047)*k.r*.7,.22+k.r*.68,Math.sin(e*1.047)*k.r*.7,.1,.07,.1,K);egyben(K)}G.add(K);o.kor.push({K,k,ut:9})});
    for(const q of p.malom){const K=new T.Group();K.position.set(q.x,.42,q.z);for(let e=0;e<q.kar;e++){const c=cukorbot(q.h,.26);c.rotation.y=-e/q.kar*6.28318;K.add(c)}m(heng,0xffc83d,0,.1,0,.62,.9,.62,K);m(gomb,P0,0,.62,0,.5,.42,.5,K);egyben(K);G.add(K);o.malom.push(K)}
    for(const q of p.szanko){const K=szanko();K.scale.setScalar(.95);G.add(K);m(doboz,0xdfeaff,q.x-.6,.02,(q.z0+q.z1)/2,.14,.03,Math.abs(q.z1-q.z0)+1.6,D);m(doboz,0xdfeaff,q.x+.6,.02,(q.z0+q.z1)/2,.14,.03,Math.abs(q.z1-q.z0)+1.6,D);o.szanko.push(K)}
    // rajtszőnyeg, lyuk, zászló
    m(heng,0xffffff,p.rajt[0],.015,p.rajt[1],2.5,.02,2.5,D);m(heng,0x1c4fa8,p.rajt[0],.02,p.rajt[1],2.3,.024,2.3,D);const[lx,lz]=p.lyuk;m(heng,0xffc83d,lx,.02,lz,1,.03,1,D);m(heng,0x0a0f24,lx,.03,lz,.78,.035,.78,D);m(heng,0xffffff,lx,1.7,lz-.72,.055,3.4,.055,D);m(gomb,0xffc83d,lx,3.45,lz-.72,.14,.14,.14,D);
    const zg=new T.PlaneGeometry(1.7,.95,10,2);zg.translate(.85,0,0);const z=m(zg,new T.MeshStandardMaterial({color:P0,roughness:.8,side:T.DoubleSide,emissive:0x5a0010}),lx+.05,2.85,lz-.72,1,1,1,G);o.zaszlo=z;o.zp=Float32Array.from(zg.attributes.position.array);
    egyben(D);G.add(D);D.children.forEach(c=>c.receiveShadow=true);G.visible=false;return o}
  // az 5–9. pálya saját díszei (csak látvány, a labda nem ütközik velük)
  diszek(i,D){const sz=(c,o)=>anyag(c,o),feny=c=>anyag(c,{emissive:c,emissiveIntensity:1.4}),lap=(c,x,z,w,h,fok=0)=>{const q=m(doboz,c,x,.016,z,w,.02,h,D);q.rotation.y=fok;return q};
    if(i===5){// fenyőfa: csillag a csúcson, cserép a törzsnél, gömbök az ágak végén
      const s=new T.Shape(Array.from({length:10},(_,k)=>{const a=k*Math.PI/5,r=k%2?.95:2.2;return new T.Vector2(Math.cos(a)*r,Math.sin(a)*r)})),g=new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false});g.rotateX(-Math.PI/2);m(g,feny(0xffc83d),18.4,-.3,0,1,1,1,D);
      m(doboz,0xc22d3f,-17.9,0,0,1.6,1,4.4,D);m(doboz,0xffc83d,-17.9,0,0,1.65,1.02,.7,D);
      for(const[x,z,c]of[[-10.6,-9,0xe0314b],[-10.6,9,0x3da9ff],[-2.2,-7.6,0xffc83d],[-2.2,7.6,0x9b6bff],[6,-5.9,0x3da9ff],[6,5.9,0xe0314b]]){m(gomb,sz(c,{roughness:.15,metalness:.3}),x,0,z,.75,.75,.75,D);m(heng,0xffc83d,x,.75,z,.22,.25,.22,D)}}
    if(i===6){// fekvő hóember: cilinder, sál, szénszáj, ágkarok
      m(heng,0x1d2233,16.4,-.3,0,2.6,.3,2.6,D).scale.x=.5;const c=m(heng,0x1d2233,18,0,0,1.7,2.6,1.7,D);c.rotation.z=Math.PI/2;const sv=m(heng,0xe0314b,17.3,0,0,1.74,.5,1.74,D);sv.rotation.z=Math.PI/2;
      lap(0xd8344a,6.13,0,.9,4.4);for(let k=0;k<4;k++)lap(0xffc83d,6.13,-1.5+k,.92,.22);lap(0xd8344a,5.2,2.4,2.4,.8,-.5);
      for(let k=0;k<5;k++){const a=(k-2)*.36;m(heng,0x2b3350,11.6+Math.cos(a)*2.9,.016,Math.sin(a)*3.4,.22,.02,.22,D)}
      for(const s of [-1,1]){const ag=(x,z,h,f)=>{const q=m(heng,0x6b4326,x,-.1,z,.2,h,.2,D);q.rotation.set(Math.PI/2,0,f)};ag(2,s*7.3,4,s*.5);ag(3.6,s*8.4,1.6,-s*.6);ag(3,s*9,1.4,s*1.2)}}
    if(i===7){// flipper: körben égősor és gumicukrok
      const sz2=[0xff5fa2,0x3da9ff,0xffc83d,0x39c46b,0xe0314b];for(let k=0;k<18;k++){const x=-13.6+k*1.6;for(const z of [-9.3,9.3])m(gomb,feny(sz2[k%5]),x,-.2,z,.28,.34,.28,D)}for(let k=0;k<7;k++){const z=-4.8+k*1.6;for(const x of [-17.3,17.3])m(gomb,feny(sz2[k%5]),x,-.2,z,.28,.34,.28,D)}
      lap(0xffc83d,-9.5,0,2.2,.3);lap(0xffc83d,-8.7,-.35,1,.3,-.7);lap(0xffc83d,-8.7,.35,1,.3,.7)}
    if(i===8){// manók raktára: ládahalmok a falakon (barna, hogy ne keveredjen a lila csapdadobozzal)
      const lada=(x,y,z,s,f)=>{for(const[c,w,h,v]of[[0xb97a3d,1,1,1],[0x7c4a20,1.04,.14,1.04],[0x7c4a20,.14,1.04,1.04]]){const q=m(doboz,c,x,y,z,s*w,s*h,s*v,D);q.rotation.y=f}};
      for(const[x,z0,z1]of[[-8,-7.6,.4],[0,-.4,7.6],[8,-7.6,.4]])for(let z=z0,k=0;z<=z1;z+=1.15,k++){lada(x,.3,z,.92,(k%3-1)*.12);if(k%3===1)lada(x,1,z,.6,.5)}
      for(const[x,z]of[[-13,-9.6],[-4,-9.8],[4,-9.6],[13,-9.8]]){lada(x,0,z,1.5,.3);lada(x+1.6,-.1,z+.2,1.1,-.2);lada(x+.5,1.2,z,.9,.7)}}
    if(i===10){// manók gyára: ajándékok a szalagok végén, fogaskerekek a pálya mellett
      for(const[x,z,c]of[[-18,-4,0xe0314b],[-18,3,0x39c46b],[18,-3,0x3da9ff],[18,4,0xffc83d],[-9,-9.6,0x9b6bff],[9,9.4,0xe0314b]]){m(doboz,c,x,.2,z,1.5,1.5,1.5,D).rotation.y=x*.1;m(doboz,0xffffff,x,.2,z,1.56,1.56,.3,D).rotation.y=x*.1}
      for(const x of [-12,0,12]){m(heng,0x8d95ad,x,-.2,-9.6,1.4,.4,1.4,D);for(let k=0;k<8;k++){const a=k*.785;m(doboz,0x8d95ad,x+Math.cos(a)*1.5,-.2,-9.6+Math.sin(a)*1.5,.5,.4,.5,D).rotation.y=-a}}}
    if(i===11){// varázskémény: téglakémények a pálya mögött, csillagok a válaszfalon
      for(const x of [-12,-4,4,12]){m(doboz,0xa33a2a,x,.6,-9.8,1.6,2.4,1.6,D);m(doboz,0xffffff,x,1.9,-9.8,1.9,.4,1.9,D)}
      for(let z=-6;z<=6;z+=2)m(gomb,feny(0xffd060),0,.7,z,.24,.24,.24,D)}
    if(i===12){// lékhorgászat: horgászbotok és halak a peremen
      for(const[x,z]of[[-13,-8.6],[-2,-9.6],[11,-8.8]]){m(heng,0x6b4326,x,1,z,.09,2.6,.09,D).rotation.z=.6;m(gomb,0xffa23c,x-1.3,.2,z,.7,.34,.24,D);m(kup,0xffa23c,x-.5,.2,z,.3,.5,.1,D).rotation.z=Math.PI/2}}
    if(i===13){// síugrás: zászlósor a pálya két szélén
      for(let k=0;k<9;k++){const x=-12+k*3;for(const z of [-8.8,8.8]){m(heng,0xffffff,x,.7,z,.07,1.8,.07,D);m(doboz,k%2?0xe0314b:0x3da9ff,x+.35,1.35,z,.7,.42,.04,D)}}}
    if(i===14){// sarki körút: jégtömbök és sarki fény színű gömbök
      for(const[x,z]of[[-18,-7],[-18,7],[18,-7],[18,7],[-6,-10],[6,10]])for(let k=0;k<3;k++)m(doboz,0xcfeaff,x+k*.5-.5,k*.7,z,1.5-k*.4,.8,1.5-k*.4,D).rotation.y=k*.6;
      for(let k=0;k<14;k++)m(gomb,feny([0x52e0a0,0x60b8ff,0xc07bff][k%3]),-13+k*2,.9,0,.2,.2,.2,D)}
    if(i===9){// adventi koszorú: középen fenyőág és négy gyertya, a válaszfalon cukorbot
      const g=m(heng,0x1c5c34,0,-.15,0,8,.5,2.3,D);g.receiveShadow=true;
      for(let k=0;k<70;k++){const a=k*2.39996,r=Math.sqrt((k+.5)/70);m(gomb,[0x2a7a46,0x1f6b3b,0x359154][k%3],Math.cos(a)*r*7.6,.1+(k%4)*.04,Math.sin(a)*r*2.1,.75,.3,.55,D).rotation.y=a}
      for(let k=0;k<4;k++){const x=-5.1+k*3.4;m(heng,0xffc83d,x,.45,0,.85,.2,.85,D);m(heng,k===2?0xd14f8f:0x7a3fd0,x,1.35,0,.5,1.7,.5,D);m(heng,0x1d2233,x,2.3,0,.05,.22,.05,D);m(kup,feny(0xffb020),x,2.68,0,.26,.62,.26,D)}
      for(const x of [-3.4,0,3.4])for(const s of [-1,1])m(gomb,sz(0xe0314b,{roughness:.2}),x,.45,s*1.35,.34,.34,.34,D);
      const c=cukorbot(5.2,.3);c.position.set(0,.35,3);c.rotation.y=-Math.PI/2;D.add(c)}}
  palya(i){this.palyak.forEach((o,k)=>o.G.visible=k===i);this.o=this.palyak[i];this.csapdak([])}
  // --- játékosok: díszgömb a játékos színében, rajta a figurája
  jatekosok(l){const van=new Set(l.map(j=>j.id));for(const[k,o]of this.f)if(!van.has(k)){this.sc.remove(o.K);this.f.delete(k)}
    for(const j of l){let o=this.f.get(j.id);const ku=j.faj+j.szin;if(o&&o.ku!==ku){this.sc.remove(o.K);o=null}if(o)continue;const K=new T.Group(),szn=new T.Color(j.szin),L=new T.Mesh(this.labdaG,new T.MeshStandardMaterial({color:szn,map:this.labdaT,roughness:.16,metalness:.2,emissive:szn,emissiveIntensity:.18}));L.castShadow=true;const F=figura(j.faj,j.szin),u=F.userData;egyben(F,[u.test,u.fej,...u.kar,...u.lab,...u.szem,...(u.farok?[u.farok]:[])],ku);F.scale.setScalar(.44);
      const GY=new T.Mesh(this.gyuruG,new T.MeshBasicMaterial({color:szn,transparent:true,depthWrite:false,toneMapped:false})),N=new T.Mesh(this.nyilG,new T.MeshBasicMaterial({color:szn.clone().lerp(new T.Color(1,1,1),.25),transparent:true,opacity:.95,depthTest:false,toneMapped:false})),A=new T.Mesh(this.korG,this.arny);N.renderOrder=6;N.visible=false;GY.position.y=.04;A.position.y=.035;K.add(L,F,GY,N,A);this.sc.add(K);this.f.set(j.id,{K,L,F,GY,N,A,ku,ry:0,orom:0,porog:0,bent:0,cel:null})}}
  nyil(id,x,z,p){const o=this.f.get(id);if(o)o.cel=p>0?{x,z,p}:null}
  ujra(){for(const o of this.f.values()){Object.assign(o,{orom:0,porog:0,bent:0,cel:null,all:null});o.F.rotation.set(0,0,0);o.K.scale.setScalar(1)}for(const g of this.golyok)this.sc.remove(g.g);this.golyok=[]}
  // --- csapdák: díszdobozban várnak, az első áldozatnál kipattannak
  csapdak(l){for(const c of this.cs)this.sc.remove(c.G);this.cs=l.map(c=>{const G=new T.Group(),R=rejtek(),A=csapdaAlak(c.tip),lk=this.o.p.lep.reduce((a,q)=>(q.x-c.x)**2+(q.z-c.z)**2<(a.x-c.x)**2+(a.z-c.z)**2?q:a);A.visible=false;if(c.tip==='szel')A.rotation.y=Math.atan2(-lk.dx,-lk.dz);if(c.tip==='hoember')A.rotation.y=Math.atan2(-lk.dx,-lk.dz)*.6;R.rotation.y=(c.x*7+c.z*3)%1.2;G.position.set(c.x,0,c.z);G.scale.setScalar(.001);
      const gy=new T.Mesh(this.gyuruG,new T.MeshBasicMaterial({color:c.szin||0xffffff,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}));gy.position.y=.03;gy.scale.setScalar(1.9);gy.visible=false;G.add(R,A,gy);this.sc.add(G);return{G,R,A,gy,c,no:0,ny:0,ut:9}})}
  csapdaUt(c){const o=this.cs.find(o=>o.c===c);if(!o)return;if(!o.ny){o.ny=.001;o.A.visible=true;o.gy.visible=true;this.r.szor(V.set(c.x,.8,c.z),26,{szin:KONF,lap:1,ero:4,fel:7,elet:1.6,m:.2})}o.ut=0;if(c.tip==='mez')this.r.szor(V.set(c.x,.3,c.z),10,{szin:0xffb020,ero:3,fel:5,m:.16,elet:.7});if(c.tip==='hoember')this.r.szor(V.set(c.x,1,c.z),14,{ero:5,fel:5,m:.2,elet:.7})}
  koccan(k){const o=this.o.kor.find(o=>o.k===k);if(o)o.ut=0}
  por(x,z,db=8,o){this.r.szor(V.set(x,.2,z),db,{ero:3,fel:3,m:.16,elet:.6,...o})}
  hogolyo(b,kesz){const g=m(gomb,0xffffff,0,0,0,.3,.3,.3,this.sc);this.golyok.push({g,b,t:0,x:this.o.p.lyuk[0]+vel(-3,3),kesz})}
  fej(id){const o=this.f.get(id);return o?V.set(o.K.position.x,o.K.position.y+2.75*(o.bent?1:1),o.K.position.z).clone():null}
  kep(x,y,z){V.set(x,y,z).project(this.cam);return[(V.x+1)/2,(1-V.y)/2]}
  razkod(){this.razT=.35}
  kamera(mod){this.mod=mod;this.modT=0}
  rajzol(dt,g){this.t+=dt;const t=this.t,o=this.o,p=o.p,c=this.cam;
    for(let i=0;i<o.malom.length;i++)o.malom[i].rotation.y=-(g?g.m[i].a:p.malom[i].w*t);for(let i=0;i<o.szanko.length;i++){const q=p.szanko[i],z=g?g.sz[i].z:q.z0+(q.z1-q.z0)*(.5-.5*Math.cos(t*q.w)),K=o.szanko[i];K.position.set(q.x,0,z)}
    for(const k of o.kor){k.ut+=dt;const s=k.ut<.45?1+.22*Math.sin(k.ut*26)*(1-k.ut/.45):1;k.K.scale.set(s,k.k.fa?1:2-s,s)}o.fa?.userData.frissit(t);
    {const a=o.zaszlo.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=o.zp[i*3];a.setZ(i,Math.sin(x*3.2-t*5)*.13*x);a.setY(i,o.zp[i*3+1]*(1-x*.28))}a.needsUpdate=true}
    if(p.lejto.length)this.lejt.map.offset.y=(t*.35)%1;if(p.szalag.length)this.szalagA.map.offset.y=(t*2.6)%1;
    if(g){let hely=0;for(const b of g.b){const q=this.f.get(b.id);if(!q)continue;const v=Math.hypot(b.vx,b.vz),pz=q.K.position;
        if(b.bent&&!q.bent){q.bent=.001;q.bx=p.lyuk[0];q.bz=p.lyuk[1]}
        if(q.bent){// a lyukba bukik, aztán a pálya szélén ünnepel
          q.bent+=dt;q.N.visible=q.GY.visible=false;const u=q.bent;if(u<.45){q.K.position.set(q.bx,-u*2.4,q.bz);q.K.scale.setScalar(1-u*1.6)}else{const n=b.bent-1,e=Math.min(1,(u-.45)*1.6),cx=(n<8?15:14)-(n%8)*1.95,cz=n<8?-10:-12;q.K.position.set(q.bx+(cx-q.bx)*e,-.5+Math.sin(e*Math.PI)*4.5,q.bz+(cz-q.bz)*e);q.K.scale.setScalar(1);q.F.rotation.set(e<1?e*6.283:0,0,0);q.L.visible=q.A.visible=false;q.F.position.y=0;mozgat(q.F,dt,e<1||u<5||(u+n*.9)%7<1.6?'orom':'all')}continue}
        q.L.visible=q.A.visible=true;const kint=b.ki>0;q.K.visible=!kint||b.ki>.85;pz.set(b.x,b.y,b.z);q.A.position.y=.035-b.y;q.A.scale.setScalar(1/(1+b.y*.25));q.GY.position.y=.04-b.y;
        if(v>.05){TEN.set(b.vz,0,-b.vx).normalize();q.L.quaternion.premultiply(Q.setFromAxisAngle(TEN,v*dt/SUG))}
        if(b.y>0)q.porog+=dt*9;else q.porog=q.porog%6.283<.4?0:Math.min(6.283,q.porog%6.283+dt*14);if(q.csusz>0)q.csusz-=dt;
        const rag=g.t<b.ragad;let cel=v>.6?Math.atan2(b.vx,b.vz):q.cel?Math.atan2(q.cel.x,q.cel.z):0,d=cel-q.ry;d=Math.atan2(Math.sin(d),Math.cos(d));q.ry+=d*Math.min(1,dt*9);q.F.rotation.set(q.porog||(v>1?Math.sin(t*16)*.1:0),q.ry+(q.csusz>0?q.csusz*22:0),v>1?Math.sin(t*11+b.x)*.16:0);q.F.position.y=SUG*1.75+(v>.6?Math.abs(Math.sin(t*14))*.12:0);mozgat(q.F,v>1?dt*2.4:dt,b.y>0?'orom':rag?'szomoru':'all');if(v>1)q.F.userData.lab.forEach((l,i)=>l.rotation.x=Math.sin(t*20+i*3.14)*.8);else q.F.userData.lab.forEach(l=>l.rotation.x=0);
        q.L.position.y=SUG;const ut=g.uthet(b);q.GY.visible=!kint;q.GY.material.opacity=ut?.95:.4;q.GY.scale.setScalar(ut?1.05+.16*Math.sin(t*6):.95);
        q.N.visible=!!q.cel&&!kint;if(q.cel){const h=1.2+q.cel.p*4.2;q.N.position.set(q.cel.x*.7,.12,q.cel.z*.7);q.N.rotation.y=-Math.atan2(q.cel.z,q.cel.x);q.N.scale.set(h,1,.8+q.cel.p*.75)}}}
    for(const q of this.cs){q.no=Math.min(1,q.no+dt*3);const k=q.no,e=1+.35*Math.sin(k*3.14);let s=k*e;if(q.c.el===false){q.ve=(q.ve||0)+dt;s*=q.ve<.9?1:Math.max(0,1-(q.ve-.9)*3)}q.G.scale.setScalar(Math.max(.001,s));q.G.visible=s>.01;q.ut+=dt;
      if(q.ny){q.ny=Math.min(1,q.ny+dt*4);const u=q.ny;q.R.scale.setScalar(Math.max(.001,1-u));q.R.userData.fedel.position.y=.8+u*4;q.R.visible=u<1;q.A.scale.setScalar(u*(1+.4*Math.sin(u*3.14)));const w=Math.max(0,1-q.ut*1.6),ud=q.A.userData;if(ud.lap)ud.lap.rotation.z-=dt*(6+22*w);if(ud.bot){ud.bot.rotation.y=-Math.sin(Math.min(1,q.ut*3)*3.14)*2.2;q.A.position.y=Math.abs(Math.sin(q.ut*9))*.4*w}if(ud.teto)ud.teto.position.y=.55+(q.ut<.6?Math.sin(Math.min(1,q.ut*5)*3.14)*.55:0);if(ud.lap&&w>0&&Math.random()<.5){const a=q.A.rotation.y;this.r.szor(V.set(q.c.x+Math.sin(a),1.2,q.c.z+Math.cos(a)),1,{ero:5,fel:1.5,m:.13,elet:.7})}}
      else{const h=(t*.7+q.c.x)%4;q.R.rotation.z=h<.5?Math.sin(h*38)*.07:0;q.R.userData.fedel.position.y=.8+(h<.5?Math.abs(Math.sin(h*19))*.08:0)}}
    for(const h of this.golyok){h.t+=dt*1.5;const u=Math.min(1,h.t);h.g.position.set(h.x+(h.b.x-h.x)*u,1.5+Math.sin(u*Math.PI)*4-u,-10+(h.b.z+10)*u);if(u>=1){this.r.szor(h.g.position,16,{m:.2});this.sc.remove(h.g);h.kesz()}}this.golyok=this.golyok.filter(h=>h.t<1);
    // kamera: az elején a lyuktól úszik ki a teljes pályára
    // 16:9-nél keskenyebb képernyőn (laptop, régi tévé) nagyobb a látószög, hogy a pálya teljes szélessége elférjen
    {const f=2*Math.atan(Math.tan(Math.PI/10)*16/9/Math.min(16/9,c.aspect))*180/Math.PI;if(Math.abs(c.fov-f)>.01){c.fov=f;c.updateProjectionMatrix()}}
    this.modT=(this.modT||0)+dt;const M={kozel:[p.lyuk[0]*.55+Math.sin(t*.3)*2,7.5,p.lyuk[1]+15,p.lyuk[0]*.6,.5,p.lyuk[1]*.5],lerak:[Math.sin(t*.25)*4,24,24.5,0,-.4,-1.6],megy:[Math.sin(t*.2)*.5,27.6,21.2,0,0,.55],vege:[9+Math.sin(t*.25)*3,6.6,4.5,8,1.2,-10]}[this.mod],k=this.mod==='megy'?2.2:1.3;this.cel??=new T.Vector3(M[3],M[4],M[5]);if(!this.kezd){this.kezd=1;c.position.set(M[0],M[1],M[2])}const e=Math.min(1,dt*k);c.position.x+=(M[0]-c.position.x)*e;c.position.y+=(M[1]-c.position.y)*e;c.position.z+=(M[2]-c.position.z)*e;this.cel.x+=(M[3]-this.cel.x)*e;this.cel.y+=(M[4]-this.cel.y)*e;this.cel.z+=(M[5]-this.cel.z)*e;c.lookAt(this.cel);if(this.razT>0){this.razT-=dt;c.position.y+=Math.sin(t*70)*this.razT*.25}
    this.fa.userData.frissit(t);this.lamp(t);this.kor(t);this.ho(t,V.set(0,14,0));this.r.frissit(dt);this.eg.frissit(t,c)}
  ures(){this.csapdak([]);this.jatekosok([]);this.ujra();this.kezd=0;this.cel=null}
}
