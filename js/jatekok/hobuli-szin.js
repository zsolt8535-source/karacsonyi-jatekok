// A Hóbuli színpada: karácsonyi havas udvar, a játékosok figurái, a Mikulás, a nagyi és a nagypapa, részecskék, időzítések.
// A hét „tilos” tárgy és a hozzájuk tartozó butaságok a hobuli-butasag.js-ben vannak.
import * as T from '../../vendor/three.module.js';import {eg,hoeses,fenyok,fenykorok,egok,fuzer,Reszek,KONF,hegyek} from '../vilag.js';import {m,anyag} from '../allatok.js';
import {allat,mikulas,nagyszulo,eldob,SZINES,gomb,gombK,HO} from './hobuli-alakok.js';import {Butasagok} from './hobuli-butasag.js';import {Meglepetesek} from './hobuli-meglepetes.js';
const V=new T.Vector3(),vel=(a,b)=>a+Math.random()*(b-a),lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const kep=(w,f)=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const pacni=(szin)=>kep(128,g=>{const a=g.createRadialGradient(64,64,6,64,64,62);a.addColorStop(0,szin+'ee');a.addColorStop(.6,szin+'99');a.addColorStop(1,szin+'00');g.fillStyle=a;g.fillRect(0,0,128,128)});

export class Szin{
  constructor(){const sc=this.sc=new T.Scene();this.cam=new T.PerspectiveCamera(36,innerWidth/innerHeight,1,2000);this.t=0;this.jatekos=new Map();this.sor=[];this.animok=[];this.tiszta={};this.golyok=[];this.razas=0;this.hang=()=>{};
    this.eg=eg(sc,{fent:0x0a1244,kozep:0x2f3796,lent:0xf59a94,kod:0x7f80cc,kodE:.0105,hold:[.3,.13,-.95]});{const n=this.eg.nap,s=n.shadow.camera;n.color.set(0xffdcb8);n.position.set(-15,30,20);s.left=-21;s.right=21;s.top=17;s.bottom=-15;s.near=1;s.far=80}this.ho=hoeses(sc,600,40);
    const fold=new T.Mesh(new T.PlaneGeometry(1600,1200).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x8f9fe0,roughness:1}));fold.position.y=-.08;fold.receiveShadow=true;sc.add(fold);
    const talaj=kep(512,(g,w)=>{g.fillStyle='#d9e6ff';g.fillRect(0,0,w,w);for(let i=0;i<220;i++){const x=(i*397)%w,y=(i*251)%w,r=10+(i*53)%34,a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,i%3?'#ffffffcc':'#aec3f0aa');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)}});
    const ter=new T.Mesh(new T.CircleGeometry(1,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:talaj,roughness:1}));ter.scale.set(18,1,11);ter.receiveShadow=true;sc.add(ter);
    // háttér: fenyők, égősor, hóbuckák, távoli hegyek
    const f=[];for(let i=0;i<17;i++)f.push({x:-24+i*3+(i%2),y:-.05,z:-13-(i%3)*2.2,s:1.25+(i%3)*.26,l:i%2});for(const s of [-1,1])for(let i=0;i<4;i++)f.push({x:s*(17+(i%2)*3),y:-.05,z:-7+i*3.4,s:1.25+(i%3)*.2,l:1});
    for(let i=0;i<38;i++){const z=-31-(i*17%38)*1.5;f.push({x:((i*23%38)/19-1)*(24-z*.66),y:-.05,z,s:1.3+(i%5)*.22})}/* távoli erdő */this.lamp=fenyok(sc,f);for(const o of sc.children)if(!o.isLight)o.castShadow=false;
    const fz=[...fuzer({x:-16,y:7.8,z:-11},{x:-5,y:9.8,z:-11},14),...fuzer({x:-5,y:9.8,z:-11},{x:5,y:9.8,z:-11},13),...fuzer({x:5,y:9.8,z:-11},{x:16,y:7.8,z:-11},14)];egok(sc,fz,.17);this.fk=fenykorok(sc,fz.map(o=>({...o,s:1.6})));
    for(const [x,z,s] of [[-15,-3,2],[15.5,-2,2.3],[-14,6,1.4],[14.5,6.5,1.7],[-7,-11,2.4],[8,-11.2,2]]){const q=m(gomb,anyag(HO,{roughness:1}),x,-.3,z,s,s*.55,s,sc);q.castShadow=false}
    hegyek(sc,620,40,.42);
    this.r=new Reszek(sc,800);
    this.korong=new T.CircleGeometry(1,24).rotateX(-Math.PI/2);this.arnyM=new T.MeshBasicMaterial({color:0x34498f,transparent:true,opacity:.2,depthWrite:false});
    const golyoM=new T.MeshStandardMaterial({color:0xffffff,roughness:.6,emissive:0x333a55});this.keszlet=Array.from({length:16},()=>{const o=new T.Mesh(gomb,golyoM);o.visible=false;sc.add(o);return o});
    // felhők, hangjegyek: előre elkészített készlet
    const spr=(tex,n)=>{const l=Array.from({length:n},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex[0],transparent:true,depthWrite:false,toneMapped:false}));s.visible=false;s.renderOrder=8;sc.add(s);return{s,e:0}});l.i=0;l.tex=tex;return l};
    this.szinek={zold:pacni('#9be03a'),bors:pacni('#8a6f52'),ho:pacni('#f2f7ff'),bofi:pacni('#c9b23a')};
    this.felho=spr([this.szinek.zold],90);
    this.jegy=spr(['♪','♫','♬'].map((j,i)=>kep(96,g=>{g.font='bold 78px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#14204a';g.strokeText(j,48,52);g.fillStyle=['#ffd23d','#ff7ae0','#6fe3ff'][i];g.fillText(j,48,52)})),30);
    const csM=anyag(0xffd23d,{emissive:0xffb000,emissiveIntensity:1.2}),csG=new T.OctahedronGeometry(1);this.fejCsillag=()=>{const g=new T.Group();for(let i=0;i<3;i++){const q=new T.Mesh(csG,csM);q.position.set(Math.cos(i*2.094),0,Math.sin(i*2.094));q.scale.set(.26,.36,.12);g.add(q)}g.visible=false;return g};
    // a felnőttek, akikkel megesnek a dolgok
    this.miki=this.ujSzereplo(mikulas(),-6.6,-4.2,1.2);this.nagyi=this.ujSzereplo(nagyszulo(true),-14.4,-3.6,1.2);this.papa=this.ujSzereplo(nagyszulo(false),14.6,-3.8,1.2);this.felnottek=[this.miki,this.nagyi,this.papa];
    this.b=new Butasagok(this);this.meg=new Meglepetesek(this);this.fok={p:new T.Vector3(),k:0,cel:0};this.nezo=new T.Vector3();this.kamera()}
  // a kamera ráközelít egy pontra (0–1 erősséggel), null: vissza a teljes képre
  kozelit(p,k){if(p){this.fok.p.copy(p);this.fok.cel=k}else this.fok.cel=0}
  // egy szereplő: kívül a hely, belül a közepe körül forgatható test
  szereplo(a,x,z,alap,fajta){const hely=new T.Group(),forgo=new T.Group(),belso=new T.Group();forgo.position.y=1.7;belso.position.y=-1.7;belso.add(a.G);forgo.add(belso);hely.add(forgo);
    const arny=new T.Mesh(this.korong,this.arnyM);this.sc.add(hely,arny);const csillag=this.fejCsillag();this.sc.add(csillag);
    const sapka=new T.Group();for(const [sx,sy,sz,r] of [[0,0,0,.62],[-.45,-.12,.1,.34],[.45,-.1,.05,.36],[.1,.26,0,.36],[0,-.14,-.42,.36],[0,-.16,.45,.3]])m(gombK,anyag(HO,{roughness:1}),sx,sy,sz,r,r*.72,r,sapka);sapka.position.y=a.fejTeto;sapka.visible=false;a.fej.add(sapka);
    const bucka=m(gomb,anyag(HO,{roughness:1}),0,0,0,1,.5,1);bucka.visible=false;this.sc.add(bucka);
    return{...a,hely,forgo,arny,csillag,sapka,bucka,fajta,alap,x,z,hx:x,hz:z,ox:x,oz:z,mx:x,mz:z,y:0,vy:0,ry:-x*.025,t:{},d:{},ido:Math.random()*9}}
  ujSzereplo(a,x,z,alap){return this.szereplo(a,x,z,alap,'felnott')}
  torol(s){this.sc.remove(s.hely,s.arny,s.csillag,s.bucka);eldob(s.G)}
  get mind(){return[...this.jatekos.values(),...this.felnottek]}
  // --- a játékosok az előtérben: létszámtól függő méret, egy vagy két sorban
  jatekosok(js){const van=new Set(js.map(j=>j.k));for(const[k,s]of this.jatekos)if(!van.has(k)){this.poff(s,24);this.torol(s);this.jatekos.delete(k)}
    const n=js.length,alap=n<=1?1.3:n<=3?1.18:n<=6?1.02:n<=10?.92:.82,sorok=n<=5?1:2,z=sorok===1?[5.3]:[3.8,6.6];let i=0;
    for(let r=0;r<sorok;r++){const db=Math.round((n-i)/(sorok-r)),koz=Math.min(alap*3.2,(sorok===1?11:14)/Math.max(1,db-1));
      for(let k=0;k<db;k++,i++){const j=js[i],x=(k-(db-1)/2)*koz+(sorok>1?(r?.25:-.25)*koz:0),kulcs=j.faj+j.szin;let s=this.jatekos.get(j.k);
        if(s&&s.kulcs!==kulcs){this.torol(s);s=null}
        if(!s){s=this.szereplo(allat(j.faj,j.szin),x,z[r],alap,'jatekos');s.id=j.k;s.kulcs=kulcs;s.y=7;s.akt=this.t+3;this.jatekos.set(j.k,s);
          const gy=new T.Mesh(this.korong,new T.MeshBasicMaterial({color:j.szin,transparent:true,opacity:.75,depthWrite:false,toneMapped:false}));s.hely.add(gy);gy.position.y=.06;gy.scale.set(1.25,1,1.25)}
        s.hx=s.ox=x;s.hz=s.oz=z[r];s.alap=alap;s.ry=-x*.025}}}
  urit(){this.b.alaphelyzet();this.meg.urit();this.fok.k=this.fok.cel=0;this.jatekos.forEach(s=>this.torol(s));this.jatekos.clear();this.sor.length=0;this.animok.length=0;this.golyok.length=0;this.tiszta={};this.razas=0;for(const o of this.keszlet)o.visible=false;
    for(const s of this.felnottek){s.t={};s.y=s.vy=0;s.x=s.hx;s.z=s.hz;s.hely.visible=s.arny.visible=true;s.sapka.visible=s.bucka.visible=s.csillag.visible=false}for(const l of [this.felho,this.jegy])for(const p of l){p.e=0;p.s.visible=false}}
  // --- időzítés: a kulccsal jelölt sorozat egyben félbeszakítható (ha ugyanazt újra megnyomják)
  indul(s,nev,ido){s.t[nev]=s.d[nev]=ido}
  kesobb(mp,f,k){this.sor.push({t:mp,f,k})}
  anim(k,ido,f,vege){this.animok.push({k,ido,f,vege,t:0})}
  // „vegul”: a sorozat rendrakása; lefut a végén, vagy azonnal, ha közben félbeszakítják (a folytatások akkor elmaradnak)
  vegul(k,ido,f){this.tiszta[k]=f;this.kesobb(ido,()=>{delete this.tiszta[k];f()},k)}
  megszakit(k){this.sor=this.sor.filter(q=>q.k!==k);this.animok=this.animok.filter(a=>a.k!==k);this.golyok=this.golyok.filter(g=>g.k!==k||(g.o.visible=false));const f=this.tiszta[k];delete this.tiszta[k];f?.()}
  // ív két pont között
  iv(o,a,b,q,h){o.position.lerpVectors(a,b,q);o.position.y+=Math.sin(q*Math.PI)*h}
  dob(honnan,cel,ido,meret,talalat,k){const o=this.keszlet.find(x=>!x.visible);if(!o)return talalat?.();o.visible=true;o.scale.setScalar(meret);o.position.copy(honnan);this.golyok.push({o,honnan:honnan.clone(),cel:cel.clone(),t:0,ido,talalat,k})}
  felhozik(p,tex,{m:meret=1.6,v=new T.Vector3(),ido=1.8}={}){const q=this.felho[this.felho.i++%this.felho.length];q.e=q.d=ido;q.s.material.map=this.szinek[tex];q.s.visible=true;q.s.position.copy(p);q.vx=v.x;q.vy=v.y;q.vz=v.z;q.m=meret}
  poff(s,db=16){this.r.szor(V.set(s.x,.5,s.z),db,{ero:5,fel:5,m:.28,elet:.8})}
  csillam(p,db=30){this.r.szor(p,db,{szin:KONF,lap:1,ero:7,fel:8,m:.36,elet:1.5})}
  fejHely(s,plusz=0){return new T.Vector3(s.x,s.y+3*(s.skala||s.alap)+plusz,s.z)}
  megy(s,x,z,ido){s.mx=x;s.mz=z;this.indul(s,'megy',ido);if(s.y===0)s.vy=6}
  koruliek(s,f,hatar=7){const l=this.mind.filter(x=>x!==s).map(x=>({x,t:Math.hypot(x.x-s.x,x.z-s.z)})).sort((a,b)=>a.t-b.t);l.forEach(({x,t},i)=>{if(i>1&&t>hatar)return;f(x,i,t)})}
  orrBefogas(s,k){this.koruliek(s,(x,i,t)=>this.kesobb(.3+t*.04,()=>{this.indul(x,'orr',2);delete x.t.tanc},k))}
  // --- ráadás viccek, ha ugyanazt újra és újra megnyomják
  vicc(s,n){const f=(n-2)%4;if(f===0){this.csillam(this.fejHely(s,.5));this.hang('csiri')}
    if(f===1){this.hang('fing');this.indul(s,'nevet',1.4);const k=s.skala||s.alap;for(let i=0;i<14;i++){const o=i%2?1:-1;this.felhozik(V.set(s.x+o*vel(.3,.9)*k,s.y+vel(.3,1.2)*k,s.z+vel(-.3,.6)),'zold',{m:vel(1.3,2.2)*k,v:new T.Vector3(o*vel(.8,3.6),vel(.1,1.4),vel(-.2,1)),ido:vel(1.5,2.3)})}this.orrBefogas(s,'vicc')}
    if(f===2){this.hang('tancdal');this.mind.forEach((x,i)=>this.kesobb(i*.08,()=>{this.indul(x,'tanc',3.6);x.stilus=i%3},'vicc'))}
    if(f===3){this.indul(s,'orias',3.8);this.hang('nagy');this.csillam(this.fejHely(s));this.kesobb(3.65,()=>{this.hang('pukk');this.csillam(this.fejHely(s),45)},'vicc')}}
  // --- mozgatás
  mozog(s,dt){const t=(s.ido+=dt),T0=s.t,D=s.d;for(const k in T0){T0[k]-=dt;if(T0[k]<=0)delete T0[k]}const p=k=>1-T0[k]/D[k],be=(k,gy=.18)=>lim(Math.min((D[k]-T0[k])/gy,T0[k]/gy));
    if(s.y>0||s.vy>0){s.vy-=28*dt;s.y+=s.vy*dt;if(s.y<=0){if(s.vy<-6){this.r.szor(V.set(s.x,.3,s.z),12,{ero:4,fel:3,m:.22,elet:.6});this.indul(s,'lapul',.22)}s.y=0;s.vy=0}}
    const gy=Math.min(1,dt*(T0.megy?9:4));s.x+=((T0.megy?s.mx:s.hx)-s.x)*gy;s.z+=((T0.megy?s.mz:s.hz)-s.z)*gy;
    const {test,fej,kar,lab,szem,forgo,hely}=s;let rx=0,ry=s.ry,rz=0,ly=0,sy=1,sx=1;
    test.position.y=Math.sin(t*2.4)*.04;test.rotation.set(0,0,0);test.scale.set(1,1,1);fej.rotation.set(Math.sin(t*1.1)*.05,Math.sin(t*.7)*.2,0);
    kar.forEach((k,i)=>{const o=i?1:-1;k.scale.setScalar(1);k.rotation.set(Math.sin(t*2+i)*.08,0,s.alapZ(o)+Math.sin(t*1.7+i)*.05)});lab.forEach(l=>l.rotation.set(0,0,0));
    let pislog=(t%3.7)<.12?.14:1;if(s.farok)s.farok.rotation.y=Math.sin(t*4)*.3;
    if(T0.meglep){fej.rotation.x=-.42*be('meglep');kar.forEach((k,i)=>k.rotation.z=s.alapZ(i?1:-1)+(i?1:-1)*1.7*be('meglep'))}
    if(T0.nevet){const f=be('nevet');test.position.y=Math.abs(Math.sin(t*13))*.22*f;fej.rotation.x=-.25*f;fej.rotation.z=Math.sin(t*9)*.16*f;pislog=.14}
    if(T0.tanc){const f=be('tanc',.3),st=s.stilus||0;test.position.y=Math.abs(Math.sin(t*7.5))*.35*f;fej.rotation.z=Math.sin(t*7.5)*.28*f;
      if(st===0)ry+=(t*5.5)%6.283*f;else ry+=Math.sin(t*(st===1?5:3.7))*(st===1?.9:.45)*f;rz=Math.sin(t*7.5)*(st===2?.22:.1)*f;
      kar.forEach((k,i)=>{const o=i?1:-1;k.rotation.set(0,0,o*(st===2&&i?.7:2.3)+Math.sin(t*9+i*3)*.55)});lab.forEach((l,i)=>l.rotation.x=Math.max(0,Math.sin(t*7.5+i*Math.PI))*-.9*f);
      if(Math.random()<dt*1.4){const q=this.jegy[this.jegy.i++%this.jegy.length];q.e=q.d=1.5;q.s.material.map=this.jegy.tex[Math.random()*3|0];q.s.position.copy(this.fejHely(s,.6));q.s.position.x+=vel(-1.2,1.2);q.vx=vel(-.7,.7);q.vy=vel(1.5,2.6);q.vz=0;q.m=vel(.9,1.3);q.s.visible=true}}
    if(s.y>.25){kar.forEach((k,i)=>k.rotation.set(0,0,(i?1:-1)*2.6));lab.forEach(l=>l.rotation.x=-.55)}
    if(T0.dobas){const q=p('dobas');kar[1].rotation.set(-2.9+q*3.6,0,.25);test.rotation.x=(q-.4)*.3}
    if(T0.razas){const f=be('razas',.2);kar.forEach((k,i)=>k.rotation.set((-1.6+Math.sin(t*22)*.45)*f,0,(i?1:-1)*.25));rz=Math.sin(t*22)*.09*f;fej.rotation.z=Math.sin(t*22)*.12*f}
    if(T0.eszik){kar.forEach((k,i)=>k.rotation.set(-2.2+Math.sin(t*14+i*3)*.4,0,(i?-1:1)*.35));fej.rotation.x=.18+Math.sin(t*18)*.2;pislog=.3}
    if(T0.has){const f=be('has',.5),n=s.hasNagy||.9;test.scale.set(1+n*f,1+n*.35*f,1+n*f);kar.forEach((k,i)=>k.rotation.set(-.7,0,(i?1:-1)*(.9+Math.sin(t*5)*.1)));pislog=.3;fej.rotation.z=Math.sin(t*3)*.14}
    if(T0.tusszent){const el=D.tusszent-T0.tusszent;if(el<.95){const f=Math.min(1,el/.9);fej.rotation.x=-.75*f+Math.sin(t*30)*.05*f;test.rotation.x=-.25*f;pislog=f>.3?.14:1;kar.forEach((k,i)=>k.rotation.z=s.alapZ(i?1:-1)+(i?1:-1)*f)}else{const f=Math.max(0,1-(el-.95)/.6);fej.rotation.x=.85*f;test.rotation.x=.5*f;pislog=.14}}
    if(T0.tapogat){const f=be('tapogat');kar.forEach((k,i)=>k.rotation.set((-2.1+Math.sin(t*12+i*2)*.25)*f,0,(i?-1:1)*.4*f));fej.rotation.y=Math.sin(t*9)*.45*f}
    if(T0.orr){const f=be('orr',.2),k=kar[1],h=s.kez(1),c=s.orr(1).sub(s.vall(1));k.rotation.set(0,0,s.alapZ(1));const q=new T.Quaternion().setFromUnitVectors(h.clone().normalize(),c.clone().normalize());k.quaternion.slerp(q,f);k.scale.set(1+.15*f,1+(c.length()/h.length()-1)*f,1+.15*f);
      kar[0].rotation.set(-1.2+Math.sin(t*16)*.5,0,-.9);fej.rotation.y=Math.sin(t*13)*.24*f;pislog=.14;rx-=.16*f}
    if(T0.porog){const q=p('porog');ry+=(1-(1-q)**3)*Math.PI*(s.y>0?2:6)}
    if(T0.bukfenc)rx-=p('bukfenc')*Math.PI*2;
    if(T0.fenek){const f=be('fenek',.2);rx-=.42*f;rz+=Math.sin(t*7)*.14*f;ly-=.6*f;sy*=1-.1*f;sx*=1+.08*f;lab.forEach((l,i)=>l.rotation.x=(-1.45+Math.sin(t*9+i*2)*.18)*f);kar.forEach((k,i)=>k.rotation.set(0,0,(i?1:-1)*(1.1+Math.sin(t*11)*.3)));fej.rotation.z=Math.sin(t*5)*.25*f;pislog=.3}
    if(T0.bucka){const f=be('bucka',.25),k=s.skala||s.alap;s.bucka.visible=true;s.bucka.position.set(s.x,.2,s.z+.2);s.bucka.scale.set(1.75*k*f,1.35*k*f,1.55*k*f);kar.forEach((q,i)=>q.rotation.set(0,0,(i?1:-1)*(2.2+Math.sin(t*14+i*2)*.5)));fej.rotation.y=Math.sin(t*10)*.4}else s.bucka.visible=false;
    if(T0.sapka){s.sapka.visible=true;s.sapka.scale.setScalar(lim((D.sapka-T0.sapka)/.12,.2,1));if(T0.sapka<.9)fej.rotation.z=Math.sin(t*26)*.3;else pislog=.3}else s.sapka.visible=false;
    if(T0.lapul){const q=Math.sin(p('lapul')*Math.PI);sy*=1-.24*q;sx*=1+.17*q}
    // futás, fakanalas kergetés, és amikor a hógolyó palacsintává lapít
    if(T0.fut||T0.kanalaz){test.position.y=Math.abs(Math.sin(t*15))*.26;lab.forEach((l,i)=>l.rotation.x=Math.sin(t*15+i*Math.PI)*.95);kar.forEach((k,i)=>k.rotation.set(Math.sin(t*15+i*Math.PI)*.7,0,(i?1:-1)*(T0.fut?2.3:.8)));if(T0.kanalaz){kar[1].rotation.set(-.2,0,2.5+Math.sin(t*14)*.55);fej.rotation.z=Math.sin(t*14)*.12}}
    if(T0.palacsinta){const el=D.palacsinta-T0.palacsinta,f=el<.1?el/.1:T0.palacsinta>.5?1:Math.cos((.5-T0.palacsinta)*19)*T0.palacsinta*2;sy*=1-.87*f;sx*=1+.7*f;if(f>.5){pislog=.14;kar.forEach((k,i)=>k.rotation.set(0,0,(i?1:-1)*1.7))}}
    let nagy=1;if(T0.orias){const el=D.orias-T0.orias,f=el<.45?1+Math.sin(lim(el/.45)*Math.PI)*.18-(1-lim(el/.45)):lim(T0.orias/.16);nagy=1+1*lim(f,0,1.2)}
    const sk=s.skala=s.alap*nagy;szem.forEach(q=>q.scale.y=pislog);
    hely.position.set(s.x,(s.y+ly)*Math.min(1.4,sk),s.z);hely.scale.set(sk*sx,sk*sy,sk*sx);hely.rotation.y=ry;forgo.rotation.set(rx,0,rz);
    s.arny.position.set(s.x+.2,.04,s.z+.2);const a=1.05*sk*(1-Math.min(.5,s.y*.07));s.arny.scale.set(a,1,a);
    if(T0.szedul){s.csillag.visible=true;s.csillag.position.copy(this.fejHely(s,.9*sk));s.csillag.rotation.y=t*6;s.csillag.scale.setScalar(sk*.85)}else s.csillag.visible=false}
  frissit(dt){this.t+=dt;const t=this.t;
    for(let i=this.sor.length-1;i>=0;i--){const q=this.sor[i];if(!q)continue;if((q.t-=dt)<=0){this.sor.splice(i,1);q.f()}}
    for(const s of this.mind)this.mozog(s,dt);
    this.b.alap(dt);
    // az animációk a mozgás után futnak: amit ők állítanak (pl. lerepülő fej), az marad érvényben
    for(const a of [...this.animok]){if(!this.animok.includes(a))continue;a.t+=dt;const q=Math.min(1,a.t/a.ido);a.f(q,dt,a.t);if(q>=1){const i=this.animok.indexOf(a);if(i>=0){this.animok.splice(i,1);a.vege?.()}}}
    for(let i=this.golyok.length-1;i>=0;i--){const g=this.golyok[i];g.t+=dt;const q=Math.min(1,g.t/g.ido);this.iv(g.o,g.honnan,g.cel,q,3);
      if(q>=1){this.golyok.splice(i,1);g.o.visible=false;this.r.szor(g.cel,26,{ero:5,fel:4,m:.3,elet:.8});g.talalat?.()}}
    for(const [l,felhos] of [[this.felho,true],[this.jegy,false]])for(const p of l){if(!p.s.visible)continue;p.e-=dt;if(p.e<=0){p.s.visible=false;continue}const q=1-p.e/p.d;p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;if(felhos){p.vx*=1-dt*1.4;p.vy*=1-dt*.8;p.vz*=1-dt*1.4}
      p.s.scale.setScalar(p.m*(felhos?.5+q*1.3:Math.min(1,q*6)));p.s.material.opacity=Math.min(1,p.e/p.d*2.2)*(felhos?.95:1)}
    this.meg.frissit(dt);this.razas=Math.max(0,this.razas-dt*2.2);const F=this.fok;F.k+=(F.cel-F.k)*Math.min(1,dt*3.2);const L=this.nezo.set(0,3.4,-1.5);this.cam.position.copy(this.cel).sub(L).multiplyScalar(1-F.k*.45);L.lerp(F.p,F.k);this.cam.position.add(L);this.cam.position.x+=Math.sin(t*.17)*.5+Math.sin(t*47)*this.razas*.35;this.cam.position.y+=Math.sin(t*53)*this.razas*.45;this.cam.lookAt(L);
    this.eg.frissit(t,this.cam);this.ho(t,V.set(0,14,0));this.lamp(t);this.fk(t);this.r.frissit(dt)}
  // a játéktér szélességében mindig elfér, keskenyebb képernyőn hátrébb áll a kamera
  kamera(){const c=this.cam;c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();const d=Math.max(27,14.4/(Math.tan(c.fov*Math.PI/360)*c.aspect));this.cel=new T.Vector3(0,3.4+d*.29,-1.5+d*.957);c.position.copy(this.cel);c.lookAt(0,3.4,-1.5)}
}
