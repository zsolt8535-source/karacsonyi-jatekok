// „Csillagos este” egy telefonon, tévé nélkül: ugyanaz a játék, saját oldalon. Amit beírnak, csak ennek az oldalnak a memóriájában marad.
import csillag from '../jatekok/csillag.js';import {el} from './alap.js';import {megosztoGomb} from './megosztas.js';import {sajatCsillagKep} from '../jatekok/csillag-lap.js';
const ui=document.getElementById('ui'),uzenet=document.getElementById('uzen');let t=null;
const j=csillag.indit({egyedul:true,el,ui,H:{zene(){},hang(){}},bent:()=>[],uzen(){},narr:()=>false,mindenNezet(){},menu:()=>{location.href='index.html'},
  sajatKep:({nev,sz},felirat)=>megosztoGomb({felirat,alt:'Az én csillagom',fajlnev:'az-en-csillagom.jpg',szoveg:`Az én csillagom: ${sz.csillag.nev}. Neked melyik? https://is.gd/karacsonyi_kupa`,vaszon:()=>sajatCsillagKep(nev,sz)}),
  bemond:s=>{uzenet.textContent=s;uzenet.hidden=false;clearTimeout(t);t=setTimeout(()=>uzenet.hidden=true,4000)}});
let ut=performance.now();const kor=m=>{j.frissit(Math.min(.1,Math.max(0,m-ut)/1000));ut=m;requestAnimationFrame(kor)};requestAnimationFrame(kor);
window.__csillag=j;window.__megy=true;

import {meresMegnyitas} from '../meres.js';meresMegnyitas('/csillagos');
