// Zene- és Filmfelismerő a telefonon, tévé mellé: válaszgombok, megoldás, és az első telefonon a fajta kiválasztása.
for(const f of ['megyecsata.css','zene.css','felismero.css']){const css=document.createElement('link');css.rel='stylesheet';css.href=f;document.head.append(css)}
export function felismeroNezetek({el,rajzol,fejlec,be,rezeg,idozit,ebren}){
  function ora(maradt,ossz){const i=el('i'),e=el('div',{className:'mct-ora'},i);let t=maradt,m=performance.now();const kiir=()=>{i.style.transform=`scaleX(${Math.max(0,Math.min(1,(t-Math.min(1500,performance.now()-m))/ossz))})`};
    return{e,indul(){idozit(kiir,100);kiir()},igazit:x=>{t=x;m=performance.now()}}}
  return{
    'fl-valaszt'(v){rajzol([fejlec(),el('h1',{textContent:v.cim}),el('p',{textContent:v.szoveg}),el('p',{className:'zn-mind',textContent:'👆 Mindenki tippel a saját telefonján!'}),
      v.fajtak?el('h2',{textContent:v.kerdes}):el('p',{className:'mct-jel',textContent:'Mindjárt kezdünk, figyeld a tévét!'}),
      v.fajtak&&el('div',{className:'zn-lista'},...v.fajtak.map(([k,f])=>el('button',{type:'button',className:k===v.fajta?'v':'','aria-pressed':String(k===v.fajta),textContent:f,onclick(){rezeg(15);ebren();be('fl-f',{v:k})}})))])},
    'fl-kerdes'(v){const o=ora(v.maradt,v.ido);let en=v.en;const jel=el('p',{className:'mct-jel',role:'status'}),
        gombok=v.valaszok.map((x,i)=>el('button',{type:'button',className:'mct-v zn-v',onclick(){if(en!==null)return;en=i;rezeg(25);ebren();be('fl-v',{v:i});kiir()}},el('b',{textContent:'ABCDEF'[i]}),el('span',{},el('b',{textContent:x.d}),x.e&&el('small',{textContent:x.e}))));
      const mese=v.sorok&&el('div',{className:'flt-mese'}),mond=l=>mese.replaceChildren(...l.map(s=>el('p',{textContent:s})));if(mese)mond(v.sorok);
      const kiir=()=>{gombok.forEach((g,i)=>{g.disabled=en!==null;g.classList.toggle('v',i===en)});jel.textContent=en===null?v.biztat:v.elkuldve};
      rajzol([fejlec(),o.e,mese,el('h2',{className:'mct-k',textContent:v.cim}),el('div',{className:'mct-valaszok'},...gombok),jel]);o.indul();kiir();if(en===null)rezeg(40);
      return x=>{if('mc'in x)o.igazit(x.mc);if(x.sorok&&mese)mond(x.sorok)}},
    'fl-felfed'(v){rajzol([fejlec(),el('h1',{className:v.jo?'zn-jo':'',textContent:v.cim}),el('div',{className:'zn-dal'},el('span',{textContent:v.mi}),el('b',{textContent:v.dal.d}),v.dal.e&&el('span',{textContent:v.dal.e})),
      el('div',{className:'flt-pont'},el('div',{className:v.plusz?'jo':''},el('b',{textContent:v.plusz?'+'+v.plusz:'0'}),el('span',{textContent:'most szerezted'})),el('div',{},el('b',{textContent:String(v.ossz)}),el('span',{textContent:'ebben a játékban'})))]);rezeg(v.jo?30:[80,50,80])}
  };
}
