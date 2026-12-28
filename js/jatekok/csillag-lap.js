// „Csillagos este”: a telefonra menthető emlékkép, a kétoldalas PDF lapjai, és maga a PDF-fájl (külső könyvtár nélkül).
import {eg,JEGYEK} from './csillag-szamol.js';
import {egRajz,holdRajz,magasKepek,nagyito} from './csillag-rajz.js';
import {maEste,csillagAdat,amiota,kinaiJegy,evben} from './csillag-erdekes.js';
import {JEL,JEGY,par,esteMondatok,emberSorok,datumSzoveg,idoSzoveg,TUDTAD} from './csillag-szoveg.js';

const BETU='system-ui,-apple-system,sans-serif';
const vaszon=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const hatter=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a1238');g.addColorStop(.6,'#182667');g.addColorStop(1,'#3a2a6e');c.fillStyle=g;c.fillRect(0,0,w,h);
  let s=7;const v=()=>(s=(s*16807)%2147483647)/2147483647;c.fillStyle='#fff';for(let i=0;i<260;i++){c.globalAlpha=.15+v()*.5;c.beginPath();c.arc(v()*w,v()*h,v()*1.8+.3,0,7);c.fill()}c.globalAlpha=1};
const szoveg=(c,s,x,y,{m=30,sz='#fff',v=600,k='center'}={})=>{c.font=`${v} ${m}px ${BETU}`;c.fillStyle=sz;c.textAlign=k;c.textBaseline='alphabetic';c.fillText(s,x,y)};
// Sortörés; a következő sor alapvonalát adja vissza
function bekezdes(c,s,x,y,sz,{m=28,szin='#1a2550',v=500,sor=1.34,k='left'}={}){c.font=`${v} ${m}px ${BETU}`;c.fillStyle=szin;c.textAlign=k;c.textBaseline='alphabetic';let l='';
  for(const szo of s.split(' ')){const u=l?l+' '+szo:szo;if(l&&c.measureText(u).width>sz){c.fillText(l,x,y);y+=m*sor;l=szo}else l=u}c.fillText(l,x,y);return y+m*sor}
const doboz=(c,x,y,w,h,szin,r=28)=>{c.fillStyle=szin;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const hely=a=>`${datumSzoveg(a)}${a.o==null?'':' '+idoSzoveg(a)} · ${a.hely}`;
const nevvel=(s,i,egyedul)=>s?.nev||(egyedul?'A csillagjegyed':i?'A másik':'Az egyik');
const jelolok=e=>{const l=e.map((s,i)=>s&&({i:s.sz.csillag.i,nev:s.sz.csillag.nev,ki:s.nev,szin:['#ffc83d','#ff8fc7'][i]})).filter(Boolean),egy=l.length===2&&l[0].i===l[1].i;
  return(egy?[{...l[0],ki:l.map(x=>x.ki).filter(Boolean).join(' és ')}]:l).map(x=>({i:x.i,szin:x.szin,felirat:x.ki?`${x.ki} · ${x.nev}`:x.nev}))};

export function emlekkep(cv,este){const g=eg(este),w=cv.width=1080,h=cv.height=1350,c=cv.getContext('2d');hatter(c,w,h);
  szoveg(c,'Csillagos este',w/2,96,{m:72,sz:'#ffc83d',v:900});szoveg(c,hely(g.datum.o==null?{...este,o:21}:{...este,hely:g.varos.nev}),w/2,150,{m:34,sz:'#dbe6ff'});
  egRajz(c,g,{x:w/2,y:690,r:500});
  holdRajz(c,90,1275,42,g.hold.fazis);szoveg(c,`A Hold: ${g.hold.nev}, ${Math.round(g.hold.resz*100)}% világos`,160,1270,{m:30,k:'left'});
  szoveg(c,'Így nézett ki az ég. Kelet balra, mert felfelé nézünk.',160,1310,{m:23,sz:'#aebde8',k:'left'});return cv}

// „Az én csillagom”: álló kép a napba (1080×1920): a születésnapi csillag nagyítva, a csillagképével
export function sajatCsillagKep(nev,sz){const w=1080,h=1920,cv=vaszon(w,h),c=cv.getContext('2d'),i=sz.csillag.i,m=maEste(i),adat=csillagAdat(sz.csillag,sz.kor);hatter(c,w,h);
  const sor=(s,y,meret,szin,v=900)=>{c.font=`${v} ${meret}px ${BETU}`;const sz2=c.measureText(s).width;szoveg(c,s,w/2,y,{m:sz2>980?meret*980/sz2:meret,sz:szin,v})};
  sor(nev?nev+' csillaga':'Az én csillagom',210,92,'#ffc83d');sor('★ '+sz.csillag.nev,370,150,'#fff');sor(`${adat.kep} csillagkép · ${adat.szinNev}`,445,42,'#dbe6ff',700);
  nagyito(c,m.eg,{lx:w/2,ly:900,R:410,i,kep:adat.kep,k:1.7,pont:2.6});
  sor('A ma látott fénye',1415,58,'#dbe6ff',700);sor(`${evben(adat.indult)} indult el.`,1500,80,'#fff');sor(`${String(sz.csillag.feny).replace('.',',')} fényévnyire van tőlünk`,1568,40,'#aebde8',600);
  doboz(c,110,1622,w-220,118,'#d8344a',59);sor('Neked melyik a csillagod?',1700,58,'#fff');sor('is.gd/karacsonyi_kupa',1810,58,'#ffc83d');return cv}

// A PDF két A4 lapja (150 dpi). emberek: [{nev, sz}] | null elemekkel
export function pdfLapok(este,emberek){
  const g=eg(este),w=1240,h=1754,e=[emberek[0]||null,emberek[1]||null],van=e.filter(Boolean),magas=magasKepek(g);
  const a=vaszon(w,h),c=a.getContext('2d');hatter(c,w,h);
  szoveg(c,'Csillagos este',w/2,130,{m:92,sz:'#ffc83d',v:900});
  if(van.some(s=>s.nev))szoveg(c,e.map((s,i)=>s?.nev).filter(Boolean).join(' és '),w/2,196,{m:44,v:800});
  szoveg(c,hely({...este,hely:g.varos.nev}),w/2,246,{m:34,sz:'#dbe6ff'});
  // a születésnapi csillagok (ha mindkettőjüké ugyanaz, egy dobozban)
  const cs=van.length===2&&van[0].sz.csillag.i===van[1].sz.csillag.i?[{...van[0],nev:van.map(s=>s.nev).filter(Boolean).join(' és ')}]:van,also=cs.length?560:250;
  const R=cs.length?455:560,ky=cs.length?270+R+22:850;
  egRajz(c,g,{x:w/2,y:ky,r:R,jelol:{csillagok:jelolok(e)}});
  if(cs.length){const egy=cs.length===1,sz=egy?1120:552,top=1222;
    cs.forEach((s,i)=>{const x=egy?60:i?648:40,i0=s.sz.csillag.i,m=maEste(i0),adat=csillagAdat(s.sz.csillag,s.sz.kor),bx=x+228,bw=sz-248;
      doboz(c,x,top,sz,348,'rgba(255,255,255,.95)');
      nagyito(c,m.eg,{lx:x+118,ly:top+110,R:92,i:i0,kep:adat.kep});
      // a hosszú név betűje annyit zsugorodik, hogy a dobozban maradjon
      const illo=(t,y,meret,szin,v)=>{c.font=`${v} ${meret}px ${BETU}`;const sz=c.measureText(t).width;szoveg(c,t,bx,y,{m:sz>bw?meret*bw/sz:meret,sz:szin,v,k:'left'})};
      illo(s.nev?s.nev+' csillaga':'A születésnapi csillag',top+62,26,i?'#c9447f':'#3b57c4',800);
      illo('★ '+s.sz.csillag.nev,top+118,46,'#1a2550',900);
      illo(`${adat.kep} csillagkép · ${adat.szinNev}`,top+162,23,'#56608c',700);
      const hol=m.szoveg.replace(' (kinyújtott karral mérve)',''),feny=`A ma látott fénye ${evben(adat.indult)} indult el.`;
      if(egy){const y=bekezdes(c,feny+' '+adat.tortenet.join(' '),x+32,top+244,sz-64,{m:25,v:700});bekezdes(c,hol,x+32,y+4,sz-64,{m:23,szin:'#56608c'})}
      else{let y=bekezdes(c,feny,x+24,top+238,sz-48,{m:22,v:800});y=bekezdes(c,hol,x+24,y+2,sz-48,{m:21,szin:'#56608c'});
        if(g.csillagok[i0][0]<=0)bekezdes(c,'Azon az estén a látóhatár alatt járt, ezért nincs a térképen.',x+24,Math.min(y+2,top+332),sz-48,{m:18,szin:'#8a6a1c'})}})}
  const ht=cs.length?1586:1450,hm=1754-ht-18;
  doboz(c,60,ht,w-120,hm,'rgba(255,255,255,.94)');
  holdRajz(c,150,ht+hm/2,cs.length?52:90,g.hold.fazis);
  szoveg(c,`A Hold aznap: ${g.hold.nev}`,250,ht+42,{m:32,sz:'#1a2550',v:900,k:'left'});
  let y=bekezdes(c,`A korongjának ${Math.round(g.hold.resz*100)}%-át világította meg a Nap.`,250,ht+76,900,{m:23});
  const b=g.bolygok.filter(x=>x.hely[0]>5).map(x=>x.nev);y=bekezdes(c,b.length?`Az égen látható bolygó: ${b.join(', ')}.`:'Ebben az órában nem állt magasan fényes bolygó.',250,y,900,{m:23});
  bekezdes(c,'A térkép felfelé nézve mutatja az eget: észak fent, kelet balra.',250,y,900,{m:20,szin:'#56608c'});

  const b2=vaszon(w,h),d=b2.getContext('2d');d.fillStyle='#fff8ea';d.fillRect(0,0,w,h);doboz(d,0,0,w,170,'#17245e',0);
  szoveg(d,van.length===2?'Akik a csillagok alatt álltak':van.length?'Amit a csillagok mesélnek':'Mit láttunk az égen?',w/2,110,{m:56,sz:'#ffc83d',v:900});
  let t=200;
  if(van.length){const sz=van.length===2?552:1120,szinek=['#e8eeff','#ffeaf3'],kar=['#3b57c4','#c9447f'];let max=0;
    e.forEach((s,i)=>{if(!s)return;const x=van.length===2?(i?648:40):60,l=emberSorok(s.sz);
      const rajzol=(ctx,alap)=>{let y=t+70;szoveg(ctx,JEL[s.sz.nap[0]]+'︎',x+sz/2,y+20,{m:80,sz:kar[i]});y+=82;szoveg(ctx,nevvel(s,i,van.length===1),x+sz/2,y,{m:42,sz:'#1a2550',v:900});y+=40;
        szoveg(ctx,hely(s.sz.datum.o==null?{...s.sz.datum,hely:s.sz.hely}:{...s.sz.datum,hely:s.sz.hely}),x+sz/2,y,{m:23,sz:'#56608c'});y+=46;
        const am=amiota(s.sz);for(const[k,v]of [...l.adatok,['Kínai jegy',kinaiJegy(s.sz.datum)],['Amióta megszületett',`${am.napok.toLocaleString('hu-HU')} nap, ${am.holdtolte.toLocaleString('hu-HU')} telihold (${am.napja} született)`]]){szoveg(ctx,k.toLocaleUpperCase('hu'),x+28,y,{m:19,sz:kar[i],v:800,k:'left'});y=bekezdes(ctx,v,x+28,y+32,sz-56,{m:28,v:800})+10}
        y+=8;for(const p of l.leiras)y=bekezdes(ctx,p,x+28,y,sz-56,{m:25})+4;
        y+=26;szoveg(ctx,'★ Születésnapi csillag: '+s.sz.csillag.nev,x+28,y,{m:26,sz:kar[i],v:900,k:'left'});y=bekezdes(ctx,csillagAdat(s.sz.csillag,s.sz.kor).tortenet.join(' '),x+28,y+36,sz-56,{m:23,szin:'#56608c'});return y};
      // előbb megmérjük a magasságot, hogy a két kártya egyforma legyen
      s.rajzol=rajzol;s.x=x;s.i=i;max=Math.max(max,rajzol(vaszon(w,h).getContext('2d'))-t)});
    e.forEach(s=>{if(!s)return;doboz(d,s.x,t,sz,max+6,szinek[s.i]);s.rajzol(d)});t+=max+34}
  if(van.length===2){const p={...par(e[0].sz.nap[0],e[1].sz.nap[0])};if(e[0].sz.csillag.i===e[1].sz.csillag.i)p.szoveg+=` És ugyanaz a születésnapi csillagotok: ${e[0].sz.csillag.nev}!`;const m=vaszon(w,h).getContext('2d'),al=bekezdes(m,p.szoveg,0,0,1040,{m:30});
    doboz(d,40,t,1160,al+130,'#ffe9a8');szoveg(d,`Ti ketten: ${p.cim}`,w/2,t+62,{m:42,sz:'#7a4d00',v:900});bekezdes(d,p.szoveg,w/2,t+112,1040,{m:30,k:'center'});t+=al+164}
  const alja=h-120;
  if(t<alja-140){szoveg(d,'Aznap este az égen',60,t+44,{m:38,sz:'#17245e',v:900,k:'left'});t+=96;
    for(const s of [...esteMondatok(g,magas),...(van.length?[]:TUDTAD)]){const m=vaszon(w,h).getContext('2d'),al=bekezdes(m,s,0,0,1070,{m:27});if(t+al>alja)break;d.fillStyle='#ffb300';d.beginPath();d.arc(72,t-9,7,0,7);d.fill();t=bekezdes(d,s,100,t,1070,{m:27})+8}}
  if(t<alja-90){const s=TUDTAD[(este.n+este.h)%TUDTAD.length];if(van.length){doboz(d,40,t+4,1160,Math.min(alja-t-6,110),'#e6f6ee',20);bekezdes(d,'Tudtad? '+s,70,t+50,1100,{m:26,v:700,szin:'#14633f'})}}
  bekezdes(d,'A csillagok, a bolygók és a Hold helye valódi csillagászati számítás. A horoszkóp ősi hagyomány, nem tudomány: olvassátok mosolyogva.',w/2,h-92,1100,{m:22,szin:'#56608c',k:'center'});
  szoveg(d,'Karácsonyi Családi Kupa · Csillagos este',w/2,h-28,{m:22,sz:'#8a6a1c',v:800});
  return[a,b2]}

// PDF a két vászonból: minden lap egy teljes oldalas JPEG
export function pdfFajl(lapok){const enc=new TextEncoder(),r=[];let hossz=0;const hely=[];
  const ir=x=>{const b=typeof x==='string'?enc.encode(x):x;r.push(b);hossz+=b.length},obj=(n,...t)=>{hely[n]=hossz;ir(`${n} 0 obj\n`);t.forEach(ir);ir('\nendobj\n')};
  ir('%PDF-1.4\n');ir(new Uint8Array([37,226,227,207,211,10]));
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,`<< /Type /Pages /Count ${lapok.length} /Kids [${lapok.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);
  lapok.forEach((cv,i)=>{const n=3+i*3,jpg=Uint8Array.from(atob(cv.toDataURL('image/jpeg',.9).split(',')[1]),ch=>ch.charCodeAt(0)),t='q 595.28 0 0 841.89 0 0 cm /K Do Q';
    obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /K ${n+2} 0 R >> >> /Contents ${n+1} 0 R >>`);
    obj(n+1,`<< /Length ${t.length} >>\nstream\n${t}\nendstream`);
    obj(n+2,`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,jpg,'\nendstream')});
  const x=hossz,db=hely.length;ir(`xref\n0 ${db}\n0000000000 65535 f \n`);for(let n=1;n<db;n++)ir(String(hely[n]).padStart(10,'0')+' 00000 n \n');
  ir(`trailer\n<< /Size ${db} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`);
  const ki=new Uint8Array(hossz);let p=0;for(const b of r){ki.set(b,p);p+=b.length}return ki}
