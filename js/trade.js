/* Stran za prejemnika seznama za menjavo; seznam je v povezavi za # (glej js/core.js). */
initTheme();
(function () {
  const view = $("#view"), E = escapeHtml, d = decodeTrade(location.hash.slice(1));
  if (!d || (!d.offers.length && !d.wants.length)) {
    view.innerHTML = '<p class="tl-empty">Povezava ni popolna. Prosi pošiljatelja, naj ti jo pošlje še enkrat.</p>';
    return;
  }
  const row = (c, i, pick) => `<li><label class="tl-card row${pick ? " pickable" : ""}">${pick ? `<input type="checkbox" class="pick" data-i="${i}" aria-label="${E(c.name)}" />` : ""}
    <img class="tl-img big" src="${E(c.image || placeholder(c.category))}" alt="" loading="lazy" referrerpolicy="no-referrer" data-cat="${c.category}" />
    <span class="tl-txt"><b>${E(c.name)}${c.q > 1 ? ` ×${c.q}` : ""}</b><span class="tl-sub">${E([c.set, c.number, c.lang, c.rarity, c.condition].filter(Boolean).join(" · "))}</span></span>
    ${d.prices && c.value ? `<span class="tl-price">${eur.format(c.value)}</span>` : ""}</label></li>`;
  view.innerHTML = `<section class="tl-hero"><p>${d.date ? fmtDateLong(d.date) : ""}</p><h2>${d.name ? E(d.name) + ": k" : "K"}artice za menjavo</h2></section>
    ${d.offers.length ? `<h3 class="tl-h3">Ponujam</h3><p class="tl-p">Označi, kaj te zanima, in pošlji odgovor.</p><ul class="tl-list" id="of">${d.offers.map((c, i) => row(c, i, true)).join("")}</ul>` : ""}
    ${d.wants.length ? `<h3 class="tl-h3">Iščem</h3><p class="tl-p">Imaš katero od teh? Označi jo.</p><ul class="tl-list" id="wa">${d.wants.map((c, i) => row(c, i, true)).join("")}</ul>` : ""}
    ${d.prices ? '<p class="tl-p">Cene so približne, iz javnih virov, in se lahko spremenijo.</p>' : ""}
    <div class="tr-bar"><span id="trN">Nič označenega</span><button type="button" class="btn btn-primary btn-small" id="trGo" disabled>Pošlji odgovor</button></div>`;
  $$(".tl-img", view).forEach((im) => withImageFallback(im, im.dataset.cat));
  const picked = (id, list) => $$(`#${id} .pick:checked`).map((x) => list[Number(x.dataset.i)]);
  const upd = () => {
    const o = picked("of", d.offers), w = picked("wa", d.wants), n = o.length + w.length, v = o.reduce((s, c) => s + c.value, 0);
    $("#trN").textContent = n ? `${n} ${cardsWord(n)}${d.prices && v ? ` · ${eur.format(v)}` : ""}` : "Nič označenega";
    $("#trGo").disabled = !n;
  };
  view.addEventListener("change", upd);
  const line = (c) => `• ${c.name} (${[c.set, c.number, c.lang].filter(Boolean).join(", ")})`;
  $("#trGo").addEventListener("click", async () => {
    const o = picked("of", d.offers), w = picked("wa", d.wants);
    toast(await shareText("Menjava kartic", [o.length ? "Zanimajo me:\n" + o.map(line).join("\n") : "", w.length ? "Imam zate:\n" + w.map(line).join("\n") : ""].filter(Boolean).join("\n\n")));
  });
})();
window.addEventListener("hashchange", () => location.reload());
