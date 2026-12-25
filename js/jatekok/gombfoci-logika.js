// „Karácsonyi gombfoci”: asztali gombfoci rajz és hang nélkül. Mindenki a saját gombját pöccinti (húzás, elengedés),
// egyszerre, lövés után rövid töltéssel. A 0. csapat jobbra, az 1. balra támad. A pálya közepe a 0,0.
export const W=14,H=7.8,RG=.85,RL=.55,KAPU=3.4,IDO=220,TOLT=2.1,ERO=25;
const hossz=Math.hypot,kozt=(a,b,c)=>Math.max(a,Math.min(b,c));
// felállás a saját térfélen (a bal oldalra számolva, a jobb oldal a tükörképe)
const HELY=[[-3.4,0],[-7,-3.6],[-7,3.6],[-10,0],[-4.6,-6],[-4.6,6],[-11.4,-3.2],[-11.4,3.2]];

export class Foci{
  constructor(ids,{palya='posz',gyak=false,rnd=Math.random,ido=IDO}={}){Object.assign(this,{palya,gyak,rnd,ido,t:0,vege:false,esem:[],allas:[0,0],szunet:0,hossz:false,arany:false,csendT:0,gy:0});
    this.k=[];ids.forEach(o=>this.uj(o));
    this.lab=[...Array(palya==='ketto'?2:1)].map(()=>({x:0,y:0,vx:0,vy:0,utolso:null,elozo:null,be:false}));
    this.kapus=[0,1].map(cs=>({cs,x:(cs?1:-1)*(W-1.15),y:0,vy:0}));
    this.akadaly=palya==='hoember'?[[-4.6,3.6],[4.6,-3.6],[0,5.4],[0,-5.4]].map(([x,y])=>({x,y,r:.8,u:0})):[];
    this.felall()}
  vel(a,b){return a+this.rnd()*(b-a)}
  j(id){return this.k.find(p=>p.id===id)}
  uj({id,gep=false,cs=0}){const p={id,gep,cs,x:0,y:0,vx:0,vy:0,tolt:0,cel:null,gol:0,passz:0,ongol:0,erint:0,lovesT:this.vel(.5,2)};this.k.push(p);return p}
  // menet közben érkező: a kisebb csapatba (az emberek száma szerint), egy gépi gomb helyére, ha van
  jon(id){let p=this.j(id);if(p)return p;const ember=cs=>this.k.filter(q=>q.cs===cs&&!q.gep).length,cs=ember(0)<=ember(1)?0:1,g=this.k.find(q=>q.cs===cs&&q.gep);
    if(g){g.regi=g.id;Object.assign(g,{id,gep:false,gol:0,passz:0,ongol:0,erint:0,cel:null,tolt:0});return g}p=this.uj({id,cs});const i=this.k.filter(q=>q.cs===cs).length-1,[x,y]=HELY[i%HELY.length];p.x=cs?-x:x;p.y=y;return p}
  felall(){const n=[0,0];for(const p of this.k){const i=n[p.cs]++,[x,y]=HELY[i%HELY.length],o=i>=HELY.length?1.2:0;Object.assign(p,{x:(p.cs?-1:1)*(x+o),y:y+o,vx:0,vy:0,cel:null,tolt:0})}
    this.lab.forEach((l,i)=>Object.assign(l,{x:0,y:this.lab.length>1?(i?2.6:-2.6):0,vx:0,vy:0,utolso:null,elozo:null,be:false}));this.csendT=0}
  aim(id,x,y){const p=this.j(id);if(p)p.cel=hossz(x,y)>.12?{x,y}:null}
  // x,y: a kilövés iránya a pályán, a hossza (legfeljebb 1) az erő
  lo(id,x,y){const p=this.j(id);if(!p||this.vege||this.szunet>0||p.tolt>0)return false;const h=hossz(x,y);if(!(h>.12))return false;const q=Math.min(1,h)*ERO;p.vx=x/h*q;p.vy=y/h*q;p.tolt=TOLT;p.cel=null;this.esem.push({t:'loves',id,ero:Math.min(1,h)});return true}

  lep(dt){if(this.vege)return;
    if(this.palya==='vandor')this.gy=Math.sin(this.t*.42)*3.2;
    if(this.szunet>0){this.szunet-=dt;this.mozog(dt,true);if(this.szunet<=0){if(this.dontott){this.vegeVan();return}this.felall();this.esem.push({t:'kozep'})}return}
    this.t+=dt;
    if(!this.gyak){if(this.palya==='arany'&&!this.arany&&this.t>=this.ido-60){this.arany=true;this.esem.push({t:'arany'})}
      if(this.t>=this.ido){if(this.allas[0]===this.allas[1]&&!this.hossz){this.hossz=true;this.ido+=45;this.esem.push({t:'hosszabbitas'})}else{this.vegeVan();return}}}
    for(const p of this.k){if(p.tolt>0)p.tolt=Math.max(0,p.tolt-dt);if(p.gep)this.gep(p,dt)}
    this.mozog(dt,false);
    this.csendT+=dt;if(this.csendT>9&&this.lab.every(l=>hossz(l.vx,l.vy)<.6)){this.csendT=0;for(const l of this.lab)Object.assign(l,{x:this.vel(-1,1),y:this.vel(-3,3),vx:0,vy:0,utolso:null,elozo:null});this.esem.push({t:'bedobas'})}}
  vegeVan(){this.vege=true;this.esem.push({t:'vege'})}

  mozog(dt,allj){const N=5,h=dt/N,jeg=this.palya==='jeg';
    for(let s=0;s<N;s++){
      for(const d of[...this.k,...this.lab]){const l=d.tolt===undefined,v=hossz(d.vx,d.vy);if(!v)continue;const k=(jeg?.35:1.5)*(l?.55:1),a=(jeg?.5:2.4)*(l?.45:1),u=Math.max(0,v*Math.exp(-k*h)-a*h)*(allj?Math.exp(-5*h):1);d.vx*=u/v;d.vy*=u/v;d.x+=d.vx*h;d.y+=d.vy*h}
      for(const g of this.kapus){const l=this.lab.filter(q=>!q.be).sort((a,b)=>Math.abs(a.x-g.x)-Math.abs(b.x-g.x))[0],cel=this.gy+kozt(-KAPU+2,(l?l.y-this.gy:0),KAPU-2),lep=kozt(-1.05*h,cel-g.y,1.05*h);g.y+=lep;g.vy=lep/h}
      // a palánk mentén kicsit lejt az asztal: a labda nem ragad be a sarokba
      for(const l of this.lab){if(l.be)continue;if(Math.abs(l.x)>W-1.6&&Math.abs(l.y-this.gy)>KAPU-.3){l.vx-=Math.sign(l.x)*6*h;l.vy-=Math.sign(l.y)*2*h}if(Math.abs(l.y)>H-1.3)l.vy-=Math.sign(l.y)*4.5*h}
      this.utkozesek()}
    if(allj)return;
    for(const l of this.lab)if(!l.be&&Math.abs(l.x)>W+RL*.7)this.gol(l)}

  utkozesek(){const d=[...this.k,...this.lab];
    for(let i=0;i<d.length;i++)for(let j=i+1;j<d.length;j++){const a=d[i],b=d[j],al=a.tolt===undefined,bl=b.tolt===undefined,ra=al?RL:RG,rb=bl?RL:RG,dx=b.x-a.x,dy=b.y-a.y,t=hossz(dx,dy);if(t>=ra+rb||t<1e-6)continue;
      const nx=dx/t,ny=dy/t,ma=al?.42:1,mb=bl?.42:1,at=ra+rb-t,ia=mb/(ma+mb),ib=ma/(ma+mb);a.x-=nx*at*ia;a.y-=ny*at*ia;b.x+=nx*at*ib;b.y+=ny*at*ib;
      const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const J=-(1.9)*v/(1/ma+1/mb);a.vx-=J*nx/ma;a.vy-=J*ny/ma;b.vx+=J*nx/mb;b.vy+=J*ny/mb;if(v<-3)this.esem.push({t:'koppan',ero:Math.min(1,-v/22)})}
      if(al!==bl){const g=al?b:a,l=al?a:b;this.erintes(g,l)}}
    for(const c of d){const l=c.tolt===undefined,r=l?RL:RG;
      // kapusok (álló szakasz), hóemberek, kapufák: mozdíthatatlanok
      for(const g of this.kapus)this.lepattan(c,r,g.x,kozt(g.y-.3,c.y,g.y+.3),.36,.75,g.vy,l?'vedes':null,g.cs);
      for(const o of this.akadaly)if(this.lepattan(c,r,o.x,o.y,o.r,1.05,0,null)){o.u=.3}
      for(const sx of[-W,W])for(const sy of[-KAPU,KAPU])if(this.lepattan(c,r,sx,this.gy+sy,.3,.8,0,l?'kapufa':null));
      if(Math.abs(c.y)>H-r){c.y=Math.sign(c.y)*(H-r);c.vy*=-.72}
      const kapuban=l&&Math.abs(c.y-this.gy)<KAPU-.3;
      if(!kapuban&&Math.abs(c.x)>W-r){if(l&&Math.abs(c.x)>W+.1){c.y=this.gy+kozt(-KAPU+.5,c.y-this.gy,KAPU-.5)}else{if(l&&!this.gyak&&Math.abs(c.vx)>7&&Math.abs(c.y-this.gy)<KAPU+2.8)this.esem.push({t:'melle'});c.x=Math.sign(c.x)*(W-r);c.vx*=-.72}}
      if(kapuban&&Math.abs(c.x)>W+1.6){c.x=Math.sign(c.x)*(W+1.6);c.vx*=-.2}}}
  lepattan(c,r,x,y,or,e,ovy,ok,kcs){const dx=c.x-x,dy=c.y-y,t=hossz(dx,dy);if(t>=r+or||t<1e-6)return false;const nx=dx/t,ny=dy/t;c.x=x+nx*(r+or);c.y=y+ny*(r+or);const v=c.vx*nx+(c.vy-ovy)*ny;
    if(v<0){c.vx-=(1+e)*v*nx;c.vy-=(1+e)*v*ny;if(ok&&v<-5&&!this.gyak)this.esem.push({t:ok,cs:kcs,id:c.utolso})}return true}
  erintes(g,l){this.csendT=0;if(l.utolso===g.id)return;const e=this.j(l.utolso);l.elozo=e&&e.cs===g.cs?e.id:null;l.utolso=g.id;g.erint++}

  gol(l){const cs=l.x>0?0:1,p=this.j(l.utolso),ertek=this.arany?2:1,ongol=!!p&&p.cs!==cs;l.be=true;
    if(this.gyak){this.szunet=1.6;this.esem.push({t:'gol',cs,id:p?.id,ongol,gyak:true});return}
    this.allas[cs]+=ertek;let passz=null;if(p){if(ongol)p.ongol++;else{p.gol+=ertek;passz=this.j(l.elozo);if(passz&&passz!==p)passz.passz++;else passz=null}}
    this.szunet=3.2;if(this.hossz)this.dontott=true;this.esem.push({t:'gol',cs,id:p?.id,passz:passz?.id,ongol,ertek})}

  // gépi gomb: a labda mögé kerül (a támadott kapuhoz képest), onnan lő; a többiek hátrébb helyezkednek
  gep(p,dt){if(p.tolt>0||this.szunet>0)return;if((p.lovesT-=dt)>0)return;p.lovesT=this.vel(.5,this.gyak?3.5:1.9);
    const l=this.lab.filter(q=>!q.be).sort((a,b)=>hossz(a.x-p.x,a.y-p.y)-hossz(b.x-p.x,b.y-p.y))[0];if(!l)return;
    const ir=p.cs?-1:1,sor=this.k.filter(q=>q.cs===p.cs).sort((a,b)=>hossz(a.x-l.x,a.y-l.y)-hossz(b.x-l.x,b.y-l.y)).indexOf(p);
    let cx,cy,ero;
    if(sor<2){let ux=ir*W-l.x,uy=this.gy+this.vel(-2.3,2.3)-l.y;const u=hossz(ux,uy)||1;ux/=u;uy/=u;const dx=l.x-p.x,dy=l.y-p.y,d=hossz(dx,dy)||1;
      const hx=l.x-ux*3,hy=l.y-uy*3;
      if((dx*ux+dy*uy)/d>.45){cx=l.x-ux*.5-p.x;cy=l.y-uy*.5-p.y;ero=kozt(.55,.6+d/22,1)}else if(Math.abs(hx)>W-RG||Math.abs(hy)>H-RG){cx=dx+this.vel(-.7,.7);cy=dy+this.vel(-.7,.7);ero=kozt(.4,.45+d/20,.85)}// nincs mögé hely: odacsap
      else{cx=hx-p.x;cy=hy-p.y+(p.y>l.y?1.4:-1.4);ero=kozt(.25,hossz(cx,cy)/16,.7)}}
    else{if(this.rnd()<.5)return;cx=-ir*this.vel(3,11)+l.x*.3-p.x;cy=this.vel(-5,5)+l.y*.3-p.y;ero=kozt(.2,hossz(cx,cy)/18,.6)}
    const sz=Math.atan2(cy,cx)+this.vel(-.17,.17);this.lo(p.id,Math.cos(sz)*ero,Math.sin(sz)*ero)}

  // egyéni pontok a körre: a csapat eredménye, gól, gólpassz, szorgalom
  sorrend(){const[a,b]=this.allas;for(const p of this.k){const s=p.cs?b:a,o=p.cs?a:b;p.pont=(s>o?6:s===o?3:1)+p.gol*4+p.passz*2+Math.min(3,p.erint/8|0)}
    const s=[...this.k].sort((x,y)=>y.pont-x.pont||y.gol-x.gol||y.erint-x.erint);s.forEach((p,i)=>p.hely=i&&s[i-1].pont===p.pont&&s[i-1].gol===p.gol?s[i-1].hely:i+1);return s}
}
