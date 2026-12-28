// A Szabotázs minigolf hangjai: a felvett mondatok (minigolf-hang/<fajl>.mp3) és néhány helyben készülő effekt.
// Gépi hang nincs: ha egy felvétel hiányzik, csak a felirat jelenik meg. A legelső fájl hiányából tudja, hogy még nincs felvétel.
import {SZOVEG,LISTA} from './minigolf-szoveg.js';
const MAPPA=new URL('../../minigolf-hang/',import.meta.url);let ac=null,ki,tolt=null,most=null,utolso=-1e9;const puffer=new Map(),pakli={};
const keszAc=()=>{try{if(!ac){ac=new AudioContext();ki=ac.createDynamicsCompressor();ki.connect(ac.destination)}if(ac.state!=='running')ac.resume();return ac}catch{return null}};
const egy=async(f,c=ac)=>{const r=await fetch(new URL(f+'.mp3',MAPPA));if(!r.ok)return false;const b=await c.decodeAudioData(await r.arrayBuffer()),d=b.getChannelData(0);let s=0,n=0;for(let i=0;i<d.length;i+=4){const x=d[i]*d[i];if(x>4e-4){s+=x;n++}}puffer.set(f,{b,g:n?Math.max(.7,Math.min(2,.18/Math.sqrt(s/n))):1});return true};
// Az ismertető mondatai előre, a menü betöltésekor: az elsőnek a játék indításakor rögtön szólnia kell. (A kicsomagoláshoz nem kell élő hangkör.)
export const elotolt=()=>{const c=new OfflineAudioContext(1,1,44100);return Promise.all(LISTA.filter(x=>/^(kezdes|szabaly)-/.test(x.fajl)).map(x=>egy(x.fajl,c).catch(()=>{})))};
export const betolt=()=>tolt||=(async()=>{if(!keszAc())return;const l=LISTA.map(x=>x.fajl).filter(f=>!puffer.has(f));if(!puffer.has(LISTA[0].fajl)&&!await egy(l.shift()).catch(()=>false)){tolt=null;return}await Promise.all([0,1,2].map(async()=>{while(l.length)await egy(l.shift()).catch(()=>{})}))})();
export const hallgass=()=>{if(!most)return;const m=most;most=null;try{m.g.gain.setTargetAtTime(0,ac.currentTime,.03);m.s.stop(ac.currentTime+.15)}catch{}};
export const altat=b=>{if(ac)b?ac.suspend():ac.resume()};
export const beszel=()=>!!most||performance.now()<utolso;
export const DB=()=>puffer.size;
// Egy mondat a csoportból, ismétlés nélkül keverve. Ha már szól valami, csak a fontos szakítja félbe. A mondat hosszát adja vissza (mp), vagy 0-t.
export function mond(api,cs,{fontos=false,felirat=true}={}){const H=api.H;if(H.nevSzol())return 0;if((beszel()||H.beszel())&&!fontos)return 0;
  const l=SZOVEG[cs];if(!l)return 0;if(!pakli[cs]?.length)pakli[cs]=api.keveres(l.map((_,i)=>i));const i=pakli[cs].pop(),f=puffer.get(`${cs}-${i+1}`);let h=1.4+l[i].length*.058;hallgass();
  if(f&&ac&&!H.nemaE()&&localStorage.getItem('beszed')!=='0'){H.bemondoAll();const s=ac.createBufferSource(),g=ac.createGain();s.buffer=f.b;g.gain.value=f.g;s.connect(g).connect(ki);const m=most={s,g};s.onended=()=>{if(most===m)most=null};s.start();h=f.b.duration}
  utolso=performance.now()+h*1000;if(felirat)api.bemond(l[i],h*1000+500);return h}
// effektek
const hangj=(f0,f1,h,v,tip='sine',k=0)=>{const t=ac.currentTime+k,o=ac.createOscillator(),g=ac.createGain();o.type=tip;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+h);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+h);o.connect(g).connect(ki);o.start(t);o.stop(t+h+.02)};
let zajB;const zaj=(h,v,f0,f1,q=1)=>{if(!zajB){zajB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=zajB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const t=ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=zajB;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+h);g.gain.setValueAtTime(v*.2,t);g.gain.linearRampToValueAtTime(v,t+h*.25);g.gain.exponentialRampToValueAtTime(.0008,t+h);s.connect(b).connect(g).connect(ki);s.start(t);s.stop(t+h+.02)};
const E={utes:p=>{hangj(900+p*500,260,.07,.25+.2*p,'triangle');zaj(.06,.25,2500,900)},banan:()=>{hangj(500,1900,.28,.2);hangj(1900,300,.45,.16,'sine',.26)},szel:()=>zaj(1.1,.5,400,1300,2),hoember:()=>{hangj(170,70,.35,.4,'sawtooth');zaj(.2,.5,700,200)},ugrato:()=>{for(let i=0;i<5;i++)hangj(180+i*70,420+i*110,.13,.2/(1+i*.4),'triangle',i*.09)},mez:()=>{hangj(260,70,.5,.35);hangj(90,190,.25,.2,'sine',.45)},lyuk:()=>{hangj(700,160,.18,.3);[0,1,2,3].forEach(i=>hangj([784,988,1175,1568][i],[784,988,1175,1568][i]*.995,.5,.13,'triangle',.16+i*.08))}};
const utE={};export const effekt=(api,n,p=0,koz=70)=>{if(!ac||api.H.nemaE())return;const m=performance.now();if(m-(utE[n]||0)<koz)return;utE[n]=m;E[n]?.(p)};
