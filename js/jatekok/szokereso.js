// „Karácsonyi Szókereső”: kilenc mézeskalács betűből mindenki a telefonján rak ki szavakat. Egy szó annyi pont, ahány betűs, és ennyit halad a kisautó.
// Az idő után a szavak egyenként sorra kerülnek, és a család dönt róluk; az elutasított szónál az autó visszatolat.
// A fordulók között szünet van: csak gombnyomásra megy tovább (tévé, játékvezető telefonja, vagy mindenki „Kész vagyok!”).
import {Szokereso,palyaHossz,FORDULOK,IDO,JATEKOS,SZAVAZIDO} from './szokereso-logika.js';import {KILENCESEK} from './szokereso-betuk.js';import {suti,racs} from './szokereso-suti.js';import {Palya} from './szokereso-szin.js';
const css=document.createElement('link');css.rel='stylesheet';css.href='szokereso.css';document.head.append(css);
const KULCS='szokereso-volt',PONT=[10,7,5,3,2,1,1,1],VARUNK=20,TURELEM=.8;// másodpercek; TURELEM: az idő lejárta után ennyi ideig még elfogadjuk, ami úton volt
let palya=null,jatekSzam=0;const hanyszor=new Map();// név → hányszor játszott már ma este
const nevsor=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' és '+l.at(-1);
// „az 1”, „az 5”, „az 50”, egyébként „a”
const nevelo=n=>n===1||n===5||(n>=50&&n<60)||(n>=1000&&n<2000)?'az':'a';
export default{azon:'szokereso',nev:'Karácsonyi Szókereső',leiras:'Kilenc mézeskalács betűből ki gyűjt több pontot?',min:2,letszam:n=>n>JATEKOS?`${JATEKOS} játékos, a többiek is szavaznak`:`Mind a ${n} játékos egyszerre`,
  elokeszit(){palya??=new Palya();return palya},
  indit(api,opc={}){const{el,T}=api,P=palya??=new Palya(),ido=opc.ido||IDO,V=new T.Vector3();P.ujra();document.body.classList.add('szokereso');
    let elo=true,f='cel',al='',t=0,mp=-1,igaz=0,i=-1,szavazok=[],L=null,jatekosok=[],elment=new Map(),kik=new Map(),keszek=new Set(),keszT=0;const az='sz'+(++jatekSzam)+'-',ell=()=>elo;
    let volt=[];try{volt=JSON.parse(localStorage.getItem(KULCS))||[]}catch{}
    // A felvett bemondás szól; ha nincs meg, a gép saját hangja (szov nélkül csend)
    const beszel=(n,szov)=>szov?api.mondd(szov,n):api.felvetel(n,{fontos:true});
    // bemondás: épp szól-e valami; vagy egy névre szóló, vagy általános mondat
    const szol=()=>!!(api.H.beszel()||api.H.nevSzol()),veletlen=l=>l[Math.random()*l.length|0];
    const jat=k=>L?L.jatszik(k):jatekosok.some(j=>j.k===k),neve=k=>kik.get(k)?.nev||'',PX=Math.min(300,innerWidth*.137);
    const lapka=(b,x,y,m)=>{const e=el('div',{className:'sk-lapka',stilus:`left:${x*m}em;top:${y*m}em;width:${m}em`},suti(b,PX));return e};

    // --- a tévé kijelzése
    const fordulo=el('div',{className:'sk-fordulo'}),ora=el('div',{className:'sk-ora'},el('b'),el('small',{textContent:'mp'})),racsE=el('div',{className:'sk-racs'}),szav=el('div',{className:'sk-szav'}),lapok=el('div',{className:'sk-lap'});api.ui.append(fordulo,ora,racsE,szav,lapok);
    const mutat=(...l)=>[fordulo,ora,racsE,szav,lapok].forEach(e=>e.hidden=!l.includes(e));
    const fejlec=()=>fordulo.replaceChildren(el('b',{textContent:`${L.f}. forduló`}),el('small',{textContent:`a ${FORDULOK}-ból`}),el('p',{textContent:f==='szavaz'?'A családé a döntés. Többség dönt, döntetlennél marad a pont.':'Annyi pont, ahány betűs a szó. Legalább 3 betű, egy betű többször is jöhet.'}));
    const orat=()=>{const s=Math.max(0,Math.ceil(t));if(s===mp)return;mp=s;ora.firstChild.textContent=s;ora.style.setProperty('--r',(t/ido*360).toFixed(0)+'deg');ora.classList.toggle('fogy',s<=10);if(f==='megy'&&s<=10&&s>0)api.H.hang('csipp')};
    const kirak=ures=>{const M=13.2,r=racs([5,4]);racsE.style.width=r.w*M+'em';racsE.style.height=r.h*M+'em';racsE.replaceChildren(...L.betuk.map((b,n)=>{const e=lapka(ures?' ':b,r.l[n].x,r.l[n].y,M);e.style.animationDelay=n*70+'ms';e.classList.add(ures?'jon':'fordul');return e}))};
    const arcok=l=>el('div',{className:'arcok'+(l.length>6?' sok':'')},...l.map(j=>el('div',{className:'arc'+(keszek.has(j.k)?' kesz':''),stilus:`--sz:${j.szin}`},api.arc(j),j.nev)));
    function celLap(){const n=api.bent().filter(j=>!jat(j.k));mutat(lapok);lapok.className='sk-lap cel';lapok.replaceChildren(el('div',{className:'sk-cimsor'},...[...'SZÓKERESŐ'].map(b=>suti(b,PX*.6))),el('h2',{textContent:'Rakjatok ki minél több szót a kilenc betűből!'}),el('p',{textContent:'Egy betűt egy szóban többször is használhattok. Minden szó annyi pont, ahány betűs (a 3 betűs 3, a 4 betűs 4), és ennyit halad az autód. A végén együtt döntitek el, melyik szó ér pontot.'}),arcok(jatekosok),n.length?el('p',{className:'nezok',textContent:`Most szurkol és szavaz: ${nevsor(n.map(j=>j.nev))}`}):'',el('div',{className:'sk-gombok'},el('button',{className:'fo',textContent:'Kezdjük!',onclick:kezd}),n.length?el('button',{textContent:'Mások játsszanak',onclick(){valogat(jatekosok.map(j=>j.k));celLap();api.mindenNezet()}}):''),el('small',{textContent:'A játékosok a telefonjukon nyomják meg: „Kész vagyok!”'}))}
    function valogat(ne=[]){const l=api.keveres(api.bent()).sort((a,b)=>ne.includes(a.k)-ne.includes(b.k)||(hanyszor.get(a.nev)||0)-(hanyszor.get(b.nev)||0));jatekosok=l.slice(0,JATEKOS);autokBe()}
    function autokBe(){document.body.classList.toggle('sk-sokan',jatekosok.length>4);document.body.classList.toggle('sk-nyolcan',jatekosok.length>6);P.ujra();P.kiosztas(Math.max(2,jatekosok.length));kik.clear();keszek=new Set([...keszek].filter(jat));jatekosok.forEach((j,n)=>{kik.set(j.k,j);P.autoBe(j.k,j.faj,j.szin,n)})}

    // --- menet
    function kezd(){if(f!=='cel'||jatekosok.length<2)return;f='indul';api.ismertetoVege();for(const j of jatekosok)hanyszor.set(j.nev,(hanyszor.get(j.nev)||0)+1);L=new Szokereso(jatekosok.map(j=>j.k));ujFordulo()}
    async function ujFordulo(){keszek.clear();let l=KILENCESEK.filter(b=>!volt.includes(b));if(l.length<FORDULOK){volt=volt.slice(-FORDULOK);l=KILENCESEK.filter(b=>!volt.includes(b))}const egesz=l[Math.random()*l.length|0];volt.push(egesz);try{localStorage.setItem(KULCS,JSON.stringify(volt))}catch{}
      L.ujFordulo(egesz,api.keveres);f='szamol';t=ido;mp=-1;i=-1;fejlec();orat();mutat(fordulo,ora,racsE);kirak(true);api.mindenNezet();api.H.zeneAll?.();if(!(L.f>1&&Math.random()<.5&&api.nevesNarr(neve(veletlen([...L.j.keys()])),'sz-nev-rajt',{fontos:true})))api.narr(L.f===1?'sz-rajt':L.f<FORDULOK?'sz-fordulo':'sz-utolso',{alap:L.f===1?'elso-fordulo':L.f<FORDULOK?'kovetkezo-fordulo':'utolso-fordulo',fontos:true,felirat:false});for(const b of new Set(L.betuk))suti(b,PX);
      for(let q=0;q<20||q<70&&szol();q++)if(!await api.varj(100,ell))return;await api.szamol(ell);if(!elo)return;kirak(false);f='megy';t=ido;igaz=2;orat();api.mindenNezet();api.H.zene('csengo')}
    // játék közbeni beszólások: akinek még nincs szava, azt biztatja; félidőben valakit megszólít; tíz másodpercnél sürget
    function kozben(a,b){const at=x=>a>x&&b<=x,l=[...L.j.keys()].filter(api.jatekos),ures=l.filter(k=>!L.j.get(k).szavak.length);if(!l.length)return;
      if(at(ido*.72)&&ures.length)api.nevesNarr(neve(veletlen(ures)),'sz-nev-ures');
      else if(at(ido*.45)){if(!(Math.random()<.75&&api.nevesNarr(neve(veletlen(ures.length?ures:l)),ures.length?'sz-nev-ures':'sz-nev-kozben')))api.narr('sz-felido',{felirat:false})}
      else if([.86,.62,.33,.2].some(q=>at(ido*q))){if(!(Math.random()<.4&&api.nevesNarr(neve(veletlen(l)),'sz-nev-kozben')))api.narr('sz-kozben',{felirat:false})}
      else if(at(10))api.narr('sz-tiz',{alap:'tiz-mp',fontos:true,felirat:false})}
    function lejart(){f='lejart';t=2.4;orat();for(const k of L.j.keys())api.uzen(api.jatekos(k),{ido:0});api.H.zeneAll?.();api.H.hang('rajt');api.narr('sz-lejart',{alap:'lejart',fontos:true,felirat:false});api.bemond('Lejárt az idő!',2200)}
    function szavazas(){L.szavazasra();f='szavaz';al='eleje';t=L.sor.length?3.8:2.3;i=-1;fejlec();mutat(fordulo,szav);const n=L.sor.length;szav.replaceChildren(el('h2',{textContent:n?'Jön a szavazás!':'Most nem született szó.'}),el('p',{textContent:n?`${n} szó vár döntésre. Szavazz a telefonodon!`:'Majd a következő fordulóban!'}));api.narr(n?'sz-szavaz':'sz-senki',{alap:n?'jon-a-szavazas':undefined,fontos:true,felirat:false});api.H.zene('csendes');api.mindenNezet()}
    let sav,allas,pecset;
    function kovSzo(){if(++i>=L.sor.length)return forduloVege();const s=L.sor[i],n=s.szo.length,r=racs([n]),M=Math.min(12.4,55/r.w);al='kerdes';szavazok=api.bent().filter(j=>!s.kik.has(j.k));t=szavazok.length?SZAVAZIDO:1.3;
      const sor=el('div',{className:'sk-szo',stilus:`width:${r.w*M}em;height:${M}em`},...[...s.szo].map((b,q)=>lapka(b,r.l[q].x,0,M)));sav=el('i');allas=el('span');pecset=el('div',{className:'sk-pecset',hidden:true});
      szav.replaceChildren(el('div',{className:'sk-hanyadik'},el('span',{textContent:`${i+1}. szó ${nevelo(L.sor.length)} ${L.sor.length} közül`}),allas),sor,el('p',{className:'sk-kie'},...[...s.kik].map(k=>el('span',{stilus:`--sz:${kik.get(k).szin}`},api.arc(kik.get(k)),neve(k)))),el('div',{className:'sk-sav'},sav),pecset);allasIr();api.H.hang('szavazat');api.mindenNezet()}
    const allasIr=()=>{const s=L.sor[i],n=szavazok.filter(j=>j.el&&api.jatekos(j.k));allas.textContent=szavazok.length?`${n.filter(j=>s.szavazat.has(j.k)).length} / ${n.length} szavazott`:'Mindenki beírta'};
    const megvan=()=>{if(f!=='szavaz'||al!=='kerdes'||!szavazok.length)return;allasIr();const n=szavazok.filter(j=>j.el&&api.jatekos(j.k)),s=L.sor[i];if(n.every(j=>s.szavazat.has(j.k)))t=Math.min(t,n.length?.12:1)};
    function dontes(){const o=L.dont(i),p=o.szo.length;al='dontve';t=o.jo?1.35:2.4;const sz=o.igen+o.nem;pecset.className='sk-pecset '+(o.jo?'jo':'nem');pecset.replaceChildren(el('b',{textContent:o.jo?'Elfogadva!':'Elutasítva'}),el('small',{textContent:`${o.jo?'+'+p:0} pont`+(sz?` · ${o.igen} igen, ${o.nem} nem`:'')}));pecset.hidden=false;sav.style.transform='scaleX(0)';
      const egy=o.kik.size===1?neve([...o.kik][0]):'',nevvel=egy&&Math.random()<.55&&api.nevesNarr(egy,o.jo?'sz-nev-jo':'sz-nev-nem',{fontos:true});
      if(!nevvel)api.narr(o.jo?'sz-jo':'sz-nem',{alap:o.jo?'elfogadva':'elutasitva',fontos:true,felirat:false});
      if(o.jo)api.H.hang('ajandek');else{tolatHang();for(const k of o.kik){P.tolat(k,L.pont(k));lebeg(k,'−'+p)}}
      for(const j of api.bent())api.uzen(j,{jo:o.jo,igen:o.igen,nem:o.nem,enyem:o.kik.has(j.k),pontom:jat(j.k)?L.pont(j.k):null})}
    async function tolatHang(){for(let n=0;n<3;n++){if(!elo)return;api.H.hang('csipp');if(!await api.varj(380,ell))return}}
    const sorok=l=>l.map(s=>el('div',{className:'sk-all',stilus:`--sz:${kik.get(s.k).szin}`},el('span',{textContent:s.hely+'.'}),api.arc(kik.get(s.k)),el('span',{textContent:neve(s.k)}),el('small',{textContent:`ebben a fordulóban: ${s.kor[L.f-1]} pont`}),el('b',{textContent:s.pont+' pont'})));
    function forduloVege(){if(L.f>=FORDULOK)return vege();f='kozte';t=0;keszek.clear();mutat(lapok);lapok.className='sk-lap';kozteBeszol();kozteLap();api.H.hang('kor');api.mindenNezet()}
    async function kozteBeszol(){const fo=L.f;for(let q=0;q<80&&szol();q++)if(!await api.varj(100,ell))return;if(f!=='kozte'||L.f!==fo)return;
      const er=L.eredmeny(),elol=er[0],hatul=er.at(-1),ki=Math.random()<.5?[elol,'sz-nev-vezet']:[hatul,'sz-nev-hatul'];
      if(!(elol.pont>hatul.pont&&Math.random()<.7&&api.nevesNarr(neve(ki[0].k),ki[1],{fontos:true})))api.narr('sz-kozte',{fontos:true,felirat:false})}
    const kozteLap=()=>lapok.replaceChildren(el('h2',{className:'sk-szunet',textContent:'Szünet'}),el('p',{textContent:`Így állunk ${nevelo(L.f)} ${L.f}. forduló után`}),el('div',{className:'sk-allas'},...sorok(L.eredmeny())),el('div',{className:'sk-gombok'},el('button',{className:'fo',textContent:L.f+1===FORDULOK?'Jöhet az utolsó forduló!':'Jöhet a következő forduló!',onclick:tovabb})),el('small',{textContent:'Addig vár, amíg meg nem nyomjátok ezt a gombot, vagy mindenki a telefonján a „Kész vagyok!” gombot.'}));
    function vege(){f='vege';mutat();const er=L.eredmeny(),gy=er.filter(s=>s.hely===1&&s.pont>0);P.unnep=new Set(gy.map(s=>s.k));for(let n=0;n<4;n++)P.konfetti(-21+n*14,34);api.H.zeneAll?.();api.H.hang('cel');api.H.hang('taps');
      const n=nevsor(gy.map(s=>neve(s.k)));if(gy.length===1)(Math.random()<.5&&api.nevesNarr(n,'sz-nev-gyoz',{fontos:true,gyoz:true}))||api.nevhang('nyer',n)||api.vegszo('gyozelem','gyoztes');else if(gy.length)api.nevcsapat('altalanos',gy.map(s=>neve(s.k)))||api.vegszo('holtverseny','dontetlen');else api.vegszo('sz-vege','vege');api.eredmeny({cim:gy.length?(gy.length>1?`Holtverseny: ${n}!`:`${n} nyerte a Szókeresőt!`):'Vége a játéknak!',sorok:er.map(s=>({nev:neve(s.k),j:kik.get(s.k),faj:kik.get(s.k).faj,szin:kik.get(s.k).szin,hely:s.hely,ertek:s.kor.map((x,q)=>`${q+1}. forduló: ${x}`).join('  ·  '),pont:s.pont||1})),megj:`A közös ponttáblára a helyezésért ${er.length>6?'10, 7, 5, 3, 2, a többieknek 1':PONT.slice(0,er.length).join(', ')} pont kerül.`,gombok:[{f:'Új játék',t:()=>api.ujra()},{f:'Menü',t:()=>api.menu()}]});
      document.querySelectorAll('#eredmeny .sor b').forEach((e,q)=>e.textContent=er[q].pont+' pont');for(const s of er){const j=api.jatekos(s.k);if(j&&s.pont)api.pontot(j,PONT[s.hely-1])}setTimeout(()=>elo&&f==='vege'&&api.H.zene('kivanunk'),2600);api.mindenNezet()}
    function tovabb(){if(f==='cel')kezd();else if(f==='kozte'){f='indul';ujFordulo()}}
    // +1 és −1 az autó fölött
    function lebeg(k,s){if(!P.fej(k,V))return;V.project(P.cam);const e=el('div',{className:'sk-lebeg'+(s[0]==='+'?'':' nem'),textContent:s,stilus:`left:${(V.x+1)*50}%;top:${(1-V.y)*50}%`});api.ui.append(e);setTimeout(()=>e.remove(),1300)}
    function hossz(){P.pal=palyaHossz(Math.max(0,...[...L.j.keys()].map(k=>L.pont(k))),P.pal)}
    // a szünetben ne várjunk arra, akinek közben elaludt vagy kilépett a telefonja
    const kozteMehet=()=>{if(f!=='kozte'||!keszek.size)return;const n=[...L.j.keys()].map(api.jatekos).filter(x=>x?.el);if(n.length&&n.every(x=>keszek.has(x.k)))tovabb()};
    const keszGomb=j=>{keszek.add(j.k);api.H.hang('gomb');if(f==='cel')celLap();const n=(f==='cel'?jatekosok:[...L.j.keys()].map(api.jatekos)).filter(x=>x?.el&&api.jatekos(x.k));if(n.every(x=>keszek.has(x.k)))tovabb();else{if(f==='cel'&&keszek.size===1)t=VARUNK;api.nezet(j)}};
    const kapott=new Map();// k → a már feldolgozott beküldések (sorszám → válasz): az újraküldött szó nem számít kétszer

    if(opc.kik){jatekosok=opc.kik.map(api.jatekos).filter(Boolean);autokBe()}else valogat();celLap();t=0;api.H.zene('csendes');api.ismerteto('szokereso',null,{lapon:true});
    const nezet=j=>{const pontom=L&&jat(j.k)?L.pont(j.k):null,p=jat(j.k),kesz=keszek.has(j.k),varj={v:'var',cim:'Rendben!',szoveg:'Várjuk a többieket. Nézd a tévét!'};
      if(f==='cel'||f==='indul'&&!L)return!p?{v:'var',cim:'Most szurkolsz és szavazol!',szoveg:`${nevsor(jatekosok.map(x=>x.nev))} játszik. A szavakról te is döntesz a telefonodon.`}:kesz?varj:{v:'var',cim:'Rakj ki minél több szót!',szoveg:'Koppints a betűkre, akár ugyanarra többször is, és küldd be a szót. Annyi pont, ahány betűs!',gombok:[{a:'kesz',f:'Kész vagyok!'}]};
      if(f==='kozte')return!p?{v:'var',cim:'Szünet',szoveg:'Mindjárt folytatjuk. Nézd a tévét!'}:kesz?{...varj,cim:'Szünet'}:{v:'var',cim:`Szünet · ${L.pont(j.k)} pontod van`,szoveg:`Ebben a fordulóban ${L.db(j.k)} szavadat fogadták el, ${L.j.get(j.k).kor[L.f-1]} pontért.`,gombok:[{a:'kesz',f:'Kész vagyok!'}]};
      if(f==='szavaz'){if(al==='eleje')return{v:'var',cim:'Jön a szavazás!',szoveg:'A szavak egyesével jönnek. Te is döntesz, a saját szavaidról a többiek.'};const s=L.sor[i];return{v:'szoszavaz',pontom,azon:az+L.f+'-'+i,szo:s.szo,enyem:s.kik.has(j.k),kik:nevsor([...s.kik].filter(k=>k!==j.k).map(neve)),valasz:s.szavazat.has(j.k)?s.szavazat.get(j.k):null,db:L.sor.length,i,dontes:s.kesz?{jo:s.jo,igen:s.igen,nem:s.nem,enyem:s.kik.has(j.k)}:null}}
      if(f==='vege'){const e=L.eredmeny().find(s=>s.k===j.k);return{v:'var',cim:e?e.hely===1&&e.pont?'Te nyertél!':`${e.hely}. lettél!`:'Vége a játéknak!',szoveg:e?`${e.pont} pontot gyűjtöttél a három fordulóban.`:'Köszönjük a szavazást!'}}
      if(!p)return{v:'var',cim:'Szurkolj!',szoveg:'Most a játékosok rakják ki a szavakat. Ha lejár az idő, te is szavazol.'};
      if(f==='megy'||f==='lejart')return{v:'szorako',pontom,azon:az+L.f,betuk:L.betuk,szavak:L.j.get(j.k).szavak,maradt:f==='megy'?t*1000:0,f:L.f};
      return{v:'var',cim:`${L.f}. forduló`,szoveg:'Figyelj, mindjárt megkapod a betűket!'}};
    return{sc:P.sc,cam:P.cam,nezet,tovabb,get fazis(){return f==='megy'||f==='szavaz'?'megy':f},get allapot(){return f},get resz(){return al},get logika(){return L},get maradt(){return t},set maradt(x){t=x},get jatekosok(){return jatekosok.map(j=>j.k)},palya:P,
      frissit(dt){P.frissit(dt);kik.forEach((j,k)=>{const h=P.fej(k,V);if(h)api.cimke(k,j.nev,j.szin,h,P.cam,{nagy:true,ki:!(api.jatekos(k)?.el),plusz:L?String(L.pont(k)):'',j})});
        if(f==='cel'){if(keszek.size&&t>0&&(t-=dt)<=0)kezd()}
        else if(f==='megy'){const elotte=t;t-=dt;orat();kozben(elotte,t);if((igaz-=dt)<0){igaz=2;for(const k of L.j.keys())api.uzen(api.jatekos(k),{ido:Math.max(0,t*1000)})}if(t<=0)lejart()}
        else if(f==='lejart'){if((t-=dt)<=0&&(t<-3||!szol()))szavazas()}
        else if(f==='szavaz'){t-=dt;if(al==='kerdes')sav.style.transform=`scaleX(${szavazok.length?Math.max(0,t/SZAVAZIDO).toFixed(3):0})`;if(t<=0){if(al==='kerdes')dontes();else if(t<-3||!szol())kovSzo()}}},
      uz(j,d){
        if(d.a==='kesz'){if((f==='cel'||f==='kozte')&&jat(j.k)&&!keszek.has(j.k))keszGomb(j);return}
        if(d.a==='szo'){if(!L?.jatszik(j.k)||d.z!==az+L.f)return;let m=kapott.get(j.k);if(!m||m.z!==d.z)kapott.set(j.k,m={z:d.z,l:new Map()});const n=+d.n||0;let er=m.l.get(n);
          if(!er){if(f==='megy'||f==='lejart'&&t>2.4-TURELEM){const volt=L.pont(j.k);er=L.bekuld(j.k,d.s);m.l.set(n,er);if(er==='uj'){hossz();P.halad(j.k,L.pont(j.k));lebeg(j.k,'+'+(L.pont(j.k)-volt));api.H.hang('eves');if(String(d.s).length>=6&&!szol()&&Math.random()<.7&&!(Math.random()<.6&&api.nevesNarr(j.nev,'sz-nev-hosszu')))api.narr('sz-hosszu',{felirat:false})}}else er='keso'}api.uzen(j,{n,er,pontom:L.pont(j.k)});return}
        if(d.a==='szav'&&f==='szavaz'&&al==='kerdes'&&d.z===az+L.f+'-'+i&&L.szavaz(i,j.k,d.v===1)){if(!szavazok.includes(j))szavazok.push(j);megvan()}},
      csatlakozott(j){const n=j.nev.toLocaleLowerCase('hu');if(f==='cel'){if(jatekosok.length<JATEKOS){jatekosok.push(j);autokBe();api.mindenNezet()}celLap();return}
        const r=elment.get(n);if(r&&L?.atvesz(r,j.k)){elment.delete(n);kik=new Map([...kik].map(([k,x])=>k===r?[j.k,j]:[k,x]));if(kapott.has(r)){kapott.set(j.k,kapott.get(r));kapott.delete(r)}const a=P.atnevez(r,j.k);P.autoBe(j.k,j.faj,j.szin,a.i,L.pont(j.k));if(f==='kozte')kozteLap()}},
      visszatert(j){if(f==='cel'){if(jatekosok.length<JATEKOS&&!jat(j.k)){jatekosok.push(j);autokBe();api.mindenNezet()}celLap()}},
      megszakadt(j){megvan();kozteMehet()},
      kilepett(j){if(f==='cel'){jatekosok=jatekosok.filter(x=>x!==j);const jon=api.keveres(api.bent()).find(x=>!jat(x.k));if(jon&&jatekosok.length<JATEKOS)jatekosok.push(jon);if(api.bent().length<2){api.menu();api.bemond('Min. 2 játékos.');return}autokBe();celLap();api.mindenNezet();return}if(jat(j.k))elment.set(j.nev.toLocaleLowerCase('hu'),j.k);megvan();kozteMehet()},
      vege(){elo=false;document.body.classList.remove('szokereso','sk-sokan','sk-nyolcan')}}}
};
