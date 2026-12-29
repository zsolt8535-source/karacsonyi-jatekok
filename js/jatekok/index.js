// A menü játékai. Új játék: egy új fájl ugyanilyen alakkal, és egy sor ide.
import verseny from './verseny.js';import kigyo from './kigyo.js';import kiaz from './kiaz.js';import rajz from './rajz.js';import hogolyo from './hogolyo.js';import torony from './torony.js';
import hovar from './hovar.js';import leghoki from './leghoki.js';import szokereso from './szokereso.js';import renszarvas from './renszarvas.js';import hobuli from './hobuli.js';
import mikulas from './mikulas.js';
import minigolf from './minigolf.js';
import grincs from './grincs.js';
import manocsuzli from './manocsuzli.js';
import megyecsata from './megyecsata.js';
import bujocska from './bujocska.js';
import hatproba from './hatproba.js';
import aknakereso from './aknakereso.js';
import gombfoci from './gombfoci.js';
import csillag from './csillag.js';



import zene from './zene.js';import film from './film.js';
// A menüben az első 9 az „Ügyességi” sor, a többi a „Nevetős, fejtörős” sor; a több körös játékok a harmadik sorba
// kerülnek (gazda.js, HOSSZU). Új játék a végére.
export const JATEKOK=[verseny,kigyo,hogolyo,leghoki,renszarvas,hovar,torony,minigolf,manocsuzli,kiaz,rajz,szokereso,hobuli,mikulas,grincs,megyecsata,bujocska,hatproba,aknakereso,gombfoci,csillag,zene,film];
