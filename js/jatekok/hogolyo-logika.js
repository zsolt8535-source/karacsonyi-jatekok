// A hógolyócsata szabályai rajzolás nélkül. A pálya közepe a 0,0; x jobbra, y hátrafelé (a tévén felfelé).
export const W=16,H=9,FR=.7,GYUR=1,GYURH=2,LO=16,TAV=13,ELET=3;
const kozt=(a,b,c)=>Math.max(a,Math.min(b,c)),szog=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Fedezékek: hófal (két vége közti szakasz), hókupac és fenyő (kör). Mind megfogja a golyót.
const fal=(x,y,a,h)=>({t:'fal',x,y,a,h,r:.8}),kupac=(x,y,r)=>({t:'kupac',x,y,a:0,h:0,r}),fenyo=(x,y)=>({t:'fenyo',x,y,a:0,h:0,r:.72});
export const PALYAK=[
  [fal(-6.6,-.8,.3,2.2),fal(-1,3.7,-.1,1.8),fal(6.9,1.5,-.3,2.2),fal(1.2,-4.9,.08,2),fal(12.3,-2.8,1.5,1.4),fal(-12.4,-4.4,1.3,1.4),kupac(-10.6,3,1.5),kupac(-2,.2,1.3),kupac(4.2,-1.8,1.5),kupac(12.2,4.9,1.4),fenyo(-5.8,5),fenyo(2.9,2.1),fenyo(9.2,5.4),fenyo(-7,-5.4),fenyo(7.6,-5.4)],
  [fal(-4.2,2.4,-.5,1.9),fal(4.2,-2.4,-.5,1.9),fal(-11,-.4,1.35,1.9),fal(11,.4,1.35,1.9),fal(-3.6,-5.2,.05,1.7),fal(3.6,5.2,.05,1.7),kupac(0,.1,1.6),kupac(-8.2,5.4,1.4),kupac(8.2,-5.4,1.4),fenyo(4.2,1.9),fenyo(-4.4,-1.9),fenyo(-12.4,4.8),fenyo(12.4,-4.8),fenyo(-1.8,6.1),fenyo(10.9,5.4)],
  [fal(0,2.9,0,2.3),fal(0,-3.1,0,2.3),fal(-8,0,1.57,1.8),fal(8,0,1.57,1.8),fal(-11.6,5.6,.5,1.4),fal(11.6,-5.6,.5,1.4),kupac(-4.4,-5,1.4),kupac(4.4,5,1.4),kupac(-4.2,.4,1.2),kupac(4.4,-.6,1.2),fenyo(-6,5.4),fenyo(6.6,-4.6),fenyo(12.4,2.8),fenyo(-12.4,-3.2),fenyo(.2,0)]];
const vegek=o=>{const c=Math.cos(o.a)*o.h,s=Math.sin(o.a)*o.h;return{...o,x1:o.x-c,y1:o.y-s,x2:o.x+c,y2:o.y+s}};
// A pont távolsága a fedezék középvonalától; a legközelebbi pont a KP-ban marad
const KP=[0,0];const tav=(o,x,y)=>{const dx=o.x2-o.x1,dy=o.y2-o.y1,l=dx*dx+dy*dy,u=l?kozt(0,1,((x-o.x1)*dx+(y-o.y1)*dy)/l):0;KP[0]=o.x1+dx*u;KP[1]=o.y1+dy*u;return Math.hypot(x-KP[0],y-KP[1])};

// Két fedezék közti rés, illetve a rés a hófalig
const res=(a,b)=>{let m=1e9;for(let i=0;i<=6;i++){const u=i/6;m=Math.min(m,tav(b,a.x1+(a.x2-a.x1)*u,a.y1+(a.y2-a.y1)*u))}return m-a.r-b.r},szelRes=o=>Math.min(W-Math.max(Math.abs(o.x1),Math.abs(o.x2)),H-Math.max(Math.abs(o.y1),Math.abs(o.y2)))-o.r;
// Szellős pálya: mindig a legszorosabb helyen álló fedezék marad ki, amíg legfeljebb db darab van, és mindenhol kényelmesen el lehet férni
export const RES=2.6;function ritkit(l,db){l=[...l];for(;;){let ki=-1,m=1e9;l.forEach((o,i)=>{const t=l.map((b,j)=>j===i?1e9:Math.min(res(o,b),res(b,o))).sort((a,b)=>a-b),s=szelRes(o),q=Math.min(t[0],s>.4&&s<2?s:1e9)+t[1]*.01;if(q<m){m=q;ki=i}});if(l.length<=db&&m>=RES)return l;l.splice(ki,1)}}

export class Csata{
  // ids: [{id,robot,cs}] ; cs: 0 vagy 1 csapatjátéknál
  constructor(ids,{csapat=false,rnd=Math.random,palya}={}){Object.assign(this,{csapat,rnd,t:0,esem:[],golyok:[],vege:false,gs:0});const n=ids.length;
    // Mindig a teljes pálya: kevés játékosnál a kisebb pálya szűk volt, és üresen maradt a képernyő széle
    this.w0=this.w=W;this.h0=this.h=H;this.szukul=45;
    const tx=rnd()<.5?1:-1,ty=rnd()<.5?1:-1;this.akad=ritkit((PALYAK[palya??Math.floor(rnd()*PALYAK.length)]).map(o=>vegek({...o,x:o.x*tx,y:o.y*ty,a:o.a*tx*ty})),n<=4?4:n<=8?5:6);
    const csn=[0,0];this.k=ids.map((o,i)=>{let x,y;if(csapat){const db=ids.filter(q=>q.cs===o.cs).length,j=csn[o.cs]++,osz=Math.ceil(db/6),s=j%6,sor=Math.min(6,db-Math.floor(j/6)*6);x=(o.cs?1:-1)*(this.w*.86-Math.floor(j/6)*2.6);y=((s+.5)/sor-.5)*this.h*1.7}else{const a=i/n*6.283+.4;x=Math.cos(a)*this.w*.8;y=Math.sin(a)*this.h*.78}
      return this.uj(o,x,y,Math.atan2(-y,-x))});
    for(let i=0;i<30;i++)this.szetnyom()}
  uj(o,x,y,a){return{id:o.id,robot:!!o.robot,gep:!!o.robot,cs:this.csapat?o.cs:null,x,y,a,mx:0,my:0,vx:0,vy:0,kx:0,ky:0,elet:ELET,el:true,hoe:false,ved:2.5,lassu:0,lved:0,gyur:0,kert:0,dt0:9,tal:0,ki:0,gt:this.rnd()*.5,old:1,cel:null,ugr:0,ux:0,uy:0,vendeg:false}}
  // Aki menet közben lép be, hóemberként a szélről dobálhat a következő körig
  vendeg(id,cs){const p=this.uj({id,cs},0,this.h,-1.57);Object.assign(p,{el:false,hoe:true,vendeg:true,elet:0});p.x=(this.rnd()-.5)*this.w;this.szelre(p);p.a=Math.atan2(-p.y,-p.x);this.k.push(p);return p}
  j(id){return this.k.find(k=>k.id===id)}
  elok(cs){return this.k.filter(k=>k.el&&(cs===undefined||k.cs===cs))}
  ellen(a,b){return a!==b&&(!this.csapat||a.cs!==b.cs)}
  // A hóemberek helye: a hófal bal, hátsó és jobb oldala. Elöl nem állnak, mert ott eltakarnák a pályát.
  szelre(p){const X=this.w+1.3,Y=this.h+1.2;p.x=kozt(-X,X,p.x);p.y=kozt(-this.h*.4,Y,p.y);const b=X+p.x,j=X-p.x,f=Y-p.y;if(f<=b&&f<=j)p.y=Y;else p.x=b<j?-X:X}
  // Dobás kérése: ha még gyúrja, a gombnyomás 0,35 mp-ig érvényes marad. Aki nyomva tartja a gombot (tart), annál folyamatos.
  dobna(p){p.kert=.35}
  lato(x,y,X,Y){const d=Math.hypot(X-x,Y-y),n=Math.ceil(d/.5);for(let i=1;i<n;i++){const u=i/n,px=x+(X-x)*u,py=y+(Y-y)*u;for(const o of this.akad)if(tav(o,px,py)<o.r+.2)return false}return true}
  // Enyhe célzássegítés: ha a nézési irány közelében van valaki, odafordítja a dobást, és kicsit elé céloz
  celoz(p,a,kup){let jo=null,jp=1e9;for(const o of this.k){if(!o.el||!this.ellen(p,o))continue;const d=Math.hypot(o.x-p.x,o.y-p.y);if(d>TAV)continue;const ido=d/LO,X=o.x+o.vx*ido*.8,Y=o.y+o.vy*ido*.8,b=Math.atan2(Y-p.y,X-p.x),e=Math.abs(szog(b-a)),max=kup+Math.min(.5,FR/Math.max(1,d));if(e>max)continue;const pt=e*6+d*.12+(this.lato(p.x,p.y,X,Y)?0:4);if(pt<jp){jp=pt;jo=b}}return jo===null?a:a+szog(jo-a)}
  dob(p,a){p.kert=0;p.gyur=p.hoe?GYURH:GYUR;p.dt0=0;p.a=a;const r=FR+.25;this.golyok.push({n:++this.gs,ki:p,hoe:p.hoe,x:p.x+Math.cos(a)*r*.6,y:p.y+Math.sin(a)*r*.6,a,vx:Math.cos(a)*LO,vy:Math.sin(a)*LO,d:0,max:p.hoe?TAV+3:TAV,z:1.7});this.esem.push({t:'dob',id:p.id})}
  irany(p){const m=Math.hypot(p.mx,p.my);if(p.hoe){const b=Math.atan2(-p.y,-p.x);if(m<.3)return b;const a=Math.atan2(p.my,p.mx);return Math.abs(szog(a-b))<1.35?a:b}return m>.12?Math.atan2(p.my,p.mx):p.a}
  szetnyom(){const k=this.k;for(let i=0;i<k.length;i++){const a=k[i];if(!a.el)continue;for(let j=i+1;j<k.length;j++){const b=k[j];if(!b.el)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<FR*2){if(d<.01){dx=1;dy=0;d=1}const e=(FR*2-d)/2/d;a.x-=dx*e;a.y-=dy*e;b.x+=dx*e;b.y+=dy*e}}}
    for(const p of k){if(!p.el)continue;for(const o of this.akad){const d=tav(o,p.x,p.y),m=o.r+FR*.8;if(d<m){let dx=p.x-KP[0],dy=p.y-KP[1],l=d;if(l<.01){dx=-Math.sin(o.a);dy=Math.cos(o.a);l=1}p.x=KP[0]+dx/l*m;p.y=KP[1]+dy/l*m}}p.x=kozt(-this.w+FR,this.w-FR,p.x);p.y=kozt(-this.h+FR,this.h-FR,p.y)}}
  talal(p,g){const a=g.ki;
    if(p.ved>0){this.esem.push({t:'pajzs',id:p.id,x:g.x,y:g.y,z:g.z});return}
    p.kx=Math.cos(g.a)*7;p.ky=Math.sin(g.a)*7;
    if(g.hoe){if(p.lved>0){this.esem.push({t:'pajzs',id:p.id,x:g.x,y:g.y,z:g.z});return}p.lassu=1.8;p.lved=3.2;this.esem.push({t:'lassit',id:p.id,ki:a.id});return}
    p.elet--;p.ved=2;a.tal++;this.esem.push({t:'talalat',id:p.id,ki:a.id,elet:p.elet});if(p.elet<=0)this.kiesik(p,a)}
  kiesik(p,a){p.el=false;p.hoe=true;p.kiIdo=this.t;p.ki=a?.id;p.gyur=1.4;p.kert=0;p.ved=p.lassu=0;p.vx=p.vy=p.kx=p.ky=0;p.ux=p.x;p.uy=p.y;p.ugr=1;this.szelre(p);p.a=Math.atan2(-p.y,-p.x);this.esem.push({t:'ki',id:p.id,ki:a?.id,x:p.ux,y:p.uy})}
  // --- a gépi játékos
  gondol(p,dt){p.gt-=dt;if(p.gt>0)return;p.gt=.16+this.rnd()*.24;
    if(p.hoe){if(this.rnd()<.12)p.old=-p.old;const f=Math.abs(p.y-(this.h+1.2))<.1;p.mx=f?p.old*.5:0;p.my=f?0:p.old*.5;if(p.gyur<=0&&this.rnd()<.16){const c=this.elok().filter(o=>this.ellen(p,o)&&Math.hypot(o.x-p.x,o.y-p.y)<TAV);if(c.length){const o=c[Math.floor(this.rnd()*c.length)];this.dob(p,Math.atan2(o.y-p.y,o.x-p.x)+(this.rnd()-.5)*.35)}}return}
    let c=null,cp=1e9;for(const o of this.k){if(!o.el||!this.ellen(p,o))continue;const s=Math.hypot(o.x-p.x,o.y-p.y)+this.rnd()*4-(p.cel===o?2.5:0)+(o.ved>0?3:0);if(s<cp){cp=s;c=o}}p.cel=c;if(!c){p.mx=p.my=0;return}
    const d=Math.hypot(c.x-p.x,c.y-p.y),b=Math.atan2(c.y-p.y,c.x-p.x),lat=this.lato(p.x,p.y,c.x,c.y);if(this.rnd()<.1)p.old=-p.old;
    let ide=d>8.5||!lat?b+p.old*.5:d<4.5?b+Math.PI+p.old*.6:b+p.old*1.5;
    for(const g of this.golyok){if(!this.ellen(p,g.ki)||p.ved>0)continue;const dx=p.x-g.x,dy=p.y-g.y,e=(dx*g.vx+dy*g.vy)/LO,o=(dy*g.vx-dx*g.vy)/LO;if(e>0&&e<8&&Math.abs(o)<1.3&&this.rnd()<.6){ide=g.a+(o>0?1.57:-1.57);break}}
    let jo=ide,jp=-1e9;for(let i=0;i<12;i++){const a=ide+i*.5236,X=p.x+Math.cos(a)*1.5,Y=p.y+Math.sin(a)*1.5;let s=Math.cos(a-ide)*2;if(Math.abs(X)>this.w-.9)s-=2+Math.abs(X)-this.w;if(Math.abs(Y)>this.h-.9)s-=2+Math.abs(Y)-this.h;for(const o of this.akad){const q=tav(o,X,Y)-o.r-FR;if(q<0)s-=2.5-q}for(const o of this.k)if(o!==p&&o.el&&Math.hypot(o.x-X,o.y-Y)<1.7)s-=1;if(s>jp){jp=s;jo=a}}
    p.mx=Math.cos(jo)*.85;p.my=Math.sin(jo)*.85;
    if(p.gyur<=0&&lat&&d<11.5&&this.rnd()<.12){const i=d/LO*.7;this.dob(p,Math.atan2(c.y+c.vy*i-p.y,c.x+c.vx*i-p.x)+(this.rnd()+this.rnd()-1)*.72)}}
  // Tetszőleges hosszú időt kis lépésekben játszik le, ezért lassú gépen sem lassul a játék
  frissit(ido){for(let m=Math.min(ido,.5);m>1e-6&&!this.vege;m-=1/60)this.lepes(Math.min(m,1/60))}
  lepes(dt){this.t+=dt;const z=kozt(0,1,(this.t-this.szukul)/65),z2=kozt(0,1,(this.t-this.szukul-85)/30);this.w=this.w0+(8-this.w0)*z-2.4*z2;this.h=this.h0+(5-this.h0)*z-1.4*z2;
    if(z>0)this.akad=this.akad.filter(o=>{const be=Math.abs(o.x)<this.w-.4&&Math.abs(o.y)<this.h-.4;if(!be)this.esem.push({t:'elnyel',o});return be});
    for(const p of this.k){for(const q of ['ved','lassu','lved','gyur','kert'])if(p[q]>0)p[q]=Math.max(0,p[q]-dt);p.dt0+=dt;if(p.ugr>0){p.ugr=Math.max(0,p.ugr-dt/.8);this.szelre(p);continue}if(p.gep)this.gondol(p,dt);
      const m=Math.hypot(p.mx,p.my),jar=m>.32?Math.min(1,(m-.12)/.7):0,seb=(p.hoe?4.6:5.8)*(p.lassu>0?.45:1),q=jar?jar*seb/m:0,e=Math.min(1,dt*16);p.vx+=(p.mx*q-p.vx)*e;p.vy+=(p.my*q-p.vy)*e;const f=Math.exp(-dt*7);p.kx*=f;p.ky*=f;
      p.x+=(p.vx+p.kx)*dt;p.y+=(p.vy+p.ky)*dt;const ia=this.irany(p);if(p.dt0>.18)p.a+=szog(ia-p.a)*Math.min(1,dt*18);
      if(p.hoe)this.szelre(p);
      if((p.kert>0||p.tart&&!p.gep)&&p.gyur<=0)this.dob(p,this.celoz(p,ia,p.hoe?.75:.38))}
    this.szetnyom();
    const hk=this.k.filter(p=>p.hoe&&!p.ugr);for(let i=0;i<hk.length;i++)for(let j=i+1;j<hk.length;j++){const a=hk[i],b=hk[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<1.7){const s=(1.7-d)*Math.min(1,dt*6)/2,ux=d>.01?dx/d:1,uy=d>.01?dy/d:.3;a.x-=ux*s;a.y-=uy*s;b.x+=ux*s;b.y+=uy*s;this.szelre(a);this.szelre(b)}}
    for(const g of this.golyok){const l=LO*dt;g.d+=l;const u=g.d/g.max;g.z=1.7*(1-u*u)+.7*Math.sin(u*Math.PI);
      // két fél lépés: a gyors golyó így sem ugorhat át senkin
      for(let r=0;r<2&&!g.kesz;r++){g.x+=g.vx*dt/2;g.y+=g.vy*dt/2;let ki=null,kd=1.02;for(const p of this.k){if(!p.el||!this.ellen(g.ki,p))continue;const d=Math.hypot(p.x-g.x,p.y-g.y);if(d<kd){kd=d;ki=p}}if(ki){g.kesz=true;this.talal(ki,g);break}
        if(g.d>.8)for(const o of this.akad)if(tav(o,g.x,g.y)<o.r+.1){g.kesz=true;this.esem.push({t:'puff',x:g.x,y:g.y,z:g.z,o});break}}
      if(!g.kesz&&(g.d>=g.max||(Math.abs(g.x)>this.w+.5&&g.x*g.vx>0)||(Math.abs(g.y)>this.h+.5&&g.y*g.vy>0))){g.kesz=true;this.esem.push({t:'puff',x:g.x,y:g.y,z:Math.max(.2,g.z)})}}
    this.golyok=this.golyok.filter(g=>!g.kesz);
    const e=this.elok(),a=this.csapat?!e.some(p=>p.cs===0)||!e.some(p=>p.cs===1):e.length<=1;if(a||this.t>210||!e.some(p=>!p.robot)&&this.k.some(p=>!p.robot))this.vege=true}
  // Csapatjátékban a talpon maradt csapat nyer; ha lejár az idő vagy a gép maradt, a több szív dönt
  nyertesCsapat(){const s=c=>this.elok(c).length*100+this.elok(c).reduce((x,p)=>x+p.elet,0)+this.k.reduce((x,p)=>x+(p.cs===c?p.tal*.01:0),0);return s(0)>=s(1)?0:1}
  sorrend(){const ny=this.csapat?this.nyertesCsapat():null;return this.k.filter(p=>!p.vendeg).sort((a,b)=>(this.csapat?(b.cs===ny)-(a.cs===ny):0)||(b.el-a.el)||(a.el?b.elet-a.elet||b.tal-a.tal:b.kiIdo-a.kiIdo||b.tal-a.tal))}
}
