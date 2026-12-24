/* Service worker – omogoča delovanje aplikacije brez povezave. */
importScripts("js/alerts.js");
const CACHE = "kartice-v11";
const ASSETS = [
  "./",
  "index.html",
  "css/styles.css",
  "js/alerts.js",
  "js/core.js",
  "js/app.js",
  "css/tools.css",
  "js/tools.js",
  "orodja.html",
  "js/trade.js",
  "menjava.html",
  "data/sets/index.json",
  "data/cards.js",
  "data/prices.js",
  "manifest.webmanifest",
  "memory.html",
  "blog.html",
  "css/blog.css",
  "js/blog.js",
  "data/blog.js",
  "css/memory.css",
  "js/memory.js",
  "images/memory/abra.png",
  "images/memory/blastoise.png",
  "images/memory/bulbasaur.png",
  "images/memory/charizard.png",
  "images/memory/charmander.png",
  "images/memory/dragonite.png",
  "images/memory/eevee.png",
  "images/memory/espeon.png",
  "images/memory/gardevoir.png",
  "images/memory/gengar.png",
  "images/memory/greninja.png",
  "images/memory/gyarados.png",
  "images/memory/jigglypuff.png",
  "images/memory/lapras.png",
  "images/memory/lucario.png",
  "images/memory/meowth.png",
  "images/memory/mew.png",
  "images/memory/mewtwo.png",
  "images/memory/mimikyu.png",
  "images/memory/pikachu.png",
  "images/memory/piplup.png",
  "images/memory/psyduck.png",
  "images/memory/rayquaza.png",
  "images/memory/snorlax.png",
  "images/memory/squirtle.png",
  "images/memory/sylveon.png",
  "images/memory/togepi.png",
  "images/memory/tyranitar.png",
  "images/memory/umbreon.png",
  "images/memory/venusaur.png",
  "icons/icon.svg",
  "icons/favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "images/sample-pokemon.svg",
  "images/sample-sport.svg",
  "images/sample-yugioh.svg",
  "images/sample-ostalo.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE && k !== CardAlerts.BOX).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Najprej omrežje (vedno sveži podatki in koda), predpomnilnik samo kot rezerva brez povezave.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const sameOrigin = new URL(e.request.url).origin === self.location.origin;
  if (!sameOrigin) return; // slike z neta naloži brskalnik sam
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

/* Cenovna opozorila v ozadju: brskalnik (nameščena aplikacija v Chromu na Androidu) sam izbere, kdaj to pokliče. */
async function checkAlerts() {
  const { fresh, told } = await CardAlerts.check("data/prices.js");
  for (const f of fresh.slice(0, 5)) {
    await self.registration.showNotification("Cenovno opozorilo", {
      body: CardAlerts.text(f), icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "card-" + f.id, data: { url: "orodja.html#opozorila" },
    });
  }
  await CardAlerts.remember(told); // če obvestila ni bilo mogoče pokazati, poskusimo naslednjič znova
  return fresh.length;
}
self.addEventListener("periodicsync", (e) => { if (e.tag === "card-prices") e.waitUntil(checkAlerts()); });
self.addEventListener("message", (e) => {
  if (!e.data || e.data.type !== "check-alerts") return;
  e.waitUntil(checkAlerts().then((n) => ({ ok: true, n }), (err) => ({ ok: false, err: String(err) })).then((r) => e.ports[0] && e.ports[0].postMessage(r)));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data || {}).url || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((cs) => {
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    return c ? c.focus().then((w) => w.navigate(url)).catch(() => self.clients.openWindow(url)) : self.clients.openWindow(url);
  }));
});
