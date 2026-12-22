/* 视图：个人设置 */
(function () {
  "use strict";

  LX.views = LX.views || {};

  LX.views.profile = function () {
    var st = LX.store.state();
    var me = LX.store.user();
    var stats = LX.store.stats();
    var rank = LX.data.rankOf(stats.xp);
    var settings = LX.store.settings();
    var lang = LX.data.get(st.profile.lang);
    var el = LX.el("div");

    var joined = new Date(me.createdAt);
    var days = Math.max(1, Math.round((Date.now() - me.createdAt) / 86400000));

    el.innerHTML =
      '<div class="profile-head">' + LX.ui.avatar(me.name, st.profile.lang, 78) +
        "<div>" +
          "<h2>" + LX.esc(me.name) + "</h2>" +
          "<p>" + LX.esc(me.email) + " · 加入于 " + joined.getFullYear() + " 年 " + (joined.getMonth() + 1) + " 月 " + joined.getDate() + " 日</p>" +
          '<div class="row wrap" style="margin-top:10px;gap:8px">' +
            '<span class="chip"><span class="dot"></span>' + rank.name + " · " + stats.xp + " XP</span>" +
            '<span class="chip">' + lang.zh + " " + st.profile.level + "</span>" +
            '<span class="chip">连续 ' + stats.streak + " 天</span>" +
            '<span class="chip">第 ' + days + " 天在学</span>" +
          "</div>" +
        "</div>" +
      "</div>" +

      '<div class="split">' +
        "<div>" +
          '<div class="rule-head" style="margin-top:0"><span class="num">01</span><span class="txt">学习设置</span></div>' +
          '<div class="card pad-lg">' +
            '<div class="between" style="margin-bottom:12px"><div><b style="font-size:13px">学习语言</b>' +
              '<span class="tiny dim" style="display:block">切换后课程、题库与推荐路径都会随之改变</span></div></div>' +
            '<div class="seg" style="width:100%">' + LX.data.languages.map(function (l) {
              return '<button data-lang="' + l.id + '" class="' + (l.id === st.profile.lang ? "is-active" : "") +
                '" style="flex:1;padding:8px 6px;font-size:11px">' + l.glyph + " " + l.zh + "</button>";
            }).join("") + "</div>" +

            '<hr class="divider">' +
            '<div class="between" style="margin-bottom:10px"><div><b style="font-size:13px">当前级别</b>' +
              '<span class="tiny dim" style="display:block">决定练习中心与今日推荐的内容范围</span></div></div>' +
            '<div class="seg" style="width:100%">' + lang.levels.map(function (lv) {
              return '<button data-level="' + lv.id + '" class="' + (lv.id === st.profile.level ? "is-active" : "") +
                '" style="flex:1;padding:8px 4px;font-size:11px">' + lv.id + "</button>";
            }).join("") + "</div>" +

            '<hr class="divider">' +
            '<div class="between" style="margin-bottom:10px"><div><b style="font-size:13px">每日目标</b>' +
              '<span class="tiny dim" style="display:block">换算为 ' + st.profile.goalMinutes * 8 + " XP / 天</span></div></div>" +
            '<div class="seg" style="width:100%">' + [10, 20, 30].map(function (m) {
              return '<button data-goal="' + m + '" class="' + (m === st.profile.goalMinutes ? "is-active" : "") +
                '" style="flex:1;padding:8px 4px;font-size:11px">' + m + " 分钟</button>";
            }).join("") + "</div>" +
          "</div>" +

          '<div class="rule-head"><span class="num">02</span><span class="txt">偏好</span></div>' +
          '<div class="card pad-lg">' +
            '<div class="setting-row"><div><b>夜间纸张</b><span>切换到深色的「墨纸」主题</span></div>' +
              '<button class="switch ' + (settings.theme === "night" ? "is-on" : "") + '" data-theme-sw aria-label="切换主题"></button></div>' +
            '<div class="setting-row"><div><b>示范音</b><span>播放单词与例句的合成语音</span></div>' +
              '<button class="switch ' + (settings.sound ? "is-on" : "") + '" data-sound aria-label="切换声音"></button></div>' +
            '<div class="setting-row"><div><b>语速</b><span>影响示范音与听力的默认速度</span></div>' +
              '<div class="seg">' + [["0.7", "慢"], ["0.9", "标准"], ["1.1", "快"]].map(function (r) {
                return '<button data-rate="' + r[0] + '" class="' + (String(settings.rate) === r[0] ? "is-active" : "") +
                  '" style="padding:4px 9px">' + r[1] + "</button>";
              }).join("") + "</div></div>" +
          "</div>" +
        "</div>" +

        '<div class="col" style="gap:16px">' +
          '<div class="card"><div class="card-head"><span class="card-title">学习概况</span></div>' +
            '<div class="mastery">' +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">完成课次</span><span class="mono small">' + stats.lessons + "</span></div>" +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">掌握词条</span><span class="mono small">' + stats.words + "</span></div>" +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">待复习</span><span class="mono small">' + stats.due + "</span></div>" +
              '<div class="mastery-row" style="grid-template-columns:1fr auto"><span class="small muted">已解锁徽章</span><span class="mono small">' +
                Object.keys(st.achievements).length + "/" + LX.data.achievements.length + "</span></div>" +
            "</div></div>" +
          '<div class="card danger-zone"><div class="card-head"><span class="card-title">账户</span></div>' +
            '<p class="small muted" style="margin-bottom:14px">数据只保存在本机浏览器。换设备或清理浏览器数据后需要重新开始。</p>' +
            '<button class="btn btn-ghost btn-block" data-logout style="margin-bottom:8px">退出登录</button>' +
            '<button class="btn btn-ghost btn-block" data-reset style="color:var(--mark);border-color:rgba(200,64,31,.35)">清空全部本地数据</button>' +
          "</div>" +
        "</div>" +
      "</div>";

    function refresh() { LX.app.refresh(); }

    LX.$$("[data-lang]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        LX.store.setLanguage(b.dataset.lang);
        LX.app.setLanguageAttr(b.dataset.lang);
        LX.ui.toast("已切换到 " + LX.data.get(b.dataset.lang).zh);
        refresh();
      });
    });
    LX.$$("[data-level]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        LX.store.setLevel(b.dataset.level);
        refresh();
      });
    });
    LX.$$("[data-goal]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        LX.store.setGoal(Number(b.dataset.goal));
        LX.ui.toast("每日目标已更新为 " + b.dataset.goal + " 分钟");
        refresh();
      });
    });
    el.querySelector("[data-theme-sw]").addEventListener("click", function () {
      LX.ui.toggleTheme();
      refresh();
    });
    el.querySelector("[data-sound]").addEventListener("click", function () {
      var s = LX.store.settings();
      var next = !s.sound;
      LX.store.setSetting("sound", next);
      LX.audio.enabled = next;
      if (next) LX.audio.say("Sound on", "en-US");
      refresh();
    });
    LX.$$("[data-rate]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        LX.store.setSetting("rate", Number(b.dataset.rate));
        LX.audio.say("This is the new speed.", "en-US", { rate: Number(b.dataset.rate) });
        refresh();
      });
    });
    el.querySelector("[data-logout]").addEventListener("click", function () {
      LX.ui.confirm({ title: "退出登录？", text: "学习记录会保留在本机，下次登录同一邮箱可继续。", ok: "退出" }).then(function (yes) {
        if (!yes) return;
        LX.audio.stop();
        LX.store.logout();
        LX.app.go("#/welcome");
      });
    });
    el.querySelector("[data-reset]").addEventListener("click", function () {
      LX.ui.confirm({
        title: "清空全部本地数据？",
        text: "所有账户、学习记录、收藏与社区帖子都会被删除，且无法恢复。",
        ok: "清空"
      }).then(function (yes) {
        if (!yes) return;
        LX.audio.stop();
        LX.store.resetAll();
        LX.app.go("#/welcome");
      });
    });

    return { el: el, title: "我的", eyebrow: "PROFILE · 设置" };
  };
})();
