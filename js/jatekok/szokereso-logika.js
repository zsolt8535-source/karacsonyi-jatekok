// A Karácsonyi Szókereső szabályai, rajzolás és hálózat nélkül. Egy elfogadott szó annyi pont, ahány betűlapkából áll (a leszavazott 0), és az autó is ennyit halad.
export const FORDULOK=3,IDO=90,LEGALABB=3,LEGFELJEBB=12,JATEKOS=4,SZAVAZIDO=12;
export const rendbe=s=>String(s??'').normalize('NFC').toLocaleLowerCase('hu').replace(/[^a-záéíóöőúüű]/g,'').slice(0,LEGFELJEBB+1);
// Egy lapka egy szóban többször is használható: elég, ha a szó minden betűje ott van a nyolc között
export const kirakhato=(szo,betuk)=>[...szo].every(c=>betuk.includes(c));
export class Szokereso{
  constructor(kulcsok){this.f=0;this.betuk=[];this.egesz='';this.j=new Map(kulcsok.map(k=>[k,{k,kor:Array(FORDULOK).fill(0),szavak:[]}]));this.sor=[]}
  jatszik(k){return this.j.has(k)}
  // egesz: a nyolc különböző betűs szó; keveres: a sorrend, ahogy a tévén látszik
  ujFordulo(egesz,keveres=x=>x){if(this.f>=FORDULOK)return false;this.f++;this.egesz=egesz;let b=[...egesz];for(let i=0;i<9;i++){b=keveres([...egesz]);if(b.join('')!==egesz)break}this.betuk=b;for(const j of this.j.values())j.szavak=[];this.sor=[];return true}
  // → 'uj' | 'mar' | 'rovid' | 'rossz'
  bekuld(k,nyers){const j=this.j.get(k),s=rendbe(nyers);if(!j||!this.f)return'rossz';if(s.length<LEGALABB)return'rovid';if(s.length>LEGFELJEBB||!kirakhato(s,this.betuk))return'rossz';if(j.szavak.includes(s))return'mar';j.szavak.push(s);j.kor[this.f-1]+=s.length;return'uj'}
  pont(k){return this.j.get(k)?.kor.reduce((a,b)=>a+b,0)||0}
  // Hány szava él még ebben a fordulóban (darab, nem pont): a beküldöttek, a leszavazottak nélkül
  db(k){return this.j.get(k)?.szavak.filter(s=>this.sor.find(o=>o.szo===s)?.jo!==false).length||0}
  // A forduló szavai egyszer-egyszer, a rövidektől a hosszúak felé; kik: akik beküldték
  szavazasra(){const m=new Map();for(const j of this.j.values())for(const s of j.szavak){if(!m.has(s))m.set(s,{szo:s,kik:new Set(),szavazat:new Map()});m.get(s).kik.add(j.k)}return this.sor=[...m.values()].sort((a,b)=>a.szo.length-b.szo.length||a.szo.localeCompare(b.szo,'hu'))}
  // A saját szavára senki nem szavaz; a szavazat a döntésig megváltoztatható
  szavaz(i,k,igen){const o=this.sor[i];if(!o||o.kesz||o.kik.has(k))return false;o.szavazat.set(k,!!igen);return true}
  // Többség dönt, döntetlennél (és ha senki nem szavazott) marad a pont
  dont(i){const o=this.sor[i];if(!o||o.kesz)return null;const v=[...o.szavazat.values()],igen=v.filter(Boolean).length,nem=v.length-igen;Object.assign(o,{kesz:true,igen,nem,jo:igen>=nem});if(!o.jo)for(const k of o.kik)this.j.get(k).kor[this.f-1]-=o.szo.length;return o}
  // Aki kilépett, és ugyanazzal a névvel visszajött, új kulcsot kap: a szavai és a pontjai vele mennek
  atvesz(regi,uj){const j=this.j.get(regi);if(!j||this.j.has(uj))return false;const l=[...this.j.values()];j.k=uj;this.j=new Map(l.map(x=>[x.k,x]));for(const o of this.sor){if(o.kik.delete(regi))o.kik.add(uj);if(o.szavazat.has(regi)){o.szavazat.set(uj,o.szavazat.get(regi));o.szavazat.delete(regi)}}return true}
  // Azonos pontszám azonos helyezés
  eredmeny(){const l=[...this.j.values()].map(j=>({k:j.k,kor:[...j.kor],pont:this.pont(j.k)})).sort((a,b)=>b.pont-a.pont);let h=0;l.forEach((s,i)=>{if(!i||s.pont!==l[i-1].pont)h=i+1;s.hely=h});return l}
}
// Hány mezős (pontos) legyen a pálya: az élen álló előtt mindig marad hely, és a pálya játék közben nem rövidül
const HOSSZ=[15,20,25,30,40,50,60,80,100,130,160,200,250,300,400,500,650,800];
export const palyaHossz=(elso,most=0)=>Math.max(most,HOSSZ.find(h=>h>=elso*1.06+3)||Math.ceil(elso*1.1)+20);
// Hosszú pályán egy kirajzolt mező több pontot jelent, hogy ne folyjon össze csíkozássá
export const mezoLepes=hossz=>hossz<=40?1:hossz<=160?5:10;
