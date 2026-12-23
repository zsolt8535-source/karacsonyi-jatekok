// „Rajzold le!”: valaki a telefonján rajzol, a tévén élőben látszik, a többiek a telefonjukon tippelnek.
import {Rajzlap,tiszta} from './rajz-lap.js';import {beolvas,csaladiResz,ertekel,mindenSzo,ajanl,maszk,betuHelyek,segitsegek} from './rajz-szavak.js';
const css=document.createElement('link');css.rel='stylesheet';css.href='rajz.css';document.head.append(css);
const KULCS='rajz-volt',PONT=[5,4,3],TOVABBI=2,RAJZPONT=5,VALASZT=20,FELFED=9,VARUNK=15;// pont helyezés szerint; a rajzoló kitalálónként 1-et, de legfeljebb 5-öt kap; másodpercek
const TARTALEK='hóember\nMikulás = Télapó\nkarácsonyfa = fenyőfa\najándék\ngyertya\ncsillag\nkutya\nmacska\nház\nautó\nvirág\nhal\nalma\nesernyő';
const olvas=async u=>{try{const r=await fetch(u,{cache:'no-store'});return r.ok?await r.text():''}catch{return''}};
async function szolista(){const[a,b]=await Promise.all([olvas('rajzold-le.txt'),olvas('/api/csalad')]);let l=beolvas(a);if(!l.szavak.length)l=beolvas(TARTALEK,l);return beolvas(csaladiResz(b),l)}
let korSzam=0,utolsoCel=null;
export default{azon:'rajz',nev:'Rajzold le!',leiras:'Egyvalaki a telefonján rajzol, a többiek kitalálják, mi az.',min:2,letszam:n=>`Mind a ${n} játékos, felváltva rajzoltok`,
  indit(api,opc={}){const{el,T}=api,szin=api.szin,J=k=>api.jatekos(k);let elo=true,fazis='tolt',lista=[],mind=new Set(),IDO=80,volt=new Set(),nemreg=[];try{volt=new Set(JSON.parse(localStorage.getItem(KULCS))||[])}catch{}
    let sor=api.keveres(api.lista()).map(j=>j.k),proba=new Map(),rajzolo=null,azon='',ajanlat=[],szo=null,maradt=0,kint=0,jok=[],naplo=[],felfedve=new Set(),rend=[],segit=[],kiirtMp=-1,tick=0,rajzok=0,rajzPont=0,cel=opc.db?{db:opc.db}:opc.fej?{fej:opc.fej}:null,kival=0,biztos=0,keszIdo=0;
    const kap=new Map(),talalt=new Map(),sajat=new Map(),hany=new Map();// hany: ki hányszor került már sorra
    // --- a tévé képe
    const betuk=el('div',{className:'r-betuk'}),vaszon=el('canvas'),kartya=el('div',{className:'r-kartya'}),szalag=el('div',{className:'r-szalag',hidden:true}),papir=el('div',{className:'r-papir'},vaszon,kartya,szalag);
    const ki=el('div',{className:'r-ki'}),tippek=el('div',{className:'r-tippek'}),gomb=el('button',{className:'r-gomb',onclick:()=>jat.tovabb()}),vegeGomb=el('button',{className:'r-gomb',hidden:true,onclick:()=>befejez()}),ido=el('div',{className:'r-ido'}),nevsor=el('div',{className:'r-nevsor'});
    api.ui.replaceChildren(el('div',{className:'r-tv'},betuk,papir,el('div',{className:'r-bal'},ki,tippek,el('div',{className:'r-gombok'},gomb,vegeGomb)),el('div',{className:'r-jobb'},ido,nevsor)));
    const lap=new Rajzlap(vaszon),figyelo=new ResizeObserver(()=>lap.meret());figyelo.observe(vaszon);api.H.zene('csendes');
    const cam=new T.PerspectiveCamera(38,innerWidth/innerHeight,.5,1400);cam.position.set(0,13.5,25);cam.lookAt(0,14.2,-11);
    const nev=k=>J(k)?.nev||'Valaki',arc=j=>{const i=api.arc(j);i.style.setProperty('--sz',j.szin);return i};
    const tippelok=()=>api.bent().filter(j=>j.k!==rajzolo),minta=()=>szo?maszk(szo.szo,felfedve):'';
    function betukKiir(teljes){const s=!szo?'':teljes?szo.szo:minta();betuk.style.setProperty('--n',Math.max(9,s.length));betuk.className='r-betuk'+(teljes?' kesz':'');betuk.replaceChildren(...[...s].map((b,i)=>el('i',{className:b===' '?'koz':b==='_'?'':felfedve.has(i)?'v':'',textContent:b==='_'||b===' '?'':b})))}
    function nevsorKiir(){const l=api.lista().filter(j=>j.k!==rajzolo&&(j.el||jok.includes(j.k)));l.sort((a,b)=>{const x=jok.indexOf(a.k),y=jok.indexOf(b.k);return(x<0?99:x)-(y<0?99:y)});ido.hidden=fazis==='beallit';nevsor.className='r-nevsor'+(l.length>10?' sok':l.length<8?' oriasi':l.length<10?' nagy':'');
      nevsor.replaceChildren(...l.map(j=>{const i=jok.indexOf(j.k);return el('div',{className:'r-nev'+(i>=0?' jo':'')+(j.el?'':' ki')},arc(j),el('span',{textContent:j.nev}),el('b',{textContent:i>=0?'+'+(PONT[i]??TOVABBI):''}))}))}
    function kiKiir(){const j=J(rajzolo);ki.replaceChildren(...(j&&fazis!=='kevesen'?[arc(j),el('div',{},el('b',{textContent:j.nev}),fazis==='valaszt'?'szót választ':fazis==='rajz'?'rajzol':rajzPont?`rajzolta, +${rajzPont} pont`:'rajzolta',el('small',{textContent:`${fazis==='valaszt'?rajzok+1:rajzok}. rajz a ${osszes()}-${rag(osszes())}`}))]:[]))}
    function buborek(j,szoveg,fajta=''){const b=el('div',{className:'r-tipp '+fajta},el('b',{textContent:j.nev}),el('span',{textContent:szoveg}));b.style.setProperty('--sz',j.szin);tippek.append(b);while(tippek.children.length>7)tippek.firstChild.remove()}
    function kartyaKiir(...gy){kartya.hidden=!gy.length;kartya.replaceChildren(...gy)}
    const mpKiir=()=>{const s=Math.max(0,Math.ceil(maradt));if(s===kiirtMp)return;kiirtMp=s;ido.textContent=fazis==='rajz'||fazis==='valaszt'?s:'';ido.classList.toggle('fogy',fazis==='rajz'&&s<=10);if(fazis==='rajz'&&s<=5&&s>0)api.H.hang('csipp')};
    const jelez=()=>{for(const j of api.bent())api.uzen(j,j.k===rajzolo&&fazis==='rajz'?{ido:maradt*1000,n:naplo.length}:{ido:maradt*1000})};
    const pontoz=(k,n)=>{const j=J(k);if(!j)return;api.pontot(j,n);kap.set(k,(kap.get(k)||0)+n)};
    // --- hány rajz legyen: a tévén választható (kattintás, vagy nyilak és Enter)
    const RAG={0:'ból',1:'ből',2:'ből',3:'ból',4:'ből',5:'ből',6:'ból',7:'ből',8:'ból',9:'ből'},rag=n=>n%10?RAG[n%10]:({10:'ből',20:'ból',30:'ból',40:'ből',50:'ből',60:'ból',70:'ből',80:'ból',90:'ből'})[n%100]||'ból';
    const lehetosegek=()=>{const n=Math.max(2,api.bent().length),l=[4,6].filter(d=>d!==n&&d!==2*n).map(d=>({db:d,n:d,f:`${d} rajz`}));l.push({fej:1,n,f:'Mindenki egyszer'});if(2*n<=20)l.push({fej:2,n:2*n,f:'Mindenki kétszer'});return l.sort((a,b)=>a.n-b.n)};
    function beallit(){const l=lehetosegek();kival=Math.min(kival,l.length-1);kartyaKiir(el('h2',{textContent:'Hány rajz legyen?'}),el('p',{textContent:'Egyvalaki rajzol a telefonján, a többiek kitalálják.'}),el('div',{className:'r-korok'},...l.map((o,i)=>el('button',{className:i===kival?'v':'',onclick(){kival=i;indulj()}},el('b',{textContent:o.f}),el('span',{textContent:`${o.fej?o.n+' rajz, ':''}legfeljebb kb. ${Math.ceil(o.n*(VALASZT+IDO+FELFED)/60)} perc`})))),el('p',{textContent:'Közben bármikor befejezhetitek.'}));nevsorKiir()}
    function indulj(){const o=lehetosegek()[kival];cel=o.db?{db:o.db}:{fej:o.fej};utolsoCel=cel;api.ismertetoVege();kovetkezo()}
    const hanyszor=k=>hany.get(k)||0,vanK=()=>sor.filter(k=>J(k)?.el),osszes=()=>cel?.db||rajzok+vanK().reduce((n,k)=>n+Math.max(0,cel.fej-hanyszor(k)),0);
    const keszVan=()=>cel.db?rajzok>=cel.db:sor.length>0&&sor.every(k=>hanyszor(k)>=cel.fej);
    // a következő rajzoló: aki a legkevesebbszer volt soron, azonos számnál a sorrend dönt
    const jon=()=>{const l=vanK(),m=Math.min(...l.map(hanyszor));return cel.fej&&m>=cel.fej?undefined:l.find(k=>hanyszor(k)===m)};
    const nemBiztos=()=>{clearTimeout(biztos);biztos=0;vegeGomb.textContent='Befejezés';vegeGomb.classList.remove('biztos')};nemBiztos();
    function befejez(){if(fazis==='tolt'||fazis==='beallit'||fazis==='vege')return;if(!biztos){vegeGomb.textContent='Biztos vége?';vegeGomb.classList.add('biztos');biztos=setTimeout(nemBiztos,3500);return}
      nemBiztos();if(!document.getElementById('szunetjel').hidden)document.getElementById('b-szunet').click();osszegzes()}
    const billentyu=e=>{if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;if(fazis==='beallit'&&(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='ArrowDown'||e.key==='ArrowUp')){const n=lehetosegek().length;kival=(kival+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:n-1))%n;beallit()}else if(e.key.toLowerCase()==='v')befejez()};addEventListener('keydown',billentyu);
    // --- a kör menete
    function kovetkezo(){lap.ures();naplo=[];jok=[];szo=null;ajanlat=[];felfedve=new Set();sajat.clear();szalag.hidden=true;tippek.replaceChildren();keszIdo=0;kint=0;rajzolo=null;rajzPont=0;vegeGomb.hidden=false;if(keszVan()){osszegzes();return}
      if(api.bent().length<2){fazis='kevesen';gomb.hidden=true;maradt=0;kartyaKiir(el('h2',{textContent:'Min. 2 játékos'}),el('p',{textContent:'Amint visszajön valaki, folytatjuk.'}));betukKiir();kiKiir();nevsorKiir();kiirtMp=-1;mpKiir();api.mindenNezet();return}
      const k=jon();if(!k){osszegzes();return}sor=[...sor.filter(x=>x!==k),k];rajzolo=k;azon='r'+Date.now().toString(36)+(++korSzam);ajanlat=ajanl(lista,volt,nemreg);nemreg=[...ajanlat.map(s=>s.kulcs),...nemreg].slice(0,12);
      fazis='valaszt';maradt=opc.valaszt||VALASZT;kiirtMp=-1;gomb.hidden=false;gomb.textContent='Rajzoljon más!';const j=J(k);kartyaKiir(arc(j),el('h2',{textContent:`${j.nev} rajzol!`}),el('p',{textContent:'Épp szót választ a telefonján. Ti a sajátotokon tippeltek majd.'}));betukKiir();kiKiir();nevsorKiir();mpKiir();api.H.hang('be');api.narr('rajz-rajzolo',{fontos:true});api.mindenNezet()}
    function atad(ujra){const k=rajzolo;if(ujra&&k&&J(k)&&(proba.get(k)||0)<2)proba.set(k,(proba.get(k)||0)+1);else if(k)hany.set(k,hanyszor(k)+1);kovetkezo()}
    function kezd(s){szo=s;volt.add(s.kulcs);try{localStorage.setItem(KULCS,JSON.stringify([...volt]))}catch{}fazis='rajz';rajzok++;hany.set(rajzolo,hanyszor(rajzolo)+1);maradt=IDO;kiirtMp=-1;kint=0;rend=api.keveres(betuHelyek(s.szo));segit=segitsegek(s.szo).map(a=>IDO*(1-a));gomb.textContent='Kör vége';kartyaKiir();betukKiir();kiKiir();nevsorKiir();mpKiir();api.H.hang('rajt');tizSzolt=false;api.narr('rajz-indul',{alap:'rajzolj',fontos:true});api.mindenNezet()}
    function felfed(ok=''){if(fazis!=='rajz')return;while(lap.sor.length)lap.lep();lap.zar();fazis='felfed';const lejart=!ok&&maradt<=0;maradt=opc.felfed||FELFED;kiirtMp=-1;const n=jok.length,megj=ok||(n?(n===tippelok().length&&n>1?'Mindenki kitalálta!':n===1?`${nev(jok[0])} kitalálta!`:`${n} játékos kitalálta!`):'Ezt most senki sem találta ki.');
      szalag.replaceChildren(el('b',{textContent:megj}));szalag.hidden=false;kartyaKiir();gomb.textContent=!keszVan()&&jon()?'Következő rajzoló':'Eredmény';betukKiir(true);kiKiir();nevsorKiir();mpKiir();api.H.hang(n?'cel':'kieses');if(n)api.H.hang('taps');const mondas=!n?'rajz-senki':n===tippelok().length&&n>1?'rajz-mindenki':'rajz-megoldas';if(lejart)api.felvezet('lejart',mondas);else api.narr(mondas,{fontos:true});api.mindenNezet()}
    function osszegzes(){if(!rajzok){api.menu();return}fazis='vege';rajzolo=null;const l=api.lista().filter(j=>j.el||kap.has(j.k)).map(j=>({j,p:kap.get(j.k)||0,t:talalt.get(j.k)||0})).sort((a,b)=>b.p-a.p||b.t-a.t);let hely=0;l.forEach((s,i)=>{if(!i||s.p!==l[i-1].p)hely=i+1;s.hely=hely});const elsok=l.filter(s=>s.hely===1&&s.p>0).map(s=>s.j.nev);
      api.ui.firstChild.hidden=true;api.H.hang('cel');api.H.hang('taps');const cim=elsok.length===1?`${elsok[0]} nyerte a rajzversenyt!`:elsok.length&&elsok.length<4?`${elsok.slice(0,-1).join(', ')} és ${elsok[elsok.length-1]} nyert!`:'Vége a rajzversenynek!';(elsok.length===1?api.nevhang('nyer',elsok[0]):api.nevcsapat('altalanos',elsok))||api.vegszo('rajz-vege',elsok.length?'gyoztes':'vege');
      helyek=new Map(l.map(s=>[s.j.k,s.hely]));api.eredmeny({cim,sorok:l.map(s=>({nev:s.j.nev,j:s.j,faj:s.j.faj,szin:s.j.szin,pont:s.p,hely:s.hely,ertek:s.t?`${s.t} találat`:''})),gombok:[{f:'Még egy játék',t:()=>api.ujra(opc)},{f:'Vissza a menübe',t:api.menu}]});api.mindenNezet()}
    let helyek=new Map(),tizSzolt=false;
    function vonal(j,d){if(!Array.isArray(d.o)||!(d.n>=0))return;if(d.n>naplo.length){api.uzen(j,{n:naplo.length,kell:1});return}for(let i=naplo.length-d.n;i<d.o.length&&naplo.length<15000;i++){const o=tiszta(d.o[i]);naplo.push(o);lap.sorba(o)}}
    function tipp(j,s){s=String(s??'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,30);if(!s||j.k===rajzolo||jok.includes(j.k))return;const e=ertekel(s,szo,mind);
      if(e!=='jo'){sajat.set(j.k,e==='kozel'?`„${s}”: nagyon közel jársz!`:`„${s}”: nem ez az. Próbáld tovább!`);buborek(j,e==='kozel'?'nagyon közel jár!':s,e);api.H.hang(e==='kozel'?'csipp':'szavazat');api.uzen(j,{ertek:e,s});return}
      const p=PONT[jok.length]??TOVABBI;jok.push(j.k);talalt.set(j.k,(talalt.get(j.k)||0)+1);pontoz(j.k,p);if(rajzPont<RAJZPONT){rajzPont++;pontoz(rajzolo,1)}buborek(j,'kitalálta!','jo');nevsorKiir();api.H.hang('ajandek');api.narr('rajz-kitalalta',{alap:'kitalalta',esely:jok.length===1?1:.25});api.nezet(j);const r=J(rajzolo);if(r)api.uzen(r,{db:jok.length})}
    function nezet(j){const en=j.k===rajzolo,var_=(cim,szoveg,gombok)=>({v:'var',cim,szoveg,gombok}),taps=[{a:'taps',f:'Taps'},{a:'nevet',f:'Hahaha!'},{a:'fing',f:'Fing'}];
      if(fazis==='valaszt')return en?{v:'rajzszo',azon,szavak:ajanlat.map(s=>s.szo),maradt:maradt*1000}:var_(`${nev(rajzolo)} rajzol!`,'Épp szót választ. Mindjárt jön a rajz a tévén, te pedig itt írhatod be, mi az.');
      if(fazis==='rajz')return en?{v:'rajztabla',azon,szo:szo.szo,maradt:maradt*1000,db:jok.length,ops:naplo}:jok.includes(j.k)?var_('Eltaláltad!',`A szó: ${szo.szo}. Ne áruld el a többieknek!`):{v:'rajztipp',azon,nev:nev(rajzolo),minta:minta(),maradt:maradt*1000,szoveg:sajat.get(j.k)};
      if(fazis==='felfed'){const n=jok.length;return var_(en?(n?`${n} ${n===1?'játékos kitalálta':'játékos is kitalálta'}!`:'Ez most nehéz volt!'):jok.includes(j.k)?'Eltaláltad!':'A szó ez volt:',en||jok.includes(j.k)?`A szó: ${szo.szo}`:szo.szo,taps)}
      if(fazis==='vege')return var_(helyek.get(j.k)?`${helyek.get(j.k)}. hely!`:'Vége a rajzversenynek!',`Ebben a játékban ${kap.get(j.k)||0} pontot szereztél. Nézd a tévét!`,taps);
      return var_('Rajzold le!',fazis==='kevesen'?'Várunk még legalább egy játékosra.':fazis==='beallit'?'A tévén épp kiválasztjátok, hány rajz legyen. Mindjárt kezdődik!':'Mindjárt kezdődik, nézd a tévét!')}
    const valtozott=()=>fazis==='beallit'?beallit():nevsorKiir();
    const jat={szinpados:false,sc:szin.sc,cam,nezet,get fazis(){return fazis},get szo(){return szo?.szo},get rajzolo(){return rajzolo},get maradt(){return maradt},get jok(){return jok},get sor(){return sor},get rajzok(){return rajzok},get osszes(){return osszes()},get kap(){return kap},get naplo(){return naplo},get minta(){return minta()},get lista(){return lista},lap,
      frissit(dt){szin.frissit(dt);lap.lep();
        if(fazis==='kevesen'){if(api.bent().length>=2)kovetkezo();return}if(fazis==='tolt'||fazis==='beallit'||fazis==='vege')return;
        const r=J(rajzolo);if(fazis!=='felfed'&&!r?.el){// elaludt vagy bezárt telefon: megáll az óra, és várunk egy kicsit
          const e=Math.ceil(kint);kint+=dt;if(Math.ceil(kint)!==e){szalag.hidden=false;szalag.replaceChildren(el('b',{textContent:`${nev(rajzolo)} telefonja elaludt`}),el('span',{textContent:`Várunk rá… ${Math.max(0,Math.ceil((opc.varunk||VARUNK)-kint))}`}))}
          if(kint>(opc.varunk||VARUNK))fazis==='rajz'?felfed(`${nev(rajzolo)} telefonja elaludt.`):atad(true);return}
        if(kint){kint=0;szalag.hidden=true}
        maradt-=dt;mpKiir();tick+=dt;if(tick>2){tick=0;jelez()}
        if(fazis==='rajz'){while(segit.length&&maradt<=segit[0]){segit.shift();const h=rend.shift();if(h!==undefined){felfedve.add(h);betukKiir();api.H.hang('eves');api.narr('rajz-segitseg',{esely:.5});const m=minta();for(const j of tippelok())if(!jok.includes(j.k))api.uzen(j,{minta:m})}}
          if(jok.length){const l=tippelok();if(l.length?l.every(j=>jok.includes(j.k)):true){keszIdo+=dt;if(keszIdo>.9){felfed();return}}else keszIdo=0}}
        if(fazis==='rajz'&&!tizSzolt&&maradt<=10&&maradt>8){tizSzolt=true;api.narr('tiz',{alap:'tiz-mp',felirat:false})}
        if(maradt<=0)fazis==='valaszt'?kezd(ajanlat[0]):fazis==='rajz'?felfed():kovetkezo()},
      uz(j,d){if(d.a==='taps'||d.a==='nevet'||d.a==='fing'){const m=performance.now();if(m-(j.tt||0)>1500&&(fazis==='felfed'||fazis==='vege')){j.tt=m;api.H.hang(d.a);if(d.a!=='taps'&&fazis==='felfed')buborek(j,d.a==='fing'?'Prrrr!':'Hahaha!')}return}
        if(d.z!==azon)return;if(d.a==='szo'&&fazis==='valaszt'&&j.k===rajzolo){if(d.v==='ki')atad();else if(ajanlat[d.v])kezd(ajanlat[d.v])}else if(d.a==='r'&&fazis==='rajz'&&j.k===rajzolo)vonal(j,d);else if(d.a==='tipp'&&fazis==='rajz')tipp(j,d.s)},
      csatlakozott(j){if(!sor.includes(j.k)){const m=Math.min(cel?.fej?cel.fej-1:99,...vanK().filter(k=>k!==j.k).map(hanyszor));sor.push(j.k);hany.set(j.k,m<99?m:0)}valtozott()},visszatert(){valtozott()},megszakadt(){valtozott()},
      kilepett(j){sor=sor.filter(k=>k!==j.k);jok=jok.filter(k=>k!==j.k);hany.delete(j.k);if(j.k===rajzolo){if(fazis==='valaszt'){rajzolo=null;kovetkezo();return}if(fazis==='rajz')felfed(`${j.nev} kilépett a játékból.`)}valtozott()},
      tovabb(){if(fazis==='beallit')indulj();else if(fazis==='valaszt')atad();else if(fazis==='rajz')felfed();else if(fazis==='felfed')kovetkezo()},vege(){elo=false;clearTimeout(biztos);removeEventListener('keydown',billentyu);figyelo.disconnect()}};
    kartyaKiir(el('h2',{textContent:'Rajzold le!'}));gomb.hidden=true;szolista().then(l=>{if(!elo)return;lista=l.szavak;mind=mindenSzo(lista);IDO=opc.ido||l.ido;if(cel){kovetkezo();return}
      fazis='beallit';const n=api.bent().length,o=lehetosegek(),i=o.findIndex(x=>utolsoCel?(x.db&&x.db===utolsoCel.db)||(x.fej&&x.fej===utolsoCel.fej):n<=8?x.fej===1:x.db===6);kival=Math.max(0,i);beallit();api.ismerteto('rajz',null,{lapon:true});api.mindenNezet()});
    return jat}};
