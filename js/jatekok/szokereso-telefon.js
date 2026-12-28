// „Karácsonyi Szókereső”: a telefon két saját nézete (szórakás és szavazás).
import {suti,racs,elenged} from './szokereso-suti.js';import {LEGALABB,LEGFELJEBB} from './szokereso-logika.js';
const css=document.createElement('link');css.rel='stylesheet';css.href='szokereso.css';css.onerror=()=>setTimeout(()=>{css.onerror=null;css.href='szokereso.css?u'+Date.now()},1500);document.head.append(css);
// A nézet újraépítésekor (visszalépés, kihagyás) is megmarad: a félkész szó, a lapkák sorrendje és a még vissza nem igazolt szavak
let allas={azon:null},sorszam=0;
const MONDAT='Koppints a betűkre, akár többször is!';// az egyetlen rövid teendő-mondat

export function szokeresoNezetek({el,rajzol,fejlec,be,rezeg,idozit,veg,ebren,tevetlen=false,hang=()=>{}}){
  const fej=p=>{const e=fejlec(),s=e.querySelector('#pont');s.removeAttribute('id');const kiir=x=>{if(x!=null)s.textContent=x+' pont'};if(p==null)s.hidden=true;else kiir(p);return{e,kiir}};
  return{
    szorako(v){if(allas.azon!==v.azon)allas={azon:v.azon,rend:v.betuk.map((_,i)=>i),szo:[],varo:new Map()};
      const A=allas,F=fej(v.pontom),szavak=[...v.szavak];for(const[n,s]of A.varo)if(szavak.includes(s))A.varo.delete(n);
      let t=v.maradt,m=performance.now(),vege=v.maradt<=0;
      const ora=el('b',{className:'skt-ido'}),sor=el('div',{className:'skt-szo'}),jel=el('p',{className:'skt-jel',role:'status'}),mez=el('div',{className:'skt-mez'}),racsE=el('div',{className:'skt-racs'}),lista=el('form',{className:'skt-lista',onsubmit:e=>e.preventDefault()}),db=el('span');mez.append(racsE);
      let jelIdo=0;const mond=(s,o='')=>{jelIdo=performance.now();if(!s)o='mondat';jel.textContent=s||(tevetlen?'Koppints a betűkre, aztán: Beküldés!':MONDAT);jel.className='skt-jel '+o;if(o==='baj'){void jel.offsetWidth;jel.classList.add('raz')}};
      const szoveg=()=>A.szo.map(i=>v.betuk[i]).join('');
      let gombok=[],px=0;
      const meret=(r,b=mez.getBoundingClientRect())=>{const sz=b.width||lap0();if(!sz)return 0;return Math.max(34,Math.floor(Math.min(sz/r.w,(b.height>60?b.height:innerHeight*.4)/r.h,132)))},lap0=()=>Math.min(innerWidth-24,480);
      const kirak=()=>{const r=racs([3,3,3]),b=mez.getBoundingClientRect(),m2=meret(r,b);if(!m2)return;px=m2;elenged(racsE);racsE.style.position='relative';racsE.style.width=r.w*m2+'px';racsE.style.height=r.h*m2+'px';
        gombok=A.rend.map((i,q)=>{const g=el('button',{className:'skt-lapka',ariaLabel:v.betuk[i],onpointerdown(e){e.preventDefault();erint(i)}},suti(v.betuk[i],m2*2));g.style.cssText=`position:absolute;padding:0;left:${r.l[q].x*m2}px;top:${r.l[q].y*m2}px;width:${m2}px;height:${m2}px`;g.dataset.i=i;return g});racsE.replaceChildren(...gombok);jelol()};
      const jelol=()=>{const M=Math.min(46,Math.floor((sor.clientWidth||320)/(Math.max(6,A.szo.length)*.81+.19)));sor.style.setProperty('--m',M+'px');elenged(sor);sor.replaceChildren(...A.szo.map(i=>{const k=suti(v.betuk[i],M*2);k.style.width=k.style.height=M+'px';return k}));sor.classList.toggle('ures',!A.szo.length);sor.dataset.szo=szoveg();torol.disabled=vege||!A.szo.length;kuld.disabled=vege||A.szo.length<LEGALABB;kever.disabled=vege};
      // Minden koppintás egy betűt ír a szó végére (ugyanazt a lapkát akárhányszor); visszavenni a Törléssel lehet
      function erint(i){if(vege)return;ebren();rezeg(12);const g=gombok.find(x=>+x.dataset.i===i);g.classList.remove('koppan');void g.offsetWidth;g.classList.add('koppan');
        if(A.szo.length>=LEGFELJEBB){mond(`Legfeljebb ${LEGFELJEBB} betű lehet.`,'baj');return}A.szo.push(i);hang('betu',A.szo.length);mond('');jelol()}
      const torol=el('button',{className:'skt-torol',textContent:'Törlés',onclick(){A.szo.pop();hang('torol');rezeg(12);mond('');jelol()}}),
        kever=el('button',{className:'skt-kever',onclick(){hang('kever');rezeg(12);for(let i=A.rend.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[A.rend[i],A.rend[j]]=[A.rend[j],A.rend[i]]}kirak()}},el('b',{textContent:'⟳'}),el('small',{textContent:'Keverés'})),
        kuld=el('button',{className:'skt-kuld',textContent:'Beküldés',onclick(){const s=szoveg();if(vege||s.length<LEGALABB)return;ebren();
          if(szavak.includes(s)||[...A.varo.values()].includes(s)){mond('Ezt a szót már beírtad!','baj');hang('rossz');rezeg([60,40,60]);A.szo=[];jelol();return}
          const n=Date.now()*10+(++sorszam%10);A.varo.set(n,s);A.szo=[];rezeg(20);mond('');be('szo',{n,s});jelol();listaz()}});
      const listaz=()=>{const l=[...szavak.map(s=>el('i',{textContent:s})),...[...A.varo.values()].map(s=>el('i',{className:'varo',textContent:s}))].reverse();db.textContent=`Szavaid: ${l.length}`;lista.replaceChildren(db,...(l.length?l:[el('em',{textContent:'Még nincs.'})]));lista.scrollTop=0};
      const lejart=()=>{if(vege)return;vege=true;A.szo=[];hang('lejart');mond('Lejárt az idő! Jön a szavazás.','ido');jelol()};
      const kiir=()=>{const k=Math.max(0,t-Math.min(4000,performance.now()-m)),s=Math.ceil(k/1000);if(ora.textContent!==s+' mp'){ora.textContent=s+' mp';if(!vege){hang('mp',s);if(s>0&&s<=10)hang('tik',s)}}ora.classList.toggle('fogy',s<=10);if(k<=0)lejart();else if(!jel.classList.contains('mondat')&&performance.now()-jelIdo>2600)mond('')};
      rajzol([F.e,el('div',{className:'skt-fej'},el('h1',{textContent:`${v.f}. forduló`}),kever,ora),jel,sor,mez,el('div',{className:'skt-gombok'},torol,kuld),lista],true);
      mond('');listaz();kirak();if(vege){mond('Lejárt az idő! Jön a szavazás.','ido');jelol()}else kiir();idozit(kiir,200);
      const atm=()=>kirak();addEventListener('resize',atm);veg(()=>removeEventListener('resize',atm));
      // ha a doboz mérete később változik (megjön a stílus, elfordítják, bezárul a billentyűzet), a rács utánaigazodik
      const figy=window.ResizeObserver&&new ResizeObserver(()=>{const m2=meret(racs([3,3,3]));if(m2&&(Math.abs(m2-px)>1||!racsE.children.length))kirak()});figy?.observe(mez);veg(()=>figy?.disconnect());
      // háttérből visszatérve újrarajzoljuk a betűket
      const vissza=()=>{if(!document.hidden){kirak();jelol()}};document.addEventListener('visibilitychange',vissza);veg(()=>document.removeEventListener('visibilitychange',vissza));
      // Amíg a tévé nem igazolta vissza, újraküldjük; a tévé egy sorszámot csak egyszer számol
      idozit(()=>{for(const[n,s]of A.varo)be('szo',{n,s})},1500);
      return x=>{if('ido'in x){t=x.ido;m=performance.now();kiir()}F.kiir(x.pontom);
        if('er'in x){const s=A.varo.get(x.n);if(s===undefined)return;A.varo.delete(x.n);
          if(x.er==='uj'){szavak.push(s);mond(`„${s.toLocaleUpperCase('hu')}” bent van, +${s.length} pont!`,'jo');if(s.length>=6)hang('jo')}else{hang('rossz');if(x.er==='mar'){mond('Ezt a szót már beírtad!','baj')}else if(x.er==='keso')mond('Ez már elkésett.','baj');else mond('Ez nem rakható ki.','baj')}listaz()}}},

    szoszavaz(v){const F=fej(v.pontom),n=v.szo.length,M=Math.min(innerHeight<430?46:72,Math.floor((innerWidth-24)/(n*.81+.19)));
      const szo=el('div',{className:'skt-nagyszo',ariaLabel:v.szo},...[...v.szo].map(b=>{const k=suti(b,M*2.5);k.style.width=k.style.height=M+'px';return k}));szo.style.setProperty('--m',M+'px');const jel=el('p',{className:'skt-jel',role:'status'});
      let kesz=false;
      const gomb=(igen,f)=>el('button',{className:igen?'skt-igen':'skt-nem',onclick(){if(kesz)return;ebren();rezeg(20);be('szav',{v:igen?1:0});jelol(!!igen)}},el('b',{textContent:igen?'✔':'✘'}),f);
      const g=v.enyem?[]:[gomb(true,'Elfogadom'),gomb(false,'Elutasítom')];
      const jelol=x=>{g.forEach((b,i)=>{b.classList.toggle('v',x===!i);b.classList.toggle('nemv',x!==null&&x===!!i)});if(x!==null&&!kesz)jel.textContent='Szavaztál. A döntésig még meggondolhatod.'};
      const eredm=d=>{kesz=true;g.forEach(b=>b.disabled=true);const sz=d.igen+d.nem?` (${d.igen} igen, ${d.nem} nem)`:'';jel.className='skt-jel nagy '+(d.jo?'jo':'baj');jel.textContent=(d.jo?'Elfogadva!':'Elutasítva!')+sz+(d.enyem?(d.jo?` Megmarad a ${n} pontod.`:tevetlen?' 0 pont.':' 0 pont, az autód visszatolat.'):'');if(d.enyem&&!d.jo)rezeg([80,50,80])};
      rajzol([F.e,el('p',{className:'skt-hany',textContent:`${v.i+1}. szó · összesen ${v.db}`}),el('h1',{className:'skt-kerdes',textContent:v.enyem?'A te szavad':'Létezik ez a szó?'}),szo,el('p',{className:'skt-kie',textContent:v.enyem?(v.kik?`Te írtad be, és ${v.kik} is.`:'Ezt te írtad be.'):`Beírta: ${v.kik}`}),
        v.enyem?el('p',{className:'skt-enyem',textContent:tevetlen?'A saját szavadról a többiek döntenek.':'A saját szavadról a többiek döntenek. Nézd a tévét!'}):el('div',{className:'skt-dontes'},...g),jel],true);
      if(v.valasz!==null)jelol(v.valasz);if(v.dontes)eredm(v.dontes);
      return x=>{F.kiir(x.pontom);if('jo'in x)eredm(x)}}
  }}
