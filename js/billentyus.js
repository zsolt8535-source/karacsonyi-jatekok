// Telefon nélkül, a gép billentyűzetéről. Minden billentyűs játékos egy „virtuális telefon”: ugyanazokat az
// üzeneteket küldi a tévés oldalnak, mint az igazi, ezért a játékokhoz nem kellett hozzányúlni.
// Egyelőre a Durr-labirintus és az Autóverseny játszható így.
export const billKapcsolat=id=>String(id).startsWith('bill:');
export const billJatekos=j=>!!j?.tok?.startsWith('billentyu-');
const JATSZHATO=['durr','verseny','dij'];
const KEZEK=[
  {nev:'Nyilak',bal:'ArrowLeft',jobb:'ArrowRight',fel:'ArrowUp',le:'ArrowDown',fo:['Space'],jelek:['← → ↑ ↓','Szóköz','↑','↓']},
  {nev:'WASD',bal:'KeyA',jobb:'KeyD',fel:'KeyW',le:'KeyS',fo:['KeyE','ShiftLeft'],jelek:['W A S D','E','W','S']}];
const IRANY=['bal','jobb','fel','le'];

export default function billentyus({kez,J,torol,jatek,csatlakozva}){
  let db=Math.min(2,Math.max(0,+localStorage.getItem('billentyus')||0)),sugoIg=0,volt='';
  const jatekosok=KEZEK.map((k,i)=>({k,id:'bill:'+i,tok:'billentyu-'+i,nyomva:[],fo:new Set(),kuldve:'0,0',ido:0,kezd:0}));
  const azon=()=>jatek()?.g?.azon,aktiv=()=>jatekosok.slice(0,db),uz=(p,a,d={})=>kez.uz(p.id,{t:'i',a,...d});

  function be(p){kez.be(p.id);kez.uz(p.id,{t:'hello',k:p.tok});if(!csatlakozva(p.id))kez.uz(p.id,{t:'be',nev:p.k.nev})}
  const elenged=p=>{p.nyomva.length=0;p.fo.clear();p.kuldve='0,0';p.kezd=0};
  function szinkron(){const a=azon(),kell=!a||JATSZHATO.includes(a);
    jatekosok.forEach((p,i)=>{const van=csatlakozva(p.id);if(i<db&&kell){if(!van&&performance.now()>(p.ujra||0)){be(p);p.ujra=performance.now()+3000}}else if(van){elenged(p);kez.ki(p.id)}})}

  // a kormány / a futó figura állása: az utoljára lenyomott irány számít
  function allas(p){const a=azon(),n=p.nyomva;
    if(a==='durr'){const u=n[n.length-1];return{a:'h',d:{x:u==='jobb'?1:u==='bal'?-1:0,y:u==='fel'?1:u==='le'?-1:0}}}
    if(a==='verseny'){const u=n.filter(x=>x==='bal'||x==='jobb').pop();if(!u)p.kezd=0;else p.kezd||=performance.now();
      // rövid koppintás finom mozdulat, nyomva tartva 0,3 mp alatt teljes kormány
      const ero=u?Math.min(1,.5+(performance.now()-p.kezd)/600):0;return{a:'k',d:{st:+((u==='bal'?-ero:ero)||0).toFixed(2)}}}
    return null}
  function kuld(p,mindenkepp){const s=allas(p);if(!s)return;const jel=Object.values(s.d).join(),most=performance.now();
    if(jel===p.kuldve&&!(mindenkepp&&jel!=='0'&&jel!=='0,0'&&most-p.ido>400))return;p.kuldve=jel;p.ido=most;uz(p,s.a,s.d)}

  function gomb(e,le){
    if(!db||e.metaKey||e.ctrlKey||e.altKey||!jatek()||!JATSZHATO.includes(azon())||e.target.matches?.('input,select,textarea'))return;
    if(e.code==='KeyP'){e.preventDefault();e.stopImmediatePropagation();if(le&&!e.repeat)document.getElementById('b-szunet').click();return}
    for(const p of aktiv()){
      const ir=IRANY.find(i=>p.k[i]===e.code),fo=p.k.fo.includes(e.code);if(!ir&&!fo)continue;
      e.preventDefault();e.stopImmediatePropagation();if(le&&e.repeat)return;
      const a=azon();
      if(fo){if(!le)p.fo.delete(e.code);else{p.fo.add(e.code);uz(p,a==='durr'?'u':'d')}return}
      const i=p.nyomva.indexOf(ir);if(i>=0)p.nyomva.splice(i,1);if(le){p.nyomva.push(ir);if(a==='verseny'){if(ir==='fel')uz(p,'n');if(ir==='le')uz(p,'b')}}
      kuld(p);return}}
  addEventListener('keydown',e=>gomb(e,true),true);addEventListener('keyup',e=>gomb(e,false),true);
  const mind=()=>aktiv().forEach(p=>{elenged(p);if(jatek())kuld(p)});
  addEventListener('blur',mind);document.addEventListener('visibilitychange',mind);

  // --- kapcsoló az alsó gombsorban, és a súgó a billentyűkről
  const stilus=document.createElement('style');stilus.textContent=`#billsugo{position:fixed;left:calc(1.2*var(--u));bottom:calc(1*var(--u));z-index:52;background:#0d1b45ee;color:#fff;border:2px solid #ffd23f;border-radius:calc(1*var(--u));padding:calc(.7*var(--u)) calc(1.1*var(--u));font-size:max(14px,calc(1.25*var(--u)));line-height:1.55;pointer-events:none}
#b-bill[hidden]{display:none}#billsugo b{color:#ffd23f}#billsugo kbd{font:inherit;font-weight:700;background:#fff;color:#0d1b45;border-radius:5px;padding:0 6px;white-space:nowrap}
@media (hover:none),(orientation:portrait) and (max-width:700px){#b-bill,#billsugo{display:none}}`;document.head.append(stilus);
  const kapcsolo=document.createElement('button');kapcsolo.id='b-bill';kapcsolo.title='Játék telefon nélkül, a gép billentyűzetéről (Durr-labirintus, Autóverseny)';
  const sugo=document.createElement('div');sugo.id='billsugo';sugo.hidden=true;
  document.getElementById('eszkoz').prepend(kapcsolo);document.body.append(sugo);
  const k=t=>`<kbd>${t}</kbd>`;
  function rajzol(){const a=azon(),jel=db+'|'+(a||'');kapcsolo.textContent=db?`⌨️ Billentyűzet: ${db} fő`:'⌨️ Játék billentyűzettel';
    // csak ott látszik, ahol billentyűről is lehet játszani: máshol rálógott a játék saját gombjaira
    kapcsolo.hidden=!!a&&!JATSZHATO.includes(a);
    if(jel!==volt){volt=jel;sugoIg=performance.now()+(a?14000:10000);
      sugo.innerHTML=`<b>${a?'Irányítás':'Telefon nélkül: Durr-labirintus és Autóverseny'}</b><br>`+aktiv().map(({k:{nev,jelek:[nyil,fo,fel,le]}})=>{const bal=nev==='WASD'?'A D':'← →';
        const durr=`Durr: futás ${k(nyil)}, bomba ${k(fo)}`,auto=`Autó: kormány ${k(bal)}, hógolyó ${k(fo)}, Felnőtt módban nitro ${k(fel)} és bomba ${k(le)}`;
        return`<b>${nev}</b> · `+(a==='durr'?durr:a==='verseny'?auto:durr+'<br>'+'&emsp;'+auto)}).join('<br>')+`<br>${k('Enter')} indítás, tovább · ${a?k('P')+' szünet · ':''}${k('Esc')} menü`}
    // pár másodperc után eltűnik, hogy ne takarja a pályát és a menü kártyáit
    if(!a&&document.getElementById('kezdo'))sugoIg=performance.now()+10000;
    sugo.hidden=!db||(a&&!JATSZHATO.includes(a))||!!(!a&&document.getElementById('kezdo'))||performance.now()>sugoIg}
  kapcsolo.onclick=()=>{db=(db+1)%3;localStorage.setItem('billentyus',db);
    jatekosok.forEach((p,i)=>{if(i<db)return;elenged(p);const j=[...J.values()].find(x=>x.tok===p.tok);if(j)torol(j)});szinkron();volt='';rajzol()};

  setInterval(()=>{szinkron();if(jatek()&&db)aktiv().forEach(p=>kuld(p,true));rajzol()},60);
  rajzol();
  return{indul(a){jatekosok.forEach((p,i)=>{elenged(p);if(i>=db)return;const van=csatlakozva(p.id);if(JATSZHATO.includes(a)){if(!van)be(p)}else if(van)kez.ki(p.id)})}};
}
