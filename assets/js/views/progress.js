/* 视图：学习进度 */
(function () {
  "use strict";

  LX.views = LX.views || {};

  function lineChart(series, height) {
    var W = 760, H = height || 170, pad = { t: 14, r: 10, b: 22, l: 28 };
    var innerW = W - pad.l - pad.r, innerH = H - pad.t - pad.b;
    var max = Math.max(40, Math.max.apply(null, series.map(function (s) { return s.xp; })));
    var pts = series.map(function (s, i) {
      var x = pad.l + (series.length === 1 ? innerW / 2 : (i / (series.length - 1)) * innerW);
      var y = pad.t + innerH - (s.xp / max) * innerH;
      return { x: x, y: y, s: s };
    });
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1); }).join(" ");
    var area = d + " L" + pts[pts.length - 1].x.toFixed(1) + " " + (pad.t + innerH) + " L" + pts[0].x.toFixed(1) + " " + (pad.t + innerH) + " Z";

    var grid = [0, 0.5, 1].map(function (f) {
      var y = pad.t + innerH * f;
      return '<line class="gridline" x1="' + pad.l + '" y1="' + y + '" x2="' + (W - pad.r) + '" y2="' + y + '"/>';
    }).join("");

    var labels = pts.map(function (p, i) {
      if (i % 7 !== 0) return "";
      if (pts.length - 1 - i < 4) return "";
      return '<text class="lbl" x="' + p.x + '" y="' + (H - 6) + '" text-anchor="middle">' + p.s.label + "</text>";
    }).join("") +
      '<text class="lbl" x="' + pts[pts.length - 1].x + '" y="' + (H - 6) + '" text-anchor="end">' +
      pts[pts.length - 1].s.label + "</text>";

    var dots = pts.map(function (p, i) {
      if (i % 7 !== 0 && i !== pts.length - 1) return "";
      return '<circle class="pt" cx="' + p.x + '" cy="' + p.y + '" r="2.6"/>';
    }).join("");

    var peak = pts.reduce(function (a, b) { return b.s.xp > a.s.xp ? b : a; }, pts[0]);

    return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="近 30 天学习 XP 曲线">' +
      grid +
      '<line class="axis" x1="' + pad.l + '" y1="' + (pad.t + innerH) + '" x2="' + (W - pad.r) + '" y2="' + (pad.t + innerH) + '"/>' +
      '<path class="area" d="' + area + '"/>' +
      '<path class="line" d="' + d + '"/>' +
      dots +
      '<text class="peak-lbl" x="' + peak.x + '" y="' + Math.max(10, peak.y - 7) + '" text-anchor="middle">' + peak.s.xp + " XP</text>" +
      '<text class="lbl" x="' + pad.l + '" y="' + (pad.t + 9) + '" text-anchor="start">' + max + "</text>" +
      labels +
      "</svg>";
  }

  function heatBlock() {
    var h = LX.store.heatmap(26);
    var cells = h.cells.map(function (c) {
      return '<span class="heat-cell l' + c.level + (c.today ? " today" : "") + '" title="' + c.key + " · " + c.xp + ' XP"></span>';
    }).join("");
    var fmt = function (d) { return (d.getMonth() + 1) + " 月 " + d.getDate() + " 日"; };
    var active = h.cells.filter(function (c) { return c.xp > 0; }).length;
    var avg = Math.round(h.cells.reduce(function (a, c) { return a + c.xp; }, 0) / (h.cells.length || 1));
    var stats = LX.store.stats();

    return '<div class="between" style="margin-bottom:8px">' +
        '<span class="tiny dim">' + fmt(h.start) + " — " + fmt(h.end) + "</span>" +
        '<span class="tiny dim">共 ' + h.weeks + " 周</span></div>" +
      '<div class="heat">' + cells + "</div>" +
      '<div class="heat-legend"><span>少</span><span class="heat-cell l0"></span><span class="heat-cell l1"></span>' +
      '<span class="heat-cell l2"></span><span class="heat-cell l3"></span><span class="heat-cell l4"></span>' +
      "<span>多</span><span style=\"margin-left:auto\">颜色越深，当天 XP 越多</span></div>" +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px;padding-top:15px;border-top:1px solid var(--rule-soft)">' +
        '<div class="stat"><b class="stat-num" style="font-size:24px">' + active + '</b><span class="stat-label">活跃天数</span></div>' +
        '<div class="stat"><b class="stat-num" style="font-size:24px">' + stats.bestStreak + '</b><span class="stat-label">最长连续</span></div>' +
        '<div class="stat"><b class="stat-num" style="font-size:24px">' + avg + '</b><span class="stat-label">日均 XP</span></div>' +
      "</div>";
  }

  LX.views.progress = function () {
    var st = LX.store.state();
    var stats = LX.store.stats();
    var langId = st.profile.lang;
    var lang = LX.data.get(langId);
    var rank = LX.data.rankOf(stats.xp);
    var series = LX.store.xpSeries(30);
    var skills = LX.store.skillScores();
    var totalWeek = series.slice(-7).reduce(function (a, b) { return a + b.xp; }, 0);

    var closest = null;
    LX.data.achievements.forEach(function (a) {
      var p = LX.store.achievementProgress(a, stats);
      if (p.unlocked) return;
      if (!closest || p.pct > closest.pct) closest = { def: a, p: p };
    });

    var el = LX.el("div");
    var skillMap = [["vocab", "词汇"], ["grammar", "语法"], ["listen", "听力"], ["speak", "口语"]];

    el.innerHTML =
      '<div class="course-hero" style="margin-bottom:20px">' +
        "<div>" +
          '<p class="eyebrow">PROGRESS · ' + lang.zh + " " + st.profile.level + "</p>" +
          '<h1 class="display">' + rank.name + "<span style=\"font-size:.42em;font-family:var(--font-mono);letter-spacing:.14em;margin-left:12px;color:var(--ink-3)\">" + rank.en + "</span></h1>" +
          "<p>累计 " + stats.xp + " XP · " + (rank.next ? "距「" + rank.next.name + "」还差 " + rank.toNext + " XP" : "已达最高段位") + "。连续 " + stats.streak + " 天，最长 " + stats.bestStreak + " 天。</p>" +
        "</div>" +
        '<div style="display:flex;align-items:center;gap:14px">' +
          LX.ui.ring(rank.pct, { label: rank.pct + "%", cap: "段位进度", size: 96 }) +
        "</div>" +
      "</div>" +

      '<div class="progress-top">' +
        '<div class="stat"><b class="stat-num">' + stats.xp + '</b><span class="stat-label">累计 XP</span></div>' +
        '<div class="stat"><b class="stat-num">' + stats.lessons + '</b><span class="stat-label">完成课次</span></div>' +
        '<div class="stat"><b class="stat-num">' + stats.words + '</b><span class="stat-label">掌握词条</span></div>' +
        '<div class="stat"><b class="stat-num">' + stats.streak + '</b><span class="stat-label">连续天数</span></div>' +
      "</div>" +

      '<div class="rule-head"><span class="num">01</span><span class="txt">近 30 天 XP</span></div>' +
      '<div class="card pad-lg"><div class="between" style="margin-bottom:10px">' +
        '<span class="card-title" style="font-size:15px">每日学习量</span>' +
        '<span class="tiny dim">本周 ' + totalWeek + " XP · 日均 " + Math.round(totalWeek / 7) + " XP</span></div>" +
        '<div class="chart-wrap">' + lineChart(series) + "</div></div>" +

      '<div class="rule-head"><span class="num">02</span><span class="txt">学习热力图</span></div>' +
      '<div class="card pad-lg">' + heatBlock() + "</div>" +

      '<div class="split" style="margin-top:8px">' +
        "<div>" +
          '<div class="rule-head" style="margin-top:26px"><span class="num">03</span><span class="txt">能力与级别</span></div>' +
          '<div class="card pad-lg"><div class="skill-bars">' + skillMap.map(function (s) {
            return '<div class="skill-row"><span class="skill-name">' + s[1] + "</span>" + LX.ui.bar(skills[s[0]]) +
              '<span class="skill-val">' + skills[s[0]] + "%</span></div>";
          }).join("") + "</div>" +
            '<hr class="divider">' +
            '<div class="mastery">' + lang.levels.map(function (lv) {
              var p = LX.store.levelProgress(langId, lv.id);
              return '<div class="mastery-row"><span class="mastery-code">' + lv.id + "</span>" +
                "<span>" + LX.ui.bar(p.pct) + '<span class="tiny dim" style="display:block;margin-top:3px">' + LX.esc(lv.title) + " · " + p.done + "/" + p.total + " 课</span></span>" +
                '<span class="mastery-pct">' + p.pct + "%</span></div>";
            }).join("") + "</div></div>" +
        "</div>" +
        '<div class="col" style="gap:16px;margin-top:26px">' +
          '<div class="card"><div class="card-head"><span class="card-title">学习明细</span><span class="kicker">ALL TIME</span></div>' +
            '<div class="mastery">' +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">累计学习时长</span><span class="mono small">' + stats.minutes + " 分钟</span></div>" +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">语法答对</span><span class="mono small">' + stats.grammarOk + " 题</span></div>" +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">听力答对</span><span class="mono small">' + stats.listenOk + " 题</span></div>" +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">跟读句数</span><span class="mono small">' + stats.speak + " 句</span></div>" +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">满分课次</span><span class="mono small">' + stats.perfect + " 次</span></div>" +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">开始的语言</span><span class="mono small">' + stats.langs + " 门</span></div>" +
            "</div></div>" +
          '<div class="card"><div class="card-head"><span class="card-title">下一个里程碑</span></div>' +
            (closest
              ? '<div class="milestone"><span class="seal" style="width:38px;height:38px;font-size:15px;opacity:.6">' + closest.def.glyph + "</span>" +
                "<div style=\"flex:1\"><b>" + LX.esc(closest.def.name) + "</b><span>" + LX.esc(closest.def.desc) + " · " +
                closest.p.value + "/" + closest.p.goal + "</span>" + LX.ui.bar(closest.p.pct) + "</div></div>"
              : '<div class="milestone"><div><b>全部成就已解锁</b><span>可以尝试第二门语言了</span></div></div>') +
            '<a class="btn btn-ghost btn-block btn-sm" style="margin-top:12px" href="#/achievements">查看全部徽章</a></div>' +
        "</div>" +
      "</div>";

    return { el: el, title: "学习进度", eyebrow: "PROGRESS · 数据" };
  };
})();
