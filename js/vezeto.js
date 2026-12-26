// Az elsőként belépő telefonja: itt is lehet játékot választani, indítani, továbblépni és visszalépni a menübe.
// A tévé mondja meg, mi látszik ('vez' üzenet), a telefon csak a megnyomott gomb sorszámát küldi vissza. A tévé oldala: gazda.js.
// Játék közben ez a sáv nem létezik. Ami félbehagyna egy játékot, arra külön rákérdez, és az „Igen” máshol van, mint az előző gomb.
export default ({el,kuld,rezeg,ebren})=>{
  const sav=el('div',{id:'vezsav',hidden:true}),val=el('section',{id:'jatekval',hidden:true}),gy=document.documentElement;document.body.append(sav,val);
  let m={f:''},lat=false,nyitva='',kerdez=null,nyit=0,ora=0,vara=0,vs=-1,gorg=0;
  const kep=g=>!g.kep?el('div',{className:'jkupa',textContent:'🏆'}):el('img',{alt:'',draggable:false,src:new URL('../videok/'+g.kep+'.jpg',import.meta.url).href});
  // A gombok csak egy kis idő múlva élnek: aki a játék végén még nyomkod, ne léptesse tovább a többieket
  const elo=()=>performance.now()>=nyit,var_=ms=>{nyit=performance.now()+ms;sav.classList.add('var');clearTimeout(vara);vara=setTimeout(()=>sav.classList.remove('var'),ms)};
  const gomb=(f,t,oszt='')=>el('button',{className:oszt,textContent:f,onclick(){if(!elo())return;ebren();rezeg(20);t()}});
  const kuldG=i=>{var_(700);kuld({t:'vez',n:m.n,i})};
  const kerdes=x=>{kerdez=x;clearTimeout(ora);if(x)ora=setTimeout(()=>kerdes(null),7000);kirak();var_(x?450:700)};
  function tartGomb(x){const b=el('button',{className:'tart',textContent:x.f+'? Tartsd nyomva!'});let t=0;const fel=()=>{clearTimeout(t);b.classList.remove('le')};
    b.onpointerdown=e=>{e.preventDefault();b.classList.add('le');clearTimeout(t);t=setTimeout(()=>{fel();rezeg(40);kerdes(x)},1600)};b.onpointerup=b.onpointercancel=b.onpointerleave=fel;return b}
  function kirak(){const g=m.g||[],l=[];
    if(lat&&m.f==='menu')l.push(gomb('Játékot választok',()=>{nyitva='lista';valaszto()},'fo'));
    else if(lat&&kerdez)l.push(el('p',{textContent:'Biztosan abbahagyjátok ezt a játékot?'}),gomb('Igen, vissza a menübe',()=>{const i=kerdez.i;kerdez=null;clearTimeout(ora);kuldG(i)}),gomb('Játsszunk tovább!',()=>kerdes(null),'fo'));
    else if(lat&&g.length){if(m.cim)l.push(el('p',{textContent:m.cim}));g.forEach((x,i)=>{const y={...x,i};l.push(x.tart?tartGomb(y):gomb(x.f,()=>x.biztos?kerdes(y):kuldG(i),i||m.racs?'':'fo'))})}
    sav.replaceChildren(...l);sav.hidden=!l.length;sav.classList.toggle('paros',!!m.racs||!kerdez&&g.length===3);
    document.body.classList.toggle('vezsav',!!l.length);document.body.classList.toggle('vezindit',!!l.length&&m.f==='indul');meret()}
  // A sáv helyét a játék képéből vesszük el, hogy semmi ne csússzon alá
  function meret(){const h=sav.hidden?0:sav.offsetHeight;if(h===vs)return;vs=h;gy.style.setProperty('--vs',h+'px');dispatchEvent(new Event('resize'))}
  addEventListener('resize',meret);
  function valaszto(){const n=m.db||0,g=m.l?.find(g=>g.azon===nyitva);val.hidden=!lat||m.f!=='menu'||!nyitva;if(val.hidden){nyitva='';val.replaceChildren();return}
    if(!g){const jel=m.l.map(g=>g.azon).join();if(val.dataset.lista===jel&&val.querySelector('.jracs')){[...val.querySelectorAll('.jracs button')].forEach(b=>{const g=m.l.find(g=>g.azon===b.dataset.azon);b.classList.toggle('keves',n<g.min||!!g.nincs)});return}
      val.dataset.lista=jel;val.className='';val.replaceChildren(el('header',{},el('h2',{textContent:'Mit játsszunk?'}),el('button',{textContent:'Bezárás',onclick(){nyitva='';valaszto()}})),
      el('div',{className:'jracs'},...['Ügyességi','Nevetős, fejtörős','Hosszú kalandok'].flatMap((nev,cs)=>{const l=m.l.filter(g=>(g.cs??0)===cs);return l.length?[el('h3',{textContent:nev}),...l.map(g=>{const b=el('button',{className:(g.kicsi?'kicsi':'')+(n<g.min||g.nincs?' keves':''),onclick(){ebren();rezeg(15);gorg=val.querySelector('.jracs').scrollTop;nyitva=g.azon;kuld({t:'vez',jatek:g.azon});valaszto()}},kep(g),el('b',{textContent:g.nev}));b.dataset.azon=g.azon;return b})]:[]})));val.querySelector('.jracs').scrollTop=gorg;return}
    const keves=n<g.min||!!g.nincs;val.className='egy';val.replaceChildren(kep(g),el('div',{},el('h1',{textContent:g.nev}),el('p',{textContent:g.leiras}),g.kicsi?el('small',{textContent:'Kicsiknek is'}):null),
      el('button',{className:'fo',disabled:keves,textContent:g.nincs?g.nincs:keves?`Min. ${g.min} játékos`:g.kep?'Ezt játsszuk!':'Kezdődjön!',onclick(){ebren();rezeg(25);kuld({t:'vez',jatek:g.azon,indit:1})}}),el('button',{textContent:'Másikat választok',onclick(){nyitva='lista';valaszto()}}))}
  return{uz(d){const uj=d.n!==m.n||d.f!==m.f;m=d;if(uj){kerdez=null;clearTimeout(ora)}kirak();valaszto();if(uj&&!sav.hidden)var_(d.f==='menu'?400:1100)},
    lathato(b){if(b===lat)return;lat=b;kerdez=null;kirak();valaszto()}}};
