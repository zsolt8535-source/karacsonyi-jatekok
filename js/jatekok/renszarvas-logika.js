// Rénszarvasterelés: a szabályok, képernyő nélkül. A mező közepe a (0,0), x jobbra, y a távoli szél felé nő.
// A rénszarvasok a figurák elől menekülnek, és közben egy kicsit mindig a karám felé húznak: így egy kisgyerek
// ügyetlen mozgása is előbbre viszi a dolgot. Nincs vesztes: ami az idő végén kint maradt, azt a Mikulás hazafüttyenti.
export const L=18,H=10,KOR=6,IDO=90,JR=.95,SR=.8;
const FAL=.7,SFAL=1.7,VMAX=14,ELORE=4.5;
// a karám körönként máshol van: jobbra, balra, hátul. c: a kapu közepe a fal mentén, w: fél szélesség, m: mélység
export const KARAMOK=[{o:'j',c:0,w:4.2,m:5},{o:'b',c:0,w:3.8,m:4.8},{o:'f',c:0,w:4,m:4.4}];
// Hány rénszarvas legyen, milyen fürgék, és mekkora körben riadnak meg a figuráktól. Sok játékosnál szűkebb ez a kör,
// különben a tömeg magától betereli őket. A számok a teszt/renszarvas-szimulacio.mjs méréseiből jönnek.
// a három alapfokozat (könnyű, közepes, fürge) a körök között egyenletesen oszlik el
const fok=(t,i)=>{const x=i*2/(KOR-1),a=Math.min(1,Math.floor(x));return t[a]+(t[a+1]-t[a])*(x-a)};
export const korBeallit=(i,n)=>{const j=Math.max(1,Math.min(15,n));return{db:Math.round(fok([3,4,5],i)+fok([.7,.95,1.2],i)*j),seb:fok([4.6,5.5,6.4],i)*(1+.012*j),ido:IDO,hato:Math.max(3.2,5.2-.14*j),hu:.62}};
const kozt=(a,b,c)=>Math.max(a,Math.min(b,c));
// helyi karám-koordináta: u a faltól befelé, s a kapu közepétől oldalra
export const helyi=(P,x,y)=>P.o==='j'?[L-x,y-P.c]:P.o==='b'?[x+L,y-P.c]:[H-y,x-P.c];
export const vissza=(P,u,s)=>P.o==='j'?[L-u,P.c+s]:P.o==='b'?[u-L,P.c+s]:[P.c+s,H-u];

export class Terelo{
  constructor(ids=[],{kor=0,n=ids.length,rnd=Math.random,...felul}={}){
    Object.assign(this,{rnd,kor,letszam:Math.max(1,Math.min(15,n)),t:0,vege:false,futty:false,esem:[],k:[],d:[],haza:0},korBeallit(kor,n),felul);this.P=KARAMOK[kor%KARAMOK.length];
    ids.forEach(id=>this.jon(id));this.szarvasok()}
  // a figurák a karámmal átellenes oldalon, sorban állnak fel
  jon(id){const i=this.k.length,s=((i%5)-2)*2.6,u=2+Math.floor(i/5)*2.4,P=this.P;let x,y;if(P.o==='j'){x=u-L+1;y=s}else if(P.o==='b'){x=L-1-u;y=s}else{x=s*1.8;y=u-H+.5}
    const p={id,x,y,tx:x,ty:y,vx:0,vy:0,mozdult:-9,haza:0,riasztas:0};this.k.push(p);return p}
  j(id){return this.k.find(p=>p.id===id)}
  elmegy(id){this.k=this.k.filter(p=>p.id!==id);for(const d of this.d)if(d.ki===id)d.ki=null}
  // a célpont nem szaladhat messze a figura elé, hogy az ujj megállásakor a figura is hamar megálljon
  huz(p,dx,dy){let x=p.tx+dx-p.x,y=p.ty+dy-p.y;const m=Math.hypot(x,y);if(m>ELORE){x*=ELORE/m;y*=ELORE/m}p.tx=kozt(-L+FAL,p.x+x,L-FAL);p.ty=kozt(-H+FAL,p.y+y,H-FAL);p.mozdult=this.t}
  szarvasok(){const r=this.rnd;for(let i=0;i<this.db;i++){let x,y,jo=false;for(let p=0;p<60&&!jo;p++){x=(r()*2-1)*(L-3.5);y=(r()*2-1)*(H-2.5);const[u,s]=helyi(this.P,x,y);
        jo=!(u<this.P.m+4&&Math.abs(s)<this.P.w+3)&&this.k.every(q=>Math.hypot(q.x-x,q.y-y)>4.6)&&this.d.every(q=>Math.hypot(q.x-x,q.y-y)>2)}
      this.d.push({i,x,y,vx:0,vy:0,a:r()*6.283,bent:false,fel:0,ki:null,kov:0,sx:0,sy:0,allj:r()*2,lep:r()*9})}}
  get bent(){return this.d.reduce((n,d)=>n+d.bent,0)}
  // hova igyekezzen a karám felé: ha a kerítés mellől jönne, előbb a kapu elé
  cel(d){const P=this.P,[u,s]=helyi(P,d.x,d.y);const oldalt=Math.abs(s)>P.w-SR&&u<P.m+1.2;return vissza(P,oldalt?P.m+2.2:P.m*.35,kozt(-P.w*.5,s,P.w*.5))}
  // a Mikulás füttye: a kint maradtak maguktól hazaszaladnak
  futtyent(){if(this.futty)return;this.futty=true;this.maradt=this.d.length-this.bent;this.esem.push({t:'futty',db:this.maradt})}
  beer(d,p){const P=this.P,r=this.rnd;d.bent=true;const[su,ss]=[.6+r()*(P.m-1.8),(r()*2-1)*(P.w-1)];[d.sx,d.sy]=vissza(P,su,ss);this.haza++;const kie=p||this.j(d.ki);if(kie&&!this.futty)kie.haza++;this.esem.push({t:'haza',d,id:this.futty?null:kie?.id??null,db:this.bent})}
  frissit(dt){if(this.vege)return;for(let h=Math.min(dt,.1);h>1e-4;h-=.02)this.lepes(Math.min(.02,h))}
  lepes(dt){this.t+=dt;this.figurak(dt);this.szarvasLepes(dt)}
  // a figurák mozgása (a kör előtt és a kör végi ünneplés alatt csak ez fut)
  figurak(dt){const P=this.P;
    for(const p of this.k){let vx=(p.tx-p.x)*12,vy=(p.ty-p.y)*12;const v=Math.hypot(vx,vy);if(v>VMAX){vx*=VMAX/v;vy*=VMAX/v}p.vx=vx;p.vy=vy;p.x+=vx*dt;p.y+=vy*dt}
    // a figurák ne álljanak egymásba, és a karámba se menjenek be
    for(let a=0;a<this.k.length;a++){const p=this.k[a];for(let b=a+1;b<this.k.length;b++){const q=this.k[b],dx=q.x-p.x,dy=q.y-p.y,m=Math.hypot(dx,dy)||.01,at=JR*1.6-m;if(at>0){const f=at*.5/m;p.x-=dx*f;p.y-=dy*f;q.x+=dx*f;q.y+=dy*f}}
      const[u,s]=helyi(P,p.x,p.y);if(u<P.m&&Math.abs(s)<P.w+.5){[p.x,p.y]=vissza(P,P.m,s);const[tu,ts]=helyi(P,p.tx,p.ty);if(tu<P.m&&Math.abs(ts)<P.w+.5)[p.tx,p.ty]=vissza(P,P.m,ts)}
      p.x=kozt(-L+FAL,p.x,L-FAL);p.y=kozt(-H+FAL,p.y,H-FAL)}}
  szarvasLepes(dt){const P=this.P;
    for(const d of this.d){
      if(d.bent){const dx=d.sx-d.x,dy=d.sy-d.y,m=Math.hypot(dx,dy),v=m>.15?Math.min(3.2,m*3):0;d.vx=m?dx/m*v:0;d.vy=m?dy/m*v:0;d.x+=d.vx*dt;d.y+=d.vy*dt;if(v>.3)d.a=Math.atan2(d.vy,d.vx);d.fel=0;continue}
      let cx=0,cy=0,leg=null,legS=0;
      if(!this.futty)for(const p of this.k){const dx=d.x-p.x,dy=d.y-p.y,m=Math.hypot(dx,dy);if(m>=this.hato)continue;const mozog=this.t-p.mozdult<1.5,e=(1-m/this.hato)*(mozog?1.35:.8);cx+=dx/(m||.1)*e;cy+=dy/(m||.1)*e;if(e>legS){legS=e;leg=p}}
      const ero=Math.hypot(cx,cy);let vx=0,vy=0;
      if(this.futty){const[tx,ty]=this.cel(d),dx=tx-d.x,dy=ty-d.y,m=Math.hypot(dx,dy)||1;vx=dx/m*9;vy=dy/m*9}
      else if(leg){const[tx,ty]=this.cel(d),dx=tx-d.x,dy=ty-d.y,m=Math.hypot(dx,dy)||1,nx=ero>.02?cx/ero:0,ny=ero>.02?cy/ero:0,
          hu=this.hu,ux=nx+dx/m*hu,uy=ny+dy/m*hu,um=Math.hypot(ux,uy)||1,v=this.seb*kozt(.45,.35+legS*1.5,1);vx=ux/um*v;vy=uy/um*v;
        if(d.fel<=0){leg.riasztas++;this.esem.push({t:'riad',d,id:leg.id})}d.fel=.7;d.ki=leg.id}
      else{d.allj-=dt;if(d.allj<0){d.allj=1.5+this.rnd()*3;d.a+=(this.rnd()-.5)*3;d.seta=this.rnd()<.55?1:0}if(d.seta){vx=Math.cos(d.a)*.9;vy=Math.sin(d.a)*.9}d.fel-=dt}
      // egymást kerülik
      for(const q of this.d){if(q===d||q.bent)continue;const dx=d.x-q.x,dy=d.y-q.y,m=Math.hypot(dx,dy);if(m<SR*2.4&&m>.001){const f=(SR*2.4-m)*2.2/m;vx+=dx*f;vy+=dy*f}}
      // a fal mellett nem megy tovább kifelé, hanem végigszalad mellette: így mögé lehet kerülni
      for(const[ten,el,hat]of [[0,d.x,L-SFAL],[1,d.y,H-SFAL]]){const s=Math.sign(el),kozel=Math.abs(el)-(hat-1.4);if(kozel<=0)continue;const q=kozt(0,kozel/1.4,1),v=ten?vy:vx;
        if(v*s>0){const ki=v*s*q;if(ten){vy-=ki*s;vx+=(Math.sign(vx)||-Math.sign(d.x)||1)*ki*.8}else{vx-=ki*s;vy+=(Math.sign(vy)||-Math.sign(d.y)||1)*ki*.8}}
        if(leg){if(ten)vy-=s*q*2;else vx-=s*q*2}}
      const k=Math.min(1,dt*(leg||this.futty?9:3));d.vx+=(vx-d.vx)*k;d.vy+=(vy-d.vy)*k;
      const[u0,s0]=helyi(P,d.x,d.y);d.x+=d.vx*dt;d.y+=d.vy*dt;
      // a karám oldalfala: csak a kapun lehet bemenni
      let[u,s]=helyi(P,d.x,d.y);if(u<P.m&&Math.abs(s)<P.w&&Math.abs(s0)>=P.w&&u0<P.m){[d.x,d.y]=vissza(P,u,Math.sign(s0)*P.w);s=Math.sign(s0)*P.w}
      if(u<P.m&&Math.abs(Math.abs(s)-P.w)<.5&&Math.abs(s0)>=P.w){[d.x,d.y]=vissza(P,u,Math.sign(s)*(P.w+.5))}
      d.x=kozt(-L+SFAL,d.x,L-SFAL);d.y=kozt(-H+SFAL,d.y,H-SFAL);
      // a kapun belül: hazaért (a fal melletti sáv a karámon belül nem számít)
      let[uu,ss]=helyi(P,d.x,d.y);if(uu<P.m-.2&&Math.abs(ss)<P.w-.2){this.beer(d,null);continue}
      const v=Math.hypot(d.vx,d.vy);if(v>.25)d.a=Math.atan2(d.vy,d.vx)}
    if(!this.futty&&this.t>=this.ido&&this.bent<this.d.length)this.futtyent();
    if(this.d.length&&this.bent===this.d.length&&!this.vege){this.vege=true;this.esem.push({t:'vege',futty:this.futty,maradt:this.maradt||0})}}
}
