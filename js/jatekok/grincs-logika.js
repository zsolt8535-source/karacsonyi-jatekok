// „Ki a Morcos?” szabályai, kép és hang nélkül (próba: teszt/grincs-szabaly.mjs).
export const PONT={talalat:3,megusza:5,kitalal:3,vigasz:1},MIN=3;
export const kever=(a,v=Math.random)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=v()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
// Olyan szó, ami még nem volt; ha elfogyott, elölről kezdi (a volt halmazt üríti)
export function szotValaszt(szavak,volt,v=Math.random){let l=szavak.filter(s=>!volt.has(s.szo));if(!l.length){volt.clear();l=szavak}const s=l[v()*l.length|0];volt.add(s.szo);return s}
// Véletlen Morcos; ugyanaz egymás után is jöhet (különben ki lehetne zárni), de harmadszorra már nem
export function grincsValaszt(kik,elozok=[],v=Math.random){const [a,b]=elozok.slice(-2),l=a!==undefined&&a===b?kik.filter(k=>k!==a):kik;return l[v()*l.length|0]}
export function tippLista(szo,szavak,db=6,v=Math.random){return kever([szo.szo,...kever(szavak.filter(s=>s.tema===szo.tema&&s.szo!==szo.szo),v).slice(0,db-1).map(s=>s.szo)],v)}
// szavazatok: Map szavazó → célpont. Lebukott: egyedül a Morcos kapta a legtöbbet.
export function osszesit(szavazatok,grincs){const db=new Map();for(const c of szavazatok.values())db.set(c,(db.get(c)||0)+1);const max=Math.max(0,...db.values()),elsok=[...db].filter(([,n])=>n===max).map(([k])=>k);
  const vadlott=elsok.length===1?elsok[0]:null;return{db,max,elsok,vadlott,lebukott:vadlott===grincs,jok:[...szavazatok].filter(([s,c])=>c===grincs&&s!==grincs).map(([s])=>s)}}
export function pontoz({kik,grincs,jok,lebukott,kitalalta}){const p=new Map(kik.map(k=>[k,0])),ad=(k,n)=>{if(p.has(k))p.set(k,p.get(k)+n)};
  for(const k of jok)ad(k,PONT.talalat);
  if(!lebukott)ad(grincs,PONT.megusza);else if(kitalalta)ad(grincs,PONT.kitalal);else for(const k of kik)if(k!==grincs&&!jok.includes(k))ad(k,PONT.vigasz);
  return p}
export const korDb=n=>n<=5?2:1;// ennyien vannak: hányszor kerül sorra mindenki egy körben
