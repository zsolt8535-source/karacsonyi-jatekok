// Léghoki: a szabályok, a korong mozgása, a sorcsere és a gépi ütők, rajzolás nélkül.
// Asztal: x jobbra, y fölfelé; a pirosak (0) balról jobbra támadnak, a kékek (1) jobbról balra.
export const UR=1,KR=.65,GOL=7,IDO=180,CSERE=18,EGYSZERRE=4,ARANY=1.84,SAROK=.17;
const FELHOSSZ=[0,13.5,15.5,17.5,19.5],VMAX=[0,26,29,31,33],VMIN=4,LEP=1/240,KAPU=[0,.215,.25,.265,.285];
const koz=(a,b,c)=>Math.max(a,Math.min(b,c)),hyp=Math.hypot;
export const irany=cs=>cs?-1:1;
export class Meccs{
  // jl: [{id,cs,robot,segit}] ; a gépi ütőket a hívó teszi hozzá, hogy mindkét oldalon legyen elég
  constructor(jl,{rnd=Math.random,gol=GOL,ido=IDO}={}){this.rnd=rnd;this.golCel=gol;this.ido=ido;this.k=[];this.esem=[];this.t=0;this.ct=0;this.all=[0,0];this.vege=false;this.arany=false;this.nyertes=null;this.sor=0;
    for(const j of jl)this.k.push(this.ujJ(j));const n=[0,1].map(c=>this.k.filter(p=>p.cs===c).length);this.A=koz(1,EGYSZERRE,Math.max(...n));this.L=FELHOSSZ[this.A];this.H=this.L/ARANY;this.RC=this.L*SAROK;this.g=this.g0=this.L*KAPU[this.A];this.elo=this.g0+.5;
    this.u=[];for(const cs of [0,1])for(let i=0;i<this.A;i++){const h=this.hazi(cs,i);this.u.push({cs,i,x:h[0],y:h[1],tx:h[0],ty:h[1],vx:0,vy:0,p:null,nyul:-9,ut:-9,gt:0,gy:0,hiba:0,loves:0,px:0,py:0,pvx:0})}
    for(const u of this.u){const p=this.k.filter(p=>p.cs===u.cs&&!p.be).sort((a,b)=>a.sor-b.sor)[0];if(p)this.beall(u,p)}
    this.kor={x:0,y:0,vx:0,vy:0,lat:true};this.fagy=1;this.fele=rnd()<.5?0:1;this.tart={x:0,y:0,t:0,f:0,ft:0};this.erint=[null,null];this.tam=[null,null]}
  ujJ(j){return{id:j.id,cs:j.cs,robot:!!j.robot,gep:!!j.gep,segit:j.segit!==false,be:false,sor:this.sor++,bent:0,gol:0,on:0,lent:false}}
  j(id){return this.k.find(p=>p.id===id)}
  utoje(p){return this.u.find(u=>u.p===p)}
  auto(p){return!p||p.robot||p.gep}
  beall(u,p){if(u.p){u.p.be=false;u.p.sor=this.sor++}u.p=p;p.be=true;p.bent=this.t;p.lent=false;u.tx=u.x;u.ty=u.y;u.nyul=this.t}
  // Alapállás: elöl és hátul felváltva, egyenletesen szétosztva
  hazi(cs,i){const s=-irany(cs),L=this.L,H=this.H,q=[[[.72,0]],[[.8,-.2],[.42,.25]],[[.82,0],[.42,-.45],[.42,.45]],[[.82,-.2],[.82,.2],[.38,-.5],[.38,.5]]][this.A-1][i];return[s*q[0]*L,q[1]*H]}
  // --- ki- és belépés, csere
  varok(cs){return this.k.filter(p=>p.cs===cs&&!p.be&&!this.auto(p)).sort((a,b)=>a.sor-b.sor)}
  // Ha pihenő ember is van, a gépi vagy elaludt ütő helyére azonnal beáll
  potol(cs){for(const u of this.u)if(u.cs===cs&&this.auto(u.p)){const v=this.varok(cs)[0];if(!v)return;const r=u.p;this.beall(u,v);if(r?.robot&&!r.kilepett)this.k=this.k.filter(p=>p!==r);this.esem.push({t:'be',id:v.id})}}
  jon(j){const n=[0,1].map(c=>this.k.filter(p=>p.cs===c&&!p.robot).length),p=this.ujJ({...j,cs:j.cs??(n[0]<=n[1]?0:1)});this.k.push(p);this.potol(p.cs);return p}
  gepre(p,b){p.gep=b;p.lent=false;if(b){if(p.be)this.potol(p.cs)}else{const u=this.utoje(p);if(u){u.tx=u.x;u.ty=u.y;u.nyul=this.t}else this.potol(p.cs)}}
  kovetkezok(cs){return this.varok(cs).slice(0,this.A)}
  cserel(){this.ct=0;let volt=false;for(const cs of [0,1]){const be=this.kovetkezok(cs),ki=this.u.filter(u=>u.cs===cs).sort((a,b)=>(this.auto(b.p)-this.auto(a.p))||a.p.bent-b.p.bent);be.forEach((p,i)=>{const r=ki[i].p;this.beall(ki[i],p);volt=true;this.esem.push({t:'ki',id:r.id},{t:'be',id:p.id})})}if(volt)this.esem.push({t:'csere'});return volt}
  // A húzás elmozdulása az asztal mértékében; az ütő mindig onnan folytatja, ahol van
  huz(p,dx,dy){const u=this.utoje(p);if(!u||this.auto(p))return;[u.tx,u.ty]=this.hatar(u.cs,u.tx+dx,u.ty+dy);u.nyul=this.t}
  // Az ütő a saját térfelén marad, a lekerekített sarkokban is, és a kapu előtti félkörbe nem mehet be: így nem lehet a kaput eltorlaszolni
  hatar(cs,x,y){const s=irany(cs),L=this.L-UR,H=this.H-UR;let a=koz(UR,L,-s*x),b=koz(-H,H,y);const r=this.RC-UR,cx=this.L-this.RC,cy=this.H-this.RC;if(r>0&&a>cx&&Math.abs(b)>cy){const dx=a-cx,dy=Math.abs(b)-cy,d=hyp(dx,dy);if(d>r){a=cx+dx/d*r;b=Math.sign(b)*(cy+dy/d*r)}}const ex=this.L-a,ed=hyp(ex,b);if(ed<this.elo){if(ed<.01)a=this.L-this.elo;else{a=this.L-ex/ed*this.elo;b=b/ed*this.elo}if(a>L){a=L;b=(b<0?-1:1)*Math.sqrt(Math.max(0,this.elo**2-UR*UR))}}return[-s*a,b]}
  frissit(dt){if(this.vege)return;const n=Math.max(1,Math.ceil(dt/LEP-1e-6)),h=dt/n;for(let i=0;i<n&&!this.vege;i++)this.lepes(h)}
  lepes(h){const K=this.kor;this.utok(h);
    if(this.fagy>0){this.fagy-=h;if(this.fagy<=0){this.fagy=0;this.bedob()}return}
    this.t+=h;this.ct+=h;
    if(this.arany)this.g=Math.min(this.H-this.RC-.2,this.g+h*.09);
    if(this.t>=this.ido&&!this.arany){if(this.all[0]!==this.all[1])return this.veg(this.all[0]>this.all[1]?0:1);this.arany=true;this.esem.push({t:'arany'})}
    if(this.ct>=CSERE)this.cserel();
    this.korong(h);if(this.fagy>0||this.vege)return;
    // beragadt, hosszú aranygólnál 12 mp-ig nem lett belőle gól, vagy valaki csak őrzi: újra középről, a másik csapat felé
    const T=this.tart;if(hyp(K.x-T.x,K.y-T.y)>2.6){T.x=K.x;T.y=K.y;T.t=0}else T.t+=h;const f=K.x<0?0:1;if(f!==T.f){T.f=f;T.ft=0}else T.ft+=h;T.o=(T.o||0)+h;if(T.t>2.6||T.ft>11||T.o>12&&this.t>this.ido+30){this.fele=1-f;this.kozepre(1);this.esem.push({t:'ujra'})}}
  kozepre(ido){this.celra=null;this.adogat=null;this.all5=0;Object.assign(this.kor,{x:0,y:0,vx:0,vy:0});this.fagy=ido;this.tart={x:0,y:0,t:0,f:0,ft:0};this.erint=[null,null]}
  bedob(){const c=this.adogat;this.adogat=null;if(c!=null){Object.assign(this.kor,{x:-irany(c)*this.L*.3,y:0,vx:0,vy:0,lat:true});this.all5=5;return}const a=(this.rnd()-.5)*1.3,s=this.fele?1:-1;this.kor.x=this.kor.y=0;this.kor.vx=s*Math.cos(a)*5.5;this.kor.vy=Math.sin(a)*5.5;this.kor.lat=true}
  veg(cs){this.vege=true;this.nyertes=cs;this.esem.push({t:'vege',cs})}
  // --- ütők
  utok(h){const K=this.kor,U=this.u;this.gepek(h);
    for(const u of U){const p=u.p;let tx=u.tx,ty=u.ty;
      if(!this.auto(p)&&p.segit){const e=this.t-u.nyul,d=hyp(K.x-u.x,K.y-u.y);
        // aki rég nem nyúlt hozzá, annak az ütője lassan hazamegy védeni; hosszú aranygólnál a fal mellé áll félre, különben örökké kivédhetné a korongot
        if(!p.lent&&e>2.5&&!this.fagy){const q=this.hazi(u.cs,u.i),y=this.t>this.ido+20?(u.i%2?-1:1)*(this.H-UR):koz(-this.H*.6,this.H*.6,q[1]*.5+K.y*.45),dx=q[0]-u.tx,dy=y-u.ty,l=hyp(dx,dy),s=Math.min(1,5*h/(l||1));u.tx+=dx*s;u.ty+=dy*s;tx=u.tx;ty=u.ty}
        // közeli korongnál egy kicsit segít magasságban eltalálni
        else if(d<4.6&&K.x*-irany(u.cs)>0)ty+=(K.y-ty)*.28*(1-d/4.6)}
      const x0=u.x,y0=u.y,k=1-Math.exp(-h*(this.auto(p)?22:36));let dx=(tx-u.x)*k,dy=(ty-u.y)*k;const l=hyp(dx,dy),m=70*h;if(l>m){dx*=m/l;dy*=m/l}u.x+=dx;u.y+=dy;u.x0=x0;u.y0=y0}
    // csapattársak nem állnak egymásra
    for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){const a=U[i],b=U[j];if(a.cs!==b.cs)continue;let dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);if(d>=UR*2)continue;if(d<.01){dx=0;dy=1;d=1}const q=(UR*2-d)/2;a.x-=dx/d*q;a.y-=dy/d*q;b.x+=dx/d*q;b.y+=dy/d*q}
    for(const u of U){[u.x,u.y]=this.hatar(u.cs,u.x,u.y);const vx=(u.x-u.x0)/h,vy=(u.y-u.y0)/h;u.vx+=(vx-u.vx)*.3;u.vy+=(vy-u.vy)*.3}}
  // --- korong
  korong(h){const K=this.kor;
    // amíg a kezdő hozzá nem ér, a korong áll; 5 másodperc után magától elindul felé a másik oldalra
    let all=false;if(this.all5>0){if(K.vx||K.vy)this.all5=0;else{all=true;this.tart.t=0;this.all5-=h;if(this.all5<=0){all=false;K.vx=K.x<0?6:-6;K.vy=(this.rnd()-.5)*4}}}const mx=VMAX[this.A];let v=hyp(K.vx,K.vy);if(v>mx){K.vx*=mx/v;K.vy*=mx/v;v=mx}
    if(all){}else if(v>VMIN){const q=Math.exp(-.08*h);K.vx*=q;K.vy*=q}else if(v>.05){const q=1+2.5*h;K.vx*=q;K.vy*=q}else{const a=this.rnd()*6.283;K.vx=Math.cos(a);K.vy=Math.sin(a)}
    K.x+=K.vx*h;K.y+=K.vy*h;
    for(let i=0;i<3;i++){let volt=false;for(const u of this.u)volt=this.utes(u)||volt;volt=this.fal()||volt;if(!volt)break}
    // A célzási segítség akkor fordít egyet a korongon, amikor az elvált az ütőtől: lassú korongnál a még lendülő ütő utolérné, és félrelökné
    const c=this.celra;if(c&&hyp(K.x-c.x,K.y-c.y)>UR+KR+.25){this.celra=null;this.cel(c)}
    // falhoz szorítva az ütő enged, a korong sosem csúszik alá
    for(const u of this.u){const dx=u.x-K.x,dy=u.y-K.y,d=hyp(dx,dy),R=UR+KR;if(d<R-.001&&d>.001)[u.x,u.y]=this.hatar(u.cs,K.x+dx/d*R,K.y+dy/d*R)}
    if(Math.abs(K.x)>this.L+KR*1.1)this.golLett(K.x>0?0:1)}
  utes(u){const K=this.kor,R=UR+KR;let nx=K.x-u.x,ny=K.y-u.y,d=hyp(nx,ny);if(d>=R)return false;if(d<.001){nx=irany(u.cs);ny=0;d=1}nx/=d;ny/=d;K.x=u.x+nx*R;K.y=u.y+ny*R;
    let mx=u.vx,my=u.vy;const ml=hyp(mx,my);if(ml>30){mx*=30/ml;my*=30/ml}const r=(K.vx-mx)*nx+(K.vy-my)*ny;if(r<0){K.vx-=1.82*r*nx;K.vy-=1.82*r*ny;
      const p=u.p;if(p){this.erint[u.cs]={p,t:this.t};this.utso=u.cs;if(this.t-u.ut>.12){this.celra=p.segit&&!this.auto(p)?u:null;this.esem.push({t:'ut',id:p.id,e:Math.min(1,-r/30),x:K.x,y:K.y})}u.ut=this.t}}return true}
  // Célzási segítség: az ellenfél kapuja felé fordít egy keveset, a saját kaputól elfelé
  cel(u){const K=this.kor,s=irany(u.cs),v=hyp(K.vx,K.vy);if(v<4)return;const a=Math.atan2(K.vy,K.vx);let b,m;if(K.vx*s>0){b=Math.atan2(koz(-this.g*.5,this.g*.5,K.y)-K.y,s*this.L-K.x);m=.3}else{b=Math.PI/2*(K.y>=0?1:-1);m=Math.abs(K.y)<this.g*1.6?.6:0}
    const d=koz(-m,m,Math.atan2(Math.sin(b-a),Math.cos(b-a)));K.vx=Math.cos(a+d)*v;K.vy=Math.sin(a+d)*v}
  vissza(nx,ny,e=.96){const K=this.kor,r=K.vx*nx+K.vy*ny;if(r>=0)return;K.vx-=(1+e)*r*nx;K.vy-=(1+e)*r*ny;if(r<-6)this.esem.push({t:'fal',e:Math.min(1,-r/30),x:K.x,y:K.y})}
  fal(){const K=this.kor,{L,H,RC,g}=this,ax=Math.abs(K.x),ay=Math.abs(K.y),sx=Math.sign(K.x)||1,sy=Math.sign(K.y)||1;
    // a kapun belül: a két oldala tereli
    if(ay<g&&ax>L-KR){if(ax>=L){if(ay>g-KR){K.y=sy*(g-KR);this.vissza(0,-sy,.6);return true}return false}
      const dx=ax-L,dy=ay-g,d=hyp(dx,dy);if(d<KR&&d>.001){const nx=sx*dx/d,ny=sy*dy/d;K.x=sx*(L+dx/d*KR);K.y=sy*(g+dy/d*KR);this.vissza(nx,ny);return true}return false}
    const cx=L-RC,cy=H-RC,r=RC-KR;if(ax>cx&&ay>cy){const dx=ax-cx,dy=ay-cy,d=hyp(dx,dy);if(d<=r)return false;K.x=sx*(cx+dx/d*r);K.y=sy*(cy+dy/d*r);this.vissza(-sx*dx/d,-sy*dy/d);return true}
    let v=false;if(ay>H-KR){K.y=sy*(H-KR);this.vissza(0,-sy);v=true}if(ax>L-KR){K.x=sx*(L-KR);this.vissza(-sx,0);v=true}return v}
  golLett(cs){this.all[cs]++;const e=this.erint[cs],o=this.erint[1-cs],on=!!o&&(!e||(this.utso!==cs&&this.t-e.t>4)),p=on?o.p:e?.p||null;if(p)on?p.on++:p.gol++;this.esem.push({t:'gol',cs,id:p?.id??null,on});this.fele=1-cs;this.kor.lat=false;
    if(this.arany||this.all[cs]>=this.golCel)return this.veg(cs);if(this.ct>=CSERE*.6)this.cserel();this.kozepre(2);this.kor.lat=false;this.adogat=1-cs}
  // --- gépi ütők: emberi lassúsággal látják a korongot, mellé is céloznak, és ha vezetnek, még lassulnak
  gepek(h){const K=this.kor;for(const cs of [0,1]){const l=this.u.filter(u=>u.cs===cs&&this.auto(u.p));if(!l.length)continue;const s=irany(cs),seb=koz(8,13,11-(this.all[cs]-this.all[1-cs])*.8);
      for(const u of l){u.gt-=h;if(u.gt<=0){u.gt=.16+this.rnd()*.22;u.px=K.x+K.vx*.1;u.py=K.y+K.vy*.1;u.pvx=K.vx;u.gy=(this.rnd()-.5)*1.7;u.hiba=(this.rnd()-.5)*this.g*3.2}}
      let kozel=null,kd=1e9;if(!this.fagy)for(const u of l){if(!(u.px*s<0||(u.pvx*s<-4&&u.px*s<4)))continue;const d=hyp(u.px-u.x,u.py-u.y)-(u===this.tam[cs]?1.5:0);if(d<kd){kd=d;kozel=u}}this.tam[cs]=kozel;
      for(const u of l){const q=this.hazi(cs,u.i),{px,py}=u;let v=seb*.6,cx,cy;
        if(u===kozel){const dx=s*this.L-px,dy=koz(-this.g,this.g,u.hiba)-py,d=hyp(dx,dy),ix=dx/d,iy=dy/d;
          if((px-u.x)*s<=-.3){cx=px-s*3.2;cy=py+(Math.abs(py-u.y)<UR*2?(u.y>py?2.6:-2.6):0);v=seb*1.15}
          else{const hx=px-ix*2.5,hy=py-iy*2.5;if(hyp(hx-u.x,hy-u.y)<1.3||u.loves>0){u.loves=(u.loves>0?u.loves:.3)-h;cx=px+ix*1.2;cy=py+iy*1.2;v=seb*1.8}else{cx=hx;cy=hy;v=seb}}}
        else{u.loves=0;cx=q[0];cy=koz(-this.H*.75,this.H*.75,q[1]*.75+(u.py||0)*.35)}
        [cx,cy]=this.hatar(cs,cx,cy+u.gy*.6);const dx=cx-u.tx,dy=cy-u.ty,d=hyp(dx,dy),m=v*h;u.tx+=d>m?dx*m/d:dx;u.ty+=d>m?dy*m/d:dy}}}
}
// Gépi ütők száma csapatonként, hogy mindkét oldalon ugyanannyian álljanak az asztalnál
export const potlas=n=>{const A=koz(1,EGYSZERRE,Math.max(...n));return n.map(x=>Math.max(0,A-x))};
