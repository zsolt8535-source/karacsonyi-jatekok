// „Hógolyó-aknamező”: közös, nagy aknakereső. Mindenki egyszerre jár a táblán: koppintás = ásás, nyomva tartás = zászló,
// hógolyónál ügyességi próba a telefonon. Senki nem esik ki. Pontot a sorozat-modul ad körönként.
import {Mezo,IDO,PONT} from './aknakereso-logika.js';import {ujSorozat,hosszGombok,korVege} from '../sorozat.js';import {Szin} from './aknakereso-szin.js';import {arckep} from '../allatok.js';import * as T from '../../vendor/three.module.js';
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../aknakereso.css',import.meta.url);document.head.append(stilus);
const V=new T.Vector3(),GEPNEV=['Döme','Manci','Bubu'],GEPFAJ=['jegesmedve','egér','koala','tigris','nyuszi','medve','bagoly','pingvin'],GEPSZIN=['#8fe3ff','#ff9ed8','#c98a4b'];
const KORPERC=4.6;let szin;
const szoltMar=new Map();let utoljara=0;// a mesélő ne ismételje magát fél óra alatt
const KOROK=[{kod:'ret',nev:'Havas rét',leiras:'Ásd ki a számokat, és tűzz zászlót a rejtett hógolyókra!',hud:'Koppints: ásás · Tartsd: zászló'},
  {kod:'pingvin',nev:'Pingvinjárat',leiras:'Hason csúszó pingvinek járnak a táblán. Ne állj az útjukba!',hud:'Vigyázz a pingvinekkel!'},
  {kod:'jeg',nev:'Tükörjég',leiras:'Csúszik a tábla: jó mezőn kell megállni!',hud:'Csúszik! Állj meg a jó mezőn'},
  {kod:'ejjel',nev:'Zseblámpák',leiras:'Sötét van: csak a saját lámpád körül látod a számokat.',hud:'Csak a lámpák körül látni'},
  {kod:'friss',nev:'Havazás',leiras:'A friss hó belepi a régi számokat. Jegyezd meg őket!',hud:'Jegyezd meg a számokat!'},
  {kod:'finale',nev:'Aranymező',leiras:'Több a hógolyó, jön a pingvin, és arany lapul a hó alatt.',hud:'Az arany hó öt pontot ér'}];
const hoe=(x,y)=>`<g transform="translate(${x} ${y})" stroke="#14204a" stroke-width="3"><circle r="15" fill="#fff"/></g>`,mezo=(x,y,sz,c='#fff')=>`<rect x="${x}" y="${y}" width="34" height="34" rx="6" fill="${c}" stroke="#14204a" stroke-width="3"/>`+(sz?`<text x="${x+17}" y="${y+26}" text-anchor="middle" font-size="25" font-weight="900" fill="#1d5fd6">${sz}</text>`:'');
const RAJZ=[[mezo(26,10,1)+mezo(62,10,'','#cfe0ff')+mezo(98,10,1)+mezo(62,48,2)+'<circle cx="79" cy="27" r="9" fill="#f0a030" stroke="#14204a" stroke-width="3"/>','Jobb hüvelykkel sétálsz a táblán'],
  [mezo(20,28,'','#cfe0ff')+'<path d="M70 46h18" stroke="#14204a" stroke-width="5"/><path d="M96 46l-12-9v18Z" fill="#14204a"/>'+mezo(108,28,2),'Koppints: ásol a lábad alatt'],
  [mezo(24,10,1)+mezo(60,10,1)+mezo(96,10,1)+mezo(24,46,1)+mezo(60,46,'','#cfe0ff')+mezo(96,46,1)+hoe(77,63),'A szám: ennyi hógolyó rejtőzik a szomszédban'],
  [mezo(42,30,'','#cfe0ff')+'<path d="M84 78V10" stroke="#5a3a2c" stroke-width="5"/><path d="M86 12l36 11-36 11Z" fill="#e8384f" stroke="#14204a" stroke-width="3"/>','Tartsd nyomva: zászló a hógolyóra, +4']];

export default{azon:'aknakereso',nev:'Hógolyó-aknamező',leiras:'Közös aknakereső: sétálj a nagy táblán, áss, és tűzz zászlót a hógolyókra! Aki mellényúl, kap egyet a nyakába. 2, 4 vagy 6 kör.',min:1,letszam:n=>n<3?'Gépi ellenfelekkel kiegészítve':`Egyszerre mind a ${n} játékos`,
  elokeszit:()=>szin??=new Szin(),
  indit(api,opc={}){const ujSzin=!szin,S=szin??=new Szin(),el=api.el,H=api.H;S.urit();S.oldalt=!opc.azonnal;S.kamera();document.body.classList.add('akna');
    let fazis='tipp',elo=true,b,arany=0,hatra=45,kuldT=0,nagyT=0,kozT=25,pontT=0,mod=null,sor=opc.sor||null,cserT=0,hajra=false,fenyT=0;const adat=new Map(),utAll=new Map(),jelT=new Map(),J=id=>api.jatekos(id),nev=id=>adat.get(id)?.nev||'Valaki';
    const hatr=el('i'),ido=el('div',{className:'akido'},hatr),korsz=el('span',{className:'akkor'}),cimk=el('b'),marad=el('span',{className:'akmarad'}),mpk=el('span',{className:'akmp'}),hud=el('div',{className:'akhud',hidden:true},korsz,cimk,ido,marad,mpk),kartya=el('div',{className:'korkartya'}),sotet=el('canvas',{className:'aksotet',width:640,height:360,hidden:true}),nagy=el('div',{className:'aknagy'}),tabla=el('div',{className:'aktabla',hidden:true}),lebego=el('div',{className:'aklebeg'});
    const szol=(cs,o={},mp=80)=>{const t=performance.now();if(t-(szoltMar.get(cs)??-1e9)<mp*1000||t-utoljara<11000)return false;if(!api.narr(cs,o))return false;szoltMar.set(cs,t);utoljara=t;return true};
    const kiir=(s,ms=2400)=>{nagy.textContent=s;nagy.classList.add('v');nagyT=ms/1000};
    const felvesz=(id,o)=>adat.set(id,{id,nev:o.nev,faj:o.faj,szin:o.szin});
    const figurak=()=>{S.jatekosok(b.k.map(p=>{const a=adat.get(p.id);return{id:p.id,faj:a.faj,szin:a.szin,kulcs:a.faj+a.szin}}))};
    const lista=gep=>{const js=api.bent().slice(0,api.HELY),l=js.map(j=>{felvesz(j.k,j);return{id:j.k,gep:!j.el}});if(gep){const fogl=new Set(api.lista().map(j=>j.faj)),faj=GEPFAJ.filter(f=>!fogl.has(f));for(let i=0;l.length<3;i++){const id='#'+i;felvesz(id,{nev:GEPNEV[i],faj:faj[i]||GEPFAJ[i],szin:GEPSZIN[i]});l.push({id,gep:true})}}return l};
    const uj=(gyak,palya)=>{b=new Mezo(lista(!gyak),{gyak,palya});figurak();utAll.clear();S.ujTabla()};
    const mp=el('b',{textContent:hatra}),gyak=el('div',{className:'akgyak'},el('strong',{textContent:'GYAKORLÁS'}),el('span',{},'Az igazi játék ',mp,' másodperc múlva magától indul'));
    function lap(){document.body.classList.add('aktipp');api.ui.replaceChildren(el('div',{className:'aklap'},el('h2',{textContent:'Hógolyó-aknamező'}),el('div',{className:'akkartyak'},...RAJZ.map(([r,s])=>{const d=el('div');d.innerHTML=`<svg viewBox="0 0 160 92" aria-hidden="true">${r}</svg>`;d.append(el('span',{textContent:s}));return d})),el('div',{className:'hosszgombok'},...hosszGombok(KORPERC,kezd).map((g,i)=>el('button',{className:i?'':'fo',textContent:g.f,onclick:g.t})))),gyak,lebego);api.ismerteto('aknakereso',undefined,{lapon:true})}
    async function kezd(n=2){if(fazis!=='tipp')return;if(!api.bent().length){api.bemond('Előbb lépjen be valaki a telefonjával!');return}fazis='rajt';api.ismertetoVege();document.body.classList.remove('aktipp');S.oldalt=false;S.kamera();sor??=ujSorozat(n);const kor=KOROK[sor.i];S.palya(kor.kod);uj(false,kor.kod);korsz.textContent=`${sor.i+1}/${sor.n}`;cimk.textContent=kor.hud;sotet.hidden=kor.kod!=='ejjel';api.ui.replaceChildren(sotet,lebego,hud,tabla,nagy,kartya);H.zeneAll();
      kartya.replaceChildren(el('small',{textContent:`${sor.i+1}. kör a ${sor.n}-ből`}),el('strong',{textContent:kor.nev}),el('span',{textContent:kor.leiras}),...(sor.i===sor.n-1?[el('em',{textContent:'Döntő: dupla pont!'})]:[]));
      if(!(await api.varj(500,()=>elo)))return;kartya.classList.add('v');H.hang('szan');api.narr('ak-kor-'+kor.kod,{fontos:true});if(!(await api.varj(6200,()=>elo)))return;kartya.classList.remove('v');await api.szamol(()=>elo);if(!elo)return;H.hang('rajt');fazis='megy';hud.hidden=false;tabla.hidden=false;kozT=25;H.zene('csengo')}
    const allapot=p=>fazis==='rajt'?'rajt':p.all==='zar'?'zar':p.all==='kabult'?'kabult':'jatek';
    // a telefon kis térképe: 5×5 mező a játékos körül. # hó, z zászló, x felrobbant, 0..8 szám, - a táblán kívül
    const kornyek=p=>{const c=b.cella(p.x,p.y);if(!c)return'';let s='';for(let dj=2;dj>=-2;dj--)for(let di=-2;di<=2;di++){const i=c.i+di,j=c.j+dj,q=i>=0&&j>=0&&i<b.n&&j<b.m?b.c[j*b.n+i]:null;s+=!q?'-':q.zaszlo?'z':!q.nyitva?(q.arany?'a':'#'):q.akna?'x':q.szam}return s};
    function telefonok(dt){kuldT-=dt;if(kuldT>0)return;kuldT=.15;for(const p of b.k){const j=J(p.id);if(!j)continue;const a=allapot(p),t=kornyek(p),n=Math.round(p.pont),r=utAll.get(p.id)||{},m={};let kell=false;if(r.a!==a){m.all=a;kell=true;if(a==='zar')m.rez=[60,40,60]}if(r.t!==t){m.ter=t;kell=true}if(r.n!==n){m.n=n;kell=true}if(kell){api.uzen(j,m);utAll.set(p.id,{a,t,n})}}}
    function felszall(x,y,s,c){V.set(x,2,-y).project(S.cam);const d=el('b',{textContent:s,className:c||''});d.style.left=(V.x+1)*50+'%';d.style.top=(1-V.y)*50+'%';lebego.append(d);setTimeout(()=>d.remove(),900)}
    function esemenyek(){for(const e of b.esem.splice(0)){const j=e.id!=null&&J(e.id);
      if(e.t==='as'){S.asas(e.x,e.y);if(pontT<=0){H.hang('dobas');pontT=.12}}
      if(e.t==='pont'){if(e.n>0&&e.ok!=='tabla')felszall(e.x,e.y,'+'+e.n,e.ok==='arany'||e.ok==='zaszlo'?'nagy':'');else if(e.n<0)felszall(e.x,e.y,e.n,'rossz')}
      if(e.t==='nyit'){H.hang(e.db>5?'kor':'ajandek');if(e.db>5){S.puff(e.x,e.y,22);szol('ak-folt',{varva:true})}api.uzen(j,{rez:25})}
      if(e.t==='akna'){H.hang('dobperges');api.uzen(j,{zar:1})}
      if(e.t==='hatastalan'){H.hang('cel');S.szikra(e.x,e.y,1.5,26);api.uzen(j,{rez:[30,30,30,30,90],jo:1});szol('ak-hatastalan',{varva:true},45)}
      if(e.t==='bumm'){H.hang('hoember');H.hang('puff');S.bumm(e.x,e.y);api.uzen(j,{rez:[220,60,260],bumm:1});kiir(`PUFF! ${nev(e.id)} kapott egyet a nyakába!`,2000);if(!b.gyak)api.varj(500,()=>elo).then(o=>o&&H.hang('nevet'));szol('ak-bumm',{varva:true},35)}
      if(e.t==='zaszlo'){if(e.jo){H.hang('kor');S.szikra(e.x,e.y,1.5,14);api.uzen(j,{rez:[40,40,80],jo:1});szol('ak-zaszlo',{varva:true},60)}else{H.hang('kieses');S.asas(e.x,e.y);api.uzen(j,{rez:[200,60,200],teved:1});szol('ak-teves',{varva:true},60)}}
      if(e.t==='ures')api.uzen(j,{rez:15});
      if(e.t==='arany'){H.hang('kor');S.szikra(e.x,e.y,2,40);kiir(`${nev(e.id)} aranyat talált!`,2200);szol('ak-arany',{varva:true},60)}
      if(e.t==='pingvin'){H.hang('kieses');S.puff(e.x,e.y,18);api.uzen(j,{rez:[150,50,150]});szol('ak-pingvin',{varva:true},60)}
      if(e.t==='ho'){H.hang('szan');for(const c of e.l)S.puff(c.x,c.y,7);kiir('Friss hó esett a számokra!',1800);szol('ak-ho',{varva:true},90)}
      if(e.t==='tabla'){H.hang('taps');S.unnep();kiir(`Megtisztítottátok a táblát! Mindenkinek +${PONT.tabla}`,2500);szol('ak-tabla',{varva:true},200)}
      if(e.t==='ujtabla'){H.hang('ajandek');S.ujTabla();utAll.clear()}
      if(e.t==='fok'){H.hang('kor')}
      if(e.t==='vege')vege()}}
    async function vege(){fazis='kifut';mod='orom';hud.hidden=true;tabla.hidden=true;sotet.hidden=true;S.unnep();H.zeneAll();H.hang('cel');H.hang('taps');kiir('Vége a körnek!',2500);for(const p of b.k)api.uzen(J(p.id),{rez:200,all:'vege'});if(!(await api.varj(2700,()=>elo)))return;
      fazis='osszes';nagy.classList.remove('v');const s=b.sorrend(),leg=[...s].sort((x,y)=>y.bumm-x.bumm)[0],esz=[...s].sort((x,y)=>y.zaszlok-x.zaszlok)[0];
      const megj=esz.zaszlok>2?`A legjobb orr: ${nev(esz.id)}, ${esz.zaszlok} telitalálat zászló.`:leg.bumm>1?`Legtöbbször ${nev(leg.id)} kapott a nyakába: ${leg.bumm}×.`:'';
      const r=korVege(api,sor,{korok:KOROK,megj,elo:()=>elo,lista:s.map(p=>{const j=J(p.id),a=adat.get(p.id);return{id:p.id,j:j||undefined,nev:a.nev,faj:a.faj,szin:a.szin,hely:p.hely,semmi:!p.pont,ertek:`🚩 ${p.zaszlok+p.hat}${p.bumm?`  💥 ${p.bumm}`:''}`}})});
      api.mindenNezet();H.zene('diszitsd');
      if(!r.vegso)api.narr('sor-koz',{fontos:true,felirat:false});
      else{S.unnep();const gyz=r.l[0];if(r.elsok.length>1)api.vegszo('holtverseny');else if(!gyz.j)api.vegszo('gep','gep-nyert');else api.nevhang('nyer',gyz.nev)||api.narr('sor-bajnok',{fontos:true,felirat:false})}}
    function allas(dt){if((cserT-=dt)>0)return;cserT=.4;marad.textContent=`❄ ${b.maradt}`;const s=b.sorrend().slice(0,4);tabla.replaceChildren(...s.map(p=>{const a=adat.get(p.id),d=el('div',{},el('small',{textContent:p.hely+'.'}),el('span',{textContent:a.nev}),el('b',{textContent:Math.round(p.pont)}));d.style.setProperty('--c',a.szin);return d}))}
    // éjszaka: sötét lepel, minden játékos körül lámpafény
    const lampa=(c,x,y,r)=>{V.set(x,.3,-y).project(S.cam);const px=(V.x+1)/2*c.canvas.width,py=(1-V.y)/2*c.canvas.height;V.set(x+r,.3,-y).project(S.cam);const pr=Math.abs((V.x+1)/2*c.canvas.width-px),g=c.createRadialGradient(px,py,pr*.55,px,py,pr);g.addColorStop(0,'#000f');g.addColorStop(1,'#0000');c.fillStyle=g;c.beginPath();c.arc(px,py,pr,0,7);c.fill()};
    function ejszaka(dt){fenyT+=dt;const c=sotet.getContext('2d'),m=Math.round(640/S.cam.aspect);if(sotet.height!==m)sotet.height=m;c.globalCompositeOperation='source-over';c.clearRect(0,0,640,m);c.fillStyle='rgba(5,9,34,.93)';c.fillRect(0,0,640,m);c.globalCompositeOperation='destination-out';
      for(const p of b.k)lampa(c,p.x,p.y,b.a*(b.k.length>7?1.55:2));for(let i=0;i<2;i++)lampa(c,Math.sin(fenyT*.23+i*3.1)*11,Math.sin(fenyT*.31+i*2)*5,3.2)}
    const nezet=j=>{const p=b?.j(j.k);if(fazis==='osszes'||!p)return{v:'var',cim:fazis==='osszes'?'Vége a körnek!':'Mindjárt te jössz!',szoveg:fazis==='osszes'?'Nézd az eredményt a tévén!':'A következő körben te is játszol.'};return{v:'aknakereso',azon:'ak',figura:arckep(j.faj,j.szin),szin:j.szin,all:allapot(p),ter:kornyek(p),n:Math.round(p.pont)}};
    if(ujSzin){S.minta(true);S.r.szor(V.set(0,-9,0),1);const m=new T.WebGLRenderTarget(64,36);api.R.compile(S.sc,S.cam);api.R.setRenderTarget(m);api.R.render(S.sc,S.cam);api.R.setRenderTarget(null);m.dispose();S.urit()}
    const jat={sc:S.sc,cam:S.cam,get v(){return b},get fazis(){return fazis},get S(){return S},nezet,adat,
      frissit(dt){if(S.cam.aspect!==arany){S.kamera();arany=S.cam.aspect}const most=performance.now();if(fazis==='tipp'&&api.bent().length){hatra-=dt;mp.textContent=Math.max(1,Math.ceil(hatra));if(hatra<=0)kezd(2)}
        for(const p of b.k)if(!p.gep&&(p.mx||p.my)&&most-(jelT.get(p.id)||0)>1700)p.mx=p.my=0;pontT-=dt;
        if(fazis==='tipp'||fazis==='megy'){for(let d=Math.min(dt,.25);d>1e-4&&!b.vege;d-=1/60)b.lep(Math.min(d,1/60));esemenyek();if(fazis==='tipp'||fazis==='megy')telefonok(dt)}else if(fazis==='rajt')telefonok(dt);
        if(nagyT>0&&(nagyT-=dt)<=0)nagy.classList.remove('v');
        if(fazis==='megy'){hatr.style.transform=`scaleX(${Math.min(1,b.t/b.ido)})`;const h=Math.max(0,Math.ceil(b.ido-b.t));mpk.textContent=`${h/60|0}:${String(h%60).padStart(2,'0')}`;allas(dt);if(!hajra&&h<=20){hajra=true;kiir('Utolsó húsz másodperc!',1800);szol('ak-hajra',{fontos:true},200)}kozT-=dt;if(kozT<=0){kozT=3;if(!H.beszel()&&!H.nevSzol()&&szol('ak-kozbe',{},55))kozT=50+Math.random()*25}}
        S.frissit(Math.min(.05,dt),b,mod);if(!sotet.hidden&&fazis==='megy')ejszaka(Math.min(.05,dt));
        if(fazis!=='osszes'&&!kartya.classList.contains('v'))for(const p of b.k){if(!S.fejhely(p.id,V))continue;const a=adat.get(p.id),j=J(p.id);api.cimke(p.id,a.nev,a.szin,V,S.cam,{ki:j?!j.el:false,nagy:p.all==='zar',j:b.k.length<9?j:null})}},
      uz(j,d){const p=b?.j(j.k);if(!p)return;if(d.a==='h'){const x=+d.x,y=+d.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;jelT.set(j.k,performance.now());b.irany(j.k,x,y)}if(fazis!=='tipp'&&fazis!=='megy')return;if(d.a==='as')b.as(j.k);if(d.a==='zl')b.zaszlo(j.k);if(d.a==='zar'&&Number.isFinite(+d.v))b.zar(j.k,+d.v)},
      csatlakozott(j){if(fazis==='osszes'||fazis==='kifut')return;let p=b.j(j.k);felvesz(j.k,j);if(p)p.gep=false;else{if(b.k.length>=api.HELY)return;p=b.jon(j.k)}figurak();utAll.delete(j.k);api.nezet(j)},
      visszatert(j){jat.csatlakozott(j)},megszakadt(j){const p=b.j(j.k);if(p){p.mx=p.my=0;if(fazis==='megy')p.gep=true}},
      kilepett(j){b.elmegy(j.k);if(fazis!=='osszes')adat.delete(j.k);figurak()},tovabb(){if(fazis==='tipp')kezd(2)},vezeto:()=>fazis==='tipp'?hosszGombok(KORPERC,kezd):null,
      vege(){elo=false;S.urit();document.body.classList.remove('akna','aktipp')}};
    S.palya('ret');uj(true,'ret');if(opc.azonnal){Promise.resolve().then(()=>elo&&kezd(sor?.n))}else{lap();H.zene('kivanunk')}return jat}};
