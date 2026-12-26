// Toronyépítő: mindenki a saját ajándéktornyát rakja egy hintázó kötélről. Egy gomb: „Ejtsd!”. A ledőlt torony kiesik, a legmagasabb nyer.
import {Jatszma,LOG,H} from './torony-logika.js';import {Szin,ALAP} from './torony-szin.js';import {KONF} from '../vilag.js';
export const MAX=6;const PONT=[10,7,5,3,2,2],GEPNEV=['Döme','Manci','Bubu'],GEPFAJ=['jegesmedve','egér','koala','rénszarvas','tigris','nyuszi','medve','bagoly','pingvin'],GEPSZIN=['#8fe3ff','#ff9ed8','#c98a4b'],SZAMNEV=['','egy','két','három','négy','öt','hat'];
const stilus=document.createElement('link');stilus.rel='stylesheet';stilus.href=new URL('../../torony.css',import.meta.url);document.head.append(stilus);
// Beállítások a toronyepito.txt fájlból; ha hiányzik vagy elírták, az alapérték marad
export const BE={ido:90,varakozas:8,keses:40};
export function beolvas(s){const r={};for(const x of String(s).split(/\r?\n/)){const m=x.match(/^\s*([^#:]+?)\s*:\s*(\d+(?:[.,]\d+)?)/);if(!m)continue;const n=parseFloat(m[2].replace(',','.')),k=m[1].toLocaleLowerCase('hu'),be=(q,a,b)=>r[q]=Math.max(a,Math.min(b,n));if(k==='köridő')be('ido',30,300);if(k==='várakozás')be('varakozas',4,20);if(k==='tévé késése')be('keses',0,200)}return r}
const allitas=fetch(new URL('../../toronyepito.txt',import.meta.url),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(s=>Object.assign(BE,beolvas(s))).catch(()=>{});
let szin;
export default{azon:'torony',nev:'Toronyépítő',leiras:'Ejtsd a hintázó ajándékot pont a tornyod tetejére! A legmagasabb torony nyer.',min:1,letszam:n=>{const db=Math.ceil(n/MAX);return n<3?'Gépi ellenfelekkel kiegészítve':db===1?`Egyszerre mind a ${n} játékos`:`${n} játékos, ${db} kör, a végén döntő`},
  elokeszit:()=>szin??=new Szin(),
  indit(api,opc={}){const ujSzin=!szin;szin??=new Szin();const{sc,cam}=szin,{el,R,T}=api,J=k=>api.jatekos(k),V=new T.Vector3();
    let korok=opc.dontosok?[opc.dontosok.map(J).filter(Boolean)]:api.beoszt(api.bent(),MAX),ki=0,v=null,fazis='tipp',elo=true,ossz=[],tippek=new Map(),kik=new Set(),vagya=0,varas=0,utIdo=performance.now(),jatIdo=utIdo,hudT=0,utPoen=-9,gyozo=null,hajra=false,tizes=false,tapsT=new Map(),utHang=0;const adat=new Map(),tabl=new Map();
    document.body.classList.add('torony');
    const most=()=>korok[ki]||[],jatszik=j=>!!v?.j(j.k),nev=id=>adat.get(id)?.nev||J(id)?.nev||'Valaki',ir=(e,s)=>{if(e.textContent!==s)e.textContent=s};
    const hKoz=el('div',{className:'tpill tkoz'}),hJobb=el('div',{className:'tpill tjobb'}),vonSz=el('span'),vonal=el('div',{className:'tvonal'},vonSz),also=el('div'),lebeg=el('div'),hud=el('div',{className:'thud',hidden:true},vonal,lebeg,also,el('div',{className:'tpill tbal',textContent:'Toronyépítő'}),hKoz,hJobb);
    // --- egy kör tornyai: a játékosok, és ha hárman sincsenek, gépi ellenfelek
    function epit(){adat.clear();gyozo=null;hajra=tizes=false;hudT=0;const l=api.keveres(most()).map(j=>{adat.set(j.k,{id:j.k,nev:j.nev,faj:j.faj,szin:j.szin});return{id:j.k}}),fogl=new Set(api.lista().map(j=>j.faj)),fajok=GEPFAJ.filter(f=>!fogl.has(f));
      for(let i=0;l.length<3;i++){const id='#'+i;l.push({id,robot:true,ugyes:.08+.03*i});adat.set(id,{id,nev:GEPNEV[i],faj:fajok[i]||'jegesmedve',szin:GEPSZIN[i]})}
      v=new Jatszma(l,{ido:BE.ido,varakozas:BE.varakozas,mag:opc.mag??Math.random()*1e6|0});for(const p of v.k)if(!p.robot&&!J(p.id)?.el)v.atad(p,true);const sorr=v.k.map(p=>adat.get(p.id));szin.epit(sorr);
      tabl.clear();also.replaceChildren();lebeg.replaceChildren();for(const p of v.k){const a=adat.get(p.id),nv=el('b',{textContent:a.nev}),d=el('small'),e=el('div',{className:'ttabla',stilus:`--sz:${a.szin}`},api.arc(J(p.id)||null,a.faj,a.szin),el('div',{},nv,d)),dolt=el('div',{className:'tfelirat tdolt',textContent:'LEDŐLT!'}),tok=el('div',{className:'tfelirat ttok'}),ido=el('div',{className:'tido',hidden:true});also.append(e);lebeg.append(dolt,tok,ido);tabl.set(p.id,{e,d,dolt,tok,ido,x:-1})}}
    // --- telefonok
    const maradt=p=>p.log&&!p.es&&v.t>=p.log.kesz?Math.max(50,(p.log.hat-v.t)*1e3):0;
    const nezet=j=>{const p=v?.j(j.k);
      if(p&&['rajt','megy'].includes(fazis))return p.el?{v:'torony',azon:'t',db:p.db,sor:fazis==='rajt'?'Mindjárt kezdődik!':'',maradt:fazis==='megy'?maradt(p):0}:{v:'torony',azon:'t',kiut:1,db:p.db,sor:'Ledőlt a tornyod!',szoveg:'Nyomd, és konfettit szórsz a tévén!'};
      if(p&&fazis==='tipp')return kik.has(j.k)?{v:'var',cim:'Rendben!',szoveg:'Várjuk a többieket. Nézd a tévét!'}:{v:'var',cim:'Te jössz!',szoveg:'Egy ajándék hintázik a tornyod fölött. Nyomd meg az „Ejtsd!” gombot, amikor pont fölötte van! A legmagasabb torony nyer.',gombok:[{a:'kesz',f:'Kész vagyok!'}]};
      if(fazis==='tipp')return{v:'lista',a:'tipp',azon:'t'+ki,cim:'Kié lesz a legmagasabb torony?',szoveg:'Ha eltalálod, 3 pontot kapsz.',elemek:v.k.filter(p=>!p.robot&&J(p.id)).map(p=>api.elem(J(p.id))),valasztott:tippek.get(j.k)};
      if(['rajt','megy'].includes(fazis))return{v:'torony',azon:'t',kiut:1,sor:tippek.has(j.k)?`Neki drukkolsz: ${nev(tippek.get(j.k))}`:'Most a többiek építenek',szoveg:'Nyomd, és konfettit szórsz a tévén!'};
      const h=korok.findIndex(f=>f.includes(j));return{v:'var',cim:fazis==='osszes'?'Vége!':h>ki?'Hamarosan te jössz!':'Szép volt!',szoveg:'Nézd az eredményt a tévén!'}};
    let magas=false,egy=false,lap=null;
    const arcok=()=>v.k.map(k=>{const a=adat.get(k.id);return el('div',{className:'arc',stilus:`--sz:${a.szin}`},api.arc(J(k.id)||null,a.faj,a.szin),el('div',{textContent:a.nev}),k.robot?el('small',{textContent:'gép'}):null)});
    async function indul(){fazis='tipp';tippek=new Map();kik=new Set();epit();const nz=()=>api.bent().filter(j=>!jatszik(j)),jk=()=>api.bent().filter(jatszik),p=el('p',{className:'tcel',textContent:'Ejtsd az ajándékot, amikor pont a tornyod fölött van! A legmagasabb torony nyer.'}),all=el('p');hud.hidden=true;
      api.ui.replaceChildren(hud,lap=el('div',{className:'futamok'+(v.k.length>5?' sok':'')},el('h2',{textContent:opc.dontosok?'Döntő!':korok.length>1?`${ki+1}. kör, összesen ${korok.length}`:'Toronyépítő'}),el('div',{className:'arcok'},...arcok()),p,all,el('div',{className:'gombok'},el('button',{className:'fo',textContent:'Kezdjük!',onclick(){vagya=1}}))));
      api.mindenNezet();api.H.zene('kivanunk');magas=egy=false;if(ki)api.narr('kovetkezo-kor',{fontos:true});else opc.dontosok?api.felvezet('donto',nz().length?'tippeljetek':'torony-rajt'):api.ismerteto('torony',nz().length?'tippeljetek':'torony-rajt');
      // A cél addig marad kint, amíg mindenki meg nem nyomta a „Kész vagyok!” gombot (az első után 20 mp-ig várunk a többiekre), vagy a tévén el nem indítják
      varas=0;vagya=0;let elso=0;while(elo&&!vagya){if(!(await api.varj(200,()=>elo)))return;varas+=200;const n=nz(),q=jk(),k=q.filter(j=>kik.has(j.k)).length;if(k&&!elso)elso=varas;ir(all,q.length?`Kész: ${k} / ${q.length}`:'');vagya||=k>0&&(k===q.length||varas-elso>=2e4)&&(!n.length||varas>=14e3||n.every(j=>tippek.has(j.k)))}if(!elo)return;await allitas;v.ido=BE.ido;v.varakozas=BE.varakozas;
      fazis='rajt';api.ui.replaceChildren(hud);hud.hidden=false;api.mindenNezet();api.H.zeneAll();if(!(await api.varj(500,()=>elo)))return;await api.szamol(()=>elo);if(!elo)return;fazis='megy';jatIdo=performance.now();api.H.zene('csengo')}
    const kesz=p=>p.log&&api.uzen(J(p.id),{kesz:Math.round((p.log.hat-v.t)*1e3)}),hang=(n,koz=60)=>{const m=performance.now();if(m-utHang<koz)return;utHang=m;api.H.hang(n)};
    // --- lebegő feliratok: a torony fölött jelennek meg, és maguktól eltűnnek
    function felirat(e,x,y,dol,ms){e.getAnimations().forEach(a=>a.cancel());const tr=(s,f,r)=>`translate(${(x*innerWidth).toFixed(0)}px,${(y*innerHeight-f).toFixed(0)}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`;e.animate([{transform:tr(.3,0,dol*2),opacity:0},{transform:tr(1.18,0,dol),opacity:1,offset:.12},{transform:tr(1,0,dol),opacity:1,offset:.22},{transform:tr(1,8,dol),opacity:1,offset:.8},{transform:tr(1,30,dol),opacity:0}],{duration:ms,easing:'ease-out'})}
    function esemenyek(){for(const e of v.esem.splice(0)){const p=v.j(e.id),j=!p.robot&&J(e.id),o=szin.t_(e.id),tb=tabl.get(e.id);
      if(e.t==='ejt'){if(e.mag&&j)api.uzen(j,{esik:1})}
      if(e.t==='siess'&&j)api.uzen(j,{rez:[60,60,60]});
      if(e.t==='le'){api.H.hang('doboz');if(e.tok){szin.tokeletes(e.id,e.sor);hang('ajandek',30);tb.tok.textContent=e.sor>1?`TÖKÉLETES! ×${e.sor}`:'TÖKÉLETES!';const[x,y]=szin.kep(o.x,ALAP+e.db*H-H*.5,1.5);felirat(tb.tok,x,Math.max(.12,y),-4,1100);api.beszolas('torony-tokeletes',{esely:.3})}else{if(j&&e.s>.55)api.beszolas('torony-billeg',{esely:.4});szin.r.szor(V.set(o.x+(p.dob.at(-1)?.x||0),ALAP+(e.db-1)*H,1.1),4,{ero:3,fel:1.5,m:.16,elet:.5,szorodas:.9})}
        if(j&&!magas&&e.db>=10){magas=true;api.narr('torony-magas')}
        api.uzen(j,{db:e.db,sor:e.tok?(e.sor>1?`Tökéletes! ×${e.sor}`:'Tökéletes!'):e.s>.55?'Vigyázz, nagyon billeg!':Math.abs(e.d)<.4?'Szép!':'Kicsit ferde lett',...(e.tok?{tok:1,rez:[25,40,25]}:{rez:20})})}
      if(e.t==='kesz'&&j)kesz(p);
      if(e.t==='dol'){api.visszajatszas?.({varas:1500});szin.ledol(p,v,p.dol);szin.k.tart=1.1;api.H.hang('ledol');const nevvel=!v.vege&&J(e.id)&&api.nevhang('kiesik',nev(e.id));if(!nevvel)api.narr('torony-ledol',{alap:'ledolt'});if(!egy&&!v.vege&&v.k.length>1&&v.allok().length===1){egy=true;api.narr('torony-egy',{varva:true})}const[x]=szin.kep(o.x,0),y=szin.kep(0,Math.max(szin.also+5,Math.min(ALAP+e.db*H*.75,szin.felso-6)))[1];felirat(tb.dolt,x,y,-8,2600);if(j){api.uzen(j,{rez:[200,80,200]});setTimeout(()=>elo&&v?.j(j.k)&&api.nezet(j),350)}if(v.t-utPoen>3&&!p.robot&&!api.H.beszel()){utPoen=v.t;api.poen('TORONY',nev(e.id),'',1800)}}}}
    function eredmeny(){const s=v.sorrend();s.forEach((p,i)=>{const j=!p.robot&&J(p.id);p.p=0;if(j){p.p=PONT[Math.min(i,5)]+Math.min(5,p.tok);ossz.push({k:p.id,el:p.el,db:p.db,hely:i+1});api.pontot(j,p.p)}});const gy=s[0],gj=!gy.robot&&J(gy.id),tal=[...tippek].filter(([,x])=>x===gy.id).map(([k])=>J(k)).filter(Boolean);tal.forEach(j=>api.pontot(j,3));const van=ki+1<korok.length;fazis=van?'eredm':'osszes';hud.hidden=true;api.H.zeneAll();api.H.hang('cel');api.H.hang('taps');if(gy.robot)api.vegszo('gep','gep-nyert');else api.nevhang('nyer',nev(gy.id))||api.vegszo('gyozelem','gyoztes');if(tippek.size&&!tal.length)api.narr('tipp-senki',{varva:true,felirat:'nev'});api.H.zene('diszitsd');
      const dont=[...ossz].sort((a,b)=>a.hely-b.hely||b.db-a.db).map(o=>o.k),g=van?[{f:'Következő kör',t(){ki++;indul()}},{f:'Vissza a menübe',t:api.menu}]:[...(korok.length>1&&!opc.dontosok?[{f:'Jöhet a döntő!',t:()=>api.ujra({dontosok:dont.filter(k=>J(k)).slice(0,MAX)})}]:[]),{f:'Új játék',t:()=>api.ujra()},{f:'Vissza a menübe',t:api.menu}];
      const leg=[...s].filter(p=>!p.robot).sort((a,b)=>b.legjobb-a.legjobb)[0];api.eredmeny({cim:gy.robot?'Most a gép nyert!':`${nev(gy.id)} tornya nyert!`,sorok:s.map((p,i)=>{const a=adat.get(p.id),j=!p.robot&&J(p.id);return{nev:a.nev,j:j||undefined,faj:a.faj,szin:a.szin,hely:i+1,pont:p.p,ertek:`${p.db} doboz${p.el?'':', ledőlt'}`}}),gombok:g,megj:tal.length?`Jól tippelt (+3 pont): ${tal.map(j=>j.nev).join(', ')}`:leg?.legjobb>2?`A legtöbb tökéletes ejtés egymás után: ${nev(leg.id)}, ${leg.legjobb}`:''});api.mindenNezet()}
    // --- a tévé feliratai; csak akkor nyúl a laphoz, ha tényleg változott valami
    function kiirasok(dt){if(hud.hidden||!v)return;const w=innerWidth,h=innerHeight;let mx=0;for(const p of v.k){if(p.el)mx=Math.max(mx,p.db);const b=tabl.get(p.id),o=szin.t_(p.id),x=szin.kep(o.x,0)[0]*w;if(Math.abs(x-b.x)>.5){b.x=x;b.e.style.left=x.toFixed(1)+'px'}
        const m=p.el&&p.log&&!p.es&&!p.gep&&fazis==='megy'?p.log.hat-v.t:9,l=m<=3;if(b.ido.hidden===l)b.ido.hidden=!l;if(l){ir(b.ido,String(Math.max(1,Math.ceil(m))));const[ix,iy]=szin.kep(o.x+v.hintaX(p,v.t)+2,o.teto+LOG+H*.5);b.ido.style.transform=`translate(${(ix*w).toFixed(1)}px,${(iy*h).toFixed(1)}px)`}}
      const vy=(szin.kep(0,ALAP+mx*H)[1]*h).toFixed(1);if(vonal.y!==vy){vonal.y=vy;vonal.style.transform=`translateY(${vy}px)`}
      hudT-=dt;if(hudT>0)return;hudT=.12;const all=v.allok().length,ho=Math.max(0,Math.ceil(v.ido-v.t));vonal.hidden=mx<3;ir(vonSz,`Legmagasabb: ${mx}`);ir(hKoz,all>1?`Még ${all} torony áll`:all?'Már csak egy torony áll!':'Mind ledőlt!');ir(hJobb,ho<=15?`Hajrá! Még ${ho} mp`:`Egyre gyorsabban leng!  ${Math.floor(ho/60)}:${String(ho%60).padStart(2,'0')}`);hJobb.classList.toggle('baj',ho<=15);
      if(ho<=15&&!hajra&&fazis==='megy'){hajra=true;api.H.zene('csengo',1.25);api.narr('torony-hajra')}
      if(ho===10&&!tizes&&fazis==='megy'){tizes=true;api.narr('tiz',{alap:'tiz-mp',fontos:true})}
      for(const p of v.k){const b=tabl.get(p.id);ir(b.d,p.el?`${p.db} doboz`:`ledőlt! (${p.db})`);const c='ttabla'+(p.el?'':' dolt')+(!p.robot&&!J(p.id)?.el?' ki':'');if(b.e.className!==c)b.e.className=c}}
    // Az első kocka előtt minden betöltődik a videókártyára, hogy menet közben ne akadjon meg a kép
    if(ujSzin){R.compile(sc,cam);const m=new T.WebGLRenderTarget(64,36);R.setRenderTarget(m);R.render(sc,cam);R.setRenderTarget(null);m.dispose()}
    const jat={sc,cam,get v(){return v},get fazis(){return fazis},get futamok(){return korok},nezet,
      frissit(dt){const m=performance.now(),ido=(m-utIdo)/1e3;utIdo=m;const val=ido>.4?dt:ido;
        if(v&&fazis==='megy'){v.frissit(val);jatIdo=m;esemenyek();if(v.vege){fazis='kifut';const s=v.sorrend()[0];gyozo=s.id;szin.t_(s.id).orom=9;if(!s.robot)api.poen('GYŐZELEM',nev(s.id),'',2600);else api.bemond('Vége a körnek!',2200);api.narr('vege',{alap:'vege',fontos:true});const o=szin.t_(s.id);szin.r.szor(V.set(o.x,Math.min(szin.felso-3,(o.teto||3)+1),2),80,{szin:KONF,lap:1,fel:11,ero:8,elet:3});api.varj(3000,()=>elo).then(o=>o&&eredmeny())}}
        szin.rajzol(val,v,gyozo);kiirasok(val)},
      uz(j,d){if(d.a==='kesz'&&fazis==='tipp'&&jatszik(j)&&!kik.has(j.k)){kik.add(j.k);api.H.hang('szavazat');api.nezet(j);return}
        if(d.a==='ora'&&Number.isFinite(+d.p)){api.uzen(j,{ora:+d.p,tv:performance.now()});return}
        if(d.a==='tipp'&&fazis==='tipp'&&d.z==='t'+ki&&!jatszik(j)&&v.k.some(p=>p.id===d.v&&!p.robot)){tippek.set(j.k,d.v);api.H.hang('szavazat');return}
        const p=v?.j(j.k);if(d.a==='taps'&&fazis==='megy'&&!p?.el){const m=performance.now();if(m-(tapsT.get(j.k)||0)<1200)return;tapsT.set(j.k,m);szin.konfetti(p?p.id:tippek.get(j.k)||v.k[(m|0)%v.k.length].id);return}
        // Az ejtés a gombnyomás pillanatára számít: a wifi útját és a tévé képének késését visszaszámoljuk (legfeljebb 0,3 mp-et)
        if(d.a==='ejt'&&fazis==='megy'&&p?.el&&!p.gep){const most=performance.now(),mk=+d.m,kes=Number.isFinite(mk)&&d.m!=null&&Math.abs(most-mk)<2000?Math.max(0,most-mk):30;const jo=v.ejt(p,v.t-Math.max(0,kes+BE.keses-(most-jatIdo))/1e3);if(!jo&&!p.es&&p.log&&v.t>=p.log.kesz-.05)kesz(p)}},
      csatlakozott(j){
        // aki még a rajt előtt lép be, az rögtön kap tornyot, ha van hely
        if(fazis==='tipp'&&!opc.dontosok&&!jatszik(j)&&most().length<MAX){korok[ki]=[...most(),j];tippek.delete(j.k);epit();lap?.classList.toggle('sok',v.k.length>5);lap?.querySelector('.arcok')?.replaceChildren(...arcok());api.mindenNezet();return}
        const r=v?.k.find(p=>p.kilepett===j.nev);
        if(r&&fazis!=='osszes'&&fazis!=='eredm'){const o=szin.t_(r.id),a=adat.get(r.id),b=tabl.get(r.id);for(const[q,x]of [[adat,{...a,id:j.k}],[tabl,b]]){q.delete(r.id);q.set(j.k,x)}o.id=j.k;for(const[k,x]of tippek)if(x===r.id)tippek.set(k,j.k);r.id=j.k;r.robot=false;r.kilepett=null;v.atad(r,false);korok[ki]=[...most(),j];return}
        const c=korok.slice(ki+1).filter(f=>f.length<MAX).sort((a,b)=>a.length-b.length)[0];if(c&&!opc.dontosok)c.push(j)},
      visszatert(j){const p=v?.j(j.k);if(p){v.atad(p,false)}},
      megszakadt(j){const p=v?.j(j.k);if(p)v.atad(p,true)},
      kilepett(j){korok=korok.map((f,i)=>i>ki?f.filter(x=>x!==j):f.filter(x=>x!==j||i<ki)).filter((f,i)=>i<=ki||f.length);const p=v?.j(j.k);if(p){v.atad(p,true);p.robot=true;p.kilepett=j.nev}tippek.delete(j.k)},
      tovabb(){vagya=1},vege(){elo=false;szin.epit([]);document.body.classList.remove('torony')}};
    indul();return jat}};
