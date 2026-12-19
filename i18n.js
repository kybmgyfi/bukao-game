/* 語言切換：簡體 / 繁體 / English
   - 簡繁互轉用 OpenCC（整頁文字 + 題目內容都能轉）
   - English 只翻譯介面按鈕與標題，題目內容保持原文（避免亂譯） */
(function () {
  'use strict';

  var KEY = 'bukao_lang_v1';
  var LANG = 'hans';
  try { LANG = localStorage.getItem(KEY) || 'hans'; } catch (e) { LANG = 'hans'; }

  var s2t = null, t2s = null, ready = false;

  function init() {
    try {
      var O = window.OpenCC && (window.OpenCC.default || window.OpenCC);
      if (O && O.Converter) {
        s2t = O.Converter({ from: 'cn', to: 't' });
        t2s = O.Converter({ from: 't', to: 'cn' });
        ready = true;
      }
    } catch (e) { ready = false; }
  }
  init();

  // 介面英文字典（鍵 = 目前的簡體/繁體原文）
  var EN = {
    '不挂科大冒险': 'Exam Survival',
    '期末冲刺版': 'Final Exam Edition',
    '跳起来顶砖块，砖块里全是考点。': 'Jump and hit the blocks — every block is an exam point.',
    '四种题型轮番上阵，最后还要单挑期末 Boss。': 'Four question types, then a final boss fight.',
    '题库': 'Question Banks',
    '切换 ›': 'Change ›',
    '闯关 · 打 Boss': 'Adventure · Boss',
    '无限 · 一直答': 'Endless · Keep answering',
    '开始冒险': 'Start',
    '导入 PDF': 'Import PDF',
    '拍照出题': 'Photo to Quiz',
    '粘贴文字': 'Paste Text',
    '皮膚': 'Skins',
    '兑换码': 'Redeem Code',
    '科目': 'Subjects',
    '综合 · 全部混着来': 'Mixed · All subjects',
    '我自己导入的': 'My imports',
    '课件题库（你的 PDF / 照片）': 'From your files (PDF / photo)',
    'DSE 练习题（自拟，非真题）': 'DSE practice (not past papers)',
    '基础题库': 'Basic banks',
    '课本 / 笔记': 'Textbook / notes',
    'DSE 练习（自拟）': 'DSE practice',
    '全部题型': 'All questions',
    '暂停': 'Paused',
    '继续': 'Resume',
    '结束本局并看成绩': 'End run & see score',
    '回到开始页': 'Back to start',
    '结束': 'End',
    '跳过': 'Skip',
    '不会，跳过这题': "Don't know — skip",
    '提交': 'Submit',
    '确认提交': 'Confirm',
    '检查': 'Check',
    '关闭': 'Close',
    '選一套題': 'Choose a bank',
    '選一套题': 'Choose a bank',
    '单选': 'MCQ',
    '判断': 'True/False',
    '多选': 'Multi',
    '填空': 'Fill-in',
    '本局结束': 'Run over',
    '期末通关！': 'Cleared!',
    '挂科了…': 'Failed…',
    '再来一局': 'Play again',
    '换个科目': 'Change subject',
    '总分': 'Score',
    '正确率': 'Accuracy',
    '最高连击': 'Best combo',
    '角色': 'Character',
    '背景': 'Background',
    '用累计学分兑换': 'Unlock with credits',
    '已拥有': 'Owned',
    '兑换': 'Unlock',
    '兑换码': 'Redeem code',
    '输入兑换码': 'Enter code',
    '累計 0 學分': 'Total 0 credits'
  };

  var origMap = new WeakMap();

  function toEN(str) {
    var key = String(str).trim();
    if (!key) return str;
    var hit = EN[key];
    if (hit) return String(str).replace(key, hit);
    return str;
  }

  function conv(str) {
    if (typeof str !== 'string' || !str) return str;
    if (LANG === 'en') return toEN(str);
    if (!ready) return str;
    try {
      return LANG === 'hant' ? s2t(str) : t2s(str);
    } catch (e) { return str; }
  }

  function skip(node) {
    var p = node.parentNode;
    while (p) {
      var tag = (p.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style' || tag === 'canvas' ||
          tag === 'textarea' || tag === 'input' || tag === 'option') return true;
      if (p.classList && (p.classList.contains('no-i18n') || p.classList.contains('skin-word'))) return true;
      p = p.parentNode;
    }
    return false;
  }

  function walk(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      if (skip(n)) return;
      if (!origMap.has(n)) origMap.set(n, n.nodeValue);
      var orig = origMap.get(n);
      var out = conv(orig);
      if (n.nodeValue !== out) n.nodeValue = out;
    });
  }

  var loading = false;
  function loadOpenCC(cb) {
    if (ready) { if (cb) cb(true); return; }
    if (loading) { setTimeout(function () { loadOpenCC(cb); }, 200); return; }
    loading = true;
    try {
      var sc = document.createElement('script');
      sc.src = 'vendor/opencc.min.js';
      sc.onload = function () { loading = false; init(); if (cb) cb(ready); };
      sc.onerror = function () { loading = false; if (cb) cb(false); };
      document.head.appendChild(sc);
      setTimeout(function () {
        if (!ready) init();
        if (ready) loading = false;
      }, 3000);
    } catch (e) {
      loading = false;
      if (cb) cb(false);
    }
  }

  function applyDOM() {
    if (!document.body) return;
    walk(document.body);
  }

  function set(lang) {
    LANG = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    if (ready) { applyDOM(); }
    else { loadOpenCC(function (ok) { if (ok) applyDOM(); }); }
  }

  function get() { return LANG; }

  window.I18N = {
    init: init,
    get: get,
    set: set,
    conv: conv,
    t: conv,
    applyDOM: applyDOM,
    load: loadOpenCC,
    ready: function () { return ready; }
  };
})();
