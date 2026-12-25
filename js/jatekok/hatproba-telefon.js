// „Sarki hatpróba” a telefonon: alul a mozgató kör, fölötte a nagy Ugrás gomb (fektetve: bal oldalt a gomb, jobb oldalt a kör), legfelül a pontod.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../hatproba.css',import.meta.url);document.head.append(stilus);
const NYIL='<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M32 3L54 28H41V45H23V28H10Z" fill="#fff" stroke="#14204a" stroke-width="4" stroke-linejoin="round"/></svg>';
const SZIN={piros:['#e8384f','PIROS'],kek:['#2f7fff','KÉK'],zold:['#2fbf5f','ZÖLD'],sarga:['#ffc21f','SÁRGA'],lila:['#9b5cf0','LILA']};
export default ({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren})=>v=>{
  const en=el('img',{alt:'',draggable:false,src:v.figura}),pontk=el('b',{textContent:v.n||0}),szo=el('p',{className:'hpszo'}),fent=el('div',{className:'hptfent'},en,szo,el('span',{},'⭐ ',pontk)),
    kor=el('div',{className:'hpbkor'},el('i')),pont=kor.firstChild,bot=el('div',{className:'hpbot'},kor),felirat=el('b',{textContent:'Ugrás'}),gomb=el('div',{className:'hpgomb'}),dob=el('div',{className:'hpdob',role:'button'},gomb);
  dob.setAttribute('aria-label','Ugrás');gomb.insertAdjacentHTML('beforeend',NYIL);gomb.append(felirat);
  let x=0,y=0,ut=0,ido=0,uj=null,dj=null,kx=0,ky=0,utobbi='0,0',all=v.all||'jatek',cel=v.c||'';
  const ALAP={gyak:'Gyakorolj: mozogj, ugorj, vetődj!',rajt:'Figyeld a tévét: mindjárt indul!',jatek:'Ugrás, a levegőben még egyszer: vetődés',esik:'Hoppá! Mindjárt visszapottyansz',korona:'👑 Nálad a korona: menekülj!',visz:'🎁 Vidd a szánra!',vege:'Vége a pályának!'};
  const allapot=()=>{const s=SZIN[cel];szo.textContent=s?`Állj erre: ${s[1]}!`:ALAP[all]||'';szo.classList.toggle('szin',!!s);szo.style.background=s?s[0]:'';fent.dataset.a=all;gomb.classList.toggle('ki',all==='esik')};
  const kuld=()=>{clearTimeout(ido);ido=0;ut=performance.now();utobbi=x+','+y;kormanyoz('h',{x,y})},mozdult=()=>{if(x+','+y===utobbi||ido)return;const h=30-(performance.now()-ut);if(h<=0)kuld();else ido=setTimeout(kuld,h)};
  const R=()=>Math.min(60,kor.offsetWidth*.36);
  const mozg=e=>{if(e.pointerId!==uj)return;let dx=e.clientX-kx,dy=e.clientY-ky;const r=R(),d=Math.hypot(dx,dy),q=Math.min(1,r/(d||1));dx*=q;dy*=q;const l=Math.min(1,kor.offsetWidth*.28/r);pont.style.transform=`translate(${dx*l}px,${dy*l}px)`;x=+(dx/r).toFixed(2);y=+(-dy/r).toFixed(2);mozdult()};
  const elenged=()=>{uj=null;x=y=0;pont.style.transform=kor.style.transform='';bot.classList.remove('v');kuld()};
  // a kör oda ugrik, ahová az ujj ér, de a rajza a sávján belül marad
  bot.onpointerdown=e=>{e.preventDefault();if(uj!==null)return;ebren();uj=e.pointerId;try{bot.setPointerCapture(uj)}catch{}const b=bot.getBoundingClientRect(),f=R()*.8,k=(a,m,q)=>Math.max(m,Math.min(q,a));kx=k(e.clientX,b.left+f,b.right-f);ky=k(e.clientY,b.top+f,b.bottom-f);const s=(a,h)=>{const m=Math.max(0,(h-kor.offsetWidth)/2);return Math.max(-m,Math.min(m,a-h/2))};kor.style.transform=`translate(${s(kx-b.left,b.width)}px,${s(ky-b.top,b.height)}px)`;bot.classList.add('v');mozg(e)};
  bot.onpointermove=mozg;bot.onpointerup=bot.onpointercancel=e=>{if(e.pointerId===uj)elenged()};
  dob.onpointerdown=e=>{e.preventDefault();ebren();if(dj!==null)return;dj=e.pointerId;gomb.classList.add('v');be('u');if(!gomb.classList.contains('ki'))rezeg(15)};
  dob.onpointerup=dob.onpointercancel=e=>{if(e.pointerId===dj){dj=null;gomb.classList.remove('v')}};
  allapot();
  rajzol([fejlec(),fent,el('div',{className:'hpirany'},dob,bot)],true);
  const ki=()=>{dj=null;gomb.classList.remove('v');if(uj!==null)elenged()};addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);veg(()=>{removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);clearTimeout(ido)});
  idozit(()=>{if(uj!==null)kuld()},600);
  return m=>{if('n'in m){pontk.textContent=m.n;pontk.animate([{transform:'scale(1.7)'},{transform:'scale(1)'}],{duration:300})}if('c'in m)cel=m.c;if(m.all)all=m.all;if('c'in m||m.all)allapot()}};
