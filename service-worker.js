const VERSION = 'tria-v2';
const FICHIERS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './storage.js',
  './statistics.js',
  './calendar.js',
  './notes.js',
  './objectifs.js',
  './guitar.js',
  './sport.js',
  './trading.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(FICHIERS.map(function (f) {
      return c.add(f).catch(function () {});
    }));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (noms) {
    return Promise.all(noms.filter(function (n) {
      return n !== VERSION;
    }).map(function (n) {
      return caches.delete(n);
    }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (reponse) {
      const copie = reponse.clone();
      caches.open(VERSION).then(function (c) {
        c.put(e.request, copie);
      });
      return reponse;
    }).catch(function () {
      return caches.match(e.request).then(function (r) {
        return r || caches.match('./index.html');
      });
    })
  );
});