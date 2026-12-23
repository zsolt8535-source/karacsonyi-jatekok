// A Szókereső betűkilencesei: kilenc KÜLÖNBÖZŐ, gyakori betű (legalább 3 az a, e, i, o, á, é közül, legalább 4 a t, l, k, n, r, s, m közül,
// ritkább legfeljebb egy), egy szóban bármelyik többször is használható. A hétköznapi szavak száma szerint válogatva
// (teszt/szokereso-hetkoznapi.mjs; ellenőrzés: node teszt/szokereso-szabaly.mjs). Az ékezetes betű külön lapka.
export const KILENCESEK=`aoátlkrsm aeotlkrmp aeoétkrsm aoétlkrsp aeiétlkrp aiotknrsm aoétknrmp
aeátlkrsp aáétlkrmp aoátknrsp aeiotkrsp aeétkrszp aoáókrsmz aiolkrsmp
aoátlkrpb aeéötlkrm aiotlknrp aeotlknrs aeéótkrmp aoétlkrmb aeoátkrsz
aeoótknrm aoákrsmpc aeoólkrsm aoáólkrsp aioátkrmp aiotlkrsb aáétlkrsz
aoátlnrmp aioótlkrm aoátlkspd aoátknrmb aeitlkrsz aiéótknrp aeiétknrm
aeétlkrsv aioétkrsz aoáótkrsb aeoátkrmj aeoétlkrd aeátlknrm aeiotkrmb
aoátlknsb aoéókrsmp aoálkrmpd aeiotlksm aeáékrsmz aáéótkrsp aeoákrsmb
aoáétkrmh aoéótknrs aioátkrsc aiátkrsmz aiétkrsmp aeétlknmp aeéötknrp
aoáétkrsv aoátlrmbd aoáknrsmh aeáótkrsm aoátlknrd aiálkrszp aáétlknsp
aiátlknrs aeoknrsmp aeélkrsmp aeitlknsp aeotknrpb aoélkrsmz aeoötlkrb`.split(/\s+/);
