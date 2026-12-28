// Filmfelismerő: egy filmszereplő mondatonként meséli el a történetét, hat hasonló film címéből kell kitalálni, melyik film az. Aki először eltalálja, azé a pont.
// Egyedül vagy többen (az egyik telefon indítja és vezeti, ő is játszik). A menete a Zenefelismerőé, zene nélkül.
import {gazdaHalo,telefonHalo} from '../halo.js';import {arckep,SZINEK,FAJNEVEK} from '../allatok.js';import {qrVaszon} from '../qr.js';
import {FILMEK} from './film-filmek.js';import {mondd,elhallgat,elore,hangnev,megallit,folytat} from './mesel.js';import {hang} from './megyecsata-hang.js';import {megosztoGomb} from './megosztas.js';
import {el,keveres,rezeg,ebren,kepernyo,ujra,varakozas,hibaLap,NINCSJATEK,NINCSNET,fomenu,szunetLap,szunetGomb} from './alap.js';

const MAX=8,MENTES='film-mentes',VOLT='film-volt',FAJTA='film-fajta',KOR=10,IDO={tolt:2500,film:30000,felfed:7000},MONDAT=[0,11000,22000],CIMEK=6;// mikor jön a három mondat; a legkönnyebb csak az utolsó 8 másodpercre
const FAJTAK=[['x','🎲 Vegyes'],['m','🦁 Mesefilm'],['k','💥 Kaland, akció'],['v','😂 Vígjáték, szerelem']];
const lap=document.getElementById('lap'),vonal=document.getElementById('vonal'),{rajzol,idozit}=kepernyo(lap);
const tarol=t=>({ad(k){try{return t().getItem(k)}catch{return null}},be(k,v){try{t().setItem(k,v)}catch{}},ki(k){try{t().removeItem(k)}catch{}}}),tar=tarol(()=>localStorage),ules=tarol(()=>sessionStorage);
let tok=tar.ad('szotok');if(!tok){tok=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('');tar.be('szotok',tok)}
const jelez=s=>{vonal.hidden=!s;vonal.textContent=s||''};

// ═══ ami a képernyőn látszik ═══
let en=null,nez=null,frissito=null,kuld=()=>{},vegeVolt=false,szolhat=true;
const film_=s=>`film-hang/${hangnev(s)}.mp3`;let mondott='';// melyik mondatnál tart a mesélő
const arc=j=>{try{return el('img',{src:arckep(j.faj,j.szin),alt:'',style:`background:${j.szin}`})}catch{return el('i',{className:'mcs-potty',style:`background:${j.szin}`})}};
function hangGomb(){const g=el('button',{type:'button',className:'mcs-nemit'}),kiir=()=>{g.textContent=szolhat?'🔊':'🔇';g.ariaLabel=szolhat?'Szólnak a hangok. Koppints a némításhoz!':'A hangok ki vannak kapcsolva. Koppints a bekapcsoláshoz!'};
  g.onclick=()=>{hangotValt();kiir()};kiir();return g}
const hangotValt=()=>{szolhat=!szolhat;if(!szolhat)elhallgat()};
const fejlec=()=>el('div',{className:'mcs-fej',style:en?`--c:${en.szin}`:''},en&&arc(en),el('b',{},el('span',{textContent:en?.nev||''})),en&&el('span',{className:'mcs-pont',textContent:`${en.pont} pont`}),hangGomb());
const lapos=(...gy)=>rajzol([fejlec(),...gy]);
function idosav(maradt,ossz){const i=el('i'),e=el('div',{className:'mct-ora'},i);let t=maradt,m=performance.now();
  const kiir=()=>{i.style.transform=`scaleX(${Math.max(0,Math.min(1,(t-Math.min(1500,performance.now()-m))/ossz))})`};queueMicrotask(()=>idozit(kiir,100));kiir();return{e,igazit:x=>{t=x;m=performance.now()}}}
const szunetKer=v=>kuld({t:'i',a:'szunet',v});let szun=false;
const kilepo=(gazdaE,solo)=>el('button',{className:'alacsony mcs-kilep',textContent:'← Kilépek',onclick(){if(!confirm(gazdaE&&!solo?'Ha kilépsz, mindenkinek vége a játéknak. Kilépsz?':'Biztosan kilépsz a játékból?'))return;kuld({t:'i',a:'kilep'});if(!gazdaE){ules.ki('film-bent');ujra()}}});
const allasLista=(sorok,enK)=>el('ol',{className:'mcs-allas'},...sorok.map((s,i)=>el('li',{className:s.k===enK?'v':'',style:`--c:${s.szin}`},el('i',{textContent:`${s.hely??i+1}.`}),el('b',{textContent:s.nev}),s.plusz!==undefined&&el('small',{textContent:s.plusz?`+${s.plusz}`:'–'}),el('span',{textContent:`${s.pont} pont`}))));
const mindenki=()=>el('p',{className:'zn-mind',textContent:'👆 Mindenki tippel a saját telefonján!\nAki először eltalálja, azé a pont.'});

function mutat(m){
  if(vegeVolt)return;
  if(m.t==='te'){en=m;return}
  if(m.t==='x'){frissito?.(m);return}
  if(m.t==='szun'){szun=!!m.ki;szun?megallit():folytat();szunetLap(m.ki&&{ki:m.ki,en:en?.nev,egyedul:nez?.solo,folytat:()=>szunetKer(0),kilepo:kilepo(nez?.host,nez?.solo)});return}
  if(m.t==='tele'){vegeVolt=true;jelez('');rajzol(hibaLap('Már nyolcan játszanak','Ebbe a játékba most nem fér be több ember.'));return}
  if(m.t==='bezar'){vegeVolt=true;szunetLap(null);jelez('');ules.ki('film-bent');rajzol([el('h1',{textContent:'Vége a játéknak'}),el('p',{textContent:'Az indító telefonon befejezték a játékot.'}),el('button',{className:'fo',textContent:'Rendben',onclick:ujra})]);return}
  if(m.t!=='v')return;const uj=nez?.v+'|'+nez?.azon!==m.v+'|'+m.azon;nez=m;frissito=null;if(m.v!=='film')elhallgat();
  if(m.v==='varo')return varoLap(m);
  const sav=m.ido&&idosav(m.maradt,m.ido);if(sav)frissito=x=>{if('mc'in x)sav.igazit(x.mc);if('db'in x)tippeltek?.(x.db)};let tippeltek=null;
  // játék közben a kilépés minden képernyőn ugyanott van: bal felül
  const sorszam=el('div',{className:'zn-felso'},kilepo(m.host,m.solo),szunetGomb(()=>szunetKer(1)),el('p',{className:'zn-sorszam',textContent:`${m.sor}. film a ${m.ossz}-ből`}));
  if(m.v==='tolt')lapos(sorszam,el('p',{className:'fm-jel',textContent:'🎬','aria-hidden':'true'}),el('h1',{textContent:'Figyelj, jön a film!'}),!m.solo&&mindenki());
  else if(m.v==='film'){
    const tippelt=m.en!==null,gombok=m.valaszok.map((v,i)=>el('button',{type:'button',className:'mct-v zn-v'+(m.en===i?' fm-rossz':''),disabled:tippelt,onclick(){if(nez!==m||m.en!==null)return;m.en=i;rezeg(20);ebren();gombok.forEach((g,x)=>{g.disabled=true;g.classList.toggle('v',x===i)});kuld({t:'i',a:'v',v:i,z:m.azon})}},el('b',{textContent:'ABCDEF'[i]}),el('span',{},el('b',{textContent:v})))),
      allapot=el('p',{className:'mct-jel',role:'status'}),mondatok=m.s.map(s=>el('p',{textContent:s})),kezdet=performance.now()-(m.ido-m.maradt);let db=m.db;
    const kiir=()=>{allapot.textContent=m.en!==null?(m.solo?'':'Ez nem jött be. Jöhetnek a többiek!'):db?`Eddig ${db} játékos tippelt, még senkinek sem jött be.`:'Csak egyszer tippelhetsz!'};tippeltek=x=>{db=x;kiir()};kiir();
    // a mondatok egymás után jelennek meg, mindegyik könnyebb az előzőnél; a helyük előre megvan, hogy a gombok ne ugráljanak
    const mutasd=()=>{if(szun)return;let hol=-1;mondatok.forEach((p,i)=>{const lat=performance.now()-kezdet>=MONDAT[i];p.classList.toggle('lat',lat);if(lat)hol=i});
      // a mesélő a mondat megjelenésekor szólal meg; aki később kapcsolja be a hangot, a következő mondattól hallja
      const jel=m.s[0]+hol;if(hol<0||mondott===jel)return;mondott=jel;if(!szolhat)return;if(performance.now()-kezdet-MONDAT[hol]<2000)mondd(film_(m.s[hol]));if(m.s[hol+1])elore(film_(m.s[hol+1]))};mutasd();queueMicrotask(()=>idozit(mutasd,200));
    lapos(sorszam,el('div',{className:'fm-szoveg'},...mondatok),m.solo?el('h2',{className:'mct-k',textContent:'Melyik film ez?'}):el('p',{className:'zn-mind',textContent:'👆 Mindenki tippel, az első jó nyer!'}),sav.e,el('div',{className:'mct-valaszok fm-valaszok'},...gombok),allapot)}
  else if(m.v==='felfed'){lapos(sorszam,el('h2',{className:'mct-k '+(m.nyert?'zn-jo':''),textContent:m.nyert?(m.solo?'Eltaláltad!':'Te voltál az első! +1 pont'):m.nyertes?`${m.nyertes} találta el először!`:m.solo?(m.valasz===null?'Most nem válaszoltál.':'Ez most nem jött be.'):'Ezt senki sem találta el.'}),
      el('div',{className:'zn-dal'},el('span',{textContent:'Ez volt a film:'}),el('b',{textContent:m.film})),!m.solo&&allasLista(m.allas,m.enK),sav.e,m.host&&el('button',{className:'fo',textContent:m.sor===m.ossz?'Lássuk az eredményt!':'Következő film',onclick(){ebren();rezeg(20);kuld({t:'i',a:'tovabb',z:m.azon})}}));
    if(uj){rezeg(m.nyert?30:[80,50,80]);if(szolhat)hang(m.nyert?'jo':'rossz')}}
  else if(m.v==='vege'){vegeLap(m);if(uj){rezeg([60,60,60,60,120]);if(szolhat)hang('gyoz')}}
}

let megoszto={azon:null,g:null};
function vegeLap(m){const cim=m.solo?`${m.allas[0].pont} eltalált film a ${m.ossz}-ből`:`Győzött: ${m.gyoztes}`;
  if(megoszto.azon!==m.azon)megoszto={azon:m.azon,g:megosztoGomb({jatek:'Filmfelismerő',cim,sorok:m.allas.map(s=>[s.nev,`${s.pont} pont`])})};
  lapos(el('h1',{className:'mcs-gyoz',textContent:m.solo?`${m.allas[0].pont} filmet ismertél fel a ${m.ossz}-ből!`:m.nyertem?'Te nyertél! 🏆':`Győztes: ${m.gyoztes} 🏆`}),m.solo?el('p',{className:'mcs-mondat',textContent:m.rekord?'Ez az új rekordod! 🎉':m.legjobb?`A rekordod: ${m.legjobb} film.`:'Játssz még egyet, hátha több lesz!'}):allasLista(m.allas,m.enK),
    m.host?el('button',{className:'fo',textContent:'Még tíz film',onclick(){ebren();rezeg(20);kuld({t:'i',a:'indit'})}}):el('p',{className:'mct-jel',textContent:`${m.indito} indíthat új kört.`}),
    m.host&&el('button',{className:'alacsony',textContent:'Másfajta filmeket választok',onclick(){kuld({t:'i',a:'varo'})}}),megoszto.g,
    el('h2',{textContent:'Ezek a filmek voltak'}),el('ul',{className:'zn-dalok fm-filmek'},...m.filmek.map(d=>el('li',{textContent:d}))),kilepo(m.host,m.solo),fomenu())}
function varoLap(m){const db=m.sorok.filter(s=>s.el).length;
  const sorok=el('ol',{className:'allasl mcs-varok'},...m.sorok.map(s=>el('li',{className:s.k===m.enK?'en-sor':''},arc(s),el('b',{textContent:s.nev}),!s.el&&el('small',{textContent:'nincs vonalban'}))));
  if(!m.host){lapos(el('h1',{textContent:'Bent vagy!'}),el('p',{textContent:`Várjuk, hogy ${m.indito} elindítsa a játékot.`}),mindenki(),sorok,
      el('button',{className:'alacsony',textContent:szolhat?'🔊 Itt is szól a mesélő':'🔇 Szóljon itt is a mesélő',onclick(){hangotValt();varoLap(m)}}),kilepo(false));return}
  const fajta=el('div',{className:'zn-lista',role:'group',ariaLabel:'Milyen filmek legyenek?'},...FAJTAK.map(([k,f])=>el('button',{type:'button',className:k===m.fajta?'v':'','aria-pressed':String(k===m.fajta),textContent:f,onclick(){rezeg(15);kuld({t:'i',a:'fajta',v:k})}})));
  const indit=(f,le)=>el('button',{className:le||m.solo?'fo':'fo ragad',disabled:!!le,textContent:f,onclick(){ebren();rezeg(20);kuld({t:'i',a:'indit'})}});
  const g=lap.scrollTop;
  if(m.solo)return lapos(el('h1',{textContent:'Milyen filmek legyenek?'}),fajta,indit('Indítás'),el('p',{className:'kicsiszoveg',textContent:'Tíz film jön. Egy szereplő meséli el a történetét, mondatonként egyre könnyebben. Neked a film címét kell kitalálnod.'}),kilepo(true,true));
  const q=el('img',{src:qrVaszon(m.cim,600).toDataURL(),alt:'QR-kód a csatlakozáshoz'});
  const kuldes=el('button',{className:'alacsony',textContent:'📨 Vagy küldd el üzenetben',async onclick(){try{if(navigator.share)await navigator.share({title:'Filmfelismerő',text:`Gyere filmet kitalálni! Kód: ${m.kod}`,url:m.cim});else{await navigator.clipboard.writeText(m.cim);kuldes.textContent='Kimásoltam, illeszd be egy üzenetbe!'}}catch{}}});
  lapos(el('h2',{textContent:'1. Milyen filmek legyenek?'}),fajta,el('h2',{textContent:'2. Hívd meg a többieket'}),el('p',{textContent:'Nyissák meg a telefonjukon a kamerát, és tartsák erre a képre:'}),el('div',{className:'qrh mcs-qr'},q),kuldes,el('p',{className:'kicsiszoveg',textContent:`Kód, ha kérdezik: ${m.kod}`,'data-kod':m.kod}),
    el('h2',{textContent:'3. Ha mindenki itt van, indítsd el'}),mindenki(),sorok,
    indit(db<2?'Várunk még egy játékost':`Indítás (${db} játékos)`,db<2),el('p',{className:'kicsiszoveg',textContent:'Ezt az oldalt ne zárd be, amíg játszotok.'}),kilepo(true));lap.scrollTop=g}

// ═══ az indító telefon: a játék menete ═══
async function gazda(nev,{solo=false,mentes=null}={}){
  if(mentes)solo=mentes.solo;
  const hk=mentes?.tok||tok,jatekosok=new Map(),kapcsolat=new Map();
  const S=mentes?mentes.S:{f:'varo',jatek:Math.random().toString(36).slice(2,8),n:0,hatar:0,teljes:0,fajta:FAJTAK.some(f=>f[0]===tar.ad(FAJTA))?tar.ad(FAJTA):'x'};
  let halo=null,kesz=false,turelem=0,utolso=Date.now(),idoKuld=0;
  const K=()=>[...jatekosok.values()],azon=()=>`${S.jatek}-${S.n}`,film=()=>FILMEK.find(x=>x.d===S.sor[S.i]);
  if(mentes)for(const j of mentes.jatekosok)jatekosok.set(j.k,{...j,conn:null,el:j.k===hk});
  const var_=j=>j.el||Date.now()<turelem;
  const ujJatekos=(k,nev)=>{const foglalt=new Set(K().map(j=>j.nev));let n=nev,x=2;while(foglalt.has(n))n=`${nev.slice(0,11)} ${x++}`;const fajok=FAJNEVEK.filter(a=>!K().some(j=>j.faj===a));
    const j={k,nev:n,faj:fajok.length?keveres(fajok)[0]:keveres(FAJNEVEK)[0],szin:SZINEK.find(c=>!K().some(x=>x.szin===c))||SZINEK[0],pont:0,jo:0,plusz:0,idle:0,conn:null,el:true};jatekosok.set(k,j);return j};
  const ment=()=>{if(solo||halo)tar.be(MENTES,JSON.stringify({mentve:Date.now(),solo,kod:halo?.kod||null,tok:hk,S,jatekosok:K().map(({conn,el,...j})=>j)}))};
  const hanyan=()=>{const l=K().filter(j=>var_(j)||S.valasz?.[j.k]);return{db:l.filter(j=>S.valasz[j.k]).length,fo:l.length}};
  const allas=()=>{const l=K().sort((a,b)=>b.pont-a.pont);return l.map(j=>({k:j.k,nev:j.nev,szin:j.szin,pont:j.pont,jo:j.jo,plusz:j.plusz,hely:1+l.filter(x=>x.pont>j.pont).length}))};

  function nezet(j){const host=j.k===hk,a={azon:azon(),host,solo,enK:j.k,indito:jatekosok.get(hk).nev,sor:(S.i??0)+1,ossz:S.sor?.length,...(S.teljes?{maradt:Math.max(0,S.hatar-Date.now()),ido:S.teljes}:{})};
    if(S.f==='varo')return{v:'varo',...a,fajta:S.fajta,sorok:K().map(x=>({k:x.k,nev:x.nev,faj:x.faj,szin:x.szin,el:x.el})),...(host&&!solo?{kod:halo.kod,cim:halo.cim}:{})};
    if(S.f==='tolt')return{v:'tolt',...a};
    if(S.f==='film')return{v:'film',...a,s:film().s,valaszok:S.valaszok,en:S.valasz[j.k]?.v??null,...hanyan()};
    if(S.f==='felfed')return{v:'felfed',...a,film:S.sor[S.i],valasz:S.valasz[j.k]?.v??null,nyert:S.nyertes===j.k,nyertes:jatekosok.get(S.nyertes)?.nev||null,allas:allas()};
    const l=allas().map(({plusz,...x})=>x),elsok=l.filter(x=>x.hely===1);
    return{v:'vege',...a,allas:l,nyertem:elsok.some(x=>x.k===j.k)&&elsok.length===1,gyoztes:elsok.map(x=>x.nev).join(' és '),filmek:S.sor,rekord:S.rekord,legjobb:S.legjobb}}
  const kuldNeki=(j,d)=>{if(j.k===hk)mutat(d);else if(j.conn&&j.el)halo.kuld(j.conn,d)};
  const szunUz=j=>kuldNeki(j,{t:'szun',ki:S.szun||null});
  const szolj=j=>{kuldNeki(j,{t:'te',k:j.k,nev:j.nev,faj:j.faj,szin:j.szin,pont:j.pont});kuldNeki(j,{t:'v',...nezet(j)});szunUz(j)};
  const mind=()=>K().forEach(szolj);
  function lep(f,ms=0){S.f=f;S.n++;S.teljes=ms;S.hatar=ms?Date.now()+ms:0;idoKuld=Date.now();ment();mind()}

  // a nemrég látott filmek csak akkor jönnek újra, ha a többi már elfogyott
  const voltak=()=>{try{return JSON.parse(tar.ad(VOLT))||[]}catch{return[]}};
  function sorsol(db){const mind=FILMEK.filter(x=>S.fajta==='x'||x.c===S.fajta).map(x=>x.d),volt=voltak();return keveres([...keveres(mind.filter(d=>!volt.includes(d))),...volt.filter(d=>mind.includes(d))].slice(0,db))}
  function kovFilm(){S.i++;if(S.i>=S.sor.length)return vege();const f=film();S.valasz={};S.nyertes=null;const tobbi=keveres(FILMEK.filter(x=>x.c===f.c&&x!==f));S.valaszok=keveres([f,...[...tobbi.filter(x=>x.r===f.r),...tobbi.filter(x=>x.r!==f.r)].slice(0,CIMEK-1)].map(x=>x.d));lep('tolt',IDO.tolt)}
  function mutasd(){tar.be(VOLT,JSON.stringify([...voltak().filter(x=>x!==S.sor[S.i]),S.sor[S.i]].slice(-60)));lep('film',IDO.film)}
  function felfed(){for(const j of K()){if(j.el)j.idle=S.valasz[j.k]?0:j.idle+1;j.plusz=S.nyertes===j.k?1:0;j.pont+=j.plusz}lep('felfed',IDO.felfed)}
  function vege(){if(solo){const r='film-rekord-'+S.fajta,regi=+tar.ad(r)||0,p=jatekosok.get(hk).pont;S.legjobb=regi;S.rekord=p>regi;if(S.rekord)tar.be(r,p)}lep('vege')}
  function indit(){for(const j of K())if(!j.el&&j.k!==hk)jatekosok.delete(j.k);if(!solo&&K().length<2){S.f='varo';S.teljes=0;ment();mind();return}
    for(const j of K())Object.assign(j,{pont:0,plusz:0,idle:0});Object.assign(S,{jatek:Math.random().toString(36).slice(2,8),sor:sorsol(KOR),i:-1,valasz:{},nyertes:null});kovFilm()}
  const lejart=()=>S.f==='tolt'?mutasd():S.f==='film'?felfed():S.f==='felfed'&&kovFilm();
  function kilep(){for(const id of kapcsolat.keys())halo.kuld(id,{t:'bezar'});tar.ki(MENTES);ules.ki('film-host');ules.ki('fmkod');vegeVolt=true;window.onbeforeunload=null;setTimeout(ujra,solo?0:400)}

  // szünet: áll az óra, addig csak a folytatás és a kilépés számít
  function szunetel(nev){if(!!nev===!!S.szun||nev&&!['tolt','film','felfed'].includes(S.f))return;S.szun=nev||null;
    if(nev){ment();K().forEach(szunUz)}else{turelem=Math.max(turelem,Date.now()+8000);ment();mind();}}

  function tett(j,d){const gz=j.k===hk;
    if(d.a==='kilep'){if(gz)return kilep();for(const[id,k]of kapcsolat)if(k===j.k)kapcsolat.delete(id);j.el=false;if(S.f==='varo'){jatekosok.delete(j.k);ment();mind()}return}
    if(d.a==='szunet')return szunetel(d.v?j.nev:null);if(S.szun)return;
    if(gz){if(d.a==='fajta'&&S.f==='varo'&&FAJTAK.some(f=>f[0]===d.v)){S.fajta=d.v;tar.be(FAJTA,d.v);ment();mind();return}
      if(d.a==='indit'&&(S.f==='varo'||S.f==='vege'))return indit();
      if(d.a==='varo'&&S.f==='vege')return lep('varo')}
    if(d.z!==azon())return;
    if(d.a==='tovabb'){if(gz&&S.f==='felfed')kovFilm();return}
    // az első jó válasz viszi a pontot, és rögtön jön a megoldás; aki téved, ebben a körben már nem tippelhet
    if(d.a==='v'&&S.f==='film'&&!S.valasz[j.k]&&Number.isInteger(d.v)&&d.v>=0&&d.v<S.valaszok.length){S.valasz[j.k]={v:d.v};if(S.valaszok[d.v]===S.sor[S.i]){S.nyertes=j.k;return felfed()}
      if(solo)return felfed();ment();const h=hanyan();for(const x of K())if(x!==j)kuldNeki(x,{t:'x',mc:Math.max(0,S.hatar-Date.now()),...h});szolj(j)}}
  function siettet(m){if(S.f!=='film')return;const kell=K().filter(var_),hianyzik=kell.filter(j=>!S.valasz[j.k]);let ms=null;
    if(!hianyzik.length)ms=400;else if(Object.keys(S.valasz).length&&hianyzik.every(j=>j.idle>=2))ms=5000;if(ms!==null)S.hatar=Math.min(S.hatar,m+ms)}
  setInterval(()=>{if(!kesz||vegeVolt)return;const m=Date.now();if(S.szun){const e=m-utolso;if(S.hatar)S.hatar+=e;if(S.kezdes)S.kezdes+=e;utolso=m;if(m-idoKuld>=1000){idoKuld=m;ment()}return}
    if(m-utolso>3000){if(S.hatar)S.hatar+=m-utolso;turelem=Math.max(turelem,m+8000)}utolso=m;
    if(!['tolt','film','felfed'].includes(S.f))return;siettet(m);
    if(m>=S.hatar)lejart();else if(m-idoKuld>=1000){idoKuld=m;for(const j of K())kuldNeki(j,{t:'x',mc:S.hatar-m});ment()}},200);

  const ki=id=>{const k=kapcsolat.get(id);kapcsolat.delete(id);const j=jatekosok.get(k);if(!j||j.conn!==id)return;j.el=false;if(S.f==='varo'){jatekosok.delete(k);ment();mind()}};
  const kez={allapot:ok=>jelez(ok?'':'Csatlakozom…'),be(){},ki,mindKi(){[...kapcsolat.keys()].forEach(ki)},
    uz(id,d){if(!kesz)return;if(d.t==='be'){const k=String(d.k||'').slice(0,40),n=String(d.nev||'').trim().slice(0,14);if(!k||!n||k===hk)return;
        let j=jatekosok.get(k)||K().find(x=>x.k!==hk&&!x.el&&x.nev.toLowerCase()===n.toLowerCase());
        if(!j){if(K().filter(x=>x.el).length>=MAX){halo.kuld(id,{t:'tele'});return}j=ujJatekos(k,n)}
        j.conn=id;j.el=true;kapcsolat.set(id,j.k);ment();if(S.f==='varo')mind();else szolj(j);return}
      const j=jatekosok.get(kapcsolat.get(id));if(j&&d.t==='i')tett(j,d)}};
  if(!mentes)ujJatekos(hk,nev);kuld=d=>setTimeout(()=>tett(jatekosok.get(hk),d),0);
  const rajt=()=>{kesz=true;utolso=Date.now();ules.be('film-host','1');if(mentes){turelem=Date.now()+15000;if(S.hatar)S.hatar=Date.now()+Math.max(3000,Math.min(S.teljes,S.hatar-mentes.mentve))}ment();mind()};
  window.onbeforeunload=e=>{if(!solo&&S.f!=='varo'&&S.f!=='vege')e.preventDefault()};
  if(solo){rajt();return}
  rajzol([el('p',{className:'kozep',textContent:mentes?'Visszaállítom a játékot…':'Elindítom a játékot…'})]);jelez('Csatlakozom…');
  if(mentes)ules.be('fmkod',mentes.kod);else ules.ki('fmkod');
  const megall=varakozas(()=>{jelez('');rajzol(hibaLap(...NINCSNET))},mentes?90000:10000),allapot=kez.allapot;
  kez.allapot=ok=>{allapot(ok);if(!ok||kesz||!halo)return;megall();rajt()};
  halo=await gazdaHalo(kez,{peer:true,oldal:'film.html',kulcs:'fmkod'})}

// ═══ a csatlakozó telefon ═══
async function csatlakozo(nev){
  rajzol([el('p',{className:'kozep',textContent:'Csatlakozom… Ha sokáig tart, nézd meg, nyitva van-e a játék az indító telefonján.'})]);
  szolhat=false;// egy szobában elég, ha az indító telefonja mesél
  const kod=location.hash.slice(1).toUpperCase();let volt=false;const megall=varakozas(()=>rajzol(hibaLap(...NINCSJATEK)));
  const halo=await telefonHalo({allapot(ok){if(vegeVolt)return;jelez(ok?'':'Újracsatlakozom…');if(ok){megall();setTimeout(()=>kuld({t:'be',k:tok,nev}),0)}},
    uz(m){if(m.t==='v'&&!volt){volt=true;ules.be('film-bent',kod)}mutat(m)},hiba:s=>rajzol([el('p',{className:'kozep',textContent:s})])},{peer:true});
  kuld=d=>halo.kuld(d)}

// ═══ kezdőlap ═══
const mentettAllas=()=>{try{const m=JSON.parse(tar.ad(MENTES));return m&&(m.kod||m.solo)&&Date.now()-m.mentve<3*3600e3?m:null}catch{return null}};
function folytatas(m){const en=m.jatekosok.find(j=>j.k===m.tok);
  rajzol([el('h1',{textContent:'Filmfelismerő'}),el('p',{textContent:`${en?.nev||''}, van egy félbehagyott játékod.`}),el('button',{className:'fo',textContent:'Folytatom a játékot',onclick(){ebren();gazda(null,{mentes:m})}}),
    el('button',{className:'alacsony',textContent:'Új játékot indítok',onclick(){tar.ki(MENTES);ules.ki('fmkod');kezdo()}}),fomenu()])}
function kezdo(kodot=false){const kod=location.hash.slice(1).toUpperCase(),beir=!kod&&kodot,vendeg=kod||beir;
  const nevM=el('input',{placeholder:'Ide írd a neved',maxLength:14,value:tar.ad('szonev')||'',autocomplete:'off',enterKeyHint:'go',ariaLabel:'A neved'}),
    kodM=beir&&el('input',{placeholder:'Ide írd a 6 betűs kódot',maxLength:6,autocomplete:'off',autocapitalize:'characters',enterKeyHint:'go',ariaLabel:'Kód'}),baj=el('p',{className:'hiba',role:'alert',hidden:true});
  const hiba=(s,m)=>{baj.textContent=s;baj.hidden=false;m.focus()};
  const mehet=solo=>{const n=nevM.value.trim();if(!n)return hiba('Előbb írd be a neved!',nevM);
    if(beir){const k=kodM.value.trim().toUpperCase();if(k.length!==6)return hiba('A kód 6 betű vagy szám. Nézd meg az indító telefonján!',kodM);history.replaceState(null,'','#'+k)}
    ebren();tar.be('szonev',n);if(vendeg)csatlakozo(n);else gazda(n,{solo})};
  for(const m of [nevM,kodM])m&&m.addEventListener('keydown',e=>{if(e.key==='Enter')mehet(true)});
  rajzol([el('h1',{textContent:'Filmfelismerő'}),el('p',{textContent:vendeg?'Írd be a neved, és már játszhatsz is!':'Egy filmszereplő elmeséli a történetét, és neked kell kitalálni, melyik film az.'}),nevM,kodM,baj,
    ...(vendeg?[el('button',{className:'fo',textContent:'Beszállok!',onclick:()=>mehet()})]:[el('button',{className:'fo',textContent:'Egyedül játszom',onclick:()=>mehet(true)}),el('button',{className:'fo zn-tobben',textContent:'Többen játszunk',onclick:()=>mehet(false)})]),
    !kod&&el('button',{className:'alacsony',textContent:beir?'← Vissza':'Kódot kaptam valakitől',onclick(){kezdo(!beir)}}),fomenu()])}
addEventListener('hashchange',()=>location.reload());
{const m=mentettAllas(),hash=location.hash.slice(1).toUpperCase(),nevem=tar.ad('szonev');
  if(m&&(!hash||hash===m.kod)&&m.S.f!=='vege'&&!(m.solo&&m.S.f==='varo')){history.replaceState(null,'',location.pathname+location.search);if(ules.ad('film-host'))gazda(null,{mentes:m});else folytatas(m)}
  else if(hash&&nevem&&ules.ad('film-bent')===hash)csatlakozo(nevem);
  else kezdo()}
window.__megy=true;window.__mutat=mutat;

import {meresMegnyitas} from '../meres.js';meresMegnyitas('/telefonos-film');
