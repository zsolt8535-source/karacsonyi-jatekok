// A Manócsúzli bemondott mondatai. A felvétel helye: manocsuzli-hang/<csoport>-<sorszám>.mp3 (a sorszám 1-től).
// Ha itt változik valami, futtasd: node teszt/manocsuzli-hangok.mjs (abból lesz a felvételi lista). Új mondatot csak a csoport végére írj, hogy a sorszámok ne csússzanak el.
export const SZOVEG={
kezdes:['Üdv a Manócsúzliban! Két vár, két csapat, és rengeteg önként jelentkező manó.','Ez itt a Manócsúzli! A manók sisakot kértek, de csak bojtos sapkát kaptak.'],
szabaly:['Építsetek várat, aztán húzzátok hátra a csúzlit, és engedjétek el! Aki előbb elveszi a másik Jégkirály három szívét, azé a forduló.'],
hely1:['Első helyszín: a befagyott tó! Aki leesik, puhára esik. Vagy nem.'],
hely2:['Második helyszín: a nagyi padlása! Középen a rugós matrac, rajta ugrálni most kivételesen szabad.'],
hely3:['Harmadik helyszín: a Mikulás műhelye! A játékhalom fölött kell átlőni. A főnök nem tud róla.'],
epit:['Építkezés! Koppints a vár üres részeire, és dugd el jól a robbanó ajándékokat!','Építsétek fel a várat! Építési engedély nem kell, a statikus szabadságon van.','Újabb vár! Ez biztos állni fog. Az előzőről is ezt mondtuk.'],
siessep:['Mindjárt kezdődik a lövöldözés! Ami üresen marad, azt a manók fejezik be.'],
tuz:['Kész a két vár! Nagyon szépek. Rontsuk el őket!','Állnak a várak. Élvezzétek ki, már nem sokáig!'],
siess:['Lőni is kellene! A manónak már zsibbad a lába.','Húzd hátra, és engedd el! A manó becsukta a szemét.'],
gep:['Most a gép céloz. Nagyon számol valamit.','A gép következik. Hideg fejjel, meleg processzorral.','Figyelem, a gép is játszani szeretne!'],
melle:['Ez a manó most világot lát.','Mellé! De a repülés művészi volt.','Szép ív, rossz irányítószám.','Nem talált. A manó azt mondja, direkt volt.'],
talal:['Találat! Ezt a szomszédban is hallották.','Bumm! Ez a fal már csak emlék.','Telibe! A manó integet.'],
nagy:['Összedőlt! Ki fogja ezt összesöpörni?','Atyaég, ez aztán a tatarozás!','Omlik, dől, porlik! Gyönyörű!','Ennyi maradt a várból? Kár érte. Vagyis nem.'],
lanc:['Láncreakció! Ezért nem szabad az ajándékot rázogatni.','Bumm, bumm! Valaki kibontotta az összes ajándékot egyszerre.','Ez nem csomagolás volt, hanem tűzijáték!'],
kiraly:['A Jégkirály lepottyant! Egy szívvel kevesebb.','Megborult a korona! Egy szív oda.','A király fenékre ült. Felség, hogy ízlik?'],
utolso:['A Jégkirálynak már csak egy szíve van!','Egyetlen szív maradt. Most reszket a jégszakáll!'],
dol:['Ledőlt a Jégkirály! Megvan a forduló!','Vége! A Jégkirályból limonádéba való jégkocka lett!','Kész, ennyi volt! A királynak ma már csak forró tea kell.'],
lassu:['Ezt nézzük meg lassítva is!','Lassítsuk le, mert ez művészet!'],
orias:['Mostantól óriásmanók jönnek! Ezek kétszer ennyi bejglit ettek.'],
egyegy:['Egy-egy! Az utolsó forduló dönt. A manók imádkoznak.'],
fordulo:['Cserélődik a helyszín, a manók viszik a csúzlit.'],
ido:['Lejárt a forduló! Az nyer, akinek a királya jobban bírta.'],
gyoztes:['Megvan a várromboló bajnok! A manók vállon viszik, ha elbírják.','Győzelem! Rombolni is lehet szépen.'],
gepnyert:['A gép nyert. Most udvariasan úgy tesz, mintha szerencséje lett volna.','Nyert a gép! Visszavágó? Húzzátok ki közben a konnektorból!']};
export const LISTA=Object.entries(SZOVEG).flatMap(([cs,l])=>l.map((szoveg,i)=>({fajl:`${cs}-${i+1}`,szoveg})));
