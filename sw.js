/* 离线缓存：首次打开后，断网也能玩 */
var CACHE = 'bukao-v14';
var ASSETS = [
  './',
  'index.html',
  'style.css',
  'manifest.json',
  'icon-180.png',
  'icon-192.png',
  'questions.js',
  'banks_extra.js',
  'banks_dse.js',
  'facts.js',
  'gen.js',
  'extract.js',
  'ocr.js',
  'import.js',
  'game.js',
  'vendor/pdf.min.js',
  'vendor/pdf.worker.min.js',
  'ocr/tesseract.min.js',
  'ocr/worker.min.js',
  'ocr/tesseract-core-simd-lstm.wasm.js',
  'ocr/tesseract-core-lstm.wasm.js',
  'ocr/chi_sim.traineddata',
  'ocr/chi_tra.traineddata',
  'ocr/eng.traineddata'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // 逐个加，某个失败不影响整体
      return Promise.all(ASSETS.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('index.html');
      });
    })
  );
});
