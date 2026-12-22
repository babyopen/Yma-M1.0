/* 视图：新手引导（语种 → 起点 → 节奏） */
(function () {
  "use strict";

  LX.views = LX.views || {};

  LX.views.onboarding = function () {
    var st = LX.store.state();
    var pick = {
      lang: (st && st.profile.lang) || "en",
      level: (st && st.profile.level) || null,
      goal: (st && st.profile.goalMinutes) || 20
    };
    var step = 0;
    var STEPS = ["语种", "起点", "节奏"];

    var wrap = LX.el("div", { class: "app-inner" });
    wrap.innerHTML =
      '<div style="max-width:1160px;margin:0 auto;padding:22px 24px 0">' +
        '<div class="between">' +
          '<div class="brand"><span class="brand-mark">語</span>' +
            '<span class="brand-name"><b>Lingua Atelier</b><span>设定学习路径</span></span></div>' +
          '<button class="btn btn-ghost btn-sm" data-skip>稍后再说</button>' +
        "</div>" +
      "</div>" +
      '<div class="wiz" data-body></div>';

    var body = wrap.querySelector("[data-body]");

    wrap.querySelector("[data-skip]").addEventListener("click", function () {
      LX.app.go("#/today");
    });

    function stepsHtml() {
      return '<div class="wiz-steps">' + STEPS.map(function (s, i) {
        var cls = i === step ? "is-active" : i < step ? "is-done" : "";
        return '<span class="wiz-step ' + cls + '"><i>' + (i < step ? "✓" : i + 1) + "</i><span>" + s + "</span></span>" +
          (i < STEPS.length - 1 ? '<span class="wiz-line"></span>' : "");
      }).join("") + "</div>";
    }

    function renderLang() {
      var cards = LX.data.languages.map(function (l) {
        return '<button class="choice ' + (pick.lang === l.id ? "is-selected" : "") + '" data-lang="' + l.id + '" data-l="' + l.id + '">' +
          '<span class="choice-check">✓</span>' +
          '<span class="choice-glyph">' + l.glyph + "</span>" +
          "<b>" + l.name + "</b>" +
          "<span>" + l.zh + " · " + l.script + "<br>" + l.tagline + "</span>" +
          "</button>";
      }).join("");

      body.innerHTML = stepsHtml() +
        '<h1 class="wiz-title">先决定，你要练哪门语言。</h1>' +
        '<p class="wiz-sub">可以随时在顶栏切换，不同语言的进度分别记录。之后还能再开第二门。</p>' +
        '<div class="choice-grid">' + cards + "</div>" +
        '<div class="stage-foot" style="margin-top:28px">' +
          '<span class="tiny dim">第 1 / 3 步</span>' +
          '<button class="btn btn-ink" data-next>下一步 ' + LX.ui.icon("arrow", 14) + "</button>" +
        "</div>";

      LX.$$("[data-lang]", body).forEach(function (b) {
        b.addEventListener("click", function () {
          pick.lang = b.dataset.lang;
          pick.level = null;
          renderLang();
        });
      });
      body.querySelector("[data-next]").addEventListener("click", function () { step = 1; renderLevel(); });
    }

    function renderLevel() {
      var lang = LX.data.get(pick.lang);
      if (!pick.level) pick.level = lang.levels[0].id;
      var opts = lang.levels.map(function (lv) {
        return '<button class="level-opt ' + (pick.level === lv.id ? "is-selected" : "") + '" data-level="' + lv.id + '">' +
          '<span class="code">' + lv.id + "</span>" +
          "<span><b>" + lv.title + "</b><span>" + lv.meta + " · " + lv.units.length + " 个主题单元</span></span>" +
          '<span class="dim">' + (pick.level === lv.id ? "✓" : "") + "</span>" +
          "</button>";
      }).join("");

      body.innerHTML = stepsHtml() +
        '<h1 class="wiz-title">你现在的' + lang.zh + '，大概在哪一级？</h1>' +
        '<p class="wiz-sub">选一个「稍微有点吃力」的起点最合适——太简单会浪费时间，太难容易放弃。</p>' +
        '<div class="level-opts">' + opts + "</div>" +
        '<div class="stage-foot" style="margin-top:28px">' +
          '<button class="btn btn-ghost" data-back>' + LX.ui.icon("back", 14) + " 上一步</button>" +
          '<button class="btn btn-ink" data-next>下一步 ' + LX.ui.icon("arrow", 14) + "</button>" +
        "</div>";

      LX.$$("[data-level]", body).forEach(function (b) {
        b.addEventListener("click", function () { pick.level = b.dataset.level; renderLevel(); });
      });
      body.querySelector("[data-back]").addEventListener("click", function () { step = 0; renderLang(); });
      body.querySelector("[data-next]").addEventListener("click", function () { step = 2; renderGoal(); });
    }

    function renderGoal() {
      var goals = [
        { m: 10, t: "轻松", d: "每天 10 分钟，通勤路上就能完成" },
        { m: 20, t: "稳定", d: "每天 20 分钟，一课 + 一轮复习" },
        { m: 30, t: "冲刺", d: "每天 30 分钟，两课 + 专项练习" }
      ];
      var lang = LX.data.get(pick.lang);
      body.innerHTML = stepsHtml() +
        '<h1 class="wiz-title">每天留多少时间给它？</h1>' +
        '<p class="wiz-sub">目标会换算成每日 XP，并决定「今日路径」的长度。随时可在个人设置里调整。</p>' +
        '<div class="goal-opts">' + goals.map(function (g) {
          return '<button class="goal-opt ' + (pick.goal === g.m ? "is-selected" : "") + '" data-goal="' + g.m + '">' +
            "<b>" + g.m + "<span style=\"font-size:12px;font-family:var(--font-mono)\"> 分钟</span></b>" +
            "<span>" + g.t + " · " + g.d + "</span></button>";
        }).join("") + "</div>" +
        '<div class="card" style="margin-top:22px;display:flex;align-items:center;gap:14px">' +
          '<span class="lc-glyph">' + lang.glyph + "</span>" +
          "<div><b style=\"font-size:13.5px\">你的起点：" + lang.zh + " " + pick.level + " · " + LX.data.level(pick.lang, pick.level).title + "</b>" +
          '<p class="tiny dim" style="margin-top:3px">每日 XP 目标 ' + pick.goal * 8 + " · 预计 " + (pick.goal === 10 ? "约 3 个月" : pick.goal === 20 ? "约 6 周" : "约 4 周") + "完成本级</p></div>" +
        "</div>" +
        '<div class="stage-foot" style="margin-top:24px">' +
          '<button class="btn btn-ghost" data-back>' + LX.ui.icon("back", 14) + " 上一步</button>" +
          '<button class="btn btn-ink btn-lg" data-finish>开始我的学习路径 ' + LX.ui.icon("arrow", 14) + "</button>" +
        "</div>";

      LX.$$("[data-goal]", body).forEach(function (b) {
        b.addEventListener("click", function () { pick.goal = Number(b.dataset.goal); renderGoal(); });
      });
      body.querySelector("[data-back]").addEventListener("click", function () { step = 1; renderLevel(); });
      body.querySelector("[data-finish]").addEventListener("click", function () {
        LX.store.setLanguage(pick.lang);
        LX.store.setLevel(pick.level);
        LX.store.setGoal(pick.goal);
        LX.ui.toast("路径已生成，今天就开始第一节吧", { icon: "✦" });
        LX.app.go("#/today");
      });
    }

    renderLang();
    return { el: wrap, mode: "plain", title: "开学" };
  };
})();
