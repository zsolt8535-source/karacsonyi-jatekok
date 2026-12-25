// „Sarki hatpróba”: hat ügyességi pálya rajz és hang nélkül (node alól is próbálható). Mindenki egyszerre játszik:
// mozgat, ugrik, a levegőben még egy nyomással vetődik. Aki leesik, pár másodperc múlva visszapottyan, senki nem esik ki.
// A pálya közepe a 0,0; x jobbra, y hátrafelé (a tévén felfelé), z a magasság.
export const W=15,H=7.8,R=.72,SEB=5.4,G=24,UGRAS=8.6,VET=11.5,IDO=240;
export const SZINEK=[{nev:'PIROS',kulcs:'piros',hex:0xe8384f},{nev:'KÉK',kulcs:'kek',hex:0x2f7fff},{nev:'ZÖLD',kulcs:'zold',hex:0x2fbf5f},{nev:'SÁRGA',kulcs:'sarga',hex:0xffc21f},{nev:'LILA',kulcs:'lila',hex:0x9b5cf0}];
export const RACS={jeg:{n:10,m:5,a:2.9},padlo:{n:8,m:4,a:3.5}};
export const KOR={bot:7.7,korona:7.9};// a kerek pályák sugara
export const SZAN={x:0,y:-H+1.3,r:2.4},RAKTAR=[{x:-9,y:H-1.3},{x:0,y:H-1.3},{x:9,y:H-1.3}];
const hossz=Math.hypot,kozt=(a,b,c)=>Math.max(a,Math.min(b,c)),szogk=a=>Math.atan2(Math.sin(a),Math.cos(a));

export class Proba{
  constructor(ids,{palya='jeg',gyak=false,rnd=Math.random,ido=IDO}={}){Object.assign(this,{palya,gyak,rnd,ido,t:0,vege:false,fok:0,esem:[],csillag:[],golyo:[],pingvin:[],rud:null,csempe:null,kor:null,csT:1,golyoT:3,pingT:0});
    this.k=[];ids.forEach(o=>this.uj(o));this.keszit();this.k.forEach((p,i)=>this.elhelyez(p,i))}
  vel(a,b){return a+this.rnd()*(b-a)}
  j(id){return this.k.find(p=>p.id===id)}
  uj({id,gep=false}){const p={id,gep,x:0,y:0,z:0,vx:0,vy:0,vz:0,a:-1.57,mx:0,my:0,all:'el',t:0,ved:1.5,vet:0,vetHut:0,dupla:false,lok:0,pont:0,eses:0,visz:false,tul:0,ugT:0,g:{t:0,cel:null,ugro:0,kes:0}};this.k.push(p);return p}
  jon(id){let p=this.j(id);if(p)return p;p=this.uj({id});this.elhelyez(p,this.k.length-1);return p}
  elmegy(id){const p=this.j(id);if(!p)return;if(this.kor?.ki===p)this.koronaVissza();this.k=this.k.filter(q=>q!==p)}
  keszit(){const p=this.palya;if(this.gyak)return;
    if(RACS[p]){const{n,m,a}=RACS[p];this.csempe=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++)this.csempe.push({x:(i-(n-1)/2)*a,y:(j-(m-1)/2)*a,all:1,t:0,sz:(this.rnd()*5)|0})}
    if(p==='bot'){this.rud={a:0,w:1.25,fent:null,irany:1,valtT:14}}
    if(p==='korona'){this.kor={x:0,y:0,ki:null,t:0};this.golyoT=12}
    if(p==='padlo')this.padlo={fz:'var',t:3,szin:0,db:0};
    if(p==='csuszka')for(let i=0;i<2;i++)this.pingvinUj(i)}
  // biztonságos kezdőhely az adott pályán
  hely(){const p=this.palya;if(this.gyak)return{x:this.vel(-12,12),y:this.vel(-5,5)};
    if(KOR[p]){const b=this.rud?this.rud.a+Math.PI/2+(this.rnd()<.5?Math.PI:0):this.vel(0,6.28),r=this.vel(3,KOR[p]-2);return{x:Math.cos(b)*r,y:Math.sin(b)*r}}
    if(this.csempe){const l=this.csempe.filter(c=>c.all===1),c=l[this.rnd()*l.length|0]||this.csempe[0];return{x:c.x+this.vel(-.4,.4),y:c.y+this.vel(-.4,.4)}}
    if(p==='futar')return{x:this.vel(-12,12),y:this.vel(-4,-2)};return{x:this.vel(-12,12),y:this.vel(-5,5)}}
  elhelyez(p){const h=this.hely();Object.assign(p,{x:h.x,y:h.y,z:0,vx:0,vy:0,vz:0,all:'el',ved:1.6,lok:0,vet:0,visz:false})}
  irany(id,x,y){const p=this.j(id);if(!p)return;const h=hossz(x,y);if(h<.22){p.mx=p.my=0}else{const q=Math.min(1,h/.75)/h;p.mx=x*q;p.my=y*q}}
  // egy gomb: a földön ugrás, a levegőben egyszer vetődés előre
  ugras(id){const p=this.j(id);if(!p||p.all!=='el'||this.vege)return false;
    if(p.z<=.05&&p.vz<=0){p.vz=UGRAS;p.z=.06;p.dupla=true;p.ugT=this.t;this.esem.push({t:'ugras',id});return true}
    if(p.dupla&&p.vetHut<=0){p.dupla=false;p.vet=.28;p.vetHut=.6;const h=hossz(p.mx,p.my),x=h>.2?p.mx/h:Math.cos(p.a),y=h>.2?p.my/h:Math.sin(p.a);p.vx=x*VET;p.vy=y*VET;p.a=Math.atan2(y,x);p.vz=3;this.esem.push({t:'vetodes',id});return true}return false}
  talaj(x,y){const p=this.palya;if(this.gyak)return true;
    if(KOR[p])return hossz(x,y)<=KOR[p]+.15;
    if(this.csempe){const{n,m,a}=RACS[p],i=Math.floor(x/a+n/2),j=Math.floor(y/a+m/2);if(i<0||j<0||i>=n||j>=m)return false;return this.csempe[j*n+i].all!==0}
    return true}
  csempeAlatt(x,y){const{n,m,a}=RACS[this.palya],i=Math.floor(x/a+n/2),j=Math.floor(y/a+m/2);return i<0||j<0||i>=n||j>=m?null:this.csempe[j*n+i]}
  pont(p,n,ok){if(!p||this.gyak)return;p.pont=Math.max(0,p.pont+n);this.esem.push({t:'pont',id:p.id,n,ok,x:p.x,y:p.y})}
  get falas(){return this.gyak||this.palya==='futar'||this.palya==='csuszka'}

  lep(dt){if(this.vege)return;this.t+=dt;
    if(!this.gyak){const f=Math.min(2,Math.floor(this.t/(this.ido/3)));if(f!==this.fok){this.fok=f;this.esem.push({t:'fok',fok:f})}
      if(this.t>=this.ido){this.vege=true;this.esem.push({t:'vege'});return}}
    for(const p of this.k){if(p.gep&&p.all==='el')this.gep(p,dt);this.mozog(p,dt)}
    this.utkozik();
    if(!this.gyak)this['p_'+this.palya](dt);
    this.csillagok(dt)}

  mozog(p,dt){p.vetHut-=dt;if(p.ved>0)p.ved-=dt;if(p.lok>0)p.lok-=dt;
    if(p.all==='esik'){p.t-=dt;p.vz-=G*dt;p.z=Math.max(-9,p.z+p.vz*dt);p.x+=p.vx*dt*.5;p.y+=p.vy*dt*.5;if(p.t<=0){this.elhelyez(p);p.z=5;this.esem.push({t:'ujra',id:p.id,x:p.x,y:p.y})}return}
    const levego=p.z>.05,jeg=this.palya==='csuszka'&&!this.gyak;
    if(p.vet>0)p.vet-=dt;else{const s=SEB*(this.kor?.ki===p?.88:1)*(jeg?1.15:1),q=Math.min(1,dt*(p.lok>0?1.2:levego?4.5:jeg?1.6:12));p.vx+=(p.mx*s-p.vx)*q;p.vy+=(p.my*s-p.vy)*q}
    p.x+=p.vx*dt;p.y+=p.vy*dt;const v=hossz(p.vx,p.vy);if(v>.6&&p.lok<=0)p.a+=szogk(Math.atan2(p.vy,p.vx)-p.a)*Math.min(1,dt*12);
    if(this.falas){const hx=W-.6,hy=H-.5;if(Math.abs(p.x)>hx){p.x=Math.sign(p.x)*hx;p.vx*=-.5}if(Math.abs(p.y)>hy){p.y=Math.sign(p.y)*hy;p.vy*=-.5}}
    p.vz-=G*dt;p.z+=p.vz*dt;
    if(p.z<=0){if(p.z>-.6&&this.talaj(p.x,p.y)){if(p.vz<-6)this.esem.push({t:'foldet',id:p.id,x:p.x,y:p.y});p.z=0;p.vz=0;p.dupla=false}
      else if(p.z<-.35){p.all='esik';p.t=2.2;p.eses++;if(this.kor?.ki===p)this.koronaVissza();p.visz=false;this.esem.push({t:'leesett',id:p.id,x:p.x,y:p.y})}}}

  utkozik(){const l=this.k.filter(p=>p.all==='el');for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];let dx=b.x-a.x,dy=b.y-a.y,d=hossz(dx,dy);if(d>=R*2||Math.abs(a.z-b.z)>1.4)continue;if(d<.01){dx=1;dy=0;d=1}const t=(R*2-d)/2,x=dx/d,y=dy/d;a.x-=x*t;a.y-=y*t;b.x+=x*t;b.y+=y*t;
      // aki vetődve érkezik, fellöki a másikat
      for(const[ki,kit,s]of[[a,b,1],[b,a,-1]])if(ki.vet>0&&kit.vet<=0&&kit.ved<=0){kit.vx=x*s*10;kit.vy=y*s*10;kit.vz=4;kit.z=Math.max(kit.z,.07);kit.lok=.45;ki.vet=0;ki.vx*=.3;ki.vy*=.3;this.esem.push({t:'fellok',id:kit.id,ki:ki.id,x:kit.x,y:kit.y});if(this.kor?.ki===kit){this.kor.ki=ki;this.kor.t=0;this.esem.push({t:'korona',id:ki.id,lopta:kit.id,x:ki.x,y:ki.y})}else if(kit.visz){kit.visz=false;ki.visz=true;this.esem.push({t:'csomag',id:ki.id,lopta:kit.id})}}}}

  // ütés (cukorbot, görgeteg, pingvin): irány + erő
  ut(p,x,y,ero,ok){if(p.ved>0||p.all!=='el')return false;const h=hossz(x,y)||1;p.vx=x/h*ero;p.vy=y/h*ero;p.vz=6.5;p.z=Math.max(p.z,.07);p.lok=.7;p.vet=0;p.ved=.9;this.esem.push({t:'utes',id:p.id,ok,x:p.x,y:p.y});return true}

  csillagUj(o={}){let h=null;for(let i=0;i<12&&!h;i++){const q=this.hely();if(this.csillag.every(c=>hossz(c.x-q.x,c.y-q.y)>2))h=q}h??=this.hely();if(this.palya==='csuszka'&&!this.gyak)h={x:this.vel(-W+1.2,W-1.2),y:this.vel(-H+1.2,H-1.2)};const c={x:h.x,y:h.y,t:0,arany:this.rnd()<.1,...o};this.csillag.push(c);return c}
  csillagok(dt){const p=this.palya,db=this.gyak?6:{jeg:3+Math.ceil(this.k.length*.3),bot:3,csuszka:5+Math.ceil(this.k.length*.5),padlo:0,futar:0,korona:1+Math.ceil(this.k.length*.25)}[p];
    if(this.csillag.length<db&&(this.csT-=dt)<=0){this.csillagUj();this.csT=p==='csuszka'?.3:1.2}
    for(const c of this.csillag){c.t+=dt;if(this.csempe&&!this.talaj(c.x,c.y))c.kesz=true;if(c.t<.3)continue;
      for(const q of this.k){if(q.all!=='el'||q.z>2.2||hossz(q.x-c.x,q.y-c.y)>1.15)continue;c.kesz=true;if(this.gyak)this.esem.push({t:'pont',id:q.id,n:0,x:c.x,y:c.y});else this.pont(q,c.arany?3:this.palya==='csuszka'||this.palya==='korona'?1:2,'csillag');break}}
    if(this.csillag.some(c=>c.kesz))this.csillag=this.csillag.filter(c=>!c.kesz)}

  // 1. olvadó jégtáblák: amin álltál, az hamarosan beszakad
  p_jeg(dt){const sok=1+Math.max(0,this.k.length-5)*.045,tart=[1.35,1.05,.8][this.fok]*sok;for(const p of this.k){if(p.all!=='el')continue;if(p.z<=.02){const c=this.csempeAlatt(p.x,p.y);if(c&&c.all===1){c.all=2;c.t=tart}}p.tul+=dt;if(p.tul>=6){p.tul=0;this.pont(p,1,'talpon')}}
    for(const c of this.csempe){if(c.all===2&&(c.t-=dt)<=0){c.all=0;c.t=[3.4,4,4.6][this.fok]/sok;this.esem.push({t:'beszakad',x:c.x,y:c.y})}else if(c.all===0&&(c.t-=dt)<=0)c.all=1}
    for(const p of this.k)if(p.all==='esik')p.tul=0}

  // 2. forgó cukorbot: az alsót át kell ugrani; a második fokozattól egy magas is jön, az alatt maradj a földön
  p_bot(dt){const r=this.rud,w=[1.25,1.55,1.95][this.fok];if(this.fok>=1&&!r.fent){r.fent={a:r.a+Math.PI/2,w:-.8};this.esem.push({t:'magasrud'})}
    if(this.fok===2&&(r.valtT-=dt)<=0){r.irany*=-1;r.valtT=this.vel(9,15);this.esem.push({t:'fordul'})}
    r.w+=(w*r.irany-r.w)*Math.min(1,dt*2);const regi=r.a;r.a+=r.w*dt;if(r.fent){r.fent.w=-r.irany*(this.fok===2?1.15:.85);r.fent.a+=r.fent.w*dt}
    for(const p of this.k){if(p.all!=='el')continue;const d=hossz(p.x,p.y);if(d<.9){p.x+=p.x>=0?.1:-.1;continue}const sz=Math.atan2(p.y,p.x),fel=Math.asin(Math.min(1,(R*.55+.2)/d));
      // az alsó bot két karja
      for(const b of[0,Math.PI]){const e=szogk(sz-(regi+b)),u=szogk(sz-(r.a+b)),at=Math.abs(e)<1.2&&Math.sign(e)!==Math.sign(u);
        if(at&&p.z>.75){this.pont(p,1,'ugras')}else if((Math.abs(u)<fel||at)&&p.z<=.75){const s=Math.sign(r.w);this.ut(p,-Math.sin(r.a+b)*s+p.x/d*.9,Math.cos(r.a+b)*s+p.y/d*.9,8.8,'rud')}}
      if(r.fent)for(const b of[0,Math.PI]){const u=szogk(sz-(r.fent.a+b));if(Math.abs(u)<fel&&p.z>.7){const s=Math.sign(r.fent.w);this.ut(p,-Math.sin(r.fent.a+b)*s+p.x/d*.9,Math.cos(r.fent.a+b)*s+p.y/d*.9,8.8,'magas')}}
      p.tul+=dt;if(p.tul>=8){p.tul=0;this.pont(p,2,'talpon')}}
    for(const p of this.k)if(p.all==='esik')p.tul=0}

  golyoUj(o){const g={x:0,y:0,vx:0,vy:0,r:.7,a:0,...o};this.golyo.push(g);return g}
  golyok(dt){for(const g of this.golyo){g.x+=g.vx*dt;g.y+=g.vy*dt;g.a+=hossz(g.vx,g.vy)*dt/g.r;for(const p of this.k){if(p.all!=='el'||p.z>g.r*1.7||hossz(p.x-g.x,p.y-g.y)>g.r+R*.5)continue;if(this.ut(p,g.vx+(p.x-g.x)*3,g.vy+(p.y-g.y)*3,8+g.r*1.8,'golyo')){if(this.kor?.ki===p)this.koronaLe(p);if(p.visz){p.visz=false;this.esem.push({t:'elejtette',id:p.id})}}}}
    this.golyo=this.golyo.filter(g=>Math.abs(g.x)<W+4&&Math.abs(g.y)<H+4)}

  // 3. ajándékfutár: hátul felveszed, elöl a szánra teszed, közben hógörgetegek gurulnak
  p_futar(dt){if((this.golyoT-=dt)<=0){const nagy=this.rnd()<[.25,.4,.5][this.fok],x=this.vel(-W+1,W-1);this.golyoUj({x,y:H+3,vy:-this.vel(4.5,6)-this.fok*1.2,vx:this.fok>1?this.vel(-1.5,1.5):0,r:nagy?this.vel(1.25,1.6):this.vel(.6,.75)});this.golyoT=Math.max(.32,[1.15,.85,.62][this.fok]*this.vel(.6,1.4)/(1+this.k.length*.02))}
    this.golyok(dt);for(const p of this.k){if(p.all!=='el')continue;if(!p.visz){if(RAKTAR.some(r=>hossz(p.x-r.x,p.y-r.y)<1.7)){p.visz=true;this.esem.push({t:'csomag',id:p.id})}}else if(p.z<1&&hossz(p.x-SZAN.x,p.y-SZAN.y)<SZAN.r){p.visz=false;this.pont(p,3,'szan')}}}

  // 4. színes padló: a kiírt színre állj, a többi eltűnik
  p_padlo(dt){const s=this.padlo;s.t-=dt;if(s.t>0)return;
    if(s.fz==='var'){s.fz='mutat';s.db++;s.szin=(this.rnd()*5)|0;const db=[7,5,3][this.fok],ki=new Set();while(ki.size<db)ki.add(this.rnd()*this.csempe.length|0);
      this.csempe.forEach((c,i)=>{c.all=1;if(ki.has(i))c.sz=s.szin;else{do c.sz=(this.rnd()*5)|0;while(c.sz===s.szin)}});s.t=[3.6,2.8,2.1][this.fok];s.ossz=s.t;this.esem.push({t:'szin',szin:s.szin})}
    else if(s.fz==='mutat'){s.fz='tunik';for(const c of this.csempe)if(c.sz!==s.szin)c.all=0;s.t=1.7;this.esem.push({t:'eltunik'})}
    else{s.fz='var';for(const p of this.k)if(p.all==='el')this.pont(p,2,'talpon');for(const c of this.csempe)c.all=1;s.t=1.3;this.esem.push({t:'vissza'})}}

  pingvinUj(i){const y=[-4.6,0,4.6,-2.3,2.3,-6.2][i%6],ir=i%2?-1:1;this.pingvin.push({x:-ir*(W+1),y,vx:ir*this.vel(4,6),vy:0})}
  // 5. jégtánc: csúszós a pálya, csillagok, és keresztben hason csúszó pingvinek
  p_csuszka(dt){const kell=[2,4,6][this.fok];while(this.pingvin.length<kell)this.pingvinUj(this.pingvin.length);
    for(const g of this.pingvin){g.x+=g.vx*dt;if(Math.abs(g.x)>W+1.5){g.vx=-Math.sign(g.x)*this.vel(4,6+this.fok*1.5);g.x=Math.sign(g.x)*(W+1.4);g.y=kozt(-H+1,H-1,g.y+this.vel(-1.5,1.5))}
      for(const p of this.k){if(p.all!=='el'||p.z>.9||hossz((p.x-g.x)*.7,p.y-g.y)>.95)continue;if(this.ut(p,g.vx,(p.y-g.y)*6,10,'pingvin'))this.pont(p,-2,'pingvin')}}}

  koronaVissza(){const k=this.kor;k.ki=null;k.x=0;k.y=0;k.t=1.2;this.esem.push({t:'koronale'})}
  koronaLe(p){const k=this.kor;if(k.ki!==p)return;k.ki=null;k.x=kozt(-5,5,p.x*.6);k.y=kozt(-5,5,p.y*.6);k.t=.9;this.esem.push({t:'koronale'})}
  // 6. jégkorona: aki viseli, pontot gyűjt; vetődve el lehet venni, és gurulnak a görgetegek
  p_korona(dt){const k=this.kor;if(k.ki){k.x=k.ki.x;k.y=k.ki.y;if((k.t+=dt)>=1){k.t-=1;this.pont(k.ki,1,'korona')}}else if((k.t-=dt)<=0){for(const p of this.k)if(p.all==='el'&&p.z<1.5&&hossz(p.x-k.x,p.y-k.y)<1.2){k.ki=p;k.t=0;this.esem.push({t:'korona',id:p.id,x:p.x,y:p.y});break}}
    if((this.golyoT-=dt)<=0){const a=this.vel(0,6.28),c=k.ki||{x:0,y:0},dx=c.x-Math.cos(a)*14,dy=c.y-Math.sin(a)*14,h=hossz(dx,dy)||1,s=this.vel(5,6.5)+this.fok;this.golyoUj({x:Math.cos(a)*14,y:Math.sin(a)*14,vx:dx/h*s,vy:dy/h*s,r:this.vel(.6,.75)});this.golyoT=[6,3.8,2.4][this.fok]}
    this.golyok(dt)}

  // gépi játékos: célt választ, néha ügyetlen
  gep(p,dt){const g=p.g,pa=this.gyak?'':this.palya,legk=l=>{let c=null,m=1e9;for(const o of l){const d=hossz(o.x-p.x,o.y-p.y);if(d<m){m=d;c=o}}return c},fele=(o,s=1)=>{const dx=o.x-p.x,dy=o.y-p.y,d=hossz(dx,dy)||1;const q=Math.min(1,d/1.2)*s;p.mx=dx/d*q;p.my=dy/d*q;return d};
    g.t-=dt;g.ugro-=dt;
    if(pa==='padlo'){const s=this.padlo;if(s.fz==='mutat'){if(g.kor!==s.db){g.kor=s.db;g.kes=this.vel(.3,1.5);const jo=this.csempe.filter(c=>c.sz===s.szin);g.cel=this.rnd()<.12?this.hely():legk(jo)}if((g.kes-=dt)<=0&&g.cel)fele(g.cel);else p.mx=p.my=0}else if(s.fz==='tunik'&&g.cel)fele(g.cel);else{if(g.t<=0){g.t=this.vel(.6,1.6);g.cel={x:this.vel(-12,12),y:this.vel(-5,5)}}fele(g.cel,.6)}return}
    if(pa==='bot'){const d=hossz(p.x,p.y)||1,sz=Math.atan2(p.y,p.x),r=this.rud;const c=legk(this.csillag);if(g.t<=0){g.t=this.vel(.5,1.5);g.cel=c&&this.rnd()<.6?{x:c.x,y:c.y}:{x:p.x/d*4.4+this.vel(-1.5,1.5),y:p.y/d*4.4+this.vel(-1.5,1.5)}}fele(g.cel,.55);
      let jon=9;for(const b of[0,Math.PI]){const u=szogk(sz-(r.a+b))*Math.sign(r.w||1);if(u>0)jon=Math.min(jon,u/Math.abs(r.w||1))}const magas=r.fent&&[0,Math.PI].some(b=>Math.abs(szogk(sz-(r.fent.a+b)))<.45);
      if(jon<.26&&g.ugro<=0&&!magas){g.ugro=.9;if(this.rnd()<.8)this.ugras(p.id)}return}
    if(pa==='jeg'){if(g.t<=0||!g.cel||!this.talaj(g.cel.x,g.cel.y)){g.t=this.vel(.4,1.1);const c=legk(this.csillag),jo=this.csempe.filter(q=>q.all===1&&hossz(q.x-p.x,q.y-p.y)<7&&hossz(q.x-p.x,q.y-p.y)>2);g.cel=c&&this.rnd()<.55?c:jo[this.rnd()*jo.length|0]||this.hely()}
      fele(g.cel);const h=hossz(p.mx,p.my);if(h>.3&&p.z<=.02&&g.ugro<=0&&!this.talaj(p.x+p.mx/h*1.3,p.y+p.my/h*1.3)){g.ugro=.5;if(this.rnd()<.85){this.ugras(p.id)}}else if(p.z>.4&&p.vz<0&&p.dupla&&!this.talaj(p.x+p.vx*.25,p.y+p.vy*.25)&&this.rnd()<.2)this.ugras(p.id);return}
    // görgetegek elől: a kicsit átugrik, a nagy elől kitér
    let veszely=null;for(const o of this.golyo){const d=hossz(o.x-p.x,o.y-p.y),v=hossz(o.vx,o.vy);if(d<o.r+v*.42&&(p.x-o.x)*o.vx+(p.y-o.y)*o.vy>0){veszely=o;break}}
    for(const o of this.pingvin)if(Math.abs(o.y-p.y)<1.2&&(p.x-o.x)*o.vx>0&&Math.abs(o.x-p.x)<2.4)veszely={...o,r:.4};
    if(veszely&&g.ugro<=0){g.ugro=.7;if(this.rnd()<(veszely.r<1?.75:.6)){if(veszely.r<1)this.ugras(p.id);else{g.kitol=.5;g.ki=p.x>veszely.x?1:-1}}}
    if(g.kitol>0){g.kitol-=dt;p.mx=g.ki;p.my=0;return}
    if(pa==='futar'){const cel=p.visz?SZAN:(g.cel&&g.t>0?g.cel:(g.t=this.vel(3,6),g.cel=RAKTAR[this.rnd()*3|0]));fele(cel,.85);return}
    if(pa==='korona'){const k=this.kor;if(k.ki===p){const q=legk(this.k.filter(o=>o!==p&&o.all==='el'));if(q){let dx=p.x-q.x,dy=p.y-q.y;const d=hossz(p.x,p.y);if(d>4.8){dx=-p.x-p.y*.8;dy=-p.y+p.x*.8}const h=hossz(dx,dy)||1;p.mx=dx/h*.85;p.my=dy/h*.85}return}
      const d=fele(k,.92);if(k.ki&&d<3&&g.ugro<=0){g.ugro=this.vel(1.6,3.2);if(p.z<=.02){this.ugras(p.id);g.vet=.12}}if(g.vet>0&&(g.vet-=dt)<=0)this.ugras(p.id);return}
    const c=legk(this.csillag);if(c)fele(c,.9);else{if(g.t<=0){g.t=this.vel(.8,2);g.cel=this.hely()}fele(g.cel,.6)}if(g.t<=0){g.t=this.vel(1,3);if(this.gyak&&this.rnd()<.3)this.ugras(p.id)}}

  sorrend(){const s=[...this.k].sort((a,b)=>b.pont-a.pont||a.eses-b.eses);s.forEach((p,i)=>p.hely=i&&s[i-1].pont===p.pont?s[i-1].hely:i+1);return s}
}
