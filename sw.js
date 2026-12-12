/* Service worker – omogoča delovanje aplikacije brez povezave. */
const CACHE = "kartice-v6";
const ASSETS = [
  "./",
  "index.html",
  "css/styles.css",
  "js/app.js",
  "data/cards.js",
  "data/prices.js",
  "manifest.webmanifest",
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
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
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
