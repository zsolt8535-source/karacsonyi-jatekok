// „Megyecsata”: kvízkérdésekkel foglaljátok el Magyarország megyéit. Előbb a szabad megyék kelnek el, aztán jön a csata.
import {Megyecsata,CSAPATOK,csapatSzam,csataKorok} from './megyecsata-logika.js';
import {W,H,MEGYEK} from './megyecsata-terkep.js';
import {VALASZTOS,TIPPELOS} from './megyecsata-kerdesek.js';
import {NARRACIO} from '../narracio.js';
const css=document.createElement('link');css.rel='stylesheet';css.href='megyecsata.css';document.head.append(css);
const KULCS='megyecsata-volt',IDO=22,TIPPIDO=28,VALASZTIDO=20,BETU=['A','B','C','D'],HELYPONT=[10,7,5,3];
const ROVID={'Bács-Kiskun':'Bács','Borsod-Abaúj-Zemplén':'Borsod','Csongrád-Csanád':'Csongrád','Győr-Moson-Sopron':'Győr','Hajdú-Bihar':'Hajdú','Jász-Nagykun-Szolnok':'Jász','Komárom-Esztergom':'Komárom','Szabolcs-Szatmár-Bereg':'Szabolcs'};
const rovid=i=>ROVID[MEGYEK[i].nev]||MEGYEK[i].nev,teljes=i=>MEGYEK[i].nev==='Budapest'?'Budapest':MEGYEK[i].nev+' vármegye';
const szam=n=>String(n).replace('.',','),nevsor=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' és '+l.at(-1);
const svg=(t,a={})=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const[k,v]of Object.entries(a))e.setAttribute(k,v);return e};

export default{azon:'megyecsata',nev:'Megyecsata',leiras:'Kvízzel foglaljátok el Magyarországot, csapatban.',min:2,letszam:n=>`${n} játékos, ${csapatSzam(n)} csapatban`,
  indit(api){const{el}=api;let elo=true,fazis='bev',kihagy=0,n=0,kerdes=null,valasz=new Map(),kezdes=0,maradt=0,valaszto=null,harc=null,utolso=null;const ell=()=>elo;
    let volt=[];try{volt=JSON.parse(localStorage.getItem(KULCS))||[]}catch{}
    const kezdok=api.keveres(api.bent()),cs=csapatSzam(kezdok.length),L=new Megyecsata(MEGYEK,cs),csapat=new Map(),joDb=Array(cs).fill(0),jatekosJo=new Map(),valasztott=Array(cs).fill(0);
    kezdok.forEach((j,i)=>csapat.set(j.k,i%cs));
    const tagok=t=>api.lista().filter(j=>csapat.get(j.k)===t),bentTagok=t=>api.bent().filter(j=>csapat.get(j.k)===t);
    const beoszt=j=>{if(!csapat.has(j.k))csapat.set(j.k,Array.from({length:cs},(_,t)=>t).sort((a,b)=>tagok(a).length-tagok(b).length)[0])};

    // --- a tévé
    const gyoker=el('div',{className:'mc'}),fej=el('div',{className:'mc-fej'}),cim=el('b'),alcim=el('span');fej.append(cim,alcim);
    const terkep=svg('svg',{viewBox:`0 0 ${W} ${H}`,class:'mc-terkep'}),utak=[],feliratok=[];
    for(const m of MEGYEK){const p=svg('path',{d:m.d,'fill-rule':'evenodd'});utak.push(p);terkep.append(p)}
    MEGYEK.forEach((m,i)=>{const bp=m.nev==='Budapest',g=svg('text',{x:m.x,y:m.y+(bp?-1:5),class:bp?'bp':''});g.textContent=bp?'★':rovid(i);terkep.append(g);feliratok.push(g)});
    const oldal=el('div',{className:'mc-csapatok'}),lap=el('div',{className:'mc-lap',hidden:true}),savE=el('div',{className:'mc-sav',hidden:true});
    gyoker.append(fej,terkep,oldal,savE,lap);api.ui.append(gyoker);
    const fejlec=(a,b='')=>{cim.textContent=a;alcim.textContent=b};
    const sav=(...gy)=>{savE.hidden=!gy.length;savE.replaceChildren(...gy)};
    const fest=()=>{MEGYEK.forEach((m,i)=>{const t=L.gazda[i],p=utak[i];p.style.fill=t<0?'':CSAPATOK[t].szin;p.classList.toggle('valaszt',!!valaszto&&valaszto.lehet.includes(i));p.classList.toggle('harc',harc===i);p.classList.toggle('uj',utolso===i)});
      oldal.replaceChildren(...Array.from({length:cs},(_,t)=>{const c=CSAPATOK[t],db=L.megyei(t).length;return el('div',{className:'mc-csapat'+(valaszto?.t===t||harc!==null&&fazisT.includes(t)?' v':''),stilus:`--c:${c.szin}`},el('div',{className:'mc-nev'},el('span',{textContent:c.jel+' '+c.nev}),el('b',{textContent:String(L.pont(t))})),el('small',{textContent:`${db} megye`}),el('div',{className:'mc-tagok'+(tagok(t).length>4?' sok':'')},...tagok(t).map(j=>el('span',{className:(j.el?'':'ki')+(fazis==='kerdes'&&valasz.has(j.k)?' kesz':'')+(valaszto?.j===j.k?' most':'')},api.arc(j),el('i',{textContent:j.nev})))))}))};
    let fazisT=[];

    // --- a telefonok
    const csInfo=t=>({nev:CSAPATOK[t].nev,szin:CSAPATOK[t].szin,jel:CSAPATOK[t].jel});
    const varo=(j,cimS,szoveg)=>({v:'var',cim:cimS,szoveg:szoveg||`Te a ${CSAPATOK[csapat.get(j.k)].nev} csapatában vagy.`,kiut:false});
    const nezet=j=>{beoszt(j);const t=csapat.get(j.k),c=CSAPATOK[t];
      if(fazis==='kerdes'||fazis==='tipp')return{v:fazis==='kerdes'?'mc-kerdes':'mc-tipp',azon:'mc'+n,csapat:csInfo(t),kerdes:kerdes.k,valaszok:kerdes.v,egyseg:kerdes.egyseg,maradt:Math.round(maradt),ido:fazis==='kerdes'?IDO:TIPPIDO,en:valasz.get(j.k)?.v??null,harc:fazisT.length?fazisT.includes(t)?'te':'masok':null};
      if(fazis==='valaszt'&&valaszto.j===j.k)return{v:'mc-terkep',azon:'mc'+n,csapat:csInfo(t),cim:valaszto.tamad?'Melyik megyét támadjátok meg?':'Válassz egy megyét!',tamad:valaszto.tamad,lehet:valaszto.lehet,gazda:L.gazda,szinek:CSAPATOK.map(c=>c.szin),maradt:Math.round(maradt)};
      if(fazis==='valaszt'){const v=api.jatekos(valaszto.j);return varo(j,valaszto.t===t?`${v?.nev||''} választ nektek!`:`A ${CSAPATOK[valaszto.t].nev} választ…`,valaszto.t===t?'Súghatsz neki, hangosan is!':'Figyeld a térképet a tévén!')}
      if(fazis==='felfed'&&kerdes){const v=valasz.get(j.k);const jo=kerdes.egyseg===undefined&&v&&v.v===kerdes.jo;return varo(j,kerdes.egyseg!==undefined?'Figyeld a tévét!':!v?'Most nem válaszoltál.':jo?'Jó válasz! ✔':'Ez most nem jött be.',kerdes.egyseg!==undefined?`A helyes válasz: ${szam(kerdes.sz)} ${kerdes.egyseg}`:`A helyes válasz: ${kerdes.v[kerdes.jo]}`)}
      if(fazis==='vege')return varo(j,'Vége a csatának!',`Nézd a tévét! Te a ${c.nev} csapatában voltál.`);
      return varo(j,`${c.jel} ${c.nev}`,'Ez a csapatod. Figyeld a tévét!')};

    // --- kérdések
    const huz=(mind,elotag)=>{let l=mind.map((_,i)=>elotag+i).filter(k=>!volt.includes(k));if(!l.length){volt=volt.filter(k=>k[0]!==elotag);l=mind.map((_,i)=>elotag+i)}const k=l[Math.random()*l.length|0];volt.push(k);try{localStorage.setItem(KULCS,JSON.stringify(volt))}catch{}return mind[+k.slice(1)]};
    const valasztos=()=>{const q=huz(VALASZTOS,'v'),v=api.keveres(q.v);return{k:q.k,v,jo:v.indexOf(q.v[0])}};
    const tippelos=()=>{const q=huz(TIPPELOS,'t');return{k:q.k,sz:q.sz,egyseg:q.egyseg}};
    const varj=ms=>api.varj(ms,ell);
    // az idő a szünetben áll; kész: mindenki válaszolt, akinek kell
    async function idozit(mp,kesz,kihagyhato=true){maradt=mp*1000;kihagy=0;let kuldott=mp,ora=lap.querySelector('.mc-ora i');while(maradt>0&&!(kihagyhato&&kihagy)){if(!await varj(200))return false;maradt-=200;if(ora)ora.style.transform=`scaleX(${Math.max(0,maradt/mp/1000)})`;const s=Math.ceil(maradt/1000);if(s!==kuldott){kuldott=s;for(const j of api.bent())api.uzen(j,{mc:Math.round(maradt)});if(s<=5&&s>0)api.H.hang('csipp')}if(kesz()){if(!await varj(500))return false;break}}return elo}
    const kerdesLap=(fel,extra)=>{lap.hidden=false;lap.className='mc-lap';lap.replaceChildren(el('div',{className:'mc-fel',textContent:fel}),el('h2',{className:kerdes.k.length>60?'hosszu':'',textContent:kerdes.k}),extra,el('div',{className:'mc-ora'},el('i')))};
    const allas=t=>{const l=bentTagok(t),jo=l.filter(j=>valasz.get(j.k)?.v===kerdes.jo);return{arany:l.length?jo.length/l.length:0,ido:jo.length?jo.reduce((s,j)=>s+valasz.get(j.k).ido,0)/jo.length:Infinity,jo:jo.length,ossz:l.length}};

    // mindenki válaszol; csapatonkénti eredményt ad vissza. parbaj: [támadó, védő] – csak az ő eredményük számít.
    async function kerdez(fel,parbaj=[]){fazis='kerdes';n++;kerdes=valasztos();valasz=new Map();fazisT=parbaj;sav();
      const gombok=el('div',{className:'mc-valaszok'},...kerdes.v.map((v,i)=>el('div',{className:'mc-v v'+i},el('b',{textContent:BETU[i]}),el('span',{textContent:v}))));kerdesLap(fel,gombok);kezdes=performance.now();maradt=IDO*1000;fest();api.mindenNezet();api.H.zene('csendes');api.H.hang('szavazat');api.narr('mc-kerdes',{felirat:false,fontos:true,esely:.7});
      if(!await idozit(IDO,()=>{const l=api.bent();return l.length&&l.every(j=>valasz.has(j.k))}))return null;
      fazis='felfed';const e=Array.from({length:cs},(_,t)=>allas(t));e.forEach((x,t)=>joDb[t]+=x.jo);for(const[k,v]of valasz)if(v.v===kerdes.jo)jatekosJo.set(k,(jatekosJo.get(k)||0)+1);
      [...gombok.children].forEach((g,i)=>{g.classList.add(i===kerdes.jo?'jo':'nem');const kik=[...valasz].filter(([,v])=>v.v===i).map(([k])=>api.jatekos(k)).filter(Boolean);g.append(el('em',{},...kik.map(j=>{const a=api.arc(j);a.style.setProperty('--sz',CSAPATOK[csapat.get(j.k)].szin);return a})))});
      lap.querySelector('.mc-ora').replaceWith(el('div',{className:'mc-eredmeny'},...e.map((x,t)=>({x,t})).filter(o=>!parbaj.length||parbaj.includes(o.t)).map(({x,t})=>el('span',{stilus:`--c:${CSAPATOK[t].szin}`,textContent:`${CSAPATOK[t].jel} ${x.jo} / ${x.ossz} jó`}))));
      api.mindenNezet();api.H.hang(e.some(x=>x.jo)?'ajandek':'puff');
      const ossz=e.reduce((s,x)=>s+x.jo,0),db=e.reduce((s,x)=>s+x.ossz,0),jok=api.bent().filter(j=>valasz.get(j.k)?.v===kerdes.jo),rossz=api.bent().filter(j=>valasz.has(j.k)&&valasz.get(j.k).v!==kerdes.jo),egy=l=>l[Math.random()*l.length|0];
      if(!(jok.length===1&&db>2&&api.nevesNarr(jok[0].nev,'mc-nev-egyedul',{fontos:true}))&&!(rossz.length===1&&db>2&&Math.random()<.6&&api.nevesNarr(rossz[0].nev,'mc-nev-egyetlen-rossz',{fontos:true}))&&!(jok.length&&Math.random()<.25&&api.nevesNarr(egy(jok).nev,'mc-nev-jo',{fontos:true})))api.narr(!ossz?'mc-senki':ossz===db?'mc-mindenki':ossz>db/2?'mc-sok-jo':'mc-keves-jo',{fontos:true,felirat:false});
      if(!await idozit(6,()=>false))return null;lap.hidden=true;return e}
    async function tippel(fel,parbaj){fazis='tipp';n++;kerdes=tippelos();valasz=new Map();fazisT=parbaj;sav();kerdesLap(fel,el('p',{className:'mc-egyseg',textContent:`Írj be egy számot a telefonodon! (${kerdes.egyseg})`}));maradt=TIPPIDO*1000;fest();api.mindenNezet();api.narr('mc-tipp',{fontos:true,felirat:false});
      if(!await idozit(TIPPIDO,()=>{const l=api.bent().filter(j=>parbaj.includes(csapat.get(j.k)));return l.length&&l.every(j=>valasz.has(j.k))}))return null;
      fazis='felfed';const tipp=t=>bentTagok(t).filter(j=>valasz.has(j.k)).map(j=>valasz.get(j.k).v),o=L.tippDont(tipp(parbaj[0]),tipp(parbaj[1]),kerdes.sz);
      lap.querySelector('.mc-egyseg').textContent=`A helyes válasz: ${szam(kerdes.sz)} ${kerdes.egyseg}`;lap.querySelector('.mc-egyseg').classList.add('jo');
      lap.querySelector('.mc-ora').replaceWith(el('div',{className:'mc-tippek'},...parbaj.map((t,i)=>el('div',{stilus:`--c:${CSAPATOK[t].szin}`,className:(o.gyoz==='tamado')===(i===0)?'nyer':''},el('b',{textContent:CSAPATOK[t].jel+' '+CSAPATOK[t].nev}),...bentTagok(t).map(j=>el('span',{textContent:`${j.nev}: ${valasz.has(j.k)?szam(valasz.get(j.k).v):'—'}`}))))));
      api.mindenNezet();api.H.hang('ajandek');if(!await idozit(7,()=>false))return null;lap.hidden=true;return o}

    // --- megyeválasztás
    async function valaszt(t,lehet,tamad){if(!lehet.length)return null;const l=bentTagok(t);const j=l.length?l[valasztott[t]++%l.length]:null;fazis='valaszt';n++;fazisT=[];utolso=null;valaszto={t,j:j?.k,lehet,tamad,m:null};lap.hidden=true;maradt=VALASZTIDO*1000;
      fejlec(tamad?'⚔️ Csata':'Honfoglalás',`${CSAPATOK[t].nev}: ${tamad?'kit támadtok meg':'válasszatok megyét'}?`);
      sav(el('span',{stilus:`--c:${CSAPATOK[t].szin}`,textContent:j?`${j.nev} választ a telefonján`:'Senki sincs a csapatban, a gép választ'}));fest();api.mindenNezet();api.H.hang('kor');
      if(j)api.nevesNarr(j.nev,tamad?'mc-nev-tamad':'mc-nev-valaszt',{fontos:true});
      if(!await idozit(j?VALASZTIDO:2,()=>valaszto.m!==null||j&&!j.el,false))return null;
      // ha nem választott, a gép dönt: a legtöbbet érő, egyébként véletlen
      const m=valaszto.m??[...api.keveres(lehet)].sort((a,b)=>L.ertek(b)-L.ertek(a))[0];if(valaszto.m===null&&j)api.narr('mc-lassu',{fontos:true,felirat:false});valaszto=null;return m}

    // --- menet
    async function bevezeto(){fazis='bev';kihagy=0;fejlec('Megyecsata',`${cs} csapat, 19 megye és Budapest`);fest();api.mindenNezet();
      lap.hidden=false;lap.className='mc-lap bev';lap.replaceChildren(el('h2',{textContent:'Foglaljátok el Magyarországot!'}),el('p',{textContent:'1. Honfoglalás: mindenki válaszol a telefonján. Amelyik csapatban arányosan többen találják el, két szabad megyét foglalhat, a többiek egyet (négy csapatnál a leggyengébb egyet sem).'}),el('p',{textContent:'2. Csata: szomszédos megyét támadhattok. Ha a támadó jobb, elviszi; egyforma eredménynél tippelős kérdés dönt.'}),el('p',{textContent:'A végén a legtöbb megye nyer. Budapest 3-at ér! ★'}),el('div',{className:'mc-gombsor'},el('button',{textContent:'Kezdjük!',onclick(){kihagy=1}})));
      api.ismerteto('megyecsata',null,{lapon:true});let t=0;while(elo&&!kihagy&&(t<8||api.H.beszel()&&t<30)){if(!await varj(200))return false;t+=.2}api.ismertetoVege();lap.hidden=true;return elo}
    async function menet(){if(!await bevezeto())return;
      let kor=0;while(elo&&L.szabad().length){kor++;fazis='kozte';fejlec('Honfoglalás',`${kor}. kérdés · még ${L.szabad().length} szabad hely`);
        const e=await kerdez(`Honfoglalás · ${kor}. kérdés`);if(!e)return;const sor=L.valasztasok(L.rangsor(e));
        if(!sor.length){api.narr('mc-senki-nem-foglal',{fontos:true,felirat:false});sav(el('span',{textContent:'Most senki nem foglal. Jön a következő!'}));fest();if(!await varj(2600))return;continue}
        for(const t of sor){if(!L.szabad().length)break;const m=await valaszt(t,L.valaszthato(t),false);if(m===null)return;L.foglal(t,m);utolso=m;fazis='kozte';sav(el('span',{stilus:`--c:${CSAPATOK[t].szin}`,textContent:`${teljes(m)} a ${CSAPATOK[t].nev} kezén!`}));fest();api.mindenNezet();api.H.hang('cel');if(m===MEGYEK.findIndex(x=>x.nev==='Budapest'))api.narr('mc-budapest',{fontos:true,felirat:false});else api.narr('mc-foglal',{fontos:true,felirat:false,esely:.45});if(!await varj(1900))return}}
      const korok=csataKorok(cs);fazis='kozte';utolso=null;fejlec('⚔️ Jön a csata!',`${korok} támadás · a lemaradó kezd`);sav(el('span',{textContent:'Minden megye gazdára talált. Most lehet elvenni egymástól!'}));fest();api.mindenNezet();api.H.hang('rajt');api.narr('mc-csata',{fontos:true,felirat:false});if(!await varj(5000))return;
      let sorrend=[];for(let i=0;i<korok&&elo;i++){if(!sorrend.length)sorrend=L.tamadoSorrend();const t=sorrend.shift(),cel=L.celpontok(t);if(!cel.length||!bentTagok(t).length)continue;
        const m=await valaszt(t,cel,true);if(m===null)return;const v=L.gazda[m];harc=m;fazis='kozte';fazisT=[t,v];fejlec(`⚔️ ${i+1}. csata a ${korok}-ból`,`${CSAPATOK[t].nev} támad: ${teljes(m)}`);sav(el('span',{stilus:`--c:${CSAPATOK[t].szin}`,textContent:`${CSAPATOK[t].jel} ${CSAPATOK[t].nev}`}),el('b',{textContent:' ⚔️ '}),el('span',{stilus:`--c:${CSAPATOK[v].szin}`,textContent:`${CSAPATOK[v].jel} ${CSAPATOK[v].nev}`}));fest();api.mindenNezet();api.H.hang('dobperges');api.narr('mc-tamad',{fontos:true,felirat:false});if(!await varj(3000))return;
        const e=await kerdez(`${CSAPATOK[t].jel} ⚔️ ${CSAPATOK[v].jel}  Harc ${rovid(m)} ${m===MEGYEK.findIndex(x=>x.nev==='Budapest')?'városáért':'vármegyéért'}`,[t,v]);if(!e)return;
        let gy=L.parbaj(e[t],e[v]);if(gy==='tipp'){const o=await tippel('Döntetlen! Aki közelebb tippel, az viszi.',[t,v]);if(!o)return;gy=o.gyoz}
        if(gy==='tamado'){L.foglal(t,m);utolso=m}harc=null;fazisT=[];fazis='kozte';sav(el('span',{stilus:`--c:${CSAPATOK[gy==='tamado'?t:v].szin}`,textContent:gy==='tamado'?`${teljes(m)} elesett! Mostantól a ${CSAPATOK[t].nev} ura.`:`A ${CSAPATOK[v].nev} megvédte: ${teljes(m)}!`}));fest();api.mindenNezet();api.H.hang(gy==='tamado'?'cel':'taps');api.narr(gy==='tamado'?'mc-elesett':'mc-megvedte',{fontos:true,felirat:false});if(!await varj(3800))return}
      if(elo)vege()}
    function vege(){fazis='vege';valaszto=null;harc=null;utolso=null;lap.hidden=true;sav();const sor=L.helyezes(joDb);fejlec('🏆 Vége a csatának!',`Győztes: ${sor.filter(s=>s.hely===1).map(s=>CSAPATOK[s.t].nev).join(' és ')}`);fest();
      // pont: a csapat helyezése szerint mindenkinek, a legtöbb jó választ adónak még 3
      const legjobb=Math.max(0,...jatekosJo.values()),sztar=api.lista().filter(j=>legjobb&&jatekosJo.get(j.k)===legjobb);for(const s of sor)for(const j of tagok(s.t))api.pontot(j,HELYPONT[s.hely-1]||3);for(const j of sztar)api.pontot(j,3);
      api.mindenNezet();api.H.hang('cel');api.H.hang('taps');const gy=tagok(sor[0].t);if(!api.nevcsapat('altalanos',gy.map(j=>j.nev)))api.narr('mc-gyoztes',{fontos:true});
      varj(3500).then(ok=>{if(!ok)return;api.eredmeny({cim:`${CSAPATOK[sor[0].t].jel} ${sor.filter(s=>s.hely===1).length>1?'Holtverseny!':'Nyertek a '+CSAPATOK[sor[0].t].nev+'!'}`,sorok:sor.map(s=>({jel:s.hely+'.',j:tagok(s.t)[0],szin:CSAPATOK[s.t].szin,nev:CSAPATOK[s.t].nev,ertek:`${tagok(s.t).map(j=>j.nev).join(', ')} · ${s.pont} megyepont`,pont:HELYPONT[s.hely-1]||3})),megj:sztar.length?`A legtöbbet tudta: ${nevsor(sztar.map(j=>j.nev))} (${legjobb} jó válasz, +3 pont)`:'',gombok:[{f:'Még egy csata',t:()=>api.ujra()},{f:'Vissza a menübe',t:api.menu}]})})}

    const jat={sik:true,nezet,get fazis(){return fazis},get logika(){return L},get kerdes(){return kerdes},get valaszto(){return valaszto},csapatok:csapat,
      frissit(){},
      uz(j,d){if(d.z!=='mc'+n)return;beoszt(j);
        if(d.a==='mc-v'&&fazis==='kerdes'&&!valasz.has(j.k)&&d.v>=0&&d.v<4){valasz.set(j.k,{v:d.v|0,ido:performance.now()-kezdes});api.H.hang('szavazat');fest()}
        if(d.a==='mc-t'&&fazis==='tipp'&&Number.isFinite(d.v)){valasz.set(j.k,{v:d.v});api.H.hang('szavazat');fest()}
        if(d.a==='mc-m'&&fazis==='valaszt'&&valaszto.j===j.k&&valaszto.lehet.includes(d.v))valaszto.m=d.v},
      csatlakozott(j){beoszt(j);fest();api.nezet(j)},visszatert(j){beoszt(j);fest();api.nezet(j)},megszakadt(){fest()},
      kilepett(j){csapat.delete(j.k);valasz.delete(j.k);fest()},
      vezeto:()=>fazis==='bev'?[{f:'Kezdjük!',t:()=>{kihagy=1}}]:fazis==='vege'?[{f:'Még egy csata',t:()=>api.ujra()},{f:'Vissza a menübe',biztos:true,t:api.menu}]:fazis==='felfed'?[{f:'Tovább',t:()=>{kihagy=1}}]:null,
      tovabb(){kihagy=1},vege(){elo=false}};
    fest();menet().catch(e=>console.error(e));return jat}};
