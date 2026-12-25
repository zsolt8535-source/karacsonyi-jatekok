// A hógolyó-aknamező a telefonon: felül a lábad körüli mezők nagyban, jobb oldalt a sétáló kör, bal oldalt az ásó gomb
// (koppintás: ásás, nyomva tartás: zászló). Hógolyónál csúszka: akkor nyomd, amikor a jel a zöld sávban jár.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../aknakereso.css',import.meta.url);document.head.append(stilus);
const ASO='<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M22 4h20l-4 6h-3v14h9l-2 14c-4 4-8 6-10 7-2-1-6-3-10-7l-2-14h9V10h-3Z" fill="#fff" stroke="#14204a" stroke-width="4" stroke-linejoin="round"/></svg>';
const TARTAS=450,KOR=1300;// ennyi ms után zászló; ennyi idő egy oda-vissza a csúszkán
export default ({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren})=>v=>{
  const en=el('img',{alt:'',draggable:false,src:v.figura}),pontk=el('b',{textContent:v.n||0}),szo=el('p',{className:'akszo'}),fent=el('div',{className:'aktfent'},en,szo,el('span',{},'⭐ ',pontk));
  const cellak=[...Array(25)].map((_,i)=>el('i',{className:i===12?'en':''})),terk=el('div',{className:'akterk'},...cellak);
  const jel=el('i'),csik=el('div',{className:'akcsik',hidden:true},el('s'),jel),kozep=el('div',{className:'akkozep'},terk,csik);
  const kor=el('div',{className:'akbkor'},el('i')),pont=kor.firstChild,bot=el('div',{className:'akbot'},kor),tolt=el('i'),felirat=el('b',{textContent:'Ásás'}),also=el('small',{textContent:'tartsd: zászló'}),gomb=el('div',{className:'akgomb'},tolt),dob=el('div',{className:'akdob',role:'button'},gomb);
  dob.setAttribute('aria-label','Ásás, nyomva tartva zászló');gomb.insertAdjacentHTML('beforeend',ASO);gomb.append(felirat,also);
  let x=0,y=0,ut=0,ido=0,uj=null,dj=null,kx=0,ky=0,utobbi='0,0',all=v.all||'jatek',tart=0,zarT=0,anim=0,szT=0;
  const ALAP={rajt:'Figyeld a tévét: mindjárt indul!',jatek:'Áss, vagy tartsd nyomva a zászlóhoz!',zar:'HÓGOLYÓ! Nyomd meg a zöldben!',kabult:'Puff! Rázd meg magad…',vege:'Vége a körnek!'};
  const allapot=()=>{clearTimeout(szT);szo.textContent=ALAP[all]||'';szo.classList.toggle('baj',all==='zar');fent.dataset.a=all;gomb.classList.toggle('ki',all==='kabult'||all==='rajt');gomb.classList.toggle('most',all==='zar');felirat.textContent=all==='zar'?'MOST!':'Ásás';also.hidden=all==='zar';csik.hidden=all!=='zar';
    if(all==='zar'){if(!anim){zarT=performance.now();const f=()=>{if(all!=='zar'){anim=0;return}jel.style.left=allas()*100+'%';anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}}else if(anim){cancelAnimationFrame(anim);anim=0}};
  // a jel helye a csúszkán: oda-vissza jár 0 és 1 között
  const allas=()=>{const f=(performance.now()-zarT)%KOR/KOR;return f<.5?f*2:2-f*2};
  const szol=(s,ms=1800)=>{clearTimeout(szT);szo.textContent=s;szT=setTimeout(allapot,ms)};
  const racs=t=>{if(!t)return;for(let i=0;i<25;i++){const c=t[i],d=cellak[i];const o=c==='-'?'kint':c==='#'?'ho':c==='a'?'ho arany':c==='z'?'z':c==='x'?'x':'ny s'+c;d.className=o+(i===12?' en':'');d.textContent=c==='z'?'🚩':c==='x'?'💥':c>'0'&&c<='8'?c:''}};
  const kuld=()=>{clearTimeout(ido);ido=0;ut=performance.now();utobbi=x+','+y;kormanyoz('h',{x,y})},mozdult=()=>{if(x+','+y===utobbi||ido)return;const h=30-(performance.now()-ut);if(h<=0)kuld();else ido=setTimeout(kuld,h)};
  const R=()=>Math.min(60,kor.offsetWidth*.36);
  const mozg=e=>{if(e.pointerId!==uj)return;let dx=e.clientX-kx,dy=e.clientY-ky;const r=R(),d=Math.hypot(dx,dy),q=Math.min(1,r/(d||1));dx*=q;dy*=q;const l=Math.min(1,kor.offsetWidth*.28/r);pont.style.transform=`translate(${dx*l}px,${dy*l}px)`;x=+(dx/r).toFixed(2);y=+(-dy/r).toFixed(2);mozdult()};
  const elenged=()=>{uj=null;x=y=0;pont.style.transform=kor.style.transform='';bot.classList.remove('v');kuld()};
  bot.onpointerdown=e=>{e.preventDefault();if(uj!==null)return;ebren();uj=e.pointerId;try{bot.setPointerCapture(uj)}catch{}const b=bot.getBoundingClientRect(),f=R()*.8,k=(a,m,q)=>Math.max(m,Math.min(q,a));kx=k(e.clientX,b.left+f,b.right-f);ky=k(e.clientY,b.top+f,b.bottom-f);const s=(a,h)=>{const m=Math.max(0,(h-kor.offsetWidth)/2);return Math.max(-m,Math.min(m,a-h/2))};kor.style.transform=`translate(${s(kx-b.left,b.width)}px,${s(ky-b.top,b.height)}px)`;bot.classList.add('v');mozg(e)};
  bot.onpointermove=mozg;bot.onpointerup=bot.onpointercancel=e=>{if(e.pointerId===uj)elenged()};
  // koppintás = ásás (felengedéskor), nyomva tartás = zászló (a gomb közben feltöltődik)
  let zaszlo=false,toltes=null;const megall=()=>{clearTimeout(tart);tart=0;toltes?.cancel();toltes=null};
  dob.onpointerdown=e=>{e.preventDefault();ebren();if(dj!==null)return;dj=e.pointerId;try{dob.setPointerCapture(dj)}catch{}gomb.classList.add('v');zaszlo=false;
    if(all==='zar'){be('zar',{v:+allas().toFixed(3)});all='jatek';rezeg(30);allapot();zaszlo=true;return}
    if(gomb.classList.contains('ki'))return;rezeg(12);toltes=tolt.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:TARTAS,fill:'forwards'});tart=setTimeout(()=>{tart=0;zaszlo=true;be('zl');rezeg([30,30,60]);megall()},TARTAS)};
  dob.onpointerup=e=>{if(e.pointerId!==dj)return;dj=null;gomb.classList.remove('v');const koppint=tart&&!zaszlo;megall();if(koppint)be('as')};
  dob.onpointercancel=e=>{if(e.pointerId===dj){dj=null;gomb.classList.remove('v');megall()}};
  racs(v.ter);allapot();
  rajzol([fejlec(),fent,kozep,el('div',{className:'akirany'},dob,bot)],true);
  const ki=()=>{dj=null;gomb.classList.remove('v');megall();if(uj!==null)elenged()};addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);veg(()=>{removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);clearTimeout(ido);clearTimeout(tart);clearTimeout(szT);cancelAnimationFrame(anim)});
  idozit(()=>{if(uj!==null)kuld()},600);
  const villan=c=>document.body.animate([{boxShadow:`inset 0 0 0 100vmax ${c}`},{boxShadow:'inset 0 0 0 100vmax transparent'}],{duration:420});
  return m=>{if('n'in m){pontk.textContent=m.n;pontk.animate([{transform:'scale(1.7)'},{transform:'scale(1)'}],{duration:300})}if('ter'in m)racs(m.ter);if(m.all){all=m.all;allapot()}
    if(m.bumm){villan('#ffffffee');szol('PUFF! Hógolyó a nyakadban!')}if(m.teved){villan('#ff3b55cc');szol('Ott nem volt hógolyó: −2')}if(m.jo){villan('#39c46bcc');szol('Megvan a hógolyó!')}}};
