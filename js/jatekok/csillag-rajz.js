// „Csillagos este”: az égbolt kirajzolása vászonra (tévé, telefonos emlékkép, PDF – mind ezt használja).
import {VONALAK,KEPEK,NEVES} from './csillag-adat.js';
import {terkep} from './csillag-szamol.js';

// A csillagászati könyvtár csak akkor töltődik be, amikor először kell
let asztroIg;export const asztro=()=>globalThis.Astronomy?Promise.resolve():asztroIg??=new Promise((jo,rossz)=>{const s=document.createElement('script');s.src=new URL('../../vendor/astronomy.browser.min.js',import.meta.url).href;s.onload=jo;s.onerror=()=>{asztroIg=null;s.remove();rossz(Error('nem töltődött be'))};document.head.append(s)});

export const szin=bv=>bv<0?'#aac6ff':bv<.3?'#d5e2ff':bv<.6?'#ffffff':bv<.9?'#fff0cc':bv<1.3?'#ffdca0':'#ffbd80';
const BOLYGO={Merkúr:'#d8c4a8',Vénusz:'#fff3c4',Mars:'#ff7b4d',Jupiter:'#ffd9a0',Szaturnusz:'#e9cd7a'};

export function holdRajz(c,x,y,r,fazis){const k=Math.cos(fazis*Math.PI/180);c.save();c.translate(x,y);
  c.fillStyle='#2b3358';c.beginPath();c.arc(0,0,r,0,7);c.fill();
  if(fazis>180)c.scale(-1,1);c.fillStyle='#fbf3d0';c.beginPath();c.arc(0,0,r,-Math.PI/2,Math.PI/2);c.ellipse(0,0,Math.abs(k)*r,r,0,Math.PI/2,-Math.PI/2,k>0);c.fill();c.restore()}

// Magasan álló csillagképek (a szöveghez): név → a vonalpontjaik átlagos magassága, felülről lefelé
export function magasKepek(g){return Object.entries(VONALAK).map(([k,l])=>{const p=l.flat().map(q=>g.irany(q[0],q[1])[0]);return[KEPEK[k],p.reduce((s,x)=>s+x,0)/p.length]}).filter(x=>x[1]>25).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}

// Feliratos tábla a megjelölt csillaghoz, vezetővonallal a térkép közepe felé (hogy ne lógjon le)
export function csillagTabla(c,px,py,{x,y,r,e,felirat,szin='#ffc83d',meret,sor=0}){
  let dx=x-px,dy=y-py;const h=Math.hypot(dx,dy)||1;dx/=h;dy/=h;if(h<r*.12){dx=0;dy=-1}
  c.font=`900 ${meret}px system-ui,-apple-system,sans-serif`;const s='★ '+felirat,w=c.measureText(s).width+meret*1.1,m=meret*1.75,
    cx=Math.max(x-r+w/2,Math.min(x+r-w/2,px+dx*95*e+(dx<0?-w*.25:w*.25))),cy=Math.max(y-r+m,Math.min(y+r-m,py+dy*95*e+sor*m*1.15));
  c.strokeStyle=szin;c.lineWidth=3*e;c.beginPath();const a=Math.atan2(cy-py,cx-px);c.moveTo(px+Math.cos(a)*27*e,py+Math.sin(a)*27*e);c.lineTo(cx,cy);c.stroke();
  c.fillStyle=szin;c.beginPath();c.roundRect(cx-w/2,cy-m/2,w,m,m/2);c.fill();c.lineWidth=2*e;c.strokeStyle='#fff';c.stroke();c.fillStyle='#0b1440';c.textAlign='center';c.textBaseline='middle';c.fillText(s,cx,cy+1)}
// Fénylő célkereszt a csillag köré; t: a villogás ideje másodpercben (null: állókép)
export function celkereszt(c,px,py,e,szin='#ffc83d',t=null){const p=t==null?0:(Math.sin(t*3.6)+1)/2;
  const g=c.createRadialGradient(px,py,0,px,py,34*e);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.18,szin);g.addColorStop(1,'rgba(255,200,61,0)');c.globalAlpha=.75;c.fillStyle=g;c.beginPath();c.arc(px,py,34*e,0,7);c.fill();c.globalAlpha=1;
  c.fillStyle='#fff';c.beginPath();c.arc(px,py,5.5*e,0,7);c.fill();c.strokeStyle=szin;c.lineWidth=4*e;c.beginPath();c.arc(px,py,(19+p*5)*e,0,7);c.stroke();
  c.beginPath();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){c.moveTo(px+a*(24+p*5)*e,py+b*(24+p*5)*e);c.lineTo(px+a*(40+p*5)*e,py+b*(40+p*5)*e)}c.stroke();
  if(t!=null){const q=t*.8%1;c.globalAlpha=1-q;c.lineWidth=3*e;c.beginPath();c.arc(px,py,(22+q*55)*e,0,7);c.stroke();c.globalAlpha=1}}

export function egRajz(c,g,{x,y,r,nevek=true,jelol=null,betu=r*.034,e=r/440}){
  const hol=h=>terkep(h,x,y,r),foglalt=[];
  c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();
  const h=c.createRadialGradient(x,y,0,x,y,r);const nap=g.nap[0],vil=Math.max(0,Math.min(1,(nap+12)/12));
  h.addColorStop(0,vil?'#1b2b66':'#070d2b');h.addColorStop(.75,vil?'#2c4488':'#0f1a4a');h.addColorStop(1,vil>.4?'#8a6aa8':'#24316b');c.fillStyle=h;c.fillRect(x-r,y-r,2*r,2*r);
  // csillagkép-vonalak
  c.lineCap='round';
  for(const[k,l]of Object.entries(VONALAK)){const ki=jelol?.kep===KEPEK[k];c.strokeStyle=ki?'#ffc83d':'rgba(150,185,255,.34)';c.lineWidth=(ki?3:1.3)*e;c.beginPath();
    for(const s of l){let elozo=null;for(const q of s){const i=g.irany(q[0],q[1]);if(elozo&&i[0]>-2&&elozo[0]>-2){c.moveTo(...hol(elozo));c.lineTo(...hol(i))}elozo=i}}c.stroke()}
  // csillagok (fényesség szerint vannak sorban)
  const cs=g.csillagok;for(let i=0;i<cs.length;i++){const h2=cs[i];if(h2[0]<=0)continue;const[px,py]=hol(h2),[,,mag,bv]=g.adat[i],m=Math.max(.75,(5.4-mag)*.95)*e;
    if(mag<1.6){c.globalAlpha=.22;c.fillStyle=szin(bv);c.beginPath();c.arc(px,py,m*2.4,0,7);c.fill();c.globalAlpha=1}
    c.globalAlpha=mag>4.2?.7:1;c.fillStyle=szin(bv);c.beginPath();c.arc(px,py,m,0,7);c.fill()}
  c.globalAlpha=1;
  // feliratok egymásra csúszás nélkül
  const ir=(s,px,py,{meret=betu,szin:sz='#dbe6ff',vastag=600,dx=0,dy=0,kell=false,kozep=true}={})=>{if(!nevek)return false;c.font=`${vastag} ${meret}px system-ui,-apple-system,sans-serif`;const w=c.measureText(s).width,h2=meret*1.15;
    const hely=[[0,0],[0,h2],[0,-h2],[0,2*h2]];for(const[a,b]of hely){const bx=px+dx+a-(kozep?w/2:0),by=py+dy+b-h2/2,t=[bx-3,by,bx+w+3,by+h2];
      const kint=Math.hypot(bx-x,by+h2/2-y)>r||Math.hypot(bx+w-x,by+h2/2-y)>r;if((kint||foglalt.some(f=>t[0]<f[2]&&t[2]>f[0]&&t[1]<f[3]&&t[3]>f[1]))&&!(kell&&b===2*h2))continue;
      foglalt.push(t);c.textAlign='left';c.textBaseline='middle';c.lineWidth=meret*.22;c.strokeStyle='rgba(5,10,35,.85)';c.lineJoin='round';c.strokeText(s,bx,by+h2/2);c.fillStyle=sz;c.fillText(s,bx,by+h2/2);return true}return false};
  const pont=(px,py,m)=>foglalt.push([px-m,py-m,px+m,py+m]);
  // Hold és bolygók
  if(g.hold.hely[0]>0){const[px,py]=hol(g.hold.hely);holdRajz(c,px,py,15*e,g.hold.fazis);pont(px,py,15*e);ir('Hold',px,py,{dy:26*e,szin:'#fbf3d0',vastag:800,kell:true})}
  for(const b of g.bolygok){if(b.hely[0]<=0)continue;const[px,py]=hol(b.hely),m=(b.nev==='Vénusz'||b.nev==='Jupiter'?7:5)*e;c.fillStyle=BOLYGO[b.nev];c.beginPath();c.arc(px,py,m,0,7);c.fill();
    if(b.nev==='Szaturnusz'){c.strokeStyle=BOLYGO[b.nev];c.lineWidth=1.6*e;c.beginPath();c.ellipse(px,py,m*2,m*.6,-.4,0,7);c.stroke()}pont(px,py,m);ir(b.nev,px,py,{dy:18*e,szin:BOLYGO[b.nev],vastag:800,kell:true})}
  // a megjelölt csillagok helyét előre lefoglaljuk, hogy más felirat ne takarja; a jelölés a végén, legfelülre kerül
  const jelolt=(jelol?.csillagok||[]).filter(j=>cs[j.i][0]>0).map(j=>({...j,p:hol(cs[j.i])}));for(const j of jelolt)pont(...j.p,34*e);
  if(nevek){
    for(const[i,n]of NEVES){const h2=cs[i];if(h2[0]<=3||g.adat[i][2]>1.7||jelol?.csillagok?.some(j=>j.i===i))continue;const[px,py]=hol(h2);ir(n,px,py,{dy:-13*e,meret:betu*.82,szin:'#ffffff',vastag:500})}
    const l=Object.entries(VONALAK).map(([k,v])=>{const p=v.flat().map(q=>g.irany(q[0],q[1])),f=p.filter(q=>q[0]>8);return{k,f,p}}).filter(a=>a.f.length>2&&a.f.length>a.p.length*.6).sort((a,b)=>(KEPEK[b.k]===jelol?.kep)-(KEPEK[a.k]===jelol?.kep)||b.p.length-a.p.length);
    for(const a of l){const q=a.f.map(hol),px=q.reduce((s,p)=>s+p[0],0)/q.length,py=q.reduce((s,p)=>s+p[1],0)/q.length,ki=KEPEK[a.k]===jelol?.kep;ir(KEPEK[a.k],px,py,{meret:betu*(ki?1.15:.92),szin:ki?'#ffc83d':'#9fc0ff',vastag:ki?900:700,kell:ki})}}
  // látványosságok (galaxis, halmazok) szaggatott karikában
  for(const k of jelol?.kincsek||[]){const[px,py]=hol(k.hely);c.strokeStyle='#7ee2a0';c.lineWidth=2.5*e;c.setLineDash([5*e,5*e]);c.beginPath();c.arc(px,py,16*e,0,7);c.stroke();c.setLineDash([]);ir(k.nev,px,py,{dy:28*e,szin:'#7ee2a0',vastag:800,meret:betu,kell:true})}
  jelolt.forEach((j,i)=>{celkereszt(c,...j.p,e,j.szin);csillagTabla(c,...j.p,{x,y,r,e,felirat:j.felirat,szin:j.szin,meret:betu*1.4,sor:i})});
  c.restore();
  // látóhatár és égtájak (felfelé nézünk, ezért kelet balra van)
  c.strokeStyle='#ffc83d';c.lineWidth=3*e;c.beginPath();c.arc(x,y,r,0,7);c.stroke();
  if(!nevek)return;
  c.textAlign='center';c.textBaseline='middle';c.font=`900 ${betu*1.25}px system-ui,-apple-system,sans-serif`;
  for(const[s,dx,dy]of[['É',0,-1],['D',0,1],['K',-1,0],['NY',1,0]]){const px=x+dx*r,py=y+dy*r;c.fillStyle='#ffc83d';c.beginPath();c.arc(px,py,betu*1.05,0,7);c.fill();c.fillStyle='#0d1b45';c.fillText(s,px,py+1)}}

// A születésnapi csillag lapja: elsötétített égbolt, kiemelt csillagkép és nagyító. Visszaadja, hova kell a villogó jelet rajzolni.
export function csillagLapRajz(c,g,{x,y,r,i,nev,kep}){
  const e=r/440,h=g.csillagok[i];egRajz(c,g,{x,y,r,nevek:true,betu:r*.028});
  c.save();c.beginPath();c.arc(x,y,r-2*e,0,7);c.clip();c.fillStyle='rgba(3,7,25,.55)';c.fillRect(x-r,y-r,2*r,2*r);
  const vonalak=(ox,oy,or,vast)=>{const l=Object.entries(VONALAK).find(([k])=>KEPEK[k]===kep)?.[1]||[],pontok=[];c.strokeStyle='#ffc83d';c.lineWidth=vast;c.lineCap='round';c.beginPath();
    for(const s of l){let elozo=null;for(const q of s){const p=g.irany(q[0],q[1]);if(p[0]>-2){const v=terkep(p,ox,oy,or);pontok.push(v);if(elozo)c.lineTo(...v);else c.moveTo(...v);elozo=v}else elozo=null}}c.stroke();
    c.fillStyle='#fff';for(const p of pontok){c.beginPath();c.arc(...p,vast*1.4,0,7);c.fill()}};
  vonalak(x,y,r,2.6*e);c.restore();
  if(h[0]<=0)return null;
  const[px,py]=terkep(h,x,y,r);
  // nagyító a térkép csillaggal átellenes alsó sarkában
  const R=r*.36,lx=px<x?x+r*.74:x-r*.74,ly=y+r*.66;
  c.strokeStyle='#ffc83d';c.lineWidth=2.5*e;c.setLineDash([8*e,7*e]);c.beginPath();c.moveTo(px,py);c.lineTo(lx,ly);c.stroke();c.setLineDash([]);
  nagyito(c,g,{lx,ly,R,i,kep});
  const tabla=(s,tx,ty,m,hatter,betuSzin)=>{c.font=`900 ${m}px system-ui,-apple-system,sans-serif`;const w=c.measureText(s).width+m;c.fillStyle=hatter;c.beginPath();c.roundRect(tx-w/2,ty-m*.8,w,m*1.6,m*.8);c.fill();c.fillStyle=betuSzin;c.textAlign='center';c.textBaseline='middle';c.fillText(s,tx,ty+1)};
  tabla(`${kep} csillagkép, nagyítva`,lx,ly-R,r*.033,'#0b1440ee','#ffc83d');tabla('★ '+nev,lx,ly+R*.62,r*.062,'#ffc83d','#0b1440');
  return{px,py,e,lx,ly}}

// Nagyító: a csillag környéke 3,2-szeresen, a csillagkép vonalaival; a csillag a közepén, célkeresztben
export function nagyito(c,g,{lx,ly,R,i,kep,k=3.2,pont=1.7}){
  const r=R/.36,e=r/440,[px,py]=terkep(g.csillagok[i],0,0,r*k),ox=lx-px,oy=ly-py;
  c.save();c.beginPath();c.arc(lx,ly,R,0,7);c.fillStyle='#0b1440';c.fill();c.clip();
  egRajz(c,g,{x:ox,y:oy,r:r*k,nevek:false,e:e*pont});
  const l=Object.entries(VONALAK).find(([n])=>KEPEK[n]===kep)?.[1]||[],pontok=[];c.strokeStyle='#ffc83d';c.lineWidth=3.5*e;c.lineCap='round';c.beginPath();
  for(const s of l){let elozo=null;for(const q of s){const p=g.irany(q[0],q[1]);if(p[0]>-2){const v=terkep(p,ox,oy,r*k);pontok.push(v);if(elozo)c.lineTo(...v);else c.moveTo(...v);elozo=v}else elozo=null}}c.stroke();
  c.fillStyle='#fff';for(const p of pontok){c.beginPath();c.arc(...p,5*e,0,7);c.fill()}
  celkereszt(c,lx,ly,e*1.1);c.restore();
  c.strokeStyle='#ffc83d';c.lineWidth=6*e;c.beginPath();c.arc(lx,ly,R,0,7);c.stroke()}

// Látszik-e a csillagkép (legalább egy vonalpontja a látóhatár fölött)
export const latszikKep=(g,nev)=>Object.entries(VONALAK).some(([k,l])=>KEPEK[k]===nev&&l.some(s=>s.some(q=>g.irany(q[0],q[1])[0]>5)));
