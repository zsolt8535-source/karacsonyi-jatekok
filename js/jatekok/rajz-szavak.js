// „Rajzold le!”: a szólista beolvasása, a tipp ellenőrzése és a betűsegítség. Böngésző nélkül is futtatható (teszt/rajz-szabaly.mjs).
export const egyszeru=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// Az összehasonlítás alapja: ékezet, szóköz, kötőjel nélkül; az „ly” és a „j”, illetve a kettőzött betű nem számít hibának.
export const mag=s=>egyszeru(s).replace(/ /g,'').replace(/ly/g,'j').replace(/(.)\1+/g,'$1');

export function beolvas(t,alap={ido:80,szavak:[]}){const r={ido:alap.ido,szavak:[...alap.szavak]},van=new Set(r.szavak.map(s=>s.kulcs));let resz='SZAVAK';
  for(const nyers of String(t).normalize('NFC').replace(/^\uFEFF/,'').split(/\r?\n/)){const s=nyers.trim();if(!s||s[0]==='#')continue;const f=s.match(/^\[(.+)\]$/);if(f){resz=f[1].trim().toLocaleUpperCase('hu');continue}
    const i=s.indexOf('='),bal=(i<0?s:s.slice(0,i)).trim(),jobb=i<0?'':s.slice(i+1);
    if(resz==='BEÁLLÍTÁS'){const n=parseInt(jobb,10);if(egyszeru(bal)==='ido'&&n)r.ido=Math.max(20,Math.min(300,n));continue}
    const kulcs=mag(bal);if(!kulcs||bal.length>24||van.has(kulcs))continue;van.add(kulcs);r.szavak.push({szo:bal,kulcs,resz,alakok:[...new Set([kulcs,...jobb.split(',').map(mag).filter(Boolean)])]})}
  return r}
// A csalad.txt [RAJZOLD LE] része: saját, családi szavak, amelyek nem kerülnek a feltölthető mappába.
export const csaladiResz=t=>{let be=false;return String(t).split(/\r?\n/).filter(s=>{const f=s.trim().match(/^\[(.+)\]$/);if(f){be=mag(f[1])==='rajzoldle';return false}return be}).join('\n')};

// Elírások száma: kihagyott, fölös, eltévesztett vagy két felcserélt betű
export function tavolsag(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
  return d[a.length][b.length]}
const RAG=/^(k|ak|ek|ok|t|at|et|ot)$/,turo=n=>n>=9?2:n>=5?1:0;
function egyik(m,c){if(m===c)return'jo';const n=c.length;if(n>=3&&m.startsWith(c)&&RAG.test(m.slice(n)))return'jo';const d=tavolsag(m,c);if(d<=turo(n))return'jo';
  // négybetűs szónál a másik betű már másik szó lehet (kapu–kupa), a kimaradt, fölös vagy felcserélt betű még elírás
  if(n===4&&d===1&&(m.length!==n||[...m].sort().join('')===[...c].sort().join('')))return'jo';
  if((n>=6&&d<=turo(n)+1)||(n===4&&d===1)||(m.length>=4&&c.includes(m))||(n>=3&&m.includes(c)))return'kozel';return'nem'}
// 'jo' | 'kozel' | 'nem'. A „kozel” tipp szövegét a tévé nem írja ki, mert elárulná a szót.
export function ertekel(tipp,szo,mind){const sz=egyszeru(tipp).split(' ').filter(Boolean);if(sz.length>1&&/^(a|az|egy)$/.test(sz[0]))sz.shift();const m=mag(sz.join(' '));if(!m)return'nem';if(szo.alakok.includes(m))return'jo';
  let r='nem';const jobb=x=>{if(x==='jo'||(x==='kozel'&&r==='nem'))r=x};
  if(!mind?.has(m))for(const c of szo.alakok)jobb(egyik(m,c));else if(szo.alakok.some(c=>(m.length>=4&&c.includes(m))||(c.length>=3&&m.includes(c))))r='kozel';
  if(r!=='jo'&&sz.length>1)for(let i=0;i<sz.length;i++)for(let j=i+1;j<=sz.length;j++){if(szo.alakok.includes(mag(sz.slice(i,j).join(' '))))jobb(sz.length-(j-i)<=2?'jo':'kozel')}
  return r}
export const mindenSzo=szavak=>new Set(szavak.map(s=>s.kulcs));

const BETU=/[\p{L}\p{N}]/u;
export const betuHelyek=szo=>[...szo].map((b,i)=>BETU.test(b)?i:-1).filter(i=>i>=0);
export const maszk=(szo,felfedve)=>[...szo].map((b,i)=>!BETU.test(b)||felfedve.has(i)?b:'_').join('');
// Hány betűt mutasson legfeljebb, és mikor (az idő hányad részénél)
export const segitsegek=szo=>{const n=betuHelyek(szo).length,db=n<3?0:n<4?1:n<6?2:n<9?3:4;return Array.from({length:db},(_,k)=>db===1?.55:.4+.42*k/db)};

// Szóválaszték: lehetőleg más-más részből, és csak olyan, ami még nem volt. Ha elfogytak, elölről kezdi.
export function ajanl(szavak,volt,nemrég=[],db=3,vel=Math.random){const kever=l=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=vel()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  let uj=kever(szavak.filter(s=>!volt.has(s.kulcs))),elol=[];if(uj.length<2){elol=uj;volt.clear();for(const s of elol)volt.delete(s.kulcs);uj=kever(szavak.filter(s=>!elol.includes(s)))}
  const friss=uj.filter(s=>!nemrég.includes(s.kulcs));if(friss.length>=db)uj=friss;
  const ki=[...elol];for(const s of uj){if(ki.length>=db)break;if(!ki.some(x=>x.resz===s.resz))ki.push(s)}for(const s of uj){if(ki.length>=db)break;if(!ki.includes(s))ki.push(s)}return ki}
