const CACHE_NAME = "zak-express-live-v1";

const APP_SHELL = [
  "/driver.html",
  "/customer.html",
  "/manifest.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin
  ) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          const cacheKey = url.origin + url.pathname;
          caches.open(CACHE_NAME)
            .then(cache => cache.put(cacheKey, copy));
          return response;
        })
        .catch(async () => {
          const cacheKey = url.origin + url.pathname;
          return (await caches.match(cacheKey)) ||
            (await caches.match("/driver.html"));
        })
    );
  }
});
