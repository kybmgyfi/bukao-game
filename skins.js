/* 皮膚系統：角色 4 款免費 + 2 套用累計學分兌換；背景 4 款免費 + 2 套兌換 */
(function () {
  'use strict';

  var CHARS = {
    scholar: {
      name: '學士', price: 0,
      robe: '#2b3f66', trim: '#f0f4ff', face: '#f6d6b8', hat: '#16203a', accent: '#ffd166', leg: '#1b2434'
    },
    nerd: {
      name: '學霸', price: 0,
      robe: '#1f7a5c', trim: '#eafff4', face: '#f6d6b8', hat: '#0f3d2e', accent: '#8ef0c0', leg: '#123a2c',
      glasses: true
    },
    mage: {
      name: '魔法師', price: 0,
      robe: '#4b2f7a', trim: '#e8d9ff', face: '#f2cfae', hat: '#2a1746', accent: '#b487ff', leg: '#22133a',
      hatTall: true
    },
    penguin: {
      name: '企鵝', price: 0,
      robe: '#1b2434', trim: '#ffffff', face: '#f7f7f7', hat: '#1b2434', accent: '#ffb703', leg: '#ffb703',
      beak: true
    },
    zhuangyuan: {
      name: '狀元', price: 0, setOnly: true,
      robe: '#a8202a', trim: '#ffe9a8', face: '#f6d6b8', hat: '#6d1119', accent: '#ffd166', leg: '#4a0d13', crown: true
    },
    astro: {
      name: '太空人', price: 0, setOnly: true,
      robe: '#e8ecf5', trim: '#9fb6d9', face: '#cfe0f5', hat: '#dfe6f2', accent: '#7fd8ff', leg: '#b9c7de', visor: true
    }
  };

  var BGS = {
    night: { name: '夜校', price: 0, sky: ['#131a2b', '#22304d', '#3a4a6b'], build: '#1b2438', star: '#dfe8ff', ground: '#26324a', grass: '#57c08a' },
    dusk: { name: '黃昏', price: 0, sky: ['#2a1b3d', '#7b3f5e', '#e0764a'], build: '#2a1b32', star: '#ffe0b2', ground: '#3a2430', grass: '#d98452' },
    library: { name: '圖書館', price: 0, sky: ['#241a12', '#3d2a1c', '#5a4028'], build: '#2a1d12', star: '#ffd9a0', ground: '#2e2117', grass: '#c9a66b', shelves: true },
    snow: { name: '雪夜', price: 0, sky: ['#0e1622', '#22354f', '#5b7590'], build: '#1a2636', star: '#ffffff', ground: '#3b4c63', grass: '#cfe4f5', snow: true },
    goldhall: { name: '金榜', price: 0, setOnly: true, sky: ['#2b1208', '#6d2a12', '#c9772a'], build: '#3a1709', star: '#ffe6a8', ground: '#3a1c0c', grass: '#ffcf6b', shelves: true },
    nebula: { name: '星雲', price: 0, setOnly: true, sky: ['#05030f', '#1b0f3a', '#3d1f6b'], build: '#120a26', star: '#c2a8ff', ground: '#160d2e', grass: '#8f6bff', nebula: true }
  };

  var SETS = [
    { id: 'zhuangyuan', name: '狀元套裝', price: 600, char: 'zhuangyuan', bg: 'goldhall', desc: '紅袍金冠 + 金榜紅牆' },
    { id: 'space', name: '深空套裝', price: 1200, char: 'astro', bg: 'nebula', desc: '太空衣 + 星雲夜空' }
  ];

  var KEY = 'bukao_profile_v1';

  function load() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { p = null; }
    if (!p) p = {};
    p.credits = p.credits || 0;
    p.owned = p.owned || [];
    p.char = p.char || 'scholar';
    p.bg = p.bg || 'night';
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

  function ownsChar(p, id) { return CHARS[id] && !CHARS[id].setOnly; }
  function ownsBg(p, id) { return BGS[id] && !BGS[id].setOnly; }

  function setOwned(p, setId) {
    for (var i = 0; i < p.owned.length; i++) if (p.owned[i] === setId) return true;
    return false;
  }

  function buy(setId) {
    var p = load();
    var set = null;
    for (var i = 0; i < SETS.length; i++) if (SETS[i].id === setId) set = SETS[i];
    if (!set || setOwned(p, setId)) return { ok: false, reason: 'owned' };
    if (p.credits < set.price) return { ok: false, reason: 'short', credits: p.credits };
    p.credits -= set.price;
    p.owned.push(setId);
    p.char = set.char;
    p.bg = set.bg;
    save(p);
    return { ok: true, credits: p.credits };
  }


  // 兌換碼（區分大小寫不拘；每組在同一台裝置限用一次）
  var CODES = {
    'BUKAO2026': { type: 'credits', value: 500, label: '500 學分' },
    'DSE2026': { type: 'credits', value: 1000, label: '1000 學分' },
    'MUGUANG': { type: 'credits', value: 300, label: '300 學分' },
    'KAOSHEN': { type: 'set', value: 'zhuangyuan', label: '狀元套裝' },
    'STARDUST': { type: 'set', value: 'space', label: '深空套裝' }
  };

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
        if (SETS[i].id === c.value) { p.char = SETS[i].char; p.bg = SETS[i].bg; }
      }
    }
    p.used.push(key);
    save(p);
    return { ok: true, label: c.label, credits: p.credits };
  }

  window.SkinData = {
    CHARS: CHARS, BGS: BGS, SETS: SETS,
    load: load, save: save, addCredits: addCredits, buy: buy, redeem: redeem,
    hasSet: function (p, id) { return setOwned(p, id); },
    charOf: function (id) { return CHARS[id] || CHARS.scholar; },
    bgOf: function (id) { return BGS[id] || BGS.night; }
  };
})();
