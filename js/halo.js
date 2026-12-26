// Hálózat két úton, azonos felülettel: helyi szerver (WebSocket) vagy interneten PeerJS.
const ELOTAG='csaladi-kupa-v1-';
export async function helyiE(){if(new URLSearchParams(location.search).has('peer'))return null;
  // egy akadozó kérés miatt ne váltson át a telefon az internetes útra: hálózati hibánál újrapróbálja
  for(let i=0;i<4;i++){try{const r=await fetch('/api/helyi',{cache:'no-store'});if(!r.ok)return null;const j=await r.json();return j.helyi?j:null}catch(e){if(e instanceof SyntaxError)return null;await new Promise(k=>setTimeout(k,700))}}return null}
const betolt=async src=>{for(let i=0;;i++){try{return await new Promise((j,n)=>{const s=document.createElement('script');s.src=src;s.onload=j;s.onerror=()=>{s.remove();n(Error('nem töltött be: '+src))};document.head.append(s)})}catch(e){if(i>=3)throw e;await new Promise(k=>setTimeout(k,900))}}};
const ujKod=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');

export async function gazdaHalo(kez,{peer=false,oldal='telefon.html',kulcs='kod'}={}){
  const info=peer?null:await helyiE();
  if(info){
    let ws;const h={mod:'helyi',cim:info.cimek.length?`http://${info.cimek[0]}:${info.port}/t`:null,cimek:info.cimek.map(a=>`http://${a}:${info.port}/t`),kuld:(id,d)=>{if(ws?.readyState===1)ws.send(JSON.stringify({id,d}))}};
    let leall=false;
    const nyit=()=>{ws=new WebSocket(`ws://${location.host}/ws/gazda`);
      ws.onopen=()=>kez.allapot(true);
      ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='be')kez.be(m.id);else if(m.t==='ki')kez.ki(m.id);else if(m.t==='uz')kez.uz(m.id,m.d);else if(m.t==='levaltva'){leall=true;kez.allapot(false,'Ezt a játékot egy másik ablakban nyitották meg.')}};
      ws.onclose=()=>{kez.mindKi();if(!leall){kez.allapot(false,'Nem érem el a helyi szervert. Fut még a játék ablaka?');setTimeout(nyit,1000)}}};
    nyit();return h;
  }
  await betolt('vendor/peerjs.min.js');
  let kod=sessionStorage.getItem(kulcs);if(!kod){kod=ujKod();sessionStorage.setItem(kulcs,kod)}
  const csat=new Map();let n=0;
  const h={mod:'internet',kod,cim:new URL(oldal,location.href.split(/[?#]/)[0]).href+(location.search.includes('peer')?'?peer':'')+'#'+kod,cimek:[],kuld:(id,d)=>{const c=csat.get(id);if(c?.open)c.send(d)}};
  const nyit=()=>{const p=new Peer(ELOTAG+kod);
    p.on('open',()=>kez.allapot(true));
    p.on('connection',c=>{const id='p'+(++n);let el=Date.now(),z=false;const ki=()=>{if(!z){z=true;clearInterval(iv);csat.delete(id);kez.ki(id)}};
      const iv=setInterval(()=>{if(Date.now()-el>6000){c.close();ki()}},1500);
      c.on('open',()=>{if(csat.size>=60){c.close();return}csat.set(id,c);kez.be(id)});c.on('data',d=>{el=Date.now();if(!d||typeof d!=='object')return;if(d.t==='ping')c.send({t:'pong'});else kez.uz(id,d)});c.on('close',ki);c.on('error',ki)});
    p.on('disconnected',()=>{if(!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch{}},1500)});
    p.on('error',e=>{if(e.type==='unavailable-id'){kez.allapot(false,'Újracsatlakozás…');p.destroy();setTimeout(nyit,3000)}else if(['network','server-error','socket-error','socket-closed'].includes(e.type))kez.allapot(false,'Nem érem el az internetes közvetítőt. Ellenőrizd az internetet, és töltsd újra az oldalt.')})};
  nyit();return h;
}

export async function telefonHalo(kez,{peer=false}={}){
  const helyi=peer?null:await helyiE();let kuldo=()=>{},teli=()=>false,utolso=Date.now(),el=null,proba=0,idozito=0;
  // Kormányzás: mindig csak a legfrissebb állás megy ki. Ha az előző még nem ment el, vagy túl sűrű lenne, az új felülírja a várakozót.
  let varo=null,vz=0,vu=0,sorsz=0;const tol=()=>{clearTimeout(vz);if(!varo)return;const m=performance.now(),v=vu+varo.ms-m;if(v>0||teli()){vz=setTimeout(tol,Math.max(4,v));return}vu=m;const d=varo.d;varo=null;kuldo({...d,ks:++sorsz})};
  const megszakadt=()=>{if(!el)return;const x=el;el=null;try{x.zar()}catch{}kuldo=()=>{};varo=null;kez.allapot(false);clearTimeout(idozito);idozito=setTimeout(nyit,Math.min(3000,300+300*proba++))};
  const jott=d=>{utolso=Date.now();proba=0;if(d.t!=='pong')kez.uz(d)};
  let nyit;
  if(helyi)nyit=()=>{const ws=new WebSocket(`ws://${location.host}/ws/telefon`),en={zar:()=>{ws.onclose=null;ws.close()}};el=en;utolso=Date.now();
    ws.onopen=()=>{if(el!==en)return;utolso=Date.now();kuldo=d=>{if(ws.readyState===1)ws.send(JSON.stringify(d))};teli=()=>ws.bufferedAmount>0;sorsz=0;kez.allapot(true)};
    ws.onmessage=e=>jott(JSON.parse(e.data));ws.onclose=()=>{if(el===en)megszakadt()}};
  else{await betolt('vendor/peerjs.min.js');const kod=(location.hash.slice(1)||'').toUpperCase();
    if(!kod){kez.hiba('Ehhez a tévén látható QR-kódot kell beolvasni.');return{kuld(){}}}
    nyit=()=>{const p=new Peer(),en={zar:()=>p.destroy()};let cs=null;el=en;utolso=Date.now()+6000;
      p.on('open',()=>{const c=cs=p.connect(ELOTAG+kod,{reliable:true,serialization:'json'});c.on('open',()=>{if(el!==en)return;utolso=Date.now();kuldo=d=>c.open&&c.send(d);teli=()=>c.dataChannel?.bufferedAmount>0;sorsz=0;kez.allapot(true)});c.on('data',jott);c.on('close',()=>{if(el===en)megszakadt()})});
      // a közvetítő szerver kiesése nem baj, amíg a tévével közvetlenül él a kapcsolat; a valódi szakadást a ping veszi észre
      p.on('error',()=>{if(el===en&&!cs?.open)megszakadt()})}}
  nyit();
  setInterval(()=>{if(!el)return;kuldo({t:'ping'});if(Date.now()-utolso>5500)megszakadt()},1500);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return;kuldo({t:'ping'});const m=Date.now();setTimeout(()=>{if(el&&utolso<m)megszakadt()},1200)});
  return{helyi:!!helyi,kuld:d=>kuldo(d),friss:(d,ms=0)=>{varo={d,ms};tol()}};
}
