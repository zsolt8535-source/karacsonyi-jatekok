// „Csillagos este”: az érdekességek. Ami szám vagy hely, azt számoljuk; a csillagok történetei ismert csillagászati tények.
import {eg,EGTAJ,JEGYEK,jegySorszam,helyiUtc,varos,szuletesiCsillag} from './csillag-szamol.js';
import {CSILLAGOK,NEVES,KEPEK} from './csillag-adat.js';
const A=()=>globalThis.Astronomy,NAP=864e5;

// Minden név, amely születésnapi csillag lehet (1–100 éves korig): két érdekesség
export const CSILLAG_TORTENET={
'Szíriusz':['Az éjszakai ég legfényesebb csillaga.','Van egy törpe kísérője: Föld méretű, mégis annyi az anyaga, mint a Napnak.'],
'Procyon':['A neve görögül „a kutya előtti”: a Szíriusz előtt kel fel.','Neki is van egy apró, fehér törpe kísérője.'],
'Altair':['Olyan gyorsan pörög, hogy fél nap alatt sem telik, és körbefordul: ezért lapos.','A Vegával és a Denebbel a Nyári Háromszöget alkotja.'],
'Achird':['Valójában két csillag, amelyek egymás körül keringenek.','A nagyobbik nagyon hasonlít a Napunkra.'],
'Vega':['Nagyjából 12 000 év múlva ő lesz a sarkcsillag.','1850-ben ez volt az első csillag a Nap után, amelyet lefényképeztek.'],
'Mu Herculis':['A Naphoz hasonló, de nála idősebb csillag.','Halvány kísérőcsillagai is vannak.'],
'Gamma Leporis':['A Nyúl csillagképben ül, az Orion lába alatt.','Kettőscsillag: egy sárgás és egy narancsos tagból áll.'],
'Rana':['A neve latinul békát jelent.','Narancsos, a Napnál idősebb csillag az Eridánusz folyóban.'],
'Beta Berenices':['Nagyon hasonlít a Napunkra: onnan a Nap is ilyen halvány pontnak látszana.','Bereniké királyné hajfürtjéről elnevezett csillagképben ragyog.'],
'Pollux':['Narancssárga óriás, az átmérője kb. kilencszerese a Napénak.','Bolygója is van: 2006-ban erősítették meg.'],
'Denebola':['A neve arabul azt jelenti: az oroszlán farka.','A tavaszi ég egyik jelzőcsillaga.'],
'Arcturus':['Narancsos óriás, az átmérője kb. 25-ször akkora, mint a Napé.','1933-ban az ő fényével kapcsolták fel a chicagói világkiállítás lámpáit.'],
'Muphrid':['Az Arcturus szomszédja az égen.','A Napnál nagyobb, sárgás csillag.'],
'Porrima':['Valójában két, szinte egyforma csillag.','169 év alatt kerülik meg egymást.'],
'Deneb Algedi':['A neve azt jelenti: a kecske farka.','A Bak csillagkép legfényesebb csillaga.'],
'Capella':['Egy pontnak látszik, de négy csillag, két párban.','A neve kis kecskét jelent.'],
'Errai':['Néhány ezer év múlva ő lesz a sarkcsillag.','Bolygó kering körülötte.'],
'Talitha':['A Nagy Medve egyik mancsa.','Több csillagból álló rendszer.'],
'Ras Alhague':['A neve azt jelenti: a kígyótartó feje.','A Kígyótartó legfényesebb csillaga.'],
'Castor':['Távcsőben kettőnek látszik, valójában hat csillag együtt.','Polluxszal ők az Ikrek két feje.'],
'Caph':['A Kassziopeia W betűjének egyik vége.','Egész évben látható Magyarországról.'],
'Zosma':['Az Oroszlán hátán ül.','A neve övet jelent.'],
'Mothallah':['A Háromszög csillagkép csúcsa.','A neve is háromszögre utal.'],
'Hamal':['A Kos legfényesebb csillaga, a neve bárányt jelent.','Bolygója is van.'],
'Aldebaran':['A Bika vöröses szeme, átmérője kb. 44-szer akkora, mint a Napé.','A Pioneer–10 űrszonda nagyjából felé tart.'],
'Unukalhai':['A Kígyó nyakán ül, a neve is ezt jelenti.','Narancsos óriáscsillag.'],
'Gemma':['Az Északi Korona ékköve, a neve is drágakövet jelent.','Kettőscsillag, amelynek tagjai időnként eltakarják egymást.'],
'Regulus':['Az Oroszlán szíve, a neve „kis király”.','Olyan gyorsan pörög, hogy lapos, mint egy mandarin.'],
'Merak':['A Göncölszekér egyik hátsó csillaga.','A Dubhe nevű szomszédjával a Sarkcsillagra mutat.'],
'Megrez':['A Göncölszekér leghalványabb csillaga.','Itt kapcsolódik a rúd a szekérhez.'],
'Alioth':['A Nagy Medve legfényesebb csillaga.','A Göncölszekér rúdjában ragyog.'],
'Mizar':['A Göncöl rúdjának középső csillaga.','Mellette az apró Alcor: régen ezzel próbálták ki, ki lát élesen.'],
'Phecda':['A Göncölszekér egyik alsó csillaga.','A neve a medve combjára utal.'],
'Ruchbah':['A Kassziopeia W betűjének egyik pontja.','A neve térdet jelent.']};

// Hogyan lehet megtalálni (ahol van egyszerű fogás)
export const UTMUTATO={'Szíriusz':'Az Orion övének három csillagát kövesd lefelé, balra.','Procyon':'A Szíriusztól balra fölfelé keresd.','Aldebaran':'Az Orion övét kövesd jobbra fölfelé: a vöröses csillag az.',
  'Pollux':'Az Ikrek két fényes csillaga egymás mellett áll; a sárgásabb, fényesebb a Pollux.','Castor':'Az Ikrek két fényes csillaga egymás mellett áll; a fehérebb a Castor.','Arcturus':'A Göncöl rúdjának ívét folytasd: a narancsos, fényes csillag az.',
  'Capella':'Nagyon fényes, sárgás csillag; télen majdnem a fejünk fölött jár.','Vega':'Kékesfehér, nagyon fényes; nyáron szinte a fejünk fölött.','Regulus':'Az Oroszlán fordított kérdőjelének alsó pontja.','Denebola':'Az Oroszlán hátsó vége, a farka hegye.',
  'Caph':'A Kassziopeia W betűjének szélén keresd.','Ruchbah':'A Kassziopeia W betűjében keresd.','Merak':'A Göncölszekér hátsó oldalán, alul.','Mizar':'A Göncöl rúdjának közepén.','Alioth':'A Göncöl rúdjának tövénél.'};

export const slug=n=>n.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z]+/g,'');

const magassag=(i,d,v)=>{const obs=new (A().Observer)(v.szel,v.hossz,120),t=A().MakeTime(d),m=A().Rotation_EQJ_HOR(t,obs).rot,[ra,dec]=CSILLAGOK[i],R=Math.PI/180,c=Math.cos(dec*R),x=c*Math.cos(ra*R),y=c*Math.sin(ra*R),z=Math.sin(dec*R);
  const h=k=>m[0][k]*x+m[1][k]*y+m[2][k]*z;return[Math.asin(Math.max(-1,Math.min(1,h(2))))/R,(Math.atan2(-h(1),h(0))/R+360)%360]};
const HONAP=['januárban','februárban','márciusban','áprilisban','májusban','júniusban','júliusban','augusztusban','szeptemberben','októberben','novemberben','decemberben'];
export const oraSzoveg=d=>d.toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Budapest'});

// Ma este hol látszik a csillag? A legjobb órát keresi 17:00 és 05:00 között (20:00 az első, ha akkor már elég magasan van).
export function maEste(i,most=new Date(),hely='Budapest'){const v=varos(hely),ma={e:most.getFullYear(),h:most.getMonth()+1,n:most.getDate()};
  const orak=[20,21,19,22,18,23,17,24,25,26,27,28,29].map(o=>({o,d:new Date(+helyiUtc(ma.e,ma.h,ma.n,0,0)+o*36e5)})).map(x=>({...x,m:magassag(i,x.d,v)}));
  const jo=orak.find(x=>x.m[0]>=20)||orak.reduce((a,b)=>b.m[0]>a.m[0]?b:a);
  if(jo.m[0]>=10){const o=jo.o%24,mikor=jo.o>=24?`Ma éjjel (${o} órakor)`:o<19?`Ma délután ${o} órakor`:`Ma este ${o} órakor`;
    return{latszik:true,d:jo.d,eg:eg({e:ma.e,h:ma.h,n:ma.n,o:0,p:0,hely},jo.o*36e5),mikor,irany:EGTAJ(jo.m[1]),mag:jo.m[0],
      szoveg:`${jo.o>=24?'Este még nem látszik. ':''}${mikor} ${EGTAJ(jo.m[1])} keresd, kb. ${Math.max(1,Math.round(jo.m[0]/10))} ökölnyire a látóhatár fölött (kinyújtott karral mérve).`}}
  for(let k=1;k<=12;k++){const d=helyiUtc(ma.h+k>12?ma.e+1:ma.e,(ma.h+k-1)%12+1,15,21);const m=magassag(i,d,v);
    if(m[0]>=25)return{latszik:false,d,eg:eg({e:d.getFullYear(),h:d.getMonth()+1,n:15,o:21,hely}),mikor:`${HONAP[d.getMonth()]}, este 9 órakor`,irany:EGTAJ(m[1]),mag:m[0],szoveg:`Ilyenkor este nem látszik. ${HONAP[d.getMonth()].replace(/^./,c=>c.toUpperCase())}, este 9 órakor keresd ${EGTAJ(m[1])}.`}}
  return{latszik:false,d:most,eg:eg({...ma,o:21,hely}),mikor:'ma este',irany:'',mag:0,szoveg:'Innen ritkán látszik jól.'}}

// Adatok a születésnapi csillagról
export function csillagAdat(cs,kor,most=new Date()){const[ra,dec,feny,bv]=CSILLAGOK[cs.i],k=A().Constellation(ra/15,dec);
  const fok=Math.round(4600*(1/(.92*bv+1.7)+1/(.92*bv+.62))/100)*100,szinNev=bv<0?'kékesfehér':bv<.3?'fehér':bv<.6?'sárgásfehér':bv<.9?'sárga':bv<1.3?'narancssárga':'vöröses';
  let kov=null;for(let e=kor+.25;e<kor+30&&!kov;e+=.25){const x=szuletesiCsillag(e);if(x.i!==cs.i&&x.feny>cs.feny)kov={nev:x.nev,kor:Math.round(e)}}
  return{kep:KEPEK[k.symbol]||k.name,fok,szinNev,indult:Math.round(most.getFullYear()+most.getMonth()/12-cs.feny),legfenyesebb:cs.i<20,kov,tortenet:CSILLAG_TORTENET[cs.nev]||[],ut:UTMUTATO[cs.nev]||''}}

// --- amióta megszületett
const HET=['vasárnap','hétfőn','kedden','szerdán','csütörtökön','pénteken','szombaton'];
const KINAI=['Patkány','Bivaly','Tigris','Nyúl','Sárkány','Kígyó','Ló','Kecske','Majom','Kakas','Kutya','Disznó'];
// Kínai újév: a téli napfordulót tartalmazó (11.) holdhónap utáni második újhold, kínai idő (UTC+8) szerint
export function kinaiUjev(ev){const kina=d=>new Date(+d+8*36e5),napja=d=>Math.floor((+d+8*36e5)/NAP),fordulo=A().Seasons(ev-1).dec_solstice.date,ujhold=d=>A().SearchMoonPhase(0,d,35).date;
  let h=ujhold(new Date(+fordulo-31*NAP));for(let k=ujhold(new Date(+h+NAP));napja(k)<=napja(fordulo);k=ujhold(new Date(+h+NAP)))h=k;
  for(let i=0;i<2;i++)h=ujhold(new Date(+h+NAP));const k=kina(h);return{h:k.getUTCMonth()+1,n:k.getUTCDate()}}
export function kinaiJegy({e,h,n}){const u=kinaiUjev(e),ev=h<u.h||h===u.h&&n<u.n?e-1:e;return KINAI[((ev-4)%12+12)%12]}
const szam=x=>Math.round(x).toLocaleString('hu-HU');
// „1993-ban”, „1990-ben”
export const evben=y=>{const d=y%10,t=y%100;return y+'-'+((d?[1,2,4,5,7,9].includes(d):[10,40,50,70,90].includes(t)||!t&&!(y%1000))?'ben':'ban')};
export function amiota(sz,most=new Date()){const{e,h,n}=sz.datum,napok=Math.round((Date.UTC(most.getFullYear(),most.getMonth(),most.getDate())-Date.UTC(e,h-1,n))/NAP),ev=napok/365.2422;
  const kerek=Math.floor(napok/1000+1)*1000,mikor=new Date(Date.UTC(e,h-1,n)+kerek*NAP),f=A().MoonPhase(sz.d);
  const hn=new Date(Date.UTC(e,h-1,n)).getUTCDay();return{napja:HET[hn],nap:['vasárnap','hétfő','kedd','szerda','csütörtök','péntek','szombat'][hn],napok,kerek,kerekDatum:{e:mikor.getUTCFullYear(),h:mikor.getUTCMonth()+1,n:mikor.getUTCDate()},
    holdfazis:f,holdResz:A().Illumination(A().Body.Moon,A().MakeTime(sz.d)).phase_fraction,holdtolte:Math.floor(napok/29.5306),
    milliard:(ev*.94).toLocaleString('hu-HU',{maximumFractionDigits:1}),mars:(ev/1.8808).toLocaleString('hu-HU',{maximumFractionDigits:1}),jupiter:(ev/11.862).toLocaleString('hu-HU',{maximumFractionDigits:1}),
    szaturnusz:(ev/29.457).toLocaleString('hu-HU',{maximumFractionDigits:1}),sziv:(napok*1440*70/1e9).toLocaleString('hu-HU',{maximumFractionDigits:1}),szam}}

// Melyik jegyben jártak a bolygók a születéskor (játék)
const ELEM=['tűz','föld','levegő','víz'];
const BOLYGO=[['Mercury','Merkúr','így gondolkodik',{'tűz':'gyorsan és bátran','föld':'alaposan és gyakorlatiasan','levegő':'könnyedén, ötletesen','víz':'a megérzéseire figyelve'}],
  ['Venus','Vénusz','így szeret',{'tűz':'lángolva, nagy gesztusokkal','föld':'hűségesen, tettekkel','levegő':'játékosan, sok beszélgetéssel','víz':'gyengéden, mélyen'}],
  ['Mars','Mars','így vág bele',{'tűz':'azonnal, lendülettel','föld':'kitartóan, lépésről lépésre','levegő':'tervvel és jó ötlettel','víz':'szívből, a maga ritmusában'}]];
export const bolygoJegyek=d=>BOLYGO.map(([b,nev,mit,hogy])=>{const i=jegySorszam(A().Ecliptic(A().GeoVector(A().Body[b],d,true)).elon);return{nev,mit,jegy:i,jegyNev:JEGYEK[i],hogy:hogy[ELEM[i%4]]}});

// --- az az este
// Napnyugta és holdkelte aznap (a helyi délhez képest keresve)
export function kelesek(este){const v=varos(este.hely),obs=new (A().Observer)(v.szel,v.hossz,120),del=helyiUtc(este.e,este.h,este.n,12),ker=(b,ir)=>A().SearchRiseSet(A().Body[b],obs,ir,del,1)?.date;
  return{nyugta:ker('Sun',-1),holdkelte:ker('Moon',+1)}}

// Az azon az estén látott fények: melyik mikor indult
export function regiFenyek(g,este){return NEVES.filter(([i,,f])=>f&&g.csillagok[i][0]>10&&CSILLAGOK[i][2]<1.8).sort((a,b)=>a[2]-b[2]).map(([i,nev,f])=>{const ev=Math.round(este.e-f);
  return{nev,mikor:f>1000?'több mint ezer éve':f>100?`kb. ${Math.round(f/10)*10} évvel előtte`:evben(ev),f}})}

// Szabad szemmel vagy kis távcsővel is látványos dolgok (rektaszcenzió, deklináció fokban)
const KINCSEK=[[10.68,41.27,'Androméda-galaxis','egy másik galaxis: a fénye 2,5 millió éve indult'],[56.75,24.12,'Fiastyúk','fiatal csillagok halmaza, kb. 440 fényévre'],[83.82,-5.39,'Orion-köd','csillagbölcső, kb. 1300 fényévre'],
  [250.42,36.46,'Herkules-gömbhalmaz','több százezer csillag, kb. 22 ezer fényévre'],[130.1,19.67,'Méhkas-halmaz','kb. 600 fényévre lévő csillagraj'],[34.75,57.14,'Perzeusz-ikerhalmaz','két csillaghalmaz egymás mellett, kb. 7500 fényévre']];
export const kincsek=g=>KINCSEK.map(([ra,dec,nev,mi])=>({nev,mi,hely:g.irany(ra,dec),ra,dec})).filter(k=>k.hely[0]>15);
const RAJOK=[[1,3,'Quadrantidák'],[4,22,'Lyridák'],[5,6,'Eta Aquaridák'],[8,12,'Perseidák'],[10,21,'Orionidák'],[11,17,'Leonidák'],[12,14,'Geminidák']];
export const hullocsillag=({e,h,n})=>{const r=RAJOK.find(([rh,rn])=>Math.abs((Date.UTC(e,h-1,n)-Date.UTC(e,rh-1,rn))/NAP)<=4);
  return r?`Azon a héten tetőzött a ${r[2]} meteorraj: hullócsillagokat is láthattatok.`:''};
