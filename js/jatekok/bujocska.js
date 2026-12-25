// „Ki van a hóemberben?”: a tér tele van egyforma hóemberrel, és néhányban ti bújtok meg. Mindenki egyszerre bújik és keres.
// Gyűjtés: ajándékra állva egy pillanat. Bökés: ha játékos volt benne, lelepleződik (+2), ha igazi hóember, a bökő bukik le egy időre.
import {Banda,SZ,W,H as TH} from './bujocska-logika.js';import {ujSorozat,hosszGombok,korVege} from '../sorozat.js';import {Szin} from './bujocska-szin.js';import {arckep} from '../allatok.js';import * as T from '../../vendor/three.module.js';
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../bujocska.css',import.meta.url);document.head.append(stilus);
const V=new T.Vector3(),GEPNEV=['Döme','Manci','Bubu'],GEPFAJ=['jegesmedve','egér','koala','tigris','nyuszi','medve','bagoly','pingvin'],GEPSZIN=['#8fe3ff','#ff9ed8','#c98a4b'];
// a szabály rajzban
const hoe=(x,y,s=1,be='')=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#14204a" stroke-width="2.5"><circle cy="22" r="19" fill="#fff"/><circle cy="-6" r="13" fill="#fff"/><path d="M-13-16H13M-8-16V-29H8V-16Z" fill="#22283e"/><circle cx="-4.5" cy="-8" r="1.2"/><circle cx="4.5" cy="-8" r="1.2"/><path d="M0-5L12-2L0-1Z" fill="#ff8a2b"/><path d="M-11 5Q0 11 11 5" fill="none" stroke="#e3283f" stroke-width="5"/>${be}</g>`,
  allat=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#14204a" stroke-width="2.5" fill="#f0a030"><path d="M-15-10L-13-27L-2-16ZM15-10L13-27L2-16Z"/><circle r="17"/><circle cx="-6" cy="-3" r="2.2" fill="#14204a"/><circle cx="6" cy="-3" r="2.2" fill="#14204a"/><path d="M-6 5Q0 12 6 5" fill="none"/></g>`,
  csom='<g stroke="#14204a" stroke-width="2.5"><rect x="-13" y="-11" width="26" height="22" rx="2" fill="#e3283f"/><path d="M0-11V11M-13 0H13" stroke="#ffe08a" stroke-width="5"/></g>',ujj='<path d="M0 8h16c3-5 7-7 12-7c4 0 4 5 0 5h22c6 0 6 7 0 7H34c5 1 4 6 0 6c3 1 3 6-1 6H18c-5 0-8-2-18-2Z" fill="#ffd9b0" stroke="#14204a" stroke-width="2.5" stroke-linejoin="round"/>';
const RAJZ=[[hoe(34,46,1)+hoe(80,46,1,'<circle cy="22" r="13" fill="#bfe0ff"/><g transform="translate(0 24) scale(.6)"><path d="M-15-10L-13-27L-2-16ZM15-10L13-27L2-16Z" fill="#f0a030"/><circle r="17" fill="#f0a030"/><circle cx="-6" cy="-3" r="2.4"/><circle cx="6" cy="-3" r="2.4"/></g>')+hoe(126,46,1),'Egy hóemberben bújsz meg. Sétálj úgy, mint a többi!'],
  [hoe(54,46,1)+`<g transform="translate(104 62) scale(1.5)">${csom}</g>`,'Állj az ajándékra, és a tiéd!'],
  [`<g transform="translate(4 34) scale(1.15)">${ujj}</g>`+allat(108,46,1.35)+'<g fill="#fff" stroke="#14204a" stroke-width="2"><circle cx="78" cy="78" r="7"/><circle cx="140" cy="76" r="8"/><circle cx="144" cy="26" r="6"/></g>','Gyanús valaki? Bökd meg! Két pont, ha játékos volt'],
  [hoe(118,46,1)+allat(44,46,1.2)+'<text x="70" y="30" font-size="30" font-weight="900" fill="#e3283f">!?</text>','Ha igazi hóember volt, te bukkansz elő: fuss!']];
const GYAKORLAS=30,KORPERC=4.5;let szin;
// a körök: minden pálya más, és más a csavar; 2 körös sorozatban az első kettő, 4 körösben az első négy jön
const KOROK=[{kod:'udvar',nev:'Téli udvar',leiras:'Gyűjts ajándékot, és bökd meg a gyanúsat!'},
  {kod:'szobor',nev:'Szoborjáték',leiras:'Ha megszólal a síp, állj meg! Aki mozdul, lebukik.'},
  {kod:'jeg',nev:'Korcsolyapálya',leiras:'Csúszik a jég: minden hóember tovább siklik.'},
  {kod:'ejjel',nev:'Éjszaka',leiras:'Sötét van, csak a vándorló lámpák fényében látni.'},
  {kod:'liget',nev:'Fenyőliget',leiras:'Fák között sétáltok, mögöttük el lehet tűnni.'},
  {kod:'finale',nev:'Nagy finálé',leiras:'Az aranyajándék hármat ér, és jön a hóvihar.'}];
export default{azon:'bujocska',nev:'Ki van a hóemberben?',leiras:'Bújj el a hóemberek között, gyűjts ajándékot, és bökd meg, aki gyanús! 2, 4 vagy 6 kör, mindig más csavarral.',min:1,letszam:n=>n<4?'Gépi játékosokkal kiegészítve':`Egyszerre mind a ${n} játékos`,
  elokeszit:()=>szin??=new Szin(),
  indit(api,opc={}){const ujSzin=!szin,S=szin??=new Szin(),el=api.el,H=api.H;S.urit();S.oldalt=!opc.azonnal;S.kamera();document.body.classList.add('bujj');
    let fazis='tipp',elo=true,b,arany=0,hatra=GYAKORLAS,kuldT=0,kozT=9,nagyT=0,utAj=0,mod=null,fogasok=0,sor=opc.sor||null,fenyT=0,viharT=0;const csavar=()=>sor?KOROK[sor.i].kod:'';const adat=new Map(),utAll=new Map(),jelT=new Map(),J=id=>api.jatekos(id),nev=id=>adat.get(id)?.nev||'Valaki';
    const hatr=el('i'),ido=el('div',{className:'bujido'},hatr),korsz=el('span',{className:'bujkorsz'}),hud=el('div',{className:'bujhud',hidden:true},korsz,el('span',{textContent:'☃️'}),ido,el('span',{textContent:'☀️'})),kartya=el('div',{className:'korkartya'}),sotet=el('canvas',{className:'bujsotet',width:640,height:360,hidden:true}),vihar=el('div',{className:'bujvihar'}),nagy=el('div',{className:'bujnagy'}),nap=el('div',{className:'bujnap'}),feny=el('div',{className:'bujfeny'});
    nap.innerHTML='<svg viewBox="0 0 200 200" aria-hidden="true"><g class="sug" fill="#ffc83d">'+[...Array(12)].map((_,i)=>`<path d="M92 26L100 2L108 26Z" transform="rotate(${i*30} 100 100)"/>`).join('')+'</g><circle cx="100" cy="100" r="62" fill="#ffdf5e" stroke="#ff9d2e" stroke-width="6"/><circle cx="80" cy="98" r="7" fill="#14204a"/><circle cx="112" cy="104" r="7" fill="#14204a"/><path d="M72 120Q92 146 116 126" fill="none" stroke="#14204a" stroke-width="6" stroke-linecap="round"/></svg>';
    const kiir=(s,ms=2600)=>{nagy.textContent=s;nagy.classList.add('v');nagyT=ms/1000};
    const felvesz=(id,o)=>adat.set(id,{id,nev:o.nev,faj:o.faj,szin:o.szin});
    const figurak=()=>{S.jatekosok(b.k.map(p=>{const a=adat.get(p.id);return{id:p.id,faj:a.faj,szin:a.szin,kulcs:a.faj+a.szin}}))};
    const lista=()=>{const js=api.bent().slice(0,api.HELY),l=js.map(j=>{felvesz(j.k,j);return{id:j.k,gep:!j.el}}),fogl=new Set(api.lista().map(j=>j.faj)),faj=GEPFAJ.filter(f=>!fogl.has(f));for(let i=0;l.length<4;i++){const id='#'+i;felvesz(id,{nev:GEPNEV[i],faj:faj[i]||GEPFAJ[i],szin:GEPSZIN[i]});l.push({id,gep:true})}return l};
    const uj=(gyak,helyek)=>{const l=lista();b=new Banda(gyak?l.filter(o=>!o.id.startsWith('#')):l,{gyak,helyek,csavar:gyak?'':csavar()});figurak();utAll.clear()};
    const mp=el('b',{textContent:GYAKORLAS}),gyak=el('div',{className:'bujgyak'},el('strong',{textContent:'GYAKORLÁS'}),el('span',{},'Az igazi játék ',mp,' másodperc múlva magától indul'));
    function lap(){document.body.classList.add('bujtipp');api.ui.replaceChildren(el('div',{className:'bujlap'},el('h2',{textContent:'Ki van a hóemberben?'}),el('div',{className:'bujkartyak'},...RAJZ.map(([r,s])=>{const d=el('div');d.innerHTML=`<svg viewBox="0 0 160 92" aria-hidden="true">${r}</svg>`;d.append(el('span',{textContent:s}));return d})),el('div',{className:'hosszgombok'},...hosszGombok(KORPERC,kezd).map((g,i)=>el('button',{className:i?'':'fo',textContent:g.f,onclick:g.t})))),gyak);api.ismerteto('bujocska',undefined,{lapon:true})}
    async function kezd(n=2){if(fazis!=='tipp')return;if(!api.bent().length){api.bemond('Előbb lépjen be valaki a telefonjával!');return}fazis='rajt';api.ismertetoVege();document.body.classList.remove('bujtipp');S.oldalt=false;S.kamera();sor??=ujSorozat(n);const kor=KOROK[sor.i];S.palya(kor.kod);korsz.textContent=`${sor.i+1}/${sor.n}`;sotet.hidden=kor.kod!=='ejjel';api.ui.replaceChildren(sotet,vihar,feny,nap,hud,nagy,kartya);b.aj=[];b.h=b.h.filter(a=>a.ki);for(const a of b.h)a.vx=a.vy=0;H.zeneAll();
      kartya.replaceChildren(el('small',{textContent:`${sor.i+1}. kör a ${sor.n}-ből`}),el('strong',{textContent:kor.nev}),el('span',{textContent:kor.leiras}),...(sor.i===sor.n-1?[el('em',{textContent:'Döntő: dupla pont!'})]:[]));
      if(!(await api.varj(500,()=>elo)))return;kartya.classList.add('v');H.hang('szan');api.narr('bj-kor-'+kor.kod,{fontos:true});if(!(await api.varj(5200,()=>elo)))return;kartya.classList.remove('v');await api.szamol(()=>elo);if(!elo)return;const helyek=new Map(b.k.filter(p=>p.a).map(p=>[p.id,{x:p.a.x,y:p.a.y,a:p.a.a}]));uj(false,helyek);for(const p of b.k)S.puff(p.a.x,p.a.y,26);H.hang('hoember');fazis='megy';hud.hidden=false;kozT=16;H.zene('csengo');if(csavar()==='ejjel')S.melegCel=0;kiir('Figyeld magad, melyik hóember vagy!',SZ.kever*1000-300);api.narr("bj-kever",{fontos:true})}
    const allapot=p=>fazis==='tipp'||fazis==='rajt'?'gyak':b.fz==='kever'?'kever':b.fz==='hajra'?'hajra':p.all==='repul'?'repul':p.a?.kint>0?'kint':'bent',hely=p=>p.a?[+(p.a.x/W).toFixed(3),+(p.a.y/TH).toFixed(3)]:undefined;
    function telefonok(dt){kuldT-=dt;const k=kuldT<=0;if(k)kuldT=.2;for(const p of b.k){const j=J(p.id);if(!j)continue;const a=allapot(p),m={};let kell=k;if(utAll.get(p.id)!==a){utAll.set(p.id,a);m.all=a;kell=true;if(a==='bent')m.rez=40}if(kell){const h=hely(p);if(h)m.p=h;api.uzen(j,m)}}}
    const szam=p=>api.uzen(J(p.id),{n:p.aj,rez:[30,30,50]});
    function esemenyek(){let puffHang=0;for(const e of b.esem.splice(0)){const p=e.id!=null&&b.j(e.id),j=p&&J(p.id);
      if(e.t==='bok'&&j)api.uzen(j,{hut:SZ.hut*1000});
      if(e.t==='sip'){H.hang('csipp');nagy.classList.add('all');kiir('ÁLLJ! Ne mozdulj!',SZ.turelem*1000+SZ.all*1000);api.narr('bj-sip',{fontos:true});for(const q of b.k)api.uzen(J(q.id),{sz:1,rez:[120,60,120]})}
      if(e.t==='mehet'){H.hang('rajt');nagy.classList.remove('all','v');for(const q of b.k)api.uzen(J(q.id),{sz:0})}
      if(e.t==='mozgott'){H.hang('kieses');S.csillag(e.x,e.y,20);api.uzen(j,{rez:[200,60,200]});kiir(`${nev(e.id)} megmozdult!`,2200);api.narr('bj-mozgott',{varva:true})}
      if(e.t==='arany'){H.hang('kor');kiir('Aranyajándék! Hármat ér!',2600);api.narr('bj-arany',{varva:true})}
      if(e.t==='vihar'){H.hang('szan');vihar.classList.add('v');viharT=3.2;kiir('Hóvihar!',2000);api.narr('bj-vihar',{varva:true})}
      if(e.t==='ajandek'){if(e.arany&&p)kiir(`${nev(e.id)} elvitte az aranyat!`,2000);H.hang(b.gyak||b.fz==='hajra'?'kor':'ajandek');S.csillag(e.x,e.y);if(p&&j)szam(p);if(b.fz!=='hajra'&&!b.gyak&&performance.now()-utAj>9000&&!H.beszel()&&api.narr('bj-ajandek',{esely:.35}))utAj=performance.now()}
      if(e.t==='fogas'){fogasok++;H.hang('ledol');S.szetesik(e.x,e.y);S.csillag(e.x,e.y,24);api.uzen(j,{rez:[90,40,200]});const q=b.j(e.ki);if(q)api.uzen(J(q.id),{f:q.fog,rez:[40,30,40,30,80]});kiir(`${nev(e.id)} volt benne!`,2300);if(!api.narr(fogasok===1?'bj-elso':'bj-fogas',{fontos:fogasok===1}))api.narr('bj-fogas',{varva:true,esely:.3});kozT=Math.max(kozT,7)}
      if(e.t==='teves'){H.hang('kieses');S.szetesik(e.x,e.y);S.puff(p.a.x,p.a.y,26);api.uzen(j,{rez:[200,60,200]});kiir(`Az igazi hóember volt! ${nev(e.id)}, fuss!`,2300);api.varj(350,()=>elo).then(o=>o&&H.hang('nevet'));api.narr('bj-teves');kozT=Math.max(kozT,7)}
      if(e.t==='lok'||e.t==='proba'){H.hang('puff');if(e.t==='lok')S.puff(e.x,e.y,12);else S.szetesik(e.x,e.y)}
      if(e.t==='vissza'){S.puff(e.x,e.y,30);H.hang('puff')}
      if(e.t==='bujik'){kiir('Elő az ajándékokkal, de feltűnés nélkül!',3000);api.narr('bj-bujik',{varva:true});H.hang('lendulet')}
      if(e.t==='olvad'){S.melegCel=1;nap.classList.add('v');feny.classList.add('v');kiir('Kisütött a nap! Olvadnak a hóemberek!',3800);api.narr('bj-olvad',{fontos:true});H.zene('csengo',1.2);kozT=11}
      if(e.t==='olvadt'){S.tocsaba(e.x,e.y);S.r.szor(V.set(e.x,2,-e.y),7,{szin:[0x9fd0ff,0xdff0ff],ero:3,fel:4,m:.2,elet:.7})}
      if(e.t==='hajra'){for(const a of b.h)S.szetesik(a.x,a.y);H.hang('hoember');H.hang('taps');kiir('Mindenki előbújt! Itt az ajándékeső!',4000);api.narr('bj-hajra',{fontos:true})}
      if(e.t==='vege')vege()}}
    async function vege(){fazis='kifut';mod='orom';nagy.classList.remove('all');vihar.classList.remove('v');for(const p of b.k)api.uzen(J(p.id),{sz:0});S.konfetti();H.zeneAll();H.hang('cel');H.hang('taps');kiir('Vége! Lássuk, ki mennyit gyűjtött!',2500);for(const p of b.k)api.uzen(J(p.id),{rez:200});if(!(await api.varj(2700,()=>elo)))return;
      fazis='osszes';hud.hidden=true;sotet.hidden=true;S.melegCel=0;nap.classList.remove('v');feny.classList.remove('v');nagy.classList.remove('v');const s=b.sorrend(),leg=[...s].sort((x,y)=>y.fog-x.fog)[0],bal=[...s].sort((x,y)=>y.tev-x.tev)[0];
      const megj=leg.fog>1?`A legjobb szimat: ${nev(leg.id)}, ${leg.fog} leleplezés.`:bal.tev>1?`${nev(bal.id)} ${bal.tev} ártatlan hóembert bökött meg.`:'';
      const r=korVege(api,sor,{korok:KOROK,megj,elo:()=>elo,lista:s.map(p=>{const j=J(p.id),a=adat.get(p.id);return{id:p.id,j:j||undefined,nev:a.nev,faj:a.faj,szin:a.szin,hely:p.hely,semmi:!b.pont(p),ertek:`🎁 ${p.aj}${p.fog?`  👉 ${p.fog}`:''}`}})});
      api.mindenNezet();H.zene('diszitsd');
      if(!r.vegso)api.narr('sor-koz',{fontos:true,felirat:false});
      else{S.konfetti();const gyz=r.l[0];if(r.elsok.length>1)api.narr('bj-dontetlen',{fontos:true,felirat:false})||api.vegszo('holtverseny');else if(!gyz.j)api.vegszo('gep','gep-nyert');else api.nevhang('nyer',gyz.nev)||api.narr('sor-bajnok',{fontos:true,felirat:false})}}
    // éjszaka: sötét lepel, rajta a vándorló lámpák fénykörei (a lebukottak körül is világos)
    const lampa=(c,x,y,r)=>{V.set(x,1,-y).project(S.cam);const px=(V.x+1)/2*c.canvas.width,py=(1-V.y)/2*c.canvas.height;V.set(x+r,1,-y).project(S.cam);const pr=Math.abs((V.x+1)/2*c.canvas.width-px),g=c.createRadialGradient(px,py,pr*.35,px,py,pr);g.addColorStop(0,'#000f');g.addColorStop(1,'#0000');c.fillStyle=g;c.beginPath();c.arc(px,py,pr,0,7);c.fill()};
    function ejszaka(dt){fenyT+=dt;const c=sotet.getContext('2d'),vil=b.fz==='olvad'?Math.max(0,1-(b.t-SZ.kever-SZ.bujik)/8):b.fz==='hajra'?0:1,m=Math.round(640/S.cam.aspect);if(sotet.height!==m)sotet.height=m;c.globalCompositeOperation='source-over';c.clearRect(0,0,640,m);c.fillStyle=`rgba(5,9,34,${.93*vil})`;c.fillRect(0,0,640,m);if(!vil)return;c.globalCompositeOperation='destination-out';
      for(let i=0;i<4;i++){const s=.11+i*.023,f=i*1.7;lampa(c,Math.sin(fenyT*s*2+f)*(W-3),Math.sin(fenyT*s*3.1+f*2.3)*(TH-2),4.4)}for(const a of b.h)if(a.kint>0)lampa(c,a.x,a.y,2.8);for(const o of b.aj)lampa(c,o.x,o.y,1.6)}
    const nezet=j=>{const p=b?.j(j.k);if(fazis==='osszes'||!p)return{v:'var',cim:fazis==='osszes'?'Elolvadt a hó!':'Mindjárt te jössz!',szoveg:fazis==='osszes'?'Nézd az eredményt a tévén!':'A következő körben te is játszol.'};return{v:'bujocska',azon:'bj',figura:arckep(j.faj,j.szin),all:allapot(p),p:hely(p),n:p.aj,f:p.fog}};
    // minden alak egyszer a videókártyára, hogy menet közben ne akadjon meg
    if(ujSzin){S.minta();S.r.szor(V.set(0,-9,0),1);const m=new T.WebGLRenderTarget(64,36);api.R.compile(S.sc,S.cam);api.R.setRenderTarget(m);api.R.render(S.sc,S.cam);api.R.setRenderTarget(null);m.dispose();S.urit()}
    const jat={sc:S.sc,cam:S.cam,get v(){return b},get fazis(){return fazis},get S(){return S},nezet,adat,
      frissit(dt){if(S.cam.aspect!==arany){S.kamera();arany=S.cam.aspect}const most=performance.now();if(fazis==='tipp'&&api.bent().length){hatra-=dt;mp.textContent=Math.max(1,Math.ceil(hatra));if(hatra<=0)kezd(2)}
        for(const p of b.k)if((p.mx||p.my)&&most-(jelT.get(p.id)||0)>1700)p.mx=p.my=0;
        if(fazis==='tipp'||fazis==='megy'){for(let d=Math.min(dt,.25);d>0&&!b.vege;d-=1/60)b.lep(Math.min(d,1/60));esemenyek();telefonok(dt)}
        if(nagyT>0&&(nagyT-=dt)<=0)nagy.classList.remove('v','all');if(viharT>0&&(viharT-=dt)<=0)vihar.classList.remove('v');if(!sotet.hidden&&b)ejszaka(Math.min(.05,dt));
        if(fazis==='megy'){hatr.style.transform=`scaleX(${Math.min(1,b.t/Banda.ossz)})`;kozT-=dt;if(kozT<=0){kozT=2;if(!H.beszel()&&!H.nevSzol()&&(b.fz==='bujik'||b.fz==='olvad')&&api.narr(b.fz==='olvad'?'bj-olvadas':'bj-kozbe'))kozT=10+Math.random()*7}}
        S.frissit(Math.min(.05,dt),b,mod);
        if(fazis!=='osszes')for(const p of b.k){if(!S.fejhely(p.id,V))continue;const a=adat.get(p.id),j=J(p.id);api.cimke(p.id,a.nev,a.szin,V,S.cam,{ki:j?!j.el:false,nagy:p.all==='repul'||p.a?.kint>0,j:b.k.length<9?j:null})}},
      uz(j,d){const p=b?.j(j.k);if(!p)return;if(d.a==='h'){const x=+d.x,y=+d.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;jelT.set(j.k,performance.now());b.irany(j.k,x,y)}if(d.a==='b'&&(fazis==='tipp'||fazis==='megy'))b.bok(j.k)},
      csatlakozott(j){if(fazis==='osszes'||fazis==='kifut')return;let p=b.j(j.k);felvesz(j.k,j);if(p)p.gep=false;else{if(b.k.length>=api.HELY)return;p=b.jon(j.k)}figurak();utAll.delete(j.k);api.nezet(j)},
      visszatert(j){jat.csatlakozott(j)},megszakadt(j){const p=b.j(j.k);if(p){p.mx=p.my=0;if(fazis==='megy')p.gep=true}},
      kilepett(j){b.elmegy(j.k);if(fazis!=='osszes')adat.delete(j.k);figurak()},tovabb(){if(fazis==='tipp')kezd(2)},vezeto:()=>fazis==='tipp'?hosszGombok(KORPERC,kezd):null,
      vege(){elo=false;S.urit();document.body.classList.remove('bujj','bujtipp')}};
    uj(true);if(opc.azonnal){b.aj=[];b.h=b.h.filter(a=>a.ki);Promise.resolve().then(()=>elo&&kezd(sor?.n))}else{lap();H.zene('kivanunk')}return jat}};
