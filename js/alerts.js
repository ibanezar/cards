/* Cenovna opozorila: čiste funkcije, ki jih uporabljata stran (js/core.js) in service worker (sw.js). */
(function (root) {
  const BOX = "cards-user"; // Cache Storage: prepis opozoril in stanje že poslanih obvestil
  const api = {
    BOX,
    evaluate(a, price) {
      if (!(price > 0)) return null;
      if (a.below != null && price <= a.below + 1e-9) return "below";
      if (a.above != null && price >= a.above - 1e-9) return "above";
      return null;
    },
    /* ista pravila kot baseUnit() v js/core.js: povprečje virov, ki niso samo informativni */
    average(prices, usdEur) {
      const v = (prices || []).filter((p) => !p.info && Number(p.value) >= 0).map((p) => (p.cur === "USD" ? p.value * usdEur : Number(p.value)));
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
    },
    parsePrices(js) { // data/prices.js je "window.IME = JSON;" po vrsticah
      const g = (n) => { const m = js.match(new RegExp("^window\\." + n + " = (.*);$", "m")); return m ? JSON.parse(m[1]) : null; };
      return { prices: g("PRICES") || {}, usdEur: ((g("PRICEMETA") || {}).fx || {}).usdEur || 0.85 };
    },
    /* ista pravila kot tcgdex_prices() v tools/refresh_prices.py */
    tcgPrices(d) {
      const pos = (n) => (Number(n) > 0 ? Number(n) : null);
      const v = (d.variants_detailed || [])[0] || {}, pr = v.pricing || {}, top = d.pricing || {}, out = [];
      let cm = pr.cardmarket || {}, pid = (v.thirdParty || {}).cardmarket;
      if (!pos(cm.trend) && !pos(cm.avg)) { cm = top.cardmarket || {}; pid = pid || cm.idProduct; }
      const val = pos(cm.trend) || pos(cm.avg);
      const x = (o, ks) => Object.fromEntries(ks.filter((k) => pos(o[k[1]])).map((k) => [k[0], pos(o[k[1]])]));
      if (val) out.push({ key: "cardmarket", source: "Cardmarket · trend", value: val, cur: "EUR", url: pid ? "https://www.cardmarket.com/en/Pokemon/Products?idProduct=" + pid : null, x: x(cm, [["low", "low"], ["avg1", "avg1"], ["avg7", "avg7"], ["avg30", "avg30"]]) });
      const tp = pr.tcgplayer || top.tcgplayer || {};
      const h = Object.values(tp).find((o) => o && typeof o === "object" && pos(o.marketPrice));
      if (h) out.push({ key: "tcgplayer", source: "TCGplayer · market", value: pos(h.marketPrice), cur: "USD", url: "https://www.tcgplayer.com/product/" + h.productId, x: x(h, [["low", "lowPrice"], ["mid", "midPrice"]]) });
      return out;
    },
    async fetchTcg(t) {
      const r = await fetch("https://api.tcgdex.net/v2/" + encodeURIComponent(t[0]) + "/cards/" + encodeURIComponent(t[1]));
      if (!r.ok) throw new Error("TCGdex " + r.status);
      return api.tcgPrices(await r.json());
    },
    async put(name, data) { (await caches.open(BOX)).put("/__cards/" + name, new Response(JSON.stringify(data))); },
    async take(name, fallback) {
      const r = await (await caches.open(BOX)).match("/__cards/" + name);
      return r ? r.json() : fallback;
    },
    /* Preveri vsa opozorila. fresh = novi prehodi čez mejo; told se shrani šele z remember(), ko je obvestilo res poslano. */
    async check(pricesUrl) {
      const list = await api.take("alerts", []);
      if (!list.length) return { fresh: [], told: {} };
      const res = await fetch(pricesUrl, { cache: "no-cache" });
      if (!res.ok) throw new Error("cene " + res.status);
      const { prices, usdEur } = api.parsePrices(await res.text());
      const told = await api.take("told", {}), now = {}, fresh = [];
      for (const a of list) {
        let src = prices[a.id];
        if (a.tcg) { try { src = await api.fetchTcg(a.tcg); } catch (e) { if (told[a.id]) now[a.id] = told[a.id]; continue; } }
        const avg = a.manual ? null : api.average(src, usdEur);
        const price = (avg == null ? a.value : avg) * (a.factor || 1);
        const hit = api.evaluate(a, price);
        if (hit) { now[a.id] = hit; if (told[a.id] !== hit) fresh.push({ ...a, hit, price }); }
      }
      return { fresh, told: now };
    },
    remember(told) { return api.put("told", told); },
    text(f) {
      const e = (n) => n.toFixed(2).replace(".", ",") + " €";
      return f.name + ": " + e(f.price) + (f.hit === "above" ? ", zrasla na ali nad " + e(f.above) : ", padla na ali pod " + e(f.below));
    },
  };
  root.CardAlerts = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
