// „Ne ébreszd fel a Mikulást!” a telefonon: egyetlen óriási, képes gomb. Bárhol nyomva tartva lopakodik, elengedve megdermed. Olvasni nem kell hozzá.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../mikulas.css',import.meta.url);document.head.append(stilus);
const ZOK='<svg class="mzok" viewBox="0 0 120 90"><path d="M22 86V34q0-26 34-26h40q20 0 20 18t-24 18H92v42z" fill="#2f9a5a" stroke="#14204a" stroke-width="4"/><path d="M22 50h70M22 64h70" stroke="#fff" stroke-width="8"/><rect x="16" y="74" width="82" height="14" rx="7" fill="#fff" stroke="#14204a" stroke-width="4"/></svg>',
  DOB='<svg class="mdob" viewBox="0 0 120 70"><rect x="6" y="10" width="108" height="56" rx="6" fill="#fff" stroke="#14204a" stroke-width="4"/><g fill="#6fd0ff"><circle cx="26" cy="26" r="6"/><circle cx="94" cy="26" r="6"/><circle cx="26" cy="52" r="6"/><circle cx="94" cy="52" r="6"/></g><path d="M52 10h16v56H52zM6 32h108v13H6z" fill="#e3283f"/><path d="M60 14C40-10 24 6 36 14t24 0C80-10 96 6 84 14t-24 0" fill="#ff4a5e" stroke="#14204a" stroke-width="3"/></svg>',
  HAP='<svg class="mhap" viewBox="0 0 140 80"><g stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"><path d="M4 18h54q14 0 12-12M2 40h84q18 0 15 16M10 62h50q14 0 12 12"/></g><g fill="#fff"><circle cx="112" cy="18" r="6"/><circle cx="126" cy="42" r="8"/><circle cx="104" cy="70" r="6"/></g></svg>',
  LAB='<svg class="mlabak" viewBox="0 0 120 96" aria-hidden="true"><g class="a" fill="#fff" stroke="#14204a" stroke-width="3"><ellipse cx="36" cy="62" rx="17" ry="23"/><circle cx="19" cy="35" r="7"/><circle cx="31" cy="27" r="7.5"/><circle cx="44" cy="28" r="7"/><circle cx="55" cy="37" r="6"/></g><g class="b" fill="#fff" stroke="#14204a" stroke-width="3"><ellipse cx="86" cy="62" rx="17" ry="23"/><circle cx="67" cy="37" r="6"/><circle cx="78" cy="28" r="7"/><circle cx="91" cy="27" r="7.5"/><circle cx="103" cy="35" r="7"/></g></svg>';
export default ({el,fejlec,rajzol,kormanyoz,rezeg,idozit,veg,ebren,lap})=>v=>{
  const kep=el('div',{className:'mkep'},el('img',{alt:'',draggable:false,src:v.figura})),csom=el('div',{className:'mcsom'},...Array.from({length:v.max},()=>el('i'))),jo=el('b',{className:'mjo'}),g=el('div',{className:'mgomb',role:'button'},jo,kep);g.setAttribute('aria-label','Nyomva tartva lopakodsz, elengedve megdermedsz');
  kep.insertAdjacentHTML('beforeend',ZOK+DOB+HAP);g.insertAdjacentHTML('beforeend',LAB);g.append(csom);
  const ujjak=new Set();let volt=0,ora;const kld=()=>kormanyoz('l',{l:ujjak.size?1:0},0);
  const mutat=()=>{const l=ujjak.size?1:0;g.classList.toggle('v',!!l);if(l!==volt){volt=l;if(l){g.classList.add('volt');rezeg(12)}kld()}};
  if(v.gyak){g.classList.add('gyak');g.prepend(el('p',{className:'mprobal',textContent:'Még csak gyakorlás!'}))}
  rajzol([fejlec(),g],true);kld();
  lap.onpointerdown=e=>{e.preventDefault();ebren();ujjak.add(e.pointerId);try{lap.setPointerCapture(e.pointerId)}catch{}mutat()};
  lap.onpointerup=lap.onpointercancel=e=>{if(ujjak.delete(e.pointerId))mutat()};
  const ki=()=>{if(ujjak.size){ujjak.clear();mutat()}};addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);
  veg(()=>{removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);clearTimeout(ora);lap.onpointerdown=lap.onpointerup=lap.onpointercancel=null});
  idozit(()=>{if(volt)kld()},400);// ha közben elveszne a kapcsolat, a tévé magától megállítja a figurát
  const db=n=>[...csom.children].forEach((x,i)=>x.classList.toggle('v',i<n));db(v.n||0);
  return m=>{if('n'in m)db(m.n);if(m.le){jo.textContent='+'+m.le+' 🎁';jo.animate?.([{transform:'scale(.3)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.2},{transform:'scale(1)',opacity:1,offset:.7},{transform:'translateY(-30px)',opacity:0}],{duration:1300})}
    if('hat'in m){clearTimeout(ora);g.classList.remove('hat','zokni','csomag','tusszentes');if(m.hat){g.classList.add('hat',m.hat);ora=setTimeout(()=>g.classList.remove('hat',m.hat),3400)}}}};
