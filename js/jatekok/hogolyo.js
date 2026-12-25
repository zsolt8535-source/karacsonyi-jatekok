// Hógolyócsata: mindenki egyszerre a havas udvaron. Három szív, a kieső hóemberként a szélről dobál tovább, az utolsó talpon maradó nyer.
import {Csata,GYUR,GYURH} from './hogolyo-logika.js';import {Szin,konnyuFigura,vilagit,mozdul,M,Q,E,V,S,C,T,R} from './hogolyo-szin.js';import {Tablak} from './hogolyo-tablak.js';import {KONF} from '../vilag.js';
const PONT=[10,7,5,3,2,2,2,1],CSNEV=['Pirosak','Kékek'],CSVEL=['pirosakkal','kékekkel'],CSSZIN=['#f0384f','#2f8dff'],GEPNEV=['Döme','Manci','Bubu','Zizi','Hapci','Füles','Pötyi','Morzsi'],GEPFAJ=['jegesmedve','egér','koala','rénszarvas','tigris','nyuszi','medve','bagoly','pingvin'],GEPSZIN=['#8fe3ff','#ff9ed8','#c98a4b','#b6e034','#7a8aa8','#f4f6ff','#9b6bff','#19c9c0'];
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../hogolyo.css',import.meta.url);document.head.append(stilus);
const olvas=(k,a)=>{try{return JSON.parse(localStorage.getItem(k))??a}catch{return a}},ir=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const HANYAN=['','egyedül','ketten','hárman','négyen','öten','hatan','heten','nyolcan','kilencen','tízen','tizenegyen','tizenketten','tizenhárman','tizennégyen','tizenöten','tizenhatan'];
let szin,utHang=0;
export default{azon:'hogolyo',nev:'Hógolyócsata',leiras:'Bújj a hófal mögé, és dobj! Három találat után hóember leszel, de tovább dobálhatsz.',min:1,letszam:n=>n<4?'Gépi ellenfelekkel kiegészítve':`Egyszerre mind a ${n} játékos`,
  elokeszit:()=>szin??=new Szin(),
  indit(api,opc={}){const ujSzin=!szin;szin??=new Szin();const{sc,cam}=szin,el=api.el;let arany=0,fazis='tipp',elo=true,v=null,mod=opc.mod||olvas('hogolyomod','egyeni'),csap=olvas('hogolyocsapat',{}),t=0,utIdo=performance.now(),hudT=0,utPoen=0,utSzuk=false;
    const figs=new Map(),adat=new Map(),tabl=new Tablak(api,document.getElementById('cimkek')),J=k=>api.jatekos(k),csapat=()=>mod==='csapat';
    document.body.classList.add('hogolyo');
    const hNev=el('div',{className:'hpill hbal',textContent:'Hógolyócsata'}),hKoz=el('div',{className:'hpill hkoz'}),hJobb=el('div',{className:'hpill hjobb'}),puffok=[0,1,2,3,4].map(()=>el('div',{className:'hpuff',textContent:'PUFF!'})),hud=el('div',{className:'hhud',hidden:true},hNev,hKoz,hJobb,...puffok);let puffI=0;
    // --- csapatok: névhez kötve megjegyezzük, így a következő körben is ugyanazok
    const csapata=j=>{if(csap[j.nev]===0||csap[j.nev]===1)return csap[j.nev];const n=[0,0];for(const x of api.bent())if(x!==j&&(csap[x.nev]===0||csap[x.nev]===1))n[csap[x.nev]]++;return csap[j.nev]=n[0]<=n[1]?0:1},atrak=j=>{csap[j.nev]=1-csapata(j);ir('hogolyocsapat',csap)};
    // a: {id,nev,faj,szin,cs} a képernyőn látszó adatok; kilépés után is megmaradnak
    const felvesz=(id,j,o={})=>{const cs=o.cs??null,sz=cs===null?(j?.szin||o.szin):CSSZIN[cs],a={id,nev:j?.nev||o.nev,faj:j?.faj||o.faj,szin:sz,sajat:j?.szin||o.szin,cs,k:j?.k};a.arc=api.arc(j||null,a.faj,a.sajat);adat.set(id,a);return a};
    const nev=id=>adat.get(id)?.nev||'Valaki';
    function ures(){for(const G of figs.values())sc.remove(G);figs.clear();for(const id of adat.keys())tabl.torol(id);adat.clear()}
    function epit(){ures();const js=api.keveres(api.bent()).slice(0,api.HELY),l=js.map(j=>({id:j.k,robot:false,cs:csapat()?csapata(j):null}));js.forEach((j,i)=>felvesz(j.k,j,{cs:l[i].cs}));
      // gépi játékosok: egyénileg legalább négyen legyenek, csapatban a két oldal legyen egyforma
      const fogl=new Set(api.lista().map(j=>j.faj)),fajok=GEPFAJ.filter(f=>!fogl.has(f)),kell=[];if(csapat()){const n=[0,1].map(c=>l.filter(x=>x.cs===c).length),cel=Math.max(2,...n);for(const c of [0,1])for(let i=n[c];i<cel&&l.length+kell.length<16;i++)kell.push(c)}else for(let i=l.length;i<4;i++)kell.push(null);
      kell.forEach((cs,i)=>{const id='#'+i;l.push({id,robot:true,cs});felvesz(id,null,{nev:GEPNEV[i%8],faj:fajok[i%fajok.length]||'jegesmedve',szin:GEPSZIN[i%8],cs})});
      v=new Csata(l,{csapat:csapat()});utSzuk=false;for(const p of v.k){if(!p.robot&&!J(p.id)?.el)p.gep=true;const a=adat.get(p.id),G=konnyuFigura(a.faj,a.szin);G.scale.setScalar(1.12);G.nx=p.x;G.nz=-p.y;sc.add(G);figs.set(p.id,G)}szin.epit(v.akad)}
    // --- a tévé kezdőlapja: játékmód és csapatok
    function lap(){if(fazis!=='tipp')return;const js=api.bent(),mb=(m,cim,sz)=>{const b=el('button',{className:'hmod'+(mod===m?' v':''),onclick(){mod=m;ir('hogolyomod',m);lap();api.mindenNezet()}},el('b',{textContent:cim}),el('span',{textContent:sz}));return b};
      const osz=c=>{const l=js.filter(j=>csapata(j)===c),o=el('div',{className:'hoszlop'},el('h3',{textContent:CSNEV[c]}),...l.map(j=>el('button',{title:'Átteszem a másik csapatba',onclick(){atrak(j);lap();api.nezet(j)}},api.arc(j),el('span',{textContent:j.nev}))));const m=js.filter(j=>csapata(j)!==c).length,g=Math.max(2,m)-l.length;if(g>0)o.append(el('p',{textContent:`+ ${g} gépi játékos`}));o.style.setProperty('--sz',CSSZIN[c]);return o};
      api.ui.replaceChildren(el('div',{className:'hlap'},el('h2',{textContent:'Hógolyócsata'}),el('div',{className:'hmodok'},mb('egyeni','Mindenki mindenki ellen','Az utolsó talpon maradó nyer'),mb('csapat','Két csapat','A saját társadat nem sebzi a golyód')),
        csapat()?el('div',{className:'hcsapatok'},osz(0),osz(1)):el('div',{className:'arcok'},...js.map(j=>{const a=el('div',{className:'arc'},api.arc(j),el('div',{textContent:j.nev}));a.style.setProperty('--sz',j.szin);return a})),
        el('p',{textContent:csapat()?'Kattints egy névre, ha átraknád a másik csapatba. A telefonján is átállhat.':js.length<4?'Gépi ellenfelek is jönnek, hogy négyen legyetek.':'Három szív, három találat. Bújj a hófalak mögé!'}),
        el('p',{className:'hforgat',textContent:'📱 Fektessétek el a telefont: jobb oldalt mozogtok, bal oldalt dobtok!'}),
        el('div',{className:'gombok'},el('button',{className:'fo',textContent:'Indulhat!',onclick:()=>kezd()}),csapat()?el('button',{textContent:'Csapatok keverése',onclick(){api.keveres(js).forEach((j,i)=>csap[j.nev]=i%2);ir('hogolyocsapat',csap);lap();api.mindenNezet()}}):null)))}
    async function kezd(){if(fazis!=='tipp')return;if(!api.bent().length){api.bemond('Előbb lépjen be valaki a telefonjával!');return}fazis='rajt';api.ismertetoVege();epit();api.ui.replaceChildren(hud);hud.hidden=false;hudT=0;api.mindenNezet();api.H.zeneAll();if(!(await api.varj(600,()=>elo)))return;await api.szamol(()=>elo);if(!elo)return;fazis='megy';api.H.zene('csengo');api.narr('hogolyo-rajt',{varva:true})}
    // --- telefonok
    const nezet=j=>{const p=v?.j(j.k);if(['rajt','megy','kifut'].includes(fazis)&&p)return{v:'hogolyo',azon:'h',szivek:p.elet,hoe:p.hoe,vendeg:p.vendeg,csapat:p.cs===null?null:CSNEV[p.cs],csszin:p.cs===null?null:CSSZIN[p.cs]};
      if(fazis==='tipp')return csapat()?{v:'var',cim:`Te a ${CSVEL[csapata(j)]} vagy!`,szoveg:'Fektesd el a telefont, és dobáld meg a másik csapatot: jobb oldalt mozogsz, bal oldalt dobsz!',gombok:[{a:'csapat',f:'Átállok a másikba'}]}:{v:'var',cim:'Fektesd el a telefont!',szoveg:'Jobb oldalt mozogsz, bal oldalt dobsz, és az nyer, aki utoljára talpon marad!'};
      return{v:'var',cim:'Vége a csatának!',szoveg:'Nézd az eredményt a tévén!'}};
    const hang=(n,koz=70)=>{const m=performance.now();if(m-utHang<koz)return;utHang=m;api.H.hang(n)};
    function puff(p){const e=puffok[puffI++%5],G=V.set(p.x,2.2,-p.y).project(cam),x=(G.x+1)/2*innerWidth,y=(1-G.y)/2*innerHeight,d=x>innerWidth*.8?-1:1;const tr=(s,r)=>`translate(${(x+d*innerWidth*.088).toFixed(0)}px,${y.toFixed(0)}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;e.getAnimations().forEach(a=>a.cancel());e.animate([{transform:tr(.3,-20),opacity:0},{transform:tr(1.12,-9),opacity:1,offset:.18},{transform:tr(1,-8),opacity:1,offset:.7},{transform:tr(1.05,-8),opacity:0}],{duration:850})}
    function esemenyek(){for(const e of v.esem.splice(0)){const p=e.id!==undefined&&v.j(e.id),j=p&&J(p.id);
      if(e.t==='dob'){hang('dobas');api.uzen(j,{gyur:(p.hoe?GYURH:GYUR)*1e3})}
      if(e.t==='puff'){szin.r.szor(V.set(e.x,e.z,-e.y),9,{ero:4,fel:3.5,m:.2,elet:.7});hang('puff',160)}
      if(e.t==='pajzs')szin.r.szor(V.set(e.x,e.z,-e.y),7,{ero:3,fel:3,m:.17,elet:.6});
      if(e.t==='lassit'){szin.r.szor(V.set(p.x,1.6,-p.y),16,{ero:4,fel:4,m:.22});hang('puff',50);api.uzen(j,{lassu:1,rez:60})}
      if(e.t==='talalat'){szin.r.szor(V.set(p.x,1.8,-p.y),30,{ero:6,fel:5.5,m:.27});hang('puff',30);puff(p);const G=figs.get(p.id);if(G)G.fajt=.55;api.uzen(j,{szivek:e.elet,rez:[90,40,90]});if(e.elet>0&&!api.beszolas('hogolyo-talalat',{alap:'talalat',nev:J(e.id)&&nev(e.id),fajta:'golyo',esely:.45})&&!api.H.beszel()&&t-utPoen>5&&Math.random()<.35){utPoen=t;api.poen('HÓGOLYÓ',nev(e.id),nev(e.ki),1700)}}
      if(e.t==='ki'){api.visszajatszas?.({varas:900});api.H.hang('hoember');szin.r.szor(V.set(e.x,1.5,-e.y),46,{ero:7,fel:8,m:.32});utPoen=t;(!v.vege&&J(e.id)&&api.nevhang('kiesik',nev(e.id)))||(api.bemond(`${nev(e.id)} hóemberré változott!`,1700),v.vege||api.narr('hogolyo-ki',{alap:'kiesett'}));if(!v.vege&&!csapat()&&v.elok().length===2)api.narr('hogolyo-ketten',{varva:true});const G=figs.get(p.id);if(G){sc.remove(G);figs.delete(p.id)}api.uzen(j,{hoe:1,szivek:0,rez:[200,80,200]})}
      if(e.t==='elnyel')szin.elnyel(e.o)}}
    function eredmeny(){fazis='osszes';hud.hidden=true;const s=v.sorrend(),ny=csapat()?v.nyertesCsapat():null;const sorok=s.map((p,i)=>{const j=J(p.id),a=adat.get(p.id),b=Math.min(5,p.tal);p.pont=(csapat()?(p.cs===ny?7:2):PONT[Math.min(i,7)])+b;if(j&&!p.robot)api.pontot(j,p.pont);return{nev:a.nev,j:j||undefined,faj:a.faj,szin:a.szin,hely:csapat()?(p.cs===ny?1:2):i+1,pont:j&&!p.robot?p.pont:0,ertek:`${p.tal} találat`}});
      const gy=s[0],cim=csapat()?`A ${CSNEV[ny].toLowerCase()} nyertek!`:gy.robot?'Most a gép nyert!':`${nev(gy.id)} maradt talpon!`,leg=[...s].sort((a,b)=>b.tal-a.tal)[0];api.H.zeneAll();api.H.hang('cel');api.H.hang('taps');if(csapat())api.nevcsapat(ny?'kek':'piros',s.filter(p=>p.cs===ny&&!p.robot).map(p=>adat.get(p.id)?.nev).filter(Boolean))||api.mondd(cim,ny?'kek-nyert':'piros-nyert');else if(gy.robot)api.vegszo('gep','gep-nyert');else api.nevhang('nyer',nev(gy.id))||api.vegszo('gyozelem','gyoztes');api.H.zene('diszitsd');
      api.eredmeny({cim,sorok,megj:leg?.tal>1?`A legtöbb találat: ${nev(leg.id)}, ${leg.tal} darab`:'',gombok:[{f:'Új csata',t:()=>api.ujra({mod,azonnal:true})},{f:csapat()?'Mód és csapatok':'Másik játékmód',t:()=>api.ujra({mod})},{f:'Vissza a menübe',t:api.menu}]});api.mindenNezet()}
    // --- rajzolás
    function rajzol(dt){if(cam.aspect!==arany){arany=cam.aspect;szin.kamera();tabl.meret();const u=Math.min(innerWidth/100,innerHeight*.017778);tabl.gatak=[[0,0,20*u,5.6*u],[innerWidth/2-13*u,0,26*u,5.6*u],[innerWidth-22*u,0,22*u,5.6*u]]}
      if(!v){szin.frissit(dt,16,9);return}const hely=[];let kr=0,hn=0,gn=0,cn=0;const{karikak:K,hoemberek:He,golyok:Go,csova:Cs}=szin,megy=fazis==='megy';
      for(const p of v.k){const a=adat.get(p.id);if(!a)continue;const ki=!p.robot&&!J(p.id)?.el;
        if(p.hoe){let x=p.x,y=p.y,z=0,f=0;if(p.ugr>0){const u=1-p.ugr;x=p.ux+(p.x-p.ux)*u;y=p.uy+(p.y-p.uy)*u;z=Math.sin(u*Math.PI)*4;f=u*6.283}const d=p.dt0<.35?Math.sin(p.dt0/.35*Math.PI)*.4:0,mz=Math.min(1,Math.hypot(p.vx,p.vy)/3);He.setMatrixAt(hn++,M.compose(V.set(x,z+.28+mz*Math.abs(Math.sin(t*9+hn))*.22,-y),Q.setFromEuler(E.set(d,p.a+Math.PI/2+f,Math.sin(t*2+hn)*.03,'YXZ')),S.setScalar(1)));tabl.allapot(a,0,p.vendeg?'hóember':'hóember lett',ki);hely.push({id:p.id,x,y:z,z:-y,m:3.9});
          if(p.gyur<=0&&!p.ugr)Go.setMatrixAt(gn++,M.compose(V.set(x+Math.cos(p.a-.9)*1.15,1.9,-(y+Math.sin(p.a-.9)*1.15)),Q.identity(),S.setScalar(.3)));continue}
        const G=figs.get(p.id);if(!G)continue;G.position.set(p.x,0,-p.y);G.rotation.y=p.a+Math.PI/2;if(G.fajt>0)G.fajt-=dt;const gy=(fazis==='kifut'||fazis==='osszes')&&v.vege;mozdul(G,p,dt*(p.lassu>0?.6:1),gy?'orom':G.fajt>0?'szomoru':null);vilagit(G,megy&&p.ved>0&&v.t>2.5&&Math.floor((v.t+p.x*.1)*7)%2===0);
        const nx=p.x-G.nx,nz=-p.y-G.nz;if(nx*nx+nz*nz>1.15){G.olm=-(G.olm||1);const h=Math.atan2(nx,nz);szin.nyom(p.x+Math.cos(h)*.27*G.olm,-p.y-Math.sin(h)*.27*G.olm,h);G.nx=p.x;G.nz=-p.y}
        const pj=p.ved>0&&v.t<2.6;K.setMatrixAt(kr,M.compose(V.set(p.x,.05,-p.y),Q.identity(),S.setScalar(pj?1.15+Math.sin(t*9)*.12:1)));K.setColorAt(kr++,p.lassu>0?C.set(0x9fdcff):C.set(a.szin));
        // hógolyó a kézben: gyúrás közben nő, dobáskor eltűnik
        if(!gy&&p.dt0>.25){const s=.3*(p.gyur>0?.35+.65*(1-p.gyur/GYUR):1),c=Math.cos(G.rotation.y),q=Math.sin(G.rotation.y),lx=.82,lz=.72;Go.setMatrixAt(gn++,M.compose(V.set(p.x+lx*c+lz*q,1.12+G.userData.test.position.y,-p.y-lx*q+lz*c),Q.identity(),S.setScalar(s)))}
        tabl.allapot(a,p.elet,'',ki);hely.push({id:p.id,x:p.x,y:0,z:-p.y,m:3.75})}
      for(const g of v.golyok){if(gn<64)Go.setMatrixAt(gn++,M.compose(V.set(g.x,g.z,-g.y),Q.identity(),S.setScalar(.35)));const h=Math.min(g.d,4.2);for(let i=1;i<=9&&cn<420;i++){const q=i/9*h,D=g.d-q,u=D/g.max;Cs.setMatrixAt(cn++,M.compose(V.set(g.x-Math.cos(g.a)*q,1.7*(1-u*u)+.7*Math.sin(u*Math.PI),-(g.y-Math.sin(g.a)*q)),Q.identity(),S.setScalar(.3*(1-i/10.5))))}}
      K.count=kr;He.count=hn;Go.count=gn;Cs.count=cn;for(const q of [K,He,Go,Cs])q.instanceMatrix.needsUpdate=true;if(K.instanceColor)K.instanceColor.needsUpdate=true;
      szin.frissit(dt,v.w,v.h);tabl.doboz.hidden=fazis==='osszes';if(fazis!=='osszes')tabl.rendez(hely,cam,dt);
      hudT-=dt;if(hudT<=0&&!hud.hidden){hudT=.2;const n=v.elok().length,h=Math.max(0,Math.ceil(v.szukul-v.t)),ki=(e,s)=>{if(e.textContent!==s)e.textContent=s};ki(hKoz,csapat()?`Pirosak ${v.elok(0).length} : ${v.elok(1).length} Kékek`:n>1?`Még ${HANYAN[n]} vagytok talpon`:'Vége!');ki(hJobb,h?`Szűkül a pálya: 0:${String(h).padStart(2,'0')}`:'Szűkül a pálya!');hJobb.classList.toggle('baj',h<=5);if(!h&&!utSzuk&&megy){utSzuk=true;api.bemond('Vigyázat, szűkül a pálya!',2200);api.narr('hogolyo-szukul',{alap:'palya-szukul',varva:true});api.H.zene('csengo',1.2)}}}
    // Az első kocka előtt mindent betöltünk a videókártyára, hogy menet közben ne akadjon meg
    epit();rajzol(0);sc.traverse(o=>{if(o.isInstancedMesh&&!o.count){o.count=1;o.elo=true}});szin.r.szor(V.set(0,-9,0),1);R.compile(sc,cam);if(ujSzin){const m=new T.WebGLRenderTarget(64,36);R.setRenderTarget(m);R.render(sc,cam);R.setRenderTarget(null);m.dispose()}sc.traverse(o=>{if(o.elo){o.count=0;o.elo=false}});ures();v=null;
    const jat={sc,cam,get v(){return v},get fazis(){return fazis},get mod(){return mod},nezet,
      frissit(dt){const m=performance.now(),ido=(m-utIdo)/1000;utIdo=m;const val=ido>.4?dt:ido;t+=val;
        if(v&&fazis==='megy'){v.frissit(val);esemenyek();if(v.vege){fazis='kifut';for(const p of v.k)p.vx=p.vy=0;const s=v.sorrend();if(csapat())api.bemond(`A ${CSNEV[v.nyertesCsapat()].toLowerCase()} nyertek!`,2600);else if(J(s[0].id))api.poen('GYŐZELEM',nev(s[0].id),'',2600);for(const p of s.filter(p=>p.el).slice(0,4))szin.r.szor(V.set(p.x,3,-p.y),60,{szin:KONF,lap:1,fel:12,ero:8,elet:3});api.varj(2800,()=>elo).then(o=>o&&eredmeny())}}
        else if(v&&fazis==='rajt')for(const p of v.k)if(!p.robot&&Math.hypot(p.mx,p.my)>.12)p.a=Math.atan2(p.my,p.mx);
        rajzol(val)},
      uz(j,d){if(d.a==='csapat'&&fazis==='tipp'&&csapat()){atrak(j);lap();api.nezet(j);return}
        const p=v?.j(j.k);if(d.a!=='h'||!p||p.gep)return;const x=+d.x,y=+d.y;if(Number.isFinite(x)&&Number.isFinite(y)){const h=Math.max(1,Math.hypot(x,y));p.mx=x/h;p.my=y/h}p.tart=!!d.g;if(d.dob&&fazis==='megy')v.dobna(p)},
      csatlakozott(j){if(fazis==='tipp'){lap();return}if(!v||fazis==='osszes')return;
        // aki kilépett, és ugyanazzal a névvel jön vissza, a régi figuráját kapja meg
        const r=v.k.find(p=>p.kilepett===j.nev);if(r){const a=adat.get(r.id);tabl.torol(r.id);adat.delete(r.id);const G=figs.get(r.id);figs.delete(r.id);r.id=j.k;if(G)figs.set(j.k,G);adat.set(j.k,{...a,id:j.k});Object.assign(r,{robot:false,gep:false,kilepett:null,mx:0,my:0});return}
        if(v.k.length>=16)return;const cs=csapat()?csapata(j):null;felvesz(j.k,j,{cs});v.vendeg(j.k,cs)},
      visszatert(j){const p=v?.j(j.k);if(p){p.gep=false;p.mx=p.my=0;p.tart=false}if(fazis==='tipp')lap()},
      megszakadt(j){const p=v?.j(j.k);if(p){p.mx=p.my=0;p.tart=false}if(fazis==='tipp')lap()},
      kilepett(j){const p=v?.j(j.k);if(p){p.gep=p.robot=true;p.kilepett=j.nev;p.tart=false}if(fazis==='tipp')lap()},
      // a „Másik játékmód” után a telefonról is lehessen módot váltani
      vezeto:()=>fazis!=='tipp'?null:[{f:'Indulhat!',t:()=>kezd()},{f:csapat()?'Inkább mindenki mindenki ellen':'Inkább két csapatban',t(){mod=csapat()?'egyeni':'csapat';ir('hogolyomod',mod);lap();api.mindenNezet()}}],
      tovabb(){if(fazis==='tipp')kezd()},
      vege(){elo=false;ures();tabl.vege();document.body.classList.remove('hogolyo')}};
    if(opc.azonnal)Promise.resolve().then(()=>elo&&kezd());else{lap();api.H.zene('kivanunk');api.ismerteto('hogolyo')}
    return jat}};
