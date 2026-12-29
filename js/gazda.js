// A tévé oldala: belépés, helyek, ponttábla, menü, és a játékok közös kerete.
import * as T from '../vendor/three.module.js';import {NARRACIO} from './narracio.js';import {bekiabal,BEKIABALOK} from './bekiabal.js';import {rogzit,visszajatszas,visszaTorol,VISSZAJATSZOK} from './vissza.js';import {motor,meretez,minosegBe,konnyuGrafika} from './vilag.js';import {Minoseg,GpuOra,kepUtem} from './minoseg.js';import {arckep,SZINEK,FAJNEVEK} from './allatok.js';import {Szinpad} from './szinpad.js';import {Nyito} from './nyito.js';import {gazdaHalo} from './halo.js';import {qrVaszon} from './qr.js';import * as H from './hang.js';import {JATEKOK} from './jatekok/index.js';import {dijkioszto} from './dijkioszto.js';import {csaladOlvas,egyszeru} from './csalad.js';
import billentyus,{billKapcsolat,billJatekos} from './billentyus.js';
let bill=null;// telefon nélküli, billentyűzetes játékosok
export const HELY=15;
const $=i=>document.getElementById(i),el=(t,o={},...gy)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(o))k==='stilus'?e.style.cssText=v:k in e?e[k]=v:e.setAttribute(k,v);e.append(...gy.filter(x=>x!=null));return e};
const elsoUtem=await kepUtem();// a képernyő üteme, mielőtt bármit rajzolnánk
const R=motor($('vaszon')),ORA=new GpuOra(R.getContext()),MIN=new Minoseg(minosegBe),J=new Map(),NET=new Map();// J: kulcs → játékos; NET: kapcsolat → kulcs
let vez=null,vezLatva=performance.now()+6000;// a vezető játékos kulcsa, és mikor volt utoljára kapcsolatban (betöltés után türelmi idő)
let halo,csalad=csaladOlvas(''),jatek=null,szin,nyito=null,szunet=false,kesz=false,cimI=0,kival=0,vaz=0;
const lista=()=>[...J.values()],tokHoz=t=>t?lista().find(j=>j.tok===t):undefined,ujK=()=>'j'+Math.random().toString(36).slice(2,9),bent=()=>lista().filter(j=>j.el);
// --- mentés: ha a laptop oldala újratöltődik, a pontok és a helyek megmaradnak
const ment=()=>localStorage.setItem('csaladikupa',JSON.stringify({ido:Date.now(),vez,j:lista().map(({k,tok,nev,faj,szin,pont,jp})=>({k,tok,nev,faj,szin,pont,jp}))}));
try{const m=JSON.parse(localStorage.getItem('csaladikupa'));if(m&&Date.now()-m.ido<12*36e5){vez=m.vez||null;for(const j of m.j)J.set(j.k,{...j,el:false,id:null,kepek:new Set(),ki:Date.now()})}}catch{}

// Fotók: név → {tv: a tévé képe, tel: kisebb kép a telefonoknak}. Akinek nincs, annál az állatfigura feje marad.
// Internetes módban a telefonokra nem küldünk fotót, mert ott idegen közvetítő is lehet az úton.
const fotok=new Map(),foto=nev=>fotok.get(egyszeru(nev||'')),telFoto=nev=>halo?.mod==='helyi'&&foto(nev)?'foto|'+egyszeru(nev):null;
async function fotokBe(){let l;try{const r=await fetch('/api/fotok',{cache:'no-store'});if(!r.ok)return;l=await r.json()}catch{return}
  await Promise.all(l.map(async n=>{try{const r=await fetch('/api/foto?nev='+encodeURIComponent(n),{cache:'no-store'});if(!r.ok)return;const b=await createImageBitmap(await r.blob()),o=Math.min(b.width,b.height);
    const vag=m=>{const c=document.createElement('canvas');c.width=c.height=Math.min(m,o);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.width);g.drawImage(b,(b.width-o)/2,(b.height-o)/2,o,o,0,0,c.width,c.width);return c};
    const tv=await new Promise(k=>vag(512).toBlob(k,'image/jpeg',.9));fotok.set(n,{tv:URL.createObjectURL(tv),tel:vag(192).toDataURL('image/jpeg',.82)});b.close()}catch(e){console.warn('Nem nyílt meg a fotó:',n)}}))}
const kepKulcs=(f,s)=>f+'|'+s,jKulcs=j=>telFoto(j.nev)||kepKulcs(j.faj,j.szin),kepURL=k=>k.startsWith('foto|')?fotok.get(k.slice(5)).tel:arckep(...k.split('|')),ALAP='#d8344a';
// Arc a tévén: a játékos fotója, ha van, különben a figurája
const arc=(j,faj=j?.faj,szin=j?.szin)=>{const f=j&&foto(j.nev);return el('img',{src:f?f.tv:arckep(faj,szin),alt:'',className:f?'foto':''})};
const kuld=(id,d)=>{if(!billKapcsolat(id))halo?.kuld(id,d)};
function kepKuld(id,halmaz,kulcsok){for(const k of kulcsok)if(k&&!halmaz.has(k)){halmaz.add(k);kuld(id,{t:'kep',k,u:kepURL(k)})}}
const vendeg=new Map();// belépés előtt álló kapcsolatok: id → {k,kepek}
function valaszto(id,hiba){const v=vendeg.get(id)||{kepek:new Set()};const enyem=tokHoz(v.k),fog=f=>lista().some(j=>j.faj===f&&j!==enyem);const nk=n=>telFoto(n.nev)||(n.faj?kepKulcs(n.faj,ALAP):null);kepKuld(id,v.kepek,[...FAJNEVEK.map(f=>kepKulcs(f,ALAP)),...csalad.nevek.map(nk)]);
  kuld(id,{t:'valaszt',cim:csalad.nev,hiba,en:enyem?{nev:enyem.nev,faj:enyem.faj}:null,nevek:csalad.nevek.map(n=>{const j=lista().find(j=>j.nev===n.nev);return{n:n.nev,f:n.faj,k:nk(n),x:!!(j&&j.el&&j!==enyem),v:!!(j&&!j.el&&j!==enyem)}}),fajok:FAJNEVEK.map(f=>({f,k:kepKulcs(f,ALAP),x:fog(f)}))})}
const valasztokFrissit=()=>{for(const id of vendeg.keys())valaszto(id)};
function nezetKuld(j){if(!j.el)return;const v=jatek?.nezet?.(j)||menuNezet(j);kepKuld(j.id,j.kepek,[jKulcs(j),...(v.elemek||[]).map(e=>e.kep)]);kuld(j.id,{t:'te',nev:j.nev,szin:j.szin,kep:jKulcs(j),pont:j.pont,bk:BEKIABALOK.map(x=>x[0])});kuld(j.id,{t:'v',...v})}
const BOLOND=1100;// ennyi ezredmásodperc telik el egy játékos két gombnyomása között
const menuNezet=()=>({v:'var',cim:'Bent vagy!',szoveg:kesz?'Nézd a tévét, és addig bolondozz a figuráddal!':'Ha mindenki bent van, a tévén nyomjátok meg a „Kezdjük!” gombot!',gombok:[['ugras','🦘','Ugrás'],['golyo','❄️','Hógolyó'],['tanc','💃','Tánc'],['integet','👋','Integetés'],['sziv','❤️','Szívecske'],['puki','💨','Puki']].map(([a,f,l])=>({a,f,l,m:BOLOND})),valtoztat:true});

function belep(id,d){const v=vendeg.get(id);if(!v)return;const nev=String(d.nev||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,14);if(!nev)return valaszto(id,'Írd be a neved!');
  let j=tokHoz(v.k);const masik=lista().find(x=>x.nev.toLocaleLowerCase('hu')===nev.toLocaleLowerCase('hu')&&x!==j);
  if(masik){if(masik.el)return valaszto(id,`${masik.nev} már bent van. Válassz másik nevet, vagy írj mögé egy betűt, például: ${masik.nev.slice(0,11)} B.`);// új telefonról jött vissza: átveszi a régi helyét
    if(j)torol(j);masik.tok=v.k;j=masik}
  const fogl=f=>lista().some(x=>x!==j&&x.faj===f);let faj=FAJNEVEK.includes(d.faj)?d.faj:null;if(faj&&fogl(faj)){if(j&&!d.valt)faj=null;else if(d.valt)return valaszto(id,'Ezt a figurát közben elvitte valaki. Válassz másikat!');else faj=null}
  if(!j){if(J.size>=HELY){const r=lista().filter(x=>!x.el).sort((a,b)=>a.ki-b.ki)[0];if(!r)return valaszto(id,`Mind a ${HELY} hely foglalt.`);torol(r)}
    const szn=SZINEK.find(s=>!lista().some(x=>x.szin===s))||SZINEK[0];j={k:ujK(),tok:v.k,nev,szin:szn,pont:0,faj:faj||FAJNEVEK.find(f=>!fogl(f))};J.set(j.k,j)}
  else{if(!masik)j.nev=nev;if(faj)j.faj=faj}
  j.akt=Date.now();const r=KIRAKOTT.get(v.k);if(r){Object.assign(j,r);KIRAKOTT.delete(v.k)}
  csatol(id,j);H.hang('be');bemond(`${j.nev} megérkezett!`,1800);if(kesz&&hangos&&!jatek)H.koszon(j.nev,()=>hangos&&!jatek)}
function csatol(id,j){if(j.el&&j.id&&j.id!==id){NET.delete(j.id);kuld(j.id,{t:'masutt'})}vendeg.delete(id);NET.set(id,j.k);const uj=!j.volt;Object.assign(j,{id,el:true,utN:0,kepek:new Set(),volt:true,vezU:null,szU:-1});j.sor??=++vezSor;j.akt??=Date.now();ment();if(uj)jatek?.csatlakozott?.(j);else jatek?.visszatert?.(j);frissit();nezetKuld(j);if(j.k!==vez)kuld(id,{t:'vez',f:''});vezFrissit()}
function torol(j){J.delete(j.k);if(j.id){NET.delete(j.id);kuld(j.id,{t:'kirakva'})}jatek?.kilepett?.(j);ment();frissit()}
// Aki fél órája semmit nem nyomott a telefonján (akár kapcsolatban van, akár nem), kikerül a menüből; játék közben senkit nem veszünk ki.
// Ha visszalép ugyanazzal a telefonnal, a pontjai is visszajönnek (amíg a tévé oldala nincs újratöltve). Ugyanígy annak is, aki véletlenül
// nyomta meg a „Kilépek” gombot, vagy akit a ponttáblán tévedésből töröltek.
const TETLEN=30*60000,KIRAKOTT=new Map(),kirak=j=>{if(j.pont)KIRAKOTT.set(j.tok,{pont:j.pont,jp:j.jp});torol(j)};
setInterval(()=>{if(!kesz||jatek)return;const m=Date.now();for(const j of lista()){j.akt??=m;if(m-j.akt<TETLEN)continue;kirak(j)}},15000);
// --- vezető: az elsőként belépő telefonja is választhat játékot, indíthat, továbbléphet és visszaléphet a menübe (telefon: vezeto.js).
// A telefon gombjai a tévén épp látható gombok másai, ezért minden játéknál ugyanazt teszik, mint a kattintás. Játék közben nincs gomb.
// Ha a vezető kilép, azonnal, ha megszakad a kapcsolata, 4 mp után a következő belépő veszi át, és nála is marad.
let vezSor=0,vezN=0,vezJel='',vezGomb=[];
function vezeto(){const m=performance.now(),r=J.get(vez);if(r?.el&&!billJatekos(r)){vezLatva=m;return r}if(r&&m-vezLatva<4000)return null;
  const u=bent().filter(j=>!billJatekos(j)).sort((a,b)=>a.sor-b.sor)[0];if(!u)return null;vez=u.k;vezLatva=m;ment();frissit();return u}
const DIJ=dijkioszto(Object.fromEntries(JATEKOK.map(g=>[g.azon,g.nev]))),dijVan=()=>lista().some(j=>j.pont>0),dijIndul=()=>dijVan()?indit(DIJ):bemond('Előbb játsszatok egyet, utána jöhet a díjkiosztó!');
const vezLista=()=>[...JATEKOK.map(g=>({azon:g.azon,nev:g.nev,leiras:g.leiras,min:g.min,kep:VIDEO[g.azon]||g.azon,kicsi:KICSIKNEK.includes(g.azon),cs:HOSSZU.includes(g.azon)?2:JATEKOK.indexOf(g)<9?0:1})),{azon:'dij',cs:2,nev:'Díjkiosztó',leiras:'Az este végére: mindenki kap egy díjat, aztán jön a dobogó.',min:1,nincs:dijVan()?'':'Előbb játsszatok egyet!'}];
function vezAllapot(){vezGomb=[];if(!kesz||szunet)return{f:''};if(!jatek)return{f:'menu',db:bent().length,l:vezLista()};
  const tesz=(f,l,o={})=>{vezGomb=l;return{f,...o,g:l.map(({f,biztos,tart})=>({f,biztos,tart}))}},gombbol=b=>({f:(b.querySelector('b')||b).textContent,t:()=>b.click()}),lat=b=>!b.disabled&&b.checkVisibility({visibilityProperty:true});
  if(!$('eredmeny').hidden){const l=[...$('eredmeny').querySelectorAll('.gombok button')].map(gombbol),kozben=/^(Következő|Jöhet)/.test(l[0]?.f);for(const x of l)x.biztos=kozben&&/menü/i.test(x.f);return tesz('eredm',l)}
  const s=jatek.vezeto?.();if(s)return tesz(s[0].tart?'tart':'indul',s);
  const k=[...api.ui.querySelectorAll('.r-korok button')].filter(lat);if(k.length)return tesz('indul',k.map(gombbol),{cim:'Hány rajz legyen?',racs:1});
  const i=[...api.ui.querySelectorAll('button.fo,.gr-indul')].filter(lat)[0];return i?tesz('indul',[gombbol(i)]):{f:''}}
function vezFrissit(){const j=vezeto();if(!j)return;const a=vezAllapot(),jel=JSON.stringify(a)+vez;if(jel!==vezJel){vezJel=jel;vezN++}if(j.vezU!==vezN){j.vezU=vezN;kuld(j.id,{t:'vez',n:vezN,...a})}}
// szU: 0 nincs szünet, 1 szünet, 2 szünet és a telefonján ott a Folytatás gomb
function szunetKuld(){const v=szunet&&jatek?vezeto()?.k:null;for(const j of bent()){const a=!szunet||!jatek?0:j.k===v?2:1;if((j.szU||0)!==a){j.szU=a;kuld(j.id,{t:'sz',a})}}}
function vezUz(j,d){if(j.k!==vez||!kesz)return;if(szunet){if(d.folyt&&jatek)szunetel(false);return}if(d.folyt)return;vezFrissit();
  if(d.jatek==='dij'){if(!jatek&&d.indit)dijIndul()}
  else if(d.jatek){const i=JATEKOK.findIndex(g=>g.azon===d.jatek);if(jatek||i<0)return;kival=i;jatekKartyak();if(d.indit)indit(JATEKOK[i])}
  else if(jatek&&d.n===vezN)vezGomb[d.i]?.t();// régi vagy kétszer elküldött nyomás nem számít
  vezFrissit()}
setInterval(()=>{vezFrissit();szunetKuld()},200);
const kez={
  allapot(jo,sz){$('uzenet').hidden=jo;if(!jo)$('uzenet').textContent=sz||'Megszakadt a kapcsolat, próbálom újra…'},
  be(id){vendeg.set(id,{k:null,kepek:new Set()});kuld(id,{t:'kivagy'})},
  ki(id){vendeg.delete(id);const j=J.get(NET.get(id));NET.delete(id);if(j&&j.id===id){j.el=false;j.id=null;j.ki=Date.now();jatek?.megszakadt?.(j);frissit()}},
  mindKi(){for(const id of [...NET.keys()])kez.ki(id);vendeg.clear()},
  uz(id,d){if(!d||typeof d!=='object')return;
    if(d.t==='hello'){const k=String(d.k||'').slice(0,40);if(k.length<8)return;const j=tokHoz(k);if(j&&!d.valt){if(!vendeg.has(id)&&NET.get(id)===j.k)return nezetKuld(j);csatol(id,j);return}vendeg.set(id,{k,kepek:new Set()});valaszto(id);return}
    if(d.t==='be')return belep(id,d);
    const j=J.get(NET.get(id));if(!j)return;
    j.akt=Date.now();// bármelyik gombnyomás: nem tétlen
    if(d.t==='valt'){vendeg.set(id,{k:j.tok,kepek:new Set()});valaszto(id);return}
    if(d.t==='lep'){kirak(j);return}
    if(d.t==='bk')return bekiabal(j,d,arckep(j.faj,j.szin));
    if(d.t==='vez')return vezUz(j,d);
    if(d.t==='i'){if(d.ks){if(d.ks<=j.utN)return;j.utN=d.ks}// régebbi kormányállás nem írhatja felül az újabbat
      if(jatek){if(!szunet)jatek.uz?.(j,d)}else menuUz(j,d)}}
};
// sokan nyomkodnak egyszerre: ugyanaz a hang legfeljebb ennyi időnként szól
const bolondIdo={},bolondHang=(n,ms=280)=>{const m=performance.now(),k=n.replace(/\d$/,'');if(m-(bolondIdo[k]||0)<ms)return;bolondIdo[k]=m;H.hang(n)};
function menuUz(j,d){const m=performance.now();if(!['ugras','golyo','tanc','integet','sziv','puki'].includes(d.a)||m-(j.bt||0)<BOLOND-150)return;j.bt=m;
  if(d.a==='ugras'){szin.ugras(j.k);bolondHang('renszarvas-hopp'+(1+Math.random()*3|0))}
  if(d.a==='tanc'){szin.mod(j.k,'tanc',2.6);szin.lebeg(j.k,'kotta',5);bolondHang('lendulet',600)}
  if(d.a==='integet'){szin.mod(j.k,'integet',2);szin.lebeg(j.k,'szia',1);bolondHang('csipp')}
  if(d.a==='sziv'){szin.mod(j.k,'orom',.9);szin.lebeg(j.k,'sziv',8);bolondHang('ajandek')}
  if(d.a==='puki'){szin.lebeg(j.k,'fust',6);const o=szin.f.get(j.k);if(o&&o.y<.1)o.vy=4.5;bolondHang('fing',500)}
  if(d.a==='golyo'){if(m-(j.gt||0)<1500)return;j.gt=m;const c=lista().filter(x=>x!==j),cel=c.length&&(c.length>7||Math.random()>.25)?c[Math.random()*c.length|0]:null;H.hang('dobas');if(!cel)return szin.golyo(j.k,'hoember',()=>H.hang('puff'));szin.golyo(j.k,cel.k,()=>{H.hang('puff');api.poen('HÓGOLYÓ',cel.nev,j.nev,1600)})}}

// --- felület
function frissit(){const l=[...lista()].sort((a,b)=>b.pont-a.pont||a.nev.localeCompare(b.nev,'hu'));$('letszam').textContent=`${bent().length} / ${HELY}`;
  $('sorok').replaceChildren(...(l.length?l.map(j=>el('li',{className:(j.el?'':'ki')+(j.k===vez?' vez':''),stilus:`--sz:${j.szin}`,title:!j.el?'Most nincs kapcsolatban, a helye és a pontjai megvannak':j.k===vez?'A telefonjáról is lehet játékot választani és indítani':''},arc(j),el('span',{textContent:j.nev}),el('b',{textContent:j.pont}),el('button',{textContent:'✕',title:`${j.nev} törlése`,onclick(){kirak(j)}}))):[el('p',{textContent:'Még senki nincs bent.'})]));
  if(!jatek){const l=lista();szin?.frissitJatekosok(l,undefined,l.length>8?-2.1:0)}/* sokan: balra tolva, hogy a széles ponttábla ne takarja a szélsőt */;valasztokFrissit();jatekKartyak()}
// Menükártyák: egyszer készülnek el, utána csak frissülnek. Minden kártyán magától, végtelenítve megy a játék rövid videója
// (videok/<név>.mp4, előtte a .jpg állókép). Játék közben és könnyű grafikánál a videók elengedve, hogy ne vigyenek el semmit.
// A videó NEM kerül az oldalra: vászonra rajzoljuk. Két vagy több látható <video> mellett a Chrome az egész oldalt 30 kép/mp-re
// fogja vissza, és a videók leállítása után is úgy marad (mérve 2026-12-23, teszt/menu-proba.mjs --mer).
let kartyak=null,videoMegy=false,videoKor=0;const VIDEO={hovar:'hovarak'},KICSIKNEK=['verseny','hobuli','renszarvas','mikulas','puki'],HOSSZU=['bujocska','hatproba','aknakereso','gombfoci','hofestok','durr'];/* harmadik sor: a több körös, fél órás játékok */// ezek kisgyerekeknek készültek: külön szín és címke
function jatekKartyak(){const n=bent().length;
  if(!kartyak){kartyak=JATEKOK.map((g,i)=>{const ut='videok/'+(VIDEO[g.azon]||g.azon),v=el('canvas',{width:384,height:216}),em=el('em');
      const kicsi=KICSIKNEK.includes(g.azon),k=el('button',{className:kicsi?'jatek gyerek':'jatek',onclick(){kival=i;indit(g)},onmouseenter(){if(kival!==i){kival=i;jatekKartyak()}}},el('div',{className:'elonezet'},el('img',{alt:'',src:ut+'.jpg',onerror(){k.classList.add('nincskep')}}),v),el('b',{textContent:g.nev}),...(kicsi?[el('small',{textContent:'Kicsiknek is'})]:[]),el('span',{textContent:g.leiras}),em);return{g,k,v,em,ut,rajz:v.getContext('2d',{alpha:false}),film:null}});const h=x=>HOSSZU.includes(x.g.azon),sorok=[['Ügyességi',kartyak.slice(0,9)],['Nevetős, fejtörős',kartyak.slice(9).filter(x=>!h(x))],['Hosszú kalandok',kartyak.filter(h)]];$('jatekok').replaceChildren(...sorok.map(([nev,l],s)=>el('div',{className:'csoport'},el('i',{textContent:nev}),...l.map(x=>x.k),s===2?el('button',{id:'b-dij',title:'Az este végére: mindenki kap egy díjat, aztán jön a dobogó',onclick:dijIndul},el('i',{textContent:'🏆'}),el('b',{textContent:'Díjkiosztó'}),el('span',{textContent:'az este végére'})):null)))}
  kartyak.forEach(({g,k,em},i)=>{k.classList.toggle('v',i===kival);k.classList.toggle('keves',n<g.min);const s=n<g.min?`Min. ${g.min} játékos`:'';if(em.textContent!==s)em.textContent=s;em.hidden=!s});
  $('b-dij').classList.toggle('varj',!dijVan());const g=JATEKOK[kival];$('leiras').replaceChildren(el('b',{textContent:g.nev}),` ${g.leiras} `,el('em',{textContent:n<g.min?'':g.letszam(n)}));videok()}
function videok(){const kell=kesz&&!konnyu&&!$('menu').hidden;if(!kartyak||kell===videoMegy)return;videoMegy=kell;const kor=++videoKor;
  if(!kell){for(const x of kartyak){x.v.classList.remove('megy');if(x.film){x.film.pause();x.film.removeAttribute('src');x.film.load();x.film=null}}return}
  kartyak.forEach((x,i)=>setTimeout(()=>{if(kor!==videoKor)return;const f=x.film=el('video',{loop:true,playsInline:true,preload:'auto'});f.muted=true;f.src=x.ut+'.mp4';f.play().catch(()=>{})},150+i*120));
  let s=0;const lep=()=>{if(kor!==videoKor)return;requestAnimationFrame(lep);// képkockánként három kártya: így mindegyik 20-szor frissül másodpercenként
    for(let i=0;i<(kartyak.length>12?4:3);i++){const x=kartyak[s++%kartyak.length];if(x.film?.readyState>=2&&x.film.currentTime>0){x.rajz.drawImage(x.film,0,0,384,216);x.v.classList.add('megy')}}};requestAnimationFrame(lep)}
// kulcs: a név nélküli mondatokhoz felvétel is van (hang.js, BESZED), az a felirattal együtt szól
let bt;function felirat(s,ms,nevvel=false){const b=$('bemondo');b.textContent=s;b.classList.toggle('nev',nevvel);b.hidden=true;void b.offsetWidth;b.hidden=false;clearTimeout(bt);bt=setTimeout(()=>b.hidden=true,ms)}
function bemond(s,ms=2600,kulcs){const n=H.nevSzol();if(n&&n!=='poen')return;if(kulcs)felvetel(kulcs);felirat(s,ms)}
// Név szerinti felvétel a győztesnek vagy a kiesőnek (a mondat feliratban is kint van). true: megoldva, a játék nem mond mást.
function nevhang(fajta,nev){if(!hangos||!kesz||H.nemaE())return false;const x=H.nevValaszt(nev,fajta);if(!x)return false;
  if(fajta==='kiesik'&&H.nevSzol()&&H.nevSzol()!=='poen')return true;// egyszerre többen esnek ki: nem torlódik, az első mondat fut végig
  return nevSor([x],x.szoveg)}
function nevSor(xs,szoveg){if(!H.nevMondas(xs,mp=>felirat(szoveg,mp*1000+700,true)))return false;felirat(szoveg,9000,true);return true}
// Csapat- és közös győzelem: egy vicces mondat, utána az ember tagok neve sorban. kulcs: piros, kek, kozos (rénszarvas), altalanos (bármely más közös győzelem).
// Ha a győztes csapatban nincs ember, a gépeknek szóló mondat jön. Vendégnév a hangból kimarad, a feliratban benne van.
function nevcsapat(kulcs,nevek){if(!hangos||!kesz||H.nemaE())return false;if(!nevek.length){if(kulcs==='altalanos')return false;kulcs='gep'}
  const x=kulcs==='altalanos'?H.nevValaszt('kozos','csapat',x=>!/rénszarvas|rudolf/i.test(x.szoveg)):H.nevValaszt(kulcs,'csapat');if(!x)return false;
  const tagok=kulcs==='gep'?[]:nevek;return nevSor([x,...tagok.map(n=>H.nevValaszt(n,'nevszo')).filter(Boolean)],x.szoveg+(tagok.length?' '+(tagok.length>1?tagok.slice(0,-1).join(', ')+' és '+tagok.at(-1):tagok[0])+'!':''))}
// Más bemondás a győzteseset nem szakíthatja meg; a kiesőét egy fontos mondat igen, akkor a felirata is eltűnik.
function nevAll(){if(H.nevSzol()){H.bemondoAll();$('bemondo').hidden=true}}
let hangos=localStorage.getItem('beszed')!=='0';
// Minden kimondott szöveg felvétel; gépi hang nincs: ami nincs felvéve, az csak a képernyőn látszik, vagy sehol
function felvetel(kulcs,o={}){if(H.nevSzol()==='nyer')return false;if(H.nevSzol()&&o.fontos)nevAll();if(!hangos||!kesz||H.nemaE()||!H.vanFelvetel(kulcs))return false;return H.bemondas(kulcs,o)}
// Narráció: a helyzet felvett mondatai közül egy, felirattal. alap: a helyzet régi felvétele, ez is a sorsolásban van.
// esely: ne minden alkalommal szóljon; varva: ha épp beszél valami, megvárja (legfeljebb 9 mp-ig, ugyanabban a játékban).
function narr(csoport,o={}){const{alap,fontos=false,esely=1,varva=false,felirat:fel=true}=o;if(Math.random()>esely)return false;
  if(varva&&(H.beszel()||H.nevSzol())){const g=jatek,veg=performance.now()+9000,ujra=()=>{if(jatek!==g||performance.now()>veg)return;if(H.beszel()||H.nevSzol()){setTimeout(ujra,300);return}narr(csoport,{...o,varva:false,esely:1})};setTimeout(ujra,300);return true}
  if(H.nevSzol()&&(H.nevSzol()==='nyer'||!fontos))return false;if(fontos)nevAll();if(!hangos||!kesz||H.nemaE())return false;
  const x=H.narrValaszt(csoport,alap,jatek?.nemMond);if(!x||!H.bemondas(x.kulcs,{fontos}))return false;if(fel&&x.szoveg)felirat(x.szoveg,Math.max(2000,x.hossz*1000+500),fel==='nev');return true}
// A kör vége, ha nincs név szerinti felvétel: a helyzet egyik mondata, annak híján a régi felvétel
const vegszo=(csoport,alap)=>narr(csoport,{fontos:true,felirat:'nev'})||felvetel(alap,{fontos:true});
// Játék közbeni beszólás: néha névre szóló (csak otthon van hozzá felvétel), különben név nélküli mondat, mindkettő felirattal.
// Nem vág félbe senkit, két beszólás között szünet van, és ugyanaz a névre szóló mondat két percen belül nem jön újra.
let utSzol=-1e9,utNevSzol=-1e9;const mondott=new Map();
function beszolas(csoport,{alap,nev,fajta,esely=1,koz=6000}={}){const t=performance.now();
  if(t-utSzol<koz||Math.random()>esely||!hangos||!kesz||H.nemaE()||H.beszel()||H.nevSzol())return false;
  if(nev&&fajta&&t-utNevSzol>15000&&Math.random()<.5){const x=H.nevValaszt(nev,fajta,y=>!(t-mondott.get(y.fajl)<12e4));if(x&&nevSor([x],x.szoveg)){mondott.set(x.fajl,t);utSzol=utNevSzol=t;return true}}
  if(!narr(csoport,{alap}))return false;utSzol=t;return true}
// Névre szóló beszólás: a játékos nevének felvétele, utána a helyzet egyik mondata. false: nincs névfelvétel vagy mondat.
// fontos: a futó bemondást félbeszakíthatja; gyoz: a győztesnek szól, más nem szakítja meg.
function nevesNarr(nev,csoport,{fontos=false,gyoz=false}={}){if(!hangos||!kesz||H.nemaE()||H.nevSzol()==='nyer'||!fontos&&(H.beszel()||H.nevSzol()))return false;
  const n=H.nevValaszt(nev,'nevszo'),x=n&&H.narrValaszt(csoport);if(!x)return false;const xs=[{...n,fajta:gyoz?'nyer':'szolit'},H.narrElem(x.kulcs)];return gyoz?nevSor(xs,`${nev}! ${x.szoveg}`):H.nevMondas(xs)}
// Csak a nevek, sorban (díjkiosztó). Akihez nincs felvétel (vendég), az kimarad; false: egy név sem szólalt meg.
function nevek(l){if(!hangos||!kesz||H.nemaE())return false;const x=l.map(n=>H.nevValaszt(n,'nevszo')).filter(Boolean);return x.length>0&&H.nevMondas(x)}
// Gólszerző neve a gólmondat után, minden második-harmadik gólnál. Otthon egy felvétel; ahol ilyen nincs (nyilvános névlista), „Ez az!” és utána a név.
// Vendégnévhez nincs felvétel: marad a név nélküli gólmondat. ervenyes: közben nem lett-e vége a meccsnek.
let golKov=1;
async function golnev(nev,ervenyes){if(!hangos||!kesz||H.nemaE())return;
  const x=H.nevValaszt(nev,'golos'),n=x?null:H.nevValaszt(nev,'nevszo');if(!x&&!n||--golKov>0)return;
  golKov=2+(Math.random()*2|0);
  const csend=async()=>{for(let t=0;t<60;t++){if(!(await varj(100,ervenyes)))return false;if(!H.beszel()&&!H.nevSzol())return true}return false};
  if(!(await csend()))return;
  if(x){nevSor([x],x.szoveg);return}
  if(narr('leghoki-ezaz')&&!(await csend()))return;
  nevSor([n],n.szoveg)}
// Előbb az egyik felvétel, utána a helyzet egyik mondata; ha az első nincs meg, rögtön a mondat
function felvezet(kulcs,csoport){if(felvetel(kulcs,{fontos:true,utana:vegig=>{if(vegig&&csoport)narr(csoport)}}))return true;return csoport?narr(csoport,{fontos:true}):false}
// Ismertető a játék megnyitásakor, a rajt előtt. Ha végigért, jöhet a helyzet egyik mondata (csoport); ha a játék közben elindul, ismertetoVege() elhallgattatja.
// Amíg nincs meg a felvétele, a játék régi, felvett célmondata szól. A szöveg a játék lapja alá (vagy fölé) kerül, ha elfér.
let ismSzol=false,ismIdo=0;
function ismerteto(j,csoport,{lapon=false}={}){const kulcs=j+'-ismerteto',x=H.narrValaszt(kulcs),szoveg=NARRACIO[kulcs]?.[0];ismertetoVege();const tovabb=vegig=>{ismSzol=false;if(!vegig)return;$('ismerteto').hidden=true;if(csoport)narr(csoport)};
  const szol=felvetel(x?.kulcs||'cel-'+j,{fontos:true,utana:tovabb});ismSzol=szol;
  if(szoveg&&!lapon){const b=$('ismerteto');b.textContent=szoveg;b.hidden=false;clearTimeout(ismIdo);ismIdo=setTimeout(()=>b.hidden=true,14e3);const helyez=()=>{if(b.hidden||b.textContent!==szoveg)return;b.className='';const l=[...api.ui.children].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.height<innerHeight*.985),m=b.offsetHeight+8,gomb=innerHeight-$('eszkoz').getBoundingClientRect().top+4,al=Math.max(0,...l.map(r=>r.bottom)),fe=Math.min(innerHeight,...l.map(r=>r.top));b.className=innerHeight-al>=m+gomb?'':fe>=m+4?'fent':'nincs'};requestAnimationFrame(helyez);for(const k of[250,700,1500,3000])setTimeout(helyez,k)/* a lap a képek betöltése közben még nőhet */}
  return szol}
function ismertetoVege(){$('ismerteto').hidden=true;if(ismSzol){ismSzol=false;H.bemondoAll()}}
function mondd(s,kulcs){if(H.nevSzol()==='nyer')return;nevAll();if(kulcs)felvetel(kulcs,{fontos:true})}
const cimkek=new Map();const V3=new T.Vector3();
// Névcímkék a 3D-s figurák fölött
function cimke(k,szoveg,szinC,hely,cam,{ki=false,nagy=false,plusz='',j=null}={}){let c=cimkek.get(k);if(!c){c=el('div',{className:'cimke'});c.sz=el('span');c.pl=el('i');c.append(c.sz,c.pl);$('cimkek').append(c);cimkek.set(k,c)}const f=(j&&foto(j.nev))||null;if((c.f||null)!==f){c.f=f;c.im?.remove();c.im=f?arc(j):null;if(f)c.prepend(c.im);c.van=f?' kepes':'';c.w=0}c.vaz=vaz;if(c.szov!==szoveg||c.plv!==plusz){c.sz.textContent=c.szov=szoveg;c.pl.textContent=c.plv=plusz;c.w=0}c.style.setProperty('--sz',szinC);const cn='cimke'+(c.van||'')+(ki?' ki':'')+(nagy?' nagy':'');if(c.className!==cn){c.className=cn;c.w=0}V3.copy(hely).project(cam);const lat=V3.z<1&&!(jatek?.kozelkep&&(Math.abs(V3.x)>.97||Math.abs(V3.y)>1.02));/* közelképnél a képen kívülieké nem torlódik a szélre */c.style.display=lat?'':'none';c.lat=lat;c.x=(V3.x+1)/2*innerWidth;c.y=(1-V3.y)/2*innerHeight;c.z=V3.z}
// Az egymásra csúszó névcímkéket feljebb tolja: a közelebbi marad a helyén. A sarokban lévő óra és pályanév elől oldalra húzódnak.
let panelek=[],panelIdo=0;const panelLista=()=>{if(performance.now()-panelIdo>300){panelIdo=performance.now();panelek=jatek?[...api.ui.querySelectorAll('.kor,.mgpill')].map(e=>e.getBoundingClientRect()).filter(r=>r.width):[]}return panelek};
function cimkeRendez(dt){const u1=Math.min(innerWidth/100,innerHeight*.017778),szel=jatek?.6*u1:22.6*u1;const l=[...cimkek.values()].filter(c=>c.lat).sort((a,b)=>a.z-b.z),kesz2=[];for(const c of l){if(!c.w){c.w=c.offsetWidth;c.h=Math.max(c.offsetHeight,c.im?.offsetHeight||0)}{const b=szel+c.w/2+(c.im?u1*.7:0),j2=innerWidth-szel-c.w/2;c.x=Math.max(b,Math.min(j2,c.x))}let y=c.y;for(let i=0;i<9;i++){const p=panelLista().find(r=>c.x+c.w/2+4>r.left&&c.x-c.w/2-4<r.right&&y+2>r.top&&y-c.h-2<r.bottom);if(p){const kep=c.im?u1*.7:0;c.x=(p.left+p.right)/2<innerWidth/2?p.right+c.w/2+kep+6:p.left-c.w/2-6}const u=kesz2.find(o=>Math.abs(o.x-c.x)<(o.w+c.w)/2+2&&Math.abs(o.cy-y)<(o.h+c.h)/2+2);if(!u)break;y=u.cy-(u.h+c.h)/2-3}c.cy=y;kesz2.push(c);const e=y-c.y;c.e=c.e===undefined?e:c.e+(e-c.e)*Math.min(1,dt*12);c.style.transform=`translate(-50%,-100%) translate(${c.x.toFixed(1)}px,${(c.y+c.e).toFixed(1)}px)`}}
const keveres=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};

export const api={vezetoE:j=>vezeto()?.k===j.k,T,R,visszajatszas,HELY,H,lista,bent,el,bemond,mondd,felvetel,felvezet,ismerteto,ismertetoVege,narr,vegszo,beszolas,nevek,golnev,nevesNarr,nevhang,nevcsapat,cimke,keveres,kepKulcs,get csalad(){return csalad},get konnyu(){return konnyu},get szunet(){return szunet},fotoURL:j=>(j&&foto(j.nev)?.tv)||null,get szin(){return szin},ui:$('jatekui'),
  arc,elem:j=>({id:j.k,nev:j.nev,szin:j.szin,kep:jKulcs(j)}),jatekos:k=>J.get(k),
  nezet:j=>j&&nezetKuld(j),mindenNezet(){bent().forEach(nezetKuld)},uzen:(j,d)=>{if(j?.el)kuld(j.id,{t:'x',...d})},
  pontot(j,n){if(j&&n){j.pont+=n;const a=jatek?.g?.azon;if(a)(j.jp??={})[a]=(j.jp[a]||0)+n;/* játékonként is, a díjkiosztóhoz */ment();if(j.el)kuld(j.id,{t:'x',pont:j.pont,plusz:n})}},
  poen(fajta,nev,masik='',ms){const p=csalad.poenok[fajta];if(p?.length)bemond(p[Math.random()*p.length|0].replaceAll('{név}',nev).replaceAll('{másik}',masik),ms)},
  // Egyenletes beosztás: 11 fő és 5-ös futam → 4-4-3
  beoszt(js,max){const a=keveres(js),db=Math.max(1,Math.ceil(a.length/max)),r=Array.from({length:db},()=>[]);a.forEach((j,i)=>r[i%db].push(j));return r},
  async szamol(el2){nevAll();ismertetoVege();for(const[s,k]of[['3','harom'],['2','ketto'],['1','egy'],['RAJT!','rajt-szo']]){if(!el2())return;const c=$('szamlalo');c.textContent=s;c.hidden=false;c.style.fontSize=s.length>1?'calc(15*var(--u))':'';c.classList.remove('ut');void c.offsetWidth;c.classList.add('ut');const f=felvetel(k,{fontos:true});if(!f)H.hang(s.length>1?'rajt':'csipp');await varj(s.length>1?100:f?1000:900,el2)}setTimeout(()=>$('szamlalo').hidden=true,700)},
  varj:(ms,e)=>varj(ms,e),
  eredmeny({cim,sorok,gombok=[],megj,lent}){meresEredmeny(gombok);const e=$('eredmeny');e.classList.remove('dobogos','sokan');e.classList.toggle('lent',!!lent);e.replaceChildren(el('h2',{textContent:cim}),el('div',{className:'sorok'+(sorok.length>(lent?4:8)?' ketto':'')},...sorok.map((s,i)=>el('div',{className:'sor',stilus:`--sz:${s.szin}`},el('span',{textContent:s.jel??(s.hely??i+1)+'.'}),arc(s.j,s.faj,s.szin),el('span',{textContent:s.nev}),el('small',{textContent:s.ertek??''}),el('b',{textContent:s.pont?`+${s.pont} pont`:''})))),megj?el('p',{className:'megj',textContent:megj}):'',el('div',{className:'gombok'},...gombok.map((g,i)=>el('button',{className:i?'':'fo',textContent:g.f,onclick:()=>{api.eredmenyBe();g.t()}}))));e.hidden=false;e.fo=gombok[0]},
  eredmenyBe(){if(H.nevSzol()==='nyer')nevAll();$('eredmeny').hidden=true;$('eredmeny').fo=null},
  menu:()=>vissza(),ujra:o=>{const g=jatek.g;if(bent().length<g.min)vissza();/* közben kevesen maradtak: a menü jöjjön, ne üres táj */indit(g,o)}};
// Szünetet tisztelő várakozás; igazat ad, ha a játék közben nem szakadt meg
function varj(ms,el2=()=>true){return new Promise(k=>{let t=0,e=performance.now();const l=()=>{const m=performance.now();if(!szunet)t+=Math.min(300,m-e);e=m;if(!el2())return k(false);if(t>=ms)return k(true);setTimeout(l,40)};l()})}
function tisztit(){api.eredmenyBe();$('szamlalo').hidden=true;$('bemondo').hidden=true;ismertetoVege();api.ui.replaceChildren();cimkek.forEach(c=>c.remove());cimkek.clear();szunetel(false);H.bemondoAll()}
// csendtörő: ha játék közben sokáig senki nem szól, a mesélő közbeszól
const CSEND={renszarvas:'rsz',torony:'torony',hogolyo:'hogolyo',rajz:'rajz',hovar:'hovar',hatproba:'hp',aknakereso:'ak'};
let csend=0,csendAzon='';
function csendTor(dt){const c=CSEND[csendAzon];if(!c||!['megy','rajz'].includes(jatek?.fazis)||H.beszel()||H.nevSzol()){csend=0;return}if((csend+=dt)>16){csend=-Math.random()*5;narr(c+'-kozbe')}}
function indit(g,opc){bill?.indul(g.azon);csendAzon=g.azon;csend=0;const n=bent().length;if(n<g.min){bemond(matchMedia('(orientation:portrait) and (max-width:700px)').matches?'Ehhez tévé vagy gép kell. Telefonon a fenti játékok mennek.':n?`Min. ${g.min} játékos.`:'Előbb lépjen be valaki a telefonjával!');return}qrKi();for(const id of NET.keys())vendeg.delete(id);/* aki közben nevet cserélne, az is a játékot kapja */if(jatek){jatek.vege();jatek=null}visszaTorol();tisztit();szin.nezet={x:0,y:5.2,z:30,cx:0,cy:3.2,cz:-2};utemMeres=0;utemek=[];$('b-konnyu').hidden=true;$('menu').hidden=true;videok();document.body.classList.add('jatekban');$('b-menu').hidden=$('b-szunet').hidden=false;H.zeneHely(g.azon);nyito?.menubol(szin);for(const j of lista())if(!j.el&&!opc?.dontosok?.includes(j.k))j.volt=false;/* akinek induláskor alszik a telefonja, az visszatérve új belépőként szálljon be; a döntősnek már van helye */try{jatek=g.indit(api,opc);jatek.g=g;meresJatek(g.azon,n);api.mindenNezet()}catch(e){console.error(e);vissza();bemond('Ez a játék most nem indult el. Válassz másikat, vagy töltsd újra az oldalt!',5000)}}
function vissza(){if(jatek){jatek.vege();jatek=null}visszaTorol();tisztit();$('menu').hidden=!kesz;document.body.classList.remove('jatekban');$('b-konnyu').hidden=false;$('b-menu').hidden=$('b-szunet').hidden=true;szin.nezet={x:0,y:6,z:35,cx:0,cy:0,cz:-2};if(kesz)nyito?.menube(szin);for(const o of szin.f.values())o.cel=0;H.zeneHely('menu');H.zene('csendes');szin.szel=17;frissit();api.mindenNezet()}
function szunetel(b){szunet=b;$('szunetjel').hidden=!b;$('b-szunet').textContent=b?'▶ Folytatás':'Szünet';szunetKuld()}
const meret=()=>{meretez();if(kesz&&!jatek)utemMeres=26;for(const c of [szin?.cam,jatek?.sik?null:jatek?.cam])if(c){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}for(const c of cimkek.values())c.w=0};addEventListener('resize',meret);
let ut=performance.now(),utemMeres=0,utemek=[];const fps=[];
// Teljes képernyőre váltás vagy átméretezés után, a menüben: néhány képig nem rajzolunk, és megnézzük, milyen sűrűn frissül a képernyő.
function utemMer(ny){if(!utemMeres||jatek||szunet)return false;if(--utemMeres>22)return false;if(utemMeres<20)utemek.push(ny);if(!utemMeres){utemBe(utemek.sort((a,b)=>a-b)[utemek.length>>1]);utemek=[]}return true}
function utemBe(ms){MIN.utem(ms);const lassu=ms>24;$('utem').hidden=!lassu;clearTimeout(utemBe.t);if(lassu)utemBe.t=setTimeout(()=>$('utem').hidden=true,12e3);if(lassu)$('utem').textContent=`A képernyő most csak ${Math.round(1000/ms)} képet mutat másodpercenként, ettől darabosnak látszik a mozgás. Dugd be a laptop töltőjét, és a Rendszerbeállítások → Kijelzők alatt a tévénél válaszd az 1920 × 1080-as felbontást és a 60 Hz-et.`}
let konnyu=localStorage.getItem('konnyu')==='1';
function konnyuBe(b){konnyu=b;localStorage.setItem('konnyu',b?'1':'0');konnyuGrafika(b);MIN.konnyu(b);const g=$('b-konnyu');g.textContent='Könnyű grafika: '+(b?'be':'ki');g.classList.toggle('be',b);videok()}
function kocka(m){requestAnimationFrame(kocka);const nyers=(m-ut)/1000,dt=Math.min(.25,nyers),t0=performance.now();ut=m;if(utemMer(nyers*1000))return;MIN.alkalmaz();fps.push(nyers);if(fps.length>240)fps.shift();vaz++;
  if(!szunet){if(jatek){jatek.frissit(dt);csendTor(dt)}else csend=0;if(nyito&&!jatek)nyito.frissit(dt);if(!jatek&&(kesz||!nyito)||jatek?.szinpados){szin.frissit(Math.min(.05,dt));for(const j of lista()){const h=szin.fejhely(j.k);if(h)cimke(j.k,j.nev,j.szin,h,szin.cam,{ki:!j.el,plusz:jatek?.cimkePlusz?.(j)||'',j:jatek||J.size<9?j:null})}}
    for(const[k,c]of cimkek)if(c.vaz!==vaz){c.remove();cimkek.delete(k)}cimkeRendez(dt)}
  if(!jatek?.sik){const c=jatek&&!jatek.szinpados?jatek:!jatek&&!kesz&&nyito||szin;if(c.cam.aspect!==innerWidth/innerHeight){c.cam.aspect=innerWidth/innerHeight;c.cam.updateProjectionMatrix()}ORA.kezd();if(jatek?.rajzol)jatek.rajzol(R);/* osztott kép: a játék maga rajzol */else R.render(c.sc,c.cam);ORA.vege();if(jatek&&!szunet&&!konnyu&&VISSZAJATSZOK.includes(jatek.g?.azon))rogzit(R.domElement);MIN.frissit(nyers*1000,performance.now()-t0,ORA.ms,!jatek||jatek.fazis!=='megy')}}
// a hosszú internetes címet értelmes helyen törjük: oldal, mappa, kód (a wifis cím egy sor marad)
function cimKiir(s){const m=s.length>24&&s.match(/^([^/]+)(\/(?:[^#]*\/)?)([^#/]*)(#.+)?$/);$('cimszoveg').replaceChildren(...(m?m.slice(1).filter(Boolean).map(t=>Object.assign(document.createElement('span'),{textContent:t,className:t[0]==='#'?'kod':''})):[s]))}
function cimMutat(){const l=halo.cimek.length?halo.cimek:halo.cim?[halo.cim]:[],c=l[cimI%Math.max(1,l.length)];if(!c){$('cimszoveg').textContent='A laptop most nincs wifin. Csatlakoztasd, és töltsd újra az oldalt.';return}$('qr').replaceChildren(qrVaszon(c));cimKiir(c.replace(/^https?:\/\//,''));qrNagyRajzol();$('halozat').textContent=halo.mod==='helyi'?'Ugyanazon a wifin legyen, mint a gép!'+(l.length>1?` (${cimI%l.length+1}/${l.length}. cím, a nagy kódnál válthatsz)`:''):'Interneten keresztül';const zart=eler&&eler[new URL(c).hostname]===false;$('halozat').classList.toggle('baj',!!zart);if(zart)$('halozat').textContent='A Mac tűzfala nem engedi be a telefonokat. Zárd be a fekete ablakot, indítsd újra, és ha kérdez a „node”-ról: Engedélyezés.'}
// Elérik-e a telefonok ezt a gépet? A kiszolgáló a saját wifi-címén próbál bejönni (csak a laptopról futó változatnál).
let eler=null;async function elerProba(){if(halo.mod!=='helyi')return;try{eler=await(await fetch('/api/proba')).json();cimMutat()}catch{}}
// QR-kód nagyban: a kicsire kattintva bejön, bárhová kattintva (vagy Esc, Enter) bezárul
let qrNagy=null;
function qrKi(){qrNagy?.remove();qrNagy=null}
function qrNagyRajzol(){if(!qrNagy)return;const l=halo.cimek.length?halo.cimek:halo.cim?[halo.cim]:[],c=l[cimI%Math.max(1,l.length)];if(!c)return qrKi();
  const masik=l.length>1?el('button',{textContent:'Nem nyílik meg? Másik cím',onclick:e=>{e.stopPropagation();cimI++;cimMutat()}}):'';
  qrNagy.replaceChildren(el('div',{},qrVaszon(c),el('b',{textContent:'Olvasd be telefonnal!'}),el('span',{textContent:c.replace(/^https?:\/\//,'')}),masik,el('small',{textContent:'Bezárás: kattints bárhová'})))}
$('qr').onclick=()=>{if(!halo||!(halo.cim||halo.cimek.length))return;qrKi();qrNagy=el('div',{id:'qrnagy',onclick:qrKi});document.body.append(qrNagy);qrNagyRajzol()};
$('nullaz').onclick=e=>{const b=e.currentTarget;if(b.dataset.b){lista().forEach(j=>{j.pont=0;j.jp={}});KIRAKOTT.clear();ment();frissit();api.mindenNezet();delete b.dataset.b;b.textContent='Pontok nullázása'}else{b.dataset.b=1;b.textContent='Biztos? Kattints még egyszer';setTimeout(()=>{delete b.dataset.b;b.textContent='Pontok nullázása'},3000)}};
const teljes=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});
const hangGomb=()=>{$('b-hang').className=H.nemaE()?'ki':'';$('b-beszed').className=hangos?'':'ki'};
$('b-menu').onclick=vissza;$('b-szunet').onclick=()=>szunetel(!szunet);$('b-hang').onclick=()=>{H.nemit();if(H.nemaE())H.bemondoAll();hangGomb()};$('b-beszed').onclick=()=>{hangos=!hangos;localStorage.setItem('beszed',hangos?'1':'0');if(!hangos)H.bemondoAll();hangGomb()};$('b-teljes').onclick=teljes;$('b-konnyu').onclick=()=>{if(!jatek){konnyuBe(!konnyu);bemond(konnyu?'Könnyű grafika bekapcsolva: a Sálkígyó 2D-s lesz, a többi egyszerűbb.':'Szép grafika bekapcsolva.',3200)}};
$('eszkoz').addEventListener('click',e=>e.target.blur());
addEventListener('keydown',e=>{if(e.repeat||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(qrNagy){if(k==='escape'||k==='enter'||k===' '){e.preventDefault();qrKi()}return}if(!kesz){if(k==='enter'){e.preventDefault();$('indul').click()}return}
  if(k==='escape'&&jatek){vissza();return}if(k==='f')teljes();if(k==='n')$('b-hang').click();if(k==='b')$('b-beszed').click();if(k==='k'&&!jatek)$('b-konnyu').click();
  if(jatek){if(k===' '){e.preventDefault();szunetel(!szunet)}if(k==='enter'){e.preventDefault();const f=$('eredmeny').fo;if(f){api.eredmenyBe();f.t()}else jatek.tovabb?.()}}
  else{if(k==='arrowright'||k==='arrowleft'){kival=(kival+(k==='arrowright'?1:JATEKOK.length-1))%JATEKOK.length;jatekKartyak()}if(k==='enter'){e.preventDefault();indit(JATEKOK[kival])}}});
// Játék közben ne sötétedjen el a képernyő. A böngésző elengedi, ha az oldal háttérbe kerül, ezért visszatéréskor újra kérjük.
let zar=null;async function ebren(){if(!kesz||document.hidden||zar&&!zar.released)return;try{zar=await navigator.wakeLock?.request('screen')??null}catch{}}
document.addEventListener('visibilitychange',ebren);addEventListener('pointerdown',ebren);
H.nevLista();
$('indul').onclick=()=>{kesz=true;api.mindenNezet();ebren();H.indit();$('kezdo').remove();$('menu').hidden=false;szin.nezet={x:0,y:6,z:35,cx:0,cy:0,cz:-2};nyito?.menube(szin);videok();if(!document.fullscreenElement&&!navigator.webdriver)teljes();H.zene('csendes');udvozol()};
// Az üdvözlés akkor szól, amint a felvétel betöltődött; 4 mp után vagy játék közben már nem
async function udvozol(){for(let i=0;i<40&&!jatek;i++){if(H.vanFelvetel('udv')){felvetel('udv');return}await new Promise(k=>setTimeout(k,100))}}

try{const r=await fetch('/api/csalad',{cache:'no-store'});if(r.ok)csalad=csaladOlvas(await r.text())}catch{}
await fotokBe();
document.title=csalad.nev;$('cim').textContent=$('kcim').textContent=csalad.nev;
szin=new Szinpad();meret();hangGomb();konnyuBe(konnyu);utemBe(elsoUtem);$('b-menu').hidden=$('b-szunet').hidden=true;frissit();
// A játékok világát előre felépíti és egyszer kirajzolja, hogy az első indításnál ne akadjon meg a kép
for(const g of JATEKOK)if(g.elokeszit&&!(konnyu&&g.azon==='kigyo'))try{const s=g.elokeszit();await R.compileAsync(s.sc,s.cam);R.render(s.sc,s.cam)}catch(e){console.error(e)}
// A nyitókép faluja a „Kezdjük!” után a menü háttere is. Ha nem épülne fel, marad a menü képe.
try{await R.compileAsync(szin.sc,szin.cam);R.render(szin.sc,szin.cam);nyito=new Nyito();meret();await R.compileAsync(nyito.sc,nyito.cam)}catch(e){console.error(e);nyito=null}
ut=performance.now();requestAnimationFrame(kocka);
bill=billentyus({kez,J,torol,jatek:()=>jatek,csatlakozva:id=>NET.has(id)});
halo=await gazdaHalo(kez);for(const x of document.querySelectorAll('.teveszam'))x.textContent=JATEKOK.length;$('indul').disabled=false;$('indul').textContent='Kezdjük!';cimMutat();elerProba();
// Fejlesztői ablak a próbákhoz, csak ezen a gépen
window.__kupa={dij:dijIndul,get kartyak(){return kartyak},get szin(){return szin},get ebren(){return !!zar&&!zar.released},get nyito(){return nyito},minoseg:MIN,ora:ORA,konnyuBe,api,J,fotok,get jatek(){return jatek},indit:(a,o)=>indit(JATEKOK.find(g=>g.azon===a),o),vissza,get fps(){const a=[...fps].sort((x,y)=>x-y);return{median:1/a[a.length>>1],p95:1/a[Math.floor(a.length*.95)]}}};

import {meresMegnyitas,meresJatek,meresEredmeny,MERUNK} from './meres.js';if(!window.__mert)meresMegnyitas('/');if(MERUNK)document.querySelector('#kezdo p')?.append(' Névtelen látogatásszámlálás, süti nélkül.');

import './sugo.js';
