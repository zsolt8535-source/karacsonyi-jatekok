// „Ki a Morcos?”: mindenki telefonján ugyanaz a titkos szó, egyvalaki csak annyit lát, hogy ő a Morcos. Sorban mondanak róla valamit
// hangosan, aztán szavaznak; a lebukott Morcos hat szó közül még kitalálhatja. A menet egyetlen generátor (fo), a játék órájával halad.
import {Szin} from './grincs-szin.js';import {SZAVAK} from './grincs-szavak.js';import {Bemondo,effekt,tolt as hangTolt} from './grincs-hang.js';import {MIN,PONT,kever,szotValaszt,grincsValaszt,tippLista,osszesit,pontoz,korDb} from './grincs-logika.js';
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../grincs.css',import.meta.url);document.head.append(css);
const KEP=new URL('../../grincs-mano.png',import.meta.url).href,KULCS='grincs-volt';
// másodpercek; a próba átírhatja
export const IDO={titok:35,beszel:30,vita:45,szavaz:35,tipp:22,korvege:16};
const FENT={x:0,y:5,z:300};// a kamera mögött: így a névcímke nem látszik
let szin=null,utKor=3;const keszit=()=>szin||=new Szin();
export default{azon:'grincs',nev:'Ki a Morcos?',leiras:'Mindenki tudja a titkos szót, csak egyvalaki nem: ő a Morcos. Beszéltessétek, és buktassátok le!',min:MIN,letszam:n=>`Mind a ${n} játékos, felnőtteknek a legjobb`,
  elokeszit(){hangTolt();return keszit()},// a felvételek már a menüben letöltődnek, hogy az első mondat is megszólaljon
  indit(api,opc={}){const S=keszit(),{el,H}=api,J=k=>api.jatekos(k);let elo=true,volt;try{volt=new Set(JSON.parse(localStorage.getItem(KULCS))||[])}catch{volt=new Set()}
    let fazis='eleje',lepes=0,kor=0,korok=opc.kor||utKor,kik=[],sor=[],grincs=null,szo=null,beszelo=null,kesz=new Set(),szavazatok=new Map(),eredm=null,tippek=[],tipp=null,pontok=new Map(),ossz=new Map(),jok=new Map(),elozok=[],maradt=0,teljes=0,ug=false,ujra=false,kiMp=-1;
    const ember=new Map(),nev=k=>J(k)?.nev||ember.get(k)?.nev||'Valaki',szinK=k=>J(k)?.szin||ember.get(k)?.szin||'#fff',elok=()=>kik.filter(k=>J(k)?.el);
    const nema=()=>H.nemaE()||localStorage.getItem('beszed')==='0',hang=n=>['ketrec','morog','pukk'].includes(n)?effekt(n,H.nemaE()):H.hang(n);S.urit();S.hang=hang;
    // --- a tévé kezelőfelülete
    const cim=el('b'),alcim=el('span'),fej=el('div',{className:'gr-fej'},cim,alcim),korjel=el('div',{className:'gr-kor'}),ido=el('div',{className:'gr-ido'},el('b')),felirat=el('div',{className:'gr-felirat',hidden:true}),lap=el('div',{className:'gr-lap',hidden:true}),gomb=el('button',{className:'gr-gomb',textContent:'Tovább',onclick:()=>jat.tovabb()});
    api.ui.replaceChildren(el('div',{className:'gr'},korjel,fej,ido,lap,felirat,gomb));
    const B=new Bemondo({H,nema,kiir:s=>{felirat.hidden=!s;if(s){felirat.textContent=s;felirat.classList.toggle('hosszu',s.length>110)}}}),mond=(k,o)=>B.mond(k,o);
    const cimez=(a,b='',sz='')=>{cim.textContent=a;alcim.textContent=b;alcim.hidden=!b;fej.hidden=!a;fej.style.setProperty('--sz',sz||'#ffc83d')};
    const lapra=(o,...gy)=>{lap.hidden=!gy.length;lap.className='gr-lap '+o;lap.replaceChildren(...gy)};
    const mpKi=()=>{const s=teljes?Math.max(0,Math.ceil(maradt)):-1;ido.hidden=s<0;if(s<0)return;ido.style.setProperty('--p',Math.max(0,maradt/teljes).toFixed(3));if(s!==kiMp){kiMp=s;ido.firstChild.textContent=s;ido.classList.toggle('fogy',s<=5);if(s<=5&&s>0)H.hang('csipp')}};
    // új lépés: a telefonok új képet kapnak, a régi képre adott gombnyomás már nem számít
    const lep=(f,mp=0)=>{fazis=f;lepes++;maradt=teljes=mp;kiMp=-1;mpKi();api.mindenNezet()};
    const kiallit=()=>S.jatekosok(api.lista().filter(j=>j.el||kik.includes(j.k)));
    // --- várakozások; a TV „Tovább” gombja (Enter) átugorja
    function*varj(mp,felt=()=>false){ug=false;let t=mp;while(t>0&&!ug&&!felt())t-=yield}
    const elmondja=(max=16)=>varj(max,()=>!B.beszel);
    function*oraval(felt,surget,mikor){ug=false;let szolt=false;while(maradt>0&&!ug&&!felt()){maradt-=yield;mpKi();if(surget&&!szolt&&maradt<mikor&&!B.beszel){szolt=true;mond(surget)}}teljes=0;mpKi()}
    function*fo(kezd=1){if(kezd===1&&!kor)yield*eleje();
      for(kor=kezd;kor<=korok;kor++)yield*egyKor();
      yield*vege()}
    // --- kezdőlap: a szabály három képben, a körök száma
    function eleinteLap(){const n=api.bent().length,perc=k=>Math.max(1,Math.round(k*(n*korDb(n)*11+95)/60)),L=(sz,kep,t)=>el('div',{className:'gr-lepes'},el('i',{textContent:sz}),kep,el('p',{textContent:t})),rajz=b=>{const d=el('div',{className:'gr-rajz'});d.innerHTML=`<svg viewBox="0 0 120 90" aria-hidden="true">${b}</svg>`;return d};
      lapra('eleje',el('h1',{textContent:'Ki a Morcos?'}),el('div',{className:'gr-harom'},
        L('1',rajz('<rect x="36" y="4" width="48" height="82" rx="9" fill="#1a2550"/><rect x="41" y="12" width="38" height="62" rx="4" fill="#ffc83d"/><path d="M45 43q15-17 30 0q-15 17-30 0z" fill="#fff"/><circle cx="60" cy="43" r="7" fill="#1a2550"/><circle cx="60" cy="80" r="2.6" fill="#fff"/>'),'Nézd meg a telefonodon a titkos szót! A Morcosnak nincs szava.'),
        L('2',rajz('<path d="M10 12h64a9 9 0 0 1 9 9v22a9 9 0 0 1-9 9H36L22 66V52H10a9 9 0 0 1-9-9V21a9 9 0 0 1 9-9z" fill="#2aa3a0"/><path d="M52 36h56a9 9 0 0 1 9 9v18a9 9 0 0 1-9 9h-6v13L88 72H52a9 9 0 0 1-9-9V45a9 9 0 0 1 9-9z" fill="#fff" stroke="#1a2550" stroke-width="3"/><g fill="#1a2550"><circle cx="65" cy="54" r="4.5"/><circle cx="80" cy="54" r="4.5"/><circle cx="95" cy="54" r="4.5"/></g>'),'Sorban mondjatok róla valamit, hangosan, de ne áruljátok el!'),
        L('3',rajz('<g fill="none" stroke="#9fb4e8" stroke-width="5" stroke-linecap="round"><path d="M6 30h20M2 47h22M8 64h18"/></g><circle cx="66" cy="46" r="33" fill="#dce7ff"/><circle cx="60" cy="40" r="25" fill="#fff"/><g fill="#c3d3f7"><circle cx="78" cy="58" r="4"/><circle cx="62" cy="66" r="3"/><circle cx="82" cy="40" r="3"/></g>'),'Szavazzatok, ki a Morcos! Ha lebukik, még kitalálhatja a szót.')),
        el('div',{className:'gr-pont'},el('span',{textContent:`Jó szavazat: ${PONT.talalat} pont`}),el('span',{textContent:`Megúszta a Morcos: ${PONT.megusza} pont`}),el('span',{textContent:`Kitalálta a szót: ${PONT.kitalal} pont`})),
        el('div',{className:'gr-korok'},...[1,3,5].map(k=>el('button',{className:k===korok?'v':'',onclick(){korok=utKor=k;eleinteLap()}},el('b',{textContent:`${k} kör`}),el('span',{textContent:`kb. ${perc(k)} perc`})))),
        el('button',{className:'gr-indul',textContent:'Kezdjük!',onclick:()=>jat.tovabb()}),el('img',{className:'gr-mano',src:KEP,alt:''}))}
    function*eleje(){kesz.clear();S.leshet=false;cimez('');gomb.hidden=korjel.hidden=true;eleinteLap();lep('eleje');const mind=()=>api.bent().length>=MIN&&api.bent().every(j=>kesz.has(j.k));while(!ug&&!mind()&&!B.beszel&&!mond('kezdo'))yield;if(!ug)yield*elmondja();if(!ug){mond('szabaly');while(!ug&&!(mind()&&!B.beszel))yield}ug=false;lapra('')}
    // --- egy kör
    function*egyKor(){S.alap();lapra('');grincs=szo=beszelo=eredm=tipp=null;szavazatok=new Map();pontok=new Map();gomb.hidden=false;gomb.textContent='Tovább';
      if(api.bent().length<MIN){kik=[];kiallit();cimez('Legalább három telefon kell','Amint megvagyunk, folytatjuk.');lep('kevesen');mond('kevesen');while(api.bent().length<MIN)yield}
      kik=api.bent().map(j=>j.k);for(const k of kik)ember.set(k,{...J(k)});kiallit();grincs=grincsValaszt(kik,elozok);elozok.push(grincs);szo=szotValaszt(SZAVAK,volt);try{localStorage.setItem(KULCS,JSON.stringify([...volt]))}catch{}
      const i=Math.random()*kik.length|0;sor=[...kik.slice(i),...kik.slice(0,i)];korjel.textContent=korok>1?`${kor}. kör az ${korok}-ből`.replace('az 3-ből','a 3-ból'):'';korjel.hidden=korok<2;
      // 1. titok
      kesz.clear();cimez('Nézd meg a titkos szót!','Tartsd nyomva a gombot a telefonodon, és mutasd meg senkinek!');lep('titok',IDO.titok);H.hang('be');if(ujra){ujra=false;yield*varj(6,()=>!B.beszel)}else if(kor>1){mond(kor===korok?'utolso':'kovetkezo');yield*varj(12,()=>!B.beszel||mindLatta())}if(!mindLatta())mond('titok');
      ug=false;yield*oraval(mindLatta,'keso',12);yield*elmondja(4);mond('latta');yield*varj(6,()=>!B.beszel);S.leshet=true;
      // 2. sorban mindenki mond róla valamit
      const db=korDb(sor.length);for(let l=0;l<db;l++){if(l){cimez('Még egy kör!','Mondjatok róla valami mást!');beszelo=null;S.beszel(null);lep('koztes');mond('masodik');yield*elmondja()}
        for(const k of [...sor]){if(!J(k)?.el)continue;beszelo=k;cimez(nev(k),'mond valamit a szóról',szinK(k));S.beszel(k);lep('beszel',IDO.beszel);mond('jon',{nev:nev(k)});let ki=maradt;const lepesem=lepes;
          yield*oraval(()=>{if(J(k)?.el)ki=maradt;return ki-maradt>5||kesz.has('m'+lepesem)},'surget',IDO.beszel*.42);H.hang('szavazat');S.mod(k,'orom',.8);if(Math.random()<.42){mond('beszolas');yield*elmondja()}else yield*varj(.45)}}
      beszelo=null;S.beszel(null);
      // 3. vita, 4. szavazás
      kesz.clear();cimez('Ki a gyanús?','Beszéljétek meg, aztán jöhet a szavazás!');lep('vita',IDO.vita);mond('vita');yield*oraval(()=>{const e=elok();return e.filter(k=>kesz.has(k)).length>e.length/2});
      cimez('Szavazzatok!','Bökj rá a telefonodon, szerinted ki a Morcos!');lep('szavaz',IDO.szavaz);H.hang('rajt');mond('szavazas');yield*oraval(()=>elok().every(k=>szavazatok.has(k)),'siettet',13);yield*varj(.6);
      yield*leleplezes();if(eredm.lebukott)yield*tippeles();yield*korvege()}
    const mindLatta=()=>elok().every(k=>kesz.has(k));
    function*dobperges(mp){S.sotetCel=1;hang('dobperges');yield*varj(mp)}
    const lehull=()=>{S.sotetCel=0;hang('pukk');hang('puff')};
    // --- 5. a szavazatok hógolyóként repülnek, a vádlott a dobogóra kerül, lehull az álarc
    function*leleplezes(){S.leshet=false;eredm=osszesit(szavazatok,grincs);const o=eredm;cimez('Repülnek a szavazatok!');lep('leleplez');mond(szavazatok.size?'hogolyo':'dontetlen');yield*varj(1.4);
      let var_=szavazatok.size;for(const[k,c]of kever([...szavazatok])){S.golyo(k,c,()=>var_--);yield*varj(szavazatok.size>8?.3:.5)}yield*varj(4,()=>var_<=0);yield*varj(.5);yield*elmondja(6);
      if(o.vadlott){const v=o.vadlott;S.dobogora(v);cimez(nev(v),`${o.max} hógolyót kapott`,szinK(v));mond('vadlott');yield*varj(1.4);yield*elmondja();cimez('…');yield*dobperges(2);
        if(o.lebukott){lehull();S.leleplez(grincs);cimez(`${nev(grincs)} a Morcos!`,'Lebukott!',szinK(grincs));hang('cel');hang('taps');api.nezet(J(grincs));const mind=o.jok.length===kik.length-1&&kik.length>3;mond(mind?'egyhangu':'lebukott');yield*varj(1);yield*elmondja();hang('morog');mond('grincs');yield*elmondja();return}
        lehull();S.konfetti(v,24);S.mod(v,'orom',3);cimez(`${nev(v)} ártatlan!`,'Melléfogtatok!',szinK(v));hang('kieses');mond('artatlan');yield*varj(1.2);yield*elmondja();S.helyre(v);yield*varj(.7)}
      else{cimez('Döntetlen!','Nincs vádlott, a Morcos kicsúszott a kezetekből.');if(szavazatok.size)mond('dontetlen');yield*varj(1);yield*elmondja()}
      cimez('És az igazi Morcos…');S.dobCel=1;yield*dobperges(1.8);lehull();S.leleplez(grincs);cimez(`${nev(grincs)} a Morcos!`,'Megúszta!',szinK(grincs));yield*varj(.55);S.manoUgrik();mond('igazi');yield*varj(1.1);S.mMod='nevet';hang('nevet');yield*elmondja();mond('megusza');yield*varj(1);yield*elmondja()}
    // --- 6. a lebukott Morcos hat szó közül tippel, cukorbot-ketrecben
    function tippLap(kesz_){lapra('tipp',...tippek.map(t=>el('div',{className:kesz_?t===szo.szo?'jo':t===tipp?'rossz':'halvany':'',textContent:t})))}
    function*tippeles(){S.bezar();tippek=tippLista(szo,SZAVAK);cimez(`${nev(grincs)}, mi volt a titkos szó?`,'A Morcos a telefonján választ. Senki ne súgjon!',szinK(grincs));lep('tipp',IDO.tipp);tippLap();mond('tipp');yield*oraval(()=>tipp!==null,'tippsurget',9);
      const jo=eredm.kitalalta=tipp===szo.szo;cimez('…');lep('tippvege');yield*dobperges(1.6);S.sotetCel=0;tippLap(true);if(jo){S.nyit();hang('nevet');hang('cel');cimez('Kitalálta!',`A titkos szó: ${szo.szo}`,szinK(grincs));mond('tippjo')}else{hang('taps');cimez(tipp===null?'Nem jött tipp!':'Nem talált!',`A titkos szó: ${szo.szo}`);mond(tipp===null?'nemtipp':'tipprossz');for(const k of kik)if(k!==grincs)S.konfetti(k,Math.min(26,200/kik.length))}yield*varj(1.6);yield*elmondja()}
    function*korvege(){pontok=pontoz({kik,grincs,...eredm});for(const[k,n]of pontok){ossz.set(k,(ossz.get(k)||0)+n);if(n&&J(k))api.pontot(J(k),n)}for(const k of eredm.jok)jok.set(k,(jok.get(k)||0)+1);
      const l=[...pontok].filter(([,n])=>n).sort((a,b)=>b[1]-a[1]);cimez('');lapra('vege'+(l.length>6?' sok':''),el('small',{textContent:'A titkos szó'}),el('h1',{textContent:szo.szo}),el('div',{className:'gr-ki'},el('img',{src:KEP,alt:''}),el('b',{textContent:`${nev(grincs)} volt a Morcos`}),el('span',{textContent:!eredm.lebukott?'és megúszta!':eredm.kitalalta?'és lebukott, de kitalálta a szót':'és lebukott!'})),
        el('div',{className:'gr-pontok'},...l.map(([k,n])=>{const a=api.arc(J(k)||ember.get(k)),d=el('div',{},a,el('span',{textContent:nev(k)}),el('b',{textContent:'+'+n}));d.style.setProperty('--sz',szinK(k));return d})));gomb.textContent=kor<korok?'Következő kör':'Eredmény';kesz.clear();lep('korvege',IDO.korvege);H.hang('ajandek');yield*oraval(()=>kesz.size>0&&maradt<IDO.korvege-2.5)}
    let helyek=new Map();
    function*vege(){S.alap();lapra('');gomb.hidden=korjel.hidden=true;grincs=szo=null;cimez('Vége a nyomozásnak!');lep('vege');mond('vege');yield*varj(1);yield*elmondja();
      const l=api.lista().filter(j=>j.el||ossz.has(j.k)).map(j=>({j,p:ossz.get(j.k)||0,t:jok.get(j.k)||0})).sort((a,b)=>b.p-a.p||b.t-a.t);let hely=0;l.forEach((s,i)=>{if(!i||s.p!==l[i-1].p)hely=i+1;s.hely=hely;helyek.set(s.j.k,hely)});const elsok=l.filter(s=>s.hely===1&&s.p>0).map(s=>s.j.nev);cimez('');
      H.hang('cel');H.hang('taps');for(const s of l)if(s.hely===1&&s.p)S.konfetti(s.j.k,70);S.mano.visible=false;
      api.eredmeny({cim:elsok.length===1?`${elsok[0]} a legravaszabb!`:elsok.length&&elsok.length<4?`${elsok.slice(0,-1).join(', ')} és ${elsok.at(-1)} nyert!`:'Vége a nyomozásnak!',sorok:l.map(s=>({nev:s.j.nev,j:s.j,faj:s.j.faj,szin:s.j.szin,pont:s.p,hely:s.hely,ertek:s.t?`${s.t} Morcost leplezett le`:''})),gombok:[{f:'Még egy játék',t:()=>api.ujra({})},{f:'Vissza a menübe',t:api.menu}]});
      if(elsok.length===1)api.nevhang('nyer',elsok[0])||mond('gyoztes',{nev:elsok[0]});else if(elsok.length)api.nevcsapat('altalanos',elsok)||mond('holtverseny');lep('vege');while(true){for(const s of l)if(s.hely===1&&s.p)S.mod(s.j.k,'orom',.5);yield}}
    let menet=fo();
    const ujKor=k=>{menet=fo(Math.max(1,kor));B.all();lapra('');S.beszel(null);ujra=!!k;if(k)mond(k)};// előbb ez a mondat hangzik el, csak utána az új kör szövege
    // --- a telefonok képe. A titok adata mindkét szerepnél ugyanolyan alakú, hogy a kép színéből, felépítéséből se derüljön ki semmi.
    const titok=k=>k===grincs?{g:1,s:'TE VAGY A MORCOS!'}:{g:0,s:szo.szo},TAPS=[{a:'taps',f:'Taps'},{a:'nevet',f:'Hahaha!'}];
    function nezet(j){const k=j.k,bent=kik.includes(k),V=(mod,o)=>({v:'grincs',mod,azon:'g'+lepes,...o}),nez=(cim,szoveg,gombok)=>V('nez',{cim,szoveg,gombok});
      if(fazis==='eleje')return V('kesz',{cim:'Ki a Morcos?',szoveg:'Mindenki kap egy titkos szót, csak a Morcos nem. Mondjatok róla valamit, aztán találjátok ki, ki hazudik!',kesz:kesz.has(k)});
      if(fazis==='kevesen')return nez('Várunk még valakire','Legalább három játékos kell.');
      if(fazis==='vege')return nez(helyek.get(k)?`${helyek.get(k)}. hely!`:'Vége a nyomozásnak!',helyek.get(k)?`Ebben a játékban ${ossz.get(k)||0} pontot szereztél.`:'Nézd a tévét!',TAPS);
      if(!bent||!szo)return nez('Mindjárt te is jössz!','Ez a kör már elkezdődött. A következőben te is játszol.');
      const t={tid:'t'+elozok.length,titok:titok(k)};
      if(fazis==='titok')return V('titok',{...t,cim:'Itt a titkod',szoveg:'Nézd meg, és ne mutasd senkinek!'});
      if(fazis==='koztes')return V('titok',{...t,cim:'Még egy kör!',szoveg:'Most mondj valami mást róla!'});
      if(fazis==='beszel')return k===beszelo?V('titok',{...t,en:1,cim:'Te jössz!',szoveg:'Mondj róla valamit, hangosan!',gomb:{a:'mondtam',f:'Mondtam!'}}):V('titok',{...t,cim:`${nev(beszelo)} beszél`,szoveg:'Figyelj, gyanús-e!'});
      if(fazis==='vita')return V('titok',{...t,cim:'Ki a gyanús?',szoveg:'Beszéljétek meg!',gomb:{a:'kesz',f:'Szavazzunk!',utan:'Várunk a többiekre…',kesz:kesz.has(k)}});
      if(fazis==='szavaz')return V('szavaz',{cim:'Ki a Morcos?',a:'szavaz',val:szavazatok.get(k)??null,elemek:kik.filter(x=>x!==k).map(x=>J(x)?api.elem(J(x)):{id:x,nev:nev(x),szin:szinK(x)})});
      if(fazis==='leleplez')return nez('Nézd a tévét!','Mindjárt kiderül, ki a Morcos.',TAPS);
      if(fazis==='tipp')return k===grincs?V('tipp',{cim:'Mi volt a titkos szó?',a:'tipp',elemek:tippek.map(t=>({id:t,nev:t}))}):nez(`${nev(grincs)} volt a Morcos!`,'Most kitalálhatja a szót. Ne súgj neki!',TAPS);
      if(fazis==='tippvege')return nez('Nézd a tévét!','Vajon eltalálta?',TAPS);
      const p=pontok.get(k)||0;return nez(p?k===grincs?'Ravasz voltál!':'Jó szemed van!':k===grincs?'Ez most nem jött össze!':'Most nem kaptál pontot',`A titkos szó: ${szo.szo}. ${k===grincs?'Te':nev(grincs)} ${k===grincs?'voltál':'volt'} a Morcos.`,[{a:'tovabb',f:kor<korok?'Következő kör':'Eredmény'},TAPS[0],TAPS[1]])}
    const szunet=new MutationObserver(()=>B.szunet(!document.getElementById('szunetjel').hidden));szunet.observe(document.getElementById('szunetjel'),{attributes:true,attributeFilter:['hidden']});
    kiallit();H.bemondoAll?.();window.speechSynthesis?.cancel();H.zene('csendes');
    const jat={sc:S.sc,cam:S.cam,S,B,nezet,get lepes(){return fazis},get fazis(){return fazis==='eleje'||fazis==='korvege'?'szunet':'megy'},get kor(){return kor},get grincs(){return grincs},get szo(){return szo?.szo},get beszelo(){return beszelo},get kik(){return kik},get eredm(){return eredm},get pontok(){return pontok},get ossz(){return ossz},get maradt(){return maradt},set maradt(x){maradt=x},get szavazatok(){return szavazatok},get kesz(){return kesz},
      frissit(dt){if(!elo)return;B.frissit(dt);menet.next(dt);S.frissit(Math.min(.05,dt));if(fazis==='eleje'||fazis==='korvege')return;
        for(const k of S.f.keys()){const j=J(k),p=S.fejhely(k),o=S.f.get(k);if(!p||!j)continue;const kiemelt=k===beszelo||o.dob||o.rejt;if(S.dobCel&&(!kiemelt||S.kAll)){api.cimke(k,j.nev,j.szin,FENT,S.cam,{j});continue}const db=fazis==='leleplez'?o.db:0;api.cimke(k,o.rejt?`${j.nev}, a Morcos`:j.nev,j.szin,p,S.cam,{j,ki:!j.el,nagy:kiemelt,plusz:db?`❄ ${db}`:fazis==='titok'&&kesz.has(k)||fazis==='vita'&&kesz.has(k)||fazis==='szavaz'&&szavazatok.has(k)?'✓':''})}},
      uz(j,d){const k=j.k;if(d.a==='taps'||d.a==='nevet'){const m=performance.now();if(m-(j.tt||0)>1500){j.tt=m;H.hang(d.a);S.mod(k,'orom',1)}return}
        if(d.z!=='g'+lepes)return;
        if(d.a==='kesz'&&(fazis==='eleje'||fazis==='vita'&&kik.includes(k))&&!kesz.has(k)){kesz.add(k);H.hang('szavazat');S.mod(k,'orom',.9);api.nezet(j)}
        else if(d.a==='lattam'&&fazis==='titok'&&kik.includes(k)&&!kesz.has(k)){kesz.add(k);H.hang('szavazat')}
        else if(d.a==='mondtam'&&fazis==='beszel'&&k===beszelo)kesz.add('m'+lepes);
        else if(d.a==='szavaz'&&fazis==='szavaz'&&kik.includes(k)&&kik.includes(d.v)&&d.v!==k){if(!szavazatok.has(k)){H.hang('szavazat');S.mod(k,'orom',.7)}szavazatok.set(k,d.v)}
        else if(d.a==='tipp'&&fazis==='tipp'&&k===grincs&&tipp===null&&tippek.includes(d.v))tipp=d.v;
        else if(d.a==='tovabb'&&fazis==='korvege')kesz.add(k)},
      csatlakozott(){kiallit();if(fazis==='eleje')eleinteLap()},visszatert(){kiallit()},megszakadt(){kiallit();if(fazis==='eleje')eleinteLap()},
      kilepett(j){const k=j.k,fut=['titok','koztes','beszel','vita','szavaz'].includes(fazis)&&kik.includes(k);if(fut){kik=kik.filter(x=>x!==k);sor=sor.filter(x=>x!==k);szavazatok.delete(k);for(const[a,b]of szavazatok)if(b===k)szavazatok.delete(a)}kiallit();if(fazis==='eleje')eleinteLap();if(fut&&(k===grincs||kik.length<MIN))ujKor(k===grincs?'szokott':null);else if(fut&&fazis==='szavaz')api.mindenNezet()},
      tovabb(){if(fazis==='eleje'&&api.bent().length<MIN)return;ug=true;if(B.beszel)B.all()},
      vege(){elo=false;szunet.disconnect();B.all();S.hang=()=>{};S.urit()}};
    return jat}};
