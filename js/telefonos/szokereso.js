// Karácsonyi Szókereső tévé és laptop nélkül: az egyik telefon indítja a játékot (és számolja a pontokat), a többiek
// linkkel, QR-rel vagy kóddal csatlakoznak. Az indító is játszik. A szabályok és a telefonos nézetek a tévés játékéi.
import {gazdaHalo,telefonHalo} from '../halo.js';import {arckep,SZINEK,FAJNEVEK} from '../allatok.js';import {qrVaszon} from '../qr.js';
import {Szokereso,FORDULOK,IDO,SZAVAZIDO} from '../jatekok/szokereso-logika.js';import {KILENCESEK} from '../jatekok/szokereso-betuk.js';import {szokeresoNezetek} from '../jatekok/szokereso-telefon.js';
import {el,keveres,rezeg,ebren,kepernyo,ujra,kilep,varakozas,hibaLap,NINCSJATEK,NINCSNET,mentes,felbehagyott,folytatasJelzo,TARTAS,fomenu,szunetLap,kisGombok} from './alap.js';
import {megosztoGomb} from './megosztas.js';import {pontMezok,pontOszlop} from './pontok.js';import {hang,nema,nemit} from './megyecsata-hang.js';import {szMondd,elhallgat,megallit,folytat} from './mesel.js';
let megoszto=null,megosztoKulcs='';
// ugyanahhoz a végeredményhez egyszer készül kép, az újrarajzolás a meglévő gombot teszi vissza
const megosztas=l=>{const k=JSON.stringify(l.map(s=>[s.nev,s.hely,s.jobb]));if(k!==megosztoKulcs){megosztoKulcs=k;megoszto=megosztoGomb({jatek:'Szókereső',cim:`Győzött: ${l.filter(s=>s.hely===1).map(s=>s.nev).join(' és ')}`,sorok:l.map(s=>[s.nev,s.jobb])})}return megoszto};
const tarolo=mentes('szokereso','szokod');
const VARAS=Math.min(8,SZAVAZIDO);// telefonokon rövidebb a szavazás, mint tévével

const lap=document.getElementById('lap'),vonal=document.getElementById('vonal'),{rajzol,veg,idozit}=kepernyo(lap);
const tar={ad(k){try{return localStorage.getItem(k)}catch{return null}},be(k,v){try{localStorage.setItem(k,v)}catch{}}};
let tok=tar.ad('szotok');if(!tok){tok=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('');tar.be('szotok',tok)}
const jelez=s=>{vonal.hidden=!s;vonal.textContent=s||''};

// ═══ ami a képernyőn látszik (az indító telefonján és a többieken ugyanígy) ═══
let dontott=null,hosszuF=0,en=null,nez=null,frissito=null,kuld=()=>{},vegeVolt=false;
const arc=(j,o={})=>el('img',{src:arckep(j.faj,j.szin),alt:'',stilus:`--sz:${j.szin};background:${j.szin}`,...o});
// játék közben az arckép helyén a kilépés és a szünet van, minden képernyőn ugyanott
const jatszunk=()=>['indul','szorako','szoszavaz'].includes(nez?.v),szunetKer=v=>kuld({t:'i',a:'szunet',v});
const hangGomb=()=>{const g=el('button',{type:'button',className:'hangg'}),kiir=()=>{g.textContent=nema?'🔇':'🔊';g.ariaLabel=nema?'A hang ki van kapcsolva. Koppints a bekapcsoláshoz!':'Koppints a némításhoz!'};g.onclick=()=>{nemit();kiir();if(nema)elhallgat();hang('jo')};kiir();return g};
const fejlec=()=>el('div',{className:'en',stilus:`--sz:${en?.szin}`},...(jatszunk()?kisGombok(()=>kilepes(nez.host),()=>szunetKer(1)):[en&&arc(en)]),el('b',{textContent:en?.nev||''}),el('span',{id:'pont',textContent:(en?.pont??0)+' pont'}),hangGomb());
// a mesélő csak az indító telefonján beszél, hogy ne szóljon egyszerre több. valaki kérése: ne minden szónál szóljon,
// ezért dallam csak 6 betűtől, hosszú szóra egy mondat fordulónként, a szavazásnál minden harmadik szó kap hangot és mondatot
const mesel=(cs,o,ms=350)=>{if(nez?.host&&!nema)setTimeout(()=>{if(!nema&&!vegeVolt)szMondd(cs,o)},ms)};
const jatekHang=(n,x)=>{if(n==='mp'){if(x===65||x===25)mesel('kozben',{esely:.7},0);else if(x===45)mesel('felido',{},0);else if(x===11)mesel('tiz',{},0);return}
  hang(n,x);if(n==='lejart')mesel('lejart',{fontos:true},600)};
const nezetek=szokeresoNezetek({hang:jatekHang,el,rajzol,fejlec,be:(a,d={})=>kuld({t:'i',a,z:nez?.azon,...d}),rezeg,idozit,veg,ebren,tevetlen:true});
const sorLista=sorok=>el('ol',{className:'allasl'},...sorok.map(s=>el('li',{className:s.k===(en?.k||tok)?'en-sor':'',stilus:`--sz:${s.szin}`},s.hely&&el('span',{textContent:s.hely+'.'}),arc(s),el('b',{textContent:s.nev}),...(s.pont!==undefined?pontOszlop(s.most,s.pont):[s.jobb&&el('small',{textContent:s.jobb})]))));
const enPont=sorok=>{const s=sorok.find(s=>s.k===(en?.k||tok));return s?.pont!==undefined&&pontMezok(s.most,s.pont)};
function kilepes(gazdaE){if(!confirm(gazdaE?'Ha kilépsz, mindenkinek vége a játéknak. Kilépsz?':'Biztosan kilépsz a játékból?'))return;kuld({t:'i',a:'kilep'});setTimeout(ujra,gazdaE?400:0)}
const kilepo=gazdaE=>el('button',{className:'alacsony',textContent:'← Kilépek',onclick:()=>kilepes(gazdaE)});
const gomb=(f,a,fo=true)=>el('button',{className:fo?'fo':'alacsony',textContent:f,onclick(){ebren();rezeg(20);kuld({t:'i',a})}});
function mutat(m){
  if(vegeVolt)return;
  if(m.t==='te'){en=m;return}
  if(m.t==='x'){frissito?.(m);return}
  if(m.t==='szun'){m.ki?megallit():folytat();szunetLap(m.ki&&{ki:m.ki,en:en?.nev,folytat:()=>szunetKer(0),kilepo:kilepo(nez?.host)});return}
  if(m.t==='bezar'){vegeVolt=true;szunetLap(null);jelez('');rajzol([el('h1',{textContent:'Vége a játéknak'}),el('p',{textContent:'Az indító telefonon befejezték a játékot.'}),el('button',{className:'fo',textContent:'Rendben',onclick:ujra})]);return}
  if(m.t!=='v')return;const uj=nez?.v!==m.v||m.v==='szoszavaz'&&nez.azon!==m.azon;nez=m;frissito=null;
  if(uj)hang(m.v==='indul'?'kerdes':m.v==='szoszavaz'&&!m.dontes?'tejossz':m.v==='allas'?(m.vege?'gyoz':'foglal'):'');
  if(uj){if(m.v==='indul')mesel(m.f===1?'rajt':m.f===FORDULOK?'utolso':'fordulo',{fontos:true});else if(m.v==='szoszavaz'&&!m.i&&!m.dontes)mesel('szavaz');
    else if(m.v==='allas')mesel(m.vege?'vege':m.szoveg?'senki':'kozte',{fontos:true},m.vege?1500:700)}
  if(m.v==='szoszavaz'&&m.dontes&&dontott!==m.azon){dontott=m.azon;if(m.i%3===0){hang(m.dontes.jo?'jo':'rossz');mesel(m.dontes.jo?'jo':'nem',{},400)}}
  if(m.v==='szorako')frissito=nezetek.szorako(m);
  else if(m.v==='szoszavaz'){frissito=nezetek.szoszavaz(m);}
  else if(m.v==='indul')rajzol([fejlec(),el('div',{className:'kozep'},el('h1',{textContent:`${m.f}. forduló`}),el('p',{textContent:'Kilenc betű jön. Egy betűt többször is használhatsz!'}))]);
  else if(m.v==='allas')rajzol([fejlec(),el('h1',{textContent:m.cim}),m.szoveg&&el('p',{textContent:m.szoveg}),enPont(m.sorok),sorLista(m.sorok),m.vege&&m.sorok.length?megosztas(m.sorok):false,m.gomb?gomb(m.gomb,'tovabb'):el('p',{className:'kicsiszoveg',textContent:m.var}),kilepo(m.host),m.vege&&fomenu()]);
  else if(m.v==='varo')varoLap(m)}
function varoLap(m){const db=m.sorok.length;
  if(!m.gazda){rajzol([fejlec(),el('h1',{textContent:'Bent vagy!'}),el('p',{textContent:`Várjuk, hogy ${m.indito} elindítsa a játékot.`}),sorLista(m.sorok),kilepo(false)]);return}
  const q=qrVaszon(m.cim,600),kuldes=el('button',{className:'alacsony',textContent:'📨 Vagy küldd el üzenetben',async onclick(){try{if(navigator.share)await navigator.share({title:'Karácsonyi Szókereső',text:`Gyere szókeresőzni! Kód: ${m.kod}`,url:m.cim});else{await navigator.clipboard.writeText(m.cim);kuldes.textContent='Kimásoltam, illeszd be egy üzenetbe!'}}catch{}}});
  const g=lap.scrollTop;rajzol([fejlec(),el('h2',{textContent:'1. Hívd meg a többieket'}),el('p',{textContent:'Nyissák meg a telefonjukon a kamerát, és tartsák erre a képre:'}),el('div',{className:'qrh'},q),kuldes,el('p',{className:'kicsiszoveg',textContent:`Kód, ha kérdezik: ${m.kod}`,'data-kod':m.kod}),el('h2',{textContent:'2. Ha mindenki itt van, indítsd el'}),sorLista(m.sorok),
    el('button',{className:db<2?'fo':'fo ragad',disabled:db<2,textContent:db<2?'Várunk még egy játékost':`Kezdjük! (${db} játékos)`,onclick(){ebren();kuld({t:'i',a:'indit'})}}),el('p',{className:'kicsiszoveg',textContent:'Ezt az oldalt ne zárd be, amíg játszotok!'}),kilepo(true)]);lap.scrollTop=g}

// ═══ az indító telefon: a játék menete ═══
async function gazda(nev,mentett){
  const jatekosok=new Map(),kapcsolat=new Map();// kulcs → játékos; kapcsolat → kulcs
  let jatek=Math.random().toString(36).slice(2,8),kor=0,f='varo',L=null,hatar=0,i=-1,al='',idoKuld=0,kapott=new Map(),volt=[],elozo=new Map();
  let halo=null,tart=null,szun=null,mentve=0;const K=()=>[...jatekosok.values()];// tart: újratöltés után, amíg a többiek vissza nem érnek, áll az óra
  const ment=()=>{const kod=halo?.kod||mentett?.kod;if(!kod||!jatekosok.has(tok))return;mentve=Date.now();
    tarolo.ment({szun:szun?.ki||null,nev,tok,kod,jatek,kor,f,i,al,volt,maradt:Math.round(hatar-Date.now()),kapott:[...kapott].map(([k,m])=>[k,[...m]]),
      jatekosok:K().map(j=>({k:j.k,nev:j.nev,faj:j.faj,szin:j.szin,el:j.el||!!tart?.kik.includes(j.k)})),
      L:L&&{f:L.f,egesz:L.egesz,betuk:L.betuk,j:[...L.j.values()],sor:L.sor.map(o=>({...o,kik:[...o.kik],szavazat:[...o.szavazat]}))}})};
  function visszaallit(m){tok=m.tok;({kor,f,i,al,volt}=m);jatek=m.jatek;kapott=new Map(m.kapott.map(([k,x])=>[k,new Map(x)]));
    // a váróteremben csak az indító marad, a többiek újra jelentkeznek
    for(const j of m.jatekosok)if(j.k===tok||f!=='varo')jatekosok.set(j.k,{...j,conn:null,el:j.k===tok});
    if(m.L)L=Object.assign(new Szokereso([]),{f:m.L.f,egesz:m.L.egesz,betuk:m.L.betuk,j:new Map(m.L.j.map(x=>[x.k,x])),sor:m.L.sor.map(o=>({...o,kik:new Set(o.kik),szavazat:new Map(o.szavazat)}))});
    const maradt=Math.max(m.maradt,f==='megy'?8000:f==='szavaz'&&al==='kerdes'?VARAS*1000:1500);hatar=Date.now()+maradt;
    if(m.szun)szun={ki:m.szun,maradt};
    tart={maradt,ig:Infinity,kik:m.jatekosok.filter(j=>j.el&&j.k!==tok).map(j=>j.k)}}
  const ujJatekos=(k,nev)=>{const foglalt=new Set(K().map(j=>j.nev));let n=nev,x=2;while(foglalt.has(n))n=`${nev.slice(0,11)} ${x++}`;const fajok=FAJNEVEK.filter(a=>!K().some(j=>j.faj===a));
    const j={k,nev:n,faj:fajok.length?keveres(fajok)[0]:keveres(FAJNEVEK)[0],szin:SZINEK[jatekosok.size%SZINEK.length],conn:null,el:true};jatekosok.set(k,j);
    if(L&&!L.j.has(k))L.j.set(k,{k,kor:Array(FORDULOK).fill(0),szavak:[]});return j};
  const pontja=j=>L?L.pont(j.k):0;
  const sorok=()=>K().map(j=>({k:j.k,nev:j.nev,faj:j.faj,szin:j.szin,jobb:j.el?'':'nincs vonalban'}));
  const allasSorok=()=>L.eredmeny().filter(s=>jatekosok.has(s.k)).map(s=>{const j=jatekosok.get(s.k);return{k:j.k,nev:j.nev,faj:j.faj,szin:j.szin,hely:s.hely,pont:s.pont,most:s.kor[L.f-1]||0,jobb:`${s.pont} pont`}});
  const nezet=j=>{const gz=j.k===tok;
    if(f==='varo')return{v:'varo',sorok:sorok(),gazda:gz,indito:jatekosok.get(tok).nev,...(gz?{kod:halo.kod,cim:halo.cim}:{})};
    if(f==='indul')return{v:'indul',f:L.f};
    if(f==='megy')return{v:'szorako',azon:`${jatek}-${kor}-${L.f}`,betuk:L.betuk,szavak:L.j.get(j.k).szavak,maradt:Math.max(0,hatar-Date.now()),f:L.f,pontom:pontja(j)};
    if(f==='szavaz'){const s=L.sor[i],nevek=[...s.kik].filter(k=>k!==j.k).map(k=>jatekosok.get(k)?.nev||'valaki').join(', ');
      return{v:'szoszavaz',azon:`${jatek}-${kor}-${L.f}-${i}`,szo:s.szo,enyem:s.kik.has(j.k),kik:nevek,valasz:s.szavazat.has(j.k)?s.szavazat.get(j.k):null,db:L.sor.length,i,dontes:s.kesz?{jo:s.jo,igen:s.igen,nem:s.nem,enyem:s.kik.has(j.k)}:null,pontom:pontja(j)}}
    const l=allasSorok(),elso=l.filter(s=>s.hely===1),vege=f==='vege';
    return{v:'allas',vege,cim:vege?(elso.length>1?'Döntetlen az élen!':elso[0]?.k===j.k?'Te nyertél!':`${elso[0]?.nev} nyert!`):`${L.f}. forduló vége`,szoveg:!vege&&!L.sor.length?'Most nem született szó.':'',sorok:l,
      gomb:gz?(vege?'Új játék':L.f+1===FORDULOK?'Jöhet az utolsó forduló':'Következő forduló'):null,var:vege?'Köszönjük a játékot!':`${jatekosok.get(tok).nev} indítja a következő fordulót.`}};
  const kuldNeki=(j,d)=>{if(d.t==='v')d.host=j.k===tok;if(j.k===tok)mutat(d);else if(j.conn&&j.el)halo.kuld(j.conn,d)};
  const szunUz=j=>kuldNeki(j,{t:'szun',ki:szun?.ki||null});
  const szolj=j=>{kuldNeki(j,{t:'te',k:j.k,nev:j.nev,faj:j.faj,szin:j.szin,pont:pontja(j)});kuldNeki(j,{t:'v',...nezet(j)});szunUz(j)};
  const mind=()=>{K().forEach(szolj);ment()};

  function ujFordulo(){let l=KILENCESEK.filter(b=>!volt.includes(b));if(!l.length){volt=[];l=KILENCESEK}const egesz=l[Math.random()*l.length|0];volt.push(egesz);L.ujFordulo(egesz,keveres);kapott=new Map();f='indul';hatar=Date.now()+3000;mind()}
  function indit(){if(f!=='varo'||jatekosok.size<2)return;tart=null;kor++;L=new Szokereso(K().map(j=>j.k));ujFordulo()}
  function szavazas(){L.szavazasra();i=-1;f='szavaz';kovSzo()}
  const szavazok=()=>{const s=L.sor[i];return K().filter(j=>j.el&&!s.kik.has(j.k))};
  function kovSzo(){if(++i>=L.sor.length)return forduloVege();al='kerdes';hatar=Date.now()+(szavazok().length?VARAS*1000:0);
    if(!szavazok().length){dont();return}mind()}
  function dont(){const o=L.dont(i);if(!o)return;al='dontes';hatar=Date.now()+(o.kik.size===jatekosok.size?1500:1200);
    for(const j of K()){kuldNeki(j,{t:'v',...nezet(j)})}ment()}
  function forduloVege(){f=L.f>=FORDULOK?'vege':'kozte';mind()}
  function tovabb(){tart=null;if(f==='kozte')ujFordulo();else if(f==='vege'){L=null;f='varo';for(const[k,j]of jatekosok)if(!j.el&&k!==tok)jatekosok.delete(k);mind()}}

  // szünet: áll az óra, addig csak a folytatás és a kilépés számít (az úton lévő szavak még beérnek)
  function szunetel(nev){if(!!nev===!!szun||nev&&!['indul','megy','szavaz'].includes(f))return;szun=nev?{ki:nev,maradt:Math.max(0,hatar-Date.now())}:null;if(szun){ment();K().forEach(szunUz)}else mind()}
  function kilepett(j){if(j.k!==tok)return ki(j.conn);for(const id of kapcsolat.keys())halo.kuld(id,{t:'bezar'});elhallgat();vegeVolt=true}

  function tett(j,d){
    if(d.a==='kilep')return kilepett(j);if(d.a==='szunet')return szunetel(d.v?j.nev:null);if(szun&&d.a!=='szo')return;
    if(j.k===tok){if(d.a==='indit')return indit();if(d.a==='tovabb')return tovabb();}
    if(d.a==='szo'){if(!L||d.z!==`${jatek}-${kor}-${L.f}`)return;let m=kapott.get(j.k);if(!m)kapott.set(j.k,m=new Map());const n=+d.n||0;let er=m.get(n);
      // a lejárat után pár másodpercig még elfogadja az úton lévő szavakat
      if(!er){if(f==='megy'&&Date.now()<hatar+1800){er=L.bekuld(j.k,d.s);m.set(n,er);if(er==='uj'&&String(d.s).length>=6&&hosszuF!==L.f){hosszuF=L.f;mesel('hosszu')}}else er='keso'}kuldNeki(j,{t:'x',n,er,pontom:pontja(j)});return}
    if(d.a==='szav'&&f==='szavaz'&&al==='kerdes'&&d.z===`${jatek}-${kor}-${L.f}-${i}`&&L.szavaz(i,j.k,d.v===1)){if(szavazok().every(x=>L.sor[i].szavazat.has(x.k)))hatar=Math.min(hatar,Date.now()+350)}}

  // óra: minden határidő valódi időhöz mér, így egy elalvó képernyő sem csúsztatja el
  setInterval(()=>{if(vegeVolt)return;const m=Date.now();
    if(szun){hatar=m+szun.maradt;if(tart)tart.maradt=szun.maradt;if(!document.hidden&&m-mentve>1000)ment();return}
    if(tart){if(m>=tart.ig||tart.kik.every(k=>jatekosok.get(k)?.el))tart=null;else hatar=m+tart.maradt}
    if(!document.hidden&&m-mentve>1000)ment();
    if(f==='indul'&&m>=hatar){f='megy';hatar=m+IDO*1000;mind()}
    else if(f==='megy'){if(m>=hatar+2000)szavazas();else if(m-idoKuld>1500){idoKuld=m;for(const j of K())kuldNeki(j,{t:'x',ido:Math.max(0,hatar-m),pontom:pontja(j)})}}
    else if(f==='szavaz'&&m>=hatar){if(al==='kerdes')dont();else kovSzo()}},200);

  const ki=id=>{const k=kapcsolat.get(id);kapcsolat.delete(id);const j=jatekosok.get(k);if(!j||j.conn!==id)return;j.el=false;if(f==='varo'){jatekosok.delete(k);mind()}else if(f==='szavaz'&&al==='kerdes'&&szavazok().every(x=>L.sor[i].szavazat.has(x.k)))hatar=Math.min(hatar,Date.now()+1000);ment()};
  const kez={allapot:ok=>jelez(ok?'':'Csatlakozom…'),be(){},ki,mindKi(){[...kapcsolat.keys()].forEach(ki)},
    uz(id,d){if(d.t==='be'){const k=String(d.k||'').slice(0,40),n=String(d.nev||'').trim().slice(0,14);if(!k||!n||k===tok)return;let j=jatekosok.get(k)||K().find(x=>x.k!==tok&&!x.el&&x.nev.toLowerCase()===n.toLowerCase());if(!j)j=ujJatekos(k,n);j.conn=id;j.el=true;kapcsolat.set(id,j.k);if(f==='varo')mind();else{szolj(j);ment()}return}
      const j=jatekosok.get(kapcsolat.get(id));if(j&&d.t==='i'){tett(j,d);ment()}}};
  if(mentett){try{visszaallit(mentett)}catch(e){console.warn(e);tarolo.torol();return ujra()}tarolo.elokeszit(mentett)}else ujJatekos(tok,nev);
  kuld=d=>{tett(jatekosok.get(tok),d);ment()};
  rajzol([el('p',{className:'kozep',textContent:mentett?'Folytatom a játékot…':'Elindítom a játékot…'})]);
  jelez('Csatlakozom…');
  // újratöltés után a közvetítő egy ideig még foglaltnak láthatja a kódot (a halo.js addig újrapróbálja), ezért itt tovább várunk
  let kesz=false;const megall=varakozas(()=>{jelez('');rajzol(hibaLap(...NINCSNET))},mentett?90000:10000),allapot=kez.allapot;kez.allapot=ok=>{allapot(ok);if(ok&&!kesz){kesz=true;megall();if(tart)tart.ig=Date.now()+TARTAS;mind()}};
  halo=await gazdaHalo(kez,{peer:true,oldal:'szokereso.html',kulcs:'szokod'});
  if(mentett){mind();folytatasJelzo()}
  addEventListener('beforeunload',e=>{if(!kilep&&f!=='varo'&&f!=='vege')e.preventDefault()});
  addEventListener('pagehide',ment);document.addEventListener('visibilitychange',()=>{if(document.hidden)ment()});
}

// ═══ a csatlakozó telefon ═══
async function csatlakozo(nev){
  rajzol([el('p',{className:'kozep',textContent:'Csatlakozom… Ha sokáig tart, nézd meg, nyitva van-e a játék az indító telefonján.'})]);
  const megall=varakozas(()=>rajzol(hibaLap(...NINCSJATEK)));
  const halo=await telefonHalo({allapot(ok){if(vegeVolt)return;jelez(ok?'':'Újracsatlakozom…');if(ok){megall();setTimeout(()=>kuld({t:'be',k:tok,nev}),0)}},uz:mutat,hiba:s=>rajzol([el('p',{className:'kozep',textContent:s})])},{peer:true});
  kuld=d=>halo.kuld(d)}

// ═══ kezdőlap ═══
// Egy mező és egy nagy gomb. Aki linkkel vagy QR-kóddal jött, csak a nevét írja be; a kód beírása csak kérésre jön elő.
function kezdo(kodot=false){const kod=location.hash.slice(1).toUpperCase(),beir=!kod&&kodot;
  const nevM=el('input',{placeholder:'Ide írd a neved',maxLength:14,value:tar.ad('szonev')||'',autocomplete:'off',enterKeyHint:'go',ariaLabel:'A neved'}),
    kodM=beir&&el('input',{placeholder:'Ide írd a 6 betűs kódot',maxLength:6,autocomplete:'off',autocapitalize:'characters',enterKeyHint:'go',ariaLabel:'Kód'}),
    baj=el('p',{className:'hiba',role:'alert',hidden:true});
  const hiba=(s,m)=>{baj.textContent=s;baj.hidden=false;m.focus()};
  const mehet=()=>{const n=nevM.value.trim();if(!n)return hiba('Előbb írd be a neved!',nevM);
    if(beir){const k=kodM.value.trim().toUpperCase();if(k.length!==6)return hiba('A kód 6 betű vagy szám. Nézd meg az indító telefonján!',kodM);history.replaceState(null,'','#'+k)}
    ebren();tar.be('szonev',n);if(kod||beir)csatlakozo(n);else gazda(n)};
  for(const m of [nevM,kodM])m&&m.addEventListener('keydown',e=>{if(e.key==='Enter')mehet()});
  rajzol([el('h1',{textContent:'Karácsonyi Szókereső'}),el('p',{textContent:kod||beir?'Írd be a neved, és már játszhatsz is!':'Rakjatok ki minél több szót kilenc betűből! Mindenki a saját telefonján játszik.'}),
    nevM,kodM,baj,el('button',{className:'fo',textContent:kod||beir?'Beszállok!':'Új játékot indítok',onclick:mehet}),
    !kod&&el('button',{className:'alacsony',textContent:beir?'← Vissza':'Kódot kaptam valakitől',onclick(){kezdo(!beir)}}),fomenu()])}
addEventListener('hashchange',()=>location.reload());
{const{itt,regi}=tarolo.keres();
  if(itt)gazda(itt.nev,itt);
  else if(regi)rajzol(felbehagyott(()=>{ebren();gazda(regi.nev,regi)},()=>{tarolo.torol();kezdo()}));
  else kezdo()}
window.__megy=true;window.__mutat=mutat;

import {meresMegnyitas} from '../meres.js';meresMegnyitas('/telefonos-szokereso');
