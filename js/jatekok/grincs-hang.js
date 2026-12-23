// A „Ki a Morcos?” bemondója: a grincs-hang/lista.json mondatai ({fajl, szoveg}), a felvétel a grincs-hang/<fajl>.mp3.
// Gépi hang nincs. Ha egy felvétel hiányzik, csendben marad, a felirat és az ütem ugyanaz. A hossz a játék órájához igazodik.
const MAPPA=new URL('../../grincs-hang/',import.meta.url);let ac,toltes=null;const tar=new Map(),csop=new Map(),sorrend=new Map(),nevTar=new Map();// tar: fájl → tömörített adat (a kicsomagolás lejátszáskor, így alig foglal memóriát)
const keszAc=()=>{try{ac||=new AudioContext();if(ac.state==='suspended')ac.resume();return ac}catch{return null}};
const leker=async f=>{const r=await fetch(new URL(f+'.mp3',MAPPA));if(!r.ok||!/audio|octet/.test(r.headers.get('content-type')||''))throw 0;return r.arrayBuffer()};
export const tolt=()=>toltes||=(async()=>{const l=await(await fetch(new URL('lista.json',MAPPA))).json();for(const e of l){const k=e.fajl.replace(/-\d+$/,'');csop.has(k)||csop.set(k,[]);csop.get(k).push(e)}
  // ha az első három felvétel egyike sincs meg, a mappa még üres: nem kérjük végig a többit
  let siker=0,hiba=0;const elol=e=>/^(kezdo|szabaly)-/.test(e.fajl),sor=[...l].sort((a,b)=>elol(b)-elol(a)),szal=async()=>{while(sor.length&&(siker||hiba<3)){const e=sor.shift();try{tar.set(e.fajl,await leker(e.fajl));siker++}catch{hiba++}}};await Promise.all([szal(),szal(),szal()]);return true})().catch(e=>{console.warn('Morcos: a mondatok listája nem töltődött be',e);toltes=null;return false});
export class Bemondo{
  // nema(): ki van-e kapcsolva a hang; kiir(szöveg|null): a felirat
  constructor({nema,kiir,H}){Object.assign(this,{nema,kiir,H,mos:null,t:0,naplo:[],szolt:0});tolt()}
  get beszel(){return!!this.mos}
  frissit(dt){this.t+=dt;const m=this.mos;if(!m)return;if(m.src&&this.nema()){this.#el(m);m.src=null}if(this.t>=m.vege){this.mos=null;this.kiir(null)}}
  valaszt(kulcs){const l=csop.get(kulcs);if(!l?.length)return null;let s=sorrend.get(kulcs);if(!s?.length){s=l.map((_,i)=>i).sort(()=>Math.random()-.5);if(l.length>1&&l[s.at(-1)]===this.utolso)s.unshift(s.pop());sorrend.set(kulcs,s)}return l[s.pop()]}
  // nev: a mondat előtt elhangzik a játékos neve, ha van róla felvétel (vendégnél csak a feliratban szerepel)
  mond(kulcs,{nev=''}={}){const e=this.valaszt(kulcs);if(!e)return false;this.all();this.utolso=e;const szoveg=(nev?nev+'! ':'')+e.szoveg,m=this.mos={kulcs,fajl:e.fajl,vege:this.t+1.1+szoveg.length*.058,src:null};this.naplo.push(e.fajl);this.kiir(szoveg);
    if(!this.nema()&&tar.has(e.fajl)&&keszAc())this.#szol(m,e.fajl,nev);return true}
  async #szol(m,fajl,nev){try{const l=[];if(nev){const b=await this.#nev(nev);if(b)l.push(b)}l.push(await ac.decodeAudioData(tar.get(fajl).slice(0)));if(this.mos!==m)return;
      const g=ac.createGain();g.connect(ac.destination);m.src={g,l:[]};let t=ac.currentTime+.02;const t0=t;for(const b of l){const s=ac.createBufferSource(),e=ac.createGain(),d=b.getChannelData(0);let x=0,n=0;for(let i=0;i<d.length;i+=8){const q=d[i]*d[i];if(q>4e-4){x+=q;n++}}e.gain.value=n?Math.max(.7,Math.min(1.9,.18/Math.sqrt(x/n))):1;s.buffer=b;s.connect(e).connect(g);s.start(t);m.src.l.push(s);t+=b.duration+.06}
      m.vege=this.t+(t-t0)+.25;this.szolt++}catch{}}
  async #nev(n){if(nevTar.has(n))return nevTar.get(n);let b=null;try{const x=this.H.nevValaszt?.(n,'nevszo');if(x){const r=await fetch(new URL('../../hangok/nevlista/'+x.fajl,import.meta.url));if(r.ok)b=await ac.decodeAudioData(await r.arrayBuffer())}}catch{}nevTar.set(n,b);return b}
  #el(m){if(!m.src)return;m.src.g.gain.setTargetAtTime(0,ac.currentTime,.03);for(const s of m.src.l)try{s.stop(ac.currentTime+.15)}catch{}}
  all(){const m=this.mos;if(!m)return;this.mos=null;this.#el(m);this.kiir(null)}
  szunet(b){if(ac)b?ac.suspend():ac.resume()}
}
// Két saját effekt, felvétel nélkül: a cukorbot-ketrec csattanása és a manó morgása
export function effekt(n,nema){if(nema||!keszAc())return;const t=ac.currentTime,szol=(tip,f,ido,v,k=0)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=tip;o.frequency.setValueAtTime(f[0],t+k);f.slice(1).forEach((x,i)=>o.frequency.exponentialRampToValueAtTime(x,t+k+ido*(i+1)/(f.length-1)));g.gain.setValueAtTime(.001,t+k);g.gain.exponentialRampToValueAtTime(v,t+k+.015);g.gain.exponentialRampToValueAtTime(.001,t+k+ido);o.connect(g).connect(ac.destination);o.start(t+k);o.stop(t+k+ido+.05)};
  if(n==='ketrec'){szol('square',[190,70],.25,.16);for(const[k,f]of[[.02,1320],[.05,1760],[.09,2210]])szol('triangle',[f,f*.99],.7,.1,k)}
  if(n==='morog'){szol('sawtooth',[95,140,80,120,65],.8,.16);szol('square',[48,66,42],.8,.08)}
  if(n==='pukk'){szol('square',[900,140],.22,.13);szol('sine',[240,70],.3,.35)}}
