/* Keeps Nagham's own files on the phone so it opens instantly.
   YouTube data, pictures and videos always come straight from YouTube. */
const VERSION = "nagham-yt-1.0.1";
const FILES = ["./", "./index.html", "./app.css", "./app.js", "./manifest.webmanifest",
               "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("nagham-") && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const cached = () => caches.match(e.request, { ignoreSearch: true })
    .then((hit) => hit || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined));
  const network = fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
    return res;
  });
  const timeout = new Promise((resolve) => setTimeout(resolve, 2500));
  e.respondWith(Promise.race([network.catch(() => undefined), timeout])
    .then((res) => res || cached()).then((res) => res || network).catch(() => Response.error()));
});
