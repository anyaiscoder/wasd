
const CACHE_NAME = "redline-v2-cache-v1";

const APP_FILES = [
  "/wasd/",
  "/wasd/index.html",
  "/wasd/manifest.json",
  "/wasd/icons/icon-192.png",
  "/wasd/icons/icon-512.png"
];

// Install and cache essential app files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_FILES);
    })
  );

  self.skipWaiting();
});

// Activate and remove old REDLINE caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("redline-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// Serve cached files when offline
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, copy);
          });
        }
        return response;
      })
      .catch(async () => {
        return await caches.match(event.request) ||
          (event.request.mode === "navigate"
            ? await caches.match("/wasd/")
            : Response.error());
      })
  );
});

