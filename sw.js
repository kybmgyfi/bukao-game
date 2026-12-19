/* 离线缓存：首次打开后，断网也能玩 */
var CACHE = 'bukao-v54';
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
  'skins.js',
  'i18n.js',
  'banks_more.js',
  'banks_c2.js',
  'banks_c3.js',
  'banks_c4.js',
  'banks_c5.js',
  'banks_c6.js',
  'banks_c7.js',
  'banks_c8.js',
  'banks_c9.js',
  'banks_c10.js',
  'banks_c11.js',
  'banks_c12.js',
  'banks_c13.js',
  'banks_c14.js',
  'banks_c14b.js',
  'banks_c14c.js',
  'vendor/opencc.min.js',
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

  // 更新策略：HTML/JS/CSS 網絡優先（2 秒內拿不到才用快取），
  // 其他（圖片/OCR 資料等大檔）快取優先。
  var url0 = url.pathname.toLowerCase();
  var networkFirst = /\.(html|js|css|json)$/.test(url0) || url0 === '/' || url0.endsWith('/');

  if (networkFirst) {
    e.respondWith(
      new Promise(function (resolve) {
        var done = false;
        function fallback() {
          if (done) return;
          caches.match(req, { ignoreSearch: true }).then(function (hit) {
            if (hit) { done = true; resolve(hit); }
          });
        }
        var timer = setTimeout(fallback, 2000);
        fetch(req, { cache: 'no-store' }).then(function (res) {
          clearTimeout(timer);
          if (res && res.status === 200 && res.type === 'basic') {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); });
          }
          if (!done) { done = true; resolve(res); }
        }).catch(function () {
          clearTimeout(timer);
          caches.match(req, { ignoreSearch: true }).then(function (hit) {
            if (done) return;
            done = true;
            resolve(hit || caches.match('index.html'));
          });
        });
      })
    );
    return;
  }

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
