// Pixelové sprity: každý znak = jeden pixel, "." = průhledné.
const OUT = "#1b2340";

const SPR = {
  egg: [
    "....oooo....",
    "...oyyyyo...",
    "..oyyyyyyo..",
    ".oyygyyyyyo.",
    ".oyyyyyygyo.",
    "oyyyyyyyyyyo",
    "oyygyyyyyyyo",
    "oyyyyyyygyyo",
    "oyyyyyyyyyyo",
    ".oyyygyyyyo.",
    ".oyyyyyyyyo.",
    "..oyyyyyyo..",
    "...oooooo..."
  ],
  dragon: [
    "..........oo.r...",
    ".........oggo....",
    "........ogggggo..",
    "...oo..oggekggo..",
    "..owwo.oggkkgggo.",
    "..owwwoogggggooo.",
    ".owwwwwogggllo...",
    "owwwwwogggggllo..",
    ".oowwwogggggllo..",
    "...ooggggggglo...",
    "...ogggggggllo...",
    "..oggoggggglo....",
    ".oggo.ogoogo.....",
    "oggo..oo..oo.....",
    ".oo.............."
  ],
  A: [
    "............",
    "..oooooooo..",
    ".oaabbaaaao.",
    "oaabbaaaaaao",
    "oaekaaaaekao",
    "oaeeaaaaeeao",
    "oaaaaaaaaaao",
    "oaamwmwmmaao",
    "oaaammmmaaao",
    "oaccaaaacaao",
    ".oaaaccaaao.",
    "..oooooooo.."
  ],
  B: [
    "....oooo....",
    "..ooaaaaoo..",
    ".oaabbaaaao.",
    ".oaekaaekao.",
    "oaaeeaaeeaao",
    "oaaaaaaaaaao",
    "oaaammmmaaao",
    "oaaamwwmaaao",
    "oaaccaaccaao",
    "oaaaaaaaaaao",
    "oaoaaoaaoaao",
    ".o.oo.oo.oo."
  ],
  C: [
    "o.o......o.o",
    "ooo.oooo.ooo",
    ".oaoaaaaoao.",
    ".oaabbaaaao.",
    "oaekaaaaekao",
    "oaeeabbaeeao",
    "oaaaabbaaaao",
    "oamwmwmwmmao",
    "oammmmmmmmao",
    ".oaccaaccao.",
    "..oaoaaoao..",
    "..oo.oo.oo.."
  ]
};

// Doplňky pro draka (souřadnice v pixelech draka, y může být záporné)
const ACC = {
  bryle: { x: 9, y: 3, m: ["sssss", ".s.s."] },
  sala: { x: 7, y: 6, m: ["rrrrr", "..rr."] },
  koruna: { x: 9, y: -2, m: ["y.y.y", "yyyyy"] },
  helma: { x: 8, y: -1, m: [".hhh.", "hhrhh", "h...h"] }
};
const ACCP = { s: "#2b2f3a", r: "#e53935", y: "#ffd23f", h: "#c9d3e6" };
const EGGP = { o: OUT, y: "#fff1c4", g: "#5dbb3f" };

const SKINS = {
  zeleny: { n: "Zelený", price: 0, p: { g: "#5dbb3f", l: "#c8f27a", w: "#2e7d4f", r: "#ffd23f" } },
  modry: { n: "Modrý", price: 150, p: { g: "#3d8bfd", l: "#a9d8ff", w: "#1f4fa8", r: "#ffd23f" } },
  zlaty: { n: "Zlatý", price: 400, p: { g: "#f2b705", l: "#fff1a8", w: "#b07a00", r: "#ff5a1f" } },
  ohnivy: { n: "Ohnivý", price: 600, p: { g: "#e0402a", l: "#ffd23f", w: "#8a1c3a", r: "#ffd23f" } },
  nocni: { n: "Noční", price: 900, p: { g: "#3a3f8f", l: "#7fe7ff", w: "#171a4a", r: "#2ef0a0" } }
};
const ACCS = {
  bryle: { n: "Sluneční brýle", price: 200 },
  sala: { n: "Šála", price: 250 },
  koruna: { n: "Koruna", price: 500 },
  helma: { n: "Rytířská helma", price: 750 }
};

const MPAL = {
  ice: { a: "#4fc3f7", b: "#d6f4ff", c: "#1d6fa5", m: "#062a44" },
  snow: { a: "#eef6ff", b: "#ffffff", c: "#9fb8d6", m: "#2a3a55" },
  lava: { a: "#ff7a1a", b: "#ffd23f", c: "#c2301a", m: "#5a0e00" },
  magma: { a: "#b8361e", b: "#ff9a3c", c: "#5b1208", m: "#2a0500" },
  toxic: { a: "#39d353", b: "#b6ff6a", c: "#1a7f3a", m: "#063a12" },
  slime: { a: "#9b5de5", b: "#d7b8ff", c: "#5b2a9e", m: "#22093f" },
  forest: { a: "#6b8e23", b: "#b5d96a", c: "#3d5214", m: "#1c2508" },
  shroom: { a: "#e53935", b: "#ffffff", c: "#9e1c1a", m: "#3b0706" },
  shadow: { a: "#4a5170", b: "#8a93b8", c: "#262b40", m: "#0b0d16" }
};

function paint(cv, layers, px, W, H) {
  cv.width = W * px;
  cv.height = H * px;
  const c = cv.getContext("2d");
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, cv.width, cv.height);
  for (const L of layers) {
    L.m.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const col = L.p[ch];
        if (col) {
          c.fillStyle = col;
          c.fillRect((L.x + x) * px, (L.y + y) * px, px, px);
        }
      });
    });
  }
}

function drawDragon(cv, skin, wear, px) {
  const p = Object.assign({ o: OUT, e: "#fff", k: OUT }, (SKINS[skin] || SKINS.zeleny).p);
  const L = [{ x: 0, y: 3, m: SPR.dragon, p }];
  if (wear && ACC[wear]) L.push({ x: ACC[wear].x, y: ACC[wear].y + 3, m: ACC[wear].m, p: ACCP });
  paint(cv, L, px || 8, 17, 19);
}
function drawEgg(cv, px) {
  paint(cv, [{ x: 0, y: 0, m: SPR.egg, p: EGGP }], px || 8, 12, 13);
}
function drawMon(cv, id, px, silhouette) {
  const M = MONS[id];
  let p = Object.assign({ o: OUT, e: "#fff", k: OUT, w: "#fff" }, MPAL[M.p]);
  if (silhouette) {
    const s = "#2a3354";
    p = { o: "#0e1428", a: s, b: s, c: s, e: s, k: s, m: s, w: s };
  }
  paint(cv, [{ x: 0, y: 0, m: SPR[M.t], p }], px || 8, 12, 12);
}
