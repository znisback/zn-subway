const CACHE_NAME = "zn-runner-v2";
const APP_FILES = [
  "./", "./index.html", "./style.css", "./game.js", "./characters.js",
  "./manifest.webmanifest", "./assets/zn-icon.svg", "./assets/zn-emblem.svg",
  "./assets/icons/icon-192.png", "./assets/icons/icon-512.png", "./assets/icons/apple-touch-icon.png",
  "./assets/characters/personagem-1-referencia.jpeg",
  "./assets/characters/personagem-2-referencia.jpeg",
  "./assets/characters/zn-base-referencia.jpeg"
];
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_FILES);
    try {
      const response = await fetch(THREE_URL, { mode: "cors" });
      if (response.ok) await cache.put(THREE_URL, response);
    } catch (_) { /* A primeira abertura ainda precisa de internet para carregar Three.js. */ }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("zn-runner-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin || url.href === THREE_URL) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch (error) {
        if (request.mode === "navigate") return cache.match("./index.html");
        throw error;
      }
    })());
  }
});
