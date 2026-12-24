// Az új játékválasztó („mozi”): nagy vetítővászon a kijelölt játék videójával, futó izzókkal; magától lapoz, ha senki nem nyúl semmihez.
// Önálló kiegészítő: a gazda.js-hez nem nyúl. A kijelölést a kártyák .v osztályából olvassa, lapozni a jobbra nyíl lenyomásának utánzásával lapoz
// (így az Enter és a telefon is azt indítja, ami a vásznon látszik). A címsorba írt ?regimenu a régi menüt adja.
const REGI=new URLSearchParams(location.search).has('regimenu'),$=id=>document.getElementById(id),el=(t,o={},...gy)=>{const e=Object.assign(document.createElement(t),o);e.append(...gy.filter(Boolean));return e};
const LAPOZ=9000,NEZ_CY=6.3,NEZ_Y=9.5;// ennyi tétlenség után lép a következő játékra (ms)
let erkezes=null,varErk=false;// a „Kezdjük!” figyelése rögtön indul, akkor is, ha a vászon még nem épült fel
if(!REGI){document.body.classList.add('mozi');new MutationObserver((_,o)=>{if(!$('kezdo')){o.disconnect();erkezes?erkezes():varErk=true}}).observe(document.body,{childList:true});const var_=setInterval(()=>{if(window.__kupa&&$('jatekok')?.querySelector('.jatek')){clearInterval(var_);epit()}},200)}

function epit(){const K=window.__kupa,menu=$('menu'),v=el('canvas',{width:960,height:540}),kep=el('img',{alt:''}),kat=el('small'),nev=el('b'),leir=el('span'),db=el('em'),rajz=v.getContext('2d',{alpha:false});
  const mozi=el('div',{id:'mozi'},kep,v,el('div',{className:'felirat'},kat,nev,leir,db));menu.prepend(el('div',{id:'mozifatyol'}),mozi);
  // futó izzók a keret közepén, körben
  {const W=42,Hh=23.6,t=.9,l=[];for(let x=-t;x<=W+t+.01;x+=(W+2*t)/26)l.push([x,-t]);for(let y=-t+(Hh+2*t)/15;y<Hh+t-.01;y+=(Hh+2*t)/15)l.push([W+t,y]);for(let x=W+t;x>=-t-.01;x-=(W+2*t)/26)l.push([x,Hh+t]);for(let y=Hh+t-(Hh+2*t)/15;y>-t+.01;y-=(Hh+2*t)/15)l.push([-t,y]);
    l.forEach(([x,y],i)=>mozi.append(el('i',{className:'izzo',style:`left:calc(${x.toFixed(2)}*var(--u));top:calc(${y.toFixed(2)}*var(--u));animation-delay:${(-(i%6)*.2).toFixed(2)}s`})))}
  [...document.querySelectorAll('#jatekok .jatek,#b-dij')].forEach((k,i)=>k.style.setProperty('--i',i));
  const konnyu=()=>K.api.konnyu,lathato=()=>!menu.hidden&&!K.jatek&&!document.getElementById('kezdo');let most=-1,utolso=performance.now(),sajat=false;
  const mutat=()=>{const i=K.kartyak.findIndex(x=>x.k.classList.contains('v'));document.body.classList.toggle('konnyu',konnyu());if(i<0)return;const x=K.kartyak[i],L=$('leiras'),keves=x.k.classList.contains('keves');
    const sz=keves?x.em.textContent:(L.querySelector('em')?.textContent||'');if(db.textContent!==sz)db.textContent=sz;db.classList.toggle('baj',keves);if(i===most)return;
    if(!sajat)utolso=performance.now();sajat=false;most=i;kep.src=x.ut+'.jpg';mozi.classList.remove('megy');nev.textContent=x.g.nev;leir.textContent=x.g.leiras;const cs=x.k.closest('.csoport');kat.textContent=x.k.classList.contains('gyerek')?'Kicsiknek is':cs?.querySelector('i')?.textContent||'';kat.style.setProperty('--k',x.k.classList.contains('gyerek')?'#5be38c':cs?.nextElementSibling?'#49c6ff':'#ff7ad1');
    mozi.classList.remove('valt');void mozi.offsetWidth;mozi.classList.add('valt')};
  new MutationObserver(mutat).observe($('jatekok'),{subtree:true,attributes:true,attributeFilter:['class']});new MutationObserver(mutat).observe($('leiras'),{childList:true,subtree:true});mutat();
  for(const e of['pointermove','pointerdown','keydown','wheel','touchstart'])addEventListener(e,ev=>{if(ev.isTrusted!==false)utolso=performance.now()},{passive:true,capture:true});
  // a kijelölt játék videója a nagy vásznon (a kártya már betöltött videójából), és a magától lapozás
  const kocka=m=>{requestAnimationFrame(kocka);if(!lathato()){utolso=m;return}if(K.szin.nezet.cy!==NEZ_CY){K.szin.nezet.cy=NEZ_CY;K.szin.nezet.y=NEZ_Y}/* a kamera feljebb néz: a belépett figurák a vászon és a kártyák közé kerülnek */const x=K.kartyak[most],f=x?.film;
    if(!konnyu()&&f&&f.readyState>=2&&f.currentTime>0){rajz.drawImage(f,0,0,960,540);mozi.classList.add('megy')}else if(konnyu()||!f)mozi.classList.remove('megy');
    if(m-utolso>LAPOZ&&!document.querySelector('#eredmeny:not([hidden]),#ismerteto:not([hidden])')){utolso=m;sajat=true;dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))}};requestAnimationFrame(kocka);
  // beérkezés: amikor a „Kezdjük!” eltünteti a nyitóképet
  const erk=()=>{document.body.classList.add('erkezik');setTimeout(()=>document.body.classList.remove('erkezik'),2600);utolso=performance.now();if(!konnyu())konfetti()};
  erkezes=erk;if(varErk){varErk=false;erk()}}

function konfetti(){const c=el('canvas',{id:'mozikonfetti',width:innerWidth,height:innerHeight}),g=c.getContext('2d'),W=c.width,H=c.height,S=['#ffc64a','#ff4d6d','#49c6ff','#5be38c','#ff7ad1','#ffffff'],N=190,P=[];document.body.append(c);
  for(let i=0;i<N;i++){const b=i%2,a=(b?-2.3:-.85)+(Math.random()-.5)*.9,s=H*(.9+Math.random()*.9);P.push({x:b?W*1.02:-W*.02,y:H*.7,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:Math.random()*6,vr:(Math.random()-.5)*14,m:H*(.008+Math.random()*.01),c:S[i%6],k:.35+Math.random()*.4})}
  let e=performance.now(),t0=e;const f=m=>{const dt=Math.min(.05,(m-e)/1000);e=m;g.clearRect(0,0,W,H);const o=Math.max(0,1-(m-t0-3200)/1300);g.globalAlpha=o;
    for(const p of P){p.vy+=H*1.1*dt;p.vx*=1-.9*dt;p.vy*=1-.9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.scale(1,Math.cos(p.r*1.7));g.fillStyle=p.c;g.fillRect(-p.m,-p.m*p.k,p.m*2,p.m*2*p.k);g.restore()}
    if(o>0)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)}
