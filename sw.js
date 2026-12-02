// Alıntılarla Yaşıyorum — Sıfır Bağımlılık Çevrimdışı PWA Service Worker
// Strateji: Ağ öncelikli (güncellemeler anında gelsin), çevrimdışıysa yerel önbellekten aç.

const ONBELLEK_ADI = "alintila-v1";
const TEMEL_DOSYALAR = [
  "/",
  "/index.html",
  "/css/stil.css",
  "/js/app.js",
  "/js/depo.js",
  "/js/kart-paylasim.js",
  "/js/metinler.js",
  "/favicon.svg",
  "/manifest.webmanifest",
];

self.addEventListener("install", (olay) => {
  olay.waitUntil(
    caches.open(ONBELLEK_ADI).then((depo) => depo.addAll(TEMEL_DOSYALAR)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (olay) => {
  olay.waitUntil(
    caches
      .keys()
      .then((anahtarlar) =>
        Promise.all(anahtarlar.filter((k) => k !== ONBELLEK_ADI).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (olay) => {
  const istek = olay.request;
  if (istek.method !== "GET") return;

  const url = new URL(istek.url);
  if (url.origin !== self.location.origin) return;

  olay.respondWith(
    fetch(istek)
      .then((yanit) => {
        if (yanit && yanit.status === 200) {
          const kopya = yanit.clone();
          caches.open(ONBELLEK_ADI).then((depo) => depo.put(istek, kopya));
        }
        return yanit;
      })
      .catch(() => caches.match(istek).then((eslesme) => eslesme || caches.match("/index.html")))
  );
});
