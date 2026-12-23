// A „Ne ébreszd fel a Mikulást!” narrációja és horkolása. A mondatok felvételei: mikulas-hang/<kulcs>-<szám>.mp3; amelyik hiányzik, az csendben marad
// (a felirata akkor is látszik). Gépi beszédhang nincs. A „miki” kezdetűeket maga a Mikulás mondja, álmosan.
export const MONDATOK={
  bevezeto:['Pszt! A Mikulás elaludt a fotelban, pedig még ki sem osztotta az ajándékokat! Lopakodjatok oda, és hozzátok el őket!',
    'Csendet kérek! A Mikulás csak egy percre hunyta le a szemét. Ez volt három órája. Az ajándékokat nektek kell elhoznotok!',
    'Itt a nagy karácsonyi lopakodás! A Mikulás horkol, a zsákja kiborult, ti pedig olyan halkak vagytok, mint a hópihe. Remélem.'],
  szabaly:['Nyomd a gombot, és lopakodsz. Engedd el, és megdermedsz. Ha a Mikulás kinyitja a szemét, meg se moccanj!',
    'Nyomva tartod: lopakodsz. Elengeded: szobor vagy. Az ajándékoknál tartsd nyomva tovább, és többet is felkapsz!'],
  rajt:['Csss! Lábujjhegyen, indulás!','Indulhat a lopakodás! De aki csoszog, azt hallom ám!','Hajrá! Vagyis inkább: hajrá, de suttogva!'],
  ujra:['Na, még egyszer! A Mikulás már vissza is aludt.','Új este, új zokni! Kezdjük elölről!'],
  elso:['Megvan az első ajándék! Szép, csendes munka volt.','Az első csomag a kosárban! Így kell ezt!','Egy megvan! A Mikulás még semmit sem sejt.'],
  ebred:['Felébredt! Senki se mozduljon!','Nyitva a szeme! Állj!','Jaj, ébren van! Szobrok legyetek!','Megdermedni! Most!','Néz! Levegőt se vegyetek!'],
  megusztak:['Csupa szobor! Ezt megúsztátok.','Senki se mozdult. A Mikulás azt hiszi, kerti törpék vagytok.','Huh! Ilyen jól még a hóember sem tud állni.','Szép volt! A Mikulás szerint ti csak karácsonyfadíszek vagytok.','A Mikulás felébredt. Valaki magyarázza el neki, hogy csak a macska volt.','Senki sem moccant. Még a szaloncukor sem!','Ügyesek! Kirakatbábunak is mehetnétek.'],
  vaklarma:['Vaklárma! Csak a hasát vakarta meg.','Csak álmodott! Azt hiszem, a mákos bejgliről.','Hamis riasztás! Ő csak a párnáját kereste.','Huh! Nem ébredt fel, csak elfogyott a horkolnivalója.','Téves riasztás! Lehet tovább lopakodni.','Csak a nagyi papucsa nyikordult.'],
  zokni:['Zokni a fejre! És a szagából ítélve tegnapi.','Telitalálat! Ez a Mikulás bal zoknija volt.','Rajtakaptak! Most zokniszagú sötétség következik.','Tessék, egy új sapka! Vagyis zokni. Vagyis fúj!'],
  tusszentes:['Hapci! Ez aztán huzat volt! Vissza a rajthoz!','Akkorát tüsszentett, hogy visszarepültetek a kosárhoz!','Egészségére, Mikulás! Az utasok hazaérkeztek.','Ez nem hóvihar volt, hanem az orra!'],
  csomag:['Aki mozog, azt becsomagolják! Masnival együtt!','Hoppá, valakiből ajándék lett! Reméljük, nem cserélik vissza.','Becsomagolva! Már csak a névkártya hiányzik.','A Mikulás álmában is csomagol. Most éppen titeket!','Gyönyörű csomagolás. Kár lenne kibontani.'],
  sokan:['Tömeges lebukás! Ez nem lopakodás volt, hanem felvonulás!','Ajjaj, ennyi embert egyszerre még sosem kapott rajta!','Mindenki egyszerre mozgott! Elefántcsorda a nappaliban!'],
  moho:['Öt csomag egyszerre! Ez vagy nagyon bátor, vagy nagyon rossz ötlet.','Valaki alig látszik ki az ajándékok mögül!','Teljes rakomány! Most csak lassan, mint a csiga!'],
  nagyfogas:['Micsoda fogás! Ezt nevezem szállítmánynak!','Öt csomag épségben hazaért! Meghajlok!'],
  kozbe:['Úgy horkol, hogy a szomszédban is leesett a hó a tetőről.','Halljátok? Ez nem fűrész, ez a Mikulás.','A cica is alszik. Ő legalább nem horkol.','Ha ilyen halkan tudtok járni, miért nem így jöttök le reggel a lépcsőn?','A nagyi is így lopakodik a hűtőhöz éjszaka.','Csendben! A bejgli is lélegzet-visszafojtva figyel.','Vigyázat, a harmadik padlódeszka nyikorog. Vagy a térdetek.','Aki most nevet, az kétszer olyan hangosan nevet!','A szaloncukor papírja rettentő hangos ám!','Aki most csuklik, az nagy bajban van.'],
  tetlen:['Halló! Mindenki szobor? A Mikulás most alszik, lehet menni!','Így húsvétra sem lesz kész! Lopakodjatok!','Az ajándék nem sétál ki magától!'],
  felido:['Félidő! Az óra ketyeg, a Mikulás pedig egyre nyugtalanabb.','Már kezd kialudni a tűz. Vigyázzatok, egyre éberebben alszik!'],
  hajra:['Mindjárt éjfél! Ilyenkor alszik a legrosszabbul!','Hamarosan éjfél! Most gyorsan, de csendben! Tudom, ez nehéz.'],
  tizmp:['Már csak néhány pillanat! Haza a csomagokkal!','Utolsó másodpercek! Ami a kezedben marad, az nem számít!'],
  ejfel:['Éjfél! Megszólalt az óra, és most tényleg felébredt a Mikulás!','Bimm-bamm, éjfél van! Vége a szundinak!'],
  gyoztes:['És megvan az este legcsendesebb lábujjhegye! Taps a győztesnek!','Itt a lopakodók királya! Ennél halkabb csak a hóesés.','Ennyi ajándékot ilyen csendben! A győztest felveszik manónak!'],
  dontetlen:['Holtverseny! Többen is egyformán halkan jártatok!','Döntetlen! Úgy látszik, több mesterlopakodó is van a családban!'],
  ures:['Egyetlen ajándék sem ért haza! De legalább a Mikulás jót aludt.','Nulla ajándék! Ezt a Mikulás is kipihente.'],
  'miki-alom':['Még öt perc, Rudolf...','Nem én ettem meg a mézeskalácsot...','Kicsit balra azt a szánt...','Anyuka, ne ébressz, csak huszonnegyedike van...','Ho... ho... hol a másik zoknim?','Nem kérek több bejglit... na jó, egyet.'],
  'miki-ebred':['Hm? Ki járt itt?','Hö? Mi volt ez a nesz?','Ki az? Rudolf, te vagy?','Csak a macska? Akkor jó...'],
  'miki-vege':['Hohohó! Hiszen ezeket pont nektek hoztam! Köszönöm a segítséget!','Hohohó! Ti kiosztottátok mindet helyettem? Akkor én alszom is tovább!']
};
// ---- hangszórók: saját hangkör, a közös némítást és a „Felolvasás” gombot tiszteli
let ac=null,zajB=null,ki=null;const keszAc=()=>{try{ac||=new AudioContext();if(ac.state==='suspended')ac.resume();return ac}catch{return null}};
const MAPPA=new URL('../../mikulas-hang/',import.meta.url),puffer=new Map();let tolt=null;
// Négyesével tölt; ha az első négy közül egy sincs meg, a mappa még üres, nem kérdezgeti tovább
const nevek=()=>Object.entries(MONDATOK).flatMap(([k,m])=>m.map((_,i)=>k+'-'+(i+1)));
const egy=async(n,c)=>{try{const r=await fetch(new URL(n+'.mp3',MAPPA));if(!r.ok)return;const b=await c.decodeAudioData(await r.arrayBuffer()),d=b.getChannelData(0);let s=0,db=0;for(let i=0;i<d.length;i+=4){const x=d[i]*d[i];if(x>4e-4){s+=x;db++}}puffer.set(n,{b,g:db?Math.max(.7,Math.min(2,.18/Math.sqrt(s/db))):1})}catch{}};
// Az ismertető mondatai előre, a menü betöltésekor: az elsőnek a játék indításakor rögtön szólnia kell. (A kicsomagoláshoz nem kell élő hangkör.)
export const elotolt=()=>{const c=new OfflineAudioContext(1,1,44100);return Promise.all(nevek().filter(n=>/^(bevezeto|szabaly)-/.test(n)).map(n=>egy(n,c)))};
const toltes=()=>tolt||=(async()=>{const l=nevek().filter(n=>!puffer.has(n)),c=keszAc();if(!c)return;
  while(l.length){await Promise.all(l.splice(0,4).map(n=>egy(n,c)));if(!puffer.size)return}})();
export class Beszelo{
  constructor(api){this.api=api;this.sorsz={};this.most=null;this.naplo=[];toltes()}
  get nema(){return this.api.H.nemaE()||localStorage.getItem('beszed')==='0'}
  get beszel(){return!!this.most&&performance.now()<this.most.vege}
  allj(){const m=this.most;this.most=null;if(m?.src){m.g.gain.setTargetAtTime(0,ac.currentTime,.03);m.src.stop(ac.currentTime+.15)}}
  // Egyszerre egy mondat szól; ha már beszél, az új kimarad, kivéve a fontosat. Visszaadja, hány ezredmásodpercig tart (0: nem hangzott el).
  mond(kulcs,{fontos=false,felirat=true}={}){const l=MONDATOK[kulcs];if(!l||this.beszel&&!fontos||this.api.H.nevSzol())return 0;const i=this.sorsz[kulcs]=((this.sorsz[kulcs]??(Math.random()*l.length|0))+1)%l.length,n=kulcs+'-'+(i+1),f=puffer.get(n);this.allj();
    const ms=f?f.b.duration*1e3+120:900+l[i].length*62;this.most={kulcs,vege:performance.now()+ms};this.naplo.push(n);
    if(f&&!this.nema&&keszAc()){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=f.b;g.gain.value=f.g;s.connect(g).connect(ac.destination);s.start();Object.assign(this.most,{src:s,g})}
    if(felirat)this.api.bemond(l[i],ms+350);return ms}
  frissit(){if(this.most?.src&&this.nema)this.allj()}}
// ---- a horkolás és a mókás zajok helyben készülnek
export function zorej(H,n,e=1){if(H.nemaE())return;const c=keszAc();if(!c)return;const t=c.currentTime+.01;if(!ki){ki=c.createDynamicsCompressor();ki.connect(c.destination)}
  if(!zajB){zajB=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=zajB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const szol=(tip,f,ido,v,k=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=tip;o.frequency.setValueAtTime(f[0],t+k);for(let i=1;i<f.length;i++)o.frequency.exponentialRampToValueAtTime(f[i],t+k+ido*i/(f.length-1));g.gain.setValueAtTime(.001,t+k);g.gain.exponentialRampToValueAtTime(v,t+k+.02);g.gain.exponentialRampToValueAtTime(.001,t+k+ido);o.connect(g).connect(ki);o.start(t+k);o.stop(t+k+ido+.05)};
  const zaj=(tip,f,f2,ido,v,k=0,q=1)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=zajB;s.loop=true;b.type=tip;b.Q.value=q;b.frequency.setValueAtTime(f,t+k);b.frequency.exponentialRampToValueAtTime(f2,t+k+ido);g.gain.setValueAtTime(.001,t+k);g.gain.exponentialRampToValueAtTime(v,t+k+ido*.35);g.gain.exponentialRampToValueAtTime(.001,t+k+ido);s.connect(b).connect(g);g.connect(ki);s.start(t+k);s.stop(t+k+ido+.03);return g};
  if(n==='be'){/* belégzés: recsegő horkantás */const g=zaj('bandpass',210,430,1.25,.75*e,0,2.2),l=c.createOscillator(),lg=c.createGain();l.type='sawtooth';l.frequency.setValueAtTime(26,t);l.frequency.linearRampToValueAtTime(38,t+1.2);lg.gain.value=.3*e;l.connect(lg).connect(g.gain);l.start(t);l.stop(t+1.15);szol('sawtooth',[62,88,70],1.15,.13*e)}
  if(n==='ki'){zaj('bandpass',900,380,1.1,.2*e,0,1.2);szol('sine',[820,1150,620],.95,.035*e,.05)}
  if(n==='pukk'){szol('sine',[700,190],.09,.3);zaj('highpass',2500,1800,.05,.3)}
  if(n==='hm')szol('triangle',[150,190,140],.4,.22);
  if(n==='ebred'){szol('square',[330,660],.16,.12);szol('square',[415,830],.28,.12,.14)}
  if(n==='hapci'){zaj('bandpass',700,2600,.75,.3,0,1);zaj('bandpass',3000,500,.7,1.1,.62,.8);szol('sawtooth',[420,130],.35,.2,.62)}
  if(n==='suhan')zaj('bandpass',500,2200,.4,.35,0,1.5);if(n==='papir')for(let i=0;i<7;i++)zaj('highpass',2600+i*300,4200,.09,.3,i*.07);
  if(n==='lep')zaj('lowpass',300,160,.09,.16);if(n==='nyikk')szol('sawtooth',[380,560,430],.22,.03);
  if(n==='bimm')for(let i=0;i<4;i++){szol('sine',[392,391],1.5,.3,i*.62);szol('sine',[988,985],.9,.1,i*.62);szol('triangle',[196,196],1.6,.2,i*.62)}}
