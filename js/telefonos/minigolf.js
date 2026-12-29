// Szabotázs minigolf tévé és laptop nélkül: egyedül (három gépi ellenféllel) vagy 2–4 telefonon.
// Az indító telefon vezeti a játékot (nála fut a fizika), a többiek a kapott állást rajzolják. A pályák, a fizika,
// a 3D rajz és a hangok a tévés játékéi; itt csak a menet és a telefonos kép készül.
import * as T from '../../vendor/three.module.js';import * as H from '../hang.js';import {motor,meretez,jel} from '../vilag.js';import {arckep,FAJNEVEK} from '../allatok.js';
import {gazdaHalo,telefonHalo} from '../halo.js';import {qrVaszon} from '../qr.js';
import {Golf,PALYAK,SORREND,CSAPDAK,CSAPDAPONT,HARAP,veletlenHely,legkozelebbi} from '../jatekok/minigolf-logika.js';import {Szin} from '../jatekok/minigolf-szin.js';
import {minigolf as nezetek} from '../jatekok/minigolf-telefon.js';import * as HG from '../jatekok/minigolf-hang.js';
import {el,keveres,rezeg,ebren,kepernyo,ujra,kilep,varakozas,hibaLap,NINCSJATEK,NINCSNET,mentes,felbehagyott,folytatasJelzo,TARTAS,fomenu,szunetLap} from './alap.js';
import {megosztoGomb} from './megosztas.js';import {pontMezok,pontOszlop} from './pontok.js';
const tarolo=mentes('minigolf','golfkod');

const $=id=>document.getElementById(id),lap=$('lap'),ter=$('ter'),vaszon=$('vaszon'),lapozo=$('lapozo');
const{rajzol,veg,idozit}=kepernyo(lap);
const tar={ad(k){try{return localStorage.getItem(k)}catch{return null}},be(k,v){try{localStorage.setItem(k,v)}catch{}}};
let tok=tar.ad('golftok');if(!tok){tok=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('');tar.be('golftok',tok)}
const GEP=[['Döme','jegesmedve','#8fe3ff'],['Manci','nyuszi','#ff9ed8'],['Bubu','koala','#c98a4b']],SZIN_EMBER=['#ffb81f','#39c46b','#9b6bff','#ff6a3d'],MAXFO=4,LERAKIDO=35;
const fajok=FAJNEVEK.filter(f=>!GEP.some(g=>g[1]===f));let enFaj=tar.ad('golffaj');if(!fajok.includes(enFaj))enFaj=fajok[Math.random()*fajok.length|0];
// a kezdő pálya sorszáma: 0 = az 1. pályától (alap), 14 = csak a 15.
let kezdoPalya=Math.max(0,Math.min(SORREND.length-1,Math.floor(Number(tar.ad('golfkezd'))||0))),db=SORREND.length;

// ═══════════ NÉZET: amit ez a telefon mutat (egyedül, indítóként és csatlakozóként ugyanaz) ═══════════
let R,szin,g=null,fazis='menu',palya=0,sorszam=0,enId='en',tobben=false,gazdaVagyok=true,kuld=()=>{},frissito=null,mutatott=null,utVar=null,cel=null,nevsor=[];
let inditoNev='az indító',utolsoAllas=0,allJelez=false,autoIg=0,autoGomb=null,elozoS=null,indult=false;
const api={H,keveres,bemond:(s,ms)=>hir(s,ms)};
let hirIdo=0;function hir(s,ms=2200){const e=$('hir');e.textContent=s;e.hidden=false;clearTimeout(hirIdo);hirIdo=setTimeout(()=>e.hidden=true,ms)}
const jelez=s=>{const e=$('vonal');e.hidden=!s;e.textContent=s||''};
const P=()=>PALYAK[palya];
const jatekos=id=>nevsor.find(a=>a.id===id),nev=id=>id===enId?'Te':jatekos(id)?.nev||'Valaki';
const lapozas=(...gy)=>{lapozo.replaceChildren(...gy.filter(Boolean));lapozo.hidden=false;lapozo.scrollTop=0};
const arc=(j,sz=j.szin)=>el('img',{src:arckep(j.faj,sz),alt:'',stilus:`background:${sz}`});

// --- a kamera: álló telefonon a pálya hossza függőlegesen látszik (balról a lyuk felé nézünk), fekvőn mint a tévén
let allo=true,kamKulcs='';const CEL=new T.Vector3(),V=new T.Vector3();let kamPoz=new T.Vector3();
function kamera(){const w=ter.clientWidth,h=ter.clientHeight;if(!w||!h)return;const kulcs=w+'x'+h+':'+palya;const c=szin.cam;
  if(kulcs!==kamKulcs){kamKulcs=kulcs;meretez(w,h);allo=h>w*.95;c.aspect=w/h;c.fov=36;c.updateProjectionMatrix();
    const xs=P().szel.map(q=>q[0]),zs=P().szel.map(q=>q[1]),x0=Math.min(...xs)-.7,x1=Math.max(...xs)+.7,z0=Math.min(...zs)-.7,z1=Math.max(...zs)+.7;CEL.set((x0+x1)/2,0,(z0+z1)/2);
    const d=.3,irany=allo?new T.Vector3(-Math.sin(d),Math.cos(d),0):new T.Vector3(0,Math.cos(d),Math.sin(d));
    const pontok=[];for(const x of [x0,x1])for(const z of [z0,z1])for(const y of [0,1.4])pontok.push([x,y,z]);
    // felül és alul marad egy sáv a feliratoknak
    const fent=1-Math.min(.2,100/h),lent=-1+Math.min(.16,80/h);let a=10,b=400;
    for(let i=0;i<30;i++){const t=(a+b)/2;c.position.copy(CEL).addScaledVector(irany,t);c.lookAt(CEL);c.updateMatrixWorld();
      pontok.every(p=>{V.set(...p).project(c);return Math.abs(V.x)<.97&&V.y<fent&&V.y>lent})?b=t:a=t}
    kamPoz.copy(CEL).addScaledVector(irany,b)}
  c.fov=36;c.updateProjectionMatrix();c.position.copy(kamPoz);c.lookAt(CEL)}

// --- a telefonos nézetek ugyanazok, mint tévés játéknál; az üzeneteiket itt kapjuk el
// álló képen a képernyő felfelé iránya a pályán a +x, jobbra a +z
const vilag=(x,y)=>allo?[-y,x]:[x,y];
function uzenet(a,d={}){const b=g?.j(enId);
  if(fazis==='lerak'){if(a==='rak')kuld({a:'rak',tip:d.tip,x:d.x,y:d.y,pi:sorszam});if(a==='rakkesz'){H.hang('szavazat');kuld({a:'rakkesz',pi:sorszam})}return}
  if(!b)return;if(a==='hogyall'){szolj(true);return}if(fazis!=='megy')return;
  if(a==='huz'){const[x,z]=vilag(d.x,d.y);szin.nyil(enId,x,z,g.uthet(b)?d.p:0)}
  if(a==='ut'){const[x,z]=vilag(d.x,d.y);szin.nyil(enId,0,0,0);if(d.p>0&&g.uthet(b)){mutatott='gurul';utVar={utes:b.utes,ig:performance.now()+1200};kuld({a:'ut',x:+x.toFixed(4),y:+z.toFixed(4),p:d.p,pi:sorszam})}else szolj(true)}
  if(a==='hogolyo'&&b.bent)kuld({a:'hogolyo',pi:sorszam})}
const eszk={el,fejlec:()=>el('span'),rajzol:(gy,fix)=>rajzol(gy,fix),be:uzenet,kormanyoz:(a,d)=>uzenet(a,d),rezeg,idozit,veg,ebren,lap,allo:()=>innerHeight>=640&&ter.clientHeight>ter.clientWidth,ujj:true},nezet=nezetek(eszk);

const allapot=b=>g.vege||fazis!=='megy'?(b.bent?'bent':'vege'):b.bent?'bent':b.ki?'kint':g.t<b.ragad?'ragad':g.uthet(b)?'mehet':'gurul';
function szolj(mindig){const b=g?.j(enId);if(!b)return;const a=allapot(b);
  if(utVar){if(a==='mehet'&&b.utes===utVar.utes&&performance.now()<utVar.ig)return;utVar=null}// az ütés még úton van az indító telefonjára
  if(!mindig&&a===mutatott)return;mutatott=a;frissito?.({all:a,...(a==="bent"?{cim:b.bent===1?'Első vagy!':`Célba értél: ${b.bent}. hely!`,szoveg:"Bökj bárhova, és hógolyót dobsz valakire!"}:a==="vege"?{szoveg:"Mindjárt jön az eredmény."}:a==="var"?{szoveg:"Nézd a pályát!"}:{})})}

function fejlec(){$('fej').hidden=false;$('pnev').textContent=`${sorszam+1}/${SORREND.length} · ${P().nev}`;const j=jatekos(enId);$('allas').textContent=`${j?.ossz||0} pont`;$('allas').style.background=j?.szin||'';$('ido').textContent=''}
const ujGolf=(p,sor,cs)=>new Golf(p,sor.map(a=>({id:a.id,robot:!!a.robot,ugyes:.1})),cs,{ido:75});
function ujPalya(m){vegeVan=false;$('szunet').hidden=false;palya=m.palya;sorszam=m.sorszam;db=m.db||SORREND.length;nevsor=m.sorrend;cel=null;mutatott=null;utVar=null;kamKulcs='';lapozo.hidden=true;lap.hidden=false;szin.palya(palya);szin.ures();szin.jatekosok(nevsor);
  if(!gazdaVagyok)g=ujGolf(palya,nevsor,[])}

function lerakNezet(m){ujPalya(m);fazis='lerak';if(gazdaVagyok)g=G;fejlec();rajzol([]);lap.classList.add('alap');
  frissito=nezet({v:'minigolf',mod:'rak',palya,tip:m.tip,hely:m.hely,kesz:m.kesz,maradt:m.maradt});lap.classList.add('alap');
  if(gazdaVagyok){H.zene('kivanunk');HG.mond(api,'palya'+(palya+1),{fontos:true,felirat:false})}}
function rajtNezet(m){if(fazis!=='lerak'||m.sorszam!==sorszam||m.palya!==palya||m.vissza){ujPalya(m);if(gazdaVagyok)g=G}// menet közben visszajövő telefon
  fazis='rajt';g=gazdaVagyok?G:ujGolf(palya,nevsor,m.cs);cel=null;lapozo.hidden=true;lap.hidden=false;fejlec();szin.ujra();szin.csapdak(g.cs);
  rajzol([]);frissito=nezet({v:'minigolf',mod:'ut',all:'var',szoveg:'Nézd a pályát!'});lap.classList.remove('alap');HG.hallgass();if(!m.vissza){hir('Vigyázz, a dobozok csapdákat rejtenek!',1600);H.hang('rajt')}}
function megyNezet(){if(fazis!=='rajt')return;fazis='megy';mutatott=null;utolsoAllas=performance.now();elozoS=null;if(gazdaVagyok){H.zene('csengo');HG.mond(api,'rajt')}szolj(true)}

function esemenyek(l){let kopp=0;for(const e of l){const b=e.b?g.j(e.b):null,en=e.b===enId;if(e.b&&!b)continue;
  if(e.t==='ut'){szin.nyil(b.id,0,0,0);HG.effekt(api,'utes',e.p,40);szin.por(b.x,b.z,3+e.p*8)}
  if((e.t==='fal'||e.t==='koccan')&&!kopp++){H.hang(e.t==='fal'?'hoki-fal':'hoki-koppan');if(e.t==='fal'&&e.v>9)szin.por(b.x,b.z,5)}
  if(e.t==='gumi'){if(P().kor[e.k])szin.koccan(P().kor[e.k]);HG.effekt(api,'ugrato',0,160)}
  if(e.t==='huppan'){H.hang('puff');szin.por(b.x,b.z,10)}
  if(e.t==='kint'){H.hang('hoember');szin.por(b.x,b.z,30,{ero:5,fel:8,m:.3,elet:1.1});hir(en?(e.viz?'Lékbe estél!':'Hóba estél!'):`${nev(e.b)} ${e.viz?'lékbe':'hóba'} esett!`,1400)}
  if(e.t==='kapu'){H.hang('puff');szin.por(e.x,e.z,14);szin.por(b.x,b.z,22,{ero:4,fel:6})}
  if(e.t==='rampa')HG.effekt(api,'ugrato',0,160);
  if(e.t==='csapda'){const c=g.cs[e.c],o=szin.f.get(e.b);if(!c)continue;if(e.db>=HARAP)c.el=false;szin.csapdaUt(c);HG.effekt(api,c.tip,0,120);if(c.tip==='banan'&&o)o.csusz=1;
    const mi={banan:['elcsúsztál','elcsúszott'],szel:['visszarepültél','visszarepült'],hoember:['kaptál egyet','kapott egyet'],ugrato:['felszálltál','felszállt'],mez:['beleragadtál','beleragadt']}[c.tip];
    hir(e.sajat?(en?'A saját csapdádba mentél!':`${nev(e.b)} a sajátjába ment!`):`${nev(e.b)} ${mi[en?0:1]}! (${c.id===enId?'a te csapdád':nev(c.id)+' csapdája'}, +${CSAPDAPONT})`,2200);if(en)rezeg([150,60,150]);else if(c.id===enId)rezeg([40,40,120])}
  if(e.t==='lyuk'){HG.effekt(api,'lyuk',0,90);szin.r.szor({x:P().lyuk[0],y:.6,z:P().lyuk[1]},e.hely===1?60:26,{lap:1,ero:5,fel:10,elet:2.4});hir(en?`Bent vagy! ${e.hely}. hely`:`${nev(e.b)} beért: ${e.hely}. hely`,1800);if(en){rezeg([60,40,60,40,200]);H.hang('taps');if(e.utes===1&&gazdaVagyok)HG.mond(api,'egybol',{fontos:true})}}}}
function hogolyoNezet(m){const c=g?.j(m.c);if(!c||fazis!=='megy')return;H.hang('dobas');szin.hogolyo(c,()=>{H.hang('puff');if(gazdaVagyok&&hf==='megy'&&!c.bent){const s=Math.random()*6.283;G.lok(c,Math.cos(s),Math.sin(s))}hir(m.c===enId?'Hógolyót kaptál!':`${nev(m.c)} hógolyót kapott!`,1500)})}

let vegeVan=false;// a torna végén a kilépés már nem kérdez
function eredmenyNezet(m){fazis='eredm';vegeVan=!!m.vege;$('szunet').hidden=vegeVan;nevsor=m.sorok;frissito=null;const l=m.sorok,en=l.find(a=>a.id===enId),vegso=m.vege;
  $('allas').textContent=`${en?.ossz||0} pont`;$('ido').textContent='';szin.nyil(enId,0,0,0);$('enjel').hidden=true;$('hir').hidden=true;H.zeneAll();
  if(vegso){H.hang('cel');H.hang('taps')}if(gazdaVagyok){if(vegso)HG.mond(api,l.find(a=>a.hely===1&&!a.robot)?'gyoztes':'gepnyert',{fontos:true});else HG.mond(api,'allas',{fontos:true,felirat:false});H.zene('diszitsd')}
  const elso=l.filter(a=>a.hely===1),cim=!en?(vegso?'Vége a tornának!':'A következő pályán te is játszol!'):vegso?(en.hely===1?(elso.length>1?'Döntetlen az élen!':'Te vagy a téli minigolf bajnoka!'):tobben?`${elso[0].nev} nyert!`:`Vége! ${en.hely}. lettél.`):en.bent?`${en.bent}. helyen értél be`:'Most nem értél célba';
  const sorok=l.map(a=>el('li',{className:a.id===enId?'en-sor':'',stilus:`--sz:${a.szin}`},el('span',{textContent:a.hely+'.'}),arc(a),el('b',{textContent:a.nev}),...pontOszlop(a.most,a.ossz)));
  const felirat=vegso?'Új torna':m.utolso?'Jöhet az utolsó pálya!':'Következő pálya';
  // a gombok egy pillanatig nem nyomhatók: aki épp hógolyót dobált, ne ugorja át véletlenül az eredményt
  const gombok=gazdaVagyok?[el('button',{className:'fo',disabled:true,textContent:felirat,onclick(){ebren();tovabb()}}),!tobben&&!vegso&&el('button',{disabled:true,textContent:'Vissza az elejére',onclick:menu})].filter(Boolean):[];
  setTimeout(()=>gombok.forEach(b=>b.disabled=false),1800);
  // többen: a következő pálya magától is elindul
  autoGomb=gazdaVagyok&&tobben&&!vegso?gombok[0]:null;if(autoGomb){autoIg=Date.now()+15000;autoGomb.dataset.felirat=felirat}
  lapozas(el('h1',{textContent:cim}),en&&pontMezok(en.most,en.ossz),el('ol',{},...sorok),!gazdaVagyok&&el('p',{textContent:vegso?'Köszönjük a játékot!':'A következő pálya mindjárt indul.'}),...gombok,
    ...(vegso&&elso.length?[megosztoGomb({jatek:'Minigolf',cim:`Győzött: ${elso.map(a=>a.nev).join(' és ')}`,sorok:l.map(a=>[a.nev,`${a.ossz} pont`])})]:[]),vegso&&fomenu())}

// --- a váróterem
// hányadik pályától induljon: onnan megy a 15. pályáig
const kezdSzoveg=()=>`${kezdoPalya+1}. ${PALYAK[SORREND[kezdoPalya]].nev} – innen ${SORREND.length-kezdoPalya} pálya jön`;
const kezdovalaszto=()=>{const s=el('p',{className:'kicsiszoveg',textContent:kezdSzoveg()});
  return el('div',{className:'kezdo'},el('div',{className:'palyaracs'},...SORREND.map((_,n)=>el('button',{className:n===kezdoPalya?'v':'',textContent:n+1,ariaLabel:`${n+1}. pálya: ${PALYAK[SORREND[n]].nev}`,onclick(e){kezdoPalya=n;tar.be('golfkezd',n);for(const x of e.currentTarget.parentNode.children)x.classList.toggle('v',x===e.currentTarget);s.textContent=kezdSzoveg()}}))),s)};
const kilepGomb=()=>el('button',{className:'alacsony',textContent:'← Kilépek',onclick:kilepes});
function kilepes(){if(!tobben){if(['lerak','rajt','megy','eredm'].includes(fazis)&&sorszam>kezdoPalya&&!vegeVan&&!confirm('Kilépsz? Az eddigi pályák eredménye elvész.'))return;return menu()}if(!confirm(gazdaVagyok?'Ha kilépsz, mindenkinek vége a játéknak. Kilépsz?':'Biztosan kilépsz a játékból?'))return;if(gazdaVagyok){for(const j of emberek())if(j.id!=='en')neki(j,{t:'bezar'})}else kuld({a:'kilep'});setTimeout(ujra,400)}
function varoNezet(m){const volt=fazis==='varo';fazis='varo';nevsor=m.sorok;inditoNev=m.indito;g=null;frissito=null;szin.ures();lap.hidden=true;$('fej').hidden=true;$('hir').hidden=true;$('enjel').hidden=true;
  const db=m.sorok.length,lista=el('ol',{},...m.sorok.map(a=>el('li',{className:a.id===enId?'en-sor':'',stilus:`--sz:${a.szin}`},arc(a),el('b',{textContent:a.nev}),a.el===false&&el('small',{textContent:'nincs vonalban'})))),
    ki=el('button',{textContent:'← Kilépek',onclick:kilepes});
  if(!m.gazda){lapozas(el('h1',{textContent:'Bent vagy!'}),el('p',{textContent:`Várjuk, hogy ${m.indito} elindítsa a játékot.`}),lista,ki);return}
  const kuldes=el('button',{textContent:'📨 Vagy küldd el üzenetben',async onclick(){try{if(navigator.share)await navigator.share({title:'Szabotázs minigolf',text:`Gyere minigolfozni! Kód: ${m.kod}`,url:m.cim});else{await navigator.clipboard.writeText(m.cim);kuldes.textContent='Kimásoltam, illeszd be egy üzenetbe!'}}catch{}}}),gorg=lapozo.scrollTop;
  lapozas(el('h2',{textContent:'1. Hívd meg a többieket'}),el('p',{textContent:'Nyissák meg a telefonjukon a kamerát, és tartsák erre a képre:'}),el('div',{className:'qrh'},qrVaszon(m.cim,600)),kuldes,el('p',{className:'kicsiszoveg',textContent:`Kód, ha kérdezik: ${m.kod}`,'data-kod':m.kod}),
    el('h2',{textContent:'2. Ha mindenki itt van, indítsd el'}),lista,db===2&&el('p',{className:'kicsiszoveg',textContent:'Kettesben Döme, a gépi játékos is beszáll.'}),el('p',{textContent:'Hányadik pályától indultok?'}),kezdovalaszto(),
    el('button',{className:db<2?'fo':'fo ragad',disabled:db<2,textContent:db<2?'Várunk még egy játékost':`Kezdjük! (${db} játékos)`,onclick(){ebren();kuld({a:'indit'})}}),el('p',{className:'kicsiszoveg',textContent:'Ezt az oldalt ne zárd be, amíg játszotok!'}),ki);
  if(volt)lapozo.scrollTop=gorg}

// --- szünet: áll a pálya, és elhallgat a hang; bárki folytathatja
let szunAll=false,bezart=false;
function szunetNezet(m){if(szunAll!==!!m.ki){szunAll=!!m.ki;HG.altat(szunAll);H.altat(szunAll);utolsoAllas=performance.now()}
  if('maradt'in m&&fazis==='lerak')frissito?.({maradt:m.maradt});
  szunetLap(m.ki&&{ki:m.ki,en:gazdaVagyok?jatekosok.get('en')?.nev:jatekos(enId)?.nev,egyedul:!tobben,folytat:()=>kuld({a:'szunet',v:0}),kilepo:kilepGomb()})}

// --- ami az indítótól (vagy saját magunktól) érkezik
function mutat(m){
  if(bezart)return;
  if(m.t==='te'){enId=m.id;return}
  if(m.t==='szun')return szunetNezet(m);
  if(m.t==='bezar'){bezart=true;szunetLap(null);jelez('');fazis='var';lap.hidden=true;lapozas(el('h1',{textContent:'Vége a játéknak'}),el('p',{textContent:'Az indító telefonon befejezték a játékot.'}),el('button',{className:'fo',textContent:'Rendben',onclick:ujra}));return}
  if(m.t==='varo')return varoNezet(m);
  if(m.t==='lerak')return lerakNezet(m);
  if(m.t==='rajt')return rajtNezet(m);
  if(m.t==='megy')return megyNezet();
  if(m.t==='hely'){if(fazis==='lerak')frissito?.({hely:m.hely,arrebb:m.arrebb});return}
  if(m.t==='k'){if(!gazdaVagyok){cel=m;cel.mikor=utolsoAllas=performance.now()}return}
  if(m.t==='e'){if(g&&(fazis==='megy'||fazis==='rajt'))esemenyek(m.l);return}
  if(m.t==='hogo')return hogolyoNezet(m);
  if(m.t==='eredm')return eredmenyNezet(m);
  if(m.t==='kozben'){fazis='var';lap.hidden=true;lapozas(el('h1',{textContent:'Mindjárt beszállsz!'}),el('p',{textContent:'A következő pályán már te is játszol.'}));return}
  if(m.t==='tele'){fazis='var';lapozas(el('h1',{textContent:'Már négyen vagytok'}),el('p',{textContent:'Ebbe a játékba nem fér be több telefon.'}),el('button',{textContent:'Vissza az elejére',onclick:ujra}))}}

// csatlakozó telefonon: a két üzenet közötti időt a sebességből pótoljuk, hogy ne akadozzon
function kovet(dt){if(!cel||!g||(fazis!=='megy'&&fazis!=='rajt'))return;const kor=cel.v?0:Math.min(.2,(performance.now()-cel.mikor)/1000);
  g.t=cel.gt+kor;g.ido=cel.gt+cel.hatra;g.vege=cel.v;g.m.forEach((m,i)=>m.a=cel.m[i]+m.w*kor);for(const s of g.sz)s.z=s.z0+(s.z1-s.z0)*(.5-.5*Math.cos(g.t*s.w));
  g.b.forEach((b,i)=>{const q=cel.b[i];if(!q)return;const[x,y,z,vx,vz,bent,ki,ragad,all,utes,szerez]=q;Object.assign(b,{vx,vz,bent,ki,ragad,all:!!all,utes,szerez});
    const tx=x+vx*kor,tz=z+vz*kor;if(Math.hypot(tx-b.x,tz-b.z)>3){b.x=x;b.y=y;b.z=z}else{const e=Math.min(1,dt*18);b.x+=(tx-b.x)*e;b.y+=(y-b.y)*e;b.z+=(tz-b.z)*e}})}

// ═══════════ AZ INDÍTÓ TELEFON (egyedül is): a játék menete ═══════════
let G=null,hf='menu',halo=null,pi=0,palyak=SORREND,lerakVeg=0,vegIdo=0,fut=0,kuldIdo=0,utolsoEredm=null,sorrend=[];
const jatekosok=new Map(),rakas=new Map();
// tart: újratöltés után, amíg a többiek vissza nem érnek, a labdák állnak
let tart=null,mentve=0,mentettKod='';
let szun=null,szunUt=0;// aki megállította a játékot, és meddig számoltuk el az állást
const emberek=()=>[...jatekosok.values()];
const neki=(j,d)=>{if(j.id==='en')mutat(d);else if(j.conn&&j.el)halo?.kuld(j.conn,d)};
const mind=d=>emberek().forEach(j=>neki(j,d));
const tisztan=a=>({id:a.id,nev:a.nev,faj:a.faj,szin:a.szin,robot:!!a.robot,ossz:a.ossz||0});
const varoUzi=j=>({t:'varo',sorok:emberek().map(a=>({id:a.id,nev:a.nev,faj:a.faj,szin:a.szin,el:a.el})),gazda:j.id==='en',indito:jatekosok.get('en').nev,...(j.id==='en'?{kod:halo?.kod,cim:halo?.cim}:{})});
const varoMind=()=>emberek().forEach(j=>neki(j,varoUzi(j)));
function ujJatekos(id,nev,faj){const foglalt=new Set(emberek().map(j=>j.nev));let n=nev,x=2;while(foglalt.has(n))n=`${nev.slice(0,11)} ${x++}`;
  const vettek=new Set(emberek().map(j=>j.faj)),szinek=new Set(emberek().map(j=>j.szin));if(!fajok.includes(faj)||vettek.has(faj))faj=keveres(fajok.filter(f=>!vettek.has(f)))[0];
  const j={id,nev:n,faj,szin:SZIN_EMBER.find(s=>!szinek.has(s))||SZIN_EMBER[0],conn:null,el:true,ossz:0};jatekosok.set(id,j);return j}
// a pálya résztvevői: az emberek, mellettük gépi ellenfelek (egyedül három, többen annyi, hogy hárman legyenek)
function resztvevok(){const e=emberek(),kell=tobben?Math.max(0,3-e.length):3,vettek=new Set(e.map(j=>j.faj));
  const gepek=GEP.slice(0,kell).map(([nev,faj,sz],i)=>{const id='#'+i,volt=sorrend.find(a=>a.id===id);return{id,nev,faj:vettek.has(faj)?'egér':faj,szin:sz,robot:true,ossz:volt?.ossz||0}});
  return[...e,...gepek]}
const masok=id=>[...rakas].filter(([k,r])=>k!==id&&r.x!==undefined).map(([,r])=>r);
const hanyadik=()=>SORREND.length-palyak.length+pi;
const lerakUzi=j=>{const r=rakas.get(j.id);return{t:'lerak',palya:palyak[pi],sorszam:hanyadik(),db:palyak.length,sorrend:sorrend.map(tisztan),tip:r.tip,hely:r.x===undefined?null:{x:r.x,z:r.z},kesz:r.kesz,maradt:tobben?Math.max(0,lerakVeg-Date.now()):0}};
const rajtUzi=vissza=>({t:'rajt',palya:palyak[pi],sorszam:hanyadik(),db:palyak.length,sorrend:sorrend.map(tisztan),vissza,cs:G.cs.map(c=>({id:c.id,tip:c.tip,x:c.x,z:c.z,szin:c.szin}))});

function lerak(){hf='lerak';tart=null;fut++;rakas.clear();sorrend=keveres(resztvevok());G=ujGolf(palyak[pi],sorrend,[]);lerakVeg=Date.now()+LERAKIDO*1000;
  for(const a of sorrend)rakas.set(a.id,{tip:CSAPDAK[Math.random()*5|0],kesz:false});
  for(const a of sorrend)if(a.robot||!a.el)Object.assign(rakas.get(a.id),veletlenHely(PALYAK[palyak[pi]],masok(a.id)),{kesz:true});
  for(const j of emberek())if(sorrend.includes(j))neki(j,lerakUzi(j))}
function mindKesz(){if(hf!=='lerak'||![...rakas.values()].every(r=>r.kesz))return;const en=fut,megy=()=>{if(en!==fut||hf!=='lerak')return;if(szun)return setTimeout(megy,300);guritas()};setTimeout(megy,700)}
function guritas(){hf='rajt';tart=null;const en=++fut;for(const[id,r]of rakas)if(r.x===undefined)Object.assign(r,veletlenHely(PALYAK[palyak[pi]],masok(id)));
  G=ujGolf(palyak[pi],sorrend,[...rakas].map(([id,r])=>({id,tip:r.tip,x:r.x,z:r.z,szin:sorrend.find(a=>a.id===id).szin})));
  for(const b of G.b){const a=sorrend.find(a=>a.id===b.id);if(!a.robot&&!a.el)b.gep=true}
  mind(rajtUzi(false));elrajtol(en);ment()}
function elrajtol(en,ms=1500){setTimeout(()=>{if(en!==fut||hf!=='rajt')return;if(szun)return elrajtol(en,300);hf='megy';vegIdo=0;mind({t:'megy'})},ms)}
function esemenyKuldes(){if(!G.esem.length)return;const l=G.esem.splice(0).map(e=>{const o={t:e.t,b:e.b?.id};
    if(e.t==='ut')o.p=e.p;if(e.v!==undefined)o.v=e.v;if(e.viz!==undefined)o.viz=e.viz;if(e.t==='gumi')o.k=G.p.kor.indexOf(e.k);if(e.t==='kapu'){o.x=e.k.x;o.z=e.k.z}
    if(e.t==='csapda'){o.c=G.cs.indexOf(e.c);o.sajat=e.sajat;o.db=e.db}if(e.t==='lyuk'){o.hely=e.hely;o.utes=e.b.utes}return o});
  mind({t:'e',l})}
const k2=v=>Math.round(v*100)/100;
function allasKuldes(){if(!tobben||!halo)return;const d={t:'k',gt:k2(G.t),hatra:k2(Math.max(0,G.ido-G.t)),v:G.vege,m:G.m.map(m=>k2(m.a)),b:G.b.map(b=>[k2(b.x),k2(b.y),k2(b.z),k2(b.vx),k2(b.vz),b.bent,k2(b.ki),k2(b.ragad),b.all?1:0,b.utes,b.szerez])};
  for(const j of emberek())if(j.id!=='en')neki(j,d)}
function eredmeny(){hf='eredm';for(const a of sorrend){const b=G.j(a.id);a.most=b?G.pontok(b):0;a.bent=b?.bent||0;a.ossz=(a.ossz||0)+a.most}
  const l=[...sorrend].sort((a,b)=>b.ossz-a.ossz);let h=0;const sorok=l.map((a,i)=>{if(!i||a.ossz!==l[i-1].ossz)h=i+1;return{id:a.id,nev:a.id==='en'&&!tobben?'Te':a.nev,faj:a.faj,szin:a.szin,robot:!!a.robot,hely:h,ossz:a.ossz,most:a.most,bent:a.bent}});
  utolsoEredm={t:'eredm',sorok,vege:pi+1===palyak.length,utolso:pi+2===palyak.length,indito:jatekosok.get('en').nev};mind(utolsoEredm);ment()}
function tovabb(){if(hf!=='eredm')return;if(pi+1<palyak.length){pi++;lerak();return}
  if(!tobben){menu();return}
  for(const[id,j]of jatekosok)if(!j.el&&id!=='en')jatekosok.delete(id);for(const j of emberek())j.ossz=0;sorrend=[];hf='varo';varoMind()}
function torna(){palyak=SORREND.slice(kezdoPalya);pi=0;sorrend=[];for(const j of emberek())j.ossz=0;lerak()}

// --- mentés: hogy a gazda telefon újratöltése után ugyanott folytatódjon
function ment(){const en=jatekosok.get('en'),kod=halo?.kod||mentettKod;if(!tobben||!gazdaVagyok||hf==='menu'||!en||!kod)return;mentve=Date.now();
  tarolo.ment({szun,kod,nev:en.nev,faj:en.faj,hossz:kezdoPalya,hf,kezd:SORREND.length-palyak.length,pi,eredm:utolsoEredm,rakas:[...rakas],lerakMaradt:lerakVeg-Date.now(),
    jatekosok:emberek().map(j=>({id:j.id,nev:j.nev,faj:j.faj,szin:j.szin,ossz:j.ossz,el:j.el||!!tart?.kik.includes(j.id)})),
    sorrend:sorrend.map(a=>({...tisztan(a),most:a.most,bent:a.bent})),
    golf:G&&hf!=='varo'?{t:G.t,marad:G.marad,ido:G.ido,vege:G.vege,hajra:G.hajra,b:G.b,sor:G.sor.map(b=>b.id),cs:G.cs.map(c=>({...c,volt:[...c.volt]})),m:G.m.map(q=>q.a),sz:G.sz.map(q=>({z:q.z,vz:q.vz}))}:null})}
function visszaallit(m){
  // a váróteremben csak az indító marad, a többiek újra jelentkeznek
  for(const j of m.jatekosok)if(j.id==='en'||m.hf!=='varo')jatekosok.set(j.id,{...j,conn:null,el:j.id==='en'});
  palyak=SORREND.slice(m.kezd);pi=m.pi;utolsoEredm=m.eredm;sorrend=m.sorrend.map(a=>jatekosok.get(a.id)||{...a,el:false});
  rakas.clear();for(const[k,r]of m.rakas)rakas.set(k,r);
  const s=m.golf;if(s){G=ujGolf(palyak[pi],sorrend,s.cs);Object.assign(G,{t:s.t,marad:s.marad,ido:s.ido,vege:s.vege,hajra:s.hajra,b:s.b});G.sor=s.sor.map(id=>G.j(id));G.cs=s.cs.map(c=>({...c,volt:new Set(c.volt)}));G.m.forEach((q,i)=>q.a=s.m[i]);G.sz.forEach((q,i)=>Object.assign(q,s.sz[i]))}
  hf=m.hf;szun=m.szun||null;szunUt=Date.now();lerakVeg=Date.now()+Math.max(m.lerakMaradt,TARTAS);
  tart={ig:Infinity,kik:m.jatekosok.filter(j=>j.el&&j.id!=='en').map(j=>j.id)}}
// a saját képernyő: ugyanazok az üzenetek, mint egy visszacsatlakozó telefonnak
function folytatNezet(){const en=jatekosok.get('en');
  if(hf==='varo')return varoMind();
  if(hf==='lerak'){lerakNezet(lerakUzi(en));mindKesz();return}
  if(hf==='eredm'){ujPalya(lerakUzi(en));g=G;fejlec();rajzol([]);eredmenyNezet(utolsoEredm);return}
  rajtNezet(rajtUzi(true));if(hf==='megy')megyNezet();else elrajtol(++fut)}
// letelt a várakozás, vagy mindenki visszaért; aki nem jött vissza, annak a labdáját a gép viszi tovább
function tartasVege(){for(const id of tart.kik){const j=jatekosok.get(id),b=G?.j(id);if(j&&!j.el&&b&&(hf==='rajt'||hf==='megy'))b.gep=true}tart=null}

// amit egy játékos tesz (a sajátunk is ide fut be)
const szunUzi=()=>({t:'szun',ki:szun,...(hf==='lerak'?{maradt:tobben?Math.max(0,lerakVeg-Date.now()):0}:{})});
function szunetel(nev){if(!!nev===!!szun||nev&&(!['lerak','rajt','megy','eredm'].includes(hf)||hf==='eredm'&&utolsoEredm?.vege))return;szun=nev||null;szunUt=Date.now();mind(szunUzi());ment()}
function tett(j,d){
  if(d.a==='indit'){if(j.id==='en'&&hf==='varo'&&jatekosok.size>=2)torna();return}
  if(d.a==='kilep'){if(j.id!=='en')kiszall(j);return}
  if(d.a==='szunet')return szunetel(d.v?j.nev:null);if(szun)return;
  if(d.pi!==hanyadik())return;
  if(d.a==='rak'&&hf==='lerak'){const r=rakas.get(j.id);if(!r||r.kesz)return;if(CSAPDAK.includes(d.tip))r.tip=d.tip;const x=+d.x,z=+d.y;if(d.x==null||!Number.isFinite(x)||!Number.isFinite(z))return;
    const h=legkozelebbi(PALYAK[palyak[pi]],x,z,masok(j.id));if(!h)return;r.x=h.x;r.z=h.z;neki(j,{t:'hely',hely:{x:+h.x.toFixed(2),z:+h.z.toFixed(2)},arrebb:Math.hypot(h.x-x,h.z-z)>.7?1:0});return}
  if(d.a==='rakkesz'&&hf==='lerak'){const r=rakas.get(j.id);if(r&&!r.kesz&&r.x!==undefined){r.kesz=true;mindKesz()}return}
  const b=G?.j(j.id);if(!b||hf!=='megy')return;
  if(d.a==='ut'){const x=+d.x,z=+d.y,p=Math.max(0,Math.min(1,+d.p));if([x,z,p].every(Number.isFinite)&&p>0)G.ut(b,x,z,p)}
  if(d.a==='hogolyo'&&b.bent){const m=Date.now();if(m-(j.hogo||0)<3800)return;const l=G.b.filter(q=>!q.bent&&!q.ki);if(!l.length)return;j.hogo=m;mind({t:'hogo',c:l[Math.random()*l.length|0].id})}}

function helyzet(j){neki(j,{t:'te',id:j.id});
  if(hf==='varo')return varoMind();
  if(!sorrend.some(a=>a.id===j.id)){neki(j,{t:'kozben'});return}
  if(hf==='lerak')neki(j,lerakUzi(j));
  else if(hf==='rajt'||hf==='megy'){neki(j,rajtUzi(true));if(hf==='megy'){neki(j,{t:'megy'});allasKuldes()}}
  else if(hf==='eredm')neki(j,utolsoEredm);
  if(szun)neki(j,szunUzi())}
function elment(j){j.el=false;if(hf==='varo'){jatekosok.delete(j.id);varoMind();return}
  const b=G?.j(j.id);if(b)b.gep=true;const r=rakas.get(j.id);if(hf==='lerak'&&r&&!r.kesz){if(r.x===undefined)Object.assign(r,veletlenHely(PALYAK[palyak[pi]],masok(j.id)));r.kesz=true;mindKesz()}}
// aki maga lép ki: a pályát a gép fejezi be helyette, a következőn már nincs benne
function kiszall(j){elment(j);jatekosok.delete(j.id)}

async function indito(n,mentett){tobben=true;gazdaVagyok=true;enId='en';hf='varo';jatekosok.clear();sorrend=[];tart=null;mentettKod=mentett?.kod||'';if(mentett)tarolo.elokeszit(mentett);else ujJatekos('en',n,enFaj);
  const kapcsolat=new Map();// kapcsolat → játékos azonosítója
  const ki=c=>{const id=kapcsolat.get(c);kapcsolat.delete(c);const j=jatekosok.get(id);if(j&&j.conn===c){elment(j);ment()}};
  let kesz=false,megall=()=>{};
  const kez={allapot(ok){jelez(ok?'':'Csatlakozom…');if(ok&&!kesz){kesz=true;megall();if(tart){tart.ig=Date.now()+TARTAS;if(hf==='lerak')lerakVeg=Math.max(lerakVeg,tart.ig)}if(hf==='varo')varoMind()}},be(){},ki,mindKi(){[...kapcsolat.keys()].forEach(ki)},
    uz(c,d){if(d.t==='be'){const id='p_'+String(d.k||'').slice(0,40),nv=String(d.nev||'').trim().slice(0,14);if(id==='p_'||!nv||d.k===tok)return;let j=jatekosok.get(id)||emberek().find(a=>a.id!=='en'&&!a.el&&a.nev.toLowerCase()===nv.toLowerCase());
        if(!j){if(jatekosok.size>=MAXFO){halo.kuld(c,{t:'tele'});return}j=ujJatekos(id,nv,d.faj)}j.conn=c;j.el=true;kapcsolat.set(c,j.id);const b=G?.j(j.id);if(b)b.gep=false;helyzet(j);ment();return}
      const j=jatekosok.get(kapcsolat.get(c));if(j&&d.t==='i'){tett(j,d);ment()}}};
  kuld=d=>{tett(jatekosok.get('en'),d);ment()};
  lap.hidden=true;lapozas(el('p',{textContent:mentett?'Folytatom a játékot…':'Elindítom a játékot…'}));jelez('Csatlakozom…');
  // újratöltés után a közvetítő egy ideig még foglaltnak láthatja a kódot (a halo.js addig újrapróbálja), ezért itt tovább várunk
  megall=varakozas(()=>{jelez('');lapozas(...hibaLap(...NINCSNET))},mentett?90000:10000);
  halo=await gazdaHalo(kez,{peer:true,oldal:'minigolf.html',kulcs:'golfkod'});
  if(mentett){try{visszaallit(mentett);folytatNezet();if(szun)mutat(szunUzi());folytatasJelzo()}catch(e){console.warn(e);hf='menu';tarolo.torol();ujra()}}}
function folytat(m){enFaj=m.faj;kezdoPalya=m.hossz;inditas();document.body.classList.add('tobben');indito(m.nev,m)}
function egyedul(){tobben=false;gazdaVagyok=true;enId='en';jelez('');jatekosok.clear();ujJatekos('en','Te',enFaj);kuld=d=>tett(jatekosok.get('en'),d);torna()}

async function csatlakozo(n){tobben=true;gazdaVagyok=false;
  lap.hidden=true;lapozas(el('p',{textContent:'Csatlakozom… Ha sokáig tart, nézd meg, nyitva van-e a játék az indító telefonján.'}));
  const megall=varakozas(()=>lapozas(...hibaLap(...NINCSJATEK)));
  const h=await telefonHalo({allapot(ok){if(bezart)return;jelez(ok?'':'Újracsatlakozom…');if(ok){megall();setTimeout(()=>h.kuld({t:'be',k:tok,nev:n,faj:enFaj}),0)}},uz:mutat,hiba:s=>lapozas(el('p',{textContent:s}))},{peer:true});
  kuld=d=>h.kuld({t:'i',...d})}

// ═══════════ KEZDŐLAP ═══════════
function inditas(){indult=true;H.indit();H.zeneHely('minigolf');HG.betolt();ebren();tar.be('golffaj',enFaj)}
const figurak=()=>el('div',{className:'figurak'},...fajok.map(f=>{const b=el('button',{className:f===enFaj?'v':'',ariaLabel:f,onclick(){enFaj=f;tar.be('golffaj',f);for(const x of b.parentNode.children)x.classList.toggle('v',x===b)}},el('img',{src:arckep(f,SZIN_EMBER[0]),alt:''}),f);return b}));
const LEPESEK=['1. Rejts el egy csapdát.','2. Húzd hátra az ujjad, és engedd el.','3. Érj be elsőnek a lyukba!'];
function menu(){if(szun||szunAll){szun=null;szunetNezet({ki:null})}fazis='menu';hf='menu';fut++;g=G=null;cel=null;tobben=false;gazdaVagyok=true;autoGomb=null;document.body.classList.remove('tobben');HG.hallgass();H.zeneAll?.();rajzol([]);lap.hidden=true;$('fej').hidden=true;$('hir').hidden=true;$('enjel').hidden=true;szin.ures();pi=0;sorrend=[];palya=0;kamKulcs='';szin.palya(0);
  if(location.hash.length>1)return nevLap(true);
  lapozas(el('h1',{textContent:'Szabotázs minigolf'}),...LEPESEK.map(s=>el('p',{className:'lepesek',textContent:s})),
    el('button',{className:'fo',textContent:'Egyedül játszom',onclick:egyeniLap}),
    el('button',{className:'fo masik',textContent:'Többen játszunk (2–4)',onclick(){nevLap(false)}}),fomenu())}
function egyeniLap(){lapozas(el('h2',{textContent:'Melyik figura leszel?'}),figurak(),el('h2',{textContent:'Hányadik pályától indulsz?'}),kezdovalaszto(),
    el('button',{className:'fo ragad',textContent:'Kezdjük!',onclick(){inditas();egyedul()}}),el('button',{textContent:'← Vissza',onclick:menu}))}
// többen: egy név és egy nagy gomb; a kód beírása csak kérésre jön elő
function nevLap(linkkel,kodot=false){const nevM=el('input',{placeholder:'Ide írd a neved',maxLength:14,value:tar.ad('golfnev')||tar.ad('szonev')||'',autocomplete:'off',enterKeyHint:'go',ariaLabel:'A neved'}),
    kodM=kodot&&el('input',{placeholder:'Ide írd a 6 betűs kódot',maxLength:6,autocomplete:'off',autocapitalize:'characters',enterKeyHint:'go',ariaLabel:'Kód'}),
    baj=el('p',{className:'hiba',role:'alert',hidden:true}),hiba=(s,m)=>{baj.textContent=s;baj.hidden=false;m.focus()};
  const csatl=linkkel||kodot;
  const mehet=()=>{const n=nevM.value.trim();if(!n)return hiba('Előbb írd be a neved!',nevM);
    if(kodot){const k=kodM.value.trim().toUpperCase();if(k.length!==6)return hiba('A kód 6 betű vagy szám. Nézd meg az indító telefonján!',kodM);history.replaceState(null,'','#'+k)}
    tar.be('golfnev',n);inditas();document.body.classList.add('tobben');if(csatl)csatlakozo(n);else indito(n)};
  for(const m of [nevM,kodM])m&&m.addEventListener('keydown',e=>{if(e.key==='Enter')mehet()});
  lapozas(el('h1',{textContent:'Szabotázs minigolf'}),el('p',{textContent:csatl?'Írd be a neved, és már játszhatsz is!':'Mindenki a saját telefonján játszik, 2–4 fő.'}),
    nevM,kodM,baj,el('button',{className:'fo',textContent:csatl?'Beszállok!':'Új játékot indítok',onclick:mehet}),
    !csatl&&el('button',{textContent:'Kódot kaptam valakitől',onclick(){nevLap(false,true)}}),
    el('h2',{textContent:'Melyik figura leszel?'}),figurak(),
    !linkkel&&el('button',{textContent:'← Vissza',onclick(){kodot?nevLap(false):menu()}}),linkkel&&fomenu())}

$('kilep').onclick=kilepes;$('szunet').onclick=()=>{rezeg(20);kuld({a:'szunet',v:1})};
addEventListener('pagehide',ment);document.addEventListener('visibilitychange',()=>{if(document.hidden)ment()});
addEventListener('beforeunload',e=>{if(!kilep&&tobben&&gazdaVagyok&&['lerak','rajt','megy','eredm'].includes(hf))e.preventDefault()});
addEventListener('hashchange',()=>location.reload());
// iPhone: hívás vagy képernyőzár után az első érintés visszahozza a hangot
addEventListener('pointerdown',()=>{if(indult&&!szunAll)H.indit()},true);

// ═══════════ képfrissítés ═══════════
let ut=performance.now(),hud=0;
function kocka(m){requestAnimationFrame(kocka);const dt=Math.min(.1,(m-ut)/1000);ut=m;if(!szin||document.hidden)return;
  if(szun){const q=Date.now(),e=q-szunUt;szunUt=q;lerakVeg+=e;autoIg+=e;if(tart)tart.ig+=e}
  if(tobben&&gazdaVagyok&&hf==='lerak'&&!szun&&Date.now()>=lerakVeg)guritas();
  if(tart&&(Date.now()>=tart.ig||tart.kik.every(id=>!jatekosok.has(id)||jatekosok.get(id).el)))tartasVege();
  if(Date.now()-mentve>1000)ment();
  if(gazdaVagyok&&G&&hf==='megy'&&!szun){// ha már minden ember beért, a gépek gyorsítva fejezik be
    const n=tart?0:emberek().every(j=>!j.el||G.j(j.id)?.bent)?3:1;for(let i=0;i<n&&!G.vege;i++)G.frissit(dt);esemenyKuldes();
    if((kuldIdo+=dt)>.065){kuldIdo=0;allasKuldes()}
    if(G.vege&&!tart){vegIdo+=dt;if(vegIdo>2)eredmeny()}}
  if(!gazdaVagyok&&!szunAll){kovet(dt);
    const all=fazis==='megy'&&performance.now()-utolsoAllas>1500;if(all!==allJelez){allJelez=all;jelez(all?`Várunk ${inditoNev} telefonjára…`:'')}}
  if(autoGomb&&fazis==='eredm'){const s=Math.ceil((autoIg-Date.now())/1000);if(s<=0){autoGomb=null;tovabb()}else autoGomb.textContent=`${autoGomb.dataset.felirat} (${s})`}
  if(g&&fazis==='megy'){szolj(false);const s=Math.ceil(Math.max(0,g.ido-g.t));if(elozoS!==null&&elozoS-s>3&&s>0)hir(`Még ${s} másodperc!`,1800);elozoS=s;if((hud+=dt)>.15){hud=0;$('ido').textContent=s;$('ido').classList.toggle('baj',s<=10)}}
  szin.rajzol(dt,g);kamera();R.render(szin.sc,szin.cam);
  // jelzés a saját labdánk fölött
  const e=$('enjel'),b=g&&(fazis==='rajt'||fazis==='megy')&&g.j(enId);if(b&&!b.bent&&!b.ki){const[a,c]=szin.kep(b.x,1.9,b.z);e.hidden=false;e.style.left=a*100+'%';e.style.top=c*100+'%';e.style.setProperty('--sz',jatekos(enId)?.szin)}else e.hidden=true}

await new Promise(k=>setTimeout(k,60));
jel.maxPx=1.3e6;R=motor(vaszon);szin=new Szin();addEventListener('resize',()=>kamKulcs='');
// próbákhoz
window.__golf={get fazis(){return fazis},get golf(){return g},get pi(){return pi},get allo(){return allo},get en(){return enId},szin,uzenet,eredmenyNezet};
rajzol([]);menu();requestAnimationFrame(kocka);
{const{itt,regi}=tarolo.keres();
  if(itt)folytat(itt);
  else if(regi)lapozas(...felbehagyott(()=>folytat(regi),()=>{tarolo.torol();menu()}))}
window.__megy=true;

import {meresMegnyitas} from '../meres.js';meresMegnyitas('/egyedul-minigolf');
