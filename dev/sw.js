/* خطوة — عامل خدمة بسيط: الشبكة أولًا، مع مخزن احتياطي دون اتصال */
var CACHE = 'khutwa-static-v1';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(clients.claim()); });
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      if (r.ok && /\.(png|jpg|woff2?)$/.test(url.pathname)) {
        var c = r.clone();
        caches.open(CACHE).then(function (cache) { cache.put(e.request, c); });
      }
      return r;
    }).catch(function () {
      return caches.match(e.request);
    })
  );
});
