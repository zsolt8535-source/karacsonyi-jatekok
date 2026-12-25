// „Rajzold le!”: a telefon három saját nézete (szóválasztás, rajzolás, tippelés).
import {Rajzlap,RACS,SZINEK,SZINNEVEK,RADIR} from './rajz-lap.js';
const css=document.createElement('link');css.rel='stylesheet';css.href='rajz.css';document.head.append(css);
// A rajzoló telefonja jegyzi az egész rajzot, így egy wifi-kihagyás után a hiányzó részt pótolni tudja.
let naplo={azon:null,ops:[],kuldve:0},felirt={azon:null,s:''},toll={s:0,v:0};
const KEP={radir:'M15.1 3.6a2 2 0 0 1 2.8 0l3.5 3.5a2 2 0 0 1 0 2.8L12.3 19H21v2H8.5a2 2 0 0 1-1.4-.6l-4.5-4.5a2 2 0 0 1 0-2.8zM9 11.4 4.3 16l3.9 4h2.1l3-3z',vissza:'M9 5 3 11l6 6v-4h5a4 4 0 0 1 0 8h-3v3h3a7 7 0 0 0 0-14H9z',torol:'M9 3h6l1 2h5v3H3V5h5zM5 10h14l-1.2 12H6.2z'};

export function rajzNezetek({el,rajzol,fejlec,be,rezeg,idozit,veg,ebren}){
  // Visszaszámlálás: a tévé időnként pontosít; ha elhallgat (szünet), a telefon órája is megáll.
  function ora(ms){const e=el('b',{className:'rt-ido'});let t=ms,m=performance.now();const kiir=()=>{const k=Math.max(0,t-Math.min(4000,performance.now()-m)),s=Math.ceil(k/1000);if(e.textContent!==s+' mp')e.textContent=s+' mp';e.classList.toggle('fogy',s<=10)};kiir();idozit(kiir,250);return{e,igazit(x){t=x;m=performance.now();kiir()}}}
  return{
    rajzszo(v){const o=ora(v.maradt);let kesz=false;const val=i=>{if(kesz)return;kesz=true;rezeg(20);ebren();be('szo',{v:i});gombok.forEach(g=>g.disabled=true);setTimeout(()=>{kesz=false;gombok.forEach(g=>g.disabled=false)},2500)};
      const gombok=[...v.szavak.map((s,i)=>el('button',{className:'rt-szo',textContent:s,onclick:()=>val(i)})),el('button',{className:'rt-passz',textContent:'Most nem rajzolok',onclick:()=>val('ki')})];
      rajzol([fejlec(),el('div',{className:'rt-sor'},el('h1',{textContent:'Te rajzolsz! Válassz egy szót!'}),o.e),el('p',{textContent:'Ne mutasd meg senkinek!'}),el('div',{className:'rt-szavak'},...gombok)]);rezeg([60,60,60]);
      return x=>{if('ido'in x)o.igazit(x.ido)}},

    rajztabla(v){if(naplo.azon!==v.azon||naplo.ops.length<v.ops.length)naplo={azon:v.azon,ops:v.ops.slice(),kuldve:v.ops.length};else naplo.kuldve=v.ops.length;if(!v.ops.length&&toll.s===RADIR)toll.s=0;const N=naplo;
      const o=ora(v.maradt),c=el('canvas'),keret=el('div',{className:'rt-keret'},c),hany=el('span',{className:'rt-hany'}),szamol=n=>hany.textContent=n?`${n} kitalálta`:'';szamol(v.db);
      const szinek=SZINEK.map((s,i)=>{const b=el('button',{className:'rt-szin',ariaLabel:SZINNEVEK[i],onclick(){toll.s=i;jelol()}});b.style.setProperty('--c',s);return b});
      const vast=['Vékony','Vastag'].map((f,i)=>el('button',{className:'rt-vast',onclick(){toll.v=i;jelol()}},el('i'),f));
      const ikon=(k,f,fn)=>{const b=el('button',{onclick:fn});b.innerHTML=`<svg viewBox="0 0 24 24" fill="currentColor"><path d="${KEP[k]}"/></svg>`;b.append(f);return b};
      const radir=ikon('radir','Radír',()=>{toll.s=toll.s===RADIR?0:RADIR;jelol()});
      const jelol=()=>{radir.classList.toggle('v',toll.s===RADIR);szinek.forEach((b,i)=>b.classList.toggle('v',i===toll.s));vast.forEach((b,i)=>b.classList.toggle('v',i===toll.v));vast.forEach(b=>b.style.setProperty('--c',SZINEK[toll.s]||'#8a8a8a'))};jelol();
      rajzol([el('div',{className:'rt-fej'},el('div',{},el('small',{textContent:'Rajzold le! Betűt ne írj!'}),el('b',{className:'rt-mit',textContent:v.szo})),el('div',{className:'rt-jobb'},o.e,hany)),keret,el('div',{className:'rt-szinek'},...szinek),el('div',{className:'rt-eszkoz'},...vast,radir,ikon('vissza','Visszavon',()=>muv('v')),ikon('torol','Új lap',()=>muv('t')))],true);
      const lap=new Rajzlap(c),igazit=()=>{const r=keret.getBoundingClientRect(),m=Math.floor(Math.min(r.width,r.height));if(m>0&&c.style.width!==m+'px')c.style.width=c.style.height=m+'px';lap.meret()};igazit();addEventListener('resize',igazit);veg(()=>removeEventListener('resize',igazit));
      for(const x of N.ops)lap.op(x);if(lap.nyitott){N.ops.push(['f']);lap.op(['f'])}
      // Küldés: legfeljebb 12 ezredmásodpercenként egy kis csomag (a kiszolgáló a 4000 betűnél hosszabbat eldobja).
      let varo=[],utolso=0,idz=0;
      const kuld=()=>{clearTimeout(idz);idz=0;utolso=performance.now();if(varo.length){N.ops.push(['p',...varo]);varo=[]}while(N.kuldve<N.ops.length){const o2=[];let h=0,i=N.kuldve;while(i<N.ops.length&&h<2600){o2.push(N.ops[i]);h+=N.ops[i].length*5+6;i++}be('r',{n:N.kuldve,o:o2});N.kuldve=i}};
      const utem=()=>{const k=12-(performance.now()-utolso);if(k<=0||varo.length>=60)kuld();else if(!idz)idz=setTimeout(kuld,k)};
      const add=x=>{N.ops.push(x);lap.op(x);kuld()};veg(()=>clearTimeout(idz));if(N.kuldve<N.ops.length)kuld();
      let ujj=null,ux=0,uy=0,r;const hely=e=>[Math.max(0,Math.min(RACS,Math.round((e.clientX-r.left)/r.width*RACS))),Math.max(0,Math.min(RACS,Math.round((e.clientY-r.top)/r.height*RACS)))];
      const pont=(x,y,min)=>{if((x-ux)**2+(y-uy)**2<min)return;ux=x;uy=y;varo.push(x,y);lap.op(['p',x,y])};
      const vegez=()=>{if(ujj===null)return;ujj=null;if(varo.length){N.ops.push(['p',...varo]);varo=[]}add(['f'])};
      const muv=m=>{vegez();if(!lap.vanMit)return;rezeg(15);add([m])};
      c.onpointerdown=e=>{e.preventDefault();if(ujj!==null)return;ebren();r=c.getBoundingClientRect();ujj=e.pointerId;try{c.setPointerCapture(ujj)}catch{}[ux,uy]=hely(e);add(['k',toll.s,toll.v,ux,uy])};
      c.onpointermove=e=>{if(e.pointerId!==ujj)return;const l=e.getCoalescedEvents?.();for(const q of l?.length?l:[e])pont(...hely(q),144);if(varo.length)utem()};
      c.onpointerup=e=>{if(e.pointerId!==ujj)return;pont(...hely(e),1);vegez()};c.onpointercancel=e=>{if(e.pointerId===ujj)vegez()};
      const ki=()=>vegez();addEventListener('blur',ki);veg(()=>removeEventListener('blur',ki));
      let elozo=-1;return x=>{if('ido'in x)o.igazit(x.ido);if('db'in x)szamol(x.db);
        // A tévé visszaszól, hány műveletnél tart; ha lemaradt valamiről (szünet, kihagyás), onnan újraküldi.
        if('n'in x){if(x.n<N.kuldve&&(x.kell||x.n===elozo)){N.kuldve=x.n;kuld()}elozo=x.n}}},

    rajztipp(v){const o=ora(v.maradt),betuk=el('div',{className:'rt-betuk'}),jel=el('p',{className:'rt-jel',role:'status'});
      const minta=s=>{betuk.style.setProperty('--n',Math.max(8,s.length));betuk.replaceChildren(...[...s].map(b=>el('i',{className:b==='_'?'':b===' '?'koz':'v',textContent:b==='_'||b===' '?'':b})))};minta(v.minta);if(felirt.azon!==v.azon)felirt={azon:v.azon,s:''};
      const inp=el('input',{className:'rt-be',value:felirt.s,maxLength:30,placeholder:'Írd ide, mi az!',autocomplete:'off',autocapitalize:'none',spellcheck:false,enterKeyHint:'send',oninput(){felirt.s=inp.value}});inp.setAttribute('aria-label','Tipp');inp.setAttribute('autocorrect','off');
      const go=el('button',{className:'fo',type:'submit',textContent:'Tippelek!',onpointerdown:e=>e.preventDefault()});
      const f=el('form',{className:'rt-urlap',onsubmit(e){e.preventDefault();const s=inp.value.trim();if(!s)return;ebren();rezeg(15);be('tipp',{s});inp.value=felirt.s='';inp.focus()}},inp,go);
      rajzol([fejlec(),el('div',{className:'rt-sor'},el('h1',{textContent:`Mit rajzol ${v.nev}?`}),o.e),betuk,f,jel]);jel.textContent=v.szoveg||'Nézd a tévét, és írd be, mit látsz! Az ékezet nem számít.';
      return x=>{if('ido'in x)o.igazit(x.ido);if(x.minta)minta(x.minta);if(x.ertek){jel.className='rt-jel '+x.ertek;jel.textContent=x.ertek==='kozel'?`„${x.s}”: nagyon közel jársz!`:`„${x.s}”: nem ez az. Próbáld tovább!`;rezeg(x.ertek==='kozel'?[30,40,30]:30)}}}
  }}
