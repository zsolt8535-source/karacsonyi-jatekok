// A hét „tilos” tárgy és a butaság, ami megnyomásra történik. A (0/1) változat mindig azt mutatja, amit a bemondó felvett mondata mond.
import * as T from '../../vendor/three.module.js';import {m,anyag} from '../allatok.js';import {KONF} from '../vilag.js';
import * as A from './hobuli-alakok.js';
export const TARGYAK=['vonat','ajandek','fa','hoember','mezes','ugras','tusszentes'];
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),vel=(a,b)=>a+Math.random()*(b-a),lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sima=q=>q*q*(3-2*q);
const FA=V(0,0,-8.6),SIN={x:5,z:3},HOEMBER=V(11.4,0,-1.6),AJANDEK=V(-11,0,-1.4),HAZ=V(6.6,0,-3.4),TRAMBULIN=V(-7.6,0,1.4),BORS=V(8.2,0,1.4),BEJGLI=V(3.3,0,-3.9);

export class Butasagok{
  constructor(S){this.S=S;const sc=S.sc,tesz=(o,p)=>{o.position.copy(p);sc.add(o);return o};
    // --- karácsonyfa díszekkel és csillaggal
    this.fa=A.fenyoTargy();tesz(this.fa.G,FA);const szinek=[0xe8384f,0xffc83d,0x2fa8ff,0xff5fa2,0x9b6bff].map(c=>anyag(c,{roughness:.25,metalness:.35,emissive:c,emissiveIntensity:.28}));
    this.diszek=Array.from({length:30},(_,i)=>{const e=i%4,r=(3.3-e*.68)*.7,a=(i*2.4)%6.283,o=new T.Mesh(A.gombK,szinek[i%5]);const h=V(Math.sin(a*.5-1.5)*r,1.55+e*1.62+(i%3)*.22,Math.cos(a*.5-1.5)*r*.95+.1).add(FA);o.scale.setScalar(.3);o.position.copy(h);sc.add(o);return{o,h}});
    this.aranyGomb=new T.Mesh(A.gomb,anyag(0xffc83d,{roughness:.2,metalness:.5,emissive:0xffa000,emissiveIntensity:.45}));this.aranyGomb.scale.setScalar(.42);this.aranyGomb.visible=false;sc.add(this.aranyGomb);
    this.csillag=A.csillagAlak(.95);this.csillagHely=V(0,8.95,0).add(FA);tesz(this.csillag,this.csillagHely);
    // --- vonat a fa körül
    const sin=new T.Mesh(new T.TorusGeometry(1,.02,6,80),anyag(0x6b5a48));sin.rotation.x=Math.PI/2;for(const d of [-.34,.34]){const q=sin.clone();q.scale.set(SIN.x+d,SIN.z+d,4);q.position.set(FA.x,.05,FA.z);sc.add(q)}
    this.kocsik=[0,1,2,3].map(i=>{const k=A.vonatKocsi(i);k.G.scale.setScalar(1.12);sc.add(k.G);return k});this.u=1.2;this.seb=.42;
    this.bejgli=A.bejgliAlak();tesz(this.bejgli,BEJGLI);this.bejgli.rotation.y=-.35;this.bejgli.scale.setScalar(.8);
    this.szabadSapka=A.sapkaAlak(sc);this.szabadSapka.visible=false;
    // --- ajándék, békák, óriászokni
    this.ajandek=A.ajandekTargy();tesz(this.ajandek.G,AJANDEK);
    this.bekak=Array.from({length:5},()=>{const b=A.bekaAlak();b.visible=false;sc.add(b);return b});
    this.zokni=A.zokniAlak();this.zokni.G.visible=false;sc.add(this.zokni.G);
    // --- hóember, mézeskalács ház, trambulin, borsszóró
    this.hoember=A.hoemberTargy();tesz(this.hoember.G,HOEMBER);this.hoember.G.scale.setScalar(1.12);this.hoember.G.rotation.y=-.3;
    for(const r of ['fej','orr','kalap']){const o=this.hoember[r];o.userData.h=o.position.clone()}
    this.haz=A.hazTargy();tesz(this.haz.G,HAZ);this.haz.G.rotation.y=-.2;
    this.tramb=A.trambulinTargy();tesz(this.tramb.G,TRAMBULIN);
    this.bors=A.borsTargy();tesz(this.bors.G,BORS);this.bors.G.rotation.y=-.3;
    // --- kellékek
    this.kanal=A.kanalAlak(sc);this.kanal.visible=false;this.szakall=A.szakallAlak(sc);this.szakall.visible=false;
    this.szan=new T.Group();const sz=A.szanAlak();this.szanMiki=A.mikulas();this.szanMiki.G.scale.setScalar(.8);this.szanMiki.G.position.set(-.1,.5,0);this.szanMiki.G.rotation.y=.5;this.szan.add(sz,this.szanMiki.G);this.szan.visible=false;sc.add(this.szan);
    // --- a „tilos” jelzés: nagy sárga nyíl és gyűrű a tárgy körül
    const sarga=new T.MeshBasicMaterial({color:0xffd814,toneMapped:false}),feher=new T.MeshBasicMaterial({color:0x14204a,toneMapped:false});
    this.nyil=new T.Group();const alak=(mat,n)=>{const g=new T.Group(),h=new T.Mesh(A.kup,mat);h.rotation.x=Math.PI;h.scale.set(.95*n,1.1*n,.5*n);const s=new T.Mesh(A.doboz,mat);s.position.y=1.05;s.scale.set(.75*n,1.1*n,.3*n);g.add(h,s);return g};const hatter=alak(feher,1.2);hatter.position.z=-.3;this.nyil.add(hatter,alak(sarga,1));this.nyil.visible=false;sc.add(this.nyil);
    this.gyuru=new T.Mesh(new T.TorusGeometry(1,.09,8,40),new T.MeshBasicMaterial({color:0xffd814,transparent:true,toneMapped:false,depthWrite:false}));this.gyuru.rotation.x=Math.PI/2;this.gyuru.visible=false;sc.add(this.gyuru);
    this.tilos=null;this.hely={vonat:{nyil:V(FA.x,2.6,FA.z+SIN.z),gy:V(FA.x,.15,FA.z),r:[5.7,3.6],anyagok:this.kocsik.map(k=>k.mat)},
      ajandek:{nyil:V(AJANDEK.x,4.4,AJANDEK.z),gy:V(AJANDEK.x,.12,AJANDEK.z),r:[2.3,2.3],anyagok:[this.ajandek.mat]},
      fa:{nyil:V(FA.x,6.4,FA.z+3.6),gy:V(FA.x,.2,FA.z),r:[4,3.4],anyagok:[this.fa.mat]},
      hoember:{nyil:V(HOEMBER.x,6.4,HOEMBER.z),gy:V(HOEMBER.x,.12,HOEMBER.z),r:[2,2],anyagok:[this.hoember.mat]},
      mezes:{nyil:V(HAZ.x,5.2,HAZ.z),gy:V(HAZ.x,.12,HAZ.z),r:[2.6,2.3],anyagok:[this.haz.mat]},
      ugras:{nyil:V(TRAMBULIN.x,3,TRAMBULIN.z),gy:V(TRAMBULIN.x,.12,TRAMBULIN.z),r:[2.5,2.5],anyagok:[this.tramb.mat]},
      tusszentes:{nyil:V(BORS.x,4.2,BORS.z),gy:V(BORS.x,.12,BORS.z),r:[1.7,1.7],anyagok:[this.bors.mat]}}}
  jelol(t){if(this.tilos)for(const a of this.hely[this.tilos].anyagok)a.emissive.setRGB(0,0,0);this.tilos=t;this.kezdT=this.S.t;this.nyil.visible=this.gyuru.visible=!!t}
  alaphelyzet(){this.jelol(null);for(const t of TARGYAK)this.S.megszakit(t);this.S.megszakit('vicc');this.S.megszakit('meg')}
  hoemberHaza(){const H=this.hoember;for(const r of ['fej','orr','kalap']){const o=H[r];o.position.copy(o.userData.h);o.rotation.set(0,0,0)}H.test.rotation.set(0,0,0);H.test.scale.set(1,1,1);H.fej.scale.setScalar(1);H.kar.forEach(k=>k.rotation.set(0,0,0));H.G.position.copy(HOEMBER);H.G.rotation.y=-.3;H.G.scale.setScalar(1.12)}
  // minden képkockán: vonat köröz, a tilos tárgy villog
  alap(dt){const S=this.S,t=S.t;this.u+=dt*this.seb;
    this.kocsik.forEach((k,i)=>{if(k.kisiklott)return;this.sinre(k.G,this.u-i*.36)});
    if(this.tilos){const h=this.hely[this.tilos],f=(1-Math.cos((t-this.kezdT)*Math.PI*2/.8))/2;for(const a of h.anyagok)a.emissive.setRGB(.75*f,.55*f,.05*f);
      this.nyil.position.copy(h.nyil);this.nyil.position.y+=Math.abs(Math.sin(t*4))*.8;this.nyil.scale.setScalar(.9+f*.25);this.gyuru.position.copy(h.gy);this.gyuru.scale.set(h.r[0]*(1+f*.1),h.r[1]*(1+f*.1),1+f*2);this.gyuru.material.opacity=.45+f*.55}}
  sinre(o,u){o.position.set(FA.x+Math.cos(u)*SIN.x,.08,FA.z+Math.sin(u)*SIN.z);o.rotation.set(0,Math.atan2(-Math.cos(u)*SIN.z,-Math.sin(u)*SIN.x),0)}
  // --- egy butaság indítása. s: aki megnyomta, n: hányadik egymás után (egyre nagyobb), v: 0 vagy 1
  indit(a,{s,n,v}){const S=this.S;S.megszakit(a);s.t={};this['but_'+a](s,Math.min(4,n),v)}
  // ha még az előző megy ugyanabból, csak egy kis ráadás a tárgynál
  apro(a,s){const S=this.S;S.csillam(this.hely[a].nyil.clone().setY(this.hely[a].nyil.y-1.5),14);S.hang('doboz');S.indul(s,'nevet',.7);if(s.y===0)s.vy=6}
  but_vonat(s,n,v){const S=this.S,miki=S.miki;S.indul(s,'nevet',1.6);s.vy=7;S.hang('szan');S.hang('sip');
    if(v===0){const to=this.szabadSapka,honnan=V(),kocsi=this.kocsik[3];this.seb=2.2+n*.8;const fejen=()=>{miki.fej.updateWorldMatrix(true,false);return honnan.set(0,.45,0).applyMatrix4(miki.fej.matrixWorld)};
      // a sapka a Mikulás fejéről az utolsó kocsira pattan, körbeutazik, aztán visszarepül
      S.kesobb(.5,()=>{miki.kalap.visible=false;to.visible=true;const a=fejen().clone();S.hang('boing');S.indul(miki,'meglep',1.6);
        S.anim('vonat',.6,q=>{const cel=kocsi.G.position.clone().add(V(0,2,0));S.iv(to,a,cel,q,2.5);to.scale.setScalar(1.2*(1+(n-1)*.15*q));to.rotation.z=q*6.283},()=>{
          S.anim('vonat',3.4,(q,dt,t)=>{to.position.copy(kocsi.G.position).add(V(0,2+Math.abs(Math.sin(t*9))*.3,0));to.rotation.set(0,t*3,0)},()=>{const b=to.position.clone();S.anim('vonat',.7,q=>{S.iv(to,b,fejen().clone(),q,3);to.rotation.z=(1-q)*6.283},()=>{to.visible=false;miki.kalap.visible=true;this.seb=.42})})})},'vonat');
      S.kesobb(1.4,()=>{S.indul(miki,'nevet',2.4);S.hang('hoho')},'vonat');
      const vege=()=>{to.visible=false;miki.kalap.visible=true;this.seb=.42};S.vegul('vonat',5.6,vege)}
    else{this.seb=3.5+n;S.kesobb(1,()=>{this.seb=.42;S.hang('pukk');S.hang('hoember');S.razas=.6+n*.25;
      this.kocsik.forEach((k,i)=>{k.kisiklott=true;const a=k.G.position.clone(),b=BEJGLI.clone().add(V((i-1.5)*1.25,.25+(i%2)*.75,.55+(i%3)*.3)),r=k.G.rotation.y;
        S.anim('vonat',.75+i*.1,q=>{S.iv(k.G,a,b,q,2.5+n*.8+i*.3);k.G.rotation.set(q*(i%2?6.6:-5.9),r+q*3,q*(i%2?-.5:.7))},()=>{S.poff({x:b.x,z:b.z},10)})});
      S.anim('vonat',.6,q=>{const h=Math.sin(q*Math.PI*3)*(1-q);this.bejgli.scale.set(.8*(1+h*.35),.8*(1-h*.5),.8*(1+h*.35))});
      S.r.szor(BEJGLI.clone().setY(1.4),30+n*20,{szin:['#c4813c','#e3a75e','#3a2416'],lap:1,ero:6,fel:7,m:.34,elet:1.6});
      S.indul(S.miki,'meglep',1.5);S.kesobb(.8,()=>{S.indul(S.miki,'nevet',2);S.hang('nevet')},'vonat')},'vonat');
      const vissza=()=>{this.seb=.42;this.kocsik.forEach(k=>k.kisiklott=false);this.bejgli.scale.setScalar(.8)};
      S.kesobb(4.4,()=>{this.kocsik.forEach((k,i)=>{const a=k.G.position.clone(),b=V(),r=k.G.rotation.clone();S.anim('vonat',.6,q=>{this.sinreHely(b,this.u-i*.36);S.iv(k.G,a,b,sima(q),3);k.G.rotation.set(r.x*(1-q),r.y,r.z*(1-q))},()=>{k.kisiklott=false})});S.hang('boing')},'vonat');
      S.vegul('vonat',5.4,vissza)}}
  sinreHely(p,u){return p.set(FA.x+Math.cos(u)*SIN.x,.08,FA.z+Math.sin(u)*SIN.z)}
  but_ajandek(s,n,v){const S=this.S,teto=this.ajandek.teto,G=this.ajandek.G;S.indul(s,'razas',.7);S.hang('doboz');
    // előbb remeg a doboz, aztán lerepül a teteje
    S.anim('ajandek',.55,(q,dt,t)=>{G.rotation.z=Math.sin(t*38)*.07*q;G.scale.set(1+q*.12,1-q*.1,1+q*.12)},()=>{G.rotation.z=0;G.scale.setScalar(1)});
    const fenn=V(0,2.35,0),lenn=V(-1.9,.3,1.5),csuk=()=>{teto.position.copy(fenn);teto.rotation.set(0,0,0)};
    S.kesobb(.55,()=>{S.hang('pukk');S.csillam(AJANDEK.clone().setY(3),30+n*15);S.anim('ajandek',.6,q=>{S.iv(teto,fenn,lenn,q,4);teto.rotation.z=q*7.2});
      if(v===0){const db=Math.min(5,1+(n-1)*2);this.bekak.forEach((b,i)=>{if(i>=db)return;b.visible=true;const meret=(i?1:1.6+n*.15),ut=[AJANDEK.clone().setY(2.2),V(-8.6+i*1.7,0,1.2-i*.5),V(-7+i*2.6,0,-1.2+(i%2)*2),V(-6.6+i*1.9,0,-3+i*.4),AJANDEK.clone().setY(1.6)];b.scale.setScalar(meret);b.position.copy(ut[0]);
        const ugrik=k=>{if(k>=ut.length-1){b.visible=false;return}S.hang('brek');const a=ut[k],c=ut[k+1];b.rotation.y=Math.atan2(c.x-a.x,c.z-a.z);S.anim('ajandek',.72,q=>{S.iv(b,a,c,q,2.6+n*.3);const h=Math.sin(q*Math.PI);b.scale.set(meret*(1-h*.12),meret*(1+h*.25),meret)},()=>{if(!b.visible)return;b.scale.setScalar(meret);S.anim('ajandek',.16,()=>{},()=>b.visible&&ugrik(k+1))})};
        S.kesobb(i*.18,()=>ugrik(0),'ajandek')});S.kesobb(.6,()=>{S.indul(S.miki,'meglep',1.6);S.indul(S.nagyi,'meglep',1.6)},'ajandek')}
      else{const Z=this.zokni,m1=1+n*.22;Z.G.visible=true;Z.G.position.set(AJANDEK.x,1.6,AJANDEK.z);Z.G.scale.setScalar(m1);S.hang('boing');
        S.anim('ajandek',3.6,(q,dt,t)=>{const fel=lim(t/.25),le=lim((1-q)*3.6/.3),h=fel*le+Math.sin(t*13)*Math.exp(-t*1.6)*.55;Z.rug.scale.set(1,Math.max(.05,h*1.3),1);Z.zok.position.y=2.1*h*1.3;Z.zok.rotation.z=Math.sin(t*5)*.22;Z.G.rotation.y=Math.sin(t*2)*.3;
          if(Math.random()<dt*14)S.felhozik(V(AJANDEK.x+vel(-1,1)*m1,3.5+vel(0,2.5),AJANDEK.z+.6),'zold',{m:vel(1,1.8)*m1,v:V(vel(.3,3),vel(.3,1.2),vel(0,1))})},()=>{Z.G.visible=false});
        S.kesobb(.5,()=>{S.hang('fing');S.indul(s,'orr',2.4);S.indul(S.miki,'orr',2.4);S.indul(S.nagyi,'orr',2.4)},'ajandek')}
      S.kesobb(4.1,()=>{S.anim('ajandek',.45,q=>{S.iv(teto,lenn,fenn,q,3);teto.rotation.z=(1-q)*7.2});S.hang('csiri')},'ajandek')},'ajandek');
    S.vegul('ajandek',5,()=>{G.rotation.z=0;G.scale.setScalar(1);csuk();this.bekak.forEach(b=>b.visible=false);this.zokni.G.visible=false})}
  but_fa(s,n,v){const S=this.S,G=this.fa.G,miki=S.miki;S.indul(s,'razas',1.8);S.hang('szan');
    S.anim('fa',1.6,(q,dt,t)=>{G.rotation.z=Math.sin(t*19)*(.06+n*.02)*(1-q);if(Math.random()<dt*30)S.r.szor(V(FA.x+vel(-2.5,2.5),vel(3,8),FA.z+1.5),2,{ero:2,fel:0,m:.3,elet:1})},()=>{G.rotation.z=0});
    if(v===0){const db=Math.min(this.diszek.length,6+n*6);
      this.diszek.slice(0,db).forEach(({o,h},i)=>S.kesobb(.15+i*.05,()=>{let vy=vel(1,4),vx=vel(-3.5,3.5),vz=vel(.6,3.5),koppant=0;S.anim('fa',3.3,(q,dt)=>{vy-=22*dt;o.position.x+=vx*dt;o.position.y+=vy*dt;o.position.z+=vz*dt;if(o.position.y<.3){o.position.y=.3;vy=Math.abs(vy)*.45;vx*=.7;vz*=.7;if(koppant++<1)S.hang('doboz')}},()=>{o.position.copy(h);S.r.szor(h,3,{szin:KONF,ero:2,fel:2,m:.22,elet:.6})})},'fa'));
      // az arany gömb pont a Mikulás orrára esik, és ott is marad egy darabig
      const g=this.aranyGomb,orr=V(),orrHely=()=>{miki.fej.updateWorldMatrix(true,false);return orr.set(0,-.08,.98).applyMatrix4(miki.fej.matrixWorld)};
      S.kesobb(.5,()=>{const a=V(FA.x,6.5,FA.z+1.4);g.visible=true;S.hang('csiri');S.anim('fa',.8,q=>{S.iv(g,a,orrHely(),q,2.5);g.rotation.x=q*9},()=>{if(!g.visible)return;S.hang('puff');S.hang('hoho');S.indul(miki,'meglep',.9);S.indul(miki,'szedul',2.2);
        S.anim('fa',2.4,(q,dt,t)=>{g.position.copy(orrHely());g.scale.setScalar((.42+n*.05)*(1+Math.sin(t*12)*.12*(1-q)))},()=>{g.visible=false;S.csillam(g.position,10)})})},'fa');
      S.vegul('fa',4.2,()=>{G.rotation.z=0;g.visible=false;for(const d of this.diszek)d.o.position.copy(d.h)})}
    else{const cs=this.csillag,hatso=()=>V(miki.x-.7,(miki.y+1.35)*miki.alap,miki.z+.9),haza=()=>{cs.position.copy(this.csillagHely);cs.rotation.set(0,0,0);cs.scale.setScalar(1)};
      S.kesobb(.6,()=>{const a=this.csillagHely.clone();S.hang('csiri');S.anim('fa',.9,q=>{S.iv(cs,a,hatso(),q,3);cs.rotation.z=q*12;cs.scale.setScalar(1+n*.12*q)},()=>{
        S.hang('boing');S.hang('hoho');miki.vy=11+n*2;S.indul(miki,'meglep',1.2);S.kesobb(1.2,()=>{S.indul(miki,'fenek',1.8);S.hang('huppan');S.poff(miki,20)},'fa');
        S.anim('fa',2.2,(q,dt,t)=>{cs.position.copy(hatso());cs.rotation.z=Math.sin(t*16)*.3},()=>{const b=cs.position.clone();S.anim('fa',.9,q=>{S.iv(cs,b,this.csillagHely,q,3);cs.rotation.z=(1-q)*12},haza)})})},'fa');
      S.vegul('fa',5,()=>{G.rotation.z=0;haza()})}}
  but_hoember(s,n,v){const S=this.S,H=this.hoember,cel=HOEMBER.clone().setY(3.5);cel.z+=.8;
    const haza=()=>this.hoemberHaza();
    haza();const db=1+(n-1)*2;
    for(let i=0;i<db;i++)S.kesobb(i*.16,()=>{S.indul(s,'dobas',.34);S.hang('dobas');const h=S.fejHely(s,-.6*s.alap);h.z+=.5;S.dob(h,cel.clone().add(V(i?vel(-.8,.8):0,i?vel(-1.2,.8):0,0)),.6,.34+n*.07,()=>{S.hang('puff');if(!i)talalat()},'hoember')},'hoember');
    const talalat=()=>{if(v===0){S.hang('boing');const f=H.fej,a=f.userData.h,foldon=V(.4,.65,3.8),o=H.orr,oa=o.userData.h,oFold=V(1.6,-2.4,2.4);
        // lerepül a feje, külön a répaorra; a teste körbetapogatózik érte
        S.anim('hoember',.9,q=>{S.iv(f,a,foldon,q,2.5+n*.6);f.rotation.z=q*11;f.scale.setScalar(1+(n-1)*.14*q)});
        S.anim('hoember',.8,q=>{S.iv(o,oa,oFold,q,4);o.rotation.z=q*14});
        S.anim('hoember',3.2,(q,dt,t)=>{H.test.rotation.y=Math.sin(t*5)*.7;H.test.rotation.z=Math.sin(t*7)*.12;H.kar.forEach((k,i)=>k.rotation.z=Math.sin(t*9+i*3)*.8);if(t>1){f.rotation.z=11+Math.sin(t*8)*.4}},()=>{
          const b=f.position.clone(),c=o.position.clone();H.test.rotation.set(0,0,0);H.kar.forEach(k=>k.rotation.set(0,0,0));S.hang('csiri');S.anim('hoember',.7,q=>{S.iv(f,b,a,q,3);f.rotation.z=(1-q)*6.283;S.iv(o,c,oa,q,4);o.rotation.z=(1-q)*6.283},haza)})}
      else{S.hang('porog');const kalap=H.kalap,ka=kalap.userData.h;
        S.anim('hoember',3.4,(q,dt,t)=>{const f=(1-q*.6),h=Math.sin(t*19)*.1*f;H.test.scale.set(1+h,1-h,1+h);H.fej.rotation.z=Math.sin(t*11)*.35*f;H.fej.position.y=H.fej.userData.h.y+Math.abs(Math.sin(t*9))*.35*f;H.kar.forEach((k,i)=>k.rotation.z=(i?1:-1)*(.6+Math.sin(t*22)*.7)*f);H.G.position.y=Math.abs(Math.sin(t*6))*(.4+n*.25)*f;
          if(Math.random()<dt*3)S.csillam(HOEMBER.clone().setY(4),5)},haza);
        S.anim('hoember',1.2,q=>{S.iv(kalap,ka,ka,q,2+n*.5);kalap.rotation.z=q*12.566});S.kesobb(.6,()=>S.hang('nevet'),'hoember')}};
    S.vegul('hoember',5.4,haza)}
  but_mezes(s,n,v){const S=this.S,G=this.haz.G,haza=()=>{G.scale.setScalar(1);G.position.y=0};haza();
    S.megy(s,HAZ.x-2.6,HAZ.z+2.6,3.4);
    // négy nagy harapás, a ház egyre kisebb, végül elfogy
    S.kesobb(.45,()=>{S.indul(s,'eszik',1.7);[.72,.48,.24,0].forEach((m1,i)=>S.kesobb(i*.4,()=>{S.hang('nyam');const volt=G.scale.x;S.anim('mezes',.2,q=>G.scale.setScalar(Math.max(.001,volt+(m1-volt)*q)));S.r.szor(HAZ.clone().setY(2.2*volt),22,{szin:['#a9652e','#8a4d1f','#ffffff','#d8344a'],lap:1,ero:5,fel:6,m:.3,elet:1.2})},'mezes'))},'mezes');
    S.kesobb(2.2,()=>{S.hang('bofi');const p=S.fejHely(s,-.5);p.z+=.8;
      if(v===0){S.kesobb(.55,()=>S.hang('fing'),'mezes');S.indul(s,'tusszent',1.3);s.t.tusszent=.35;for(let i=0;i<8+n*6;i++)S.felhozik(p,i%3?'bofi':'zold',{m:vel(1.2,2.4)*(1+n*.12),v:V(vel(-3.5,3.5),vel(-.4,2.2),vel(.2,2.5)),ido:vel(1.4,2.2)});S.razas=.4+n*.2;S.orrBefogas(s,'mezes')}
      else{s.hasNagy=.6+n*.22;S.indul(s,'has',3.4);S.hang('nagy');S.indul(S.miki,'meglep',1.2);S.kesobb(.8,()=>{S.indul(S.miki,'nevet',2);S.hang('hoho')},'mezes')}},'mezes');
    S.kesobb(4.6,()=>{S.hang('pukk');S.csillam(HAZ.clone().setY(2),30);S.anim('mezes',.4,q=>G.scale.setScalar(Math.max(.001,q+Math.sin(q*Math.PI)*.25)),haza)},'mezes');
    S.vegul('mezes',5.2,haza)}
  but_ugras(s,n,v){const S=this.S,G=this.tramb.G,miki=S.miki;S.megy(s,TRAMBULIN.x,TRAMBULIN.z,v===0?3.2:3.4);
    const rugo=()=>{S.hang('boing');S.anim('ugras',.35,q=>G.scale.set(1+Math.sin(q*Math.PI)*.12,1-Math.sin(q*Math.PI)*.35,1+Math.sin(q*Math.PI)*.12),()=>G.scale.setScalar(1))};
    const reng=()=>{S.razas=1+n*.35;S.hang('huppan');S.poff(s,30);for(const x of S.mind)if(x!==s&&x.y===0)x.vy=4+n;for(let i=0;i<14;i++)S.r.szor(V(vel(-14,14),vel(5,9),vel(-9,-6)),5,{ero:2,fel:0,m:.3,elet:1.3});
      S.anim('ugras',.5,(q,dt,t)=>{const h=Math.sin(q*Math.PI*3)*(1-q)*.18;this.haz.G.rotation.z=h;this.fa.G.rotation.z=h*.6;this.ajandek.G.position.y=Math.abs(h)*5;this.hoember.G.position.y=Math.abs(h)*6;this.bors.G.position.y=Math.abs(h)*4},()=>{this.haz.G.rotation.z=this.fa.G.rotation.z=0;this.ajandek.G.position.y=this.hoember.G.position.y=this.bors.G.position.y=0})};
    S.kesobb(.5,()=>{rugo();s.vy=v===0?14+n:16+n;if(n>1||v)S.indul(s,'bukfenc',.9)},'ugras');
    if(v===0){S.kesobb(1.55,()=>{reng();rugo();s.vy=11+n;
        // a nagyi ijedtében elejti a fakanalat
        const nagyi=S.nagyi,k=this.kanal;S.indul(nagyi,'meglep',2);nagyi.kanal.visible=false;k.visible=true;const a=V(nagyi.x+1.1,2.6,nagyi.z+.4),b=V(nagyi.x+3.6,.15,nagyi.z+3.4);k.scale.setScalar(1.5+n*.2);
        S.anim('ugras',1,q=>{S.iv(k,a,b,q,3.5);k.rotation.z=q*14},()=>{S.hang('doboz');k.rotation.z=1.57;S.anim('ugras',.4,q=>{k.position.y=.15+Math.sin(q*Math.PI)*.7},()=>{})})},'ugras');
      S.kesobb(2.35,()=>{reng();S.hang('nevet')},'ugras')}
    else{const sz=this.szan;S.kesobb(.35,()=>{miki.hely.visible=miki.arny.visible=false;sz.visible=true;S.hang('szan');
        // a Mikulás épp arra szánkózik, amikor a figura a legmagasabban jár
        S.anim('ugras',2.8,(q,dt,t)=>{sz.position.set(-22+q*44,7.4+Math.sin(q*9)*.5,TRAMBULIN.z-1.4);const x=sz.position.x-TRAMBULIN.x,l=x>-1.5?Math.max(0,1-(x+1.5)/9):0;sz.rotation.z=Math.sin(t*3)*.06+Math.sin(t*22)*.5*l;this.szanMiki.kar.forEach((k,i)=>k.rotation.z=(i?1:-1)*(.4+l*(2+Math.sin(t*18+i*2)*.7)));
          if(Math.random()<dt*25)S.r.szor(V(sz.position.x-2,sz.position.y,sz.position.z),2,{szin:KONF,ero:2,fel:1,m:.26,elet:.9})},()=>{sz.visible=false;miki.hely.visible=miki.arny.visible=true;S.csillam(V(miki.x,3,miki.z),20)})},'ugras');
      S.kesobb(1.25,()=>{S.hang('hoho');S.razas=.5},'ugras');S.kesobb(2,()=>{reng();rugo();s.vy=9;S.hang('nevet')},'ugras')}
    S.vegul('ugras',4.6,()=>{G.scale.setScalar(1);this.kanal.visible=false;S.nagyi.kanal.visible=true;this.szan.visible=false;miki.hely.visible=miki.arny.visible=true})}
  but_tusszentes(s,n,v){const S=this.S,miki=S.miki,papa=S.papa;S.megy(s,BORS.x-2.2,BORS.z+1.2,3);S.hang('szimat');
    S.anim('tusszentes',.6,(q,dt)=>{this.bors.G.rotation.z=Math.sin(q*30)*.18;if(Math.random()<dt*26)S.felhozik(V(BORS.x-vel(0,2),vel(2.4,3.6),BORS.z+.8),'bors',{m:vel(.7,1.2),v:V(vel(-2,0),vel(-.3,.8),.3),ido:1.1})},()=>{this.bors.G.rotation.z=0});
    S.kesobb(.45,()=>S.indul(s,'tusszent',1.6),'tusszentes');
    S.kesobb(1.4,()=>{S.hang('hapci');S.razas=.7+n*.3;const orr=S.fejHely(s,-.4*s.alap);orr.z+=1;const cel=(v===0?miki:papa),cp=V(cel.x,3.4,cel.z+.6),ir=cp.clone().sub(orr).normalize();
      for(let i=0;i<16+n*8;i++)S.felhozik(orr,'ho',{m:vel(.8,1.8)*(1+n*.15),v:ir.clone().multiplyScalar(vel(8,26)).add(V(vel(-3,3),vel(-2,3),vel(-2,2))),ido:vel(.8,1.5)});
      S.r.szor(orr,24+n*14,{ero:9,fel:5,m:.3,elet:1.2});if(n>1)for(const x of S.mind)if(x!==s&&x.y===0)x.vy=3+n;
      if(v===0){const b=this.szakall,a=V(miki.x,(miki.y+2.45)*miki.alap,miki.z+1),fold=V(miki.x-3.6,.6,miki.z+2.6);miki.szakall.visible=false;b.visible=true;b.scale.setScalar(miki.alap);S.indul(miki,'porog',1);
        S.anim('tusszentes',1,q=>{S.iv(b,a,fold,q,4+n);b.rotation.z=q*14;b.rotation.y=q*5},()=>{b.rotation.set(-1.2,0,.3);S.indul(miki,'tapogat',2);S.hang('hoho');S.kesobb(1.6,()=>{const c=b.position.clone();S.hang('csiri');S.anim('tusszentes',.8,q=>{S.iv(b,c,a,q,3);b.rotation.set(-1.2*(1-q),0,.3+q*5.98)},()=>{b.visible=false;miki.szakall.visible=true})},'tusszentes')})}
      else{S.kesobb(.3,()=>{S.indul(papa,'bucka',3);S.indul(papa,'sapka',3);S.hang('hoember');S.r.szor(V(papa.x,4,papa.z),40+n*20,{ero:5,fel:6,m:.36,elet:1.2})},'tusszentes');
        S.kesobb(1.4,()=>S.hang('nevet'),'tusszentes')}},'tusszentes');
    S.vegul('tusszentes',6,()=>{this.szakall.visible=false;miki.szakall.visible=true;this.bors.G.rotation.z=0})}
}
