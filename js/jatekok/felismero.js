// A Zenefelismerő és a Filmfelismerő közös váza a tévére: tíz kérdés, a tévén szól a részlet vagy a mesélő, mindenki a saját telefonján tippel.
// Ami a két játékban más (honnan jön a kérdés, mi szól, hogyan jár a pont), azt a zene.js és a film.js adja meg.
import {enekes} from '../telefonos/enekes.js';
for(const f of ['zene.css','felismero.css']){const css=document.createElement('link');css.rel='stylesheet';css.href=f;document.head.append(css)}
const PONT=[10,7,5,3,2],BETU='ABCDEF',nevsor=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' és '+l.at(-1);
export const tarolo={ad(k,alap){try{return JSON.parse(localStorage.getItem(k))??alap}catch{return alap}},be(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};

export const felismero=C=>({azon:C.azon,nev:C.nev,leiras:C.leiras,min:1,letszam:n=>`${n} játékos, ${C.kor} ${C.mi}`,
  indit(api){const{el,H}=api,forras=C.forras(api),allas=new Map(),regiek=new Set();// regiek: akiknek a telefonján még a korábbi oldal van nyitva
    // fazis: bev (választás), tolt (jön a következő), kerdes, felfed, vege, nincs (nem elérhető a zene), koppints (a böngésző kattintást kér)
    let elo=true,fazis='bev',n=0,i=-1,sor=[],d=null,valasz=new Map(),valaszok=[],jo=-1,teljes=0,maradt=0,mp=0,probal=0,bajos=0,allt=false,vezK=null,tulora=0,kesz=false;// kesz: a hang elindult, jöhet a kérdés
   
    const KF=C.azon+'-fajta';let fajta;try{fajta=localStorage.getItem(KF)}catch{}if(!C.fajtak.some(f=>f[0]===fajta))fajta=C.fajtak[0][0];
    const sajat=j=>{if(!allas.has(j.k))allas.set(j.k,{pont:0,jo:0,plusz:0});return allas.get(j.k)};api.bent().forEach(sajat);
    const tagok=()=>api.lista().filter(j=>allas.has(j.k)),rang=()=>{const l=tagok().map(j=>({j,...allas.get(j.k)})).sort((a,b)=>b.pont-a.pont);return l.map(s=>({...s,hely:1+l.filter(x=>x.pont>s.pont).length}))};

    // --- a tévé
    const cim=el('b'),alcim=el('span'),lap=el('div',{className:'fl-lap'}),szinpad=el('div',{className:'fl-szinpad'}),oldal=el('div',{className:'fl-oldal'}),gyoker=el('div',{className:'fl fl-'+C.azon},el('div',{className:'fl-fej'},cim,alcim),lap,szinpad,oldal);api.ui.append(gyoker);
    let oraE=null,gombok=[];
    const fejlec=(a,b='')=>{cim.textContent=a;alcim.textContent=b};
    const mindenki=()=>el('p',{className:'fl-mind',textContent:'👆 Mindenki tippel a saját telefonján!'});
    const oldalFest=()=>{const l=fazis==='kerdes'?tagok().map(j=>({j,...allas.get(j.k)})):rang();oldal.classList.toggle('sok',l.length>8);
      oldal.replaceChildren(el('h3',{textContent:'Így álltok'}),...l.map(({j,pont,plusz})=>{const v=valasz.get(j.k),e=el('div',{className:'fl-j'+(j.el?'':' ki')+(fazis==='kerdes'&&v?' kesz':'')},api.arc(j),el('span',{textContent:j.nev}),fazis==='felfed'&&plusz?el('em',{textContent:'+'+plusz}):fazis==='kerdes'&&v?el('em',{textContent:'✓'}):'',el('b',{textContent:String(pont)}));e.style.setProperty('--sz',j.szin);return e}))};
    const valaszGomb=(v,x)=>el('div',{className:'fl-v'},el('b',{textContent:BETU[x]}),el('span',{},el('strong',{textContent:v.d}),v.e?el('small',{textContent:v.e}):''));

    // --- a telefonok
    // gombok és szoveg: amelyik telefonon régebb óta nyitva van az oldal, ott az új nézetek (fl-…) még nincsenek meg, és a sima gombos nézet jelenik meg ezekkel
    const var_=(cimS,szoveg)=>({v:'var',cim:cimS,szoveg,kiut:false});
    const nezet=j=>{const a=sajat(j),azon='fl'+n;
      if(fazis==='bev')return{v:'fl-valaszt',azon,cim:C.nev,szoveg:C.telefonra,...(api.vezetoE(j)?{kerdes:C.fajtaCim,fajtak:C.fajtak,fajta,gombok:C.fajtak.map(([k,f])=>({a:'fl-f'+k,f:f+(k===fajta?' ✓':'')}))}:{})};
      if(fazis==='tolt')return var_(`${i+1}. ${C.egy} a ${C.kor}-ből`,C.jon);
      if(fazis==='kerdes')return{v:'fl-kerdes',azon,cim:forras.kerdes(d),sorok:forras.sorok?.()||null,valaszok,maradt:Math.round(maradt),ido:teljes,en:valasz.get(j.k)?.v??null,biztat:C.biztat,elkuldve:'Elküldve! Figyeld a tévét.',...(valasz.has(j.k)?{szoveg:'Elküldve! Figyeld a tévét.'}:{szoveg:forras.sorok?.().join(' ')||'',gombok:valaszok.map((v,x)=>({a:'fl-v'+x,f:(v.e?`${v.d} – ${v.e}`:v.d).replace(/\p{L}{14,}/gu,w=>{const h=w.startsWith('orosz')?8:9;return w.slice(0,h)+'\u00ad'+w.slice(h)})}))})};
      if(fazis==='felfed'){const v=valasz.get(j.k),talalt=v&&v.v===jo;return{v:'fl-felfed',azon,jo:!!talalt,cim:talalt?'Eltaláltad!':v?'Ez most nem jött be.':'Most nem válaszoltál.',mi:C.eztSzolt,dal:forras.megoldas(d),plusz:a.plusz,ossz:a.pont,szoveg:`${C.eztSzolt} ${forras.megoldas(d).d}. Most ${a.plusz} pontot szereztél, összesen ${a.pont} pontod van.`}}
      if(fazis==='vege'){const s=rang().find(s=>s.j.k===j.k);return var_(s?.hely===1&&s.pont?(rang().length>1?'Te nyertél! 🏆':'Szép volt! 🏆'):`${s?.hely??''}. lettél!`,C.osszegzes(a))}
      return var_(C.nev,'Figyeld a tévét!')};

    // --- menet
    const lep=(f,ms=0)=>{fazis=f;n++;teljes=maradt=ms;mp=Math.ceil(ms/1000);gyoker.dataset.f=f;oldalFest();api.mindenNezet()};
    function bevezeto(){fejlec(C.nev,C.alcim);szinpad.replaceChildren(enekes('0'));
      const lista=el('div',{className:'fl-fajtak'},...C.fajtak.map(([k,f])=>el('button',{className:k===fajta?'v':'',textContent:f,onclick:()=>fajtat(k)})));
      lap.replaceChildren(el('h2',{textContent:C.fajtaCim}),lista,...C.szabaly.map(s=>el('p',{className:'fl-szabaly',textContent:s})),el('button',{className:'fl-kezd',textContent:'Kezdjük!',onclick:kezd}));lep('bev')}
    function fajtat(k){if(fazis!=='bev'||!C.fajtak.some(f=>f[0]===k))return;fajta=k;try{localStorage.setItem(KF,k)}catch{}[...lap.querySelectorAll('.fl-fajtak button')].forEach((b,x)=>b.classList.toggle('v',C.fajtak[x][0]===k));api.mindenNezet()}
    function kezd(){if(fazis!=='bev')return;api.ismertetoVege();H.hang('kor');H.zeneAll();sor=forras.sorsol(fajta,C.kor);i=-1;bajos=0;kov()}
    function kov(){i++;if(i>=sor.length)return vege();d=sor[i];valasz=new Map();for(const a of allas.values())a.plusz=0;
      const l=forras.valaszok(d);valaszok=l.map(x=>forras.gomb(x,d));jo=l.indexOf(d);tulora=0;
      fejlec(`${i+1}. ${C.egy} a ${sor.length}-ből`,C.jon);szinpad.replaceChildren(enekes('e'+i));lap.replaceChildren(el('h2',{className:'fl-jon',textContent:C.jon}),mindenki());lep('tolt',C.toltes);tolt()}
    async function tolt(){const en=++probal,e=await forras.indul(d);if(!elo||en!==probal||fazis!=='tolt')return;
      if(e==='szol'){bajos=0;kesz=true;return}
      if(e==='koppints'){lep('koppints');lap.replaceChildren(el('h2',{className:'fl-jon',textContent:'Kattints ide a gépen, és szól a zene!'}),el('button',{className:'fl-kezd',textContent:'▶ Szóljon a zene',onclick(){lep('tolt',C.toltes);tolt()}}));return}
      if(++bajos>=3){forras.csend();lep('nincs');lap.replaceChildren(el('h2',{className:'fl-jon',textContent:'Nem érem el a zenéket'}),el('p',{className:'fl-szabaly',textContent:'Van internet ezen a gépen? Ha igen, próbáljuk újra!'}),el('button',{className:'fl-kezd',textContent:'Próbáljuk újra',onclick:ujra}));return}
      const p=forras.potlo(d,sor);if(p)sor[i]=p;else sor.splice(i,1);i--;kov()}
    const ujra=()=>{if(fazis!=='nincs')return;bajos=0;i--;kov()};
    function kerdez(){kesz=false;forras.elhangzott(d);fejlec(`${i+1}. ${C.egy} a ${sor.length}-ből`,C.biztat);
      gombok=valaszok.map(valaszGomb);oraE=el('i');lap.replaceChildren(...forras.lap(d),el('h2',{className:'fl-k',textContent:forras.kerdes(d)}),el('div',{className:'fl-valaszok db'+valaszok.length},...gombok),el('div',{className:'fl-ora'},oraE),mindenki());
      lep('kerdes',C.ido)}
    function felfed(){for(const j of tagok()){const a=sajat(j),v=valasz.get(j.k),talalt=v&&v.v===jo;a.plusz=talalt?C.pont(v.ido):0;a.pont+=a.plusz;if(talalt)a.jo++}
      const jok=tagok().filter(j=>valasz.get(j.k)?.v===jo),db=api.bent().length,m=forras.megoldas(d);forras.felfed();
      gombok.forEach((g,x)=>{g.classList.add(x===jo?'jo':'nem');const kik=[...valasz].filter(([,v])=>v.v===x).map(([k])=>api.jatekos(k)).filter(Boolean);if(kik.length)g.append(el('em',{},...kik.map(j=>api.arc(j))))});
      lap.querySelector('.fl-k').replaceWith(el('h2',{className:'fl-k fl-meg'},el('small',{textContent:C.eztSzolt}),el('strong',{textContent:m.d}),m.e?el('span',{textContent:m.e}):''));
      lap.querySelector('.fl-mind').replaceWith(el('p',{className:'fl-kik',textContent:!jok.length?'Ezt most senki sem találta el.':jok.length===db&&db>1?'Mindenki eltalálta!':`Eltalálta: ${nevsor(jok.map(j=>j.nev))}`}));
      H.hang(jok.length?'ajandek':'puff');lep('felfed',C.felfed);
      if(db>1&&jok.length===1&&api.nevesNarr(jok[0].nev,'mc-nev-egyedul',{fontos:true}))return;
      api.narr(!jok.length?'mc-senki':jok.length===db?'mc-mindenki':jok.length>db/2?'mc-sok-jo':'mc-keves-jo',{fontos:true,felirat:false,esely:.7})}
    function vege(){forras.csend();const l=rang(),elsok=l.filter(s=>s.hely===1&&s.pont>0),pont=s=>s.pont?PONT[s.hely-1]||1:1;for(const s of l)api.pontot(s.j,pont(s));
      fejlec('🏆 Vége!',elsok.length?`Győztes: ${nevsor(elsok.map(s=>s.j.nev))}`:'');lap.replaceChildren(el('h2',{className:'fl-jon',textContent:C.ezek}),el('ol',{className:'fl-voltak'},...sor.map(x=>{const m=forras.megoldas(x);return el('li',{textContent:m.e?`${m.e}: ${m.d}`:m.d})})));lep('vege');H.hang('cel');H.hang('taps');
      const nev=nevsor(elsok.map(s=>s.j.nev));if(elsok.length===1)api.nevhang('nyer',nev)||api.vegszo('gyozelem','gyoztes');else if(elsok.length)api.nevcsapat('altalanos',elsok.map(s=>s.j.nev))||api.vegszo('holtverseny','dontetlen');else api.vegszo('vege','vege');
      api.varj(3500,()=>elo).then(ok=>{if(ok)api.eredmeny({cim:elsok.length>1?`Holtverseny: ${nev}!`:elsok.length?`${nev} nyerte a ${C.nevT}!`:'Vége a játéknak!',sorok:l.map(s=>({j:s.j,szin:s.j.szin,nev:s.j.nev,hely:s.hely,ertek:C.osszegzes(s),pont:pont(s)})),megj:l.length>1?'A közös ponttáblára a helyezésért 10, 7, 5, 3, 2, a többieknek 1 pont kerül.':'',gombok:[{f:'Új játék',t:()=>api.ujra()},{f:'Menü',t:()=>api.menu()}]})})}
    const lejart=()=>{if(fazis==='tolt'){// a bemondó előbb befejezi a mondatát
        if(!kesz||H.beszel()&&(tulora<4000))return;kerdez()}
      else if(fazis==='kerdes')felfed();else if(fazis==='felfed')kov()};
    const tovabb=()=>{if(fazis==='bev')kezd();else if(fazis==='felfed')kov();else if(fazis==='nincs')ujra()};

    // a hang a szünetet és a némítást is követi; szünetben a játék többi része magától áll
    const figyelo=setInterval(()=>{const all=api.szunet||document.hidden;if(all!==allt){allt=all;if(fazis==='tolt'&&!kesz){if(all)probal++;else tolt()}}forras.figyel(all,fazis)},100);
    const jat={sik:true,nezet,get fazis(){return fazis},get jo(){return jo},get valaszok(){return valaszok},get sor(){return sor},get most(){return d},get allas(){return rang()},get forras(){return forras},get fajta(){return fajta},ugor(ms){maradt=Math.min(maradt,ms)},
      frissit(dt){if(fazis==='bev'){const v=api.bent().find(j=>api.vezetoE(j))?.k;if(v!==vezK){vezK=v;api.mindenNezet()}return}
        if(!['tolt','kerdes','felfed'].includes(fazis))return;maradt-=dt*1000;if(fazis==='tolt'&&maradt<0)tulora-=Math.max(maradt,-dt*1000);
        if(fazis==='kerdes'){oraE.style.transform=`scaleX(${Math.max(0,maradt/teljes)})`;if(forras.ido?.(teljes-maradt)){const sorok=forras.sorok();for(const j of api.bent())regiek.has(j.k)?api.nezet(j):api.uzen(j,{sorok})}const s=Math.ceil(maradt/1000);if(s!==mp){mp=s;for(const j of api.bent())api.uzen(j,{mc:Math.max(0,Math.round(maradt))})}
          const l=api.bent();if(l.length&&l.every(j=>valasz.has(j.k))&&maradt>500)maradt=500}
        if(maradt<=0)lejart()},
      uz(j,x){if(x.z!=='fl'+n)return;sajat(j);const regi=/^fl-([fv])(.)$/.exec(x.a);if(regi){regiek.add(j.k);x={...x,a:'fl-'+regi[1],v:regi[1]==='v'?+regi[2]:regi[2]}}if(x.a==='fl-f'&&api.vezetoE(j))fajtat(x.v);
        if(x.a==='fl-v'&&fazis==='kerdes'&&!valasz.has(j.k)&&Number.isInteger(x.v)&&x.v>=0&&x.v<valaszok.length){valasz.set(j.k,{v:x.v,ido:teljes-maradt});oldalFest();if(regi)api.nezet(j)}},
      csatlakozott(j){sajat(j);oldalFest();api.nezet(j)},visszatert(j){sajat(j);oldalFest();api.nezet(j)},megszakadt(){oldalFest()},kilepett(j){allas.delete(j.k);valasz.delete(j.k);oldalFest()},
      vezeto:()=>fazis==='bev'?[{f:'Kezdjük!',t:kezd}]:fazis==='felfed'?[{f:i+1>=sor.length?'Lássuk az eredményt!':`Következő ${C.egy}`,t:tovabb}]:fazis==='nincs'?[{f:'Próbáljuk újra',t:ujra},{f:'Vissza a menübe',biztos:true,t:api.menu}]:null,
      tovabb,vege(){elo=false;clearInterval(figyelo);forras.csend()}};
    H.zene('csendes');bevezeto();vezK=api.bent().find(j=>api.vezetoE(j))?.k;api.ismerteto(C.azon,null,{lapon:true});return jat}});
