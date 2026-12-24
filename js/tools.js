/* Orodja: seti, opozorila, dobiček, menjava. Vse se shranjuje v brskalnik (glej js/core.js). */
const view = $("#view");
const E = escapeHtml;
const money = (n) => eur.format(n);
const signPct = (r) => `${r >= 0 ? "+" : "−"}${Math.abs(r * 100).toFixed(0)} %`;
const own = () => getCollection().filter((c) => !c.wish);
const thumb = (src, cat) => `<img class="tl-img" src="${E(src || placeholder(cat))}" alt="" loading="lazy" referrerpolicy="no-referrer" data-cat="${cat}" />`;
const sub = (c) => E([c.set, c.number, c.lang].filter(Boolean).join(" · "));
const debounce = (f, ms = 180) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const found = (c, q) => !q || [c.name, c.set, c.number].filter(Boolean).join(" ").toLowerCase().includes(q);
view.addEventListener("error", (e) => { // slika, ki se ne naloži
  if (e.target.classList && e.target.classList.contains("tl-img")) {
    const ph = placeholder(e.target.dataset.cat);
    if (!e.target.src.endsWith(ph)) e.target.src = ph;
  }
}, true);

/* ==================== 1. Seti ==================== */
let setIndex = null;
const setCache = {};
async function getJSON(u) { const r = await fetch(u); if (!r.ok) throw new Error(String(r.status)); return r.json(); }
const cardNo = (c, ygo) => { const t = tcgOf(c); return t ? t[1].slice(t[1].lastIndexOf("-") + 1) : ygo ? c.number : String(c.number || "").split("/")[0]; };
/* glavni del seta: številke do uradnega števila; pri Yu-Gi-Oh! in promo setih vse */
const isMain = (no, off, tot) => off >= tot || (/^\d+$/.test(no) ? Number(no) <= off : false);

async function setsView(key) {
  if (!setIndex) {
    try { setIndex = await getJSON("data/sets/index.json"); }
    catch { view.innerHTML = '<p class="tl-empty">Seznamov setov ni mogoče naložiti. Preveri povezavo in osveži stran.</p>'; return; }
  }
  const groups = {};
  for (const c of own()) (groups[setKey(c)] = groups[setKey(c)] || []).push(c);
  if (key) return setView(key, groups[key] || []);
  const rows = Object.entries(groups).map(([k, cs]) => {
    const s = setIndex.find((x) => x.k === k), nos = [...new Set(cs.map((c) => cardNo(c, c.category === "yugioh") || c.id))];
    if (!s) return { k, n: cs[0].set || "Brez seta", have: nos.length, s: null, cat: normalizeCat(cs[0].category), val: cs.reduce((n, c) => n + lineValue(c), 0) };
    const main = nos.filter((n) => isMain(n, s.off, s.tot)).length;
    return { k, n: s.n, s, have: main, extra: nos.length - main, off: Math.min(s.off, s.tot), r: main / Math.min(s.off, s.tot), cat: normalizeCat(cs[0].category), val: cs.reduce((n, c) => n + lineValue(c), 0) };
  });
  const listed = rows.filter((r) => r.s).sort((a, b) => b.r - a.r || b.have - a.have), rest = rows.filter((r) => !r.s).sort((a, b) => b.have - a.have);
  view.innerHTML = `<h2 class="tl-h">Napredek setov</h2><p class="tl-p">Klikni set: pokažejo se manjkajoče kartice in njihove cene. Šteje osnovni del seta, skrivne kartice so posebej.</p>
    <ul class="tl-list">${listed.map((r) => `<li><a class="tl-card set-row" href="#seti/${E(r.k)}">
      <span class="set-top"><b>${CATEGORIES[r.cat].emoji} ${E(r.n)}${r.s.lang === "ja" ? ' <small class="tag">JA</small>' : ""}</b><span class="set-num">${r.have} / ${r.off}</span></span>
      <span class="bar" role="img" aria-label="${Math.round(r.r * 100)} odstotkov"><i style="width:${Math.max(1.5, r.r * 100).toFixed(1)}%"></i></span>
      <span class="tl-sub">${(r.r * 100).toFixed(r.r < 0.1 ? 1 : 0).replace(".", ",")} %${r.extra ? ` · +${r.extra} ${r.extra === 1 ? "skrivna" : r.extra === 2 ? "skrivni" : "skrivnih"}` : ""} · tvoje kartice ${money(r.val)}</span></a></li>`).join("")}</ul>
    ${rest.length ? `<h3 class="tl-h3">Brez seznama</h3><p class="tl-p">Za te serije ni prostega seznama vseh kartic, zato pokažem samo, koliko jih imaš.</p>
    <ul class="tl-list">${rest.map((r) => `<li><div class="tl-card set-row"><span class="set-top"><b>${CATEGORIES[r.cat].emoji} ${E(r.n)}</b><span class="set-num">${r.have}</span></span><span class="tl-sub">vrednost ${money(r.val)}</span></div></li>`).join("")}</ul>` : ""}`;
}

const setUi = { show: "miss", sort: "no" };
async function setView(key, mine) {
  let s = setCache[key];
  if (!s) {
    try { s = setCache[key] = await getJSON(`data/sets/${encodeURIComponent(key)}.json`); }
    catch { view.innerHTML = '<p class="tl-empty">Tega seta ni mogoče naložiti.</p><p class="tl-center"><a class="btn btn-ghost btn-small" href="#seti">← Vsi seti</a></p>'; return; }
  }
  if (location.hash !== "#seti/" + key) return; // medtem je odprla nekaj drugega
  const ygo = key.startsWith("yugioh"), cat = ygo ? "yugioh" : "pokemon", lang = key.slice(0, 2);
  const have = new Set(mine.map((c) => cardNo(c, ygo)));
  const wish = new Set(getCollection().filter((c) => c.wish && setKey(c) === key).map((c) => cardNo(c, ygo)));
  const label = (setIndex.find((x) => x.k === key) || s).n;
  const all = s.cards.map(([no, n, r, p, img, id]) => ({ no, n, r, p, id, img: img && s.img && !ygo ? `${s.img}${no}/low.webp` : "", main: isMain(no, s.off, s.tot), have: have.has(no), wish: wish.has(no) }));
  // tvoje kartice, ki jih seznam nima (npr. skrivne iz kitajskega seta)
  const known = new Set(all.map((c) => c.no));
  for (const c of mine) if (!known.has(cardNo(c, ygo))) all.push({ no: cardNo(c, ygo), n: c.name, r: c.rarity, p: Math.round(unitValue(c) * 100) / 100, img: c.image, main: false, have: true });
  const main = all.filter((c) => c.main), missMain = main.filter((c) => !c.have), secret = all.filter((c) => !c.main);
  const cost = (l) => l.reduce((n, c) => n + (c.p || 0), 0), unpriced = missMain.filter((c) => c.p === null).length;
  const cheap = missMain.filter((c) => c.p !== null && c.p <= 0.5);
  const lists = { miss: missMain, secret: secret.filter((c) => !c.have), have: all.filter((c) => c.have) };
  const list = lists[setUi.show].slice();
  if (setUi.sort === "up") list.sort((a, b) => (a.p ?? 1e9) - (b.p ?? 1e9));
  if (setUi.sort === "down") list.sort((a, b) => (b.p ?? -1) - (a.p ?? -1));
  const got = main.length - missMain.length;
  const tab = (k, t) => `<button type="button" data-show="${k}" class="${setUi.show === k ? "on" : ""}" aria-pressed="${setUi.show === k}">${t} (${lists[k].length})</button>`;
  view.innerHTML = `<p><a class="btn btn-ghost btn-small" href="#seti">← Vsi seti</a></p>
    <section class="tl-hero"><h2>${E(label)}</h2><p class="big">${got} / ${main.length}</p>
      <span class="bar"><i style="width:${Math.max(1.5, (got / main.length) * 100).toFixed(1)}%"></i></span>
      <p>${missMain.length ? `Do celega seta manjka <b>${missMain.length}</b> ${cardsWord(missMain.length)}` + (s.noprice ? "." : `, okoli <b>${money(cost(missMain))}</b>${unpriced ? ` (${unpriced} brez cene)` : ""}.`) : "Osnovni set je poln! 🎉"}</p>
      ${cheap.length > 2 ? `<p><b>${cheap.length}</b> jih stane do 0,50 €, skupaj ${money(cost(cheap))}.</p>` : ""}</section>
    <div class="seg" role="group" aria-label="Prikaz">${tab("miss", "Manjkajo")}${secret.length ? tab("secret", "Skrivne") : ""}${tab("have", "Imam")}</div>
    ${s.noprice ? '<p class="tl-p">Za kitajski set prosti viri nimajo cen.</p>' : `<label class="tl-sort">Razvrsti <select id="setSort"><option value="no">po številki</option><option value="up">najcenejše najprej</option><option value="down">najdražje najprej</option></select></label>`}
    <ul class="tl-list">${list.map((c) => `<li class="tl-card row">${thumb(c.img, cat)}<span class="tl-txt"><b>${E(c.n)}</b><span class="tl-sub">${E([c.no, c.r].filter(Boolean).join(" · "))}</span></span>
      <span class="tl-price">${c.p === null ? "–" : money(c.p)}</span>${c.have ? '<span class="have" aria-label="imam">✓</span>' : `<button type="button" class="heart ${c.wish ? "on" : ""}" data-no="${E(c.no)}" aria-pressed="${c.wish}" aria-label="${c.wish ? "Odstrani z želja" : "Dodaj na želje"}: ${E(c.n)}">${c.wish ? "❤" : "♡"}</button>`}</li>`).join("") || '<li class="tl-empty">Tu ni ničesar.</li>'}</ul>
    <p class="tl-p">${ygo ? "Cena je najcenejša izdaja karte na Cardmarketu, ne nujno iz tega seta." : s.noprice ? "" : "Cene so Cardmarket trend."} Seznam z dne ${fmtDateLong(s.at)}.</p>`;
  if ($("#setSort")) { $("#setSort").value = setUi.sort; $("#setSort").addEventListener("change", (e) => { setUi.sort = e.target.value; setView(key, mine); }); }
  $$("[data-show]", view).forEach((b) => b.addEventListener("click", () => { setUi.show = b.dataset.show; setView(key, mine); }));
  $$(".heart", view).forEach((b) => b.addEventListener("click", () => {
    const c = all.find((x) => x.no === b.dataset.no);
    const old = getCollection().find((x) => x.wish && setKey(x) === key && cardNo(x, ygo) === c.no);
    if (old && old._source === "local") saveJSON(LS.local, loadJSON(LS.local, []).filter((x) => x.id !== old.id));
    else if (!old) {
      const l = loadJSON(LS.local, []);
      l.push({ id: `wish-${key}-${c.no}`, name: c.n, category: cat, value: c.p || 0, set: (mine[0] && mine[0].set) || label, number: ygo ? c.no : `${c.no}/${s.off}`, rarity: c.r || undefined,
        lang: ygo ? "EN" : key.startsWith("pokemon") ? "ZH" : lang.toUpperCase(), wish: true, image: c.img ? c.img.replace("/low.webp", "/high.webp") : undefined,
        tcg: ygo || key.startsWith("pokemon") ? undefined : [lang, c.id], addedAt: new Date().toISOString().slice(0, 10) });
      saveJSON(LS.local, l);
    }
    const on = !old;
    b.textContent = on ? "❤" : "♡"; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    toast(on ? "Dodano na želje." : "Odstranjeno z želja.");
  }));
}

/* ==================== 2. Opozorila ==================== */
const bgKey = "cards_bg_check";
async function alertsView() {
  const st = alertStates().sort((a, b) => !!b.hit - !!a.hit || a.card.name.localeCompare(b.card.name));
  const wishes = getCollection().filter((c) => c.wish);
  const row = ({ card, a, price, hit }) => {
    const d = a.start ? price / a.start - 1 : 0;
    return `<li class="tl-card row alert ${hit || ""}" data-id="${E(card.id)}">${thumb(card.image, normalizeCat(card.category))}<span class="tl-txt"><b>${card.wish ? "❤ " : ""}${E(card.name)}</b>
      <span class="tl-sub">zdaj ${money(price)}${a.start && Math.abs(d) >= 0.005 ? ` (${signPct(d)} od ${fmtDate(a.at)})` : ""}</span>
      ${hit ? `<span class="hit">${hit === "above" ? "▲ Nad zgornjo mejo" : "▼ Pod spodnjo mejo"}</span>` : ""}</span>
      <span class="lims"><label>pod<input type="text" inputmode="decimal" data-k="below" value="${moneyInput(a.below)}" placeholder="–" /></label><label>nad<input type="text" inputmode="decimal" data-k="above" value="${moneyInput(a.above)}" placeholder="–" /></label></span></li>`;
  };
  view.innerHTML = `<h2 class="tl-h">Cenovna opozorila</h2><p class="tl-p">Nastavi mejo in aplikacija te opozori, ko jo cena kartice prestopi. Cene se osvežijo enkrat na dan.</p>
    <section class="tl-card pad" id="bgBox"></section>
    ${st.length ? `<ul class="tl-list">${st.map(row).join("")}</ul>` : '<p class="tl-empty">Ni še nobenega opozorila.</p>'}
    <h3 class="tl-h3">Dodaj opozorilo</h3>
    <input type="search" class="search" id="alQ" placeholder="Išči kartico…" aria-label="Išči kartico" />
    <ul class="tl-list" id="alFound"></ul>
    <h3 class="tl-h3">Hitro</h3>
    <div class="tl-btns"><button type="button" class="btn btn-ghost btn-small" id="top10">10 najdražjih: ±20 %</button>
      ${wishes.length ? '<button type="button" class="btn btn-ghost btn-small" id="wishDrop">Želje: ko padejo za 15 %</button>' : ""}
      ${st.length ? '<button type="button" class="btn btn-danger btn-small" id="alClear">Izbriši vsa</button>' : ""}</div>`;
  ackAlerts(); // na tej strani so že vidna, pasica na domači strani naj izgine
  bgBox();
  $$(".lims input", view).forEach((el) => el.addEventListener("change", () => {
    const v = parseMoney(el.value);
    if (el.value.trim() && v === null) { el.classList.add("bad"); return; }
    setAlert(el.closest("li").dataset.id, { [el.dataset.k]: v });
    alertsView();
  }));
  const has = new Set(st.map((x) => x.card.id));
  $("#alQ").addEventListener("input", debounce(() => {
    const q = $("#alQ").value.trim().toLowerCase();
    $("#alFound").innerHTML = q.length < 2 ? "" : getCollection().filter((c) => !has.has(c.id) && found(c, q)).slice(0, 8).map((c) =>
      `<li class="tl-card row">${thumb(c.image, normalizeCat(c.category))}<span class="tl-txt"><b>${c.wish ? "❤ " : ""}${E(c.name)}</b><span class="tl-sub">${sub(c)}</span></span><span class="tl-price">${money(unitValue(c))}</span><button type="button" class="btn btn-primary btn-small" data-add="${E(c.id)}">Dodaj</button></li>`).join("") || '<li class="tl-empty">Ni zadetkov.</li>';
  }));
  const around = (c, lo, hi) => { const v = unitValue(c), r = (n) => Math.round(v * n * 100) / 100; if (v > 0) setAlert(c.id, { below: lo ? r(lo) : null, above: hi ? r(hi) : null }); };
  $("#alFound").addEventListener("click", (e) => { const b = e.target.closest("[data-add]"); if (b) { const c = findCard(b.dataset.add); around(c, 0.8, c.wish ? null : 1.2); toast("Dodano. Meji lahko spremeniš."); alertsView(); } });
  $("#top10").addEventListener("click", () => { own().sort((a, b) => unitValue(b) - unitValue(a)).filter((c) => !has.has(c.id)).slice(0, 10).forEach((c) => around(c, 0.8, 1.2)); toast("Dodano."); alertsView(); });
  if ($("#wishDrop")) $("#wishDrop").addEventListener("click", () => { wishes.filter((c) => !has.has(c.id)).forEach((c) => around(c, 0.85, null)); toast("Dodano."); alertsView(); });
  if ($("#alClear")) $("#alClear").addEventListener("click", () => { if (confirm("Izbrišem vsa opozorila?")) { saveJSON(LS.alerts, {}); mirrorAlerts(); alertsView(); } });
}
async function bgBox() {
  const box = $("#bgBox"), on = loadJSON(bgKey, false);
  const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
  const can = !!reg && "periodicSync" in reg && "Notification" in window;
  if (!document.contains(box)) return;
  if (!can) {
    box.innerHTML = "<b>Obvestila na telefon</b><p>Ta brskalnik cen ne more preverjati v ozadju. Sproženo opozorilo te počaka na domači strani, ko odpreš aplikacijo. V ozadju deluje v aplikaciji, ki jo na Androidu namestiš s Chromom.</p>";
    return;
  }
  const active = on && Notification.permission === "granted" && (await reg.periodicSync.getTags()).includes("card-prices");
  box.innerHTML = `<b>Obvestila na telefon</b><p>${active ? "Vklopljena. Kdaj natančno se cene preverijo, določi Chrome, običajno približno enkrat na dan." : "Telefon lahko cene preveri sam in pošlje obvestilo, tudi ko je aplikacija zaprta."}</p>
    <button type="button" class="btn ${active ? "btn-ghost" : "btn-primary"} btn-small" id="bgBtn">${active ? "Izklopi" : "Vklopi obvestila"}</button>`;
  $("#bgBtn").addEventListener("click", async () => {
    if (active) { await reg.periodicSync.unregister("card-prices"); saveJSON(bgKey, false); return bgBox(); }
    if ((await Notification.requestPermission()) !== "granted") { toast("Obvestila so v brskalniku zavrnjena."); return; }
    try {
      await reg.periodicSync.register("card-prices", { minInterval: 12 * 3600e3 });
      saveJSON(bgKey, true); await mirrorAlerts(); toast("Vklopljeno."); bgBox();
    } catch { toast("Najprej namesti aplikacijo na domači zaslon, nato poskusi znova."); }
  });
}

/* ==================== 3. Dobiček ==================== */
const gainUi = { q: "", only: false, split: false, pick: new Set() };
function gainSummary(cards) {
  const p = cards.filter((c) => paidOf(c) !== null);
  const paid = p.reduce((n, c) => n + paidOf(c) * qtyOf(c), 0), now = p.reduce((n, c) => n + lineValue(c), 0), g = now - paid;
  const r = p.map((c) => ({ c, g: gainOf(c) })).sort((a, b) => b.g - a.g);
  const best = r.filter((x) => x.g > 0.004).slice(0, 3), worst = r.filter((x) => x.g < -0.004).slice(-3).reverse();
  const li = (x) => `<li><span>${E(x.c.name)}</span><b class="${x.g >= 0 ? "up" : "down"}">${signed(x.g)}</b></li>`;
  return `<section class="tl-hero"><p>${p.length ? `Dobiček za ${p.length} od ${cards.length} ${cardsWord(cards.length)}` : "Vpiši nakupne cene kartic"}</p>
    <p class="big ${p.length ? (g >= 0 ? "up" : "down") : ""}">${p.length ? signed(g) : "–"}</p>
    ${p.length ? `<p>Plačano ${money(paid)}, vredno ${money(now)}${paid ? ` (${signPct(g / paid)})` : ""}.</p>` : "<p>Za kartice iz paketkov lahko spodaj razdeliš skupni znesek.</p>"}</section>
    ${best.length || worst.length ? `<div class="two">${best.length ? `<section class="tl-card pad"><b>Največ pridobile</b><ul class="mini">${best.map(li).join("")}</ul></section>` : ""}${worst.length ? `<section class="tl-card pad"><b>Največ izgubile</b><ul class="mini">${worst.map(li).join("")}</ul></section>` : ""}</div>` : ""}`;
}
function gainView() {
  view.innerHTML = `<h2 class="tl-h">Dobiček in izguba</h2><div id="gSum"></div>
    <section class="tl-card pad"><b>Razdeli skupni nakup</b><p>Za paketek ali več kartic skupaj: označi kartice, vpiši znesek in razdelim ga po trenutni vrednosti.</p>
      <div class="tl-btns"><button type="button" class="btn btn-ghost btn-small" id="spBtn"></button><span id="spBox" class="split"><input type="text" inputmode="decimal" id="spSum" placeholder="skupaj €" aria-label="Skupni znesek" /><button type="button" class="btn btn-primary btn-small" id="spGo"></button></span></div></section>
    <div class="tl-filter"><input type="search" class="search" id="gQ" placeholder="Išči po imenu ali setu…" aria-label="Išči" value="${E(gainUi.q)}" /><label class="check"><input type="checkbox" id="gOnly" ${gainUi.only ? "checked" : ""} /><span>Samo brez cene</span></label></div>
    <p class="tl-p">Vpiši ceno na kos. Za darilo ali zamenjavo vpiši 0. Shrani se sproti, samo v tem brskalniku.</p>
    <ul class="tl-list" id="gList"></ul>`;
  const sum = () => { $("#gSum").innerHTML = gainSummary(own()); };
  const splitUi = () => {
    $("#spBtn").textContent = gainUi.split ? "Prekliči" : "Označi kartice";
    $("#spBox").classList.toggle("hidden", !gainUi.split);
    $("#spGo").textContent = `Razdeli na ${gainUi.pick.size}`;
    $("#spGo").disabled = !gainUi.pick.size;
  };
  const out = (c) => { const g = gainOf(c); return g === null ? "" : `<span class="${g >= 0 ? "up" : "down"}">${signed(g)}</span>`; };
  const list = () => {
    const q = gainUi.q.trim().toLowerCase();
    const l = own().filter((c) => found(c, q) && (!gainUi.only || paidOf(c) === null)).sort((a, b) => lineValue(b) - lineValue(a));
    $("#gList").innerHTML = l.map((c) => `<li class="tl-card row" data-id="${E(c.id)}">${gainUi.split ? `<input type="checkbox" class="pick" aria-label="Označi ${E(c.name)}" ${gainUi.pick.has(c.id) ? "checked" : ""} />` : ""}${thumb(c.image, normalizeCat(c.category))}
      <span class="tl-txt"><b>${E(c.name)}${qtyOf(c) > 1 ? ` ×${qtyOf(c)}` : ""}</b><span class="tl-sub">${sub(c)}</span><span class="tl-sub">vredna ${money(unitValue(c))} <i class="g">${out(c)}</i></span></span>
      <input type="text" inputmode="decimal" class="paid" value="${moneyInput(paidOf(c))}" placeholder="€" aria-label="Plačano za ${E(c.name)}" /></li>`).join("") || '<li class="tl-empty">Ni kartic.</li>';
  };
  sum(); splitUi(); list();
  $("#gQ").addEventListener("input", debounce(() => { gainUi.q = $("#gQ").value; list(); }));
  $("#gOnly").addEventListener("change", (e) => { gainUi.only = e.target.checked; list(); });
  $("#gList").addEventListener("change", (e) => {
    const id = e.target.closest("li").dataset.id;
    if (e.target.classList.contains("pick")) { e.target.checked ? gainUi.pick.add(id) : gainUi.pick.delete(id); return splitUi(); }
    const v = parseMoney(e.target.value), bad = e.target.value.trim() !== "" && v === null;
    e.target.classList.toggle("bad", bad);
    if (bad) return;
    patchCard(id, { paid: v });
    e.target.value = moneyInput(v);
    $(".g", e.target.closest("li")).innerHTML = out(findCard(id));
    sum();
  });
  $("#spBtn").addEventListener("click", () => { gainUi.split = !gainUi.split; gainUi.pick.clear(); splitUi(); list(); });
  $("#spGo").addEventListener("click", () => {
    const total = parseMoney($("#spSum").value);
    $("#spSum").classList.toggle("bad", total === null);
    if (total === null) return;
    splitPurchase(own().filter((c) => gainUi.pick.has(c.id)), total).forEach(([id, paid]) => patchCard(id, { paid }));
    toast(`${money(total)} razdeljeno na ${gainUi.pick.size} ${cardsWord(gainUi.pick.size)}.`);
    gainUi.split = false; gainUi.pick.clear(); splitUi(); list(); sum();
  });
}
/* Skupni znesek po deležu trenutne vrednosti; zadnja kartica z enim kosom pobere razliko zaokroževanja. */
function splitPurchase(cards, total) {
  const val = cards.map((c) => lineValue(c)), all = val.reduce((a, b) => a + b, 0), n = cards.reduce((a, c) => a + qtyOf(c), 0);
  const out = cards.map((c, i) => [c.id, Math.round((all > 0 ? (total * val[i]) / all / qtyOf(c) : total / n) * 100) / 100]);
  const rest = Math.round((total - out.reduce((s, [, p], i) => s + p * qtyOf(cards[i]), 0)) * 100) / 100;
  const k = cards.map((c, i) => [i, val[i]]).filter(([i]) => qtyOf(cards[i]) === 1).sort((a, b) => b[1] - a[1])[0];
  if (rest && k) out[k[0]][1] = Math.max(0, Math.round((out[k[0]][1] + rest) * 100) / 100);
  return out;
}

/* ==================== 4. Menjava ==================== */
/* Na fotografijah albuma so bile te kartice vidne večkrat; vprašamo enkrat, koliko jih je. */
const MAYBE_DUP = ["terapagos-ex-m2a-145", "zekrom-ex-sv11b-037", "reshiram-ex-sv11w-017", "cobalion-ex-m4-062", "latias-ex-m2a-075", "fezandipiti-ex-sv6a-038", "ethans-typhlosion-sv9a-017"];
const stepper = (k, v, label) => `<span class="step" data-k="${k}"><small>${label}</small><span><button type="button" data-d="-1" aria-label="${label}: manj">−</button><b>${v}</b><button type="button" data-d="1" aria-label="${label}: več">+</button></span></span>`;
function tradeView() {
  const col = getCollection(), asked = new Set(loadJSON(LS.dup, []));
  const dup = MAYBE_DUP.map((id) => col.find((c) => c.id === id)).filter((c) => c && !c.wish && qtyOf(c) === 1 && !asked.has(c.id));
  const offers = col.filter((c) => !c.wish && offerOf(c) > 0).sort((a, b) => unitValue(b) - unitValue(a)), wants = col.filter((c) => c.wish);
  const cfg = { name: "", prices: true, ...loadJSON(LS.trader, {}) };
  const n = offers.reduce((s, c) => s + offerOf(c), 0), val = offers.reduce((s, c) => s + offerOf(c) * unitValue(c), 0);
  const row = (c) => `<li class="tl-card row trade" data-id="${E(c.id)}">${thumb(c.image, normalizeCat(c.category))}<span class="tl-txt"><b>${E(c.name)}</b><span class="tl-sub">${sub(c)} · ${money(unitValue(c))}</span></span><span class="steps">${stepper("qty", qtyOf(c), "Imam")}${stepper("offer", offerOf(c), "Menjam")}</span></li>`;
  view.innerHTML = `<h2 class="tl-h">Menjava</h2>
    ${dup.length ? `<section class="tl-card pad"><b>Koliko teh imaš?</b><p>Na fotografijah albuma so vidne večkrat, vendar ni jasno, ali so res dvojniki.</p><ul class="mini dup">${dup.map((c) => `<li data-id="${E(c.id)}"><span>${E(c.name)}</span><span class="tl-btns">${[1, 2, 3].map((k) => `<button type="button" class="btn btn-ghost btn-small" data-q="${k}" aria-label="${E(c.name)}: ${k}">${k}</button>`).join("")}</span></li>`).join("")}</ul></section>` : ""}
    <section class="tl-hero"><p>Za menjavo</p><p class="big">${n} ${cardsWord(n)}</p><p>${n ? `Skupaj ${money(val)}. ` : ""}Na seznamu želja: ${wants.length}.</p></section>
    <section class="tl-card pad"><b>Pošlji seznam</b><p>Prijatelj dobi stran s tvojimi karticami za menjavo in željami ter ti pošlje, kaj ga zanima. V povezavi so samo te kartice, ne cela zbirka.</p>
      <label class="field"><span>Tvoje ime (neobvezno)</span><input type="text" id="tName" maxlength="40" value="${E(cfg.name)}" /></label>
      <label class="check"><input type="checkbox" id="tPrices" ${cfg.prices ? "checked" : ""} /><span>Pokaži cene</span></label>
      <div class="tl-btns"><button type="button" class="btn btn-primary btn-small" id="tShare" ${n || wants.length ? "" : "disabled"}>Pošlji povezavo</button><button type="button" class="btn btn-ghost btn-small" id="tCopy" ${n || wants.length ? "" : "disabled"}>Kopiraj kot besedilo</button><button type="button" class="btn btn-ghost btn-small" id="tOpen" ${n || wants.length ? "" : "disabled"}>Predogled</button></div></section>
    <h3 class="tl-h3">Ponujam</h3>${offers.length ? `<ul class="tl-list">${offers.map(row).join("")}</ul>` : '<p class="tl-empty">Ni še nobene. Kartica z več kosi se doda sama, posamezno pa dodaš spodaj.</p>'}
    <h3 class="tl-h3">Dodaj kartico</h3><input type="search" class="search" id="tQ" placeholder="Išči kartico…" aria-label="Išči kartico" /><ul class="tl-list" id="tFound"></ul>
    <h3 class="tl-h3">Iščem</h3>${wants.length ? `<ul class="tl-list">${wants.map((c) => `<li class="tl-card row">${thumb(c.image, normalizeCat(c.category))}<span class="tl-txt"><b>${E(c.name)}</b><span class="tl-sub">${sub(c)}</span></span><span class="tl-price">${money(unitValue(c))}</span></li>`).join("")}</ul>` : '<p class="tl-empty">Želje dodaš v zavihku Seti s srčkom.</p>'}`;
  const save = () => { const c = { name: $("#tName").value.trim(), prices: $("#tPrices").checked }; saveJSON(LS.trader, c); return c; };
  $("#tName").addEventListener("change", save); $("#tPrices").addEventListener("change", save);
  const url = () => { const c = save(); return new URL("menjava.html", location.href).href + "#" + encodeTrade({ v: 1, n: c.name, p: c.prices ? 1 : 0, d: new Date().toISOString().slice(0, 10), o: offers.map((x) => tradeItem(x, offerOf(x))), w: wants.map((x) => tradeItem(x, 1)) }); };
  const line = (c, q, p) => `• ${q > 1 ? q + "× " : ""}${c.name} (${[c.set, c.number, c.lang, c.condition].filter(Boolean).join(", ")})${p ? " " + money(unitValue(c)) : ""}`;
  $("#tShare").addEventListener("click", async () => toast(await shareText("Kartice za menjavo", "Moje kartice za menjavo:", url())));
  $("#tOpen").addEventListener("click", () => window.open(url(), "_blank", "noopener"));
  $("#tCopy").addEventListener("click", async () => {
    const p = save().prices;
    toast(await copyText([offers.length ? "PONUJAM\n" + offers.map((c) => line(c, offerOf(c), p)).join("\n") : "", wants.length ? "IŠČEM\n" + wants.map((c) => line(c, 1, false)).join("\n") : ""].filter(Boolean).join("\n\n")));
  });
  const search = () => {
    const q = $("#tQ").value.trim().toLowerCase();
    $("#tFound").innerHTML = q.length < 2 ? "" : own().filter((c) => offerOf(c) === 0 && found(c, q)).slice(0, 8).map(row).join("") || '<li class="tl-empty">Ni zadetkov.</li>';
  };
  $("#tQ").addEventListener("input", debounce(search));
  $$(".dup [data-q]", view).forEach((b) => b.addEventListener("click", () => {
    const id = b.closest("li").dataset.id;
    patchCard(id, { qty: Number(b.dataset.q) });
    saveJSON(LS.dup, [...new Set([...loadJSON(LS.dup, []), id])]);
    tradeView();
  }));
  $$(".tl-list", view).forEach((ul) => ul.addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]");
    if (!b) return;
    const c = findCard(b.closest("li").dataset.id), k = b.closest(".step").dataset.k, d = Number(b.dataset.d);
    if (k === "qty") patchCard(c.id, { qty: Math.min(99, Math.max(1, qtyOf(c) + d)) });
    else patchCard(c.id, { offer: Math.min(qtyOf(c), Math.max(0, offerOf(c) + d)) });
    const y = window.scrollY, q = $("#tQ").value;
    tradeView();
    $("#tQ").value = q; search(); window.scrollTo(0, y);
  }));
}

/* ==================== zavihki ==================== */
const VIEWS = { seti: setsView, opozorila: alertsView, nakup: gainView, menjava: tradeView };
let lastTab = "";
function route() {
  const [tab, key] = decodeURIComponent(location.hash.slice(1)).split("/");
  const t = VIEWS[tab] ? tab : "seti";
  $$("#tabs a").forEach((a) => { const on = a.hash === "#" + t; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  if (lastTab !== location.hash) window.scrollTo(0, 0);
  lastTab = location.hash;
  VIEWS[t](key);
}
initTheme();
$("#themeToggle").addEventListener("click", () => applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light"));
window.addEventListener("hashchange", route);
route();
refreshLive().then((ch) => { if (ch) { mirrorAlerts(); if (location.hash === "#opozorila" && !view.contains(document.activeElement)) route(); } });
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
