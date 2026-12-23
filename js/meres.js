// Névtelen látogatásszámlálás (GoatCounter): süti és beírt adat nélkül. Csak annyi megy el, hogy a tévés vagy a telefonos
// oldalt megnyitották, és melyik játék indult el. Beírt név és belépőkód soha nem kerül bele. Üres kóddal ki van kapcsolva.
const KOD='';
// Saját gépről, helyi hálózatról és automata próbából nem mérünk
const helyiGep=location.protocol==='file:'||/^(localhost$|127\.|\[::1\]$|0\.0\.0\.0$|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)||/\.(local|localhost|test)$/.test(location.hostname);
export const MERUNK=!!KOD&&!helyiGep&&!navigator.webdriver;
function kuld(ut,esemeny){if(!MERUNK)return;const k=new Image();k.referrerPolicy='no-referrer';
  k.src=`https://${KOD}.goatcounter.com/count?p=${encodeURIComponent(ut)}${esemeny?'&e=true':''}&rnd=${Math.random().toString(36).slice(2)}`}
export const meresMegnyitas=ut=>kuld(ut,false);
export const meresJatek=azon=>kuld('játék indult: '+azon,true);
