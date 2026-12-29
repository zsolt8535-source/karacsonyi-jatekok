// A telefon csak irányító: a tévé megmondja, melyik nézetet mutassa, a telefon a gombnyomásokat küldi.
import {telefonHalo} from './halo.js';
import torony from './jatekok/torony-telefon.js';import hovar from './jatekok/hovar-telefon.js';import leghoki from './jatekok/leghoki-telefon.js';import renszarvas from './jatekok/renszarvas-telefon.js';import hobuli from './jatekok/hobuli-telefon.js';import mikulas from './jatekok/mikulas-telefon.js';import grincs from './jatekok/grincs-telefon.js';import {szokeresoNezetek} from './jatekok/szokereso-telefon.js';
import {minigolf} from './jatekok/minigolf-telefon.js';
import {manocsuzli} from './jatekok/manocsuzli-telefon.js';
import bujocska from './jatekok/bujocska-telefon.js';
import hatproba from './jatekok/hatproba-telefon.js';


import aknakereso from './jatekok/aknakereso-telefon.js';
import gombfoci from './jatekok/gombfoci-telefon.js';
import csillag from './jatekok/csillag-telefon.js';
import {megyecsataNezetek} from './jatekok/megyecsata-telefon.js';import {felismeroNezetek} from './jatekok/felismero-telefon.js';
import {rajzNezetek} from './jatekok/rajz-telefon.js';import hogolyo from './jatekok/hogolyo-telefon.js';import {Kormany,Irany} from './huzokar.js';import vezeto from './vezeto.js';
const lap=document.getElementById('lap'),vonal=document.getElementById('vonal');
const el=(t,o={},...gy)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(o))k in e&&k!=='style'?e[k]=v:e.setAttribute(k,v);e.append(...gy.filter(x=>x!=null&&x!==false));return e};
let tok;try{tok=localStorage.getItem('kupatelefon')}catch{}if(!tok){tok=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('');try{localStorage.setItem('kupatelefon',tok)}catch{}}
let halo={kuld(){},friss(){}},en=null,nez=null,kv=null,takar=[],masutt=false;const kepek=new Map();
const kuld=d=>halo.kuld(d),be=(a,d={})=>kuld({t:'i',a,z:nez?.azon,...d}),kormanyoz=(a,d,ms)=>halo.friss({t:'i',a,z:nez?.azon,...d},ms),rezeg=m=>{try{navigator.userActivation?.hasBeenActive!==false&&navigator.vibrate?.(m)}catch{}};
const img=k=>{const i=el('img',{alt:'',draggable:false});i.dataset.k=k||'';if(kepek.has(k))i.src=kepek.get(k);return i};
// ébren tartás: biztonságos oldalon a hivatalos út, a laptopos (http) változatban a néma videó
let zar;const vid=document.getElementById('ebren');async function ebren(){if(document.hidden)return;try{if('wakeLock'in navigator){if(!zar||zar.released)zar=await navigator.wakeLock.request('screen')}else if(vid.paused)await vid.play()}catch{}}
addEventListener('pointerup',ebren);document.addEventListener('visibilitychange',ebren);
for(const e of ['gesturestart','contextmenu','dblclick'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});
// Irányítás közben a telefon semmit ne csináljon az érintéssel: ne görgessen, ne nagyítson, a széléről húzva ne lépjen vissza
for(const e of ['touchstart','touchmove','touchend'])document.addEventListener(e,x=>{if(lap.classList.contains('fix')&&x.cancelable&&!x.target.closest?.('button,input,form'))x.preventDefault()},{passive:false});

function fejlec(){const e=el('div',{className:'en'},img(en?.kep),el('b',{textContent:en?.nev||''}),el('span',{id:'pont',textContent:(en?.pont??0)+' pont'}));return e}
function rajzol(gy,fix=false){takar.splice(0).forEach(f=>f());lap.className=fix?'fix':'';lap.replaceChildren(...gy.filter(Boolean));lap.scrollTop=0}
const veg=f=>takar.push(f);
const idozit=(f,ms)=>{const i=setInterval(f,ms);veg(()=>clearInterval(i))};

// --- belépés
// kiv.kesz: a beírt nevet a listából választotta, vagy a „Nincs a listában” gombbal elfogadta
let kiv={nev:null,faj:null,mas:false,iras:'',kesz:false},nevek=[];
const jel=n=>n.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
fetch('hangok/nevlista/nevek.json').then(r=>r.ok?r.json():[]).then(l=>{nevek=l.map(n=>({n,j:jel(n)}));if(kiv.mas&&!kiv.kesz&&document.getElementById('sajat'))valaszt(kv)}).catch(()=>{});
// ékezet és kisbetű nem számít; a pontos egyezés, majd az így kezdődők, végül a máshol egyezők jönnek
function talal(s){const j=jel(s);if(!j)return[];const r=x=>x.j===j?0:x.j.startsWith(j)?1:x.j.includes(j)?2:3;return nevek.map(x=>[r(x),x.n]).filter(x=>x[0]<3).sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1],'hu')).slice(0,6).map(x=>x[1])}
function valaszt(m){kv=m;nez=null;if(m.en&&!kiv.nev&&!kiv.mas){if(m.nevek.some(n=>n.n===m.en.nev))kiv.nev=m.en.nev;else{kiv.mas=true;kiv.iras=m.en.nev;kiv.kesz=true}kiv.faj=m.en.faj}
  if(!m.nevek.length){kiv.mas=true;kiv.nev=null}// névsor nélkül (nyilvános változat) rögtön a beíró mező látszik
  if(kiv.nev&&m.nevek.find(n=>n.n===kiv.nev)?.x)kiv.nev=null;if(kiv.faj&&m.fajok.find(f=>f.f===kiv.faj)?.x)kiv.faj=null;
  const akt=document.activeElement?.id==='sajat',go=el('button',{className:'fo ragad',textContent:m.en?'Kész':'Beszállok!',onclick(){const nev=kiv.mas?kiv.kesz&&kiv.iras.trim():kiv.nev;if(!nev)return;ebren();kuld({t:'be',nev,faj:kiv.faj,valt:!!kiv.faj})}}),frissGo=()=>{const jo=!!(kiv.mas?kiv.kesz&&kiv.iras.trim():kiv.nev);go.disabled=!jo;go.textContent=!jo?(kiv.mas?kiv.iras.trim()?'Koppints a nevedre!':'Keresd meg a neved!':'Válassz nevet!'):m.en?'Kész':'Beszállok!'};
  const inp=kiv.mas?el('input',{id:'sajat',value:kiv.iras,maxLength:14,placeholder:'Írd be a keresztneved',autocomplete:'off',autocorrect:'off',spellcheck:false,enterKeyHint:'done',onfocus(){setTimeout(()=>{const b=document.querySelector('.beiras');if(b&&document.activeElement===inp)lap.scrollTop+=b.getBoundingClientRect().top-lap.getBoundingClientRect().top-4},50)},oninput(){kiv.iras=inp.value;kiv.kesz=false;lista()}}):null;
  const tal=kiv.mas?el('div',{className:'talalat'}):null,elfogad=n=>{kiv.iras=n;kiv.kesz=true;inp.value=n;inp.blur();lista()};
  // a találatok külön frissülnek, hogy gépelés közben a beíró mező ne épüljön újra
  function lista(){frissGo();const s=kiv.iras.trim();if(kiv.kesz){tal.replaceChildren(el('p',{className:'jo',textContent:'✓ '+s+' leszel'}));return}
    const l=talal(s);tal.replaceChildren(...l.map(n=>el('button',{textContent:n,onclick(){elfogad(n)}})),...(s?[el('button',{className:'nincs',textContent:nevek.some(x=>x.j===jel(s.split(/\s+/)[0]))&&/\s/.test(s)?`Így jó: „${s}”`:`Nincs a listában, így jó: „${s}”`,onclick(){elfogad(s)}})]:[]))}
  const g=lap.scrollTop;rajzol([el('h1',{textContent:m.cim}),m.hiba&&el('p',{className:'hiba',role:'alert',textContent:m.hiba}),
    // a névbeírás legfelül van, így a billentyűzet mellett is látszik
    inp&&el('div',{className:'beiras'},el('h2',{textContent:'Keresd meg a neved!'}),inp,tal),
    m.nevek.length>0&&el('h2',{textContent:kiv.mas?'Vagy válassz a névsorból:':'Ki vagy?'}),
    m.nevek.length>0&&el('div',{className:'nevek'},...m.nevek.map(n=>el('button',{className:kiv.nev===n.n&&!kiv.mas?'v':'',disabled:n.x,onclick(){kiv.mas=false;kiv.nev=n.n;const f=m.fajok.find(f=>f.f===n.f);kiv.faj=f&&!f.x?n.f:null;valaszt({...kv,hiba:null})}},n.k&&img(n.k),el('span',{textContent:n.n}),n.v&&el('small',{textContent:'visszalépés'}))),el('button',{className:'mas'+(kiv.mas?' v':''),textContent:'Más vagyok',onclick(){kiv.mas=true;kiv.nev=null;kiv.iras='';kiv.kesz=false;valaszt({...kv,hiba:null});lap.scrollTop=0;document.getElementById('sajat')?.focus({preventScroll:true})}})),
    figNyit?el('h2',{textContent:'Melyik figura leszel?'}):el('button',{className:'masfig',textContent:'Másik figurát kérek',onclick(){figNyit=true;valaszt({...kv,hiba:null});lap.querySelector('.figurak')?.scrollIntoView({block:'nearest'})}}),el('div',{className:'figurak',hidden:!figNyit},...m.fajok.map(f=>el('button',{className:kiv.faj===f.f?'v':'',disabled:f.x,onclick(){kiv.faj=f.f;valaszt({...kv,hiba:null})}},img(f.k),f.f))),go]);lap.scrollTop=g;frissGo();if(inp)lista();if(akt&&inp){inp.focus();inp.setSelectionRange(99,99)}}

// --- nézetek
let bolondIg=0;// a várakozó lap hat gombja közös szünetet tart (g.m), hogy ne lehessen szétnyomkodni
let golyoIg=0;// a következő hógolyóig a gomb halvány, közben újrarajzoláskor is
const varGomb=g=>{const b=el('button',{className:'v-'+g.a,textContent:g.f,...(g.l&&{ariaLabel:g.l})}),halvany=b.halvany=()=>{const m=Math.max(g.a==='golyo'?golyoIg:0,g.m?bolondIg:0)-Date.now();if(m<=0)return;b.classList.add('var');b.style.setProperty('--m',m+'ms');setTimeout(()=>b.classList.remove('var'),m)};let t;b.onpointerdown=()=>{clearTimeout(t);b.classList.add('nyom')};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{t=setTimeout(()=>b.classList.remove('nyom'),130)};b.onclick=()=>{if(b.classList.contains('var'))return;rezeg(15);be(g.a);if(g.a==='golyo'){golyoIg=Date.now()+1550;halvany()}if(g.m){bolondIg=Date.now()+g.m;for(const x of b.parentNode.children)x.halvany?.()}};if(g.a==='golyo'||g.m)halvany();return b};
let figNyit=false;// a belépésnél a figurák rácsa csak kérésre nyílik ki (itt áll, mert a nyilvános csomag a belépő részt kicseréli)
let palyaNyit='';// az autóverseny „Több választás” része nyitva marad, amíg a tévé újraküldi a lapot
const N={
  var:v=>rajzol([fejlec(),el('h1',{textContent:v.cim}),v.szoveg&&el('p',{textContent:v.szoveg}),v.gombok&&el('div',{className:'gomb2'+(v.gombok.length>4?' hat':'')},...v.gombok.map(varGomb)),v.valtoztat&&el('div',{className:'also'},el('button',{textContent:'Másik név vagy figura',onclick(){kiv={nev:null,faj:null,mas:false,iras:'',kesz:false};figNyit=true;kuld({t:'valt'})}}),el('button',{textContent:'Kilépek',onclick(){kuld({t:'lep'})}}))]),
  // autó: gáz nincs, magától megy. A három gombon kívül az egész képernyő kormány: ahol az ujj leér, onnan számít a húzás.
  // Közben a másik ujj bárhová koppintva is dob, így egyik kéznek sem kell odanéznie.
  kormany(v){palyaNyit='';const fegyver=(a,ikon,nev)=>{const jel=el('span'),g=el('div',{className:'fegyver f-'+a},el('em',{textContent:ikon}),el('b',{textContent:nev}),jel);
      g.onpointerdown=e=>{e.preventDefault();e.stopPropagation();ebren();rezeg(20);g.classList.add('le');setTimeout(()=>g.classList.remove('le'),140);be(a)};
      return{g,db:(n,mp)=>{g.classList.toggle('van',n>0);g.classList.toggle('tolt',!n&&mp>0);jel.textContent=n>0?'●'.repeat(n):mp>0?`${mp} mp`:a==='n'?'mindjárt':'szedj ajándékot'}}};
    const nitro=fegyver('n','🔥','Nitró'),bomba=fegyver('b','💣','Bomba'),golyo=fegyver('d','❄️','Hógolyó'),nyil=d=>{const e=el('div');e.innerHTML=`<svg viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`;return e},b=nyil('M17 3v18L4 12z'),j=nyil('M7 3v18l13-9z'),gomb=el('i'),sav=el('div',{className:'sav'},b,j,gomb,el('p',{textContent:'Húzd jobbra-balra!'}));
    const k=new Kormany();let u=null,utobbi=0;const kld=()=>kormanyoz('k',{st:utobbi,g:1},16);// g: a frissítés előtti tévé-oldalnak kell
    const mutat=()=>{const st=+k.ertek(performance.now()).toFixed(2);b.classList.toggle('v',st<-.08);j.classList.toggle('v',st>.08);sav.classList.toggle('v',k.lent);gomb.style.transform=`translateX(${st*Math.min(110,sav.clientWidth*.3)}px)`;if(st!==utobbi){utobbi=st;kld()}};
    const dob=()=>{rezeg(20);be('d')},el_=()=>{u=null;k.fel();mutat()};
    rajzol([fejlec(),el('div',{className:'kormany'},nitro.g,bomba.g,golyo.g,sav)],true);
    lap.onpointerdown=e=>{e.preventDefault();ebren();if(u!==null){if(e.pointerId!==u)dob();return}u=e.pointerId;try{lap.setPointerCapture(u)}catch{}const r=sav.getBoundingClientRect();k.le(e.clientX,r.left,r.right,performance.now());mutat()};
    lap.onpointermove=e=>{if(e.pointerId===u){k.mozd(e.clientX);mutat()}};lap.onpointerup=lap.onpointercancel=e=>{if(e.pointerId===u)el_()};
    nitro.db(v.nitro||0,v.nitroVar);bomba.db(v.bomba||0);golyo.db(v.golyo||0);nitro.g.hidden=bomba.g.hidden=v.nitro==null;golyo.g.parentNode.classList.toggle('egy',v.nitro==null);
    // elveszett ujj ellen 0,7 mp-enként megismétli az állást
    idozit(()=>{if(utobbi)kld()},700);idozit(()=>{if(k.var())mutat()},40);
    const ki=()=>{if(u!==null)el_()};addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);veg(()=>{removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);lap.onpointerdown=lap.onpointermove=lap.onpointerup=lap.onpointercancel=null});
    return x=>{if('golyo'in x)golyo.db(x.golyo);if('bomba'in x)bomba.db(x.bomba);if('nitro'in x)nitro.db(x.nitro,x.nitroVar)}},
  // kígyó: bárhová téve az ujjat, onnan számít, merre húzod; elengedve megy tovább egyenesen
  bot(v){const i=el('i'),kor=el('div',{className:'kor'},i),b=el('div',{className:'bot'},kor,el('p',{textContent:'Tedd le bárhová az ujjad, és húzd arra, amerre menni akarsz a tévén!'})),szam=el('b'),mi=el('span',{textContent:v.cel||''}),e2=el('div',{className:'salhossz'},szam,mi),k=new Irany();let u=null,ua=null,mt=0;szam.textContent=v.hossz??'';
    const mutat=()=>{const r=b.getBoundingClientRect();kor.style.transform=`translate(${k.x0-r.left-r.width/2}px,${k.y0-r.top-r.height/2}px)`;i.style.transform=`translate(${k.x-k.x0}px,${k.y-k.y0}px)`;const a=k.ertek();if(a!==null&&(ua===null||Math.abs(Math.atan2(Math.sin(a-ua),Math.cos(a-ua)))>.04)){ua=a;kormanyoz('sz',{r:+a.toFixed(2)},16)}};
    rajzol([fejlec(),e2,b],true);
    lap.onpointerdown=e=>{e.preventDefault();ebren();if(u!==null)return;u=e.pointerId;ua=null;try{lap.setPointerCapture(u)}catch{}k.le(e.clientX,e.clientY);b.classList.add('v');mutat()};lap.onpointermove=e=>{if(e.pointerId===u){k.mozd(e.clientX,e.clientY);mutat()}};
    const ki=()=>{u=null;k.fel();b.classList.remove('v');kor.style.transform=i.style.transform=''};lap.onpointerup=lap.onpointercancel=e=>{if(e.pointerId===u)ki()};addEventListener('blur',ki);veg(()=>{removeEventListener('blur',ki);lap.onpointerdown=lap.onpointermove=lap.onpointerup=lap.onpointercancel=null});
    return x=>{if('hossz'in x)szam.textContent=x.hossz;if(x.ok){mi.textContent=x.ok;szam.dataset.db=x.db??'';e2.classList.add('baj');clearTimeout(mt);mt=setTimeout(()=>{mi.textContent=v.cel||'';delete szam.dataset.db;e2.classList.remove('baj')},2600)}}},
  // választás játékosok (vagy bármi más) közül: tipp, szavazás, célzás, később kvíz
  palyaval(v){const pal=v.palyak[v.pi],md=v.modok.find(m=>m.id===v.mod),bj=v.bajn&&v.bajnok?.find(b=>b.n===v.bajn),tobb=el('div',{className:'ptobb',hidden:palyaNyit!==v.azon}),tg=el('button',{className:'tobbgomb',onclick(){rezeg(15);ebren();palyaNyit=tobb.hidden?v.azon:'';allit()}}),allit=()=>{tobb.hidden=palyaNyit!==v.azon;rovid.hidden=!tobb.hidden;tg.textContent=tobb.hidden?'Több választás':'Kész, ez jó lesz'},rovid=el('div',{className:'provid'},el('img',{alt:'',draggable:false,src:new URL('../videok/palya-'+pal.kep+'.jpg',import.meta.url).href}),el('b',{textContent:bj?bj.cim:pal.nev}),el('small',{textContent:md.cim+' mód'}));
    const gomb=(valt,oszt,t,...gy)=>el('button',{className:oszt+(valt?' v':''),onclick(){rezeg(20);ebren();t()}},...gy);
    rajzol([fejlec(),el('div',{className:'palyaval'},el('h2',{textContent:'Te jössz! Ha mindenki kész, nyomd meg: Kezdjük!'}),rovid,tg,tobb)]);tobb.append(...[
      v.bajnok&&el('div',{className:'bajn'},...v.bajnok.map(b=>gomb(b.n===v.bajn,'',()=>be('bajn',{v:b.n}),el('b',{textContent:b.cim}),el('small',{textContent:b.mi})))),
      el('div',{className:'modok'},...v.modok.map(m=>gomb(m.id===v.mod,'',()=>be('mod',{v:m.id}),el('b',{textContent:m.cim}),el('small',{textContent:m.mi})))),
      v.utvonal&&el('ol',{},...v.utvonal.map(t=>el('li',{textContent:t}))),
      !v.utvonal&&el('div',{className:'racs'},...v.palyak.map((p,i)=>gomb(i===v.pi,'pk',()=>be('palya',{v:i}),el('img',{alt:'',draggable:false,src:new URL('../videok/palya-'+p.kep+'.jpg',import.meta.url).href}),el('span',{},el('b',{textContent:p.nev}),el('small',{textContent:p.mi})))))].filter(Boolean));allit()},
  lista(v){let val=v.valasztott??null,t=0;const csik=v.tolt?el('div',{className:'csik'},el('i')):null,gr=el('div',{className:'valasztok'+(v.elemek.length<=6?' keves':v.elemek.length>9?' sok':'')},...v.elemek.map(e=>{const b=el('button',{onclick(){if(v.tolt&&performance.now()<t)return;rezeg(20);if(!v.tolt){val=e.id;[...gr.children].forEach(c=>c.classList.toggle('v',c.dataset.id===e.id))}be(v.a||'v',{v:e.id})}},e.kep&&img(e.kep),el('span',{textContent:e.nev}));b.dataset.id=e.id;b.style.setProperty('--c',e.szin||'#fff');if(e.id===val)b.classList.add('v');return b}));
    const m=el('p',{textContent:v.szoveg||''});rajzol([fejlec(),el('h1',{textContent:v.cim,className:v.cim.length>60?'hosszu':''}),(v.szoveg||v.tolt)&&m,csik,gr]);
    const tolt=(ms,ossz=v.tolt*1000)=>{t=performance.now()+ms;gr.classList.add('tolt');csik.firstChild.dataset.o=ossz};if(v.tolt){if(v.maradt>0)tolt(v.maradt);idozit(()=>{const h=t-performance.now();if(h<=0)gr.classList.remove('tolt');csik.firstChild.style.transform=`scaleX(${h>0?1-h/(v.tolt*1000):1})`},80)}
    return x=>{if(x.tolt)tolt(x.tolt);if(x.szoveg)m.textContent=x.szoveg}},
  // a tó kicsiben: ahová koppint, oda esik az ajándék vagy a hógolyó
  terkep(v){let mi='golyo',t=0;const c=el('canvas'),k=el('div',{className:'terkep'},c),csik=el('div',{className:'csik'},el('i')),g1=el('button',{textContent:'Hógolyó',className:'v'}),g2=el('button',{textContent:'Ajándék'}),val=x=>{mi=x;g1.className=x==='golyo'?'v':'';g2.className=x==='golyo'?'':'v'};g1.onclick=()=>val('golyo');g2.onclick=()=>val('ajandek');k.style.aspectRatio=v.arany;
    k.onpointerdown=e=>{e.preventDefault();if(performance.now()<t)return;const r=k.getBoundingClientRect();rezeg(20);be('ledob',{mi,x:+((e.clientX-r.left)/r.width*2-1).toFixed(3),y:+(1-(e.clientY-r.top)/r.height*2).toFixed(3)})};
    rajzol([fejlec(),el('h1',{textContent:v.cim}),el('p',{textContent:v.szoveg}),el('div',{className:'valto'},g1,g2),k,csik]);const tolt=ms=>{t=performance.now()+ms};if(v.maradt>0)tolt(v.maradt);idozit(()=>{const h=t-performance.now();k.classList.toggle('tolt',h>0);csik.firstChild.style.transform=`scaleX(${h>0?1-h/(v.tolt*1000):1})`},80);
    const pont=l=>{const w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2,x=c.getContext('2d');for(const [px,py,sz] of l){x.fillStyle=sz;x.beginPath();x.arc((px+1)/2*w,(1-py)/2*h,h*.045,0,7);x.fill();x.lineWidth=3;x.strokeStyle='#fff';x.stroke()}};
    return x=>{if(x.tolt)tolt(x.tolt);if(x.pontok)pont(x.pontok)}}
};
Object.assign(N,rajzNezetek({el,rajzol,fejlec,be,rezeg,idozit,veg,ebren}));
N.hogolyo=hogolyo({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren});
N.torony=torony({el,fejlec,rajzol,be,rezeg,idozit,veg,ebren});
N.hovar=hovar({el,fejlec,rajzol,be,rezeg,idozit,veg,ebren,img});
N.leghoki=leghoki({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren,lap});
N.hobuli=hobuli({el,rajzol,be,rezeg,veg,ebren});
N.grincs=grincs({el,fejlec,rajzol,be,rezeg,veg,ebren,img});
N.mikulas=mikulas({el,fejlec,rajzol,kormanyoz,rezeg,idozit,veg,ebren,lap});
N.renszarvas=renszarvas({el,fejlec,rajzol,kormanyoz,rezeg,idozit,veg,ebren,lap});
Object.assign(N,szokeresoNezetek({el,rajzol,fejlec,be,rezeg,idozit,veg,ebren}));
Object.assign(N,megyecsataNezetek({el,rajzol,fejlec,be,rezeg,idozit,veg,ebren}));Object.assign(N,felismeroNezetek({el,rajzol,fejlec,be,rezeg,idozit,ebren}));
N.minigolf=minigolf({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren,lap});
N.manocsuzli=manocsuzli({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren,lap});
N.bujocska=bujocska({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren});
N.hatproba=hatproba({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren});



N.aknakereso=aknakereso({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren});
N.gombfoci=gombfoci({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren});
N.csillag=csillag({el,rajzol,be,rezeg,veg,ebren});
// Ha épp lenyomva van egy gomb, a névválasztó újrarajzolása megvárja, amíg felengedi: különben elveszne az érintése, ha közben más is belép
let ujj=false,varoValaszt=null,valasztJel='';const ujjFel=()=>{ujj=false;if(varoValaszt)setTimeout(()=>{const m=varoValaszt;varoValaszt=null;if(m)uz(m)},60)};
addEventListener('pointerdown',()=>ujj=true,true);for(const e of ['pointerup','pointercancel'])addEventListener(e,ujjFel,true);
let friss=null;const vezerlo=vezeto({el,kuld,rezeg,ebren});// az elsőként belépő telefonján: játékválasztás, indítás, továbblépés
// --- bekiabáló: csak akkor látszik, amikor épp nem te játszol (várakozol, kiestél, tippelsz)
let bk=null;
function bekiabalo(kell){
  if(!kell||!en?.bk){bk?.remove();bk=null;lap.style.paddingBottom='';document.body.classList.remove('bkvan');return}
  document.body.classList.add('bkvan');
  if(!bk){let var_=0;const kuldd=m=>{if(Date.now()<var_)return false;var_=Date.now()+3000;kuld({t:'bk',...m});rezeg(20);bk.classList.add('var');nyit(false,'Elküldve ✓');setTimeout(()=>{if(!bk)return;bk.classList.remove('var');nyito.textContent=BKFEL},3000);return true},
      // alapból csak egy gomb van kint; küldés után magától becsukódik
      BKFEL='💬 Üzenj a tévére',nyito=el('button',{type:'button',className:'bknyit',textContent:BKFEL,onclick(){rezeg(15);nyit(true)}}),nyit=(ki,f=BKFEL)=>{bk.classList.toggle('nyitva',ki);nyito.textContent=f;if(!ki)irj.blur();bkHely()};
    const irj=el('input',{maxLength:40,placeholder:'Írj a tévére…',autocomplete:'off',enterKeyHint:'send'});
    bk=el('form',{id:'bk',onsubmit(e){e.preventDefault();const sz=irj.value.trim();if(sz&&kuldd({sz}))irj.value=''}},nyito,el('div',{},...en.bk.map((f,n)=>el('button',{type:'button',className:f.length>3?'szo':'',textContent:f,onclick:()=>kuldd({n})}))),el('div',{},irj,el('button',{textContent:'Küldés'}),el('button',{type:'button',className:'bkcsuk',ariaLabel:'Bezárás',textContent:'✕',onclick:()=>nyit(false)})));
    document.body.append(bk)}
  bkHely()}
const bkHely=()=>{if(bk)lap.style.paddingBottom=bk.offsetHeight+8+'px'};addEventListener('resize',bkHely);// elforgatáskor a sáv magassága változik
// ha egy nézet kirajzolása elakad, fél másodperc múlva még egyszer megpróbálja
function mutat(m,ujra=true){try{return(N[m.v]||N.var)(m)||null}catch(e){console.error(e);if(ujra)setTimeout(()=>{if(nez===m)friss=mutat(m,false)},500);return null}}
// Szünet a tévén: minden telefon mutatja, az elsőként belépőé folytathatja is
const szunLap=el('section',{id:'szunlap',hidden:true});document.body.append(szunLap);
function szunet(a){szunLap.hidden=!a;if(a)szunLap.replaceChildren(el('h1',{textContent:'Szünet'}),el('p',{textContent:a===2?'Ha mindenki itt van, mehet tovább.':'Mindjárt folytatjuk!'}),...(a===2?[el('button',{className:'fo',textContent:'▶ Folytatás',onclick(){rezeg(25);ebren();kuld({t:'vez',folyt:1})}})]:[]))}
function uz(m){
  if(m.t==='sz'){szunet(m.a);return}
  if(['valaszt','nincsgazda','masutt','kirakva'].includes(m.t))szunet(0);
  if(m.t==='vez'){vezerlo.uz(m);return}
  if(['valaszt','nincsgazda','masutt','kirakva'].includes(m.t))vezerlo.lathato(false);else if(m.t==='v')vezerlo.lathato(true);
  if(m.t==='kep'){kepek.set(m.k,m.u);document.querySelectorAll('img').forEach(i=>{if(i.dataset.k===m.k)i.src=m.u});return}
  if(['v','nincsgazda','masutt','kirakva'].includes(m.t)){varoValaszt=null;valasztJel=''}
  if(m.t==='valaszt'){const jel=JSON.stringify(m);if(!m.hiba&&jel===valasztJel){varoValaszt=null;return}if(ujj&&kv&&!m.hiba){varoValaszt=m;return}varoValaszt=null;valasztJel=jel;friss=null;valaszt(m);return}
  if(m.t==='te'){en=m;document.documentElement.style.setProperty('--sz',m.szin);return}
  if(m.t==='v'){nez=m;kv=null;friss=mutat(m);bekiabalo(m.v==='var'||m.v==='lista'||!!m.kiut||m.v==='hogolyo'&&m.szivek===0&&!m.vendeg);return}
  if(['valaszt','nincsgazda','masutt','kirakva'].includes(m.t))bekiabalo(false);
  if(m.t==='x'){if('pont'in m){en&&(en.pont=m.pont);const p=document.getElementById('pont');if(p)p.textContent=m.pont+' pont';if(m.plusz){const e=el('div',{className:'plusz',textContent:'+'+m.plusz+' pont'});document.body.append(e);setTimeout(()=>e.remove(),1500)}}if(m.rez)rezeg(m.rez);friss?.(m);return}
  if(m.t==='nincsgazda'){rajzol([el('p',{className:'kozep',textContent:'A tévén most nincs nyitva a játék. Amint elindul, magától kapcsolódom.'})]);return}
  if(m.t==='kivagy'){if(!masutt)kuld({t:'hello',k:tok});return}
  if(m.t==='masutt'){masutt=true;rajzol([el('p',{className:'kozep',textContent:'Ezzel a telefonnal már egy másik lapon játszol. Ezt a lapot becsukhatod.'}),el('button',{className:'fo',textContent:'Itt folytatom',onclick(){masutt=false;kuld({t:'hello',k:tok})}})]);return}
  if(m.t==='kirakva'){kiv={nev:null,faj:null,mas:false,iras:'',kesz:false};en=null;kuld({t:'hello',k:tok})}
}
halo=await telefonHalo({uz,allapot(jo){vonal.hidden=jo},hiba(s){rajzol([el('p',{className:'kozep',textContent:s})])}});
window.__megy=true;

import {meresMegnyitas} from './meres.js';meresMegnyitas('/telefon');
