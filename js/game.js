// Hlavní logika hry Dračí výprava.
{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const key = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const TODAY = () => key(new Date());
const doy = d => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
const rnd = n => Math.floor(Math.random() * n);
const MONTHS = ["Leden", "Únor", "Březen", "Duben", "Květen", "Červen", "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec"];

const CHEST = [".oooooooooo.", "obbbbbbbbbbo", "obbbbbbbbbbo", "oyyyyyyyyyyo", "obbbbyybbbbo", "obbbboobbbbo", "obbbbbbbbbbo", "obbbbbbbbbbo", "oyyyyyyyyyyo", ".oooooooooo."];
const SHIELD = ["oooooooooo", "oyyyyyyyyo", "oyyrrrryyo", "oyyrrrryyo", "oyyyyyyyyo", ".oyyyyyyo.", "..oyyyyo..", "...oooo..."];
const drawChest = c => paint(c, [{ x: 0, y: 0, m: CHEST, p: { o: OUT, b: "#a0522d", y: "#ffd23f" } }], 12, 12, 10);
const drawShield = c => paint(c, [{ x: 0, y: 0, m: SHIELD, p: { o: OUT, y: "#ffd23f", r: "#ff7a1a" } }], 14, 10, 8);

let block = new Date().getHours() < 13 ? "am" : "pm";
let screen = "title";
const G = { run: false, w: null, wi: 0, foe: null, cards: [], hits: [], hp: 0, max: 0, combo: 0, last: 0, bt: [] };

/* ---------- level a drak ---------- */
function lvlIdx(xp = P.xp) { let i = 0; LEVELS.forEach((l, j) => { if (xp >= l[0]) i = j; }); return i; }
function stage() { const i = lvlIdx(); return i < 2 ? 0 : i < 4 ? 1 : i < 7 ? 2 : 3; }
function heroDraw(cv, px) { if (stage() === 0) drawEgg(cv, px); else drawDragon(cv, P.skin, P.wear, px); }
function dayDone(k) { const r = P.days[k]; return !!r && ((r.am || []).length >= 4 || (r.pm || []).length >= 4); }
function streak() {
  const d = new Date(); if (!dayDone(key(d))) d.setDate(d.getDate() - 1);
  let n = 0; while (dayDone(key(d)) && n < 999) { n++; d.setDate(d.getDate() - 1); } return n;
}
function monFor(i) { return WORLDS[i].mons[(doy(new Date()) + (block === "pm" ? 1 : 0) + i) % 3]; }
function subFor(i) { return WORLDS[i].id === "den" ? DAILY[new Date().getDay()].sub : WORLDS[i].sub; }

function hud() {
  const i = lvlIdx(), a = LEVELS[i][0], b = LEVELS[i + 1] ? LEVELS[i + 1][0] : null;
  $("#hudName").textContent = P.name || "Hrdina";
  $("#hudLvl").textContent = "Lv " + (i + 1) + " · " + LEVELS[i][1];
  $("#hudXp").style.width = (b ? Math.min(100, (P.xp - a) / (b - a) * 100) : 100) + "%";
  $("#hudGems").textContent = gems();
  $("#hudStreak").textContent = streak();
  heroDraw($("#hudDragon"), 3);
  $("#btnMute").textContent = LOC.mute ? "🔇" : "🔊";
  $("#btnMusic").classList.toggle("off", !LOC.music);
}

function reward(n) {
  const before = lvlIdx(), st = stage();
  P.xp += n; P.earned += n; save(); hud();
  const g = $(".gemchip"); g.classList.remove("pop"); void g.offsetWidth; g.classList.add("pop");
  if (lvlIdx() > before) {
    const i = lvlIdx(), hatched = st === 0 && stage() > 0;
    queue({ title: hatched ? "Vejce se vylíhlo!" : "Level " + (i + 1) + "!", text: (hatched ? "Ahoj, já jsem tvůj drak! " : "Tvůj drak vyrostl. ") + "Teď je z něj: " + LEVELS[i][1] + ".", art: c => heroDraw(c, 9), conf: true, snd: "level" });
  }
}

/* ---------- okna ---------- */
const Q = []; let qOpen = false;
function queue(m) { Q.push(m); if (!qOpen) nextModal(); }
function nextModal() {
  const m = Q.shift();
  if (!m) { qOpen = false; $("#ov").hidden = true; return; }
  qOpen = true;
  $("#ovT").textContent = m.title; $("#ovP").textContent = m.text || "";
  const c = $("#ovArt"); c.className = m.cls || "";
  if (m.art) { c.hidden = false; m.art(c); } else c.hidden = true;
  const B = $("#ovB"); B.innerHTML = "";
  (m.btns || [{ t: "Hurá!" }]).forEach((b, i) => {
    const e = document.createElement("button");
    e.className = "btn " + (b.cls || (i ? "ghost" : "gold")); e.textContent = b.t;
    e.onclick = () => { SND.click(); nextModal(); if (b.fn) b.fn(); };
    B.appendChild(e);
  });
  $("#ov").hidden = false; B.firstChild.focus();
  if (m.snd) SND[m.snd](); if (m.conf) confetti();
}
function confetti() {
  const cols = ["#ffd23f", "#2ef0a0", "#ff7a1a", "#4fc3f7", "#5dbb3f", "#ff3b5c"];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement("div"); c.className = "conf";
    c.style.left = Math.random() * 100 + "vw"; c.style.background = cols[i % cols.length];
    c.style.animationDelay = Math.random() * 0.9 + "s";
    document.body.appendChild(c); setTimeout(() => c.remove(), 3600);
  }
}

/* ---------- obrazovky ---------- */
function stopTimers() { G.bt.forEach(clearTimeout); G.bt = []; }
function go(id) {
  stopTimers(); screen = id;
  $$(".scr").forEach(s => { s.hidden = s.id !== "scr-" + id; });
  $("#hud").hidden = id === "title" || id === "name";
  window.scrollTo(0, 0);
  const R = { map: renderMap, dex: renderDex, shop: renderShop, cal: renderCal, parent: renderParent };
  if (R[id]) R[id]();
  hud();
}
document.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) { SND.click(); go(g.dataset.go); } });

$("#btnStart").onclick = () => {
  SND.ctx(); SND.click(); if (LOC.music) SND.music(true);
  if (!P.name) go("name"); else go("map");
};
$("#nameGo").onclick = () => {
  P.name = $("#nameIn").value.trim().slice(0, 16) || "Hrdina"; save(); go("map");
  queue({ title: "Ahoj, " + P.name + "!", text: "Tohle je tvoje dračí vejce. Za každou dobře řečenou hlásku dostaneš smaragd a vejce se brzy vylíhne!", art: c => drawEgg(c, 10), cls: "chest" });
};
$("#nameIn").addEventListener("keydown", e => { if (e.key === "Enter") $("#nameGo").click(); });
$("#hudHome").onclick = () => { SND.click(); go("map"); };
$("#btnParent").onclick = () => { SND.click(); go("parent"); };
$("#btnMute").onclick = () => { LOC.mute = !LOC.mute; SND.mute = LOC.mute; saveLocal(); hud(); SND.click(); };
$("#btnMusic").onclick = () => { LOC.music = !LOC.music; SND.ctx(); SND.music(LOC.music); saveLocal(); hud(); };

/* ---------- mapa ---------- */
const POS = [[13, 72], [37, 35], [62, 74], [86, 33]];
function renderMap() {
  const r = rec(TODAY()), done = r[block];
  $("#bAm").setAttribute("aria-pressed", block === "am"); $("#bPm").setAttribute("aria-pressed", block === "pm");
  $("#qTitle").textContent = (block === "am" ? "Ranní" : "Odpolední") + " výprava";
  const next = WORLDS.findIndex(w => !done.includes(w.id));
  $$("#world .isl").forEach(x => x.remove());
  WORLDS.forEach((w, i) => {
    const b = document.createElement("button");
    b.className = "isl b-" + w.biome + (done.includes(w.id) ? " done" : "") + (i === next ? " next" : "");
    b.style.left = POS[i][0] + "%"; b.style.top = POS[i][1] + "%";
    b.innerHTML = '<span class="star"></span><canvas></canvas><div class="plat"></div><span class="lab">' + esc(w.name) + "</span>";
    b.setAttribute("aria-label", w.name + " – " + subFor(i));
    drawMon(b.querySelector("canvas"), monFor(i), 6);
    b.onclick = () => { SND.click(); startMission(i, false); };
    $("#world").appendChild(b);
  });
  $("#steps").innerHTML = WORLDS.map((w, i) => `<li class="${done.includes(w.id) ? "ok" : ""}"><span class="n">${done.includes(w.id) ? "✔" : i + 1}</span>${esc(w.name)} – ${esc(subFor(i))}</li>`).join("");
  $("#btnPlay").textContent = next < 0 ? "✔ Splněno – hrát znovu" : "▶ Hrát výpravu";
  const am = r.am.length >= 4, pm = r.pm.length >= 4;
  $("#today").innerHTML = `Dnes: <span class="shield ${am ? "" : "empty"}">R</span><span class="shield ${pm ? "" : "empty"}">O</span>` + (am && pm ? " Truhla otevřena!" : "");
  const caught = Object.keys(MONS).filter(k => P.caught[k]).length;
  $("#dexCount").textContent = caught + " z " + Object.keys(MONS).length + " chyceno";
  $("#calInfo").textContent = "série " + streak() + " dní";
  drawMon($('[data-ico="dex"]'), "lavoun", 5);
  drawDragon($('[data-ico="shop"]'), "zlaty", "koruna", 3);
  drawShield($('[data-ico="cal"]'));
}
$("#bAm").onclick = () => { block = "am"; SND.click(); renderMap(); };
$("#bPm").onclick = () => { block = "pm"; SND.click(); renderMap(); };
$("#btnPlay").onclick = () => {
  SND.click(); const done = rec(TODAY())[block];
  const n = WORLDS.findIndex(w => !done.includes(w.id));
  startMission(n < 0 ? 0 : n, true);
};

/* ---------- souboj ---------- */
function startMission(i, run) {
  const w = WORLDS[i]; G.run = run; G.w = w; G.wi = i; G.foe = monFor(i); G.combo = 0; G.last = 0;
  let cards = w.cards || [], tip = w.tip, sub = w.sub;
  if (w.id === "den") {
    const d = DAILY[new Date().getDay()]; tip = d.tip; sub = d.sub; cards = d.cards;
    if (d.custom && P.words.length) cards = P.words.slice(0, 6).map(x => [x, 1]);
  }
  G.cards = cards; G.hits = cards.map(() => 0);
  G.max = w.breath ? 8 : cards.reduce((s, c) => s + c[1], 0); G.hp = G.max;
  go("battle");
  const done = rec(TODAY())[block];
  $("#arena").className = "arena b-" + w.biome;
  $("#btWorld").textContent = w.name; $("#btSub").textContent = sub; $("#btTip").textContent = tip;
  $("#btDots").innerHTML = WORLDS.map((x, j) => `<i class="${j === i ? "now" : done.includes(x.id) ? "ok" : ""}"></i>`).join("");
  $("#deco").innerHTML = Array.from({ length: 18 }, () => `<i style="left:${rnd(100)}%;top:${rnd(90)}%;animation-delay:-${rnd(6)}s"></i>`).join("");
  const hc = $("#bHero"); heroDraw(hc, 8);
  hc.style.width = ["min(130px,26vw)", "min(160px,30vw)", "min(200px,34vw)", "min(240px,38vw)"][stage()];
  $("#foeBox").className = "fighter foe";
  drawMon($("#bFoe"), G.foe, 12);
  $("#foeName").textContent = MONS[G.foe].n;
  $("#foeHp").style.width = "100%";
  if (w.breath) renderBreath(); else renderCards();
  setTimeout(() => SND.roar(), 200);
}
$("#btnFlee").onclick = () => { SND.click(); go("map"); };

function renderCards() {
  $("#btPlay").innerHTML = '<div class="cards">' + G.cards.map((c, i) => `<div class="cw"><button class="card ${c[0].length > 8 ? "small" : ""} ${G.hits[i] >= c[1] ? "full" : ""}" data-i="${i}"><span class="w">${esc(c[0])}</span><span class="d">${Array.from({ length: c[1] }, (_, k) => `<i class="${k < G.hits[i] ? "on" : ""}"></i>`).join("")}</span></button><button class="say" data-s="${i}">🔊 poslechni</button></div>`).join("") + "</div>";
}
$("#btPlay").addEventListener("click", e => {
  const s = e.target.closest(".say"); if (s) { say(G.cards[+s.dataset.s][0]); return; }
  const c = e.target.closest(".card"); if (!c || G.w.breath || G.hp <= 0) return;
  const i = +c.dataset.i; if (G.hits[i] >= G.cards[i][1]) return;
  G.hits[i]++; renderCards(); attack(1, false);
});

function geo() {
  const A = $("#arena").getBoundingClientRect(), h = $("#bHero").getBoundingClientRect(), f = $("#bFoe").getBoundingClientRect();
  return { x0: h.right - A.left - h.width * 0.15, y0: h.top - A.top + h.height * 0.3, x1: f.left - A.left + f.width / 2, y1: f.top - A.top + f.height / 2 };
}
function attack(dmg, big) {
  const g = geo(); SND.shoot();
  const b = document.createElement("div"); b.className = "fb";
  if (big) { b.style.width = "54px"; b.style.height = "54px"; }
  b.style.left = g.x0 + "px"; b.style.top = g.y0 + "px"; $("#arena").appendChild(b);
  const done = () => { b.remove(); hitFoe(dmg, g.x1, g.y1); };
  if (b.animate) b.animate([{ transform: "translate(0,0) scale(.6)" }, { transform: `translate(${g.x1 - g.x0}px,${g.y1 - g.y0}px) scale(1.2)` }], { duration: 380, easing: "ease-in" }).onfinish = done;
  else done();
}
function beam() {
  const g = geo(), len = Math.hypot(g.x1 - g.x0, g.y1 - g.y0), ang = Math.atan2(g.y1 - g.y0, g.x1 - g.x0);
  const b = document.createElement("div"); b.className = "beam";
  b.style.left = g.x0 + "px"; b.style.top = (g.y0 - 11) + "px"; b.style.width = len + "px";
  b.style.transform = `rotate(${ang}rad) scaleX(0)`; $("#arena").appendChild(b); SND.roar();
  const r = `rotate(${ang}rad)`;
  if (b.animate) b.animate([{ transform: r + " scaleX(0)" }, { transform: r + " scaleX(1)", offset: 0.4 }, { transform: r + " scaleX(1)", opacity: 1, offset: 0.7 }, { transform: r + " scaleX(1)", opacity: 0 }], { duration: 900 }).onfinish = () => b.remove();
  else setTimeout(() => b.remove(), 900);
  setTimeout(() => hitFoe(1, g.x1, g.y1), 360);
}
function hitFoe(dmg, x, y) {
  if (G.hp <= 0 || screen !== "battle") return;
  G.hp = Math.max(0, G.hp - dmg); SND.hit();
  const fb = $("#foeBox"); fb.classList.remove("hurt"); void fb.offsetWidth; fb.classList.add("hurt");
  $("#foeHp").style.width = (G.hp / G.max * 100) + "%";
  const d = document.createElement("div"); d.className = "dmg";
  d.textContent = MSG_GOOD[rnd(MSG_GOOD.length)];
  d.style.left = (x - 50) + "px"; d.style.top = (y - 70) + "px";
  $("#arena").appendChild(d); setTimeout(() => d.remove(), 900);
  const t = Date.now(); G.combo = t - G.last < 8000 ? G.combo + 1 : 1; G.last = t;
  let bonus = 0;
  if (G.combo >= 3 && G.combo % 3 === 0) {
    bonus = 2; const c = $("#combo"); c.textContent = "COMBO ×" + G.combo + "!";
    c.classList.remove("show"); void c.offsetWidth; c.classList.add("show"); SND.combo();
  }
  reward(dmg + bonus);
  if (G.hp <= 0) setTimeout(defeat, 350);
}
function defeat() {
  stopTimers();
  $("#foeBox").classList.add("gone"); SND.win();
  const w = G.w, id = G.foe, r = rec(TODAY());
  P.caught[id] = (P.caught[id] || 0) + 1;
  const first = !r[block].includes(w.id); if (first) r[block].push(w.id);
  reward(5);
  const blockDone = WORLDS.every(x => r[block].includes(x.id));
  setTimeout(() => {
    const nextI = WORLDS.findIndex(x => !r[block].includes(x.id));
    const btns = [];
    if (G.run && nextI >= 0) btns.push({ t: "Další mise ▶", fn: () => startMission(nextI, true) });
    btns.push({ t: "Na mapu", fn: () => go("map"), cls: btns.length ? "ghost" : "gold" });
    queue({ title: "Chycen: " + MONS[id].n + "!", text: (P.caught[id] === 1 ? "Nová obluda ve tvé sbírce! " : "") + "+5 smaragdů", art: c => drawMon(c, id, 10), btns });
    if (blockDone && first) {
      reward(10);
      const both = r.am.length >= 4 && r.pm.length >= 4;
      queue({ title: "Výprava splněna!", text: "Získal jsi razítko a 10 smaragdů navíc." + (both ? "" : (block === "am" ? " Odpoledne tě čeká další výprava!" : "")), art: drawShield, conf: true, snd: "win" });
      if (both) {
        reward(20);
        queue({ title: "Dračí truhla!", text: "Dvě výpravy za den! +20 smaragdů. Běž za mámou nebo tátou pro odměnu!", art: drawChest, cls: "chest", conf: true, snd: "level", btns: [{ t: "Hurá!", fn: () => go("map") }] });
      }
    }
  }, 1000);
}

function renderBreath() {
  $("#btPlay").innerHTML = `<div class="breath"><div class="ball" id="ball"></div><div id="bLabel">Lehni si, ruce na bříško.</div><div class="charge" id="charge" hidden><i id="chargeI"></i></div><div class="row"><button class="btn big" id="bStart">▶ Start</button><button class="btn ghost" id="bSkip">Hotovo (rodič)</button></div></div>`;
  $("#bStart").onclick = runBreath;
  $("#bSkip").onclick = () => { stopTimers(); if (G.hp > 0) { G.hp = 0; $("#foeHp").style.width = "0%"; defeat(); } };
}
function runBreath() {
  stopTimers(); $("#bStart").disabled = true;
  const ball = $("#ball"), lab = $("#bLabel"); let t = 0;
  const T = (fn, d) => { G.bt.push(setTimeout(fn, t)); t += d; };
  for (let n = 0; n < 5; n++) {
    T(() => { ball.className = "ball in"; lab.textContent = "Nádech do bříška… " + (n + 1) + "/5"; SND.beep(330, 0.4, "sine", 0.05); }, 3200);
    T(() => { ball.className = "ball out"; lab.textContent = "Fúúú – dračí oheň!"; beam(); }, 3200);
  }
  for (let n = 0; n < 3; n++) {
    T(() => {
      ball.className = "ball"; $("#charge").hidden = false;
      lab.textContent = "Jazyk na hrbolek a drž! (" + (n + 1) + "/3)";
      const ci = $("#chargeI"); ci.style.transition = "none"; ci.style.width = "0"; void ci.offsetWidth;
      ci.style.transition = "width 7s linear"; ci.style.width = "100%";
    }, 7000);
    T(() => { lab.textContent = "Pusť! Super útok!"; attack(1, true); }, 1800);
  }
  T(() => { if (G.hp > 0) attack(G.hp, true); }, 0);
}

/* ---------- sbírka ---------- */
function renderDex() {
  $("#dex").innerHTML = WORLDS.map(w => `<div class="dex-w"><h3>${esc(w.name)}</h3><div class="dex-row">${w.mons.map(id => {
    const n = P.caught[id] || 0;
    return `<div class="dcard ${n ? "" : "no"}"><canvas data-m="${id}" data-s="${n ? 0 : 1}"></canvas><b>${n ? esc(MONS[id].n) : "???"}</b><small class="mut">${n ? "chyceno " + n + "×" : "ještě nechycen"}</small></div>`;
  }).join("")}</div></div>`).join("");
  $$("#dex canvas").forEach(c => drawMon(c, c.dataset.m, 8, c.dataset.s === "1"));
}

/* ---------- obchod ---------- */
function renderShop() {
  heroDraw($("#shopPrev"), 10);
  $("#shopNote").textContent = stage() === 0 ? "Barvy a doplňky uvidíš na drakovi, až se vylíhne. Koupit je můžeš už teď!" : "Máš " + gems() + " smaragdů.";
  const item = (id, kind, name, price) => {
    const own = kind === "skin" ? P.owned.includes(id) : (id === "" || P.owned.includes("acc:" + id));
    const on = kind === "skin" ? P.skin === id : P.wear === id;
    const act = on ? '<span class="small">✔ Nosí</span>'
      : own ? `<button class="btn green" data-a="wear" data-k="${kind}" data-id="${id}">Obléct</button>`
      : `<button class="btn gold" data-a="buy" data-k="${kind}" data-id="${id}" ${gems() < price ? "disabled" : ""}>◆ ${price}</button>`;
    return `<div class="item ${on ? "on" : ""}"><canvas data-k="${kind}" data-id="${id}"></canvas><b>${esc(name)}</b>${act}</div>`;
  };
  $("#shop").innerHTML = `<div class="sh"><h3>Barvy draka</h3><div class="items">${Object.entries(SKINS).map(([k, s]) => item(k, "skin", s.n, s.price)).join("")}</div>
    <h3>Doplňky</h3><div class="items">${item("", "acc", "Bez doplňku", 0)}${Object.entries(ACCS).map(([k, a]) => item(k, "acc", a.n, a.price)).join("")}</div></div>`;
  $$("#shop canvas").forEach(c => c.dataset.k === "skin" ? drawDragon(c, c.dataset.id, "", 5) : drawDragon(c, P.skin, c.dataset.id, 5));
}
$("#shop").addEventListener("click", e => {
  const b = e.target.closest("button[data-a]"); if (!b) return;
  const { a, k, id } = b.dataset;
  if (a === "buy") {
    const price = k === "skin" ? SKINS[id].price : ACCS[id].price;
    if (gems() < price) return;
    P.spent += price; P.owned.push(k === "skin" ? id : "acc:" + id);
    SND.coin(); queue({ title: "Koupeno!", text: (k === "skin" ? SKINS[id].n + " drak" : ACCS[id].n) + " je tvůj.", art: c => k === "skin" ? drawDragon(c, id, P.wear, 8) : drawDragon(c, P.skin, id, 8), conf: true });
  } else SND.click();
  if (k === "skin") P.skin = id; else P.wear = id;
  save(); renderShop(); hud();
});

/* ---------- kalendář ---------- */
const calM = new Date(); calM.setDate(1);
function renderCal() {
  const y = calM.getFullYear(), m = calM.getMonth();
  $("#calMonth").textContent = MONTHS[m] + " " + y;
  const off = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  let h = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"].map(d => `<div class="h">${d}</div>`).join("");
  for (let i = 0; i < off; i++) h += "<div></div>";
  for (let d = 1; d <= days; d++) {
    const k = key(new Date(y, m, d)), r = P.days[k] || {};
    const am = (r.am || []).length >= 4, pm = (r.pm || []).length >= 4;
    h += `<div class="cd ${k === TODAY() ? "today" : ""}"><b>${d}</b><div class="ss">${am ? '<span class="shield">R</span>' : ""}${pm ? '<span class="shield">O</span>' : ""}</div></div>`;
  }
  $("#cal").innerHTML = h;
  let stamps = 0, dd = 0;
  Object.values(P.days).forEach(r => { const a = (r.am || []).length >= 4, b = (r.pm || []).length >= 4; stamps += a + b; dd += (a || b); });
  $("#calStats").textContent = "Celkem razítek: " + stamps + " · dní s cvičením: " + dd + " · aktuální série: " + streak() + " dní";
}
$("#calPrev").onclick = () => { calM.setMonth(calM.getMonth() - 1); renderCal(); };
$("#calNext").onclick = () => { calM.setMonth(calM.getMonth() + 1); renderCal(); };

/* ---------- rodiče ---------- */
let gateOk = false, resetArm = false;
function familyLink() { return location.origin + location.pathname + "#rodina-" + LOC.family; }
function stateText() { return { ok: "uloženo v rodině ✔", err: "nepodařilo se spojit – zkuste později", off: "vypnuto" }[Sync.state] || "…"; }
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); btn.textContent = "Zkopírováno ✔"; }
  catch (e) { const p = btn.previousElementSibling; if (p && p.select) p.select(); btn.textContent = "Označeno – stiskněte Ctrl+C"; }
}
function famHtml() {
  if (!Sync.base()) return `<p class="small">Zatím není nastavené. Správce webu vloží adresu databáze Firebase do souboru <b>config.js</b> (návod je v README). Do té doby se postup ukládá jen v tomto prohlížeči – použijte zálohu kódem.</p>`;
  if (!LOC.family) return `<p class="small">Jedna rodina = jeden drak na všech telefonech, tabletech a počítačích.</p>
    <button class="btn" id="fNew">Založit rodinu</button>
    <input id="fCode" placeholder="DRAK-XXXX-XXXX" autocomplete="off"><button class="btn ghost" id="fJoin">Připojit kódem</button><p class="small" id="fMsg"></p>`;
  return `<p class="small">Stav: <b id="fState">${stateText()}</b></p><div class="code">${esc(LOC.family)}</div>
    <p class="small">Odkaz pro ostatní členy rodiny – otevřete ho v jejich zařízení a drak se načte sám:</p>
    <input readonly id="fLink" value="${esc(familyLink())}"><button class="btn ghost" id="fCopy">Kopírovat odkaz</button>
    <button class="btn ghost" id="fSync">Synchronizovat teď</button><button class="btn ghost" id="fLeave">Odpojit toto zařízení</button>`;
}
function renderParent() {
  const el = $("#parent");
  if (!gateOk) {
    const a = 6 + rnd(4), b = 3 + rnd(6);
    el.innerHTML = `<div class="panel gate center"><h3>Jen pro dospělé</h3><p>Kolik je ${a} + ${b}?</p><input id="gIn" inputmode="numeric" autocomplete="off"><button class="btn" id="gGo">Vstoupit</button></div>`;
    const ok = () => { if (+$("#gIn").value === a + b) { gateOk = true; renderParent(); } else { $("#gIn").value = ""; $("#gIn").placeholder = "Zkuste znovu"; } };
    $("#gGo").onclick = ok; $("#gIn").addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
    return;
  }
  el.innerHTML = `<div class="pp">
    <div class="panel"><h3>Hrdina</h3><label>Jméno<input id="pName" maxlength="16" value="${esc(P.name)}"></label><button class="btn" id="pNameSave">Uložit jméno</button></div>
    <div class="panel"><h3>Slova z knížky (čtvrtek)</h3><p class="small mut">Jedno slovo nebo slabiky na řádek, nejvýš 6. Prázdné = obecná karta „Slovo z knížky“.</p><textarea id="pWords">${esc(P.words.join("\n"))}</textarea><button class="btn" id="pWordsSave">Uložit slova</button></div>
    <div class="panel"><h3>Rodinné ukládání</h3>${famHtml()}</div>
    <div class="panel"><h3>Záloha kódem</h3><p class="small mut">Funguje i bez rodinného ukládání: zkopírujte kód a vložte ho na jiném zařízení. Postupy se sloučí.</p><textarea id="pExp" readonly></textarea><button class="btn ghost" id="pCopy">Kopírovat kód</button><textarea id="pImp" placeholder="Sem vložte kód z jiného zařízení"></textarea><button class="btn" id="pImpGo">Načíst kód</button><p class="small" id="pImpMsg"></p></div>
    <div class="panel"><h3>Jak hrát</h3><ul class="small">
      <li>Dvě výpravy denně (ráno a odpoledne), každá zhruba 10 minut.</li>
      <li>Klepněte na kartu, až dítě hlásku řekne dobře. Drak vystřelí ohnivou kouli a obluda ztratí život.</li>
      <li>Co nejde, nechte ve slabikách a netlačte. Chvalte konkrétně.</li>
      <li>L: brada stojí, otevřít pusu, jazyk na hrbolek, teprve pak LÁ. B: rty pevně zavřít, BIM dotáhnout na M.</li>
      <li>H a F zatím necvičit. Po dvou výpravách za den se otevře truhla – čas na domluvenou odměnu.</li>
    </ul></div>
    <div class="panel"><h3>Začít znovu</h3><p class="small mut">Smaže postup v tomto zařízení a odpojí ho od rodiny. Rodinná záloha v databázi zůstane.</p><button class="btn ghost" id="pReset">Smazat postup</button></div>
  </div>`;
  $("#pExp").value = exportCode();
  $("#pNameSave").onclick = e => { P.name = $("#pName").value.trim().slice(0, 16) || "Hrdina"; save(); hud(); e.target.textContent = "Uloženo ✔"; };
  $("#pWordsSave").onclick = e => { P.words = $("#pWords").value.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 6); save(); e.target.textContent = "Uloženo ✔"; };
  $("#pCopy").onclick = e => copy($("#pExp").value, e.target);
  $("#pImpGo").onclick = () => {
    try { importCode($("#pImp").value); $("#pImpMsg").textContent = "Načteno a sloučeno ✔"; hud(); }
    catch (err) { $("#pImpMsg").textContent = "Kód se nepodařilo přečíst. Zkopírujte ho celý."; }
  };
  $("#pReset").onclick = e => {
    if (!resetArm) { resetArm = true; e.target.textContent = "Opravdu? Klikněte znovu"; return; }
    LOC.family = ""; P = P0(); fixP(); saveLocal(); location.reload();
  };
  const fNew = $("#fNew");
  if (fNew) {
    fNew.onclick = async () => { LOC.family = newFamilyCode(); saveLocal(); await Sync.push(); renderParent(); };
    $("#fJoin").onclick = async () => {
      const c = cleanCode($("#fCode").value);
      if (c.length < 10) { $("#fMsg").textContent = "Kód má tvar DRAK-XXXX-XXXX."; return; }
      LOC.family = c; saveLocal(); $("#fMsg").textContent = "Připojuji…";
      await Sync.push(); renderParent(); hud();
    };
  }
  const fCopy = $("#fCopy");
  if (fCopy) {
    fCopy.onclick = e => copy(familyLink(), e.target);
    $("#fSync").onclick = async e => { e.target.textContent = "Synchronizuji…"; await Sync.push(); renderParent(); };
    $("#fLeave").onclick = () => { LOC.family = ""; saveLocal(); Sync.set("off"); renderParent(); };
  }
}

/* ---------- start ---------- */
function initSky() {
  let h = "";
  for (let i = 0; i < 30; i++) h += `<i style="left:${rnd(100)}%;top:${rnd(40)}%"></i>`;
  for (let i = 0; i < 4; i++) h += `<span class="cl" style="top:${8 + i * 9}%;animation-delay:-${rnd(60)}s;animation-duration:${50 + rnd(40)}s"></span>`;
  $("#sky").innerHTML = h;
}
function hashJoin() {
  if (location.hash.indexOf("#rodina-") === 0) {
    const c = cleanCode(location.hash.slice(8));
    if (c.length >= 10) { LOC.family = c; saveLocal(); }
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  }
}

loadAll();
SND.mute = LOC.mute;
hashJoin();
initSky();
heroDraw($("#titleDragon"), 10);
drawEgg($("#nameEgg"), 10);
Sync.onChange = s => {
  const d = $("#syncDot"); d.className = "sync " + (s === "ok" ? "ok" : s === "err" ? "err" : "");
  d.title = "Rodinné ukládání: " + stateText();
  const f = $("#fState"); if (f) f.textContent = stateText();
};
Sync.onData = () => {
  hud(); heroDraw($("#titleDragon"), 10);
  if (screen === "map") renderMap();
  if (screen === "cal") renderCal();
  if (screen === "dex") renderDex();
};
Sync.pull();
document.addEventListener("visibilitychange", () => { if (!document.hidden) Sync.pull(); });
go("title");
}
