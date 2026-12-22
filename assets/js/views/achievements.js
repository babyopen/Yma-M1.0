/* 视图：成就 */
(function () {
  "use strict";

  LX.views = LX.views || {};

  LX.views.achievements = function () {
    var st = LX.store.state();
    var stats = LX.store.stats();
    var rank = LX.data.rankOf(stats.xp);
    var unlocked = LX.data.achievements.filter(function (a) { return st.achievements[a.id]; });
    var el = LX.el("div");

    var nextRank = rank.next;

    el.innerHTML =
      '<div class="card card--ink ach-summary reveal">' +
        "<div>" +
          '<p class="hero-kicker"><span class="dot"></span>ACHIEVEMENTS</p>' +
          '<div class="display">已解锁 ' + unlocked.length + " / " + LX.data.achievements.length + " 枚徽章</div>" +
          '<p class="small" style="margin-top:8px;color:rgba(244,239,228,.65)">每完成一个里程碑都会额外奖励 XP。徽章由学习行为自动判定，不需要手动领取。</p>' +
        "</div>" +
        '<div style="text-align:right">' +
          '<div class="stat"><b class="stat-num" style="color:var(--hi)">' + stats.xp + '</b><span class="stat-label" style="color:rgba(244,239,228,.55)">当前 XP · ' + rank.name + "</span></div>" +
        "</div>" +
      "</div>" +

      '<div class="card" style="margin-bottom:22px">' +
        '<div class="between" style="margin-bottom:10px"><span class="small"><b>' + rank.name + "</b>　" + rank.en + "</span>" +
        '<span class="tiny dim">' + (nextRank ? "下一段位 " + nextRank.name + " · 还需 " + rank.toNext + " XP" : "已达最高段位") + "</span></div>" +
        LX.ui.bar(rank.pct, "hi") +
        '<div class="row" style="margin-top:10px;gap:4px">' + LX.data.ranks.map(function (r) {
          return '<span class="chip ' + (stats.xp >= r.min ? "" : "") + '" style="font-size:9px;' +
            (stats.xp >= r.min ? "border-color:var(--ink)" : "opacity:.45") + '">' + r.name + "</span>";
        }).join("") + "</div>" +
      "</div>" +

      '<div class="ach-grid">' + LX.data.achievements.map(function (a, i) {
        var p = LX.store.achievementProgress(a, stats);
        var on = !!st.achievements[a.id];
        return '<div class="badge-card ' + (on ? "is-unlocked" : "is-locked") + ' reveal" style="--i:' + i + '">' +
          (on ? '<span class="stamp">UNLOCKED</span>' : "") +
          '<span class="seal">' + a.glyph + "</span>" +
          "<b>" + LX.esc(a.name) + "</b>" +
          "<p>" + LX.esc(a.desc) + "</p>" +
          '<div class="badge-prog">' + LX.ui.bar(p.pct, on ? "ok" : "") +
          '<span>' + p.shown + "/" + p.goal + "</span></div>" +
          '<span class="tiny dim">奖励 +' + a.bonus + " XP</span>" +
          "</div>";
      }).join("") + "</div>";

    return { el: el, title: "成就", eyebrow: "ACHIEVEMENTS · 激励" };
  };
})();
