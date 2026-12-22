/* 视图：欢迎 / 登录 / 注册 */
(function () {
  "use strict";

  function authShell(panel) {
    var wrap = LX.el("div", { class: "auth" });

    var art = LX.el("section", { class: "auth-art" });
    art.innerHTML =
      '<div class="auth-brand">' +
        '<span class="brand-mark">語</span>' +
        '<span class="brand-name"><b>Lingua Atelier</b><span>语工坊 · 多语种学习台</span></span>' +
      "</div>" +
      '<div class="auth-hero">' +
        '<p class="eyebrow">Multilingual Study Room · 2026</p>' +
        "<h1>把一门语言，<br><span style=\"white-space:nowrap\">练成你的<span class=\"hi\">第二本能</span>。</span></h1>" +
        "<p>英语、日语、韩语，十二个等级、二十四个主题单元。词卡记忆按遗忘曲线调度，语法即时纠错，听力逐句精听，跟读用语音识别比对——每一次练习都留下痕迹。</p>" +
        '<div class="auth-stats">' +
          "<div><b>3</b><span>语种</span></div>" +
          "<div><b>12</b><span>分级</span></div>" +
          "<div><b>24</b><span>主题单元</span></div>" +
          "<div><b>96</b><span>互动课次</span></div>" +
        "</div>" +
      "</div>" +
      '<div class="auth-art-foot">' +
        '<div class="glyph-strip">' +
          '<div class="glyph-card" data-l="en"><b>Aa</b><span>ENGLISH</span></div>' +
          '<div class="glyph-card" data-l="ja"><b>あ</b><span>日本語</span></div>' +
          '<div class="glyph-card" data-l="ko"><b>한</b><span>한국어</span></div>' +
        "</div>" +
        '<p class="tiny dim" style="text-align:right;line-height:1.7">词汇 · 语法 · 听力 · 跟读<br>纸本编辑部式学习台</p>' +
      "</div>";

    var panelWrap = LX.el("section", { class: "auth-panel" });
    panelWrap.appendChild(panel);
    wrap.appendChild(art);
    wrap.appendChild(panelWrap);
    return wrap;
  }

  function buildPanel(onDone) {
    var card = LX.el("div", { class: "auth-card" });
    var mode = "login";

    card.innerHTML =
      '<div class="between" style="margin-bottom:20px">' +
        '<div><h2 style="margin-bottom:2px">回到你的书桌</h2>' +
        '<p style="font-size:12.5px;color:var(--ink-3)">登录后继续上次的进度</p></div>' +
        '<button class="icon-btn" data-theme-toggle aria-label="切换夜间模式">' + LX.ui.icon("moon") + "</button>" +
      "</div>" +
      '<div class="tabs"><button class="tab is-active" data-tab="login">登录</button>' +
      '<button class="tab" data-tab="register">注册</button></div>' +
      '<form novalidate>' +
        '<div class="field" data-field="name" style="display:none">' +
          '<label class="label" for="au-name">昵称</label>' +
          '<input class="input" id="au-name" name="name" autocomplete="nickname" placeholder="例如：林見">' +
        "</div>" +
        '<div class="field"><label class="label" for="au-email">邮箱</label>' +
          '<input class="input" id="au-email" name="email" type="email" autocomplete="email" placeholder="you@example.com">' +
        "</div>" +
        '<div class="field"><label class="label" for="au-pass">密码</label>' +
          '<input class="input" id="au-pass" name="pass" type="password" autocomplete="current-password" placeholder="至少 6 位">' +
        "</div>" +
        '<div class="form-err hidden"></div>' +
        '<button class="btn btn-ink btn-block btn-lg" type="submit" style="margin-top:4px">进入学习台</button>' +
      "</form>" +
      '<div class="auth-divider">或</div>' +
      '<button class="btn btn-ghost btn-block" data-demo>先看看演示账户</button>' +
      '<p class="auth-note">演示数据保存在本机浏览器（localStorage），不会上传。<br>演示账户：demo@lingua.dev / demo1234</p>';

    var form = card.querySelector("form");
    var errBox = card.querySelector(".form-err");
    var nameField = card.querySelector('[data-field="name"]');
    var submit = form.querySelector('button[type="submit"]');
    var passInput = form.querySelector('[name="pass"]');

    card.querySelector("[data-theme-toggle]").addEventListener("click", function () {
      var t = LX.ui.toggleTheme();
      this.innerHTML = LX.ui.icon(t === "night" ? "sun" : "moon");
    });

    LX.$$(".tab", card).forEach(function (tab) {
      tab.addEventListener("click", function () {
        mode = tab.dataset.tab;
        LX.$$(".tab", card).forEach(function (t) { t.classList.toggle("is-active", t === tab); });
        nameField.style.display = mode === "register" ? "" : "none";
        passInput.setAttribute("autocomplete", mode === "register" ? "new-password" : "current-password");
        submit.textContent = mode === "register" ? "创建账户并开始" : "进入学习台";
        card.querySelector("h2").textContent = mode === "register" ? "开一张新书桌" : "回到你的书桌";
        card.querySelector("h2").nextElementSibling.textContent = mode === "register"
          ? "三步设定目标，生成你的学习路径"
          : "登录后继续上次的进度";
        errBox.classList.add("hidden");
      });
    });

    function showErr(msg) {
      errBox.textContent = msg;
      errBox.classList.remove("hidden");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errBox.classList.add("hidden");
      var data = {
        name: form.querySelector('[name="name"]').value,
        email: form.querySelector('[name="email"]').value,
        pass: form.querySelector('[name="pass"]').value
      };
      submit.disabled = true;
      submit.textContent = "处理中…";
      var p = mode === "register" ? LX.store.register(data) : LX.store.login(data.email, data.pass);
      p.then(function () {
        LX.ui.toast(mode === "register" ? "账户已创建，先设定你的学习目标" : "欢迎回来", { icon: "✦" });
        onDone(true);
      }).catch(function (err) {
        showErr(err.message || "操作失败，请重试");
        submit.disabled = false;
        submit.textContent = mode === "register" ? "创建账户并开始" : "进入学习台";
      });
    });

    card.querySelector("[data-demo]").addEventListener("click", function () {
      var btn = this;
      btn.disabled = true;
      btn.textContent = "正在载入演示数据…";
      LX.store.loginDemo().then(function () {
        LX.ui.toast("已进入演示账户 · 林見", { icon: "✦" });
        onDone(false);
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = "先看看演示账户";
      });
    });

    return card;
  }

  LX.views = LX.views || {};

  LX.views.auth = function (ctx) {
    var panel = buildPanel(function (isNew) {
      var st = LX.store.state();
      var fresh = isNew || !st || (!st.xp && !Object.keys(st.lessons).length);
      LX.app.go(fresh ? "#/start" : "#/today");
    });
    return { el: authShell(panel), mode: "auth", title: "登录" };
  };
})();
