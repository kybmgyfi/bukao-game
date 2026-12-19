(function () {
  'use strict';

  // ---------- 画布 ----------
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1;

  function fitStart() {
    var el = document.getElementById('start');
    if (!el) return;
    var inner = el.querySelector('.start-inner');
    if (!inner) return;
    inner.style.transform = 'none';
    var avail = el.clientHeight || window.innerHeight;
    var h = inner.scrollHeight;
    if (!h || !avail) return;
    var s = Math.min(1, (avail - 6) / h);
    inner.style.transform = 'scale(' + s.toFixed(4) + ')';
  }
  window.addEventListener('load', fitStart);

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (game) game.layout();
  }
  var _resizeTimer = null;
  function scheduleResize() {
    clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(function () {
      resize();
      fitStart();
      if (game) { game._needDraw = true; if (game.state === 'play') updateHUD(); }
    }, 60);
  }
  window.addEventListener('resize', scheduleResize);
  window.addEventListener('orientationchange', function () { setTimeout(scheduleResize, 120); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', scheduleResize);

  // ---------- 音效 ----------
  var AC = null;
  function beep(freq, dur, type, vol) {
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      g.gain.value = vol == null ? 0.05 : vol;
      o.connect(g); g.connect(AC.destination);
      var t = AC.currentTime;
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* 忽略 */ }
  }

  // ---------- 题库 ----------
  var BANKS = window.QUESTION_BANK || {};
  if (window.EXTRA_BANKS) {
    for (var bk in window.EXTRA_BANKS) BANKS[bk] = window.EXTRA_BANKS[bk];
  }
  if (window.DSE_BANKS) {
    for (var dk in window.DSE_BANKS) BANKS[dk] = window.DSE_BANKS[dk];
  }
  if (window.BANKS_C14) {
    for (var ck14 in window.BANKS_C14) {
      BANKS[ck14] = (BANKS[ck14] || []).concat(window.BANKS_C14[ck14]);
    }
  }
  if (window.BANKS_C14B) {
    for (var ck14b in window.BANKS_C14B) {
      BANKS[ck14b] = (BANKS[ck14b] || []).concat(window.BANKS_C14B[ck14b]);
    }
  }
  if (window.BANKS_C14C) {
    for (var ck14c in window.BANKS_C14C) {
      BANKS[ck14c] = (BANKS[ck14c] || []).concat(window.BANKS_C14C[ck14c]);
    }
  }
  if (window.BANKS_C13) {
    for (var ck13 in window.BANKS_C13) {
      BANKS[ck13] = (BANKS[ck13] || []).concat(window.BANKS_C13[ck13]);
    }
  }
  if (window.BANKS_C12) {
    for (var ck12 in window.BANKS_C12) {
      BANKS[ck12] = (BANKS[ck12] || []).concat(window.BANKS_C12[ck12]);
    }
  }
  if (window.BANKS_C11) {
    for (var ck11 in window.BANKS_C11) {
      BANKS[ck11] = (BANKS[ck11] || []).concat(window.BANKS_C11[ck11]);
    }
  }
  if (window.BANKS_C10) {
    for (var ck10 in window.BANKS_C10) {
      BANKS[ck10] = (BANKS[ck10] || []).concat(window.BANKS_C10[ck10]);
    }
  }
  if (window.BANKS_C9) {
    for (var ck9 in window.BANKS_C9) {
      BANKS[ck9] = (BANKS[ck9] || []).concat(window.BANKS_C9[ck9]);
    }
  }
  if (window.BANKS_C8) {
    for (var ck8 in window.BANKS_C8) {
      BANKS[ck8] = (BANKS[ck8] || []).concat(window.BANKS_C8[ck8]);
    }
  }
  if (window.BANKS_C7) {
    for (var ck7 in window.BANKS_C7) {
      BANKS[ck7] = (BANKS[ck7] || []).concat(window.BANKS_C7[ck7]);
    }
  }
  if (window.BANKS_C6) {
    for (var ck6 in window.BANKS_C6) {
      BANKS[ck6] = (BANKS[ck6] || []).concat(window.BANKS_C6[ck6]);
    }
  }
  if (window.BANKS_C5) {
    for (var ck5 in window.BANKS_C5) {
      BANKS[ck5] = (BANKS[ck5] || []).concat(window.BANKS_C5[ck5]);
    }
  }
  if (window.BANKS_C4) {
    for (var ck4 in window.BANKS_C4) {
      BANKS[ck4] = (BANKS[ck4] || []).concat(window.BANKS_C4[ck4]);
    }
  }
  if (window.BANKS_C3) {
    for (var ck3 in window.BANKS_C3) {
      BANKS[ck3] = (BANKS[ck3] || []).concat(window.BANKS_C3[ck3]);
    }
  }
  if (window.BANKS_C2) {
    for (var ck in window.BANKS_C2) {
      BANKS[ck] = (BANKS[ck] || []).concat(window.BANKS_C2[ck]);
    }
  }
  if (window.MORE_BANKS) {
    for (var mk in window.MORE_BANKS) {
      BANKS[mk] = (BANKS[mk] || []).concat(window.MORE_BANKS[mk]);
    }
  }

  // 全局去重：同一道题只留在最先出现的题库
  (function () {
    var seen = {};
    for (var bk in BANKS) {
      if (!Object.prototype.hasOwnProperty.call(BANKS, bk)) continue;
      BANKS[bk] = BANKS[bk].filter(function (q) {
        var k = String(q.q || '').replace(/[\s_]/g, '');
        if (!k) return false;
        if (q.type === 'mcq') {
          if (!Array.isArray(q.a) || q.a.length < 2) return false;
          var uniq = {};
          for (var oi = 0; oi < q.a.length; oi++) {
            var opt = String(q.a[oi] == null ? '' : q.a[oi]).trim();
            if (!opt || uniq[opt]) return false;  // 空選項或重複選項視為壞題
            uniq[opt] = 1;
          }
          if (typeof q.k !== 'number' || q.k < 0 || q.k >= q.a.length) return false;
        }
        if (q.type === 'judge' && typeof q.ok !== 'boolean') return false;
        if (q.type === 'fill' && !q.answer) return false;
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      });
    }
  })();
  var SUBJECTS = Object.keys(BANKS);
  var CUSTOM = null;
  try { CUSTOM = JSON.parse(localStorage.getItem('kb_custom_v1') || 'null'); } catch (e) { CUSTOM = null; }

  var SUBJECT_COLOR = {
    '美术史': '#e0663f',
    '计算机网络': '#2f7fd0',
    '大学英语': '#7a5ad0',
    '高数': '#1f9e86',
    '近代史': '#b0453f',
    '中國近代史': '#b0453f',
    '中國現代史': '#c2571f',
    '世界大戰': '#6b5b95',
    '中文·課文': '#8a6d3b',
    'DSE生物': '#1f9e86',
    'DSE歷史': '#8a5a2b',
    'DSE ICT': '#2f6fa8',
    'DSE數學': '#7a5ad0',
    'DSE英文': '#c2571f',
    'DSE中文': '#a8455f',
    'DSE公社科': '#4a7a3a'
  };
  var TYPE_LABEL = { mcq: '单选', judge: '判断', multi: '多选', fill: '填空' };
  var TYPE_COLOR = { mcq: '#2f7fd0', judge: '#1f9e86', multi: '#b8860b', fill: '#7a5ad0' };

  function colorOf(name) {
    return SUBJECT_COLOR[name] || '#5b6b8c';
  }

  var game = null;

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // 把各种题库格式统一成内部结构
  function cleanGlyphs(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/^[\s\u25A0-\u25FF\u2190-\u21FF\u2700-\u27BF\u2B00-\u2BFF\u2022]+/g, '')
      .replace(/[\u25A0-\u25FF\u2B00-\u2BFF\u2700-\u27BF\u2022]/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function normalize(item, subject) {
    var t = item.type || 'mcq';
    var out = normalize._core(item, subject, t);
    out.q = cleanGlyphs(out.q);
    if (out.answer) out.answer = cleanGlyphs(out.answer);
    if (out.a) out.a = out.a.map(cleanGlyphs);
    if (out.tip) out.tip = cleanGlyphs(out.tip);
    if (window.I18N) {
      out.q = I18N.conv(out.q);
      if (out.answer) out.answer = I18N.conv(out.answer);
      if (out.a) out.a = out.a.map(function (x) { return I18N.conv(x); });
      if (out.tip) out.tip = I18N.conv(out.tip);
      if (out.spellZh) out.spellZh = I18N.conv(out.spellZh);
    }
    if (item.zh) out.zh = item.zh;
    if (item.spell) out.spell = item.spell;
    if (item.spellZh) out.spellZh = item.spellZh;
    return out;
  }

  normalize._core = function (item, subject, t) {
    if (t === 'judge' && typeof item.q === 'string' && item.a === undefined) {
      return { type: 'judge', q: item.q, ok: !!item.ok, tip: item.tip || '', subject: subject };
    }
    if (t === 'multi') {
      return { type: 'multi', q: item.q, a: (item.a || []).slice(), ks: (item.ks || []).slice(), tip: item.tip || '', subject: subject };
    }
    if (t === 'fill') {
      return { type: 'fill', q: item.q, answer: item.answer || '', tip: item.tip || '', subject: subject };
    }
    return {
      type: 'mcq',
      q: item.q,
      a: (item.a || []).slice(),
      k: item.k | 0,
      tip: item.tip || '',
      subject: subject
    };
  }

  // 科目分组：每个科目 = 課本/筆記 + DSE 練習
  var SUBJECT_MAP = [
    { name: '中文', banks: ['中文·課文'], dse: 'DSE中文' },
    { name: '英文', banks: ['大学英语'], dse: 'DSE英文' },
    { name: '數學', banks: ['高数', '數學試卷'], dse: 'DSE數學' },
    { name: '公民', banks: ['公社科'], dse: 'DSE公社科' },
    { name: '西史', banks: ['中國近代史', '中國現代史', '世界大戰', '冷戰', '國際經濟', '近代史'], dse: 'DSE歷史' },
    { name: 'ICT', banks: ['ICT', '计算机网络'], dse: 'DSE ICT' },
    { name: '生物', banks: ['生物'], dse: 'DSE生物' }
  ];

  var SET_CACHE = {};

  function groupByName(name) {
    for (var i = 0; i < SUBJECT_MAP.length; i++) if (SUBJECT_MAP[i].name === name) return SUBJECT_MAP[i];
    return null;
  }

  function banksOf(g, kind) {
    var names = [];
    if (kind === 'base') names = g.banks.slice();
    else if (kind === 'dse') names = g.dse ? [g.dse] : [];
    else names = g.banks.concat(g.dse ? [g.dse] : []);
    return names;
  }

  function countOfSet(g, kind) {
    var n = 0, names = banksOf(g, kind);
    for (var i = 0; i < names.length; i++) n += (BANKS[names[i]] || []).length;
    return n;
  }

  // 集合键：'中文|all' / '中文|base' / '中文|dse'
  function setKey(name, kind) { return name + '|' + kind; }

  function questionsOfSet(key) {
    if (SET_CACHE[key]) return SET_CACHE[key];
    var parts = key.split('|');
    var g = groupByName(parts[0]);
    if (!g) return [];
    var names = banksOf(g, parts[1]);
    var out = [];
    for (var i = 0; i < names.length; i++) {
      var arr = BANKS[names[i]] || [];
      for (var j = 0; j < arr.length; j++) out.push(normalize(arr[j], parts[0]));
    }
    SET_CACHE[key] = out;
    return out;
  }

  var MCQ_KEY = 'bukao_mcq_only_v1';
  var mcqOnly = false;
  try { mcqOnly = localStorage.getItem(MCQ_KEY) === '1'; } catch (e) { mcqOnly = false; }
  function isChoice(q) { return q && (q.type === 'mcq' || q.type === 'multi'); }

  function poolFor(subject) {
    if (typeof subject === 'string' && subject.indexOf('|') > 0) {
      return questionsOfSet(subject).map(function (q) { return JSON.parse(JSON.stringify(q)); });
    }
    if (subject === '__custom__' && CUSTOM && CUSTOM.questions && CUSTOM.questions.length) {
      return CUSTOM.questions.map(function (x) {
        var o = JSON.parse(JSON.stringify(x));
        o.subject = o.subject || (CUSTOM.name || '我的题库');
        return o;
      });
    }
    if (subject === null) {
      var all = [];
      SUBJECTS.forEach(function (s) {
        BANKS[s].forEach(function (x) { all.push(normalize(x, s)); });
      });
      return all;
    }
    var set = BANKS[subject] || [];
    return set.map(function (x) { return normalize(x, subject); });
  }

  function filterByType(list) {
    if (!mcqOnly) return list;

    // 只做選擇題：填空題自動改寫成 4 選 1
    var answers = [];
    var answersBySubj = {};
    for (var i = 0; i < list.length; i++) {
      if (list[i].type === 'fill' && list[i].answer) {
        var a0 = String(list[i].answer).trim();
        if (!a0) continue;
        if (answers.indexOf(a0) < 0) answers.push(a0);
        var sj = list[i].subject || '';
        if (!answersBySubj[sj]) answersBySubj[sj] = [];
        if (answersBySubj[sj].indexOf(a0) < 0) answersBySubj[sj].push(a0);
      }
    }

    function numVariants(ans) {
      var out = [];
      var n = Number(ans);
      if (/^-?\d+(\.\d+)?$/.test(ans) && isFinite(n)) {
        var cands = [n + 1, n - 1, n + 2, n - 2, n * 2, Math.round(n / 2 * 10) / 10, -n];
        for (var k = 0; k < cands.length; k++) {
          var v = String(cands[k]);
          if (v !== ans && v !== '0' || (n === 0 && v !== ans)) out.push(v);
        }
      }
      return out;
    }

    function toChoice(q) {
      var ans = String(q.answer == null ? '' : q.answer).trim();
      if (!ans) return null;
      var sj0 = q.subject || '';
      var isNum = /^-?\d+(\.\d+)?$/.test(ans);
      function pick(cands) {
        var out2 = [];
        for (var c = 0; c < cands.length; c++) {
          var v = cands[c];
          if (v === ans || out2.indexOf(v) >= 0) continue;
          if (isNum) { if (!/^-?\d+(\.\d+)?$/.test(v)) continue; }
          else {
            if (/^-?\d+(\.\d+)?$/.test(v)) continue;   // 文字題不要數字干擾項
            if (Math.abs(v.length - ans.length) > 4) continue;
          }
          out2.push(v);
        }
        return out2;
      }
      var pool = pick(answersBySubj[sj0] || []);
      var own = numVariants(ans);
      for (var k = 0; k < own.length; k++) if (pool.indexOf(own[k]) < 0) pool.push(own[k]);
      // 同科不夠就補全庫答案（仍按類型／長度相近）
      var extra = pick(answers);
      for (var g = 0; g < extra.length && pool.length < 24; g++) if (pool.indexOf(extra[g]) < 0) pool.push(extra[g]);
      if (pool.length < 4) {
        for (var g2 = 0; g2 < answers.length; g2++) if (pool.indexOf(answers[g2]) < 0) pool.push(answers[g2]);
      }
      // 洗牌取干擾項
      for (var j = pool.length - 1; j > 0; j--) {
        var r = Math.floor(Math.random() * (j + 1));
        var tmp = pool[j]; pool[j] = pool[r]; pool[r] = tmp;
      }
      var wrong = [];
      for (var p = 0; p < pool.length && wrong.length < 3; p++) {
        var w = pool[p];
        if (w === ans || wrong.indexOf(w) >= 0) continue;
        wrong.push(w);
      }
      var fallback = ['以上皆非', '無法確定', '其他'];
      for (var f = 0; f < fallback.length && wrong.length < 3; f++) {
        if (fallback[f] !== ans && wrong.indexOf(fallback[f]) < 0) wrong.push(fallback[f]);
      }
      if (wrong.length < 3) return null;
      var opts = wrong.slice(0, 3);
      var correctAt = Math.floor(Math.random() * 4);
      opts.splice(correctAt, 0, ans);
      var out = JSON.parse(JSON.stringify(q));
      out.type = 'mcq';
      out.a = opts;
      out.k = correctAt;
      out.fromFill = true;
      delete out.answer;
      if (!out.tip) out.tip = '填空題已自動轉為選擇題';
      return out;
    }

    var out = [];
    for (var i2 = 0; i2 < list.length; i2++) {
      var q = list[i2];
      if (isChoice(q)) { out.push(q); continue; }
      if (q.type === 'fill') {
        var conv = toChoice(q);
        if (conv) out.push(conv);
      }
    }
    return out;
  }

  // ---------- 游戏 ----------
  function Game(subject, endless) {
    this.subject = subject;
    this.endless = !!endless;
    var prof = window.SkinData ? SkinData.load() : null;
    this.charset = prof ? SkinData.charOf(prof.char) : null;
    this.bgset = prof ? SkinData.bgOf(prof.bg) : null;
    this.pool = filterByType(poolFor(subject));
    if (!this.pool.length) this.pool = poolFor(subject);
    this.queue = [];
    this.lastQ = null;
    this.worldW = 2820;
    this.score = 0;
    this.hp = 3;
    this.maxHp = 3;
    this.combo = 0;
    this.bestCombo = 0;
    this.answered = 0;
    this.correct = 0;
    this.skipped = 0;
    this.state = 'play';
    this.quizMode = 'block';
    this.t = 0;
    this.particles = [];
    this.floats = [];
    this.msg = null;
    this.boosts = [];
    this.buildLevel();
    this.layout(true);
  }

  Game.prototype.next = function () {
    if (!this.pool.length) return null;
    if (!this.queue.length) {
      this.queue = shuffle(this.pool.slice());
      if (this.queue.length > 1 && this.queue[0] === this.lastQ) {
        this.queue.push(this.queue.shift());
      }
    }
    var q = this.queue.shift();
    this.lastQ = q;
    return q;
  };

  Game.prototype.addBlocks = function (count) {
    var gap = 236;
    var last = this.blocks.length ? this.blocks[this.blocks.length - 1].x : (430 - gap);
    for (var i = 0; i < count; i++) {
      var q = this.next();
      if (!q) break;
      var idx = this.blockCount++;
      var yOff = (idx % 3 === 1) ? -34 : (idx % 3 === 2 ? 26 : 0);
      var x = last + gap;
      last = x;
      this.blocks.push({
        x: x, y: (this.groundY || H) - 198 + yOff, yOff: yOff, w: 54, h: 50,
        q: q,
        subject: q.subject || '综合',
        done: false,
        ok: false,
        bump: 0
      });
    }
    this.worldW = Math.max(this.worldW || 0, last + 1200);
  };

  Game.prototype.buildLevel = function () {
    this.blocks = [];
    this.blockCount = 0;
    this.worldW = 0;
    this.boosts = [];
    this.addBlocks(this.endless ? 7 : 8);
    if (!this.endless) {
      // 闯关模式：两杯咖啡，捡到回 1 点学分
      this.boosts = [
        { x: 900, dy: 188, y: 0, taken: false },
        { x: 1580, dy: 202, y: 0, taken: false }
      ];
    }
    this.player = { x: 90, y: 0, w: 32, h: 44, vx: 0, vy: 0, onGround: true, face: 1, squash: 0 };
    this.cam = 0;
    if (this.endless) {
      this.boss = null;
      this.flagX = Infinity;
    } else {
      this.flagX = this.worldW - 210;
      this.boss = { x: this.flagX, hp: 3, maxHp: 3, active: false, started: false, hit: 0, shake: 0 };
    }
  };

  Game.prototype.layout = function (initial) {
    this.groundH = Math.max(86, Math.min(130, H * 0.16));
    this.groundY = H - this.groundH;
    var gy = this.groundY;
    for (var i = 0; i < this.blocks.length; i++) {
      var b = this.blocks[i];
      b.y = gy - 198 + b.yOff;
    }
    for (var bi = 0; bi < this.boosts.length; bi++) {
      var bo = this.boosts[bi];
      bo.y = gy - (bo.dy || 188);
    }
    if (initial) {
      this.player.y = gy - this.player.h;
    } else if (this.player.y > gy - this.player.h) {
      this.player.y = gy - this.player.h;
    }
  };

  Game.prototype.jump = function () {
    if (this.state !== 'play') return;
    if (this.player.onGround) {
      this.player.vy = -790;
      this.player.onGround = false;
      this.player.squash = -0.35;
      beep(520, 0.09, 'square', 0.04);
    }
  };

  Game.prototype.move = function (dir) {
    if (this.state !== 'play') return;
    this.player.vx = dir * 330;
    if (dir !== 0) this.player.face = dir;
  };

  Game.prototype.allDone = function () {
    for (var i = 0; i < this.blocks.length; i++) if (!this.blocks[i].done) return false;
    return true;
  };

  Game.prototype.update = function (dt) {
    this.t += dt;
    var p = this.player;

    if (this.state === 'play') {
      if (!this.keyL && !this.keyR) p.vx *= 0.72;
      p.x += p.vx * dt;
      if (p.x < 20) p.x = 20;
      if (p.x > this.worldW - 60) p.x = this.worldW - 60;

      p.vy += 2000 * dt;
      p.y += p.vy * dt;

      var floor = this.groundY - p.h;
      if (p.y >= floor) {
        if (!p.onGround && p.vy > 300) { beep(180, 0.06, 'sine', 0.03); p.squash = 0.3; }
        p.y = floor; p.vy = 0; p.onGround = true;
      } else {
        p.onGround = false;
      }
      p.squash += (0 - p.squash) * Math.min(1, dt * 10);

      // 顶砖块
      for (var i = 0; i < this.blocks.length; i++) {
        var b = this.blocks[i];
        if (b.done) continue;
        var overlapX = p.x + p.w > b.x + 6 && p.x < b.x + b.w - 6;
        if (overlapX && p.vy < 0 && p.y <= b.y + b.h + 4 && p.y >= b.y + b.h - 26) {
          b.bump = 1;
          this.openQuiz(b.q, 'block', b);
          break;
        }
      }

      // 咖啡
      for (var k = 0; k < this.boosts.length; k++) {
        var c = this.boosts[k];
        if (c.taken) continue;
        if (Math.abs((p.x + p.w / 2) - c.x) < 30 && Math.abs((p.y + p.h / 2) - c.y) < 42) {
          c.taken = true;
          if (this.hp < this.maxHp) {
            this.hp++;
            this.msg = { text: '喝口咖啡，学分 +1', life: 1.8, color: '#ffd166' };
          } else {
            this.score += 80;
            this.msg = { text: '精神百倍！+80 分', life: 1.8, color: '#ffd166' };
          }
          beep(720, 0.1, 'sine', 0.05);
          this.burst(c.x, c.y, '#ffd166');
          updateHUD();
        }
      }

      // 无限模式：往前一直生成；闯关模式：尽头是 Boss
      if (this.endless) {
        var lastX = this.blocks.length ? this.blocks[this.blocks.length - 1].x : 0;
        if (p.x > lastX - 700) this.addBlocks(4);
      } else if (this.boss) {
        if (this.allDone()) {
          this.boss.active = true;
          if (!this.boss.started && p.x + p.w > this.boss.x - 40) {
            this.boss.started = true;
            this.openBoss();
          }
        } else if (p.x + p.w > this.boss.x - 40) {
          p.x = this.boss.x - p.w - 42;
          p.vx = -100;
          if (!this.msg || this.msg.life < 0.4) {
            var left = 0;
            for (var bi = 0; bi < this.blocks.length; bi++) if (!this.blocks[bi].done) left++;
            this.msg = { text: '还差 ' + left + ' 个考点，先回去顶砖块', life: 2.2, color: '#ffd166' };
          }
        }
      }

      var target = p.x - W * 0.34;
      target = Math.max(0, Math.min(this.worldW - W, target));
      this.cam += (target - this.cam) * Math.min(1, dt * 7);
    }

    for (var k2 = 0; k2 < this.blocks.length; k2++) {
      if (this.blocks[k2].bump > 0) this.blocks[k2].bump = Math.max(0, this.blocks[k2].bump - dt * 3.2);
    }
    if (this.boss && this.boss.shake > 0) this.boss.shake = Math.max(0, this.boss.shake - dt * 3);

    for (var pi = this.particles.length - 1; pi >= 0; pi--) {
      var pt = this.particles[pi];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 1400 * dt; pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(pi, 1);
    }
    for (var fi = this.floats.length - 1; fi >= 0; fi--) {
      var f = this.floats[fi];
      f.y -= 42 * dt; f.life -= dt;
      if (f.life <= 0) this.floats.splice(fi, 1);
    }
    if (this.msg) {
      this.msg.life -= dt;
      if (this.msg.life <= 0) this.msg = null;
    }
  };

  Game.prototype.burst = function (x, y, color) {
    var n = qualityLevel === 0 ? 4 : (qualityLevel === 2 ? 18 : 10);
    for (var i = 0; i < n; i++) {
      this.particles.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 260,
        vy: -Math.random() * 280 - 40,
        life: 0.5 + Math.random() * 0.4,
        color: color,
        r: 2 + Math.random() * 3
      });
    }
  };

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // ---------- 绘制缓存 ----------
  var backdrop = null, skyline = null, groundCache = null;
  var SKYLINE_W = 16 * 210;
  var backdropKey = '', skylineKey = '', groundKey = '';

  function ensureBackdrop(bg) {
    var key = W + 'x' + H + '|' + (bg.sky ? bg.sky.join(',') : '') + '|' + (bg.nebula ? 1 : 0) + '|' + DPR + '|' + qualityLevel;
    if (backdrop && backdropKey === key) return;
    backdropKey = key;
    backdrop = document.createElement('canvas');
    backdrop.width = Math.max(1, Math.round(W * DPR));
    backdrop.height = Math.max(1, Math.round(H * DPR));
    var c = backdrop.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    var sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, bg.sky[0]);
    sky.addColorStop(0.55, bg.sky[1]);
    sky.addColorStop(1, bg.sky[2]);
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    if (bg.nebula) {
      var ng = c.createRadialGradient(W * 0.7, H * 0.25, 10, W * 0.7, H * 0.25, W * 0.6);
      ng.addColorStop(0, 'rgba(160,110,255,0.30)');
      ng.addColorStop(1, 'rgba(160,110,255,0)');
      c.fillStyle = ng; c.fillRect(0, 0, W, H);
    }
    c.fillStyle = bg.star;
    c.globalAlpha = 0.35;
    var st = qualityLevel === 0 ? 18 : (qualityLevel === 2 ? 110 : 60);
    for (var i = 5; i < st; i++) {
      c.fillRect((i * 137.5) % W, (i * 53) % (H * 0.5), bg.snow ? 3 : 2, bg.snow ? 3 : 2);
    }
    c.globalAlpha = 1;
  }

  function ensureSkyline(bg, groundY) {
    var key = (bg.build || '') + '|' + groundY + '|' + H + '|' + DPR;
    if (skyline && skylineKey === key) return;
    skylineKey = key;
    skyline = document.createElement('canvas');
    skyline.width = Math.max(1, Math.round(SKYLINE_W * DPR));
    skyline.height = Math.max(1, Math.round(H * DPR));
    var c = skyline.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (var bI = 0; bI < 16; bI++) {
      var bx = bI * 210;
      var bh = 90 + ((bI * 71) % 5) * 42;
      c.fillStyle = bg.build;
      c.fillRect(bx, groundY - bh, 150, bh);
      c.fillStyle = 'rgba(255,214,140,0.18)';
      for (var wy = 0; wy < 4; wy++) {
        for (var wx = 0; wx < 3; wx++) {
          if ((bI + wy * 3 + wx) % 5 === 0) continue;
          c.fillRect(bx + 18 + wx * 42, groundY - bh + 18 + wy * 30, 20, 14);
        }
      }
    }
  }

  function ensureGround(bg, worldW, groundH) {
    var key = (bg.ground || '') + '|' + (bg.grass || '') + '|' + worldW + '|' + groundH + '|' + DPR;
    if (groundCache && groundKey === key) return;
    groundKey = key;
    groundCache = document.createElement('canvas');
    groundCache.width = Math.max(1, Math.round(worldW * DPR));
    groundCache.height = Math.max(1, Math.round((groundH + 6) * DPR));
    var c = groundCache.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = bg.ground;
    c.fillRect(0, 6, worldW, groundH);
    c.fillStyle = bg.grass;
    c.fillRect(0, 0, worldW, 8);
    c.fillStyle = 'rgba(255,255,255,0.06)';
    for (var g = 0; g < worldW; g += 64) c.fillRect(g, 26, 30, 3);
  }

  function blockSprite(b) {
    var label = b.q.subject || b.subject || '';
    var key = (b.done ? 1 : 0) + '|' + (b.ok ? 1 : 0) + '|' + (b.skipped ? 1 : 0) + '|' + b.q.type + '|' + label;
    if (b._sprite && b._spriteKey === key) return b._sprite;
    var w = b.w, h = b.h + 22;
    var cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(w * DPR));
    cv.height = Math.max(1, Math.round(h * DPR));
    var c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    var col = TYPE_COLOR[b.q.type] || '#888';
    c.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(c, 2, 6, w, b.h, 10); c.fill();
    c.fillStyle = b.done ? (b.ok ? '#c9973f' : (b.skipped ? '#3f4859' : '#5c4a4a')) : col;
    roundRect(c, 0, 0, w, b.h, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(c, 5, 5, w - 10, 12, 5); c.fill();
    c.fillStyle = '#fff';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (b.done) {
      c.font = 'bold 24px system-ui, sans-serif';
      c.fillText(b.ok ? '✓' : (b.skipped ? '–' : '×'), w / 2, b.h / 2 + 1);
    } else {
      c.font = 'bold 13px system-ui, sans-serif';
      c.fillText(TYPE_LABEL[b.q.type] || '?', w / 2, b.h / 2 + 1);
    }
    if (label) {
      c.font = '11px system-ui, sans-serif';
      var lw = c.measureText(label).width + 14;
      c.fillStyle = 'rgba(8,12,20,0.62)';
      roundRect(c, w / 2 - lw / 2, b.h + 4, lw, 17, 8); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.fillText(label, w / 2, b.h + 13);
    }
    b._sprite = cv; b._spriteKey = key;
    return cv;
  }


  // ---------- 皮膚特效（依 fx 類型 + 畫質） ----------
  function fxCount(base) {
    if (qualityLevel === 0) return Math.max(2, Math.round(base * 0.35));
    if (qualityLevel === 2) return Math.round(base * 1.8);
    return base;
  }

  function drawBgFx(bg, t) {
    var fx = bg && bg.fx;
    if (!fx) return;
    var i, n, x, y;
    if (fx === 'snow') {
      n = fxCount(28);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (i = 0; i < n; i++) {
        x = ((i * 97 + t * (18 + i % 5)) % W);
        y = ((i * 53 + t * (30 + (i % 7) * 12)) % H);
        ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 3));
      }
    } else if (fx === 'leaves') {
      n = fxCount(14);
      ctx.fillStyle = 'rgba(255,170,90,0.75)';
      for (i = 0; i < n; i++) {
        x = ((i * 131 + t * (16 + i % 4)) % W);
        y = ((i * 71 + t * (26 + (i % 5) * 10)) % H);
        ctx.save();
        ctx.translate(x, y); ctx.rotate(t * 1.6 + i);
        ctx.fillRect(-3, -2, 6, 4);
        ctx.restore();
      }
    } else if (fx === 'dust') {
      n = fxCount(18);
      ctx.fillStyle = 'rgba(255,225,170,0.5)';
      for (i = 0; i < n; i++) {
        x = ((i * 173 + Math.sin(t * 0.6 + i) * 30) % W + W) % W;
        y = ((i * 61 - t * (6 + i % 3)) % H + H) % H;
        ctx.fillRect(x, y, 2, 2);
      }
    } else if (fx === 'gold') {
      n = fxCount(20);
      ctx.fillStyle = 'rgba(255,209,102,0.7)';
      for (i = 0; i < n; i++) {
        x = ((i * 149 + t * (10 + i % 4)) % W);
        y = ((i * 67 - t * (12 + i % 3)) % H + H) % H;
        ctx.fillRect(x, y, 2, 2);
      }
    } else if (fx === 'aurora') {
      n = fxCount(5);
      for (i = 0; i < n; i++) {
        var yy = H * (0.12 + i * 0.09) + Math.sin(t * 0.5 + i * 1.3) * 18;
        var g2 = ctx.createLinearGradient(0, yy, 0, yy + 26);
        g2.addColorStop(0, 'rgba(120,255,210,0)');
        g2.addColorStop(0.5, 'rgba(120,255,210,0.10)');
        g2.addColorStop(1, 'rgba(120,255,210,0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, yy, W, 26);
      }
    } else if (fx === 'neon') {
      n = fxCount(10);
      for (i = 0; i < n; i++) {
        x = ((i * 211 + t * (24 + (i % 3) * 8)) % (W + 40)) - 20;
        var c2 = i % 2 ? 'rgba(255,109,214,0.25)' : 'rgba(80,220,255,0.25)';
        ctx.fillStyle = c2;
        ctx.fillRect(x, H * 0.58, 3, 28);
      }
      ctx.fillStyle = 'rgba(255,109,214,0.07)';
      ctx.fillRect(0, (t * 60) % H, W, 2);
    } else if (fx === 'stars') {
      n = fxCount(16);
      for (i = 0; i < n; i++) {
        x = (i * 137) % W;
        y = (i * 71) % (H * 0.5);
        ctx.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(t * 1.2 + i));
        ctx.fillStyle = '#cfe0ff';
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawCharFx(ch, cx, cy, t) {
    var fx = ch && ch.fx;
    if (!fx) return;
    var i, n = fxCount(12), x, y, a;
    if (fx === 'fire' || fx === 'gold' || fx === 'sparkle') {
      ctx.fillStyle = fx === 'fire' ? '#ff8a3d' : (fx === 'gold' ? '#ffd166' : '#ffffff');
      for (i = 0; i < n; i++) {
        x = cx + Math.sin(t * 2.4 + i * 1.7) * 14;
        y = cy - ((t * 70 + i * 23) % 60) + 10;
        a = 1 - ((t * 70 + i * 23) % 60) / 60;
        ctx.globalAlpha = Math.max(0, a * 0.9);
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
    } else if (fx === 'magic' || fx === 'stars' || fx === 'petal') {
      ctx.fillStyle = fx === 'magic' ? '#b487ff' : (fx === 'petal' ? '#ff9ed1' : '#8fd0ff');
      for (i = 0; i < n; i++) {
        var ang = t * 1.4 + i * 1.05;
        var rad = 20 + (i % 4) * 6;
        x = cx + Math.cos(ang) * rad;
        y = cy - 6 + Math.sin(ang) * rad * 0.5;
        ctx.globalAlpha = 0.7;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
    } else if (fx === 'snow') {
      ctx.fillStyle = '#ffffff';
      for (i = 0; i < n; i++) {
        x = cx + Math.sin(t + i * 2.1) * 18;
        y = cy + ((t * 40 + i * 19) % 40) - 20;
        ctx.globalAlpha = 0.8;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
    } else if (fx === 'electric') {
      ctx.strokeStyle = 'rgba(120,240,255,0.85)';
      ctx.lineWidth = 1.4;
      for (i = 0; i < 2; i++) {
        var ph = t * 9 + i * 2;
        ctx.beginPath();
        var ex = cx + (i ? 1 : -1) * 22, ey = cy - 8;
        ctx.moveTo(cx + (i ? 10 : -10), cy - 14);
        ctx.lineTo((cx + ex) / 2 + Math.sin(ph) * 5, (cy - 14 + ey) / 2 + Math.cos(ph * 1.3) * 4);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    } else if (fx === 'mist') {
      ctx.fillStyle = 'rgba(200,220,255,0.25)';
      for (i = 0; i < 4; i++) {
        x = cx + Math.sin(t * 0.9 + i * 1.7) * 16;
        y = cy + 4 + i * 3;
        ctx.beginPath();
        ctx.ellipse(x, y, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  Game.prototype.draw = function () {
    var groundY = this.groundY, cam = this.cam;

    var bg = this.bgset || SkinData.bgOf('night');
    ensureBackdrop(bg);
    if (backdrop) ctx.drawImage(backdrop, 0, 0, W, H);
    drawBgFx(bg, this.t);
    ctx.fillStyle = bg.star;
    var starCount = qualityLevel === 0 ? 3 : (qualityLevel === 2 ? 20 : 10);
    for (var si = 0; si < starCount; si++) {
      var sxp = ((si * 137.5) % W) - (cam * 0.05) % W;
      if (sxp < 0) sxp += W;
      var syp = (si * 53) % (H * 0.5);
      ctx.globalAlpha = 0.15 + 0.25 * Math.abs(Math.sin(this.t * 0.6 + si));
      ctx.fillRect(sxp, syp, bg.snow ? 3 : 2, bg.snow ? 3 : 2);
    }
    ctx.globalAlpha = 1;
    ensureSkyline(bg, groundY);
    if (skyline) {
      ctx.save();
      ctx.translate(-(cam * 0.18), 0);
      ctx.drawImage(skyline, 0, 0, SKYLINE_W, H);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(-cam, 0);

    // 地面（缓存）
    ensureGround(bg, this.worldW, this.groundH);
    if (groundCache) ctx.drawImage(groundCache, 0, groundY - 6, this.worldW, this.groundH + 6);

    // 砖块（整块烘焙后 drawImage）
    for (var i2 = 0; i2 < this.blocks.length; i2++) {
      var b = this.blocks[i2];
      var by = b.y - b.bump * 10;
      ctx.drawImage(blockSprite(b), b.x, by, b.w, b.h + 22);
    }

    // 咖啡
    for (var c = 0; c < this.boosts.length; c++) {
      var cup = this.boosts[c];
      if (cup.taken) continue;
      var float = Math.sin(this.t * 2.4 + c) * 4;
      ctx.save();
      ctx.translate(cup.x, cup.y + float);
      ctx.fillStyle = '#f3f6ff';
      roundRect(ctx, -11, -10, 22, 22, 4); ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      roundRect(ctx, -8, -7, 16, 7, 2); ctx.fill();
      ctx.strokeStyle = '#f3f6ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(15, 0, 6, -1.2, 1.2); ctx.stroke();
      ctx.restore();
    }

    // Boss
    var boss = this.boss;
    if (boss) {
      var bx2 = boss.x + (boss.shake ? (Math.random() - 0.5) * boss.shake * 8 : 0);
      var bh2 = 168;
      ctx.save();
      ctx.globalAlpha = boss.active ? 1 : 0.45;
      // 身体
      ctx.fillStyle = '#0b0f1a';
      ctx.beginPath();
      ctx.moveTo(bx2 - 44, groundY);
      ctx.quadraticCurveTo(bx2 - 52, groundY - 130, bx2, groundY - bh2);
      ctx.quadraticCurveTo(bx2 + 52, groundY - 130, bx2 + 44, groundY);
      ctx.closePath();
      ctx.fill();
      // 眼睛
      ctx.fillStyle = boss.hp > 0 ? '#ff5b5b' : '#4a2a2a';
      ctx.beginPath();
      ctx.arc(bx2 - 14, groundY - 118, 5.5, 0, Math.PI * 2);
      ctx.arc(bx2 + 14, groundY - 118, 5.5, 0, Math.PI * 2);
      ctx.fill();
      // 角
      ctx.fillStyle = '#0b0f1a';
      ctx.beginPath();
      ctx.moveTo(bx2 - 30, groundY - 150); ctx.lineTo(bx2 - 44, groundY - 186); ctx.lineTo(bx2 - 14, groundY - 162);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx2 + 30, groundY - 150); ctx.lineTo(bx2 + 44, groundY - 186); ctx.lineTo(bx2 + 14, groundY - 162);
      ctx.closePath(); ctx.fill();
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillStyle = '#ffd166';
      ctx.textAlign = 'center';
      ctx.fillText('期末', bx2, groundY - 78);
      // 血条
      if (boss.active) {
        var bw = 78;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        roundRect(ctx, bx2 - bw / 2, groundY - 210, bw, 9, 5); ctx.fill();
        ctx.fillStyle = '#ff6b6b';
        roundRect(ctx, bx2 - bw / 2, groundY - 210, bw * Math.max(0, boss.hp) / boss.maxHp, 9, 5); ctx.fill();
      }
      ctx.restore();
    }

    // 玩家
    var p = this.player;
    var sx = 1 + p.squash * 0.4, sy = 1 - p.squash * 0.4;

    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2, groundY + 3, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h);
    ctx.scale(sx * (p.face >= 0 ? 1 : -1), sy);
    var ch = this.charset || SkinData.charOf('scholar');
    ctx.fillStyle = ch.robe;
    roundRect(ctx, -16, -30, 32, 30, 7); ctx.fill();
    ctx.fillStyle = ch.trim;
    ctx.beginPath();
    ctx.moveTo(-7, -30); ctx.lineTo(0, -18); ctx.lineTo(7, -30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = ch.face;
    roundRect(ctx, -12, -46, 24, 20, 8); ctx.fill();
    ctx.fillStyle = ch.hat;
    ctx.fillRect(-15, -50, 30, 6);
    ctx.fillRect(-10, -56, 20, 7);
    if (ch.hatTall) { ctx.fillRect(-4, -74, 8, 20); }
    ctx.fillStyle = ch.accent;
    ctx.fillRect(6, -54, 4, 4);
    if (ch.crown) { ctx.fillRect(-9, -62, 18, 6); ctx.fillRect(-9, -68, 4, 7); ctx.fillRect(-2, -68, 4, 7); ctx.fillRect(5, -68, 4, 7); }
    ctx.fillStyle = ch.hat;
    ctx.fillRect(-6, -38, 3, 4);
    ctx.fillRect(3, -38, 3, 4);
    if (ch.glasses) {
      ctx.strokeStyle = ch.accent; ctx.lineWidth = 1.6;
      ctx.strokeRect(-8, -40, 7, 7); ctx.strokeRect(2, -40, 7, 7);
      ctx.beginPath(); ctx.moveTo(-1, -37); ctx.lineTo(2, -37); ctx.stroke();
    }
    if (ch.visor) {
      ctx.fillStyle = 'rgba(120,200,255,0.55)';
      roundRect(ctx, -11, -43, 22, 10, 5); ctx.fill();
    }
    if (ch.beak) {
      ctx.fillStyle = ch.accent;
      ctx.beginPath(); ctx.moveTo(9, -35); ctx.lineTo(18, -32); ctx.lineTo(9, -29); ctx.closePath(); ctx.fill();
    }
    var swing = p.onGround ? Math.sin(this.t * 12) * (Math.abs(p.vx) > 20 ? 3 : 0) : -2;
    ctx.fillStyle = ch.leg;
    ctx.fillRect(-10, 0, 7, 8 + swing);
    ctx.fillRect(4, 0, 7, 8 - swing);
    ctx.restore();
    drawCharFx(ch, p.x + p.w / 2, p.y + p.h / 2, this.t);

    // 粒子 & 浮字
    for (var pi2 = 0; pi2 < this.particles.length; pi2++) {
      var pt2 = this.particles[pi2];
      ctx.globalAlpha = Math.max(0, Math.min(1, pt2.life * 2));
      ctx.fillStyle = pt2.color;
      ctx.beginPath(); ctx.arc(pt2.x, pt2.y, pt2.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (var fi2 = 0; fi2 < this.floats.length; fi2++) {
      var f2 = this.floats[fi2];
      ctx.globalAlpha = Math.max(0, Math.min(1, f2.life));
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillStyle = f2.color;
      ctx.fillText(f2.text, f2.x, f2.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (this.msg) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.msg.life * 2);
      ctx.font = 'bold 15px system-ui, sans-serif';
      var tw = ctx.measureText(this.msg.text).width + 32;
      ctx.fillStyle = 'rgba(10,16,28,0.86)';
      roundRect(ctx, W / 2 - tw / 2, 72, tw, 38, 19); ctx.fill();
      ctx.fillStyle = this.msg.color || '#fff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(this.msg.text, W / 2, 91);
      ctx.restore();
    }
  };

  // ---------- 答题 ----------
  var quizEl = document.getElementById('quiz');
  var qQuestion = document.getElementById('q-question');
  var qOptions = document.getElementById('q-options');
  var qFill = document.getElementById('q-fill');
  var qInput = document.getElementById('q-input');
  var qSubmit = document.getElementById('q-submit');
  var qFeedback = document.getElementById('q-feedback');
  var qTip = document.getElementById('q-tip');
  var qSubject = document.getElementById('q-subject');
  var qType = document.getElementById('q-type');
  var qBoss = document.getElementById('q-boss');
  var qNext = document.getElementById('q-next');
  var qSkip = document.getElementById('q-skip');
  var spellBox = document.getElementById('q-spell');
  var spellZh = document.getElementById('spell-zh');
  var spellWord = document.getElementById('spell-word');
  var spellInput = document.getElementById('spell-input');
  var spellCheck = document.getElementById('spell-check');
  var spellHint = document.getElementById('spell-hint');
  var spellTarget = '';
  var spellTries = 0;

  var active = null;   // {q, mode, block}
  var answered = false;
  var multiSel = {};

  function normText(s) {
    return String(s || '')
      .replace(/[\s，。、；：！？,.;:!?（）()「」“”"'‘’…—\-]/g, '')
      .toLowerCase();
  }

  function fillMatch(input, answer) {
    var a = normText(input), b = normText(answer);
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.length >= 2 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) return true;
    var d = window.QGen ? window.QGen.levenshtein(a, b) : 99;
    return d <= 1;
  }

  function isEnglishQ(q) {
    if (!q) return false;
    var subj = q.subject || '';
    if (/英文|English|大学英语/i.test(subj)) return true;
    var all = (q.q || '') + ' ' + (q.answer || '') + ' ' + ((q.a || []).join(' '));
    var latin = (all.match(/[A-Za-z]/g) || []).length;
    var cjk = (all.match(/[\u4e00-\u9fa5]/g) || []).length;
    return latin >= 12 && latin > cjk;
  }

  function spellTargetOf(q) {
    return (q && q.spell) ? String(q.spell) : '';
  }

  function normSpell(str) {
    return String(str || '').toLowerCase().replace(/[.,!?;:'"‘’“”]/g, '').replace(/\s+/g, ' ').trim();
  }

  function startSpell(q) {
    var target = spellTargetOf(q);
    if (!target) return;
    spellTarget = target;
    spellTries = 0;
    spellBox.style.display = 'block';
    var lines = [];
    if (q.zh) lines.push('譯：' + q.zh);
    if (q.spellZh) lines.push('意思：' + q.spellZh);
    lines.push('請照着打一次下面的英文：');
    spellZh.textContent = lines.join('\n');
    spellZh.style.whiteSpace = 'pre-line';
    spellWord.textContent = target;
    spellInput.value = '';
    spellInput.disabled = false;
    spellCheck.disabled = false;
    spellHint.className = 'spell-hint';
    spellHint.textContent = '共 ' + target.length + ' 個字符，大小寫不拘';
    qNext.style.display = 'none';
    setTimeout(function () { spellInput.focus(); }, 150);
  }

  function checkSpell() {
    if (!spellBox.style.display || spellBox.style.display === 'none') return;
    var ok = normSpell(spellInput.value) === normSpell(spellTarget);
    if (ok) {
      spellHint.className = 'spell-hint good';
      spellHint.textContent = '拼對了！';
      spellInput.disabled = true;
      spellCheck.disabled = true;
      setTimeout(function () {
        spellBox.style.display = 'none';
        qNext.style.display = 'inline-block';
      }, 500);
      beep(880, 0.1, 'triangle', 0.05);
      return;
    }
    spellTries++;
    spellHint.className = 'spell-hint bad';
    if (spellTries >= 3) {
      spellHint.textContent = '答案是：' + spellTarget + '（照着打一次）';
    } else if (spellTries === 2) {
      spellHint.textContent = '再試一次。提示：' + spellTarget.charAt(0) + '…（共 ' + spellTarget.length + ' 個字符）';
    } else {
      spellHint.textContent = '不對，再打一次。';
    }
    beep(220, 0.12, 'sawtooth', 0.04);
  }

  if (spellCheck) spellCheck.addEventListener('click', checkSpell);
  if (spellInput) {
    spellInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); checkSpell(); }
    });
  }

  Game.prototype.openQuiz = function (q, mode, block) {
    if (!q) return;
    this.state = 'quiz';
    this._needDraw = true;
    this.player.vx = 0;
    this.quizMode = mode || 'block';
    active = { q: q, mode: mode || 'block', block: block || null };
    answered = false;
    multiSel = {};

    qSubject.textContent = (window.I18N ? I18N.conv(q.subject || this.subject || '综合') : (q.subject || this.subject || '综合'));
    qSubject.style.background = colorOf(q.subject || this.subject);
    qType.textContent = (window.I18N ? I18N.conv(TYPE_LABEL[q.type]) : TYPE_LABEL[q.type]) || '题目';
    qType.style.background = TYPE_COLOR[q.type] || '#555';

    if (this.quizMode === 'boss') {
      qBoss.style.display = 'inline-block';
      qBoss.textContent = '期末Boss ' + '♥'.repeat(Math.max(0, this.boss.hp));
    } else {
      qBoss.style.display = 'none';
    }

    qQuestion.textContent = q.q;
    qFeedback.textContent = '';
    qFeedback.className = 'feedback';
    qTip.textContent = '';
    qNext.style.display = 'none';
    spellBox.style.display = 'none';
    spellTarget = '';
    qSkip.style.display = 'block';
    qSkip.disabled = false;
    qSkip.textContent = '不会，跳过这题';

    qOptions.innerHTML = '';
    qFill.style.display = 'none';

    if (q.type === 'fill') {
      qFill.style.display = 'flex';
      qInput.value = '';
      qInput.disabled = false;
      qSubmit.disabled = false;
      setTimeout(function () { qInput.focus(); }, 120);
      return showSheet();
    }

    var items = [];
    if (q.type === 'judge') {
      items = [{ text: '正确', ok: q.ok }, { text: '错误', ok: !q.ok }];
    } else if (q.type === 'multi') {
      items = q.a.map(function (t, i) { return { text: t, ok: q.ks.indexOf(i) >= 0 }; });
    } else {
      items = q.a.map(function (t, i) { return { text: t, ok: i === q.k }; });
    }
    if (q.type === 'multi') shuffleArr(items);

    var letters = 'ABCDEFG';
    items.forEach(function (o, idx) {
      var btn = document.createElement('button');
      btn.className = 'opt' + (q.type === 'multi' ? ' multi' : '');
      btn.innerHTML = '<span class="key">' + letters[idx] + '</span><span class="txt"></span>';
      btn.querySelector('.txt').textContent = o.text;
      btn.addEventListener('click', function () {
        if (answered) return;
        if (q.type === 'multi') {
          multiSel[idx] = !multiSel[idx];
          btn.classList.toggle('picked', !!multiSel[idx]);
          return;
        }
        answered = true;
        var all = qOptions.querySelectorAll('.opt');
        for (var i = 0; i < all.length; i++) all[i].disabled = true;
        if (o.ok) gradeCorrect(btn); else gradeWrong(btn, all, items);
      });
      qOptions.appendChild(btn);
    });

    if (q.type === 'multi') {
      var ok = document.createElement('button');
      ok.className = 'big small';
      ok.textContent = '确认提交';
      ok.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        var all = qOptions.querySelectorAll('.opt');
        for (var i = 0; i < all.length; i++) all[i].disabled = true;
        var good = true;
        for (var j = 0; j < items.length; j++) {
          var picked = !!multiSel[j];
          if (picked !== items[j].ok) good = false;
          if (items[j].ok) all[j].classList.add('right');
          else if (picked) all[j].classList.add('wrong');
        }
        if (good) gradeCorrect(null); else gradeWrong(null, all, items, true);
      });
      qOptions.appendChild(ok);
    }

    // 數學類題目自動彈出計算機
    var subj = String(q.subject || this.subject || '');
    var isMath = /數學|数学|數學試卷|DSE數學/.test(subj);
    if (isMath) { showCalc(); if (calcToggleBtn) calcToggleBtn.classList.add('on'); }
    else { hideCalc(); }
    showSheet();
    refreshI18N();
  };

  function shuffleArr(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function showSheet() {
    quizEl.classList.add('show');
  }

  function gradeCorrect(btn) {
    var g = game, q = active.q, mode = active.mode;
    if (q.type === 'judge' || q.type === 'mcq') { /* 已经高亮 */ }
    qFeedback.textContent = '答对了！';
    qFeedback.className = 'feedback good';
    g.combo++;
    if (g.combo > g.bestCombo) g.bestCombo = g.combo;
    if (g.combo === 3 || g.combo === 5 || g.combo === 10 || g.combo === 15 || g.combo === 20) {
      g.score += 50;
      toast('連擊 x' + g.combo + '！獎勵 +50 分');
    }
    var base = mode === 'boss' ? 200 : 100;
    var gain = base + (g.combo - 1) * 25;
    g.score += gain;
    g.correct++;
    g.answered++;
    if (mode === 'boss') {
      g.boss.hp = Math.max(0, g.boss.hp - 1);
      g.boss.shake = 1;
      qBoss.textContent = '期末Boss ' + '♥'.repeat(g.boss.hp);
      g.burst(g.boss.x, g.boss.y || 300, '#ffd166');
      g.floats.push({ x: g.boss.x, y: (g.boss.y || 300) - 30, text: '-' + 1 + ' HP', life: 1.1, color: '#ffd166' });
    } else if (active.block) {
      active.block.done = true;
      active.block.ok = true;
      g.burst(active.block.x + active.block.w / 2, active.block.y + 26, '#ffd166');
      g.floats.push({ x: active.block.x + active.block.w / 2, y: active.block.y - 6, text: '+' + gain, life: 1.1, color: '#ffd166' });
    }
    var correctTip = q.tip ? '解析：' + q.tip : '';
    if (q.zh && q.type === 'fill') correctTip += (correctTip ? '\n' : '') + '譯：' + q.zh;
    qTip.textContent = correctTip;
    qTip.style.whiteSpace = 'pre-line';
    beep(880, 0.09, 'triangle', 0.05);
    setTimeout(function () { beep(1180, 0.12, 'triangle', 0.05); }, 90);
    afterAnswer();
  }

  function gradeWrong(btn, all, items, isMulti) {
    var g = game, q = active.q, mode = active.mode;
    if (btn) btn.classList.add('wrong');
    if (q.type === 'judge' || q.type === 'mcq') {
      for (var j = 0; j < items.length; j++) {
        if (items[j].ok) all[j].classList.add('right');
      }
    }
    qFeedback.textContent = g.endless ? '答错了（无限模式不扣学分）' : '答错了，扣 1 点学分';
    qFeedback.className = 'feedback bad';
    g.combo = 0;
    if (!g.endless) g.hp--;
    g.answered++;
    if (mode === 'boss') {
      qBoss.textContent = '期末Boss ' + '♥'.repeat(Math.max(0, g.boss.hp));
    } else if (active.block) {
      active.block.done = true;
      active.block.ok = false;
      g.burst(active.block.x + active.block.w / 2, active.block.y + 26, '#ff6b6b');
    }
    qTip.textContent = q.tip ? '解析：' + q.tip : (q.type === 'fill' ? '正确答案：' + q.answer : '');
    if (q.zh) { qTip.textContent += '\n譯：' + q.zh; qTip.style.whiteSpace = 'pre-line'; }
    var needSpell = !!(q && q.spell);
    beep(220, 0.18, 'sawtooth', 0.05);
    afterAnswer();
    if (needSpell) startSpell(q);
  }

  function afterAnswer() {
    qSkip.style.display = 'none';
    qSkip.disabled = true;
    if (game.combo > 1) game.msg = { text: '连击 x' + game.combo, life: 1.4, color: '#ffd166' };
    updateHUD();
    var bossDead = game.quizMode === 'boss' && game.boss.hp <= 0;
    if (bossDead) {
      qNext.textContent = '击败 Boss';
    } else {
      qNext.textContent = '继续';
    }
    qNext.style.display = 'inline-block';
  }

  qSubmit.addEventListener('click', function () {
    if (answered) return;
    var q = active.q;
    var val = qInput.value;
    if (!String(val).trim()) { qFeedback.textContent = '先写点什么吧'; qFeedback.className = 'feedback bad'; return; }
    answered = true;
    qInput.disabled = true;
    qSubmit.disabled = true;
    if (fillMatch(val, q.answer)) gradeCorrect(null);
    else {
      qFeedback.textContent = (g.endless ? '答错了（无限模式不扣学分）' : '答错了，扣 1 点学分') + '（正确答案：' + q.answer + '）';
      qFeedback.className = 'feedback bad';
      var g = game;
      g.combo = 0; if (!g.endless) g.hp--; g.answered++;
      if (active.mode === 'boss') qBoss.textContent = '期末Boss ' + '♥'.repeat(Math.max(0, g.boss.hp));
      else if (active.block) { active.block.done = true; active.block.ok = false; }
      updateHUD();
      qSkip.style.display = 'none';
      qSkip.disabled = true;
      var bossDead2 = g.quizMode === 'boss' && g.boss.hp <= 0;
      qNext.textContent = bossDead2 ? '击败 Boss' : '继续';
      qNext.style.display = 'inline-block';
      if (q.spell) startSpell(q);
      beep(220, 0.18, 'sawtooth', 0.05);
    }
  });
  qInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); qSubmit.click(); }
  });

  qSkip.addEventListener('click', function () {
    if (answered) return;
    var q = active.q, mode = active.mode;
    answered = true;
    qSkip.disabled = true;
    qSkip.style.display = 'none';

    // 禁用选项 / 输入
    var all = qOptions.querySelectorAll('.opt');
    for (var i = 0; i < all.length; i++) all[i].disabled = true;
    if (q.type === 'fill') { qInput.disabled = true; qSubmit.disabled = true; }
    if (q.type !== 'judge' && q.type !== 'mcq' && q.a) {
      // 多选：把正确答案标出来
      for (var j = 0; j < q.a.length; j++) {
        if (q.ks && q.ks.indexOf(j) >= 0) all[j].classList.add('right');
      }
    } else if (all.length) {
      for (var k = 0; k < all.length; k++) {
        var isRight = (q.type === 'judge') ? ((k === 0) === q.ok) : (k === q.k);
        if (isRight) all[k].classList.add('right');
      }
    }

    var g = game;
    g.combo = 0;
    g.skipped++;
    g.answered++;
    if (mode === 'boss') {
      qBoss.textContent = '期末Boss ' + '♥'.repeat(Math.max(0, g.boss.hp));
    } else if (active.block) {
      // 挂掉的砖块不再触发，但不算答错
      active.block.done = true;
      active.block.ok = false;
      active.block.skipped = true;
    }

    qFeedback.textContent = mode === 'boss' ? '跳过，Boss 毫发无伤' : '已跳过，这题不计分也不扣学分';
    qFeedback.className = 'feedback skip';
    var ans = '';
    if (q.type === 'judge') ans = q.ok ? '正确' : '错误';
    else if (q.type === 'fill') ans = q.answer;
    else if (q.type === 'mcq') ans = q.a[q.k];
    else if (q.type === 'multi') ans = q.ks.map(function (i) { return q.a[i]; }).join(' / ');
    qTip.textContent = (q.tip ? '解析：' + q.tip + ' ' : '') + (ans ? '答案：' + ans : '');
    updateHUD();
    qNext.textContent = '继续';
    qNext.style.display = 'inline-block';
    beep(300, 0.1, 'sine', 0.04);
  });

  qNext.addEventListener('click', function () {
    quizEl.classList.remove('show');
    var g = game;
    var bossDead = g.quizMode === 'boss' && g.boss.hp <= 0;

    if (bossDead) {
      g.state = 'win';
      beep(660, 0.12, 'triangle', 0.06);
      setTimeout(function () { beep(880, 0.2, 'triangle', 0.06); }, 140);
      showResult();
      return;
    }
    if (g.hp <= 0) {
      g.state = 'over';
      showResult();
      return;
    }
    if (g.quizMode === 'boss') {
      // 继续下一题 Boss 战
      g.openBoss();
      return;
    }
    g.state = 'play';
    g.player.vy = Math.max(g.player.vy, 260);
  });

  // Boss 战
  Game.prototype.openBoss = function () {
    if (this.boss.hp <= 0) { this.state = 'win'; showResult(); return; }
    var q = this.next();
    if (!q) { this.state = 'win'; showResult(); return; }
    this.openQuiz(q, 'boss', null);
  };

  // ---------- HUD ----------
  var hudScore = document.getElementById('hud-score');
  var hudHp = document.getElementById('hud-hp');
  var hudBar = document.getElementById('hud-bar');
  var hudCombo = document.getElementById('hud-combo');

  var _hudLast = { score: -1, hearts: '', combo: '', bar: '' };
  var _hudRight = null;
  function updateHUD() {
    if (!game) return;
    if (game.score !== _hudLast.score) {
      _hudLast.score = game.score;
      hudScore.textContent = game.score;
    }
    var hearts = '';
    for (var i = 0; i < game.maxHp; i++) hearts += i < game.hp ? '♥' : '♡';
    if (hearts !== _hudLast.hearts) {
      _hudLast.hearts = hearts;
      hudHp.textContent = hearts;
    }
    if (!_hudRight) _hudRight = document.querySelector('.hud-right');
    var hudRight = _hudRight;
    if (game.endless) {
      if (hudRight) hudRight.style.display = 'none';
      var c1 = '∞ 已答 ' + game.answered;
      if (c1 !== _hudLast.combo) { _hudLast.combo = c1; hudCombo.textContent = c1; }
    } else {
      if (hudRight) hudRight.style.display = 'flex';
      var c2 = game.combo > 1 ? '连击 x' + game.combo : '';
      if (c2 !== _hudLast.combo) { _hudLast.combo = c2; hudCombo.textContent = c2; }
      var total = game.blocks.length || 1;
      var doneN = 0;
      for (var bi = 0; bi < game.blocks.length; bi++) if (game.blocks[bi].done) doneN++;
      var bw = (doneN / total * 100).toFixed(1) + '%';
      if (bw !== _hudLast.bar) { _hudLast.bar = bw; hudBar.style.width = bw; }
    }
  }

  var quitBtn = document.getElementById('hud-quit');
  if (quitBtn) {
    quitBtn.addEventListener('click', function () {
      if (!game || game.state !== 'play') return;
      game.state = 'over';
      quitBtn.style.display = 'none';
      showResult();
    });
  }

  // ---------- 暂停 / 退出 ----------
  var pauseEl = document.getElementById('pause');
  var pauseBtn = document.getElementById('hud-pause');

  function openPause() {
    if (!game || game.state !== 'play') return;
    game.state = 'paused';
    pauseEl.classList.add('show');
    if (pauseBtn) pauseBtn.style.display = 'none';
  }

  function closePause() {
    if (!game || game.state !== 'paused') return;
    game.state = 'play';
    pauseEl.classList.remove('show');
    if (pauseBtn) pauseBtn.style.display = 'block';
    last = 0;
  }

  if (pauseBtn) pauseBtn.addEventListener('click', openPause);

  var pauseResume = document.getElementById('pause-resume');
  if (pauseResume) pauseResume.addEventListener('click', closePause);

  var pauseFinish = document.getElementById('pause-finish');
  if (pauseFinish) {
    pauseFinish.addEventListener('click', function () {
      if (!game) return;
      pauseEl.classList.remove('show');
      game.state = 'over';
      if (pauseBtn) pauseBtn.style.display = 'none';
      var q = document.getElementById('hud-quit');
      if (q) q.style.display = 'none';
      showResult();
    });
  }

  var pauseHome = document.getElementById('pause-home');
  if (pauseHome) {
    pauseHome.addEventListener('click', function () {
      pauseEl.classList.remove('show');
      if (pauseBtn) pauseBtn.style.display = 'none';
      var q = document.getElementById('hud-quit');
      if (q) q.style.display = 'none';
      game = null;
      document.getElementById('start').classList.add('show');
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && game && game.state === 'play') openPause();
  });

  // ---------- 结果 ----------
  var resultEl = document.getElementById('result');
  function showResult() {
    var earned = 0, totalCredits = null;
    if (game && !game._credited && window.SkinData) {
      game._credited = true;
      earned = game.score;
      totalCredits = SkinData.addCredits(earned);
      var mini = document.getElementById('skin-credit-mini');
      if (mini) mini.textContent = totalCredits;
    }
    var win = game.state === 'win';
    var graded = game.answered - (game.skipped || 0);
    var acc = graded > 0 ? Math.round(game.correct / graded * 100) : 0;
    if (game.endless) {
      document.getElementById('r-title').textContent = '本局结束';
      document.getElementById('r-title').className = acc >= 60 ? 'title win' : 'title lose';
      document.getElementById('r-emoji').textContent = '∞';
    } else {
      document.getElementById('r-title').textContent = win ? '期末通关！' : '挂科了…';
      document.getElementById('r-title').className = win ? 'title win' : 'title lose';
      document.getElementById('r-emoji').textContent = win ? '🎓' : '💀';
    }
    document.getElementById('r-score').textContent = game.score;
    document.getElementById('r-acc').textContent = acc + '%';
    document.getElementById('r-combo').textContent = game.bestCombo;
    var skipNote = game.skipped ? '（跳过 ' + game.skipped + ' 题，不计入正确率）' : '';
    if (earned) skipNote += '　本局 +' + earned + ' 學分，累計 ' + totalCredits;
    if (game.endless) {
      document.getElementById('r-desc').textContent =
        '一共答了 ' + game.answered + ' 题，最高连击 x' + game.bestCombo + '。' +
        (game.hp > 0 ? '主动收工。' : '学分耗尽，倒在这里。');
      document.getElementById('r-again').textContent = '再来一局';
      resultEl.classList.add('show');
      refreshI18N();
      return;
    }
    document.getElementById('r-desc').textContent = (win
      ? (acc >= 80 ? 'Boss 都被你打趴，这学期稳了。' : '勉强过线，下学期早点复习。')
      : '学分清零。别慌，再来一把，这次先看清题。') + skipNote;
    resultEl.classList.add('show');
    hideCalc();
    refreshI18N();
  }
  document.getElementById('r-again').addEventListener('click', function () {
    resultEl.classList.remove('show');
    startRun(game.subject, game.endless);
  });
  document.getElementById('r-home').addEventListener('click', function () {
    resultEl.classList.remove('show');
    document.getElementById('start').classList.add('show');
  });

  // ---------- 主循环 ----------
  // ---------- 畫質／幀率設定 ----------
  var qualityPref = 'auto', fpsPref = 'auto';
  try {
    qualityPref = localStorage.getItem('bukao_quality_v1') || 'auto';
    fpsPref = localStorage.getItem('bukao_fpscap_v1') || 'auto';
  } catch (e) {}
  var qualityLevel = 1;   // 0 低、1 中、2 高
  function applyQuality() {
    if (qualityPref === 'auto') {
      var mobile = /iPhone|iPad|iPod|Android/.test(navigator.userAgent);
      qualityLevel = mobile ? 1 : 2;
      if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) qualityLevel = 0;
    } else {
      qualityLevel = qualityPref === 'low' ? 0 : (qualityPref === 'high' ? 2 : 1);
    }
    try { backdropKey = ''; skylineKey = ''; groundKey = ''; } catch (e) {}
  }
  function fpsCapValue() {
    if (fpsPref === 'auto') return 0;
    var n = Number(fpsPref);
    return (n > 0 && n <= 165) ? n : 0;
  }
  applyQuality();

  var last = 0;
  var lastFrameTs = 0;
  var fpsEl = document.getElementById('hud-fps');
  var frames = 0, fpsT0 = 0;
  function loop(ts) {
    var cap = fpsCapValue();
    if (cap && lastFrameTs && ts - lastFrameTs < (1000 / cap - 1)) {
      requestAnimationFrame(loop);
      return;
    }
    lastFrameTs = ts;
    if (!last) last = ts;
    var dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;

    frames++;
    if (!fpsT0) fpsT0 = ts;
    if (ts - fpsT0 >= 500) {
      var fps = Math.round(frames * 1000 / (ts - fpsT0));
      if (fpsEl) {
        fpsEl.textContent = fps + ' FPS';
        var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
        fpsEl.title = (isIOS && fps <= 62) ? 'iOS Safari 將 requestAnimationFrame 限制在 60Hz（系統限制）' : '';
      }
      frames = 0; fpsT0 = ts;
    }
    if (game) {
      // 答题面板打开 / 暂停时画面是静止的：更新逻辑但不必每帧重绘
      var moving = game.state === 'play' || game.state === 'win';
      game.update(dt);
      if (moving || game._needDraw) {
        game.draw();
        game._needDraw = false;
      }
      if (game.state === 'play') updateHUD();
      var pb = game.state === 'play' ? 'block' : 'none';
      if (pauseBtn && pauseBtn._shown !== pb) { pauseBtn._shown = pb; pauseBtn.style.display = pb; }
    }
    requestAnimationFrame(loop);
  }

  // ---------- 输入 ----------
  // 描准笔（触控笔）在 WebView 里走 pointer 事件，不一定產生 touch/click，
  // 所以优先用 pointer，再退回 touch/mouse。
  var hasPointer = !!window.PointerEvent;

  function bindHold(el, onDown, onUp) {
    var down = false;
    function d(e) {
      if (e && e.cancelable) e.preventDefault();
      if (down) return;
      down = true;
      try {
        if (e && e.pointerId != null && el.setPointerCapture) el.setPointerCapture(e.pointerId);
      } catch (x) {}
      onDown();
    }
    function u() {
      if (!down) return;
      down = false;
      onUp();
    }
    if (hasPointer) {
      el.addEventListener('pointerdown', d);
      el.addEventListener('pointerup', u);
      el.addEventListener('pointercancel', u);
      el.addEventListener('pointerleave', u);
      el.addEventListener('lostpointercapture', u);
    } else {
      el.addEventListener('touchstart', d, { passive: false });
      el.addEventListener('touchend', u);
      el.addEventListener('touchcancel', u);
      el.addEventListener('mousedown', d);
      el.addEventListener('mouseup', u);
      el.addEventListener('mouseleave', u);
    }
  }

  // 触控笔点击兜底：某些機器上 pen 只發 pointerup 不發 click，
  // 300ms 內沒收到真正的 click 就补一个，保证按钮能用。
  (function () {
    var lastClick = 0;
    document.addEventListener('click', function () { lastClick = Date.now(); }, true);
    document.addEventListener('pointerup', function (e) {
      if (!e || e.pointerType !== 'pen') return;
      var t = e.target;
      while (t && t !== document.body) {
        if (t.tagName === 'BUTTON' || (t.classList && (t.classList.contains('bank-row') || t.classList.contains('skin-chip') || t.classList.contains('skin-set')))) break;
        t = t.parentNode;
      }
      if (!t || t === document.body) return;
      var stamp = Date.now();
      setTimeout(function () {
        if (lastClick >= stamp) return;   // 真正的 click 到了，不重複
        try { t.click(); } catch (x) {}
      }, 260);
    }, true);
  })();

  var btnL = document.getElementById('btn-left');
  var btnR = document.getElementById('btn-right');
  var btnJ = document.getElementById('btn-jump');

  bindHold(btnL, function () { game.keyL = true; game.move(-1); }, function () { game.keyL = false; game.move(0); });
  bindHold(btnR, function () { game.keyR = true; game.move(1); }, function () { game.keyR = false; game.move(0); });
  bindHold(btnJ, function () { game.jump(); }, function () {});

  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { game.keyL = true; game.move(-1); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { game.keyR = true; game.move(1); }
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); game.jump(); }
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (game && game.state === 'play') openPause();
      else if (game && game.state === 'paused') closePause();
    }
  });
  window.addEventListener('keyup', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { game.keyL = false; game.move(0); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { game.keyR = false; game.move(0); }
  });

  // ---------- 开始页 / 题库中心 ----------
  var picked = null;
  var bankCurrent = document.getElementById('bank-current');
  var bankList = document.getElementById('bank-list');
  var bankSheet = document.getElementById('banks');

  function totalAll() {
    var n = 0;
    for (var i = 0; i < SUBJECTS.length; i++) n += (BANKS[SUBJECTS[i]] || []).length;
    return n;
  }

  function labelOf(key) {
    if (typeof key === 'string' && key.indexOf('|') > 0) {
      var p = key.split('|');
      var g = groupByName(p[0]);
      var n = g ? countOfSet(g, p[1]) : 0;
      return p[0] + ' · ' + kindLabel(p[1]) + ' ' + n + ' 題';
    }
    if (key === null) return '綜合 · 全部 ' + totalAll() + ' 題';
    if (key === '__custom__') {
      var n = (CUSTOM && CUSTOM.questions) ? CUSTOM.questions.length : 0;
      return '我的题库 · ' + n + ' 题';
    }
    return key + ' · ' + ((BANKS[key] || []).length) + ' 题';
  }

  function renderCurrent() {
    if (bankCurrent) bankCurrent.textContent = labelOf(picked);
  }

  function bankRow(opts) {
    var row = document.createElement('div');
    row.className = 'bank-row' + (opts.key === picked ? ' on' : '');
    row.innerHTML = '<span class="bank-name"></span><span class="bank-count">' + opts.count + ' 题</span>';
    row.querySelector('.bank-name').textContent = opts.name;
    row.addEventListener('click', function () {
      picked = opts.key;
        renderCurrent();
      renderBankList();
      bankSheet.classList.remove('show');
    });
    if (opts.onClear) {
      var clr = document.createElement('button');
      clr.className = 'bank-clear';
      clr.textContent = '清空';
      var armed = false, timer = null;
      clr.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!armed) {
          armed = true;
          clr.classList.add('armed');
          clr.textContent = '确认清空?';
          timer = setTimeout(function () {
            armed = false;
            clr.classList.remove('armed');
            clr.textContent = '清空';
          }, 3000);
          return;
        }
        clearTimeout(timer);
        opts.onClear();
      });
      row.appendChild(clr);
    }
    return row;
  }

  var bankView = 'top';
  var viewSubject = null;

  function kindLabel(kind) {
    return kind === 'dse' ? 'DSE 練習' : (kind === 'base' ? '課本/筆記' : '全部');
  }

  function renderBankList() {
    if (!bankList) return;
    bankList.innerHTML = '';

    if (bankView === 'subject' && viewSubject) {
      var g = groupByName(viewSubject);
      var back = document.createElement('div');
      back.className = 'bank-back';
      back.textContent = '‹ 返回科目';
      back.addEventListener('click', function () {
        bankView = 'top';
        viewSubject = null;
        renderBankList();
      });
      bankList.appendChild(back);

      var head = document.createElement('div');
      head.className = 'bank-group-t';
      head.textContent = viewSubject;
      bankList.appendChild(head);

      [['base', '課本 / 筆記'], ['dse', 'DSE 練習（自擬）'], ['all', '全部題型']].forEach(function (pair) {
        var kind = pair[0];
        var n = countOfSet(g, kind);
        if (!n) return;
        bankList.appendChild(bankRow({
          key: setKey(g.name, kind),
          name: pair[1],
          count: n
        }));
      });
      return;
    }

    // 顶层：综合 + 我的题库 + 七个科目 + 其他
    bankList.appendChild(bankRow({ key: null, name: '綜合 · 全部混着來', count: totalAll() }));

    var hasCustom = !!(CUSTOM && CUSTOM.questions && CUSTOM.questions.length);
    if (hasCustom) {
      var t0 = document.createElement('div');
      t0.className = 'bank-group-t';
      t0.textContent = '我自己導入的';
      bankList.appendChild(t0);
      bankList.appendChild(bankRow({
        key: '__custom__',
        name: '我的題庫（' + (CUSTOM.name || '導入') + '）',
        count: CUSTOM.questions.length,
        onClear: function () {
          try { localStorage.removeItem('kb_custom_v1'); } catch (e) {}
          CUSTOM = null;
          if (picked === '__custom__') picked = null;
          renderCurrent();
          renderBankList();
        }
      }));
    }

    var t1 = document.createElement('div');
    t1.className = 'bank-group-t';
    t1.textContent = '科目';
    bankList.appendChild(t1);

    var used = {};
    SUBJECT_MAP.forEach(function (g) {
      var n = countOfSet(g, 'all');
      if (!n) return;
      g.banks.concat([g.dse]).forEach(function (b) { if (b) used[b] = 1; });
      var row = document.createElement('div');
      row.className = 'bank-row' + (picked === setKey(g.name, 'all') ? ' on' : '');
      row.innerHTML = '<span class="bank-name"></span>' +
        '<span class="bank-count">' + n + ' 題</span>' +
        '<span class="bank-arrow">›</span>';
      row.querySelector('.bank-name').textContent = g.name;
      row.addEventListener('click', function () {
        bankView = 'subject';
        viewSubject = g.name;
        renderBankList();
      });
      bankList.appendChild(row);
    });

    var others = SUBJECTS.filter(function (name) { return !used[name]; });
    if (others.length) {
      var t2 = document.createElement('div');
      t2.className = 'bank-group-t';
      t2.textContent = '其他';
      bankList.appendChild(t2);
      others.forEach(function (name) {
        bankList.appendChild(bankRow({ key: name, name: name, count: (BANKS[name] || []).length }));
      });
    }
    refreshI18N();
  }

  document.getElementById('bank-pick').addEventListener('click', function () {
    bankView = 'top';
    viewSubject = null;
    renderBankList();
    bankSheet.classList.add('show');
  });
  document.getElementById('bank-close').addEventListener('click', function () {
    bankSheet.classList.remove('show');
  });

  renderCurrent();

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
    if (window.I18N) { try { I18N.applyDOM(); } catch (e) {} }
  }

  // ---------- 觸控筆橋接（Java 層把 STYLUS 事件轉過來） ----------
  var penSeq = 0;
  var penDownEl = null;
  window.__pen = function (action, x, y) {
    try {
      var el = document.elementFromPoint(x, y);
      if (!el) return;
      if (action === 'down') {
        penSeq++;
        penDownEl = el;
      }
      var id = penSeq || 1;
      var base = {
        bubbles: true, cancelable: true, composed: true, pointerId: id,
        pointerType: 'pen', isPrimary: true, clientX: x, clientY: y,
        pressure: action === 'up' ? 0 : 0.5, button: 0, buttons: action === 'up' ? 0 : 1
      };
      function fire(type) {
        var ev;
        try { ev = new PointerEvent(type, base); }
        catch (e) { ev = new MouseEvent(type, base); }
        el.dispatchEvent(ev);
      }
      function fireMouse(type) {
        el.dispatchEvent(new MouseEvent(type, {
          bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0
        }));
      }
      if (action === 'down') {
        fire('pointerdown');
        fireMouse('mousedown');
      } else if (action === 'move') {
        fire('pointermove');
      } else {
        fire('pointerup');
        fireMouse('mouseup');
        var target = penDownEl || el;
        if (target && target.click) {
          var clickEv = new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
          target.dispatchEvent(clickEv);
        }
        penDownEl = null;
      }
    } catch (e) { /* 忽略 */ }
  };

  // 版本號（方便確認拿到最新版）
  window.APP_VERSION = 'v69.3';
  var verEl = document.getElementById('app-ver');
  if (verEl) verEl.textContent = '版本 ' + window.APP_VERSION;

  // ---------- 輸入診斷（排查觸控筆） ----------
  var probeEl = document.getElementById('iprobe');
  var probePad = document.getElementById('iprobe-pad');
  var probeStats = document.getElementById('iprobe-stats');
  var probeLog = document.getElementById('iprobe-log');
  var probeLines = [];
  var probeCount = { pointer: 0, touch: 0, mouse: 0, click: 0, pen: 0 };

  function probeAdd(text) {
    probeLines.push(text);
    if (probeLines.length > 8) probeLines.shift();
    if (probeLog) probeLog.textContent = probeLines.join('\n');
  }

  function probeUpdate() {
    if (!probeStats) return;
    probeStats.textContent = 'pointer ' + probeCount.pointer + ' · touch ' + probeCount.touch +
      ' · mouse ' + probeCount.mouse + ' · click ' + probeCount.click +
      ' · 其中筆(pen) ' + probeCount.pen;
  }

  function probeHit(kind, e) {
    var pt = e.pointerType || '-';
    var tag = e.target && e.target.id ? ('#' + e.target.id) : (e.target && e.target.tagName ? e.target.tagName : '?');
    probeAdd(kind + ' pointerType=' + pt + ' target=' + tag +
      (e.pressure != null ? ' pressure=' + Number(e.pressure).toFixed(2) : '') +
      (e.isTrusted === false ? ' (untrusted)' : ''));
    if (probePad) {
      probePad.classList.add('hit');
      probePad.textContent = kind + ' · ' + (pt === 'pen' ? '觸控筆' : pt);
      clearTimeout(probeHit._t);
      probeHit._t = setTimeout(function () { probePad.classList.remove('hit'); probePad.textContent = '用筆點這裡試試'; }, 900);
    }
    probeUpdate();
  }

  ['pointerdown', 'pointerup'].forEach(function (ev) {
    window.addEventListener(ev, function (e) {
      probeCount.pointer++;
      if (e.pointerType === 'pen') probeCount.pen++;
      if (probeEl && probeEl.classList.contains('show')) probeHit(ev, e);
    }, true);
  });
  window.addEventListener('touchstart', function (e) {
    probeCount.touch++; if (probeEl && probeEl.classList.contains('show')) probeHit('touchstart', e);
  }, true);
  window.addEventListener('mousedown', function (e) {
    probeCount.mouse++; if (probeEl && probeEl.classList.contains('show')) probeHit('mousedown', e);
  }, true);
  window.addEventListener('click', function (e) {
    probeCount.click++; if (probeEl && probeEl.classList.contains('show')) probeHit('click', e);
  }, true);

  function toggleProbe(force) {
    if (!probeEl) return;
    var on = force != null ? force : !probeEl.classList.contains('show');
    probeEl.classList.toggle('show', on);
    if (on) { probeUpdate(); }
  }
  var probeClose = document.getElementById('iprobe-close');
  if (probeClose) probeClose.addEventListener('click', function () { toggleProbe(false); });

  // 長按徽標 0.8 秒開啟診斷
  (function () {
    var badge = document.getElementById('app-badge');
    if (!badge) return;
    var timer = null;
    function start() { clearTimeout(timer); timer = setTimeout(function () { toggleProbe(); }, 800); }
    function stop() { clearTimeout(timer); }
    badge.addEventListener('pointerdown', start);
    badge.addEventListener('touchstart', start, { passive: true });
    badge.addEventListener('mousedown', start);
    ['pointerup', 'pointercancel', 'touchend', 'mouseup', 'mouseleave'].forEach(function (ev) {
      badge.addEventListener(ev, stop);
    });
  })();

  // ---------- 設定（畫質／幀率／關於） ----------
  var settingsSheet = document.getElementById('settings');
  var qualityRow = document.getElementById('quality-row');
  var fpsRow = document.getElementById('fps-row');
  var qualityHint = document.getElementById('quality-hint');

  function refreshSettingsUI() {
    if (qualityRow) {
      var qb = qualityRow.querySelectorAll('.set-chip');
      for (var i = 0; i < qb.length; i++) qb[i].classList.toggle('on', qb[i].getAttribute('data-quality') === qualityPref);
    }
    if (fpsRow) {
      var fb = fpsRow.querySelectorAll('.set-chip');
      for (var j = 0; j < fb.length; j++) fb[j].classList.toggle('on', fb[j].getAttribute('data-fps') === fpsPref);
    }
    if (qualityHint) {
      qualityHint.textContent = qualityLevel === 0
        ? '低：關閉粒子、星星最少，最省電'
        : (qualityLevel === 1 ? '中：標準粒子與閃星' : '高：最多星星、雙倍粒子、角色光暈');
    }
  }

  var btnSettings = document.getElementById('btn-settings');
  if (btnSettings) btnSettings.addEventListener('click', function () {
    refreshSettingsUI();
    if (settingsSheet) settingsSheet.classList.add('show');
  });
  var settingsClose = document.getElementById('settings-close');
  if (settingsClose) settingsClose.addEventListener('click', function () { if (settingsSheet) settingsSheet.classList.remove('show'); });

  if (qualityRow) {
    qualityRow.addEventListener('click', function (e) {
      var t = e.target;
      var q = t && t.getAttribute && t.getAttribute('data-quality');
      if (!q) return;
      qualityPref = q;
      try { localStorage.setItem('bukao_quality_v1', q); } catch (x) {}
      applyQuality();
      refreshSettingsUI();
      toast('畫質：' + t.textContent);
    });
  }
  if (fpsRow) {
    fpsRow.addEventListener('click', function (e) {
      var t = e.target;
      var f = t && t.getAttribute && t.getAttribute('data-fps');
      if (!f) return;
      fpsPref = f;
      try { localStorage.setItem('bukao_fpscap_v1', f); } catch (x) {}
      refreshSettingsUI();
      toast('幀率上限：' + t.textContent);
    });
  }

  // ---------- 每日打卡 ----------
  var btnCheckin = document.getElementById('btn-checkin');
  function renderCheckin() {
    if (!btnCheckin || !window.SkinData) return;
    var st = SkinData.checkInStatus();
    btnCheckin.textContent = st.done
      ? ('今日已打卡 · 連續 ' + st.streak + ' 天' + (st.broken ? '' : ''))
      : ('每日打卡 · 連續 ' + st.streak + ' 天' + (st.broken ? '（中斷）' : ''));
    btnCheckin.classList.toggle('done', st.done);
    fitStart();
  }
  if (btnCheckin) {
    btnCheckin.addEventListener('click', function () {
      var r = SkinData.checkIn();
      if (!r.ok) { toast('今天已經打卡了，明天再來'); return; }
      toast('打卡成功！+' + r.reward + ' 學分' + (r.bonus ? '（7 天獎勵 +200）' : '') + ' · 連續 ' + r.streak + ' 天');
      var mini = document.getElementById('skin-credit-mini');
      if (mini) mini.textContent = r.credits;
      renderCheckin();
    });
  }
  renderCheckin();

  // ---------- DSE 年份 ----------
  var BIRTH_KEY = 'bukao_birth_v1';
  var birthSheet = document.getElementById('birth');
  var birthYear = document.getElementById('birth-year');
  var birthMonth = document.getElementById('birth-month');
  var birthMsg = document.getElementById('birth-msg');
  (function () {
    if (!birthYear || !birthMonth) return;
    for (var yy = 1995; yy <= 2021; yy++) {
      var o = document.createElement('option');
      o.value = String(yy); o.textContent = yy + ' 年';
      birthYear.appendChild(o);
    }
    for (var mm = 1; mm <= 12; mm++) {
      var om = document.createElement('option');
      om.value = String(mm); om.textContent = mm + ' 月';
      birthMonth.appendChild(om);
    }
    birthYear.value = '2009';
    birthMonth.value = '1';
  })();
  var examLine = document.getElementById('exam-line');

  function dseYearOf(iso) {
    var m = /^(\d{4})[\-\/](\d{1,2})/.exec(String(iso || ''));
    if (!m) return null;
    var y = parseInt(m[1], 10);
    if (y < 1995 || y > 2021) return null;
    // 香港中六應考：出生年份 + 18
    return y + 18;
  }

  function renderExamLine() {
    if (!examLine) return;
    var saved = null;
    try { saved = localStorage.getItem(BIRTH_KEY); } catch (e) { saved = null; }
    var y = dseYearOf(saved);
    if (!y) {
      examLine.textContent = '設定出生年月，計算你的 DSE 年份';
      return;
    }
    var examDate = new Date(y, 3, 1); // 約 4 月開考
    var now = new Date();
    var days = Math.ceil((examDate - now) / 86400000);
    var tail;
    if (days > 0) tail = '約 4 月開考 · 還有 ' + days + ' 天';
    else if (now.getFullYear() === y) tail = '今年開考';
    else tail = '已考完 · 祝你順利';
    examLine.innerHTML = 'DSE ' + y + '<small>' + tail + '</small>';
    fitStart();
  }

  function openBirth() {
    if (!birthSheet) return;
    var saved = null;
    try { saved = localStorage.getItem(BIRTH_KEY); } catch (e) { saved = null; }
    var sm = /^(\d{4})-(\d{2})/.exec(saved || '');
    if (sm && birthYear && birthMonth) {
      birthYear.value = sm[1];
      birthMonth.value = String(parseInt(sm[2], 10));
    }
    if (birthMsg) { birthMsg.textContent = ''; birthMsg.className = 'birth-msg'; }
    birthSheet.classList.add('show');
  }

  if (examLine) examLine.addEventListener('click', openBirth);
  var birthSave = document.getElementById('birth-save');
  if (birthSave) birthSave.addEventListener('click', function () {
    var v = (birthYear ? birthYear.value : '') + '/' + (birthMonth ? birthMonth.value : '');
    var y = dseYearOf(v);
    if (!y) {
      if (birthMsg) { birthMsg.className = 'birth-msg bad'; birthMsg.textContent = '請選擇出生年份和月份'; }
      return;
    }
    try { localStorage.setItem(BIRTH_KEY, v); } catch (e) {}
    birthSheet.classList.remove('show');
    renderExamLine();
    toast('已設定：你將於 DSE ' + y + ' 應考');
  });
  var birthClose = document.getElementById('birth-close');
  if (birthClose) birthClose.addEventListener('click', function () { birthSheet.classList.remove('show'); });

  renderExamLine();
  setTimeout(fitStart, 50);
  // 第一次打开：还没设定就弹出来
  (function () {
    var saved = null;
    try { saved = localStorage.getItem(BIRTH_KEY); } catch (e) { saved = null; }
    if (!dseYearOf(saved)) setTimeout(openBirth, 400);
  })();

  // ---------- 小計算機 ----------
  var calcEl = document.getElementById('calc');
  var calcExprEl = document.getElementById('calc-expr');
  var calcDispEl = document.getElementById('calc-disp');
  var calcExpr = '';
  var calcJustEq = false;

  // 只做加減乘除與括號，自己解析，不用 eval
  function calcEval(src) {
    var s2 = String(src).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    var tokens = s2.match(/\d*\.?\d+|[()+\-*/]/g);
    if (!tokens || !tokens.length) return NaN;
    var pos = 0;
    function peek() { return tokens[pos]; }
    function next() { return tokens[pos++]; }
    function expr() {
      var v = term();
      while (peek() === '+' || peek() === '-') {
        if (next() === '+') v += term(); else v -= term();
      }
      return v;
    }
    function term() {
      var v = factor();
      while (peek() === '*' || peek() === '/') {
        if (next() === '*') v *= factor(); else v /= factor();
      }
      return v;
    }
    function factor() {
      var t = next();
      if (t === '(') { var v = expr(); if (peek() === ')') next(); return v; }
      if (t === '-') return -factor();
      if (t === '+') return factor();
      var num = parseFloat(t);
      return isNaN(num) ? NaN : num;
    }
    var out = expr();
    return (pos < tokens.length) ? NaN : out;
  }

  function toFraction(x) {
    if (!isFinite(x) || x !== x) return null;
    var sign = x < 0 ? -1 : 1;
    var v = Math.abs(x);
    var h1 = 1, h2 = 0, k1 = 0, k2 = 1, b = v;
    for (var i = 0; i < 40; i++) {
      var a = Math.floor(b);
      var h = a * h1 + h2, k = a * k1 + k2;
      if (k > 1000 || k <= 0) break;
      if (Math.abs(v - h / k) < 1e-9) return { n: sign * h, d: k };
      h2 = h1; h1 = h; k2 = k1; k1 = k;
      if (b - a < 1e-12) break;
      b = 1 / (b - a);
      if (!isFinite(b)) break;
    }
    return null;
  }

  function calcRender(result) {
    if (calcExprEl) calcExprEl.textContent = calcExpr;
    if (calcDispEl) {
      if (result !== undefined) calcDispEl.textContent = result;
      else calcDispEl.textContent = calcExpr || '0';
    }
  }

  function calcPress(k) {
    if (k === 'C') { calcExpr = ''; calcJustEq = false; calcRender(); return; }
    if (k === 'del') { calcExpr = calcExpr.slice(0, -1); calcJustEq = false; calcRender(); return; }
    if (k === '=') {
      var v = calcEval(calcExpr);
      if (isNaN(v) || !isFinite(v)) {
        calcRender('錯誤');
        return;
      }
      var r = Math.round(v * 1e10) / 1e10;
      var fr = toFraction(r);
      if (fr && fr.d > 1 && Math.abs(fr.n) < 1e6) {
        // 結果是簡單分數時，直接顯示分數（例如 5/6），小數放在上行
        var dec = String(r);
        if (calcExprEl) calcExprEl.textContent = calcExpr + ' = ' + dec;
        calcExpr = fr.n + '/' + fr.d;
        calcJustEq = true;
        if (calcDispEl) calcDispEl.textContent = fr.n + '/' + fr.d;
        return;
      }
      calcExpr = String(r);
      calcJustEq = true;
      calcRender(r);
      return;
    }
    if (calcJustEq && /[0-9.]/.test(k)) calcExpr = '';
    calcJustEq = false;
    calcExpr += k;
    calcRender();
  }

  if (calcEl) {
    calcEl.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute) return;
      var k = t.getAttribute('data-k');
      if (k) { e.preventDefault(); calcPress(k); }
    });
    var calcClose = document.getElementById('calc-close');
    if (calcClose) calcClose.addEventListener('click', function () {
      calcEl.classList.remove('show');
      if (calcToggleBtn) calcToggleBtn.classList.remove('on');
    });
  }

  var calcToggleBtn = document.getElementById('q-calc-btn');
  if (calcToggleBtn) {
    calcToggleBtn.addEventListener('click', function () {
      if (calcEl && calcEl.classList.contains('show')) {
        hideCalc();
      } else {
        showCalc();
        calcToggleBtn.classList.add('on');
      }
    });
  }

  function showCalc() {
    if (!calcEl) return;
    calcEl.classList.add('show');
    calcRender();
    refreshI18N();
  }
  function hideCalc() {
    if (calcEl) calcEl.classList.remove('show');
    if (calcToggleBtn) calcToggleBtn.classList.remove('on');
  }

  // ---------- 只做選擇題 ----------
  var btnTypeAll = document.getElementById('type-all');
  var btnTypeMcq = document.getElementById('type-mcq');

  function refreshTypeButtons() {
    if (btnTypeAll) btnTypeAll.classList.toggle('on', !mcqOnly);
    if (btnTypeMcq) btnTypeMcq.classList.toggle('on', mcqOnly);
  }

  if (btnTypeAll) btnTypeAll.addEventListener('click', function () {
    mcqOnly = false;
    try { localStorage.setItem(MCQ_KEY, '0'); } catch (e) {}
    refreshTypeButtons();
    toast('全部題型：單選、判斷、多選、填空');
  });
  if (btnTypeMcq) btnTypeMcq.addEventListener('click', function () {
    mcqOnly = true;
    try { localStorage.setItem(MCQ_KEY, '1'); } catch (e) {}
    refreshTypeButtons();
    toast('只出選擇題（單選＋多選）');
    refreshI18N();
  });
  refreshTypeButtons();

  // ---------- 語言 ----------
  var langSheet = document.getElementById('lang');
  var langBtns = document.querySelectorAll('.lang-btn');

  var langStatus = document.getElementById('lang-status');
  function refreshLangButtons() {
    var cur = window.I18N ? I18N.get() : 'hans';
    for (var i = 0; i < langBtns.length; i++) {
      langBtns[i].classList.toggle('on', langBtns[i].getAttribute('data-lang') === cur);
    }
    if (langStatus) {
      if (window.I18N && I18N.ready()) {
        langStatus.className = 'lang-status';
        langStatus.textContent = '語言包已載入：' + cur;
      } else {
        langStatus.className = 'lang-status bad';
        langStatus.textContent = '語言包未載入，切換語言可能無效（請連網後重開）';
      }
    }
  }

  var btnLang = document.getElementById('btn-lang');
  if (btnLang) {
    btnLang.addEventListener('click', function () {
      refreshLangButtons();
      langSheet.classList.add('show');
    });
  }
  var langClose = document.getElementById('lang-close');
  if (langClose) langClose.addEventListener('click', function () { langSheet.classList.remove('show'); });

  for (var li = 0; li < langBtns.length; li++) {
    langBtns[li].addEventListener('click', function () {
      var code = this.getAttribute('data-lang');
      if (window.I18N) I18N.set(code);
      refreshLangButtons();
      setTimeout(function () {
        refreshLangButtons();
        if (window.I18N) { try { I18N.applyDOM(); } catch (e) {} }
      }, 1200);
      if (typeof renderBankList === 'function') { try { renderBankList(); } catch (e) {} }
      if (typeof renderSkins === 'function') { try { renderSkins(); } catch (e) {} }
      if (window.I18N) I18N.applyDOM();
      toast(code === 'en' ? 'Language: English' : (code === 'hant' ? '語言：繁體中文' : '语言：简体中文'));
    });
  }

  function refreshI18N() {
    if (window.I18N) { try { I18N.applyDOM(); } catch (e) {} }
  }

  // ---------- 兌換碼 ----------
  var redeemSheet = document.getElementById('redeem');
  var redeemInput = document.getElementById('redeem-input');
  var redeemBtn = document.getElementById('redeem-btn');
  var redeemMsg = document.getElementById('redeem-msg');

  function openRedeem() {
    if (!redeemSheet) return;
    redeemInput.value = '';
    redeemMsg.textContent = '';
    redeemMsg.className = 'redeem-msg';
    redeemSheet.classList.add('show');
    setTimeout(function () { redeemInput.focus(); }, 150);
  }

  function doRedeem() {
    var r = SkinData.redeem(redeemInput.value);
    if (r.ok) {
      redeemMsg.className = 'redeem-msg good';
      redeemMsg.textContent = '兌換成功：' + r.label + '　目前 ' + r.credits + ' 學分';
      redeemInput.value = '';
      var mini = document.getElementById('skin-credit-mini');
      if (mini) mini.textContent = r.credits;
      renderSkins();
    } else if (r.reason === 'used') {
      redeemMsg.className = 'redeem-msg bad';
      redeemMsg.textContent = '這組兌換碼已經用過了';
    } else if (r.reason === 'empty') {
      redeemMsg.className = 'redeem-msg bad';
      redeemMsg.textContent = '先輸入兌換碼';
    } else {
      redeemMsg.className = 'redeem-msg bad';
      redeemMsg.textContent = '兌換碼無效，檢查一下有沒有打錯';
    }
  }

  var btnRedeem = document.getElementById('btn-redeem');
  if (btnRedeem) btnRedeem.addEventListener('click', openRedeem);
  var redeemClose = document.getElementById('redeem-close');
  if (redeemClose) redeemClose.addEventListener('click', function () { redeemSheet.classList.remove('show'); });
  if (redeemBtn) redeemBtn.addEventListener('click', doRedeem);
  if (redeemInput) {
    redeemInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); doRedeem(); }
    });
  }

  // ---------- 皮膚 ----------
  var skinSheet = document.getElementById('skins');
  var skinCreditsEl = document.getElementById('skin-credits');
  var skinCharsEl = document.getElementById('skin-chars');
  var skinBgsEl = document.getElementById('skin-bgs');
  var skinSetsEl = document.getElementById('skin-sets');
  var skinMini = document.getElementById('skin-credit-mini');

  // 小预览图：角色
  function paintCharPreview(cv, ch) {
    var w = cv.clientWidth || 46, h = cv.clientHeight || 56;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    var need = ch.hatTall ? 84 : (ch.crown ? 78 : 66);
    var s = Math.min((w - 6) / 38, (h - 4) / need);
    c.save();
    c.translate(w / 2, h - 2 - 8 * s);
    c.scale(s, s);
    c.fillStyle = ch.robe;
    roundRect(c, -16, -30, 32, 30, 7); c.fill();
    c.fillStyle = ch.trim;
    c.beginPath(); c.moveTo(-7, -30); c.lineTo(0, -18); c.lineTo(7, -30); c.closePath(); c.fill();
    c.fillStyle = ch.face;
    roundRect(c, -12, -46, 24, 20, 8); c.fill();
    c.fillStyle = ch.hat;
    c.fillRect(-15, -50, 30, 6);
    c.fillRect(-10, -56, 20, 7);
    if (ch.hatTall) c.fillRect(-4, -74, 8, 20);
    c.fillStyle = ch.accent;
    c.fillRect(6, -54, 4, 4);
    if (ch.crown) { c.fillRect(-9, -62, 18, 6); c.fillRect(-9, -68, 4, 7); c.fillRect(-2, -68, 4, 7); c.fillRect(5, -68, 4, 7); }
    c.fillStyle = ch.hat;
    c.fillRect(-6, -38, 3, 4);
    c.fillRect(3, -38, 3, 4);
    if (ch.glasses) {
      c.strokeStyle = ch.accent; c.lineWidth = 1.6;
      c.strokeRect(-8, -40, 7, 7); c.strokeRect(2, -40, 7, 7);
      c.beginPath(); c.moveTo(-1, -37); c.lineTo(2, -37); c.stroke();
    }
    if (ch.visor) {
      c.fillStyle = 'rgba(120,200,255,0.55)';
      roundRect(c, -11, -43, 22, 10, 5); c.fill();
    }
    if (ch.beak) {
      c.fillStyle = ch.accent;
      c.beginPath(); c.moveTo(9, -35); c.lineTo(18, -32); c.lineTo(9, -29); c.closePath(); c.fill();
    }
    c.fillStyle = ch.leg;
    c.fillRect(-10, 0, 7, 8);
    c.fillRect(4, 0, 7, 8);
    c.restore();
  }

  // 小预览图：背景
  function paintBgPreview(cv, bg) {
    var w = cv.clientWidth || 86, h = cv.clientHeight || 54;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bg.sky[0]); g.addColorStop(0.55, bg.sky[1]); g.addColorStop(1, bg.sky[2]);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (bg.nebula) {
      var ng = c.createRadialGradient(w * 0.68, h * 0.3, 4, w * 0.68, h * 0.3, w * 0.5);
      ng.addColorStop(0, 'rgba(160,110,255,0.45)'); ng.addColorStop(1, 'rgba(160,110,255,0)');
      c.fillStyle = ng; c.fillRect(0, 0, w, h);
    }
    c.fillStyle = bg.star;
    c.globalAlpha = 0.8;
    for (var i = 0; i < 14; i++) {
      c.fillRect((i * 37) % w, (i * 23) % (h * 0.55), 1.6, 1.6);
    }
    c.globalAlpha = 1;
    c.fillStyle = bg.build;
    var base = h - 12;
    c.fillRect(4, base - 22, 18, 22);
    c.fillRect(28, base - 30, 16, 30);
    c.fillRect(w - 26, base - 18, 20, 18);
    c.fillStyle = bg.ground;
    c.fillRect(0, h - 10, w, 10);
    c.fillStyle = bg.grass;
    c.fillRect(0, h - 11, w, 2);
  }

  function makeChip(name, on, cb, kind, item, locked, price) {
    var b = document.createElement('button');
    b.className = 'skin-chip' + (on ? ' on' : '') + (locked ? ' locked' : '');
    var cv = document.createElement('canvas');
    cv.className = 'skin-thumb ' + (kind === 'bg' ? 'bg' : 'char');
    b.appendChild(cv);
    var label = document.createElement('span');
    label.className = 'skin-name';
    label.textContent = name;
    b.appendChild(label);
    if (locked) {
      var tag = document.createElement('span');
      tag.className = 'skin-price';
      tag.textContent = price + ' 學分';
      b.appendChild(tag);
    }
    b.addEventListener('click', cb);
    setTimeout(function () {
      try {
        if (kind === 'bg') paintBgPreview(cv, item); else paintCharPreview(cv, item);
      } catch (e) {}
    }, 0);
    return b;
  }

  function freeSetItems(kind) {
    var p = SkinData.load();
    var out = Object.keys(SkinData.CHARS);
    if (kind === 'bg') out = Object.keys(SkinData.BGS);
    return out.filter(function (id) {
  var item = kind === 'bg' ? SkinData.BGS[id] : SkinData.CHARS[id];
  if (!item.setOnly) return true;
  // 套裝解鎖後才顯示
  for (var i = 0; i < SkinData.SETS.length; i++) {
  var st = SkinData.SETS[i];
  var pid = kind === 'bg' ? st.bg : st.char;
  if (pid === id && p.owned.indexOf(st.id) >= 0) return true;
  }
  return false;
    });
  }

  function renderSkins() {
    if (!skinSheet) return;
    var p = SkinData.load();
    skinCreditsEl.textContent = '累計 ' + p.credits + ' 學分';
    if (skinMini) skinMini.textContent = p.credits;

    skinCharsEl.innerHTML = '';
    Object.keys(SkinData.CHARS).forEach(function (id) {
      var c = SkinData.CHARS[id];
      var locked = !SkinData.hasChar(p, id);
      skinCharsEl.appendChild(makeChip(c.name, p.char === id, function () {
        if (locked) {
          var r = SkinData.buySkin('char', id);
          if (r.ok) { toast('已解鎖 ' + c.name + '，剩餘 ' + r.credits + ' 學分'); }
          else if (r.reason === 'short') { toast('學分不夠，還差 ' + (c.price - r.credits) + ' 學分'); }
          else { toast('已擁有'); }
          renderSkins();
          return;
        }
        p.char = id; SkinData.save(p); renderSkins();
      }, 'char', c, locked, c.price));
    });

    skinBgsEl.innerHTML = '';
    Object.keys(SkinData.BGS).forEach(function (id) {
      var b = SkinData.BGS[id];
      var locked = !SkinData.hasBg(p, id);
      skinBgsEl.appendChild(makeChip(b.name, p.bg === id, function () {
        if (locked) {
          var r = SkinData.buySkin('bg', id);
          if (r.ok) { toast('已解鎖 ' + b.name + '，剩餘 ' + r.credits + ' 學分'); }
          else if (r.reason === 'short') { toast('學分不夠，還差 ' + (b.price - r.credits) + ' 學分'); }
          else { toast('已擁有'); }
          renderSkins();
          return;
        }
        p.bg = id; SkinData.save(p); renderSkins();
      }, 'bg', b, locked, b.price));
    });

    skinSetsEl.innerHTML = '';
    SkinData.SETS.forEach(function (set) {
  var owned = SkinData.hasSet(p, set.id);
  var row = document.createElement('div');
  row.className = 'skin-set';
  row.innerHTML = '<canvas class="skin-set-thumb"></canvas>' +
  '<div class="skin-set-main"><div class="skin-set-name"></div>' +
  '<div class="skin-set-desc"></div></div>';
  (function (cv, st) {
    setTimeout(function () {
      try {
        var w = cv.clientWidth || 96, h = cv.clientHeight || 56;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
        var c = cv.getContext('2d');
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        var bgs = SkinData.BGS[st.bg];
        var g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, bgs.sky[0]); g.addColorStop(1, bgs.sky[2]);
        c.fillStyle = g; c.fillRect(0, 0, w, h);
        c.fillStyle = bgs.build;
        c.fillRect(4, h - 28, 16, 18); c.fillRect(w - 22, h - 24, 16, 14);
        c.fillStyle = bgs.ground; c.fillRect(0, h - 10, w, 10);
        var ch = SkinData.CHARS[st.char];
        var need2 = ch.hatTall ? 84 : (ch.crown ? 78 : 66);
        var sc2 = Math.min(38 / 38, (h - 6) / need2);
        c.save(); c.translate(w * 0.56, h - 4 - 8 * sc2); c.scale(sc2, sc2);
        c.fillStyle = ch.robe; roundRect(c, -16, -30, 32, 30, 7); c.fill();
        c.fillStyle = ch.face; roundRect(c, -12, -46, 24, 20, 8); c.fill();
        c.fillStyle = ch.hat; c.fillRect(-15, -50, 30, 6); c.fillRect(-10, -56, 20, 7);
        if (ch.crown) { c.fillStyle = ch.accent; c.fillRect(-9, -62, 18, 6); }
        if (ch.visor) { c.fillStyle = 'rgba(120,200,255,0.55)'; roundRect(c, -11, -43, 22, 10, 5); c.fill(); }
        c.restore();
      } catch (e) {}
    }, 0);
  })(row.querySelector('.skin-set-thumb'), set);
  row.querySelector('.skin-set-name').textContent = set.name;
  row.querySelector('.skin-set-desc').textContent = set.desc + '　' + set.price + ' 學分';
  var btn = document.createElement('button');
  btn.className = 'skin-buy' + (owned ? ' owned' : '');
  btn.textContent = owned ? '已擁有' : '兌換';
  btn.addEventListener('click', function () {
  if (owned) {
  p.char = set.char; p.bg = set.bg; SkinData.save(p); renderSkins();
  return;
  }
  var r = SkinData.buy(set.id);
  if (r.ok) {
  toast('兌換成功！剩餘 ' + r.credits + ' 學分');
  renderSkins();
  } else if (r.reason === 'short') {
  toast('學分不夠，還差 ' + (set.price - r.credits) + ' 學分');
  } else {
  toast('已經擁有這套了');
  }
  });
  row.appendChild(btn);
  skinSetsEl.appendChild(row);
    });
  }

  var btnSkins = document.getElementById('btn-skins');
  if (btnSkins) {
    btnSkins.addEventListener('click', function () {
  renderSkins();
  skinSheet.classList.add('show');
    });
  }
  var skinClose = document.getElementById('skin-close');
  if (skinClose) skinClose.addEventListener('click', function () { skinSheet.classList.remove('show'); });


  var runMode = 'level';
  var modeLevelBtn = document.getElementById('mode-level');
  var modeEndlessBtn = document.getElementById('mode-endless');

  function setMode(m) {
    runMode = m;
    modeLevelBtn.classList.toggle('on', m === 'level');
    modeEndlessBtn.classList.toggle('on', m === 'endless');
  }
  modeLevelBtn.addEventListener('click', function () { setMode('level'); });
  modeEndlessBtn.addEventListener('click', function () { setMode('endless'); });

  document.getElementById('btn-start').addEventListener('click', function () {
    document.getElementById('start').classList.remove('show');
    startRun(picked, runMode === 'endless');
  });

  function startRun(subject, endless) {
    game = new Game(subject, endless);
    game.keyL = false; game.keyR = false;
    window.__game = game;
    resize();
    updateHUD();
    last = 0;
    var quit = document.getElementById('hud-quit');
    if (quit) quit.style.display = game.endless ? 'block' : 'none';
    if (pauseEl) pauseEl.classList.remove('show');
    if (pauseBtn) pauseBtn.style.display = 'block';
  }

  // 允许外部（导入模块）用临时题库开局
  window.KBGame = {
    startWith: function (name, questions) {
      if (!questions || !questions.length) return;
      var saved = CUSTOM;
      CUSTOM = { name: name, questions: questions };
      startRun('__custom__');
      CUSTOM = saved;
      if (!saved || !saved.questions || !saved.questions.length) {
        // 临时题库不进 chips，但这一局用完了
      }
    },
    startRun: startRun,
    refreshChips: function () {
      try { CUSTOM = JSON.parse(localStorage.getItem('kb_custom_v1') || 'null'); } catch (e) {}
      renderCurrent();
      renderBankList();
    },
    getCustom: function () { return CUSTOM; }
  };

  if (window.I18N) { try { I18N.applyDOM(); } catch (e) {} }
  resize();
  requestAnimationFrame(loop);
  document.getElementById('start').classList.add('show');
})();
