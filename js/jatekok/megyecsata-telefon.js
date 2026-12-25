// Megyecsata a telefonon: válasz-gombok, számtippelés és megyeválasztás a térképen.
import {W,H,MEGYEK} from './megyecsata-terkep.js';
const css=document.createElement('link');css.rel='stylesheet';css.href='megyecsata.css';document.head.append(css);
let irt={azon:null,s:''};
const svg=(t,a={})=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const[k,v]of Object.entries(a))e.setAttribute(k,v);return e};

export function megyecsataNezetek({el,rajzol,fejlec,be,rezeg,idozit,veg,ebren,tevetlen=false}){// tevetlen: a csak telefonos változat (nincs tévé, amire figyelni lehetne)
  // a hátralévő idő csíkja: a tévé másodpercenként pontosít
  function ora(maradt,ossz){const i=el('i'),e=el('div',{className:'mct-ora'},i);let t=maradt,m=performance.now();const kiir=()=>{const k=Math.max(0,t-Math.min(1500,performance.now()-m));i.style.transform=`scaleX(${Math.min(1,k/ossz)})`};idozit(kiir,100);kiir();return{e,igazit:x=>{t=x;m=performance.now()}}}
  const jelveny=c=>{const e=el('div',{className:'mct-csapat',textContent:`${c.jel} ${c.nev}`});e.style.setProperty('--c',c.szin);return tevetlen?null:e};
  return{
    'mc-kerdes'(v){const o=ora(v.maradt,v.ido*1000);let val=v.en;const kesz=el('p',{className:'mct-jel',role:'status'}),gombok=v.valaszok.map((s,i)=>el('button',{className:'mct-v v'+i,onclick(){if(val!==null)return;val=i;rezeg(25);ebren();be('mc-v',{v:i});jelol()}},el('b',{textContent:'ABCD'[i]}),el('span',{textContent:s})));
      const jelol=()=>{gombok.forEach((b,i)=>{b.disabled=val!==null;b.classList.toggle('v',i===val)});kesz.textContent=val!==null?tevetlen?'Megvan! Várjuk a többieket.':'Megvan! Figyeld a tévét.':v.harc==='masok'?'Most nem ti harcoltok, de tippelj te is!':v.harc==='te'?'A ti megyétek a tét!':'Minél gyorsabban, annál jobb!'};
      rajzol([fejlec(),jelveny(v.csapat),o.e,el('h2',{className:'mct-k',textContent:v.kerdes}),el('div',{className:'mct-valaszok'},...gombok),kesz]);jelol();rezeg(40);
      return x=>{if('mc'in x)o.igazit(x.mc)}},
    'mc-tipp'(v){const o=ora(v.maradt,v.ido*1000);if(irt.azon!==v.azon)irt={azon:v.azon,s:''};const jel=el('p',{className:'mct-jel',role:'status',textContent:v.en!==null?`A tipped: ${String(v.en).replace('.',',')} – még átírhatod.`:'Írj be egy számot!'});
      const inp=el('input',{className:'mct-szam',inputMode:'decimal',autocomplete:'off',placeholder:v.egyseg,value:irt.s,enterKeyHint:'send',oninput(){irt.s=inp.value}});
      const kuld=e=>{e.preventDefault();const s=inp.value.replace(/\s/g,'').replace(',','.'),x=Number(s);if(!s||!Number.isFinite(x)){jel.textContent='Csak számot írj be!';return}rezeg(25);be('mc-t',{v:x});inp.blur();jel.textContent='Elküldve!'};
      rajzol([fejlec(),jelveny(v.csapat),o.e,el('h2',{className:'mct-k',textContent:v.kerdes}),el('form',{className:'mct-urlap',onsubmit:kuld},inp,el('button',{className:'fo',textContent:'Küldés'})),jel]);rezeg(40);
      return x=>{if('mc'in x)o.igazit(x.mc)}},
    'mc-terkep'(v){const o=ora(v.maradt,20000);let val=null,elkuldve=false;const terkep=svg('svg',{viewBox:`0 0 ${W} ${H}`,class:'mct-terkep'}),utak=[];
      const ok=el('button',{className:'fo',disabled:true,textContent:'Koppints egy világító megyére!'});
      const gombok=v.lehet.map(i=>el('button',{textContent:MEGYEK[i].nev+(MEGYEK[i].nev==='Budapest'?' ★':''),onclick:()=>jelol(i)}));
      const jelol=i=>{if(elkuldve)return;val=i;rezeg(10);utak.forEach((p,k)=>p.classList.toggle('v',k===i));gombok.forEach((b,k)=>b.classList.toggle('v',v.lehet[k]===i));ok.disabled=false;ok.textContent=`${v.tamad?'Megtámadom':'Ezt kérem'}: ${MEGYEK[i].nev}`};
      ok.onclick=()=>{if(val===null||elkuldve)return;elkuldve=true;ok.disabled=true;ok.textContent='Elküldve!';rezeg(30);ebren();be('mc-m',{v:val})};
      MEGYEK.forEach((m,i)=>{const p=svg('path',{d:m.d,'fill-rule':'evenodd'}),t=v.gazda[i];if(t>=0)p.style.fill=v.szinek[t];if(v.lehet.includes(i)){p.classList.add('lehet');p.onclick=()=>jelol(i)}utak.push(p);terkep.append(p)});
      const bp=MEGYEK.findIndex(m=>m.nev==='Budapest');if(tevetlen&&v.lehet.includes(bp)){const k=svg('circle',{cx:MEGYEK[bp].x,cy:MEGYEK[bp].y,r:44,fill:'transparent'});k.onclick=()=>jelol(bp);terkep.append(k)}
      rajzol([fejlec(),jelveny(v.csapat),o.e,el('h2',{className:'mct-k',textContent:v.cim}),terkep,ok,el('div',{className:'mct-lista'},...gombok)]);rezeg([60,60,60]);
      return x=>{if('mc'in x)o.igazit(x.mc)}}
  };
}
