// Telefonon a nyitóoldal ne töltse le a tévés játékot (3D falu, minden játék, hangok), amíg nem kérik: a négy telefonos játékhoz nem kell.
// Gépen, tévén, tableten minden marad a régiben.
import {meresMegnyitas,MERUNK} from './meres.js';
const telefon=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600;
const tolt=()=>{import('./gazda.js');import('./mozi.js')};
if(!telefon)tolt();
else{
  const gomb=document.getElementById('indul'),szoveg=document.querySelector('#kezdo p'),sor=document.getElementById('eszkoz'),eredeti=szoveg.textContent;
  meresMegnyitas('/');window.__mert=true;import('./sugo.js');sor.style.display='none';
  szoveg.textContent='Csak akkor kell, ha ez a készülék mutatja a képet a tévén.'+(MERUNK?' Névtelen látogatásszámlálás, süti nélkül.':'');
  gomb.textContent='📺 Tévés játékok';gomb.disabled=false;
  gomb.onclick=()=>{gomb.disabled=true;gomb.textContent='Egy pillanat…';szoveg.textContent=eredeti;sor.style.display='';tolt()};
}
