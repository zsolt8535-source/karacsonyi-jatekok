// Léghoki: két csapat egy nagy jégasztalnál. Hétig vagy három percig megy; négy főnél nagyobb csapatban cserélnek.
import {Meccs,potlas,GOL,CSERE} from './leghoki-logika.js';import {Szin,WL,SZIN} from './leghoki-szin.js';import {KONF} from '../vilag.js';import * as T from '../../vendor/three.module.js';
const CSNEV=['Pirosak','Kékek'],CSVEL=['pirosakkal','kékekkel'],GEPNEV=['Döme','Manci','Bubu','Zizi','Hapci','Füles','Pötyi','Morzsi'],GEPFAJ=['jegesmedve','egér','koala','rénszarvas','tigris','nyuszi','medve','bagoly','pingvin'];
const CEL=['Lődd a korongot az ellenfél kapujába!',`Az a csapat nyer, amelyik előbb lő ${GOL} gólt, vagy 3 perc után többet lőtt.`];
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../leghoki.css',import.meta.url);document.head.append(stilus);
const olvas=(k,a)=>{try{return JSON.parse(localStorage.getItem(k))??a}catch{return a}},ir=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},V=new T.Vector3();
let szin,utHang=0,falHang=0;
export default{azon:'leghoki',nev:'Léghoki',leiras:'Két csapat, két kapu. Húzd az ujjad a telefonon, és lődd be a korongot!',min:1,letszam:n=>n<2?'A gép ellen':n>8?'Két csapat, gyors cserékkel':'Két csapat, mindenki egyszerre',
  elokeszit:()=>szin??=new Szin(),
  indit(api,opc={}){szin??=new Szin();const{sc,cam}=szin,el=api.el,J=k=>api.jatekos(k),csap=olvas('leghokicsapat',{}),seg=olvas('leghokisegit',{}),adat=new Map(),huz=new Map(),ut=[];
    const szol=n=>api.H.hang(n),mond=(...l)=>l.some(n=>api.felvetel(n,{fontos:true}));// a tartalék hangokat a hang.js adja
    let fazis='tipp',elo=true,v=null,arany=0,utIdo=performance.now(),hudT=0,szolt=false,siet=false,tizes=false,golT=0,dumaT=10,fol=false;document.body.classList.add('leghoki');
    // --- kijelzés
    const p0=el('b'),p1=el('b'),ora=el('div',{className:'o'}),bal=el('div',{},CSNEV[0],p0),jobb=el('div',{},p1,CSNEV[1]),var_=[el('div',{className:'lvar b'}),el('div',{className:'lvar j'})],golB=el('b',{textContent:'GÓL!'}),golS=el('span'),golE=el('div',{className:'lgol'},golB,golS),hud=el('div',{className:'lhud',hidden:true},el('div',{className:'ltabla'},bal,ora,jobb),...var_,golE);bal.style.background='#d8263f';jobb.style.background='#1c74e0';var_.forEach((e,c)=>e.style.setProperty('--sz',SZIN[c]));
    const ki=(e,s)=>{if(e.textContent!==s)e.textContent=s};
    // --- csapatok: névhez kötve megjegyezzük, így a következő meccsen is ugyanazok
    const csapata=j=>{if(csap[j.nev]===0||csap[j.nev]===1)return csap[j.nev];const n=[0,0];for(const x of api.bent())if(x!==j&&(csap[x.nev]===0||csap[x.nev]===1))n[csap[x.nev]]++;return csap[j.nev]=n[0]<=n[1]?0:1},atrak=j=>{csap[j.nev]=1-csapata(j);ir('leghokicsapat',csap)},segit=j=>seg[j.nev]!==false;
    const nev=id=>adat.get(id)?.nev||'Valaki';
    const felvesz=(id,j,cs,g)=>{const a={id,cs,nev:j?.nev||g.nev,faj:j?.faj||g.faj,szin:SZIN[cs]};a.arc=api.arc(j||null,a.faj,j?.szin||'#d8344a');a.kep=szin.arc(a.arc.src,a.nev,cs);adat.set(id,a);return a};
    const ures=()=>{adat.clear();ut.length=0;huz.clear()};
    function epit(){ures();const js=api.keveres(api.bent()).slice(0,api.HELY),l=js.map(j=>({id:j.k,cs:csapata(j),segit:segit(j)}));js.forEach((j,i)=>felvesz(j.k,j,l[i].cs));
      const fogl=new Set(api.lista().map(j=>j.faj)),fajok=GEPFAJ.filter(f=>!fogl.has(f));let i=0;potlas([0,1].map(c=>l.filter(x=>x.cs===c).length)).forEach((n,cs)=>{while(n--){const id='#'+i;l.push({id,cs,robot:true});felvesz(id,null,cs,{nev:GEPNEV[i%8],faj:fajok[i%fajok.length]||'jegesmedve'});i++}});
      v=new Meccs(l,opc.szabaly);for(const p of v.k)if(!p.robot&&!J(p.id)?.el)v.gepre(p,true);v.esem.length=0;kepek();szolt=siet=tizes=fol=false;golT=0;dumaT=10}
    const kepek=()=>{for(const u of v.u)u.kep=adat.get(u.p?.id)?.kep};
    // --- a tévé kezdőlapja: cél, szabály, csapatok; gombnyomásig marad
    function lap(){if(fazis!=='tipp')return;const js=api.bent(),n=[0,1].map(c=>js.filter(j=>csapata(j)===c)),mind=js.every(segit);for(const j of js)szin.arc(api.arc(j).src,j.nev,csapata(j));
      const osz=c=>{const g=Math.max(0,Math.min(4,Math.max(1,n[1-c].length))-n[c].length),o=el('div',{className:'loszlop'},el('h3',{textContent:CSNEV[c]}),...n[c].map(j=>el('button',{title:'Átteszem a másik csapatba',onclick(){atrak(j);lap();api.mindenNezet()}},api.arc(j),el('span',{textContent:j.nev}))),g?el('p',{textContent:`+ ${g} gépi játékos`}):null);o.style.setProperty('--sz',SZIN[c]);return o};
      const sok=Math.max(n[0].length,n[1].length)>4;
      api.ui.replaceChildren(el('div',{className:'llap'},el('h2',{textContent:'Léghoki'}),el('p',{className:'cel',textContent:CEL.join(' ')}),el('div',{className:'lcsapatok'},osz(0),osz(1)),
        el('p',{textContent:`Telefonon húzd az ujjad bárhol: az ütőd ugyanúgy mozog.${sok?` Egyszerre négyen játszanak csapatonként, ${CSERE} másodpercenként cseréltek.`:' Kattints egy névre, ha átraknád a másik csapatba.'}`}),
        el('p',{textContent:'Segítség: a játék kicsit a kapu felé tereli az ütésed, és ha nem nyúlsz hozzá, az ütőd magától véd. Kikapcsolva nehezebb.'}),
        el('div',{className:'gombok'},el('button',{className:'fo',textContent:'Indulhat!',onclick:()=>kezd()}),el('button',{textContent:'Csapatok keverése',onclick(){api.keveres(js).forEach((j,i)=>csap[j.nev]=i%2);ir('leghokicsapat',csap);lap();api.mindenNezet()}}),el('button',{textContent:'Segítség az ütésnél: '+(mind?'be':'ki'),onclick(){for(const j of js)seg[j.nev]=!mind;ir('leghokisegit',seg);lap();api.mindenNezet()}}))))}
    async function kezd(){if(fazis!=='tipp')return;if(!api.bent().length){api.bemond('Előbb lépjen be valaki a telefonjával!');return}fazis='rajt';api.ismertetoVege();epit();api.ui.replaceChildren(hud);hud.hidden=false;hudKi(true);api.mindenNezet();api.H.zeneAll();if(!(await api.varj(600,()=>elo)))return;await api.szamol(()=>elo);if(!elo)return;fazis='megy';api.H.zene('csengo');api.narr('leghoki-rajt',{varva:true})}
    // --- telefonok
    const nezet=j=>{const p=v?.j(j.k);if(['rajt','megy','kifut'].includes(fazis)&&p)return{v:'leghoki',azon:'l',csapat:CSNEV[p.cs],csszin:SZIN[p.cs],all:v.all,be:p.be};
      if(fazis==='tipp')return{v:'var',cim:`Te a ${CSVEL[csapata(j)]} vagy!`,szoveg:'Húzd az ujjad, és lődd a korongot a másik kapuba! Segítség: a játék kicsit a kapu felé tereli az ütésed, és ha nem nyúlsz hozzá, az ütőd magától véd. Kikapcsolva nehezebb.',gombok:[{a:'csapat',f:'Átállok a másikba'},{a:'segit',f:'Segítség az ütésnél: '+(segit(j)?'be':'ki')}]};
      return{v:'var',cim:'Vége a meccsnek!',szoveg:'Nézd az eredményt a tévén!'}};
    const minden=d=>{for(const p of v.k)if(!p.robot)api.uzen(J(p.id),d)};
    function hudKi(varok){ki(p0,''+v.all[0]);ki(p1,''+v.all[1]);const h=Math.max(0,Math.ceil(v.ido-v.t));ki(ora,v.arany?'Aranygól':`${h/60|0}:${String(h%60).padStart(2,'0')}`);ora.classList.toggle('arany',v.arany);
      if(varok)[0,1].forEach(c=>{const kv=new Set(v.kovetkezok(c));var_[c].replaceChildren(...v.varok(c).map(p=>el('div',{className:kv.has(p)?'jon':''},adat.get(p.id).arc,el('span',{textContent:nev(p.id)}))))})}
    function golKi(e){const a=e.id&&adat.get(e.id);golE.style.setProperty('--sz',SZIN[e.cs]);golB.textContent='GÓL!';golS.textContent=a&&!e.on?a.nev:CSNEV[e.cs];golE.getAnimations().forEach(x=>x.cancel());const t=s=>`translate(-50%,-50%) scale(${s})`;golE.animate([{transform:t(.3),opacity:0},{transform:t(1.1),opacity:1,offset:.14},{transform:t(1),opacity:1,offset:.78},{transform:t(1.05),opacity:0}],{duration:1700});
      const x=(e.cs?-1:1)*WL;for(const z of [-3,0,3])szin.r.szor(V.set(x,1,z),34,{szin:[SZIN[e.cs],'#ffffff','#ffc83d'],lap:1,fel:11,ero:9,elet:1.8,m:.42})}
    // a gól utáni mondat; true: név nélküli volt, jöhet utána a gólszerző neve
    function golMondat(e,j,g){const kul=Math.abs(v.all[0]-v.all[1]);
      if(j&&Math.random()<(e.on?.7:.35)&&api.nevesNarr(j.nev,e.on?'leghoki-nev-ongol':'leghoki-nev-gol',{fontos:true}))return false;
      const cs=e.on?'leghoki-ongol':!kul?'leghoki-egal':kul>=3&&(!fol||Math.random()<.3)?'leghoki-elhuzas':'leghoki-gol';if(cs==='leghoki-elhuzas')fol=true;
      if(!api.narr(cs,{alap:cs==='leghoki-gol'?g:undefined,fontos:true}))mond(g,'gol');return true}
    // két esemény között is szól valami: 9–14 másodpercenként, csak ha épp csend van
    function duma(){if(v.arany||v.t<dumaT)return;const h=v.ido-v.t;if(h<14||h>26&&h<36)return;dumaT=v.t+9+Math.random()*5;
      if(v.t-golT>30&&api.narr('leghoki-nincs-gol')){golT=v.t;return}
      const jegen=v.u.map(u=>u.p).filter(p=>p&&!p.robot);
      if(jegen.length&&Math.random()<.4&&api.nevesNarr(nev(jegen[Math.random()*jegen.length|0].id),'leghoki-nev-kozben'))return;
      api.narr('leghoki-kozben')}
    function esemenyek(){let cs=false,al=false;for(const e of v.esem.splice(0)){const p=e.id!=null&&v.j(e.id),j=p&&J(p.id);
      if(e.t==='ut'){const m=performance.now();if(m-utHang>70){utHang=m;szol('hoki-koppan')}if(e.e>.35)szin.r.szor(V.set(e.x*szin.k,.5,-e.y*szin.k),6,{ero:6,fel:3,m:.2,elet:.45});if(j&&!p.gep)api.uzen(j,{rez:18})}
      if(e.t==='fal'){const m=performance.now();if(m-falHang>90){falHang=m;szol('hoki-fal')}}
      if(e.t==='gol'){al=true;szol('hoki-gol');api.H.hang('taps');const g=e.cs?'kek-gol':'piros-gol';golT=v.t;dumaT=v.t+9;api.varj(500,()=>elo).then(o=>{if(!o)return;if(golMondat(e,j,g)&&j&&!e.on&&!v.vege)api.golnev(j.nev,()=>elo&&!v.vege)});golKi(e);api.visszajatszas?.({varas:450,nagy:true});if(j&&!e.on)api.uzen(j,{rez:[80,50,160]})}
      if(e.t==='be'){cs=true;api.uzen(j,{be:true,rez:[60,40,60]})}
      if(e.t==='ki'){cs=true;api.uzen(j,{be:false})}
      if(e.t==='csere'){szolt=false;api.H.hang('be');api.bemond('Csere!',1300);api.narr('leghoki-csere')}
      if(e.t==='ujra'){api.bemond('Beragadt a korong, középről indul újra!',1700);api.narr('leghoki-beragadt')}
      if(e.t==='arany'){api.bemond('Döntetlen! Jön az aranygól: aki most lő, az nyer!',3200);api.H.hang('dobperges');api.narr('leghoki-arany',{alap:'aranygol',fontos:true});api.H.zene('csengo',1.2)}}
      if(cs)kepek();if(al)minden({all:v.all});if(cs||al)hudKi(true)}
    function eredmeny(){fazis='osszes';hud.hidden=true;const s=v.k.filter(p=>p.bent||p.be||p.gol||!p.robot).sort((a,b)=>(b.cs===v.nyertes)-(a.cs===v.nyertes)||b.gol-a.gol),cim=`A ${CSNEV[v.nyertes].toLowerCase()} nyertek!`,leg=[...s].sort((a,b)=>b.gol-a.gol)[0];
      const sorok=s.map(p=>{const j=J(p.id),a=adat.get(p.id),pont=(p.cs===v.nyertes?7:2)+Math.min(5,p.gol);if(j&&!p.robot)api.pontot(j,pont);return{nev:a.nev,j:j||undefined,faj:a.faj,szin:a.szin,hely:p.cs===v.nyertes?1:2,pont:j&&!p.robot?pont:0,ertek:`${p.gol} gól`}});
      api.H.zeneAll();api.H.hang('taps');api.nevcsapat(v.nyertes?'kek':'piros',v.k.filter(p=>p.cs===v.nyertes&&!p.robot&&!p.kilepett).map(p=>adat.get(p.id)?.nev).filter(Boolean))||api.mondd(cim,v.nyertes?'kek-nyert':'piros-nyert');api.narr('leghoki-vege',{varva:true});api.H.zene('diszitsd');api.eredmeny({cim:`${cim} ${Math.max(...v.all)} : ${Math.min(...v.all)}`,sorok,megj:leg?.gol>1?`Gólkirály: ${nev(leg.id)}, ${leg.gol} gól`:'',gombok:[{f:'Visszavágó',t:()=>api.ujra({azonnal:true})},{f:'Csapatok',t:()=>api.ujra({})},{f:'Vissza a menübe',t:api.menu}]});api.mindenNezet()}
    function vegeLett(){fazis='kifut';api.bemond(`A ${CSNEV[v.nyertes].toLowerCase()} nyertek!`,2600);for(let i=-2;i<3;i++)szin.r.szor(V.set(i*7,2,0),50,{szin:KONF,lap:1,fel:12,ero:8,elet:2.8,m:.42});api.varj(2800,()=>elo).then(o=>o&&eredmeny())}
    const jat={sc,cam,get v(){return v},get fazis(){return fazis},arcok:()=>szin.arcok,nezet,
      frissit(dt){const m=performance.now(),ido=(m-utIdo)/1000;utIdo=m;const val=ido>.4?Math.min(dt,.1):ido;if(cam.aspect!==arany){szin.kamera();arany=cam.aspect}
        if(v){if(fazis==='megy'){v.frissit(val);const h=v.ido-v.t;if(!v.arany&&!siet&&h<30&&h>0){siet=true;api.bemond('Még 30 másodperc!',2000);api.narr('leghoki-harminc');api.H.zene('csengo',1.2)}
            if(!v.arany&&!tizes&&h<=10&&h>0){tizes=true;api.narr('tiz',{alap:'tiz-mp',fontos:true})}
            if(!szolt&&v.ct>CSERE-3){szolt=true;for(const c of [0,1])for(const p of v.kovetkezok(c))api.uzen(J(p.id),{hamar:1,rez:[40,60,40]})}
            esemenyek();duma();if(v.vege)vegeLett()}
          else if(fazis==='rajt'){const n=Math.max(1,Math.ceil(val*240));for(let i=0;i<n;i++)v.utok(val/n)}
          hudT-=val;if(hudT<=0){hudT=.2;if(!hud.hidden)hudKi(false)}
          szin.mozog(v,val,ut,fazis!=='osszes')}
        szin.frissit(Math.min(.05,val))},
      uz(j,d){if(fazis==='tipp'){if(d.a==='csapat'){atrak(j);lap();api.mindenNezet()}if(d.a==='segit'){seg[j.nev]=!segit(j);ir('leghokisegit',seg);lap();api.nezet(j)}return}
        const p=v?.j(j.k);if(!p)return;
        if(d.a==='szurkol'&&!p.be&&fazis==='megy'){const m=performance.now();if(m-(j.szt||0)<600)return;j.szt=m;szin.r.szor(V.set((p.cs?1:-1)*(WL+1.5),1.5,-9),12,{szin:[SZIN[p.cs],'#ffc83d'],lap:1,fel:9,ero:5,elet:1.3,m:.4});return}
        if(d.a!=='h')return;const x=+d.x,y=+d.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;const e=huz.get(j.k),u=e&&e.s===d.s?e:{x:0,y:0};huz.set(j.k,{s:d.s,x,y});p.lent=!!d.l;
        // 160 képpontnyi húzás (kb. 2,5 cm) a saját térfél teljes hossza
        const q=v.L/260;if(p.be&&!p.gep&&(x!==u.x||y!==u.y))v.huz(p,(x-u.x)*q,(y-u.y)*q)},
      csatlakozott(j){if(fazis==='tipp'){lap();api.mindenNezet();return}if(!v||fazis==='osszes'||v.vege)return;
        // aki kilépett, és ugyanazzal a névvel jön vissza, a régi helyét és góljait kapja meg
        const r=v.k.find(p=>p.kilepett===j.nev);if(r){adat.delete(r.id);r.id=j.k;r.kilepett=null;felvesz(j.k,j,r.cs);v.gepre(r,false)}else{const p=v.jon({id:j.k,cs:csapata(j),segit:segit(j)});felvesz(j.k,j,p.cs)}
        kepek();hudKi(true)},
      visszatert(j){const p=v?.j(j.k);if(p&&fazis!=='osszes'){v.gepre(p,false);kepek();hudKi(true)}if(fazis==='tipp')lap()},
      megszakadt(j){const p=v?.j(j.k);if(p&&fazis!=='osszes'){v.gepre(p,true);kepek();hudKi(true)}if(fazis==='tipp')lap()},
      kilepett(j){const p=v?.j(j.k);if(p&&fazis!=='osszes'){p.kilepett=j.nev;v.gepre(p,true);kepek();hudKi(true)}if(fazis==='tipp')lap()},
      tovabb(){if(fazis==='tipp')kezd()},
      vege(){elo=false;v=null;szin.utok.forEach(G=>G.visible=false);szin.korong.visible=false;szin.arny.count=szin.csova.count=0;ures();document.body.classList.remove('leghoki')}};
    szin.kapuk(4.3);if(opc.azonnal)Promise.resolve().then(()=>elo&&kezd());else{lap();api.H.zene('kivanunk');api.ismerteto('leghoki')}
    return jat}};
