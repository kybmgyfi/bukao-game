/* 从中文文本里自动出题：单选 / 多选 / 判断 / 填空。
   纯规则启发式，不联网；效果取决于原文有没有“定义句/列举句”。 */
(function () {
  'use strict';

  var BADTERM = /[有是能会要的了着过被把将和与或及而且但因所以这那他她它们谁何吗呢吧啊我你您就也還还都才便即會会可能需該该]/;
  var STOP = /^(这|那|它|他|她|我们|你们|他们|其|此|该|本|上述|以上|其中|因此|所以|但是|而且|如果|因为|由于)/;

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }


  // 全角数字转半角
  function halfWidth(text) {
    return String(text || '').replace(/[０-９]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
    }).replace(/[．。](?=\d)/g, '.');
  }

  // “994 年”这类明显丢了千位的年份：文献里出现 4 位现代年份时才补 1
  function fixYears(s, docHasModernYear) {
    return s.replace(/(^|[^0-9])([89][0-9]{2})(\s*年)/g, function (m, pre, y, unit) {
      if (!docHasModernYear) return m;
      return pre + '1' + y + unit;
    });
  }

  // 句子的数字自洽性检查（返回 true 表示自相矛盾）
  function selfContradiction(s) {
    var m = s.match(/(\d+(?:\.\d+)?)\s*%?[^0-9]{0,8}?(高於|高于|大於|大于|多於|多于|超過|超过|低於|低于|小於|小于|少於|少于)([^0-9]{0,8}?)(\d+(?:\.\d+)?)\s*%?/);
    if (!m) return false;
    var a = parseFloat(m[1]), b = parseFloat(m[4]);
    var op = m[2];
    var greater = /高於|高于|大於|大于|多於|多于|超過|超过/.test(op);
    return greater ? a < b : a > b;
  }

  function sanitize(text) {
    var t = halfWidth(text);
    // 清掉 PDF 里常见、但没有意义的小图标/项目符号
    t = t.replace(/[\u25A0-\u25FF\u2190-\u21FF\u2700-\u27BF\u2B00-\u2BFF\u2022]/g, function (c) {
      return (c === '\u2192' || c === '\u2190' || c === '\u2194') ? c : ' ';
    });
    var docHasModern = /(1[89]\d{2}|20\d{2})\s*年/.test(t);
    t = fixYears(t, docHasModern);

    // 去掉重复出现 3 次以上的短行（页眉/页脚/水印）
    var lines = t.split('\n');
    var freq = {};
    for (var i = 0; i < lines.length; i++) {
      var k = lines[i].replace(/\s+/g, '').trim();
      if (!k) continue;
      freq[k] = (freq[k] || 0) + 1;
    }
    var kept = [];
    for (var j = 0; j < lines.length; j++) {
      var kk = lines[j].replace(/\s+/g, '').trim();
      if (!kk) continue;
      if (freq[kk] >= 3 && kk.length <= 60) continue;
      kept.push(lines[j]);
    }
    return kept.join('\n');
  }

  function cjkCount(s) {
    var m = s.match(/[\u4e00-\u9fa5]/g);
    return m ? m.length : 0;
  }

  function clean(text) {
    return String(text)
      .replace(/\r/g, '\n')
      .replace(/[ \t\u00a0]+/g, ' ')
      .replace(/\n{2,}/g, '\n');
  }

  // 切片成句子（按中文标点），过滤太短/太像公式的
  function sentences(text) {
    var raw = clean(text).split(/[。！？!?；;\n]+/);
    var out = [], seen = {};
    for (var i = 0; i < raw.length; i++) {
      var s = raw[i].replace(/\s+/g, ' ').trim()
        .replace(/^[、，,.\s]+/, '').replace(/[、，,.\s]+$/, '');
      if (s.length < 10 || s.length > 90) continue;
      var c = cjkCount(s);
      if (c < 8) continue;
      if (c / s.length < 0.55) continue;
      if (/^\d+[.、）)]?\s/.test(s) || /^\d+$/.test(s)) continue;   // 页码/题号
      if (/：.*：/.test(s)) continue;                 // 表格行
      if (/[：:]$/.test(s)) continue;                 // 标题
      if (/(下列|以下|选项|答案|解析|例题|如图|如表|下表|示意圖|示意图|见图|注：)/.test(s)) continue;
      if (/(學習目標|學習重點|活動|問題|描述和解釋|圖|表\s*\d|^\([a-z]\))/.test(s)) continue;
      if (/_{2,}|＿{2,}/.test(s)) continue;                 // 工作纸填空位
      if (/^[➢⚫•·●\-—–]/.test(s)) s = s.replace(/^[➢⚫•·●\-—–\s]+/, '');
      if (/[^0-9]([0-9]{3})\s*年/.test(s)) continue;         // 年份只有 3 位，多半是抽漏了
      if (selfContradiction(s)) continue;                      // 数字自相矛盾
      var key = s.slice(0, 16);
      if (seen[key]) continue;
      seen[key] = 1;
      out.push(s);
    }
    return out;
  }

  function validTerm(t) {
    if (!t) return false;
    if (t.length < 2 || t.length > 12) return false;
    if (!/^[\u4e00-\u9fa5A-Za-z0-9·\-]+$/.test(t)) return false;
    if (BADTERM.test(t)) return false;
    if (STOP.test(t)) return false;
    if (cjkCount(t) < 2) return false;
    return true;
  }

  // 抽定义：(术语, 解释, 原句)
  function definitions(sents) {
    var out = [], used = {};
    for (var i = 0; i < sents.length; i++) {
      var s = sents[i];
      var m = s.match(/^([^，、：:]{2,12})(?:是指|指的是|是|即|称为|叫做|又称)([^，]{4,60})$/);
      if (!m) continue;
      var term = m[1].trim();
      var def = m[2].replace(/^(指|一种|一个|由|在|一种叫做)/, '').trim();
      if (!validTerm(term) || term.length > 8 || def.length < 6 || def.length > 50) continue;
      if (/^(指|一種|一個|這樣|如此|因為|所以|例如)/.test(def)) continue;
      if (used[term]) continue;
      used[term] = 1;
      out.push({ term: term, def: def, src: s });
    }
    return out;
  }

  // 列举句：X 包括 A、B、C
  function lists(sents) {
    var out = [];
    for (var i = 0; i < sents.length; i++) {
      var m = sents[i].match(/^([^，、：:]{2,12})(?:包括|分为|可分为|包含|主要有|有以下)([^。]{4,70})$/);
      if (!m) continue;
      var term = m[1].trim();
      if (!validTerm(term)) continue;
      var items = m[2].split(/[、，,]|和|及/).map(function (x) {
        return x.replace(/[（）()\s“”"]/g, '').replace(/等$/, '')
          .replace(/(等)?(两|三|四|五|六|几)?(个)?(要素|方面|部分|类型|种类|层次|步骤)$/, '')
          .trim();
      }).filter(function (x) { return x.length >= 1 && x.length <= 10 && x !== '等'; });
      if (items.length >= 3) out.push({ term: term, items: items, src: sents[i] });
    }
    return out;
  }

  function levenshtein(a, b) {
    a = a || ''; b = b || '';
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[n];
  }

  function cut(s, n) {
    s = String(s || '').trim();
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function makeMcq(defs, d) {
    var pool = defs.filter(function (x) { return x.term !== d.term && x.def.length >= 5; });
    if (pool.length < 3) return null;
    var picks = shuffle(pool.slice()).slice(0, 3);
    var opts = shuffle([d.def].concat(picks.map(function (x) { return x.def; })));
    return {
      type: 'mcq',
      q: '“' + d.term + '”指的是？',
      a: opts.map(function (x) { return cut(x, 32); }),
      k: opts.indexOf(d.def),
      tip: '原文：' + cut(d.src, 48)
    };
  }

  function negate(s, defs) {
    // 年份优先：改成同年份段里另一个合理的年份
    var ym = s.match(/(1[89]\d{2}|20\d{2})(\s*年)/);
    if (ym && !selfContradiction(s)) {
      var y = parseInt(ym[1], 10);
      var ny = y + (y % 10 === 4 ? 10 : -1);
      return s.replace(ym[0], ny + ym[2]);
    }
    var num = s.match(/(\d+(?:\.\d+)?)(%|个|种|倍|天|小时|分钟|米|千克|克)?/);
    if (num) {
      var v = parseFloat(num[1]);
      var nv = v > 2 ? Math.round(v / 2) : v + 1;
      if (nv === v) nv = v + 2;
      var alt = s.replace(num[0], nv + (num[2] || ''));
      return selfContradiction(alt) ? null : alt;
    }
    for (var i = 0; i < defs.length; i++) {
      var t = defs[i].term;
      if (t.length >= 2 && s.indexOf(t) >= 0) {
        var other = defs.filter(function (d) { return d.term !== t; })[0];
        if (other) return s.replace(t, other.term);
      }
    }
    var m = s.match(/^(.{3,24}?)(是|指|属于|包括|可以|能够)(.+)$/);
    if (m && m[1].length >= 2) return m[1] + '不' + m[2] + m[3];
    return null;
  }


  // ---------- 科目自动识别 ----------
  var SUBJECT_WORDS = {
    '计算机网络': ['协议', '路由', '交换机', '数据包', '带宽', '端口', 'IP', 'TCP', 'UDP', 'HTTP', 'DNS', '局域网', '以太网', '子网', 'OSI', '网络层', '传输层', '防火墙'],
    '高等数学': ['导数', '积分', '极限', '微分', '函数', '定理', '证明', '连续', '级数', '偏导', '矩阵', '行列式', '向量', '特征值'],
    '概率统计': ['概率', '随机变量', '期望', '方差', '正态分布', '样本', '假设检验', '置信区间', '回归', '独立同分布'],
    '大学物理': ['牛顿', '加速度', '动量', '电场', '磁场', '电流', '波长', '能量守恒', '热力学', '折射', '相对论'],
    '化学': ['分子', '原子', '化合价', '溶液', '氧化', '还原', '摩尔', '化学键', '酸碱', '有机'],
    '生物': ['细胞', '遺傳', 'DNA', '蛋白質', '酶', '基因', '染色體', '光合作用', '演化', '免疫',
      '營養', '消化', '吸收', '血液', '循環', '呼吸', '神經', '激素', '荷爾蒙', '腎', '血糖', '體溫',
      '體內平衡', '骨骼', '肌肉', '生態', '食物網', '感受器', '刺激', '反應', '蒸騰', '植物', '動物', '器官'],
    '大学英语': ['grammar', 'verb', 'noun', 'sentence', 'tense', 'phrase', 'clause', 'pronoun', 'vocabulary', 'translation'],
    '中国近代史': ['鸦片战争', '辛亥革命', '五四', '抗战', '中共', '清朝', '民国', '条约', '洋务', '维新', '1949', '1919'],
    '公社科': ['改革開放', '綜合國力', '一國兩制', '國民身份', '基本法', '憲法', '國家安全', '小康', '脱贫', '脫貧',
      '社會主義', '市場經濟', '人民生活', '粵港澳', '大灣區', '中國夢', '現代化', '經濟發展', '政府', '政策'],
    '经济学': ['供给', '需求', '边际', '弹性', 'GDP', '通货膨胀', '市场', '成本', '垄断', '货币'],
    '法学': ['法律', '宪法', '合同', '犯罪', '责任', '诉讼', '权利', '义务', '条款', '司法'],
    '程序设计': ['函数', '变量', '循环', '数组', '指针', '类', '对象', '编译', '算法', '复杂度', '递归', '栈', '队列'],
    '美术史': ['画家', '画派', '油画', '雕塑', '文艺复兴', '印象派', '构图', '色彩', '壁画', '水墨'],
    '文学': ['作者', '作品', '诗', '小说', '散文', '意象', '修辞', '主题', '人物', '篇章']
  };

  function classify(text, filename) {
    var t = String(text || '');
    var fn = String(filename || '');
    var scores = {};
    var best = null, bestScore = 0;
    for (var name in SUBJECT_WORDS) {
      var words = SUBJECT_WORDS[name];
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        var c = t.split(w).length - 1;
        if (c > 0) score += Math.min(c, 6) * (w.length >= 3 ? 1.4 : 1);
        if (fn.indexOf(w) >= 0) score += 3;
      }
      scores[name] = score;
      if (score > bestScore) { bestScore = score; best = name; }
    }
    // 英文为主的内容直接归到大学英语
    var latin = (t.match(/[A-Za-z]/g) || []).length;
    var cjk = (t.match(/[\u4e00-\u9fa5]/g) || []).length;
    if (latin > cjk * 3 && latin > 200) {
      best = '大学英语';
      bestScore = Math.max(bestScore, 6);
    }
    if (!best || bestScore < 2.5) return { name: '其他', score: bestScore, sure: false, scores: scores };
    return { name: best, score: bestScore, sure: bestScore >= 5, scores: scores };
  }


  // 生成后的自动排查：能修就修，修不了就剔除
  function checkQuestion(q, ctx) {
    var text = (q.q || '') + ' ' + (q.a ? q.a.join(' ') : '');
    // 年份兜底修复
    var fixedText = fixYears(halfWidth(text), ctx.docHasModern);
    if (fixedText !== text) {
      q.q = fixYears(halfWidth(q.q || ''), ctx.docHasModern);
      if (q.a) q.a = q.a.map(function (x) { return fixYears(halfWidth(x), ctx.docHasModern); });
      q.fixed = '年份补全';
    }
    // 剔除条件
    var bad = null;
    if (!q.q || q.q.length < 6) bad = '题干太短';
    else if (q.q.length > 140) bad = '题干太长';
    else if (/_{3,}/.test(q.q) && q.type !== 'fill') bad = '题干缺字';
    else if (/(\d+(?:\.\d+)?)\s*%/.test(q.q) && parseFloat(RegExp.$1) > 100) bad = '百分比越界';
    else if (/[^0-9]([0-9]{3})\s*年/.test(q.q)) bad = '年份只有三位';
    else if (selfContradiction(q.q)) bad = '数字自相矛盾';
    else if (q.type === 'fill' && q.answer && q.q.indexOf(q.answer) >= 0) bad = '答案已经写在题干里';
    else if (q.type === 'mcq' && q.a && q.a.length < 2) bad = '选项不足';
    else if (q.type === 'judge' && selfContradiction(q.q)) bad = '数字自相矛盾';
    if (bad) return { drop: bad };

    // 知识库核对
    var kb = kbVerify(q);
    if (kb === 'conflict') return { drop: '与知识库不符' };
    if (kb === 'judged') { q.kb = '已按知识库判定'; return { q: q, kb: true }; }
    if (kb === 'fixed') { q.kb = '已按知识库修正'; return { q: q, kb: true }; }
    return { q: q };
  }



  // ---------- 年代表（年份 + 史事）解析 ----------
  function yearEvents(text) {
    var lines = clean(text).split(/\n/);
    var out = [], seen = {};
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i].replace(/\s+/g, ' ').replace(/^[➢⚫•·●\-—–]+\s*/, '').trim();
      if (/_{2,}|＿{2,}/.test(L)) continue;
      var m = L.match(/^(\d{4})\s*年?\s*[：:、.．]?\s*([\u4e00-\u9fa5A-Za-z0-9（）()、·\-—～~ ]{2,40})$/);
      if (!m) continue;
      var y = parseInt(m[1], 10);
      if (y < 1800 || y > 2100) continue;
      var ev = m[2].replace(/[，。；、\s]+$/, '').trim();
      if (ev.length < 2 || ev.length > 20) continue;
      if (/\d/.test(ev)) continue;              // 合并单元格里常混进别的年份
      if (ev.indexOf('…') >= 0) continue;
      if (/^[\d\s]+$/.test(ev)) continue;
      if (/(年份|史事|條約|影響|單元|目錄)/.test(ev) && ev.length <= 4) continue;
      var key = ev.slice(0, 12);
      if (seen[key]) continue;
      seen[key] = 1;
      out.push({ year: y, event: ev });
    }
    return out;
  }

  function yearTableQuestions(events, maxN) {
    var qs = [];
    var years = [];
    for (var i = 0; i < events.length; i++) {
      if (years.indexOf(events[i].year) < 0) years.push(events[i].year);
    }
    if (years.length < 3) return qs;

    var pool = shuffle(events.slice()).slice(0, maxN);
    for (var k = 0; k < pool.length; k++) {
      var e = pool[k];
      var short = cut(e.event, 22);

      // 单选：这件事发生在哪一年
      var wrongs = shuffle(years.filter(function (y) { return y !== e.year; })).slice(0, 3);
      if (wrongs.length === 3) {
        var opts = shuffle([e.year].concat(wrongs)).map(function (y) { return y + ' 年'; });
        qs.push({
          type: 'mcq',
          q: '“' + short + '”發生於哪一年？',
          a: opts,
          k: opts.indexOf(e.year + ' 年'),
          tip: '年表：' + e.year + ' 年 ' + short
        });
      }

      // 判断：一半改年份
      if (k % 2 === 0) {
        var dy = e.year + (Math.random() < 0.5 ? -1 : 1) * (3 + Math.floor(Math.random() * 12));
        qs.push({
          type: 'judge',
          q: short + '發生於 ' + dy + ' 年',
          ok: false,
          tip: '年表：' + e.year + ' 年'
        });
      } else {
        qs.push({
          type: 'judge',
          q: short + '發生於 ' + e.year + ' 年',
          ok: true,
          tip: '年表：' + e.year + ' 年'
        });
      }

      // 填空
      if (k % 3 === 0) {
        qs.push({
          type: 'fill',
          q: '____ 年：' + short,
          answer: String(e.year),
          tip: '年表：' + e.year + ' 年 ' + short
        });
      }
    }
    return qs;
  }

  // ---------- 本地知识库核对 ----------
  function kbFacts() {
    return (window.KB_FACTS && window.KB_FACTS.facts) || [];
  }

  function kbCount() {
    return kbFacts().length;
  }

  // 返回 null（无需处理）/ 'judged'（改判对错）/ 'fixed'（改答案）/ 'conflict'（冲突）
  function kbVerify(q) {
    var facts = kbFacts();
    if (!facts.length) return null;
    var text = q.q + ' ' + (q.a ? q.a.join(' ') : '');

    var hits = [];
    for (var i = 0; i < facts.length; i++) {
      var f = facts[i];
      for (var j = 0; j < f.k.length; j++) {
        if (text.indexOf(f.k[j]) >= 0) { hits.push(f); break; }
      }
    }
    if (!hits.length) return null;

    // 年份类
    var yearFacts = [];
    for (var a = 0; a < hits.length; a++) if (hits[a].t === 'year') yearFacts.push(hits[a]);
    if (yearFacts.length > 1) return null;              // 多个年份事实，容易误判
    if (yearFacts.length === 1) {
      var fy = yearFacts[0];
      var m = q.q.match(/(1[0-9]{3}|20[0-9]{2})\s*年/);
      var y = null;
      if (m) y = parseInt(m[1], 10);
      else if (q.type === 'fill' && /^\d{3,4}$/.test(String(q.answer || ''))) {
        y = parseInt(q.answer, 10);          // 填空题的年份被挖空了，用答案比
      }
      if (y === null) return null;
      if (y === fy.v) {
        if (q.type === 'judge' && q.ok === false) { q.ok = true; return 'judged'; }
        return null;
      }
      if (q.type === 'judge') {
        q.ok = false;
        return 'judged';
      }
      if (q.type === 'fill' && /^\d{3,4}$/.test(String(q.answer || ''))) {
        q.answer = String(fy.v);
        return 'fixed';
      }
      return 'conflict';
    }

    // 数字类
    var numFacts = [];
    for (var b = 0; b < hits.length; b++) if (hits[b].t === 'num') numFacts.push(hits[b]);
    if (numFacts.length !== 1) return null;
    var fn = numFacts[0];
    var nums = q.q.match(/\d+(?:\.\d+)?/g);
    if (!nums) return null;
    var target = null;
    for (var n = 0; n < nums.length; n++) {
      var v = parseFloat(nums[n]);
      if (!isFinite(v)) continue;
      var scale = Math.max(Math.abs(fn.v), 1e-6);
      // 只和“同一量级”的数字比：相差 5 倍以内
      if (Math.abs(v - fn.v) / scale <= 4) { target = v; break; }
    }
    if (target === null) return null;
    var same = Math.abs(target - fn.v) / Math.max(Math.abs(fn.v), 1e-6) <= 0.02;
    if (same) {
      if (q.type === 'judge' && q.ok === false) { q.ok = true; return 'judged'; }
      return null;
    }
    if (q.type === 'judge') { q.ok = false; return 'judged'; }
    if (q.type === 'fill' && String(q.answer || '').search(/\d/) >= 0) {
      q.answer = String(fn.v);
      return 'fixed';
    }
    return 'conflict';
  }

  function fromText(text, opts) {
    opts = opts || {};
    var limit = Math.max(4, Math.min(20, opts.limit || 12));
    text = sanitize(text);
    var sents = sentences(text);
    if (sents.length < 3) {
      return { questions: [], stats: { sentences: sents.length, definitions: 0, lists: 0, events: 0 } };
    }
    var defs = definitions(sents);
    var lts = lists(sents);
    var events = yearEvents(text);

    var qs = [];
    var seen = {};
    function push(q) {
      if (!q) return;
      var key = q.type + '|' + q.q;
      if (seen[key]) return;
      seen[key] = 1;
      qs.push(q);
    }

    // 0) 年表优先：历史类材料里信息密度最高
    if (events.length >= 4) {
      var tableQs = yearTableQuestions(events, Math.max(6, Math.round(limit * 0.7)));
      for (var tq = 0; tq < tableQs.length; tq++) push(tableQs[tq]);
    }

    // 1) 单选：每个定义一条，最多 5 条
    var mcqMax = Math.min(defs.length, 5);
    for (var i = 0; i < mcqMax; i++) push(makeMcq(defs, defs[i]));

    // 2) 多选：列举句
    for (var j = 0; j < Math.min(lts.length, 2); j++) {
      var L = lts[j];
      var right = L.items.slice(0, 3);
      var outsiders = defs.filter(function (d) { return L.items.indexOf(d.term) < 0; })
        .slice(0, 2).map(function (d) { return d.term; });
      if (outsiders.length < 1) continue;
      var opts2 = shuffle(right.concat(outsiders));
      var ks = [];
      for (var k = 0; k < opts2.length; k++) if (right.indexOf(opts2[k]) >= 0) ks.push(k);
      push({ type: 'multi', q: '“' + L.term + '”包括以下哪些？（多选）', a: opts2, ks: ks, tip: '原文：' + cut(L.src, 48) });
    }

    // 3) 判断：在原句里找能改写的，凑够对/错混合
    var order = shuffle(sents.slice());
    var wantTrueCount = Math.ceil(Math.min(6, order.length) / 2);
    var tCount = 0, fCount = 0, maxJ = Math.min(6, Math.max(2, Math.round(limit * 0.4)));
    for (var s2 = 0; s2 < order.length && (tCount + fCount) < maxJ; s2++) {
      var sent = order[s2];
      var alt = negate(sent, defs);
      if (alt && fCount < maxJ - wantTrueCount) {
        push({ type: 'judge', q: cut(alt, 72), ok: false, tip: '原文：' + cut(sent, 48) });
        fCount++;
      } else if (tCount < wantTrueCount) {
        push({ type: 'judge', q: cut(sent, 72), ok: true, tip: '这是原文表述' });
        tCount++;
      }
    }

    // 4) 填空：定义句挖术语，其次数字
    var fMax = Math.max(1, Math.round(limit * 0.25));
    var fDone = 0;
    for (var d2 = 0; d2 < defs.length && fDone < fMax; d2++) {
      var dd = defs[d2];
      if (dd.term.length > 10) continue;
      push({
        type: 'fill',
        q: cut(dd.src.replace(dd.term, '____'), 72),
        answer: dd.term,
        tip: '答案：' + dd.term
      });
      fDone++;
    }
    for (var s3 = 0; s3 < sents.length && fDone < fMax; s3++) {
      var n = sents[s3].match(/(\d+(?:\.\d+)?)\s*(?=%|年|个|种|倍|天|小时|分钟|米|千米|千克|克|度|次|人|条)/);
      if (!n) continue;
      push({
        type: 'fill',
        q: cut(sents[s3].replace(n[1], '____'), 72),
        answer: n[1],
        tip: '原文：' + cut(sents[s3], 48)
      });
      fDone++;
    }

    // 自动排查
    var ctx = { docHasModern: /(1[89]\d{2}|20\d{2})\s*年/.test(text) };
    var kept = [], dropped = 0, reasons = {}, fixedCount = 0, kbCountN = 0;
    qs = shuffle(qs);
    for (var qi = 0; qi < qs.length && kept.length < limit; qi++) {
      var r = checkQuestion(qs[qi], ctx);
      if (r.drop) {
        dropped++;
        reasons[r.drop] = (reasons[r.drop] || 0) + 1;
      } else {
        if (r.q.fixed) fixedCount++;
        if (r.kb) kbCountN++;
        kept.push(r.q);
      }
      if (kept.length + dropped >= limit * 3) break;
    }
    return {
      questions: kept,
      stats: {
        sentences: sents.length,
        definitions: defs.length,
        lists: lts.length,
        events: events.length,
        dropped: dropped,
        fixed: fixedCount,
        kb: kbCountN,
        kbTotal: kbCount(),
        reasons: reasons
      }
    };
  }

  window.QGen = {
    classify: classify,
    yearEvents: yearEvents,
    kbCount: kbCount,
    sanitize: sanitize,
    selfContradiction: selfContradiction,
    fromText: fromText,
    sentences: sentences,
    definitions: definitions,
    levenshtein: levenshtein,
    cut: cut
  };
})();
