// A „Rajzold le!” rajzlapja: ugyanez a kód rajzol a telefonon és a tévén.
// A rajz műveletek sora, a pontok egy 2000×2000-es rácson vannak, így a telefonok és a tévé méretétől független:
// A RADIR „szín” a papír színével, vastagabban húz: ugyanúgy vonal, ezért visszavonható.
//   ['k',szín,vastagság,x,y] vonal kezdete · ['p',x,y,x,y,…] további pontok · ['f'] vonal vége · ['v'] visszavonás · ['t'] törlés
export const RACS=2000,PAPIR='#fffdf7',SZINEK=['#1b1b1f','#e0263c','#f59a00','#1f9d4d','#1d63d8','#8a4f2a'],SZINNEVEK=['fekete','piros','sárga','zöld','kék','barna'],VASTAG=[18,54],RADIR=SZINEK.length;
const szeles=v=>VASTAG[v.v]*(v.s===RADIR?3:1);
const szam=n=>Number.isFinite(n)?Math.max(0,Math.min(RACS,Math.round(n))):0;
// A hálózatról jött műveletek szűrése. Mindig ad vissza valamit, hogy a sorszámok ne csússzanak el.
export function tiszta(o){if(!Array.isArray(o))return['-'];if(o[0]==='k')return['k',SZINEK[o[1]]||o[1]===RADIR?o[1]:0,o[2]?1:0,szam(o[3]),szam(o[4])];if(o[0]==='p')return['p',...o.slice(1,81).map(szam)];return'fvt'.includes(o[0])&&o[0]?.length===1?[o[0]]:['-']}

export class Rajzlap{
  constructor(vaszon){this.c=vaszon;this.g=vaszon.getContext('2d');this.e=[];this.sor=[];this.nyitott=null;this.meret()}
  // A vászon felbontása követi a kijelző méretét; méretváltáskor a rajz a műveletekből újraszületik.
  meret(){const p=Math.max(64,Math.min(1600,Math.round(this.c.clientWidth*(devicePixelRatio||1))));if(this.c.width!==p||this.c.height!==p){this.c.width=this.c.height=p;this.ujra()}}
  ures(){this.sor=[];this.e=[];this.nyitott=null;this.ujra()}
  get vanMit(){return this.e.length>0}
  toll(v){const g=this.g,m=this.c.width/RACS;g.setTransform(m,0,0,m,0,0);g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle=v.s===RADIR?PAPIR:SZINEK[v.s];g.lineWidth=szeles(v)}
  // Az i-edik pontig húzott, felezőpontokon átmenő görbe: ettől nem szögletes a vonal.
  szakasz(v,i){const p=v.p,g=this.g,x=p[i-1],y=p[i];if(i<5){g.beginPath();g.moveTo(p[0],p[1]);g.lineTo((p[0]+x)/2,(p[1]+y)/2);g.stroke();return}
    const ax=p[i-5],ay=p[i-4],bx=p[i-3],by=p[i-2];g.beginPath();g.moveTo((ax+bx)/2,(ay+by)/2);g.quadraticCurveTo(bx,by,(bx+x)/2,(by+y)/2);g.stroke()}
  potty(v){this.g.beginPath();this.g.arc(v.p[0],v.p[1],szeles(v)/2,0,7);this.g.fill()}
  farok(v){const p=v.p,n=p.length;if(n<4)return;this.g.beginPath();this.g.moveTo((p[n-4]+p[n-2])/2,(p[n-3]+p[n-1])/2);this.g.lineTo(p[n-2],p[n-1]);this.g.stroke()}
  ujra(){const g=this.g;g.setTransform(1,0,0,1,0,0);g.fillStyle=PAPIR;g.fillRect(0,0,this.c.width,this.c.height);let i=this.e.length;while(i>0&&!this.e[i-1].torles)i--;
    for(;i<this.e.length;i++){const v=this.e[i];this.toll(v);this.potty(v);for(let k=3;k<v.p.length;k+=2)this.szakasz(v,k);if(v!==this.nyitott)this.farok(v)}}
  zar(){const v=this.nyitott;if(v){this.toll(v);this.farok(v);this.nyitott=null}}
  op(o){switch(o[0]){
    case'k':{this.zar();const v={s:o[1],v:o[2],p:[o[3],o[4]]};this.e.push(v);this.nyitott=v;this.toll(v);this.potty(v);break}
    case'p':{const v=this.nyitott;if(!v)break;this.toll(v);for(let i=1;i+1<o.length;i+=2){v.p.push(o[i],o[i+1]);this.szakasz(v,v.p.length-1)}this.farok(v);break}// a farok a legutolsó pontig ér, hogy a vonal ne késsen; a görbe a következő pontnál ráfekszik
    case'f':this.zar();break;
    case'v':this.zar();this.e.pop();this.ujra();break;
    case't':this.zar();if(this.e.length&&!this.e[this.e.length-1].torles)this.e.push({torles:1});this.ujra()}}
  // A tévén a csomagokban érkező pontokat pár képkockára elosztva húzza meg, így nem ugrál a vonal.
  sorba(o){if(o[0]==='p')for(let i=1;i+1<o.length;i+=2)this.sor.push(['p',o[i],o[i+1]]);else this.sor.push(o)}
  lep(){const n=this.sor.length;if(!n)return 0;const db=Math.ceil(n*.6);for(let i=0;i<db;i++)this.op(this.sor[i]);this.sor.splice(0,db);return db}
}
