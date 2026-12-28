// „Csillagos este”: nem verseny. A család kiválaszt egy estét, és együtt megnézi, milyen volt az ég; ha beírják, két ember
// jegyeit és születésnapi csillagát is. A végén kétoldalas PDF emléklap, amit a laptop e-mailben el tud küldeni.
// A beírt adatok csak az oldal memóriájában vannak: se localStorage, se címsor, se más telefon nem kapja meg őket.
import {eg,szuletes,datumJo,VAROSOK,JEGYEK,HOLDFAZIS} from './csillag-szamol.js';
import {asztro,egRajz,magasKepek,csillagLapRajz,csillagTabla,celkereszt,latszikKep} from './csillag-rajz.js';
import {maEste,csillagAdat,amiota,bolygoJegyek,kinaiJegy,kelesek,regiFenyek,kincsek,hullocsillag,evben,oraSzoveg,slug} from './csillag-erdekes.js';
import {pdfLapok,pdfFajl,emlekkep} from './csillag-lap.js';
import {JEL,ELEM,TUDTAD,par,esteMondatok,emberSorok,datumSzoveg,idoSzoveg} from './csillag-szoveg.js';

const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../csillag.css',import.meta.url);document.head.append(stilus);
const ures=()=>({nev:'',datum:'',ido:'',hely:'Budapest'});
const adat={este:{datum:'',ido:'21:00',hely:'Budapest'},a:ures(),b:ures()};
const CIMEK={este:'Az este',a:'Az egyik',b:'A másik'};
// 'egy': egy ember születésnapja elég (senkitől nem kérünk párt); 'ketto': két ember, és a végén a „Ti ketten” lap is
let mod='egy';const reszek=()=>mod==='egy'?['a','este']:['este','a','b'],cimke=r=>mod==='egy'?{a:'A születésed',este:'Egy különleges este'}[r]:CIMEK[r];

// Az űrlap szövegmezőiből számításhoz használható adat (vagy null, ha nem jó a dátum)
function ertelmez(x,este){const d=/^(\d{4})-(\d\d)-(\d\d)$/.exec(x.datum||''),t=/^(\d\d):(\d\d)$/.exec(x.ido||''),r=d&&{e:+d[1],h:+d[2],n:+d[3]};
  if(!r||!datumJo(r))return null;return{...r,o:t?+t[1]:este?21:null,p:t?+t[2]:0,hely:VAROSOK.some(v=>v[0]===x.hely)?x.hely:'Budapest'}}
const tisztit=(resz,d)=>{const s=(k,n)=>String(d?.[k]??'').slice(0,n);const u={datum:s('datum',10),ido:s('ido',5),hely:s('hely',30)||'Budapest'};if(resz!=='este')u.nev=s('nev',20).trim();return u};

export default{azon:'csillag',nev:'Csillagos este',leiras:'Milyen volt az ég, amikor születtél, vagy egy különleges estén? Csillagok, bolygók, Hold és horoszkóp, egyedül vagy kettesben.',min:0,letszam:()=>'Együtt nézitek, nem verseny',
  indit(api){const el=api.el;document.body.classList.add('csillag');api.H.zene('csendes');
    let level=false,elo=true,fazis='urlap',g=null,lapok=[],lap=0,anim=0,piszkos=false,lapjai=null,meret='',uzenet='',ora=0,alap=null,jel=null,maiak=new Map();
    const cv=el('canvas',{className:'cse-eg'}),oldal=el('div',{className:'cse-oldal'}),gyoker=el('div',{className:'cse'},cv,oldal);api.ui.replaceChildren(gyoker);
    // a tévén gépelve ne süljenek el a játék billentyűi (f, n, b, szóköz)
    gyoker.addEventListener('keydown',e=>{if(e.key!=='Escape'&&e.target.matches('input,select'))e.stopPropagation()});
    const mind=()=>api.bent();
    // e-mailt csak a laptopon futó játékszerver tud küldeni; a nyilvános oldalon és telefonon helyette mentés / megosztás van
    if(!api.egyedul)fetch('/api/helyi',{cache:'no-store'}).then(r=>{level=r.ok}).catch(()=>{});
    const kitoltve=()=>{const k={este:!!ertelmez(adat.este,true),a:!!ertelmez(adat.a),b:mod==='ketto'&&!!ertelmez(adat.b)};return{...k,mod,mehet:k.este||k.a||k.b}};
    const szolj=o=>{for(const j of mind())api.uzen(j,o)};

    // --- 1. űrlap
    let jelzok={},mutatGomb;
    function mezok(resz){const x=adat[resz],este=resz==='este';
      const be=(k,tulaj)=>{const i=el('input',{...tulaj,value:x[k]});i.oninput=i.onchange=()=>{x[k]=i.value;allapot()};i.dataset.m=resz+'-'+k;return i};
      const hely=el('select',{},...VAROSOK.map(v=>el('option',{textContent:v[0],value:v[0]})));hely.value=x.hely;hely.onchange=()=>x.hely=hely.value;
      jelzok[resz]=el('i');
      return el('section',{},el('h3',{},cimke(resz),jelzok[resz]),...(este?[el('p',{textContent:mod==='egy'?'Nem kötelező. Például egy szép nyári este.':'Nem kötelező. Például amikor összejöttek.'})]:[el('label',{},el('span',{textContent:mod==='egy'?'Neved (nem kötelező)':'Neve (nem kötelező)'}),be('nev',{type:'text',maxLength:20,autocomplete:'off'}))]),
        el('label',{},el('span',{textContent:este?'Melyik nap?':mod==='egy'?'Mikor születtél?':'Mikor született?'}),be('datum',{type:'date',min:'1900-01-01',max:new Date().toLocaleDateString('sv-SE')})),
        el('label',{},el('span',{textContent:este?'Hány órakor?':mod==='egy'?'Óra, perc (ha tudod)':'Óra, perc (ha tudjátok)'}),be('ido',{type:'time'})),el('label',{},el('span',{textContent:este?'Hol?':mod==='egy'?'Hol születtél?':'Hol született?'}),hely))}
    function allapot(){const k=kitoltve();for(const r in jelzok)jelzok[r].textContent=k[r]?' ✓':'';if(mutatGomb)mutatGomb.disabled=!k.mehet;szolj({kitoltve:k})}
    function modra(m){if(m===mod||(m!=='egy'&&m!=='ketto')||fazis!=='urlap')return;mod=m;urlap()}
    function urlap(){fazis='urlap';jelzok={};cv.hidden=true;gyoker.classList.add('urlap');
      mutatGomb=el('button',{className:'cse-fo',textContent:'✨ Mutasd az eget',onclick:mutat});
      oldal.replaceChildren(el('h2',{textContent:'Csillagos este'}),el('p',{className:'cse-al',textContent:(mod==='egy'?'Elég egy születésnap, a többi nem kötelező.':'Elég egy dátum, a többi nem kötelező.')+(api.egyedul?'':' Itt vagy bármelyik telefonon beírhatjátok.')}),
        el('div',{className:'cse-mod'},...[['egy','Egyedül'],['ketto','Ketten']].map(([m,n])=>el('button',{textContent:n,className:m===mod?'v':'',onclick:()=>modra(m)}))),
        el('div',{className:'cse-kartyak '+mod},...reszek().map(mezok)),el('div',{className:'cse-gombok'},mutatGomb,el('button',{textContent:api.egyedul?'← Vissza a főmenübe':'Vissza a menübe',onclick:()=>api.menu()})));
      allapot();api.mindenNezet()}

    // --- 2. az égbolt és a lapok
    async function mutat(){let este=ertelmez(adat.este,true),szulEste='';const kik=mod==='egy'?['a',null]:['a','b'];if(fazis!=='urlap')return;
      // ha nincs külön este megadva, az első beírt ember születésének estéjét mutatjuk
      if(!este){szulEste=kik.find(r=>r&&ertelmez(adat[r]));if(!szulEste)return;este={...ertelmez(adat[szulEste]),o:21,p:0}}fazis='tolt';
      try{await asztro()}catch{fazis='urlap';api.bemond('A csillagászati rész nem töltődött be. Próbáljátok újra!');return}
      if(!elo)return;const emberek=kik.map(r=>{const d=r&&ertelmez(adat[r]);return d&&{nev:adat[r].nev,sz:szuletes(d),r}});
      g={este,emberek,szulEste,eg:eg(este)};lapjai=null;uzenet='';
      // személyenként három lap: jegy, születésnapi csillag, a születés ideje
      lapok=['eg','latni',...emberek.filter(Boolean).flatMap(s=>[s.r,s.r+'-cs',s.r+'-ido']),...(emberek[0]&&emberek[1]?['par']:[]),'veg'];
      fazis='eg';gyoker.classList.remove('urlap');cv.hidden=false;anim=0;lapra(0);api.H.hang('cel')}
    const nevvel=r=>adat[r].nev||CIMEK[r];
    // „Az én csillagom” kép gombja (csak a telefonos oldalon van): a képet egyszer rajzoljuk meg személyenként
    const sajat=s=>{if(!api.sajatKep)return[];g.kepek??=new Map();if(!g.kepek.has(s.r))g.kepek.set(s.r,api.sajatKep({nev:adat[s.r].nev,sz:s.sz},g.emberek.filter(Boolean).length>1?`📣 ${nevvel(s.r)} csillaga – kép`:'📣 Az én csillagom – kép'));return[g.kepek.get(s.r)]};
    // a lap azonosítója: 'eg', 'latni', 'par', 'veg', vagy 'a' / 'a-cs' / 'a-ido' (ugyanígy 'b')
    const kie=a=>{const[r,t='jegy']=a.split('-');return r==='a'||r==='b'?{s:g.emberek[r==='a'?0:1],t}:null};
    const lapCim=a=>{const te=mod==='egy'&&!adat.a.nev;if(a==='eg')return g.szulEste?te?'A születésed estéje':nevvel(g.szulEste)+' születésének estéje':'Az az este';if(a==='latni')return'Mi volt még az égen';if(a==='par')return'Ti ketten';if(a==='veg')return'Emléklap';const{s,t}=kie(a);if(te)return{jegy:'A csillagjegyed',cs:'A születésnapi csillagod',ido:'Amikor születtél'}[t];return t==='cs'?nevvel(s.r)+' csillaga':t==='ido'?'Amikor '+(adat[s.r].nev||CIMEK[s.r].toLowerCase())+' született':nevvel(s.r)};
    // a születés pillanata; ha nincs óra, este 9-cel számolunk
    const akkor=sz=>({...sz.datum,o:sz.datum.o??21,p:sz.datum.o==null?0:sz.datum.p,hely:sz.hely});
    const ma=i=>maiak.get(i)||maiak.set(i,maEste(i)).get(i);
    const sor=(k,v)=>el('div',{className:'cse-adat'},el('small',{textContent:k}),el('b',{textContent:v})),racs=l=>el('div',{className:'cse-adatok'},...l.map(([k,v])=>sor(k,v))),p=(t,o='')=>el('p',{textContent:t,className:o});
    const nagybetu=s=>s.charAt(0).toUpperCase()+s.slice(1),ezres=x=>Math.round(x).toLocaleString('hu-HU');
    function szoveg(a){
      if(a==='eg'){const e=g.este,k=kelesek(e),az=amiota({datum:e,d:g.eg.d});
        return[p(`${datumSzoveg(e)} ${idoSzoveg(e)} · ${e.hely}`,'cse-mikor'),
          racs([['Milyen nap volt',nagybetu(az.nap)],['Napnyugta',k.nyugta?oraSzoveg(k.nyugta):'–'],['Holdkelte',k.holdkelte?oraSzoveg(k.holdkelte):'–'],['Azóta eltelt',`${ezres(az.napok)} nap · ${az.holdtolte} telihold`]]),
          ...esteMondatok(g.eg,magasKepek(g.eg)).map(s=>p(s))]}
      if(a==='latni'){const f=regiFenyek(g.eg,g.este),k=kincsek(g.eg),h=hullocsillag(g.este);
        return[p('A csillagok fénye, ami azon az estén ideért, nem akkor indult:'),racs(f.slice(0,8).map(x=>[x.nev,x.mikor+' indult'])),
          ...(k.length?[el('h5',{textContent:'A zöld karikákban'}),...k.slice(0,3).map(x=>p(`${x.nev}: ${x.mi}.`))]:[]),...(h?[p(h,'cse-csillag')]:[]),p('Tudtad? '+TUDTAD[(g.este.n+g.este.h)%TUDTAD.length],'cse-tudtad')]}
      if(a==='par'){const[x,y]=g.emberek,pp=par(x.sz.nap[0],y.sz.nap[0]),j=s=>`${JEL[s.sz.nap[0]]}︎ ${JEGYEK[s.sz.nap[0]]} (${ELEM[s.sz.nap[0]]})`;
        const nap=s=>Date.UTC(s.sz.datum.e,s.sz.datum.h-1,s.sz.datum.n),kul=Math.round(Math.abs(nap(x)-nap(y))/864e5),egy=x.sz.csillag.i===y.sz.csillag.i;
        return[el('div',{className:'cse-paros'},el('b',{textContent:j(x)}),el('span',{textContent:'♥'}),el('b',{textContent:j(y)})),el('h4',{textContent:pp.cim}),p(pp.szoveg,'cse-nagy'),
          racs([['Ennyi nap van köztetek',ezres(kul)],['Kínai jegyek',`${kinaiJegy(x.sz.datum)} és ${kinaiJegy(y.sz.datum)}`],[nevvel(x.r)+' csillaga',x.sz.csillag.nev],[nevvel(y.r)+' csillaga',y.sz.csillag.nev]]),
          ...(egy?[p(`★ Ugyanaz a születésnapi csillagotok: ${x.sz.csillag.nev}!`,'cse-csillag')]:[]),p('A csillagok, a bolygók és a Hold helye valódi csillagászati számítás. A horoszkóp ősi hagyomány, nem tudomány: olvassátok mosolyogva.','cse-apro')]}
      const{s,t}=kie(a);
      if(t==='cs'){const c=csillagAdat(s.sz.csillag,s.sz.kor),m=ma(s.sz.csillag.i);
        return[el('div',{className:'cse-nev'},el('b',{textContent:'★ '+s.sz.csillag.nev}),el('span',{textContent:`A ma látott fénye ${evben(c.indult)} indult útnak.`})),...sajat(s),
          racs([['Csillagkép',c.kep],['Milyen messze van',`${String(s.sz.csillag.feny).replace('.',',')} fényév`],['Színe',c.szinNev],['Felszíne',`kb. ${ezres(c.fok)} fok`]]),
          ...c.tortenet.map(x=>p(x)),el('div',{className:'cse-ma'},el('b',{textContent:'Hol keressétek?'}),p(m.szoveg),...(c.ut?[p(c.ut)]:[])),
          ...(c.kov?[p(`Kb. ${c.kov.kor} éves kortól már a ${c.kov.nev} lesz a születésnapi csillag.`,'cse-tudtad')]:[])]}
      if(t==='ido'){const m=amiota(s.sz),d=m.kerekDatum,latszott=eg(akkor(s.sz)).csillagok[s.sz.csillag.i][0]>0;
        return[racs([[mod==='egy'?'A születés napja':'Milyen napon született',nagybetu(m.nap)],['Azóta eltelt',`${ezres(m.napok)} nap`],['Teliholdak azóta',ezres(m.holdtolte)],['A Hold akkor',`${HOLDFAZIS[Math.round(m.holdfazis/45)%8]}, ${Math.round(m.holdResz*100)}%`],
          ['A Mars körei azóta',m.mars],['A Jupiter körei',m.jupiter],['A Szaturnusz körei',m.szaturnusz],['Szívdobbanás, kb.',`${m.sziv} milliárd`]]),
          p(`A Földdel együtt azóta kb. ${m.milliard} milliárd kilométert utazott a Nap körül.`,'cse-nagy'),
          p(`A ${ezres(m.kerek)}. napja ${datumSzoveg(d)} lesz: lehet ünnepelni!`,'cse-csillag'),
          p(latszott?`A térképen megjelölve: ${s.sz.csillag.nev}. A ma látott fénye nagyjából ekkor indult útnak róla.`:`${s.sz.csillag.nev}, a születésnapi csillag, ebben az órában a látóhatár alatt járt.`,'cse-apro')]}
      const l=emberSorok(s.sz),b=bolygoJegyek(s.sz.d);
      return[el('div',{className:'cse-jegy'},el('span',{textContent:JEL[s.sz.nap[0]]+'︎'}),el('b',{textContent:JEGYEK[s.sz.nap[0]]})),racs([...l.adatok,['Kínai jegy',kinaiJegy(s.sz.datum)],['Eleme',ELEM[s.sz.nap[0]]]]),...l.leiras.map(x=>p(x)),
        ...b.map(x=>p(`${x.nev} a ${x.jegyNev} jegyben: ${x.mit} ${x.hogy}.`,'cse-bolygo'))]}
    function jelol(a){if(a==='latni')return{kincsek:kincsek(g.eg)};
      if(a==='par'){const[x,y]=g.emberek;if(x.sz.csillag.i===y.sz.csillag.i)return{csillagok:[{i:x.sz.csillag.i,felirat:'A közös csillagotok: '+x.sz.csillag.nev}]};
        return{csillagok:g.emberek.map((s,i)=>({i:s.sz.csillag.i,felirat:nevvel(s.r)+' csillaga',szin:['#ffc83d','#ff8fc7'][i]}))}}
      const k=kie(a);return k?.t==='jegy'?{kep:k.s.sz.kep}:null}
    // a felirat ki van kapcsolva: ugyanaz olvasható a lapon
    function mesel(a){const n=(cs,o={fontos:true})=>api.narr(cs,{...o,felirat:false});
      if(a==='eg'){n('csillag-eg');n('csillag-hold-'+HOLDFAZIS.indexOf(g.eg.hold.nev),{varva:true})}
      else if(a==='latni')n('csillag-latni');
      else if(a==='par'){const[x,y]=g.emberek;n('csillag-par-'+PARKOD[par(x.sz.nap[0],y.sz.nap[0]).kulcs])}
      else if(a==='veg')n('csillag-veg');
      else{const{s,t}=kie(a);if(t==='cs'){n('csillag-csillag');n('csillag-nev-'+slug(s.sz.csillag.nev),{varva:true})}
        else if(t==='ido')n('csillag-ido');
        // jegyhatáron született (nincs meg az órája): a jegyét nem mondjuk ki
        else if(s.sz.nap.length===1)n('csillag-jegy-'+s.sz.nap[0])}}
    // a hosszabb lapok betűje annyit zsugorodik, hogy görgetés nélkül elférjen
    function illeszt(){const t=oldal.querySelector('.cse-test');if(!t)return;let m=1;t.style.fontSize='';while(t.scrollHeight>t.clientHeight+1&&m>.66){m-=.04;t.style.fontSize=m+'em'}}
    function lapra(i){lap=Math.max(0,Math.min(lapok.length-1,i));const a=lapok[lap];
      const elozo=el('button',{textContent:'‹ Vissza',onclick:()=>lap?lapra(lap-1):urlap()}),kov=lap<lapok.length-1?el('button',{className:'cse-fo',textContent:'Tovább ›',onclick:()=>lapra(lap+1)}):el('button',{textContent:'Másik este',onclick:urlap});
      oldal.replaceChildren(el('h2',{textContent:lapCim(a)}),el('div',{className:'cse-test'},...(a==='veg'?vegLap():szoveg(a))),el('div',{className:'cse-gombok'},elozo,el('small',{textContent:`${lap+1} / ${lapok.length}`}),kov));
      gyoker.classList.toggle('veg',a==='veg');piszkos=true;alap=null;ora=0;illeszt();gyoker.scrollTop=0;mesel(a);api.mindenNezet()}

    // --- 3. emléklap: PDF mentése és küldése
    const lapjaim=()=>lapjai??=pdfLapok(g.este,g.emberek);
    function mentes(){const u=URL.createObjectURL(new Blob([pdfFajl(lapjaim())],{type:'application/pdf'}));el('a',{href:u,download:'csillagos-este.pdf'}).click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
    // a PDF a koppintáskor, azonnal készül el: az iPhone csak így engedi a megosztást
    async function kiad(){const f=new File([pdfFajl(lapjaim())],'csillagos-este.pdf',{type:'application/pdf'});
      if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:'Csillagos este'});return}catch(e){if(e.name==='AbortError')return}}
      mentes()}
    let kuldes=false;
    async function elkuld(cim){if(kuldes)return{ok:false,miert:'Épp küldök egy levelet, várjatok egy kicsit.'};kuldes=true;
      try{const b=pdfFajl(lapjaim());let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));
        const r=await fetch('/api/level',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({cim,pdf:btoa(s)})});
        if(r.status===404)return{ok:false,miert:'Az e-mail küldéshez a játékszervert egyszer újra kell indítani a laptopon.'};
        const v=await r.json().catch(()=>({}));return{ok:!!(r.ok&&v.ok),miert:v.hiba||'Nem sikerült elküldeni.'}}
      catch{return{ok:false,miert:'Nem érem el a játékszervert, vagy nem sikerült elküldeni.'}}finally{kuldes=false}}
    const jelez=(s,oszt='')=>{uzenet=[s,oszt];const p=oldal.querySelector('.cse-uzen');if(p){p.textContent=s;p.className='cse-uzen '+oszt}};
    async function kuld(cim,j){cim=String(cim||'').trim().slice(0,100);
      if(!/^[^\s@<>(),;:"']+@[^\s@<>(),;:"']+\.[A-Za-z]{2,}$/.test(cim)){jelez('Ez nem tűnik e-mail címnek.','baj');j&&api.uzen(j,{email:'baj',miert:'Ez nem tűnik e-mail címnek.'});return}
      jelez('Küldöm…');j&&api.uzen(j,{email:'megy'});const v=await elkuld(cim);if(!elo)return;
      if(v.ok){jelez('Elküldve! Nézzétek meg a postaládát (a levélszemetet is).','jo');api.H.hang('taps');j&&api.uzen(j,{email:'ok',rez:[60,60,60]})}else{jelez(v.miert,'baj');j&&api.uzen(j,{email:'baj',miert:v.miert})}}
    function vegLap(){const vissza=el('button',{textContent:api.egyedul?'← Vissza a főmenübe':'Vissza a menübe',onclick:()=>api.menu()});
      if(!level)return[el('p',{textContent:'Kétoldalas, színes emléklap: az akkori égbolt, a Hold, a jegyek és a születésnapi csillagok.'}),el('p',{textContent:'Mentsd el magadnak, vagy küldd el, akinek szeretnéd.'}),...g.emberek.filter(Boolean).flatMap(sajat),el('button',{className:'cse-fo',textContent:'Emléklap mentése / elküldése',onclick:kiad}),vissza];
      const cim=el('input',{type:'email',placeholder:'valaki@pelda.hu',autocomplete:'off'}),gomb=el('button',{className:'cse-fo',textContent:'Küldés e-mailben'});
      // kétszer kell megnyomni: a második nyomás előtt látszik, hova megy
      let biztos='';gomb.onclick=()=>{const c=cim.value.trim();if(!c)return jelez('Írjátok be a címet.','baj');if(biztos!==c){biztos=c;gomb.textContent='Jó a cím? Küldés!';jelez('Ide megy: '+c);return}biztos='';gomb.textContent='Küldés e-mailben';kuld(c)};
      return[el('p',{textContent:'Kétoldalas, színes emléklap: az akkori égbolt, a Hold, a jegyek és a születésnapi csillagok.'}),el('p',{textContent:'Írd be az e-mail címet itt vagy a telefonodon, és a laptop elküldi.'}),el('label',{},el('span',{textContent:'E-mail cím'}),cim),gomb,
        el('p',{className:'cse-uzen '+(uzenet[1]||''),textContent:uzenet[0]||''}),el('button',{textContent:'PDF mentése erre a gépre',onclick:mentes}),vissza]}

    // --- rajz: a lapnak megfelelő kép a bal oldalon
    function rajzol(){const all=innerHeight>innerWidth&&innerWidth<=700,d=Math.min(all?2:1.5,devicePixelRatio||1),w=Math.round((all?cv.clientWidth:innerWidth)*d),h=Math.round((all?cv.clientHeight:innerHeight)*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      const c=cv.getContext('2d');c.clearRect(0,0,w,h);const bal=all?w:w*.62;
      if(lapok[lap]==='veg'){const l=lapjaim(),m=Math.min(h*.82,bal*.46*1.414),sz=m/1.414,x=(bal-2*sz-h*.03)/2;
        l.forEach((q,i)=>{c.save();c.shadowColor='#0009';c.shadowBlur=h*.03;c.drawImage(q,x+i*(sz+h*.03),(h-m)/2,sz,m);c.restore()});return}
      const a=lapok[lap],k=kie(a),r=Math.min(h*.41,bal*.45),x=bal/2,y=h*.53;
      const fejlec=s=>{let m=h*.03;c.font=`800 ${m}px system-ui,sans-serif`;const sz=c.measureText(s).width;if(sz>bal*.94)c.font=`800 ${m*bal*.94/sz}px system-ui,sans-serif`;c.fillStyle='#dbe6ff';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,h*.055)};
      const mikor=e=>`${datumSzoveg(e)} ${idoSzoveg(e)} · ${e.hely}`;
      // a születésnapi csillag lapja: mozdulatlan alap, rajta a villogó jelölés
      if(k?.t==='cs'){const i=k.s.sz.csillag.i,nev=k.s.sz.csillag.nev,m=ma(i);
        if(!alap||alap.width!==w||alap.height!==h){alap=Object.assign(document.createElement('canvas'),{width:w,height:h});jel=csillagLapRajz(alap.getContext('2d'),m.eg,{x,y,r,i,nev,kep:csillagAdat(k.s.sz.csillag,k.s.sz.kor).kep})}
        c.drawImage(alap,0,0);fejlec(`${m.mikor}, ${m.eg.varos.nev} egén`);
        if(jel){celkereszt(c,jel.px,jel.py,jel.e,'#ffc83d',ora);celkereszt(c,jel.lx,jel.ly,jel.e*1.1,'#ffc83d',ora);csillagTabla(c,jel.px,jel.py,{x,y,r,e:jel.e,felirat:nev,meret:r*.058})}return}
      // megnyitáskor az ég a kiválasztott időpont előtti három órából fordul a helyére
      if(k?.t==='ido'){const sz=k.s.sz,d=akkor(sz),ege=eg(d);
        egRajz(c,ege,{x,y,r,jelol:{csillagok:[{i:sz.csillag.i,felirat:sz.csillag.nev}]}});fejlec(`A születés egén: ${mikor(d)}${sz.datum.o==null?' (órát nem írtatok)':''}`);return}
      const t=Math.min(1,anim/4.5),eltol=-3*3600e3*(1-t)**3;
      egRajz(c,eltol?eg(g.este,eltol):g.eg,{x,y,r,jelol:jelol(a)});fejlec(!k?mikor(g.este):latszikKep(g.eg,k.s.sz.kep)?`${mikor(g.este)} · kiemelve: ${k.s.sz.kep} csillagkép, ahol a Nap a születéskor járt`:`${mikor(g.este)} · a ${k.s.sz.kep} csillagkép ekkor a látóhatár alatt volt`)}

    urlap();api.narr('csillag-kezdes',{fontos:true,felirat:false});
    return{sik:true,get fazis(){return fazis},
      frissit(dt){if(fazis!=='eg')return;const m=innerWidth+'x'+innerHeight;if(m!==meret){meret=m;piszkos=true;alap=null;illeszt()}if(anim<4.5){anim+=dt;piszkos=true}
        // a csillag lapján a jelölés villog (másodpercenként kb. 30 kép elég)
        const elozo=ora;ora+=dt;if(kie(lapok[lap])?.t==='cs'&&Math.floor(ora*30)!==Math.floor(elozo*30))piszkos=true;if(piszkos){piszkos=false;rajzol()}},
      vege(){elo=false;document.body.classList.remove('csillag')},
      tovabb(){if(fazis==='eg')lapra(lap+1)},
      // A telefon csak azt látja, ki van kitöltve, és melyik este égboltját nézzük; más ember adatát nem.
      nezet(){return fazis==='eg'?{v:'csillag',all:'eg',lap,db:lapok.length,cim:lapCim(lapok[lap]),veg:lapok[lap]==='veg',email:level,este:g.este}:{v:'csillag',all:'urlap',kitoltve:kitoltve(),varosok:VAROSOK.map(v=>v[0])}},
      uz(j,d){if(d.t!=='i')return;
        if(d.a==='cs-adat'&&fazis==='urlap'&&CIMEK[d.resz]){Object.assign(adat[d.resz],tisztit(d.resz,d.d));
          for(const i of oldal.querySelectorAll(`[data-m^="${d.resz}-"]`))i.value=adat[d.resz][i.dataset.m.split('-')[1]];
          const k=ertelmez(adat[d.resz],d.resz==='este');api.uzen(j,{mentve:d.resz,jo:!!k});if(k)api.H.hang('csipp');allapot()}
        if(d.a==='cs-mod')modra(d.mod);
        if(d.a==='cs-mutat'&&fazis==='urlap')mutat();
        if(fazis!=='eg')return;
        if(d.a==='cs-lap'&&d.lap===lap)lapra(lap+(d.ir>0?1:-1));
        if(d.a==='cs-uj')urlap();
        if(d.a==='cs-email')kuld(d.cim,j)},
      vezeto:()=>fazis==='urlap'||lapok[lap]==='veg'?[{f:'Vissza a menübe',biztos:true,t:()=>api.menu()}]:null}}};
const PARKOD={'tűz tűz':1,'föld föld':2,'levegő levegő':3,'víz víz':4,'levegő tűz':5,'föld víz':6,'föld tűz':7,'tűz víz':8,'föld levegő':9,'levegő víz':10};
