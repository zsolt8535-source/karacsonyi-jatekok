// A Megyecsata szabályai, felület nélkül (teszt/megyecsata-szabaly.mjs ezt próbálja).
export const CSAPATOK=[
  {nev:'Piros Paprikák',rovid:'Paprikák',szin:'#e8434f',jel:'🌶️'},
  {nev:'Kék Szilvák',rovid:'Szilvák',szin:'#3f8cf0',jel:'🫐'},
  {nev:'Zöld Uborkák',rovid:'Uborkák',szin:'#34b36a',jel:'🥒'},
  {nev:'Sárga Pogácsák',rovid:'Pogácsák',szin:'#f5b722',jel:'🥯'}];
export const csapatSzam=n=>n<=4?n:n<=6?3:4;
// a csapatok a térkép négy sarkából indulnak
const KEZDO={2:['Győr-Moson-Sopron','Szabolcs-Szatmár-Bereg'],3:['Győr-Moson-Sopron','Szabolcs-Szatmár-Bereg','Baranya'],4:['Győr-Moson-Sopron','Szabolcs-Szatmár-Bereg','Zala','Békés']};
// foglaláskor a körben 1., 2., 3., 4. csapat ennyi megyét választhat
const VALASZTAS={2:[2,1],3:[2,1,1],4:[2,1,1,0]};
export const csataKorok=cs=>Math.max(6,cs*2);
export class Megyecsata{
  constructor(megyek,cs,rnd=Math.random){this.m=megyek;this.cs=cs;this.rnd=rnd;this.gazda=megyek.map(()=>-1);
    KEZDO[cs].forEach((nev,t)=>this.gazda[megyek.findIndex(x=>x.nev===nev)]=t);this.kezdo=[...this.gazda]}
  ertek(i){return this.m[i].nev==='Budapest'?3:1}
  megyei(t){return this.gazda.flatMap((g,i)=>g===t?[i]:[])}
  pont(t){return this.megyei(t).reduce((s,i)=>s+this.ertek(i),0)}
  szabad(){return this.gazda.flatMap((g,i)=>g<0?[i]:[])}
  hataros(t,i){return this.m[i].sz.some(s=>this.gazda[s]===t)}
  // szabad megye a saját területed mellett; ha ilyen nincs, bármelyik szabad
  valaszthato(t){const sz=this.szabad(),mell=sz.filter(i=>this.hataros(t,i));return mell.length?mell:sz}
  // támadható: szomszédos ellenséges megye; aki mindent elvesztett vagy nem ér el senkit, bárhova mehet
  celpontok(t){const e=this.gazda.flatMap((g,i)=>g>=0&&g!==t?[i]:[]),mell=e.filter(i=>this.hataros(t,i));return mell.length?mell:e}
  foglal(t,i){this.gazda[i]=t}
  // eredmeny: csapatonként {arany: a jó válaszok aránya, ido: a jó válaszok átlagideje}
  rangsor(eredmeny){return eredmeny.map((e,t)=>({t,...e})).filter(e=>e.arany>0).sort((a,b)=>b.arany-a.arany||a.ido-b.ido).map(e=>e.t)}
  valasztasok(rang){const db=VALASZTAS[this.cs];return rang.flatMap((t,h)=>Array(db[h]||0).fill(t))}
  // a csatában mindig a legkevesebb pontú kezd, így a lemaradó is visszajöhet
  tamadoSorrend(){return Array.from({length:this.cs},(_,t)=>t).sort((a,b)=>this.pont(a)-this.pont(b)||a-b)}
  // 'tamado' | 'vedo' | 'tipp' (egyforma eredmény: tippelős kérdés dönt)
  parbaj(a,d){return a.arany>d.arany?'tamado':a.arany<d.arany?'vedo':'tipp'}
  // tippek: csapatonként a tagok tippjei; a csapat eltérése a tagok eltéréseinek középértéke. Egyenlőnél a védő marad.
  tippDont(tamado,vedo,jo){const hiba=l=>{if(!l.length)return Infinity;const h=l.map(x=>Math.abs(x-jo)).sort((a,b)=>a-b),k=h.length>>1;return h.length%2?h[k]:(h[k-1]+h[k])/2};const a=hiba(tamado),d=hiba(vedo);return{gyoz:a<d?'tamado':'vedo',a,d}}
  helyezes(joValaszok=[]){return Array.from({length:this.cs},(_,t)=>({t,pont:this.pont(t),db:this.megyei(t).length,jo:joValaszok[t]||0})).sort((a,b)=>b.pont-a.pont||b.jo-a.jo).map((x,i,l)=>({...x,hely:i&&x.pont===l[i-1].pont&&x.jo===l[i-1].jo?null:i+1})).map((x,i,l)=>(x.hely??=l[i-1].hely,x))}
}
