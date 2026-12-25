// A hógolyó-aknamező látványa: a hatpróba téli tava (falu, fények, figurák, pingvinek), rajta a nagy tábla.
// A padló és a számok egy vászonra rajzolt kép, a még fel nem ásott mezők domború hótömbök, a zászlók a gazdájuk színében.
import * as T from '../../vendor/three.module.js';import {Szin as Alap} from './hatproba-szin.js';import {anyag} from '../allatok.js';import {KONF} from '../vilag.js';
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color();
export const SZAMSZIN=['','#1d5fd6','#178a3a','#d92b3f','#6a2fb0','#b5560c','#0d8f94','#222a44','#555d75'];
const ALAK=.66,EGY=128;

export class Szin extends Alap{
  constructor(){super();const sc=this.sc;
    this.vaszon=document.createElement('canvas');this.vaszon.width=15*EGY;this.vaszon.height=8*EGY;this.tex=new T.CanvasTexture(this.vaszon);this.tex.colorSpace=T.SRGBColorSpace;this.tex.anisotropy=4;
    this.tabla=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:this.tex,toneMapped:false}));this.tabla.rotation.x=-Math.PI/2;this.tabla.position.y=.012;this.tabla.visible=false;sc.add(this.tabla);
    const tomb=(g,a,n,arny=true)=>{const q=new T.InstancedMesh(g,a,n);q.castShadow=arny;q.receiveShadow=true;q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(T.DynamicDrawUsage);q.setColorAt(0,C.set(0xffffff));sc.add(q);return q};
    // lekerekített hótömb a fel nem ásott mezőkre
    const k=new T.Shape(),w=.5,r=.16;k.moveTo(-w+r,-w);k.lineTo(w-r,-w);k.quadraticCurveTo(w,-w,w,-w+r);k.lineTo(w,w-r);k.quadraticCurveTo(w,w,w-r,w);k.lineTo(-w+r,w);k.quadraticCurveTo(-w,w,-w,w-r);k.lineTo(-w,-w+r);k.quadraticCurveTo(-w,-w,-w+r,-w);
    const hg=new T.ExtrudeGeometry(k,{depth:.14,bevelEnabled:true,bevelSize:.035,bevelThickness:.07,bevelSegments:2});hg.rotateX(-Math.PI/2);
    this.ho2=tomb(hg,new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),120,false);
    this.rud=tomb(new T.CylinderGeometry(.06,.06,1.3,6),anyag(0x5a3a2c),120);
    const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array([0,1.3,0, .75,1.05,0, 0,.8,0]),3));lg.computeVertexNormals();
    this.lap=tomb(lg,new T.MeshStandardMaterial({color:0xffffff,roughness:.6,side:T.DoubleSide,emissive:0x222222}),120);
    this.golyocska=tomb(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.9,flatShading:true}),120);
    // ki melyik mezőn áll
    this.jelzo=tomb(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.34,depthWrite:false}),32,false);
    this.sully=new Float32Array(120);this.valt=-1;this.tablakesz=null}
  tablaRajz(b){const{n,m}=b,g=this.vaszon.getContext('2d'),w=this.vaszon.width/n,h=this.vaszon.height/m;g.textAlign='center';g.textBaseline='middle';
    for(const c of b.c){const x=c.i*w,y=(m-1-c.j)*h;g.fillStyle=(c.i+c.j)%2?'#b9d2f4':'#aac6ee';g.fillRect(x,y,w,h);
      if(c.nyitva){g.fillStyle=(c.i+c.j)%2?'#fdfbf4':'#f3efe4';g.fillRect(x+3,y+3,w-6,h-6);
        if(c.akna){g.fillStyle='#8fb4e8';g.beginPath();for(let i=0;i<18;i++){const a=i/18*6.283,r=(i%2?.2:.42)*w;g.lineTo(x+w/2+Math.cos(a)*r,y+h/2+Math.sin(a)*r*h/w)}g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+w/2,y+h/2,w*.13,0,7);g.fill()}
        else if(c.szam){g.font=`900 ${h*.74}px system-ui,sans-serif`;g.lineWidth=h*.09;g.strokeStyle='#fff';g.strokeText(c.szam,x+w/2,y+h*.54);g.fillStyle=SZAMSZIN[c.szam];g.fillText(c.szam,x+w/2,y+h*.54)}}}
    this.tex.needsUpdate=true}
  // a tábla nullázása (új kör, új tábla): a hótömbök egyből a helyükön
  ujTabla(){this.valt=-1;this.sully.fill(0);this.elso=true}
  palya(p){super.palya('');if(!this.tabla)return;/* az ős építése közben is meghívja */this.tabla.visible=false;this.tablakesz=null;this.ho2.count=this.rud.count=this.lap.count=this.golyocska.count=this.jelzo.count=0;this.ujTabla();if(p)this.tabla.visible=true}
  puff(x,y,db,o){super.puff(x,y,db,o)}
  bumm(x,y){this.r.szor(V.set(x,.8,-y),60,{szin:[0xffffff,0xdff0ff,0xb8d8ff],ero:9,fel:11,m:.42,elet:1.3,szorodas:.8})}
  asas(x,y){this.r.szor(V.set(x,.3,-y),14,{szin:[0xffffff,0xdfeaff],ero:3,fel:5,m:.2,elet:.6,szorodas:.8})}
  unnep(){for(let i=0;i<5;i++)this.r.szor(V.set((Math.random()-.5)*26,8,(Math.random()-.5)*12),24,{szin:KONF,ero:6,fel:5,m:.24,elet:2.2,lap:1,szorodas:2})}
  rajzol(b,dt,mod){super.rajzol(b,dt,mod);const{n,m,a}=b;this.tabla.visible=true;this.tabla.scale.set(n*a,m*a,1);
    if(this.valt!==b.valt){this.valt=b.valt;this.tablaRajz(b)}
    let h=0,f=0,gl=0;
    b.c.forEach((c,i)=>{const cel=c.nyitva?1:0;if(this.elso)this.sully[i]=cel;else this.sully[i]+=(cel-this.sully[i])*Math.min(1,dt*9);const s=this.sully[i];
      if(s<.97){M.compose(V.set(c.x,.02-s*.3,-c.y),Q.identity(),S.set(a*.88*(1-s*.5),1-s*.7,a*.88*(1-s*.5)));this.ho2.setMatrixAt(h,M);this.ho2.setColorAt(h,C.set(c.arany?0xffbe1f:(c.i+c.j)%2?0x86b2f2:0x739fe6));h++}
      if(c.zaszlo){const G=this.f.get(c.zaszlo),x=c.x-a*.2,y=-c.y-a*.1;this.rud.setMatrixAt(f,M.compose(V.set(x,.85,y),Q.identity(),S.set(1,1,1)));this.lap.setMatrixAt(f,M.compose(V.set(x,.2,y),Q.setFromEuler(E.set(0,Math.sin(this.t*4+i)*.25,0)),S.set(1,1,1)));this.lap.setColorAt(f,G?G.c:C.set(0xe8384f));f++;
        this.golyocska.setMatrixAt(gl,M.compose(V.set(c.x+a*.14,.4,-c.y+a*.12),Q.identity(),S.setScalar(.27)));gl++}});
    this.elso=false;
    this.ho2.count=h;this.rud.count=this.lap.count=f;this.golyocska.count=gl;for(const q of[this.ho2,this.rud,this.lap,this.golyocska]){q.instanceMatrix.needsUpdate=true}this.ho2.instanceColor.needsUpdate=this.lap.instanceColor.needsUpdate=true;
    let j=0;for(const p of b.k){const G=this.f.get(p.id);if(!G)continue;G.scale.setScalar(ALAK);if(p.all==='kabult'&&!p.lok)G.rotation.z=Math.sin(this.t*9)*.25;if(p.all==='kabult')G.rotation.z=Math.sin(this.t*12)*.3;if(p.all==='as')G.rotation.x=.55+Math.sin(this.t*30)*.25;if(p.all==='zar'){G.rotation.x=.3;G.position.x+=Math.sin(this.t*45)*.05}
      const c=b.cella(p.x,p.y);if(c&&j<32){this.jelzo.setMatrixAt(j,M.compose(V.set(c.x,c.nyitva?.03:.25,-c.y),Q.identity(),S.set(a*.9,1,a*.9)));this.jelzo.setColorAt(j,G.c);j++}}
    this.jelzo.count=j;this.jelzo.instanceMatrix.needsUpdate=true;this.jelzo.instanceColor.needsUpdate=true}
  fejhely(id,v){const G=this.f.get(id);if(!G)return null;return v.set(G.position.x,G.position.y+2.9,G.position.z)}
}
