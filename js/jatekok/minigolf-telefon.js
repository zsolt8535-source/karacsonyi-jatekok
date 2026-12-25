// A Szabotázs minigolf telefonos nézete. Két képernyő: csapda elrejtése a térképen, és az ütés (bárhol húzd hátra, engedd el).
import {PALYAK,CSAPDAK,CSAPDANEV} from './minigolf-logika.js';import {IKON,TW,TH,terkep} from './minigolf-ikon.js';
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../minigolf.css',import.meta.url);document.head.append(stilus);
let E;export const minigolf=eszk=>{E=eszk;return v=>v.mod==='rak'?rak(v):ut(v)};
function rak(v){const{el,fejlec,rajzol,be,rezeg,idozit,ebren}=E,p=PALYAK[v.palya];let tip=v.tip,hely=v.hely,kesz=!!v.kesz,hat=performance.now()+(v.maradt||0);
  const fel=!!E.allo?.();// álló képen a térkép is úgy áll, mint a pálya (lyuk felül)
  const c=el('canvas'),jel=el('div',{className:'mgjel'}),k=el('div',{className:fel?'mgterkep allo':'mgterkep'},c,jel),so=el('p',{className:'mgsug'}),ido=el('b',{className:'mgido'}),gomb=el('button',{className:'fo mgkesz',onclick(){if(!hely||kesz)return;kesz=true;rezeg(30);be('rakkesz');all()}}),
    tk=CSAPDAK.map(t=>{const b=el('button',{onclick(){if(kesz)return;tip=t;rezeg(12);be('rak',{tip});all()}});b.innerHTML=IKON[t];b.setAttribute('aria-label',CSAPDANEV[t]);return b});
  const LE={banan:'Kicsúszik rajta, és ki tudja, merre.',szel:'Visszafújja, ahonnan jött.',hoember:'Mérgesen visszarúgja.',ugrato:'Kilövi a levegőbe.',mez:'Beleragad három másodpercre.'};
  function all(){tk.forEach((b,i)=>b.className=CSAPDAK[i]===tip?'v':'');jel.hidden=!hely;if(hely){jel.style.left=(fel?hely.z/TH+.5:hely.x/TW+.5)*100+'%';jel.style.top=(fel?.5-hely.x/TW:hely.z/TH+.5)*100+'%';if(jel.t!==tip)jel.innerHTML=IKON[jel.t=tip]}so.replaceChildren(el('b',{textContent:CSAPDANEV[tip]+': '}),LE[tip]);gomb.textContent=kesz?'Elrejtve! Pszt!':hely?'Kész, itt jó!':'Bökj a térképre!';gomb.disabled=kesz||!hely;k.classList.toggle('kesz',kesz)}
  k.onpointerdown=e=>{e.preventDefault();ebren();if(kesz)return;const r=k.getBoundingClientRect();const a=(e.clientX-r.left)/r.width-.5,b=(e.clientY-r.top)/r.height-.5;hely={x:+((fel?-b:a)*TW).toFixed(2),z:+((fel?a:b)*TH).toFixed(2)};rezeg(18);be('rak',{tip,x:hely.x,y:hely.z});all()};
  rajzol([fejlec(),el('div',{className:'mgcim'},el('h1',{textContent:'Rejtsd el a csapdádat!'}),ido),el('div',{className:'mgtipek'},...tk),so,k,gomb],true);terkep(c,p,fel);all();
  idozit(()=>{const m=Math.max(0,Math.ceil((hat-performance.now())/1000));ido.textContent=m;ido.classList.toggle('baj',m<=8)},200);
  return x=>{if(x.hely){hely=x.hely;if(x.arrebb)so.textContent='Ott nem fért el, egy kicsit arrébb tettem.';const s=so.textContent;all();if(x.arrebb)so.textContent=s}if(x.szoveg)so.textContent=x.szoveg}}
let utottMar=false;// az első ütésig egy ujj mutatja a mozdulatot
const HATAR=135;// ennyi képpontos húzás a teljes erő
function ut(v){const{el,fejlec,rajzol,be,kormanyoz,rezeg,idozit,veg,ebren,lap}=E;let mod=v.all||'var',u=null,x0=0,y0=0,p=0,dx=0,dy=0,tele=false,golyo=0,ragad=0;
  const nyil=el('i'),gum=el('u'),labda=el('div',{className:'mglabda'}),ero=el('div',{className:'mgero'},el('i')),cim=el('b',{className:'mgnagy'}),sug=el('p',{className:'mgalso'}),mezo=el('div',{className:'mgmezo'},cim,el('div',{className:'mgkoz'},gum,nyil,labda),ero,sug),ujj=E.ujj&&!utottMar?el('em',{className:'mgujj',textContent:'👆'}):null;if(ujj)mezo.append(ujj);
  const SZ={var:['Mindjárt!','Nézd a tévét!'],mehet:['Üss!','Bárhol tedd le az ujjad, húzd hátra, és engedd el!'],gurul:['Gurul…','Ha megáll, újra üthetsz.'],ragad:['Beleragadtál!','Mindjárt elenged a méz.'],kint:['Hóba esett!','Mindjárt visszatesszük.'],bent:['Célba értél!','Bökj ide, és hógolyót dobsz valakire!'],vege:['Vége a pályának!','Nézd a tévét!']};
  const ir=(m,c,s)=>{const volt=mod;mod=m;mezo.className='mgmezo m-'+m;cim.textContent=c||SZ[m][0];sug.textContent=s||SZ[m][1];if(m==='mehet'&&volt!=='mehet')rezeg([30,40,30]);if(m!=='mehet'&&u!==null)elenged(false)};
  const huz=()=>{const h=Math.hypot(dx,dy);p=h<16?0:Math.min(1,(h-16)/(HATAR-16));const a=Math.atan2(-dy,-dx),t=Math.min(h,HATAR)*.62;labda.style.transform=h?`translate(${dx/h*t}px,${dy/h*t}px)`:'';nyil.style.cssText=p?`display:block;width:${46+p*92}px;transform:rotate(${a}rad)`:'';gum.style.cssText=p?`display:block;width:${t}px;transform:rotate(${a+Math.PI}rad)`:'';ero.firstChild.style.transform=`scaleY(${p})`;mezo.style.setProperty('--p',p);if(p>=1&&!tele)rezeg(25);tele=p>=1;const k=h||1;kormanyoz('huz',{x:+(-dx/k).toFixed(3),y:+(-dy/k).toFixed(3),p:+p.toFixed(2)},45)};
  const elenged=ut2=>{u=null;const h=Math.hypot(dx,dy)||1,q=p,X=-dx/h,Z=-dy/h;dx=dy=0;huz();mezo.classList.remove('fog');if(ut2&&q>0&&mod==='mehet'){rezeg(35);utottMar=true;ujj?.remove();be('ut',{x:+X.toFixed(4),y:+Z.toFixed(4),p:+q.toFixed(3)});ir('gurul')}};
  rajzol([fejlec(),mezo],true);if(v.all)ir(v.all,v.cim,v.szoveg);else ir('var');
  mezo.onpointerdown=e=>{e.preventDefault();ebren();if(mod==='bent'){const m=performance.now();if(m<golyo)return;golyo=m+4000;rezeg(20);be('hogolyo');mezo.classList.add('tolt');setTimeout(()=>mezo.classList.remove('tolt'),4000);return}if(mod!=='mehet'||u!==null)return;u=e.pointerId;x0=e.clientX;y0=e.clientY;dx=dy=0;try{mezo.setPointerCapture(u)}catch{}mezo.classList.add('fog');huz()};
  mezo.onpointermove=e=>{if(e.pointerId!==u)return;dx=e.clientX-x0;dy=e.clientY-y0;huz()};mezo.onpointerup=e=>{if(e.pointerId===u)elenged(true)};mezo.onpointercancel=e=>{if(e.pointerId===u)elenged(false)};
  // elveszett üzenet ellen: ha a tévé nem felelne az ütésre, megkérdezi, hol tartunk
  idozit(()=>{if(mod==='gurul'&&++ragad>8){ragad=0;be('hogyall')}else if(mod!=='gurul')ragad=0},500);
  const ki=()=>{if(u!==null)elenged(false)};addEventListener('blur',ki);veg(()=>removeEventListener('blur',ki));
  return x=>{if(x.all)ir(x.all,x.cim,x.szoveg);if(x.rez)rezeg(x.rez)}}
