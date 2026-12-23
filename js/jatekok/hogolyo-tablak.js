// Névtáblák a figurák fölött: név, arckép, szívek. Úgy rendezi őket, hogy ne takarják egymást és az arcokat.
import * as T from '../../vendor/three.module.js';
const V=new T.Vector3(),LEHET=[];for(const y of [0,-.6,-1.15,-1.75,-2.4])for(const x of [0,.32,-.32,.62,-.62,.95,-.95])LEHET.push([x,y]);
// a kép tetején álló figura táblája mellé is kerülhet
for(const y of [.7,1.4])for(const x of [.85,-.85])LEHET.push([x,y]);
const atfed=(ax,ay,aw,ah,bx,by,bw,bh)=>{const x=Math.min(ax+aw,bx+bw)-Math.max(ax,bx),y=Math.min(ay+ah,by+bh)-Math.max(ay,by);return x>0&&y>0?x*y:0};
export class Tablak{
  constructor(api,szulo){this.api=api;this.doboz=api.el('div',{className:'htablak'});szulo.append(this.doboz);this.l=new Map();this.n=0;this.gatak=[]}
  uj(p){const el=this.api.el,e=el('div',{className:'htabla'});e.style.setProperty('--sz',p.szin);const sz=[0,1,2].map(()=>el('i',{textContent:'♥'})),al=el('small'),nev=el('b',{textContent:p.nev});e.append(p.arc,el('div',{},nev,el('span',{},...sz,al)));this.doboz.append(e);const o={e,sz,al,nev,w:0,h:0,dx:0,dy:0,cx:0,cy:0,i:0,elet:-1};this.l.set(p.id,o);return o}
  allapot(p,elet,szoveg,ki){const o=this.l.get(p.id)||this.uj(p);const k=elet+szoveg+ki;if(o.k===k)return o;o.k=k;o.sz.forEach((s,i)=>{s.className=i<elet?'':'ures';s.hidden=!!szoveg});o.al.textContent=szoveg;o.e.classList.toggle('hoember',!!szoveg);o.e.classList.toggle('ki',ki);o.w=0;return o}
  torol(id){this.l.get(id)?.e.remove();this.l.delete(id)}
  meret(){for(const o of this.l.values())o.w=0}
  // hely: [{id,x,y,z}] a figurák lába a világban; magas: a fej teteje fölötti pont
  rendez(hely,cam,dt){const w=innerWidth,h=innerHeight,kell=this.n++%3===0,fej=[],l=[];const px=h/2/Math.tan(cam.fov*Math.PI/360);
    for(const q of hely){const o=this.l.get(q.id);if(!o)continue;if(!o.w){o.w=o.e.offsetWidth;o.h=o.e.offsetHeight}V.set(q.x,q.y+q.m,q.z).project(cam);o.x=(V.x+1)/2*w;o.y=(1-V.y)/2*h;V.set(q.x,q.y+q.m*.66,q.z);const t=V.distanceTo(cam.position);V.project(cam);const r=px/t*1.02;fej.push([(V.x+1)/2*w-r,(1-V.y)/2*h-r*.9,r*2,r*1.9]);o.z=V.z;l.push(o)}
    if(kell){l.sort((a,b)=>a.z-b.z);const kesz=[];for(const o of l){let jo=0,jp=1e9;const T0=o.w*o.h;for(let i=0;i<LEHET.length;i++){const dx=LEHET[i][0]*o.w,dy=LEHET[i][1]*o.h,bx=o.x+dx-o.w/2,by=o.y+dy-o.h;let p=Math.abs(dx)*.55+Math.abs(dy)*.8-(i===o.i?o.h*.35:0);if(bx<4||bx+o.w>w-4)p+=900;if(by<2)p+=900;for(const k of kesz){const a=atfed(bx-3,by-3,o.w+6,o.h+6,k[0],k[1],k[2],k[3]);if(a)p+=250+a/T0*900}for(const f of fej){const a=atfed(bx,by,o.w,o.h,f[0],f[1],f[2],f[3]);if(a)p+=30+a/T0*700}for(const g of this.gatak){if(atfed(bx,by,o.w,o.h,g[0],g[1],g[2],g[3]))p+=900}if(p<jp){jp=p;jo=i}}
        o.i=jo;o.cx=LEHET[jo][0]*o.w;o.cy=LEHET[jo][1]*o.h;kesz.push([o.x+o.cx-o.w/2,o.y+o.cy-o.h,o.w,o.h])}}
    const e=Math.min(1,dt*13);for(const o of l){o.dx+=(o.cx-o.dx)*e;o.dy+=(o.cy-o.dy)*e;o.X=o.x+o.dx;o.Y=o.y+o.dy}
    // ami helycsere közben mégis összeérne, azt széttolja a rövidebb irányba
    for(let k=0;k<4;k++){let volt=false;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j],bx=(a.w+b.w)/2+3-Math.abs(a.X-b.X),q=(a.Y-a.h/2)-(b.Y-b.h/2),by=(a.h+b.h)/2+3-Math.abs(q);if(bx<=0||by<=0)continue;volt=true;if(by<=bx*1.4){const s=(q<0?-by:by)/2;a.Y+=s;b.Y-=s}else{const s=(a.X<b.X?-bx:bx)/2;a.X+=s;b.X-=s}}if(!volt)break}
    for(const o of l){o.X=Math.max(o.w/2+4,Math.min(w-o.w/2-4,o.X));o.dx=o.X-o.x;o.dy=o.Y-o.y;o.e.style.transform=`translate(${(o.x+o.dx-o.w/2).toFixed(1)}px,${(o.y+o.dy-o.h).toFixed(1)}px)`}}
  vege(){this.doboz.remove();this.l.clear()}
}
