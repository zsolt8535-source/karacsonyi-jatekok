// „Ki a Morcos?”: a titkos szavak, témánként. A lebukott Morcos hat szó közül tippel, a hamisak ugyanabból a témából jönnek,
// ezért egy témában legalább hat szó legyen. Új szó: csak írd be a megfelelő sorba.
export const TEMAK={
  etel:['Megrepedt bejgli','Halászlé','Forralt bor','Odaégett pulyka','Töltött káposzta','Mézeskalács ház','Nagymama kocsonyája','Mákos guba','Üres szaloncukorpapír','Halszálka','Konyakmeggy','Krumplisaláta'],
  alak:['Becsípett Mikulás','Kimerült futár','Alvó nagypapa','Vegetáriánus rokon','Kíváncsi szomszéd','Kántáló gyerekek','Krampusz','Hóember','Anyós','Háromkirályok','Plázamikulás','Váratlan vendég'],
  ajandek:['Zokni ajándékba','Rénszarvasos pulóver','Továbbadott ajándék','Fúrógép','Elem nélküli játék','Ajándékutalvány','Illatgyertya','Papucs','Nyakkendő','Robotporszívó','Konditerembérlet','Társasjáték'],
  disz:['Kidőlt karácsonyfa','Összegabalyodott égősor','Műfenyő','Csúcsdísz','Tűlevél a szőnyegben','Törött gömb','Csillagszóró','Ragasztószalag','Adventi koszorú','Hógömb','Fagyöngy','Villogó erkély'],
  esemeny:['Dugó szenteste előtt','Utolsó pillanatos vásárlás','Családi veszekedés','Közös fotó','Céges karácsony','Ebéd utáni szunyókálás','Éjféli mise','Újévi fogadalom','Áramszünet','Hógolyócsata','Korcsolyázás','Karácsonyi diéta'],
  mikulas:['Mikulás szakálla','Virgács','Szánparkolás','Rénszarvastrágya','Manósztrájk','Levél a Mikulásnak','Kémény','Csizma az ablakban','Északi-sark','Puttony','Lyukas zokni','Piros orr']
};
export const SZAVAK=Object.entries(TEMAK).flatMap(([tema,l])=>l.map(szo=>({szo,tema})));
