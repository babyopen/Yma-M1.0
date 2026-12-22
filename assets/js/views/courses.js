/* 视图：课程体系（分级阶梯） */
(function () {
  "use strict";

  LX.views = LX.views || {};

  LX.views.courses = function () {
    var st = LX.store.state();
    var langId = st.profile.lang;
    var lang = LX.data.get(langId);
    var next = LX.store.nextLesson(langId);
    var openLevel = next.levelId;
    var lp = LX.store.langProgress(langId);

    var el = LX.el("div", { class: "view-courses" });

    var ladder = lang.levels.map(function (lv) {
      var p = LX.store.levelProgress(langId, lv.id);
      var units = lv.units.map(function (u, ui) {
        var up = LX.store.unitProgress(u);
        var nextL = LX.store.nextLessonOfUnit(u);
        var rows = u.lessons.map(function (l) {
          var done = LX.store.isDone(l.key);
          var isNext = !done && nextL && nextL.key === l.key;
          return '<a class="lesson-row ' + (done ? "is-done " : "") + (isNext ? "is-next" : "") + '" href="#/lesson/' +
            langId + "/" + lv.id + "/" + u.id + "/" + l.id + '">' +
            '<span class="lesson-status">' + (done ? "✓" : isNext ? "▶" : "") + "</span>" +
            '<span class="lesson-name">' + l.title + " · " + l.full.split(" · ")[1] + "</span>" +
            '<span class="lesson-min">' + l.minutes + "′</span></a>";
        }).join("");

        return '<div class="unit-card">' +
          '<div class="unit-top"><span class="unit-no">U' + (ui + 1) + "</span>" +
            "<span style=\"min-width:0\"><b>" + LX.esc(u.title) + "</b><span>" + LX.esc(u.en) + " · " + u.vocab.length + " 词 · " + up.done + "/" + up.total + " 课</span></span></div>" +
          '<div class="lesson-list">' + rows + "</div>" +
          "</div>";
      }).join("");

      return '<div class="level-row ' + (lv.id === openLevel ? "is-open" : "") + '" data-level="' + lv.id + '">' +
        '<button class="level-head" data-toggle>' +
          '<span class="level-code">' + lv.id + "<small>" + lv.meta.split("·")[0].trim() + "</small></span>" +
          '<span class="level-meta"><b>' + LX.esc(lv.title) + "</b><span>" + LX.esc(lv.brief) + "</span></span>" +
          '<span class="level-prog"><span>' + p.done + " / " + p.total + " 课 · " + p.pct + "%</span>" + LX.ui.bar(p.pct) + "</span>" +
          '<span class="chev">' + LX.ui.icon("chev", 14) + "</span>" +
        "</button>" +
        '<div class="level-body"><div class="unit-grid">' + units + "</div></div>" +
        "</div>";
    }).join("");

    el.innerHTML =
      '<div class="course-hero">' +
        "<div>" +
          '<p class="eyebrow">' + lang.zh + " · " + lang.script + " · " + lang.levels.length + " 个级别</p>" +
          '<h1 class="display">' + LX.esc(lang.name) + "</h1>" +
          "<p>" + LX.esc(lang.tagline) + " 每个单元包含识词、成句、听懂、开口四节课，全部由同一段主题内容贯穿。</p>" +
          '<div class="row wrap" style="margin-top:16px;gap:8px">' +
            '<span class="chip"><span class="dot"></span>' + lp.done + " / " + lp.total + " 课已完成</span>" +
            '<span class="chip">' + lang.levels[0].meta.split("·")[0].trim() + " — " + lang.levels[lang.levels.length - 1].meta.split("·")[0].trim() + "</span>" +
            '<span class="chip">' + (st.profile.lang === langId ? "当前学习语言" : "切换后可开始") + "</span>" +
          "</div>" +
        "</div>" +
        '<div class="course-badge">' + lang.glyph + "</div>" +
      "</div>" +

      '<div class="rule-head"><span class="num">01</span><span class="txt">分级阶梯</span></div>' +
      '<div class="ladder" data-ladder>' + ladder + "</div>" +

      '<div class="rule-head"><span class="num">02</span><span class="txt">怎么学</span></div>' +
      '<div class="grid-3">' +
        '<div class="card"><span class="kicker">STEP 01</span><p class="card-title" style="margin:8px 0 6px">识词</p>' +
          '<p class="small muted">先看词卡，正面是词与读音，翻面看释义和例句。系统按你的记忆情况安排下一次复习时间。</p></div>' +
        '<div class="card"><span class="kicker">STEP 02</span><p class="card-title" style="margin:8px 0 6px">成句 · 听懂</p>' +
          '<p class="small muted">语法点配即时纠错的选择题；同一段对话用来做精听，先盲听再看译文。</p></div>' +
        '<div class="card"><span class="kicker">STEP 03</span><p class="card-title" style="margin:8px 0 6px">开口</p>' +
          '<p class="small muted">听示范音，跟读并录音。浏览器支持时会做语音识别比对，给出匹配度。</p></div>' +
      "</div>";

    LX.$$("[data-toggle]", el).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var row = btn.parentNode;
        row.classList.toggle("is-open");
      });
    });

    return { el: el, title: "课程体系", eyebrow: "CURRICULUM · " + lang.name.toUpperCase() };
  };
})();
