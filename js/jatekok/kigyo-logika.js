// A sálkígyó szabályai rajzolás nélkül. A tó közepe a 0,0; x jobbra, y felfelé a tévén.
export const FR=.95,SR=.6,LEPES=.25;
// Itt írhatók át a szabályok. Az idők másodpercben, a sál hossza „szemben” (ez a szám látszik a névtáblán is).
export const SZABALY={cel:'Az nyer, akinek a végén a leghosszabb a sálja!',rovidCel:'A leghosszabb sál nyer!',
  kor:120,        // egy kör hossza
  zsugor:35,      // a végén ennyi ideig megy össze a tó
  utolso:10,      // az utolsó ennyi másodperc feltűnő visszaszámlálás
  kezdo:5,        // ennyivel indul mindenki
  legkisebb:3,    // ennél rövidebb sosem lesz
  veszt:.4,       // ennyi részét veszti el, aki nekimegy másnak
  vedett:3,     // utána ennyi ideig védett
  potlas:[.3,.12],  // ennyi új ajándék érkezik másodpercenként: alap + játékosonként
  teher:.2,       // a hosszú sál ennyivel lassít (40 szemnél éri el a teljes értéket)
  segit:.5};      // az új ajándékok ekkora része a legrövidebb sálú közelében jelenik meg, hogy vissza tudjon jönni
// A rajzolt hossz: eleinte minden szem egyforma, a nagyon hosszú sál már lassabban nyúlik, hogy a tó ne teljen meg
export const nyulas=n=>1.2*Math.min(n,15)+.6*Math.max(0,Math.min(n,45)-15)+.15*Math.max(0,n-45);
const kozt=(a,b,c)=>Math.max(a,Math.min(b,c)),szog=a=>Math.atan2(Math.sin(a),Math.cos(a));
export class Kigyok{
  constructor(ids,{W=34,H=18.5,rnd=Math.random,kor=SZABALY.kor,zsugor=SZABALY.zsugor}={}){Object.assign(this,{W,H,w:W,h:H,rnd,kor,zsugor,t:0,esem:[],ajandek:[],bombak:[],vege:false,gs:0});const n=ids.length;
    this.k=ids.map((o,i)=>{const a=i/n*6.283+.3,x=Math.cos(a)*W*.72,y=Math.sin(a)*H*.7;return{id:o.id,robot:!!o.robot,gep:!!o.robot,x,y,a:a+Math.PI/2,cel:null,v:7.6,n:SZABALY.kezdo,hossz:nyulas(SZABALY.kezdo),ev:0,utk:0,pajzs:3,lassu:0,ut:[],gt:0,tav:0,pat:0}});
    for(const k of this.k)for(let i=0;i<60;i++)k.ut.push([k.x-Math.cos(k.a)*i*LEPES,k.y-Math.sin(k.a)*i*LEPES]);
    this.keves=5+n;this.pot=0;for(let i=0;i<this.keves;i++)this.ujAjandek()}
  ujAjandek(x,y){this.ajandek.push({n:++this.gs,x:x??(this.rnd()*2-1)*(this.w-2.5),y:y??(this.rnd()*2-1)*(this.h-2.5)})}
  potol(){const u=this.k.length>1&&this.rnd()<SZABALY.segit?this.sorrend().at(-1):null;if(!u)return this.ujAjandek();const a=u.a+(this.rnd()-.5)*2.4,d=5+this.rnd()*5;this.ujAjandek(kozt(-this.w+2.5,this.w-2.5,u.x+Math.cos(a)*d),kozt(-this.h+2.5,this.h-2.5,u.y+Math.sin(a)*d))}
  kigyo(id){return this.k.find(k=>k.id===id)}
  hatra(){return Math.max(0,this.kor-this.t)}
  allit(k,n){k.n=Math.max(SZABALY.legkisebb,n);k.hossz=nyulas(k.n)}
  // a sál szemei: fejtől hátrafelé, 0,75-ös közökkel
  szemek(k){const r=[],n=Math.min(k.ut.length,Math.floor(k.hossz/LEPES));for(let i=5;i<n;i+=3)r.push(k.ut[i]);return r}
  dobas(ki,x,y,mi){this.bombak.push({ki,mi,x:kozt(-this.w+1,this.w-1,x),y:kozt(-this.h+1,this.h-1,y),t:1,T:1})}
  // Aki nekimegy másnak, elveszti a sálja egy részét; minden elvesztett szem ajándékként a jégen marad, és rövid ideig védett.
  baj(k,ok,ki,egyforma=false){if(k.pajzs)return;const r=this.szemek(k),volt=k.n;this.allit(k,Math.min(k.n-1,Math.round(k.n*(1-SZABALY.veszt))));const db=volt-k.n,le=r.slice(Math.floor(k.hossz/.75));for(let i=0;i<db&&this.ajandek.length<70;i++){const p=le[Math.floor((i+.5)/db*le.length)];if(p)this.ujAjandek(p[0],p[1])}k.pajzs=SZABALY.vedett;k.utk++;this.esem.push({t:'baj',id:k.id,ok,ki,db,egyforma})}
  szabad(k,a,S){let m=9;for(const d of [1.4,2.6,4,6,8]){const x=k.x+Math.cos(a)*d,y=k.y+Math.sin(a)*d;if(Math.abs(x)>this.w-1.2||Math.abs(y)>this.h-1.2)return Math.min(m,d);for(const [px,py] of S)if((px-x)**2+(py-y)**2<2.6)return Math.min(m,d)}return m}
  gondol(k,dt,S){k.gt-=dt;if(k.gt>0)return;k.gt=.1+this.rnd()*(k.lassuesz??.2);const sz=S.filter(s=>s[2]!==k.id&&Math.abs(s[0]-k.x)<10&&Math.abs(s[1]-k.y)<10);let c=null,cd=1e9;for(const g of this.ajandek){const d=Math.hypot(g.x-k.x,g.y-k.y)+Math.abs(szog(Math.atan2(g.y-k.y,g.x-k.x)-k.a))*3;if(d<cd){cd=d;c=g}}
    const ide=c?Math.atan2(c.y-k.y,c.x-k.x):k.a;let jo=k.a,jp=-1e9;for(const e of [0,.35,-.35,.8,-.8,1.4,-1.4,2.2,-2.2]){const a=k.a+e,p=this.szabad(k,a,sz)*1.6-Math.abs(szog(a-ide))*2.2-Math.abs(e)*.3;if(p>jp){jp=p;jo=a}}k.cel=szog(jo)}
  frissit(dt){this.t+=dt;const z=kozt(0,1,(this.t-this.kor+this.zsugor)/this.zsugor);this.w=this.W*(1-.36*z);this.h=this.H*(1-.34*z);
    const el=this.k,S=[];for(const k of el)for(const p of this.szemek(k))S.push([p[0],p[1],k.id]);
    for(const k of el){k.pajzs=Math.max(0,k.pajzs-dt);k.lassu=Math.max(0,k.lassu-dt);k.pat=Math.max(0,k.pat-dt);if(k.gep)this.gondol(k,dt,S);
      if(k.cel!==null){const d=szog(k.cel-k.a);k.a+=kozt(-4.6*dt,4.6*dt,d)}
      const v=k.v*(k.lassu>0?.45:1)*(1-SZABALY.teher*Math.min(1,k.n/40))*dt;k.x+=Math.cos(k.a)*v;k.y+=Math.sin(k.a)*v;
      let fal=false;if(Math.abs(k.x)>this.w-FR){k.x=Math.sign(k.x)*(this.w-FR);if(Math.cos(k.a)*k.x>0){k.a=Math.PI-k.a;fal=true}}if(Math.abs(k.y)>this.h-FR){k.y=Math.sign(k.y)*(this.h-FR);if(Math.sin(k.a)*k.y>0){k.a=-k.a;fal=true}}
      if(fal){k.cel=null;if(!k.pajzs&&!k.pat){k.pat=.6;this.allit(k,k.n-1);this.esem.push({t:'fal',id:k.id})}}
      k.tav+=v;while(k.tav>=LEPES){k.tav-=LEPES;k.ut.unshift([k.x,k.y])}if(k.ut.length>330)k.ut.length=330;
      for(let i=this.ajandek.length-1;i>=0;i--){const g=this.ajandek[i];if((g.x-k.x)**2+(g.y-k.y)**2<2.7){this.ajandek.splice(i,1);this.allit(k,k.n+1);k.ev++;this.esem.push({t:'eves',id:k.id,x:g.x,y:g.y})}}}
    // ütközések: először gyűjtjük, utána hajtjuk végre, hogy a sorrend ne döntsön
    // Két fej találkozásánál a rövidebb sálú veszít, egyformánál mindkettő.
    const ki=[];for(const k of el){if(k.pajzs)continue;const f=el.find(o=>o!==k&&!o.pajzs&&(o.x-k.x)**2+(o.y-k.y)**2<2.4);if(f){if(k.n<=f.n)ki.push([k,'fej',f.id,k.n===f.n]);continue}
      const s=S.find(s=>s[2]!==k.id&&(s[0]-k.x)**2+(s[1]-k.y)**2<1.35);if(s&&!this.kigyo(s[2]).pajzs)ki.push([k,'sal',s[2]])}
    for(const x of ki)this.baj(...x);
    for(const b of this.bombak){b.t-=dt;if(b.t<=0){if(b.mi==='ajandek')this.ujAjandek(b.x,b.y);let n=0;if(b.mi==='golyo')for(const k of this.k)if((k.x-b.x)**2+(k.y-b.y)**2<8&&!k.pajzs){k.lassu=1.4;k.pajzs=1.4;this.allit(k,k.n-2);n++;this.esem.push({t:'talalat',id:k.id,ki:b.ki})}this.esem.push({t:'puff',b,n})}}
    this.bombak=this.bombak.filter(b=>b.t>0);this.ajandek=this.ajandek.filter(g=>Math.abs(g.x)<this.w-1&&Math.abs(g.y)<this.h-1);
    this.pot=Math.min(3,this.pot+dt*(SZABALY.potlas[0]+SZABALY.potlas[1]*this.k.length));while(this.pot>=1&&this.ajandek.length<this.keves){this.pot--;this.potol()}if(!this.ajandek.length)this.ujAjandek();
    if(this.t>=this.kor||this.k.every(k=>k.robot))this.vege=true}
  // Sorrend: hosszabb sál, egyformánál több felszedett ajándék; ha az is egyezik, közös a hely.
  sorrend(){const r=[...this.k].sort((a,b)=>b.n-a.n||b.ev-a.ev);r.forEach((k,i)=>k.hely=i&&r[i-1].n===k.n&&r[i-1].ev===k.ev?r[i-1].hely:i+1);return r}
  // Akik éppen vezetnek (holtversenynél többen); a rajtnál, amíg mindenki egyforma, senki
  vezetok(){const r=this.sorrend().filter(k=>k.hely===1);return r.length===this.k.length&&r.length>1?[]:r}
}
