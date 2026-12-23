// Hóbuli: a bemondó tilt („Ne játssz a vonattal!”), a kicsi csak azért is megnyomja, butaság történik, a bemondó felháborodik,
// és jön a következő tiltás. Nincs pont, vesztes, időkorlát, és semmit nem kell elolvasni. Bármelyik gomb bármikor nyomható.
import {Szin} from './hobuli-szin.js';import {TARGYAK} from './hobuli-butasag.js';import {MEGLEPETESEK} from './hobuli-meglepetes.js';import {arckep} from '../allatok.js';
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../hobuli.css',import.meta.url);document.head.append(stilus);
let szin=null;const keszit=()=>szin||=new Szin();

let ac,zajB,beszedKi;const keszAc=()=>{try{ac||=new AudioContext();if(ac.state==='suspended')ac.resume();return ac}catch{return null}};
// --- a felvett mondatok: hobuli-hang/lista.json (fajta: kezdo | ne | reakcio | ujra | meglepetes; targy). Gépi hang nincs.
// Ha felkerül, magától használja: csabito (senki nem nyom), mas (nem a tiltottat nyomta), ujrakezd (finálé után).
const MAPPA=new URL('../../hobuli-hang/',import.meta.url);let mondatok=null;
const toltes=()=>mondatok||=(async()=>{const c=keszAc(),l=await(await fetch(new URL('lista.json',MAPPA))).json(),ki={};
  for(const e of l){const k=e.fajta+':'+e.targy;(ki[k]||=[]).push(e)}
  await Promise.all(l.map(async e=>{try{const b=await c.decodeAudioData(await(await fetch(new URL(e.fajl,MAPPA))).arrayBuffer()),d=b.getChannelData(0);let s=0,n=0;for(let i=0;i<d.length;i+=4){const x=d[i]*d[i];if(x>4e-4){s+=x;n++}}e.buf=b;e.g=n?Math.max(.7,Math.min(2.2,.19/Math.sqrt(s/n))):1}catch{}}));
  return ki})().catch(e=>{console.warn('Hóbuli: a mondatok nem töltődtek be',e);mondatok=null;return{}});

// --- hangok: a felvett effektek a közös hang.js-ből, a mókás cincogások itt készülnek helyben
// ennél sűrűbben ugyanaz a hang nem indul újra, hogy a lázas nyomkodás se legyen hangzavar
const KOZ={fing:330,nevet:2400,puff:70,dobas:70,boing:110,hoember:200,doboz:120,huppan:150,hoho:1500,porog:300,csiri:250,nagy:500,pukk:250,tancdal:2500,szan:500,brek:200,nyam:150,bofi:600,hapci:600,sip:900,szimat:600};
function szinti(n){const c=keszAc();if(!c)return;const t=c.currentTime,ki=c.destination;
  const szol=(tip,f,ido,v=.22,k=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=tip;o.frequency.setValueAtTime(f[0],t+k);for(let i=1;i<f.length;i++)o.frequency.exponentialRampToValueAtTime(f[i],t+k+ido*i/(f.length-1));
    g.gain.setValueAtTime(.001,t+k);g.gain.exponentialRampToValueAtTime(v,t+k+.02);g.gain.exponentialRampToValueAtTime(.001,t+k+ido);o.connect(g).connect(ki);o.start(t+k);o.stop(t+k+ido+.05)};
  const zaj=(f,ido,v,k=0,tip='lowpass')=>{if(!zajB){zajB=c.createBuffer(1,c.sampleRate/2,c.sampleRate);const d=zajB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=zajB;q.type=tip;q.frequency.value=f;g.gain.setValueAtTime(v,t+k);g.gain.exponentialRampToValueAtTime(.001,t+k+ido);s.connect(q).connect(g).connect(ki);s.start(t+k);s.stop(t+k+ido)};
  if(n==='boing')szol('sine',[170,520,230,330],.34,.24);
  if(n==='huppan'){zaj(420,.22,.5);szol('sine',[120,55],.24,.4)}
  if(n==='porog')for(let i=0;i<6;i++)szol('triangle',[500+i*110,700+i*110],.09,.12,i*.09);
  if(n==='csiri')szol('sine',[700,1700,1200],.3,.16);
  if(n==='nagy'){szol('sawtooth',[90,190,420,640],.65,.14);szol('sine',[180,380,840],.65,.18)}
  if(n==='pukk'){zaj(2600,.12,.55);szol('square',[900,160],.22,.12);szol('sine',[240,90],.2,.3,.02)}
  if(n==='hoho')for(let i=0;i<3;i++){szol('sawtooth',[185-i*14,125-i*10],.2,.13,i*.25);szol('sine',[370-i*28,250-i*20],.2,.12,i*.25)}
  if(n==='brek')for(const k of[0,.13])szol('square',[190,110],.11,.1,k);
  if(n==='nyam'){zaj(1500,.07,.35);szol('sine',[300,170],.12,.25,.04)}
  if(n==='bofi'){szol('sawtooth',[150,70,115,50],.7,.3);zaj(300,.5,.25,.05)}
  if(n==='hapci'){zaj(1800,.12,.25,0,'highpass');zaj(3200,.45,.8,.14,'bandpass');szol('sawtooth',[520,180],.3,.16,.14)}
  if(n==='szimat')for(const k of[0,.2,.4])zaj(2400,.11,.18,k,'bandpass');
  if(n==='sip')for(const k of[0,.34]){szol('square',[740,740],.24,.08,k);szol('square',[932,932],.24,.08,k)}
  if(n==='tancdal')[[659,0],[659,.2],[659,.4],[659,.8],[659,1],[659,1.2],[659,1.6],[784,1.8],[523,2],[587,2.2],[659,2.4]].forEach(([f,k])=>szol('triangle',[f,f],.22,.16,k))}
const SZINTI=new Set(['boing','huppan','porog','csiri','nagy','pukk','hoho','brek','nyam','bofi','hapci','szimat','sip','tancdal']);

export default{
  azon:'hobuli',nev:'Hóbuli',leiras:'A legkisebbeknek: a bemondó tilt, te csak azért is megnyomod, és jön a nagy butaság. Nincs pont, nincs vesztes.',min:1,
  letszam:()=>'Mindenki együtt, egyedül is',
  elokeszit(){return keszit()},
  indit(api){
    const S=keszit(),H=api.H,utolso={},naplo={},mondott=[];S.urit();S.kamera();
    const nema=()=>H.nemaE()||localStorage.getItem('beszed')==='0';
    const hang=n=>{const m=performance.now();if(m-(utolso[n]??-1e9)<(KOZ[n]||0))return;utolso[n]=m;naplo[n]=(naplo[n]||0)+1;if(H.nemaE())return;SZINTI.has(n)?szinti(n):H.hang(n)};
    S.hang=n=>{if(n==='fing')pukiT=S.t;hang(n)};// minden puki után jár a saját mondata
    // --- a bemondó: egyszerre egy mondat; az idejét a játék órája méri, így némítva is ugyanúgy halad a játék
    let M={},mos=null,sorsz={},el=true,kesz=false;
    const hallgat=()=>{if(!mos)return;const s=mos.src;mos=null;if(s){s.g.gain.setTargetAtTime(0,ac.currentTime,.03);s.s.stop(ac.currentTime+.15)}};
    const beszel=()=>!!mos&&S.t<mos.vege;
    const mond=(fajta,targy,i)=>{const l=M[fajta+':'+targy];if(!l?.length)return false;const k=fajta+':'+targy;i??=(sorsz[k]=(sorsz[k]??-1)+1);const e=l[i%l.length];hallgat();
      mos={fajta,targy,i:i%l.length,kezd:S.t,vege:S.t+(e.buf?.duration||3)+.15,src:null};mondott.push(e.fajl);
      if(e.buf&&!nema()&&keszAc()){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=e.buf;g.gain.value=e.g;s.connect(g).connect(ac.destination);s.start();mos.src={s,g}}
      return true};
    // --- a tiltás köre
    let tilos=null,elozo=null,sorozat=0,elozoT=-99,neT=S.t,ujraVar=false,pukiT=null,kovT=1e9,db=0,kovMeg=3+(Math.random()*2|0),megVar=null,megT=0,finaleVolt=false,csabit=0,zsakM=[],utMeg=null,masSzam=0,zsak=[],utTilos=null;const indult={},kor={};
    const kuldTilos=()=>{for(const j of api.lista())api.uzen(j,{tilos})};
    const jelol=t=>{tilos=t;S.b.jelol(t);kuldTilos()};
    const kovetkezo=()=>{if(!zsak.length)zsak=[...TARGYAK].sort(()=>Math.random()-.5);if(zsak.length>1&&zsak[zsak.length-1]===utTilos)zsak.unshift(zsak.pop());utTilos=zsak.pop();jelol(utTilos);neT=S.t;kovT=1e9;mond('ne',utTilos)};
    // pár gombnyomás után magától jön egy nagy meglepetés (ugyanaz nem jön kétszer egymás után), a tizedik után a finálé
    const szamol=()=>{if(megVar||S.autoMeg===false)return;db++;if(db>=10)megVar='finale';else if(db>=kovMeg){if(!zsakM.length)zsakM=[...MEGLEPETESEK].sort(()=>Math.random()-.5);if(zsakM.length>1&&zsakM[zsakM.length-1]===utMeg)zsakM.unshift(zsakM.pop());megVar=utMeg=zsakM.pop()}if(megVar)megT=S.t};
    const meglepetes=()=>{const n=megVar;megVar=null;jelol(null);hallgat();ujraVar=false;sorozat=0;elozo=null;kovT=1e9;
      if(n==='finale'){finaleVolt=true;db=0;kovMeg=3+(Math.random()*2|0)}else{kovMeg=db+3+(Math.random()*2|0);if(kovMeg>=9)kovMeg=10}
      S.kesobb(S.meg.indit(n),()=>mond('meglepetes',n),'meg')};
    const nyom=(j,a)=>{const s=S.jatekos.get(j.k);if(!s||!TARGYAK.includes(a)||S.t-(s.nyomT??-9)<.3)return;s.nyomT=s.akt=S.t;
      // meglepetés közben a gomb kicsit felel: csillám, ugrás, de a jelenetet nem borítja fel
      if(S.meg.aktiv){S.b.apro(a,s);S.csillam(S.fejHely(s,.5),12);return}
      szamol();
      sorozat=a===elozo&&S.t-elozoT<12?sorozat+1:1;elozo=a;elozoT=S.t;
      const volt=a===tilos,friss=volt||S.t-(indult[a]??-9)>2,szol=beszel()?mos:null;
      if(!friss){S.b.apro(a,s);if(sorozat>=2)ujraVar=true;return}
      // a látvány a bemondott mondathoz igazodik (két változat van mindegyikből)
      indult[a]=S.t;const v=szol?.fajta==='reakcio'&&szol.targy===a?szol.i:(kor[a]=(kor[a]??-1)+1)%2;
      S.b.indit(a,{s,n:sorozat,v});if(sorozat>=2)S.vicc(s,sorozat);
      if(volt){jelol(null);kovT=S.t+1}
      // mit mondjon: a tiltott megnyomása mindig kap választ; más gomb nem vágja félbe a friss tiltást és a friss felháborodást
      const szabad=!szol||['kezdo','ujrakezd','ujra','csabito'].includes(szol.fajta)||(szol.fajta==='ne'&&S.t-szol.kezd>1.3)||(szol.fajta==='mas'&&S.t-szol.kezd>1.5)||(szol.fajta==='reakcio'&&szol.targy!==a&&S.t-szol.kezd>2.6);
      const sokaNem=!tilos&&S.t-neT>11;// ha már rég nem jött új tiltás, a nyomkodás nem tolja tovább
      if(szol?.fajta==='reakcio'&&szol.targy===a){if(sorozat>=2)ujraVar=true}// ha erről épp beszél, a rászólás a mondat végére marad
      else if(volt){ujraVar=false;mond('reakcio',a,v)}
      else if(tilos&&szabad&&sorozat<2&&M['mas:mind']&&masSzam++%2===0)mond('mas','mind');// ismétlésnél a rászólás jön
      else if(szabad&&!sokaNem){if(sorozat>=2&&sorozat%2===0)mond('ujra','mind');else mond('reakcio',a,v)}};
    // aki egyszer beállt, akkor is a pályán marad, ha közben elalszik a telefonja
    const kik=()=>api.lista().filter(j=>j.el||S.jatekos.has(j.k));
    S.jatekosok(kik());
    const cim=api.el('div',{className:'hbcim',textContent:'Hóbuli!'});api.ui.replaceChildren(api.el('div',{className:'hobuli'},cim));
    H.zene('vidam');H.bemondoAll?.();window.speechSynthesis?.cancel();
    toltes().then(m=>{if(!el)return;M=m;kesz=true;if(tilos===null&&!mos&&!mond('kezdo','mind',Math.random()*99|0))kovT=S.t+2});
    return{sc:S.sc,cam:S.cam,get v(){return S},get fazis(){return'megy'},naplo,mondott,get meg(){return S.meg.nev},get megVar(){return megVar},get tilos(){return tilos},get mos(){return beszel()?mos:null},
      nezet:j=>({v:'hobuli',azon:'hb',figura:arckep(j.faj,j.szin),tilos}),
      frissit(dt){const c=S.cam;if(Math.abs(c.aspect-innerWidth/innerHeight)>.001)S.kamera();S.frissit(dt);
        if(kesz&&!beszel()){if(mos){const volt=mos.fajta;if(volt!=='ne'&&!tilos)kovT=S.t+1;mos=null;if(volt==='reakcio'&&ujraVar&&pukiT===null){ujraVar=false;mond('ujra','mind')}}
          // sorrend: a puki mondata, aztán a meglepetés, aztán a következő tiltás; egyik sem vág a másikba
          if(beszel()||S.meg.aktiv){}
          else if(pukiT!==null){if(S.t-pukiT>12)pukiT=null;else if(S.t-pukiT>.7){pukiT=null;mond('reakcio','puki')}}
          else if(megVar){if(S.t-megT>2.2)meglepetes()}
          else if(finaleVolt){finaleVolt=false;if(!mond('ujrakezd','mind')&&!mond('kezdo','mind',0))kovT=S.t+1}
          else if(!tilos&&S.t>=kovT)kovetkezo();
          // ha senki nem nyomja meg, a bemondó újra „csábít”
          else if(tilos&&S.t-neT>9&&S.t-elozoT>4){neT=S.t;if(!(csabit++%2===0&&mond('csabito','mind')))mond('ne',tilos,0)}}
        /* a Hóbuliban nincs névfelirat */},
      uz(j,d){nyom(j,d.a)},
      csatlakozott(j){S.jatekosok(kik());api.nezet(j);H.hang('be')},
      visszatert(j){S.jatekosok(kik());api.nezet(j)},
      megszakadt(){},
      kilepett(j){S.jatekosok(kik().filter(x=>x.k!==j.k))},
      // nincs vége magától: a vezető telefonján hosszan nyomva, rákérdezés után lehet abbahagyni
      vezeto:()=>[{f:'Vége',tart:true,t:api.menu}],
      vege(){el=false;hallgat();S.urit()}};
  }
};
