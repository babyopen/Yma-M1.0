/* 视图：沉浸式课程播放器（识词 / 成句 / 听懂 / 开口） */
(function () {
  "use strict";

  LX.views = LX.views || {};

  function blankTerm(sentence, term) {
    try {
      var re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      if (re.test(sentence)) return sentence.replace(re, "＿＿＿");
    } catch (e) {}
    return null;
  }

  function vocabQuestions(unit) {
    var words = unit.vocab;
    return words.map(function (w, i) {
      var others = words.filter(function (x) { return x.t !== w.t; });
      var distractTerms = LX.shuffle(others).slice(0, 3).map(function (x) { return x.t; });
      var distractMean = LX.shuffle(others).slice(0, 3).map(function (x) { return x.m; });
      var optsTerms = LX.shuffle([w.t].concat(distractTerms));
      var optsMean = LX.shuffle([w.m].concat(distractMean));

      if (i % 2 === 0) {
        var blanked = blankTerm(w.ex, w.t);
        if (!blanked) {
          return {
            q: "「" + w.t + "」最接近的意思是？", opts: optsMean,
            c: optsMean.indexOf(w.m), skill: "vocab",
            note: w.t + "（" + w.r + "）· " + w.m,
            aid: w.ex
          };
        }
        return {
          q: blanked, opts: optsTerms, c: optsTerms.indexOf(w.t), skill: "vocab",
          note: w.t + "（" + w.r + "）· " + w.m + " — " + w.zh,
          aid: "例句：" + w.zh
        };
      }
      return {
        q: "「" + w.t + "」最接近的意思是？", opts: optsMean,
        c: optsMean.indexOf(w.m), skill: "vocab",
        note: w.t + "（" + w.r + "）· " + w.m,
        aid: w.ex
      };
    });
  }

  function grammarQuestions(unit) {
    var out = [];
    unit.grammar.forEach(function (g) {
      g.quiz.forEach(function (q) {
        out.push({ q: q.q, opts: q.opts, c: q.c, note: q.note, skill: "grammar", aid: g.title });
      });
    });
    return out;
  }

  function listenQuestions(unit) {
    return unit.listening.qs.map(function (q) {
      return { q: q.q, opts: q.opts, c: q.c, note: q.note, skill: "listen", aid: "" };
    });
  }

  LX.views.study = function (ctx) {
    var p = ctx.params || [];
    var langId = p[0], levelId = p[1], unitId = p[2], kind = p[3];
    var lesson;
    try {
      lesson = LX.data.lesson(langId, levelId, unitId, kind);
    } catch (e) { lesson = null; }

    if (!lesson) {
      var bad = LX.el("div", { class: "empty" });
      bad.innerHTML = "<b>课程不存在</b>请从课程体系重新进入";
      return { el: bad, title: "课程", mode: "study" };
    }

    var unit = LX.data.unit(lesson.langId, lesson.levelId, lesson.unitId);
    var lang = LX.data.get(lesson.langId);
    var stageList = buildStages(unit, lesson.kind);
    var tk = 0;
    var flashIdx = 0;
    var qIdx = 0;
    var speakIdx = 0;
    var answered = false;

    var tally = {
      vocab: { ok: 0, total: 0 },
      grammar: { ok: 0, total: 0 },
      listen: { ok: 0, total: 0 },
      speakRatings: []
    };

    var result = null;
    var rec = null;
    var recTimer = null;

    /* ---------- DOM ---------- */
    var root = LX.el("div", { class: "study" });
    root.innerHTML =
      '<div class="study-bar">' +
        '<a class="study-exit" href="#/courses"><span>' + LX.ui.icon("back", 15) + "</span><span>退出</span></a>" +
        '<div style="min-width:0"><p class="kicker" style="margin-bottom:2px">' + lang.zh + " " + lesson.levelId + " · " + LX.esc(unit.title) + "</p>" +
          '<b style="font-size:13.5px">' + lesson.full + "</b></div>" +
        '<div class="study-dots" data-dots></div>' +
        '<span class="study-count" data-count></span>' +
      "</div>" +
      '<div class="study-body" data-body></div>';

    var body = root.querySelector("[data-body]");
    var dotsEl = root.querySelector("[data-dots]");
    var countEl = root.querySelector("[data-count]");

    function updateChrome() {
      dotsEl.innerHTML = stageList.map(function (s, i) {
        return '<i class="' + (i < tk ? "is-done" : i === tk ? "is-now" : "") + '"></i>';
      }).join("");
      countEl.textContent = Math.min(tk + 1, stageList.length) + " / " + stageList.length;
    }

    function buildStages(unit, kind) {
      var stages = [{ type: "intro" }];
      if (kind === "vocab") {
        stages.push({ type: "flash" });
        stages.push({ type: "choice", questions: vocabQuestions(unit), skill: "vocab" });
      } else if (kind === "grammar") {
        unit.grammar.forEach(function (g, i) { stages.push({ type: "rule", g: g, gi: i }); });
        stages.push({ type: "choice", questions: grammarQuestions(unit), skill: "grammar" });
      } else if (kind === "listen") {
        stages.push({ type: "listen" });
        stages.push({ type: "choice", questions: listenQuestions(unit), skill: "listen" });
      } else {
        stages.push({ type: "shadow" });
      }
      stages.push({ type: "recap" });
      return stages;
    }

    function say(text, opts) {
      var s = LX.store.settings();
      return LX.audio.say(text, lang.speech, Object.assign({ rate: s.rate || 0.9 }, opts || {}));
    }

    function next() {
      LX.audio.stop();
      if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
      if (recTimer) { clearTimeout(recTimer); recTimer = null; }
      tk += 1;
      qIdx = 0;
      answered = false;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function optionLetter(i) { return "ABCD"[i] || "?"; }

    /* ---------- 各阶段 ---------- */
    function renderIntro() {
      var counts = [];
      if (lesson.kind === "vocab") counts.push(unit.vocab.length + " 个词条", unit.vocab.length + " 道词义检验");
      if (lesson.kind === "grammar") counts.push(unit.grammar.length + " 个语法点", unit.grammar.length * 2 + " 道练习题");
      if (lesson.kind === "listen") counts.push(unit.listening.lines.length + " 句对话", unit.listening.qs.length + " 道理解题");
      if (lesson.kind === "speak") counts.push(unit.speaking.length + " 句跟读");

      var preview = "";
      if (lesson.kind === "vocab") {
        preview = '<div style="margin-top:22px">' +
          '<p class="kicker" style="margin-bottom:10px">本课词条 · 点击试听</p>' +
          '<div class="row wrap" style="gap:7px">' + unit.vocab.map(function (w) {
            return '<button class="chip" data-say="' + LX.esc(w.t) + '" style="gap:8px;padding:6px 10px">' +
              '<span style="font-family:var(--font-display);font-size:14px;letter-spacing:0">' + LX.esc(w.t) + "</span>" +
              '<span class="dim" style="font-size:9.5px">' + LX.esc(w.r) + "</span></button>";
          }).join("") + "</div></div>";
      } else if (lesson.kind === "grammar") {
        preview = '<div style="margin-top:22px">' +
          '<p class="kicker" style="margin-bottom:10px">本课语法点</p>' +
          '<div class="row wrap" style="gap:7px">' + unit.grammar.map(function (g) {
            return '<span class="chip" style="padding:6px 10px;font-size:11px">' + LX.esc(g.title) + "</span>";
          }).join("") + "</div></div>";
      } else {
        var line = lesson.kind === "listen" ? unit.listening.lines[0] : unit.speaking[0];
        var text = lesson.kind === "listen" ? line[1] : line.text;
        var zh = lesson.kind === "listen" ? line[2] : line.zh;
        preview = '<div class="card" style="margin-top:22px;background:var(--paper);display:flex;gap:14px;align-items:center">' +
          '<div style="flex:1;min-width:0">' +
            '<p class="kicker" style="margin-bottom:6px">' + (lesson.kind === "listen" ? "对话节选" : "跟读示例") + "</p>" +
            '<p style="font-family:var(--font-display);font-size:19px;line-height:1.35">' + LX.esc(text) + "</p>" +
            '<p class="tiny dim" style="margin-top:4px">' + LX.esc(zh) + "</p></div>" +
          '<button class="speak-btn" data-say="' + LX.esc(text) + '">' + LX.ui.icon("sound", 13) + "</button>" +
        "</div>";
      }

      body.innerHTML =
        '<div class="stage stage--tall">' +
          '<p class="stage-kicker">' + lesson.title + " · " + lesson.minutes + " MIN</p>" +
          "<h1>" + LX.esc(unit.title) + "</h1>" +
          '<p class="lead">' + LX.esc(unit.intro) + "</p>" +
          '<div class="row wrap" style="margin-top:18px;gap:8px">' +
            counts.map(function (c) { return '<span class="chip">' + c + "</span>"; }).join("") +
            '<span class="chip"><span class="dot"></span>' + LX.esc(unit.en) + "</span>" +
          "</div>" +
          '<div class="card" style="margin-top:24px;background:var(--paper)">' +
            '<p class="kicker" style="margin-bottom:8px">本课目标</p>' +
            '<p class="small muted">' + LX.esc(targetText()) + "</p>" +
          "</div>" +
          preview +
          '<div class="stage-foot">' +
            '<span class="tiny dim">' + (lesson.kind === "speak" ? "建议戴耳机，环境安静时识别更准" : "建议打开声音，注意听示范音") + "</span>" +
            '<button class="btn btn-ink btn-lg" data-start>开始 ' + LX.ui.icon("arrow", 14) + "</button>" +
          "</div>" +
        "</div>";

      body.querySelector("[data-start]").addEventListener("click", next);
      LX.$$("[data-say]", body).forEach(function (b) {
        b.addEventListener("click", function () { say(b.dataset.say); });
      });
    }

    function targetText() {
      if (lesson.kind === "vocab") return "看懂 " + unit.vocab.length + " 个词条的读音、释义与例句，并把记忆状态写进复习队列。";
      if (lesson.kind === "grammar") return "掌握 " + unit.grammar.map(function (g) { return "「" + g.title + "」"; }).join("") + "，能在句子里正确使用。";
      if (lesson.kind === "listen") return "脱离译文听懂这段对话，「" + unit.listening.title + "」，并抓住关键信息。";
      return "把 " + unit.speaking.length + " 个句子读顺，注意停顿与语调。";
    }

    function renderFlash() {
      var w = unit.vocab[flashIdx];
      if (!w) return next();
      var key = lesson.langId + ":" + lesson.levelId + ":" + lesson.unitId + ":" + flashIdx;

      body.innerHTML =
        '<div class="stage stage--tall">' +
          '<div class="between" style="margin-bottom:14px">' +
            '<p class="stage-kicker" style="margin:0">WORD CARD · ' + (flashIdx + 1) + " / " + unit.vocab.length + "</p>" +
            '<span class="tiny dim">' + LX.esc(unit.title) + "</span>" +
          "</div>" +
          '<div class="flash" data-flash>' +
            '<div class="flash-inner">' +
              '<div class="flash-face">' +
                '<div class="flash-term">' + LX.esc(w.t) +
                  '<button class="speak-btn" data-say aria-label="朗读">' + LX.ui.icon("sound", 13) + "</button></div>" +
                '<p class="flash-read">' + LX.esc(w.r) + "</p>" +
                '<div class="flash-hint"><span>点击卡片翻面</span><span>先自己读一遍</span></div>' +
              "</div>" +
              '<div class="flash-face flash-back">' +
                '<p class="kicker">' + LX.esc(w.t) + " · " + LX.esc(w.r) + "</p>" +
                '<div class="flash-mean">' + LX.esc(w.m) + "</div>" +
                '<div class="flash-ex"><b>' + LX.esc(w.ex) + "</b><span>" + LX.esc(w.zh) + "</span></div>" +
                '<div class="flash-hint"><span>' + LX.esc(unit.title) + "</span><span>记住了吗？</span></div>" +
              "</div>" +
            "</div>" +
          "</div>" +
          '<div class="flash-actions" data-actions>' +
            '<button class="btn btn-ink btn-block" data-flip>翻面看释义</button>' +
          "</div>" +
          '<p class="tiny dim center" style="margin-top:14px">「再见一次」会把词条放回 10 分钟后的复习队列。</p>' +
        "</div>";

      var flash = body.querySelector("[data-flash]");
      var actions = body.querySelector("[data-actions]");

      function flip() {
        flash.classList.add("is-flipped");
        actions.innerHTML =
          '<button class="btn btn-ghost" data-again>再见一次</button>' +
          '<button class="btn btn-ink" data-known>记住了</button>';
        actions.querySelector("[data-again]").addEventListener("click", function () {
          LX.store.markWord(key, false);
          advance(false);
        });
        actions.querySelector("[data-known]").addEventListener("click", function () {
          LX.store.markWord(key, true);
          advance(true);
        });
      }

      function advance() {
        flashIdx += 1;
        if (flashIdx >= unit.vocab.length) { LX.store.save(); next(); }
        else renderFlash();
      }

      flash.addEventListener("click", function (e) {
        if (e.target.closest("[data-say]")) return;
        if (!flash.classList.contains("is-flipped")) flip();
      });
      body.querySelector("[data-flip]").addEventListener("click", flip);
      body.querySelector("[data-say]").addEventListener("click", function (e) {
        e.stopPropagation();
        say(w.t);
      });
    }

    function renderRule(stage) {
      var g = stage.g;
      var exRows = g.exs.map(function (ex) {
        return '<div class="listen-line" style="grid-template-columns:minmax(0,1fr) 30px">' +
          "<div><div class=\"ll-text\">" + LX.esc(ex[0]) + '</div><div class="ll-zh">' + LX.esc(ex[1]) + "</div></div>" +
          '<button class="speak-btn" data-say="' + LX.esc(ex[0]) + '">' + LX.ui.icon("sound", 13) + "</button>" +
          "</div>";
      }).join("");

      body.innerHTML =
        '<div class="stage stage--tall">' +
          '<p class="stage-kicker">GRAMMAR ' + (stage.gi + 1) + " / " + unit.grammar.length + "</p>" +
          "<h1 style=\"font-size:clamp(24px,3.4vw,32px)\">" + LX.esc(g.title) + "</h1>" +
          '<p class="lead">' + LX.esc(g.rule) + "</p>" +
          '<div class="card" style="margin-top:20px;background:var(--accent-soft);border-color:transparent">' +
            '<p class="kicker" style="margin-bottom:6px;color:var(--accent)">句型</p>' +
            '<div style="font-family:var(--font-display);font-size:19px;letter-spacing:-.01em">' + LX.esc(g.pat) + "</div>" +
          "</div>" +
          '<div class="listen-lines" style="margin-top:16px">' + exRows + "</div>" +
          '<div class="stage-foot">' +
            '<span class="tiny dim">先读例句，再进入选择题</span>' +
            '<button class="btn btn-ink" data-next>' + (stage.gi + 1 < unit.grammar.length ? "下一个语法点" : "开始做题") +
              " " + LX.ui.icon("arrow", 14) + "</button>" +
          "</div>" +
        "</div>";

      body.querySelector("[data-next]").addEventListener("click", function () {
        if (stage.gi + 1 < unit.grammar.length) { tk += 1; render(); } else next();
      });
      LX.$$("[data-say]", body).forEach(function (b) {
        b.addEventListener("click", function () { say(b.dataset.say); });
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function renderChoice(stage) {
      var q = stage.questions[qIdx];
      if (!q) return next();
      answered = false;

      body.innerHTML =
        '<div class="stage">' +
          '<div class="between" style="margin-bottom:16px">' +
            '<p class="stage-kicker" style="margin:0">CHECK · ' + (qIdx + 1) + " / " + stage.questions.length + "</p>" +
            '<span class="tiny dim">' + (q.skill === "vocab" ? "词义检验" : q.skill === "grammar" ? "语法练习" : "听力理解") + "</span>" +
          "</div>" +
          '<div class="q-card">' +
            '<p class="q-prompt">' + LX.esc(q.q) + "</p>" +
            (q.aid ? '<p class="tiny dim" style="margin:-12px 0 16px">' + LX.esc(q.aid) + "</p>" : "") +
            '<div class="opts">' + q.opts.map(function (o, i) {
              return '<button class="opt" data-opt="' + i + '">' +
                '<span class="opt-key">' + optionLetter(i) + "</span>" +
                '<span class="opt-text">' + LX.esc(o) + "</span>" +
                '<span class="opt-mark">●</span></button>';
            }).join("") + "</div>" +
            '<div data-explain></div>' +
          "</div>" +
          '<div class="stage-foot">' +
            '<span class="tiny dim" data-progress></span>' +
            '<button class="btn btn-ink hidden" data-next>' + (qIdx + 1 < stage.questions.length ? "下一题" : "完成本组") +
              " " + LX.ui.icon("arrow", 14) + "</button>" +
          "</div>" +
        "</div>";

      var opts = LX.$$("[data-opt]", body);
      var explain = body.querySelector("[data-explain]");
      var nextBtn = body.querySelector("[data-next]");

      opts.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (answered) return;
          answered = true;
          var pick = Number(btn.dataset.opt);
          var ok = pick === q.c;
          tally[q.skill].total += 1;
          if (ok) tally[q.skill].ok += 1;

          opts.forEach(function (b, i) {
            if (i === q.c) b.classList.add("is-correct");
            else if (i === pick) b.classList.add("is-wrong");
            else b.classList.add("is-dim");
            var mk = b.querySelector(".opt-mark");
            if (mk) mk.textContent = i === q.c ? "✓" : i === pick ? "✕" : "";
          });
          explain.innerHTML = '<div class="explain"><b>' + (ok ? "正确。" : "正确答案：" + q.opts[q.c]) + "</b> " +
            LX.esc(q.note) + "</div>";
          nextBtn.classList.remove("hidden");
          nextBtn.focus({ preventScroll: true });
          LX.$("#sr-live").textContent = (ok ? "正确。" : "不对，正确答案是 " + q.opts[q.c] + "。") + q.note;
        });
      });

      nextBtn.addEventListener("click", function () {
        qIdx += 1;
        if (qIdx >= stage.questions.length) next();
        else renderChoice(stage);
      });
    }

    function renderListen() {
      var l = unit.listening;
      var showText = false, showZh = false;
      var playing = false;

      body.innerHTML =
        '<div class="stage stage--tall">' +
          '<p class="stage-kicker">LISTENING · 精听</p>' +
          "<h1>" + LX.esc(l.title) + "</h1>" +
          '<p class="lead">先盲听一到两遍，抓住人物与关键信息，再决定是否显示原文。</p>' +
          '<div class="listen-head" style="margin-top:22px">' +
            '<button class="btn btn-ink" data-play>' + LX.ui.icon("play", 13) + " 播放全部</button>" +
            '<button class="btn btn-ghost btn-sm" data-text>显示原文</button>' +
            '<button class="btn btn-ghost btn-sm" data-zh>显示译文</button>' +
            '<span class="chip" data-speed>0.9x</span>' +
          "</div>" +
          '<div class="listen-lines" data-lines>' + l.lines.map(function (line, i) {
          return '<div class="listen-line" data-idx="' + i + '">' +
            '<span class="ll-who">' + LX.esc(line[0]) + "</span>" +
            "<div><div class=\"ll-text blurred\" data-t>" + LX.esc(line[1]) + "</div>" +
            '<div class="ll-zh hidden" data-z>' + LX.esc(line[2]) + "</div></div>" +
            '<button class="speak-btn" data-line="' + i + '">' + LX.ui.icon("sound", 13) + "</button>" +
            "</div>";
        }).join("") + "</div>" +
          '<div class="stage-foot">' +
            '<span class="tiny dim">听不清可以逐句播放</span>' +
            '<button class="btn btn-ink" data-go>开始做题 ' + LX.ui.icon("arrow", 14) + "</button>" +
          "</div>" +
        "</div>";

      var playBtn = body.querySelector("[data-play]");
      var speedChip = body.querySelector("[data-speed]");
      var rate = 0.9;

      playBtn.addEventListener("click", function () {
        if (playing) {
          LX.audio.stop();
          playing = false;
          playBtn.innerHTML = LX.ui.icon("play", 13) + " 播放全部";
          return;
        }
        playing = true;
        playBtn.innerHTML = LX.ui.icon("stop", 13) + " 停止";
        var i = 0;
        function step() {
          if (i >= l.lines.length || !playing) {
            playing = false;
            playBtn.innerHTML = LX.ui.icon("play", 13) + " 播放全部";
            return;
          }
          var line = l.lines[i++];
          var node = body.querySelector('[data-idx="' + (i - 1) + '"]');
          LX.$$(".listen-line", body).forEach(function (n) { n.classList.remove("is-active"); });
          if (node) node.classList.add("is-active");
          LX.audio.say(line[1], lang.speech, {
            rate: rate,
            onend: function () { setTimeout(function () { if (playing) step(); }, 340); }
          });
        }
        step();
      });

      body.querySelector("[data-text]").addEventListener("click", function () {
        showText = !showText;
        this.textContent = showText ? "隐藏原文" : "显示原文";
        LX.$$("[data-t]", body).forEach(function (n) { n.classList.toggle("blurred", !showText); });
      });
      body.querySelector("[data-zh]").addEventListener("click", function () {
        showZh = !showZh;
        this.textContent = showZh ? "隐藏译文" : "显示译文";
        LX.$$("[data-z]", body).forEach(function (n) { n.classList.toggle("hidden", !showZh); });
      });
      speedChip.addEventListener("click", function () {
        rate = rate === 0.9 ? 0.65 : 0.9;
        speedChip.textContent = rate + "x";
      });
      LX.$$("[data-line]", body).forEach(function (b) {
        b.addEventListener("click", function () {
          var idx = Number(b.dataset.line);
          var node = body.querySelector('[data-idx="' + idx + '"]');
          LX.$$(".listen-line", body).forEach(function (n) { n.classList.remove("is-active"); });
          if (node) node.classList.add("is-active");
          LX.audio.say(l.lines[idx][1], lang.speech, { rate: rate });
        });
      });
      body.querySelector("[data-go]").addEventListener("click", function () {
        LX.audio.stop();
        next();
      });
    }

    function renderShadow() {
      var s = unit.speaking[speakIdx];
      if (!s) return next();
      var heard = "";
      var match = 0;
      var recSupported = LX.audio.recognitionSupported();

      body.innerHTML =
        '<div class="stage">' +
          '<div class="between" style="margin-bottom:14px">' +
            '<p class="stage-kicker" style="margin:0">SHADOWING · ' + (speakIdx + 1) + " / " + unit.speaking.length + "</p>" +
            '<span class="tiny dim">' + (recSupported ? "语音识别已就绪" : "将使用自评模式") + "</span>" +
          "</div>" +
          '<div class="speak-card">' +
            '<div class="speak-target">' + LX.esc(s.text) + "</div>" +
            (s.roman ? '<p class="speak-roman">' + LX.esc(s.roman) + "</p>" : "") +
            '<p class="speak-zh">' + LX.esc(s.zh) + "</p>" +
            (s.tip ? '<div class="speak-tip">提示：' + LX.esc(s.tip) + "</div>" : "") +
            '<div class="rec-row">' +
              '<button class="btn btn-ghost" data-demo>' + LX.ui.icon("sound", 14) + " 听示范</button>" +
              (recSupported
                ? '<button class="rec-btn" data-rec><span class="rec-dot"></span><span data-rec-label>开始跟读</span></button>'
                : '<button class="rec-btn" data-rec><span class="rec-dot"></span><span data-rec-label>开始录音</span></button>') +
              '<span class="rec-status" data-status>读完后点停止，系统会给出比对</span>' +
            "</div>" +
            '<div class="heard hidden" data-heard></div>' +
            '<div class="rec-row hidden" data-assess>' +
              '<span class="tiny dim" style="width:100%">这次读得怎么样？</span>' +
              '<button class="btn btn-ghost btn-sm" data-rate="60">再练一次</button>' +
              '<button class="btn btn-ghost btn-sm" data-rate="78">一般</button>' +
              '<button class="btn btn-ink btn-sm" data-rate="100">比较流利</button>' +
            "</div>" +
          "</div>" +
          '<div class="stage-foot">' +
            '<span class="tiny dim">跟读 2–3 遍效果最好，不必追求一次到位</span>' +
            '<button class="btn btn-ghost btn-sm" data-skip>跳过这句</button>' +
          "</div>" +
        "</div>";

      var recBtn = body.querySelector("[data-rec]");
      var recLabel = body.querySelector("[data-rec-label]");
      var status = body.querySelector("[data-status]");
      var heardBox = body.querySelector("[data-heard]");
      var assess = body.querySelector("[data-assess]");
      var isRec = false;
      var blobRec = null;

      function showAssess() {
        assess.classList.remove("hidden");
      }

      function finish(text) {
        isRec = false;
        recBtn.classList.remove("is-rec");
        recLabel.textContent = "再读一次";
        if (text) {
          heard = text;
          match = Math.round(LX.similarity(text, s.text) * 100);
          heardBox.classList.remove("hidden");
          heardBox.innerHTML = "识别到：<b>" + LX.esc(text) + "</b><br>" +
            '<span class="match-score">与目标句匹配度 ' + match + "%</span>";
          status.textContent = match >= 85 ? "很接近，注意最后的语调" : match >= 60 ? "还算清楚，个别音可以再稳一点" : "再放慢一点，按意群断开读";
          if (match >= 60) {
            var el2 = document.createElement("button");
            el2.className = "btn btn-ink btn-sm";
            el2.textContent = "用这个成绩继续";
            el2.addEventListener("click", function () {
              takeRating(Math.max(60, Math.min(100, match)), true);
            });
            assess.querySelectorAll("[data-rate]").forEach(function (b) { b.remove(); });
            assess.appendChild(el2);
          }
        } else {
          status.textContent = "没有听到清晰的声音，可以换自评";
          heardBox.innerHTML = '<span class="tiny">未获取到识别结果。可以检查麦克风权限，或直接自评。</span>';
          heardBox.classList.remove("hidden");
        }
        showAssess();
      }

      function takeRating(val, fromMatch) {
        LX.store.state(); // 确保状态已初始化
        tally.speakRatings.push(fromMatch ? val : val);
        speakIdx += 1;
        if (speakIdx >= unit.speaking.length) next();
        else renderShadow();
      }

      body.querySelector("[data-demo]").addEventListener("click", function () { say(s.text); });

      body.querySelector("[data-skip]").addEventListener("click", function () {
        speakIdx += 1;
        if (speakIdx >= unit.speaking.length) next();
        else renderShadow();
      });

      LX.$$("[data-rate]", body).forEach(function (b) {
        b.addEventListener("click", function () { takeRating(Number(b.dataset.rate), false); });
      });

      recBtn.addEventListener("click", function () {
        if (isRec) {
          if (rec) { try { rec.stop(); } catch (e) {} }
          if (recTimer) { clearTimeout(recTimer); recTimer = null; }
          if (blobRec) {
            blobRec.stop().then(function (blob) {
              if (blob && blob.size) {
                status.innerHTML = '已录音。 <button class="btn btn-ghost btn-sm" data-playback>回放</button>';
                var pb = status.querySelector("[data-playback]");
                if (pb) pb.addEventListener("click", function () { LX.audio.playBlob(blob); });
              }
            });
            blobRec = null;
          }
          isRec = false;
          recBtn.classList.remove("is-rec");
          recLabel.textContent = "再读一次";
          showAssess();
          if (!heard) status.textContent = "录音已结束，可以回放，也可以直接自评";
          return;
        }

        LX.audio.stop();
        isRec = true;
        recBtn.classList.add("is-rec");
        recLabel.textContent = "停止";
        status.textContent = "正在听…请自然读完这句";
        heardBox.classList.add("hidden");
        assess.classList.add("hidden");

        if (recSupported) {
          heard = "";
          rec = LX.audio.recognize(lang.speech, {
            onresult: function (txt) {
              heard = txt;
              heardBox.classList.remove("hidden");
              heardBox.innerHTML = "识别中：<b>" + LX.esc(txt) + "</b>";
            },
            onend: function (txt) {
              isRec = false;
              recBtn.classList.remove("is-rec");
              recLabel.textContent = "再读一次";
              if (txt) heard = txt;
              if (heard) finish(heard, 0);
              else finish("", 0);
            },
            onerror: function (code) {
              isRec = false;
              recBtn.classList.remove("is-rec");
              recLabel.textContent = "再读一次";
              status.textContent = code === "not-allowed"
                ? "麦克风未授权，请允许访问后重试，或直接自评"
                : "识别失败（" + code + "），可以直接自评";
              showAssess();
            }
          });
          recTimer = setTimeout(function () {
            if (isRec && rec) { try { rec.stop(); } catch (e) {} }
          }, 9000);
        } else if (LX.audio.canRecord()) {
          LX.audio.startRecording().then(function (r) {
            blobRec = r;
            recTimer = setTimeout(function () {
              if (isRec && blobRec) {
                blobRec.stop().then(function (blob) {
                  if (blob && blob.size) {
                    status.innerHTML = '已录音。 <button class="btn btn-ghost btn-sm" data-playback>回放</button>';
                    var pb = status.querySelector("[data-playback]");
                    if (pb) pb.addEventListener("click", function () { LX.audio.playBlob(blob); });
                  }
                  isRec = false;
                  recBtn.classList.remove("is-rec");
                  recLabel.textContent = "再读一次";
                  showAssess();
                });
                blobRec = null;
              }
            }, 6000);
          }).catch(function () {
            isRec = false;
            recBtn.classList.remove("is-rec");
            recLabel.textContent = "再读一次";
            status.textContent = "无法访问麦克风，可以直接自评";
            showAssess();
          });
        } else {
          isRec = false;
          recBtn.classList.remove("is-rec");
          recLabel.textContent = "再读一次";
          status.textContent = "当前浏览器不支持录音，直接自评即可";
          showAssess();
        }
      });
    }

    function renderRecap() {
      LX.audio.stop();
      var obj = { ok: 0, total: 0 };
      ["vocab", "grammar", "listen"].forEach(function (k) {
        obj.ok += tally[k].ok;
        obj.total += tally[k].total;
      });
      var speakAvg = tally.speakRatings.length
        ? Math.round(tally.speakRatings.reduce(function (a, b) { return a + b; }, 0) / tally.speakRatings.length)
        : null;
      var accuracy;
      if (obj.total && speakAvg !== null) accuracy = Math.round(obj.ok / obj.total * 70 + speakAvg * 0.3);
      else if (obj.total) accuracy = Math.round((obj.ok / obj.total) * 100);
      else accuracy = speakAvg || 0;

      if (!result) {
        var skillsPayload = {};
        if (tally.vocab.total) skillsPayload.vocab = { ok: tally.vocab.ok, total: tally.vocab.total };
        if (tally.grammar.total) skillsPayload.grammar = { ok: tally.grammar.ok, total: tally.grammar.total };
        if (tally.listen.total) skillsPayload.listen = { ok: tally.listen.ok, total: tally.listen.total };
        if (tally.speakRatings.length) skillsPayload.speak = tally.speakRatings.length;
        result = LX.store.completeLesson(lesson, {
          accuracy: accuracy,
          skills: skillsPayload
        }) || { xp: 0, accuracy: accuracy, badges: [] };
      }

      var nextL = null;
      var all = LX.data.lessonsOfLang(lesson.langId);
      for (var i = 0; i < all.length; i++) if (all[i].key === lesson.key) { nextL = all[i + 1] || null; break; }

      var badgeHtml = (result.badges || []).map(function (b) {
        return '<div class="row" style="gap:10px;padding:7px 0"><span class="seal seal--plain" style="width:32px;height:32px;font-size:14px;flex:none">' +
          b.glyph + "</span><span><b style=\"font-size:12.5px\">" + LX.esc(b.name) + "</b>" +
          '<span class="tiny dim" style="display:block">' + LX.esc(b.desc) + " · +" + b.bonus + " XP</span></span></div>";
      }).join("");

      body.innerHTML =
        '<div class="result stage stage--tall">' +
          '<div class="result-seal">' + (accuracy >= 90 ? "優" : accuracy >= 70 ? "良" : "習") + "</div>" +
          "<h1>" + (accuracy >= 90 ? "完成得很漂亮" : accuracy >= 70 ? "这节课完成了" : "完成了，再练一轮更稳") + "</h1>" +
          '<p class="result-sub">' + LX.esc(unit.title) + " · " + lesson.full + "</p>" +
          '<div class="result-grid">' +
            "<div class=\"result-cell\"><b>" + (obj.total ? Math.round(obj.ok / obj.total * 100) + "%" : (speakAvg !== null ? speakAvg + "%" : "—")) + "</b><span>正确率</span></div>" +
            "<div class=\"result-cell\"><b>+" + result.xp + "</b><span>获得 XP</span></div>" +
            "<div class=\"result-cell\"><b>" + (tally.speakRatings.length || obj.total) + "</b><span>" + (lesson.kind === "speak" ? "跟读句数" : "题目数") + "</span></div>" +
          "</div>" +
          (result.rankUp ? '<p class="small" style="margin-bottom:14px">段位提升：<b>' + result.rankUp.name + "</b> · " + result.rankUp.en + "</p>" : "") +
          (badgeHtml ? '<div class="card" style="text-align:left;margin-bottom:18px"><p class="kicker" style="margin-bottom:6px">新徽章</p>' + badgeHtml + "</div>" : "") +
          '<div class="result-actions">' +
            '<a class="btn btn-ghost" href="#/today">回到今日</a>' +
            (nextL ? '<a class="btn btn-ink" href="#/lesson/' + nextL.langId + "/" + nextL.levelId + "/" + nextL.unitId + "/" + nextL.id + '">下一课：' + nextL.title + " " + LX.ui.icon("arrow", 14) + "</a>" : "") +
          "</div>" +
          '<p class="tiny dim" style="margin-top:18px">' + (result.firstTime ? "本课已记录，明日会安排一次复习。" : "重复练习只计入 25% XP，但依然会更新记忆状态。") + "</p>" +
        "</div>";

      if (result.badges && result.badges.length) {
        LX.ui.toast("解锁 " + result.badges.length + " 枚徽章 · " +
          result.badges.map(function (b) { return b.name; }).join("、"), { icon: "✦", duration: 3600 });
      }
    }

    function render() {
      updateChrome();
      var stage = stageList[tk];
      if (!stage) return;
      if (stage.type === "intro") renderIntro();
      else if (stage.type === "flash") renderFlash();
      else if (stage.type === "rule") renderRule(stage);
      else if (stage.type === "choice") renderChoice(stage);
      else if (stage.type === "listen") renderListen();
      else if (stage.type === "shadow") renderShadow();
      else if (stage.type === "recap") renderRecap();
    }

    render();

    return {
      el: root,
      mode: "study",
      title: lesson.full,
      langId: lesson.langId,
      destroy: function () {
        LX.audio.stop();
        if (rec) { try { rec.stop(); } catch (e) {} }
        if (recTimer) clearTimeout(recTimer);
        LX.store.save();
      }
    };
  };
})();
