import {NARRACIO,NARRACIO_LISTA} from './narracio.js';
// Zene, hangeffektek és bemondó. Elsőként a felvett hangok szólnak (hangok/ mappa); ha egy fájl hiányzik, a gépben készülő régi hang
// vagy dallam lép a helyére, hibaüzenet nélkül. A gépi dallamok régi, szabadon használható énekek, saját hangszereléssel.
let ac,ki,savBusz,beszedBusz,zeneBusz,hangBusz,nema=localStorage.getItem('nema')==='1',most=null,idozito=0;
const HANG={c:0,d:2,e:4,f:5,g:7,a:9,h:11};
// Jelölés: hang + oktáv + hossz negyedben, pl. "e5:1". Akkordok ütemenként.
const DALOK={
  csendes:{ut:3,temp:96,tipus:'doboz',d:'g4:1.5 a4:.5 g4:1 e4:3 g4:1.5 a4:.5 g4:1 e4:3 d5:2 d5:1 h4:3 c5:2 c5:1 g4:3 a4:2 a4:1 c5:1.5 h4:.5 a4:1 g4:1.5 a4:.5 g4:1 e4:3 a4:2 a4:1 c5:1.5 h4:.5 a4:1 g4:1.5 a4:.5 g4:1 e4:3 d5:2 d5:1 f5:1.5 d5:.5 h4:1 c5:3 e5:3 c5:1.5 g4:.5 e4:1 g4:1.5 f4:.5 d4:1 c4:3 c4:3',a:'C C C C G G C C F F C C F F C C G G C C C G C C'},
  csengo:{ut:4,temp:200,tipus:'verseny',d:'e5:1 e5:1 e5:2 e5:1 e5:1 e5:2 e5:1 g5:1 c5:1.5 d5:.5 e5:4 f5:1 f5:1 f5:1.5 f5:.5 f5:1 e5:1 e5:1 e5:1 e5:1 d5:1 d5:1 e5:1 d5:2 g5:2 e5:1 e5:1 e5:2 e5:1 e5:1 e5:2 e5:1 g5:1 c5:1.5 d5:.5 e5:4 f5:1 f5:1 f5:1.5 f5:.5 f5:1 e5:1 e5:1 e5:1 g5:1 g5:1 f5:1 d5:1 c5:4 g4:1 e5:1 d5:1 c5:1 g4:4 g4:1 e5:1 d5:1 c5:1 a4:4 a4:1 f5:1 e5:1 d5:1 h4:4 g5:1 g5:1 f5:1 d5:1 e5:4 g4:1 e5:1 d5:1 c5:1 g4:4 g4:1 e5:1 d5:1 c5:1 a4:4 a4:1 f5:1 e5:1 d5:1 g5:1 g5:1 g5:1 g5:1 a5:1 g5:1 f5:1 d5:1 c5:2 g5:2',a:'C C C C F C D G C C C C F C G C C C C F F G G C C C C F F G G C'},
  diszitsd:{ut:4,temp:150,tipus:'vidam',d:'g5:1.5 f5:.5 e5:1 d5:1 c5:1 d5:1 e5:1 c5:1 d5:.5 e5:.5 f5:.5 d5:.5 e5:1.5 d5:.5 c5:1 h4:1 c5:2 g5:1.5 f5:.5 e5:1 d5:1 c5:1 d5:1 e5:1 c5:1 d5:.5 e5:.5 f5:.5 d5:.5 e5:1.5 d5:.5 c5:1 h4:1 c5:2 d5:1.5 e5:.5 f5:1 d5:1 e5:1.5 f5:.5 g5:1 d5:1 e5:.5 f5:.5 g5:1 a5:.5 h5:.5 c6:1 h5:1 a5:1 g5:2 g5:1.5 f5:.5 e5:1 d5:1 c5:1 d5:1 e5:1 c5:1 a5:.5 a5:.5 a5:.5 a5:.5 g5:1.5 f5:.5 e5:1 d5:1 c5:2',a:'C C G C C C G C G C C G C C F C'},
  kivanunk:{ut:3,temp:170,tipus:'vidam',d:'g4:1 c5:1 c5:.5 d5:.5 c5:.5 h4:.5 a4:1 a4:1 a4:1 d5:1 d5:.5 e5:.5 d5:.5 c5:.5 h4:1 g4:1 g4:1 e5:1 e5:.5 f5:.5 e5:.5 d5:.5 c5:1 a4:1 g4:.5 g4:.5 a4:1 d5:1 h4:1 c5:2 g4:1 c5:1 c5:1 c5:1 h4:2 h4:1 c5:1 h4:1 a4:1 g4:2 d5:1 e5:1 d5:1 c5:1 g5:1 g4:1 g4:.5 g4:.5 a4:1 d5:1 h4:1 c5:2',a:'C F D G E A F C C G D G C C F C',felutes:1}
};
const AKK={C:['c','e','g'],F:['f','a','c'],G:['g','h','d'],D:['d','f','a'],E:['e','g','h'],A:['a','c','e']};
const hz=(n,o)=>440*2**((HANG[n]+12*(o+1)-69)/12);
export const DAL_ELLENORZES=()=>Object.fromEntries(Object.entries(DALOK).map(([k,d])=>[k,[(d.d.split(' ').reduce((s,x)=>s+ +x.split(':')[1],0)-(d.felutes||0))/d.ut,d.a.split(' ').length]]));
export function indit(){if(ac){ac.resume();return}ac=new AudioContext();ki=ac.createDynamicsCompressor();const m=ac.createGain();m.gain.value=nema?0:1;ki.connect(m).connect(ac.destination);ki.fo=m;
  zeneBusz=ac.createGain();zeneBusz.gain.value=.5;hangBusz=ac.createGain();hangBusz.gain.value=.8;zeneBusz.connect(ki);hangBusz.connect(ki);
  // A felvett zene megkerüli a hangerő-szabályzót, így a bemondó és az effektek alatt sem halkul; eleve halkabb náluk
  savBusz=ac.createGain();savBusz.gain.value=ZENE_HANGERO;savBusz.connect(m);beszedBusz=ac.createGain();beszedBusz.gain.value=BESZED_HANGERO;beszedBusz.connect(ki);
  // egyszerű visszhang, hogy ne legyen száraz
  const v=ac.createConvolver(),n=ac.sampleRate*1.6,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}v.buffer=b;const vg=ac.createGain();vg.gain.value=.22;zeneBusz.connect(v);v.connect(vg).connect(ki);felvettTolt()}
export const altat=b=>{if(ac)b?ac.suspend():ac.resume()};// telefonos szünet: minden hang megáll, és onnan folytatódik
export const nemaE=()=>nema;
export function nemit(){nema=!nema;localStorage.setItem('nema',nema?'1':'0');if(ac)ki.fo.gain.setTargetAtTime(nema?0:1,ac.currentTime,.05);return nema}
function hangjegy(f,t,h,v,tipus,busz=zeneBusz){const g=ac.createGain();g.connect(busz);
  if(tipus==='harang'){for(const [m,a,l] of [[1,1,1.4],[2.01,.35,.9],[4.1,.18,.4]]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f*m;o.connect(q).connect(g);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v*a,t+.006);q.gain.exponentialRampToValueAtTime(.0008,t+l*Math.max(.7,h));o.start(t);o.stop(t+l*Math.max(.7,h)+.05)}return}
  const o=ac.createOscillator();o.type=tipus;o.frequency.value=f;const s=ac.createBiquadFilter();s.type='lowpass';s.frequency.value=tipus==='sawtooth'?1400:2600;o.connect(s).connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+Math.max(.03,h*.7));g.gain.linearRampToValueAtTime(0,t+h);o.start(t);o.stop(t+h+.02)}
let zajB;const zaj=(t,h,v,f,q=1,tip='highpass',busz=zeneBusz)=>{if(!zajB){zajB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=zajB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource();s.buffer=zajB;s.loop=true;const b=ac.createBiquadFilter();b.type=tip;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+h);s.connect(b).connect(g).connect(busz);s.start(t);s.stop(t+h+.02)};
function dallam(nev,gyors=1){if(!ac)return;if(most?.nev===nev&&most.gyors===gyors)return;dallamAll();const d=DALOK[nev];if(!d)return;
  const b=60/(d.temp*gyors),hang=[];let p=-(d.felutes||0);for(const x of d.d.split(' ')){const[n,l]=x.split(':');hang.push([p,n[0],+n.slice(1),+l]);p+=+l}
  const akk=d.a.split(' '),hossz=akk.length*d.ut;let kor=ac.currentTime+.15+(d.felutes||0)*b,i=0,u=0;most={nev,gyors};
  const lep=()=>{const eddig=ac.currentTime+.6;
    for(;;){const jegy=hang[i],tj=jegy?kor+jegy[0]*b:1e9,tu=u<hossz?kor+u*b:1e9,t=Math.min(tj,tu);
      if(t===1e9){kor+=hossz*b;i=0;u=0;continue}if(t>eddig)break;
      if(t<ac.currentTime-.3){if(tj<=tu)i++;else u++;continue}
      const tt=Math.max(t,ac.currentTime);
      if(tj<=tu){hangjegy(hz(jegy[1],jegy[2]+(d.tipus==='doboz'?1:0)),tt,jegy[3]*b,.2,'harang');if(d.tipus!=='doboz')hangjegy(hz(jegy[1],jegy[2]),tt,jegy[3]*b*.9,.07,'triangle');i++}
      else{const a=AKK[akk[Math.floor(u/d.ut)]],k=u%d.ut;
        if(d.tipus==='doboz')hangjegy(hz(a[k%3],4),tt,b*2,.06,'harang');
        else{if(k===0||(d.ut===4&&k===2))hangjegy(hz(a[k?2:0],2),tt,b*.9,.24,'triangle');if(k!==0)for(const n of a)hangjegy(hz(n,4),tt,b*.35,.035,'sawtooth');zaj(tt,.09,.10,6500);zaj(tt+b/2,.06,.05,7500);if(d.tipus==='verseny'&&(k===0||k===2))dob(tt)}
        u++}}};
  lep();idozito=setInterval(lep,150)}
const dob=t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(zeneBusz);o.start(t);o.stop(t+.2)};
function dallamAll(){clearInterval(idozito);if(!most)return;most=null;if(!ac)return;const r=zeneBusz;r.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(()=>r.disconnect(),1200);zeneBusz=ac.createGain();zeneBusz.gain.value=.5;zeneBusz.connect(ki)}
const sor=(h,l,v,tip,k=0)=>h.forEach((f,i)=>hangjegy(f,ac.currentTime+k+i*l,l*1.6,v,tip,hangBusz));
const H={
  csipp:()=>sor([523],.16,.25,'square'),rajt:()=>sor([1046],.4,.28,'square'),be:()=>sor([659,784,1046],.08,.2,'harang'),gomb:()=>sor([740],.05,.12,'triangle'),
  dobas:()=>zaj(ac.currentTime,.22,.25,900,2,'bandpass',hangBusz),puff:()=>{zaj(ac.currentTime,.3,.6,500,.7,'lowpass',hangBusz);sor([220,150],.08,.18,'triangle')},
  ajandek:()=>sor([880,1175],.07,.16,'harang'),lendulet:()=>{sor([392,523,659,784],.05,.14,'sawtooth')},hoember:()=>{zaj(ac.currentTime,.35,.6,700,.7,'lowpass',hangBusz);sor([300,200,140],.07,.2,'square')},
  kor:()=>sor([784,988],.1,.2,'harang'),cel:()=>sor([523,659,784,1046,1318],.09,.24,'harang'),eves:()=>sor([1318],.05,.09,'harang'),kieses:()=>sor([440,370,294,220],.1,.2,'triangle'),
  dobperges:()=>{for(let i=0;i<34;i++)zaj(ac.currentTime+i*.05,.06,.05+.3*i/34,1800,.8,'bandpass',hangBusz)},taps:()=>{for(let i=0;i<70;i++)zaj(ac.currentTime+Math.random()*2.2,.05,.12*Math.random()+.04,1200+Math.random()*900,1.2,'bandpass',hangBusz)},
  szan:()=>{for(let i=0;i<8;i++)zaj(ac.currentTime+i*.12,.1,.2,7000,1,'highpass',hangBusz)},szavazat:()=>sor([988],.05,.12,'harang')
};
// --- felvett hangok
const ZENE_HANGERO=.34,BESZED_HANGERO=1,HANGOK=new URL('../hangok/',import.meta.url);
const tolt=async n=>{const r=await fetch(new URL(n+'.mp3',HANGOK));if(!r.ok)throw 0;return ac.decodeAudioData(await r.arrayBuffer())};
// Több változat (hangok/<név>-<szám>.mp3), véletlenül váltakoznak; a többi effekt egy fájl (hangok/effekt/<név>.mp3), mellette a hangereje
const FELVETT={taps:3,nevet:5,fing:4},felvett={},utolso={};let toltve=false;
const EFFEKT={dobas:1,puff:1,ajandek:.7,lendulet:.6,hoember:1.4,kor:.4,cel:.58,eves:1.3,kieses:.57,dobperges:.5,szan:.57,be:1.2,csipp:.55,rajt:.57,ledol:1,doboz:1,arulas:.8,'hoki-koppan':.8,'hoki-fal':.9,'hoki-gol':.55,'renszarvas-hopp1':.8,'renszarvas-hopp2':.8,'renszarvas-hopp3':.8,'renszarvas-haza':.7,'mikulas-futty':.85};
// A sűrűn ismétlődő hangokból egyszerre legfeljebb ennyi szól, és ennyi ezredmásodperc telik el két indítás között
const SURU={dobas:[4,50],puff:[4,50],eves:[3,60],doboz:[3,45],'hoki-koppan':[3,45],'hoki-fal':[3,45]},szolnak={},utIdo={};
// Bemondó: hangok/beszed/<kulcs>.mp3 (egy helyzet, egy mondat) és hangok/narracio/ (helyzetenként több, js/narracio.js).
// Minden kimondott szöveg felvétel; ami nincs meg, az csendben marad (gépi hang nincs).
const BESZED='udv harom ketto egy rajt-szo utolso-kor vege tiz-mp to-zsugorodik palya-szukul hoember-nyert gep-nyert gyoztes donto dontetlen uj-vezeto talalat kiesett ledolt arulas arulas-b arulas-c szovetseg szavazz eredmeny kitalalta lejart rajzolj titkos felfedes cel-verseny cel-kigyo cel-kiaz cel-rajz cel-hogolyo cel-torony cel-hovar gol aranygol piros-gol kek-gol piros-nyert kek-nyert cel-renszarvas renszarvas-furgebb renszarvas-utolso renszarvas-mind renszarvas-segit renszarvas-futty renszarvas-vege cel-leghoki cel-szokereso elso-fordulo kovetkezo-fordulo utolso-fordulo jon-a-szavazas elfogadva elutasitva'.split(' '),beszed=new Map();
// A felvételek egyforma hangosak legyenek: a beszéd átlagos szintjéhez igazítjuk
const kiegyenlit=b=>{const d=b.getChannelData(0);let s=0,n=0;for(let i=0;i<d.length;i+=4){const x=d[i]*d[i];if(x>4e-4){s+=x;n++}}return n?Math.max(.7,Math.min(1.8,.17/Math.sqrt(s/n))):1};
async function felvettTolt(){if(toltve)return;toltve=true;const sorban=[...Object.entries(FELVETT).flatMap(([n,db])=>Array.from({length:db},(_,i)=>[n+'-'+(i+1),b=>(felvett[n]??=[]).push(b)])),...Object.keys(EFFEKT).map(n=>['effekt/'+n,b=>felvett[n]=[b]])],
    besz=BESZED.map(n=>['beszed/'+n,b=>beszed.set(n,{b,g:kiegyenlit(b)})]);let l=[...besz.splice(0,5),...sorban,...besz];
  // négy szálon, hogy a menü közben ne akadjon meg a kép
  const szal=()=>Promise.all([0,1,2,3].map(async()=>{while(l.length){const[n,be]=l.shift();try{be(await tolt(n))}catch{}}}));await szal();kesz=true;
  // a narráció a többi hang után töltődik; csak az, ami a kesz.json szerint fel van véve
  try{const r=await fetch(new URL('narracio/kesz.json',HANGOK)),van=new Set(r.ok?await r.json():[]);l=NARRACIO_LISTA.filter(x=>van.has(x.kulcs)).map(x=>['narracio/'+x.kulcs,b=>beszed.set(x.kulcs,{b,g:kiegyenlit(b)})]);narrDb=l.length;await szal()}catch{}narrKesz=true}
let kesz=false,narrKesz=false,narrDb=0;
function felvettSzol(n){const l=felvett[n];if(!l?.length)return false;const m=performance.now(),su=SURU[n];if(su&&((szolnak[n]||0)>=su[0]||m-(utIdo[n]||-1e9)<su[1]))return true;utIdo[n]=m;
  let i=Math.floor(Math.random()*l.length);if(l.length>1&&i===utolso[n])i=(i+1)%l.length;utolso[n]=i;const s=ac.createBufferSource(),g=ac.createGain(),e=EFFEKT[n]??1,hosszu=l[i].duration>.9;s.buffer=l[i];if(su)s.playbackRate.value=.95+Math.random()*.1;
  g.gain.value=e*(hosszu&&beszel()?.4:1);s.connect(g).connect(hangBusz);const h={g,e};if(hosszu)hosszuk.add(h);szolnak[n]=(szolnak[n]||0)+1;let el=0;const vege=()=>{if(el)return;el=1;szolnak[n]--;hosszuk.delete(h)};s.onended=()=>{vege();g.disconnect()};s.start();setTimeout(vege,l[i].duration*1100+300);return true}
const hosszuk=new Set();// az épp szóló hosszabb effektek: a bemondó alatt lehalkulnak
export const FELVETT_ELLENORZES=()=>Object.fromEntries(Object.keys(FELVETT).map(n=>[n,felvett[n]?.length||0]));
export const HANG_ELLENORZES=()=>({kesz,allapot:ac?.state,hianyzo:[...Object.keys(EFFEKT).filter(n=>!felvett[n]).map(n=>'effekt/'+n),...BESZED.filter(n=>!beszed.has(n)).map(n=>'beszed/'+n)],sav:sav?.nev||null,dallam:most?.nev||null,szolnak:{...szolnak}});
Object.assign(H,{'renszarvas-hopp1':H.lendulet,'renszarvas-hopp2':H.lendulet,'renszarvas-hopp3':H.lendulet,'renszarvas-haza':H.ajandek,'mikulas-futty':H.szan,doboz:H.gomb,'hoki-koppan':H.gomb,'hoki-gol':H.cel,arulas:H.kieses,ledol(){H.hoember();setTimeout(H.kieses,260)}});// ha nincs meg a felvétel
export const hang=n=>{if(ac&&!nema&&!felvettSzol(n))H[n]?.()};

// Egyszerre egy bemondás szól. Ha már beszél, az új kimarad (nem torlódik), kivéve a „fontos”-at, az félbeszakítja a régit.
let mond=null;
export const beszel=()=>!!mond;
export const vanFelvetel=n=>!!ac&&beszed.has(n);
// A helyzet mondatai közül egy, ami fel van véve (az „alap” a régi, egyetlen felvétel); ugyanaz nem jön kétszer egymás után
const narrUtolso=new Map(),narrVolt=new Map();
export function narrValaszt(csoport,alap,nem){const l=(NARRACIO[csoport]||[]).map((szoveg,i)=>({kulcs:`n-${csoport}-${i+1}`,szoveg})).filter(x=>!nem?.test(x.szoveg));if(alap)l.push({kulcs:alap});let van=l.filter(x=>beszed.has(x.kulcs));if(!van.length)return null;
  // a Szókeresőben egy mondat addig nem jön újra, amíg a helyzet mindegyik mondata el nem hangzott
  if(/^(sz|mc|bj|hp|ak|gf|sor|leghoki|verseny|rsz|torony|hogolyo|rajz|hovar|manocsuzli|puki)-/.test(csoport)){let v=narrVolt.get(csoport);v||narrVolt.set(csoport,v=new Set());let uj=van.filter(x=>!v.has(x.kulcs));if(!uj.length){v.clear();uj=van}const x=uj[Math.random()*uj.length|0];v.add(x.kulcs);return{...x,hossz:beszed.get(x.kulcs).b.duration}}
  let i=Math.random()*van.length|0;if(van.length>1&&van[i].kulcs===narrUtolso.get(csoport))i=(i+1)%van.length;narrUtolso.set(csoport,van[i].kulcs);return{...van[i],hossz:beszed.get(van[i].kulcs).b.duration}}
export const NARR_ELLENORZES=()=>({kesz:narrKesz,keszJson:narrDb,betoltve:NARRACIO_LISTA.filter(x=>beszed.has(x.kulcs)).length});
export function bemondoAll(){if(mond){const m=mond;mond=null;if(m.forras){m.g?.gain.setTargetAtTime(0,ac.currentTime,.02);for(const s of m.forras)s.stop(ac.currentTime+.1)}else{m.g.gain.setTargetAtTime(0,ac.currentTime,.02);m.s.stop(ac.currentTime+.1)}m.utana(false)}}
export function bemondas(n,{fontos=false,utana=()=>{}}={}){const f=beszed.get(n);if(!f||!ac||nema||mond&&!fontos)return false;bemondoAll();const s=ac.createBufferSource(),g=ac.createGain();s.buffer=f.b;g.gain.value=f.g;s.connect(g).connect(beszedBusz);
  for(const h of hosszuk)h.g.gain.setTargetAtTime(h.e*.4,ac.currentTime,.05);const m=mond={s,g,nev:n,utana};const kesz=()=>{if(mond===m){mond=null;utana(true)}};s.onended=()=>{kesz();g.disconnect()};s.start();setTimeout(kesz,f.b.duration*1e3+400);return true}// az időzítő akkor is továbbenged, ha a böngésző épp nem játszik le hangot

// Név szerinti felvételek (győztes, kieső). A laptop nevhangok/ mappájából jönnek; ha nincs mappa vagy az adott névhez felvétel, minden marad a régi.
const nevek=new Map(),nevPuffer=new Map(),nevUtolso=new Map(),nevKulcs=(n,f)=>String(n).normalize('NFC').toLocaleLowerCase('hu')+'|'+f;
export const NEV_NAPLO=[];
async function eredetiNevLista(){try{const r=await fetch('/api/nevhangok');if(!r.ok)return;for(const x of await r.json()){const k=nevKulcs(x.nev,x.fajta);nevek.has(k)||nevek.set(k,[]);nevek.get(k).push(x)}}catch{}}
export const nevSzol=()=>mond?.fajta||null;
// Véletlen felvétel a névhez, ugyanaz nem jön kétszer egymás után
function eredetiNevValaszt(nev,fajta,szuro){const k=nevKulcs(nev,fajta),l=(nevek.get(k)||[]).filter(x=>!szuro||szuro(x));if(!l.length)return null;let i=Math.random()*l.length|0;if(l.length>1&&l[i].fajl===nevUtolso.get(k))i=(i+1)%l.length;nevUtolso.set(k,l[i].fajl);return l[i]}
async function nevTolt(x){if(x.kesz)return x.kesz;let f=nevPuffer.get(x.fajl);if(!f){const r=await fetch(new URL('nevlista/'+x.fajl,HANGOK));if(!r.ok)throw 0;const b=await ac.decodeAudioData(await r.arrayBuffer());nevPuffer.set(x.fajl,f={b,g:kiegyenlit(b)})}return f}
// A már betöltött narrációs mondat úgy, hogy egy névfelvétel után fűzhető legyen
export const narrElem=kulcs=>({fajl:kulcs,nev:'',fajta:'szolit',kesz:beszed.get(kulcs)});
// Egy vagy több felvétel egymás után (csapatnál: mondat, aztán a nevek). Amíg szól, ez az egy bemondás megy.
function eredetiNevMondas(xs,hossz=()=>{}){if(!ac||nema)return false;bemondoAll();const m=mond={fajta:xs[0].fajta==='kiesik'?'kiesik':['arok','golyo','elen','golos','szolit'].includes(xs[0].fajta)?'poen':'nyer',utana:()=>{},forras:[]},vege=()=>{if(mond===m)mond=null};
  (async()=>{const fk=await Promise.all(xs.map(x=>nevTolt(x).catch(()=>null)));if(mond!==m)return;const g=m.g=ac.createGain(),elso=fk.find(Boolean);if(!elso)throw 0;g.connect(beszedBusz);for(const h of hosszuk)h.g.gain.setTargetAtTime(h.e*.4,ac.currentTime,.05);
    const t0=ac.currentTime+.03;let t=t0;fk.forEach((f,i)=>{if(!f)return;const s=ac.createBufferSource(),e=ac.createGain();s.buffer=f.b;e.gain.value=f.g;s.connect(e).connect(g);s.start(t);m.forras.push(s);NEV_NAPLO.push({nev:xs[i].nev,fajta:xs[i].fajta,fajl:xs[i].fajl,mp:f.b.duration});t+=f.b.duration+(i?.08:.15)});
    m.forras.at(-1).onended=()=>{vege();g.disconnect()};setTimeout(vege,(t-t0)*1e3+400);hossz(t-t0)})().catch(vege);return true}

// Felvett zene: a menüé és a játékoké. Egyszerre csak a szükséges sáv van a memóriában; ismétléskor és váltáskor 1 mp-es átúszás.
const SAVOK={verseny:'verseny',leghoki:'verseny',kigyo:'jatek',hogolyo:'jatek',torony:'jatek',kiaz:'csendes',rajz:'csendes',hovar:'csendes',szokereso:'csendes',renszarvas:'jatek',hobuli:'jatek',puki:'jatek',mikulas:'csendes',grincs:'csendes',minigolf:'jatek',manocsuzli:'jatek',bujocska:'jatek',hatproba:'jatek',aknakereso:'jatek',gombfoci:'jatek',csillag:'csendes',hofestok:'jatek',zene:'csendes',film:'csendes'},USZAS=1;
// Egy fajtához több sáv is van. A menüben véletlennel indul, és a sáv végén a következő jön; játékban indításonként másik szól, mint legutóbb.
// Ha egy sáv fájlja nincs meg, a fajta első sávja szól helyette.
const VALTOZAT={menu:['menu','menu-2','menu-3','menu-4'],jatek:['jatek','jatek-2'],verseny:['verseny','verseny-2'],csendes:['csendes','csendes-2']},zeneVolt=f=>{try{return localStorage.getItem('zene-'+f)}catch{return null}};
function ujSav(f,sorban=false){const l=VALTOZAT[f],i=l.indexOf(zeneVolt(f)),n=sorban?l[(i+1)%l.length]:(x=>x[Math.random()*x.length|0])(l.filter((_,k)=>k!==i));try{localStorage.setItem('zene-'+f,n)}catch{}return n}
let fajta='menu',hely=ujSav('menu'),sav=null,savT=null,elore=null,keres=0;
export const zeneHely=azon=>{const f=SAVOK[azon]||'menu';if(f==='menu'&&fajta==='menu')return;fajta=f;hely=ujSav(f)};
const savTolt=n=>tolt('zene/'+n).catch(()=>tolt('zene/'+fajta));
function savIndul(mp=0){// egy lejátszás; a vége előtt átúszik a következőbe
  const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.02,h=sav.b.duration;s.buffer=sav.b;s.playbackRate.value=sav.gyors;s.connect(g).connect(savBusz);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+USZAS);s.start(t,mp);s.onended=()=>g.disconnect();
  Object.assign(sav,{s,g,t0:t,mp});clearTimeout(savT);const vege=Math.max(100,((h-mp)/sav.gyors-USZAS-.15)*1e3);
  // a menüben a következő sáv a vége előtt töltődik be; ha nem készül el időben, ez ismétlődik
  const valt=()=>{if(sav?.s!==s)return;elhal(s,g);if(fajta==='menu'&&elore?.b&&elore.volt===sav.nev){hely=elore.nev;sav={nev:hely,b:elore.b,gyors:1}}elore=null;savIndul(0)};
  if(fajta!=='menu'){savT=setTimeout(valt,vege);return}
  const elo=Math.min(8e3,vege);savT=setTimeout(()=>{if(sav?.s!==s)return;const e=elore={volt:sav.nev,nev:ujSav('menu',true),b:null};savTolt(e.nev).then(b=>e.b=b).catch(()=>{});savT=setTimeout(valt,elo)},vege-elo)}
const elhal=(s,g,ido=USZAS)=>{const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+ido);s.stop(t+ido+.05)};
function savAll(ido){clearTimeout(savT);if(sav?.s){elhal(sav.s,sav.g,ido);sav.allt=(sav.mp+Math.max(0,ac.currentTime-sav.t0)*sav.gyors)%sav.b.duration;sav.s=sav.g=null}}
// nev: melyik gépi dallam szóljon, ha nincs meg a felvétel
export async function zene(nev,gyors=1){if(!ac)return;const k=++keres,cel=hely,gy=gyors>1?1.06:1;
  if(sav?.nev===cel){if(!sav.s){sav.gyors=gy;savIndul(sav.allt||0)}else if(sav.gyors!==gy){savAll(USZAS);sav.gyors=gy;savIndul(sav.allt)}return}
  let b=null;try{b=await savTolt(cel)}catch{}if(k!==keres)return;
  savAll(USZAS);sav=null;if(!b)return dallam(nev,gyors);dallamAll();sav={nev:cel,b,gyors:gy};savIndul(0)}
export function zeneAll(){keres++;dallamAll();if(ac)savAll(.4)}

// --- nyilvános változat: a beírt név felvétele, utána egy név nélküli felvett mondat. Gépi hang nincs.
// hangok/nevlista/kesz.json: {nevek:['adam',…], mondatok:[{fajl:'m-nyer-1.mp3',szoveg:'…'},…]}; ami nincs benne, az nem szól.
const ismertNev=new Set(),nevMondat={};
// A beírt név első szava, kisbetűvel, ékezet nélkül. Csak pontos egyezésnél szól, így más nevet soha nem mond.
const nevJel=n=>String(n).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().split(/\s+/)[0].replace(/^[^a-z]+|[^a-z]+$/g,'');
export async function nevLista(){try{const r=await fetch(new URL('nevlista/kesz.json',HANGOK));if(!r.ok)return;const k=await r.json();k.nevek.forEach(n=>ismertNev.add(n));for(const x of k.mondatok)(nevMondat[x.fajl.split('-')[1]]??=[]).push(x)}catch{}}
const elozoMondat=new Map();
function mondatHoz(cs,szuro=()=>true){const l=(nevMondat[cs]||[]).filter(szuro);if(!l.length)return null;let i=Math.random()*l.length|0;if(l.length>1&&l[i].fajl===elozoMondat.get(cs))i=(i+1)%l.length;elozoMondat.set(cs,l[i].fajl);return l[i]}
const nevHang=nev=>{const k=nevJel(nev);return ismertNev.has(k)?{nev,fajta:'nevszo',fajl:k+'.mp3',szoveg:nev+'!'}:null};
// nyer, kiesik: név + mondat; nevszo: csak a név; csapat: név nélküli mondat. null: nincs a listán, a játék a név nélküli narrációt mondja
export function nevValaszt(nev,fajta,szuro){if(fajta==='csapat'){const x=mondatHoz(nev,szuro);return x&&{...x,nev,fajta}}
  const n=nevHang(nev);if(!n||fajta==='nevszo')return n;const x=mondatHoz(fajta);return x&&{nev,fajta,fajl:x.fajl,elotte:n,szoveg:n.szoveg+' '+x.szoveg}}
export const nevMondas=(xs,hossz)=>eredetiNevMondas(xs.flatMap(x=>x.elotte?[{...x.elotte,fajta:x.fajta},x]:[x]),hossz);
// Belépéskor: nem vág félbe semmit; több érkező sorban hangzik el (legfeljebb négy vár, torlódásnál csak a nevek)
let koszonSor=[],koszonIdo=0;
export function koszon(nev,szabad=()=>true){if(!ac||nema||koszonSor.length>3)return;koszonSor.push(nev);if(!koszonIdo)koszonLep(szabad)}
function koszonLep(szabad){koszonIdo=0;if(!koszonSor.length)return;if(nema||!szabad()){koszonSor=[];return}
  if(!mond){const n=nevHang(koszonSor.shift()),x=n?(koszonSor.length?null:mondatHoz('erkezik')):mondatHoz('uj'),l=[n,x].filter(Boolean);if(l.length&&eredetiNevMondas(l)&&mond)mond.fajta=null}
  koszonIdo=setTimeout(koszonLep,250,szabad)}
