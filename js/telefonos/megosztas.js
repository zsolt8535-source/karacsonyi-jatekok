// „Eredmény megosztása”: álló kép a győztessel, egy koppintással kitehető a napba. A nevek csak akkor mennek bárhová, ha a játékos maga megosztja.
import {el} from './alap.js';
const LINK='https://is.gd/karacsonyi_kupa',BETU="'Avenir Next',Roboto,'Segoe UI',system-ui,sans-serif";
function sorokra(g,sz,max){const l=[''];for(const s of String(sz).split(' ')){const t=l.at(-1)?l.at(-1)+' '+s:s;if(g.measureText(t).width>max&&l.at(-1))l.push(s);else l[l.length-1]=t}return l}
export function kep({jatek,cim,sorok=[]}){const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d');
  const h=g.createLinearGradient(0,0,0,1920);h.addColorStop(0,'#0a1650');h.addColorStop(.55,'#24408f');h.addColorStop(1,'#0d1b45');g.fillStyle=h;g.fillRect(0,0,1080,1920);
  let m=7;const v=()=>(m=(m*1664525+1013904223)%4294967296)/4294967296;g.fillStyle='#fff';for(let i=0;i<240;i++){g.globalAlpha=.2+v()*.7;g.beginPath();g.arc(v()*1080,v()*1920,1+v()*v()*7,0,7);g.fill()}g.globalAlpha=1;
  g.textAlign='center';g.textBaseline='middle';
  const ir=(sz,y,meret,szin,arny)=>{let p=meret;do{g.font=`900 ${p}px ${BETU}`;p-=4}while(g.measureText(sz).width>980&&p>30);if(arny){g.fillStyle=arny;g.fillText(sz,540,y+8)}g.fillStyle=szin;g.fillText(sz,540,y)};
  ir('Karácsonyi',170,120,'#fff','#d8344a');ir('Családi Kupa',300,120,'#fff','#d8344a');ir(jatek,440,62,'#ffc83d');
  g.font=`200px ${BETU}`;g.fillText('🏆',540,640);
  g.font=`900 92px ${BETU}`;let y=850;for(const s of sorokra(g,cim,960).slice(0,2)){ir(s,y,92,'#fff','#000a');y+=110}
  const l=sorok.slice(0,8),lep=Math.min(104,Math.floor(560/Math.max(1,l.length)));y+=10;
  l.forEach(([nev,ertek],i)=>{g.fillStyle=i?'#fff8ea':'#ffc83d';g.beginPath();g.roundRect?g.roundRect(110,y,860,lep-14,40):g.rect(110,y,860,lep-14);g.fill();g.fillStyle='#1a2550';g.font=`900 ${Math.min(52,lep-40)}px ${BETU}`;
    g.textAlign='left';g.fillText(String(nev),160,y+(lep-14)/2,500);g.textAlign='right';g.fillText(String(ertek),920,y+(lep-14)/2,250);g.textAlign='center';y+=lep});
  ir('Próbáld ki te is!',1745,84,'#fff','#d8344a');ir(LINK.replace('https://',''),1845,58,'#ffc83d');return c}
// o.vaszon: saját rajz a kész eredménykép helyett; o.felirat, o.szoveg, o.alt, o.fajlnev: a hozzá tartozó szövegek
export function megosztoGomb(o){const szoveg=o.szoveg||`${o.jatek}: ${o.cim}. Próbáld ki te is! ${LINK}`;let fajl=null,cimke='';
  // a képet előre elkészítjük: az iPhone csak közvetlenül a koppintásra enged megosztani
  try{(o.vaszon?o.vaszon():kep(o)).toBlob(b=>{if(!b)return;fajl=new File([b],o.fajlnev||'kupa-eredmeny.jpg',{type:'image/jpeg'});cimke=URL.createObjectURL(b)},'image/jpeg',.9)}catch{}
  const mutat=()=>{const f=el('div',{role:'dialog'},el('img',{src:cimke,alt:o.alt||'Eredmény'}),el('p',{textContent:'Tartsd rajta az ujjad a képen, és mentsd el.'}),el('button',{textContent:'Bezárom',onclick:()=>f.remove()}));
    f.style.cssText='position:fixed;inset:0;z-index:99;background:#060c26f2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;color:#fff;text-align:center';
    f.firstChild.style.cssText='max-height:70%;max-width:100%;border-radius:14px';f.lastChild.style.cssText='min-height:48px;padding:10px 28px;border-radius:14px;background:#d8344a;color:#fff;font-weight:900;font-size:17px';document.body.append(f)};
  const b=el('button',{type:'button',className:'megoszt',textContent:o.felirat||'📣 Eredmény megosztása',onclick(){
    if(fajl&&navigator.canShare?.({files:[fajl]}))navigator.share({files:[fajl],text:szoveg}).catch(e=>{if(e.name!=='AbortError')mutat()});
    else if(cimke)mutat();else navigator.share?.({text:szoveg}).catch(()=>{})}});
  b.style.cssText='width:100%;min-height:52px;flex:none;border-radius:14px;background:#1f9d5c;color:#fff;font-weight:900;font-size:18px';return b}
