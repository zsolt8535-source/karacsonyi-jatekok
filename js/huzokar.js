// A húzós irányítás számolása képernyő nélkül: ahová az ujj leér, az a középpont, onnan számít a húzás.
// Mérések képpontban; egy telefonon kb. 64 képpont = 1 cm.
const kozt=(a,b,c)=>Math.max(a,Math.min(b,c));
// Autó: jobbra-balra. Az eredmény −1 (teljesen balra) és 1 (teljesen jobbra) között.
export class Kormany{
  constructor({teljes=84,holt=5,szel=.2}={}){Object.assign(this,{teljes,holt,szel,lent:false,x0:0,x:0,e:0,t0:0,max:0,huzos:false,allo:0})}
  // x az ujj helye, a..b a sáv két széle, t az idő ezredmásodpercben
  le(x,a,b,t){this.lent=true;this.x0=this.x=x;this.t0=t;this.max=0;const u=(x-a)/(b-a);this.e=u<this.szel?-1:u>1-this.szel?1:0}
  mozd(x){if(!this.lent)return;this.x=x;const d=x-this.x0,m=this.teljes*1.12;this.max=Math.max(this.max,Math.abs(d));
    // ha az ujj túlhúz, a középpont utánamegy: visszafelé húzva azonnal visszafordul
    if(Math.abs(d)>m)this.x0=x-Math.sign(d)*m;if(this.max>14){this.e=0;this.huzos=true;this.allo=0}}
  fel(){if(this.lent&&this.max<=14&&this.e)this.huzos=++this.allo<2&&this.huzos;this.lent=false;this.e=0}
  // Aki csak a sáv szélét nyomja: rövid várakozás után egyre jobban kanyarodik. Aki húzni szokott, annál ez nem szól bele.
  var(){return this.lent&&this.e!==0&&!this.huzos}
  ertek(t){if(!this.lent)return 0;const d=this.x-this.x0,q=kozt(0,1,(Math.abs(d)-this.holt)/(this.teljes-this.holt)),h=Math.sign(d)*q**1.35;
    if(this.var()){const i=t-this.t0;if(i>60)return this.e*(.35+.4*kozt(0,1,(i-60)/500))}return h}
}
// Kígyó: a húzás iránya számít (radián, a tévén fölfelé pozitív), vagy null, ha még nem mozdult eleget.
export class Irany{
  constructor({kar=46,holt=12}={}){Object.assign(this,{kar,holt,lent:false})}
  le(x,y){Object.assign(this,{lent:true,x0:x,y0:y,x,y})}
  mozd(x,y){this.x=x;this.y=y;const dx=x-this.x0,dy=y-this.y0,d=Math.hypot(dx,dy);if(d>this.kar){this.x0=x-dx/d*this.kar;this.y0=y-dy/d*this.kar}}
  fel(){this.lent=false}
  ertek(){const dx=this.x-this.x0,dy=this.y-this.y0;return!this.lent||Math.hypot(dx,dy)<this.holt?null:Math.atan2(-dy,dx)}
}
