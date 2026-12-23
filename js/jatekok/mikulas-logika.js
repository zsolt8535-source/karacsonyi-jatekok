// „Ne ébreszd fel a Mikulást!”: a játék szabályai, rajz és hang nélkül (node alól is próbálható).
// Mindenki a saját ösvényén jár oda-vissza a kosara (u=0) és az ajándékkupac (u=1) között. Nyomva lopakodik, elengedve megdermed.
export const SZ={ido:150,max:5,oda:4.6,lassul:.27,pakol:.6,
  // három szakasz: meddig alszik nyugodtan, meddig tartanak az ébredés jelei, meddig néz körül, és mekkora eséllyel vaklárma
  szakasz:[{ig:0,alszik:[5.5,9],jel:[1.7,2.1],nez:[2,2.6],vak:.25},{ig:50,alszik:[4,7.5],jel:[1.15,1.7],nez:[1.8,3],vak:.32},{ig:100,alszik:[2.6,5.6],jel:[.75,1.35],nez:[1.5,3.2],vak:.36}],
  turelem:.32,/* ennyi idő jár megállni a szeme kinyílása után */megall:.05,tehetetlen:.06/* csomagonként ennyivel később áll meg */,hatas:{zokni:2.8,csomag:3,tusszentes:2.3}};
export const HATASOK=['zokni','tusszentes','csomag'];
export class Este{
  constructor(ids,{ido=SZ.ido,rnd=Math.random,gyakorlo=false}={}){this.rnd=rnd;this.ido=ido;this.gyakorlo=gyakorlo;this.t=0;this.k=[];this.esem=[];this.vege=false;this.ebredes=0;this.zsak=[];this.utVak=false;this.m={a:'alszik',t:0,ig:this.vel(5,7)};for(const id of ids)this.jon(id)}
  vel(a,b){return a+this.rnd()*(b-a)}
  j(id){return this.k.find(p=>p.id===id)}
  jon(id){if(!this.j(id))this.k.push({id,u:0,ir:1,n:0,raktar:0,nyom:false,megy:false,all:0,pak:0,hat:null,ved:-1,seb:0,lebukott:0,sor:0,utLe:0});return this.j(id)}
  elmegy(id){this.k=this.k.filter(p=>p.id!==id)}
  get szak(){const x=this.t*SZ.ido/this.ido;return SZ.szakasz.findLast(s=>x>=s.ig)}
  nyom(id,b){const p=this.j(id);if(!p||p.nyom===b)return;p.nyom=b;if(!b){p.all=p.megy?SZ.megall+SZ.tehetetlen*p.n:0;if(p.u>=1&&p.n)p.ir=-1}}
  // a sebesség: üresen a leggyorsabb, minden csomag lassít
  // (csendes segítség: akit zsinórban rajtakapnak, kicsit fürgébb lesz, amíg egyszer haza nem ér)
  static seb(n){return 1/(SZ.oda*(1+SZ.lassul*n))}
  lep(dt){if(this.vege)return;this.t+=dt;if(!this.gyakorlo){this.mikulas(dt);if(this.t>=this.ido){this.vege=true;for(const p of this.k)p.megy=false;this.esem.push({t:'ejfel'});return}}
    for(const p of this.k)this.jatekos(p,dt)}
  mikulas(dt){const m=this.m,z=this.szak;m.t+=dt;if(m.a==='nez'){if(m.t>SZ.turelem)this.lebuktat();if(m.t>=m.ig){const l=this.k.filter(p=>p.ved===this.ebredes);this.m={a:'alszik',t:0,ig:this.vel(...z.alszik)};this.esem.push({t:'visszaalszik',lebukott:l.map(p=>p.id)})}return}
    if(m.t<m.ig)return;
    if(m.a==='alszik'){if(this.ido-this.t<3.2)return;/* az utolsó pillanatokban már nem kezd új ébredést */
      this.m={a:'jel',t:0,ig:this.vel(...z.jel),vak:!this.utVak&&this.ebredes>0&&this.rnd()<z.vak};this.utVak=this.m.vak;this.esem.push({t:'jel'});return}
    if(m.vak){this.m={a:'alszik',t:0,ig:this.vel(...z.alszik)*.8};this.esem.push({t:'vaklarma'})}
    else{this.ebredes++;if(!this.zsak.length){this.zsak=[...HATASOK];for(let i=2;i>0;i--){const k=this.rnd()*(i+1)|0;[this.zsak[i],this.zsak[k]]=[this.zsak[k],this.zsak[i]]}if(this.zsak.at(-1)===this.utHat)this.zsak.reverse()}
      this.m={a:'nez',t:0,ig:this.vel(...z.nez),hatas:null};this.esem.push({t:'ebred'})}}
  lebuktat(){const m=this.m;for(const p of this.k){if(!p.megy||p.hat||p.ved===this.ebredes)continue;m.hatas??=this.utHat=this.zsak.pop();const n=p.n,u=p.u;p.n=0;p.ir=1;p.pak=0;p.megy=false;p.ved=this.ebredes;p.lebukott++;p.sor++;p.hat={f:m.hatas,t:0,ig:SZ.hatas[m.hatas],u0:u};this.esem.push({t:'lebukott',id:p.id,n,u,f:m.hatas});m.ig=Math.max(m.ig,m.t+1.7)}}
  jatekos(p,dt){const h=p.hat;if(h){h.t+=dt;p.megy=false;p.seb=0;if(h.f==='tusszentes'){const s=Math.min(1,Math.max(0,(h.t-.62)/.9));p.u=h.u0*(1-s*(2-s))}if(h.t>=h.ig){p.hat=null;this.esem.push({t:'magahoz',id:p.id})}return}
    if(p.all>0)p.all-=dt;const megy=p.nyom||p.all>0;p.megy=megy;p.seb=0;if(!megy)return;
    if(p.ir>0){if(p.u<1){p.seb=Este.seb(p.n)*(1+Math.min(.8,.25*p.sor));p.u=Math.min(1,p.u+p.seb*dt);p.pak=0;return}
      if(!p.nyom)return;p.pak+=dt;if(p.pak>=SZ.pakol){p.pak=0;p.n++;this.esem.push({t:'felvett',id:p.id,n:p.n});if(p.n>=SZ.max)p.ir=-1}}
    else{p.seb=Este.seb(p.n)*(1+Math.min(.8,.25*p.sor));p.u=Math.max(0,p.u-p.seb*dt);if(!p.u){const n=p.n;p.raktar+=n;p.sor=0;p.n=0;p.ir=1;p.utLe=this.t;if(n)this.esem.push({t:'leadott',id:p.id,n,ossz:p.raktar})}}}
  // holtverseny: azonos darabszám azonos hely; ami éjfélkor a kézben maradt, félútról nem számít
  sorrend(){const s=[...this.k].sort((a,b)=>b.raktar-a.raktar);s.forEach((p,i)=>p.hely=i&&s[i-1].raktar===p.raktar?s[i-1].hely:i+1);return s}
}
