// „Csillagos este”: az égbolt és a horoszkóp számítása. Nem rajzol és nem nyúl az oldalhoz, így Node-ból is próbálható
// (teszt/csillag-szamol.mjs). A csillagászati alap az Astronomy Engine (vendor/astronomy.browser.min.js, globális „Astronomy”).
import {CSILLAGOK,NEVES,KEPEK} from './csillag-adat.js';
const A=()=>globalThis.Astronomy,RAD=Math.PI/180,mod=(x,n)=>((x%n)+n)%n;

export const VAROSOK=[['Budapest',47.498,19.040],['Miskolc',48.103,20.778],['Debrecen',47.531,21.625],['Szeged',46.253,20.141],['Pécs',46.073,18.232],['Győr',47.687,17.634],['Nyíregyháza',47.956,21.718],['Kecskemét',46.896,19.690],['Székesfehérvár',47.190,18.411],['Szombathely',47.231,16.621],['Szolnok',47.175,20.177],['Eger',47.902,20.377],['Kazincbarcika',48.253,20.646],['Ózd',48.219,20.287],['Sátoraljaújhely',48.396,21.656],['Tiszaújváros',47.923,21.051],['Salgótarján',48.098,19.803],['Veszprém',47.093,17.911],['Zalaegerszeg',46.840,16.844],['Kaposvár',46.359,17.796],['Békéscsaba',46.679,21.091],['Tatabánya',47.586,18.394],['Szekszárd',46.348,18.706],['Sopron',47.682,16.584]];
export const varos=nev=>{const v=VAROSOK.find(v=>v[0]===nev)||VAROSOK[0];return{nev:v[0],szel:v[1],hossz:v[2]}};

// A magyar helyi idő átváltása világidőre (nyári időszámítással együtt, 1995-ig szeptember végi visszaállással): a böngésző időzóna-táblájából.
const forma=new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Budapest',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
const elteres=ms=>{const r=Object.fromEntries(forma.formatToParts(new Date(ms)).map(x=>[x.type,+x.value]));return Date.UTC(r.year,r.month-1,r.day,r.hour,r.minute)-ms};
export function helyiUtc(ev,ho,nap,ora=12,perc=0){const t=Date.UTC(ev,ho-1,nap,ora,perc);let u=t-elteres(t);u=t-elteres(u);return new Date(u)}

// {e,h,n,o,p} dátum ellenőrzése (nem létező nap, jövő, 1900 előtt)
export function datumJo({e,h,n}={},most=Date.now()){if(![e,h,n].every(Number.isInteger)||e<1900||e>2100)return false;const d=new Date(Date.UTC(e,h-1,n));return d.getUTCFullYear()===e&&d.getUTCMonth()===h-1&&d.getUTCDate()===n&&d.getTime()<=most}

export const JEGYEK=['Kos','Bika','Ikrek','Rák','Oroszlán','Szűz','Mérleg','Skorpió','Nyilas','Bak','Vízöntő','Halak'];
export const jegySorszam=fok=>Math.floor(mod(fok,360)/30);
const napHossz=d=>A().SunPosition(d).elon,holdHossz=d=>A().EclipticGeoMoon(d).lon;

// Aszcendens: az ekliptikának a keleti látóhatáron felkelő pontja (fok).
export function aszcendens(d,szel,hossz){const t=A().MakeTime(d),th=mod(A().SiderealTime(t)*15+hossz,360)*RAD,e=A().e_tilt(t).tobl*RAD;
  return mod(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(szel*RAD)*Math.sin(e)))/RAD,360)}

// Melyik valódi csillagkép előtt járt a Nap
function napKep(d,obs){const q=A().Equator(A().Body.Sun,d,obs,false,true),k=A().Constellation(q.ra,q.dec);return KEPEK[k.symbol]||k.name}

// Születési adatok → jegyek. Ha nincs óra, déllel számol; ami aznap változott, mindkét értéket adja, aszcendens pedig nincs.
export function szuletes({e,h,n,o=null,p=0,hely},most=Date.now()){
  const v=varos(hely),obs=new (A().Observer)(v.szel,v.hossz,120),ismert=Number.isInteger(o),d=helyiUtc(e,h,n,ismert?o:12,ismert?p:0);
  const lehet=f=>ismert?[jegySorszam(f(d))]:[...new Set([jegySorszam(f(helyiUtc(e,h,n,0,0))),jegySorszam(f(helyiUtc(e,h,n,23,59)))])];
  const nap=lehet(napHossz),hold=lehet(holdHossz),ev=(most-d.getTime())/(365.2422*864e5);
  return{d,hely:v.nev,ismert,nap,hold,asz:ismert?jegySorszam(aszcendens(d,v.szel,v.hossz)):null,kep:napKep(d,obs),kor:ev,csillag:szuletesiCsillag(ev),datum:{e,h,n,o,p}}}

// Az a névvel ismert csillag, amelynek a ma látott fénye nagyjából a születéskor indult: a ±1 éven belüliek közül a legfényesebb.
export function szuletesiCsillag(ev){const l=NEVES.filter(x=>x[2]);const kozel=l.filter(x=>Math.abs(x[2]-ev)<=1).sort((a,b)=>a[0]-b[0]);
  const x=kozel[0]||[...l].sort((a,b)=>Math.abs(a[2]-ev)-Math.abs(b[2]-ev))[0];return{i:x[0],nev:x[1],feny:x[2]}}

const BOLYGOK=[['Mercury','Merkúr'],['Venus','Vénusz'],['Mars','Mars'],['Jupiter','Jupiter'],['Saturn','Szaturnusz']];
export const HOLDFAZIS=['újhold','növő holdsarló','első negyed','növő Hold','telihold','fogyó Hold','utolsó negyed','fogyó holdsarló'];
// A kiválasztott este ege: minden csillag magassága és iránya (fok; az irány északról kelet felé), bolygók, Hold, Nap.
export function eg({e,h,n,o=21,p=0,hely},eltol=0){
  const v=varos(hely),obs=new (A().Observer)(v.szel,v.hossz,120),d=new Date(+helyiUtc(e,h,n,o,p)+eltol),t=A().MakeTime(d),m=A().Rotation_EQJ_HOR(t,obs).rot;
  // az EQJ→HOR forgatás: x = észak, y = nyugat, z = zenit
  const irany=(ra,dec)=>{const c=Math.cos(dec*RAD),x=c*Math.cos(ra*RAD),y=c*Math.sin(ra*RAD),z=Math.sin(dec*RAD);
    const hx=m[0][0]*x+m[1][0]*y+m[2][0]*z,hy=m[0][1]*x+m[1][1]*y+m[2][1]*z,hz=m[0][2]*x+m[1][2]*y+m[2][2]*z;
    return[Math.asin(Math.max(-1,Math.min(1,hz)))/RAD,mod(Math.atan2(-hy,hx)/RAD,360)]};
  const test=b=>{const q=A().Equator(A().Body[b],t,obs,true,true),k=A().Horizon(t,obs,q.ra,q.dec,'normal');return[k.altitude,k.azimuth]};
  const fazis=A().MoonPhase(t),hold={hely:test('Moon'),fazis,resz:A().Illumination(A().Body.Moon,t).phase_fraction,nev:HOLDFAZIS[mod(Math.round(fazis/45),8)]};
  return{d,varos:v,datum:{e,h,n,o,p},irany,adat:CSILLAGOK,csillagok:CSILLAGOK.map(c=>irany(c[0],c[1])),hold,nap:test('Sun'),
    bolygok:BOLYGOK.map(([b,nev])=>({nev,hely:test(b),feny:A().Illumination(A().Body[b],t).mag}))}}

// Égtérkép: a zenit a közepén, észak fent, KELET BALRA (mert felfelé nézünk). r a látóhatár sugara.
export function terkep([mag,az],cx,cy,r){const s=(90-mag)/90*r;return[cx-s*Math.sin(az*RAD),cy-s*Math.cos(az*RAD)]}
export const EGTAJ=fok=>['északon','északkeleten','keleten','délkeleten','délen','délnyugaton','nyugaton','északnyugaton'][mod(Math.round(fok/45),8)];
