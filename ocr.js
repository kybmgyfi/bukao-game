/* 拍照识别：tesseract.js（离线，中文简繁 + 英文） */
(function () {
  'use strict';

  var LANGS = 'chi_tra+chi_sim';
  var worker = null;
  var loading = null;
  var statusCb = null;

  function log(m) {
    if (statusCb) statusCb(m);
  }

  // 手机照片动辄 4000px，先缩到 1600 再识别，快很多
  function shrink(file, maxSide) {
    return new Promise(function (resolve) {
      var url;
      try { url = URL.createObjectURL(file); } catch (e) { resolve(file); return; }
      var img = new Image();
      img.onload = function () {
        try {
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          if (scale >= 0.999) { URL.revokeObjectURL(url); resolve(file); return; }
          var c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          var g = c.getContext('2d');
          g.fillStyle = '#fff';
          g.fillRect(0, 0, c.width, c.height);
          g.drawImage(img, 0, 0, c.width, c.height);
          if (c.toBlob) {
            c.toBlob(function (b) {
              URL.revokeObjectURL(url);
              resolve(b || file);
            }, 'image/jpeg', 0.92);
          } else {
            URL.revokeObjectURL(url);
            resolve(file);
          }
        } catch (e) {
          URL.revokeObjectURL(url);
          resolve(file);
        }
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  function ensureWorker() {
    if (worker) return Promise.resolve(worker);
    if (loading) return loading;

    if (!window.Tesseract) {
      return Promise.reject(new Error('识别引擎没加载（ocr/tesseract.min.js）'));
    }

    // worker 里是 blob 环境，相对路径会解析错，统一换成绝对地址
    function asset(p) {
      try { return new URL(p, window.location.href).href; } catch (e) { return p; }
    }

    function make(corePath) {
      return window.Tesseract.createWorker(LANGS.split('+'), 1, {
        workerPath: asset('ocr/worker.min.js'),
        corePath: asset(corePath),
        langPath: asset('ocr'),
        gzip: false,
        cacheMethod: 'none',
        workerBlobURL: true,
        logger: function (m) {
          if (m && m.status) log(m.status);
        }
      });
    }

    // 先试 SIMD 版核心，老设备不支持 SIMD 时退回普通版
    loading = make('ocr/tesseract-core-simd-lstm.wasm.js').then(function (w) {
      worker = w;
      return w;
    }).catch(function (e) {
      log('SIMD 核心不可用，改用普通核心…');
      return make('ocr/tesseract-core-lstm.wasm.js').then(function (w) {
        worker = w;
        return w;
      });
    }).catch(function (e) {
      loading = null;
      throw e;
    });

    return loading;
  }

  function recognize(file, onStatus) {
    statusCb = onStatus || null;
    return shrink(file, 1600).then(function (blob) {
      return ensureWorker().then(function (w) {
        log('recognizing text');
        return w.recognize(blob);
      });
    }).then(function (res) {
      var d = (res && res.data) || {};
      statusCb = null;
      return { text: d.text || '', confidence: d.confidence || 0 };
    }).catch(function (e) {
      statusCb = null;
      throw e;
    });
  }

  window.OCRKit = {
    recognize: recognize,
    isReady: function () { return !!worker; }
  };
})();
