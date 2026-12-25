// Esti díjkiosztó a menüből: előbb mindenki kap egy kedves címet (véletlen sorrendben), aztán jön a dobogó, végül egy közös tábla.
// A dobogón kívüli helyezést és pontot sehol nem mutatjuk, hogy senki ne érezze magát utolsónak. Azonos pont: közös hely.
// Akinek van pontja, a saját legjobb játéka után kap címet (j.jp: pontok játékonként, gazda.js), ezért az indok mindig igaz.
// A mondatok: narracio.js, dij*. Felvétel nélkül is végigmegy, a szöveg a képernyőn van.
// A díjazott neve is elhangzik felvételről, mindig a mondat előtt vagy után, sosem egyszerre; akinek a nevéhez nincs felvétel (vendég), annál csak a mondat szól.
const JATEKBOL={verseny:'A havas utak ásza',kigyo:'Sálkötő nagymester',hogolyo:'Hógolyós mesterlövész',leghoki:'Jégkorongvarázsló',renszarvas:'Rénszarvas-suttogó',hovar:'Hóvárépítő nagymester',torony:'Ajándéktorony-mérnök',minigolf:'Cukorbotos golfművész',manocsuzli:'Csúzlis várromboló',kiaz:'A család szeme fénye',rajz:'A család rajzművésze',szokereso:'Mézeskalács-szótudós',mikulas:'Nesztelen lopakodó',grincs:'Karácsonyi mesterdetektív',hatproba:'A sarki hatpróba hőse',aknakereso:'Az aknamező legjobb orra',gombfoci:'A gombfoci aranylábúja',bujocska:'Az álcázás nagymestere'};
const KEDVES=['A jókedv nagykövete','Karácsonyi csillag','A Mikulás jobbkeze','Hópehelydíjas','A mosoly mestere','Forrócsoki-szakértő','A fenyőfa jó barátja','Az este lelke','Mézeskalács-kóstoló','Szaloncukor-felfedező','A csillagszóró őre','Ajándékbontó mester','Remek csapattárs','Bátor hóhuszár','A nevetés bajnoka'];
export function cimek(js,nevek,keveres){const volt=new Set(),ki=new Map(),kedves=keveres(KEDVES);
  for(const j of js){const b=Object.entries(j.jp||{}).filter(([a,p])=>p>0&&JATEKBOL[a]).sort((a,b)=>b[1]-a[1])[0];
    if(b&&!volt.has(b[0])){volt.add(b[0]);ki.set(j.k,{cim:JATEKBOL[b[0]],hang:`n-dijcim-${b[0]}-1`,miert:`Ebben gyűjtötte a legtöbb pontját: ${nevek[b[0]]}`})}else{const c=kedves.pop();ki.set(j.k,{cim:c,hang:`n-dijkedves-${KEDVES.indexOf(c)+1}`,miert:'Nélküle nem lett volna ilyen jó ez az este!'})}}
  return ki}
// A dobogó: a három legmagasabb pontszám, holtversenynél többen is
export const dobogo=js=>[...new Set(js.map(j=>j.pont).filter(p=>p>0))].sort((a,b)=>b-a).slice(0,3).map(p=>js.filter(j=>j.pont===p));
const felsorol=l=>l.length>1?l.slice(0,-1).join(', ')+' és '+l.at(-1):l[0];

export const dijkioszto=nevek=>({azon:'dij',nev:'Díjkiosztó',min:1,indit(api){
  const{el,H}=api,szin=api.szin;let elo=true,fazis='nyito',ugrik=false;const kapott=new Set(),lap=el('div',{className:'dij'}),l=()=>api.lista().filter(j=>j.el||j.pont>0),dij=cimek(api.keveres(l()),nevek,api.keveres);
  api.ui.replaceChildren(lap);H.zene('diszitsd',.8);
  const mutat=(...gy)=>{lap.classList.remove('jon');void lap.offsetWidth;lap.classList.add('jon');lap.replaceChildren(...gy)};
  // legalább ennyi ideig, és amíg beszél valaki (legfeljebb 9 mp); a laptopon Enterrel továbbléptethető
  // egymás után szóló felvételek; ha közben a következő díjazott jön (Enter), a régi sor abbamarad
  let sorszam=0,mondok=false;
  async function mondd_(...lepesek){const s=++sorszam,el_=()=>elo&&s===sorszam;mondok=true;H.bemondoAll();
    for(const lep of lepesek){if(!el_())return;lep();let t=0;do{if(!(await api.varj(100,()=>elo)))return;t+=100}while(el_()&&t<8000&&(H.beszel()||H.nevSzol()))}
    if(el_())mondok=false}
  async function var_(ms){ugrik=false;let t=0;while(elo&&!ugrik&&(t<ms||t<9000&&(mondok||H.beszel()||H.nevSzol()))){if(!(await api.varj(100,()=>elo)))return false;t+=100}return elo}
  const messze=()=>{szin.nezet={x:0,y:6.4,z:28,cx:0,cy:1.6,cz:-2}},kozel=k=>{const f=szin.fejhely(k,0);if(f)szin.nezet={x:f.x*.94,y:f.y+(f.y>1?5.8:3.6),z:f.z+11.5,cx:f.x,cy:f.y+.7,cz:f.z}};
  const arcok=js=>el('div',{className:'dijarcok'+(js.length>3?' sok':'')},...js.map(j=>{const i=api.arc(j);i.style.setProperty('--sz',j.szin);return i}));
  const nezet=j=>({v:'var',cim:kapott.has(j.k)&&dij.has(j.k)?'A te díjad: '+dij.get(j.k).cim+'!':'Díjkiosztó!',szoveg:'Nézd a tévét, és tapsold meg a többieket!',gombok:[{a:'taps',f:'Taps'},{a:'ugras',f:'Ugrás'}]});
  async function menet(){await Promise.resolve();if(!elo)return;szin.frissitJatekosok(api.lista(),20);for(const j of api.lista())szin.oszlop(j.k,0);messze();api.mindenNezet();
    mutat(el('h2',{textContent:'Karácsonyi díjkiosztó'}),el('p',{textContent:'Ma este mindenki díjat kap!'}));H.hang('taps');api.narr('dij-nyito',{fontos:true,felirat:false});if(!(await var_(3500)))return;
    fazis='cimek';const sor=api.keveres([...dij.keys()]),ido=sor.length>8?2900:3700;let n=0;
    for(const k of sor){const j=api.jatekos(k);if(!j)continue;const d=dij.get(k);kapott.add(k);kozel(k);mutat(arcok([j]),el('h2',{textContent:j.nev}),el('b',{textContent:d.cim}),el('p',{textContent:d.miert}));api.nezet(j);szin.mod(k,'orom',3);szin.konfetti(k,60);H.hang('cel');const taps=n++%3===1;mondd_(()=>api.nevek([j.nev]),()=>api.felvetel(d.hang,{fontos:true}),...(taps?[()=>api.narr('dij-mindenki',{felirat:false})]:[]));if(!(await var_(ido)))return}
    const D=dobogo(l());sorszam++;mondok=false;if(D.length){fazis='dobogo';messze();mutat(el('h2',{textContent:'És most jöjjön a dobogó!'}));H.hang('dobperges');api.narr('dij-dobogo',{fontos:true,felirat:false});if(!(await var_(2600)))return;
      for(let i=D.length-1;i>=0;i--){const js=D[i].filter(j=>api.jatekos(j.k));if(!js.length)continue;for(const j of js)szin.oszlop(j.k,[4.6,3,1.6][i]);szin.nezet={x:0,y:7,z:30,cx:0,cy:1.5,cz:-2};
        if(!i){mutat(el('h2',{textContent:'A kupa bajnoka…'}));H.hang('dobperges');if(!(await var_(1900)))return}
        mutat(arcok(js),el('h2',{textContent:felsorol(js.map(j=>j.nev))+(i?'':'!')}),el('b',{textContent:i?`${i+1}. hely`:js.length>1?'Közösen nyertétek a kupát!':'A karácsonyi kupa bajnoka'}),el('p',{textContent:js[0].pont+' pont'}));for(const j of js){szin.mod(j.k,'orom',i?3:9);szin.konfetti(j.k,i?60:130)}H.hang('cel');H.hang('taps');
        mondd_(()=>api.narr(i?(i===1?'dij-masodik':'dij-harmadik'):js.length>1?'dij-kozos':'dij-elso',{fontos:true,felirat:false}),()=>api.nevek(js.map(j=>j.nev)));if(!(await var_(i?3300:4600)))return}}
    fazis='vege';sorszam++;mondok=false;D.forEach((g,i)=>g.forEach(j=>szin.oszlop(j.k,[2,1.3,.7][i])));/* a figurák a tábla fölött, fejjel együtt: alacsonyabb dobogó, hátrébb a kamera */{const sok=l().length>8;szin.nezet={x:0,y:sok?8:7,z:sok?36:32,cx:0,cy:sok?-3.4:-1.2,cz:-2}}lap.replaceChildren();api.narr('dij-zaro',{fontos:true,felirat:false});H.hang('taps');
    const hely=j=>D.findIndex(g=>g.includes(j)),t=l().map(j=>({j,h:hely(j)})),s=({j,h})=>({j,nev:j.nev,faj:j.faj,szin:j.szin,ertek:dij.get(j.k)?.cim||'',jel:h<0?'★':h+1+'.'});
    api.eredmeny({lent:true,cim:'Boldog karácsonyt mindenkinek!',sorok:[...t.filter(x=>x.h>=0).sort((a,b)=>a.h-b.h),...api.keveres(t.filter(x=>x.h<0))].map(s),gombok:[{f:'Vissza a menübe',t:api.menu},{f:'Még egyszer!',t:()=>api.ujra()}]})}
  const ujra=()=>szin.frissitJatekosok(api.lista());menet();
  return{szinpados:true,kozelkep:true,nezet,get fazis(){return fazis},frissit(){},tovabb(){ugrik=true},vege(){elo=false;H.bemondoAll();for(const j of api.lista())szin.oszlop(j.k,0)},csatlakozott(j){ujra();api.nezet(j)},visszatert(j){ujra();api.nezet(j)},megszakadt:ujra,kilepett:ujra,
    uz(j,d){if(d.a==='ugras')szin.ugras(j.k);if(d.a==='taps'){const m=performance.now();if(m-(j.tt||0)>1500){j.tt=m;H.hang('taps')}}}}}});
