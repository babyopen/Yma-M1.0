/* 通用 UI：图标、提示、弹层、头像、环形进度 */
(function () {
  "use strict";

  var ICONS = {
    today: '<path d="M4 9.5 12 3l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5A1.5 1.5 0 0 0 20 18.5z"/>',
    practice: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    chat: '<path d="M20 15a2 2 0 0 1-2 2H8l-4 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M9 21h6M12 14v7"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.5 3.1-5.6 7-5.6s7 2.1 7 5.6"/>',
    play: '<path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none"/>',
    sound: '<path d="M4 9.5h3.5L12 6v12L7.5 14.5H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    back: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    fire: '<path d="M12 3c3 4 5 5.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2.5-5 .3 1.6 1 2.4 2 2.6C11 7.5 11.5 5.6 12 3z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    heart: '<path d="M12 20s-7.5-4.4-7.5-9.2A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7.5 2.8C19.5 15.6 12 20 12 20z"/>',
    comment: '<path d="M20 14a2 2 0 0 1-2 2H8l-4 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/>',
    mic: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="1.4" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5"/>',
    bolt: '<path d="M13 2 4.5 13.5H11l-1 8.5 9-12h-6.5z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chev: '<path d="M9 5l7 7-7 7"/>'
  };

  function icon(name, size) {
    var p = ICONS[name] || ICONS.spark;
    var s = size || 16;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
  }

  /* ---------- 提示 ---------- */
  var toastRoot = null;
  function toast(msg, opts) {
    opts = opts || {};
    toastRoot = toastRoot || document.getElementById("toast-root");
    if (!toastRoot) return;
    while (toastRoot.children.length >= 2) toastRoot.removeChild(toastRoot.firstChild);
    var t = LX.el("div", { class: "toast", role: "status" });
    t.innerHTML = (opts.icon ? '<span class="t-ico">' + opts.icon + "</span>" : "") + "<span>" + msg + "</span>";
    toastRoot.appendChild(t);
    setTimeout(function () {
      t.classList.add("is-out");
      setTimeout(function () { t.remove(); }, 260);
    }, opts.duration || 2800);
  }

  /* ---------- 弹层 ---------- */
  function modal(cfg) {
    var root = document.getElementById("modal-root");
    var wrap = LX.el("div", { class: "modal", role: "dialog", "aria-modal": "true" });
    var card = LX.el("div", { class: "modal-card" });
    card.innerHTML =
      (cfg.title ? "<h3>" + cfg.title + "</h3>" : "") +
      (cfg.text ? "<p>" + cfg.text + "</p>" : "") +
      '<div class="modal-actions"></div>';
    var actions = card.querySelector(".modal-actions");
    (cfg.actions || [{ label: "知道了", kind: "btn-ink" }]).forEach(function (a) {
      var b = LX.el("button", { class: "btn " + (a.kind || "btn-ghost") }, [a.label]);
      b.addEventListener("click", function () {
        close();
        if (a.onClick) a.onClick();
      });
      actions.appendChild(b);
    });
    wrap.appendChild(card);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    function close() {
      document.removeEventListener("keydown", onKey);
      wrap.remove();
    }
    root.appendChild(wrap);
    return close;
  }

  function confirm(cfg) {
    return new Promise(function (resolve) {
      modal({
        title: cfg.title,
        text: cfg.text,
        actions: [
          { label: cfg.cancel || "取消", kind: "btn-ghost", onClick: function () { resolve(false); } },
          { label: cfg.ok || "确定", kind: cfg.danger ? "btn-ink" : "btn-ink", onClick: function () { resolve(true); } }
        ]
      });
    });
  }

  /* ---------- 头像 ---------- */
  function initials(name) {
    var n = String(name || "?").trim();
    if (!n) return "?";
    if (/[\u4e00-\u9fa5\u3040-\u30ff\uac00-\ud7af]/.test(n)) return n.slice(0, 1);
    var parts = n.split(/\s+/);
    if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
    return n.slice(0, 2).toUpperCase();
  }

  function avatar(name, lang, size) {
    var sz = size || 32;
    return '<span class="avatar" data-lang="' + (lang || "en") + '" style="--sz:' + sz + 'px">' +
      LX.esc(initials(name)) + "</span>";
  }

  /* ---------- 环形进度 ---------- */
  function ring(pct, opts) {
    opts = opts || {};
    var r = 46;
    var c = 2 * Math.PI * r;
    var off = c * (1 - LX.clamp(pct, 0, 100) / 100);
    return '<div class="ring" style="width:' + (opts.size || 108) + "px;height:" + (opts.size || 108) + 'px">' +
      '<svg viewBox="0 0 108 108"><circle class="ring-bg" cx="54" cy="54" r="' + r + '"/>' +
      '<circle class="ring-fg" cx="54" cy="54" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' +
      '<div class="ring-mid"><b>' + (opts.label !== undefined ? opts.label : pct + "%") + "</b>" +
      (opts.cap ? "<span>" + opts.cap + "</span>" : "") + "</div></div>";
  }

  function bar(pct, cls) {
    return '<div class="bar"><div class="bar-fill ' + (cls || "") + '" style="width:' + LX.clamp(pct, 0, 100) + '%"></div></div>';
  }

  /* ---------- 主题 ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme === "night" ? "night" : "paper");
  }

  function toggleTheme() {
    var s = LX.store.settings();
    var next = s.theme === "night" ? "paper" : "night";
    LX.store.setSetting("theme", next);
    applyTheme(next);
    return next;
  }

  function empty(title, text) {
    return '<div class="empty"><b>' + title + "</b>" + (text || "") + "</div>";
  }

  LX.ui = {
    icon: icon,
    icons: ICONS,
    toast: toast,
    modal: modal,
    confirm: confirm,
    initials: initials,
    avatar: avatar,
    ring: ring,
    bar: bar,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    empty: empty
  };
})();
