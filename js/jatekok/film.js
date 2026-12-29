// „Filmfelismerő” a tévén: egy filmszereplő három mondatban meséli el a történetét, egyre könnyebben, és négy cím közül kell kitalálni a filmet.
// Mindenki tippel (egyszer), minden jó válasz pontot ér, a gyorsabb többet; ha mindenki tippelt, rögtön jön a megoldás. A felvételek a telefonos változatéi (film-hang/).
import {FILMEK} from '../telefonos/film-filmek.js';import {mondd,elhallgat,elore,hangnev,megallit,folytat} from '../telefonos/mesel.js';import {felismero,tarolo} from './felismero.js';
const VOLT='film-volt',CIMEK=4,MONDAT=[0,11000,22000];// mikor jön a három mondat; a legkönnyebb csak az utolsó 8 másodpercre
const fajl=s=>`film-hang/${hangnev(s)}.mp3`;

function forras(api){const{H,keveres,el}=api;let sorok=[],film=null,hol=-1,all=false,nema=false;
  return{
    // a nemrég látott filmek csak akkor jönnek újra, ha a többi már elfogyott
    sorsol(fajta,db){const mind=FILMEK.filter(x=>fajta==='x'||x.c===fajta),volt=tarolo.ad(VOLT,[]);return keveres([...keveres(mind.filter(x=>!volt.includes(x.d))),...volt.map(d=>mind.find(x=>x.d===d)).filter(Boolean)].slice(0,db))},
    // a rossz címek ugyanabból a fajtából, lehetőleg hasonló filmek
    valaszok(f){const t=keveres(FILMEK.filter(x=>x.c===f.c&&x!==f));return keveres([f,...[...t.filter(x=>x.r===f.r),...t.filter(x=>x.r!==f.r)].slice(0,CIMEK-1)])},
    gomb:x=>({d:x.d}),kerdes:()=>'Melyik film ez?',megoldas:f=>({d:f.d}),
    async indul(f){elore(fajl(f.s[0]));return'szol'},potlo:()=>null,
    lap(f){film=f;hol=-1;sorok=f.s.map(s=>el('p',{textContent:s}));return[el('div',{className:'fl-szoveg'},...sorok)]},
    elhangzott(f){tarolo.be(VOLT,[...tarolo.ad(VOLT,[]).filter(x=>x!==f.d),f.d].slice(-60))},
    ido(ms){const m=MONDAT.findLastIndex(t=>ms>=t);if(m===hol)return;hol=m;sorok.forEach((p,i)=>p.classList.toggle('lat',i<=m));if(!H.nemaE())mondd(fajl(film.s[m]));if(film.s[m+1])elore(fajl(film.s[m+1]));return true},
    // a telefonon is olvasható, ami eddig elhangzott
    sorok:()=>film&&hol>=0?film.s.slice(0,hol+1):[film.s[0]],
    felfed(){elhallgat();sorok.forEach(p=>p.classList.add('lat'))},
    figyel(a){if(a!==all){all=a;a?megallit():folytat()}const n=H.nemaE();if(n!==nema){nema=n;if(n)elhallgat()}},
    csend(){elhallgat();folytat();all=false}}}

export default felismero({azon:'film',nev:'Filmfelismerő',nevT:'Filmfelismerőt',leiras:'Egy szereplő mesél, találjátok ki, melyik film az!',mi:'film',egy:'film',kor:10,ido:30000,felfed:7000,toltes:1500,forras,
  fajtak:[['x','🎲 Vegyes'],['m','🦁 Mesefilm'],['k','💥 Kaland, akció'],['v','😂 Vígjáték, szerelem']],fajtaCim:'Milyen filmek legyenek?',alcim:'Tíz film, mindenki tippel',
  szabaly:['Egy szereplő három mondatban meséli el a filmet, a telefonodon is olvashatod.','Jó válasz: 10 pont, gyorsan akár 20. Csak egyszer lehet tippelni!'],telefonra:'A tévén egy szereplő mesél. Te itt tippelsz: jó válasz 10 pont, gyorsan akár 20.',
  jon:'Figyelj, jön a film!',biztat:'Jó válasz: 10 pont, gyorsan akár 20.',eztSzolt:'Ez volt a film:',ezek:'Ezek a filmek voltak',
  pont:ido=>10+Math.round(10*Math.max(0,1-ido/30000)),osszegzes:a=>`${a.jo} eltalált film, ${a.pont} pont`});
