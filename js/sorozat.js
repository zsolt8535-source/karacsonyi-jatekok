// Több körös sorozat a hosszabb játékokhoz: 2, 4 vagy 6 kör, körről körre gyűlő pontok, a végén bajnok és dobogó.
// Az utolsó kör dupla pontot ér. Abbahagyni bármikor lehet: a lejátszott körök pontjai már a Kupában vannak.
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../sorozat.css',import.meta.url);document.head.append(stilus);
export const PONT=[10,7,5,3,2,2,2,1],HOSSZAK=[2,4,6],VARAKOZAS=40000;
export const ujSorozat=n=>({n,i:0,ossz:new Map()});
export const utolso=s=>s.i===s.n-1;
// hosszválasztó: ugyanezek a gombok vannak a tévén és a vezető telefonján
export const hosszGombok=(perc,kezd)=>HOSSZAK.map((n,i)=>({f:`${['Rövid','Közepes','Hosszú'][i]}: ${n} kör · kb. ${Math.round(n*perc)} perc`,t:()=>kezd(n)}));

// lista: a kör végeredménye helyezés szerint [{id,j,nev,faj,szin,hely,ertek,semmi}]; korok: [{nev,leiras}]
// egyseg: minek hívjuk a kört (az autóversenyben „futam”, mert ott a kör a pályakör)
export function korVege(api,s,{lista,korok,megj='',elo,egyseg='kör',dupla=true}){
  // dupla: legyen-e dupla pontos az utolsó kör. Ahol nem mindenki van bent minden körben, ott nem, mert a kimaradó már nem nyerhetne.
  const vegso=utolso(s),szorzo=vegso&&s.n>1&&dupla?2:1;
  const l0=lista.map(p=>{const alap=p.semmi?1:PONT[Math.min(p.hely-1,PONT.length-1)],kp=alap*szorzo;if(p.j)api.pontot(p.j,kp);const ossz=(s.ossz.get(p.id)||0)+kp;s.ossz.set(p.id,ossz);return{...p,kp,ossz}});
  // aki ebben a körben pihent, az is ott van az összesített táblában, a korábbi pontjaival
  const voltak=s.voltak??=new Map(),most=new Set(lista.map(p=>p.id));for(const p of l0)if(p.j)voltak.set(p.id,p);
  for(const [id,p] of voltak)if(!most.has(id)&&api.jatekos(id))l0.push({...p,j:api.jatekos(id),hely:99,ertek:'',kp:0,ossz:s.ossz.get(id)||0});
  const l=l0.sort((a,b)=>b.ossz-a.ossz||a.hely-b.hely);
  l.forEach((p,i)=>p.allas=i&&l[i-1].ossz===p.ossz?l[i-1].allas:i+1);
  const elsok=l.filter(p=>p.allas===1),kov=!vegso&&korok[s.i+1];
  const cim=vegso?(elsok.length>1?'Holtverseny: közös a korona!':`${l[0].nev} a bajnok! 🏆`):(elsok.length>1?`${s.i+1}. ${egyseg} után: fej fej mellett!`:`${s.i+1}. ${egyseg} után ${l[0].nev} vezet!`);
  const tovabb=()=>api.ujra({azonnal:true,sor:{...s,i:s.i+1}});
  api.eredmeny({cim,sorok:l.map(p=>({nev:p.nev,j:p.j,faj:p.faj,szin:p.szin,hely:p.allas,pont:p.kp,ertek:`${p.ertek?p.ertek+' · ':''}összesen ${p.ossz}`})),
    megj:vegso?megj:`${megj?megj+' ':''}Következik: ${kov.nev} – ${kov.leiras}${dupla&&utolso({...s,i:s.i+1})?' Ez a döntő: dupla pont jár!':''}`,
    gombok:vegso?[{f:'Új sorozat',t:()=>api.ujra({})},{f:'Vissza a menübe',t:api.menu}]:[{f:`Következő ${egyseg}: ${kov.nev}`,t:tovabb},{f:'Vissza a menübe',t:api.menu}]});
  const doboz=document.getElementById('eredmeny');
  if(vegso){// dobogó: a második balra, az első középen, a harmadik jobbra
    const sorok=[...doboz.querySelectorAll('.sor')],fok=[1,0,2].filter(i=>l[i]).map(i=>{const d=api.el('div',{className:'fok f'+Math.min(3,l[i].allas)}),kep=sorok[i]?.children[1]?.cloneNode(true);d.append(...(kep?[kep]:[]),api.el('span',{textContent:l[i].nev}),api.el('b',{textContent:l[i].ossz}));return d});
    doboz.querySelector('h2').after(api.el('div',{className:'dobogo'},...fok));doboz.classList.add('dobogos');if(l.length>5)doboz.querySelector('.sorok').classList.add('ketto');doboz.classList.toggle('sokan',l.length>10)}
  else{doboz.classList.remove('dobogos','sokan');// magától is továbbmegy, ha senki sem nyomja meg (a Szünet megállítja)
    api.varj(VARAKOZAS,elo).then(ok=>{if(ok&&!doboz.hidden){api.eredmenyBe();tovabb()}})}
  return{vegso,elsok,l}}
