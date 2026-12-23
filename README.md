# Karácsonyi Családi Kupa

Karácsonyi társasjáték az egész családnak. A laptop (vagy a rá kötött tévé) a játéktér, a telefonok a kontrollerek. Nem kell semmit telepíteni.

## Mi kell hozzá

- egy laptop vagy asztali gép böngészővel (Chrome vagy Edge a legjobb),
- telefonok, annyi, ahányan játszotok (legfeljebb 15),
- internet. A legjobb, ha a laptop és a telefonok ugyanazon a wifin vannak.

## Így indul

1. A laptopon nyisd meg a játék linkjét (azt, amit kaptál).
2. Kattints a **Kezdjük!** gombra. Ettől indul a zene és a teljes képernyő.
3. A tévén megjelenik egy QR-kód. Mindenki olvassa be a telefonja kamerájával.
4. A telefonon keresd meg a keresztneved a listában, válassz egy állatfigurát, és nyomd meg a **Beszállok!** gombot.
5. Válasszatok játékot a laptopon, vagy az elsőként belépő telefonján.
6. Az este végén a menüben ott a **Díjkiosztó**: mindenki kap egy kedves címet, aztán jön a dobogó.

A laptop oldalát hagyd nyitva, amíg játszotok. Ha a telefon elalszik, ébreszd fel, magától visszacsatlakozik.

## Hasznos gombok a laptopon

- **Esc** vagy **Menü**: vissza a játékválasztóhoz
- **Szóköz**: szünet
- **F**: teljes képernyő
- **N**: minden hang ki vagy be
- **B**: a bemondó ki vagy be
- **K**: könnyű grafika, ha akadozik a kép

## A bemondó hangja

A bemondó minden mondata előre elkészített felvétel, mesterséges hanggal (ElevenLabs). A gyakori magyar keresztneveket és beceneveket is kimondja: ha a beírt név első szava köztük van, név szerint köszönt. Ha nincs, név nélküli mondat hangzik el, a név a képernyőn látszik.

## Ha nem megy

- **A telefon nem csatlakozik:** nézd meg, hogy van-e internet, és a telefon ugyanazon a wifin van-e, mint a laptop. Egyes munkahelyi vagy vendég wifik ezt tiltják; ilyenkor segíthet a telefon internetmegosztása.
- **Megszakadt a játék:** töltsd újra az oldalt a laptopon, és olvassátok be újra a QR-kódot.

A kapcsolat a laptop és a telefonok között a nyilvános PeerJS közvetítőn keresztül épül fel. Az oldal névtelenül, süti nélkül számolja, hányszor nyitották meg, melyik játék indult el, hány játékossal, meddig tartott és végigjátszották-e, és hogy rákattintottak-e a készítő linkjére (GoatCounter). A beírt neveket ez nem küldi el.

Felhasznált programrészek: three.js és PeerJS (MIT licenc, lásd a `vendor` mappát).
