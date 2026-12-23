// A léghoki telefonos irányítója: az egész képernyő érintőfelület. Az ujj elmozdulása számít, nem a helye,
// ezért oda sem kell nézni. Az összes eddigi húzást küldi, így egy elveszett üzenettel sem vész el mozdulat.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../leghoki.css',import.meta.url);document.head.append(stilus);
export default ({el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren,lap})=>v=>{
  const s=Math.random()*1e9|0,a=el('b'),b=el('b'),allas=el('div',{className:'lallas'},a,el('span',{textContent:':'}),b),cs=el('div',{className:'lcsapat'}),cim=el('strong'),sz=el('p'),pont=el('i'),mezo=el('div',{className:'lmezo'},pont,cim,sz);
  let be_=v.be,x=0,y=0,u=null,ux=0,uy=0,mult=0;const all=l=>{a.textContent=l[0];b.textContent=l[1]};
  const kld=()=>kormanyoz('h',{x:Math.round(x*10)/10,y:Math.round(y*10)/10,s,l:u===null?0:1},16);
  const kiir=hamar=>{mezo.classList.toggle('pihen',!be_);cim.textContent=be_?'Húzd bárhol!':hamar?'Mindjárt te jössz!':'Most pihensz';sz.textContent=be_?'Az ütőd úgy mozog a tévén, ahogy az ujjad.':hamar?'Tedd le az ujjad, és nézd a tévét!':'Hamarosan cseréltek. Addig koppints, és szurkolj!'};
  cs.textContent=v.csapat;cs.style.setProperty('--cs',v.csszin);mezo.style.setProperty('--cs',v.csszin);all(v.all);kiir();
  rajzol([fejlec(),el('div',{className:'lfent'},cs,allas),mezo],true);
  const jel=(px,py)=>{const r=mezo.getBoundingClientRect();pont.style.transform=`translate(${px-r.left}px,${py-r.top}px)`};
  lap.onpointerdown=e=>{e.preventDefault();ebren();if(u!==null)return;u=e.pointerId;ux=e.clientX;uy=e.clientY;try{lap.setPointerCapture(u)}catch{}mezo.classList.add('v');jel(ux,uy);if(!be_&&performance.now()-mult>700){mult=performance.now();rezeg(15);be('szurkol')}kld()};
  lap.onpointermove=e=>{if(e.pointerId!==u)return;x+=e.clientX-ux;y-=e.clientY-uy;ux=e.clientX;uy=e.clientY;jel(ux,uy);kld()};
  const ki=()=>{if(u===null)return;u=null;mezo.classList.remove('v');kld()};lap.onpointerup=lap.onpointercancel=e=>{if(e.pointerId===u)ki()};
  addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);veg(()=>{removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);lap.onpointerdown=lap.onpointermove=lap.onpointerup=lap.onpointercancel=null});
  idozit(()=>{if(u!==null)kld()},600);
  return m=>{if(m.all)all(m.all);if('be'in m){be_=m.be;kiir()}if(m.hamar)kiir(true)}};
