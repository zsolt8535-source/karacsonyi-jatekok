// „Ne ébreszd fel a Mikulást!”: a Mikulás a fotelben horkol, a család ajándékért lopakodik. Aki mozog, amikor kinyitja a szemét, pórul jár,
// de senki nem esik ki. Egyetlen gomb: nyomva lopakodik, elengedve megdermed; a kupacnál tovább nyomva többet vesz fel, de lassabb lesz.
import {Este,SZ} from './mikulas-logika.js';import {Szin} from './mikulas-szin.js';import {Beszelo,zorej,elotolt} from './mikulas-hang.js';import * as T from '../../vendor/three.module.js';import {arckep} from '../allatok.js';
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../mikulas.css',import.meta.url);document.head.append(stilus);
const PONT=[10,7,5,3,2,2,2,1],V=new T.Vector3(),SZEM='<svg viewBox="0 0 100 56"><path d="M3 28Q50-20 97 28Q50 76 3 28Z" fill="#fff" stroke="#14204a" stroke-width="5"/><circle cx="50" cy="28" r="17" fill="#2f6fb0"/><circle cx="50" cy="28" r="9" fill="#14204a"/><circle cx="56" cy="21" r="4.5" fill="#fff"/></svg>';
// a szabály rajzban: nyom → lopakodik, elenged → szobor, nyitott szem → állj, több csomag → lassabb
const mancs=(x,y,sz)=>`<g transform="translate(${x} ${y})" fill="${sz}" stroke="#14204a" stroke-width="2.5"><ellipse rx="11" ry="14" cy="8"/><circle cx="-11" cy="-9" r="5"/><circle cx="-3.5" cy="-14" r="5"/><circle cx="5" cy="-14" r="5"/><circle cx="12" cy="-8" r="5"/></g>`,
  tel=(ny)=>`<rect x="14" y="8" width="44" height="78" rx="8" fill="#14204a"/><rect x="19" y="14" width="34" height="66" rx="4" fill="${ny?'#f5a623':'#2faa5e'}"/><path d="M${ny?'36 44':'62 58'}q-6 0-6 7v14q0 14 14 14h10q12 0 12-14V${ny?62:74}q0-6-6-6H${ny?44:70}V${ny?50:64}q0-6-8-6" fill="#ffd9b0" stroke="#14204a" stroke-width="3"/>`,
  csg=(x,y,c)=>`<g transform="translate(${x} ${y})"><rect x="-13" y="-11" width="26" height="22" rx="2" fill="${c}" stroke="#14204a" stroke-width="2.5"/><path d="M0-11V11M-13 0H13" stroke="#ffe08a" stroke-width="5"/></g>`;
const RAJZ=[[tel(1)+mancs(98,58,'#fff')+mancs(130,34,'#fff'),'Nyomva tartod: lopakodsz'],[tel(0)+'<rect x="96" y="22" width="16" height="50" rx="4" fill="#d8344a" stroke="#14204a" stroke-width="3"/><rect x="122" y="22" width="16" height="50" rx="4" fill="#d8344a" stroke="#14204a" stroke-width="3"/>','Elengeded: megdermedsz'],
  ['<rect x="6" y="6" width="148" height="80" rx="40" fill="#e3283f"/><g transform="translate(26 16) scale(1.08)">'+SZEM.replace(/<\/?svg[^>]*>/g,'')+'</g>','Ha felébred, ne mozdulj!'],[csg(36,72,'#2f7fe0')+csg(92,72,'#d8263f')+csg(92,49,'#2fa35a')+csg(92,26,'#9b4fd0')+'<text x="110" y="82" font-size="40">🐌</text>','Többet viszel: lassabb vagy']];
// ennyi másodperc gyakorlás után az este magától elindul, hogy senki ne ragadjon a kezdőképen (ott a Mikulás nem ébred fel)
const GYAKORLAS=30;
let szin;
export default{azon:'mikulas',nev:'Ne ébreszd fel a Mikulást!',leiras:'Lopakodj az ajándékokért, és dermedj meg, ha a Mikulás felébred!',min:1,letszam:n=>n<2?'Egyedül is megy':'Mindenki egyszerre',
  elokeszit:()=>{elotolt();return szin??=new Szin()},
  indit(api,opc={}){const S=szin??=new Szin(),el=api.el,B=new Beszelo(api),H=api.H;S.urit();S.oldalt=!opc.azonnal;S.kamera();document.body.classList.add('mikulasj');
    let fazis='tipp',elo=true,este,mod={},kozT=0,utMozgas=0,lekoszont=new Set(),arany=0,lab=0,elsoVolt=false,fok=null,hatra=GYAKORLAS;const jelT=new Map();
    const zor=(n,e)=>zorej(H,n,e);S.hang=n=>{if(fazis==='osszes')return;const e=B.beszel?.45:1;if(n==='be'||n==='ki')zor(n,e);else zor(n)};
    const ido=el('i'),sav=el('div',{className:'mido'},ido),hud=el('div',{className:'mhud',hidden:true},el('span',{textContent:'😴'}),sav,el('span',{textContent:'🕛'})),vign=el('div',{className:'mvign'}),allj=el('div',{className:'mallj'});allj.innerHTML=SZEM+'<span>ÁLLJ!</span>';
    const figurak=()=>S.jatekosok(este.k.map(p=>({id:p.id,faj:api.jatekos(p.id)?.faj,szin:api.jatekos(p.id)?.szin})).filter(p=>p.faj));
    const uj=o=>{este=new Este(api.bent().slice(0,api.HELY).map(j=>j.k),o);figurak()};
    const ebredJel=b=>{vign.classList.toggle('v',b);allj.classList.toggle('v',b)};
    const mp=el('b',{textContent:GYAKORLAS}),gyak=el('div',{className:'mgyak'},el('strong',{textContent:'GYAKORLÁS: a Mikulás még nem ébred fel'}),el('span',{},'Az igazi játék ',mp,' másodperc múlva magától indul'));
    // --- kezdőkép: szabály rajzban; közben már lehet gyakorolni, a Mikulás ilyenkor mélyen alszik
    function lap(){document.body.classList.add('mtipp');api.ui.replaceChildren(el('div',{className:'mlap'},el('h2',{textContent:'Ne ébreszd fel a Mikulást!'}),el('div',{className:'mkartyak'},...RAJZ.map(([r,s])=>{const d=el('div');d.innerHTML=`<svg viewBox="0 0 160 92" aria-hidden="true">${r}</svg>`;d.append(s);return d})),el('div',{className:'gombok'},el('button',{className:'fo',textContent:'Indulhat!',onclick:()=>kezd()}))),gyak);
      const ms=B.mond('bevezeto');api.varj(ms+400,()=>elo&&fazis==='tipp').then(o=>{if(o)B.mond('szabaly')})}
    async function kezd(){if(fazis!=='tipp')return;if(!api.bent().length){document.body.classList.remove('mtipp');api.bemond('Előbb lépjen be valaki a telefonjával!');return}fazis='rajt';S.oldalt=false;S.kamera();document.body.classList.remove('mtipp');B.allj();api.ui.replaceChildren(vign,allj,hud);uj();hud.hidden=false;api.mindenNezet();
      const ms=B.mond(opc.azonnal?'ujra':'rajt',{fontos:true});if(!(await api.varj(ms+150,()=>elo)))return;await api.szamol(()=>elo);if(!elo)return;fazis='megy';kozT=9;utMozgas=0}
    function esemenyek(){const leb=[];for(const e of este.esem.splice(0)){const j=e.id&&api.jatekos(e.id),f=e.id&&S.f.get(e.id);
      if(e.t==='felvett'){H.hang('ajandek');api.uzen(j,{n:e.n,rez:20});if(e.n===SZ.max&&!este.gyakorlo)B.mond('moho')}
      if(e.t==='leadott'){H.hang('kor');S.orom(e.id);S.r.szor(V.set(f?.xe||0,1.5,f?.zk+1||9),12,{szin:[0xffd860,0xfff2b0],ero:3,fel:6,m:.16,elet:.9});api.uzen(j,{n:0,le:e.n,rez:[40,30,60]});if(!este.gyakorlo){if(!elsoVolt){elsoVolt=true;B.mond('elso')}else if(e.n>=SZ.max)B.mond('nagyfogas')}}
      if(e.t==='ebred'){zor('ebred');ebredJel(true);fok=null;B.mond('ebred',{fontos:true,felirat:false})}
      if(e.t==='vaklarma'){zor('hm');if(!B.beszel)B.mond(Math.random()<.5?'miki-alom':'vaklarma')}
      if(e.t==='lebukott'){leb.push(e);S.hatas(e.id,e.f,e.n);fok=f?.hely.position.x??null;api.uzen(j,{n:0,hat:e.f,rez:[90,50,140]})}
      if(e.t==='magahoz'&&j)api.uzen(j,{hat:null});
      if(e.t==='visszaalszik'){ebredJel(false);fok=null;kozT=Math.max(kozT,4);if(!e.lebukott.length)B.mond(Math.random()<.25?'miki-ebred':'megusztak')}
      if(e.t==='ejfel')vege()}
      if(leb.length){const f=leb[0].f;if(!lekoszont.has(este.ebredes)){lekoszont.add(este.ebredes);if(f==='tusszentes'){S.tusszent();zor('hapci')}else zor(f==='zokni'?'suhan':'papir');api.varj(f==='tusszentes'?1000:650,()=>elo&&fazis==='megy').then(o=>{if(!o)return;H.hang('nevet');B.mond(este.k.filter(p=>p.ved===este.ebredes).length>=Math.max(3,este.k.length*.6)?'sokan':f,{fontos:true})})}}}
    async function vege(){fazis='ejfel';ebredJel(false);for(const p of este.k){p.nyom=p.megy=false;api.uzen(api.jatekos(p.id),{n:0,hat:null})}zor('bimm');const s=este.sorrend(),legjobb=s[0]?.raktar||0;mod={vege:false,m:{a:'nez',t:0,ig:9}};
      let ms=B.mond('ejfel',{fontos:true});if(!(await api.varj(Math.max(ms,2600)+200,()=>elo)))return;mod.vege=true;S.unnep();H.hang('taps');H.zene('kivanunk');ms=B.mond('miki-vege',{fontos:true});if(!(await api.varj(Math.max(ms,2200)+300,()=>elo)))return;
      fazis='osszes';hud.hidden=true;B.allj();const elsok=s.filter(p=>p.hely===1);
      const sorok=s.map(p=>{const j=api.jatekos(p.id);if(!j)return null;const pont=p.raktar?PONT[Math.min(p.hely-1,7)]:1;api.pontot(j,pont);return{nev:j.nev,j,faj:j.faj,szin:j.szin,hely:p.hely,pont,ertek:p.raktar+' ajándék'}}).filter(Boolean);
      api.eredmeny({cim:legjobb?elsok.length>1?'Holtverseny az élen!':'A leghalkabb lopakodó: '+(sorok[0]?.nev||''):'Az ajándékok még a kupacban vannak',sorok,megj:'Minden hazavitt ajándék számít; ami éjfélkor a kézben maradt, az nem.',gombok:[{f:'Még egyszer',t:()=>api.ujra({azonnal:true})},{f:'Vissza a menübe',t:api.menu}]});api.mindenNezet();
      const nevs=legjobb&&elsok.length===1&&api.nevhang('nyer',sorok[0]?.nev);if(!nevs)B.mond(!legjobb?'ures':elsok.length>1?'dontetlen':'gyoztes',{fontos:true,felirat:false})}
    // --- a mesélő: időpontokhoz kötött mondatok, közben vicces beszólások, ha épp nyugalom van
    const MIKOR=[[.5,'felido'],[.72,'hajra'],[.93,'tizmp']];let kovMikor=0;
    function mesel(dt){const h=este.t/este.ido,al=este.m.a==='alszik';if(kovMikor<3&&h>=MIKOR[kovMikor][0]&&al&&!B.beszel)B.mond(MIKOR[kovMikor++][1]);utMozgas=este.k.some(p=>p.megy||p.hat)?0:utMozgas+dt;if(utMozgas>9&&al&&B.mond('tetlen'))utMozgas=-8;
      kozT-=dt;if(kozT<=0&&al&&este.m.t>.8&&este.m.ig-este.m.t>2&&!B.beszel){B.mond('kozbe');kozT=13+Math.random()*9}}
    const nezet=j=>fazis==='osszes'?{v:'var',cim:'Éjfél van!',szoveg:'Ügyesen lopakodtál! Nézd a tévét.'}:{v:'mikulas',azon:'mi',gyak:fazis==='tipp'&&!opc.azonnal,max:SZ.max,n:este.j(j.k)?.n||0,figura:arckep(j.faj,j.szin)};
    const jat={sc:S.sc,cam:S.cam,get v(){return este},get fazis(){return fazis},get S(){return S},B,nezet,
      frissit(dt){if(S.cam.aspect!==arany){S.kamera();arany=S.cam.aspect}const most=performance.now();
        // a visszaszámlálás szünetben áll (ilyenkor nincs frissit), és amíg senki nincs bent
        if(fazis==='tipp'&&api.bent().length){hatra-=dt;mp.textContent=Math.max(1,Math.ceil(hatra));if(hatra<=0)kezd()}
        for(const p of este.k)if(p.nyom&&most-(jelT.get(p.id)||0)>1600)este.nyom(p.id,false);// elveszett telefon: megáll
        // kis lépésekben, hogy akadásnál se ugorjon senki a Mikulás szeme elé
        if(fazis==='tipp'||fazis==='megy'){for(let d=Math.min(dt,.25);d>0&&fazis!=='ejfel';d-=1/60){este.lep(Math.min(d,1/60));if(este.vege)break}esemenyek()}
        if(mod.m)mod.m.t+=dt;if(fazis==='megy'){mesel(dt);const h=Math.max(0,1-este.t/este.ido);ido.style.transform=`scaleX(${h})`;sav.classList.toggle('fogy',h<.2);if(este.k.some(p=>p.megy)&&(lab-=dt)<0){lab=.42;zor(Math.random()<.07?'nyikk':'lep')}}
        B.frissit();S.frissit(Math.min(.05,dt),este,{...mod,fok});
        if(fazis!=='osszes')for(const p of este.k){const j=api.jatekos(p.id);if(j&&S.fejhely(p.id,V))api.cimke(j.k,j.nev,j.szin,V,S.cam,{ki:!j.el,plusz:p.raktar?String(p.raktar):'',j:este.k.length<9?j:null})}},
      uz(j,d){if(d.a!=='l')return;jelT.set(j.k,performance.now());if(fazis==='tipp'||fazis==='megy'||fazis==='rajt'){if(fazis==='rajt')return;este.nyom(j.k,!!d.l)}},
      csatlakozott(j){if(fazis==='osszes'||este.k.length>=api.HELY)return;este.jon(j.k);figurak()},visszatert(j){jat.csatlakozott(j)},megszakadt(j){este.nyom(j.k,false)},
      kilepett(j){este.elmegy(j.k);figurak()},tovabb(){if(fazis==='tipp')kezd()},
      vege(){elo=false;B.allj();S.hang=()=>{};S.urit();document.body.classList.remove('mikulasj','mtipp')}};
    uj({gyakorlo:true});if(opc.azonnal)Promise.resolve().then(()=>elo&&kezd());else lap();H.zene('csendes');return jat}};
