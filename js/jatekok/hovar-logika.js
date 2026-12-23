// Hóvárak háborúja: szabályok és gépi játékosok, rajzolás nélkül. Ugyanez fut a tévén és a szimulációban (teszt/hovar-szimulacio.mjs).
import {TERKEPEK} from './hovar-terkep.js';
// kor: körök; kezdo: induló hógolyó; gyujt: gyűjtés; ar: egy támadás ára; fogott: ennyit kap a védő egy visszavert támadásból;
// szov: szövetségesek körönkénti ráadása; max: ennyi mezőt veszíthet valaki egy körben; hatul: ennyivel többet gyűjt, akinek a legkevesebb mezője van
export const SZAM={kor:8,kezdo:2,gyujt:2,ar:2,fogott:2,szov:1,max:2,hatul:1};
// A gépi játékos becslései (a szimulációból): b: egy hógolyó értéke, t0,t1: támadókedv, v0,v1: védekezőkedv, ho: mennyire hibázik
export const GEP={b:.2,t0:.45,t1:.08,v0:.12,v1:.3,ho:.15};
export const MINVAR=3,MAXVAR=10;
export const veletlen=mag=>{let a=mag>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

// Térkép: öt sor hatszög, páratlan sorok fél mezővel eltolva. Nagybetű: vár, kisbetű: a hozzá tartozó mező, szóköz: nincs ott semmi.
export function terkep(n){const s=TERKEPEK[n],c=[],var_=Array(n).fill(-1),hol=new Map();s.forEach((sor,r)=>[...sor].forEach((b,o)=>{if(b===' ')return;const t=b.toLowerCase().charCodeAt(0)-97;if(b!==b.toLowerCase())var_[t]=c.length;hol.set(r+','+o,c.length);c.push({r,o,x:o+(r&1)*.5,y:r*.8660254,kezdo:t})}));
  const kx=(Math.min(...c.map(m=>m.x))+Math.max(...c.map(m=>m.x)))/2;for(const m of c)m.x-=kx;
  for(const m of c){const e=m.r&1;m.sz=[[0,-1],[0,1],[-1,e-1],[-1,e],[1,e-1],[1,e]].map(([a,b])=>hol.get((m.r+a)+','+(m.o+b))).filter(x=>x!==undefined)}
  return{mezok:c,var:var_}}

export class Haboru{
  constructor(n,{mag=1,szam={}}={}){this.n=n;this.S={...SZAM,...szam};this.rnd=veletlen(mag);this.T=terkep(n);this.alap()}
  alap(){const n=this.n;this.tul=this.T.mezok.map(m=>m.kezdo);this.varMezo=new Set(this.T.var);this.golyo=Array(n).fill(this.S.kezdo);this.szov=Array(n).fill(-1);this.bont=new Set();this.ajanlat=new Set();this.parancs=Array(n).fill(null);this.kor=1;this.utolso=Array(n).fill(null);this.multTamado=Array(n).fill(-1);this._sz=null}
  get vege(){return this.kor>this.S.kor}
  db(i){let k=0;for(const t of this.tul)if(t===i)k++;return k}
  dbk(){const d=Array(this.n).fill(0);for(const t of this.tul)d[t]++;return d}
  // Szomszéd az, akinek van elvehető (nem vár) mezője a határomon. Ha épp senkinek sincs, bárki, akitől van mit elvenni.
  szomszedok(i){this._sz??=[];if(this._sz[i])return this._sz[i];const s=new Set(),m=this.T.mezok;m.forEach((c,a)=>{if(this.tul[a]===i)for(const b of c.sz)if(this.tul[b]!==i&&!this.varMezo.has(b))s.add(this.tul[b])});
    if(!s.size)this.tul.forEach((t,b)=>{if(t!==i&&!this.varMezo.has(b))s.add(t)});return this._sz[i]=[...s].sort((a,b)=>a-b)}
  // Ennyi hógolyót hoz a gyűjtés; a legkisebb birodalom többet kap (ha mindenki egyforma, senki)
  hozam(i,d=this.dbk()){const mn=Math.min(...d);return this.S.gyujt+(d[i]===mn&&Math.max(...d)>mn?this.S.hatul:0)}
  tamadhat(i){return this.golyo[i]>=this.S.ar}
  jo(i,p){return!!p&&(p.t==='gy'||p.t==='v'||(p.t==='t'&&this.tamadhat(i)&&this.szomszedok(i).includes(p.c)))}
  dont(i,p){if(!this.jo(i,p))return false;this.parancs[i]=p.t==='t'?{t:'t',c:p.c}:{t:p.t};return true}
  // --- szövetség: egyszerre egy társ lehet; az ajánlat a kör végéig él
  ajanl(a,b){if(a===b||b<0||b>=this.n||this.szov[a]>=0||!this.szomszedok(a).includes(b)&&!this.szomszedok(b).includes(a))return null;if(this.ajanlat.has(b+'>'+a))return this.elfogad(a,b)?'kotve':null;if(this.szov[b]>=0){/* foglalt, de ezt nem áruljuk el: az ajánlat él, ő dönt */}this.ajanlat.add(a+'>'+b);return'ajanlva'}
  visszavon(a,b){return this.ajanlat.delete(a+'>'+b)}
  elfogad(b,a){if(!this.ajanlat.has(a+'>'+b)||this.szov[a]>=0||this.szov[b]>=0)return false;this.szov[a]=b;this.szov[b]=a;for(const x of [...this.ajanlat]){const[p,q]=x.split('>').map(Number);if(p===a||p===b||(q===a||q===b)&&(p===a||p===b))this.ajanlat.delete(x)}return true}
  elutasit(b,a){return this.ajanlat.delete(a+'>'+b)}
  // Felbontani nyíltan lehet, de csak a kör végén érvényes: így nem lehet a támadás előtt kibújni az árulás alól
  felbont(a){if(this.szov[a]<0)return false;this.bont.add(a);return true}
  ajanlatok(b){return[...this.ajanlat].map(x=>x.split('>').map(Number)).filter(([,q])=>q===b).map(([p])=>p)}
  // --- a kör vége: minden egyszerre történik
  lezar(){const n=this.n,S=this.S,d0=this.dbk(),P=this.parancs.map(p=>p||{t:'gy'}),hoz=P.map((p,i)=>this.hozam(i,d0)),E={kor:this.kor,parancs:P,csatak:[],utkozes:[],arulas:[],hozam:Array(n).fill(0),szovetseg:[],bomlott:[],elotte:{db:d0,golyo:[...this.golyo]}};
    const uj=Array(n).fill(0),el=new Set(),szov0=[...this.szov];
    P.forEach((p,i)=>{if(p.t==='t')uj[i]-=S.ar;if(p.t==='gy')uj[i]+=E.hozam[i]=hoz[i];if(p.t==='t'&&szov0[i]===p.c)E.arulas.push([i,p.c])});
    // Akik egymást támadják: a hógolyók a levegőben ütköznek, mezőt egyik sem visz
    const utk=i=>P[i].t==='t'&&P[P[i].c].t==='t'&&P[P[i].c].c===i;for(let i=0;i<n;i++)if(utk(i)&&i<P[i].c)E.utkozes.push([i,P[i].c]);
    for(let c=0;c<n;c++){const tk=[];for(let i=0;i<n;i++)if(P[i].t==='t'&&P[i].c===c&&!utk(i))tk.push({i,r:this.rnd()});if(!tk.length)continue;
      // A zsákmány sorrendje: előbb akinek kevesebb mezője van, aztán akinek kevesebb hógolyója, végül sorsolás
      tk.sort((a,b)=>d0[a.i]-d0[b.i]||this.golyo[a.i]-this.golyo[b.i]||a.r-b.r);const ved=P[c].t==='v',elv=this.tul.filter((t,m)=>t===c&&!this.varMezo.has(m)).length,jut=Math.min(tk.length-(ved?1:0),S.max,elv),cs={cel:c,ved,t:[]};
      tk.forEach((t,k)=>{if(k<jut){const m=this._valaszt(t.i,c,el);el.add(m);cs.t.push({i:t.i,e:'mezo',m})}else if(ved&&k===tk.length-1){cs.t.push({i:t.i,e:'vissza'});uj[c]+=S.fogott}else{cs.t.push({i:t.i,e:'nemjut'});uj[t.i]+=S.ar}});E.csatak.push(cs)}
    for(const cs of E.csatak)for(const t of cs.t){if(t.e==='mezo')this.tul[t.m]=t.i;this.multTamado[cs.cel]=t.i}
    // Szövetség: aki kitart, ráadást kap; árulásnál azonnal vége, felbontásnál a kör végén
    for(let i=0;i<n;i++){const s=szov0[i];if(s>i){const ar=E.arulas.some(([a,b])=>a===i&&b===s||a===s&&b===i);if(!ar){uj[i]+=S.szov;uj[s]+=S.szov;E.szovetseg.push([i,s])}if(ar||this.bont.has(i)||this.bont.has(s)){this.szov[i]=this.szov[s]=-1;if(!ar)E.bomlott.push([i,s])}}}
    for(let i=0;i<n;i++)this.golyo[i]=Math.max(0,this.golyo[i]+uj[i]);
    this.utolso=P;this.parancs=Array(n).fill(null);this.ajanlat.clear();this.bont.clear();this._sz=null;this.kor++;E.utana={db:this.dbk(),golyo:[...this.golyo]};E.valtozas=uj;return E}
  // Melyik mezőt viszi el: a saját határán lévőt, ami a legkevésbé vágja ketté az ellenfél földjét
  _valaszt(i,c,el){const m=this.T.mezok,vc=m[this.T.var[c]],vi=m[this.T.var[i]],tav=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let jo=-1,jp=-1e9;m.forEach((x,a)=>{if(this.tul[a]!==c||this.varMezo.has(a)||el.has(a))return;const en=x.sz.filter(b=>this.tul[b]===i).length,ov=x.sz.filter(b=>this.tul[b]===c&&!el.has(b)).length;const p=(en?6:0)+en*.8-ov*.7+tav(x,vc)*.55-tav(x,vi)*.5-(this._vag(c,a,el)?3:0);if(p>jp){jp=p;jo=a}});return jo}
  _vag(c,ki,el){const m=this.T.mezok,l=new Set([this.T.var[c]]),s=[this.T.var[c]];while(s.length)for(const b of m[s.pop()].sz)if(this.tul[b]===c&&b!==ki&&!el.has(b)&&!l.has(b)){l.add(b);s.push(b)}let k=0;this.tul.forEach((t,a)=>{if(t===c&&a!==ki&&!el.has(a))k++});return l.size<k}
  // Végeredmény: több mező, aztán több hógolyó; ha az is egyforma, közös helyezés
  sorrend(){const d=this.dbk(),l=d.map((m,i)=>({i,mezo:m,golyo:this.golyo[i]})).sort((a,b)=>b.mezo-a.mezo||b.golyo-a.golyo);l.forEach((x,k)=>{const e=l[k-1];x.hely=e&&e.mezo===x.mezo&&e.golyo===x.golyo?e.hely:k+1});return l}
  // --- gépi játékos. Csak azt használja, amit a tévén mindenki lát: mezők, hógolyók, az előző kör. hu: ember helyett dönt, ilyenkor nem árul el senkit.
  gep(i,{hu=false,ho=GEP.ho}={}){const S=this.S,G=GEP,d=this.dbk(),hatra=S.kor-this.kor,sz=this.szomszedok(i),atl=d.reduce((a,b)=>a+b,0)/this.n;
    // Egy hógolyó értéke mezőben: a végén semmi, és amit már nem lehet elkölteni, az sem ér sokat
    const g=this.golyo[i],b=hatra<=0?.03:G.b*Math.min(1,hatra*S.ar/(g+1))*(g>=S.ar*2?.6:1);
    // Mennyire valószínű, hogy t megtámad engem: van-e elég hógolyója, és mennyire vagyok neki csábító
    const vonzo=c=>Math.exp((d[c]-atl)*.45),veszely=c=>this.szomszedok(c).reduce((s,t)=>{if(!this.tamadhat(t)||this.szov[t]===c)return s;const o=this.szomszedok(t).reduce((a,x)=>a+vonzo(x),0);return s+Math.min(.9,G.t0+G.t1*(this.golyo[t]-S.ar)+(hatra===0?.2:0))*vonzo(c)/o},0);
    const e1=1-Math.exp(-veszely(i)),L=[[{t:'v'},d[i]>1?e1*(1+S.fogott*b):-1],[{t:'gy'},this.hozam(i,d)*b]];
    if(this.tamadhat(i))for(const c of sz){const sv=this.szov[i]===c;if(sv&&(hu||hatra>2))continue;const pv=G.v0+G.v1*(1-Math.exp(-veszely(c)))+(this.golyo[c]<S.ar?-.05:0);L.push([{t:'t',c},(1-pv)*(1+.16*(d[c]-atl))-S.ar*b-(sv?.35:0)+(this.multTamado[i]===c?.08:0)])}
    const mx=Math.max(...L.map(x=>x[1])),w=L.map(x=>Math.exp((x[1]-mx)/ho));let r=this.rnd()*w.reduce((a,x)=>a+x,0);for(let k=0;k<L.length;k++)if((r-=w[k])<=0)return L[k][0];return L[0][0]}
  // Elfogadja-e a gép a szövetséget: a sokkal erősebbet kevésbé szívesen
  gepElfogad(i,a){const d=this.dbk();return this.szov[i]<0&&this.kor<this.S.kor&&this.rnd()<(d[a]-d[i]>=3?.25:.75)}
}
