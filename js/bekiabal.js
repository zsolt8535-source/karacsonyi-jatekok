// Bekiabálás: aki épp nem játszik, a telefonjáról üzenhet a tévére. A bal szélen, rövid ideig látszik, a játékot nem állítja meg.
import {BESZOLASOK} from './csaladi.js';import * as H from './hang.js';
export const BEKIABALOK=[['👏','👏 Szép volt!'],['😂','😂 Hahaha!'],['🙈','🙈 Jaj ne!'],['💨','💨 Fúúúj!'],...BESZOLASOK];
const stilus=document.createElement('style');stilus.textContent=`#bekiabal{position:fixed;left:1vmin;bottom:1.2vmin;z-index:60;display:flex;flex-direction:column;gap:.8vmin;pointer-events:none;max-width:22vw}
#bekiabal>div{display:flex;align-items:center;gap:1vmin;background:#fff8eae8;color:#1a2550;border-radius:99px;padding:.6vmin 2vmin .6vmin .6vmin;font-weight:900;font-size:max(13px,2.1vmin);line-height:1.15;box-shadow:0 .4vmin 1.4vmin #0006;animation:bk-be .3s ease-out,bk-ki .5s ease-in 4.5s forwards;align-self:flex-start;overflow-wrap:anywhere}
#bekiabal img{width:5vmin;height:5vmin;border-radius:50%;flex:none}#bekiabal small{display:block;font-size:.7em;opacity:.65}
@keyframes bk-be{from{transform:translateX(-120%)}}@keyframes bk-ki{to{opacity:0;transform:translateX(-30%)}}`;document.head.append(stilus);
const doboz=Object.assign(document.createElement('div'),{id:'bekiabal'});document.body.append(doboz);
let hangIdo=-1e9;const hangok=new Map();
export function bekiabal(j,d,kep){const most=performance.now();if(most-(j.bkIdo||-1e9)<3000)return;
  const kesz=Number.isInteger(d.n)?BEKIABALOK[d.n]:null,szoveg=kesz?kesz[1]:String(d.sz??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,40);if(!szoveg)return;j.bkIdo=most;
  const sor=document.createElement('div'),t=document.createElement('span'),n=document.createElement('small');n.textContent=j.nev;t.append(n,szoveg);
  if(kep)sor.append(Object.assign(document.createElement('img'),{src:kep,alt:''}));sor.append(t);doboz.append(sor);while(doboz.children.length>3)doboz.firstChild.remove();setTimeout(()=>sor.remove(),5100);
  if(kesz?.[2])mondas(BEKIABALOK.indexOf(kesz)-(BEKIABALOK.length-BESZOLASOK.length))}
// a családi mondás hangosan is elhangzik, de legfeljebb 6 másodpercenként, és a bemondó szavába nem vág
export function mondas(i=0,esely=1){const hang=BESZOLASOK[i]?.[2],most=performance.now();if(!hang||most-hangIdo<6000||Math.random()>=esely||H.nemaE()||H.beszel())return;
  hangIdo=most;let a=hangok.get(hang);if(!a)hangok.set(hang,a=new Audio(new URL('../'+hang,import.meta.url)));a.currentTime=0;a.play().catch(()=>{})}
