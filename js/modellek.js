// A nyitókép letöltött díszletmodelljei (KayKit Holiday Bits, CC0) a ../modellek mappából. Minden modell ugyanazt az egy színtáblát használja,
// ezért a kép csak egyszer töltődik be, és minden idom két közös anyagot kap (festett, izzó): így tetszőlegesen összeolvaszthatók.
// A betöltő (vendor/GLTFLoader.js) csak itt, kérésre töltődik be: ha bármi hiányzik, a hívó hibát kap, és marad a kódból rakott kép.
import * as T from '../vendor/three.module.js';
const HELY=new URL('../modellek/',import.meta.url).href,N=new T.Matrix3(),V=new T.Vector3();
// l=[{g,M}]: az idomok a helyükre tolva és forgatva egyetlen idommá olvadnak (hely, irány, színtábla-pont)
export function olvaszt(l){let n=0,ni=0;for(const{g}of l){n+=g.attributes.position.count;ni+=(g.index||g.attributes.position).count}
  const P=new Float32Array(n*3),Q=new Float32Array(n*3),U=new Float32Array(n*2),I=new(n>65535?Uint32Array:Uint16Array)(ni);let k=0,ki=0;
  for(const{g,M}of l){const p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,ix=g.index,b0=k,db=(ix||p).count;N.getNormalMatrix(M);for(let i=0;i<db;i++)I[ki++]=b0+(ix?ix.getX(i):i);
    for(let j=0;j<p.count;j++,k++){V.fromBufferAttribute(p,j).applyMatrix4(M).toArray(P,k*3);V.fromBufferAttribute(q,j).applyMatrix3(N).normalize().toArray(Q,k*3);U[k*2]=u.getX(j);U[k*2+1]=u.getY(j)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingBox();return g}
// nevek: a modellfájlok neve kiterjesztés nélkül. Vissza: geo[név]={h: a festett idom, g: az izzó része vagy null}, ma és izzo: a két közös anyag
export async function modellek(nevek){const{GLTFLoader}=await import('../vendor/GLTFLoader.js'),L=new GLTFLoader(),kep=new T.TextureLoader().loadAsync(HELY+'holiday_bits_texture.png');
  // a leírót magunk kérjük le (a kiszolgáló nem ismeri a .gltf típust, de a szövegként olvasásnak ez mindegy), és kivesszük belőle a képet, hogy ne töltődjön be modellenként újra
  const egy=async n=>{const r=await fetch(HELY+n+'.gltf');if(!r.ok)throw new Error(n+'.gltf: '+r.status);const j=await r.json();
    for(const a of j.materials||[]){delete a.pbrMetallicRoughness?.baseColorTexture;delete a.emissiveTexture;delete a.extensions}for(const k of['textures','images','samplers','extensionsUsed','extensionsRequired'])delete j[k];
    const s=(await L.parseAsync(JSON.stringify(j),HELY)).scene,o={h:[],g:[]};s.updateMatrixWorld(true);s.traverse(c=>{if(c.isMesh)o[c.material.name==='holiday_glow'?'g':'h'].push({g:c.geometry,M:c.matrixWorld})});
    if(!o.h.length)throw new Error(n+': üres modell');return[n,{h:olvaszt(o.h),g:o.g.length?olvaszt(o.g):null}]};
  const[t,...l]=await Promise.all([kep,...nevek.map(egy)]);t.flipY=false;t.colorSpace=T.SRGBColorSpace;
  return{geo:Object.fromEntries(l),ma:new T.MeshStandardMaterial({map:t,roughness:.6}),izzo:new T.MeshBasicMaterial({map:t,toneMapped:false})}}
