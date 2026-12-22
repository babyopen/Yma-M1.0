/* 课程装配、索引、成就定义与社区种子数据 */
(function () {
  "use strict";

  var LESSON_KINDS = [
    { id: "vocab", title: "识词", full: "识词 · 词汇记忆", glyph: "字", minutes: 6, desc: "词卡翻转 + 记忆检验" },
    { id: "grammar", title: "成句", full: "成句 · 语法练习", glyph: "句", minutes: 8, desc: "语法点拆解 + 选择题" },
    { id: "listen", title: "听懂", full: "听懂 · 听力训练", glyph: "听", minutes: 5, desc: "对话精听 + 理解题" },
    { id: "speak", title: "开口", full: "开口 · 跟读训练", glyph: "口", minutes: 5, desc: "示范音频 + 录音比对" }
  ];

  var data = {};
  var byId = {};

  ["en", "ja", "ko"].forEach(function (langId) {
    var rawLang = LX.raw[langId];
    if (!rawLang) return;
    rawLang.levels.forEach(function (level, li) {
      level.langId = langId;
      level.index = li;
      level.units.forEach(function (unit, ui) {
        unit.langId = langId;
        unit.levelId = level.id;
        unit.index = ui;
        unit.key = langId + ":" + level.id + ":" + unit.id;
        unit.lessons = LESSON_KINDS.map(function (k) {
          return {
            id: k.id, kind: k.id, title: k.title, full: k.full, glyph: k.glyph,
            minutes: k.minutes, desc: k.desc,
            key: unit.key + ":" + k.id,
            unitKey: unit.key,
            langId: langId, levelId: level.id, unitId: unit.id
          };
        });
      });
    });
    byId[langId] = rawLang;
    data[langId] = rawLang;
  });

  function get(langId) { return byId[langId] || byId.en; }

  function findLevel(langId, levelId) {
    var lang = get(langId);
    for (var i = 0; i < lang.levels.length; i++) if (lang.levels[i].id === levelId) return lang.levels[i];
    return lang.levels[0];
  }

  function findUnit(langId, levelId, unitId) {
    var level = findLevel(langId, levelId);
    for (var i = 0; i < level.units.length; i++) if (level.units[i].id === unitId) return level.units[i];
    return level.units[0];
  }

  function findLesson(langId, levelId, unitId, lessonId) {
    var unit = findUnit(langId, levelId, unitId);
    for (var i = 0; i < unit.lessons.length; i++) if (unit.lessons[i].id === lessonId) return unit.lessons[i];
    return unit.lessons[0];
  }

  function flatLessons(langId) {
    var out = [];
    get(langId).levels.forEach(function (lv) {
      lv.units.forEach(function (u) { u.lessons.forEach(function (l) { out.push(l); }); });
    });
    return out;
  }

  function allLessons() {
    var out = [];
    Object.keys(byId).forEach(function (id) { out = out.concat(flatLessons(id)); });
    return out;
  }

  /* ---------- 等级 ---------- */
  var RANKS = [
    { min: 0, name: "初识", en: "NOVICE" },
    { min: 400, name: "学徒", en: "APPRENTICE" },
    { min: 1200, name: "行者", en: "WAYFARER" },
    { min: 2600, name: "通译", en: "INTERPRETER" },
    { min: 5000, name: "语匠", en: "ARTISAN" },
    { min: 9000, name: "大语匠", en: "MASTER" }
  ];

  function rankOf(xp) {
    var idx = 0;
    for (var i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].min) idx = i;
    var cur = RANKS[idx];
    var next = RANKS[idx + 1] || null;
    return {
      index: idx, name: cur.name, en: cur.en, min: cur.min,
      next: next, floor: cur.min,
      toNext: next ? Math.max(0, next.min - xp) : 0,
      pct: next ? Math.round(((xp - cur.min) / (next.min - cur.min)) * 100) : 100
    };
  }

  /* ---------- 成就 ---------- */
  var ACHIEVEMENTS = [
    { id: "first-lesson", name: "初次开口", glyph: "启", desc: "完成第一节课", metric: "lessons", goal: 1, bonus: 20 },
    { id: "streak-3", name: "三日不断", glyph: "三", desc: "连续学习 3 天", metric: "streak", goal: 3, bonus: 30 },
    { id: "streak-7", name: "一周有成", glyph: "七", desc: "连续学习 7 天", metric: "streak", goal: 7, bonus: 80 },
    { id: "words-50", name: "词过五十", glyph: "五", desc: "掌握 50 个词条", metric: "words", goal: 50, bonus: 60 },
    { id: "words-120", name: "词过百二", glyph: "百", desc: "掌握 120 个词条", metric: "words", goal: 120, bonus: 140 },
    { id: "grammar-20", name: "句法成章", glyph: "句", desc: "语法练习答对 20 题", metric: "grammarOk", goal: 20, bonus: 60 },
    { id: "listen-15", name: "耳熟能详", glyph: "听", desc: "听力题答对 15 题", metric: "listenOk", goal: 15, bonus: 60 },
    { id: "speak-10", name: "字正腔圆", glyph: "口", desc: "完成 10 句跟读", metric: "speak", goal: 10, bonus: 70 },
    { id: "perfect", name: "一遍全对", glyph: "全", desc: "单节课正确率 100%", metric: "perfect", goal: 1, bonus: 50 },
    { id: "langs-2", name: "左右开弓", glyph: "双", desc: "开始学习第二门语言", metric: "langs", goal: 2, bonus: 90 },
    { id: "xp-1000", name: "千点积累", glyph: "千", desc: "累计获得 1000 XP", metric: "xp", goal: 1000, bonus: 100 },
    { id: "night", name: "深夜灯下", glyph: "夜", desc: "在 22 点后完成一节课", metric: "night", goal: 1, bonus: 40 },
    { id: "community", name: "开口有声", glyph: "语", desc: "在社区发布第一条帖子", metric: "posts", goal: 1, bonus: 40 }
  ];

  /* ---------- 社区种子 ---------- */
  var HOUR = 3600000;
  var now = Date.now();
  var SEED_POSTS = [
    {
      id: "p1", author: "林見", authorId: "u_demo", lang: "en",
      ts: now - 1.2 * HOUR, likes: 24, likedBy: [],
      text: "今天把 A2「出行问路」的跟读刷了三遍，识别匹配率从 62% 提到 94%。\n心得：**先把句子按意群断开**，Take Line 3 / and transfer / at Central Station，再连起来读，舌头就不打结了。",
      comments: [
        { author: "小满", ts: now - 0.8 * HOUR, text: "意群这个方法我试了，确实有用，尤其是换乘那句。" },
        { author: "阿泽", ts: now - 0.4 * HOUR, text: "94% 好强，我卡在 80% 上不去。" }
      ]
    },
    {
      id: "p2", author: "佐藤めい", lang: "ja",
      ts: now - 3.5 * HOUR, likes: 31, likedBy: [],
      text: "N4 的「～ながら」终于搞明白了：**主句的动作才是重点**，前面那个只是背景。\nおんがくを ききながら、べんきょうします → 重点是学习，不是在听音乐。",
      comments: [
        { author: "林見", ts: now - 2.1 * HOUR, text: "这个解释比课本清楚，收藏了。" }
      ]
    },
    {
      id: "p3", author: "김하늘", lang: "ko",
      ts: now - 7 * HOUR, likes: 18, likedBy: [],
      text: "3급「회사 생활」的 -는데 太真实了。韩国同事真的每天这样说话，先铺垫再提要求，比直接命令柔和太多。\n今天试着在邮件里用了一次，组长回得特别快 😂",
      comments: []
    },
    {
      id: "p4", author: "阿泽", lang: "en",
      ts: now - 11 * HOUR, likes: 12, likedBy: [],
      text: "有没有人一起打卡 B1「职场沟通」？我每天 **早上 7:00** 复习 20 个到期词，晚上跟读三句。想找个人互相监督。",
      comments: [
        { author: "林見", ts: now - 9 * HOUR, text: "我加入，正好也在 B1。" }
      ]
    },
    {
      id: "p5", author: "小满", lang: "ja",
      ts: now - 26 * HOUR, likes: 40, likedBy: [],
      text: "分享一个听力方法：\n1⃣ 不看译文听两遍，只记关键词\n2⃣ 用一句话复述大意\n3⃣ 第三遍再打开译文对答案\n坚持两周，N3 的长对话终于能跟上了。",
      comments: [
        { author: "佐藤めい", ts: now - 24 * HOUR, text: "第 2 步很关键，逼自己输出。" }
      ]
    },
    {
      id: "p6", author: "유진", lang: "ko",
      ts: now - 40 * HOUR, likes: 9, likedBy: [],
      text: "第一次在社区发帖！1급 第 2 单元点单终于能一口气说完了：아이스 커피 한 잔 주세요。\n虽然只有一句，但被店员听懂了 🎉",
      comments: []
    }
  ];

  var CHANNELS = [
    { id: "all", name: "全部动态" },
    { id: "en", name: "英语角", lang: "en" },
    { id: "ja", name: "日本語広場", lang: "ja" },
    { id: "ko", name: "한국어방", lang: "ko" },
    { id: "method", name: "学习方法" }
  ];

  var LEADERBOARD = [
    { name: "小满", lang: "ja", xp: 1480 },
    { name: "김하늘", lang: "ko", xp: 1265 },
    { name: "林見", lang: "en", xp: 1120 },
    { name: "佐藤めい", lang: "ja", xp: 980 },
    { name: "阿泽", lang: "en", xp: 745 },
    { name: "유진", lang: "ko", xp: 520 }
  ];

  LX.data = {
    languages: ["en", "ja", "ko"].map(get),
    get: get,
    level: findLevel,
    unit: findUnit,
    lesson: findLesson,
    lessonsOfLang: flatLessons,
    allLessons: allLessons,
    lessonKinds: LESSON_KINDS,
    ranks: RANKS,
    rankOf: rankOf,
    achievements: ACHIEVEMENTS,
    seedPosts: SEED_POSTS,
    channels: CHANNELS,
    leaderboard: LEADERBOARD,
    lessonKey: function (l) { return l.key; }
  };
})();
