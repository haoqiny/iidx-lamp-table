// ==UserScript==
// @name         iidx.fun 各难度点灯表
// @namespace    iidx-lamp-table
// @version      1.3.0
// @description  在数据统计页按 地力/个人差 各档显示点灯情况（只读，不修改记录）
// @match        https://www.iidx.fun/statistics*
// @match        https://iidx.fun/statistics*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(function () {
  'use strict';
  var LAMPS = ['NO', 'F', 'AC', 'EC', 'NC', 'HC', 'EXHC', 'FC']; // 下标 = 网站的 lamp 值
  var COLORS = ['#f4f4f4', '#cfcfcf', '#adadfa', '#c3fbb9', '#c9e9f8', '#ee7b62', '#fde68f', '#f4ac67'];
  var state = { level: '12', goal: 5, inf: false, open: null };
  var cache = {};

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // 读取网站自己的难度表页面（GET），解析出 [{tier, songs:[{title, lamp, inf}]}]
  function load(level, goal) {
    var key = level + '/' + goal;
    if (!cache[key]) {
      cache[key] = fetch('/clear/' + key, { credentials: 'same-origin' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var blocks = Array.from(doc.querySelectorAll('#blocks > .row'));
        if (!blocks.length) throw new Error('没有读到难度表，可能登录已过期或网站改版');
        // 固定为 未定、地力F、个人差E、地力E…地力S+，不受网站“倒序排列”设置影响
        blocks.sort(function (a, b) { return a.id.split('_')[1] - b.id.split('_')[1]; });
        return blocks.map(function (b) {
          return {
            tier: b.querySelector('[id^="bar_"]').textContent.trim(),
            songs: Array.from(b.querySelectorAll('[name="songs"] > .col')).map(function (c) {
              return {
                title: c.querySelector('a[id^="title"]').textContent.trim(),
                lamp: Number(c.querySelector('select[id^="selectLamp"]').value),
                inf: !!c.querySelector('[name="inf_sign"]')
              };
            })
          };
        });
      });
      cache[key].catch(function () { delete cache[key]; });
    }
    return cache[key];
  }

  var old = document.getElementById('lamp-table');
  if (old) old.remove();
  var root = el('div', 'card mb-3');
  root.id = 'lamp-table';
  var style = el('style');
  style.textContent = [
    '#lamp-table .lt-row{display:grid;grid-template-columns:5.5em 1fr;gap:.5em;align-items:center;width:100%;border:0;background:none;color:inherit;padding:3px 4px;border-radius:4px;text-align:left}',
    '#lamp-table .lt-row:hover,#lamp-table .lt-row[aria-expanded=true]{background:rgba(128,128,128,.18)}',
    '#lamp-table .lt-bar{display:flex;height:1.6em;border:1px solid #bbb;border-radius:4px;overflow:hidden}',
    '#lamp-table .lt-bar span{color:#222;font-size:.8em;line-height:1.9em;text-align:center;overflow:hidden;min-width:0}',
    '#lamp-table .lt-chip{display:inline-block;color:#222;border:1px solid #bbb;border-radius:4px;padding:1px 7px;margin:2px}'
  ].join('\n');
  var head = el('div', 'card-header');
  head.appendChild(el('h3', '', '各难度点灯表'));
  var tools = el('div', 'd-flex flex-wrap gap-3 align-items-center');
  head.appendChild(tools);
  var body = el('div', 'card-body');
  root.append(style, head, body);

  function choices(items, prop) {
    var g = el('div', 'btn-group btn-group-sm');
    items.forEach(function (it) {
      var b = el('button', 'btn btn-outline-primary', it[1]);
      b.type = 'button';
      b.onclick = function () { state[prop] = it[0]; render(); };
      b.sync = function () {
        b.classList.toggle('active', state[prop] === it[0]);
        b.setAttribute('aria-pressed', state[prop] === it[0]);
      };
      g.appendChild(b);
    });
    tools.appendChild(g);
  }
  function check(prop, label) {
    var l = el('label');
    var c = el('input', 'form-check-input me-1');
    c.type = 'checkbox';
    c.onchange = function () { state[prop] = c.checked; render(); };
    l.append(c, label);
    tools.appendChild(l);
  }
  choices([['12', 'Lv12'], ['11', 'Lv11']], 'level');
  choices([[5, 'HARD 难度表'], [4, 'NORMAL 难度表']], 'goal');
  check('inf', '包含 INF 歌曲');

  function row(name, songs) {
    var b = el('button', 'lt-row');
    b.type = 'button';
    b.setAttribute('aria-expanded', state.open === name);
    b.onclick = function () { state.open = state.open === name ? null : name; render(); };
    var bar = el('span', 'lt-bar');
    var tip = [];
    for (var i = 7; i >= 0; i--) {
      var n = songs.filter(function (s) { return s.lamp === i; }).length;
      if (!n) continue;
      var seg = el('span', '', String(n));
      seg.style.flex = n + ' 1 0';
      seg.style.background = COLORS[i];
      bar.appendChild(seg);
      tip.push(LAMPS[i] + ' ' + n);
    }
    b.title = name + '：' + (tip.join(' / ') || '无曲目');
    b.append(el('span', 'fw-bold', name), bar);
    return b;
  }

  function songList(name, songs) {
    var box = el('div', 'my-2 p-2 border rounded');
    var list = songs.slice().sort(function (a, b) { return b.lamp - a.lamp || a.title.localeCompare(b.title, 'ja'); });
    box.appendChild(el('h5', '', name + ' ' + list.length + ' 首'));
    list.forEach(function (s) {
      var c = el('span', 'lt-chip', s.title + (s.inf ? ' (INF)' : '') + ' · ' + LAMPS[s.lamp]);
      c.style.background = COLORS[s.lamp];
      box.appendChild(c);
    });
    return box;
  }

  var ticket = 0;
  function render() {
    var mine = ++ticket;
    tools.querySelectorAll('button').forEach(function (b) { b.sync(); });
    if (!body.firstChild) body.textContent = '读取中…';
    load(state.level, state.goal).then(function (data) {
      if (mine !== ticket) return;
      var tiers = data.map(function (t) {
        return { name: t.tier, songs: t.songs.filter(function (s) { return state.inf || !s.inf; }) };
      }).filter(function (t) { return t.songs.length; });
      var all = tiers.reduce(function (a, t) { return a.concat(t.songs); }, []);
      var out = el('div');
      var legend = el('div', 'mb-2');
      for (var i = 7; i >= 0; i--) {
        var c = el('span', 'lt-chip', LAMPS[i] + ' ' + all.filter(function (s) { return s.lamp === i; }).length);
        c.style.background = COLORS[i];
        legend.appendChild(c);
      }
      out.append(legend, el('p', 'text-secondary small mb-2', '点一行可展开曲目。'));
      [{ name: '全部', songs: all }].concat(tiers).forEach(function (t) {
        out.appendChild(row(t.name, t.songs));
        if (state.open === t.name) out.appendChild(songList(t.name, t.songs));
      });
      body.replaceChildren(out);
    }).catch(function (e) {
      if (mine === ticket) body.textContent = '读取失败：' + e.message;
    });
  }

  var header = document.querySelector('.page-header');
  if (header) header.after(root); else document.body.prepend(root);
  render();
})();
