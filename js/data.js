// Obsah hry: světy, obludy, úkoly dne, levely.
// Cvičení podle pokynů logopedky – upravte zde, když přijdou nové úkoly.

const WORLDS = [
  {
    id: "dech", name: "Ledový vrch", sub: "Dračí dech", biome: "ice",
    mons: ["ledovec", "snehulak", "mrazik"], breath: true,
    tip: "Lehni si, ruce na bříško. Nádech do balónku, výdech jako drak! Pak jazyk na hrbolek za horními zuby."
  },
  {
    id: "L", name: "Lávová jeskyně", sub: "Hláska L", biome: "lava",
    mons: ["lavoun", "zhavak", "magmik"],
    tip: "Brada stojí! Otevři pusu, zvedni jazyk na hrbolek – a teprve pak LÁ. Když jazyk nezvedl, zkus to znovu.",
    cards: [["LÁ", 3], ["LÉ", 3]]
  },
  {
    id: "B", name: "Bublinková bažina", sub: "Hláska B", biome: "swamp",
    mons: ["bublak", "slizoun", "zabobr"],
    tip: "Rty pevně zavřít a s hlasem otevřít. U BIM na konci zavři pusu na M. Ruku na krk – bzučí to?",
    cards: [["BUM", 3], ["B", 3], ["BO", 3], ["BA", 3], ["BIM", 3], ["OU", 2]]
  },
  {
    id: "den", name: "Tajemný les", sub: "Úkol dne", biome: "forest",
    mons: ["korenac", "houbar", "stinek"]
  }
];

const MONS = {
  ledovec: { n: "Ledovec", t: "A", p: "ice" },
  snehulak: { n: "Sněhulák Bum", t: "B", p: "snow" },
  mrazik: { n: "Mrazík", t: "C", p: "ice" },
  lavoun: { n: "Lávoun", t: "A", p: "lava" },
  zhavak: { n: "Žhavák", t: "C", p: "lava" },
  magmik: { n: "Magmík", t: "B", p: "magma" },
  bublak: { n: "Bublák", t: "A", p: "toxic" },
  slizoun: { n: "Slizoun", t: "B", p: "slime" },
  zabobr: { n: "Žabobr", t: "C", p: "toxic" },
  korenac: { n: "Kořenáč", t: "C", p: "forest" },
  houbar: { n: "Houbař", t: "A", p: "shroom" },
  stinek: { n: "Stínek", t: "B", p: "shadow" }
};

// Úkol dne podle dne v týdnu (0 = neděle)
const DAILY = [
  { sub: "Volný den", tip: "Co tě baví nejvíc? Zopakuj oblíbená slova, klidně s modelínou.", cards: [["Oblíbené slovo", 3]] },
  { sub: "Věty", tip: "Pomalu, slovo po slovu.", cards: [["Máme tátu.", 2], ["Máme maminku.", 2], ["Máme taky babičku.", 2]] },
  { sub: "Šeptem V", tip: "Šeptem! Horní zuby lehce na spodní ret. Když to komolí, V zvlášť a pak zbytek.", cards: [["VE", 3], ["VY", 3], ["VA", 3]] },
  { sub: "Slova na V", tip: "Po slabikách. V na začátku nesmí utéct!", cards: [["Va-ta", 2], ["Vo-da", 2], ["Vi-la", 2]] },
  { sub: "Knížka", tip: "Slova z knížky. Co jde, řekni celé. Co nejde, jen po slabikách.", cards: [["Slovo z knížky", 5]], custom: true },
  { sub: "Slabiky", tip: "Kouzelná nesmyslná slova – jde o stavbu slova, ne o význam.", cards: [["pe-va", 2], ["mo-ke", 2], ["pa-ve", 2]] },
  { sub: "Barvy", tip: "Jen modrá a žlutá. Ostatní barvy říkáme „taková“.", cards: [["MODRÁ", 3], ["ŽLUTÁ", 3]] }
];

const LEVELS = [
  [0, "Dračí vejce"], [100, "Praskající vejce"], [250, "Dráček"], [500, "Malý drak"], [850, "Drak"],
  [1300, "Statečný drak"], [1850, "Létající drak"], [2500, "Ohnivý drak"], [3250, "Dračí rytíř"], [4150, "Dračí král"]
];

const MSG_GOOD = ["Super!", "Bum!", "Zásah!", "Paráda!", "Tak se to dělá!", "Jo!", "Mistr!"];
