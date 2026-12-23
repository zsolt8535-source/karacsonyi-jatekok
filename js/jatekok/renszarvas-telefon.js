// A Rénszarvasterelés telefonos irányítója: az egész képernyő érintőfelület, rajta nagyban a saját figura és egyetlen mondat.
// Az ujj elmozdulása számít, nem a helye. Az összes eddigi húzást küldi, így egy elveszett üzenettel sem vész el mozdulat.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../renszarvas.css',import.meta.url);document.head.append(stilus);
export default ({el,fejlec,rajzol,kormanyoz,rezeg,idozit,veg,ebren,lap})=>v=>{
  const s=Math.random()*1e9|0,fej=fejlec(),kep=el('img',{alt:'',draggable:false,src:v.figura}),jo=el('b',{className:'rjo'}),pont=el('i'),
    mezo=el('div',{className:'lmezo rmezo'},pont,kep,el('strong',{textContent:v.mondat}),el('span',{className:'rkez',textContent:'👆'}),jo);
  let x=0,y=0,u=null,ux=0,uy=0;
  const kld=()=>kormanyoz('h',{x:Math.round(x*10)/10,y:Math.round(y*10)/10,s,l:u===null?0:1},16);
  rajzol([fej,mezo],true);
  const jel=(px,py)=>{const r=mezo.getBoundingClientRect();pont.style.transform=`translate(${px-r.left}px,${py-r.top}px)`};
  lap.onpointerdown=e=>{e.preventDefault();ebren();if(u!==null)return;u=e.pointerId;ux=e.clientX;uy=e.clientY;try{lap.setPointerCapture(u)}catch{}mezo.classList.add('v','volt');jel(ux,uy);kld()};
  lap.onpointermove=e=>{if(e.pointerId!==u)return;x+=e.clientX-ux;y-=e.clientY-uy;ux=e.clientX;uy=e.clientY;jel(ux,uy);kld()};
  const ki=()=>{if(u===null)return;u=null;mezo.classList.remove('v');kld()};lap.onpointerup=lap.onpointercancel=e=>{if(e.pointerId===u)ki()};
  addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);veg(()=>{removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);lap.onpointerdown=lap.onpointermove=lap.onpointerup=lap.onpointercancel=null});
  idozit(()=>{if(u!==null)kld()},600);
  // vidám visszajelzés, ha a figurám megriasztott vagy hazavitt egy rénszarvast
  const felugrik=(szoveg,haza)=>{jo.textContent=szoveg;jo.classList.toggle('haza',!!haza);for(const [e,k] of [[jo,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.2},{transform:'scale(1)',opacity:1,offset:.75},{transform:'translateY(-30px)',opacity:0}]],[kep,[{transform:'none'},{transform:'translateY(-22px) scale(1.12)',offset:.35},{transform:'none'}]]])e.animate?.(k,{duration:e===jo?1100:420})};
  return m=>{if(m.haza)felugrik('Hazaért! 🎉',true);else if(m.hopp)felugrik('Hopp! 🦌')}};
