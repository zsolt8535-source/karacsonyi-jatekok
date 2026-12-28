// A tévé nélküli (csak telefonos) oldalak közös eszközei: elemkészítés, képernyőcsere, időzítők, rezgés, ébren tartás.
export const el=(t,o={},...gy)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(o))k==='stilus'?e.style.cssText=v:k in e&&k!=='style'?e[k]=v:e.setAttribute(k,v);e.append(...gy.filter(x=>x!=null&&x!==false));return e};
export const keveres=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
export const rezeg=m=>{try{navigator.userActivation?.hasBeenActive!==false&&navigator.vibrate?.(m)}catch{}};
// ébren tartás: biztonságos oldalon a hivatalos út, a laptopos (http) változatban a néma videó
let zar;export async function ebren(){if(document.hidden)return;const vid=document.getElementById('ebren');if('wakeLock'in navigator){try{if(!zar||zar.released)zar=await navigator.wakeLock.request('screen');return}catch{}}try{if(vid?.paused)await vid.play()}catch{}}
addEventListener('pointerup',ebren);document.addEventListener('visibilitychange',ebren);
for(const e of ['gesturestart','contextmenu','dblclick'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});

// kilep: a gazda maga lép ki, ilyenkor a mentett játéka törlődik, és a böngésző sem kérdez rá még egyszer
export let kilep=false;let felejt=null;
export const ujra=()=>{kilep=true;felejt?.();history.replaceState(null,'',location.pathname+location.search);location.reload()};

// A gazda telefon mentése: ha a lap újratöltődik (az iPhone háttérből visszatérve magától is megteszi), ugyanazzal a kóddal folytatja.
// Fél óra tétlenség után elavul, hogy aki később nyitja meg, ne egy régi játékba essen.
const LEJAR=30*60e3;
export function mentes(jatek,kodKulcs){
  const NEV='mentes:'+jatek,TARAK=['sessionStorage','localStorage'];let leall=false;
  const olvas=t=>{try{const m=JSON.parse(window[t].getItem(NEV));return m?.v===1&&Date.now()-m.mikor<LEJAR?m:null}catch{return null}};
  const torol=()=>{for(const t of TARAK)try{window[t].removeItem(NEV)}catch{}};
  return{torol,
    ment(a){if(leall)return;felejt=()=>{leall=true;torol()};const s=JSON.stringify({...a,v:1,mikor:Date.now()});for(const t of TARAK)try{window[t].setItem(NEV,s)}catch{}},
    // itt: ugyanez a lap töltődött újra; regi: a lapot bezárták, és újra megnyitották. Más kódú link: az egy másik játék.
    keres(){const h=location.hash.slice(1).toUpperCase(),jo=m=>m&&(!h||h===m.kod)?m:null;return{itt:jo(olvas('sessionStorage')),regi:jo(olvas('localStorage'))}},
    // folytatás előtt: a halo.js innen veszi a kódot, a címből pedig kikerül a saját link
    elokeszit(m){try{sessionStorage.setItem(kodKulcs,m.kod)}catch{}history.replaceState(null,'',location.pathname+location.search)}}}
// a telefonos játékok kezdő- és záróképernyőjéről vissza a játékválasztóba
export const fomenu=()=>el('a',{className:'fomenu',href:'index.html',textContent:'← Vissza a főmenübe'});
export const felbehagyott=(folytat,uj)=>[el('h1',{textContent:'Van egy félbehagyott játékod'}),el('button',{className:'fo',textContent:'Folytatom',onclick:folytat}),el('button',{className:'alacsony',textContent:'Új játékot kezdek',onclick:uj}),fomenu()];
// újratöltés után tíz másodpercig látszik, és ez a kiút is a mentett játékból
export function folytatasJelzo(){const d=el('div',{className:'folytatas',role:'status'},el('b',{textContent:'Folytatom a játékot, a pontok megvannak.'}),
  el('button',{textContent:'Inkább újat kezdek',onclick(){if(confirm('Ha újat kezdesz, ez a játék és a pontok elvesznek. Biztos?'))ujra()}}));document.body.append(d);setTimeout(()=>d.remove(),10000)}
// ennyit vár a gazda telefon újratöltés után a többiek visszacsatlakozására, mielőtt megy tovább az óra
export const TARTAS=20000;
// ha nem jön létre a kapcsolat, ne maradjon a telefon gomb nélkül
export const varakozas=(f,ms=10000)=>{const t=setTimeout(f,ms);return()=>clearTimeout(t)};
export const hibaLap=(cim,szoveg)=>[el('h1',{textContent:cim}),el('p',{textContent:szoveg}),el('button',{className:'fo',textContent:'Újrapróbálom',onclick:()=>location.reload()}),el('button',{className:'alacsony',textContent:'Vissza az elejére',onclick:ujra})];
export const NINCSJATEK=['Nem találom ezt a játékot','Nézd meg, jó-e a kód, és nyitva van-e a játék az indító telefonján.'],NINCSNET=['Nem sikerült elindítani','Van internet ezen a telefonon? Kapcsold be, és próbáld újra.'];

// Egy képernyő a megadott elemben; képernyőcserekor a régi időzítői és figyelői leállnak
export function kepernyo(lap){
  let takar=[];
  const veg=f=>takar.push(f),idozit=(f,ms)=>{const i=setInterval(f,ms);veg(()=>clearInterval(i))};
  const rajzol=(gy,fix=false)=>{takar.splice(0).forEach(f=>f());lap.className=fix?'fix':'';lap.replaceChildren(...gy.filter(Boolean));lap.scrollTop=0};
  // Irányítás közben a telefon ne görgessen és ne nagyítson
  for(const e of ['touchstart','touchmove','touchend'])lap.addEventListener(e,x=>{if(lap.classList.contains('fix')&&x.cancelable&&!x.target.closest?.('button,input,form'))x.preventDefault()},{passive:false});
  return{rajzol,veg,idozit,lap}}

// Szünet a telefonos játékokban: bárki megállíthatja, és bárki folytathatja. Addig áll az óra, és a kérdés sem látszik, hogy közben ne lehessen rajta gondolkodni.
const szunJel=()=>el('i',{className:'szunjel','aria-hidden':'true'});
export const szunetGomb=f=>el('button',{type:'button',className:'alacsony szunetg',onclick(){rezeg(20);f()}},szunJel(),'Szünet');
// keskeny fejlécbe: két kis gomb, jel és alatta egy szó
export const kisGombok=(kilep,szunet)=>[el('button',{type:'button',className:'jgomb jkilep',onclick:kilep},el('b',{textContent:'←','aria-hidden':'true'}),el('small',{textContent:'Kilépek'})),
  el('button',{type:'button',className:'jgomb jszunet',onclick(){rezeg(20);szunet()}},szunJel(),el('small',{textContent:'Szünet'}))];
let szunE=null;
// o: null = vége a szünetnek; {ki, en, egyedul, folytat, kilepo}
export function szunetLap(o){if(!szunE){if(!o)return;szunE=el('section',{id:'szunlap',hidden:true});document.body.append(szunE)}
  szunE.hidden=!o;if(!o){szunE.replaceChildren();return}
  szunE.replaceChildren(el('h1',{textContent:'Szünet'}),el('p',{textContent:o.egyedul?'Áll a játék, onnan folytatod, ahol abbahagytad.':`${o.ki===o.en?'Megállítottad':o.ki+' megállította'} a játékot.`}),
    el('button',{type:'button',className:'fo',textContent:o.egyedul?'Folytatom':'Folytatjuk',onclick(){ebren();rezeg(20);o.folytat()}}),...(o.egyedul?[]:[el('p',{className:'kicsiszoveg',textContent:'Bárki elindíthatja újra.'})]),o.kilepo)}
