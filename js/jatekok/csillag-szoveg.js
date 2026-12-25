// „Csillagos este”: a szövegek. A horoszkópos rész játék, ezért mindenhol kedves és biztató; a csillagászati rész tény.
import {JEGYEK,EGTAJ} from './csillag-szamol.js';

export const JEL=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
export const ELEM=['tűz','föld','levegő','víz','tűz','föld','levegő','víz','tűz','föld','levegő','víz'];
export const JEGY=[
  {mikor:'márc. 21. – ápr. 19.',leiras:'Lendületes és bátor: amibe belevág, azt teljes szívvel csinálja. Mellette nem lehet unatkozni.',hold:'gyorsan lángra lobban, és ugyanilyen gyorsan megbocsát',asz:'határozottnak és frissnek látszik'},
  {mikor:'ápr. 20. – máj. 20.',leiras:'Nyugodt, hűséges és szereti a szép, jó dolgokat. Aki mellette van, biztonságban érzi magát.',hold:'a meleg otthon és a jó falatok nyugtatják meg',asz:'megbízhatónak és higgadtnak látszik'},
  {mikor:'máj. 21. – jún. 20.',leiras:'Kíváncsi, szellemes és mindenkivel szót ért. Vele egy este sem telik el csendben.',hold:'beszélgetés közben könnyebbül meg a legjobban',asz:'vidámnak és közlékenynek látszik'},
  {mikor:'jún. 21. – júl. 22.',leiras:'Gondoskodó és melegszívű: észreveszi, ha valakinek hiányzik valami. A család nála az első.',hold:'mélyen érez, és sokáig őrzi a szép emlékeket',asz:'kedvesnek és figyelmesnek látszik'},
  {mikor:'júl. 23. – aug. 22.',leiras:'Nagylelkű, vidám és bátran vállalja magát. Ahol megjelenik, ott fény lesz.',hold:'a szeretet és a dicséret tölti fel',asz:'magabiztosnak és sugárzónak látszik'},
  {mikor:'aug. 23. – szept. 22.',leiras:'Figyelmes, ügyes és pontos: a kis dolgokkal mutatja ki, hogy szeret. Lehet rá számítani.',hold:'akkor nyugodt, ha segíthet és rendben vannak a dolgok',asz:'szerénynek és összeszedettnek látszik'},
  {mikor:'szept. 23. – okt. 22.',leiras:'Békeszerető, igazságos és jó ízlésű. Mindenkiben megtalálja a jót.',hold:'a harmóniában és a jó társaságban érzi jól magát',asz:'bájosnak és barátságosnak látszik'},
  {mikor:'okt. 23. – nov. 21.',leiras:'Szenvedélyes, mély és kitartó. Akit a szívébe zár, azért bármit megtesz.',hold:'mindent nagyon átél, és ritkán felejt',asz:'titokzatosnak és erősnek látszik'},
  {mikor:'nov. 22. – dec. 21.',leiras:'Derűlátó, szabad és kalandvágyó. A jókedve átragad másokra is.',hold:'egy új terv vagy utazás rögtön feldobja',asz:'nyitottnak és jókedvűnek látszik'},
  {mikor:'dec. 22. – jan. 19.',leiras:'Céltudatos, türelmes és száraz humorú. Amit megígér, azt meg is csinálja.',hold:'ritkán panaszkodik, inkább megoldja a gondot',asz:'komolynak és megfontoltnak látszik'},
  {mikor:'jan. 20. – febr. 18.',leiras:'Eredeti, segítőkész és a maga útját járja. Mindig van egy meglepő ötlete.',hold:'szereti a szabadságot és a jó barátokat',asz:'különlegesnek és barátságosnak látszik'},
  {mikor:'febr. 19. – márc. 20.',leiras:'Álmodozó, érzékeny és nagyon együttérző. Meghallja azt is, amit nem mondanak ki.',hold:'a zene, a mesék és a csendes esték töltik fel',asz:'szelídnek és álmodozónak látszik'}];

// Az elemek párosítása (tűz, föld, levegő, víz)
const PAROK={'tűz tűz':['Két láng','Együtt kétszer akkora a lendület: ha ti valamit kitaláltok, az meg is történik.'],
  'föld föld':['Szilárd alap','Mindketten tudjátok, mit ér a megbízhatóság. Amit ketten építetek, az sokáig áll.'],
  'levegő levegő':['Véget nem érő beszélgetés','Mindig van mit mesélnetek egymásnak, és értitek egymás gondolatait.'],
  'víz víz':['Szavak nélkül','Megérzitek egymás hangulatát, mielőtt bármit mondanátok.'],
  'levegő tűz':['A szél és a tűz','Az egyik ötletet hoz, a másik lángra lobbantja: ti egymást röpítitek előre.'],
  'föld víz':['Kert és eső','Az egyik biztos talajt ad, a másik életet visz bele: mellettetek minden kivirul.'],
  'föld tűz':['Kandalló','A tűz meleget ad, a kő megtartja: lendület és józanság egy helyen.'],
  'tűz víz':['Forró tea','Különbözők vagytok, és pont ettől izgalmas: együtt melegítetek át mindent.'],
  'föld levegő':['Sárkányrepülés','Az egyik a magasba száll, a másik fogja a zsinórt: így mindketten biztonságban szárnyaltok.'],
  'levegő víz':['Hullámok','Az egyik érzéseket hoz, a másik szavakat talál hozzájuk: jól kiegészítitek egymást.']};
export function par(a,b){const e=[ELEM[a],ELEM[b]].sort((x,y)=>x.localeCompare(y,'hu')).join(' '),[cim,szoveg]=PAROK[e];return{kulcs:e,cim,szoveg}}
export const PAR_KULCSOK=Object.keys(PAROK);
export const ELEM_PARNEV=k=>PAROK[k];

export const HOLD_SZOVEG={'újhold':'Újhold volt: a Hold nem látszott, ezért különösen sok csillag ragyogott.','növő holdsarló':'Vékony, növő holdsarló ült az égen.',
  'első negyed':'A Hold félig volt megvilágítva, és egyre nőtt.','növő Hold':'A Hold már majdnem kerek volt, és napról napra nőtt.','telihold':'Telihold volt: a Hold bevilágította az egész éjszakát.',
  'fogyó Hold':'A Hold a telihold után járt, lassan fogyott.','utolsó negyed':'A Hold félig volt megvilágítva, és fogyott.','fogyó holdsarló':'Vékony, fogyó holdsarló maradt a Holdból.'};

// Ami egy-egy csillagképről elmondható
export const MESE={'Nagy Medve':'Ebben van a Göncölszekér, amit szinte mindenki felismer.','Kis Medve':'A farka végén ül a Sarkcsillag, ami mindig északot mutat.','Kassziopeia':'W alakú királynő: egész évben látható Magyarországról.',
  'Hattyú':'Észak Keresztjének is hívják: a Tejút fölött repül.','Lant':'Itt ragyog a Vega, a nyári ég egyik legfényesebb csillaga.','Sas':'Az Altair a szeme: a Vegával és a Denebbel a Nyári Háromszöget alkotja.',
  'Orion':'A vadász: a három egyforma csillag az öve. A tél királya.','Nagy Kutya':'Itt van a Szíriusz, az éjszakai ég legfényesebb csillaga.','Bika':'A vörös Aldebaran a bika szeme, a vállán a Fiastyúk csillaghalmaz ül.',
  'Ikrek':'A két fényes fej Castor és Pollux, a hűséges testvérpár.','Oroszlán':'A tavaszi ég ura: a feje fordított kérdőjelet formáz.','Ökörhajcsár':'Az Arcturus lakik benne, a narancsos óriás.',
  'Szűz':'A Spica a kezében tartott búzakalász.','Skorpió':'A vörös Antares a szíve. Nyáron bukkan fel alacsonyan délen.','Nyilas':'Errefelé van a Tejútrendszer közepe.',
  'Pegazus':'A szárnyas ló teste egy nagy négyzet: az őszi ég jele.','Androméda':'Itt látszik az Androméda-galaxis, az egyik legtávolabbi dolog, amit szabad szemmel látni lehet.','Perzeusz':'Augusztusban innen látszanak hullani a Perseidák csillagai.',
  'Szekeres':'A sárga Capella a legfényesebb csillaga.','Herkules':'A hős, benne egy gyönyörű gömbhalmazzal.','Sárkány':'A Kis és a Nagy Medve között kanyarog.','Cefeusz':'A király, Kassziopeia férje: kis házikót formáz.',
  'Halak':'Két, zsinórral összekötött hal.','Vízöntő':'Az őszi ég vízhordója.','Bak':'Ősi csillagkép: félig kecske, félig hal.','Mérleg':'Az állatöv egyetlen tárgya.','Kos':'Az aranygyapjas kos a görög mesékből.','Rák':'Halvány, de a közepén ott a Méhkas csillaghalmaz.',
  'Északi Korona':'Félkör alakú, apró ékszer az Ökörhajcsár mellett.','Delfin':'Kicsi, de azonnal felismerhető ugró delfin.'};

export const TUDTAD=['A csillagok fénye évekig, évszázadokig utazik hozzánk: a múltjukat látjuk.','A Hold évente kb. 4 centivel távolodik a Földtől.','A Jupiter akkora, hogy több mint ezer Föld férne bele.',
  'A Szaturnusz átlagos sűrűsége kisebb a vízénél.','Egy sötét vidéki éjszakán kb. kétezer csillagot lehet szabad szemmel látni.','A horoszkóp jegyei azóta elcsúsztak a csillagképekhez képest: a Föld tengelye lassan billeg.'];

export const datumSzoveg=({e,h,n})=>`${e}. ${['január','február','március','április','május','június','július','augusztus','szeptember','október','november','december'][h-1]} ${n}.`;
export const idoSzoveg=({o,p})=>o==null?'':`${o}:${String(p||0).padStart(2,'0')}`;

// Mi látszott aznap este: az égen magasan álló, nevezetes csillagképek (kozepek: {név: magasság})
export const esteMondatok=(g,magasak)=>{const b=g.bolygok.filter(x=>x.hely[0]>5),m=[];
  m.push(HOLD_SZOVEG[g.hold.nev]+(g.hold.hely[0]>0?` Éppen ${EGTAJ(g.hold.hely[1])} állt.`:' Ebben az órában a látóhatár alatt volt.'));
  m.push(b.length?`Szabad szemmel látható bolygó: ${b.map(x=>`${x.nev} (${EGTAJ(x.hely[1])})`).join(', ')}.`:'Ebben az órában egy fényes bolygó sem volt a látóhatár fölött.');
  const mese=magasak.filter(n=>MESE[n]).slice(0,3);for(const n of mese)m.push(`${n}: ${MESE[n]}`);
  if(g.nap[0]>-6)m.push('Ekkor még nem sötétedett be teljesen: a csillagok egy része csak később bukkant elő.');return m};

// Egy ember lapja (ki: 'a' | 'b'; sz: a szuletes() eredménye)
export function emberSorok(sz){const j=i=>`${JEL[i]}\uFE0E ${JEGYEK[i]}`,k=sz.nap[0];
  const s=[['Napjegy',sz.nap.map(j).join(' vagy ')+(sz.nap.length>1?' (jegyhatár: a pontos óra döntene)':'')],['A Nap valójában itt járt',`${sz.kep} csillagkép`],
    ['Holdjegy',sz.hold.map(j).join(' vagy ')+(sz.hold.length>1?' (aznap váltott)':'')],['Aszcendens',sz.asz==null?'ehhez kellene a születés órája':j(sz.asz)]];
  const l=[JEGY[k].leiras,`A Holdja szerint ${JEGY[sz.hold[0]].hold}.`];if(sz.asz!=null)l.push(`Az aszcendense szerint elsőre ${JEGY[sz.asz].asz}.`);
  return{adatok:s,leiras:l,csillag:`A ma látott fénye kb. ${Math.round(sz.csillag.feny)} éve indult: nagyjából akkor, amikor megszületett.`}}
