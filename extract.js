/* PDF 文本提取：基于 pdf.js。
   只处理有文字层的 PDF；扫描件/手写笔记会得到极少文字，由上层提示。 */
(function () {
  'use strict';

  // 老 WebView 没有 structuredClone，pdf.js 会用到，给个够用的兜底
  if (typeof window.structuredClone !== 'function') {
    window.structuredClone = function (input) {
      if (!input || typeof input !== 'object') return input;
      if (typeof ArrayBuffer !== 'undefined' && input instanceof ArrayBuffer) return input.slice(0);
      if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView(input)) {
        return new input.constructor(input);
      }
      try { return JSON.parse(JSON.stringify(input)); } catch (e) { return input; }
    };
  }

  function lib() {
    return window.pdfjsLib;
  }

  function normalize(str) {
    // pdf.js 常在汉字之间插入空格；把“汉字 空格 汉字”的空格去掉
    return str
      .replace(/([\u4e00-\u9fa5])\s+(?=[\u4e00-\u9fa5])/g, '$1')
      .replace(/[ \t]+/g, ' ')
      .replace(/\s*\n\s*/g, '\n')
      .trim();
  }

  // 逐页取文本，页面间用换行分隔
  function textFromArrayBuffer(buf, onProgress) {
    return new Promise(function (resolve, reject) {
      var pdfjs = lib();
      if (!pdfjs) { reject(new Error('pdf.js 未加载')); return; }
      try {
        pdfjs.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
      } catch (e) { /* ignore */ }

      var task = pdfjs.getDocument({
        data: buf,
        isEvalSupported: false,
        useSystemFonts: false,
        disableFontFace: true
      });
      task.promise.then(function (doc) {
        var pages = [];
        var n = doc.numPages;
        var i = 1;
        function next() {
          if (i > n) {
            resolve({ text: normalize(pages.join('\n')), pages: n });
            return;
          }
          doc.getPage(i).then(function (page) {
            return page.getTextContent().then(function (tc) {
              var line = '';
              var lastY = null;
              var parts = [];
              for (var k = 0; k < tc.items.length; k++) {
                var it = tc.items[k];
                if (!it.str) continue;
                var y = it.transform ? it.transform[5] : null;
                if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
                  parts.push(line);
                  line = '';
                }
                line += it.str;
                if (lastY === null) lastY = y;
                else lastY = y;
              }
              if (line) parts.push(line);
              pages.push(parts.join('\n'));
              if (onProgress) onProgress(i, n);
              i++;
              next();
            }).catch(reject);
          }).catch(reject);
        }
        next();
      }).catch(reject);
    });
  }

  window.PDFImport = {
    textFromArrayBuffer: textFromArrayBuffer,
    normalize: normalize
  };
})();
