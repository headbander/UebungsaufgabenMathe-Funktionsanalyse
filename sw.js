const CACHE_NAME = 'mathe-lernplattform-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/js/storage.js',
  '/js/quiz.js',
  '/js/flashcards.js',
  '/js/progress.js',
  '/stunden/stunde-1.html',
  '/stunden/stunde-2.html',
  '/stunden/stunde-3.html',
  '/stunden/stunde-4.html',
  '/stunden/stunde-5.html',
  '/stunden/stunde-6.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
