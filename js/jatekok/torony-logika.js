// A Toronyépítő szabályai: hinta, esés, billegés, ledőlés. Tiszta számolás, kép és hálózat nélkül.
// Minden képlet az időpontból számol, nem képkockánként lépeget, ezért gyors és lassú gépen is ugyanaz az ejtés ugyanazt adja.
export const W=2.4,H=1.35,ESES=.42,LOG=2.5,SZINDB=7;// doboz szélessége, magassága, az esés ideje, ennyivel lóg a doboz alja a torony teteje fölött
export const TOKELETES=.14,MELLE=1,HATAR=.75,SEGIT=4;// ennyin belül tökéletes; ennyin túl mellé megy; ekkora ferdeségnél dől; az első ennyi doboznál a játék segít
export const HAJL=1.6;
const OM=2*Math.PI/2.4,CSILL=1.6,EMEL=.3,LEER=.35;
const szor=(a,b,c)=>Math.max(a,Math.min(b,c));
// Ismételhető „véletlen” 0 és 1 között
export const veletlen=(a,b,c)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);h=Math.imul(h^(h>>>16),2246822519);return((h^(h>>>15))>>>0)/4294967296};
export const periodus=n=>Math.max(.9,3.6*.915**n),kiteres=n=>Math.min(1.4,1+.06*n),turelem=(n,v=8)=>Math.max(Math.min(5,v),v-.2*n);
// Ferdeség: a legrosszabb szinten mennyire csúszik ki a felette lévők súlypontja (1 = a doboz széle)
export function ferdeseg(x){let s=0,o=0,db=0,e=0;for(let i=x.length-1;i>0;i--){o+=x[i];db++;const q=(o/db-x[i-1])/(W/2);if(Math.abs(q)>Math.abs(e))e=q}return e}

export class Jatszma{
  constructor(l,{ido=90,varakozas=8,mag=1}={}){this.t=0;this.ido=ido;this.varakozas=varakozas;this.mag=mag|0;this.vege=false;this.esem=[];this.tobben=l.length>1;this.voltEmber=l.some(o=>!o.robot);
    this.k=l.map((o,i)=>({id:o.id,robot:!!o.robot,gep:!!o.robot,ugyes:o.ugyes??.075,i,fi:i*1.7,el:true,ledT:0,db:0,dob:[],a0:0,a1:0,b0:0,b1:0,tb:0,s:0,sor:0,legjobb:0,tok:0,log:null,es:null,terv:null}));for(const p of this.k)this.uj(p,0)}
  j(id){return this.k.find(p=>p.id===id)}
  allok(){return this.k.filter(p=>p.el)}
  // --- billegés: két lecsengő tag, a felsőbb dobozok jobban kilengenek
  _k(p,t){const e=Math.exp(-CSILL*Math.max(0,t-p.tb));return[p.a1+(p.a0-p.a1)*e,p.b1+(p.b0-p.b1)*e]}
  leng(p,t){const[a,b]=this._k(p,t);return b+a*Math.sin(OM*t+p.fi)}
  dobozX(p,i,t){return p.dob[i].x+this.leng(p,t)*(i+1)**HAJL}
  csucs(p,t){const n=p.dob.length;return n?this.dobozX(p,n-1,t):0}
  hintaX(p,t){const g=p.log;return g?-g.ir*g.A*Math.cos(g.om*Math.max(0,t-g.kesz)):0}
  // --- a következő doboz a kötélen
  uj(p,t){const n=p.db;p.es=null;p.terv=null;const kesz=t+EMEL+LEER;p.log={be:t+EMEL,kesz,hat:kesz+turelem(n,this.varakozas),om:2*Math.PI/periodus(n),A:kiteres(n),ir:veletlen(n,7,3)<.5?-1:1,szin:(p.i*3+n)%SZINDB,szolt:false,jelzett:false}}
  elteres(p,tt,mag){let d=this.hintaX(p,tt)-this.csucs(p,tt);const n=p.db;if(n<SEGIT)d=szor(-.62,.62,d*.6);else if(mag)d=szor(-1,1,d);if(Math.abs(d)<=TOKELETES)return 0;return d}
  // Ejtés. tt: a gombnyomás pillanata a játék órája szerint (a wifi késése miatt lehet kicsit a múltban). Igazat ad, ha számított.
  ejt(p,tt=this.t){if(!p.el||this.vege)return false;const g=p.log;if(!g)return false;tt=Math.min(this.t,Math.max(tt,this.t-.3));
    if(p.es){if(!p.es.mag||tt>=p.es.t)return false;tt=Math.max(tt,g.kesz);p.es.x0=this.hintaX(p,tt);p.es.d=this.elteres(p,tt,false);p.es.mag=false;p.es.cs0=this.csucs(p,tt);return true}// épp magától leesett, de a játékos előbb nyomta meg
    if(this.t<g.kesz||this.t>=this.ido)return false;this._ejt(p,this.t,Math.max(tt,g.kesz),false);return true}
  _ejt(p,t,tt,mag){p.es={t,tl:t+ESES,x0:this.hintaX(p,tt),cs0:this.csucs(p,tt),d:this.elteres(p,tt,mag),mag};this.esem.push({t:'ejt',id:p.id,mag,tt})}
  // A doboz helye esés közben: x és mennyivel van a torony teteje fölött
  esoHely(p,t){const e=p.es,u=szor(0,1,(t-e.t)/ESES),q=u*u,cel=this.csucs(p,t)+e.d;return{x:e.x0+(cel-e.x0)*(Math.abs(e.d)>MELLE?0:q),y:LOG*(1-q),u}}
  _le(p){const e=p.es,g=p.log,t=e.tl,n=p.db,cs=n?p.dob[n-1].x:0;
    if(Math.abs(e.d)>MELLE){this._dol(p,t,Math.sign(e.d),true);return}
    const[a,b]=this._k(p,t),tok=e.d===0&&!e.mag,x=n?cs+e.d:e.d;p.dob.push({x,szin:g.szin,t,d:e.d});p.db=n+1;if(tok){p.sor++;p.tok++;p.legjobb=Math.max(p.legjobb,p.sor);for(const o of p.dob)o.x*=.86}else p.sor=0;
    const f=ferdeseg([0,...p.dob.map(o=>o.x)]),m=(n+1)**HAJL,nn=Math.min(1,(n+1)/6);p.s=Math.abs(f);p.tb=t;p.a0=(tok?a*.45:a+.16*Math.abs(e.d)*nn/m);p.b0=b;p.a1=(.03+.009*Math.min(20,n)+.5*p.s*p.s)*nn/m;p.b1=.38*f*Math.min(1,(n+1)/8)/m;
    if(p.db>SEGIT&&p.s>HATAR){this._dol(p,t,Math.sign(f),false);return}
    this.esem.push({t:'le',id:p.id,d:e.d,tok,sor:p.sor,mag:e.mag,s:p.s,db:p.db});this.uj(p,t)}
  _dol(p,t,ir,melle){p.el=false;p.ledT=t;p.dol={t,ir,melle,x:p.es?.x0||0,szin:p.log?.szin||0};p.s=1;this.esem.push({t:'dol',id:p.id,ir,melle,db:p.db});p.log=p.es=null}
  // --- gépi játékos: kivárja, amíg a doboz a torony fölé ér, és egy kicsit téved
  _terv(p,t0){const g=p.log,r=(k)=>veletlen(this.mag+p.i*17,p.db*31+k,k+3),nez=Math.max(t0,g.kesz)+.35+r(1)*Math.min(1.6,.5+p.ugyes*9),cs=p.dob.length?p.dob[p.dob.length-1].x:0,cel=t=>this.hintaX(p,t)-this.csucs(p,t)+cs*.25;let e=cel(nez),tt=g.hat-.5;for(let t=nez;t<g.hat-.4;t+=.01){const c=cel(t);if(c*e<=0){tt=t;break}e=c}
    const hiba=(r(5)+r(6)+r(7)-1.5)*2*p.ugyes;p.terv=Math.max(t0,g.kesz+.05,Math.min(g.hat-.05,tt+hiba))}
  _lep(p,t){for(let i=0;i<50;i++){if(!p.el)return;if(p.es){if(p.es.tl>t)return;this._le(p);continue}const g=p.log;if(!g)return;
      if(p.gep&&p.terv===null)this._terv(p,this.t);const tk=p.gep?p.terv:g.hat;if(tk>=this.ido){p.log=null;return}if(tk>t)return;this._ejt(p,tk,tk,!p.gep)}}
  frissit(dt){if(this.vege)return;const t=this.t+dt;for(const p of this.k)this._lep(p,t);this.t=t;
    for(const p of this.k){const g=p.log;if(g&&!p.es&&!g.jelzett&&t>=g.kesz&&t<this.ido){g.jelzett=true;this.esem.push({t:'kesz',id:p.id})}if(g&&!p.es&&!p.gep&&!g.szolt&&t>=g.hat-3&&t<this.ido){g.szolt=true;this.esem.push({t:'siess',id:p.id})}if(g&&!p.es&&t>=this.ido)p.log=null}
    const l=this.allok(),ember=this.k.some(p=>p.el&&!p.robot);if((this.tobben?l.length<=1:!l.length)||(this.voltEmber&&!ember)||(t>=this.ido&&l.every(p=>!p.es)))this.vege=true}
  // Aki átveszi a géptől vagy átadja neki: a doboz, ami épp lóg, marad
  atad(p,gep){if(p.gep===gep)return;p.gep=gep;p.terv=null;if(!gep&&p.log&&!p.es){const m=p.log.hat-this.t;if(m<3.5)p.log.hat=this.t+3.5;p.log.szolt=false}}
  // Állva maradt előbb, köztük a magasabb, egyformánál az egyenesebb; aztán a ledőltek magasság szerint
  sorrend(){return[...this.k].sort((a,b)=>b.el-a.el||b.db-a.db||(a.el?a.s-b.s:b.ledT-a.ledT)||a.i-b.i)}
}
