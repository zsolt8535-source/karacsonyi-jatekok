// A Toronyépítő telefonos nézete: egyetlen nagy „Ejtsd!” gomb, kiesés után konfettizés.
// A gombnyomás pillanatát a tévé órája szerint küldi el, így a wifi késése nem számít bele az ejtésbe.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../torony.css',import.meta.url);document.head.append(stilus);
// Óraegyeztetés: a leggyorsabban megfordult üzenetek közül a legjobb adja a két óra különbségét
let mintak=[];const kulonbseg=()=>mintak.length?mintak.reduce((a,m)=>m.rtt<a.rtt?m:a).kul:null;
export default ({el,fejlec,rajzol,be,rezeg,idozit,veg,ebren})=>v=>{
  const ora=()=>be('ora',{p:performance.now()}),orat=m=>{const most=performance.now(),rtt=most-m.ora;if(rtt>=0&&rtt<1500){mintak.push({rtt,kul:m.tv-(m.ora+most)/2});if(mintak.length>12)mintak.shift()}};
  let szurke=0,vege=0,hat=0,hossz=1,kiut=!!v.kiut;
  const db=el('b',{className:'tdb'}),sor=el('div',{className:'tsor'}),felirat=el('b'),also=el('small'),gomb=el('div',{className:'tgomb'},felirat,also),mezo=el('div',{className:'tmezo'},gomb),tipp=el('p',{className:'ttipp'});
  const dbir=(n,s)=>{db.textContent=n===null?'':`${n} doboz`;if(s!==undefined)sor.textContent=s};
  const all=(m,f,a='')=>{gomb.className='tgomb '+m;felirat.textContent=f;also.textContent=a};
  const varj=()=>{szurke=performance.now()+1500;hat=0;all('var','Várj…')},kesz=ms=>{szurke=0;hat=ms>0?performance.now()+ms:0;hossz=Math.max(1,ms);all('','Ejtsd!')};
  const taps=()=>{szurke=0;hat=0;mezo.classList.add('taps');all('taps','Konfetti!');tipp.textContent=v.szoveg||'Szurkolj a többieknek!'};
  mezo.onpointerdown=e=>{e.preventDefault();ebren();if(kiut){if(performance.now()<vege)return;vege=performance.now()+1500;rezeg(15);be('taps');all('taps var','Konfetti!');setTimeout(()=>{if(kiut)all('taps','Konfetti!')},1500);return}
    if(szurke)return;const k=kulonbseg(),t=Math.min(performance.now(),e.timeStamp||performance.now());be('ejt',k===null?{}:{m:+(t+k).toFixed(1)});rezeg(18);varj()};
  tipp.textContent='Akkor nyomd, amikor a torony fölött van!';dbir(v.db??null,v.sor||'');
  if(kiut)taps();else if(v.maradt>0)kesz(v.maradt);else varj();
  rajzol([fejlec(),el('div',{className:'tfej'},db,sor),mezo,tipp],true);
  ora();let n=0;idozit(()=>{if(++n<6||n%5===0)ora()},220);
  // Visszaszámláló karika, és biztosíték: ha elveszne a tévé válasza, a gomb magától újra él
  idozit(()=>{const m=performance.now();if(szurke&&m>szurke&&!kiut&&sor.textContent!=='Mindjárt kezdődik!')kesz(0);if(hat){const h=hat-m;gomb.style.setProperty('--h',Math.max(0,h/hossz).toFixed(3));gomb.classList.toggle('siess',h<3000);also.textContent=h<3000?(h>0?`magától leesik: ${Math.ceil(h/1000)}`:'leesik!'):''}},100);
  const villan=c=>{document.body.animate([{boxShadow:`inset 0 0 0 100vmax ${c}`},{boxShadow:'inset 0 0 0 100vmax transparent'}],{duration:420})};
  return m=>{if('ora'in m)orat(m);if('db'in m)dbir(m.db,m.sor??'');if('kesz'in m&&!kiut){if(sor.textContent==='Mindjárt kezdődik!')sor.textContent='';kesz(m.kesz)}if(m.esik&&!kiut)varj();if(m.tok)villan('#ffc83dcc')}};
