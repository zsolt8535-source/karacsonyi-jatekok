// Súgó a nyilvános változathoz: hogyan kell játszani, hogyan kerül a tévére, mit csinál a telefon vagy a tablet.
const TARTALOM=`<div class="lap">
<header><h2 id="sugo-cim">Segítség</h2><button type="button" class="zar">Bezárás</button></header>
<div class="hasabok">
<section><h3>Így játsszatok</h3><ol>
<li>Nyisd meg ezt az oldalt egy laptopon vagy számítógépen (Chrome vagy Edge a legjobb). Ez a játéktér.</li>
<li>Kattints a <b>Kezdjük!</b> gombra.</li>
<li>Mindenki beolvassa a képernyőn látható <b>QR-kódot</b> a telefonja vagy tabletje kamerájával. Semmit nem kell letölteni.</li>
<li>A telefonján vagy tabletjén megkeresi a keresztnevét, állatfigurát választ, és megnyomja a <b>Beszállok!</b> gombot.</li>
<li>Válasszatok játékot a számítógépen, vagy az elsőként belépő telefonján vagy tabletjén. <b>A nagy képernyőt nézitek, a telefonnal vagy tablettel irányítotok.</b></li>
<li>Az este végére ott a <b>Díjkiosztó</b>: mindenki kap egy kedves címet, aztán jön a dobogó.</li>
</ol><p>A teendőt minden játék elmondja az elején. Legfeljebb 15 játékos.</p></section>
<section><h3>Hogyan kerül a tévére?</h3>
<p><b>Kábellel (ez a legjobb, nem késik a kép):</b> HDMI-kábel a számítógépből a tévébe. Sok laptophoz és Machez USB-C – HDMI átalakító kell. A tévé távirányítóján a <b>Source / Forrás</b> gombbal válaszd ki azt a HDMI-bemenetet.</p>
<p><b>Kábel nélkül (működhet, de késhet a kép):</b></p><ul>
<li><b>Windows:</b> Windows billentyű + K, és válaszd ki a tévét (a tévének ismernie kell a vezeték nélküli kijelzőt, Miracast).</li>
<li><b>Mac:</b> Vezérlőközpont → Képernyőtükrözés (Apple TV vagy AirPlayt ismerő tévé).</li>
<li><b>Chromecast, Google TV:</b> a Chrome jobb felső ⋮ menüjében az átküldés (Cast). A tévé és a számítógép ugyanazon a wifin legyen.</li></ul>
<p>Ha a tévén nem a játék látszik: Windowson Windows billentyű + P, és a kép kettőzése; Macen a Kijelzők beállításnál a tükrözés. Ha nincs hang, a számítógép hangbeállításánál válaszd a tévét. A végén <b>F</b>: teljes képernyő.</p>
<p>Tévé nélkül is megy: elég a számítógép képernyője.</p></section>
<section><h3>Ha valami nem megy</h3><ul>
<li><b>A telefon vagy tablet nem csatlakozik:</b> legyen internet, és a telefonok, tabletek ugyanazon a wifin, mint a számítógép. Vendég- vagy munkahelyi wifi tilthatja; ilyenkor segíthet egy telefon internetmegosztása.</li>
<li><b>Elaludt a telefon vagy tablet:</b> ébreszd fel, magától visszacsatlakozik.</li>
<li><b>Akadozik a kép:</b> a menüben kapcsold be a könnyű grafikát (<b>K</b>).</li>
<li><b>Megszakadt a játék:</b> töltsd újra az oldalt, és olvassátok be újra a QR-kódot.</li></ul>
<h3>Gombok a számítógépen</h3>
<p><b>Esc</b> menü · <b>Szóköz</b> szünet · <b>F</b> teljes képernyő · <b>N</b> minden hang · <b>B</b> bemondó · <b>K</b> könnyű grafika</p></section>
</div></div>`;

const sugo=Object.assign(document.createElement('div'),{id:'sugo',hidden:true,innerHTML:TARTALOM});
sugo.setAttribute('role','dialog');sugo.setAttribute('aria-modal','true');sugo.setAttribute('aria-labelledby','sugo-cim');
document.body.append(sugo);
let honnan=null;
const nyit=g=>{honnan=g;sugo.hidden=false;sugo.scrollTop=0;sugo.querySelector('.zar').focus()};
const zar=()=>{sugo.hidden=true;honnan?.blur()};
sugo.querySelector('.zar').onclick=zar;
sugo.addEventListener('click',e=>{if(e.target===sugo)zar()});
// amíg a súgó nyitva van, a játék billentyűi nem hallják a lenyomást
addEventListener('keydown',e=>{if(sugo.hidden)return;e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();zar()}},true);

const gomb=(id,felirat,hova)=>{const b=Object.assign(document.createElement('button'),{id,type:'button',textContent:felirat});b.onclick=()=>nyit(b);
  // a gombon nyomott Enter a súgót nyissa, ne a játékot indítsa
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')e.stopPropagation()};hova(b);return b};
const indul=document.getElementById('indul');
if(indul)gomb('b-sugo-nyit','Hogyan kell játszani? Hogyan kerül a tévére?',b=>indul.after(b));
gomb('b-sugo','Súgó',b=>document.getElementById('eszkoz')?.prepend(b));
