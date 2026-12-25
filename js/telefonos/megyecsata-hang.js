// A telefonos Megyecsata rövid hangjai, fájl nélkül (WebAudio), és a némítás megjegyzése. Az iPhone csak koppintás után enged hangot.
let ac=null,ki=null;
export let nema=(()=>{try{return localStorage.getItem('mcs-nema')==='1'}catch{return false}})();
export const nemit=()=>{nema=!nema;try{localStorage.setItem('mcs-nema',nema?'1':'0')}catch{}return nema};
const felold=()=>{try{if(!ac){ac=new AudioContext();ki=ac.createDynamicsCompressor();ki.connect(ac.destination)}if(ac.state!=='running')ac.resume()}catch{}};
for(const e of ['pointerup','touchend','click','keydown'])addEventListener(e,felold,true);
const hangj=(f0,f1,h,v,tip='sine',k=0)=>{const t=ac.currentTime+k,o=ac.createOscillator(),g=ac.createGain();o.type=tip;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+h);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+h);o.connect(g).connect(ki);o.start(t);o.stop(t+h+.02)};
const dallam=(hangok,koz,h,v,tip)=>hangok.forEach((f,i)=>hangj(f,f*.995,h,v,tip,i*koz));
const E={
  kerdes:()=>dallam([660,880],.11,.18,.22,'triangle'),
  jo:()=>dallam([784,988,1319],.09,.24,.2,'triangle'),
  rossz:()=>{hangj(240,170,.22,.22,'sawtooth');hangj(180,110,.3,.2,'sawtooth',.18)},
  foglal:()=>{hangj(130,60,.2,.45);dallam([523,784],.1,.22,.18,'triangle')},
  tejossz:()=>dallam([880,880,1175],.14,.16,.28,'square'),
  gyoz:()=>{dallam([523,659,784,1047],.14,.3,.22,'triangle');for(const f of [1047,1319,1568])hangj(f,f,.9,.12,'triangle',.62)}};
export const hang=n=>{if(nema||!ac)return;try{if(ac.state!=='running')ac.resume();E[n]?.()}catch{}};
