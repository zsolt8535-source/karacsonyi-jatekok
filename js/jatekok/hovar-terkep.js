// Kiszámolt kezdőtérképek 3–10 várhoz: mindenkinek ugyanannyi mező, és több száz jelölt közül az, ahol a szimuláció szerint a kezdőhely a legkevesebbet számít (a maradék kis különbség miatt a helyeket a játék sorsolja).
// Öt sor hatszög, a páratlan sorok fél mezővel jobbra tolva. Nagybetű: a vár helye, ugyanaz kisbetűvel: a hozzá tartozó mezők.
export const TERKEPEK={
  3:[" aaac","aAac","babcc","bBCc","bbbc"],
  4:["  aabbb"," aAaBbb"," aacbdd","ccCdDd"," cccdd"],
  5:[" aaaabbb"," aAddBbb"," caddebe","cCdDdEe"," cccceee"],
  6:[" abbbbcc","aAaBbCc","aaddccff","dDeEfFf","ddeeeef"],
  7:[" aabbbccc","aAebBcfCc","aeeebfffg","aDeEFfGg","dddddggg"],
  8:["  aabbfccdd"," aAbBfCgdDd"," aeabfcghdh","eEebFcGgHh"," eeffcgghh"],
  9:[" aabbbccdd"," aAbBcCcDd"," afffghhdi","eEFfGgHIi"," eeegghhii"],
  10:[" aabbbcheee"," AaBbChDdEe"," agggchdddj","fFgGcHiIjJ"," fffchiiijj"]
};
