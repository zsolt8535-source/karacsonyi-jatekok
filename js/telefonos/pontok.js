// Egyértelmű pontozás a telefonos játékok eredménylapján.
const el=(t,c,s,...g)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;e.append(...g);return e};
// tobben: csapatban többes szám; a Megyecsatában egy elvett megye mínusz pont
export const pontMezok=(most,ossz,tobben=false)=>el('div','pt-mezok',null,el('div',most>0?'pt-jo':most<0?'pt-rossz':'',null,el('span','','Most',el('i','',most<0?(tobben?' vesztettetek':' vesztettél'):tobben?' szereztetek':' szereztél')),el('b','',most>0?`+${most} pont`:most<0?`−${-most} pont`:'0 pont')),el('div','',null,el('span','','Összesen'),el('b','',`${ossz} pont`)));
// a sorok végén: mennyi jött most, és mennyi az összes
export const pontOszlop=(most,ossz)=>[el('small','pt-m'+(most>0?' pt-jo':''),most>0?`+${most}`:'0'),el('span','pt-o',`${ossz} pont`)];
// a megoldólapon két oszlop van, fejléccel; a végeredményen (ott nincs plusz) csak az összes pont
export function allasLista(sorok,enK){const ket=sorok.some(s=>s.plusz!==undefined),l=el('ol','mcs-allas'+(ket?' pt-ket'+(sorok.length>5?' pt-sok':''):''));
  if(ket)l.append(el('li','pt-fej',null,el('b','','Állás'),el('small','','most'),el('span','','összesen')));
  sorok.forEach((s,i)=>{const li=el('li',s.k===enK?'v':'',null,el('i','',`${s.hely??i+1}.`),el('b','',s.nev));li.style.setProperty('--c',s.szin);if(ket)li.append(el('small',s.plusz?'pt-jo':'',s.plusz?`+${s.plusz}`:'0'));li.append(el('span','',ket?s.pont:`${s.pont} pont`));l.append(li)});return l}
