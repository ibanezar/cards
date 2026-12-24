/* Preizkus logike orodij brez brskalnika:  node tools/tests/test_app.js */
const vm = require("vm"), fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..", "..");
const store = new Map();
const caches = { m: new Map(), async open() { return { put: async (k, r) => caches.m.set(k, r), match: async (k) => caches.m.get(k) && caches.m.get(k).clone() }; } };
const ctx = vm.createContext({
  console, URL, TextEncoder, TextDecoder, Response, setTimeout, clearTimeout, Intl, Date, caches,
  btoa: (s) => Buffer.from(s, "binary").toString("base64"), atob: (s) => Buffer.from(s, "base64").toString("binary"),
  localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) }, document: { querySelector: () => null },
});
ctx.window = ctx; ctx.self = ctx;
for (const f of ["data/cards.js", "data/prices.js", "js/alerts.js", "js/core.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
// splitPurchase je v js/tools.js, ki sicer potrebuje stran
const tools = fs.readFileSync(path.join(root, "js/tools.js"), "utf8");
vm.runInContext(tools.slice(tools.indexOf("function splitPurchase"), tools.indexOf("/* ==================== 4.")), ctx);
const run = (s) => vm.runInContext(s, ctx);
const same = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);

(async () => {
  // zneski
  for (const [i, o] of [["12,5", 12.5], ["1.234,50", 1234.5], ["12.5", 12.5], ["3 €", 3], ["0", 0], ["", null], ["abc", null], ["-3", null]]) assert.strictEqual(run(`parseMoney(${JSON.stringify(i)})`), o, i);

  // ključ seta je v Pythonu in JS enak (indeks setov nastane v Pythonu)
  const idx = JSON.parse(fs.readFileSync(path.join(root, "data/sets/index.json"), "utf8")).map((x) => x.k);
  const keys = new Set(run("getCollection().filter((c) => c.category !== 'sport').map(setKey)"));
  same([...keys].filter((k) => !idx.includes(k)), [], "seti brez seznama");
  // vsaka tvoja kartica je na seznamu svojega seta
  for (const c of run("getCollection().filter((c) => c.category !== 'sport').map((c) => ({ id: c.id, k: setKey(c), no: tcgOf(c) ? tcgOf(c)[1].split('-').pop() : c.category === 'yugioh' ? c.number : String(c.number).split('/')[0] }))")) {
    const s = JSON.parse(fs.readFileSync(path.join(root, "data/sets", c.k + ".json"), "utf8"));
    assert(s.cards.some((r) => r[0] === c.no) || (s.noprice && Number(c.no) > s.off), `${c.id}: ${c.no} ni v ${c.k}`);
  }

  // dobiček, količina, menjava
  const id = "charizard-ex-151-006", v = run(`unitValue(findCard("${id}"))`);
  assert.strictEqual(run(`gainOf(findCard("${id}"))`), null);
  run(`patchCard("${id}", { paid: 3, qty: 2 })`);
  assert(Math.abs(run(`gainOf(findCard("${id}"))`) - (v - 3) * 2) < 1e-9);
  assert.strictEqual(run(`offerOf(findCard("${id}"))`), 1);
  run(`patchCard("${id}", { offer: 5 })`); assert.strictEqual(run(`offerOf(findCard("${id}"))`), 2);
  run(`patchCard("${id}", { paid: 0, offer: 0 })`);
  assert.strictEqual(run(`paidOf(findCard("${id}"))`), 0); assert.strictEqual(run(`offerOf(findCard("${id}"))`), 0);
  const split = run("(() => { const c = getCollection().slice(0, 7); return splitPurchase(c, 10).reduce((s, [, p], i) => s + p * qtyOf(c[i]), 0); })()");
  assert(Math.abs(split - 10) < 0.02, "razdeljeno " + split);

  // opozorila: prehod, potrditev, ponovni prehod
  run(`patchCard("${id}", { qty: 1 }); setAlert("${id}", { below: 100, above: null })`);
  let s = run("alertStates()")[0]; assert(s.hit === "below" && s.fresh);
  run("ackAlerts()"); s = run("alertStates()")[0]; assert(s.hit === "below" && !s.fresh);
  run(`setAlert("${id}", { below: 0.01 })`); assert.strictEqual(run("alertStates()")[0].hit, null);
  run(`setAlert("${id}", { below: null, above: null })`); assert.strictEqual(run("alertStates().length"), 0);

  // ozadje: ista cena kot v aplikaciji, obvestilo samo enkrat na prehod
  run(`setAlert("${id}", { above: 1 })`); await run("mirrorAlerts()");
  ctx.fetch = async () => new Response(fs.readFileSync(path.join(root, "data/prices.js"), "utf8"));
  const check = async (keep = true) => { const r = await run("CardAlerts.check('x')"); if (keep) await run("CardAlerts.remember")(r.told); return r.fresh; };
  let f = await check(false); assert.strictEqual(f.length, 1); // neuspelo obvestilo se ne izgubi
  f = await check();
  assert(f.length === 1 && Math.abs(f[0].price - v) < 1e-9, "cena v ozadju"); assert(/zrasla na ali nad 1,00 €/.test(run("CardAlerts.text")(f[0])));
  assert.strictEqual((await check()).length, 0, "ponovno obvestilo");
  // lasten vnos s TCGdex: cena iz API-ja
  run(`saveJSON(LS.local, [{ id: "wish-1", name: "Želja", wish: true, value: 9, tcg: ["en", "x-1"], category: "pokemon" }]); setAlert("wish-1", { below: 5 })`); await run("mirrorAlerts()");
  const prices = ctx.fetch;
  ctx.fetch = async (u) => (String(u).includes("tcgdex") ? new Response(JSON.stringify({ pricing: { cardmarket: { trend: 4, idProduct: 1 } } })) : prices(u));
  f = await check(); assert(f.length === 1 && f[0].id === "wish-1" && f[0].price === 4);
  await run("refreshLive()"); assert.strictEqual(run('unitValue(findCard("wish-1"))'), 4);

  // povezava za menjavo: tja in nazaj, tuji podatki so omejeni
  const link = run(`encodeTrade({ v: 1, n: "Žiga & <b>", p: 1, d: "2026-12-24", o: [tradeItem(findCard("${id}"), 2)], w: [tradeItem(findCard("wish-1"), 1)] })`);
  assert(/^[\w-]+$/.test(link));
  const d = run(`decodeTrade("${link}")`);
  assert(d.name === "Žiga & <b>" && d.offers[0].q === 2 && Math.abs(d.offers[0].value - v) < 1e-9 && d.wants[0].name === "Želja");
  const bad = run('encodeTrade({ v: 1, o: [["ni-je", 1], { n: "x", q: 1e9, e: "NaN", g: "__proto__", i: "javascript:alert(1)" }, null, 5], w: "x" })');
  const b = run(`decodeTrade("${bad}")`); same([b.offers.length, b.offers[0].q, b.offers[0].value, b.offers[0].image, b.offers[0].category], [1, 99, 0, "", "ostalo"]);
  for (const x of ["", "abc", "%%%"]) assert.strictEqual(run(`decodeTrade("${x}")`), null);
  console.log("v redu");
})().catch((e) => { console.error(e); process.exit(1); });
