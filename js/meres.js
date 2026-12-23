// Névtelen látogatásszámlálás (GoatCounter): süti és beírt adat nélkül. Csak annyi megy el, hogy a tévés vagy a telefonos
// oldalt megnyitották, és melyik játék indult el. Beírt név és belépőkód soha nem kerül bele. Üres kóddal ki van kapcsolva.
const KOD='karacsonyikupa';
// Saját gépről, helyi hálózatról és automata próbából nem mérünk
const helyiGep=location.protocol==='file:'||/^(localhost$|127\.|\[::1\]$|0\.0\.0\.0$|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)||/\.(local|localhost|test)$/.test(location.hostname);
export const MERUNK=!!KOD&&!helyiGep&&!navigator.webdriver;
function kuld(ut,esemeny){if(!MERUNK)return;const k=new Image();k.referrerPolicy='no-referrer';
  k.src=`https://${KOD}.goatcounter.com/count?p=${encodeURIComponent(ut)}${esemeny?'&e=true':''}&rnd=${Math.random().toString(36).slice(2)}`}
// Az öt plusz mérés: játékosszám, játékidő (sávban), végigjátszották-e, mennyit játszottak egy alkalommal, stúdió-link.
let akt=null,osszes=0;
const sav=mp=>mp<60?'1 percnél rövidebb':mp<180?'1–3 perc':mp<300?'3–5 perc':mp<600?'5–10 perc':'10 percnél hosszabb';
const HATAROK=[[900,'15 perc'],[1800,'30 perc'],[3600,'1 óra'],[7200,'2 óra']];
const NINCS_VEGE=['kiaz','hobuli']; // ezeknek nincs eredménytáblája, ezért nincs „végigjátszva”
function lezar(vegig){if(!akt)return;const{azon,ota}=akt;akt=null;const mp=(Date.now()-ota)/1000,elotte=osszes;osszes+=mp;
  meresEsemeny(`játékidő: ${azon}, ${sav(mp)}`);
  if(!NINCS_VEGE.includes(azon))meresEsemeny(`${vegig?'végigjátszva':'félbehagyva'}: ${azon}`);
  for(const[h,n]of HATAROK)if(elotte<h&&osszes>=h)meresEsemeny(`egy alkalommal játszottak: ${n}`)}
const meresEsemeny=nev=>kuld(nev,true);
export function meresJatek(azon,jatekosok){lezar(false);akt={azon,ota:Date.now()};meresEsemeny('játék indult: '+azon);meresEsemeny('játékosok száma: '+jatekosok)}
// a minigolf pályák közötti táblája még nem a játék vége
export function meresEredmeny(gombok){if(!gombok.some(g=>/pálya/i.test(g.f)))lezar(true)}
export function meresMegnyitas(ut){kuld(ut,false);if(!MERUNK||ut!=='/')return;
  document.getElementById('honlap')?.addEventListener('click',()=>meresEsemeny('stúdió-link: kattintás'));
  // kilépés a menübe: a futó játék eltűnt
  setInterval(()=>{if(akt&&window.__kupa&&window.__kupa.jatek?.g.azon!==akt.azon)lezar(false)},1000)}
