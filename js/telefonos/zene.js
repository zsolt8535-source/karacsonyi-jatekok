// Zenefelismerő: szól egy dal részlete, négy válaszból kell eltalálni. Egyedül vagy többen (az egyik telefon indítja és vezeti, ő is játszik).
// A zene az Apple zeneboltjának 30 másodperces hivatalos részlete, a telefon közvetlenül onnan játssza le: hangfájl nincs a játékban.
import {gazdaHalo,telefonHalo} from '../halo.js';import {arckep,SZINEK,FAJNEVEK} from '../allatok.js';import {qrVaszon} from '../qr.js';
import {DALOK} from './zene-dalok.js';import {hang} from './megyecsata-hang.js';import {megosztoGomb} from './megosztas.js';
import {el,keveres,rezeg,ebren,kepernyo,ujra,varakozas,hibaLap,NINCSJATEK,NINCSNET,fomenu,szunetLap,szunetGomb} from './alap.js';

const MAX=8,MENTES='zene-mentes',VOLT='zene-volt',FAJTA='zene-fajta',KOR=10,IDO={zene:20000,felfed:7000};
const FAJTAK=[['m','🇭🇺 Magyar'],['k','🌍 Külföldi'],['c','🎄 Karácsonyi'],['v','🎲 Vegyes']];
const lap=document.getElementById('lap'),vonal=document.getElementById('vonal'),{rajzol,idozit}=kepernyo(lap);
const tarol=t=>({ad(k){try{return t().getItem(k)}catch{return null}},be(k,v){try{t().setItem(k,v)}catch{}},ki(k){try{t().removeItem(k)}catch{}}}),tar=tarol(()=>localStorage),ules=tarol(()=>sessionStorage);
let tok=tar.ad('szotok');if(!tok){tok=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('');tar.be('szotok',tok)}
const jelez=s=>{vonal.hidden=!s;vonal.textContent=s||''};

// ═══ a lejátszó ═══
// Az iPhone csak azt a hangelemet engedi magától szólni, amelyik egyszer már koppintásra megszólalt: ezért végig ugyanaz az egy van.
const CSEND='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
const hangszoro=new Audio();hangszoro.preload='auto';hangszoro.playsInline=true;
let szolhat=true,feloldva=false,mostani=null,mostKezd=0;
const felold=()=>{if(feloldva)return;feloldva=true;if(!hangszoro.src||hangszoro.src===CSEND){hangszoro.src=CSEND;hangszoro.play().catch(()=>{feloldva=false})}};
const elhallgat=()=>{mostani=null;hangszoro.pause()};
// a visszatérő érték: 'szol', 'koppints' (a telefon koppintást kér) vagy 'nincs' (nem elérhető a részlet)
// sz: [mettől, meddig] másodperc. Csak ez a szakasz szól körbe-körbe, amíg tippelni lehet, mert a részlet többi részében elhangzik a dal címe.
let szakasz=null;
async function megszolal(cim,honnan=0,sz=null){mostani=cim;szakasz=sz;const hol=sz?sz[0]+honnan%(sz[1]-sz[0]):honnan;hangszoro.muted=!szolhat||hol>.5;if(hangszoro.src!==cim)hangszoro.src=cim;
  try{hangszoro.currentTime=hol}catch{}
  const lassu=new Promise(k=>setTimeout(()=>k('nincs'),9000)),megy=hangszoro.play().then(async()=>{
    // van telefon, ami a betöltés előtt kért helyre nem ugrik oda: addig néma marad, amíg jó helyen nem jár
    if(hangszoro.currentTime<hol-1&&mostani===cim)await new Promise(k=>{hangszoro.addEventListener('seeked',k,{once:true});setTimeout(k,2000);hangszoro.currentTime=hol});
    if(mostani===cim)hangszoro.muted=!szolhat;return'szol'},e=>e.name==='NotAllowedError'?'koppints':'nincs');
  return Promise.race([megy,lassu])}
setInterval(()=>{if(szakasz&&mostani&&hangszoro.currentTime>=szakasz[1])hangszoro.currentTime=szakasz[0]},100);
// ha a zenebolt közben új címre tette a részletet, a dal száma alapján megkérdezzük
async function ujCim(id){try{const r=await fetch(`https://itunes.apple.com/lookup?id=${id}&country=hu`),j=await r.json();return j.results?.[0]?.previewUrl||null}catch{return null}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hangszoro.pause();else if(mostani&&!szun)hangszoro.play().catch(()=>{})});

// ═══ ami a képernyőn látszik ═══
let en=null,nez=null,frissito=null,kuld=()=>{},vegeVolt=false;
const arc=j=>{try{return el('img',{src:arckep(j.faj,j.szin),alt:'',style:`background:${j.szin}`})}catch{return el('i',{className:'mcs-potty',style:`background:${j.szin}`})}};
function hangGomb(){const g=el('button',{type:'button',className:'mcs-nemit'}),kiir=()=>{g.textContent=szolhat?'🔊':'🔇';g.ariaLabel=szolhat?'A zene ezen a telefonon szól. Koppints a némításhoz!':'Ezen a telefonon nem szól a zene. Koppints a bekapcsoláshoz!'};
  g.onclick=()=>{hangotValt();kiir()};kiir();return g}
function hangotValt(){szolhat=!szolhat;hangszoro.muted=!szolhat;if(szolhat){if(nez?.p&&mostani!==nez.p)megszolal(nez.p,nez.v==='zene'?Math.max(0,(performance.now()-mostKezd)/1000):0,nez.v==='zene'?nez.sz:null);else if(mostani)hangszoro.play().catch(()=>{});else felold()}}
const fejlec=()=>el('div',{className:'mcs-fej',style:en?`--c:${en.szin}`:''},en&&arc(en),el('b',{},el('span',{textContent:en?.nev||''})),en&&el('span',{className:'mcs-pont',textContent:`${en.pont} pont`}),hangGomb());
const lapos=(...gy)=>rajzol([fejlec(),...gy]);
const oszlopok=all=>el('div',{className:'zn-szol'+(all?' all':''),'aria-hidden':'true'},...Array.from({length:9},()=>el('i')));
function idosav(maradt,ossz){const i=el('i'),e=el('div',{className:'mct-ora'},i);let t=maradt,m=performance.now();
  const kiir=()=>{i.style.transform=`scaleX(${Math.max(0,Math.min(1,(t-Math.min(1500,performance.now()-m))/ossz))})`};queueMicrotask(()=>idozit(kiir,100));kiir();return{e,igazit:x=>{t=x;m=performance.now()}}}
const szunetKer=v=>kuld({t:'i',a:'szunet',v});let szun=false;
const kilepo=(gazdaE,solo)=>el('button',{className:'alacsony mcs-kilep',textContent:'← Kilépek',onclick(){if(!confirm(gazdaE&&!solo?'Ha kilépsz, mindenkinek vége a játéknak. Kilépsz?':'Biztosan kilépsz a játékból?'))return;kuld({t:'i',a:'kilep'});if(!gazdaE){ules.ki('zene-bent');ujra()}}});
const allasLista=(sorok,enK)=>el('ol',{className:'mcs-allas'},...sorok.map((s,i)=>el('li',{className:s.k===enK?'v':'',style:`--c:${s.szin}`},el('i',{textContent:`${s.hely??i+1}.`}),el('b',{textContent:s.nev}),s.plusz!==undefined&&el('small',{textContent:s.plusz?`+${s.plusz}`:'–'}),el('span',{textContent:`${s.pont} pont`}))));
const dalnev=v=>[el('b',{textContent:v.d}),v.e&&el('small',{textContent:v.e})].filter(Boolean);// a cím alatt az előadó is ott van; „Ki énekli?” kérdésnél csak az előadó
const mindenki=()=>el('p',{className:'zn-mind',textContent:'👆 Mindenki tippel a saját telefonján!'});

function mutat(m){
  if(vegeVolt)return;
  if(m.t==='te'){en=m;return}
  if(m.t==='x'){frissito?.(m);return}
  if(m.t==='szun'){const volt=szun;szun=!!m.ki;if(szun)hangszoro.pause();else if(volt&&mostani)hangszoro.play().catch(()=>{});szunetLap(m.ki&&{ki:m.ki,en:en?.nev,egyedul:nez?.solo,folytat:()=>szunetKer(0),kilepo:kilepo(nez?.host,nez?.solo)});return}
  if(m.t==='tele'){vegeVolt=true;jelez('');rajzol(hibaLap('Már nyolcan játszanak','Ebbe a játékba most nem fér be több ember.'));return}
  if(m.t==='bezar'){vegeVolt=true;szunetLap(null);elhallgat();jelez('');ules.ki('zene-bent');rajzol([el('h1',{textContent:'Vége a játéknak'}),el('p',{textContent:'Az indító telefonon befejezték a játékot.'}),el('button',{className:'fo',textContent:'Rendben',onclick:ujra})]);return}
  if(m.t!=='v')return;const uj=nez?.v+'|'+nez?.azon!==m.v+'|'+m.azon;nez=m;frissito=null;
  // a vendég telefonján csak akkor szól a zene, ha ő bekapcsolta
  if(m.v==='zene')mostKezd=performance.now()-(m.ido-m.maradt);
  if(!m.host&&uj){if(m.v==='zene'){if(szolhat)megszolal(m.p,(m.ido-m.maradt)/1000,m.sz)}else if(m.v!=='felfed')elhallgat()}
  if(m.v==='felfed')szakasz=null;// a megoldásnál már elhangozhat a cím is
  if(m.v==='varo')return varoLap(m);
  const sav=m.ido&&idosav(m.maradt,m.ido);if(sav)frissito=x=>{if('mc'in x)sav.igazit(x.mc);if('db'in x)tippeltek?.(x.db)};let tippeltek=null;
  // játék közben a kilépés minden képernyőn ugyanott van: bal felül
  const sorszam=el('div',{className:'zn-felso'},kilepo(m.host,m.solo),szunetGomb(()=>szunetKer(1)),el('p',{className:'zn-sorszam',textContent:`${m.sor}. dal a ${m.ossz}-ből`}));
  if(m.v==='tolt')lapos(sorszam,oszlopok(true),el('h1',{textContent:m.koppints?'Koppints, és szól a zene!':'Figyelj, jön a zene!'}),!m.solo&&!m.koppints&&mindenki(),
    m.koppints&&m.host?el('button',{className:'fo zn-koppints',textContent:'▶ Szóljon a zene',onclick(){ebren();rezeg(20);kuld({t:'i',a:'ujra'})}}):el('p',{className:'mct-jel',textContent:m.koppints?'Az indító telefonján meg kell koppintani a képernyőt.':'Hangosítsd fel a telefont!'}));
  else if(m.v==='zene'){
    const gombok=m.valaszok.map((v,i)=>el('button',{type:'button',className:'mct-v zn-v'+(m.en===i?' v':''),disabled:m.en!==null,onclick(){if(nez!==m||m.en!==null)return;m.en=i;rezeg(20);ebren();gombok.forEach((g,x)=>{g.disabled=true;g.classList.toggle('v',x===i)});kiir();kuld({t:'i',a:'v',v:i,z:m.azon})}},el('b',{textContent:'ABCD'[i]}),el('span',{},...dalnev(v)))),
      allapot=el('p',{className:'mct-jel',role:'status'});let db=m.db;
    const kiir=()=>{allapot.textContent=m.en===null?'Minél gyorsabb vagy, annál több pontot kapsz.':m.solo?'':'Elküldve! Várjuk a többieket…';if(szamlalo)szamlalo.textContent=`Eddig ${db} játékos tippelt a ${m.fo}-ből`.replace(/a (1|5)-ből/,'az $1-ből').replace(/([368])-ből/,'$1-ból')};
    const szamlalo=!m.solo&&el('p',{className:'mct-jel zn-hany'});tippeltek=x=>{db=x;kiir()};kiir();
    lapos(sorszam,oszlopok(),el('h2',{className:'mct-k',textContent:m.ki?'Ki énekli?':'Melyik dal szól?'}),!m.solo&&mindenki(),sav.e,el('div',{className:'mct-valaszok'},...gombok),allapot,szamlalo)}
  else if(m.v==='felfed'){lapos(sorszam,el('h2',{className:'mct-k '+(m.jo?'zn-jo':''),textContent:m.valasz===null?'Most nem válaszoltál.':m.jo?`Eltaláltad! +${m.plusz} pont`:'Ez most nem jött be.'}),
      el('div',{className:'zn-dal'},el('span',{textContent:'Ez szólt:'}),el('b',{textContent:m.dal.d}),el('span',{textContent:m.dal.e})),!m.solo&&allasLista(m.allas,m.enK),sav.e,m.host&&el('button',{className:'fo',textContent:m.sor===m.ossz?'Lássuk az eredményt!':'Következő dal',onclick(){ebren();rezeg(20);kuld({t:'i',a:'tovabb',z:m.azon})}}));
    if(uj){rezeg(m.jo?30:[80,50,80]);if(szolhat&&m.host)hang(m.jo?'jo':'rossz')}}
  else if(m.v==='vege'){vegeLap(m);if(uj){rezeg([60,60,60,60,120]);if(szolhat)hang('gyoz')}}
  else if(m.v==='nincs')rajzol(hibaLap('Nem érem el a zenéket','Van internet ezen a telefonon? Kapcsold be, és próbáld újra.'))}

let megoszto={azon:null,g:null};
function vegeLap(m){const cim=m.solo?`${m.allas[0].pont} pont, ${m.allas[0].jo} eltalált dal`:`Győzött: ${m.gyoztes}`;
  if(megoszto.azon!==m.azon)megoszto={azon:m.azon,g:megosztoGomb({jatek:'Zenefelismerő',cim,sorok:m.allas.map(s=>[s.nev,`${s.pont} pont`])})};
  lapos(el('h1',{className:'mcs-gyoz',textContent:m.solo?`${m.allas[0].jo} dalt ismertél fel a ${m.dalok.length}-ből!`:m.nyertem?'Te nyertél! 🏆':`Győztes: ${m.gyoztes} 🏆`}),m.solo?el('p',{className:'mcs-mondat',textContent:`${m.allas[0].pont} pontot gyűjtöttél. ${m.rekord?'Ez az új rekordod! 🎉':m.legjobb?`A rekordod: ${m.legjobb} pont.`:''}`}):allasLista(m.allas,m.enK),
    m.host?el('button',{className:'fo',textContent:'Még tíz dal',onclick(){ebren();rezeg(20);kuld({t:'i',a:'indit'})}}):el('p',{className:'mct-jel',textContent:`${m.indito} indíthat új kört.`}),
    m.host&&el('button',{className:'alacsony',textContent:'Másfajta zenét választok',onclick(){kuld({t:'i',a:'varo'})}}),megoszto.g,
    el('h2',{textContent:'Ezek szóltak'}),el('ul',{className:'zn-dalok'},...m.dalok.map(d=>el('li',{},el('a',{href:`https://music.apple.com/hu/song/${d.id}`,target:'_blank',rel:'noopener',textContent:`${d.e}: ${d.d}`})))),
    el('p',{className:'kicsiszoveg',textContent:'A részletek az Apple Music kínálatából szólnak. A dalra koppintva ott végig is hallgathatod.'}),kilepo(m.host,m.solo),fomenu())}
function varoLap(m){elhallgat();const db=m.sorok.filter(s=>s.el).length;
  const sorok=el('ol',{className:'allasl mcs-varok'},...m.sorok.map(s=>el('li',{className:s.k===m.enK?'en-sor':''},arc(s),el('b',{textContent:s.nev}),!s.el&&el('small',{textContent:'nincs vonalban'}))));
  if(!m.host){lapos(el('h1',{textContent:'Bent vagy!'}),el('p',{textContent:`Várjuk, hogy ${m.indito} elindítsa a játékot.`}),mindenki(),sorok,
      el('p',{className:'kicsiszoveg',textContent:`A zene ${m.indito} telefonján szól. Ha nem egy helyen vagytok, kapcsold be itt is:`}),
      el('button',{className:'alacsony',textContent:szolhat?'🔊 Itt is szól a zene':'🔇 Szóljon itt is a zene',onclick(){hangotValt();varoLap(m)}}),kilepo(false));return}
  const fajta=el('div',{className:'zn-lista',role:'group',ariaLabel:'Milyen zenék szóljanak?'},...FAJTAK.map(([k,f])=>el('button',{type:'button',className:k===m.fajta?'v':'','aria-pressed':String(k===m.fajta),textContent:f,onclick(){rezeg(15);kuld({t:'i',a:'fajta',v:k})}})));
  const indit=(f,le)=>el('button',{className:le||m.solo?'fo':'fo ragad',disabled:!!le,textContent:f,onclick(){felold();ebren();rezeg(20);kuld({t:'i',a:'indit'})}});
  const g=lap.scrollTop;
  if(m.solo)return lapos(el('h1',{textContent:'Milyen zenék szóljanak?'}),fajta,indit('Indítás'),el('p',{className:'kicsiszoveg',textContent:'Tíz dal részlete szól. Van, amikor a dal címét, van, amikor az előadót kell kitalálni. Hangosítsd fel a telefont!'}),kilepo(true,true));
  const q=el('img',{src:qrVaszon(m.cim,600).toDataURL(),alt:'QR-kód a csatlakozáshoz'});
  const kuldes=el('button',{className:'alacsony',textContent:'📨 Vagy küldd el üzenetben',async onclick(){try{if(navigator.share)await navigator.share({title:'Zenefelismerő',text:`Gyere zenét felismerni! Kód: ${m.kod}`,url:m.cim});else{await navigator.clipboard.writeText(m.cim);kuldes.textContent='Kimásoltam, illeszd be egy üzenetbe!'}}catch{}}});
  lapos(el('h2',{textContent:'1. Milyen zenék szóljanak?'}),fajta,el('h2',{textContent:'2. Hívd meg a többieket'}),el('p',{textContent:'Nyissák meg a telefonjukon a kamerát, és tartsák erre a képre:'}),el('div',{className:'qrh mcs-qr'},q),kuldes,el('p',{className:'kicsiszoveg',textContent:`Kód, ha kérdezik: ${m.kod}`,'data-kod':m.kod}),
    el('h2',{textContent:'3. Ha mindenki itt van, indítsd el'}),mindenki(),sorok,
    indit(db<2?'Várunk még egy játékost':`Indítás (${db} játékos)`,db<2),el('p',{className:'kicsiszoveg',textContent:'A zene ezen a telefonon szól, hangosítsd fel! Ezt az oldalt ne zárd be, amíg játszotok.'}),kilepo(true));lap.scrollTop=g}

// ═══ az indító telefon: a játék menete ═══
async function gazda(nev,{solo=false,mentes=null}={}){
  if(mentes)solo=mentes.solo;szolhat=true;
  const hk=mentes?.tok||tok,jatekosok=new Map(),kapcsolat=new Map();
  const S=mentes?mentes.S:{f:'varo',jatek:Math.random().toString(36).slice(2,8),n:0,hatar:0,teljes:0,fajta:FAJTAK.some(f=>f[0]===tar.ad(FAJTA))?tar.ad(FAJTA):'m'};
  let halo=null,kesz=false,turelem=0,utolso=Date.now(),idoKuld=0,probal=0,bajos=0;
  const K=()=>[...jatekosok.values()],azon=()=>`${S.jatek}-${S.n}`,dal=id=>DALOK.find(d=>d.id===id);
  if(mentes)for(const j of mentes.jatekosok)jatekosok.set(j.k,{...j,conn:null,el:j.k===hk});
  const var_=j=>j.el||Date.now()<turelem;
  const ujJatekos=(k,nev)=>{const foglalt=new Set(K().map(j=>j.nev));let n=nev,x=2;while(foglalt.has(n))n=`${nev.slice(0,11)} ${x++}`;const fajok=FAJNEVEK.filter(a=>!K().some(j=>j.faj===a));
    const j={k,nev:n,faj:fajok.length?keveres(fajok)[0]:keveres(FAJNEVEK)[0],szin:SZINEK.find(c=>!K().some(x=>x.szin===c))||SZINEK[0],pont:0,jo:0,plusz:0,idle:0,conn:null,el:true};jatekosok.set(k,j);return j};
  const ment=()=>{if(solo||halo)tar.be(MENTES,JSON.stringify({mentve:Date.now(),solo,kod:halo?.kod||null,tok:hk,S,jatekosok:K().map(({conn,el,...j})=>j)}))};
  const szak=d=>d.v?[d.s,d.v]:null,hanyan=()=>{const l=K().filter(j=>var_(j)||S.valasz?.[j.k]);return{db:l.filter(j=>S.valasz[j.k]).length,fo:l.length}};
  const allas=()=>{const l=K().sort((a,b)=>b.pont-a.pont);return l.map(j=>({k:j.k,nev:j.nev,szin:j.szin,pont:j.pont,jo:j.jo,plusz:j.plusz,hely:1+l.filter(x=>x.pont>j.pont).length}))};

  function nezet(j){const host=j.k===hk,a={azon:azon(),host,solo,enK:j.k,indito:jatekosok.get(hk).nev,sor:(S.i??0)+1,ossz:S.sor?.length,...(S.teljes?{maradt:Math.max(0,S.hatar-Date.now()),ido:S.teljes}:{})};
    if(S.f==='varo')return{v:'varo',...a,fajta:S.fajta,sorok:K().map(x=>({k:x.k,nev:x.nev,faj:x.faj,szin:x.szin,el:x.el})),...(host&&!solo?{kod:halo.kod,cim:halo.cim}:{})};
    if(S.f==='tolt')return{v:'tolt',...a,koppints:!!S.koppints};
    if(S.f==='nincs')return{v:'nincs',...a};
    if(S.f==='zene'){const d=dal(S.sor[S.i]);return{v:'zene',...a,p:S.cim,sz:szak(d),ki:!!d.ki,valaszok:S.valaszok.map(id=>(d.ki?{d:dal(id).e}:{d:dal(id).d,e:dal(id).e})),en:S.valasz[j.k]?.v??null,...hanyan()}}
    const d=dal(S.sor[S.i]);
    if(S.f==='felfed'){const v=S.valasz[j.k];return{v:'felfed',...a,p:S.cim,dal:{d:d.d,e:d.e},valasz:v?.v??null,jo:!!v&&S.valaszok[v.v]===d.id,plusz:j.plusz,allas:allas()}}
    const l=allas().map(({plusz,...x})=>x),elsok=l.filter(x=>x.hely===1);
    return{v:'vege',...a,allas:l,nyertem:elsok.some(x=>x.k===j.k)&&elsok.length===1,gyoztes:elsok.map(x=>x.nev).join(' és '),dalok:S.sor.map(id=>({id,d:dal(id).d,e:dal(id).e})),rekord:S.rekord,legjobb:S.legjobb}}
  const kuldNeki=(j,d)=>{if(j.k===hk)mutat(d);else if(j.conn&&j.el)halo.kuld(j.conn,d)};
  const szunUz=j=>kuldNeki(j,{t:'szun',ki:S.szun||null});
  const szolj=j=>{kuldNeki(j,{t:'te',k:j.k,nev:j.nev,faj:j.faj,szin:j.szin,pont:j.pont});kuldNeki(j,{t:'v',...nezet(j)});szunUz(j)};
  const mind=()=>K().forEach(szolj);
  function lep(f,ms=0){S.f=f;S.n++;S.teljes=ms;S.hatar=ms?Date.now()+ms:0;idoKuld=Date.now();ment();mind()}

  // a nemrég hallott dalok csak akkor jönnek újra, ha a többi már elfogyott
  function sorsol(db){const mind=DALOK.filter(d=>S.fajta==='v'||d.c===S.fajta);let volt=[];try{volt=JSON.parse(tar.ad(VOLT))||[]}catch{}
    const friss=keveres(mind.filter(d=>!volt.includes(d.id))),regi=volt.map(id=>mind.find(d=>d.id===id)).filter(Boolean);
    // tízből legfeljebb négy az ismertebb slágerek közül való, amíg van elég nehezebb
    const neh=friss.filter(d=>d.n),kony=friss.filter(d=>!d.n),elol=[...neh.slice(0,db-4),...kony,...neh.slice(db-4)];
    const sor=[];for(const d of [...elol,...regi]){if(sor.length>=db)break;if(!sor.includes(d)&&sor.filter(x=>x.e===d.e).length<2)sor.push(d)}return keveres(sor).map(d=>d.id)}
  const hallva=id=>{let volt=[];try{volt=JSON.parse(tar.ad(VOLT))||[]}catch{}tar.be(VOLT,JSON.stringify([...volt.filter(x=>x!==id),id].slice(-400)))};
  // Három rossz válasz ugyanabból a fajtából. „Melyik dal szól?”: legfeljebb kettő ugyanattól az előadótól, hogy a hangjáról ne lehessen rájönni.
  // „Ki énekli?” (d.ki): akkor kérdezzük, ha a cím végig ott van a részletben. Négy különböző előadó, lehetőleg mind férfi vagy mind női hang.
  function rosszak(d){const cim=x=>x.d.toLowerCase(),t=keveres(DALOK.filter(x=>x.c===d.c&&cim(x)!==cim(d))).sort((a,b)=>(b.h===d.h)-(a.h===d.h)),l=[];
    if(d.ki){const o=new Set(DALOK.filter(x=>cim(x)===cim(d)).map(x=>x.e));for(const x of t){if(l.length>=3)break;if(!o.has(x.e)){o.add(x.e);l.push(x)}}return l}
    for(const x of t){if(l.length>=2)break;if(x.e===d.e&&!l.some(y=>cim(y)===cim(x)))l.push(x)}
    for(const x of t){if(l.length>=3)break;if(!l.some(y=>y.e===x.e||cim(y)===cim(x)))l.push(x)}for(const x of t){if(l.length>=3)break;if(!l.includes(x))l.push(x)}return l}
  async function kovDal(){S.i++;if(S.i>=S.sor.length)return vege();S.valasz={};S.koppints=false;S.cim=dal(S.sor[S.i]).p;const d=dal(S.sor[S.i]);S.valaszok=keveres([d,...rosszak(d)]).map(x=>x.id);lep('tolt');zenet()}
  async function zenet(){const en_=++probal,d=dal(S.sor[S.i]);let e=await megszolal(S.cim,0,szak(d));
    if(en_!==probal||vegeVolt)return;
    if(e==='nincs'){const c=await ujCim(d.id);if(en_!==probal||vegeVolt)return;if(c&&c!==S.cim){S.cim=c;e=await megszolal(c,0,szak(d));if(en_!==probal||vegeVolt)return}}
    if(e==='koppints'){S.koppints=true;lep('tolt');return}
    if(e==='nincs'){if(++bajos>=3){elhallgat();return lep('nincs')}
      // ez a dal most nem szól: másikat teszünk a helyére
      const potlo=keveres(DALOK.filter(x=>x.c===d.c&&!S.sor.includes(x.id)))[0];if(potlo){S.sor[S.i]=potlo.id;S.i--}else S.sor.splice(S.i--,1);return kovDal()}
    bajos=0;S.koppints=false;hallva(d.id);S.kezdes=Date.now();lep('zene',IDO.zene)}
  function felfed(){const jo=S.valaszok.indexOf(S.sor[S.i]);for(const j of K()){const v=S.valasz[j.k];if(j.el)j.idle=v?0:j.idle+1;j.plusz=v&&v.v===jo?10+Math.round(10*Math.max(0,1-v.ido/IDO.zene)):0;j.pont+=j.plusz;if(j.plusz)j.jo++}lep('felfed',IDO.felfed)}
  function vege(){elhallgat();if(solo){const r='zene-rekord-'+S.fajta,regi=+tar.ad(r)||0,p=jatekosok.get(hk).pont;S.legjobb=regi;S.rekord=p>regi;if(S.rekord)tar.be(r,p)}lep('vege')}
  function indit(){for(const j of K())if(!j.el&&j.k!==hk)jatekosok.delete(j.k);if(!solo&&K().length<2){S.f='varo';S.teljes=0;ment();mind();return}
    for(const j of K())Object.assign(j,{pont:0,jo:0,plusz:0,idle:0});bajos=0;Object.assign(S,{jatek:Math.random().toString(36).slice(2,8),sor:sorsol(KOR),i:-1,valasz:{}});kovDal()}
  const lejart=()=>S.f==='zene'?felfed():S.f==='felfed'&&kovDal();
  function kilep(){elhallgat();for(const id of kapcsolat.keys())halo.kuld(id,{t:'bezar'});tar.ki(MENTES);ules.ki('zene-host');ules.ki('znkod');vegeVolt=true;window.onbeforeunload=null;setTimeout(ujra,solo?0:400)}

  // szünet: áll az óra, addig csak a folytatás és a kilépés számít
  function szunetel(nev){if(!!nev===!!S.szun||nev&&!['tolt','zene','felfed'].includes(S.f))return;S.szun=nev||null;if(S.f==='tolt'&&nev)probal++;
    if(nev){ment();K().forEach(szunUz)}else{turelem=Math.max(turelem,Date.now()+8000);ment();mind();if(S.f==='tolt'&&!S.koppints)zenet()}}

  function tett(j,d){const gz=j.k===hk;
    if(d.a==='kilep'){if(gz)return kilep();for(const[id,k]of kapcsolat)if(k===j.k)kapcsolat.delete(id);j.el=false;if(S.f==='varo'){jatekosok.delete(j.k);ment();mind()}return}
    if(d.a==='szunet')return szunetel(d.v?j.nev:null);if(S.szun)return;
    if(gz){if(d.a==='fajta'&&S.f==='varo'&&FAJTAK.some(f=>f[0]===d.v)){S.fajta=d.v;tar.be(FAJTA,d.v);ment();mind();return}
      if(d.a==='indit'&&(S.f==='varo'||S.f==='vege'))return indit();
      if(d.a==='varo'&&S.f==='vege')return lep('varo');
      if(d.a==='ujra'&&S.f==='tolt'){feloldva=true;return zenet()}}
    if(d.z!==azon())return;
    if(d.a==='tovabb'){if(gz&&S.f==='felfed')kovDal();return}
    if(d.a==='v'&&S.f==='zene'&&!S.valasz[j.k]&&[0,1,2,3].includes(d.v)){S.valasz[j.k]={v:d.v,ido:Date.now()-S.kezdes};ment();const h=hanyan();for(const x of K())kuldNeki(x,{t:'x',mc:Math.max(0,S.hatar-Date.now()),...h})}}
  function siettet(m){if(S.f!=='zene')return;const kell=K().filter(var_),hianyzik=kell.filter(j=>!S.valasz[j.k]);let ms=null;
    if(!hianyzik.length)ms=400;else if(Object.keys(S.valasz).length&&hianyzik.every(j=>j.idle>=2))ms=5000;if(ms!==null)S.hatar=Math.min(S.hatar,m+ms)}
  setInterval(()=>{if(!kesz||vegeVolt)return;const m=Date.now();if(S.szun){const e=m-utolso;if(S.hatar)S.hatar+=e;if(S.kezdes)S.kezdes+=e;utolso=m;if(m-idoKuld>=1000){idoKuld=m;ment()}return}
    if(m-utolso>3000){if(S.hatar)S.hatar+=m-utolso;if(S.kezdes)S.kezdes+=m-utolso;turelem=Math.max(turelem,m+8000)}utolso=m;
    if(S.f!=='zene'&&S.f!=='felfed')return;siettet(m);
    if(m>=S.hatar)lejart();else if(m-idoKuld>=1000){idoKuld=m;for(const j of K())kuldNeki(j,{t:'x',mc:S.hatar-m});ment()}},200);

  const ki=id=>{const k=kapcsolat.get(id);kapcsolat.delete(id);const j=jatekosok.get(k);if(!j||j.conn!==id)return;j.el=false;if(S.f==='varo'){jatekosok.delete(k);ment();mind()}};
  const kez={allapot:ok=>jelez(ok?'':'Csatlakozom…'),be(){},ki,mindKi(){[...kapcsolat.keys()].forEach(ki)},
    uz(id,d){if(!kesz)return;if(d.t==='be'){const k=String(d.k||'').slice(0,40),n=String(d.nev||'').trim().slice(0,14);if(!k||!n||k===hk)return;
        let j=jatekosok.get(k)||K().find(x=>x.k!==hk&&!x.el&&x.nev.toLowerCase()===n.toLowerCase());
        if(!j){if(K().filter(x=>x.el).length>=MAX){halo.kuld(id,{t:'tele'});return}j=ujJatekos(k,n)}
        j.conn=id;j.el=true;kapcsolat.set(id,j.k);ment();if(S.f==='varo')mind();else szolj(j);return}
      const j=jatekosok.get(kapcsolat.get(id));if(j&&d.t==='i')tett(j,d)}};
  if(!mentes)ujJatekos(hk,nev);kuld=d=>d.a==='ujra'||d.a==='indit'?tett(jatekosok.get(hk),d):setTimeout(()=>tett(jatekosok.get(hk),d),0);
  // félbehagyott dalnál a telefon előbb koppintást kér, a dal elölről indul
  const rajt=()=>{kesz=true;utolso=Date.now();ules.be('zene-host','1');if(mentes){turelem=Date.now()+15000;if(['tolt','zene','nincs'].includes(S.f)){S.valasz={};S.koppints=true;S.teljes=0;S.hatar=0;S.f='tolt';S.szun=null}else if(S.hatar)S.hatar=Date.now()+S.teljes}ment();mind()};
  window.onbeforeunload=e=>{if(!solo&&S.f!=='varo'&&S.f!=='vege')e.preventDefault()};
  if(solo){rajt();return}
  rajzol([el('p',{className:'kozep',textContent:mentes?'Visszaállítom a játékot…':'Elindítom a játékot…'})]);jelez('Csatlakozom…');
  if(mentes)ules.be('znkod',mentes.kod);else ules.ki('znkod');
  const megall=varakozas(()=>{jelez('');rajzol(hibaLap(...NINCSNET))},mentes?90000:10000),allapot=kez.allapot;
  kez.allapot=ok=>{allapot(ok);if(!ok||kesz||!halo)return;megall();rajt()};
  halo=await gazdaHalo(kez,{peer:true,oldal:'zene.html',kulcs:'znkod'})}

// ═══ a csatlakozó telefon ═══
async function csatlakozo(nev){szolhat=false;
  rajzol([el('p',{className:'kozep',textContent:'Csatlakozom… Ha sokáig tart, nézd meg, nyitva van-e a játék az indító telefonján.'})]);
  const kod=location.hash.slice(1).toUpperCase();let volt=false;const megall=varakozas(()=>rajzol(hibaLap(...NINCSJATEK)));
  const halo=await telefonHalo({allapot(ok){if(vegeVolt)return;jelez(ok?'':'Újracsatlakozom…');if(ok){megall();setTimeout(()=>kuld({t:'be',k:tok,nev}),0)}},
    uz(m){if(m.t==='v'&&!volt){volt=true;ules.be('zene-bent',kod)}mutat(m)},hiba:s=>rajzol([el('p',{className:'kozep',textContent:s})])},{peer:true});
  kuld=d=>halo.kuld(d)}

// ═══ kezdőlap ═══
const mentettAllas=()=>{try{const m=JSON.parse(tar.ad(MENTES));return m&&(m.kod||m.solo)&&Date.now()-m.mentve<3*3600e3?m:null}catch{return null}};
function folytatas(m){const en=m.jatekosok.find(j=>j.k===m.tok);
  rajzol([el('h1',{textContent:'Zenefelismerő'}),el('p',{textContent:`${en?.nev||''}, van egy félbehagyott játékod.`}),el('button',{className:'fo',textContent:'Folytatom a játékot',onclick(){ebren();felold();gazda(null,{mentes:m})}}),
    el('button',{className:'alacsony',textContent:'Új játékot indítok',onclick(){tar.ki(MENTES);ules.ki('znkod');kezdo()}}),fomenu()])}
function kezdo(kodot=false){const kod=location.hash.slice(1).toUpperCase(),beir=!kod&&kodot,vendeg=kod||beir;
  const nevM=el('input',{placeholder:'Ide írd a neved',maxLength:14,value:tar.ad('szonev')||'',autocomplete:'off',enterKeyHint:'go',ariaLabel:'A neved'}),
    kodM=beir&&el('input',{placeholder:'Ide írd a 6 betűs kódot',maxLength:6,autocomplete:'off',autocapitalize:'characters',enterKeyHint:'go',ariaLabel:'Kód'}),baj=el('p',{className:'hiba',role:'alert',hidden:true});
  const hiba=(s,m)=>{baj.textContent=s;baj.hidden=false;m.focus()};
  const mehet=solo=>{const n=nevM.value.trim();if(!n)return hiba('Előbb írd be a neved!',nevM);
    if(beir){const k=kodM.value.trim().toUpperCase();if(k.length!==6)return hiba('A kód 6 betű vagy szám. Nézd meg az indító telefonján!',kodM);history.replaceState(null,'','#'+k)}
    ebren();felold();tar.be('szonev',n);if(vendeg)csatlakozo(n);else gazda(n,{solo})};
  for(const m of [nevM,kodM])m&&m.addEventListener('keydown',e=>{if(e.key==='Enter')mehet(true)});
  rajzol([el('h1',{textContent:'Zenefelismerő'}),el('p',{textContent:vendeg?'Írd be a neved, és már játszhatsz is!':'Szól egy dal részlete, és neked kell kitalálni, melyik az.'}),nevM,kodM,baj,
    ...(vendeg?[el('button',{className:'fo',textContent:'Beszállok!',onclick:()=>mehet()})]:[el('button',{className:'fo',textContent:'Egyedül játszom',onclick:()=>mehet(true)}),el('button',{className:'fo zn-tobben',textContent:'Többen játszunk',onclick:()=>mehet(false)})]),
    !kod&&el('button',{className:'alacsony',textContent:beir?'← Vissza':'Kódot kaptam valakitől',onclick(){kezdo(!beir)}}),fomenu()])}
addEventListener('hashchange',()=>location.reload());
{const m=mentettAllas(),hash=location.hash.slice(1).toUpperCase(),nevem=tar.ad('szonev');
  if(m&&(!hash||hash===m.kod)&&m.S.f!=='vege'&&!(m.solo&&m.S.f==='varo')){history.replaceState(null,'',location.pathname+location.search);if(ules.ad('zene-host'))gazda(null,{mentes:m});else folytatas(m)}
  else if(hash&&nevem&&ules.ad('zene-bent')===hash)csatlakozo(nevem);
  else kezdo()}
window.__megy=true;window.__mutat=mutat;

import {meresMegnyitas} from '../meres.js';meresMegnyitas('/telefonos-zene');
