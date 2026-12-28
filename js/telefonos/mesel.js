// A mesélő: kész felvételeket mond fel egy telefonon (Filmfelismerő, telefonos Megyecsata).
// Az iPhone csak azt a hangelemet engedi magától szólni, amelyik egyszer már koppintásra megszólalt: ezért végig ugyanaz az egy van.
const CSEND='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
const sz=new Audio();sz.preload='auto';sz.playsInline=true;
let feloldva=false,mostani=null,sorszam=0;
// hangfájl neve a mondatból (FNV-1a): ha a szöveg változik, a régi felvétel magától nem szól tovább
export const hangnev=s=>{let a=0x811c9dc5,b=0x1000193;for(const c of new TextEncoder().encode(s)){a=Math.imul(a^c,0x1000193);b=Math.imul(b^c,0x01000197)}return[a,b].map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')};
// a felvétel előbb letöltődik, és kész hangként kerül a lejátszóba: a titkosított családi oldalon az iPhone a fájlt közvetlenül nem játszaná le
const tar=new Map();
const hoz=cim=>{if(!tar.has(cim)){tar.set(cim,fetch(cim).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))).catch(()=>{tar.delete(cim);return null}));
  if(tar.size>4){const[r,u]=tar.entries().next().value;tar.delete(r);u.then(x=>x&&x!==sz.src&&URL.revokeObjectURL(x))}}return tar.get(cim)};
let kesz=false;// a mostani mondat már a lejátszóban van
let all=false;// szünetben a mesélő is vár, és onnan folytatja, ahol abbahagyta
export const megallit=()=>{all=true;if(kesz)sz.pause()},folytat=()=>{if(!all)return;all=false;if(kesz&&mostani)indul()};
const indul=()=>{if(all)return;const n=sorszam;return sz.play().then(()=>{feloldva=true},e=>{if(e.name==='NotAllowedError')feloldva=false;else if(n===sorszam)mostani=null})};
// koppintásra feloldja a hangot; ami addig nem szólalhatott meg, az most elindul
const felold=()=>{if(feloldva||all)return;feloldva=true;if(!kesz){sz.src=CSEND;sz.title=''}indul()};
for(const e of ['touchend','click','keydown'])addEventListener(e,felold,true);
for(const e of ['ended','error'])sz.addEventListener(e,()=>{if(kesz){mostani=null;kesz=false}});
export const beszel=()=>mostani!==null;
export const elhallgat=()=>{sorszam++;mostani=null;if(kesz){kesz=false;sz.pause()}};
export async function mondd(cim){const n=++sorszam;mostani=cim;const u=await hoz(cim);if(n!==sorszam)return;if(!u){mostani=null;return}kesz=true;sz.src=u;sz.title=cim;try{if('mediaSession'in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:document.title})}catch{}return indul()}
// a következő mondat előre letöltődik, hogy ne késsen
export const elore=cim=>{hoz(cim)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)elhallgat()});

// ═══ a Megyecsata mondatai: a tévés játék felvételei; egy csoportból egy mondat csak akkor jön újra, ha a többi már elhangzott ═══
const MC={kerdes:12,mindenki:6,'sok-jo':8,'keves-jo':8,senki:6,foglal:8,budapest:3,'senki-nem-foglal':4,csata:5,tamad:8,elesett:7,megvedte:7,tipp:5,lassu:4,gyoztes:4};
const mondatos=(elotag,DB,KI={})=>{const zsak={};return(csoport,{esely=1,fontos=false}={})=>{if(!fontos&&(beszel()||Math.random()>=esely))return;
  if(!zsak[csoport]?.length)zsak[csoport]=Array.from({length:DB[csoport]},(_,i)=>i+1).filter(i=>!KI[csoport]?.includes(i)).sort(()=>Math.random()-.5);
  mondd(`hangok/narracio/n-${elotag}-${csoport}-${zsak[csoport].pop()}.mp3`)}};
export const mcMondd=mondatos('mc',MC);
// ═══ a Szókereső mondatai szintén a tévés játékéi; a második lista a kihagyottak: ezek az autókról vagy a tévéről szólnak, telefonon nincs értelmük (teszt/szokereso-hang.mjs lista) ═══
export const SZ={rajt:17,fordulo:15,utolso:12,felido:7,tiz:8,kozben:18,lejart:18,szavaz:13,jo:34,nem:44,hosszu:17,kozte:16,vege:11,senki:6},SZKI={jo:[8,15],nem:[8,37],kozte:[8,11],vege:[4,8]};
export const szMondd=mondatos('sz',SZ,SZKI);
