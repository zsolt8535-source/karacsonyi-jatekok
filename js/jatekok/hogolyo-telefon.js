// A hógolyócsata telefonos irányítója: jobb oldalt nagy mozgató kör, bal oldalt Dobás gomb.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../hogolyo.css',import.meta.url);document.head.append(stilus);
export default ({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren})=>v=>{
  const kor=el('div',{className:'hkor'},el('i')),pont=kor.firstChild,bot=el('div',{className:'hbot'},kor),tolt=el('i'),felirat=el('b',{textContent:'Dobás'}),gomb=el('div',{className:'hgomb'},tolt,felirat),dob=el('div',{className:'hdob'},gomb),sziv=[0,1,2].map(()=>el('i',{textContent:'♥'})),allap=el('span'),sor=el('div',{className:'hszivek'},...sziv,allap);
  let x=0,y=0,g=0,ut=0,ido=0,uj=null,dj=null,kx=0,ky=0,kesz=0,utobbi='',hoe=v.hoe;
  // A mozgásból mindig a legfrissebb állás megy ki (a várakozó régit is lecseréli), a dobás külön, sorban álló üzenet, hogy el ne vesszen
  const kuld=(dobas=0)=>{clearTimeout(ido);ido=0;ut=performance.now();utobbi=x+','+y+','+g;kormanyoz('h',{x,y,g});if(dobas)be('h',{x,y,g,dob:1})};
  // Legfeljebb 40-szer másodpercenként küld, és mindig a legfrissebb állást
  const mozdult=()=>{if(x+','+y+','+g===utobbi||ido)return;const h=25-(performance.now()-ut);if(h<=0)kuld();else ido=setTimeout(kuld,h)};
  // Teljes kitérés legfeljebb 66 képpontnál, hogy a nagy körnél se kelljen messzire húzni az ujjat
  const R=()=>Math.min(66,kor.offsetWidth*.36);
  const mozg=e=>{if(e.pointerId!==uj)return;let dx=e.clientX-kx,dy=e.clientY-ky;const r=R(),d=Math.hypot(dx,dy),q=Math.min(1,r/(d||1));dx*=q;dy*=q;const l=Math.min(1,kor.offsetWidth*.28/r);pont.style.transform=`translate(${dx*l}px,${dy*l}px)`;x=+(dx/r).toFixed(2);y=+(-dy/r).toFixed(2);mozdult()};
  const elenged=()=>{uj=null;x=y=0;pont.style.transform='';kor.style.transform='';bot.classList.remove('v');kuld()};
  // A kör oda ugrik, ahová az ujj ér, így nem kell pontosan eltalálni; de a rajza mindig a sávon belül marad, a mozgást az ujj helyétől számoljuk
  bot.onpointerdown=e=>{e.preventDefault();if(uj!==null)return;ebren();uj=e.pointerId;try{bot.setPointerCapture(uj)}catch{}const b=bot.getBoundingClientRect(),f=R()*.8,k=(a,m,q)=>Math.max(m,Math.min(q,a));kx=k(e.clientX,b.left+f,b.right-f);ky=k(e.clientY,b.top+f,b.bottom-f);const s=(a,h)=>{const m=Math.max(0,(h-kor.offsetWidth)/2);return Math.max(-m,Math.min(m,a-h/2))};kor.style.transform=`translate(${s(kx-b.left,b.width)}px,${s(ky-b.top,b.height)}px)`;bot.classList.add('v');mozg(e)};
  bot.onpointermove=mozg;bot.onpointerup=bot.onpointercancel=e=>{if(e.pointerId===uj)elenged()};
  dob.onpointerdown=e=>{e.preventDefault();ebren();dj=e.pointerId;try{dob.setPointerCapture(dj)}catch{}g=1;gomb.classList.add('v');kuld(1);if(performance.now()>=kesz)rezeg(15)};
  dob.onpointerup=dob.onpointercancel=e=>{if(e.pointerId!==dj)return;dj=null;g=0;gomb.classList.remove('v');kuld()};
  // Gyúrás: a gomb alulról telik meg
  let anim=null,ora=0;const gyur=ms=>{kesz=performance.now()+ms;anim?.cancel();anim=tolt.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:ms});felirat.textContent='Gyúrod…';gomb.classList.add('gyur');clearTimeout(ora);ora=setTimeout(()=>{felirat.textContent='Dobás';gomb.classList.remove('gyur')},ms)};
  const allapot=n=>{sziv.forEach((s,i)=>{s.className=i<n?'':'ures';s.hidden=hoe});allap.textContent=hoe?(v.vendeg?'Hóemberként dobálhatsz, a következő csatában már játszol':'Hóember lettél! Dobálj tovább a pálya széléről'):v.csapat||'';allap.className=hoe?'hoe':''};
  if(v.csszin)sor.style.setProperty('--cs',v.csszin);allapot(v.szivek);rajzol([fejlec(),sor,el('div',{className:'hirany'},dob,bot)],true);
  const ki=()=>{if(uj!==null||dj!==null){dj=null;g=0;gomb.classList.remove('v');elenged()}};addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);veg(()=>{removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);clearTimeout(ido);clearTimeout(ora)});
  idozit(()=>{if(uj!==null||g)kuld()},600);
  const villan=c=>{document.body.animate([{boxShadow:`inset 0 0 0 100vmax ${c}`},{boxShadow:'inset 0 0 0 100vmax transparent'}],{duration:380})};
  return m=>{if(m.gyur)gyur(m.gyur);if(m.hoe)hoe=true;if('szivek'in m){allapot(m.szivek);villan('#ff3b55cc')}if(m.lassu)villan('#bfe6ffcc')}};
