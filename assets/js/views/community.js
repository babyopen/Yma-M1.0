/* 视图：社区交流 */
(function () {
  "use strict";

  LX.views = LX.views || {};

  function rich(text) {
    return LX.esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<span class="hl">$1</span>')
      .replace(/\n/g, "<br>");
  }

  LX.views.community = function () {
    var st = LX.store.state();
    var me = LX.store.user();
    var lang = LX.data.get(st.profile.lang);
    var channel = "all";
    var stats = LX.store.stats();

    var el = LX.el("div");

    function langLabel(id) {
      return id === "en" ? "英语角" : id === "ja" ? "日本語広場" : id === "ko" ? "한국어방" : "方法";
    }

    function postHtml(p) {
      var liked = LX.store.liked(p.id);
      var comments = (p.comments || []).map(function (c) {
        return '<div class="comment">' + LX.ui.avatar(c.author, p.lang, 22) +
          "<div><b>" + LX.esc(c.author) + ' <span class="tiny dim">' + LX.timeAgo(c.ts) + "</span></b>" +
          "<p>" + rich(c.text) + "</p></div></div>";
      }).join("");

      return '<article class="post" data-post="' + p.id + '">' +
        '<div class="post-head">' + LX.ui.avatar(p.author, p.lang, 34) +
          '<div class="post-who"><b>' + LX.esc(p.author) +
            (p.authorId === me.id ? '<span class="pill">我</span>' : "") +
          "</b><span>" + LX.timeAgo(p.ts) + " · " + langLabel(p.lang) + "</span></div></div>" +
        '<div class="post-body">' + rich(p.text) + "</div>" +
        '<div class="post-foot">' +
          '<button class="post-act ' + (liked ? "is-on" : "") + '" data-like="' + p.id + '">' +
            LX.ui.icon("heart", 13) + "<span data-like-n>" + (p.likes || 0) + "</span></button>" +
          '<button class="post-act" data-toggle-comments>' + LX.ui.icon("comment", 13) +
            "<span>" + (p.comments ? p.comments.length : 0) + " 条评论</span></button>" +
          '<span class="post-act" style="margin-left:auto;cursor:default">' + p.lang.toUpperCase() + "</span>" +
        "</div>" +
        '<div class="comments" data-comments>' + comments +
          '<div class="comment-input"><input placeholder="写下你的想法…" data-comment-input maxlength="180">' +
            '<button class="btn btn-ink btn-sm" data-send="' + p.id + '">发送</button></div>' +
        "</div></article>";
    }

    function feedHtml() {
      var list = LX.store.posts(channel);
      if (!list.length) return LX.ui.empty("这个频道还没有帖子", "写下第一条，其他学习者会看到。");
      return list.map(postHtml).join("");
    }

    el.innerHTML =
      '<div class="course-hero" style="margin-bottom:18px">' +
        "<div>" +
          '<p class="eyebrow">COMMUNITY · 学习者广场</p>' +
          '<h1 class="display">把卡住的地方说出来。</h1>' +
          '<p>分享方法、提问、找搭子。<span class="hl">用两个星号包住文字</span>，就会变成这样的高亮。</p>' +
        "</div>" +
        '<div class="row" style="gap:22px">' +
          '<div class="stat"><b class="stat-num">' + LX.store.postsCount() + '</b><span class="stat-label">条讨论</span></div>' +
          '<div class="stat"><b class="stat-num">' + stats.streak + '</b><span class="stat-label">你的连续天数</span></div>' +
        "</div>" +
      "</div>" +

      '<div class="split">' +
        "<div>" +
          '<div class="composer">' +
            '<div class="composer-top">' + LX.ui.avatar(me.name, st.profile.lang, 32) +
              '<textarea data-composer maxlength="420" placeholder="今天学到的一个点、一个卡住的地方，或者一条想分享的方法…"></textarea>' +
            "</div>" +
            '<div class="composer-foot">' +
              '<div class="seg" data-channels>' +
                ["en", "ja", "ko", "method"].map(function (c) {
                  return '<button type="button" data-ch="' + c + '" class="' + (c === st.profile.lang ? "is-active" : "") + '">' +
                    langLabel(c) + "</button>";
                }).join("") +
              "</div>" +
              '<button class="btn btn-ink btn-sm" data-publish disabled>发布</button>' +
            "</div>" +
          "</div>" +
          '<div class="feed" data-feed>' + feedHtml() + "</div>" +
        "</div>" +
        '<div class="col" style="gap:16px">' +
          '<div class="card"><div class="card-head"><span class="card-title">频道</span></div>' +
            '<div class="channel-list">' +
              '<button class="channel is-active" data-filter="all"><span class="hash">#</span>全部动态</button>' +
              ["en", "ja", "ko", "method"].map(function (c) {
                return '<button class="channel" data-filter="' + c + '"><span class="hash">#</span>' + langLabel(c) + "</button>";
              }).join("") +
            "</div></div>" +
          '<div class="card"><div class="card-head"><span class="card-title">累计 XP 榜</span><span class="kicker">TOP 6</span></div>' +
            '<div class="board">' + (function () {
              var rows = LX.data.leaderboard.filter(function (r) { return r.name !== me.name; });
              rows.push({ name: me.name, lang: st.profile.lang, xp: stats.xp, me: true });
              rows.sort(function (a, b) { return b.xp - a.xp; });
              return rows.slice(0, 6).map(function (r, i) {
                return '<div class="board-row ' + (r.me ? "is-me" : "") + '">' +
                  '<span class="board-rank">' + (i + 1) + "</span>" +
                  LX.ui.avatar(r.name, r.lang, 24) +
                  "<span>" + LX.esc(r.name) + (r.me ? ' <span class="tiny dim">我</span>' : "") + "</span>" +
                  '<span class="board-xp">' + r.xp + "</span></div>";
              }).join("");
            })() + "</div></div>" +
          '<div class="card" style="background:var(--paper)"><p class="kicker" style="margin-bottom:8px">社区约定</p>' +
            '<p class="small muted">中文讨论为主，欢迎夹带目标语言的例句。提问时写清「哪里不懂」，比只发一句「求教」更容易得到回答。</p></div>' +
        "</div>" +
      "</div>";

    var feedEl = el.querySelector("[data-feed]");
    var composer = el.querySelector("[data-composer]");
    var publishBtn = el.querySelector("[data-publish]");
    var selectedCh = st.profile.lang;

    composer.addEventListener("input", function () {
      publishBtn.disabled = !composer.value.trim();
    });

    LX.$$("[data-ch]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        selectedCh = b.dataset.ch;
        LX.$$("[data-ch]", el).forEach(function (x) { x.classList.toggle("is-active", x === b); });
      });
    });

    publishBtn.addEventListener("click", function () {
      var text = composer.value.trim();
      if (!text) return;
      var res = LX.store.addPost({ text: text, channel: selectedCh });
      composer.value = "";
      publishBtn.disabled = true;
      channel = "all";
      LX.$$("[data-filter]", el).forEach(function (x) { x.classList.toggle("is-active", x.dataset.filter === "all"); });
      feedEl.innerHTML = feedHtml();
      LX.ui.toast("已发布到 " + langLabel(selectedCh), { icon: "✦" });
      if (res && res.badges && res.badges.length) {
        LX.ui.toast("解锁 " + res.badges.length + " 枚徽章 · " +
          res.badges.map(function (b) { return b.name; }).join("、"), { icon: "✦", duration: 3600 });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    LX.$$("[data-filter]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        channel = b.dataset.filter;
        LX.$$("[data-filter]", el).forEach(function (x) { x.classList.toggle("is-active", x === b); });
        feedEl.innerHTML = feedHtml();
      });
    });

    feedEl.addEventListener("click", function (e) {
      var like = e.target.closest("[data-like]");
      if (like) {
        var pid = like.dataset.like;
        var p = LX.store.likePost(pid);
        like.classList.toggle("is-on", LX.store.liked(pid));
        var n = like.querySelector("[data-like-n]");
        if (n) n.textContent = p ? p.likes : "0";
        return;
      }
      var send = e.target.closest("[data-send]");
      if (send) {
        var post = send.closest(".post");
        var input = post.querySelector("[data-comment-input]");
        if (!input.value.trim()) return;
        LX.store.addComment(send.dataset.send, input.value);
        feedEl.innerHTML = feedHtml();
        return;
      }
      var toggle = e.target.closest("[data-toggle-comments]");
      if (toggle) {
        var cm = toggle.closest(".post").querySelector("[data-comments]");
        var inp = cm.querySelector("[data-comment-input]");
        if (inp) inp.focus();
      }
    });

    feedEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.matches("[data-comment-input]")) {
        e.preventDefault();
        var btn = e.target.closest(".post").querySelector("[data-send]");
        if (btn) btn.click();
      }
    });

    return { el: el, title: "社区", eyebrow: "COMMUNITY · 交流" };
  };
})();
