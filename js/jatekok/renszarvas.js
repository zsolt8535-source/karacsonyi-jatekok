// Rénszarvasterelés: mindenki együtt tereli haza a Mikulás elszabadult rénszarvasait. Három rövid kör, nincs vesztes.
// A telefonon egyetlen mozdulat van: az ujj húzása bárhol.
import {Terelo,KOR} from './renszarvas-logika.js';import {Szin} from './renszarvas-szin.js';import * as T from '../../vendor/three.module.js';import {arckep} from '../allatok.js';
export const MONDAT='Húzd az ujjad, tereld haza a rénszarvasokat!';
// 100 képpontnyi húzás (bő másfél centi) ennyi métert visz a mezőn
const HUZAS=7.5/100,HOPP=['renszarvas-hopp1','renszarvas-hopp2','renszarvas-hopp3'];
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../renszarvas.css',import.meta.url);document.head.append(stilus);
const V=new T.Vector3();let szin,arany=0;
export default{azon:'renszarvas',// a lágy elválasztójel miatt a keskeny menükártyán két sorba törik
  nev:'Rénszarvas\u00adterelés',leiras:'Együtt tereljétek haza a Mikulás rénszarvasait! Négyévesek is játszhatják.',min:1,letszam:n=>n<2?'Egyedül is megy':'Mindenki együtt',
  elokeszit:()=>szin??=new Szin(),
  indit(api,opc={}){szin??=new Szin();const{sc,cam}=szin,el=api.el,huz=new Map(),resztvevok=new Set();szin.urit();arany=0;
    let fazis='tipp',elo=true,v=null,kor=0,futty=0,utHopp=0,utHaza=0,nyilIg=0,orul=false,teljes=0;document.body.classList.add('renszarvas');
    // --- kijelzés: hány rénszarvas ért haza (rajzban is), mennyi idő van, hányadik kör
    const szam=el('b'),ikonok=el('div',{className:'rikonok'}),csik=el('i'),korok=el('div',{className:'rkorok'},...Array.from({length:KOR},()=>el('span',{textContent:'★'}))),hud=el('div',{className:'rhud',hidden:true},korok,el('div',{className:'rtabla'},el('div',{className:'rfej'},szam,ikonok),el('div',{className:'rido'},csik))),
      nagyB=el('b'),nagyS=el('span'),nagy=el('div',{className:'rnagy'},nagyB,nagyS);
    function kiir(){const h=v.bent,n=v.d.length,s=`${h} / ${n}`;if(szam.textContent!==s){szam.textContent=s;ikonok.childNodes.forEach((x,i)=>x.classList.toggle('be',i<h))}}
    function hudUj(){ikonok.replaceChildren(...v.d.map(()=>el('span',{textContent:'🦌'})));ikonok.classList.toggle('sok',v.d.length>14);szam.textContent='';korok.childNodes.forEach((x,i)=>x.className=i<kor?'kesz':i===kor?'most':'');csik.style.transform='';csik.className='';kiir()}
    function felirat(cim,al='',ms=3000){nagyB.textContent=cim;nagyS.textContent=al;nagy.getAnimations().forEach(x=>x.cancel());const t=s=>`translate(-50%,-50%) scale(${s})`;nagy.animate([{transform:t(.4),opacity:0},{transform:t(1.06),opacity:1,offset:.1},{transform:t(1),opacity:1,offset:.86},{transform:t(1),opacity:0}],{duration:ms})}
    // --- játékosok
    const merete=n=>n<=4?1.15:n<=8?1:.88;
    function figurak(){const s=merete(v.k.length);for(const p of v.k){const j=api.jatekos(p.id);if(j)szin.figura(p.id,j.faj,j.szin,s)}}
    function epit(k,opciok){const elozo=v;v=new Terelo(api.bent().slice(0,api.HELY).map(j=>j.k),{kor:k,...opciok});
      if(elozo)for(const p of v.k){const r=elozo.j(p.id);if(r)p.riasztas=r.riasztas}if(!opciok?.ido)for(const p of v.k)resztvevok.add(p.id);szin.szarvas.length=0;figurak()}
    // --- a kezdőkép: a mezőn már lehet szaladgálni, gombnyomásra indul
    function lap(){api.ui.replaceChildren(hud,nagy,el('div',{className:'rlap'},el('h2',{textContent:'Rénszarvasterelés'}),el('p',{className:'cel',textContent:MONDAT}),el('p',{textContent:'Elszabadultak a Mikulás rénszarvasai! Előlük szaladnak, ti pedig együtt terelitek őket a karámba. Már most kipróbálhatjátok a húzást.'}),el('div',{className:'gombok'},el('button',{className:'fo',textContent:'Indulhat!',onclick:()=>kezd()}))))}
    async function kezd(){if(fazis!=='tipp')return;if(!api.bent().length){api.bemond('Előbb lépjen be valaki a telefonjával!');return}fazis='rajt';api.ismertetoVege();api.ui.replaceChildren(hud,nagy);api.H.zeneAll();korKezd(0)}
    async function korKezd(k){fazis='rajt';kor=k;orul=false;futty=0;epit(k);hud.hidden=false;hudUj();
      if(k){felirat(`${k+1}. kör`,k===KOR-1?'Az utolsó, a legfürgébbekkel!':'Fürgébbek lettek!',2600);if(!api.narr(k===KOR-1?'rsz-utolso':'rsz-furgebb',{alap:k===KOR-1?'renszarvas-utolso':'renszarvas-furgebb',fontos:true,felirat:false}))api.bemond(k===KOR-1?'Utolsó kör!':'Jönnek a fürgébbek!',2200);if(!(await api.varj(2400,()=>elo)))return}
      else if(!(await api.varj(500,()=>elo)))return;
      await api.szamol(()=>elo);if(!elo)return;fazis='megy';nyilIg=v.t+7;if(!k){api.H.zene('csengo');api.narr('rsz-rajt',{varva:true})}}
    async function korVege(e){fazis='kozte';orul=true;const utolso=kor===KOR-1;szin.tuzijatek();api.H.hang('taps');api.H.hang('cel');
      const k=e.futty?'renszarvas-segit':'renszarvas-mind';felirat(e.futty?'Mind hazaért!':'Ügyesek vagytok!',e.futty?'A Mikulás füttye segített.':'Minden rénszarvas itthon van.',3600);if(!(e.futty?api.felvetel(k,{fontos:true}):api.narr('rsz-mind',{alap:k,fontos:true,felirat:false})))api.bemond(e.futty?'Hazaértek a rénszarvasok!':'Ügyesek vagytok! Mind hazaért!',3000);
      if(!e.futty)teljes++;if(!(await api.varj(4000,()=>elo)))return;if(utolso)eredmeny();else korKezd(kor+1)}
    function eredmeny(){fazis='osszes';hud.hidden=true;const pont=6+teljes,js=api.lista().filter(j=>resztvevok.has(j.k));for(const j of js)api.pontot(j,pont);
      const cim='Minden rénszarvas hazaért!';api.H.zeneAll();api.H.hang('taps');if(!api.nevcsapat('kozos',js.map(j=>j.nev))&&!api.narr('rsz-vege',{alap:'renszarvas-vege',fontos:true,felirat:false}))api.bemond(cim+' Boldog karácsonyt!',3500);api.H.zene('diszitsd');
      api.eredmeny({cim,sorok:js.map(j=>({nev:j.nev,j,faj:j.faj,szin:j.szin,hely:1,pont,ertek:''})),megj:'Együtt csináltátok, ezért mindenki ugyanannyit kap.',gombok:[{f:'Még egyszer',t:()=>api.ujra({azonnal:true})},{f:'Vissza a menübe',t:api.menu}]});api.mindenNezet()}
    function esemenyek(){const most=performance.now();for(const e of v.esem.splice(0)){
      if(e.t==='riad'){szin.riad(e.d,e.id);if(most-utHopp>550){utHopp=most;api.H.hang(HOPP[Math.random()*3|0])}const j=api.jatekos(e.id);if(j&&most-(j.hoppT||0)>900){j.hoppT=most;api.uzen(j,{hopp:1,rez:35})}}
      if(e.t==='haza'){szin.haza(e.d,e.id);if(most-utHaza>350){utHaza=most;api.H.hang('renszarvas-haza')}const j=e.id&&api.jatekos(e.id);if(j)api.uzen(j,{haza:1,rez:[50,40,90]});kiir();const n=v.d.length,b=v.bent;if(n>2&&b<n)api.narr(b===n-1?'rsz-egy':b===Math.ceil(n/2)?'rsz-fele':'rsz-haza',{fontos:b===n-1,esely:b===n-1||b===Math.ceil(n/2)?1:.12})}
      if(e.t==='futty'){futty=1;api.H.hang('mikulas-futty');felirat('Fütty!','A Mikulás hazahívja őket.',2400);api.varj(900,()=>elo).then(o=>{if(o&&fazis==='megy'&&!api.narr('rsz-futty',{alap:'renszarvas-futty',fontos:true,felirat:false}))api.bemond('A Mikulás hazahívja őket!',2200)})}
      if(e.t==='vege')korVege(e)}}
    // a telefonon a tévén látható figura szerepel (nem a fénykép), hogy a kicsi is megtalálja magát
    const nezet=j=>fazis==='osszes'?{v:'var',cim:'Hazaértek a rénszarvasok!',szoveg:'Ügyes voltál! Nézd a tévét.'}:{v:'renszarvas',azon:'r',mondat:MONDAT,figura:arckep(j.faj,j.szin)};
    const jat={sc,cam,get v(){return v},get fazis(){return fazis},get kor(){return kor},nezet,
      frissit(dt){if(cam.aspect!==arany){szin.kamera();arany=cam.aspect}
        if(v){// a számlálás alatt és a kör végi ünneplés alatt csak a figurák mozognak; a hazaért rénszarvasok is még helyükre sétálnak
          if(fazis!=='rajt'&&!v.vege&&fazis!=='osszes')v.frissit(dt);else{v.figurak(Math.min(.05,dt));if(v.vege)v.szarvasLepes(Math.min(.05,dt))}
          if(fazis==='megy'){esemenyek();const h=Math.max(0,1-v.t/v.ido);csik.style.transform=`scaleX(${h})`;csik.className=h<.25?'fogy':''}
          szin.mozog(v,dt,{nyil:fazis==='rajt'||fazis==='megy'&&v.t<nyilIg,futty:futty>0&&fazis!=='osszes',orul});
          if(fazis!=='osszes'){const s=merete(v.k.length);for(const p of v.k){const j=api.jatekos(p.id);if(j)api.cimke(j.k,j.nev,j.szin,V.set(p.x,3.9*s,-p.y),cam,{ki:!j.el,j:v.k.length<9?j:null})}}}
        szin.frissit(Math.min(.05,dt))},
      uz(j,d){if(d.a!=='h'||!v||fazis==='osszes')return;const p=v.j(j.k);if(!p)return;const x=+d.x,y=+d.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;const e=huz.get(j.k),u=e&&e.s===d.s?e:{x:0,y:0,l:0};huz.set(j.k,{s:d.s,x,y,l:d.l});
        // egy koppintás is látszik: a figura ugrik egyet
        if(d.l&&!u.l){const f=szin.figurak.get(j.k);if(f)f.orom=Math.max(f.orom,.7)}
        if(x!==u.x||y!==u.y)v.huz(p,(x-u.x)*HUZAS,(y-u.y)*HUZAS)},
      csatlakozott(j){if(!v||fazis==='osszes'||v.k.length>=api.HELY)return;if(!v.j(j.k))v.jon(j.k);if(fazis!=='tipp')resztvevok.add(j.k);figurak()},
      visszatert(j){jat.csatlakozott(j)},
      megszakadt(){},
      kilepett(j){v?.elmegy(j.k);huz.delete(j.k);szin.figuraKi(j.k);resztvevok.delete(j.k);if(v)figurak()},
      tovabb(){if(fazis==='tipp')kezd()},
      vege(){elo=false;v=null;szin.urit();document.body.classList.remove('renszarvas')}};
    if(opc.azonnal){api.ui.replaceChildren(hud,nagy);Promise.resolve().then(()=>{if(!elo)return;epit(0,{db:0,ido:1e9});kezd()})}
    else{epit(0,{db:0,ido:1e9});lap();api.H.zene('kivanunk');api.ismerteto('renszarvas')}
    return jat}};
