// A játékválasztó menü kiegészítője: a játékok kis kártyái alul, felettük nagyban a belépett figurák. (2026-12-24-én valaki kérésére kikerült
// a középső nagy vetítővászon és az önálló lapozás: „elég a lenti kicsik”, „jobban látszódjanak a figurák”.)
// Önálló kiegészítő: a gazda.js-hez nem nyúl. A címsorba írt ?regimenu a régi menüt adja.
const REGI=new URLSearchParams(location.search).has('regimenu'),$=id=>document.getElementById(id),el=(t,o={},...gy)=>{const e=Object.assign(document.createElement(t),o);e.append(...gy.filter(Boolean));return e};
let erkezes=null,varErk=false;// a „Kezdjük!” figyelése rögtön indul, akkor is, ha a menü még nem épült fel
if(!REGI){document.body.classList.add('mozi');new MutationObserver((_,o)=>{if(!$('kezdo')){o.disconnect();erkezes?erkezes():varErk=true}}).observe(document.body,{childList:true});const var_=setInterval(()=>{if(window.__kupa&&$('jatekok')?.querySelector('.jatek')){clearInterval(var_);epit()}},200)}

// Honnan nézzen a kamera ennyi figuránál: minél kevesebben vannak, annál közelebbről, de a szélső se kerüljön a ponttábla vagy a QR-kód alá.
// A talpuk a képernyő LAB részénél van (fentről mérve), épp a kártyák fölött.
const LAB=.555,TAV=n=>n<=3?17:n===4?18.5:n===5?23:n===6?27.5:n<=8?30:31.5;
export function nezet(n,arany,fel=Math.tan(38.5*Math.PI/360)){const tav=TAV(n)*Math.max(1,1.7778/arany),z=tav+2.2,y=tav*.25,szog=Math.atan(y/tav)-Math.atan((2*LAB-1)*fel);return{x:0,y,z,cx:0,cy:y-Math.tan(szog)*(z+2),cz:-2}}

function epit(){const K=window.__kupa,menu=$('menu');menu.prepend(el('div',{id:'mozifatyol'}));
  [...document.querySelectorAll('#jatekok .jatek,#b-dij')].forEach((k,i)=>k.style.setProperty('--i',i));
  const lathato=()=>!menu.hidden&&!K.jatek&&!$('kezdo');let kulcs='',regi=null;
  const kocka=()=>{requestAnimationFrame(kocka);if(!lathato()){kulcs='';return}document.body.classList.toggle('konnyu',!!K.api.konnyu);
    const n=K.szin.f.size,a=innerWidth/innerHeight,k=n+'/'+a.toFixed(3);if(k!==kulcs||K.szin.nezet!==regi){kulcs=k;regi=K.szin.nezet=nezet(n,a,Math.tan(K.szin.cam.fov*Math.PI/360))}};requestAnimationFrame(kocka);
  // beérkezés: amikor a „Kezdjük!” eltünteti a nyitóképet
  const erk=()=>{document.body.classList.add('erkezik');setTimeout(()=>document.body.classList.remove('erkezik'),2600);if(!K.api.konnyu)konfetti()};
  erkezes=erk;if(varErk){varErk=false;erk()}}

function konfetti(){const c=el('canvas',{id:'mozikonfetti',width:innerWidth,height:innerHeight}),g=c.getContext('2d'),W=c.width,H=c.height,S=['#ffc64a','#ff4d6d','#49c6ff','#5be38c','#ff7ad1','#ffffff'],N=190,P=[];document.body.append(c);
  for(let i=0;i<N;i++){const b=i%2,a=(b?-2.3:-.85)+(Math.random()-.5)*.9,s=H*(.9+Math.random()*.9);P.push({x:b?W*1.02:-W*.02,y:H*.7,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:Math.random()*6,vr:(Math.random()-.5)*14,m:H*(.008+Math.random()*.01),c:S[i%6],k:.35+Math.random()*.4})}
  let e=performance.now(),t0=e;const f=m=>{const dt=Math.min(.05,(m-e)/1000);e=m;g.clearRect(0,0,W,H);const o=Math.max(0,1-(m-t0-3200)/1300);g.globalAlpha=o;
    for(const p of P){p.vy+=H*1.1*dt;p.vx*=1-.9*dt;p.vy*=1-.9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.scale(1,Math.cos(p.r*1.7));g.fillStyle=p.c;g.fillRect(-p.m,-p.m*p.k,p.m*2,p.m*2*p.k);g.restore()}
    if(o>0)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)}
