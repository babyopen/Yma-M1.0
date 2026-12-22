/* 数据层：本地持久化、账户、学习进度、SRS 记忆调度、成就与社区 */
(function () {
  "use strict";

  var KEY = "lingua.atelier.v1";
  var db = null;
  var currentUserId = null;
  var listeners = [];

  /* ---------------- 基础 ---------------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) db = JSON.parse(raw);
    } catch (e) { db = null; }
    if (!db || !db.users) {
      db = { version: 1, users: [], session: null, posts: null, states: {} };
    }
    if (!db.posts) {
      db.posts = LX.data.seedPosts.map(function (p) {
        var copy = JSON.parse(JSON.stringify(p));
        copy.channel = copy.channel || p.lang;
        return copy;
      });
    }
    if (!db.states) db.states = {};
    currentUserId = db.session || null;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    listeners.forEach(function (fn) { try { fn(); } catch (e) {} });
  }

  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) {} }); }

  /* ---------------- 账户 ---------------- */
  function simpleHash(str) {
    var h = 5381, i = str.length;
    while (i) h = (h * 33) ^ str.charCodeAt(--i);
    return (h >>> 0).toString(16);
  }

  function hashPass(pass, salt) {
    var text = salt + "::" + pass;
    if (window.crypto && crypto.subtle && crypto.subtle.digest && typeof window.TextEncoder !== "undefined") {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return ("00" + b.toString(16)).slice(-2);
        }).join("");
      }).catch(function () { return simpleHash(text); });
    }
    return Promise.resolve(simpleHash(text));
  }

  function makeSalt() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function blankState(lang) {
    return {
      profile: {
        lang: lang || "en",
        level: (LX.data.get(lang || "en").levels[0] || {}).id || "A1",
        goalMinutes: 20,
        joinedAt: Date.now()
      },
      xp: 0,
      streak: { count: 0, last: null, best: 0 },
      activity: {},
      srs: {},
      lessons: {},
      skills: {
        vocab: { ok: 0, total: 0 },
        grammar: { ok: 0, total: 0 },
        listen: { ok: 0, total: 0 },
        speak: { done: 0, target: 24 }
      },
      achievements: {},
      langsStarted: [lang || "en"],
      night: false
    };
  }

  function user() {
    if (!currentUserId) return null;
    for (var i = 0; i < db.users.length; i++) if (db.users[i].id === currentUserId) return db.users[i];
    return null;
  }

  function state() {
    var u = user();
    if (!u) return null;
    if (!db.states[u.id]) db.states[u.id] = blankState(u.lang || "en");
    return db.states[u.id];
  }

  function register(info) {
    var email = (info.email || "").trim().toLowerCase();
    var name = (info.name || "").trim();
    if (!name) return Promise.reject(new Error("请填写昵称"));
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return Promise.reject(new Error("邮箱格式不正确"));
    if ((info.pass || "").length < 6) return Promise.reject(new Error("密码至少 6 位"));
    var dup = db.users.some(function (u) { return u.email === email; });
    if (dup) return Promise.reject(new Error("该邮箱已注册，请直接登录"));

    var salt = makeSalt();
    return hashPass(info.pass, salt).then(function (ph) {
      var u = {
        id: LX.uid("u"), name: name, email: email,
        salt: salt, passHash: ph, createdAt: Date.now(), lang: info.lang || "en"
      };
      db.users.push(u);
      db.states[u.id] = blankState(info.lang || "en");
      currentUserId = u.id;
      db.session = u.id;
      save();
      return u;
    });
  }

  function login(email, pass) {
    email = (email || "").trim().toLowerCase();
    var u = null;
    for (var i = 0; i < db.users.length; i++) if (db.users[i].email === email) u = db.users[i];
    if (!u) return Promise.reject(new Error("未找到该邮箱，请先注册"));
    return hashPass(pass || "", u.salt).then(function (ph) {
      if (ph !== u.passHash) throw new Error("密码不正确");
      currentUserId = u.id;
      db.session = u.id;
      if (!db.states[u.id]) db.states[u.id] = blankState(u.lang || "en");
      save();
      return u;
    });
  }

  function loginDemo() {
    var email = "demo@lingua.dev";
    var u = db.users.filter(function (x) { return x.email === email; })[0];
    if (u) {
      currentUserId = u.id;
      db.session = u.id;
      if (!db.states[u.id]) db.states[u.id] = seedDemoState();
      checkAchievements();
      save();
      return Promise.resolve(u);
    }
    var salt = makeSalt();
    return hashPass("demo1234", salt).then(function (ph) {
      u = {
        id: "u_demo", name: "林見", email: email, salt: salt, passHash: ph,
        createdAt: Date.now() - 26 * 86400000, lang: "en", demo: true
      };
      db.users.push(u);
      db.states[u.id] = seedDemoState();
      currentUserId = u.id;
      db.session = u.id;
      checkAchievements();
      save();
      return u;
    });
  }

  function logout() {
    currentUserId = null;
    db.session = null;
    save();
  }

  /* ---------------- 演示账户的学习历史 ---------------- */
  function seedDemoState() {
    var st = blankState("en");
    st.profile.lang = "en";
    st.profile.level = "A2";
    st.profile.goalMinutes = 20;
    st.profile.joinedAt = Date.now() - 26 * 86400000;

    var plan = [
      ["en", "A1", "u1", "vocab", 18, 100],
      ["en", "A1", "u1", "grammar", 18, 83],
      ["en", "A1", "u1", "listen", 17, 100],
      ["en", "A1", "u1", "speak", 17, 90],
      ["en", "A1", "u2", "vocab", 15, 100],
      ["en", "A1", "u2", "grammar", 15, 67],
      ["en", "A1", "u2", "listen", 14, 100],
      ["en", "A1", "u2", "speak", 14, 80],
      ["en", "A2", "u1", "vocab", 8, 83],
      ["en", "A2", "u1", "grammar", 8, 100],
      ["en", "A2", "u1", "listen", 7, 67],
      ["en", "A2", "u1", "speak", 7, 88],
      ["en", "A2", "u2", "vocab", 3, 100],
      ["en", "A2", "u2", "grammar", 3, 75]
    ];

    plan.forEach(function (row) {
      var langId = row[0], levelId = row[1], unitId = row[2], kind = row[3], ago = row[4], acc = row[5];
      var unit = LX.data.unit(langId, levelId, unitId);
      var lesson = null;
      unit.lessons.forEach(function (l) { if (l.kind === kind) lesson = l; });
      if (!lesson) return;
      var base = { vocab: 40, grammar: 50, listen: 35, speak: 45 }[kind] || 40;
      var xp = base + Math.round((acc / 100) * 20);
      var at = Date.now() - ago * 86400000 - 3 * 3600000;
      st.lessons[lesson.key] = { accuracy: acc, xp: xp, at: at, count: 1, minutes: lesson.minutes };
      st.xp += xp;
      var dk = LX.dateKey(new Date(at));
      if (!st.activity[dk]) st.activity[dk] = { xp: 0, lessons: 0, minutes: 0 };
      st.activity[dk].xp += xp;
      st.activity[dk].lessons += 1;
      st.activity[dk].minutes += lesson.minutes;

      if (kind === "vocab" || kind === "grammar" || kind === "listen") {
        var pool = kind === "grammar" ? 4 : 3;
        var ok = Math.round((acc / 100) * pool);
        var skill = kind === "vocab" ? "vocab" : kind === "grammar" ? "grammar" : "listen";
        st.skills[skill].ok += ok;
        st.skills[skill].total += pool;
      }
      if (kind === "speak") st.skills.speak.done += unit.speaking.length;
    });

    /* 补几天复习活动，让热力图更真实 */
    var extra = [
      [1, 96], [2, 64], [4, 120], [5, 48], [6, 88], [9, 72], [10, 140],
      [11, 56], [12, 84], [13, 46], [16, 112], [19, 68], [20, 52], [22, 90], [24, 44]
    ];
    extra.forEach(function (e) {
      var dk = LX.dateKey(new Date(Date.now() - e[0] * 86400000));
      if (!st.activity[dk]) st.activity[dk] = { xp: 0, lessons: 0, minutes: 0 };
      st.activity[dk].xp += e[1];
      st.activity[dk].minutes += Math.round(e[1] / 6);
      st.xp += e[1];
    });
    /* 今天也留一点进度 */
    var todayK = LX.todayKey();
    if (!st.activity[todayK]) st.activity[todayK] = { xp: 0, lessons: 0, minutes: 0 };
    st.activity[todayK].xp += 46;

    /* SRS 记忆记录 */
    var srsPlan = [
      ["en", "A1", "u1", [5, 4, 3, 2, 2, 1], -1],
      ["en", "A1", "u2", [4, 3, 3, 2, 2, 1], 0],
      ["en", "A2", "u1", [3, 2, 2, 1, 1, 1], 1],
      ["en", "A2", "u2", [2, 1, 1, 1, 1, 1], 3]
    ];
    var dueShift = [-2, 0, 0, 1, 2, 3];
    srsPlan.forEach(function (row) {
      var unit = LX.data.unit(row[0], row[1], row[2]);
      row[3].forEach(function (box, wi) {
        var word = unit.vocab[wi];
        if (!word) return;
        var key = row[0] + ":" + row[1] + ":" + row[2] + ":" + wi;
        st.srs[key] = {
          box: box,
          ease: 2.1 + box * 0.12,
          seen: box + 1,
          due: Date.now() + dueShift[wi] * 86400000,
          term: word.t
        };
      });
    });

    /* 连续学习天数：从今天往前数连续有记录的日期 */
    var count = 0;
    for (var d = 0; d < 60; d++) {
      var k = LX.dateKey(new Date(Date.now() - d * 86400000));
      if (st.activity[k] && st.activity[k].xp > 0) count++;
      else break;
    }
    st.streak = { count: count, last: LX.todayKey(), best: count };

    return st;
  }

  /* ---------------- 进度 ---------------- */
  function todayXp() {
    var st = state();
    if (!st) return 0;
    var a = st.activity[LX.todayKey()];
    return a ? a.xp : 0;
  }

  function dailyGoalXp() {
    var st = state();
    return (st ? st.profile.goalMinutes : 20) * 8;
  }

  function isDone(key) {
    var st = state();
    return !!(st && st.lessons[key]);
  }

  function lessonRecord(key) {
    var st = state();
    return st ? st.lessons[key] : null;
  }

  function unitProgress(unit) {
    var done = 0;
    unit.lessons.forEach(function (l) { if (isDone(l.key)) done++; });
    return { done: done, total: unit.lessons.length, pct: LX.pct(done, unit.lessons.length) };
  }

  function levelProgress(langId, levelId) {
    var lv = LX.data.level(langId, levelId);
    var done = 0, total = 0;
    lv.units.forEach(function (u) {
      u.lessons.forEach(function (l) { total++; if (isDone(l.key)) done++; });
    });
    return { done: done, total: total, pct: LX.pct(done, total) };
  }

  function langProgress(langId) {
    var lvls = LX.data.get(langId).levels;
    var done = 0, total = 0;
    lvls.forEach(function (lv) {
      var p = levelProgress(langId, lv.id);
      done += p.done; total += p.total;
    });
    return { done: done, total: total, pct: LX.pct(done, total) };
  }

  function nextLesson(langId) {
    var list = LX.data.lessonsOfLang(langId);
    for (var i = 0; i < list.length; i++) if (!isDone(list[i].key)) return list[i];
    return list[list.length - 1];
  }

  function nextLessonOfUnit(unit) {
    for (var i = 0; i < unit.lessons.length; i++) if (!isDone(unit.lessons[i].key)) return unit.lessons[i];
    return null;
  }

  function addActivity(delta) {
    var st = state();
    var dk = LX.todayKey();
    if (!st.activity[dk]) st.activity[dk] = { xp: 0, lessons: 0, minutes: 0 };
    st.activity[dk].xp += delta.xp || 0;
    st.activity[dk].lessons += delta.lessons || 0;
    st.activity[dk].minutes += delta.minutes || 0;
  }

  function touchStreak() {
    var st = state();
    var today = LX.todayKey();
    var last = st.streak.last;
    if (last === today) return st.streak.count;
    var count = 1;
    if (last && LX.daysBetween(last, today) === 1) count = st.streak.count + 1;
    st.streak.count = count;
    st.streak.last = today;
    st.streak.best = Math.max(st.streak.best || 0, count);
    return count;
  }

  var BASE_XP = { vocab: 40, grammar: 50, listen: 35, speak: 45 };

  function completeLesson(lesson, result) {
    var st = state();
    if (!st) return null;
    result = result || {};
    var accuracy = LX.clamp(Math.round(result.accuracy || 0), 0, 100);
    var prev = st.lessons[lesson.key];
    var base = BASE_XP[lesson.kind] || 40;
    var full = base + Math.round((accuracy / 100) * 20);
    var xp = prev ? Math.max(8, Math.round(full * 0.25)) : full;

    st.lessons[lesson.key] = {
      accuracy: accuracy,
      xp: (prev ? prev.xp : 0) + xp,
      best: Math.max(prev ? prev.best || 0 : 0, accuracy),
      at: Date.now(),
      count: (prev ? prev.count : 0) + 1,
      minutes: lesson.minutes
    };

    st.xp += xp;
    addActivity({ xp: xp, lessons: 1, minutes: lesson.minutes });

    if (st.langsStarted.indexOf(lesson.langId) === -1) st.langsStarted.push(lesson.langId);
    if (new Date().getHours() >= 22) st.night = true;

    var sk = st.skills;
    if (result.skills) {
      Object.keys(result.skills).forEach(function (k) {
        if (!sk[k]) return;
        if (k === "speak") sk.speak.done += result.skills.speak || 0;
        else {
          sk[k].ok += result.skills[k].ok || 0;
          sk[k].total += result.skills[k].total || 0;
        }
      });
    }

    var before = LX.data.rankOf(st.xp - xp);
    touchStreak();
    var badges = checkAchievements();
    var after = LX.data.rankOf(st.xp);
    save();
    return {
      xp: xp, accuracy: accuracy, badges: badges,
      rankUp: after.index > before.index ? after : null,
      firstTime: !prev
    };
  }

  /* ---------------- 专项练习 ---------------- */
  function awardPractice(info) {
    var st = state();
    if (!st) return { xp: 0, badges: [] };
    info = info || {};
    var xp = Math.max(5, Math.round(info.xp || 10));
    st.xp += xp;
    addActivity({ xp: xp, lessons: 0, minutes: info.minutes || 4 });
    if (info.langId && st.langsStarted.indexOf(info.langId) === -1) st.langsStarted.push(info.langId);
    if (new Date().getHours() >= 22) st.night = true;
    if (info.skill === "speak") st.skills.speak.done += info.count || 0;
    else if (st.skills[info.skill] && info.total) {
      st.skills[info.skill].ok += info.ok || 0;
      st.skills[info.skill].total += info.total;
    }
    touchStreak();
    var badges = checkAchievements();
    save();
    return { xp: xp, badges: badges, rank: LX.data.rankOf(st.xp) };
  }

  /* ---------------- SRS ---------------- */
  var INTERVALS = [0.007, 1, 2, 5, 10, 21, 45]; // 第 0 档 = 10 分钟后再练

  function wordAt(key) {
    var parts = key.split(":");
    if (parts.length < 4) return null;
    var unit = LX.data.unit(parts[0], parts[1], parts[2]);
    var word = unit.vocab[Number(parts[3])];
    if (!word) return null;
    return { word: word, unit: unit, key: key, langId: parts[0] };
  }

  function markWord(key, remembered) {
    var st = state();
    if (!st) return;
    var rec = st.srs[key] || { box: 1, ease: 2.1, seen: 0, due: Date.now(), term: "" };
    var w = wordAt(key);
    if (w) rec.term = w.word.t;
    if (remembered) {
      rec.box = Math.min(rec.box + 1, INTERVALS.length - 1);
      rec.ease = Math.min(2.9, rec.ease + 0.06);
    } else {
      rec.box = 1;
      rec.ease = Math.max(1.5, rec.ease - 0.2);
    }
    rec.seen += 1;
    rec.due = Date.now() + INTERVALS[rec.box] * 86400000;
    st.srs[key] = rec;
  }

  function dueWords(langId) {
    var st = state();
    if (!st) return [];
    var now = Date.now();
    var out = [];
    Object.keys(st.srs).forEach(function (key) {
      var rec = st.srs[key];
      if (langId && key.indexOf(langId + ":") !== 0) return;
      if (rec.due <= now) {
        var w = wordAt(key);
        if (w) out.push({ key: key, rec: rec, word: w.word, unit: w.unit, langId: w.langId });
      }
    });
    out.sort(function (a, b) { return a.rec.due - b.rec.due; });
    return out;
  }

  function learnedWords(langId) {
    var st = state();
    if (!st) return [];
    return Object.keys(st.srs).filter(function (k) {
      if (langId && k.indexOf(langId + ":") !== 0) return false;
      return st.srs[k].box >= 2;
    });
  }

  /* ---------------- 统计与成就 ---------------- */
  function stats() {
    var st = state();
    if (!st) return null;
    var lessonsDone = Object.keys(st.lessons).length;
    var perfect = Object.keys(st.lessons).filter(function (k) { return st.lessons[k].accuracy === 100; }).length;
    var posts = db.posts.filter(function (p) { return p.authorId && p.authorId === currentUserId; }).length;
    /* 真正学过的语言：课次或词条记录里出现过的语种，而不是「选过的语种」 */
    var studied = {};
    Object.keys(st.lessons).forEach(function (k) { studied[k.split(":")[0]] = 1; });
    Object.keys(st.srs).forEach(function (k) { studied[k.split(":")[0]] = 1; });
    return {
      lessons: lessonsDone,
      xp: st.xp,
      streak: st.streak.count,
      bestStreak: st.streak.best || 0,
      words: learnedWords().length,
      due: dueWords().length,
      grammarOk: st.skills.grammar.ok,
      listenOk: st.skills.listen.ok,
      speak: st.skills.speak.done,
      perfect: perfect,
      langs: Object.keys(studied).length,
      night: st.night ? 1 : 0,
      posts: posts,
      minutes: Object.keys(st.activity).reduce(function (sum, k) { return sum + (st.activity[k].minutes || 0); }, 0)
    };
  }

  function metricValue(metric, s) {
    return s[metric] === undefined ? 0 : s[metric];
  }

  function achievementProgress(def, s) {
    var val = metricValue(def.metric, s);
    var pct = Math.min(100, Math.round((val / def.goal) * 100));
    return { value: val, shown: Math.min(val, def.goal), goal: def.goal, pct: pct, unlocked: val >= def.goal };
  }

  function checkAchievements() {
    var st = state();
    if (!st) return [];
    var s = stats();
    var fresh = [];
    LX.data.achievements.forEach(function (def) {
      if (st.achievements[def.id]) return;
      if (metricValue(def.metric, s) >= def.goal) {
        st.achievements[def.id] = Date.now();
        st.xp += def.bonus;
        fresh.push(def);
      }
    });
    return fresh;
  }

  function skillScores() {
    var st = state();
    if (!st) return { vocab: 0, grammar: 0, listen: 0, speak: 0 };
    var sk = st.skills;
    return {
      vocab: LX.pct(sk.vocab.ok, Math.max(sk.vocab.total, 1)),
      grammar: LX.pct(sk.grammar.ok, Math.max(sk.grammar.total, 1)),
      listen: LX.pct(sk.listen.ok, Math.max(sk.listen.total, 1)),
      speak: LX.pct(sk.speak.done, Math.max(sk.speak.target, 1))
    };
  }

  function weakestSkill() {
    var s = skillScores();
    var order = ["vocab", "grammar", "listen", "speak"];
    var pick = order[0];
    order.forEach(function (k) { if (s[k] < s[pick]) pick = k; });
    return pick;
  }

  /* ---------------- 个性化路径 ---------------- */
  function dailyPlan() {
    var st = state();
    if (!st) return [];
    var lang = st.profile.lang;
    var langName = LX.data.get(lang).zh;
    var due = dueWords().length;
    var plan = [];
    var todayDone = todayXp();

    if (due > 0) {
      plan.push({
        id: "review", kind: "review", glyph: "忆",
        title: "复习 " + due + " 个到期词条",
        reason: "间隔记忆调度提示：今天不复习，明天的遗忘率约 35%。",
        cta: "去复习", route: "#/practice/review",
        est: Math.max(3, Math.round(due * 0.4)), done: false
      });
    }

    var next = nextLesson(lang);
    if (next) {
      var unit = LX.data.unit(next.langId, next.levelId, next.unitId);
      plan.push({
        id: "next", kind: "lesson", glyph: next.glyph,
        title: next.full,
        reason: langName + " " + next.levelId + " · " + unit.title + "，接续你上次的进度。",
        cta: "继续学习",
        route: "#/lesson/" + next.langId + "/" + next.levelId + "/" + next.unitId + "/" + next.id,
        est: next.minutes, done: false
      });
    }

    var weak = weakestSkill();
    var hasSkillData = ["vocab", "grammar", "listen"].some(function (k) {
      return st.skills[k] && st.skills[k].total > 0;
    }) || (st.skills.speak && st.skills.speak.done > 0);
    var weakMap = {
      vocab: { title: "补一轮词汇记忆", reason: "你的词汇正确率是四项里最低的，先补词再练句。", route: "#/practice/vocab", glyph: "字" },
      grammar: { title: "补一轮语法改错", reason: "语法正确率偏低，建议用短练习集中纠正。", route: "#/practice/grammar", glyph: "句" },
      listen: { title: "补一轮精听", reason: "听力得分落后，建议做两段对话精听。", route: "#/practice/listen", glyph: "听" },
      speak: { title: "补一轮跟读", reason: "口语练习量不足，先完成三句跟读。", route: "#/practice/speak", glyph: "口" }
    };
    var w = weakMap[weak];
    if (hasSkillData) {
      plan.push({
        id: "weak", kind: "practice", glyph: w.glyph,
        title: w.title, reason: w.reason, cta: "去练习",
        route: w.route, est: 6, done: false
      });
    }

    if (todayDone < dailyGoalXp()) {
      plan.push({
        id: "goal", kind: "goal", glyph: "标",
        title: "今日目标还差 " + (dailyGoalXp() - todayDone) + " XP",
        reason: "按每天 " + st.profile.goalMinutes + " 分钟的节奏，再练一小节即可达标。",
        cta: "查看进度", route: "#/progress", est: 5, done: false
      });
    }

    return plan;
  }

  /* ---------------- 图表数据 ---------------- */
  function xpSeries(days) {
    var st = state();
    var out = [];
    for (var i = days - 1; i >= 0; i--) {
      var d = new Date(Date.now() - i * 86400000);
      var k = LX.dateKey(d);
      out.push({
        key: k,
        label: (d.getMonth() + 1) + "/" + d.getDate(),
        xp: st.activity[k] ? st.activity[k].xp : 0,
        lessons: st.activity[k] ? st.activity[k].lessons : 0
      });
    }
    return out;
  }

  function heatmap(weeks) {
    var st = state();
    weeks = weeks || 15;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var end = new Date(today);
    end.setDate(end.getDate() + (6 - ((end.getDay() + 6) % 7)));
    var start = new Date(end);
    start.setDate(start.getDate() - weeks * 7 + 1);

    var max = 1;
    Object.keys(st.activity).forEach(function (k) {
      max = Math.max(max, st.activity[k].xp || 0);
    });

    var cells = [];
    for (var i = 0; i < weeks * 7; i++) {
      var d = new Date(start);
      d.setDate(start.getDate() + i);
      var k = LX.dateKey(d);
      var xp = st.activity[k] ? st.activity[k].xp : 0;
      var lvl = 0;
      if (xp > 0) lvl = Math.max(1, Math.min(4, Math.ceil((xp / max) * 4)));
      cells.push({ key: k, xp: xp, level: lvl, future: d > today, today: k === LX.todayKey() });
    }
    return { cells: cells, weeks: weeks, start: start, end: end };
  }

  /* ---------------- 社区 ---------------- */
  function posts(channel) {
    var list = db.posts.slice();
    if (channel && channel !== "all") {
      list = list.filter(function (p) { return (p.channel || p.lang) === channel; });
    }
    return list.sort(function (a, b) { return b.ts - a.ts; });
  }

  function addPost(info) {
    var st = state();
    if (!st) return null;
    var p = {
      id: LX.uid("p"),
      authorId: currentUserId,
      author: user().name,
      lang: info.channel && info.channel !== "method" ? info.channel : st.profile.lang,
      channel: info.channel || "all",
      ts: Date.now(),
      text: info.text,
      likes: 0,
      likedBy: [],
      comments: []
    };
    db.posts.unshift(p);
    var badges = checkAchievements();
    save();
    return { post: p, badges: badges };
  }

  function likePost(id) {
    var p = db.posts.filter(function (x) { return x.id === id; })[0];
    if (!p || !currentUserId) return p;
    p.likedBy = p.likedBy || [];
    var idx = p.likedBy.indexOf(currentUserId);
    if (idx === -1) { p.likedBy.push(currentUserId); p.likes = (p.likes || 0) + 1; }
    else { p.likedBy.splice(idx, 1); p.likes = Math.max(0, (p.likes || 0) - 1); }
    save();
    return p;
  }

  function addComment(id, text) {
    var p = db.posts.filter(function (x) { return x.id === id; })[0];
    if (!p || !text.trim() || !currentUserId) return null;
    var c = { author: user().name, authorId: currentUserId, ts: Date.now(), text: text.trim() };
    p.comments = p.comments || [];
    p.comments.push(c);
    save();
    return c;
  }

  function liked(id) {
    var p = db.posts.filter(function (x) { return x.id === id; })[0];
    return !!(p && p.likedBy && p.likedBy.indexOf(currentUserId) !== -1);
  }

  /* ---------------- 设置 ---------------- */
  function settings() {
    var st = state();
    if (!st.settings) st.settings = { theme: "paper", sound: true, rate: 0.9 };
    return st.settings;
  }

  function setSetting(k, v) {
    var s = settings();
    s[k] = v;
    save();
  }

  function setLanguage(langId) {
    var st = state();
    if (!st) return;
    st.profile.lang = langId;
    if (st.langsStarted.indexOf(langId) === -1) {
      st.langsStarted.push(langId);
      checkAchievements();
    }
    var levelId = st.profile.level;
    var found = false;
    LX.data.get(langId).levels.forEach(function (lv) { if (lv.id === levelId) found = true; });
    if (!found) st.profile.level = LX.data.get(langId).levels[0].id;
    save();
  }

  function setLevel(levelId) {
    var st = state();
    if (!st) return;
    st.profile.level = levelId;
    save();
  }

  function setGoal(minutes) {
    var st = state();
    if (!st) return;
    st.profile.goalMinutes = minutes;
    save();
  }

  function onChange(fn) { listeners.push(fn); }

  function resetAll() {
    db = {
      version: 1, users: [], session: null, states: {},
      posts: LX.data.seedPosts.map(function (p) {
        var copy = JSON.parse(JSON.stringify(p));
        copy.channel = copy.channel || p.lang;
        return copy;
      })
    };
    currentUserId = null;
    save();
  }

  LX.store = {
    boot: load,
    save: save,
    emit: emit,
    onChange: onChange,
    user: user,
    state: state,
    register: register,
    login: login,
    loginDemo: loginDemo,
    logout: logout,
    isAuthed: function () { return !!user(); },
    todayXp: todayXp,
    dailyGoalXp: dailyGoalXp,
    isDone: isDone,
    lessonRecord: lessonRecord,
    unitProgress: unitProgress,
    levelProgress: levelProgress,
    langProgress: langProgress,
    nextLesson: nextLesson,
    nextLessonOfUnit: nextLessonOfUnit,
    completeLesson: completeLesson,
    awardPractice: awardPractice,
    markWord: markWord,
    dueWords: dueWords,
    learnedWords: learnedWords,
    stats: stats,
    skillScores: skillScores,
    weakestSkill: weakestSkill,
    achievementProgress: achievementProgress,
    checkAchievements: checkAchievements,
    dailyPlan: dailyPlan,
    xpSeries: xpSeries,
    heatmap: heatmap,
    posts: posts,
    addPost: addPost,
    likePost: likePost,
    liked: liked,
    addComment: addComment,
    settings: settings,
    setSetting: setSetting,
    setLanguage: setLanguage,
    setLevel: setLevel,
    setGoal: setGoal,
    resetAll: resetAll,
    postsCount: function () { return db.posts.length; }
  };
})();
