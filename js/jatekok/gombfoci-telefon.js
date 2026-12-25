// A gombfoci a telefonon: felül a kis pálya (te és a labda), alatta a pöccintő mező. Bárhová teheted az ujjad:
// húzd hátra, engedd el. Minél messzebbre húzod, annál erősebb a lövés.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../gombfoci.css',import.meta.url);document.head.append(stilus);
const NS='http://www.w3.org/2000/svg';
const s=(t,a={})=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
export default ({el,fejlec,rajzol,be,kormanyoz,rezeg,veg,ebren})=>v=>{
  const sz=v.szin,jobbra=!v.csapat,en=el('img',{alt:'',draggable:false,src:v.figura}),szo=el('p',{className:'gfszo'}),gol=el('span',{textContent:v.allas||'0:0'}),fent=el('div',{className:'gftfent'},en,szo,gol);
  // kis pálya: a logika y tengelye felfelé mutat
  const palya=s('svg',{viewBox:'-16 -9 32 18',class:'gfpalya'});palya.append(s('rect',{x:-14,y:-7.8,width:28,height:15.6,rx:.6,fill:'#258a49',stroke:'#fff','stroke-width':.25}),s('line',{x1:0,y1:-7.8,x2:0,y2:7.8,stroke:'#ffffffaa','stroke-width':.2}),s('circle',{cx:0,cy:0,r:2.4,fill:'none',stroke:'#ffffffaa','stroke-width':.2}),
    s('rect',{x:-15.6,y:-3.4,width:1.6,height:6.8,fill:'#2f7fff55',stroke:'#e8384f','stroke-width':.35}),s('rect',{x:14,y:-3.4,width:1.6,height:6.8,fill:'#e8384f55',stroke:'#2f7fff','stroke-width':.35}));
  const nyil=s('line',{stroke:'#fff07a','stroke-width':.55,'stroke-linecap':'round',visibility:'hidden'}),labdak=[0,1].map(()=>s('circle',{r:.7,fill:'#fff',stroke:'#f0a030','stroke-width':.35,visibility:'hidden'})),gyuru=s('circle',{r:1.75,fill:'none',stroke:'#ffc83d','stroke-width':.4}),gomb=s('circle',{r:1.15,fill:sz,stroke:'#fff','stroke-width':.35});
  palya.append(nyil,gyuru,gomb,...labdak);
  const szalag=s('line',{stroke:'#ffffffcc','stroke-width':5,'stroke-dasharray':'10 8','stroke-linecap':'round'}),lovo=s('line',{stroke:'#fff07a','stroke-width':12,'stroke-linecap':'round'}),hegy=s('path',{fill:'#fff07a'}),ujj=s('circle',{r:30,fill:'#ffc83d',stroke:'#fff','stroke-width':4}),kozep=s('circle',{r:34,fill:sz,stroke:'#fff','stroke-width':6}),rajz=s('svg',{class:'gfhuzas'});rajz.append(szalag,lovo,hegy,kozep,ujj);
  const felirat=el('b',{textContent:'Húzd hátra, engedd el!'}),tolt=el('i'),pad=el('div',{className:'gfpad',role:'button'},tolt,rajz,felirat);pad.setAttribute('aria-label','Pöccintés: húzd hátra és engedd el');pad.style.setProperty('--cs',sz);
  let uj=null,ox=0,oy=0,vx=0,vy=0,keszT=0,ido=0,ut=0,all=v.all||'jatek',hol=v.hol||[0,0,0,0],szT=0,toltA=null;
  const kesz=()=>performance.now()>=keszT;
  const ALAP={rajt:'Figyeld a tévét: mindjárt indul!',jatek:`${v.csapat?'Kék':'Piros'} vagy: lőj ${jobbra?'jobbra ➜':'⬅ balra'}!`,gol:'Gól! Mindjárt jön a középkezdés.',vege:'Lefújva!'};
  const allapot=()=>{clearTimeout(szT);szo.textContent=ALAP[all]||''};
  const szol=(t,ms=2000)=>{clearTimeout(szT);szo.textContent=t;szT=setTimeout(allapot,ms)};
  const terkep=()=>{const[x,y,...l]=hol;for(const c of[gomb,gyuru]){c.setAttribute('cx',x);c.setAttribute('cy',-y)}labdak.forEach((c,i)=>{const van=2*i+1<l.length;c.setAttribute('visibility',van?'visible':'hidden');if(van){c.setAttribute('cx',l[2*i]);c.setAttribute('cy',-l[2*i+1])}});cel()};
  const cel=()=>{const h=Math.hypot(vx,vy);nyil.setAttribute('visibility',uj!==null&&h>.12?'visible':'hidden');if(uj===null||h<=.12)return;const[x,y]=hol,L=1.5+h*5;nyil.setAttribute('x1',x);nyil.setAttribute('y1',-y);nyil.setAttribute('x2',x+vx/h*L);nyil.setAttribute('y2',-y-vy/h*L)};
  const tolts=mp=>{keszT=performance.now()+mp*1000;toltA?.cancel();toltA=null;pad.classList.toggle('var',mp>0);if(mp>0){toltA=tolt.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:mp*1000,fill:'forwards'});toltA.onfinish=()=>{pad.classList.remove('var');if(uj===null)felirat.textContent='Húzd hátra, engedd el!';rezeg(10)};felirat.textContent='Tölt…'}else felirat.textContent='Húzd hátra, engedd el!'};
  const R=()=>Math.max(60,Math.min(150,Math.min(pad.clientWidth,pad.clientHeight)*.42));
  const rajzolas=()=>{const w=pad.clientWidth,h=pad.clientHeight,van=uj!==null,r=R(),cx=van?ox:w/2,cy=van?oy:h/2,dx=vx*r,dy=vy*r;rajz.setAttribute('viewBox',`0 0 ${w} ${h}`);
    kozep.setAttribute('cx',cx);kozep.setAttribute('cy',cy);ujj.setAttribute('cx',cx-dx);ujj.setAttribute('cy',cy+dy);for(const[k,a]of[['x1',cx],['y1',cy],['x2',cx-dx],['y2',cy+dy]])szalag.setAttribute(k,a);
    const q=Math.hypot(dx,dy),latszik=van&&q>r*.12;for(const e of[szalag,ujj])e.setAttribute('visibility',van?'visible':'hidden');for(const e of[lovo,hegy])e.setAttribute('visibility',latszik?'visible':'hidden');
    if(latszik){const ux=dx/q,uy=-dy/q,x2=cx+ux*(34+q),y2=cy+uy*(34+q);lovo.setAttribute('x1',cx+ux*36);lovo.setAttribute('y1',cy+uy*36);lovo.setAttribute('x2',x2);lovo.setAttribute('y2',y2);hegy.setAttribute('d',`M${x2+ux*26} ${y2+uy*26}L${x2-uy*18} ${y2+ux*18}L${x2+uy*18} ${y2-ux*18}Z`)}};
  const kuld=()=>{clearTimeout(ido);ido=0;ut=performance.now();kormanyoz('c',{x:+vx.toFixed(2),y:+vy.toFixed(2)})},mozdult=()=>{if(ido)return;const h=60-(performance.now()-ut);if(h<=0)kuld();else ido=setTimeout(kuld,h)};
  // a lövés iránya a húzás ellentéte; a képernyőn lefelé húzás a pályán felfelé lő
  const mozg=e=>{if(e.pointerId!==uj)return;const b=pad.getBoundingClientRect(),r=R();let x=-(e.clientX-b.left-ox)/r,y=(e.clientY-b.top-oy)/r;const h=Math.hypot(x,y);if(h>1){x/=h;y/=h}vx=x;vy=y;rajzolas();cel();mozdult()};
  const vege=lo=>{const x=+vx.toFixed(2),y=+vy.toFixed(2);uj=null;vx=vy=0;clearTimeout(ido);ido=0;rajzolas();cel();if(lo&&Math.hypot(x,y)>.12){if(kesz()&&all==='jatek'){be('l',{x,y});rezeg(25)}else{kormanyoz('c',{x:0,y:0});szol(all==='jatek'?'Még tölt, várj egy picit!':ALAP[all],900)}}else kormanyoz('c',{x:0,y:0})};
  pad.onpointerdown=e=>{e.preventDefault();ebren();if(uj!==null)return;uj=e.pointerId;try{pad.setPointerCapture(uj)}catch{}const b=pad.getBoundingClientRect();ox=e.clientX-b.left;oy=e.clientY-b.top;vx=vy=0;pad.classList.add('v');rajzolas()};
  pad.onpointermove=mozg;pad.onpointerup=e=>{if(e.pointerId===uj){mozg(e);pad.classList.remove('v');vege(true)}};pad.onpointercancel=e=>{if(e.pointerId===uj){pad.classList.remove('v');vege(false)}};
  allapot();
  rajzol([fejlec(),fent,el('div',{className:'gfterulet'},palya,pad)],true);
  requestAnimationFrame(()=>{terkep();rajzolas();if(v.tolt>0)tolts(v.tolt)});
  const meret=()=>rajzolas(),ki=()=>{if(uj!==null){pad.classList.remove('v');vege(false)}};addEventListener('resize',meret);addEventListener('blur',ki);document.addEventListener('visibilitychange',ki);veg(()=>{removeEventListener('resize',meret);removeEventListener('blur',ki);document.removeEventListener('visibilitychange',ki);clearTimeout(ido);clearTimeout(szT);toltA?.cancel()});
  const villan=c=>document.body.animate([{boxShadow:`inset 0 0 0 100vmax ${c}`},{boxShadow:'inset 0 0 0 100vmax transparent'}],{duration:500});
  return m=>{if('allas'in m)gol.textContent=m.allas;if('hol'in m){hol=m.hol;terkep()}if('tolt'in m)tolts(m.tolt);if(m.all){all=m.all;allapot()}if(m.golt){villan(m.golt>0?'#39c46baa':'#ff3b5588');szol(m.golt>0?'GÓÓÓL a tieiteknek! ⚽':'Gólt kaptatok!',2600)}}};
