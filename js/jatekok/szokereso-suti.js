// Hatszögletű mézeskalács, cukormázzal megrajzolt betűvel. Egy betűt egyszer rajzol meg, utána a kész képet adja vissza.
// A betűk saját vonalrajzok (nem betűtípus), így a tévén és minden telefonon ugyanolyanok.
const V={A:'M20 88L50 12L80 88M31 62H69',B:'M28 12V88H50C82 88 82 48 50 48H28M50 48C76 48 76 12 50 12H28',C:'M78 28C66 6 22 4 22 50C22 96 66 94 78 72',D:'M27 12V88H44C90 88 90 12 44 12H27',E:'M73 12H29V88H73M29 50H65',F:'M73 12H30V88M30 50H64',G:'M77 27C64 6 21 4 21 50C21 98 78 98 78 56H54',H:'M25 12V88M75 12V88M25 50H75',I:'M50 12V88',J:'M65 12V64C65 96 28 94 28 68',K:'M29 12V88M74 12L30 54M46 41L76 88',L:'M31 12V88H73',M:'M17 88V12L50 62L83 12V88',N:'M24 88V12L76 88V12',O:'M50 12C8 12 8 88 50 88C92 88 92 12 50 12Z',P:'M30 88V12H50C83 12 83 56 50 56H30',Q:'M50 12C8 12 8 88 50 88C92 88 92 12 50 12ZM58 66L80 92',R:'M29 88V12H50C81 12 81 52 50 52H29M50 52L76 88',S:'M74 26C62 6 28 8 28 30C28 54 75 44 75 68C75 94 34 94 24 74',T:'M20 12H80M50 12V88',U:'M24 12V58C24 98 76 98 76 58V12',V:'M20 12L50 88L80 12',W:'M12 12L31 88L50 30L69 88L88 12',X:'M23 12L77 88M77 12L23 88',Y:'M20 12L50 50L80 12M50 50V88',Z:'M25 12H75L25 88H75'};
const EKEZET={'Á':['A',1],'É':['E',1],'Í':['I',1],'Ó':['O',1],'Ú':['U',1],'Ö':['O',2],'Ü':['U',2],'Ő':['O',3],'Ű':['U',3]},JEL={1:'M44 17L60 1',2:'M35 9L35.4 9M65 9L65.4 9',3:'M34 17L44 4M57 17L67 4'};
export const ARANY=.81;// két szomszédos lapka középpontja ennyi képméretre van egymástól
const hatszog=(g,x,y,r,k)=>{g.beginPath();for(let i=0;i<6;i++){const a=i/6*2*Math.PI-Math.PI/2,b=a+Math.PI/3,ax=x+Math.cos(a)*r,ay=y+Math.sin(a)*r,bx=x+Math.cos(b)*r,by=y+Math.sin(b)*r;i||g.moveTo(ax+(bx-ax)/2,ay+(by-ay)/2);const c=b+Math.PI/3,cx=x+Math.cos(c)*r,cy=y+Math.sin(c)*r;g.arcTo(bx,by,(bx+cx)/2,(by+cy)/2,k)}g.closePath()};
const veletlen=m=>()=>{m=(m*1664525+1013904223)%4294967296;return m/4294967296};
function rajzol(betu,C){const c=document.createElement('canvas');c.width=c.height=C;const g=c.getContext('2d'),v=veletlen((betu.codePointAt(0)||7)*977+13),x=C/2,y=C*.472,r=C*.455,k=C*.085;g.lineJoin=g.lineCap='round';
  // árnyék és a sütemény vastagsága
  g.save();g.shadowColor='rgba(20,10,30,.55)';g.shadowBlur=C*.03;g.shadowOffsetY=C*.018;hatszog(g,x,y+C*.032,r,k);g.fillStyle='#6d3a16';g.fill();g.restore();hatszog(g,x,y+C*.02,r,k);g.fillStyle='#85491d';g.fill();
  // a megsült tészta: középen világosabb, a széle felé barnább
  hatszog(g,x,y,r,k);const t=g.createRadialGradient(x-C*.06,y-C*.1,C*.05,x,y,r*1.02);t.addColorStop(0,'#d99a55');t.addColorStop(.55,'#c98241');t.addColorStop(.84,'#b26a2e');t.addColorStop(1,'#8f4f1f');g.fillStyle=t;g.fill();g.save();g.clip();
  // egyenetlen felszín: foltok, pórusok, fűszerszemcsék
  for(let i=0;i<26;i++){const a=v()*6.3,d=Math.sqrt(v())*r,s=C*(.03+v()*.07);g.globalAlpha=.05+v()*.07;g.fillStyle=v()<.5?'#f0bd7a':'#7a3f14';g.beginPath();g.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,s,s*.7,a,0,7);g.fill()}
  for(let i=0;i<150;i++){const a=v()*6.3,d=Math.sqrt(v())*r,s=C*(.0022+v()*.0055),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;g.globalAlpha=.3+v()*.3;g.fillStyle='#5e2f0e';g.beginPath();g.arc(px,py,s,0,7);g.fill();g.globalAlpha=.28;g.fillStyle='#ffdca3';g.beginPath();g.arc(px+s*.5,py+s*.9,s*.8,0,7);g.fill()}
  g.globalAlpha=1;hatszog(g,x,y+C*.012,r-C*.006,k);g.strokeStyle='rgba(255,221,165,.55)';g.lineWidth=C*.012;g.stroke();hatszog(g,x,y-C*.012,r+C*.004,k);g.strokeStyle='rgba(70,30,5,.4)';g.lineWidth=C*.03;g.stroke();g.restore();
  // cukorgyöngyök a szélén
  const gy=[];for(let i=0;i<6;i++){const a=i/6*2*Math.PI-Math.PI/2,b=a+Math.PI/3,q=r*.86;for(let j=0;j<7;j++){const u=j/7;gy.push([x+(Math.cos(a)*(1-u)+Math.cos(b)*u)*q,y+(Math.sin(a)*(1-u)+Math.sin(b)*u)*q,j?1:1.22])}}
  for(const[px,py,n]of gy){const s=C*.0175*n*(.93+v()*.14);g.fillStyle='rgba(60,25,5,.45)';g.beginPath();g.arc(px+C*.003,py+C*.009,s*1.05,0,7);g.fill();g.fillStyle='#d9d3de';g.beginPath();g.arc(px,py,s,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(px-s*.12,py-s*.2,s*.78,0,7);g.fill()}
  if(betu.trim()){const B=betu.toLocaleUpperCase('hu'),[a,e]=EKEZET[B]||[B,0],m=C*.0056,p=new Path2D(),alap=new Path2D(V[a]||V.O);
    p.addPath(alap,e?new DOMMatrix([m*.98,0,0,m*.77,x-50*m*.98,y+C*.012+(88-50)*m-88*m*.77]):new DOMMatrix([m,0,0,m,x-50*m,y-50*m]));if(e)p.addPath(new Path2D(JEL[e]),new DOMMatrix([m*.98,0,0,m,x-50*m*.98,y-C*.005-50*m]));
    // cukormáz: árnyék a tésztán, kicsit szürkés perem, fehér test, fényes gerinc
    const w=C*(e===2?.079:.077),huz=(dx,dy,sz,sty,bl=0)=>{g.save();g.translate(dx*C,dy*C);if(bl){g.shadowColor=sty;g.shadowBlur=bl*C}g.lineWidth=sz;g.strokeStyle=sty;g.stroke(p);g.restore()};
    huz(.006,.017,w*1.04,'rgba(58,24,4,.55)',.014);huz(0,.004,w,'#c9c3d3');huz(-.001,-.001,w*.9,'#f4f1f6');huz(-.002,-.0035,w*.68,'#ffffff');huz(.004,.0085,w*.16,'rgba(160,150,180,.28)');huz(-.007,-.0115,w*.15,'rgba(255,255,255,.95)')}
  return c}
const kesz=new Map();
// Új vászonelem a kért betűvel; betu=' ' az üres (még meg nem írt) lapka. px: a kép oldala képpontban.
// A kész képeket a telefon háttérben eldobhatja (üres lapkák): visszatéréskor mindet újrarajzoljuk.
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kesz.clear()});
// A lecserélt vásznak memóriáját azonnal visszaadjuk: az iPhone Safari kerete szűk, és ha betelik, nem rajzol többet.
export const elenged=e=>{for(const c of e.querySelectorAll('canvas'))c.width=c.height=0};
export function suti(betu,px){try{const C=Math.max(48,Math.min(420,Math.ceil(px/16)*16)),k=betu+C;if(!kesz.has(k)){if(kesz.size>160)kesz.clear();kesz.set(k,rajzol(betu,C))}const m=kesz.get(k),c=document.createElement('canvas');c.width=c.height=C;c.getContext('2d').drawImage(m,0,0);c.className='suti';return c}
  catch{// ha nincs rajzfelület, a betű akkor is látsszon
    const c=document.createElement('b');c.className='suti';c.textContent=betu.toLocaleUpperCase('hu');c.style.cssText=`display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#c98241;color:#fff;font-weight:900;font-size:${Math.max(16,Math.round(px*.22))}px;clip-path:polygon(50% 0,92% 22%,92% 77%,50% 100%,8% 77%,8% 22%)`;return c}}
// Méhsejtrács: sorok=[5,4] vagy [3,3,3] (egyforma soroknál minden második fél lapkával beljebb); a lapkák bal felső sarka és az egész mérete képméretben
export function racs(sorok){const h=ARANY*.866,w=Math.max(...sorok),l=[],pl=sorok.length>1&&sorok.every(d=>d===w);sorok.forEach((db,s)=>{for(let i=0;i<db;i++)l.push({x:((pl?s%2*.5:(w-db)/2)+i)*ARANY,y:s*h})});return{l,w:(w-1+(pl?.5:0))*ARANY+1,h:(sorok.length-1)*h+1}}
