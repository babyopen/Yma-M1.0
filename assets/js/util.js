/* 基础工具 + 课程数据构建器（全局命名空间 LX，无模块依赖，可直接 file:// 打开） */
(function () {
  "use strict";
  var LX = (window.LX = window.LX || {});

  /* ---------- DOM ---------- */
  LX.$ = function (sel, root) { return (root || document).querySelector(sel); };
  LX.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  LX.el = function (tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "html") node.innerHTML = v;
        else if (k === "text") node.textContent = v;
        else if (k.slice(0, 2) === "on" && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === "dataset") Object.keys(v).forEach(function (d) { node.dataset[d] = v[d]; });
        else node.setAttribute(k, v);
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  };

  LX.esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  /* ---------- 日期 ---------- */
  LX.dateKey = function (d) {
    var x = d ? new Date(d) : new Date();
    var m = String(x.getMonth() + 1).padStart(2, "0");
    var day = String(x.getDate()).padStart(2, "0");
    return x.getFullYear() + "-" + m + "-" + day;
  };
  LX.todayKey = function () { return LX.dateKey(new Date()); };
  LX.addDays = function (d, n) {
    var x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  };
  LX.daysBetween = function (a, b) {
    var A = new Date(a + "T00:00:00"), B = new Date(b + "T00:00:00");
    return Math.round((B - A) / 86400000);
  };
  LX.parseKey = function (k) { return new Date(k + "T00:00:00"); };

  var WD = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  LX.weekday = function (d) { return WD[(d ? new Date(d) : new Date()).getDay()]; };
  LX.fmtDate = function (d) {
    var x = d ? new Date(d) : new Date();
    return (x.getMonth() + 1) + " 月 " + x.getDate() + " 日";
  };

  LX.timeAgo = function (ts) {
    var diff = Date.now() - ts;
    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return Math.floor(diff / 60000) + " 分钟前";
    if (diff < 86400000) return Math.floor(diff / 3600000) + " 小时前";
    if (diff < 604800000) return Math.floor(diff / 86400000) + " 天前";
    var d = new Date(ts);
    return (d.getMonth() + 1) + "月" + d.getDate() + "日";
  };

  /* ---------- 数值 ---------- */
  LX.clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
  LX.pct = function (a, b) { return b > 0 ? Math.round((a / b) * 100) : 0; };
  LX.uid = function (p) {
    return (p || "id") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };
  LX.shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  LX.minutesLabel = function (m) { return m < 1 ? "1 分钟内" : m + " 分钟"; };

  /* 文本相似度（用于跟读识别结果比对，按字符二元组 Dice 系数） */
  LX.similarity = function (a, b) {
    var norm = function (s) {
      return String(s || "").toLowerCase().replace(/[\s.,!?;:'"’“”、。，！？·—\-]/g, "");
    };
    var A = norm(a), B = norm(b);
    if (!A || !B) return 0;
    if (A === B) return 1;
    var grams = function (s) {
      var set = {};
      for (var i = 0; i < s.length - 1; i++) set[s.slice(i, i + 2)] = true;
      if (s.length === 1) set[s] = true;
      return set;
    };
    var ga = grams(A), gb = grams(B), hit = 0, total = 0;
    Object.keys(ga).forEach(function (g) { total++; if (gb[g]) hit++; });
    Object.keys(gb).forEach(function (g) { if (!ga[g]) total++; });
    return total ? (2 * hit) / total : 0;
  };

  /* ==========================================================================
     课程数据构建器：用极简签名写内容，避免数据文件被字段名淹没
     ========================================================================== */

  /* 词汇：词 / 读音(罗马字或假名) / 释义 / 例句 / 例句中文 */
  LX.W = function (t, r, m, ex, zh) { return { t: t, r: r, m: m, ex: ex, zh: zh }; };

  /* 选择题：题干（___ 为空格） / 选项 / 正确索引 / 解析 */
  LX.Q = function (q, opts, c, note) { return { q: q, opts: opts, c: c, note: note }; };

  /* 语法点：标题 / 说明 / 句型 / 例句对 / 练习题 */
  LX.G = function (title, rule, pat, exs, quiz) {
    return { title: title, rule: rule, pat: pat, exs: exs, quiz: quiz };
  };

  /* 听力：标题 / 对话行 [角色, 原文, 中文] / 问题 */
  LX.L = function (title, lines, qs) { return { title: title, lines: lines, qs: qs }; };

  /* 口语：目标句 / 罗马字或假名 / 中文 / 提示 */
  LX.S = function (text, roman, zh, tip) { return { text: text, roman: roman, zh: zh, tip: tip }; };

  /* 单元：编号 / 中文标题 / 英文标题 / 导语 / 词汇 / 语法 / 听力 / 口语 */
  LX.U = function (id, title, en, intro, vocab, grammar, listening, speaking) {
    return { id: id, title: title, en: en, intro: intro, vocab: vocab, grammar: grammar, listening: listening, speaking: speaking };
  };

  LX.raw = {};
})();
