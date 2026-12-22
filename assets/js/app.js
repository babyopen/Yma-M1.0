/* 应用外壳与路由 */
(function () {
  "use strict";

  var NAV = [
    { id: "today", idx: "01", label: "今日", en: "Today", hash: "#/today", icon: "today" },
    { id: "courses", idx: "02", label: "课程体系", en: "Courses", hash: "#/courses", icon: "book" },
    { id: "practice", idx: "03", label: "练习中心", en: "Practice", hash: "#/practice", icon: "practice" },
    { id: "progress", idx: "04", label: "学习进度", en: "Progress", hash: "#/progress", icon: "chart" },
    { id: "community", idx: "05", label: "社区", en: "Community", hash: "#/community", icon: "chat" },
    { id: "achievements", idx: "06", label: "成就", en: "Badges", hash: "#/achievements", icon: "trophy" }
  ];

  var VIEWS = {
    welcome: function () { return LX.views.auth(); },
    start: function () { return LX.views.onboarding(); },
    today: function () { return LX.views.dashboard(); },
    courses: function () { return LX.views.courses(); },
    lesson: function (ctx) { return LX.views.study(ctx); },
    practice: function (ctx) { return LX.views.practice(ctx); },
    progress: function () { return LX.views.progress(); },
    community: function () { return LX.views.community(); },
    achievements: function () { return LX.views.achievements(); },
    profile: function () { return LX.views.profile(); }
  };

  var current = null;
  var appEl = null;

  function parse() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    if (!parts.length) return { name: LX.store.isAuthed() ? "today" : "welcome", params: [] };
    return { name: parts[0], params: parts.slice(1) };
  }

  function setLanguageAttr(langId) {
    document.documentElement.setAttribute("data-lang", langId || "en");
  }

  function railHtml(active) {
    var st = LX.store.state();
    var todayXp = LX.store.todayXp();
    var goal = LX.store.dailyGoalXp();
    var pct = LX.pct(todayXp, goal);
    var me = LX.store.user();

    return '<aside class="rail">' +
      '<a class="brand" href="#/today"><span class="brand-mark">語</span>' +
        '<span class="brand-name"><b>Lingua Atelier</b><span>语工坊 · 学习台</span></span></a>' +
      '<nav class="nav" aria-label="主导航">' +
        '<p class="nav-group-label">STUDY</p>' +
        NAV.map(function (n) {
          return '<a class="nav-item ' + (active === n.id ? "is-active" : "") + '" href="' + n.hash + '">' +
            '<span class="nav-idx">' + n.idx + "</span>" +
            '<span class="nav-label">' + n.label + "</span>" +
            '<span class="nav-en">' + n.en + "</span></a>";
        }).join("") +
      "</nav>" +
      '<div class="rail-foot">' +
        '<div class="goal-mini">' +
          '<div class="goal-mini-top"><span>Today</span><b>' + todayXp + " / " + goal + " XP</b></div>" +
          LX.ui.bar(pct, "hi") +
          '<div class="row" style="gap:6px;font-family:var(--font-mono);font-size:9px;letter-spacing:.1em;color:var(--ink-3)">' +
            LX.ui.icon("fire", 12) + " 连续 " + (st ? st.streak.count : 0) + " 天</div>" +
        "</div>" +
        '<a class="rail-user" href="#/profile">' + LX.ui.avatar(me.name, st.profile.lang, 32) +
          '<span class="rail-user-meta"><b>' + LX.esc(me.name) + "</b>" +
          "<span>" + LX.data.get(st.profile.lang).zh + " " + st.profile.level + " · " +
            LX.data.rankOf(st.xp).name + "</span></span></a>" +
      "</div>" +
    "</aside>";
  }

  function topbarHtml(view, route) {
    var st = LX.store.state();
    var langId = st.profile.lang;
    var theme = LX.store.settings().theme;
    return '<header class="topbar">' +
      '<div class="topbar-left">' +
        '<p class="eyebrow">' + LX.esc(view.eyebrow || "STUDY ROOM") + "</p>" +
        '<h1 class="page-title">' + LX.esc(view.title || "") + "</h1>" +
      "</div>" +
      '<div class="topbar-actions">' +
        '<div class="lang-switch" role="group" aria-label="学习语言">' + LX.data.languages.map(function (l) {
          return '<button class="lang-pill ' + (l.id === langId ? "is-active" : "") + '" data-switch-lang="' + l.id + '" title="' + l.zh + '">' +
            "<i>" + l.glyph + "</i>" + l.id.toUpperCase() + "</button>";
        }).join("") + "</div>" +
        '<button class="icon-btn" data-switch-theme aria-label="切换夜间模式">' +
          LX.ui.icon(theme === "night" ? "sun" : "moon") + "</button>" +
        '<a class="icon-btn" href="#/profile" aria-label="个人设置">' + LX.ui.icon("user") + "</a>" +
      "</div>" +
    "</header>";
  }

  function mobileNavHtml(active) {
    var items = [
      { id: "today", label: "今日", hash: "#/today", icon: "today" },
      { id: "courses", label: "课程", hash: "#/courses", icon: "book" },
      { id: "practice", label: "练习", hash: "#/practice", icon: "practice" },
      { id: "progress", label: "进度", hash: "#/progress", icon: "chart" },
      { id: "profile", label: "我的", hash: "#/profile", icon: "user" }
    ];
    return '<nav class="mobile-nav" aria-label="移动导航">' + items.map(function (n) {
      return '<a class="mnav-item ' + (active === n.id ? "is-active" : "") + '" href="' + n.hash + '">' +
        LX.ui.icon(n.icon, 18) + "<span>" + n.label + "</span></a>";
    }).join("") + "</nav>";
  }

  function render() {
    var route = parse();
    var authed = LX.store.isAuthed();

    if (!authed && route.name !== "welcome") {
      location.replace("#/welcome");
      route = { name: "welcome", params: [] };
    }
    if (authed && route.name === "welcome") {
      location.replace("#/today");
      route = { name: "today", params: [] };
    }
    if (!VIEWS[route.name]) {
      location.replace(authed ? "#/today" : "#/welcome");
      return;
    }

    if (current && current.destroy) {
      try { current.destroy(); } catch (e) {}
    }
    LX.audio.stop();
    current = null;

    appEl = document.getElementById("app");
    appEl.className = "app";
    appEl.innerHTML = "";

    var ctx = { params: route.params, route: route };
    var view = VIEWS[route.name](ctx) || {};
    current = view;

    if (view.mode === "auth" || view.mode === "plain") {
      appEl.appendChild(view.el);
      window.scrollTo(0, 0);
      return;
    }

    if (!authed) { appEl.innerHTML = ""; return; }

    var st = LX.store.state();
    var settings = LX.store.settings();
    LX.ui.applyTheme(settings.theme);
    LX.audio.enabled = settings.sound !== false;
    setLanguageAttr(view.langId || st.profile.lang);
    if (view.mode === "study") appEl.classList.add("mode-study");

    appEl.innerHTML = railHtml(route.name) +
      '<div class="main">' + topbarHtml(view, route) +
        '<div class="viewport" data-viewport></div>' +
      "</div>" +
      mobileNavHtml(route.name);

    var vp = appEl.querySelector("[data-viewport]");
    vp.appendChild(view.el);

    if (view.mode !== "study") window.scrollTo(0, 0);

    /* 顶栏交互 */
    LX.$$("[data-switch-lang]", appEl).forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.switchLang === st.profile.lang) return;
        LX.store.setLanguage(b.dataset.switchLang);
        setLanguageAttr(b.dataset.switchLang);
        LX.audio.stop();
        var name = LX.data.get(b.dataset.switchLang).zh;
        LX.ui.toast("已切换到 " + name + " · " + LX.store.state().profile.level);
        render();
      });
    });
    var themeBtn = appEl.querySelector("[data-switch-theme]");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var t = LX.ui.toggleTheme();
        themeBtn.innerHTML = LX.ui.icon(t === "night" ? "sun" : "moon");
      });
    }
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function refresh() { render(); }

  function boot() {
    LX.store.boot();
    if (LX.store.isAuthed()) {
      var st = LX.store.state();
      var s = LX.store.settings();
      LX.ui.applyTheme(s.theme);
      LX.audio.enabled = s.sound !== false;
      setLanguageAttr(st.profile.lang);
    } else {
      LX.ui.applyTheme("paper");
      setLanguageAttr("en");
    }

    if (!location.hash) location.replace(LX.store.isAuthed() ? "#/today" : "#/welcome");

    window.addEventListener("hashchange", render);
    render();
  }

  LX.app = { go: go, refresh: refresh, render: render, setLanguageAttr: setLanguageAttr, boot: boot };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
