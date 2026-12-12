/* Dnevnik trga: izris podatkov iz data/blog.js (ustvari tools/daily_digest.py). */
(function () {
  const $ = (s) => document.querySelector(s);
  const FX = ((window.PRICEMETA || {}).fx || {}).usdEur || 0.85;
  const usd = new Intl.NumberFormat("sl-SI", { style: "currency", currency: "USD" });
  const eur = new Intl.NumberFormat("sl-SI", { style: "currency", currency: "EUR" });
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const pct = (c) => (c >= 0 ? "+" : "−") + Math.abs(c * 100).toFixed(0) + " %";
  const money = (p) => usd.format(p) + " (≈ " + eur.format(p * FX) + ")";
  const dateLong = (iso) => { const [y, m, d] = iso.split("-").map(Number); return d + ". " + m + ". " + y; };
  const img = (h) => !h ? "icons/icon-192.png" : h.indexOf("/") >= 0 ? h : "https://storage.googleapis.com/images.pricecharting.com/" + h + "/240.jpg";

  try { const t = JSON.parse(localStorage.getItem("cards_theme")); if (t) document.documentElement.setAttribute("data-theme", t); } catch (e) {}
  $("#themeToggle").addEventListener("click", () => {
    const n = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", n);
    try { localStorage.setItem("cards_theme", JSON.stringify(n)); } catch (e) {}
  });

  function item(it, kind) {
    const cls = kind === "hype" ? "warn" : it.c >= 0 ? "up" : "down";
    const chg = it.cl === "" && it.c == null ? "" : '<div class="bl-chg ' + cls + '">' + pct(it.c) + (it.cl ? "<small>" + esc(it.cl) + "</small>" : "") + "</div>";
    return '<li><a class="bl-item" href="' + esc(it.u) + '" target="_blank" rel="noopener noreferrer">' +
      '<img class="bl-img" src="' + esc(img(it.i)) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'" />' +
      '<span class="bl-txt"><span class="bl-name">' + esc(it.n) + '</span>' +
      '<span class="bl-meta">' + esc([it.g, it.s].filter(Boolean).join(" · ")) + '</span>' +
      '<span class="bl-price">' + money(it.p) + "</span></span>" + chg + "</a></li>";
  }
  function hero(h, i, down) {
    const cls = h.c >= 0 ? "up" : "down";
    return '<li><div class="bl-hero-row"><span class="bl-rank">' + (down ? "▼" : i + 1) + '</span>' +
      '<span class="bl-txt"><span class="bl-name">' + esc(h.h) + '</span><span class="bl-meta">' + esc(h.g) + " · " + h.n + " kart · skupaj " + usd.format(h.v) +
      '</span></span><div class="bl-chg ' + cls + '">' + pct(h.c) + "<small>" + esc(h.cl) + "</small></div></div></li>";
  }
  function section(s) {
    let body = "";
    if (s.k === "heroes") {
      body = '<ul class="bl-list">' + s.heroes.map((h, i) => hero(h, i, false)).join("") + "</ul>" +
        (s.down && s.down.length ? '<p class="bl-sub">Padajo</p><ul class="bl-list">' + s.down.map((h, i) => hero(h, i, true)).join("") + "</ul>" : "");
    } else {
      body = '<ul class="bl-list">' + (s.items || []).map((it) => item(it, s.k)).join("") + "</ul>";
    }
    return '<section class="blog-sec" data-k="' + esc(s.k) + '"><h3>' + esc(s.title) + '</h3><p class="blog-note">' + esc(s.note || "") + "</p>" + body + "</section>";
  }
  function show(i) {
    const e = (window.BLOG || [])[i];
    if (!e) { $("#post").innerHTML = '<p class="blog-empty">Prvi zapis se pojavi po prvem dnevnem teku.</p>'; return; }
    $("#post").innerHTML = '<div class="blog-hero"><span class="blog-date">' + esc(dateLong(e.date)) + "</span><h2>" + esc(e.title) +
      '</h2><p class="blog-lead">' + esc(e.lead) + "</p></div>" + e.sections.map(section).join("");
    document.title = e.title + " · " + dateLong(e.date);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const list = window.BLOG || [];
  show(0);
  if (list.length > 1) {
    $("#archive").classList.remove("hidden");
    $("#archiveList").innerHTML = list.slice(1).map((e, i) => '<li><button type="button" data-i="' + (i + 1) + '">' + esc(e.title) + "<span>" + esc(dateLong(e.date)) + "</span></button></li>").join("");
    $("#archiveList").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) show(Number(b.dataset.i)); });
  }
})();
