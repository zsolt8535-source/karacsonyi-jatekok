// „Csillagos este” a telefonon: adatok beírása, lapozás, emlékkép a telefonra, PDF kérése e-mailben. Ami itt be van írva, az csak ennek a
// telefonnak a memóriájában marad (nem kerül localStorage-ba), a tévére csak a „Felküldöm” gombbal megy fel.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../csillag.css',import.meta.url);document.head.append(stilus);
const CIMEK={egy:{a:'A születésed',este:'Egy este'},ketto:{este:'Az este',a:'Az egyik',b:'A másik'}};
const piszkozat={este:{datum:'',ido:'21:00',hely:'Budapest'},a:{nev:'',datum:'',ido:'',hely:'Budapest'},b:{nev:'',datum:'',ido:'',hely:'Budapest'}};
let ful='a',cim='',kep=null,kepKulcs='',uzenet=['',''];

export default ({el,rajzol,be,rezeg,ebren})=>v=>{
  const gomb=(f,t,tul={})=>el('button',{textContent:f,onclick(){ebren();rezeg(15);t()},...tul});
  if(v.all==='urlap'){let kitoltve=v.kitoltve;const modok=el('div',{className:'cset-fulek'}),fulek=el('div',{className:'cset-fulek'}),urlap=el('div',{className:'cset-urlap'}),jel=el('p',{className:'cset-uzen'});
    const mutat=gomb('✨ Mutasd az eget a tévén',()=>be('cs-mutat'),{className:'fo'});
    const modRajz=()=>modok.replaceChildren(...[['egy','Egyedül'],['ketto','Ketten']].map(([m,n])=>gomb(n,()=>{if(m!==kitoltve.mod)be('cs-mod',{mod:m})},{className:m===kitoltve.mod?'v':''})));
    const fulRajz=()=>{fulek.replaceChildren(...Object.entries(CIMEK[kitoltve.mod]).map(([r,n])=>gomb(n+(kitoltve[r]?' ✓':''),()=>{ful=r;jel.textContent='';fulRajz();mezok()},{className:r===ful?'v':''})));mutat.disabled=!kitoltve.mehet};
    function mezok(){const x=piszkozat[ful],este=ful==='este',te=kitoltve.mod==='egy';
      const be2=(k,tul)=>{const i=el('input',{...tul,value:x[k]});i.oninput=i.onchange=()=>x[k]=i.value;return i},hely=el('select',{},...v.varosok.map(n=>el('option',{textContent:n,value:n})));hely.value=x.hely;hely.onchange=()=>x.hely=hely.value;
      urlap.replaceChildren(...(este?[]:[el('label',{},el('span',{textContent:te?'Neved (nem kötelező)':'Neve (nem kötelező)'}),be2('nev',{type:'text',maxLength:20,autocomplete:'off'}))]),
        el('label',{},el('span',{textContent:este?te?'Melyik nap? (nem kötelező)':'Melyik nap? (nem kötelező, például amikor összejöttek)':te?'Mikor születtél?':'Mikor született?'}),be2('datum',{type:'date',min:'1900-01-01',max:new Date().toLocaleDateString('sv-SE')})),
        el('label',{},el('span',{textContent:este?'Hány órakor?':te?'Óra, perc (ha tudod)':'Óra, perc (ha tudjátok)'}),be2('ido',{type:'time'})),el('label',{},el('span',{textContent:este?'Hol?':te?'Hol születtél?':'Hol született?'}),hely),
        gomb('Felküldöm a tévére',()=>{if(!x.datum){jel.textContent='Előbb válaszd ki a napot!';return}be('cs-adat',{resz:ful,d:x})},{className:'cset-kuld'}),jel)}
    if(!CIMEK[kitoltve.mod][ful])ful='a';modRajz();fulRajz();mezok();rajzol([el('h1',{textContent:'Csillagos este'}),modok,fulek,urlap,mutat]);
    return m=>{if(m.kitoltve){const valt=m.kitoltve.mod!==kitoltve.mod;kitoltve=m.kitoltve;if(valt){if(!CIMEK[kitoltve.mod][ful])ful='a';jel.textContent='';modRajz();mezok()}fulRajz()}if(m.mentve)jel.textContent=m.jo?'Megvan, felkerült a tévére ✓':'Ez a dátum nem jó.'}}

  // --- az égbolt megy a tévén
  const hely=el('div',{className:'cset-kep'}),allapot=el('p',{className:'cset-uzen '+uzenet[1],textContent:uzenet[0]});
  const jelez=(s,o='')=>{uzenet=[s,o];allapot.textContent=s;allapot.className='cset-uzen '+o};
  const kulcs=JSON.stringify(v.este);
  async function kepet(){hely.replaceChildren(el('p',{textContent:'Rajzolom…'}));
    try{const[r,l]=await Promise.all([import('./csillag-rajz.js'),import('./csillag-lap.js')]);await r.asztro();kep=l.emlekkep(document.createElement('canvas'),v.este).toDataURL('image/jpeg',.9);kepKulcs=kulcs;mutatKepet()}
    catch{hely.replaceChildren(el('p',{textContent:'Nem sikerült megrajzolni, próbáld újra.'}))}}
  const mutatKepet=()=>hely.replaceChildren(el('img',{src:kep,alt:'Az este csillagtérképe'}),el('a',{href:kep,download:'csillagos-este.jpg',textContent:'⬇ Mentés a telefonra'}));
  const lapozo=el('div',{className:'cset-lapozo'},gomb('‹ Vissza',()=>be('cs-lap',{ir:-1,lap:v.lap})),gomb('Tovább ›',()=>be('cs-lap',{ir:1,lap:v.lap}),{className:'fo',disabled:v.lap>=v.db-1}));
  const reszek=[el('h1',{textContent:v.cim}),el('p',{textContent:`Lapozás a tévén: ${v.lap+1} / ${v.db}`}),lapozo];
  if(v.veg&&!v.email)reszek.push(el('p',{textContent:'Az emléklapot a nagy képernyőn tudjátok elmenteni vagy elküldeni.'}));
  if(v.veg&&v.email){const mezo=el('input',{type:'email',value:cim,placeholder:'E-mail címed',autocomplete:'email',inputMode:'email'}),kuld=el('button',{className:'fo',textContent:'Kérem e-mailben (PDF)'});let biztos='';
    mezo.oninput=()=>{cim=mezo.value;biztos='';kuld.textContent='Kérem e-mailben (PDF)'};
    kuld.onclick=()=>{ebren();rezeg(20);const c=cim.trim();if(!c)return jelez('Írd be az e-mail címedet.','baj');if(biztos!==c){biztos=c;kuld.textContent='Igen, ide küldd!';return jelez('Ide küldöm: '+c+' – jó a cím?')}biztos='';kuld.textContent='Kérem e-mailben (PDF)';be('cs-email',{cim:c});jelez('Elküldtem a kérést…')};
    reszek.push(el('div',{className:'cset-urlap'},mezo,kuld,allapot))}
  reszek.push(gomb('📷 Emlékkép a telefonomra',kepet,{className:'cset-kuld'}),hely,gomb('Másik este',()=>be('cs-uj'),{className:'cset-kicsi'}));
  if(kep&&kepKulcs===kulcs)mutatKepet();
  rajzol(reszek);
  return m=>{if(m.email==='megy')jelez('Küldöm…');else if(m.email==='ok')jelez('Elküldve! Nézd meg a postaládád (a levélszemetet is).','jo');else if(m.email==='baj')jelez(m.miert,'baj')}};
