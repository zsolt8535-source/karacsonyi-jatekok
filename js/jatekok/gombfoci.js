// „Karácsonyi gombfoci”: két csapat a nagy asztalon, mindenki a saját (képes) gombját pöccinti a telefonján húzással.
// 2 / 4 / 6 meccs, meccsenként más pálya és új csapatok; a pontokat a sorozat-modul gyűjti.
import {Foci,IDO,W,H,TOLT} from './gombfoci-logika.js';import {ujSorozat,hosszGombok,korVege} from '../sorozat.js';import {Szin,CSAPAT} from './gombfoci-szin.js';import {arckep,FAJNEVEK} from '../allatok.js';import * as T from '../../vendor/three.module.js';
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../gombfoci.css',import.meta.url);document.head.append(stilus);
const V=new T.Vector3(),GEPNEV=['Döme','Manci','Bubu','Pötyi','Zizi','Maszat'],GEPFAJ=['jegesmedve','egér','koala','tigris','nyuszi','medve','bagoly','pingvin'];
const KORPERC=4.5;let szin;
const szoltMar=new Map();let utoljara=0;// a mesélő ne ismételje magát fél óra alatt
const KOROK=[{kod:'posz',nev:'Nyitómeccs',leiras:'Zöld posztó, kapusok, semmi trükk. Aki gólt lő, azé a dicsőség!',hud:'Húzd hátra és engedd el!'},
  {kod:'jeg',nev:'Befagyott asztal',leiras:'Jég került a posztóra: a gombok sokáig csúsznak!',hud:'Csúszik! Finoman pöccints'},
  {kod:'hoember',nev:'Hóember-védelem',leiras:'Négy hóember állt a pályára. Róluk pattan a labda!',hud:'A hóemberről pattan a labda'},
  {kod:'ketto',nev:'Két labda',leiras:'Egyszerre két labda van játékban. Figyeljetek mindkettőre!',hud:'Két labda, két esély'},
  {kod:'vandor',nev:'Vándorló kapuk',leiras:'A kapuk fel-le sétálnak. Célozz oda, ahol lesznek!',hud:'A kapuk mozognak!'},
  {kod:'arany',nev:'Aranygomb-döntő',leiras:'Az utolsó percben arany a labda: minden gól duplán ér!',hud:'Az utolsó perc duplán ér'}];
const gomb=(x,y,c,r=17)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#14204a" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r*.55}" fill="#fff" stroke="#14204a" stroke-width="2"/>`,labda=(x,y)=>`<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#f0a030" stroke-width="4"/>`;
const RAJZ=[[gomb(92,46,'#e8384f')+'<path d="M74 46H40" stroke="#14204a" stroke-width="5" stroke-dasharray="6 5"/><circle cx="30" cy="46" r="12" fill="#ffc83d" stroke="#14204a" stroke-width="3"/><path d="M112 46h22M128 38l10 8-10 8" fill="none" stroke="#14204a" stroke-width="5"/>','Húzd hátra, engedd el: kilő a gombod'],
  [gomb(50,46,'#2f7fff',26)+'<path d="M100 20l22 22-9 1 6 14-8 3-6-14-6 6Z" fill="#fff" stroke="#14204a" stroke-width="3"/>','A tiéd az, amelyiken a képed van'],
  [gomb(24,46,'#e8384f')+labda(58,46)+'<path d="M76 46h34M102 36l12 10-12 10" fill="none" stroke="#14204a" stroke-width="5"/><path d="M122 18h26v56h-26" fill="none" stroke="#14204a" stroke-width="5"/>','Pirosak jobbra, kékek balra támadnak'],
  [gomb(52,46,'#e8384f')+'<circle cx="52" cy="46" r="26" fill="none" stroke="#ffc83d" stroke-width="6" stroke-dasharray="110 60"/>'+gomb(116,46,'#e8384f')+'<circle cx="116" cy="46" r="26" fill="none" stroke="#2fbf5f" stroke-width="6"/>','Lövés után kicsit tölt: utána mehet újra']];

export default{azon:'gombfoci',nev:'Karácsonyi gombfoci',leiras:'Igazi asztali gombfoci két csapatban: oldalanként két saját képes gomb és egy kapus, egyszerre pöccintve. 2, 4 vagy 6 meccs, mindegyik más pályán.',min:1,letszam:n=>n<4?'Gépi játékosokkal kiegészítve':n===4?'Két csapatban 2–2':'2–2 a pályán, meccsenként cserével',
  elokeszit:()=>szin??=new Szin(),
  indit(api,opc={}){const ujSzin=!szin,S=szin??=new Szin(),el=api.el,H_=api.H;S.urit();S.oldalt=!opc.azonnal;S.kamera();document.body.classList.add('gfoci');
    let fazis='tipp',elo=true,b,arany=0,hatra=45,kuldT=0,nagyT=0,kozT=30,hangT=0,koppT=0,sor=opc.sor||null,hajra=false,felido=false,utGol=-99,lassuT=3,lassuUt=-40;const utLo=new Map();const adat=new Map(),utAll=new Map(),jelT=new Map(),J=id=>api.jatekos(id),nev=id=>adat.get(id)?.nev||'Valaki';
    const hatr=el('i'),ido=el('div',{className:'gfido'},hatr),korsz=el('span',{className:'gfkor'}),allas=el('span',{className:'gfallas'}),mpk=el('span',{className:'gfmp'}),hud=el('div',{className:'gfhud',hidden:true},korsz,allas,ido,mpk),tipp=el('div',{className:'gftipp',hidden:true}),kartya=el('div',{className:'korkartya'}),nagy=el('div',{className:'gfnagy'});
    const szol=(cs,o={},mp=60)=>{const t=performance.now();if(t-(szoltMar.get(cs)??-1e9)<mp*1000||t-utoljara<4000&&!o.fontos)return false;if(!api.narr(cs,o))return false;szoltMar.set(cs,t);utoljara=t;return true};
    const kiir=(s,ms=2400,osztaly='')=>{nagy.textContent=s;nagy.className='gfnagy v '+osztaly;nagyT=ms/1000};
    const felvesz=(id,o)=>adat.set(id,{id,nev:o.nev,faj:o.faj,szin:o.szin});
    // olyan állat, amilyen embernek nincs (különben úgy látszik, mintha az én figurám lőne magától)
    const gepFaj=()=>{const hasz=new Set([...adat.values()].map(a=>a.faj));return[...GEPFAJ,...FAJNEVEK].find(f=>!hasz.has(f))||'hóember'};
    const gepUj=()=>{const hasz=new Set([...adat.values()].map(a=>a.nev)),i=GEPNEV.findIndex(n=>!hasz.has(n)),k=i<0?adat.size:i,id='#'+k;felvesz(id,{nev:GEPNEV[k]||'Gép '+k,faj:gepFaj(),szin:'#cccccc'});return id};
    // csapatok: a pályán oldalanként 2 gomb (és a kapus). Négynél több játékosnál meccsenként cserélnek: aki kevesebbet játszott, az jön
    function csapatok(gyak){const js=api.bent().slice(0,api.HELY);for(let i=js.length-1;i>0;i--){const k=Math.random()*(i+1)|0;[js[i],js[k]]=[js[k],js[i]]}adat.clear();const volt=sor?(sor.jatszott??=new Map()):new Map(),n=2,l=[],db=[0,0];js.sort((a,b)=>!a.el-!b.el||(volt.get(a.k)||0)-(volt.get(b.k)||0));js.length=Math.min(js.length,2*n);if(!gyak)for(const j of js)volt.set(j.k,(volt.get(j.k)||0)+1);
      js.forEach((j,i)=>{felvesz(j.k,j);l.push({id:j.k,gep:!j.el,cs:i%2});db[i%2]++});for(const cs of[0,1])while(db[cs]<n){l.push({id:gepUj(),gep:true,cs});db[cs]++}return l}
    const figurak=()=>S.gombok(b.k.map(p=>{const a=adat.get(p.id),j=J(p.id);return{id:p.id,cs:p.cs,gep:p.gep&&!j,kep:(j&&api.fotoURL(j))||arckep(a.faj,a.szin)}}));
    const uj=(gyak,palya)=>{b=new Foci(csapatok(gyak),{gyak,palya});figurak();utAll.clear();utLo.clear()};
    const mp=el('b',{textContent:hatra}),gyak=el('div',{className:'gfgyak'},el('strong',{textContent:'GYAKORLÁS'}),el('span',{},'Az első meccs ',mp,' másodperc múlva magától indul'));
    function lap(){document.body.classList.add('gftipp_');api.ui.replaceChildren(el('div',{className:'gflap'},el('h2',{textContent:'Karácsonyi gombfoci'}),el('div',{className:'gfkartyak'},...RAJZ.map(([r,s])=>{const d=el('div');d.innerHTML=`<svg viewBox="0 0 160 92" aria-hidden="true">${r}</svg>`;d.append(el('span',{textContent:s}));return d})),el('div',{className:'hosszgombok'},...hosszGombok(KORPERC,kezd).map((g,i)=>el('button',{className:i?'':'fo',textContent:g.f,onclick:g.t})))),gyak);api.ismerteto('gombfoci',undefined,{lapon:true})}
    async function kezd(n=2){if(fazis!=='tipp')return;if(!api.bent().length){api.bemond('Előbb lépjen be valaki a telefonjával!');return}fazis='rajt';api.ismertetoVege();document.body.classList.remove('gftipp_');S.oldalt=false;S.kamera();sor??=ujSorozat(n);const kor=KOROK[sor.i];uj(false,kor.kod);korsz.textContent=`${sor.i+1}/${sor.n}`;tipp.textContent=kor.hud;api.ui.replaceChildren(hud,tipp,nagy,kartya);H_.zeneAll();
      const nevsor=cs=>b.k.filter(p=>p.cs===cs).map(p=>nev(p.id)).join(', ');
      kartya.replaceChildren(el('small',{textContent:`${sor.i+1}. meccs a ${sor.n}-${sor.n===6?'ból':'ből'}`}),el('strong',{textContent:kor.nev}),el('span',{textContent:kor.leiras}),el('p',{className:'gfcs p'},el('b',{textContent:'Pirosak: '}),nevsor(0)),el('p',{className:'gfcs k'},el('b',{textContent:'Kékek: '}),nevsor(1)),...(sor.i===sor.n-1?[el('em',{textContent:'Döntő: dupla pont!'})]:[]));
      api.mindenNezet();if(!(await api.varj(500,()=>elo)))return;kartya.classList.add('v');H_.hang('szan');api.narr('gf-kor-'+kor.kod,{fontos:true});const donto=sor.i===sor.n-1;if(donto)api.narr('gf-donto',{varva:true});if(!(await api.varj(donto?9500:7000,()=>elo)))return;kartya.classList.remove('v');await api.szamol(()=>elo);if(!elo)return;H_.hang('rajt');fazis='megy';hud.hidden=false;tipp.hidden=false;kozT=18;H_.zene('csengo');api.narr('gf-kezd',{fontos:true});utoljara=performance.now()}
    const kerek=v=>Math.round(v*5)/5;
    const hol=p=>[kerek(p.x),kerek(p.y),...b.lab.flatMap(l=>[kerek(l.x),kerek(l.y)])];
    const allapot=()=>fazis==='rajt'?'rajt':b.szunet>0?'gol':'jatek';
    function telefonok(dt){kuldT-=dt;if(kuldT>0)return;kuldT=.18;const g=b.allas.join(':');for(const p of b.k){const j=J(p.id);if(!j)continue;const a=allapot(),h=hol(p),hs=h.join(),r=utAll.get(p.id)||{},m={};let kell=false;if(r.a!==a){m.all=a;m.tolt=+p.tolt.toFixed(1);kell=true}if(r.h!==hs){m.hol=h;kell=true}if(r.g!==g){m.allas=g;kell=true}if(kell){api.uzen(j,m);utAll.set(p.id,{a,h:hs,g})}}}
    function esemenyek(){for(const e of b.esem.splice(0)){const j=e.id!=null&&J(e.id);
      if(e.t==='loves'){utLo.set(e.id,b.t);if(hangT<=0){H_.hang('dobas');hangT=.1}api.uzen(j,{tolt:TOLT,rez:25})}
      if(e.t==='koppan'&&koppT<=0){H_.hang('puff');koppT=.16+(1-e.ero)*.2}
      if(e.t==='gol'){utGol=b.t;const cs=CSAPAT[e.cs];H_.hang('cel');H_.hang('taps');S.golUnnep(e.cs);
        kiir(e.ongol?`ÖNGÓL! ${nev(e.id)} a saját kapujába talált`:`${e.ertek===2?'DUPLA GÓL':'GÓÓÓL'}! ${e.id?nev(e.id):cs.nev}${e.passz?` (passz: ${nev(e.passz)})`:''}`,3000,e.cs?'kek':'piros');
        for(const p of b.k)api.uzen(J(p.id),{rez:p.cs===e.cs?[80,50,80,50,200]:120,golt:p.cs===e.cs?1:-1,all:'gol',...(e.gyak?{}:{allas:b.allas.join(':')})});
        if(!e.gyak){const[p,k]=b.allas;api.narr(e.ongol?'gf-ongol':e.ertek===2?'gf-dupla':p===k?'gf-egyenlit':Math.abs(p-k)>=3&&(p>k)===!e.cs?'gf-folenyes':'gf-gol',{fontos:true});utoljara=performance.now();if(j&&!e.ongol)api.golnev(j.nev,()=>elo&&!b.vege)}}
      if(e.t==='kozep'){H_.hang('rajt');if(Math.random()<.7)szol('gf-kozep',{varva:true},35)}
      if(e.t==='vedes'){H_.hang('kieses');S.puff(b.kapus[e.cs].x,-b.kapus[e.cs].y,16);szol('gf-vedes',{},25)}
      if(e.t==='kapufa'){H_.hang('kor');szol('gf-kapufa',{},20)}
      if(e.t==='bedobas'){H_.hang('ajandek');kiir('Megállt a játék: bedobás középen!',1600);szol('gf-bedobas',{varva:true},40)}
      if(e.t==='melle'&&b.t-utGol>2)szol('gf-melle',{},30);
      if(e.t==='arany'){H_.hang('dobperges');kiir('ARANYGOMB! Minden gól duplán ér!',2600);api.narr('gf-arany',{fontos:true})}
      if(e.t==='hosszabbitas'){H_.hang('dobperges');kiir('Döntetlen! Hosszabbítás: a következő gól nyer',2800);szol('gf-hossz',{fontos:true},600)}
      if(e.t==='vege')vege()}}
    // aki rég nem lőtt, azt névre szólóan ébresztgeti (ha van hozzá névfelvétel)
    function lusta(){if(b.szunet>0||b.t-lassuUt<60||H_.beszel()||H_.nevSzol())return;const x=b.k.filter(p=>!p.gep&&J(p.id)?.el&&b.t-(utLo.get(p.id)||0)>18).sort((a,c)=>(utLo.get(a.id)||0)-(utLo.get(c.id)||0))[0];if(!x)return;lassuUt=b.t;utLo.set(x.id,b.t);utoljara=performance.now();kiir(`${nev(x.id)}, ébresztő! Pöccints!`,2000);api.uzen(J(x.id),{rez:[60,40,60]});api.nevesNarr(nev(x.id),'gf-lassu')||api.narr('gf-lassu')}
    const eredmenyS=()=>`Pirosak ${b.allas[0]} : ${b.allas[1]} Kékek`;
    async function vege(){fazis='kifut';hud.hidden=true;tipp.hidden=true;H_.zeneAll();H_.hang('cel');H_.hang('taps');const[p,k]=b.allas,dont=p===k;kiir(`Lefújva! ${eredmenyS()}`,3000,dont?'':p>k?'piros':'kek');if(!dont)S.golUnnep(p>k?0:1);for(const q of b.k)api.uzen(J(q.id),{rez:200,all:'vege'});api.narr(dont?'gf-vege-egal':p>k?'gf-vege-piros':'gf-vege-kek',{fontos:true});if(!(await api.varj(3200,()=>elo)))return;for(let i=0;i<20&&H_.beszel();i++)if(!(await api.varj(150,()=>elo)))return;
      fazis='osszes';nagy.classList.remove('v');const s=b.sorrend(),kiraly=[...s].sort((x,y)=>y.gol-x.gol)[0];
      const megj=`${eredmenyS()}.${kiraly.gol?` Gólkirály: ${nev(kiraly.id)}, ${kiraly.gol} gól.`:' Gól nélkül is volt izgalom.'}`;
      const r=korVege(api,sor,{korok:KOROK,megj,elo:()=>elo,lista:s.map(q=>{const j=J(q.id),a=adat.get(q.id);return{id:q.id,j:j||undefined,nev:a.nev,faj:a.faj,szin:a.szin,hely:q.hely,semmi:false,ertek:`${q.cs?'🔵':'🔴'} ⚽ ${q.gol}`}})});
      api.mindenNezet();H_.zene('diszitsd');
      if(!r.vegso)api.narr('sor-koz',{fontos:true,felirat:false});
      else{S.golUnnep(0);S.golUnnep(1);const gyz=r.l[0];if(r.elsok.length>1)api.vegszo('holtverseny');else if(!gyz.j)api.vegszo('gep','gep-nyert');else api.nevhang('nyer',gyz.nev)||api.narr('sor-bajnok',{fontos:true,felirat:false})}}
    const nezet=j=>{const p=b?.j(j.k);if(fazis==='osszes'||!p)return{v:'var',cim:fazis==='osszes'?'Lefújva!':'Mindjárt te jössz!',szoveg:fazis==='osszes'?'Nézd az eredményt a tévén!':'A következő meccsen te is játszol.'};return{v:'gombfoci',azon:'gf',figura:arckep(j.faj,j.szin),szin:CSAPAT[p.cs].hex,csapat:p.cs,all:allapot(),tolt:+p.tolt.toFixed(1),hol:hol(p),allas:b.allas.join(':')}};
    if(ujSzin){S.minta(true);S.r.szor(V.set(0,-9,0),1);const m=new T.WebGLRenderTarget(64,36);api.R.compile(S.sc,S.cam);api.R.setRenderTarget(m);api.R.render(S.sc,S.cam);api.R.setRenderTarget(null);m.dispose();S.urit()}
    const jat={sc:S.sc,cam:S.cam,get v(){return b},get fazis(){return fazis},get S(){return S},nezet,adat,
      frissit(dt){if(S.cam.aspect!==arany){S.kamera();arany=S.cam.aspect}const most=performance.now();if(fazis==='tipp'&&api.bent().length){hatra-=dt;mp.textContent=Math.max(1,Math.ceil(hatra));if(hatra<=0)kezd(2)}
        for(const p of b.k)if(p.cel&&!p.gep&&most-(jelT.get(p.id)||0)>2500)p.cel=null;hangT-=dt;koppT-=dt;
        if(fazis==='tipp'||fazis==='megy'){for(let d=Math.min(dt,.25);d>1e-4&&!b.vege;d-=1/60)b.lep(Math.min(d,1/60));esemenyek();if(fazis==='tipp'||fazis==='megy')telefonok(dt)}else if(fazis==='rajt')telefonok(dt);
        if(nagyT>0&&(nagyT-=dt)<=0)nagy.classList.remove('v');
        if(fazis==='megy'){hatr.style.transform=`scaleX(${Math.min(1,b.t/b.ido)})`;const h=Math.max(0,Math.ceil(b.ido-b.t));mpk.textContent=`${h/60|0}:${String(h%60).padStart(2,'0')}`;const g=b.allas.join();if(allas.dataset.g!==g){allas.dataset.g=g;allas.replaceChildren(el('b',{className:'p',textContent:`Pirosak ${b.allas[0]}`}),el('i',{textContent:':'}),el('b',{className:'k',textContent:`${b.allas[1]} Kékek`}))}
          if(!hajra&&h<=20&&!b.hossz){hajra=true;szol('gf-hajra',{fontos:true},200)}if(!felido&&!b.hossz&&b.szunet<=0&&b.t>=b.ido/2){felido=true;kiir('Félidő!',1600);szol('gf-felido',{fontos:true},60)}
          if((lassuT-=dt)<=0){lassuT=2;lusta()}
          kozT-=dt;if(kozT<=0){kozT=3;if(b.t-utGol>7&&!H_.beszel()&&!H_.nevSzol()&&szol('gf-kozbe',{},25))kozT=30+Math.random()*12}}
        S.frissit(Math.min(.05,dt),b);
        if(fazis!=='osszes'&&!kartya.classList.contains('v'))for(const p of b.k){if(!S.fejhely(p.id,V))continue;const a=adat.get(p.id),j=J(p.id);V.z-=.95;api.cimke(p.id,a.nev,CSAPAT[p.cs].hex,V,S.cam,{ki:j?!j.el:false,nagy:false,j:null})}},
      uz(j,d){const p=b?.j(j.k);if(!p)return;if(d.a!=='c'&&d.a!=='l')return;const x=+d.x,y=+d.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;if(d.a==='c'){jelT.set(j.k,performance.now());b.aim(j.k,x,y)}else{p.cel=null;if(fazis==='tipp'||fazis==='megy')b.lo(j.k,x,y)}},
      csatlakozott(j){if(fazis==='osszes'||fazis==='kifut')return;utLo.set(j.k,b.t);let p=b.j(j.k);felvesz(j.k,j);if(p)p.gep=false;else{if(!b.k.some(q=>q.gep)){api.nezet(j);return}p=b.jon(j.k);if(p.regi){adat.delete(p.regi);delete p.regi}}for(const q of b.k)if(q.gep&&adat.get(q.id)?.faj===j.faj)adat.get(q.id).faj=gepFaj();figurak();utAll.delete(j.k);api.nezet(j)},
      visszatert(j){jat.csatlakozott(j)},megszakadt(j){const p=b.j(j.k);if(p){p.cel=null;if(fazis==='megy')kiir(`${nev(j.k)} telefonja megszakadt: a gombja megvárja`,2600)}},
      kilepett(j){const p=b.j(j.k);if(!p)return;const id=gepUj();if(fazis!=='osszes')adat.delete(j.k);Object.assign(p,{id,gep:true,cel:null});figurak()},tovabb(){if(fazis==='tipp')kezd(2)},vezeto:()=>fazis==='tipp'?hosszGombok(KORPERC,kezd):null,
      vege(){elo=false;S.urit();document.body.classList.remove('gfoci','gftipp_')}};
    uj(true,'posz');if(opc.azonnal){Promise.resolve().then(()=>elo&&kezd(sor?.n))}else{lap();H_.zene('kivanunk')}return jat}};
