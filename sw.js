/* GameCash MG — service worker minimal et sûr.
   Il ne met rien en cache et ne répond jamais à la place du réseau : le site se charge toujours normalement.
   Il supprime aussi les anciens caches d'une version précédente. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (k) { return Promise.all(k.map(function (x) { return caches.delete(x); })); })
      .catch(function () {})
      .then(function () { return self.clients.claim(); })
  );
});
/* Gestionnaire vide : requis par certains navigateurs pour proposer l'installation, sans intercepter les requêtes. */
self.addEventListener("fetch", function () {});
