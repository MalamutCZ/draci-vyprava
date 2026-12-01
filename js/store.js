// Ukládání postupu: vždy do prohlížeče, volitelně do rodinné databáze (Firebase).
const LS_P = "drak-v2", LS_L = "drak-local";
const P0 = () => ({
  name: "", xp: 0, earned: 0, spent: 0,
  skin: "zeleny", wear: "", owned: ["zeleny"],
  days: {}, caught: {}, words: [], updated: 0
});
let P = P0();
let LOC = { family: "", mute: false, music: false };

function loadAll() {
  try { P = Object.assign(P0(), JSON.parse(localStorage.getItem(LS_P) || "{}")); } catch (e) {}
  try { LOC = Object.assign(LOC, JSON.parse(localStorage.getItem(LS_L) || "{}")); } catch (e) {}
  fixP();
}
function fixP() {
  P.owned = Array.isArray(P.owned) ? P.owned : ["zeleny"];
  if (!P.owned.includes("zeleny")) P.owned.push("zeleny");
  P.words = Array.isArray(P.words) ? P.words : [];
  P.days = P.days && typeof P.days === "object" ? P.days : {};
  P.caught = P.caught && typeof P.caught === "object" ? P.caught : {};
  P.wear = P.wear || "";
}
function saveLocal() {
  try { localStorage.setItem(LS_P, JSON.stringify(P)); } catch (e) {}
  try { localStorage.setItem(LS_L, JSON.stringify(LOC)); } catch (e) {}
}
function save() { P.updated = Date.now(); saveLocal(); Sync.soon(); }
const gems = () => (P.earned || 0) - (P.spent || 0);

function rec(k) {
  const d = (P.days[k] = P.days[k] || {});
  d.am = Array.isArray(d.am) ? d.am : [];
  d.pm = Array.isArray(d.pm) ? d.pm : [];
  return d;
}

// Sloučení dvou postupů (jiné zařízení): nic se neztratí.
function merge(a, b) {
  a = Object.assign(P0(), a || {}); b = Object.assign(P0(), b || {});
  const newer = (a.updated || 0) >= (b.updated || 0) ? a : b;
  const r = Object.assign(P0(), newer);
  r.xp = Math.max(a.xp || 0, b.xp || 0);
  r.earned = Math.max(a.earned || 0, b.earned || 0);
  r.spent = Math.max(a.spent || 0, b.spent || 0);
  r.owned = [...new Set([...(a.owned || []), ...(b.owned || [])])];
  r.days = {};
  for (const k of new Set([...Object.keys(a.days || {}), ...Object.keys(b.days || {})])) {
    const x = (a.days || {})[k] || {}, y = (b.days || {})[k] || {};
    r.days[k] = {
      am: [...new Set([...(x.am || []), ...(y.am || [])])],
      pm: [...new Set([...(x.pm || []), ...(y.pm || [])])]
    };
  }
  r.caught = {};
  for (const k of new Set([...Object.keys(a.caught || {}), ...Object.keys(b.caught || {})])) {
    r.caught[k] = Math.max((a.caught || {})[k] || 0, (b.caught || {})[k] || 0);
  }
  r.updated = Math.max(a.updated || 0, b.updated || 0);
  return r;
}

const Sync = {
  state: "off", t: null, busy: false, onChange: null, onData: null,
  base() { return ((window.DRAK_CONFIG || {}).databaseURL || "").trim().replace(/\/+$/, ""); },
  url() { return this.base() && LOC.family ? this.base() + "/rodiny/" + encodeURIComponent(LOC.family) + ".json" : ""; },
  set(s) { this.state = s; if (this.onChange) this.onChange(s); },
  async pull() {
    const u = this.url(); if (!u) { this.set("off"); return false; }
    try {
      const r = await fetch(u, { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      if (d && typeof d === "object") { P = merge(P, d); fixP(); saveLocal(); if (this.onData) this.onData(); }
      this.set("ok"); return true;
    } catch (e) { this.set("err"); return false; }
  },
  async push() {
    const u = this.url(); if (!u || this.busy) return;
    this.busy = true;
    try {
      await this.pull();
      const r = await fetch(u, { method: "PUT", body: JSON.stringify(P) });
      if (!r.ok) throw new Error(r.status);
      this.set("ok");
    } catch (e) { this.set("err"); }
    this.busy = false;
  },
  soon() { if (!this.url()) return; clearTimeout(this.t); this.t = setTimeout(() => this.push(), 1500); }
};

function newFamilyCode() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = () => Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join("");
  return "DRAK-" + part() + "-" + part();
}
function cleanCode(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20); }

function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(P)))); }
function importCode(s) {
  const d = JSON.parse(decodeURIComponent(escape(atob(String(s).trim()))));
  if (!d || typeof d !== "object") throw new Error("bad");
  P = merge(P, d); fixP(); save();
}
