/* ===========================================================
   Moja zbirka kartic — logika aplikacije
   - Osnovna zbirka:  window.CARDS   (data/cards.js, ureja Claude)
   - Cene + zgodovina: window.PRICES / PRICEMETA / HISTORY (data/prices.js, ustvari tools/refresh_prices.py)
   - Lokalni dodatki: localStorage (kar dodaš v aplikaciji na telefonu)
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
  const local = loadJSON(LS.local, []).map((c) => ({ ...c, _source: "local" }));
  const fromBase = base
    .filter((c) => !hidden.has(c.id))
    .map((c) => (overrides[c.id] ? { ...c, ...overrides[c.id] } : c));
  return [...fromBase, ...local];
}

/* ---------- stanje prikaza ---------- */
const state = { filter: "all", search: "", sort: "added", f: { set: "", rarity: "", lang: "" }, visible: [] };

function normalizeCat(cat) { return CATEGORIES[cat] ? cat : "ostalo"; }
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

/* ---------- zgodovina ---------- */
function histPair() {
  // zadnja meritev proti točki ~30 dni prej (najmanj 7 dni), sicer proti prejšnji
  if (HISTORY.length < 2) return null;
  const last = HISTORY[HISTORY.length - 1];
  const day = (iso) => Date.parse(iso + "T00:00:00Z") / 86400000;
  let best = null;
  for (const h of HISTORY.slice(0, -1)) {
    const age = day(last.d) - day(h.d);
    if (age >= 7 && (!best || Math.abs(age - 30) < Math.abs(day(last.d) - day(best.d) - 30))) best = h;
  }
  return [best || HISTORY[HISTORY.length - 2], last];
}
function cardDelta(id) {
  const pair = histPair();
  if (!pair) return null;
  const a = pair[0].c && pair[0].c[id], b = pair[1].c && pair[1].c[id];
  if (a == null || b == null) return null;
  return { diff: b - a, from: pair[0].d };
}

function renderHistory() {
  const panel = $("#historyPanel");
  if (!HISTORY.length) { panel.classList.add("hidden"); return; }
  panel.classList.remove("hidden");
  const last = HISTORY[HISTORY.length - 1];
  const chart = $("#historyChart"), note = $("#historyNote"), movers = $("#movers");
  movers.innerHTML = "";
  if (HISTORY.length < 2) {
    chart.innerHTML = "";
    note.textContent = `Zgodovina se je začela ${fmtDateLong(last.d)} (${eur.format(last.t)}). Graf se izriše po naslednji tedenski osvežitvi cen.`;
    return;
  }
  const W = 600, H = 220, L = 12, R = 12, T = 22, B = 36;
  const vals = HISTORY.map((h) => h.t);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 0.5) { const mid = (hi + lo) / 2; lo = mid - 0.5; hi = mid + 0.5; }
  const pad = (hi - lo) * 0.2; lo -= pad; hi += pad;
  const x = (i) => L + (i * (W - L - R)) / (HISTORY.length - 1);
  const y = (v) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const pts = HISTORY.map((h, i) => [x(i), y(h.t)]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const area = `${L},${H - B} ${line} ${x(HISTORY.length - 1)},${H - B}`;
  // odseki, ki segajo v ocenjene točke, so črtkani
  const segs = pts.slice(1).map((p, i) => {
    const est = HISTORY[i].est || HISTORY[i + 1].est;
    return `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${p[0]}" y2="${p[1]}" class="ch-seg${est ? " est" : ""}"/>`;
  }).join("");
  const dots = pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === pts.length - 1 ? 7 : 5}" class="ch-dot${i === pts.length - 1 ? " last" : ""}${HISTORY[i].est ? " est" : ""}"><title>${fmtDateLong(HISTORY[i].d)}: ${eur.format(HISTORY[i].t)}${HISTORY[i].est ? " (ocena)" : ""}</title></circle>`).join("");
  const labels = [0, HISTORY.length - 1].map((i) =>
    `<text x="${x(i)}" y="${H - 10}" text-anchor="${i === 0 ? "start" : "end"}" class="ch-lbl">${fmtDate(HISTORY[i].d)}</text>`).join("");
  const lastLbl = `<text x="${pts[pts.length - 1][0]}" y="${Math.max(14, pts[pts.length - 1][1] - 14)}" text-anchor="end" class="ch-val">${eur.format(last.t)}</text>`;
  chart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Vrednost zbirke skozi čas">
    <polygon points="${area}" class="ch-area"/>${segs}${dots}${labels}${lastLbl}</svg>`;
  const first = HISTORY[0];
  const nEst = HISTORY.filter((h) => h.est).length;
  note.textContent = `Od ${fmtDateLong(first.d)}: ${signed(last.t - first.t)} (${HISTORY.length} točk, osvežitev vsak ponedeljek).` +
    (nEst ? ` Črtkane točke so OCENA: današnje cene, preračunane z mesečno zgodovino PriceCharting (druga dva vira zgodovine nimata).` : "");

  // največje spremembe od prejšnje osvežitve
  const pair = histPair();
  const names = Object.fromEntries(getCollection().map((c) => [c.id, c.name]));
  const ch = Object.keys(pair[1].c || {})
    .map((id) => ({ id, d: cardDelta(id) }))
    .filter((o) => o.d && Math.abs(o.d.diff) >= 0.005 && names[o.id])
    .sort((a, b) => Math.abs(b.d.diff) - Math.abs(a.d.diff))
    .slice(0, 3);
  movers.innerHTML = ch.length
    ? `<li class="movers-h">Največje spremembe od ${fmtDate(pair[0].d)}${pair[0].est ? " (ocena)" : ""}</li>` +
      ch.map((o) => `<li><span>${o.d.diff > 0 ? "▲" : "▼"} ${escapeHtml(names[o.id])}</span><b class="${o.d.diff > 0 ? "up" : "down"}">${signed(o.d.diff)}</b></li>`).join("")
    : "";
}

/* ---------- izris ---------- */
function render() {
  const all = getCollection();
  const owned = all.filter((c) => !c.wish);
  const wishes = all.filter((c) => c.wish);

  // Dashboard
  const total = owned.reduce((s, c) => s + lineValue(c), 0);
  const pieces = owned.reduce((s, c) => s + qtyOf(c), 0);
  $("#totalValue").textContent = eur.format(total);
  $("#totalCount").textContent = pieces === owned.length ? pieces : `${pieces} (${owned.length} različnih)`;

  const top = owned.slice().sort((a, b) => unitValue(b) - unitValue(a))[0];
  $("#statTop").classList.toggle("hidden", !top);
  $("#statAvg").classList.toggle("hidden", !top);
  if (top) {
    $("#statTopV").textContent = `${top.name || "?"} · ${eur.format(unitValue(top))}`;
    $("#statAvgV").textContent = eur.format(pieces ? total / pieces : 0);
  }
  const pair = histPair();
  $("#statDelta").classList.toggle("hidden", !pair);
  if (pair) {
    const d = pair[1].t - pair[0].t;
    const pct = pair[0].t ? (d / pair[0].t) * 100 : 0;
    $("#statDeltaK").textContent = `${d >= 0 ? "📈" : "📉"} Od ${fmtDate(pair[0].d)}${pair[0].est ? " (ocena)" : ""}`;
    $("#statDeltaV").innerHTML = `<span class="${d > 0 ? "up" : d < 0 ? "down" : ""}">${signed(d)} (${d >= 0 ? "+" : "−"}${Math.abs(pct).toFixed(1).replace(".", ",")} %)</span>`;
  }
  const pd = $("#priceDate");
  pd.textContent = META.updated
    ? `Cene osvežene ${fmtDateLong(META.updated)} · 1 $ = ${USD_EUR.toFixed(4).replace(".", ",")} € (${(META.fx && META.fx.source) || "ocena"})`
    : "";

  // Kategorije
  for (const cat of Object.keys(CATEGORIES)) {
    const items = owned.filter((c) => normalizeCat(c.category) === cat);
    const sum = items.reduce((s, c) => s + lineValue(c), 0);
    const n = items.reduce((s, c) => s + qtyOf(c), 0);
    $(`[data-catvalue="${cat}"]`).textContent = eur.format(sum);
    $(`[data-catcount="${cat}"]`).textContent = `${n} ${n === 1 ? "kartica" : n === 2 ? "kartici" : "kartic"}`;
  }
  $("#wishCount").textContent = wishes.length ? `(${wishes.length})` : "";

  renderHistory();
  renderTop(owned);

  // Bazen za izbrani zavihek
  const pool = state.filter === "wish" ? wishes
    : state.filter === "all" ? owned
    : owned.filter((c) => normalizeCat(c.category) === state.filter);
  buildFilterOptions(pool);

  let list = pool.slice();
  if (state.f.set) list = list.filter((c) => (c.set || "") === state.f.set);
  if (state.f.rarity) list = list.filter((c) => (c.rarity || "") === state.f.rarity);
  if (state.f.lang) list = list.filter((c) => (c.lang || "") === state.f.lang);
  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter((c) =>
      [c.name, c.set, c.number, c.rarity, c.notes].filter(Boolean).join(" ").toLowerCase().includes(q));
  }
  switch (state.sort) {
    case "value-desc": list.sort((a, b) => unitValue(b) - unitValue(a)); break;
    case "value-asc": list.sort((a, b) => unitValue(a) - unitValue(b)); break;
    case "name": list.sort((a, b) => (a.name || "").localeCompare(b.name || "", "sl")); break;
    case "set": list.sort((a, b) => (a.set || "").localeCompare(b.set || "", "sl") || (a.number || "").localeCompare(b.number || "")); break;
    default: list.sort((a, b) => String(b.addedAt || "").localeCompare(String(a.addedAt || "")));
  }

  state.visible = list.map((c) => c.id);
  const grid = $("#grid");
  grid.innerHTML = "";
  for (const card of list) grid.appendChild(cardEl(card));
  $("#emptyState").classList.toggle("hidden", list.length > 0);
  $("#emptyState .empty-title").textContent = state.filter === "wish" ? "Seznam želja je prazen" : "Ni kartic v tem pogledu";
}

function renderTop(owned) {
  const panel = $("#topPanel");
  const top = owned.slice().sort((a, b) => unitValue(b) - unitValue(a)).slice(0, 5);
  panel.classList.toggle("hidden", owned.length < 3);
  $("#topList").innerHTML = "";
  top.forEach((c, i) => {
    const li = document.createElement("li");
    li.tabIndex = 0;
    li.innerHTML = `<span class="top-rank">${i + 1}</span>
      <img src="${escapeHtml(imgSrc(c))}" alt="" loading="lazy" referrerpolicy="no-referrer" />
      <span class="top-name">${escapeHtml(c.name)}<small>${escapeHtml(c.set || "")}</small></span>
      <b class="top-val">${eur.format(unitValue(c))}</b>`;
    withImageFallback($("img", li), normalizeCat(c.category));
    const open = () => openDetail(c, owned.map((x) => x.id));
    li.addEventListener("click", open);
    li.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
    $("#topList").appendChild(li);
  });
}

function buildFilterOptions(pool) {
  const mk = (id, label, values, cur) => {
    const sel = $(id);
    const uniq = [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "sl"));
    sel.innerHTML = `<option value="">${label}: vse</option>` +
      uniq.map((v) => `<option value="${escapeHtml(v)}"${v === cur ? " selected" : ""}>${escapeHtml(v)}</option>`).join("");
    if (cur && !uniq.includes(cur)) sel.value = "";
  };
  mk("#fSet", "Set", pool.map((c) => c.set), state.f.set);
  mk("#fRarity", "Redkost", pool.map((c) => c.rarity), state.f.rarity);
  mk("#fLang", "Jezik", pool.map((c) => c.lang), state.f.lang);
  const active = Object.values(state.f).filter(Boolean).length;
  $("#filtersSummary").textContent = active ? `Filtri (${active} aktivni)` : "Filtri";
  $("#filters").classList.toggle("has-active", active > 0);
}

function cardEl(card) {
  const cat = normalizeCat(card.category);
  const q = qtyOf(card);
  const el = document.createElement("article");
  el.className = `card cat-${cat}`;
  el.tabIndex = 0;
  const d = cardDelta(card.id);
  el.innerHTML = `
    <div class="card-imgwrap">
      <img class="card-img" src="${escapeHtml(imgSrc(card))}" alt="${escapeHtml(card.name || "kartica")}" loading="lazy" referrerpolicy="no-referrer" />
      ${q > 1 ? `<span class="card-qty">×${q}</span>` : ""}
      ${card.condition ? `<span class="card-cond">${escapeHtml(card.condition)}</span>` : ""}
    </div>
    <div class="card-body">
      <div class="card-name">${escapeHtml(card.name || "Neimenovana")}</div>
      <div class="card-meta">
        <span class="card-value">${eur.format(q > 1 ? lineValue(card) : unitValue(card))}</span>
        ${d && Math.abs(d.diff) >= 0.005 ? `<span class="card-delta ${d.diff > 0 ? "up" : "down"}">${d.diff > 0 ? "▲" : "▼"}</span>` : ""}
        <span class="badge">${card.lang ? escapeHtml(card.lang) + " · " : ""}${CATEGORIES[cat].emoji}</span>
      </div>
    </div>`;
  withImageFallback($(".card-img", el), cat);
  const open = () => openDetail(card, state.visible);
  el.addEventListener("click", open);
  el.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
  return el;
}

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

/* ---------- podrobnosti ---------- */
let detailIds = [];
let detailId = null;
const BAR_COLORS = ["#00e5ff", "#ff2e93", "#22ff88", "#ffd60a", "#ff7a1a", "#9b5cff", "#ff3b3b"];

function findCard(id) { return getCollection().find((c) => c.id === id); }

function openDetail(card, ids) {
  detailIds = ids && ids.length ? ids : [card.id];
  showDetail(card.id);
  $("#detailModal").classList.remove("hidden");
}
function stepDetail(dir) {
  if (detailIds.length < 2) return;
  const i = detailIds.indexOf(detailId);
  const next = detailIds[(i + dir + detailIds.length) % detailIds.length];
  showDetail(next);
}
function priceRowsHtml(st, card) {
  const infos = priceList(card).filter((p) => p.info);
  const max = st.max || 1;
  const nat = (p) => (p.cur === "USD" ? `${usd.format(p.value)} ≈ ${eur.format(p.eur)}` : eur.format(p.eur));
  const link = (p) => {
    const name = escapeHtml(p.source || "Vir");
    return /^https?:\/\//.test(p.url || "")
      ? `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${name}</a>` : `<span class="p-src">${name}</span>`;
  };
  const rows = st.list.map((p, i) => {
    const w = Math.max(6, Math.round((p.eur / max) * 100));
    return `<div class="price-row" style="--w:${w}%;--bar:${BAR_COLORS[i % BAR_COLORS.length]}">${link(p)}<span class="p-val">${nat(p)}</span></div>`;
  }).join("");
  const range = st.list.length > 1 ? `<p class="price-range">Razpon: ${eur.format(st.min)} – ${eur.format(st.max)}</p>` : "";
  const infoRows = infos.length
    ? `<p class="price-range">Samo informativno (ne šteje v povprečje):</p>` +
      infos.map((p) => `<div class="price-info"><span>${link(p)}</span><span>${nat(p)}</span></div>`).join("") : "";
  return `<div class="prices"><h3>Viri cen</h3>${rows}
    <div class="price-avg"><span>Povprečje</span><span class="p-val">${eur.format(st.avg)}</span></div>${range}${infoRows}</div>`;
}

/* Več o ceni: povprečja in ponudbe (Cardmarket), ocenjene kartice, pogostost prodaj in leto dni cen (PriceCharting).
   Podatki so v polju x posameznega vira (tools/refresh_prices.py); česar ni, se ne prikaže. */
const PER_SL = { day: "na dan", week: "na teden", month: "na mesec", year: "na leto" };
function salesText([n, per]) {
  const r = n % 100;
  return `${n} ${r === 1 ? "prodaja" : r === 2 ? "prodaji" : r === 3 || r === 4 ? "prodaje" : "prodaj"} ${PER_SL[per] || ""}`;
}
function trendOf(card) { // ista previdna primerjava kot v dnevniku: teden in trend morata kazati isto smer
  const cm = priceList(card).find((p) => p.key === "cardmarket" && p.x && p.x.avg7 && p.x.avg30);
  if (!cm) return null;
  const a = cm.x.avg7 / cm.x.avg30 - 1, b = cm.value / cm.x.avg30 - 1;
  return a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b;
}
function monthChart(m) {
  const W = 320, H = 110, T = 20, B = 22, S = 6;
  const v = m.map((x) => x[1] * USD_EUR), hi = Math.max(...v), lo = Math.min(...v), span = hi - lo || hi || 1;
  const x = (i) => S + (i * (W - 2 * S)) / (m.length - 1), y = (n) => T + ((hi - n) / span) * (H - T - B);
  const pts = v.map((n, i) => `${x(i).toFixed(1)},${y(n).toFixed(1)}`).join(" ");
  const mon = (iso) => { const [yy, mm] = iso.split("-").map(Number); return `${mm}/${yy}`; };
  const hiI = v.indexOf(hi), anc = hiI === 0 ? "start" : hiI === v.length - 1 ? "end" : "middle";
  return `<svg viewBox="0 0 ${W} ${H}" class="mchart" role="img" aria-label="Cena po mesecih: od ${eur.format(v[0])} do ${eur.format(v[v.length - 1])}, najvišja ${eur.format(hi)}, najnižja ${eur.format(lo)}">
    <polygon points="${x(0)},${H - B} ${pts} ${x(v.length - 1)},${H - B}"/><polyline points="${pts}"/>
    <circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="4.5"/>
    <text x="${x(hiI)}" y="12" text-anchor="${anc}">${eur.format(hi)}</text>
    <text x="${S}" y="${H - 6}">${mon(m[0][0])}</text><text x="${W - S}" y="${H - 6}" text-anchor="end">${mon(m[m.length - 1][0])}</text></svg>
    <p class="pm-note">Najnižja ${eur.format(lo)}, najvišja ${eur.format(hi)}.</p>`;
}
function priceMoreHtml(card) {
  const by = Object.fromEntries(priceList(card).map((p) => [p.key, p]));
  const cm = by.cardmarket || {}, tp = by.tcgplayer || {}, pc = by.pricecharting || {};
  const cx = cm.x || {}, tx = tp.x || {}, px = pc.x || {};
  const tile = (k, v, sub) => `<div class="pm-tile"><span>${k}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const E = (n) => eur.format(n), U = (n) => eur.format(n * USD_EUR);
  const blocks = [];
  const t = trendOf(card);
  if (t !== null) {
    const w = t >= 0.05 ? ["up", "▲ Cena raste"] : t <= -0.05 ? ["down", "▼ Cena pada"] : ["flat", "● Cena je mirna"];
    blocks.push(`<p class="pm-trend ${w[0]}">${w[1]}${Math.abs(t) >= 0.05 ? ` <b>${t > 0 ? "+" : "−"}${Math.abs(t * 100).toFixed(0)} %</b>` : ""}<small>zadnjih 7 dni proti zadnjim 30</small></p>`);
  }
  const eu = [cx.low && tile("Najnižja ponudba", E(cx.low)), cx.avg1 && tile("Zadnji dan", E(cx.avg1)), cx.avg7 && tile("7 dni", E(cx.avg7)), cx.avg30 && tile("30 dni", E(cx.avg30))].filter(Boolean);
  if (eu.length) blocks.push(`<h4>Evropa · Cardmarket</h4><div class="pm-grid">${eu.join("")}</div>`);
  const us = [tx.low && tile("Najnižja ponudba", U(tx.low)), tx.mid && tile("Srednja ponudba", U(tx.mid)), px.vol && tile("Kako pogosto se proda", salesText(px.vol)).replace("pm-tile", "pm-tile wide")].filter(Boolean);
  if (us.length) blocks.push(`<h4>ZDA</h4><div class="pm-grid">${us.join("")}</div>`);
  if (px.m && px.m.length > 2) blocks.push(`<h4>Cena po mesecih · PriceCharting</h4>${monthChart(px.m)}`);
  const g = px.g || {}, order = ["8", "9", "9.5", "10"].filter((k) => g[k]);
  if (order.length) {
    const x = (k) => { const r = g[k] / pc.value; return r >= 1.95 ? `${Math.round(r)}× negradirana` : ""; };
    blocks.push(`<h4>Če bi bila ocenjena</h4><div class="pm-grid">${order.map((k) => tile(k === "10" ? "PSA 10" : `Ocena ${k.replace(".", ",")}`, U(g[k]), x(k))).join("")}</div>
      <p class="pm-note">Vrednost ocenjenih izvodov te kartice (PriceCharting), brez stroška ocenjevanja. Redke prodaje lahko ceno močno premaknejo.</p>`);
  }
  if (!blocks.length) return "";
  const at = [cm.at, tp.at, pc.at].filter(Boolean).sort()[0];
  return `<section class="price-more"><h3>Več o ceni</h3>${blocks.join("")}${at ? `<p class="pm-note">Podatki z dne ${fmtDateLong(at)}. Ameriške cene so preračunane po tečaju ECB.</p>` : ""}</section>`;
}

function showDetail(id) {
  const card = findCard(id);
  if (!card) return;
  detailId = id;
  const cat = normalizeCat(card.category);
  const st = priceStats(card);
  const q = qtyOf(card);
  const f = factorOf(card);
  const d = cardDelta(card.id);
  const rows = [
    ["Kategorija", `${CATEGORIES[cat].emoji} ${CATEGORIES[cat].label}`],
    card.set ? ["Set", card.set + (card.number ? ` (${card.number})` : "")] : card.number ? ["Številka", card.number] : null,
    card.rarity ? ["Redkost", card.rarity] : null,
    card.lang ? ["Jezik", card.lang] : null,
    card.edition ? ["Izdaja", card.edition] : null,
    card.condition ? ["Stanje", card.condition] : null,
    q > 1 ? ["Količina", `${q} kosov`] : null,
    card.year ? ["Leto", card.year] : null,
    card.addedAt ? ["Dodano", fmtDateLong(card.addedAt)] : null,
  ].filter(Boolean);

  const hint = [
    st ? `Povprečje ${st.list.length} ${st.list.length === 1 ? "vira" : "virov"}` : "Ročno vpisana ocena",
    f !== 1 ? `stanje ${card.condition}: cena ×${String(f).replace(".", ",")} (ocena)` : "",
  ].filter(Boolean).join(" · ");

  $("#detailContent").innerHTML = `
    <div class="detail-topbar">
      <button class="detail-nav prev" data-nav="-1" aria-label="Prejšnja kartica">‹</button>
      <button class="detail-nav next" data-nav="1" aria-label="Naslednja kartica">›</button>
      <button class="detail-close" data-close-detail aria-label="Zapri">✕</button>
    </div>
    <div class="detail-hero cat-${cat}">
      <img class="detail-img" id="detailImg" src="${escapeHtml(imgSrc(card))}" alt="${escapeHtml(card.name || "")}" referrerpolicy="no-referrer" />
      <p class="zoom-hint">tapni sliko za povečavo</p>
    </div>
    <div class="detail-body">
      <h2 class="detail-title">${escapeHtml(card.name || "Neimenovana")}
        ${card._source === "local" ? '<span class="tag-local">lokalno</span>' : ""}
        ${card.wish ? '<span class="tag-local wish">❤ želja</span>' : ""}</h2>
      <div class="detail-value">${eur.format(unitValue(card))}</div>
      ${q > 1 ? `<span class="detail-total">× ${q} = <b>${eur.format(lineValue(card))}</b></span>` : ""}
      <p class="detail-valuehint">${escapeHtml(hint)}</p>
      ${d && Math.abs(d.diff) >= 0.005 ? `<p class="detail-delta ${d.diff > 0 ? "up" : "down"}">${d.diff > 0 ? "▲" : "▼"} ${signed(d.diff)} od ${fmtDate(d.from)}</p>` : ""}
      ${st ? priceRowsHtml(st, card) : ""}
      ${priceMoreHtml(card)}
      <div class="detail-rows">
        ${rows.map(([k, v]) => `<div class="detail-row"><span class="k">${k}</span><span class="v">${escapeHtml(v)}</span></div>`).join("")}
      </div>
      ${card.notes ? `<p class="detail-notes">${escapeHtml(card.notes)}</p>` : ""}
      <div class="detail-actions">
        <button class="btn btn-ghost" id="detailEdit">Uredi</button>
        <button class="btn btn-ghost" id="detailShare">Deli</button>
        <button class="btn btn-ghost" data-close-detail>Zapri</button>
      </div>
    </div>`;
  const root = $("#detailContent");
  root.scrollTop = 0;
  withImageFallback($("#detailImg"), cat);
  $$("[data-close-detail]", root).forEach((b) => b.addEventListener("click", closeDetail));
  $$("[data-nav]", root).forEach((b) => {
    b.addEventListener("click", () => stepDetail(Number(b.dataset.nav)));
    b.classList.toggle("hidden", detailIds.length < 2);
  });
  $("#detailImg").addEventListener("click", () => openLightbox($("#detailImg").src, card.name));
  $("#detailEdit").addEventListener("click", () => { closeDetail(); openForm(card); });
  $("#detailShare").addEventListener("click", () => shareCard(card));
}
function closeDetail() { $("#detailModal").classList.add("hidden"); }

async function shareCard(card) {
  const text = `${card.name}${card.set ? " · " + card.set : ""} — ocena ${eur.format(unitValue(card))}`;
  try {
    if (navigator.share) await navigator.share({ title: card.name, text, url: location.href.split("#")[0] });
    else { await navigator.clipboard.writeText(text); alert("Kopirano: " + text); }
  } catch { /* preklicano */ }
}

function openLightbox(src, alt) {
  $("#lightboxImg").src = src;
  $("#lightboxImg").alt = alt || "";
  $("#lightbox").classList.remove("hidden");
}
function closeLightbox() { $("#lightbox").classList.add("hidden"); }

/* ---------- obrazec (dodaj/uredi) ---------- */
let pendingImage = null; // dataURL nove fotke
let formBaseValue = null; // vrednost ob odprtju obrazca (za zaznavo ročne spremembe)

function openForm(card = null) {
  pendingImage = null;
  $("#modalTitle").textContent = card ? "Uredi kartico" : "Dodaj kartico";
  $("#fieldId").value = card?.id || "";
  $("#fieldName").value = card?.name || "";
  $("#fieldCategory").value = normalizeCat(card?.category || "sport");
  const bv = card ? Math.round(baseUnit(card) * 100) / 100 : null;
  $("#fieldValue").value = bv ?? "";
  formBaseValue = bv;
  $("#fieldQty").value = card ? qtyOf(card) : 1;
  $("#fieldCondition").value = COND_FACTOR[card?.condition] !== undefined ? card.condition : "";
  $("#fieldYear").value = card?.year || "";
  $("#fieldSet").value = card?.set || "";
  $("#fieldNumber").value = card?.number || "";
  $("#fieldRarity").value = card?.rarity || "";
  $("#fieldLang").value = card?.lang || "";
  $("#fieldWish").checked = !!card?.wish;
  $("#fieldNotes").value = card?.notes || "";

  const prev = $("#photoPreview");
  prev.innerHTML = card ? `<img src="${escapeHtml(imgSrc(card))}" alt="predogled" referrerpolicy="no-referrer" />` : "<span>📷 Dodaj / poslikaj</span>";
  $("#deleteBtn").classList.toggle("hidden", !card);
  $("#deleteBtn").dataset.id = card?.id || "";
  $("#deleteBtn").dataset.source = card?._source || "";
  $("#modal").classList.remove("hidden");
  $("#fieldName").focus();
}
function closeForm() { $("#modal").classList.add("hidden"); }

async function handlePhoto(file) {
  if (!file) return;
  const dataUrl = await downscaleImage(file, 1000, 0.82);
  pendingImage = dataUrl;
  $("#photoPreview").innerHTML = `<img src="${dataUrl}" alt="predogled" />`;
}

function downscaleImage(file, maxSize, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > height && width > maxSize) { height = Math.round((height * maxSize) / width); width = maxSize; }
      else if (height > maxSize) { width = Math.round((width * maxSize) / height); height = maxSize; }
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = reject;
    img.src = url;
  });
}

function saveCard(e) {
  e.preventDefault();
  const id = $("#fieldId").value;
  const source = $("#deleteBtn").dataset.source;
  const data = {
    name: $("#fieldName").value.trim(),
    category: $("#fieldCategory").value,
    value: parseFloat($("#fieldValue").value) || 0,
    qty: Math.max(1, parseInt($("#fieldQty").value, 10) || 1),
    condition: $("#fieldCondition").value || undefined,
    year: $("#fieldYear").value ? Number($("#fieldYear").value) : undefined,
    set: $("#fieldSet").value.trim() || undefined,
    number: $("#fieldNumber").value.trim() || undefined,
    rarity: $("#fieldRarity").value.trim() || undefined,
    lang: $("#fieldLang").value || undefined,
    wish: $("#fieldWish").checked || undefined,
    notes: $("#fieldNotes").value.trim() || undefined,
  };
  if (pendingImage) data.image = pendingImage;
  // ročna sprememba vrednosti preglasi povprečje virov
  if (id && formBaseValue !== null && Math.abs(data.value - formBaseValue) > 0.004) data.prices = null;

  if (id && source === "base") {
    const overrides = loadJSON(LS.overrides, {});
    // izpraznjena polja morajo preglasiti osnovno vrednost
    const clean = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v === undefined ? null : v]));
    overrides[id] = { ...(overrides[id] || {}), ...clean };
    saveJSON(LS.overrides, overrides);
  } else if (id && source === "local") {
    const local = loadJSON(LS.local, []);
    const idx = local.findIndex((c) => c.id === id);
    if (idx >= 0) local[idx] = { ...local[idx], ...data };
    saveJSON(LS.local, local);
  } else {
    const local = loadJSON(LS.local, []);
    local.push({
      id: "local-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      addedAt: new Date().toISOString().slice(0, 10),
      ...data,
    });
    saveJSON(LS.local, local);
  }
  closeForm();
  render();
}

function deleteCard() {
  const id = $("#deleteBtn").dataset.id;
  const source = $("#deleteBtn").dataset.source;
  if (!id) return;
  if (!confirm("Izbrišem to kartico?")) return;
  if (source === "base") {
    const hidden = new Set(loadJSON(LS.hidden, []));
    hidden.add(id);
    saveJSON(LS.hidden, [...hidden]);
    const overrides = loadJSON(LS.overrides, {});
    delete overrides[id];
    saveJSON(LS.overrides, overrides);
  } else {
    saveJSON(LS.local, loadJSON(LS.local, []).filter((c) => c.id !== id));
  }
  closeForm();
  render();
}

/* ---------- izvoz / uvoz ---------- */
function download(filename, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function stamp() { return new Date().toISOString().slice(0, 10); }

function exportJson() {
  const data = {
    app: "zbirka-kartic", version: 1, exportedAt: new Date().toISOString(),
    local: loadJSON(LS.local, []), hidden: loadJSON(LS.hidden, []), overrides: loadJSON(LS.overrides, {}),
  };
  download(`zbirka-kartic-${stamp()}.json`, JSON.stringify(data, null, 2), "application/json");
}
function exportCsv() {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["Ime", "Kategorija", "Set", "Številka", "Redkost", "Jezik", "Izdaja", "Stanje", "Količina", "Cena na kos (€)", "Skupaj (€)", "Želja", "Viri cen"];
  const rows = getCollection().map((c) => {
    const st = priceStats(c);
    return [c.name, CATEGORIES[normalizeCat(c.category)].label, c.set, c.number, c.rarity, c.lang, c.edition, c.condition || "",
      qtyOf(c), unitValue(c).toFixed(2).replace(".", ","), lineValue(c).toFixed(2).replace(".", ","), c.wish ? "da" : "",
      st ? st.list.map((p) => p.source).join(" + ") : "ročno"].map(q).join(";");
  });
  download(`zbirka-kartic-${stamp()}.csv`, "﻿" + [head.map(q).join(";"), ...rows].join("\r\n"), "text/csv;charset=utf-8");
}
async function importJson(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== "zbirka-kartic" || !Array.isArray(data.local)) throw new Error("napačna datoteka");
    if (!confirm(`Uvozim ${data.local.length} lastnih kartic in nastavitve? Obstoječi lokalni vnosi bodo zamenjani.`)) return;
    saveJSON(LS.local, data.local);
    saveJSON(LS.hidden, data.hidden || []);
    saveJSON(LS.overrides, data.overrides || {});
    render();
    alert("Uvoz je uspel.");
  } catch (e) {
    alert("Datoteke ni mogoče uvoziti: " + e.message);
  }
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

/* ---------- dodaj na domači zaslon ---------- */
let deferredInstall = null;
function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}
function installSteps() {
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (iOS) {
    return [
      "Odpri stran v brskalniku <strong>Safari</strong> (v drugih brskalnikih na iPhonu ni mogoče).",
      "Tapni gumb <strong>Deli</strong> (kvadrat s puščico navzgor) spodaj na sredini.",
      "Pomakni se navzdol in izberi <strong>Dodaj na začetni zaslon</strong>.",
      "Tapni <strong>Dodaj</strong> in ikona se pojavi med aplikacijami.",
    ];
  }
  if (/Android/.test(ua)) {
    return [
      "Tapni meni <strong>⋮</strong> (tri pike) zgoraj desno v brskalniku Chrome.",
      "Izberi <strong>Namesti aplikacijo</strong> ali <strong>Dodaj na začetni zaslon</strong>.",
      "Potrdi z <strong>Namesti</strong> in ikona se pojavi med aplikacijami.",
    ];
  }
  return [
    "V brskalniku Chrome ali Edge poišči ikono <strong>Namesti</strong> v naslovni vrstici (desno).",
    "Ali odpri meni <strong>⋮</strong> in izberi <strong>Namesti aplikacijo</strong>.",
  ];
}
function openInstallHelp() {
  $("#installSteps").innerHTML = installSteps().map((t) => `<li>${t}</li>`).join("");
  $("#installModal").classList.remove("hidden");
}
function closeInstallHelp() { $("#installModal").classList.add("hidden"); }
function initInstall() {
  const btn = $("#installBtn");
  if (!btn || isStandalone()) return; // že nameščeno: gumba ni
  btn.classList.remove("hidden");
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstall = e; });
  window.addEventListener("appinstalled", () => { deferredInstall = null; btn.classList.add("hidden"); });
  btn.addEventListener("click", async () => {
    if (deferredInstall) {
      deferredInstall.prompt();
      try { await deferredInstall.userChoice; } catch {}
      deferredInstall = null;
    } else {
      openInstallHelp();
    }
  });
  $$("[data-close-install]").forEach((b) => b.addEventListener("click", closeInstallHelp));
}

/* ---------- povezovanje dogodkov ---------- */
function setFilter(f) {
  state.filter = f;
  state.f = { set: "", rarity: "", lang: "" };
  $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.filter === f));
}
function bind() {
  $("#addBtn").addEventListener("click", () => openForm(null));
  $("#cardForm").addEventListener("submit", saveCard);
  $("#deleteBtn").addEventListener("click", deleteCard);
  $("#fieldPhoto").addEventListener("change", (e) => handlePhoto(e.target.files[0]));

  $$("[data-close]").forEach((b) => b.addEventListener("click", closeForm));
  document.addEventListener("click", (e) => {
    if (e.target.matches("[data-close-detail]")) closeDetail();
  });

  $("#filterTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;
    setFilter(btn.dataset.filter);
    render();
  });
  $$(".cat-card").forEach((c) =>
    c.addEventListener("click", () => {
      setFilter(c.dataset.cat);
      document.querySelector(".controls").scrollIntoView({ behavior: "smooth", block: "start" });
      render();
    })
  );

  $("#searchInput").addEventListener("input", (e) => { state.search = e.target.value; render(); });
  $("#sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#fSet").addEventListener("change", (e) => { state.f.set = e.target.value; render(); });
  $("#fRarity").addEventListener("change", (e) => { state.f.rarity = e.target.value; render(); });
  $("#fLang").addEventListener("change", (e) => { state.f.lang = e.target.value; render(); });
  $("#fReset").addEventListener("click", () => { state.f = { set: "", rarity: "", lang: "" }; render(); });

  $("#themeToggle").addEventListener("click", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light");
  });

  $("#exportJson").addEventListener("click", exportJson);
  $("#exportCsv").addEventListener("click", exportCsv);
  $("#importBtn").addEventListener("click", () => $("#importFile").click());
  $("#importFile").addEventListener("change", (e) => { importJson(e.target.files[0]); e.target.value = ""; });

  $("#lightbox").addEventListener("click", closeLightbox);

  // listanje med karticami: puščice na tipkovnici in poteg levo/desno
  let sx = 0, sy = 0;
  const dc = $("#detailContent");
  dc.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  dc.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 45) stepDetail(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("#lightbox").classList.contains("hidden")) { closeLightbox(); return; }
      closeForm(); closeDetail(); closeInstallHelp();
    }
    if (!$("#detailModal").classList.contains("hidden")) {
      if (e.key === "ArrowRight") stepDetail(1);
      if (e.key === "ArrowLeft") stepDetail(-1);
    }
  });
}

/* ---------- zagon ---------- */
initTheme();
bind();
initInstall();
render();

// PWA – deluje brez povezave (samo prek https/localhost)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
