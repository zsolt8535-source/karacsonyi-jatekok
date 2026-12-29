// Megyecsata tévé és laptop nélkül: az egyik telefon indítja és vezeti a játékot (ő is játszik), a többiek linkkel, QR-rel
// vagy kóddal csatlakoznak. A szabályok, a térkép, a kérdések és a válaszadó képernyők a tévés játékéi.
// A vezető telefon minden lépés után elmenti az állást, így egy újratöltés után ugyanazzal a kóddal folytatódik.
import {gazdaHalo,telefonHalo} from '../halo.js';import {arckep,SZINEK,FAJNEVEK} from '../allatok.js';import {qrVaszon} from '../qr.js';
import {Megyecsata,CSAPATOK,csapatSzam,csataKorok} from '../jatekok/megyecsata-logika.js';import {W,H,MEGYEK} from '../jatekok/megyecsata-terkep.js';
import {VALASZTOS,TIPPELOS} from '../jatekok/megyecsata-kerdesek.js';import {NEHEZ,NEHEZTIPP} from '../jatekok/megyecsata-nehez.js';import {megyecsataNezetek} from '../jatekok/megyecsata-telefon.js';
import {el,keveres,rezeg,ebren,kepernyo,ujra,varakozas,hibaLap,NINCSJATEK,NINCSNET,fomenu,szunetLap,kisGombok} from './alap.js';
import {megosztoGomb} from './megosztas.js';import {pontMezok} from './pontok.js';import {hang,nema,nemit} from './megyecsata-hang.js';import {mcMondd,elhallgat,megallit,folytat} from './mesel.js';

const MAX=8,MENTES='mcs-mentes',KERDESVOLT='megyecsata-volt',NEHEZSEG='mcs-konnyu';
// a szakaszok hossza ezredmásodpercben
const IDO={bev:15000,kerdes:22000,felfed:7000,tipp:28000,tippfelfed:7000,valaszt:20000,lassu:10000,gep:2000,hirdet:2800,senki:3000,eredmeny:4200,csataelott:6000,tamad:3500};
const lap=document.getElementById('lap'),vonal=document.getElementById('vonal'),{rajzol,veg,idozit}=kepernyo(lap);
const tarol=t=>({ad(k){try{return t().getItem(k)}catch{return null}},be(k,v){try{t().setItem(k,v)}catch{}},ki(k){try{t().removeItem(k)}catch{}}}),tar=tarol(()=>localStorage),ules=tarol(()=>sessionStorage);
let tok=tar.ad('szotok');if(!tok){tok=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('');tar.be('szotok',tok)}
const jelez=s=>{vonal.hidden=!s;vonal.textContent=s||''};
const BP=MEGYEK.findIndex(m=>m.nev==='Budapest'),teljes=i=>i===BP?'Budapest':MEGYEK[i].nev+' vármegye',szam=n=>String(n).replace('.',',');
const nevsor=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' és '+l.at(-1);

// ═══ ami a képernyőn látszik (az indító telefonján és a többieken ugyanígy) ═══
let en=null,nez=null,frissito=null,kuld=()=>{},vegeVolt=false;
const arc=j=>{try{return el('img',{src:arckep(j.faj,j.szin),alt:'',style:`background:${j.szin}`})}catch{return el('i',{className:'mcs-potty',style:`background:${j.szin}`})}};
// játék közben az arckép helyén a kilépés és a szünet van, minden képernyőn ugyanott
const jatszunk=()=>nez&&nez.v!=='mc-varo'&&nez.v!=='mc-vege',szunetKer=v=>kuld({t:'i',a:'szunet',v});
const fejlec=()=>{const c=en?.csapat;return el('div',{className:'mcs-fej',style:c?`--c:${c.szin}`:''},...(jatszunk()?kisGombok(()=>kilepes(nez.host),()=>szunetKer(1)):[en&&arc(en)]),
  el('b',{},el('span',{textContent:en?.nev||''}),c&&!c.egyedul&&el('small',{textContent:`${c.jel} ${c.nev}`})),
  c&&el('span',{className:'mcs-pont',textContent:`${c.egyedul?c.jel+' ':''}${en.pont} pont`}),nemitGomb())};
const nemitGomb=()=>{const g=el('button',{type:'button',className:'mcs-nemit'}),kiir=()=>{g.textContent=nema?'🔇':'🔊';g.ariaLabel=nema?'A hang ki van kapcsolva. Koppints a bekapcsoláshoz!':'Hang kikapcsolása'};g.onclick=()=>{nemit();kiir();if(nema)elhallgat();hang('jo')};kiir();return g};
const lapos=(...gy)=>rajzol([fejlec(),...gy]);
const nezetek=megyecsataNezetek({el,rajzol,fejlec,be:(a,d={})=>kuld({t:'i',a,z:nez?.azon,...d}),rezeg,idozit,veg,ebren,tevetlen:true});
function idosav(maradt,ossz){const i=el('i'),e=el('div',{className:'mct-ora'},i);let t=maradt,m=performance.now();
  const kiir=()=>{i.style.transform=`scaleX(${Math.max(0,Math.min(1,(t-Math.min(1500,performance.now()-m))/ossz))})`};queueMicrotask(()=>idozit(kiir,100));kiir();return{e,igazit:x=>{t=x;m=performance.now()}}}
const svg=(t,a={})=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const[k,v]of Object.entries(a))e.setAttribute(k,v);return e};
function terkep(gazda,{harc=null,uj=null}={}){const s=svg('svg',{viewBox:`0 0 ${W} ${H}`,class:'mct-terkep mcs-terkep',role:'img','aria-label':'Magyarország megyéi a csapatok színeivel'});
  const utak=MEGYEK.map((m,i)=>{const p=svg('path',{d:m.d,'fill-rule':'evenodd'});if(gazda[i]>=0)p.style.fill=CSAPATOK[gazda[i]].szin;if(i===harc)p.classList.add('harc');if(i===uj)p.classList.add('uj');return p});
  // a kiemelt megye kerül legfelülre, hogy a kerete teljes legyen
  s.append(...utak);for(const i of [uj,harc])if(i!==null&&i!==undefined)s.append(utak[i]);
  const c=svg('text',{x:MEGYEK[BP].x,y:MEGYEK[BP].y+10});c.textContent='★';s.append(c);return s}
const allasLista=(sorok,aktiv=[])=>el('ol',{className:'mcs-allas'},...sorok.map(s=>el('li',{className:aktiv.includes(s.t)?'v':'',style:`--c:${s.szin}`},
  s.hely&&el('i',{textContent:s.hely+'.'}),el('i',{textContent:s.jel}),el('b',{textContent:s.nev}),el('small',{textContent:`${s.megye} megye`}),el('span',{textContent:s.pont+' pont'}))));
function kilepes(gazdaE){if(!confirm(gazdaE?'Ha kilépsz, mindenkinek vége a játéknak. Kilépsz?':'Biztosan kilépsz a játékból?'))return;kuld({t:'i',a:'kilep'});if(!gazdaE){ules.ki('mcs-bent');ujra()}}
const kilepo=gazdaE=>el('button',{className:'alacsony mcs-kilep',textContent:'← Kilépek',onclick:()=>kilepes(gazdaE)});
const tovabbGomb=(m,f='Tovább')=>el('button',{className:'alacsony',textContent:f,onclick(){ebren();rezeg(20);kuld({t:'i',a:'tovabb',z:m.azon})}});

function mutat(m){
  if(vegeVolt)return;
  if(m.t==='te'){en=m;return}
  if(m.t==='x'){frissito?.(m);return}
  if(m.t==='szun'){m.ki?megallit():folytat();szunetLap(m.ki&&{ki:m.ki,en:en?.nev,folytat:()=>szunetKer(0),kilepo:kilepo(nez?.host)});return}
  if(m.t==='tele'){vegeVolt=true;jelez('');rajzol(hibaLap('Már nyolcan játszanak','Ebbe a játékba most nem fér be több ember.'));return}
  if(m.t==='bezar'){vegeVolt=true;szunetLap(null);jelez('');ules.ki('mcs-bent');rajzol([el('h1',{textContent:'Vége a játéknak'}),el('p',{textContent:'Az indító telefonon befejezték a játékot.'}),el('button',{className:'fo',textContent:'Rendben',onclick:ujra})]);return}
  if(m.t!=='v')return;const elozo=nez?.v+'|'+nez?.azon;nez=m;frissito=null;const uj=elozo!==m.v+'|'+m.azon;
  if(m.v!=='mc-vege')konfettiVege();
  // hang csak új képernyőnél szól, újracsatlakozáskor nem ismétlődik
  if(uj){const h=m.v==='mc-kerdes'||m.v==='mc-tipp'?'kerdes':m.v==='mc-terkep'?'tejossz':m.v==='mc-vege'?'gyoz':m.v==='mc-megold'&&m.jo!==undefined?(m.jo?'jo':'rossz'):m.hang;if(h)hang(h)}
  if(nezetek[m.v]){frissito=nezetek[m.v](m);return}
  const sav=m.ido&&idosav(m.maradt,m.ido);if(sav)frissito=x=>{if('mc'in x)sav.igazit(x.mc)};
  if(m.v==='mc-varo')varoLap(m);
  else if(m.v==='mc-bev'){lapos(el('h1',{textContent:'Foglaljátok el az országot!'}),terkep(m.gazda),el('p',{className:'mcs-mondat',textContent:'Jó válaszért megyét kapsz. A végén a legtöbb nyer!'}),allasLista(m.allas),sav?.e,
    m.host?el('button',{className:'fo',textContent:'Kezdjük!',onclick(){ebren();rezeg(20);kuld({t:'i',a:'tovabb',z:m.azon})}}):el('p',{className:'mct-jel',textContent:'Mindjárt kezdünk…'}));if(uj)rezeg(40)}
  else if(m.v==='mc-nez'){lapos(el('h2',{className:'mct-k',textContent:m.cim}),m.alcim&&el('p',{className:'mct-jel',textContent:m.alcim}),sav?.e,m.pontom&&pontMezok(m.pontom.most,m.pontom.ossz,m.pontom.tobben),terkep(m.gazda,m),allasLista(m.allas,m.aktiv))}
  else if(m.v==='mc-megold'){megoldLap(m,sav);if(uj)rezeg(m.jo===false?[80,50,80]:30)}
  else if(m.v==='mc-vege'){vegeLap(m);if(uj){rezeg([60,60,60,60,120]);if(m.nyertem)konfetti()}}}

// a győztes telefonján néhány másodpercig hull a konfetti
let konf=null,konfIdo=0;
function konfettiVege(){clearTimeout(konfIdo);konf?.remove();konf=null}
function konfetti(){konfettiVege();const sz=['#ffc83d','#e8434f','#3f8cf0','#34b36a','#fff8ea','#ff5fa2'];
  konf=el('div',{className:'mcs-konfetti','aria-hidden':'true'},...Array.from({length:70},(_,i)=>el('i',{style:`left:${Math.random()*100}%;background:${sz[i%sz.length]};animation-delay:${(Math.random()*1.6).toFixed(2)}s;animation-duration:${(2.2+Math.random()*1.8).toFixed(2)}s;--s:${(Math.random()*160-80)|0}px`})));
  document.body.append(konf);konfIdo=setTimeout(konfettiVege,6000)}

const chip=j=>el('em',{style:`--c:${j.szin}`,textContent:j.nev});
function megoldLap(m,sav){
  const sorok=m.tippek?[el('p',{className:'mcs-helyes',textContent:`A helyes válasz: ${m.helyes}`}),el('div',{className:'mcs-tippek'},...m.tippek.map(t=>el('div',{className:t.nyer?'nyer':'',style:`--c:${t.szin}`},
      el('b',{textContent:`${t.jel} ${t.nev}`}),...t.sorok.map(s=>el('span',{textContent:s})))))]
    :[el('div',{className:'mcs-valaszok'},...m.valaszok.map((s,i)=>el('div',{className:'mcs-v'+(i===m.helyesI?' jo':'')},el('b',{textContent:i===m.helyesI?'✔':'ABCD'[i]}),el('span',{textContent:s}),m.kik[i].length>0&&el('p',{},...m.kik[i].map(chip)))))];
  lapos(el('h2',{className:'mct-k mcs-kicsik',textContent:m.kerdes}),...sorok,el('div',{className:'mcs-mondat',role:'status'},m.sajat&&el('b',{textContent:m.sajat}),el('span',{textContent:m.mondat})),sav?.e,m.host&&tovabbGomb(m))}
// a megosztás gomb egy végeredményhez egyszer készül el (a képet előre rajzolja), a lap frissítésekor ugyanaz kerül vissza
let megoszto={azon:null,g:null};
function vegeLap(m){
  if(megoszto.azon!==m.azon)megoszto={azon:m.azon,g:megosztoGomb({jatek:'Megyecsata',cim:`Győzött: ${m.gyoztes}`,sorok:m.allas.map(s=>[s.nev,`${s.pont} pont`])})};
  lapos(el('h1',{className:'mcs-gyoz',textContent:m.cim}),terkep(m.gazda),allasLista(m.allas,m.allas.filter(s=>s.hely===1).map(s=>s.t)),m.sztar&&el('p',{className:'mct-jel',textContent:m.sztar}),
    m.host?el('button',{className:'fo',textContent:'Még egy csata',onclick(){ebren();rezeg(20);kuld({t:'i',a:'uj'})}}):el('p',{className:'mct-jel',textContent:`${m.indito} indíthat új csatát.`}),megoszto.g,kilepo(m.host),fomenu())}
function varoLap(m){const db=m.sorok.filter(s=>s.el).length;
  const sorok=el('ol',{className:'allasl mcs-varok'},...m.sorok.map(s=>el('li',{className:s.k===m.en?'en-sor':''},arc(s),el('b',{textContent:s.nev}),!s.el&&el('small',{textContent:'nincs vonalban'}))));
  if(!m.gazda){lapos(el('h1',{textContent:'Bent vagy!'}),el('p',{textContent:`Várjuk, hogy ${m.indito} elindítsa a játékot.`}),sorok,kilepo(false));return}
  // a QR-kód képként kerül ki, mert a rajzvásznat a telefon háttérben kiürítheti
  const q=el('img',{src:qrVaszon(m.cim,600).toDataURL(),alt:'QR-kód a csatlakozáshoz'});
  const kuldes=el('button',{className:'alacsony',textContent:'📨 Vagy küldd el üzenetben',async onclick(){try{if(navigator.share)await navigator.share({title:'Megyecsata',text:`Gyere megyecsatázni! Kód: ${m.kod}`,url:m.cim});else{await navigator.clipboard.writeText(m.cim);kuldes.textContent='Kimásoltam, illeszd be egy üzenetbe!'}}catch{}}});
  const g=lap.scrollTop;lapos(el('div',{className:'mcs-szint',role:'group',ariaLabel:'Milyen kérdések legyenek?'},...[['Könnyű kérdések',false],['Nehéz kérdések',true]].map(([f,v])=>el('button',{type:'button',className:v===m.nehez?'v':'','aria-pressed':String(v===m.nehez),textContent:f,onclick(){rezeg(15);kuld({t:'i',a:'nehez',v})}}))),
    el('h2',{textContent:'1. Hívd meg a többieket'}),el('p',{textContent:'Nyissák meg a telefonjukon a kamerát, és tartsák erre a képre:'}),el('div',{className:'qrh mcs-qr'},q),kuldes,el('p',{className:'kicsiszoveg',textContent:`Kód, ha kérdezik: ${m.kod}`,'data-kod':m.kod}),
    el('h2',{textContent:'2. Ha mindenki itt van, indítsd el'}),sorok,el('p',{className:'kicsiszoveg',textContent:db>4?`${csapatSzam(db)} csapatban fogtok játszani.`:'Legfeljebb nyolcan lehettek.'}),
    el('button',{className:db<2?'fo':'fo ragad',disabled:db<2,textContent:db<2?'Várunk még egy játékost':`Kezdjük! (${db} játékos)`,onclick(){ebren();kuld({t:'i',a:'indit'})}}),el('p',{className:'kicsiszoveg',textContent:'Ezt az oldalt ne zárd be, amíg játszotok!'}),kilepo(true));lap.scrollTop=g}

// ═══ az indító telefon: a játék menete ═══
async function gazda(nev,mentes=null){
  const hk=mentes?.tok||tok,jatekosok=new Map(),kapcsolat=new Map();// kulcs → játékos; kapcsolat → kulcs
  // S: minden, ami a folytatáshoz kell (ezt mentjük)
  const S=mentes?mentes.S:{f:'varo',jatek:Math.random().toString(36).slice(2,8),n:0,hatar:0,teljes:0,nehez:tar.ad(NEHEZSEG)!=='1'};
  let L=null,halo=null,kesz=false,turelem=0,utolso=Date.now(),idoKuld=0,takaritando=false;
  const K=()=>[...jatekosok.values()],azon=()=>`${S.jatek}-${S.n}`;
  if(mentes){for(const j of mentes.jatekosok)jatekosok.set(j.k,{...j,conn:null,el:j.k===hk});if(S.gazda){L=new Megyecsata(MEGYEK,S.cs);L.gazda=[...S.gazda]}}
  // aki most nincs vonalban, azt újratöltés vagy elalvás után még egy kicsit megvárjuk
  const var_=j=>j.el||Date.now()<turelem;
  const tagok=t=>K().filter(j=>j.t===t),bentTagok=t=>tagok(t).filter(var_);
  const egyedul=t=>tagok(t).length===1&&K().length<=4,csnev=t=>egyedul(t)?tagok(t)[0].nev:CSAPATOK[t].nev;
  const allas=()=>Array.from({length:S.cs},(_,t)=>({t,jel:CSAPATOK[t].jel,szin:CSAPATOK[t].szin,megye:L.megyei(t).length,pont:L.pont(t),
    nev:egyedul(t)?tagok(t)[0].nev:tagok(t).length?`${CSAPATOK[t].rovid}: ${tagok(t).map(j=>j.nev).join(', ')}`:CSAPATOK[t].nev})).sort((a,b)=>b.pont-a.pont||a.t-b.t);
  const beoszt=j=>{if(j.t!==null&&j.t!==undefined)return;j.t=Array.from({length:S.cs},(_,t)=>t).sort((a,b)=>tagok(a).length-tagok(b).length)[0];j.szin=CSAPATOK[j.t].szin};
  const ujJatekos=(k,nev)=>{const foglalt=new Set(K().map(j=>j.nev));let n=nev,x=2;while(foglalt.has(n))n=`${nev.slice(0,11)} ${x++}`;const fajok=FAJNEVEK.filter(a=>!K().some(j=>j.faj===a));
    const j={k,nev:n,faj:fajok.length?keveres(fajok)[0]:keveres(FAJNEVEK)[0],szin:SZINEK.find(c=>!K().some(x=>x.szin===c))||SZINEK[0],t:null,idle:0,jo:0,conn:null,el:true};jatekosok.set(k,j);if(S.f!=='varo')beoszt(j);return j};
  const ment=()=>{if(!halo)return;S.gazda=L?L.gazda:null;tar.be(MENTES,JSON.stringify({mentve:Date.now(),kod:halo.kod,tok:hk,S,jatekosok:K().map(({conn,el,...j})=>j)}))};

  // --- a nézetek
  const resz=(cim,alcim,o={})=>({v:'mc-nez',azon:azon(),cim,alcim,hang:o.hang||null,gazda:L.gazda,harc:S.harc??null,uj:S.uj??null,allas:allas(),aktiv:o.aktiv||[],...(o.sav?{maradt:Math.max(0,S.hatar-Date.now()),ido:S.teljes}:{})});
  function nezet(j){const host=j.k===hk,maradt=Math.max(0,S.hatar-Date.now()),a={azon:azon(),maradt,ido:S.teljes,host},solo=j.t!==null&&egyedul(j.t);
    if(S.f==='varo')return{v:'mc-varo',azon:azon(),en:j.k,sorok:K().map(x=>({k:x.k,nev:x.nev,faj:x.faj,szin:x.szin,el:x.el})),gazda:host,indito:jatekosok.get(hk).nev,...(host?{kod:halo.kod,cim:halo.cim,nehez:!!S.nehez}:{})};
    if(S.f==='bev')return{v:'mc-bev',...a,gazda:L.gazda,allas:allas()};
    const harcol=S.parbaj?.includes(j.t),csInfo={...CSAPATOK[j.t]};
    if(S.f==='kerdes')return{v:'mc-kerdes',azon:azon(),csapat:csInfo,kerdes:S.kerdes.k,valaszok:S.kerdes.v,maradt,ido:S.teljes/1000,en:S.valasz[j.k]?.v??null,harc:S.parbaj.length?harcol?'te':'masok':null};
    if(S.f==='tipp'){if(harcol)return{v:'mc-tipp',azon:azon(),csapat:csInfo,kerdes:S.kerdes.k,egyseg:S.kerdes.egyseg,maradt,ido:S.teljes/1000,en:S.valasz[j.k]?.v??null};
      return resz(`Döntetlen! Most tippel: ${nevsor(S.parbaj.map(csnev))}`,S.kerdes.k,{sav:true,aktiv:S.parbaj})}
    if(S.f==='felfed'){const v=S.valasz[j.k],talalt=v?.v===S.kerdes.jo;let mondat;
      if(!S.harcResz){const db=S.sor.filter(t=>t===j.t).length;
        mondat=db?(solo?`Foglalhatsz ${db} megyét!`:`A csapatod ${db} megyét foglalhat!`):S.sor.length?`Most foglal: ${nevsor([...new Set(S.sor)].map(csnev))}.`:'Most senki nem foglal megyét.'}
      else{const[t,vd]=S.parbaj;mondat=S.gy==='tipp'?'Döntetlen! Jön egy tippelős kérdés.':S.gy==='tamado'?`Sikerült a támadás: ${teljes(S.harc)} gazdát cserél!`:`A védő nyert: ${csnev(vd)} megtartja a megyét.`}
      return{v:'mc-megold',...a,kerdes:S.kerdes.k,valaszok:S.kerdes.v,helyesI:S.kerdes.jo,jo:!!talalt,sajat:!v?'Most nem válaszoltál.':talalt?'Jó válasz!':'Ez most nem jött be.',mondat,
        kik:S.kerdes.v.map((_,i)=>K().filter(x=>S.valasz[x.k]?.v===i).map(x=>({nev:x.nev,szin:CSAPATOK[x.t].szin})))}}
    if(S.f==='tippfelfed'){const nyer=S.gy==='tamado'?S.parbaj[0]:S.parbaj[1];
      return{v:'mc-megold',...a,jo:harcol?nyer===j.t:undefined,kerdes:S.kerdes.k,helyes:`${szam(S.kerdes.sz)} ${S.kerdes.egyseg}`,mondat:`Közelebb volt: ${csnev(nyer)}.`,
        tippek:S.parbaj.map(t=>({nev:csnev(t),jel:CSAPATOK[t].jel,szin:CSAPATOK[t].szin,nyer:t===nyer,sorok:tagok(t).map(x=>`${egyedul(t)?'Tippje':x.nev}: ${S.valasz[x.k]?szam(S.valasz[x.k].v):'nem tippelt'}`)}))}}
    if(S.f==='valaszt'){const w=S.valaszto,valaszto=jatekosok.get(w.j);
      if(w.j===j.k)return{v:'mc-terkep',azon:azon(),csapat:csInfo,cim:w.tamad?(solo?'Melyik megyét támadod meg?':'Melyik megyét támadjátok meg?'):'Válassz egy megyét!',tamad:w.tamad,lehet:w.lehet,gazda:L.gazda,szinek:CSAPATOK.map(c=>c.szin),maradt};
      const nek=w.t===j.t&&valaszto;
      return resz(nek?`${valaszto.nev} választ nektek!`:`Most választ: ${valaszto?valaszto.nev:csnev(w.t)}`,nek?'Súghatsz neki, hangosan is!':w.tamad?'Kiválasztja, kit támad meg.':'Kiválaszt egy megyét.',{sav:true,aktiv:[w.t]})}
    if(S.f==='hirdet')return{...resz(S.hir.cim,S.hir.alcim,{aktiv:S.hir.aktiv,hang:S.hir.hang}),pontom:S.hir.most&&j.t!==null?{most:S.hir.most[j.t]||0,ossz:L.pont(j.t),tobben:!solo}:null};
    if(S.f==='csataelott')return resz('Jön a csata!',`Most el lehet venni egymás megyéit. ${S.korok} támadás lesz.`,{sav:true});
    if(S.f==='tamad'){const[t,vd]=S.parbaj;return resz(`⚔️ Támad: ${csnev(t)}. Védekezik: ${csnev(vd)}.`,`${S.i+1}. csata a ${S.korok}-ból: ${teljes(S.harc)}`,{aktiv:S.parbaj,sav:true})}
    // vége
    const{sor,sztar,legjobb}=S.eredm,elsok=sor.filter(s=>s.hely===1),enyem=elsok.some(s=>s.t===j.t);
    return{v:'mc-vege',azon:azon(),host,nyertem:enyem,gyoztes:nevsor(elsok.map(s=>csnev(s.t))),indito:jatekosok.get(hk).nev,gazda:L.gazda,
      cim:elsok.length>1?'Holtverseny az élen!':enyem?(solo?'Te nyertél! 🏆':'A csapatod nyert! 🏆'):`Győztes: ${csnev(elsok[0].t)} 🏆`,
      allas:sor.map(s=>({...allas().find(x=>x.t===s.t),hely:s.hely})),sztar:sztar.length?`Legtöbbet tudta: ${nevsor(sztar)} (${legjobb} jó válasz)`:''}}
  const kuldNeki=(j,d)=>{if(d.t==='v')d.host=j.k===hk;if(j.k===hk)mutat(d);else if(j.conn&&j.el)halo.kuld(j.conn,d)};
  const szunUz=j=>kuldNeki(j,{t:'szun',ki:S.szun||null});
  const szolj=j=>{if(S.f!=='varo')beoszt(j);const c=L&&j.t!==null?{jel:CSAPATOK[j.t].jel,nev:CSAPATOK[j.t].nev,szin:CSAPATOK[j.t].szin,egyedul:egyedul(j.t)}:null;
    kuldNeki(j,{t:'te',k:j.k,nev:j.nev,faj:j.faj,szin:j.szin,csapat:c,pont:c?L.pont(j.t):0});kuldNeki(j,{t:'v',...nezet(j)});szunUz(j)};
  const mind=()=>K().forEach(szolj);

  // a mesélő csak az indító telefonján szól, hogy egy szobában ne beszéljen egyszerre több telefon
  const mesel=(cs,o)=>{if(!nema)setTimeout(()=>{if(!nema&&!vegeVolt)mcMondd(cs,o)},350)};

  // --- a menet: minden szakasznak határideje van, így senkire nem kell a végtelenségig várni
  function lep(f,ms){S.f=f;S.n++;S.teljes=ms;S.hatar=ms?Date.now()+ms:0;idoKuld=Date.now();ment();mind()}
  // most: csapatonként mennyit hozott vagy vitt az imént gazdát cserélt megye
  const hirdet=(cim,alcim,ms,aktiv=[],h=null,most=null)=>{S.hir={cim,alcim,aktiv,hang:h,most};lep('hirdet',ms)};
  const pontok=()=>Array.from({length:S.cs},(_,t)=>L.pont(t)),valtozas=tesz=>{const e=pontok();tesz();return pontok().map((p,t)=>p-e[t])};
  function huz(mind,elotag){let volt=[];try{volt=JSON.parse(tar.ad(KERDESVOLT))||[]}catch{}let l=mind.map((_,i)=>elotag+i).filter(k=>!volt.includes(k));if(!l.length){volt=volt.filter(k=>k[0]!==elotag);l=mind.map((_,i)=>elotag+i)}
    const k=l[Math.random()*l.length|0];volt.push(k);tar.be(KERDESVOLT,JSON.stringify(volt));return mind[+k.slice(1)]}
  // nehéz módban minden negyedik kérdés azért könnyebb, hogy mindenkinek legyen sikerélménye
  const nehezJon=()=>S.nehez&&Math.random()<.75;
  function ujKerdes(parbaj=[]){const q=nehezJon()?huz(NEHEZ,'n'):huz(VALASZTOS,'v'),v=keveres(q.v);S.kerdes={k:q.k,v,jo:v.indexOf(q.v[0])};S.valasz={};S.parbaj=parbaj;S.kezdes=Date.now();if(!parbaj.length){S.uj=null;S.harc=null}lep('kerdes',IDO.kerdes);mesel('kerdes',{esely:.5})}
  function ujTipp(){const q=nehezJon()?huz(NEHEZTIPP,'u'):huz(TIPPELOS,'t');S.kerdes={k:q.k,sz:q.sz,egyseg:q.egyseg};S.valasz={};lep('tipp',IDO.tipp);mesel('tipp',{fontos:true})}
  const figyel=kik=>{for(const j of kik)if(j.el)j.idle=S.valasz[j.k]?0:j.idle+1};
  function felfed(){figyel(K());
    const e=Array.from({length:S.cs},(_,t)=>{const l=tagok(t).filter(j=>j.el||S.valasz[j.k]),jok=l.filter(j=>S.valasz[j.k]?.v===S.kerdes.jo);S.joDb[t]+=jok.length;for(const j of jok)j.jo++;
      return{arany:l.length?jok.length/l.length:0,ido:jok.length?jok.reduce((s,j)=>s+S.valasz[j.k].ido,0)/jok.length:1e9}});
    S.e=e;if(S.harcResz)S.gy=L.parbaj(e[S.parbaj[0]],e[S.parbaj[1]]);else S.sor=L.valasztasok(L.rangsor(e));lep('felfed',IDO.felfed);
    if(!S.harcResz){const v=Object.values(S.valasz),jok=v.filter(x=>x.v===S.kerdes.jo).length,fo=K().filter(j=>j.el||S.valasz[j.k]).length;mesel(!jok?'senki':jok===fo?'mindenki':jok*2>=fo?'sok-jo':'keves-jo',{fontos:true})}}
  function kovValasztas(){const t=S.sor.shift();if(t===undefined||!L.szabad().length)return S.harcResz||!L.szabad().length?tovabbMenet():ujKerdes();valaszt(t,L.valaszthato(t),false)}
  function valaszt(t,lehet,tamad){const l=bentTagok(t),j=l.length?l[S.valasztott[t]++%l.length]:null;S.valaszto={t,j:j?.k??null,lehet,tamad};S.uj=null;S.harc=null;S.parbaj=[];
    lep('valaszt',!j?IDO.gep:j.idle>=2?IDO.lassu:IDO.valaszt);if(j&&!j.el)S.hatar=Math.min(S.hatar,Math.max(turelem,Date.now()+5000))}
  function valasztva(m){const{t,j,lehet,tamad}=S.valaszto,v=j&&jatekosok.get(j),gep=m===null;
    // ha nem választott, a gép dönt: a legtöbbet érő, egyébként véletlen
    if(gep)m=keveres(lehet).sort((a,b)=>L.ertek(b)-L.ertek(a))[0];if(v)v.idle=gep?v.idle+1:0;
    const miert=gep&&v?`${v.nev} nem választott, a gép döntött. `:'';
    if(!tamad){const most=valtozas(()=>L.foglal(t,m));S.uj=m;hirdet(`${teljes(m)} gazdát talált!`,`${miert}Új gazdája: ${csnev(t)}${m===BP?' (3 pont ★)':''}`,IDO.hirdet,[t],'foglal',most);if(gep&&v)mesel('lassu',{fontos:true});else if(m===BP)mesel('budapest',{fontos:true});else mesel('foglal',{esely:.6});return}
    S.harc=m;S.parbaj=[t,L.gazda[m]];lep('tamad',IDO.tamad);if(gep&&v)mesel('lassu',{fontos:true});else mesel('tamad',{esely:.8})}
  function tovabbMenet(){if(S.harcResz)return kovTamadas();if(!L.szabad().length){S.harcResz=true;S.korok=csataKorok(S.cs);S.i=-1;S.sorrend=[];S.uj=null;S.harc=null;S.parbaj=[];lep('csataelott',IDO.csataelott);return mesel('csata',{fontos:true})}if(S.sor.length)return kovValasztas();ujKerdes()}
  function kovTamadas(){while(++S.i<S.korok){if(!S.sorrend.length)S.sorrend=L.tamadoSorrend();const t=S.sorrend.shift(),cel=L.celpontok(t);if(!cel.length||!bentTagok(t).length)continue;return valaszt(t,cel,true)}jatekVege()}
  function csataEredmeny(gy){const[t,v]=S.parbaj,m=S.harc,most=valtozas(()=>{if(gy==='tamado'){L.foglal(t,m);S.uj=m}});S.harc=null;S.parbaj=[];
    hirdet(gy==='tamado'?`${teljes(m)} elesett!`:`${teljes(m)} megmaradt!`,gy==='tamado'?`Új gazdája: ${csnev(t)}`:`Megvédte: ${csnev(v)}`,IDO.eredmeny,[gy==='tamado'?t:v],'foglal',most);mesel(gy==='tamado'?'elesett':'megvedte',{fontos:true})}
  function jatekVege(){const legjobb=Math.max(0,...K().map(j=>j.jo));S.eredm={sor:L.helyezes(S.joDb),legjobb,sztar:legjobb?K().filter(j=>j.jo===legjobb).map(j=>j.nev):[]};S.uj=null;S.harc=null;S.parbaj=[];lep('vege',0);mesel('gyoztes',{fontos:true})}
  function lejart(){const f=S.f;
    if(f==='bev')ujKerdes();
    else if(f==='kerdes')felfed();
    else if(f==='felfed'){if(!S.harcResz){if(!S.sor.length)hirdet('Most senki nem foglal.','Jön a következő kérdés!',IDO.senki),mesel('senki-nem-foglal',{esely:.5});else kovValasztas()}else if(S.gy==='tipp')ujTipp();else csataEredmeny(S.gy)}
    else if(f==='tipp'){figyel(S.parbaj.flatMap(tagok));const tipp=t=>tagok(t).filter(j=>S.valasz[j.k]).map(j=>S.valasz[j.k].v);S.gy=L.tippDont(tipp(S.parbaj[0]),tipp(S.parbaj[1]),S.kerdes.sz).gyoz;lep('tippfelfed',IDO.tippfelfed)}
    else if(f==='tippfelfed')csataEredmeny(S.gy);
    else if(f==='valaszt')valasztva(null);
    else if(f==='hirdet')tovabbMenet();
    else if(f==='csataelott')kovTamadas();
    else if(f==='tamad')ujKerdes(S.parbaj)}
  function indit(){const bent=K().filter(j=>j.el);
    for(const j of K())if(!j.el&&j.k!==hk)jatekosok.delete(j.k);
    if(bent.length<2){if(S.f==='vege'){S.f='varo';L=null;S.hatar=0;for(const j of K())j.t=null;ment();mind()}return}
    S.cs=csapatSzam(bent.length);L=new Megyecsata(MEGYEK,S.cs);keveres(bent).forEach((j,i)=>{j.t=i%S.cs;j.szin=CSAPATOK[j.t].szin;j.idle=0;j.jo=0});
    Object.assign(S,{jatek:Math.random().toString(36).slice(2,8),joDb:Array(S.cs).fill(0),valasztott:Array(S.cs).fill(0),harcResz:false,sor:[],parbaj:[],valasz:{},uj:null,harc:null,eredm:null});lep('bev',IDO.bev)}
  function kilep(){elhallgat();for(const id of kapcsolat.keys())halo.kuld(id,{t:'bezar'});tar.ki(MENTES);ules.ki('mcs-host');ules.ki('mckod');vegeVolt=true;window.onbeforeunload=null;setTimeout(ujra,400)}

  // szünet: áll az óra, addig csak a folytatás és a kilépés számít
  function szunetel(nev){if(!!nev===!!S.szun||nev&&!(S.f!=='varo'&&S.f!=='vege'))return;S.szun=nev||null;
    if(nev){ment();K().forEach(szunUz)}else{turelem=Math.max(turelem,Date.now()+8000);ment();mind();}}

  function tett(j,d){const gz=j.k===hk;
    if(d.a==='kilep'){if(gz)return kilep();for(const[id,k]of kapcsolat)if(k===j.k)kapcsolat.delete(id);j.el=false;if(S.f==='varo'){jatekosok.delete(j.k);ment();mind()}return}
    if(d.a==='szunet')return szunetel(d.v?j.nev:null);if(S.szun)return;
    if(d.a==='nehez'){if(gz&&S.f==='varo'){S.nehez=!!d.v;tar.be(NEHEZSEG,d.v?'0':'1');ment();mind()}return}
    if(d.a==='indit'){if(gz&&S.f==='varo')indit();return}
    if(d.a==='uj'){if(gz&&S.f==='vege')indit();return}
    if(d.z!==azon())return;
    if(d.a==='tovabb'){if(gz&&['bev','felfed','tippfelfed'].includes(S.f))lejart();return}
    if(d.a==='mc-v'&&S.f==='kerdes'&&!S.valasz[j.k]&&[0,1,2,3].includes(d.v)){S.valasz[j.k]={v:d.v,ido:Date.now()-S.kezdes};ment()}
    else if(d.a==='mc-t'&&S.f==='tipp'&&S.parbaj.includes(j.t)&&Number.isFinite(d.v)){S.valasz[j.k]={v:d.v};ment()}
    else if(d.a==='mc-m'&&S.f==='valaszt'&&S.valaszto.j===j.k&&S.valaszto.lehet.includes(d.v))valasztva(d.v)}
  // ha mindenki válaszolt, akire várunk, nem telik ki az egész idő
  function siettet(m){if(S.f!=='kerdes'&&S.f!=='tipp')return;
    const kell=K().filter(j=>var_(j)&&(!S.parbaj.length||S.parbaj.includes(j.t))),hianyzik=kell.filter(j=>!S.valasz[j.k]);let ms=null;
    if(!kell.length)ms=3000;
    else if(!hianyzik.length)ms=S.f==='kerdes'&&S.parbaj.length&&K().some(j=>var_(j)&&!S.valasz[j.k]&&j.idle<2)?5000:600;
    // aki kétszer egymás után nem válaszolt, arra már nem várunk sokat
    else if(Object.keys(S.valasz).length&&hianyzik.every(j=>j.idle>=2))ms=5000;
    if(ms!==null)S.hatar=Math.min(S.hatar,m+ms)}
  // óra: ha ez a telefon elaludt, ébredéskor a hátralévő idő onnan megy tovább, ahol megállt
  setInterval(()=>{if(!kesz||vegeVolt)return;const m=Date.now();if(S.szun){const e=m-utolso;if(S.hatar)S.hatar+=e;if(S.kezdes)S.kezdes+=e;utolso=m;if(m-idoKuld>=1000){idoKuld=m;ment()}return}
    if(m-utolso>3000){if(S.hatar)S.hatar+=m-utolso;turelem=Math.max(turelem,m+8000)}utolso=m;
    if(takaritando&&m>=turelem){takaritando=false;if(S.f==='varo'){for(const j of K())if(!j.el&&j.k!==hk)jatekosok.delete(j.k);ment();mind()}}
    if(S.f==='varo'||S.f==='vege')return;siettet(m);
    if(m>=S.hatar)lejart();else if(m-idoKuld>=1000){idoKuld=m;for(const j of K())kuldNeki(j,{t:'x',mc:S.hatar-m});ment()}},200);

  const ki=id=>{const k=kapcsolat.get(id);kapcsolat.delete(id);const j=jatekosok.get(k);if(!j||j.conn!==id)return;j.el=false;
    if(S.f==='varo'){jatekosok.delete(k);ment();mind()}else if(S.f==='valaszt'&&S.valaszto.j===k)S.hatar=Math.min(S.hatar,Date.now()+5000)};
  const kez={allapot:ok=>jelez(ok?'':'Csatlakozom…'),be(){},ki,mindKi(){[...kapcsolat.keys()].forEach(ki)},
    uz(id,d){if(!kesz)return;if(d.t==='be'){const k=String(d.k||'').slice(0,40),n=String(d.nev||'').trim().slice(0,14);if(!k||!n||k===hk)return;
        let j=jatekosok.get(k)||K().find(x=>x.k!==hk&&!x.el&&x.nev.toLowerCase()===n.toLowerCase());
        if(!j){if(K().filter(x=>x.el).length>=MAX){halo.kuld(id,{t:'tele'});return}j=ujJatekos(k,n)}
        j.conn=id;j.el=true;kapcsolat.set(id,j.k);ment();if(S.f==='varo')mind();else szolj(j);return}
      const j=jatekosok.get(kapcsolat.get(id));if(j&&d.t==='i')tett(j,d)}};
  if(!mentes)ujJatekos(hk,nev);kuld=d=>setTimeout(()=>tett(jatekosok.get(hk),d),0);
  rajzol([el('p',{className:'kozep',textContent:mentes?'Visszaállítom a játékot…':'Elindítom a játékot…'})]);
  jelez('Csatlakozom…');
  if(mentes)ules.be('mckod',mentes.kod);else ules.ki('mckod');
  // újratöltés után a közvetítő egy ideig még foglaltnak láthatja a kódot, ezért ilyenkor tovább várunk
  const megall=varakozas(()=>{jelez('');rajzol(hibaLap(...NINCSNET))},mentes?90000:10000),allapot=kez.allapot;
  kez.allapot=ok=>{allapot(ok);if(!ok||kesz||!halo)return;kesz=true;megall();ules.be('mcs-host','1');utolso=Date.now();
    if(mentes){turelem=Date.now()+15000;takaritando=true;if(S.hatar)S.hatar=Date.now()+S.teljes}ment();mind()};
  halo=await gazdaHalo(kez,{peer:true,oldal:'megyecsata.html',kulcs:'mckod'});
  window.onbeforeunload=e=>{if(S.f!=='varo'&&S.f!=='vege')e.preventDefault()};
}

// ═══ a csatlakozó telefon ═══
async function csatlakozo(nev){
  rajzol([el('p',{className:'kozep',textContent:'Csatlakozom… Ha sokáig tart, nézd meg, nyitva van-e a játék az indító telefonján.'})]);
  const kod=location.hash.slice(1).toUpperCase();let volt=false;
  const megall=varakozas(()=>rajzol(hibaLap(...NINCSJATEK)));
  const halo=await telefonHalo({allapot(ok){if(vegeVolt)return;jelez(ok?'':'Újracsatlakozom…');if(ok){megall();setTimeout(()=>kuld({t:'be',k:tok,nev}),0)}},
    uz(m){if(m.t==='v'&&!volt){volt=true;ules.be('mcs-bent',kod)}mutat(m)},hiba:s=>rajzol([el('p',{className:'kozep',textContent:s})])},{peer:true});
  kuld=d=>halo.kuld(d)}

// ═══ kezdőlap ═══
// Egy mező és egy nagy gomb. Aki linkkel vagy QR-kóddal jött, csak a nevét írja be; a kód beírása csak kérésre jön elő.
const mentettAllas=()=>{try{const m=JSON.parse(tar.ad(MENTES));return m&&m.kod&&Date.now()-m.mentve<3*3600e3?m:null}catch{return null}};
function folytatas(m){const en=m.jatekosok.find(j=>j.k===m.tok);
  rajzol([el('h1',{textContent:'Megyecsata'}),el('p',{textContent:`${en?.nev||''}, van egy félbehagyott játékod.`}),
    el('button',{className:'fo',textContent:'Folytatom a játékot',onclick(){ebren();gazda(null,m)}}),
    el('button',{className:'alacsony',textContent:'Új játékot indítok',onclick(){tar.ki(MENTES);ules.ki('mckod');kezdo()}}),fomenu()])}
function kezdo(kodot=false){const kod=location.hash.slice(1).toUpperCase(),beir=!kod&&kodot;
  const nevM=el('input',{placeholder:'Ide írd a neved',maxLength:14,value:tar.ad('szonev')||'',autocomplete:'off',enterKeyHint:'go',ariaLabel:'A neved'}),
    kodM=beir&&el('input',{placeholder:'Ide írd a 6 betűs kódot',maxLength:6,autocomplete:'off',autocapitalize:'characters',enterKeyHint:'go',ariaLabel:'Kód'}),
    baj=el('p',{className:'hiba',role:'alert',hidden:true});
  const hiba=(s,m)=>{baj.textContent=s;baj.hidden=false;m.focus()};
  const mehet=()=>{const n=nevM.value.trim();if(!n)return hiba('Előbb írd be a neved!',nevM);
    if(beir){const k=kodM.value.trim().toUpperCase();if(k.length!==6)return hiba('A kód 6 betű vagy szám. Nézd meg az indító telefonján!',kodM);history.replaceState(null,'','#'+k)}
    ebren();tar.be('szonev',n);if(kod||beir)csatlakozo(n);else gazda(n)};
  for(const m of [nevM,kodM])m&&m.addEventListener('keydown',e=>{if(e.key==='Enter')mehet()});
  rajzol([el('h1',{textContent:'Megyecsata'}),el('p',{textContent:kod||beir?'Írd be a neved, és már játszhatsz is!':'Foglaljátok el Magyarországot kvízkérdésekkel! Mindenki a saját telefonján játszik.'}),
    nevM,kodM,baj,el('button',{className:'fo',textContent:kod||beir?'Beszállok!':'Új játékot indítok',onclick:mehet}),
    !kod&&el('button',{className:'alacsony',textContent:beir?'← Vissza':'Kódot kaptam valakitől',onclick(){kezdo(!beir)}}),fomenu()])}
addEventListener('hashchange',()=>location.reload());
{const m=mentettAllas(),hash=location.hash.slice(1).toUpperCase(),nevem=tar.ad('szonev');
  if(m&&(!hash||hash===m.kod)){history.replaceState(null,'',location.pathname+location.search);
    // ugyanabban az ablakban töltődött újra: kérdés nélkül folytatja
    if(ules.ad('mcs-host'))gazda(null,m);else if(m.S.f!=='vege')folytatas(m);else kezdo()}
  else if(hash&&nevem&&ules.ad('mcs-bent')===hash)csatlakozo(nevem);
  else kezdo()}
window.__megy=true;window.__mutat=mutat;

import {meresMegnyitas} from '../meres.js';meresMegnyitas('/telefonos-megyecsata');
