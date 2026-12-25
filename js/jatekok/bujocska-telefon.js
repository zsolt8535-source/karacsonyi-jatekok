// „Ki van a hóemberben?” a telefonon: fent kis térkép (csak itt látszik, hol vagy), jobb oldalt a mozgató kör, bal oldalt a nagy Bökés gomb.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../bujocska.css',import.meta.url);document.head.append(stilus);
const UJJ='<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 12h20c3-6 8-8 14-8h2c4 0 4 6 0 6h-6M26 14h30c6 0 6 8 0 8H38M38 22h2c5 0 5 7 0 7h-4M36 29c4 0 4 7-1 7H22c-6 0-8-3-18-3" fill="#ffd9b0" stroke="#14204a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
export default ({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren})=>v=>{
  const en=el('img',{alt:'',draggable:false,src:v.figura}),terk=el('div',{className:'bujterk'},en),szo=el('p',{className:'bujszo'}),aj=el('b'),fo=el('b'),
    kor=el('div',{className:'bujkor'},el('i')),pont=kor.firstChild,bot=el('div',{className:'bujbot'},kor),tolt=el('i'),felirat=el('b',{textContent:'Bökés'}),gomb=el('div',{className:'bujgomb'},tolt),dob=el('div',{className:'bujdob',role:'button'},gomb);
  dob.setAttribute('aria-label','Bökés');gomb.insertAdjacentHTML('beforeend',UJJ);gomb.append(felirat);
  let x=0,y=0,ut=0,ido=0,uj=null,dj=null,kx=0,ky=0,utobbi='0,0',all=v.all||'bent',szT=0,gyT=0,anim=null;
  const ALAP={bent:'Te itt vagy a hóemberben',kever:'Figyeld a tévét: melyik hóember vagy?',kint:'Hoppá, igazi hóember volt! Fuss!',repul:'Lebuktál! Mindjárt új hóemberbe bújsz',gyak:'Gyakorolj: sétálj, áss, bökj!',hajra:'Kapkodd az ajándékokat!'};
  const allapot=()=>{clearTimeout(szT);szo.textContent=ALAP[all]||'';terk.dataset.a=all;gomb.classList.toggle('ki',all==='repul'||all==='kever'||all==='kint')};
  const szol=(s,ms=2200)=>{clearTimeout(szT);szo.textContent=s;szT=setTimeout(allapot,ms)};
  const kuld=()=>{clearTimeout(ido);ido=0;ut=performance.now();utobbi=x+','+y;kormanyoz('h',{x,y})},mozdult=()=>{if(x+','+y===utobbi||ido)return;const h=30-(performance.now()-ut);if(h<=0)kuld();else ido=setTimeout(kuld,h)};
  const R=()=>Math.min(60,kor.offsetWidth*.36);
  const mozg=e=>{if(e.pointerId!==uj)return;let dx=e.clientX-kx,dy=e.clientY-ky;const r=R(),d=Math.hypot(dx,dy),q=Math.min(1,r/(d||1));dx*=q;dy*=q;const l=Math.min(1,kor.offsetWidth*.28/r);pont.style.transform=`translate(${dx*l}px,${dy*l}px)`;x=+(dx/r).toFixed(2);y=+(-dy/r).toFixed(2);mozdult()};
  const elenged=()=>{uj=null;x=y=0;pont.style.transform=kor.style.transform='';bot.classList.remove('v');kuld()};
  // a kör oda ugrik, ahová az ujj ér, de a rajza a sávján belül marad
  bot.onpointerdown=e=>{e.preventDefault();if(uj!==null)return;ebren();uj=e.pointerId;try{bot.setPointerCapture(uj)}catch{}const b=bot.getBoundingClientRect(),f=R()*.8,k=(a,m,q)=>Math.max(m,Math.min(q,a));kx=k(e.clientX,b.left+f,b.right-f);ky=k(e.clientY,b.top+f,b.bottom-f);const s=(a,h)=>{const m=Math.max(0,(h-kor.offsetWidth)/2);return Math.max(-m,Math.min(m,a-h/2))};kor.style.transform=`translate(${s(kx-b.left,b.width)}px,${s(ky-b.top,b.height)}px)`;bot.classList.add('v');mozg(e)};
  bot.onpointermove=mozg;bot.onpointerup=bot.onpointercancel=e=>{if(e.pointerId===uj)elenged()};
  dob.onpointerdown=e=>{e.preventDefault();ebren();if(dj!==null)return;dj=e.pointerId;gomb.classList.add('v');be('b');if(!gomb.classList.contains('ki'))rezeg(15)};
  dob.onpointerup=dob.onpointercancel=e=>{if(e.pointerId===dj){dj=null;gomb.classList.remove('v')}};
  const hely=p=>{en.style.left=(p[0]*50+50)+'%';en.style.top=(50-p[1]*50)+'%'},szam=(b,n)=>{b.textContent=n};
  szam(aj,v.n||0);szam(fo,v.f||0);if(v.p)hely(v.p);allapot();
  rajzol([fejlec(),el('div',{className:'bujfent'},terk,el('div',{className:'bujsor'},el('span',{},'🎁 ',aj),szo,el('span',{},'👉 ',fo))),el('div',{className:'bujirany'},dob,bot)],true);
  const ki=()=>{dj=null;gomb.classList.remove('v');if(uj!==null)elenged()};addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);veg(()=>{removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);clearTimeout(ido);clearTimeout(szT);clearTimeout(gyT)});
  idozit(()=>{if(uj!==null)kuld()},600);
  const villan=c=>document.body.animate([{boxShadow:`inset 0 0 0 100vmax ${c}`},{boxShadow:'inset 0 0 0 100vmax transparent'}],{duration:420});
  return m=>{if(m.p)hely(m.p);if('n'in m){szam(aj,m.n);aj.animate([{transform:'scale(1.9)'},{transform:'scale(1)'}],{duration:350})}if('f'in m){szam(fo,m.f);fo.animate([{transform:'scale(1.9)'},{transform:'scale(1)'}],{duration:450});szol('Megvan! Lelepleztél valakit!');villan('#39c46bcc')}
    if(m.all){const regi=all;all=m.all;allapot();if(all==='repul')villan('#ff3b55cc');if(all==='kint')villan('#ff9d2ecc');if(regi==='repul'&&all==='bent')szol('Új hóemberben vagy! Nézd a térképet',3000)}
    if('sz'in m){if(m.sz){szol('✋ ÁLLJ! Ne mozdulj!',5000);villan('#ff3b55cc')}else szol('Mehet tovább!',1400)}if(m.hut){anim?.cancel();anim=tolt.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:m.hut})}}};
