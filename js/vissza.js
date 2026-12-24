// Lassított visszajátszás: a nagy pillanat (gól, ledőlő torony, hóemberré válás) még egyszer, kis ablakban. A játék közben megy tovább.
import {mondas} from './bekiabal.js';
// 2026-12-24: valaki kérésére kikapcsolva (a kis ablak eltakarta a játék folytatását). Visszakapcsolás: ['leghoki','torony','hogolyo'].
export const VISSZAJATSZOK=[];
const UTEM=66,DB=30,LASSU=2.5;// kb. 2 másodperc a múltból, 5 másodperc alatt lejátszva
let kockak=[],utolso=0,idok=[],doboz=null,sorszam=0;
const stilus=document.createElement('style');stilus.textContent=`#vissza{position:fixed;z-index:55;pointer-events:none;border:.5vmin solid #ffc83d;border-radius:1.6vmin;overflow:hidden;background:#0d1b45;box-shadow:0 1vmin 3vmin #000a;animation:vi-be .25s ease-out}
#vissza.nagy{left:50%;bottom:7vmin;width:42vw;transform:translateX(-50%)}#vissza.kicsi{right:1vmin;top:15vmin;width:21vw}
#vissza canvas{display:block;width:100%}#vissza b{position:absolute;left:1vmin;top:1vmin;background:#d8344ae8;color:#fff;border-radius:99px;padding:.4vmin 1.4vmin;font-size:max(11px,1.8vmin);font-weight:900}
@keyframes vi-be{from{opacity:0}}`;document.head.append(stilus);
// a kirajzolás után azonnal kell hívni, különben a vászon tartalma már nincs meg
export function rogzit(vaszon){const most=performance.now();if(most-utolso<UTEM)return;utolso=most;
  const c=kockak.length>=DB?kockak.shift():document.createElement('canvas'),sz=480,m=Math.round(sz*vaszon.height/vaszon.width)||270;if(c.width!==sz||c.height!==m){c.width=sz;c.height=m}c.getContext('2d').drawImage(vaszon,0,0,sz,m);kockak.push(c)}
export function visszaTorol(){sorszam++;idok.forEach(clearTimeout);idok=[];doboz?.remove();doboz=null;kockak=[]}
export function visszajatszas({varas=600,nagy=false}={}){
  if(!VISSZAJATSZOK.length||doboz||idok.length)return;// kikapcsolva, vagy már megy egy
  const n=sorszam;idok.push(setTimeout(()=>{const k=kockak.slice();kockak=[];if(k.length<8){idok=[];return}
    const v=document.createElement('canvas');v.width=k[0].width;v.height=k[0].height;const g=v.getContext('2d');g.drawImage(k[0],0,0);
    doboz=document.createElement('div');doboz.id='vissza';doboz.className=nagy?'nagy':'kicsi';doboz.append(v,Object.assign(document.createElement('b'),{textContent:'⏪ Visszajátszás'}));document.body.append(doboz);
    mondas(0,.6);
    let i=0;const lep=()=>{if(n!==sorszam)return;if(i<k.length){g.drawImage(k[i++],0,0);idok.push(setTimeout(lep,UTEM*LASSU))}else idok.push(setTimeout(()=>{doboz?.remove();doboz=null;idok=[]},700))};lep()},varas))}
