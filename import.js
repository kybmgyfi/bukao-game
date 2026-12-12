/* 导入 PDF（支持多选）/ 粘贴文字 → 自动分类 + 出题 → 逐条审阅 → 开玩或并入题库 */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var SUBJECT_OPTIONS = ['其他', '计算机网络', '高等数学', '概率统计', '大学物理', '化学',
    '生物', '大学英语', '中国近代史', '思想政治', '经济学', '法学', '程序设计', '美术史', '文学'];

  var TYPE_NAME = { mcq: '单选', judge: '判断', multi: '多选', fill: '填空' };
  var TYPE_CLASS = { mcq: 't-mcq', judge: 't-judge', multi: 't-multi', fill: 't-fill' };

  var kbSizeEl = document.getElementById('kb-size');
  if (kbSizeEl && window.QGen && window.QGen.kbCount) {
    kbSizeEl.textContent = window.QGen.kbCount();
  }

  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 3000);
  }

  function loadBank() {
    try {
      var b = JSON.parse(localStorage.getItem('kb_custom_v1') || 'null');
      if (b && b.questions) return b;
    } catch (e) { /* ignore */ }
    return { name: '我的题库', questions: [] };
  }

  function saveBank(bank) {
    try {
      localStorage.setItem('kb_custom_v1', JSON.stringify(bank));
      return true;
    } catch (e) {
      toast('保存失败：' + e.message);
      return false;
    }
  }

  function subjectSummary(qs) {
    var m = {}, out = [];
    qs.forEach(function (q) {
      var s = q.subject || '其他';
      m[s] = (m[s] || 0) + 1;
    });
    for (var k in m) out.push(k + ' ' + m[k]);
    return out.join(' · ');
  }

  function mergeIntoBank(qs) {
    var bank = loadBank();
    bank.questions = bank.questions || [];
    bank.name = bank.name || '我的题库';
    var seen = {};
    bank.questions.forEach(function (q) { seen[(q.q || '').trim()] = 1; });
    var added = 0, dup = 0;
    qs.forEach(function (q) {
      var key = (q.q || '').trim();
      if (!key || seen[key]) { dup++; return; }
      seen[key] = 1;
      bank.questions.push(q);
      added++;
    });
    if (!saveBank(bank)) return;
    window.KBGame.refreshChips();
    toast('并入 ' + added + ' 题' + (dup ? '（重复 ' + dup + '）' : '') +
      '，题库共 ' + bank.questions.length + ' 题：' + subjectSummary(bank.questions));
  }

  // ---------- 出题批次 ----------
  function Flow(cfg) {
    this.ids = cfg.ids;
    this.batches = [];     // [{name, subject, qs:[...]}]
  }

  Flow.prototype.el = function (k) { return $(this.ids[k]); };

  Flow.prototype.reset = function () {
    this.batches = [];
    this.render();
  };

  Flow.prototype.total = function () {
    var n = 0;
    this.batches.forEach(function (b) { n += b.qs.length; });
    return n;
  };

  Flow.prototype.render = function () {
    var self = this;
    var box = this.el('preview');
    var count = this.el('count');
    var bar = this.el('bar');
    var actions = this.el('actions');
    var n = this.total();

    if (count) {
      count.textContent = this.batches.length > 1
        ? this.batches.length + ' 个文件 · 保留 ' + n + ' 题'
        : '保留 ' + n + ' 题';
    }
    if (bar) bar.style.display = n ? 'flex' : 'none';
    if (actions) actions.style.display = n ? 'flex' : 'none';
    if (!box) return;
    box.innerHTML = '';

    this.batches.forEach(function (batch, bi) {
      if (self.batches.length > 1 || batch.name) {
        var head = document.createElement('div');
        head.className = 'imp-group';
        head.innerHTML = '<span class="imp-file"></span>' +
          '<select class="imp-group-subj"></select>' +
          '<span class="imp-group-count"></span>';
        head.querySelector('.imp-file').textContent = batch.name;
        head.querySelector('.imp-group-count').textContent = batch.qs.length + ' 题';

        var sel = head.querySelector('.imp-group-subj');
        SUBJECT_OPTIONS.forEach(function (s) {
          var o = document.createElement('option');
          o.value = s; o.textContent = s;
          sel.appendChild(o);
        });
        if (SUBJECT_OPTIONS.indexOf(batch.subject) < 0) {
          var o2 = document.createElement('option');
          o2.value = batch.subject; o2.textContent = batch.subject;
          sel.appendChild(o2);
        }
        sel.value = batch.subject;
        sel.addEventListener('change', function () { batch.subject = sel.value; });
        box.appendChild(head);
      }

      batch.qs.forEach(function (q, qi) {
        var row = document.createElement('div');
        row.className = 'pq';
        var fixedTag = q.fixed ? '<span class="pq-fixed">已修正</span>' :
          (q.kb ? '<span class="pq-kb">知识库核对</span>' : '');
        row.innerHTML = '<span class="pq-type ' + (TYPE_CLASS[q.type] || '') + '">' +
          (TYPE_NAME[q.type] || '题') + '</span>' + fixedTag +
          '<span class="pq-text"></span><button class="pq-del" title="删掉这题">×</button>';
        row.querySelector('.pq-text').textContent =
          (q.q || '').slice(0, 58) + ((q.q || '').length > 58 ? '…' : '');
        row.querySelector('.pq-del').addEventListener('click', function (e) {
          e.stopPropagation();
          batch.qs.splice(qi, 1);
          self.render();
        });
        row.addEventListener('click', function () { row.classList.toggle('open'); });
        if (q.tip) {
          var more = document.createElement('div');
          more.className = 'pq-more';
          more.textContent = q.tip;
          row.appendChild(more);
        }
        box.appendChild(row);
      });
    });
  };

  Flow.prototype.flatten = function () {
    var out = [], seen = {};
    this.batches.forEach(function (b) {
      b.qs.forEach(function (q) {
        var key = (q.q || '').trim();
        if (!key || seen[key]) return;
        seen[key] = 1;
        var o = JSON.parse(JSON.stringify(q));
        o.subject = b.subject;
        out.push(o);
      });
    });
    return out;
  };

  Flow.prototype.play = function () {
    var qs = this.flatten();
    if (!qs.length) return;
    closeSheets();
    $('start').classList.remove('show');
    var name = this.batches.length > 1 ? '导入题库（' + this.batches.length + ' 份）' : (this.batches[0].subject + '（导入）');
    window.KBGame.startWith(name, qs);
  };

  Flow.prototype.save = function () {
    var qs = this.flatten();
    if (!qs.length) return;
    mergeIntoBank(qs);
  };

  function closeSheets() {
    ['import', 'paste'].forEach(function (id) { $(id).classList.remove('show'); });
  }

  // ---------- PDF ----------
  var pdfFlow = new Flow({
    ids: { count: 'imp-count', bar: 'imp-bar', preview: 'imp-preview', actions: 'imp-actions' }
  });
  var progressEl = $('imp-progress');

  $('btn-import').addEventListener('click', function () {
    $('import').classList.add('show');
    pdfFlow.reset();
    progressEl.className = 'imp-progress';
    progressEl.textContent = '';
    $('file-pdf').value = '';
  });
  $('imp-close').addEventListener('click', function () { $('import').classList.remove('show'); });
  $('imp-play').addEventListener('click', function () { pdfFlow.play(); });
  $('imp-save').addEventListener('click', function () { pdfFlow.save(); });

  $('file-pdf').addEventListener('change', function () {
    var files = Array.prototype.slice.call($('file-pdf').files || []);
    if (!files.length) return;
    runPdfs(files);
  });

  function readFile(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onerror = function () { reject(new Error('读取失败')); };
      r.onload = function () { resolve(new Uint8Array(r.result)); };
      r.readAsArrayBuffer(file);
    });
  }

  function runPdfs(files) {
    pdfFlow.reset();
    progressEl.className = 'imp-progress show';
    var notes = [];

    var chain = Promise.resolve();
    files.forEach(function (file, idx) {
      chain = chain.then(function () {
        progressEl.textContent = '(' + (idx + 1) + '/' + files.length + ') 正在读取 ' + file.name + ' …';
        return readFile(file).then(function (buf) {
          progressEl.textContent = '(' + (idx + 1) + '/' + files.length + ') 解析 ' + file.name + ' …';
          return window.PDFImport.textFromArrayBuffer(buf, function (page, total) {
            progressEl.textContent = '(' + (idx + 1) + '/' + files.length + ') ' + file.name +
              ' 第 ' + page + '/' + total + ' 页…';
          });
        }).then(function (res) {
          var chars = (res.text || '').replace(/\s/g, '').length;
          var name = file.name.replace(/\.pdf$/i, '');
          if (chars < 80) {
            notes.push('「' + name + '」只有 ' + chars + ' 字，像是扫描/手写件，跳过');
            return;
          }
          var conf = window.QGen.classify(res.text, file.name);
          var r = window.QGen.fromText(res.text, { limit: 12 });
          if (!r.questions.length) {
            notes.push('「' + name + '」没找到可出题的句子，跳过');
            return;
          }
          pdfFlow.batches.push({
            name: name,
            subject: conf.name,
            qs: r.questions,
            sure: conf.sure
          });
          var fixNote = '';
          if (r.stats.fixed) fixNote += ' 修正 ' + r.stats.fixed;
          if (r.stats.kb) fixNote += ' 知识库核对 ' + r.stats.kb;
          if (r.stats.dropped) {
            var why = [];
            for (var rk in r.stats.reasons) why.push(rk + ' ' + r.stats.reasons[rk]);
            fixNote += ' 剔除 ' + r.stats.dropped + '（' + why.join('、') + '）';
          }
          notes.push('「' + name + '」' + chars + ' 字 → ' + conf.name + ' ' + r.questions.length + ' 题' + fixNote);
          pdfFlow.render();
        }).catch(function (e) {
          notes.push('「' + file.name + '」解析失败：' + (e && e.message ? e.message : '未知'));
        });
      });
    });

    chain.then(function () {
      var total = pdfFlow.total();
      progressEl.className = 'imp-progress show' + (total ? '' : ' bad');
      if (total) {
        progressEl.innerHTML = '共 ' + files.length + ' 个文件，生成 ' + total + ' 题。<br>' +
          notes.map(function (n) { return '· ' + n; }).join('<br>');
      } else {
        progressEl.innerHTML = '这批文件都没能出题：<br>' +
          notes.map(function (n) { return '· ' + n; }).join('<br>') +
          '<br>手写/扫描件请改用「粘贴文字出题」。';
      }
      pdfFlow.render();
    });
  }


  // ---------- 拍照 ----------
  var photoFlow = new Flow({
    ids: { count: 'photo-count', bar: 'photo-bar', preview: 'photo-preview', actions: 'photo-actions' }
  });
  var photoProgress = $('photo-progress');
  var photoInput = $('file-photo');

  var STATUS_MAP = {
    'loading tesseract core': '加载识别引擎…',
    'initializing tesseract': '初始化识别…',
    'loading language traineddata': '加载中英语言包（首次比较慢）…',
    'initializing api': '准备中…',
    'recognizing text': '正在识别文字…'
  };

  $('btn-photo').addEventListener('click', function () {
    $('photo').classList.add('show');
    photoFlow.reset();
    photoProgress.className = 'imp-progress';
    photoProgress.textContent = '';
    photoInput.value = '';
  });
  $('photo-close').addEventListener('click', function () { $('photo').classList.remove('show'); });
  $('photo-play').addEventListener('click', function () { photoFlow.play(); });
  $('photo-save').addEventListener('click', function () { photoFlow.save(); });

  photoInput.addEventListener('change', function () {
    var f = photoInput.files && photoInput.files[0];
    if (f) runPhoto(f);
  });

  function runPhoto(file) {
    photoFlow.reset();
    photoProgress.className = 'imp-progress show';
    photoProgress.textContent = '准备识别…';
    var t0 = Date.now();

    window.OCRKit.recognize(file, function (status) {
      photoProgress.textContent = STATUS_MAP[status] || ('识别中：' + status);
    }).then(function (res) {
      var text = res.text || '';
      var chars = text.replace(/\s/g, '').length;
      var secs = ((Date.now() - t0) / 1000).toFixed(0);
      if (chars < 40) {
        photoProgress.className = 'imp-progress show bad';
        photoProgress.innerHTML = '只认出 ' + chars + ' 个字（用时 ' + secs + ' 秒），这张图多半拍歪了或字太小。' +
          '<br>试试：正对、靠近、光线均匀、只拍一小块；或者直接用「粘贴文字」。';
        return;
      }
      var conf = window.QGen.classify(text, '');
      var r = window.QGen.fromText(text, { limit: 12 });
      var qs = r.questions || [];
      photoProgress.className = 'imp-progress show' + (qs.length < 3 ? ' bad' : '');
      photoProgress.innerHTML = '认出 ' + chars + ' 字（用时 ' + secs + ' 秒，把握 ' +
        Math.round(res.confidence || 0) + '%），识别为「' + conf.name + '」，出题 ' + qs.length + '。' +
        (qs.length < 3 ? '<br>识别出来的文字太零碎，出题偏少。拍照时只框住一段正文再试一次会更准。' : '');
      if (!qs.length) return;
      photoFlow.batches = [{ name: '照片', subject: conf.name, qs: qs }];
      photoFlow.render();
    }).catch(function (e) {
      photoProgress.className = 'imp-progress show bad';
      photoProgress.innerHTML = '识别失败：' + (e && e.message ? e.message : '未知错误') +
        '<br>可以用「粘贴文字」把重点打/贴进来。';
    });
  }

  // ---------- 粘贴 ----------
  var pasteFlow = new Flow({
    ids: { count: 'paste-count', bar: 'paste-bar', preview: 'paste-preview', actions: 'paste-actions' }
  });
  var pasteText = $('paste-text');

  $('btn-paste').addEventListener('click', function () {
    $('paste').classList.add('show');
    pasteFlow.reset();
  });
  $('paste-close').addEventListener('click', function () { $('paste').classList.remove('show'); });
  $('paste-play').addEventListener('click', function () { pasteFlow.play(); });
  $('paste-save').addEventListener('click', function () { pasteFlow.save(); });

  $('paste-gen').addEventListener('click', function () {
    var t = pasteText.value || '';
    if (t.replace(/\s/g, '').length < 40) {
      pasteFlow.reset();
      toast('太短了，多贴几句（至少 40 字）');
      return;
    }
    var conf = window.QGen.classify(t, '');
    var r = window.QGen.fromText(t, { limit: 12 });
    if (!r.questions.length) {
      pasteFlow.reset();
      toast('这段里没找到能出题的句子，试试“××是……”“××包括……”这类句子');
      return;
    }
    pasteFlow.batches = [{ name: '粘贴内容', subject: conf.name, qs: r.questions, sure: conf.sure }];
    pasteFlow.render();
    toast('识别为「' + conf.name + '」，生成 ' + r.questions.length + ' 题，不靠谱的点 × 删掉');
  });
})();
