// „Zenefelismerő” a tévén: szól egy dal részlete, és mindenki a saját telefonján tippel a négy válaszból.
// A zene az Apple zeneboltjának 30 másodperces hivatalos részlete, közvetlenül onnan szól: hangfájl nincs a játékban, internet kell hozzá.
import {DALOK} from '../telefonos/zene-dalok.js';import {felismero,tarolo} from './felismero.js';
const VOLT='zene-volt',HANGERO=.9,kis=x=>x.d.toLowerCase();

function forras(api){const{H,keveres}=api,h=new Audio();h.preload='auto';let mostani=null,szakasz=null,nema=false;
  // sz: [mettől, meddig] mp; csak ez a szakasz szól körbe-körbe, amíg tippelni lehet, mert a részlet többi részében elhangzik a dal címe
  async function szolj(cim,sz){mostani=cim;szakasz=sz;const hol=sz?sz[0]:0;nema=hol>.5;h.muted=nema||H.nemaE();h.volume=HANGERO;if(h.src!==cim)h.src=cim;try{h.currentTime=hol}catch{}
    const megy=h.play().then(async()=>{if(h.currentTime<hol-1&&mostani===cim)await new Promise(k=>{h.addEventListener('seeked',k,{once:true});setTimeout(k,2000);h.currentTime=hol});if(mostani===cim){nema=false;h.muted=H.nemaE()}return'szol'},e=>e.name==='NotAllowedError'?'koppints':'nincs');
    return Promise.race([megy,new Promise(k=>setTimeout(()=>k('nincs'),9000))])}
  // ha a zenebolt közben új címre tette a részletet, a dal száma alapján megkérdezzük
  async function ujCim(id){try{const j=await(await fetch(`https://itunes.apple.com/lookup?id=${id}&country=hu`)).json();return j.results?.[0]?.previewUrl||null}catch{return null}}
  return{hang:h,
    // a nemrég hallott dalok csak akkor jönnek újra, ha a többi elfogyott; tízből legfeljebb négy az ismertebbek közül, előadónként legfeljebb kettő
    sorsol(fajta,db){const mind=DALOK.filter(d=>fajta==='v'||d.c===fajta),volt=tarolo.ad(VOLT,[]),friss=keveres(mind.filter(d=>!volt.includes(d.id))),regi=volt.map(id=>mind.find(d=>d.id===id)).filter(Boolean),neh=friss.filter(d=>d.n),kony=friss.filter(d=>!d.n);
      const sor=[];for(const d of [...neh.slice(0,db-4),...kony,...neh.slice(db-4),...regi]){if(sor.length>=db)break;if(!sor.includes(d)&&sor.filter(x=>x.e===d.e).length<2)sor.push(d)}return keveres(sor)},
    // Három rossz válasz ugyanabból a fajtából. „Melyik dal szól?”: legfeljebb kettő ugyanattól az előadótól, hogy a hangjáról ne lehessen rájönni.
    // „Ki énekli?” (ki): akkor kérdezzük, ha a cím végig ott van a részletben; négy különböző előadó, lehetőleg mind férfi vagy mind női hang.
    valaszok(d){const t=keveres(DALOK.filter(x=>x.c===d.c&&kis(x)!==kis(d))).sort((a,b)=>(b.h===d.h)-(a.h===d.h)),l=[];
      if(d.ki){const o=new Set(DALOK.filter(x=>kis(x)===kis(d)).map(x=>x.e));for(const x of t){if(l.length>=3)break;if(!o.has(x.e)){o.add(x.e);l.push(x)}}return keveres([d,...l])}
      for(const x of t){if(l.length>=2)break;if(x.e===d.e&&!l.some(y=>kis(y)===kis(x)))l.push(x)}
      for(const x of t){if(l.length>=3)break;if(!l.some(y=>y.e===x.e||kis(y)===kis(x)))l.push(x)}for(const x of t){if(l.length>=3)break;if(!l.includes(x))l.push(x)}return keveres([d,...l])},
    gomb:(x,d)=>d.ki?{d:x.e}:{d:x.d,e:x.e},kerdes:d=>d.ki?'Ki énekli?':'Melyik dal szól?',megoldas:d=>({d:d.d,e:d.e}),lap:()=>[],
    async indul(d){const sz=d.v?[d.s,d.v]:null;let e=await szolj(d.p,sz);if(e==='nincs'){const c=await ujCim(d.id);if(c&&c!==d.p)e=await szolj(c,sz)}return e},
    potlo:(d,sor)=>keveres(DALOK.filter(x=>x.c===d.c&&!sor.includes(x)))[0],
    elhangzott(d){tarolo.be(VOLT,[...tarolo.ad(VOLT,[]).filter(x=>x!==d.id),d.id].slice(-400))},
    felfed(){szakasz=null},// a megoldásnál már elhangozhat a cím is
    figyel(all){if(!mostani)return;if(all){if(!h.paused)h.pause();return}if(h.paused&&!h.ended&&h.readyState>1)h.play().catch(()=>{});
      h.muted=nema||H.nemaE();const cel=H.beszel()?.22:HANGERO;h.volume=Math.max(0,Math.min(1,h.volume+(cel-h.volume)*.35));if(szakasz&&h.currentTime>=szakasz[1])h.currentTime=szakasz[0]},
    csend(){mostani=szakasz=null;h.pause()}}}

export default felismero({azon:'zene',nev:'Zenefelismerő',nevT:'Zenefelismerőt',leiras:'Szól egy dal, és mindenki a telefonján tippel.',mi:'dal',egy:'dal',kor:10,ido:20000,felfed:7500,toltes:1200,forras,
  fajtak:[['m','🇭🇺 Magyar'],['k','🌍 Külföldi'],['c','🎄 Karácsonyi'],['u','🪗 Mulatós'],['p','🌾 Népdal'],['v','🎲 Vegyes']],fajtaCim:'Milyen zenék szóljanak?',alcim:'Tíz dal, mindenki tippel',
  szabaly:['A tévén szól a zene, a telefonodon négy válasz közül választasz.','Jó válasz: 10 pont, gyorsan akár 20.'],telefonra:'A tévén szól a zene, te itt tippelsz. Jó válasz: 10 pont, gyorsan akár 20.',
  jon:'Figyelj, jön a zene!',biztat:'Jó válasz: 10 pont, gyorsan akár 20.',eztSzolt:'Ez szólt:',ezek:'Ezek szóltak',
  pont:ido=>10+Math.round(10*Math.max(0,1-ido/20000)),osszegzes:a=>`${a.jo} eltalált dal, ${a.pont} pont`});
