// Automatikus minőségszabályzó. Ha a gép lassul (például melegszik), először a felbontás, aztán az árnyék, végül a
// részecskék csökkennek; a játék sebességéhez soha nem nyúl. Ha tartósan bőven belefér, két menet között visszalép.
// px: legfeljebb ennyi képpontot rajzolunk (a tévé felbontásától függetlenül), arny: az árnyéktérkép mérete (0 = nincs), resz: részecskék, ho: hóesés aránya
export const SZINTEK=[{px:1920*1080,arny:2048,resz:1,ho:1},{px:1600*900,arny:2048,resz:1,ho:1},{px:1280*720,arny:1024,resz:.7,ho:.7},{px:1280*720,arny:0,resz:.35,ho:.4},{px:960*540,arny:0,resz:.25,ho:.25}];
export const KONNYU=3;
// A videokártya munkaidejét méri, minden harmadik képnél. Ahol a böngésző ezt nem engedi, a képkockák ideje dönt.
export class GpuOra{constructor(gl){this.gl=gl;this.e=gl.getExtension('EXT_disjoint_timer_query_webgl2');this.sor=[];this.n=0;this.ms=0;this.megy=false;this.figyelo=null}
  kezd(){if(!this.e||this.n++%3||this.sor.length>5)return;const q=this.gl.createQuery();this.gl.beginQuery(this.e.TIME_ELAPSED_EXT,q);this.sor.push(q);this.megy=true}
  vege(){const g=this.gl;if(!this.e)return;if(this.megy){g.endQuery(this.e.TIME_ELAPSED_EXT);this.megy=false}while(this.sor.length&&g.getQueryParameter(this.sor[0],g.QUERY_RESULT_AVAILABLE)){const q=this.sor.shift(),x=g.getQueryParameter(q,g.QUERY_RESULT)/1e6,hibas=g.getParameter(this.e.GPU_DISJOINT_EXT);g.deleteQuery(q);if(!hibas&&x<200){this.ms+=(x-this.ms)*.15;this.figyelo?.(x)}}}}
export class Minoseg{
  constructor(beallit){this.beallit=beallit;this.szint=0;this.alap=0;this.P=1000/60;this.kell=true;this.kihagy=60;this.turelem=1;this.jo=0;this.le=[];this.kulso=false;this.nulla()}
  nulla(){this.n=this.rossz=this.ido=this.cpu=0}
  // A képernyő saját üteme: 60 Hz-nél 16,7 ms; ennél gyorsabb kijelzőn is a 60 a cél
  utem(ms){this.P=Math.max(1000/60,ms);this.kulso=false;this.le=[];this.nulla();this.kihagy=30}
  konnyu(b){this.alap=b?KONNYU:0;this.szint=this.alap;this.kell=true;this.jo=0;this.le=[];this.nulla()}
  valt(sz){this.szint=sz;this.kell=true;this.jo=0;this.kihagy=20;this.nulla()}
  alkalmaz(){if(this.kell){this.kell=false;this.beallit(SZINTEK[this.szint])}}
  // Minden kép után: mennyi idő telt el az előző kép óta, mennyit számolt a gép, mennyit rajzolt a videokártya, és van-e most nyugalom
  frissit(eltelt,cpu,gpu,nyugi){if(eltelt>400){this.nulla();this.kihagy=10;return}if(this.kihagy>0){this.kihagy--;return}
    this.n++;this.ido+=eltelt;this.cpu+=cpu;if(eltelt>this.P*1.45)this.rossz++;if(this.n<60)return;
    const atl=this.ido/this.n,c=this.cpu/this.n,n=this.n,lassu=this.rossz>=3,telt=gpu>this.P*.75||c>this.P*.75;this.nulla();
    if(lassu||telt){this.jo=0;if(this.kulso)return;
      // Két lépés után sem gyorsabb, pedig a gép ráér: nem a rajzolás a szűk keresztmetszet (pl. energiatakarékos mód vagy 30 Hz-es tévé)
      const e=this.le.at(-2);if(e&&atl>e.atl*.92&&gpu<this.P*.5&&c<this.P*.5){this.kulso=true;this.P=Math.max(this.P,atl);this.le=[];this.valt(this.alap);return}
      if(this.szint<SZINTEK.length-1){if(this.emelt)this.turelem=Math.min(8,this.turelem*2);this.emelt=false;this.le.push({atl});this.valt(this.szint+1)}return}
    this.jo+=n;if(this.jo>300)this.le=[];if(this.jo>3600)this.emelt=false;
    if(nyugi&&this.szint>this.alap&&this.jo>60*20*this.turelem&&gpu*SZINTEK[this.szint-1].px/SZINTEK[this.szint].px<this.P*.55){this.valt(this.szint-1);this.emelt=true}}
}
// A képernyő valódi üteme üresjáratban (rajzolás nélkül) mérve, ezredmásodpercben
export const kepUtem=(db=24)=>new Promise(k=>{const l=[];let u=0;const f=t=>{if(u)l.push(t-u);u=t;if(l.length<db)requestAnimationFrame(f);else k(l.sort((a,b)=>a-b)[db>>1])};requestAnimationFrame(f);setTimeout(()=>k(1000/60),2500)});
