/* 皮膚系統：角色、背景、特效、兌換碼、每日打卡都在這裡 */
(function () {
  'use strict';

  // 角色：fx = 專屬特效（mote：粒子類型，價格更高）
  var CHARS = {
    scholar: { name: '學士', price: 0, fx: 'gold', robe: '#2b3f66', trim: '#f0f4ff', face: '#f6d6b8', hat: '#16203a', accent: '#ffd166', leg: '#1b2434' },
    nerd: { name: '學霸', price: 0, fx: 'sparkle', robe: '#1f7a5c', trim: '#eafff4', face: '#f6d6b8', hat: '#0f3d2e', accent: '#8ef0c0', leg: '#123a2c', glasses: true },
    mage: { name: '魔法師', price: 0, fx: 'magic', robe: '#4b2f7a', trim: '#e8d9ff', face: '#f2cfae', hat: '#2a1746', accent: '#b487ff', leg: '#22133a', hatTall: true },
    penguin: { name: '企鵝', price: 0, fx: 'snow', robe: '#1b2434', trim: '#ffffff', face: '#f7f7f7', hat: '#1b2434', accent: '#ffb703', leg: '#ffb703', beak: true },
    zhuangyuan: { name: '狀元', price: 320, fx: 'gold', robe: '#a8202a', trim: '#ffe9a8', face: '#f6d6b8', hat: '#6d1119', accent: '#ffd166', leg: '#4a0d13', crown: true },
    astro: { name: '太空人', price: 420, fx: 'stars', robe: '#e8ecf5', trim: '#9fb6d9', face: '#cfe0f5', hat: '#dfe6f2', accent: '#7fd8ff', leg: '#b9c7de', visor: true },
    robot: { name: '機械人', price: 880, fx: 'electric', robe: '#3d4a5c', trim: '#8fe3ff', face: '#9fb3cc', hat: '#2a3444', accent: '#4de1ff', leg: '#2a3444', robot: true },
    phoenix: { name: '鳳凰', price: 1280, fx: 'fire', robe: '#b3321a', trim: '#ffe08a', face: '#f6d6b8', hat: '#7a1a0c', accent: '#ffb703', leg: '#5a1408', crown: true },
    ghost: { name: '幽靈', price: 980, fx: 'mist', robe: '#dfe7f5', trim: '#ffffff', face: '#eef3ff', hat: '#cfd9ea', accent: '#9fb6d9', leg: '#aab8d0', ghost: true },
    fairy: { name: '精靈', price: 1080, fx: 'petal', robe: '#d46aa8', trim: '#ffe3f2', face: '#f6d6b8', hat: '#8a2f6b', accent: '#ffd166', leg: '#6d2452', crown: true }
  };

  // 背景：fx = 專屬特效
  var BGS = {
    night: { name: '夜校', price: 0, fx: 'stars', sky: ['#131a2b', '#22304d', '#3a4a6b'], build: '#1b2438', star: '#dfe8ff', ground: '#26324a', grass: '#57c08a' },
    dusk: { name: '黃昏', price: 0, fx: 'leaves', sky: ['#2a1b3d', '#7b3f5e', '#e0764a'], build: '#2a1b32', star: '#ffe0b2', ground: '#3a2430', grass: '#d98452' },
    library: { name: '圖書館', price: 0, fx: 'dust', sky: ['#241a12', '#3d2a1c', '#5a4028'], build: '#2a1d12', star: '#ffd9a0', ground: '#2e2117', grass: '#c9a66b', shelves: true },
    snow: { name: '雪夜', price: 0, fx: 'snow', sky: ['#0e1622', '#22354f', '#5b7590'], build: '#1a2636', star: '#ffffff', ground: '#3b4c63', grass: '#cfe4f5', snow: true },
    goldhall: { name: '金榜', price: 320, fx: 'gold', sky: ['#2b1208', '#6d2a12', '#c9772a'], build: '#3a1709', star: '#ffe6a8', ground: '#3a1c0c', grass: '#ffcf6b', shelves: true },
    nebula: { name: '星雲', price: 420, fx: 'aurora', sky: ['#05030f', '#1b0f3a', '#3d1f6b'], build: '#120a26', star: '#c2a8ff', ground: '#160d2e', grass: '#8f6bff', nebula: true },
    aurora: { name: '極光', price: 780, fx: 'aurora', sky: ['#04121f', '#0b2a3d', '#12665f'], build: '#0a1c2a', star: '#a8f0e0', ground: '#0c2430', grass: '#4de1b0', aurora: true },
    cyber: { name: '霓虹', price: 780, fx: 'neon', sky: ['#12001f', '#2a0a45', '#45106b'], build: '#1a0a2e', star: '#ff6ad5', ground: '#140a24', grass: '#ff3df2', neon: true }
  };

  var SETS = [
    { id: 'zhuangyuan', name: '狀元套裝', price: 600, char: 'zhuangyuan', bg: 'goldhall', desc: '紅袍金冠 + 金榜紅牆（單買合計 640，套裝省 40）' },
    { id: 'space', name: '深空套裝', price: 800, char: 'astro', bg: 'nebula', desc: '太空衣 + 星雲夜空（單買合計 840，套裝省 40）' },
    { id: 'legend', name: '傳說套裝', price: 1800, char: 'phoenix', bg: 'aurora', desc: '鳳凰 + 極光，最強特效（單買合計 2060）' }
  ];

  // 全部皮膚的兌換碼
  var CODES = {
    'BUKAO2026': { type: 'credits', value: 500, label: '500 學分' },
    'DSE2026': { type: 'credits', value: 1000, label: '1000 學分' },
    'MUGUANG': { type: 'credits', value: 300, label: '300 學分' },
    'KAOSHEN': { type: 'set', value: 'zhuangyuan', label: '狀元套裝' },
    'STARDUST': { type: 'set', value: 'space', label: '深空套裝' },
    'LEGEND': { type: 'set', value: 'legend', label: '傳說套裝' },
    'XUESHI': { type: 'char', value: 'scholar', label: '學士（含特效）' },
    'XUEBA': { type: 'char', value: 'nerd', label: '學霸（含特效）' },
    'MOFASHI': { type: 'char', value: 'mage', label: '魔法師（含特效）' },
    'QIE': { type: 'char', value: 'penguin', label: '企鵝（含特效）' },
    'ZHUANGYUAN': { type: 'char', value: 'zhuangyuan', label: '狀元（含特效）' },
    'TAIKONGREN': { type: 'char', value: 'astro', label: '太空人（含特效）' },
    'JIQIREN': { type: 'char', value: 'robot', label: '機械人（特效皮）' },
    'FENGHUANG': { type: 'char', value: 'phoenix', label: '鳳凰（特效皮）' },
    'YOULING': { type: 'char', value: 'ghost', label: '幽靈（特效皮）' },
    'JINGLING': { type: 'char', value: 'fairy', label: '精靈（特效皮）' },
    'YEJIAO': { type: 'bg', value: 'night', label: '夜校（含特效）' },
    'HUANGHUN': { type: 'bg', value: 'dusk', label: '黃昏（含特效）' },
    'TUSHUGUAN': { type: 'bg', value: 'library', label: '圖書館（含特效）' },
    'XUEYE': { type: 'bg', value: 'snow', label: '雪夜（含特效）' },
    'JINBANG': { type: 'bg', value: 'goldhall', label: '金榜（含特效）' },
    'XINGYUN': { type: 'bg', value: 'nebula', label: '星雲（含特效）' },
    'JIGUANG': { type: 'bg', value: 'aurora', label: '極光（特效皮）' },
    'NIHONG': { type: 'bg', value: 'cyber', label: '霓虹（特效皮）' }
  };

  var KEY = 'bukao_profile_v1';

  function load() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { p = null; }
    if (!p) p = {};
    p.credits = p.credits || 0;
    p.owned = p.owned || [];
    p.char = p.char || 'scholar';
    p.bg = p.bg || 'night';
    p.streak = p.streak || 0;
    p.lastCheck = p.lastCheck || '';
    p.totalDays = p.totalDays || 0;
    return p;
  }

  function save(p) {
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
  }

  function addCredits(n) {
    var p = load();
    p.credits += Math.max(0, n | 0);
    save(p);
    return p.credits;
  }

  function owns(p, id) {
    for (var i = 0; i < p.owned.length; i++) if (p.owned[i] === id) return true;
    return false;
  }

  // 免費皮膚視為已擁有
  function hasChar(p, id) { return !!CHARS[id] && (CHARS[id].price === 0 || owns(p, id)); }
  function hasBg(p, id) { return !!BGS[id] && (BGS[id].price === 0 || owns(p, id)); }

  // 買單個皮膚（char / bg）
  function buySkin(kind, id) {
    var p = load();
    var item = kind === 'bg' ? BGS[id] : CHARS[id];
    if (!item) return { ok: false, reason: 'missing' };
    if (item.price === 0 || owns(p, id)) return { ok: false, reason: 'owned' };
    if (p.credits < item.price) return { ok: false, reason: 'short', credits: p.credits };
    p.credits -= item.price;
    p.owned.push(id);
    if (kind === 'bg') p.bg = id; else p.char = id;
    save(p);
    return { ok: true, credits: p.credits };
  }

  function setOwned(p, setId) { return owns(p, setId); }

  function buy(setId) {
    var p = load();
    var set = null;
    for (var i = 0; i < SETS.length; i++) if (SETS[i].id === setId) set = SETS[i];
    if (!set || setOwned(p, setId)) return { ok: false, reason: 'owned' };
    if (p.credits < set.price) return { ok: false, reason: 'short', credits: p.credits };
    p.credits -= set.price;
    p.owned.push(set.id);
    if (p.owned.indexOf(set.char) < 0) p.owned.push(set.char);
    if (p.owned.indexOf(set.bg) < 0) p.owned.push(set.bg);
    p.char = set.char;
    p.bg = set.bg;
    save(p);
    return { ok: true, credits: p.credits };
  }

  function redeem(input) {
    var p = load();
    p.used = p.used || [];
    var key = String(input || '').toUpperCase().replace(/[\s\-]/g, '');
    if (!key) return { ok: false, reason: 'empty' };
    var c = CODES[key];
    if (!c) return { ok: false, reason: 'invalid' };
    if (p.used.indexOf(key) >= 0) return { ok: false, reason: 'used' };
    if (c.type === 'credits') {
      p.credits += c.value;
    } else if (c.type === 'set') {
      if (p.owned.indexOf(c.value) < 0) p.owned.push(c.value);
      for (var i = 0; i < SETS.length; i++) {
        if (SETS[i].id === c.value) {
          p.char = SETS[i].char; p.bg = SETS[i].bg;
          if (p.owned.indexOf(SETS[i].char) < 0) p.owned.push(SETS[i].char);
          if (p.owned.indexOf(SETS[i].bg) < 0) p.owned.push(SETS[i].bg);
        }
      }
    } else if (c.type === 'char') {
      if (p.owned.indexOf(c.value) < 0) p.owned.push(c.value);
      p.char = c.value;
    } else if (c.type === 'bg') {
      if (p.owned.indexOf(c.value) < 0) p.owned.push(c.value);
      p.bg = c.value;
    }
    p.used.push(key);
    save(p);
    return { ok: true, label: c.label, credits: p.credits };
  }

  // ---------- 每日打卡 ----------
  function todayStr() {
    var d = new Date();
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function dayDiff(a, b) {
    var da = new Date(a + 'T00:00:00'), db = new Date(b + 'T00:00:00');
    return Math.round((db - da) / 86400000);
  }
  function checkIn() {
    var p = load();
    var today = todayStr();
    if (p.lastCheck === today) return { ok: false, reason: 'done', streak: p.streak, credits: p.credits };
    var gap = p.lastCheck ? dayDiff(p.lastCheck, today) : 999;
    p.streak = (gap === 1) ? (p.streak + 1) : 1;
    p.lastCheck = today;
    p.totalDays++;
    var reward = 100 + p.streak * 20;
    if (p.streak % 7 === 0) reward += 200;   // 每七天額外獎勵
    p.credits += reward;
    save(p);
    return { ok: true, streak: p.streak, reward: reward, credits: p.credits, bonus: (p.streak % 7 === 0) };
  }
  function checkInStatus() {
    var p = load();
    var today = todayStr();
    var done = p.lastCheck === today;
    var gap = p.lastCheck ? dayDiff(p.lastCheck, today) : 999;
    return {
      done: done,
      streak: p.streak,
      totalDays: p.totalDays,
      broken: (!done && gap > 1)  // 昨天沒打卡，連續中斷
    };
  }

  window.SkinData = {
    CHARS: CHARS, BGS: BGS, SETS: SETS, CODES: CODES,
    load: load, save: save, addCredits: addCredits, buy: buy, redeem: redeem,
    buySkin: buySkin, hasChar: hasChar, hasBg: hasBg, owns: owns,
    hasSet: function (p, id) { return setOwned(p, id); },
    charOf: function (id) { return CHARS[id] || CHARS.scholar; },
    bgOf: function (id) { return BGS[id] || BGS.night; },
    checkIn: checkIn, checkInStatus: checkInStatus, todayStr: todayStr
  };
})();
