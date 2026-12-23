// A Szókereső betűkilencesei: kilenc KÜLÖNBÖZŐ betű, egy szóban bármelyik többször is használható. Az ékezetes betű külön lapka.
// A válogatás szabályai:
//  - legalább 3 az a, e, i, o, á, é közül, és legalább 4 a t, l, k, n, r, s, m közül;
//  - ritkább betű (j f c y h v ó ö ő u ú ü ű í) legfeljebb kettő, ezen belül az í, ő, ú, ü, ű közül egy vagy kettő;
//  - mindegyikből legalább 50 hétköznapi szó rakható ki, és benne legalább 4 szó minden í, ő, ú, ü, ű lapkájával;
//  - az í, ő, ú, ü, ű mindegyike a készletek kb. ötödében van benne (egy háromfordulós játékban nagyjából minden második alkalommal
//    jön elő), és a készletek nagyobb részében van valamelyik közülük.
// A hétköznapi szavak száma szerint válogatva (teszt/szokereso-hetkoznapi.mjs; ellenőrzés: node teszt/szokereso-szabaly.mjs).
export const KILENCESEK=`aoátlkrsm aeotlkrmp aiotlknrp aeitlkrsz aeiétlkrp aeitlknsp aiotknrsm
aeátlkrsp aeiétknrm aeiotkrsp aoátlkrpb aeoátkrsz aeotlknrs aeétlkrsv
aioótlkrm aeétkrszp aeátlknrm aiotlkrsb aeétlknmp aiátlknrs aeéötlkrm
aoátlknrd
aeétkrsüű aeitkrsüű aeotkrsúü aeitkrsúü aeátkrsíü aiotkrsíü aeotlkríű
aoátkrsíű aiétknríú aeitlkríú aiotkrmúű aeitknrúű aeétkrmőú aeotknrőú
aeotrsmőű aeitlkrőű eiétlksőü eoátlrsőü eoétkrsíő aeátlrmíő aoétkrspü
aeétlkrsü aeétkrszü aeitkrszü aeotlkrsü aeotkrszü aeátlkrsü aeétkrspü
aeétlkrpű aeétkrszű aeitkrszű aeotkrszű aeotkrsmű aeitlkrpű aeotlkrsű
aeétkrspű aiotknrpú aiotlkrsú aiétlkrpú aeotlkrmú aoátknrsú aoétknrmú
aiotlkrmú aiotknrmú aeotknrsí aeátlkrpí aeitkrspí aeétlkrmí aoétkrsmí
aoákrsmpí aeátlkrsí aeotkrszí aeátkrsző eiétkrsző eoétlrsmő aeitknrső
aeotkrsöő aeétlknrő aeotlkrpő eoátkrsmő`.split(/\s+/);
