// Egyértelmű pontozás a zene- és a filmjáték megoldólapján.
const el=(t,c,s,...g)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;e.append(...g);return e};
export const pontMezok=(most,ossz)=>el('div','pt-mezok',null,el('div',most?'pt-jo':'',null,el('span','','Most',el('i','',' szereztél')),el('b','',most?`+${most} pont`:'0 pont')),el('div','',null,el('span','','Összesen'),el('b','',`${ossz} pont`)));
// a megoldólapon két oszlop van, fejléccel; a végeredményen (ott nincs plusz) csak az összes pont
export function allasLista(sorok,enK){const ket=sorok.some(s=>s.plusz!==undefined),l=el('ol','mcs-allas'+(ket?' pt-ket'+(sorok.length>5?' pt-sok':''):''));
  if(ket)l.append(el('li','pt-fej',null,el('b','','Állás'),el('small','','most'),el('span','','összesen')));
  sorok.forEach((s,i)=>{const li=el('li',s.k===enK?'v':'',null,el('i','',`${s.hely??i+1}.`),el('b','',s.nev));li.style.setProperty('--c',s.szin);if(ket)li.append(el('small',s.plusz?'pt-jo':'',s.plusz?`+${s.plusz}`:'0'));li.append(el('span','',ket?s.pont:`${s.pont} pont`));l.append(li)});return l}
