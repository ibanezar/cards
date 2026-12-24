/* ===========================================================
   Skupna koda strani zbirke, orodij in menjave: shramba, cene, zbirka, oblike zapisa.
   Naloži se za data/cards.js, data/prices.js in js/alerts.js, pred js/app.js ali js/tools.js.
   =========================================================== */

const CATEGORIES = {
  sport: { label: "Šport", emoji: "⚽" },
  pokemon: { label: "Pokémon", emoji: "⚡" },
  yugioh: { label: "Yu-Gi-Oh!", emoji: "🐉" },
  ostalo: { label: "Ostalo", emoji: "✨" },
};

const LS = {
  local: "cards_local",         // uporabnikovi vnosi
  hidden: "cards_hidden",       // skriti/izbrisani osnovni vnosi (id-ji)
  overrides: "cards_overrides", // urejeni osnovni vnosi (id -> polja)
  theme: "cards_theme",
  alerts: "cards_alerts",       // cenovna opozorila (id -> { above, below, start, ack })
  live: "cards_live",           // sveže cene lastnih vnosov s TCGdex (id -> { p, at })
  dup: "cards_dup_asked",       // že odgovorjena vprašanja o dvojnikih (id-ji)
  trader: "cards_trader",       // ime in nastavitve seznama za menjavo
};

const COND_FACTOR = window.COND_FACTOR || { NM: 1, LP: 0.85, MP: 0.7, HP: 0.5, DMG: 0.35 };
const PRICES = window.PRICES || {};
const HISTORY = window.HISTORY || [];
const META = window.PRICEMETA || {};
const USD_EUR = (META.fx && META.fx.usdEur) || 0.85;

const eur = new Intl.NumberFormat("sl-SI", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
const usd = new Intl.NumberFormat("sl-SI", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- shramba ---------- */
function loadJSON(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    alert("Shramba je polna – poskusi izbrisati kakšno kartico ali fotografijo.");
  }
}

/* ---------- cene: povprečje čim več virov ----------
   prices: [{ key, source, value, cur: "EUR"|"USD", url?, info? }]
   Vrednost kartice = povprečje virov (info:true so samo prikazani) × faktor stanja.
   Brez virov velja ročno vpisan value.                                              */
function toEur(p) { return p.cur === "USD" ? p.value * USD_EUR : p.value; }
function priceList(card) {
  return (Array.isArray(card.prices) ? card.prices : [])
    .map((p) => ({ ...p, value: Number(p.value) }))
    .filter((p) => Number.isFinite(p.value) && p.value >= 0)
    .map((p) => ({ ...p, eur: toEur(p) }));
}
function priceStats(card) {
  const all = priceList(card);
  const list = all.filter((p) => !p.info);
  if (!list.length) return null;
  const vals = list.map((p) => p.eur);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return { list, all, avg, min: Math.min(...vals), max: Math.max(...vals) };
}
function baseUnit(card) { // cena na kos, brez stanja
  const st = priceStats(card);
  return st ? st.avg : Number(card.value) || 0;
}
function factorOf(card) { return COND_FACTOR[card.condition] ?? 1; }
function unitValue(card) { return baseUnit(card) * factorOf(card); }
function qtyOf(card) { return Math.max(1, parseInt(card.qty, 10) || 1); }
function lineValue(card) { return unitValue(card) * qtyOf(card); }

/* ---------- združena zbirka ---------- */
function getCollection() {
  const base = (window.CARDS || []).map((c) => ({ ...c, prices: PRICES[c.id] ?? c.prices, _source: "base" }));
  const hidden = new Set(loadJSON(LS.hidden, []));
  const overrides = loadJSON(LS.overrides, {});
  const live = loadJSON(LS.live, {});
  const local = loadJSON(LS.local, []).map((c) => ({ ...c, prices: c.prices === null ? null : (live[c.id] && live[c.id].p) || c.prices, _source: "local" }));
  const fromBase = base
    .filter((c) => !hidden.has(c.id))
    .map((c) => (overrides[c.id] ? { ...c, ...overrides[c.id] } : c));
  return [...fromBase, ...local];
}

/* Spremeni posamezna polja kartice (osnovna gre v overrides, lastna v local); null polje izprazni. */
function patchCard(id, fields) {
  const local = loadJSON(LS.local, []);
  const i = local.findIndex((c) => c.id === id);
  if (i >= 0) {
    local[i] = { ...local[i], ...fields };
    saveJSON(LS.local, local);
  } else {
    const ov = loadJSON(LS.overrides, {});
    ov[id] = { ...(ov[id] || {}), ...fields };
    saveJSON(LS.overrides, ov);
  }
}
function parseMoney(s) { // "1.234,50", "12,5" ali "12.5"; prazno ali neveljavno = null
  let t = String(s ?? "").replace(/[€\s\u00a0]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  return Math.round(Number(t) * 100) / 100;
}
const moneyInput = (n) => (n == null ? "" : Number(n).toFixed(2).replace(".", ","));

/* nakupna cena */
const paidOf = (c) => (c.paid === null || c.paid === undefined || c.paid === "" ? null : Number(c.paid));
function gainOf(c) { // dobiček za vse kose; null, če nakupna cena ni vpisana
  const p = paidOf(c);
  return p === null ? null : (unitValue(c) - p) * qtyOf(c);
}
/* za menjavo: vpisano število, sicer vsi kosi razen enega */
function offerOf(c) {
  const q = qtyOf(c);
  return Math.min(q, Math.max(0, c.offer === null || c.offer === undefined ? q - 1 : parseInt(c.offer, 10) || 0));
}

/* seti: ista pravila ima key_of() v tools/build_sets.py */
const tcgOf = (c) => c.tcg || (c.refs && c.refs.tcgdex) || null;
const slugOf = (s) => String(s).toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
function setKey(c) {
  const t = tcgOf(c);
  return t ? `${t[0]}-${t[1].slice(0, t[1].lastIndexOf("-"))}`.toLowerCase() : slugOf(`${c.category}-${c.set || ""}`);
}

/* cene lastnih vnosov, ki so vezani na TCGdex (npr. želje s strani setov): največ enkrat na dan */
async function refreshLive(force) {
  const cards = loadJSON(LS.local, []).filter((c) => Array.isArray(c.tcg));
  const live = loadJSON(LS.live, {});
  const keep = Object.fromEntries(cards.filter((c) => live[c.id]).map((c) => [c.id, live[c.id]]));
  let changed = Object.keys(keep).length !== Object.keys(live).length;
  for (const c of cards) {
    if (!force && keep[c.id] && Date.now() - keep[c.id].at < 20 * 3600e3) continue;
    try {
      const p = await CardAlerts.fetchTcg(c.tcg);
      if (p.length) { keep[c.id] = { p, at: Date.now() }; changed = true; }
    } catch { /* brez povezave ostane prejšnja cena */ }
  }
  if (changed) saveJSON(LS.live, keep);
  return changed;
}

/* opozorila: stanje vsake kartice z vpisano mejo */
function alertStates(col = getCollection()) {
  const al = loadJSON(LS.alerts, {});
  let dirty = false;
  const out = [];
  for (const [id, a] of Object.entries(al)) {
    const card = col.find((c) => c.id === id);
    if (!card) continue;
    const price = unitValue(card);
    const hit = CardAlerts.evaluate(a, price);
    if (!hit && a.ack) { a.ack = null; dirty = true; } // cena je spet med mejama: naslednji prehod javimo znova
    out.push({ card, a, price, hit, fresh: !!hit && hit !== a.ack });
  }
  if (dirty) saveJSON(LS.alerts, al);
  return out;
}
function setAlert(id, fields) {
  const al = loadJSON(LS.alerts, {});
  const card = findCard(id);
  const n = { ...(al[id] || { start: card ? Math.round(unitValue(card) * 100) / 100 : null, at: new Date().toISOString().slice(0, 10) }), ...fields, ack: null };
  if (n.above == null && n.below == null) delete al[id]; else al[id] = n;
  saveJSON(LS.alerts, al);
  mirrorAlerts();
}
function ackAlerts() {
  const al = loadJSON(LS.alerts, {});
  for (const s of alertStates()) if (s.hit) al[s.card.id].ack = s.hit;
  saveJSON(LS.alerts, al);
}
/* service worker nima dostopa do localStorage, zato dobi prepis v Cache Storage */
function mirrorAlerts() {
  if (!("caches" in window)) return Promise.resolve();
  const list = alertStates().map(({ card, a }) => ({
    id: card.id, name: card.name, above: a.above ?? null, below: a.below ?? null, factor: factorOf(card),
    value: Number(card.value) || 0, manual: card.prices === null, tcg: card._source === "local" ? card.tcg || null : null,
  }));
  return CardAlerts.put("alerts", list).catch(() => {});
}
function findCard(id) { return getCollection().find((c) => c.id === id); }

/* ---------- oblike zapisa ---------- */
function normalizeCat(cat) { return Object.prototype.hasOwnProperty.call(CATEGORIES, cat) ? cat : "ostalo"; }
function fmtDate(iso) {
  if (!iso) return "";
  const [, m, d] = iso.split("-").map(Number);
  return `${d}. ${m}.`;
}
function fmtDateLong(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${m}. ${y}`;
}
function signed(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + eur.format(Math.abs(n)); }
function cardsWord(n) { const r = n % 100; return r === 1 ? "kartica" : r === 2 ? "kartici" : r === 3 || r === 4 ? "kartice" : "kartic"; }

/* ---------- slike ---------- */
function imgSrc(card) {
  if (card.image) return card.image;
  return placeholder(normalizeCat(card.category));
}
// če slika ne naloži, pokaži vzorčno sliko kategorije
function withImageFallback(img, cat) {
  img.addEventListener("error", () => {
    const ph = placeholder(cat);
    if (!img.src.endsWith(ph)) img.src = ph;
  }, { once: true });
}
function placeholder(cat) {
  const map = { sport: "images/sample-sport.svg", pokemon: "images/sample-pokemon.svg", yugioh: "images/sample-yugioh.svg", ostalo: "images/sample-ostalo.svg" };
  return map[cat] || map.ostalo;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

/* ---------- tema ---------- */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  saveJSON(LS.theme, theme);
}
function initTheme() {
  const saved = loadJSON(LS.theme, null);
  if (saved) document.documentElement.setAttribute("data-theme", saved);
}

/* ---------- seznam za menjavo: povezava ----------
   Vse je v delu povezave za #, zato seznam ne gre na noben strežnik.
   { v:1, n:ime, p:1 če so cene, d:datum, o:[ponujam], w:[iščem] }
   kartica = [id, količina, stanje] za kartice iz data/cards.js ali { n, s, k, l, r, q, e, i } za lastne vnose. */
function tradeItem(c, q) {
  if (c._source === "base") return [c.id, q, c.condition || ""];
  const o = { n: c.name, s: c.set, k: c.number, l: c.lang, r: c.rarity, g: c.category, q, e: Math.round(unitValue(c) * 100) / 100 };
  if (/^https:\/\//.test(c.image || "")) o.i = c.image;
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== ""));
}
function encodeTrade(data) {
  const b = new TextEncoder().encode(JSON.stringify(data));
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeTrade(str) { // vrne null, če povezava ni veljavna; podatki so tuji, zato vse omejimo
  try {
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (!d || d.v !== 1) return null;
    const txt = (s, n) => (typeof s === "string" || typeof s === "number" ? String(s).slice(0, n) : "");
    const base = new Map((window.CARDS || []).map((c) => [c.id, c]));
    const one = (x) => {
      if (Array.isArray(x)) {
        const c = base.get(x[0]);
        if (!c) return null;
        const card = { ...c, prices: PRICES[c.id] ?? c.prices, condition: COND_FACTOR[x[2]] !== undefined ? x[2] : undefined };
        return { name: c.name, set: c.set, number: c.number, lang: c.lang, rarity: c.rarity, category: c.category, condition: card.condition, image: c.image, q: Math.min(99, Math.max(1, parseInt(x[1], 10) || 1)), value: unitValue(card) };
      }
      if (!x || typeof x !== "object" || !x.n) return null;
      return { name: txt(x.n, 120), set: txt(x.s, 80), number: txt(x.k, 30), lang: txt(x.l, 5), rarity: txt(x.r, 60), category: normalizeCat(x.g),
        image: /^https:\/\/[\w./%+-]+$/.test(x.i || "") ? x.i : "", q: Math.min(99, Math.max(1, parseInt(x.q, 10) || 1)), value: Number(x.e) > 0 ? Number(x.e) : 0 };
    };
    const list = (a) => (Array.isArray(a) ? a.slice(0, 300).map(one).filter(Boolean) : []);
    return { name: txt(d.n, 40), prices: !!d.p, date: /^\d{4}-\d\d-\d\d$/.test(d.d) ? d.d : "", offers: list(d.o), wants: list(d.w) };
  } catch { return null; }
}
async function shareText(title, text, url) { // vrne, kaj se je zgodilo, za obvestilo
  if (navigator.share) {
    try { await navigator.share({ title, text, ...(url ? { url } : {}) }); return "Poslano."; }
    catch (e) { if (e.name === "AbortError") return ""; }
  }
  return copyText(url ? `${text}\n${url}` : text);
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return "Kopirano. Prilepi v sporočilo."; }
  catch { window.prompt("Kopiraj:", t); return ""; }
}
function toast(msg) {
  const t = $("#toast");
  if (!t || !msg) return;
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("on"), 2600);
}
