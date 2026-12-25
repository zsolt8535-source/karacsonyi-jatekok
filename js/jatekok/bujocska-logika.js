// „Ki van a hóemberben?”: a szabályok rajz és hang nélkül (node alól is próbálható). A tér közepe a 0,0; x jobbra, y hátrafelé (a tévén felfelé).
// Sok egyforma hóember sétál; néhányban játékos bújik meg. Ajándékra állva kiássa, gyanús hóembert megbök. Tévedésnél a bökő bukik le.
export const W=15,H=7.8,R=.95,SEB=2.5;
export const SZ={kever:5.5,bujik:170,olvad:45,hajra:22,asas:1,bok:2.9,hut:1.1,kint:3.8,ved:1,repul:2.7,turelem:.9,all:3,szet:.55,olv:2.6,no:.8,fogas:2};
const hossz=Math.hypot,szogk=a=>Math.atan2(Math.sin(a),Math.cos(a)),kozt=(a,b,c)=>Math.max(a,Math.min(b,c));
// a fenyőliget fái: kikerülendő körök, mögéjük el lehet bújni
export const FAK=[[-10,2.6],[-9,-3.6],[-3.6,.4],[1.4,4.3],[2.2,-3.4],[8,1.4],[10.6,-3.9],[11,4.4]].map(([x,y])=>({x,y,r:1.05}));
export const igaziDb=n=>Math.min(18,11+Math.round(n*.6));
export class Banda{
  // ids: [{id,gep}]; gyak: gyakorlás, mindenki látszik, és semmiért nem jár büntetés
  constructor(ids,{rnd=Math.random,gyak=false,helyek=new Map(),csavar=''}={}){Object.assign(this,{rnd,gyak,csavar,fak:csavar==='liget'?FAK:[],szobor:null,sipT:18,aranyT:14,viharT:30,t:0,esem:[],vege:false,h:[],k:[],aj:[],ajKell:0,ujKell:[],fz:gyak?'gyak':'kever',sz:0,esoDb:0});
    for(const o of ids)this.beull(this.ujJatekos(o),helyek.get(o.id)||this.hely());
    for(let i=gyak?9:igaziDb(ids.length);i>0;i--)this.hoember(this.hely());if(gyak)for(let i=0;i<3;i++)this.ajandek()}
  vel(a,b){return a+this.rnd()*(b-a)}
  j(id){return this.k.find(p=>p.id===id)}
  // a legszabadabb hely néhány véletlen közül
  hely(tav=0,honnan){let jo=null,m=-1;for(let i=0;i<14;i++){const x=this.vel(-W+1.2,W-1.2),y=this.vel(-H+1.2,H-1.2);let d=1e9;for(const a of this.h)d=Math.min(d,hossz(a.x-x,a.y-y));for(const g of this.aj)d=Math.min(d,hossz(g.x-x,g.y-y)+1);for(const f of this.fak)if(hossz(f.x-x,f.y-y)<f.r+1.1)d=-1;if(honnan&&hossz(honnan.x-x,honnan.y-y)<tav)d*=.2;if(d>m){m=d;jo={x,y}}}return jo}
  hoember({x,y,a},no=0){const o={sz:++this.sz,x,y,a:a??this.vel(-3,3),vx:0,vy:0,kx:0,ky:0,no,szet:0,olv:0,bol:0,kint:0,ved:0,ki:null,ut:this.rnd()*6,m:{t:this.vel(0,1.5),ux:0,uy:0,cel:null}};this.h.push(o);return o}
  ujJatekos({id,gep=false}){const p={id,gep,mx:0,my:0,a:null,all:'bent',t:0,hut:0,aj:0,fog:0,leb:0,tev:0,gt:this.vel(3,7),bt:this.vel(9,20),cel:null,hol:null};this.k.push(p);return p}
  beull(p,hol){const a=this.hoember(hol,1);a.ki=p;p.a=a;p.all='bent';return a}
  // menet közben érkező: egy igazi hóember helyére bújik
  jon(id){let p=this.j(id);if(p)return p;p=this.ujJatekos({id});this.bebujik(p);return p}
  elmegy(id){const p=this.j(id);if(!p)return;this.k=this.k.filter(q=>q!==p);const a=p.a;if(a){a.ki=null;a.kint=0;a.m={t:.5,ux:0,uy:0,cel:null};if(this.fz==='hajra')this.szetesik(a)}}
  bebujik(p,honnan){const l=this.h.filter(a=>!a.ki&&!a.szet&&!a.olv&&a.no>=1),tavol=honnan?l.filter(a=>hossz(a.x-honnan.x,a.y-honnan.y)>7):l,v=tavol.length?tavol:l;
    if(v.length&&this.fz!=='hajra'){const a=v[this.rnd()*v.length|0];a.ki=p;a.m.cel=null;p.a=a}else this.beull(p,this.hely(6,honnan));p.all='bent';p.hol=null;p.hut=.6;this.esem.push({t:'uj',id:p.id})}
  irany(id,x,y){const p=this.j(id);if(!p)return;const h=hossz(x,y);if(h<.28){p.mx=p.my=0}else{p.mx=x/h;p.my=y/h}}
  lathato(a){return !!a.ki&&(this.fz==='gyak'||this.fz==='hajra'||a.kint>0)}
  el(a){return !a.szet&&a.olv<.4&&a.no>.6}
  bok(id){const p=this.j(id),a=p?.a;if(!a||p.all!=='bent'||p.hut>0||this.vege||this.fz==='kever'||a.kint>0)return false;p.hut=SZ.hut;a.bol=.45;this.esem.push({t:'bok',id});
    let c=null,m=1e9;for(const b of this.h){if(b===a||!this.el(b))continue;const dx=b.x-a.x,dy=b.y-a.y,d=hossz(dx,dy);if(d>SZ.bok)continue;const s=d+Math.abs(szogk(Math.atan2(dy,dx)-a.a))*.45;if(s<m){m=s;c=b}}
    if(!c)return true;a.a=Math.atan2(c.y-a.y,c.x-a.x);
    if(this.fz==='gyak'||this.fz==='hajra'){if(c.ki){c.kx=Math.cos(a.a)*11;c.ky=Math.sin(a.a)*11;this.esem.push({t:'lok',id,cel:c.ki.id,x:c.x,y:c.y})}else{this.szetesik(c);this.esem.push({t:'proba',id,x:c.x,y:c.y})}return true}
    if(c.ki){if(c.ved>0)return true;const q=c.ki;p.fog++;q.leb++;q.all='repul';q.t=SZ.repul;q.hol={x:c.x,y:c.y,a:c.a};q.a=null;this.h=this.h.filter(b=>b!==c);this.ujKell.push(this.vel(1,4));this.esem.push({t:'fogas',id:q.id,ki:id,x:c.x,y:c.y})}
    else{p.tev++;this.szetesik(c);a.kint=SZ.kint;a.ved=SZ.ved;this.esem.push({t:'teves',id,x:c.x,y:c.y})}return true}
  szetesik(a){a.szet=.001;if(this.fz==='bujik'||this.gyak)this.ujKell.push(this.vel(2,4.5))}
  ajandek(o={}){const h=this.hely(),q={x:o.x??h.x,y:o.y??h.y};this.kitol(q,.8);this.aj.push({sz:++this.sz,x:q.x,y:q.y,arany:!!o.arany,t:0,as:0,ki:null,eso:!!o.eso,hiv:this.rnd()<.75?this.vel(1.5,6):99})}
  get ajDb(){return this.gyak?3:Math.min(6,2+Math.ceil(this.k.length*.35))}
  szakasz(){const t=this.t;return this.gyak?'gyak':t<SZ.kever?'kever':t<SZ.kever+SZ.bujik?'bujik':t<SZ.kever+SZ.bujik+SZ.olvad?'olvad':'hajra'}
  static get ossz(){return SZ.kever+SZ.bujik+SZ.olvad+SZ.hajra}
  lep(dt){if(this.vege)return;this.t+=dt;const f=this.szakasz();if(f!==this.fz){this.fz=f;this.esem.push({t:f});if(f==='olvad')this.olvT=.8;if(f==='hajra'){for(const a of this.h){if(!a.ki)this.szetesik(a);a.kint=0}for(const p of this.k)if(p.all==='repul')this.bebujik(p);this.aj.forEach(g=>g.eso=true);this.esoDb=Math.round(6+this.k.length*2.4);this.esoT=.7}}
    if(!this.gyak)this.csavarok(dt,f);
    if(!this.gyak&&this.t>=Banda.ossz){this.vege=true;for(const a of this.h)a.vx=a.vy=0;this.esem.push({t:'vege'});return}
    // olvadás: egyenletesen fogynak az igazi hóemberek
    if(f==='olvad'&&(this.olvT-=dt)<=0){const l=this.h.filter(a=>!a.ki&&!a.olv&&!a.szet),v=SZ.kever+SZ.bujik+SZ.olvad-this.t-3.5;if(l.length){const a=l[this.rnd()*l.length|0];a.olv=.001;this.esem.push({t:'olvadt',x:a.x,y:a.y})}this.olvT=l.length>1?Math.max(.12,v/(l.length-1)):99}
    this.ujKell=this.ujKell.filter(t=>{if(f!=='bujik'&&f!=='gyak')return false;return true}).map(t=>t-dt);while(this.ujKell.some(t=>t<=0)){this.ujKell.splice(this.ujKell.findIndex(t=>t<=0),1);this.hoember(this.hely())}
    // ajándékok
    if(f==='hajra'){if(this.esoDb>0&&(this.esoT-=dt)<=0){this.esoDb--;this.esoT=9.5/Math.max(8,6+this.k.length*2.4);this.ajandek({eso:true,x:this.vel(-W+1.5,W-1.5),y:this.vel(-H+1.2,H-1.2)})}}
    else if(f!=='kever'){if(this.aj.length<this.ajDb&&(this.ajKell-=dt)<=0){this.ajandek();this.ajKell=this.vel(.6,2.2)}}
    for(const p of this.k){if(p.hut>0)p.hut-=dt;if(p.all==='repul'&&(p.t-=dt)<=0)this.bebujik(p,p.hol);if(p.gep&&p.a)this.gep(p,dt)}
    for(const a of this.h)this.mozog(a,dt,f);
    const l=this.h;for(let i=0;i<l.length;i++)for(let k=i+1;k<l.length;k++){const a=l[i],b=l[k];if(a.szet||b.szet)continue;let dx=b.x-a.x,dy=b.y-a.y,d=hossz(dx,dy);if(d>=R*2)continue;if(d<.01){dx=1;dy=0;d=1}const t=(R*2-d)*.5*Math.min(1,dt*14),x=dx/d*t,y=dy/d*t;a.x-=x;a.y-=y;b.x+=x;b.y+=y}
    for(const a of l){this.kitol(a,R);a.x=kozt(-W+R,W-R,a.x);a.y=kozt(-H+R,H-R,a.y)}
    if(f!=='kever')this.asas(dt);this.h=this.h.filter(a=>a.szet<1&&a.olv<1)}
  kitol(a,r){for(const o of this.fak){const dx=a.x-o.x,dy=a.y-o.y,d=hossz(dx,dy)||.01,m=o.r+r*.6;if(d<m){a.x=o.x+dx/d*m;a.y=o.y+dy/d*m}}}
  // a pálya saját szabálya: szoborjáték (síp: megállni), arany ajándék és hóvihar a fináléban
  csavarok(dt,f){if(f!=='bujik'&&f!=='olvad'){if(this.szobor){this.szobor=null;this.esem.push({t:'mehet'})}return}
    if(this.csavar==='szobor'){const z=this.szobor;if(!z){if((this.sipT-=dt)<=0){this.szobor={t:0};this.esem.push({t:'sip'});for(const a of this.h)a.kes=this.vel(.15,.75);for(const p of this.k){p.mozd=false;p.kesik=p.gep&&this.rnd()<.14?this.vel(.5,1.3):0}}}
      else{z.t+=dt;if(z.t>SZ.turelem&&z.t<SZ.turelem+SZ.all)for(const p of this.k){const a=p.a;if(!a||p.all!=='bent'||p.mozd||a.kint>0)continue;if(hossz(a.vx,a.vy)>.75){p.mozd=true;a.kint=SZ.kint;a.ved=0;this.esem.push({t:'mozgott',id:p.id,x:a.x,y:a.y})}}
        if(z.t>=SZ.turelem+SZ.all){this.szobor=null;this.sipT=this.vel(13,22);this.esem.push({t:'mehet'})}}}
    if(this.csavar==='finale'){if((this.aranyT-=dt)<=0){this.aranyT=this.vel(20,28);this.ajandek({arany:true});this.esem.push({t:'arany'})}if((this.viharT-=dt)<=0){this.viharT=this.vel(28,38);this.esem.push({t:'vihar'})}}}
  mozog(a,dt,f){if(a.no<1)a.no=Math.min(1,a.no+dt/SZ.no);if(a.szet){a.szet+=dt/SZ.szet;return}if(a.olv){a.olv+=dt/SZ.olv;a.vx=a.vy=0;return}if(a.bol>0)a.bol-=dt;if(a.ved>0)a.ved-=dt;if(a.kint>0&&(a.kint-=dt)<=0){a.kint=0;this.esem.push({t:'vissza',id:a.ki?.id,x:a.x,y:a.y})}
    const p=a.ki;let x,y;if(p&&!p.gep&&f!=='kever'){x=p.mx;y=p.my}else{this.gondol(a,dt,f);x=a.m.ux;y=a.m.uy}
    const s=SEB*(f==='kever'?1.6:f==='hajra'||a.kint>0||f==='gyak'&&p?1.35:1)*(a.bol>0?.35:1),q=Math.min(1,dt*(this.csavar==='jeg'?1.7:9));a.vx+=(x*s-a.vx)*q;a.vy+=(y*s-a.vy)*q;a.kx*=1-Math.min(1,dt*5);a.ky*=1-Math.min(1,dt*5);a.x+=(a.vx+a.kx)*dt;a.y+=(a.vy+a.ky)*dt;const v=hossz(a.vx,a.vy);a.ut+=v*dt;if(v>.5)a.a+=szogk(Math.atan2(a.vy,a.vx)-a.a)*Math.min(1,dt*9)}
  // az igazi hóemberek (és a gépi játékosok) sétája: úgy megy, ahogy egy ember húzná a telefonját
  gondol(a,dt,f){const m=a.m;const z=this.szobor;if(z&&z.t>(a.ki?.gep&&a.ki.kesik?a.ki.kesik+SZ.turelem:a.kes??.4)&&a.kint<=0){m.ux=m.uy=0;m.t=Math.max(m.t,.15);return}m.t-=dt;if(m.cel){const g=m.cel;if(!this.aj.includes(g)||(m.cv-=dt)<0){m.cel=null;m.ux=m.uy=0;m.t=this.vel(.2,1.1);return}const dx=g.x-a.x,dy=g.y-a.y,d=hossz(dx,dy);if(d<(m.kozel??.75)){m.ux=m.uy=0;return}const w=Math.atan2(dy,dx)+Math.sin(this.t*2.1+a.sz)*.22;m.ux=Math.cos(w);m.uy=Math.sin(w);return}
    const kifele=(a.x>W-2&&m.ux>.2)||(a.x<2-W&&m.ux<-.2)||(a.y>H-1.8&&m.uy>.2)||(a.y<1.8-H&&m.uy<-.2);if(m.t>0&&!kifele)return;
    const ment=m.ux||m.uy;if(ment&&!kifele&&f!=='kever'&&this.rnd()<.55){m.ux=m.uy=0;m.t=this.rnd()<.14?this.vel(2.4,4.6):this.vel(.25,1.9);if(!a.ki&&this.rnd()<.13)a.bol=.45;return}
    let w=ment&&!kifele?Math.atan2(m.uy,m.ux)+(this.rnd()<.5?-1:1)*this.vel(.35,2.1):this.vel(-3.14,3.14);if(kifele||Math.abs(a.x)>W-2.5||Math.abs(a.y)>H-2.2)w=Math.atan2(-a.y*1.2+this.vel(-4,4),-a.x+this.vel(-6,6));m.ux=Math.cos(w);m.uy=Math.sin(w);m.t=f==='kever'?this.vel(.5,1.2):this.vel(.45,2.7)}
  asas(dt){for(const g of this.aj){g.t+=dt;if(g.t<(g.eso?.75:.4))continue;
      if(!g.eso&&!this.szobor&&this.fz!=='gyak'&&(g.hiv-=dt)<0){g.hiv=99;const l=this.h.filter(a=>!a.ki&&!a.m.cel&&!a.olv&&!a.szet&&hossz(a.x-g.x,a.y-g.y)<11);if(l.length){const a=l[this.rnd()*l.length|0];a.m.cel=g;a.m.cv=12;a.m.kozel=.75}}
      let c=null,m=g.eso?1.45:1.3;for(const a of this.h){if(!this.el(a)||g.eso&&!a.ki)continue;const d=hossz(a.x-g.x,a.y-g.y);if(d<m&&(g.eso||hossz(a.vx,a.vy)<(this.csavar==='jeg'?1.5:.9))){m=d;c=a}}
      if(!c){g.as=Math.max(0,g.as-dt*2);g.ki=null;continue}if(g.ki!==c.sz){g.ki=c.sz;g.as=0}g.as+=dt/SZ.asas;if(g.as>=1||g.eso){g.kesz=true;const p=c.ki;if(p)p.aj+=g.arany?3:1;this.esem.push({t:'ajandek',id:p?.id??null,arany:g.arany,x:g.x,y:g.y})}}
    if(this.aj.some(g=>g.kesz))this.aj=this.aj.filter(g=>!g.kesz)}
  // gépi játékos: néha ajándékért megy, követi a lebukottat, és időnként rosszul tippel
  gep(p,dt){const a=p.a,f=this.fz;if(f==='kever')return;const legk=(l,m)=>{let c=null;for(const o of l){const d=hossz(o.x-a.x,o.y-a.y);if(d<m){m=d;c=o}}return c};
    if(f==='hajra'||f==='gyak'){if(a.m.cel&&!this.aj.includes(a.m.cel)){a.m.cel=null;a.m.ux=a.m.uy=0;p.gt=this.vel(.5,1.4)}if(!a.m.cel&&(p.gt=Math.min(p.gt,1.5)-dt)<0){a.m.cel=legk(this.aj,99);a.m.cv=6;a.m.kozel=.5}return}
    if((p.gt-=dt)<0){p.gt=this.vel(7,13);if(!a.m.cel){a.m.cel=legk(this.aj,14);a.m.cv=9;a.m.kozel=.7}}
    if(a.kint>0){p.bt=Math.max(p.bt,6);return}
    const l=this.h.find(b=>b!==a&&b.kint>0&&b.ved<=0&&hossz(b.x-a.x,b.y-a.y)<8);if(l){p.uld??=this.rnd()<.45;if(p.uld){a.m.cel=null;const d=hossz(l.x-a.x,l.y-a.y);a.m.ux=(l.x-a.x)/d;a.m.uy=(l.y-a.y)/d;a.m.t=.2;if(d<2.4)this.bok(p.id)}return}p.uld=undefined;
    if((p.bt-=dt)<0){const b=legk(this.h.filter(b=>b!==a&&this.el(b)&&(b.ki||this.rnd()<.5)),2.7);if(b){p.bt=this.vel(14,28);this.bok(p.id)}else p.bt=1}}
  pont(p){return p.aj+p.fog*SZ.fogas}
  sorrend(){const s=[...this.k].sort((a,b)=>this.pont(b)-this.pont(a)||b.fog-a.fog);s.forEach((p,i)=>p.hely=i&&this.pont(s[i-1])===this.pont(p)?s[i-1].hely:i+1);return s}
}
