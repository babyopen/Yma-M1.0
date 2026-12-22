/* 视图：今日（学习台首页） */
(function () {
  "use strict";

  LX.views = LX.views || {};

  function greeting() {
    var h = new Date().getHours();
    if (h < 5) return "夜深了";
    if (h < 11) return "早上好";
    if (h < 14) return "中午好";
    if (h < 18) return "下午好";
    return "晚上好";
  }

  function weekBars() {
    var series = LX.store.xpSeries(7);
    var max = Math.max(40, Math.max.apply(null, series.map(function (s) { return s.xp; })));
    var labels = ["一", "二", "三", "四", "五", "六", "日"];
    return '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:86px;margin-top:6px">' +
      series.map(function (s) {
        var h = Math.max(3, Math.round((s.xp / max) * 66));
        var d = LX.parseKey(s.key).getDay();
        var isToday = s.key === LX.todayKey();
        return '<div style="display:grid;gap:6px;justify-items:center;align-items:end">' +
          '<div title="' + s.xp + ' XP" style="width:100%;height:' + h + "px;border-radius:2px;background:" +
            (isToday ? "var(--accent)" : "var(--rule-strong)") + ";opacity:" + (isToday ? 1 : 0.45) + '"></div>' +
          '<span class="tiny dim" style="font-family:var(--font-mono)">' + labels[(d + 6) % 7] + "</span></div>";
      }).join("") + "</div>";
  }

  LX.views.dashboard = function () {
    var st = LX.store.state();
    var stats = LX.store.stats();
    var lang = LX.data.get(st.profile.lang);
    var level = LX.data.level(st.profile.lang, st.profile.level);
    var next = LX.store.nextLesson(st.profile.lang);
    var unit = LX.data.unit(next.langId, next.levelId, next.unitId);
    var up = LX.store.unitProgress(unit);
    var todayXp = LX.store.todayXp();
    var goalXp = LX.store.dailyGoalXp();
    var goalPct = LX.pct(todayXp, goalXp);
    var plan = LX.store.dailyPlan();
    var skills = LX.store.skillScores();
    var rank = LX.data.rankOf(stats.xp);
    var nextRec = LX.store.lessonRecord(next.key);

    var el = LX.el("div", { class: "view-dash" });

    var planHtml = plan.map(function (p, i) {
      return '<div class="path-item reveal" style="--i:' + i + '">' +
        '<span class="path-idx">' + (i + 1) + "</span>" +
        '<div class="path-main"><b>' + LX.esc(p.title) + "</b><span>" + LX.esc(p.reason) + "</span></div>" +
        '<a class="btn btn-sm ' + (i === 0 ? "btn-ink" : "btn-ghost") + '" href="' + p.route + '">' + p.cta + "</a>" +
        "</div>";
    }).join("") || '<div class="empty"><b>暂无安排</b>先从课程体系里挑一课吧</div>';

    var skillMap = [
      { k: "vocab", n: "词汇" },
      { k: "grammar", n: "语法" },
      { k: "listen", n: "听力" },
      { k: "speak", n: "口语" }
    ];
    var skillHtml = skillMap.map(function (s) {
      return '<div class="skill-row"><span class="skill-name">' + s.n + "</span>" +
        LX.ui.bar(skills[s.k], "") +
        '<span class="skill-val">' + skills[s.k] + "%</span></div>";
    }).join("");

    var achList = LX.data.achievements.slice(0, 7);
    var achHtml = achList.map(function (a) {
      var on = !!st.achievements[a.id];
      return '<span class="ach-mini ' + (on ? "" : "is-locked") + '" title="' + LX.esc(a.name + " · " + a.desc) + '">' + a.glyph + "</span>";
    }).join("");

    var feed = LX.store.posts("all").slice(0, 3);
    var feedHtml = feed.map(function (p) {
      return '<a class="digest-item" href="#/community">' +
        LX.ui.avatar(p.author, p.lang, 26) +
        '<span style="min-width:0"><b>' + LX.esc(p.author) + "</b>" +
        "<p>" + LX.esc(p.text.replace(/\*\*/g, "").replace(/\n/g, " ")) + "</p>" +
        '<span class="digest-time">' + LX.timeAgo(p.ts) + "</span></span></a>";
    }).join("");

    el.innerHTML =
      '<div class="dash-intro">' +
        '<div class="dash-hello">' +
          '<p class="eyebrow">' + LX.weekday() + " · " + LX.fmtDate() + " · " + rank.en + "</p>" +
          "<h2>" + greeting() + "，" + LX.esc(LX.store.user().name) + "。<br>" +
          (stats.due > 0
            ? "今天有 <span class=\"hi\">" + stats.due + " 个词条</span> 到期，先复习再学新的。"
            : "今天没有到期词条，正好可以推进新的一课。") + "</h2>" +
          "<p>当前路径：" + lang.zh + " " + level.id + " · " + LX.esc(level.title) + "，已完成 " +
            LX.store.langProgress(st.profile.lang).pct + "%。建议按下面的顺序完成今日练习。</p>" +
        "</div>" +
        '<div class="streak-chip"><span class="flame">' + LX.ui.icon("fire", 18) + "</span>" +
          "<b>" + stats.streak + "</b><span>天连续</span></div>" +
      "</div>" +

      '<section class="card card--ink hero reveal" data-glyph="' + lang.glyph + '">' +
        "<div>" +
          '<p class="hero-kicker"><span class="dot"></span>' + (stats.lessons === 0 ? "START" : "CONTINUE") + " · " + lang.name.toUpperCase() + " " + next.levelId + "</p>" +
          "<h2>" + LX.esc(unit.title) + " · " + LX.esc(next.full.split(" · ")[1] || next.title) + "</h2>" +
          '<p class="hero-sub">' + LX.esc(unit.intro) + "</p>" +
          '<div class="hero-meta">' +
            '<span class="chip">' + LX.ui.icon("book", 12) + " " + LX.esc(unit.en) + "</span>" +
            '<span class="chip">' + LX.ui.icon("clock", 12) + " " + next.minutes + " 分钟</span>" +
            '<span class="chip">' + up.done + " / " + up.total + " 课 · 本单元</span>" +
          "</div>" +
          '<div class="row" style="margin-top:22px;gap:10px;flex-wrap:wrap">' +
            '<a class="btn btn-hi" href="#/lesson/' + next.langId + "/" + next.levelId + "/" + next.unitId + "/" + next.id + '">' +
              (nextRec ? "再练一次" : "开始本课") + " " + LX.ui.icon("arrow", 14) + "</a>" +
            '<a class="btn btn-ghost" style="border-color:rgba(244,239,228,.3);color:rgba(244,239,228,.86)" href="#/courses">查看课程体系</a>' +
          "</div>" +
        "</div>" +
        '<div class="hero-side">' +
          LX.ui.ring(goalPct, { label: todayXp, cap: "今日 XP" }) +
          '<p class="cap">目标 ' + goalXp + " XP · " + (goalPct >= 100 ? "已达成" : "还差 " + (goalXp - todayXp)) + "</p>" +
        "</div>" +
      "</section>" +

      '<div class="grid-4" style="margin-top:14px">' +
        '<div class="card reveal" style="--i:1"><div class="stat"><b class="stat-num">' + stats.xp + '</b><span class="stat-label">累计 XP</span></div>' +
          '<p class="tiny dim" style="margin-top:6px">' + rank.name + " · 距下一段位 " + (rank.next ? rank.toNext + " XP" : "已满级") + "</p></div>" +
        '<div class="card reveal" style="--i:2"><div class="stat"><b class="stat-num">' + stats.lessons + '</b><span class="stat-label">完成课次</span></div>' +
          '<p class="tiny dim" style="margin-top:6px">累计 ' + stats.minutes + " 分钟</p></div>" +
        '<div class="card reveal" style="--i:3"><div class="stat"><b class="stat-num">' + stats.words + '</b><span class="stat-label">掌握词条</span></div>' +
          '<p class="tiny dim" style="margin-top:6px">已进入长期记忆</p></div>' +
        '<div class="card reveal" style="--i:4"><div class="stat"><b class="stat-num">' + stats.streak + '</b><span class="stat-label">连续天数</span></div>' +
          '<p class="tiny dim" style="margin-top:6px">最长 ' + stats.bestStreak + " 天</p></div>" +
      "</div>" +

      '<div class="split" style="margin-top:24px">' +
        "<div>" +
          '<div class="rule-head"><span class="num">01</span><span class="txt">今日路径</span></div>' +
          '<div class="card pad-lg"><div class="between" style="margin-bottom:6px">' +
            '<span class="kicker">Personalized Plan</span>' +
            '<span class="tiny dim">按遗忘曲线与薄弱项排序</span></div>' +
            '<div class="path-list">' + planHtml + "</div></div>" +

          '<div class="rule-head"><span class="num">02</span><span class="txt">本周节奏</span></div>' +
          '<div class="card"><div class="between" style="margin-bottom:2px">' +
            "<span class=\"card-title\" style=\"font-size:15px\">近 7 天 XP</span>" +
            '<span class="tiny dim">目标 ' + goalXp * 7 + " XP / 周</span></div>" +
            weekBars() + "</div>" +
        "</div>" +

        '<div class="col" style="gap:16px">' +
          '<div class="card"><div class="card-head"><span class="card-title">能力分布</span>' +
            '<a class="kicker" href="#/progress" style="color:var(--ink-3)">详情 →</a></div>' +
            '<div class="skill-bars">' + skillHtml + "</div>" +
            '<p class="tiny dim" style="margin-top:14px">口语按已完成跟读句数折算，其余为练习正确率。</p></div>' +

          '<div class="card"><div class="card-head"><span class="card-title">成就</span>' +
            '<a class="kicker" href="#/achievements" style="color:var(--ink-3)">全部 →</a></div>' +
            '<div class="ach-strip">' + achHtml + "</div>" +
            '<p class="tiny dim" style="margin-top:12px">已解锁 ' + Object.keys(st.achievements).length + " / " + LX.data.achievements.length + " 枚徽章</p></div>" +

          '<div class="card"><div class="card-head"><span class="card-title">社区速览</span>' +
            '<a class="kicker" href="#/community" style="color:var(--ink-3)">进入 →</a></div>' +
            '<div class="digest">' + feedHtml + "</div></div>" +
        "</div>" +
      "</div>";

    return { el: el, title: "今日", eyebrow: "TODAY · 学习台" };
  };
})();
