/* Service worker – omogoča delovanje aplikacije brez povezave. */
const CACHE = "kartice-v3";
const ASSETS = [
  "./",
  "index.html",
  "css/styles.css",
  "js/app.js",
  "data/cards.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "images/sample-pokemon.svg",
  "images/sample-sport.svg",
  "images/sample-yugioh.svg",
  "images/sample-ostalo.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const fetched = fetch(e.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetched;
    })
  );
});
