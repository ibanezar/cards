/* Dnevnik trga: izris podatkov iz data/blog.js (ustvari tools/daily_digest.py).
   Zapisi z v:2 imajo cene v EUR (cur) in podrobnosti; starejši zapisi so v USD brez njih. */
(function () {
  const $ = (s) => document.querySelector(s);
  const FX = ((window.PRICEMETA || {}).fx || {}).usdEur || 0.85;
  const usd = new Intl.NumberFormat("sl-SI", { style: "currency", currency: "USD" });
  const eur = new Intl.NumberFormat("sl-SI", { style: "currency", currency: "EUR" });
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const link = (u) => /^https:\/\//.test(u || "") ? esc(u) : "#";
  const pct = (c) => (c > 0.0049 ? "+" : c < -0.0049 ? "−" : "") + Math.abs(c * 100).toFixed(0) + " %";
  const dir = (c) => (c > 0.0049 ? "up" : c < -0.0049 ? "down" : "flat");
  const money = (it) => (it.cur === "EUR" ? eur.format(it.p) : usd.format(it.p) + " (≈ " + eur.format(it.p * FX) + ")");
  const dateLong = (iso) => { const [y, m, d] = iso.split("-").map(Number); return d + ". " + m + ". " + y; };
  const dateShort = (iso) => { const [, m, d] = iso.split("-").map(Number); return d + ". " + m + "."; };
  const img = (h) => !h ? "icons/icon-192.png" : h.indexOf("/") >= 0 ? h : "https://storage.googleapis.com/images.pricecharting.com/" + h + "/240.jpg";
  const days = (n) => n === 0 ? "danes" : n === 1 ? "jutri" : "čez " + n + (n === 2 ? " dneva" : " dni");
  const plural = (n) => { const r = n % 100; return n + (r === 1 ? " kartica" : r === 2 ? " kartici" : r === 3 || r === 4 ? " kartice" : " kartic"); };
  // dni do izida štejemo od danes, ne od dneva zapisa
  const daysTo = (iso) => { const t = new Date(); return Math.round((Date.parse(iso + "T00:00:00Z") - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 86400000); };
  const NAV = { news: "📰 Novice", rel: "📅 Izidi", pulse: "📊 Utrip", in: "🔥 In", budget: "💸 Do 15 €", buy: "🛒 Nakup", gap: "🌍 EU / ZDA", hype: "⚠️ Skok", set: "🆕 Nov set", heroes: "🦸 Junaki", ygo: "🐉 Yu-Gi-Oh!", mine: "🗂️ Moje" };

  try { const t = JSON.parse(localStorage.getItem("cards_theme")); if (t) document.documentElement.setAttribute("data-theme", t); } catch (e) {}
  $("#themeToggle").addEventListener("click", () => {
    const n = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", n);
    try { localStorage.setItem("cards_theme", JSON.stringify(n)); } catch (e) {}
  });

  const chip = (c, cl, kind) => c == null ? "" : '<span class="bl-chg ' + (kind === "hype" ? "warn" : kind === "gap" ? "up" : dir(c)) + '">' + pct(c) + (cl ? "<small>" + esc(cl) + "</small>" : "") + "</span>";
  function stats(it) {
    const s = [["7 dni", it.a7], ["30 dni", it.a30], ["Najnižja", it.low], ["ZDA", it.us]].filter((x) => x[1]);
    return s.length < 2 ? "" : '<span class="bl-stats">' + s.map((x) => "<span><small>" + x[0] + "</small>" + eur.format(x[1]) + "</span>").join("") + "</span>";
  }
  function item(it, kind) {
    return '<li><a class="bl-item" href="' + link(it.u) + '" target="_blank" rel="noopener noreferrer">' +
      '<img class="bl-img" src="' + esc(img(it.i)) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'" />' +
      '<span class="bl-txt"><span class="bl-name">' + esc(it.n) + '</span>' +
      '<span class="bl-meta">' + esc([it.g, it.s, it.r].filter(Boolean).join(" · ")) + '</span>' +
      '<span class="bl-price">' + money(it) + "</span></span>" + chip(it.c, it.cl, kind) + stats(it) + "</a></li>";
  }
  function hero(h, i, down) {
    const pic = h.i ? '<img class="bl-pic" src="' + esc(img(h.i)) + '" alt="" loading="lazy" onerror="this.remove()" />' : "";
    return '<li><div class="bl-hero-row"><span class="bl-rank">' + (down ? "▼" : i + 1) + "</span>" + pic +
      '<span class="bl-txt"><span class="bl-name">' + esc(h.h) + '</span><span class="bl-meta">' + plural(h.n) + " · skupaj " + (h.cur === "EUR" ? eur : usd).format(h.v) +
      "</span></span>" + chip(h.c, h.cl) + "</div></li>";
  }
  const newsItem = (n) => '<li><a class="bl-news" href="' + link(n.u) + '" target="_blank" rel="noopener noreferrer">' +
    '<span class="bl-tagrow"><span class="bl-tag" data-g="' + esc(n.g) + '">' + esc(n.g) + "</span><span>" + esc(n.src) + " · " + dateShort(n.d) + "</span></span>" +
    '<span class="bl-newst" lang="en">' + esc(n.n) + "</span>" + (n.x ? '<span class="bl-newsx" lang="en">' + esc(n.x) + "</span>" : "") + "</a></li>";
  function relItem(r) {
    const [, m, d] = r.d.split("-").map(Number), left = daysTo(r.d);
    return '<li><a class="bl-rel" href="' + link(r.u) + '" target="_blank" rel="noopener noreferrer"><span class="bl-cal"><b>' + d + "</b>" +
      ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"][m - 1] + '</span><span class="bl-txt"><span class="bl-name">' + esc(r.n) +
      '</span><span class="bl-meta">' + esc(r.g) + " · " + esc(r.s) + '</span><span class="bl-relt">' + esc(r.t) + '</span></span><span class="bl-in">' + (left < 0 ? "izšlo" : days(left)) + "</span></a></li>";
  }
  function pulse(p) {
    const flat = p.n - p.up - p.down, w = (n) => (n / p.n * 100).toFixed(1) + "%";
    const max = Math.max(0.05, ...p.sets.map((s) => Math.abs(s.c)));
    return '<div class="bl-pulse"><div class="bl-split" role="img" aria-label="' + p.up + " raste, " + flat + " brez spremembe, " + p.down + ' pada">' +
      '<span class="up" style="width:' + w(p.up) + '"></span><span class="flat" style="width:' + w(flat) + '"></span><span class="down" style="width:' + w(p.down) + '"></span></div>' +
      '<p class="bl-key"><span><i class="up"></i>' + p.up + " raste</span><span><i class=\"flat\"></i>" + flat + ' miruje</span><span><i class="down"></i>' + p.down + " pada</span></p>" +
      '<h4>Seti po spremembi</h4><ul class="bl-sets">' + p.sets.map((s) => '<li><span class="bl-setn">' + esc(s.n) + "<small>" + plural(s.k) + " · " + eur.format(s.v) + "</small></span>" +
        '<span class="bl-bar"><i class="' + dir(s.c) + '" style="' + (s.c < 0 ? "right" : "left") + ":50%;width:" + (Math.abs(s.c) / max * 50).toFixed(1) + '%"></i></span><b>' + pct(s.c) + "</b></li>").join("") + "</ul></div>";
  }
  function section(s) {
    const list = (a, f) => '<ul class="bl-list">' + a.join("") + "</ul>";
    let body = "";
    if (s.news) body = list(s.news.map(newsItem));
    else if (s.rel) body = list(s.rel.map(relItem));
    else if (s.pulse) body = pulse(s.pulse);
    else if (s.heroes) body = list(s.heroes.map((h, i) => hero(h, i, false))) + (s.down && s.down.length ? '<p class="bl-sub">Padajo</p>' + list(s.down.map((h, i) => hero(h, i, true))) : "");
    else if (s.items) body = list(s.items.map((it) => item(it, s.k)));
    return '<section class="blog-sec" id="sec-' + esc(s.k) + '" data-k="' + esc(s.k) + '"><h3>' + esc(s.title) + '</h3><p class="blog-note">' + esc(s.note || "") + "</p>" + body + "</section>";
  }
  const list = window.BLOG || [];
  function show(i, scroll) {
    const e = list[i];
    if (!e) { $("#post").innerHTML = '<p class="blog-empty">Prvi zapis se pojavi po prvem dnevnem teku.</p>'; return; }
    const age = Math.floor((Date.now() - Date.parse(e.date + "T00:00:00Z")) / 86400000);
    $("#post").innerHTML = '<div class="blog-hero"><span class="blog-date">' + esc(dateLong(e.date)) + "</span><h2>" + esc(e.title.replace(/^Dnevnik trga: /, "")) +
      '</h2><p class="blog-lead">' + esc(e.lead) + "</p></div>" +
      (i === 0 && age >= 2 ? '<p class="blog-stale">Zapis je star ' + age + (age === 2 ? " dneva" : " dni") + ": dnevna osvežitev je izostala.</p>" : "") +
      '<nav class="bl-nav" aria-label="Razdelki">' + e.sections.map((s) => '<a href="#sec-' + esc(s.k) + '">' + (NAV[s.k] || esc(s.title)) + "</a>").join("") + "</nav>" +
      e.sections.map(section).join("");
    document.title = "Dnevnik trga · " + dateLong(e.date);
    if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  show(0);
  if (list.length > 1) {
    $("#archive").classList.remove("hidden");
    $("#archiveList").innerHTML = list.map((e, i) => '<li><button type="button" data-i="' + i + '">' + esc(e.title.replace(/^Dnevnik trga: /, "")) + "<span>" + esc(dateLong(e.date)) + (i ? "" : " · najnovejši") + "</span></button></li>").join("");
    $("#archiveList").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) show(Number(b.dataset.i), true); });
  }
})();
