
const CACHE_NAME = "zak-express-live-v2";

const APP_SHELL = [
  "/driver.html",
  "/customer.html",
  "/manifest.json",
  "/launchericon-192x192.png",
  "/512.png"
];

// Install and cache the app files
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

// Activate the new version and remove old caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Network-first for pages, cache fallback when offline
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
          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => cache.put(
                url.pathname,
                copy
              ));
          }

          return response;
        })
        .catch(async () => {
          return (
            await caches.match(url.pathname)
          ) || (
            await caches.match("/driver.html")
          );
        })
    );
  }
});
