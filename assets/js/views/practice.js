/* 视图：练习中心 + 专项训练 */
(function () {
  "use strict";

  LX.views = LX.views || {};

  function wordFromKey(key) {
    var parts = key.split(":");
    var unit = LX.data.unit(parts[0], parts[1], parts[2]);
    return { word: unit.vocab[Number(parts[3])], unit: unit };
  }

  function blank(sentence, term) {
    try {
      var re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      if (re.test(sentence)) return sentence.replace(re, "＿＿＿");
    } catch (e) {}
    return null;
  }

  function buildVocabQuestions(units) {
    var all = [];
    units.forEach(function (u) { u.vocab.forEach(function (w) { all.push({ w: w, u: u }); }); });
    var pool = LX.shuffle(all).slice(0, 8);
    return pool.map(function (item, i) {
      var others = all.filter(function (x) { return x.w.t !== item.w.t; });
      var terms = LX.shuffle([item.w.t].concat(LX.shuffle(others).slice(0, 3).map(function (x) { return x.w.t; })));
      var means = LX.shuffle([item.w.m].concat(LX.shuffle(others).slice(0, 3).map(function (x) { return x.w.m; })));
      var blanked = i % 3 === 0 ? blank(item.w.ex, item.w.t) : null;
      if (blanked) {
        return {
          q: blanked, opts: terms, c: terms.indexOf(item.w.t), skill: "vocab",
          note: item.w.t + "（" + item.w.r + "）· " + item.w.m + " — " + item.w.zh,
          aid: "例句：" + item.w.zh
        };
      }
      return {
        q: "「" + item.w.t + "」最接近的意思是？", opts: means, c: means.indexOf(item.w.m), skill: "vocab",
        note: item.w.t + "（" + item.w.r + "）· " + item.w.m, aid: item.u.title
      };
    });
  }

  function buildGrammarQuestions(units) {
    var all = [];
    units.forEach(function (u) {
      u.grammar.forEach(function (g) {
        g.quiz.forEach(function (q) {
          all.push({ q: q.q, opts: q.opts, c: q.c, note: q.note, skill: "grammar", aid: g.title });
        });
      });
    });
    return LX.shuffle(all).slice(0, 8);
  }

  function buildListenQuestions(units) {
    var all = [];
    units.forEach(function (u) {
      u.listening.qs.forEach(function (q) {
        all.push({
          q: q.q, opts: q.opts, c: q.c, note: q.note, skill: "listen",
          aid: u.listening.title, dialogue: u.listening, unit: u
        });
      });
    });
    return LX.shuffle(all).slice(0, 6);
  }

  /* ---------------- 练习中心 ---------------- */
  function hub() {
    var st = LX.store.state();
    var langId = st.profile.lang;
    var lang = LX.data.get(langId);
    var level = LX.data.level(langId, st.profile.level);
    var units = level.units;
    var due = LX.store.dueWords(langId);
    var skills = LX.store.skillScores();

    var qCount = 0, listenCount = 0, speakCount = 0, wordCount = 0;
    units.forEach(function (u) {
      wordCount += u.vocab.length;
      u.grammar.forEach(function (g) { qCount += g.quiz.length; });
      listenCount += u.listening.qs.length;
      speakCount += u.speaking.length;
    });

    var el = LX.el("div");
    var modules = [
      { id: "vocab", glyph: "字", name: "单词记忆", desc: lang.zh + " " + level.id + " 共 " + wordCount + " 个词条，混合词义与例句填空", badge: wordCount + " 词题库", score: skills.vocab },
      { id: "grammar", glyph: "句", name: "语法练习", desc: "本级别 " + qCount + " 道语法题，答错即时讲解", badge: qCount + " 题", score: skills.grammar },
      { id: "listen", glyph: "听", name: "听力训练", desc: "对话原声可变速播放，答 " + listenCount + " 道理解题", badge: listenCount + " 题", score: skills.listen },
      { id: "speak", glyph: "口", name: "口语跟读", desc: "本级别 " + speakCount + " 句范句，听示范后跟读自评", badge: speakCount + " 句", score: skills.speak }
    ];

    var queueHtml = due.slice(0, 6).map(function (w) {
      return '<div class="queue-item"><span class="g">' + LX.esc(w.word.t.slice(0, 1)) + "</span>" +
        "<div><b>" + LX.esc(w.word.t) + "</b><span>" + LX.esc(w.word.m) + " · " + LX.esc(w.unit.title) + "</span></div>" +
        '<button class="speak-btn" data-say="' + LX.esc(w.word.t) + '">' + LX.ui.icon("sound", 13) + "</button></div>";
    }).join("") || '<div class="empty"><b>队列已清空</b>今天到期的词条都复习完了，可以去学新的一课。</div>';

    el.innerHTML =
      '<div class="course-hero">' +
        "<div>" +
          '<p class="eyebrow">PRACTICE · 专项训练</p>' +
          '<h1 class="display">练薄弱的那一块。</h1>' +
          "<p>当前 " + lang.zh + " " + level.id + " · " + LX.esc(level.title) + "。练习不计入课程进度，但会影响能力分布、连续天数与每日 XP。</p>" +
        "</div>" +
        '<div class="hero-stats">' +
          '<div style="text-align:right"><div class="stat"><b class="stat-num">' + due.length + '</b><span class="stat-label">待复习词条</span></div></div>' +
          LX.ui.ring(LX.pct(LX.store.todayXp(), LX.store.dailyGoalXp()), { label: LX.store.todayXp(), cap: "今日 XP", size: 92 }) +
        "</div>" +
      "</div>" +

      '<div class="card" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:16px;background:' +
        (due.length ? "var(--hi-soft)" : "var(--paper-2)") + ';border-color:' + (due.length ? "transparent" : "var(--rule)") + '">' +
        '<span style="width:42px;height:42px;flex:none;display:grid;place-items:center;border:1px solid var(--rule-strong);border-radius:50%;background:var(--paper-2);font-family:var(--font-display);font-size:17px">忆</span>' +
        '<div style="flex:1;min-width:200px"><b style="font-size:13.5px">' +
          (due.length ? "有 " + due.length + " 个词条到期" : "今天的复习队列已清空") + "</b>" +
          '<p class="tiny dim" style="margin-top:3px">' +
          (due.length ? "按间隔记忆调度，先清空队列再学新内容，长期记忆留存率更高。" : "可以去学新的一课，或做一轮专项练习。") + "</p></div>" +
        '<a class="btn btn-sm ' + (due.length ? "btn-ink" : "btn-ghost") + '" href="#/practice/review">' +
          (due.length ? "开始复习" : "随便练一轮") + " " + LX.ui.icon("arrow", 13) + "</a>" +
      "</div>" +

      '<div class="module-grid">' + modules.map(function (m, i) {
        return '<a class="module-card reveal" style="--i:' + i + '" href="#/practice/' + m.id + '">' +
          '<span class="module-glyph">' + m.glyph + "</span>" +
          "<b>" + m.name + "</b>" +
          "<p>" + m.desc + "</p>" +
          '<span class="module-foot"><span class="due-badge zero">' + m.badge + "</span>" +
          '<span class="tiny dim">' + (m.score !== undefined ? "正确率 " + m.score + "%" : "") + "</span></span>" +
          "</a>";
      }).join("") + "</div>" +

      '<div class="split" style="margin-top:26px">' +
        "<div>" +
          '<div class="rule-head"><span class="num">01</span><span class="txt">复习队列</span></div>' +
          '<div class="card pad-lg"><div class="queue">' + queueHtml + "</div>" +
            '<div class="stage-foot" style="margin-top:18px">' +
              '<span class="tiny dim">按到期时间排序，最早到期的排在最前</span>' +
              '<a class="btn btn-ink btn-sm" href="#/practice/review">开始复习 ' + LX.ui.icon("arrow", 13) + "</a>" +
            "</div></div>" +
        "</div>" +
        '<div class="col" style="gap:16px">' +
          '<div class="card"><div class="card-head"><span class="card-title">本级别题库</span><span class="kicker">' + level.id + "</span></div>" +
            '<div class="mastery">' + units.map(function (u) {
              var p = LX.store.unitProgress(u);
              return '<div class="mastery-row"><span class="mastery-code">U' + (u.index + 1) + "</span>" +
                "<span><b style=\"font-size:12px;font-weight:600\">" + LX.esc(u.title) + "</b>" +
                '<span class="tiny dim" style="display:block">' + u.vocab.length + " 词 · " + u.grammar.length + " 语法 · " + u.speaking.length + " 句跟读</span></span>" +
                '<span class="mastery-pct">' + p.done + "/" + p.total + "</span></div>";
            }).join("") + "</div></div>" +
          '<div class="card" style="background:var(--paper)"><p class="kicker" style="margin-bottom:8px">练习建议</p>' +
            '<p class="small muted">最弱的一项是 <b>' + ["词汇", "语法", "听力", "口语"][["vocab", "grammar", "listen", "speak"].indexOf(LX.store.weakestSkill())] +
            "</b>。建议先用 5 分钟做一轮针对练习，再回到课程里学新内容——先补短板，整体记忆更稳。</p></div>" +
        "</div>" +
      "</div>";

    LX.$$("[data-say]", el).forEach(function (b) {
      b.addEventListener("click", function () { LX.audio.say(b.dataset.say, lang.speech, { rate: 0.9 }); });
    });

    return { el: el, title: "练习", eyebrow: "PRACTICE · " + lang.name.toUpperCase() };
  }

  /* ---------------- 专项训练会话 ---------------- */
  function drill(mode) {
    var st = LX.store.state();
    var langId = st.profile.lang;
    var lang = LX.data.get(langId);
    var level = LX.data.level(langId, st.profile.level);
    var units = level.units;

    var items = [];
    var title = "";
    var kicker = "";
    var skill = "vocab";

    if (mode === "review") {
      var due = LX.store.dueWords();
      if (!due.length) {
        LX.store.learnedWords().slice(0, 8).forEach(function (k) {
          var w = wordFromKey(k);
          if (w.word) items.push({ type: "card", word: w.word, unit: w.unit, key: k });
        });
      } else {
        due.slice(0, 10).forEach(function (d) {
          items.push({ type: "card", word: d.word, unit: d.unit, key: d.key });
        });
      }
      title = "到期复习";
      kicker = "SPACED REVIEW";
      skill = "vocab";
    } else if (mode === "vocab") {
      items = buildVocabQuestions(units).map(function (q) { return { type: "choice", q: q }; });
      title = "单词记忆";
      kicker = "VOCABULARY";
      skill = "vocab";
    } else if (mode === "grammar") {
      items = buildGrammarQuestions(units).map(function (q) { return { type: "choice", q: q }; });
      title = "语法练习";
      kicker = "GRAMMAR";
      skill = "grammar";
    } else if (mode === "listen") {
      items = buildListenQuestions(units).map(function (q) { return { type: "choice", q: q }; });
      title = "听力训练";
      kicker = "LISTENING";
      skill = "listen";
    } else if (mode === "speak") {
      units.forEach(function (u) {
        u.speaking.forEach(function (s) { items.push({ type: "speak", s: s, unit: u }); });
      });
      items = LX.shuffle(items).slice(0, 6);
      title = "口语跟读";
      kicker = "SHADOWING";
      skill = "speak";
    }

    if (!items.length) {
      var emptyEl = LX.el("div", { class: "study" });
      emptyEl.innerHTML = '<div class="study-bar"><a class="study-exit" href="#/practice">' + LX.ui.icon("back", 15) +
        "</a><b>暂无可用内容</b></div>" +
        '<div class="study-body">' + LX.ui.empty("暂时没有可以练的内容", "先去完成一两节课，题库会自动累积。") +
        '<div class="stage-foot"><a class="btn btn-ink" href="#/courses">去课程体系</a></div></div>';
      return { el: emptyEl, mode: "study", title: title };
    }

    var idx = 0;
    var ok = 0;
    var total = 0;
    var speakRatings = [];
    var answered = false;
    var finished = false;
    var outcome = null;

    var root = LX.el("div", { class: "study" });
    root.innerHTML =
      '<div class="study-bar">' +
        '<a class="study-exit" href="#/practice"><span>' + LX.ui.icon("back", 15) + "</span><span>练习中心</span></a>" +
        '<div style="min-width:0"><p class="kicker" style="margin-bottom:2px">' + kicker + " · " + lang.zh + " " + level.id + "</p>" +
          "<b style=\"font-size:13.5px\">" + title + "</b></div>" +
        '<div class="study-dots" data-dots></div>' +
        '<span class="study-count" data-count></span>' +
      "</div>" +
      '<div class="study-body" data-body></div>';

    var body = root.querySelector("[data-body]");
    var dots = root.querySelector("[data-dots]");
    var count = root.querySelector("[data-count]");

    function chrome() {
      dots.innerHTML = items.map(function (it, i) {
        return '<i class="' + (i < idx ? "is-done" : i === idx ? "is-now" : "") + '"></i>';
      }).join("");
      count.textContent = Math.min(idx + 1, items.length) + " / " + items.length;
    }

    function advance() {
      LX.audio.stop();
      idx += 1;
      answered = false;
      if (idx >= items.length) renderSummary();
      else render();
    }

    function renderCard() {
      var it = items[idx];
      var w = it.word;
      body.innerHTML =
        '<div class="stage">' +
          '<div class="between" style="margin-bottom:14px">' +
            '<p class="stage-kicker" style="margin:0">REVIEW · ' + (idx + 1) + " / " + items.length + "</p>" +
            '<span class="tiny dim">' + LX.esc(it.unit.title) + "</span></div>" +
          '<div class="flash" data-flash><div class="flash-inner">' +
            '<div class="flash-face"><div class="flash-term">' + LX.esc(w.t) +
              '<button class="speak-btn" data-say>' + LX.ui.icon("sound", 13) + "</button></div>" +
              '<p class="flash-read">' + LX.esc(w.r) + "</p>" +
              '<div class="flash-hint"><span>还记得意思吗？</span><span>点击翻面</span></div></div>' +
            '<div class="flash-face flash-back"><p class="kicker">' + LX.esc(w.t) + " · " + LX.esc(w.r) + "</p>" +
              '<div class="flash-mean">' + LX.esc(w.m) + "</div>" +
              '<div class="flash-ex"><b>' + LX.esc(w.ex) + "</b><span>" + LX.esc(w.zh) + "</span></div>" +
              '<div class="flash-hint"><span>' + LX.esc(it.unit.title) + "</span><span>自评</span></div></div>" +
          "</div></div>" +
          '<div class="flash-actions" data-actions><button class="btn btn-ink btn-block" data-flip>翻面</button></div>' +
        "</div>";

      var flash = body.querySelector("[data-flash]");
      var actions = body.querySelector("[data-actions]");

      function flip() {
        flash.classList.add("is-flipped");
        actions.innerHTML =
          '<button class="btn btn-ghost" data-again>忘了</button>' +
          '<button class="btn btn-ink" data-known>记得</button>';
        actions.querySelector("[data-again]").addEventListener("click", function () {
          LX.store.markWord(it.key, false); total++; advance();
        });
        actions.querySelector("[data-known]").addEventListener("click", function () {
          LX.store.markWord(it.key, true); total++; ok++; advance();
        });
      }
      body.querySelector("[data-flip]").addEventListener("click", flip);
      flash.addEventListener("click", function (e) {
        if (e.target.closest("[data-say]")) return;
        if (!flash.classList.contains("is-flipped")) flip();
      });
      body.querySelector("[data-say]").addEventListener("click", function (e) {
        e.stopPropagation(); LX.audio.say(w.t, lang.speech, { rate: 0.9 });
      });
    }

    function renderChoice() {
      var it = items[idx];
      var q = it.q;
      answered = false;

      body.innerHTML =
        '<div class="stage">' +
          '<div class="between" style="margin-bottom:14px">' +
            '<p class="stage-kicker" style="margin:0">DRILL · ' + (idx + 1) + " / " + items.length + "</p>" +
            '<span class="tiny dim">' + LX.esc(q.aid || "") + "</span></div>" +
          (q.dialogue ? '<div class="listen-head"><button class="btn btn-ghost btn-sm" data-dialogue>' +
            LX.ui.icon("sound", 13) + " 播放整段对话</button><span class=\"tiny dim\">" + LX.esc(q.dialogue.title) + "</span></div>" : "") +
          '<p class="q-prompt">' + LX.esc(q.q) + "</p>" +
          '<div class="opts">' + q.opts.map(function (o, i) {
            return '<button class="opt" data-opt="' + i + '"><span class="opt-key">' + "ABCD"[i] +
              '</span><span class="opt-text">' + LX.esc(o) + '</span><span class="opt-mark">●</span></button>';
          }).join("") + "</div>" +
          "<div data-explain></div>" +
          '<div class="stage-foot"><span class="tiny dim"></span>' +
            '<button class="btn btn-ink hidden" data-next>' + (idx + 1 < items.length ? "下一题" : "查看结果") + " " +
              LX.ui.icon("arrow", 14) + "</button></div>" +
        "</div>";

      var opts = LX.$$("[data-opt]", body);
      var explain = body.querySelector("[data-explain]");
      var nextBtn = body.querySelector("[data-next]");

      if (q.dialogue) {
        body.querySelector("[data-dialogue]").addEventListener("click", function () {
          var lines = q.dialogue.lines, i = 0;
          (function step() {
            if (i >= lines.length) return;
            LX.audio.say(lines[i][1], lang.speech, { rate: 0.9, onend: function () { i++; setTimeout(step, 300); } });
          })();
        });
      }

      opts.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (answered) return;
          answered = true;
          var pick = Number(btn.dataset.opt);
          var correct = pick === q.c;
          total += 1;
          if (correct) ok += 1;
          opts.forEach(function (b, i) {
            if (i === q.c) b.classList.add("is-correct");
            else if (i === pick) b.classList.add("is-wrong");
            else b.classList.add("is-dim");
            var mk = b.querySelector(".opt-mark");
            if (mk) mk.textContent = i === q.c ? "✓" : i === pick ? "✕" : "";
          });
          explain.innerHTML = '<div class="explain"><b>' + (correct ? "正确。" : "正确答案：" + q.opts[q.c]) + "</b> " +
            LX.esc(q.note) + "</div>";
          nextBtn.classList.remove("hidden");
        });
      });

      nextBtn.addEventListener("click", advance);
    }

    function renderSpeak() {
      var it = items[idx];
      var s = it.s;
      var rated = false;

      body.innerHTML =
        '<div class="stage">' +
          '<div class="between" style="margin-bottom:14px">' +
            '<p class="stage-kicker" style="margin:0">SHADOW · ' + (idx + 1) + " / " + items.length + "</p>" +
            '<span class="tiny dim">' + LX.esc(it.unit.title) + "</span></div>" +
          '<div class="speak-card"><div class="speak-target">' + LX.esc(s.text) + "</div>" +
            (s.roman ? '<p class="speak-roman">' + LX.esc(s.roman) + "</p>" : "") +
            '<p class="speak-zh">' + LX.esc(s.zh) + "</p>" +
            (s.tip ? '<div class="speak-tip">提示：' + LX.esc(s.tip) + "</div>" : "") +
            '<div class="rec-row"><button class="btn btn-ghost" data-demo>' + LX.ui.icon("sound", 14) + " 听示范</button>" +
              '<span class="rec-status">先听两遍，再自己读三遍</span></div>' +
            '<div class="rec-row" data-assess><span class="tiny dim" style="width:100%">自评这次跟读</span>' +
              '<button class="btn btn-ghost btn-sm" data-rate="60">再练</button>' +
              '<button class="btn btn-ghost btn-sm" data-rate="78">一般</button>' +
              '<button class="btn btn-ink btn-sm" data-rate="100">流利</button></div>' +
          "</div>" +
          '<p class="tiny dim center" style="margin-top:16px">需要录音与识别比对？课程里的「开口」环节提供完整评测。</p>' +
        "</div>";

      body.querySelector("[data-demo]").addEventListener("click", function () { LX.audio.say(s.text, lang.speech, { rate: 0.9 }); });
      LX.$$("[data-rate]", body).forEach(function (b) {
        b.addEventListener("click", function () {
          if (rated) return;
          rated = true;
          speakRatings.push(Number(b.dataset.rate));
          advance();
        });
      });
      setTimeout(function () { LX.audio.say(s.text, lang.speech, { rate: 0.9 }); }, 250);
    }

    function renderSummary() {
      if (finished) return;
      finished = true;
      var accuracy;
      if (total && speakRatings.length) {
        accuracy = Math.round((ok / total) * 70 + (speakRatings.reduce(function (a, b) { return a + b; }, 0) / speakRatings.length) * 0.3);
      } else if (total) accuracy = Math.round((ok / total) * 100);
      else accuracy = speakRatings.length ? Math.round(speakRatings.reduce(function (a, b) { return a + b; }, 0) / speakRatings.length) : 0;

      var xp = skill === "speak"
        ? 8 + speakRatings.length * 4
        : 10 + ok * 3;
      outcome = LX.store.awardPractice({
        xp: Math.min(50, xp),
        ok: ok, total: total,
        skill: skill,
        count: speakRatings.length,
        langId: langId,
        minutes: 4
      });

      chrome();
      body.innerHTML =
        '<div class="result stage">' +
          '<div class="result-seal">' + (accuracy >= 90 ? "優" : accuracy >= 70 ? "良" : "習") + "</div>" +
          "<h1>这一轮练完了</h1>" +
          '<p class="result-sub">' + title + " · " + lang.zh + " " + level.id + "</p>" +
          '<div class="result-grid">' +
            '<div class="result-cell"><b>' + (total ? Math.round(ok / total * 100) + "%" : (speakRatings.length ? accuracy + "%" : "—")) + "</b><span>正确率</span></div>" +
            '<div class="result-cell"><b>+' + outcome.xp + "</b><span>获得 XP</span></div>" +
            '<div class="result-cell"><b>' + (total || speakRatings.length) + "</b><span>" + (skill === "speak" ? "跟读句数" : "题目数") + "</span></div>" +
          "</div>" +
          ((outcome.badges && outcome.badges.length) ? '<p class="small" style="margin-bottom:16px">新徽章：<b>' +
            outcome.badges.map(function (b) { return b.name; }).join("、") + "</b></p>" : "") +
          '<div class="result-actions">' +
            '<a class="btn btn-ghost" href="#/practice">再练一组</a>' +
            '<a class="btn btn-ink" href="#/today">回到今日 ' + LX.ui.icon("arrow", 14) + "</a>" +
          "</div>" +
          '<p class="tiny dim" style="margin-top:16px">记忆状态与能力分布已更新。</p>' +
        "</div>";
      if (outcome.badges && outcome.badges.length) {
        LX.ui.toast("解锁 " + outcome.badges.length + " 枚徽章 · " +
          outcome.badges.map(function (b) { return b.name; }).join("、"), { icon: "✦", duration: 3600 });
      }
    }

    function render() {
      chrome();
      var it = items[idx];
      if (it.type === "card") renderCard();
      else if (it.type === "choice") renderChoice();
      else if (it.type === "speak") renderSpeak();
    }

    render();
    return {
      el: root, mode: "study", title: title,
      destroy: function () { LX.audio.stop(); LX.store.save(); }
    };
  }

  LX.views.practice = function (ctx) {
    var mode = (ctx.params || [])[0];
    if (!mode) return hub();
    return drill(mode);
  };
})();
