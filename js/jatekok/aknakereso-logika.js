// „Hógolyó-aknamező”: a közös aknakereső rajz és hang nélkül. Mindenki egyszerre jár a nagy táblán: koppintás = ásás a
// lába alatt, nyomva tartás = zászló. Ha az ásás hógolyót talál, egy villanásnyi ügyességi próba dönt: hatástalanítás vagy puff.
// Senki nem esik ki. A pálya közepe a 0,0; x jobbra, y hátrafelé.
export const W=15,H=7.8,R=.68,SEB=5.2,IDO=250;
export const PONT={hatastalan:2,zaszlo:4,tevedes:-2,bumm:-2,arany:5,tabla:3};
export const ZOLD=.15,ZAR_IDO=2.8;// a zöld sáv fele, és ennyi idő van rányomni
const hossz=Math.hypot,kozt=(a,b,c)=>Math.max(a,Math.min(b,c)),szogk=a=>Math.atan2(Math.sin(a),Math.cos(a));

export class Mezo{
  constructor(ids,{palya='ret',gyak=false,rnd=Math.random,ido=IDO}={}){Object.assign(this,{palya,gyak,rnd,ido,t:0,vege:false,esem:[],golyo:[],pingvin:[],csillag:[],valt:0,tablak:0,ujT:0,fok:0});
    this.k=[];const sok=ids.length>5;this.n=sok?15:13;this.m=sok?8:7;this.a=sok?1.95:2.2;ids.forEach(o=>this.uj(o));this.tabla();this.k.forEach(p=>this.elhelyez(p))}
  vel(a,b){return a+this.rnd()*(b-a)}
  j(id){return this.k.find(p=>p.id===id)}
  uj({id,gep=false}){const p={id,gep,x:0,y:0,z:0,vx:0,vy:0,vz:0,a:-1.57,mx:0,my:0,all:'el',t:0,ved:0,vet:0,lok:0,pont:0,visz:false,bumm:0,zaszlok:0,hat:0,nyitott:0,cella:null,zar:null,g:{t:0,cel:null,mit:null,kes:0,zart:0}};this.k.push(p);return p}
  jon(id){let p=this.j(id);if(p)return p;p=this.uj({id});this.elhelyez(p);return p}
  elmegy(id){this.k=this.k.filter(q=>q.id!==id)}
  elhelyez(p){Object.assign(p,{x:this.vel(-W*.7,W*.7),y:this.vel(-H*.6,H*.6),vx:0,vy:0,mx:0,my:0,all:'el',zar:null})}
  // cellák: 0. sor elöl (y negatív)
  cx(i){return(i-(this.n-1)/2)*this.a}
  cy(j){return(j-(this.m-1)/2)*this.a}
  cella(x,y){const i=Math.floor(x/this.a+this.n/2),j=Math.floor(y/this.a+this.m/2);return i<0||j<0||i>=this.n||j>=this.m?null:this.c[j*this.n+i]}
  szomszed(c){const l=[];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const i=c.i+di,j=c.j+dj;if(i>=0&&j>=0&&i<this.n&&j<this.m)l.push(this.c[j*this.n+i])}return l}
  szamol(){for(const c of this.c)c.szam=this.szomszed(c).filter(s=>s.akna).length}
  // új tábla: aknák, néhány eleve felásott folt, hogy rögtön legyen mit kikövetkeztetni
  tabla(){const{n,m}=this;this.c=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++)this.c.push({i,j,x:this.cx(i),y:this.cy(j),akna:false,szam:0,nyitva:false,zaszlo:null,arany:false,kor:0});
    const db=Math.round(n*m*(this.gyak?.12:this.palya==='finale'?.2:.17)),ind=this.c.map((_,i)=>i);for(let i=ind.length-1;i>0;i--){const k=this.rnd()*(i+1)|0;[ind[i],ind[k]]=[ind[k],ind[i]]}
    for(const i of ind.slice(0,db))this.c[i].akna=true;this.szamol();this.aknak=db;
    const cel=Math.round((n*m-db)*.3);let nyitva=0;for(const szur of[c=>!c.akna&&!c.szam,c=>!c.akna])for(const i of ind){if(nyitva>=cel)break;const c=this.c[i];if(!c.nyitva&&szur(c))nyitva+=this.kinyit(c).length}
    if(this.palya==='finale'&&!this.gyak){const l=this.c.filter(c=>!c.akna&&!c.nyitva);for(let i=0;i<5&&l.length;i++)l.splice(this.rnd()*l.length|0,1)[0].arany=true}
    this.valt++}
  // egy cella felásása; a nullás folt magától tovább nyílik
  kinyit(c){if(c.nyitva||c.akna||c.zaszlo)return[];const ki=[],sor=[c];c.nyitva=true;while(sor.length){const q=sor.pop();q.kor=this.t;ki.push(q);if(q.szam===0)for(const s of this.szomszed(q))if(!s.nyitva&&!s.akna&&!s.zaszlo){s.nyitva=true;sor.push(s)}}this.valt++;return ki}
  irany(id,x,y){const p=this.j(id);if(!p)return;const h=hossz(x,y);if(h<.22){p.mx=p.my=0}else{const q=Math.min(1,h/.75)/h;p.mx=x*q;p.my=y*q}}
  pont(p,n,ok,c){if(!p||this.gyak)return;p.pont=Math.max(0,p.pont+n);this.esem.push({t:'pont',id:p.id,n,ok,x:c?.x??p.x,y:c?.y??p.y})}
  // koppintás: ásás a lába alatti mezőn
  as(id){const p=this.j(id);if(!p||p.all!=='el'||this.vege)return false;const c=this.cella(p.x,p.y);if(!c||c.nyitva||c.zaszlo){this.esem.push({t:'ures',id});return false}
    p.all='as';p.t=.35;p.cella=c;p.vx=p.vy=0;this.esem.push({t:'as',id,x:c.x,y:c.y});return true}
  asott(p){const c=p.cella;p.all='el';if(!c||c.nyitva||c.zaszlo||this.k.some(q=>q.zar===c))return;// amit épp más hatástalanít, ahhoz nem lehet nyúlni

    if(c.akna){p.all='zar';p.t=ZAR_IDO;p.zar=c;this.esem.push({t:'akna',id:p.id,x:c.x,y:c.y});return}
    const l=this.kinyit(c);p.nyitott+=l.length;this.esem.push({t:'nyit',id:p.id,x:c.x,y:c.y,db:l.length});this.pont(p,Math.min(4,1+(l.length/5|0)),'as',c);
    const a=l.filter(q=>q.arany);for(const q of a){q.arany=false;this.pont(p,PONT.arany,'arany',q);this.esem.push({t:'arany',id:p.id,x:q.x,y:q.y})}
    this.keszE()}
  // hatástalanítás: a telefon csúszkájának állása a gombnyomáskor (0..1, a zöld sáv középen)
  zar(id,v){const p=this.j(id);if(!p||p.all!=='zar')return false;const c=p.zar,jo=Math.abs(v-.5)<=ZOLD;
    if(!jo){this.robban(p);return true}
    p.all='el';p.zar=null;c.zaszlo=p.id;p.hat++;this.valt++;this.esem.push({t:'hatastalan',id,x:c.x,y:c.y});this.pont(p,PONT.hatastalan,'hatastalan',c);this.keszE();return true}
  robban(p){const c=p.zar;p.zar=null;if(c){c.nyitva=true;c.kor=this.t;this.valt++}p.all='kabult';p.t=2.2;p.bumm++;const a=this.vel(0,6.28);p.vx=Math.cos(a)*5;p.vy=Math.sin(a)*5;p.vz=9;p.z=.05;this.esem.push({t:'bumm',id:p.id,x:c?.x??p.x,y:c?.y??p.y});this.pont(p,PONT.bumm,'bumm',c);
    // aki a szomszédban állt, az is hátrahőköl
    for(const q of this.k)if(q!==p&&q.all==='el'&&c&&hossz(q.x-c.x,q.y-c.y)<this.a*1.3){const dx=q.x-c.x,dy=q.y-c.y,h=hossz(dx,dy)||1;q.vx=dx/h*8;q.vy=dy/h*8;q.lok=.5;q.vz=4;q.z=Math.max(q.z,.05)}
    this.keszE()}
  // nyomva tartás: zászló. Ha tényleg hógolyó van alatta, marad és pontot ér; ha nem, kiderül a mező és pont vész el.
  zaszlo(id){const p=this.j(id);if(!p||p.all!=='el'||this.vege)return false;const c=this.cella(p.x,p.y);if(!c||c.nyitva||c.zaszlo||this.k.some(q=>q.zar===c)){this.esem.push({t:'ures',id});return false}
    if(c.akna){c.zaszlo=p.id;p.zaszlok++;this.valt++;this.esem.push({t:'zaszlo',id,jo:true,x:c.x,y:c.y});this.pont(p,PONT.zaszlo,'zaszlo',c)}
    else{const l=this.kinyit(c);this.esem.push({t:'zaszlo',id,jo:false,x:c.x,y:c.y,db:l.length});this.pont(p,PONT.tevedes,'tevedes',c);p.lok=.6;p.all='kabult';p.t=1;p.vx=p.vy=0}
    this.keszE();return true}
  // ha minden biztonságos mező nyitva, vagy minden hógolyó megvan: új tábla
  keszE(){if(this.ujT>0)return;const biztos=this.c.every(c=>c.akna||c.nyitva),mind=this.c.every(c=>!c.akna||c.zaszlo||c.nyitva);if(!biztos&&!mind)return;this.ujT=2.6;this.tablak++;for(const p of this.k)this.pont(p,PONT.tabla,'tabla');this.esem.push({t:'tabla'})}
  get maradt(){return this.c.filter(c=>c.akna&&!c.zaszlo&&!c.nyitva).length}

  lep(dt){if(this.vege)return;this.t+=dt;
    if(!this.gyak){const f=Math.min(2,Math.floor(this.t/(this.ido/3)));if(f!==this.fok){this.fok=f;this.esem.push({t:'fok',fok:f})}
      if(this.t>=this.ido){this.vege=true;this.esem.push({t:'vege'});return}}
    if(this.ujT>0&&(this.ujT-=dt)<=0){this.tabla();for(const p of this.k)if(p.all==='zar'||p.all==='as'){p.all='el';p.zar=null}this.esem.push({t:'ujtabla'})}
    for(const p of this.k){if(p.gep&&this.ujT<=0)this.gep(p,dt);this.mozog(p,dt)}
    this.lokdos(dt);
    if(!this.gyak){if(this.palya==='pingvin'||this.palya==='finale')this.pingvinek(dt);if(this.palya==='friss')this.havazik()}}

  mozog(p,dt){if(p.lok>0)p.lok-=dt;if(p.ved>0)p.ved-=dt;
    if(p.all==='as'){if((p.t-=dt)<=0)this.asott(p);p.vx=p.vy=0;return}
    if(p.all==='zar'){p.vx=p.vy=0;if((p.t-=dt)<=0)this.robban(p);return}
    const kab=p.all==='kabult';if(kab&&(p.t-=dt)<=0){p.all='el';p.ved=1.2}
    const jeg=this.palya==='jeg'&&!this.gyak,q=Math.min(1,dt*(p.lok>0||p.z>.05?1.4:kab?5:jeg?1.7:14));p.vx+=((kab?0:p.mx*SEB)-p.vx)*q;p.vy+=((kab?0:p.my*SEB)-p.vy)*q;
    p.x+=p.vx*dt;p.y+=p.vy*dt;const v=hossz(p.vx,p.vy);if(v>.6&&!kab)p.a+=szogk(Math.atan2(p.vy,p.vx)-p.a)*Math.min(1,dt*12);
    const hx=this.n*this.a/2-.3,hy=this.m*this.a/2-.25;if(Math.abs(p.x)>hx){p.x=Math.sign(p.x)*hx;p.vx*=-.5}if(Math.abs(p.y)>hy){p.y=Math.sign(p.y)*hy;p.vy*=-.5}
    p.vz-=26*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;p.vz=0}}

  lokdos(){const l=this.k.filter(p=>p.all==='el');for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j],dx=b.x-a.x,dy=b.y-a.y,d=hossz(dx,dy);if(d>=R*1.5||d<.01)continue;const t=(R*1.5-d)*.25,x=dx/d,y=dy/d;a.x-=x*t;a.y-=y*t;b.x+=x*t;b.y+=y*t}}

  pingvinUj(i){const ir=i%2?-1:1;this.pingvin.push({x:-ir*(W+1+i*4),y:this.cy((i*3+1)%this.m),vx:ir*this.vel(4,5.5),vy:0})}
  // hason csúszó pingvinek: aki útban van, elesik, és odavan az ásása
  pingvinek(dt){const kell=this.palya==='finale'?1+(this.fok>0):2+this.fok;while(this.pingvin.length<kell)this.pingvinUj(this.pingvin.length);
    for(const g of this.pingvin){g.x+=g.vx*dt;if(Math.abs(g.x)>W+2.5){g.vx=-Math.sign(g.x)*this.vel(4,5.5+this.fok);g.x=Math.sign(g.x)*(W+2.4);g.y=this.cy(this.rnd()*this.m|0)}
      for(const p of this.k){if(p.all==='kabult'||p.ved>0||hossz((p.x-g.x)*.7,p.y-g.y)>.9)continue;if(p.all==='zar')continue;p.all='kabult';p.t=1.1;p.cella=null;p.vx=g.vx*1.4;p.vy=(p.y-g.y)*5;p.lok=.6;p.vz=7;p.z=.05;this.esem.push({t:'pingvin',id:p.id,x:p.x,y:p.y})}}}

  // havazás: a régen felásott, magányos mezőket belepi a hó (a számot meg kell jegyezni)
  havazik(){if(this.t<(this.hoT||12))return;this.hoT=this.t+6;const l=this.c.filter(c=>c.nyitva&&!c.akna&&this.t-c.kor>18&&!this.k.some(p=>hossz(p.x-c.x,p.y-c.y)<this.a*2));if(!l.length)return;
    const k=l[this.rnd()*l.length|0],folt=[k,...this.szomszed(k).filter(c=>l.includes(c))].slice(0,6);for(const c of folt)c.nyitva=false;this.valt++;this.esem.push({t:'ho',x:k.x,y:k.y,l:folt})}

  // amit a felásott számokból biztosan tudni lehet (a gépi játékosnak)
  tudas(){const akna=new Set(),biztos=new Set();for(const c of this.c){if(!c.nyitva||c.akna||!c.szam)continue;const sz=this.szomszed(c),ism=sz.filter(s=>!s.nyitva&&!s.zaszlo),tud=sz.filter(s=>s.akna&&(s.nyitva||s.zaszlo)).length;if(!ism.length)continue;
      if(c.szam-tud===ism.length)ism.forEach(s=>akna.add(s));if(c.szam===tud)ism.forEach(s=>biztos.add(s))}return{akna,biztos}}
  gep(p,dt){const g=p.g;
    if(p.all==='zar'){if(!g.zart)g.zart=this.vel(.5,1.5);if((g.zart-=dt)<=0){g.zart=0;this.zar(p.id,this.rnd()<.55?.5:.9)}return}
    if(p.all!=='el'){p.mx=p.my=0;return}
    if(!g.cel||g.cel.nyitva||g.cel.zaszlo||(g.t-=dt)<=0){const{akna,biztos}=this.tudas(),kozel=l=>l.map(c=>[c,hossz(c.x-p.x,c.y-p.y)+this.vel(0,4)]).sort((a,b)=>a[1]-b[1])[0]?.[0],csukott=this.c.filter(c=>!c.nyitva&&!c.zaszlo),r=this.rnd();
      if(akna.size&&r<.55){g.cel=kozel([...akna]);g.mit='z'}else if(biztos.size&&r<.9){g.cel=kozel([...biztos]);g.mit='a'}else{g.cel=kozel(csukott.filter(c=>this.szomszed(c).some(s=>s.nyitva)&&!akna.has(c)))||kozel(csukott);g.mit='a'}
      g.t=6;g.kes=this.vel(.8,this.gyak?3:2.4)}
    if(!g.cel){p.mx=p.my=0;return}
    const dx=g.cel.x-p.x,dy=g.cel.y-p.y,d=hossz(dx,dy);if(d>this.a*.28){const q=Math.min(1,d/1.2)*.8;p.mx=dx/d*q;p.my=dy/d*q;return}
    p.mx=p.my=0;if((g.kes-=dt)>0)return;if(g.mit==='z')this.zaszlo(p.id);else this.as(p.id);g.cel=null}

  sorrend(){const s=[...this.k].sort((a,b)=>b.pont-a.pont||a.bumm-b.bumm);s.forEach((p,i)=>p.hely=i&&s[i-1].pont===p.pont?s[i-1].hely:i+1);return s}
  talaj(){return true}
}
