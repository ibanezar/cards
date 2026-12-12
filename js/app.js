/* ===========================================================
   Moja zbirka kartic — logika aplikacije
   - Osnovna zbirka:   window.CARDS (data/cards.js, ureja Claude)
   - Lokalni dodatki:  localStorage (dodaš jih v aplikaciji na telefonu)
   =========================================================== */

const CATEGORIES = {
  sport: { label: "Šport", emoji: "⚽" },
  pokemon: { label: "Pokémon", emoji: "⚡" },
  yugioh: { label: "Yu-Gi-Oh!", emoji: "🐉" },
  ostalo: { label: "Ostalo", emoji: "✨" },
};

const LS = {
  local: "cards_local",       // uporabnikovi vnosi
  hidden: "cards_hidden",     // skriti/izbrisani osnovni vnosi (id-ji)
  overrides: "cards_overrides", // urejeni osnovni vnosi (id -> polja)
  theme: "cards_theme",
};

const eur = new Intl.NumberFormat("sl-SI", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2,
});

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- cene: povprečje čim več virov ----------
   Kartica ima lahko  prices: [{ source, value, url?, date? }, ...]
   Vrednost kartice = povprečje vseh virov. Brez virov velja ročni  value.   */
function priceList(card) {
  return (Array.isArray(card.prices) ? card.prices : [])
    .map((p) => ({ ...p, value: Number(p.value) }))
    .filter((p) => Number.isFinite(p.value) && p.value >= 0);
}
// viri z info:true so samo prikazani (npr. prodajne cene), v povprečje ne štejejo
function countedPrices(card) { return priceList(card).filter((p) => !p.info); }
function priceStats(card) {
  const list = countedPrices(card);
  if (!list.length) return null;
  const vals = list.map((p) => p.value);
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return { list, avg: Math.round(avg * 100) / 100, min: Math.min(...vals), max: Math.max(...vals) };
}
function effValue(card) {
  const st = priceStats(card);
  return st ? st.avg : Number(card.value) || 0;
}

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

/* ---------- združena zbirka ---------- */
function getCollection() {
  const base = (window.CARDS || []).map((c) => ({ ...c, _source: "base" }));
  const hidden = new Set(loadJSON(LS.hidden, []));
  const overrides = loadJSON(LS.overrides, {});
  const local = loadJSON(LS.local, []).map((c) => ({ ...c, _source: "local" }));

  const fromBase = base
    .filter((c) => !hidden.has(c.id))
    .map((c) => (overrides[c.id] ? { ...c, ...overrides[c.id] } : c));

  return [...fromBase, ...local];
}

/* ---------- stanje prikaza ---------- */
const state = { filter: "all", search: "", sort: "added" };

/* ---------- izris ---------- */
function normalizeCat(cat) {
  return CATEGORIES[cat] ? cat : "ostalo";
}

function render() {
  const all = getCollection();

  // Dashboard – skupna vrednost
  const total = all.reduce((s, c) => s + effValue(c), 0);
  $("#totalValue").textContent = eur.format(total);
  $("#totalCount").textContent = all.length;

  // Statistika: najdražja kartica + povprečje na kartico
  const top = all.slice().sort((a, b) => effValue(b) - effValue(a))[0];
  $("#statTop").classList.toggle("hidden", !top);
  $("#statAvg").classList.toggle("hidden", !top);
  if (top) {
    $("#statTopV").textContent = `${top.name || "?"} · ${eur.format(effValue(top))}`;
    $("#statAvgV").textContent = eur.format(total / all.length);
  }

  // Kategorije
  for (const cat of Object.keys(CATEGORIES)) {
    const items = all.filter((c) => normalizeCat(c.category) === cat);
    const sum = items.reduce((s, c) => s + effValue(c), 0);
    $(`[data-catvalue="${cat}"]`).textContent = eur.format(sum);
    $(`[data-catcount="${cat}"]`).textContent =
      `${items.length} ${items.length === 1 ? "kartica" : "kartic"}`;
  }

  // Filtriranje + iskanje
  let list = all.slice();
  if (state.filter !== "all") {
    list = list.filter((c) => normalizeCat(c.category) === state.filter);
  }
  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter((c) =>
      [c.name, c.set, c.notes].filter(Boolean).join(" ").toLowerCase().includes(q)
    );
  }

  // Razvrščanje
  switch (state.sort) {
    case "value-desc": list.sort((a, b) => effValue(b) - effValue(a)); break;
    case "value-asc": list.sort((a, b) => effValue(a) - effValue(b)); break;
    case "name": list.sort((a, b) => (a.name || "").localeCompare(b.name || "", "sl")); break;
    default: list.sort((a, b) => String(b.addedAt || "").localeCompare(String(a.addedAt || "")));
  }

  const grid = $("#grid");
  grid.innerHTML = "";
  for (const card of list) grid.appendChild(cardEl(card));

  $("#emptyState").classList.toggle("hidden", list.length > 0);
}

function cardEl(card) {
  const cat = normalizeCat(card.category);
  const el = document.createElement("article");
  el.className = `card cat-${cat}`;
  el.tabIndex = 0;
  el.innerHTML = `
    <div class="card-imgwrap">
      <img class="card-img" src="${escapeHtml(imgSrc(card))}" alt="${escapeHtml(card.name || "kartica")}" loading="lazy" referrerpolicy="no-referrer" />
    </div>
    <div class="card-body">
      <div class="card-name">${escapeHtml(card.name || "Neimenovana")}</div>
      <div class="card-meta">
        <span class="card-value">${eur.format(effValue(card))}</span>
        <span class="badge">${CATEGORIES[cat].emoji} ${CATEGORIES[cat].label}</span>
      </div>
    </div>`;
  withImageFallback($(".card-img", el), cat);
  el.addEventListener("click", () => openDetail(card));
  el.addEventListener("keydown", (e) => { if (e.key === "Enter") openDetail(card); });
  return el;
}

function imgSrc(card) {
  if (card.image) return card.image;
  return placeholder(normalizeCat(card.category));
}
// če slika z neta ne naloži (povezava ne deluje), pokaži vzorčno sliko kategorije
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
function openDetail(card) {
  const cat = normalizeCat(card.category);
  const rows = [
    ["Kategorija", CATEGORIES[cat].label],
    card.year ? ["Leto", card.year] : null,
    card.set ? ["Set", card.set] : null,
    card.condition ? ["Stanje", card.condition] : null,
    card.addedAt ? ["Dodano", card.addedAt] : null,
  ].filter(Boolean);

  const st = priceStats(card);
  $("#detailContent").innerHTML = `
    <div class="detail-topbar"><button class="detail-close" data-close-detail aria-label="Zapri">✕</button></div>
    <div class="detail-hero cat-${cat}">
      <img class="detail-img" src="${escapeHtml(imgSrc(card))}" alt="${escapeHtml(card.name || "")}" referrerpolicy="no-referrer" />
    </div>
    <div class="detail-body">
      <h2 class="detail-title">${escapeHtml(card.name || "Neimenovana")}
        ${card._source === "local" ? '<span class="tag-local">lokalno</span>' : ""}</h2>
      <div class="detail-value">${eur.format(effValue(card))}</div>
      <p class="detail-valuehint">${st
        ? `Povprečje ${st.list.length} ${st.list.length === 1 ? "vira" : "virov"}`
        : "Ročno vpisana ocena"}</p>
      ${pricesHtml(st, card)}
      <div class="detail-rows">
        ${rows.map(([k, v]) => `<div class="detail-row"><span class="k">${k}</span><span class="v">${escapeHtml(v)}</span></div>`).join("")}
      </div>
      ${card.notes ? `<p class="detail-notes">${escapeHtml(card.notes)}</p>` : ""}
      <div class="detail-actions">
        <button class="btn btn-ghost" id="detailEdit">Uredi</button>
        <button class="btn btn-ghost" data-close-detail>Zapri</button>
      </div>
    </div>`;
  withImageFallback($(".detail-img", $("#detailContent")), cat);
  $("#detailModal").classList.remove("hidden");
  $("#detailContent").scrollTop = 0;
  // neposredno poveži gumbe za zapiranje (poleg delegacije), da vedno delujejo
  $$("#detailContent [data-close-detail]").forEach((b) => b.addEventListener("click", closeDetail));
  $("#detailEdit").addEventListener("click", () => {
    closeDetail();
    openForm(card);
  });
}
const BAR_COLORS = ["#00e5ff", "#ff2e93", "#22ff88", "#ffd60a", "#ff7a1a", "#9b5cff", "#ff3b3b"];
function pricesHtml(st, card) {
  if (!st) return "";
  const infos = priceList(card).filter((p) => p.info);
  const infoRows = infos.length ? `<p class="price-range">Samo informativno (ne šteje v povprečje):</p>` + infos.map((p) => {
    const name = escapeHtml(p.source || "Vir");
    const label = /^https?:\/\//.test(p.url || "") ? `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${name}</a>` : name;
    return `<div class="price-info"><span>${label}</span><span>${eur.format(p.value)}</span></div>`;
  }).join("") : "";
  const max = st.max || 1;
  const rows = st.list.map((p, i) => {
    const name = escapeHtml(p.source || "Vir");
    const label = /^https?:\/\//.test(p.url || "")
      ? `<a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${name}</a>`
      : `<span class="p-src">${name}</span>`;
    const w = Math.max(6, Math.round((p.value / max) * 100));
    return `<div class="price-row" style="--w:${w}%;--bar:${BAR_COLORS[i % BAR_COLORS.length]}">
      ${label}<span class="p-val">${eur.format(p.value)}</span></div>`;
  }).join("");
  const range = st.list.length > 1
    ? `<p class="price-range">Razpon: ${eur.format(st.min)} – ${eur.format(st.max)}</p>` : "";
  return `<div class="prices">
    <h3>Viri cen</h3>${rows}
    <div class="price-avg"><span>Povprečje</span><span class="p-val">${eur.format(st.avg)}</span></div>
    ${range}${infoRows}</div>`;
}
function closeDetail() { $("#detailModal").classList.add("hidden"); }

/* ---------- obrazec (dodaj/uredi) ---------- */
let pendingImage = null; // dataURL nove fotke
let formBaseValue = null; // vrednost ob odprtju obrazca (za zaznavo ročne spremembe)

function openForm(card = null) {
  pendingImage = null;
  $("#modalTitle").textContent = card ? "Uredi kartico" : "Dodaj kartico";
  $("#fieldId").value = card?.id || "";
  $("#fieldName").value = card?.name || "";
  $("#fieldCategory").value = normalizeCat(card?.category || "sport");
  $("#fieldValue").value = card ? effValue(card) : "";
  formBaseValue = card ? effValue(card) : null;
  $("#fieldYear").value = card?.year || "";
  $("#fieldCondition").value = card?.condition || "";
  $("#fieldSet").value = card?.set || "";
  $("#fieldNotes").value = card?.notes || "";

  const prev = $("#photoPreview");
  if (card) {
    prev.innerHTML = `<img src="${escapeHtml(imgSrc(card))}" alt="predogled" referrerpolicy="no-referrer" />`;
  } else {
    prev.innerHTML = "<span>📷 Dodaj / poslikaj</span>";
  }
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
    year: $("#fieldYear").value ? Number($("#fieldYear").value) : undefined,
    condition: $("#fieldCondition").value.trim() || undefined,
    set: $("#fieldSet").value.trim() || undefined,
    notes: $("#fieldNotes").value.trim() || undefined,
  };
  if (pendingImage) data.image = pendingImage;
  // ročna sprememba vrednosti preglasi povprečje virov
  if (id && formBaseValue !== null && Math.abs(data.value - formBaseValue) > 0.004) data.prices = null;

  if (id && source === "base") {
    // uredi osnovni vnos -> shrani odstopanje
    const overrides = loadJSON(LS.overrides, {});
    overrides[id] = { ...(overrides[id] || {}), ...data };
    saveJSON(LS.overrides, overrides);
  } else if (id && source === "local") {
    const local = loadJSON(LS.local, []);
    const idx = local.findIndex((c) => c.id === id);
    if (idx >= 0) local[idx] = { ...local[idx], ...data };
    saveJSON(LS.local, local);
  } else {
    // nov lokalni vnos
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
    const local = loadJSON(LS.local, []).filter((c) => c.id !== id);
    saveJSON(LS.local, local);
  }
  closeForm();
  render();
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

/* ---------- povezovanje dogodkov ---------- */
function bind() {
  $("#addBtn").addEventListener("click", () => openForm(null));
  $("#cardForm").addEventListener("submit", saveCard);
  $("#deleteBtn").addEventListener("click", deleteCard);
  $("#fieldPhoto").addEventListener("change", (e) => handlePhoto(e.target.files[0]));

  $$("[data-close]").forEach((b) => b.addEventListener("click", closeForm));
  $$("[data-close-detail]").forEach((b) => b.addEventListener("click", closeDetail));
  document.addEventListener("click", (e) => {
    if (e.target.matches("[data-close-detail]")) closeDetail();
  });

  // filter tabi
  $("#filterTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;
    $$(".tab").forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
    state.filter = btn.dataset.filter;
    render();
  });

  // kategorije -> filter
  $$(".cat-card").forEach((c) =>
    c.addEventListener("click", () => {
      const cat = c.dataset.cat;
      state.filter = cat;
      $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.filter === cat));
      document.querySelector(".controls").scrollIntoView({ behavior: "smooth", block: "start" });
      render();
    })
  );

  $("#searchInput").addEventListener("input", (e) => { state.search = e.target.value; render(); });
  $("#sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; render(); });

  $("#themeToggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const isLight = cur === "light";
    // če ni nastavljeno, izhajamo iz sistemske teme (privzeto temno)
    applyTheme(isLight ? "dark" : "light");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeForm(); closeDetail(); closeInstallHelp(); }
  });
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
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstall = e;
  });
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
