// „Sarki hatpróba”: hat ügyességi pálya egymás után. Mindenki egyszerre játszik: mozgató kör és egy gomb (ugrás,
// még egy nyomásra vetődés). Aki leesik, visszapottyan; senki nem esik ki. Pontot a sorozat-modul ad körönként.
import {Proba,IDO,SZINEK} from './hatproba-logika.js';import {ujSorozat,hosszGombok,korVege} from '../sorozat.js';import {Szin} from './hatproba-szin.js';import {arckep} from '../allatok.js';import * as T from '../../vendor/three.module.js';
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../hatproba.css',import.meta.url);document.head.append(stilus);
const V=new T.Vector3(),GEPNEV=['Döme','Manci','Bubu'],GEPFAJ=['jegesmedve','egér','koala','tigris','nyuszi','medve','bagoly','pingvin'],GEPSZIN=['#8fe3ff','#ff9ed8','#c98a4b'];
const KORPERC=4.7;let szin;
// ha magától indul: négy embertől annyi pálya, hogy mindenkire sor kerüljön (egyszerre hárman játszanak)
const magatol=n=>n<=3||n===6?2:n<=12?4:6;
// fél óra alatt se ismételje magát a mesélő: egy helyzetről ritkán szól, és a megjegyzések között is szünet van (körről körre megmarad)
const szoltMar=new Map();let utoljara=0;
// a pályák sorrendje; 2 körös sorozatban az első kettő, 4 körösben az első négy jön
const KOROK=[{kod:'jeg',nev:'Olvadó jégtáblák',leiras:'Amelyik táblára léptél, hamarosan beszakad. Ugorj tovább!',hud:'Ne maradj egy táblán!'},
  {kod:'bot',nev:'Forgó cukorbot',leiras:'A piros botot ugord át. A zöld alatt maradj a földön!',hud:'Ugord át a piros botot!'},
  {kod:'futar',nev:'Ajándékfutár',leiras:'Hozz ajándékot hátulról a szánra, és kerüld a görgetegeket!',hud:'Ajándékot a szánra: 3 pont'},
  {kod:'padlo',nev:'Színkeverő',leiras:'Állj a kiírt színre, mielőtt a többi eltűnik!',hud:'Állj a jó színre!'},
  {kod:'csuszka',nev:'Jégtánc',leiras:'Csúszik a jég: gyűjtsd a csillagot, és ugord át a pingvineket!',hud:'Csillagot gyűjts, pingvint ugorj!'},
  {kod:'korona',nev:'Jégkorona',leiras:'Aki viseli, gyűjti a pontot. Vetődj rá, és elveheted!',hud:'Szerezd meg a koronát!'}];
// a szabály rajzban
const RAJZ=[['<circle cx="80" cy="46" r="34" fill="#dbe6ff" stroke="#14204a" stroke-width="3"/><circle cx="80" cy="46" r="15" fill="#e8384f" stroke="#14204a" stroke-width="3"/><path d="M80 2l8 10H72ZM80 90l8-10H72ZM34 46l12-8v16ZM126 46l-12-8v16Z" fill="#ffc83d" stroke="#14204a" stroke-width="2"/>','Jobb hüvelykkel mozogsz'],
  ['<path d="M24 82H136" stroke="#14204a" stroke-width="5"/><circle cx="50" cy="56" r="17" fill="#f0a030" stroke="#14204a" stroke-width="3"/><path d="M76 50Q96 6 118 36" fill="none" stroke="#ffc83d" stroke-width="7" stroke-linecap="round"/><path d="M128 48L106 42L122 26Z" fill="#ffc83d" stroke="#14204a" stroke-width="2"/>','Bal gomb: ugrás'],
  ['<path d="M20 82H140" stroke="#14204a" stroke-width="5"/><circle cx="52" cy="30" r="17" fill="#f0a030" stroke="#14204a" stroke-width="3"/><path d="M74 30H128" stroke="#ffc83d" stroke-width="7" stroke-linecap="round"/><path d="M146 30L124 16V44Z" fill="#ffc83d" stroke="#14204a" stroke-width="2"/><path d="M30 52l-14 8M48 58l-10 14" stroke="#14204a" stroke-width="3" stroke-linecap="round"/>','A levegőben még egyszer: vetődés'],
  ['<path d="M80 8l11 23 25 3-19 17 5 25-22-13-22 13 5-25-19-17 25-3Z" fill="#ffc83d" stroke="#14204a" stroke-width="3" stroke-linejoin="round"/>','Aki leesik, visszapottyan. Senki nem esik ki!']];

export default{azon:'hatproba',nev:'Sarki hatpróba',leiras:'Hat ügyességi pálya: beszakadó jég, forgó cukorbot, görgetegek és koronaharc. Mozogj, ugorj, vetődj! 2, 4 vagy 6 pálya.',min:1,letszam:n=>n<3?'Gépi ellenfelekkel kiegészítve':n===3?'Hárman egyszerre':'Hárman a pályán, pályánként cserével',
  elokeszit:()=>szin??=new Szin(),
  indit(api,opc={}){const ujSzin=!szin,S=szin??=new Szin(),el=api.el,H=api.H;S.urit();S.oldalt=!opc.azonnal;S.kamera();document.body.classList.add('hatp');
    let fazis='tipp',elo=true,b,arany=0,hatra=30,kuldT=0,nagyT=0,kozT=18,pontT=0,mod=null,sor=opc.sor||null,vezetett=null,cserT=0,hajra=false;const adat=new Map(),utAll=new Map(),jelT=new Map(),J=id=>api.jatekos(id),nev=id=>adat.get(id)?.nev||'Valaki';
    const hatr=el('i'),ido=el('div',{className:'hpido'},hatr),korsz=el('span',{className:'hpkor'}),cimk=el('b'),mpk=el('span',{className:'hpmp'}),hud=el('div',{className:'hphud',hidden:true},korsz,cimk,ido,mpk),kartya=el('div',{className:'korkartya'}),nagy=el('div',{className:'hpnagy'}),szinsav=el('div',{className:'hpszin'},el('i'),el('b')),tabla=el('div',{className:'hptabla',hidden:true}),lebego=el('div',{className:'hplebeg'});
    const szol=(cs,o={},mp=80)=>{const t=performance.now();if(t-(szoltMar.get(cs)??-1e9)<mp*1000||t-utoljara<12000)return false;if(!api.narr(cs,o))return false;szoltMar.set(cs,t);utoljara=t;return true};
    const kiir=(s,ms=2400)=>{nagy.textContent=s;nagy.classList.add('v');nagyT=ms/1000};
    const felvesz=(id,o)=>adat.set(id,{id,nev:o.nev,faj:o.faj,szin:o.szin});
    const figurak=()=>{S.jatekosok(b.k.map(p=>{const a=adat.get(p.id);return{id:p.id,faj:a.faj,szin:a.szin,kulcs:a.faj+a.szin}}))};
    // legfeljebb hárman vannak a pályán: több játékosnál pályánként cserélnek, aki kevesebbet játszott, az jön. Lecsatlakozott figurát gép nem vesz át.
    const lista=gep=>{const volt=sor?(sor.jatszott??=new Map()):new Map(),js=api.bent().slice(0,api.HELY).filter(j=>j.el).sort((a,b)=>(volt.get(a.k)||0)-(volt.get(b.k)||0)).slice(0,3);if(gep)for(const j of js)volt.set(j.k,(volt.get(j.k)||0)+1);const l=js.map(j=>{felvesz(j.k,j);return{id:j.k,gep:false}});if(gep){const fogl=new Set(api.lista().map(j=>j.faj)),faj=GEPFAJ.filter(f=>!fogl.has(f));for(let i=0;l.length<3;i++){const id='#'+i;felvesz(id,{nev:GEPNEV[i],faj:faj[i]||GEPFAJ[i],szin:GEPSZIN[i]});l.push({id,gep:true})}}return l};
    // háromnál több embernél nem mindenki játszik az utolsó pályán, ezért ott nincs dupla pont
    const dupla=()=>Math.max(api.bent().length,sor?.jatszott?.size||0)<=3;
    const uj=(gyak,palya)=>{b=new Proba(lista(!gyak),{gyak,palya});figurak();utAll.clear();vezetett=null};
    const mp=el('b',{textContent:hatra}),gyak=el('div',{className:'hpgyak'},el('strong',{textContent:'GYAKORLÁS'}),el('span',{},'Az igazi játék ',mp,' másodperc múlva magától indul'));
    function lap(){document.body.classList.add('hptipp');api.ui.replaceChildren(el('div',{className:'hplap'},el('h2',{textContent:'Sarki hatpróba'}),el('div',{className:'hpkartyak'},...RAJZ.map(([r,s])=>{const d=el('div');d.innerHTML=`<svg viewBox="0 0 160 92" aria-hidden="true">${r}</svg>`;d.append(el('span',{textContent:s}));return d})),el('div',{className:'hosszgombok'},...hosszGombok(KORPERC,kezd).map((g,i)=>el('button',{className:i?'':'fo',textContent:g.f,onclick:g.t})))),gyak,lebego);api.ismerteto('hatproba',undefined,{lapon:true})}
    async function kezd(n=2){if(fazis!=='tipp')return;if(!api.bent().length){api.bemond('Előbb lépjen be valaki a telefonjával!');return}fazis='rajt';api.ismertetoVege();document.body.classList.remove('hptipp');S.oldalt=false;S.kamera();sor??=ujSorozat(n);const kor=KOROK[sor.i];S.palya(kor.kod);uj(false,kor.kod);fazis='rajt';api.mindenNezet();korsz.textContent=`${sor.i+1}/${sor.n}`;cimk.textContent=kor.hud;api.ui.replaceChildren(lebego,hud,szinsav,tabla,nagy,kartya);H.zeneAll();
      kartya.replaceChildren(el('small',{textContent:`${sor.i+1}. pálya a ${sor.n}-${sor.n===6?'ból':'ből'}`}),el('strong',{textContent:kor.nev}),el('span',{textContent:kor.leiras}),...(sor.i===sor.n-1?[el('em',{textContent:dupla()?'Döntő: dupla pont!':'Ez az utolsó pálya!'})]:[]));
      if(!(await api.varj(500,()=>elo)))return;kartya.classList.add('v');H.hang('szan');api.narr('hp-kor-'+kor.kod,{fontos:true});if(!(await api.varj(6000,()=>elo)))return;kartya.classList.remove('v');await api.szamol(()=>elo);if(!elo)return;for(const p of b.k)S.puff(p.x,p.y,10);H.hang('rajt');fazis='megy';hud.hidden=false;tabla.hidden=false;kozT=20;H.zene('csengo')}
    const allapot=p=>fazis==='tipp'?'gyak':fazis==='rajt'?'rajt':p.all==='esik'?'esik':b.kor?.ki===p?'korona':p.visz?'visz':'jatek';
    const cel=p=>fazis==='megy'&&b.palya==='padlo'&&b.padlo.fz==='mutat'?SZINEK[b.padlo.szin].kulcs:'';
    function telefonok(dt){kuldT-=dt;const k=kuldT<=0;if(k)kuldT=.25;for(const p of b.k){const j=J(p.id);if(!j)continue;const a=allapot(p),c=cel(p),kulcs=a+c,n=Math.round(p.pont),m={};let kell=false;const r=utAll.get(p.id)||{};if(r.kulcs!==kulcs){m.all=a;m.c=c;kell=true;if(a==='esik')m.rez=[120,60,160]}if(k&&r.n!==n){m.n=n;kell=true}if(kell){api.uzen(j,m);utAll.set(p.id,{kulcs,n:'n'in m?n:r.n})}}}
    function felszall(x,y,s,c){V.set(x,2.6,-y).project(S.cam);const d=el('b',{textContent:s,className:c||''});d.style.left=(V.x+1)*50+'%';d.style.top=(1-V.y)*50+'%';lebego.append(d);setTimeout(()=>d.remove(),900)}
    function esemenyek(){for(const e of b.esem.splice(0)){const j=e.id!=null&&J(e.id),p=e.id!=null&&b.j(e.id);
      if(e.t==='ugras'){if(pontT<=0){H.hang('dobas');pontT=.12}}
      if(e.t==='vetodes'){H.hang('lendulet')}
      if(e.t==='foldet')S.puff(e.x,e.y,5);
      if(e.t==='pont'){if(e.n>0&&e.ok!=='talpon'&&e.ok!=='korona'){felszall(e.x,e.y,'+'+e.n,e.ok==='szan'?'nagy':'');if(e.ok==='csillag'){S.szikra(e.x,e.y);H.hang('ajandek')}if(e.ok==='szan'){S.szikra(e.x,e.y,2,30);H.hang('kor');api.uzen(j,{rez:[40,40,80]});szol('hp-szan',{varva:true,esely:.3})}}else if(e.n<0){felszall(e.x,e.y,e.n,'rossz')}else if(e.n===0){S.szikra(e.x,e.y);H.hang('ajandek')}else if(e.ok==='korona')felszall(e.x,e.y,'+1')}
      if(e.t==='leesett'){S.csobban(e.x,e.y);H.hang('puff');if(!b.gyak)szol('hp-leesett',{varva:true,esely:.3})}
      if(e.t==='ujra'){S.puff(e.x,e.y,8)}
      if(e.t==='utes'){H.hang(e.ok==='golyo'?'hoember':'kieses');S.puff(e.x,e.y,18);api.uzen(j,{rez:[150,50,150]});szol('hp-'+(e.ok==='pingvin'?'pingvin':e.ok==='golyo'?'golyo':'utes'),{varva:true,esely:.25})}
      if(e.t==='fellok'){H.hang('ledol');S.puff(e.x,e.y,14);api.uzen(j,{rez:[90,40,120]});const q=J(e.ki);if(q)api.uzen(q,{rez:30});szol('hp-fellok',{varva:true,esely:.2})}
      if(e.t==='csomag'){H.hang('csipp');if(e.lopta){kiir(`${nev(e.id)} lecsapta ${nev(e.lopta)} csomagját!`,2200);szol('hp-lopas',{varva:true})}}
      if(e.t==='beszakad')S.csobban(e.x,e.y);
      if(e.t==='szin'){const s=SZINEK[e.szin];szinsav.className='hpszin v';szinsav.style.setProperty('--sz','#'+s.hex.toString(16).padStart(6,'0'));szinsav.lastChild.textContent=s.nev;H.hang('csipp');api.narr('hp-szin-'+s.kulcs,{fontos:true});for(const q of b.k)api.uzen(J(q.id),{rez:60})}
      if(e.t==='eltunik'){H.hang('ledol')}
      if(e.t==='vissza'){szinsav.classList.remove('v');H.hang('ajandek')}
      if(e.t==='korona'){H.hang('kor');S.szikra(e.x,e.y,3,24);api.uzen(j,{rez:[30,30,30,30,120]});if(e.lopta){kiir(`${nev(e.id)} elvette a koronát!`,2000);szol('hp-lopas',{varva:true})}else{kiir(`${nev(e.id)} a király!`,1800);szol('hp-korona',{varva:true})}}
      if(e.t==='koronale'){H.hang('kieses')}
      if(e.t==='magasrud'){kiir('Jön a zöld bot! Alatta maradj lent!',2800);H.hang('szan');api.narr('hp-magas',{fontos:true})}
      if(e.t==='fordul'){kiir('Fordult a bot!',1800);H.hang('csipp');szol('hp-fordul',{varva:true},200)}
      if(e.t==='fok'){H.hang('kor');kiir(e.fok===1?'Gyorsul a pálya!':'Hajrá! Most a legnehezebb!',2400);szol('hp-fok'+e.fok,{varva:true},400)}
      if(e.t==='vege')vege()}}
    async function vege(){fazis='kifut';mod='orom';szinsav.classList.remove('v');hud.hidden=true;tabla.hidden=true;S.konfetti();H.zeneAll();H.hang('cel');H.hang('taps');kiir('Vége a pályának!',2500);for(const p of b.k)api.uzen(J(p.id),{rez:200,all:'vege'});if(!(await api.varj(2700,()=>elo)))return;
      fazis='osszes';nagy.classList.remove('v');const s=b.sorrend(),leg=[...s].sort((x,y)=>y.eses-x.eses)[0];
      const megj=leg.eses>3?`Legtöbbet ${nev(leg.id)} pottyant le: ${leg.eses} alkalommal.`:'';
      const r=korVege(api,sor,{korok:KOROK,megj,dupla:dupla(),elo:()=>elo,lista:s.map(p=>{const j=J(p.id),a=adat.get(p.id);return{id:p.id,j:j||undefined,nev:a.nev,faj:a.faj,szin:a.szin,hely:p.hely,semmi:!p.pont,ertek:`⭐ ${Math.round(p.pont)}`}})});
      api.mindenNezet();H.zene('diszitsd');
      if(!r.vegso)api.narr('sor-koz',{fontos:true,felirat:false});
      else{S.konfetti();const gyz=r.l[0];if(r.elsok.length>1)api.vegszo('holtverseny');else if(!gyz.j)api.vegszo('gep','gep-nyert');else api.nevhang('nyer',gyz.nev)||api.narr('sor-bajnok',{fontos:true,felirat:false})}}
    // bal felső sarokban az élbolly; új vezetőnél szól a mesélő
    function allas(dt){if((cserT-=dt)>0)return;cserT=.4;const s=b.sorrend().slice(0,4);tabla.replaceChildren(...s.map(p=>{const a=adat.get(p.id),d=el('div',{},el('small',{textContent:p.hely+'.'}),el('span',{textContent:a.nev}),el('b',{textContent:Math.round(p.pont)}));d.style.setProperty('--c',a.szin);return d}));
      const v=s[0];if(v&&v.pont>5&&(!s[1]||v.pont>s[1].pont+2)&&vezetett!==v.id){if(vezetett!=null&&!H.beszel())szol('hp-vezet',{varva:true,esely:.5},120);vezetett=v.id}}
    const nezet=j=>{const p=b?.j(j.k);if(fazis==='osszes'||!p)return{v:'var',cim:fazis==='osszes'?'Vége a pályának!':'Most pihensz, szurkolj!',szoveg:fazis==='osszes'?'Nézd az eredményt a tévén!':'Egyszerre hárman játszanak, pályánként cseréltek.'};return{v:'hatproba',azon:'hp',figura:arckep(j.faj,j.szin),szin:j.szin,all:allapot(p),c:cel(p),n:Math.round(p.pont),palya:fazis==='tipp'?'':b.palya}};
    if(ujSzin){S.minta(true);S.r.szor(V.set(0,-9,0),1);const m=new T.WebGLRenderTarget(64,36);api.R.compile(S.sc,S.cam);api.R.setRenderTarget(m);api.R.render(S.sc,S.cam);api.R.setRenderTarget(null);m.dispose();S.urit()}
    const jat={sc:S.sc,cam:S.cam,get v(){return b},get fazis(){return fazis},get S(){return S},nezet,adat,
      frissit(dt){if(S.cam.aspect!==arany){S.kamera();arany=S.cam.aspect}const most=performance.now();if(fazis==='tipp'&&api.bent().length){hatra-=dt;mp.textContent=Math.max(1,Math.ceil(hatra));if(hatra<=0)kezd(magatol(api.bent().length))}
        for(const p of b.k)if(!p.gep&&(p.mx||p.my)&&most-(jelT.get(p.id)||0)>1700)p.mx=p.my=0;pontT-=dt;
        if(fazis==='tipp'||fazis==='megy'){for(let d=Math.min(dt,.25);d>1e-4&&!b.vege;d-=1/60)b.lep(Math.min(d,1/60));esemenyek();if(fazis==='tipp'||fazis==='megy')telefonok(dt)}else if(fazis==='rajt')telefonok(dt);
        if(nagyT>0&&(nagyT-=dt)<=0)nagy.classList.remove('v');
        if(fazis==='megy'){hatr.style.transform=`scaleX(${Math.min(1,b.t/b.ido)})`;const h=Math.max(0,Math.ceil(b.ido-b.t));mpk.textContent=`${h/60|0}:${String(h%60).padStart(2,'0')}`;allas(dt);if(!hajra&&h<=20){hajra=true;kiir('Utolsó húsz másodperc!',1800);api.narr('hp-hajra',{fontos:true})}kozT-=dt;if(kozT<=0){kozT=3;if(!H.beszel()&&!H.nevSzol()&&szol('hp-kozbe',{},55))kozT=50+Math.random()*25}}
        S.frissit(Math.min(.05,dt),b,mod);
        if(fazis!=='osszes'&&!kartya.classList.contains('v'))for(const p of b.k){if(!S.fejhely(p.id,V))continue;const a=adat.get(p.id),j=J(p.id);api.cimke(p.id,a.nev,a.szin,V,S.cam,{ki:j?!j.el:false,nagy:b.kor?.ki===p,j:b.k.length<9?j:null})}},
      uz(j,d){const p=b?.j(j.k);if(!p)return;if(d.a==='h'){const x=+d.x,y=+d.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;jelT.set(j.k,performance.now());b.irany(j.k,x,y)}if(d.a==='u'&&(fazis==='tipp'||fazis==='megy'))b.ugras(j.k)},
      csatlakozott(j){if(fazis==='osszes'||fazis==='kifut')return;let p=b.j(j.k);felvesz(j.k,j);if(p)p.gep=false;else{if(b.k.length>=3){const g=b.k.find(q=>q.gep);if(!g){api.nezet(j);return}b.elmegy(g.id);adat.delete(g.id)}p=b.jon(j.k)}figurak();utAll.delete(j.k);api.nezet(j)},
      visszatert(j){jat.csatlakozott(j)},megszakadt(j){const p=b.j(j.k);if(p)p.mx=p.my=0},
      kilepett(j){b.elmegy(j.k);if(fazis!=='osszes')adat.delete(j.k);figurak()},tovabb(){if(fazis==='tipp')kezd(magatol(api.bent().length))},vezeto:()=>fazis==='tipp'?hosszGombok(KORPERC,kezd):null,
      vege(){elo=false;S.urit();document.body.classList.remove('hatp','hptipp')}};
    uj(true,'jeg');if(opc.azonnal){S.urit();figurak();Promise.resolve().then(()=>elo&&kezd(sor?.n))}else{lap();H.zene('kivanunk')}return jat}};
