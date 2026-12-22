/* 课程内容 · 英语 English（CEFR A1–B2，每级两个主题单元） */
(function () {
  "use strict";
  var W = LX.W, Q = LX.Q, G = LX.G, L = LX.L, S = LX.S, U = LX.U;

  LX.raw.en = {
    id: "en",
    name: "English",
    zh: "英语",
    glyph: "Aa",
    script: "Latin",
    speech: "en-US",
    tagline: "从一句问候，到一场有分寸的辩论。",
    levels: [
      {
        id: "A1",
        title: "初次启程",
        meta: "CEFR A1 · 入门",
        brief: "打招呼、自我介绍、咖啡馆点单——先把最常用的三十句说顺。",
        units: [
          U("u1", "初次见面", "First Encounters",
            "用 be 动词和一般现在时完成第一次自我介绍。",
            [
              W("hello", "/həˈləʊ/", "int. 你好；喂", "Hello, I am Lin. Nice to meet you.", "你好，我是林。很高兴认识你。"),
              W("name", "/neɪm/", "n. 名字；v. 命名", "My name is Tom.", "我叫汤姆。"),
              W("friend", "/frend/", "n. 朋友", "She is my best friend.", "她是我最好的朋友。"),
              W("from", "/frɒm/", "prep. 来自；从", "I am from Shanghai.", "我来自上海。"),
              W("live", "/lɪv/", "v. 居住；生活", "We live near the river.", "我们住在河边。"),
              W("nice", "/naɪs/", "adj. 愉快的；友善的", "It is nice to see you.", "见到你真好。")
            ],
            [
              G("be 动词：am / is / are",
                "主语决定 be 动词：I 用 am，you / we / they 用 are，he / she / it 用 is。否定在 be 后加 not。",
                "I am … / She is … / They are …",
                [["I am a student.", "我是一名学生。"], ["She is not from Japan.", "她不是来自日本。"]],
                [Q("I ___ a language teacher.", ["am", "is", "are", "be"], 0, "主语 I 固定搭配 am。"),
                 Q("They ___ from Korea.", ["is", "am", "are", "be"], 2, "复数主语 they 用 are。")]),
              G("一般现在时：习惯与事实",
                "主语是第三人称单数时，动词加 -s / -es；其余人称用动词原形。",
                "I live … / He lives …",
                [["I live in Shanghai.", "我住在上海。"], ["She works at a café.", "她在一家咖啡馆工作。"]],
                [Q("He ___ English every morning.", ["study", "studies", "studying", "studied"], 1, "第三人称单数：study → studies。"),
                 Q("We ___ coffee after lunch.", ["drinks", "drink", "drinking", "drank"], 1, "we 用动词原形。")])
            ],
            L("在语言角第一次打招呼",
              [["Mei", "Hi, I'm Mei. Nice to meet you.", "嗨，我是梅。很高兴认识你。"],
               ["Tom", "Nice to meet you too, Mei. I'm Tom.", "我也很高兴认识你，梅。我是汤姆。"],
               ["Mei", "Where are you from, Tom?", "汤姆，你来自哪里？"],
               ["Tom", "I'm from Sydney, but I live in Shanghai now.", "我来自悉尼，不过我现在住在上海。"]],
              [Q("Tom 来自哪里？", ["Shanghai", "Sydney", "London", "Seoul"], 1, "Tom 说 I'm from Sydney。"),
               Q("Tom 现在住在哪里？", ["Sydney", "Melbourne", "Shanghai", "Tokyo"], 2, "but I live in Shanghai now。")]),
            [S("Hi, I'm Mei. Nice to meet you.", "", "嗨，我是梅。很高兴认识你。", "重音放在 Nice 上，语气轻快。"),
             S("I'm from Shanghai, but I live in Beijing now.", "", "我来自上海，现在住在北京。", "but 之前稍作停顿，形成对比。"),
             S("Where are you from?", "", "你来自哪里？", "句尾用降调，听起来更自然。")]
          ),
          U("u2", "咖啡馆点单", "Café Basics",
            "用 Can I have… 完成点单、问价与结账。",
            [
              W("coffee", "/ˈkɒfi/", "n. 咖啡", "A large coffee, please.", "请给我一杯大杯咖啡。"),
              W("menu", "/ˈmenjuː/", "n. 菜单", "Could I see the menu?", "我能看一下菜单吗？"),
              W("water", "/ˈwɔːtə/", "n. 水", "Still or sparkling water?", "要无气泡水还是气泡水？"),
              W("large", "/lɑːdʒ/", "adj. 大杯的；大的", "I would like a large latte.", "我想要一杯大杯拿铁。"),
              W("bill", "/bɪl/", "n. 账单", "Could we have the bill, please?", "可以买单吗？"),
              W("please", "/pliːz/", "adv. 请（礼貌用语）", "Two teas, please.", "请来两杯茶。")
            ],
            [
              G("点单句型 Can I have …?",
                "Can I have + 名词 + please 是咖啡店最自然的点单方式；更正式可用 Could I have…。",
                "Can I have a coffee, please?",
                [["Can I have a large latte, please?", "请给我一杯大杯拿铁，好吗？"], ["Could I have the bill, please?", "可以给我账单吗？"]],
                [Q("___ I have a green tea, please?", ["Do", "Can", "Am", "Is"], 1, "Can I have… 是点单固定句型。"),
                 Q("A: Anything else? B: No, ___.", ["please", "thanks", "that's all", "yes"], 2, "That's all 表示“就这些”。")]),
              G("冠词 a / an 与问价",
                "可数名词单数前用 a / an（元音音素前用 an）。问价格用 How much is …?",
                "How much is an iced Americano?",
                [["How much is an iced Americano?", "一杯冰美式多少钱？"], ["It's four dollars.", "四美元。"]],
                [Q("How much ___ a cappuccino?", ["are", "is", "do", "does"], 1, "How much is + 单数名词。"),
                 Q("I'd like ___ orange juice.", ["a", "an", "the", "—"], 1, "orange 以元音音素开头，用 an。")])
            ],
            L("柜台前的对话",
              [["Barista", "Good morning! What can I get for you?", "早上好！您要喝点什么？"],
               ["Customer", "Can I have a large latte, please?", "请给我一杯大杯拿铁，好吗？"],
               ["Barista", "Sure. Anything else?", "好的。还需要别的吗？"],
               ["Customer", "No, that's all. How much is it?", "不用了，就这些。多少钱？"],
               ["Barista", "Five fifty, please.", "五块五，谢谢。"]],
              [Q("顾客点了什么？", ["A small tea", "A large latte", "An iced coffee", "A bottle of water"], 1, "Can I have a large latte。"),
               Q("总共多少钱？", ["$4.50", "$5.15", "$5.50", "$6.00"], 2, "Five fifty = $5.50。")]),
            [S("Can I have a large latte, please?", "", "请给我一杯大杯拿铁。", "Can 与 I 连读，语调略微上扬。"),
             S("How much is it?", "", "多少钱？", "How much 连读成 /haʊ mʌtʃ/。"),
             S("That's all, thanks.", "", "就这些，谢谢。", "That's all 收尾干脆，不要拖长。")]
          )
        ]
      },
      {
        id: "A2",
        title: "日常运转",
        meta: "CEFR A2 · 基础",
        brief: "通勤、作息、问路与出行——把零散句子连成能持续的对话。",
        units: [
          U("u1", "日常节奏", "Daily Rhythm",
            "用频率副词与一般过去时讲述你的一天。",
            [
              W("commute", "/kəˈmjuːt/", "v. 通勤；n. 通勤路程", "I commute by subway every day.", "我每天坐地铁通勤。"),
              W("schedule", "/ˈʃedjuːl/", "n. 日程安排；v. 安排", "My schedule is packed this week.", "我这周日程排满了。"),
              W("alarm", "/əˈlɑːm/", "n. 闹钟；警报", "I set an alarm for six thirty.", "我把闹钟定在六点半。"),
              W("break", "/breɪk/", "n. 休息；v. 打破", "Let's take a ten-minute break.", "我们休息十分钟吧。"),
              W("exhausted", "/ɪɡˈzɔːstɪd/", "adj. 精疲力尽的", "I felt exhausted after the meeting.", "会议结束后我累坏了。"),
              W("habit", "/ˈhæbɪt/", "n. 习惯", "Reading before bed is a good habit.", "睡前阅读是个好习惯。")
            ],
            [
              G("频率副词的位置",
                "always / usually / often / sometimes / hardly ever / never 放在实义动词之前、be 动词之后。",
                "I usually commute by bus.",
                [["She is always the first to arrive.", "她总是第一个到。"], ["I hardly ever skip breakfast.", "我几乎从不省略早餐。"]],
                [Q("He ___ takes the 7:15 train.", ["usual", "usually", "usualy", "is usually"], 1, "频率副词修饰实义动词，置于其前。"),
                 Q("They ___ never late for class.", ["do", "are", "have", "is"], 1, "never 放在 be 动词之后。")]),
              G("一般过去时：描述昨天",
                "规则动词加 -ed；不规则动词需记忆（go → went, have → had）。否定用 didn't + 原形。",
                "I went to bed at eleven last night.",
                [["I overslept and missed the bus.", "我睡过头，错过了公交。"], ["She didn't finish her report.", "她没有写完报告。"]],
                [Q("I ___ up at six yesterday.", ["wake", "woke", "waked", "waking"], 1, "wake 的过去式是 woke。"),
                 Q("He ___ not answer my call.", ["does", "did", "was", "were"], 1, "过去时否定用 did not + 原形。")])
            ],
            L("周一早晨的同事对话",
              [["Nina", "You look exhausted. Late night?", "你看起来累坏了，昨晚熬夜了？"],
               ["Owen", "Yeah. I set three alarms, but I still overslept.", "是啊，我设了三个闹钟，还是睡过头了。"],
               ["Nina", "How did you get here?", "那你怎么来的？"],
               ["Owen", "I took a taxi. It cost me thirty dollars.", "我打车来的，花了三十美元。"],
               ["Nina", "Ouch. Let's grab a coffee before the meeting.", "心疼你。开会前买杯咖啡吧。"]],
              [Q("Owen 为什么疲惫？", ["He exercised", "He slept late", "He was sick", "He traveled"], 1, "Nina 问 Late night?，Owen 承认睡过头。"),
               Q("Owen 怎么到公司的？", ["By bus", "By subway", "By taxi", "On foot"], 2, "I took a taxi。")]),
            [S("I usually commute by subway, but today I took a taxi.", "", "我通常坐地铁通勤，但今天打车了。", "usually 与 today 对比，重读 today。"),
             S("I set an alarm, but I still overslept.", "", "我设了闹钟，但还是睡过头了。", "still 重读，带一点无奈。")]
          ),
          U("u2", "出行问路", "Getting Around",
            "问路、换乘、确认出口——在城市里不慌张地移动。",
            [
              W("platform", "/ˈplætfɔːm/", "n. 站台；月台", "The train leaves from platform three.", "列车从三号站台发车。"),
              W("transfer", "/trænsˈfɜː/", "v. 换乘；转移", "Transfer to Line 2 at People's Square.", "在人民广场换乘二号线。"),
              W("entrance", "/ˈentrəns/", "n. 入口", "Use the north entrance after nine.", "九点以后请走北入口。"),
              W("nearby", "/ˌnɪəˈbaɪ/", "adj. 附近的；adv. 在附近", "Is there a pharmacy nearby?", "附近有药店吗？"),
              W("delay", "/dɪˈleɪ/", "n. 延误；v. 推迟", "There is a twenty-minute delay.", "延误了二十分钟。"),
              W("direction", "/dəˈrekʃn/", "n. 方向；指路", "Could you give me directions?", "你能给我指个路吗？")
            ],
            [
              G("问路与指路的祈使句",
                "祈使句以动词原形开头：Go straight / Turn left / Take the second exit。加 please 更礼貌。",
                "Go straight and turn left at the corner.",
                [["Walk two blocks and you'll see it.", "走两个街区就能看到。"], ["Take the escalator to the ground floor.", "乘扶梯到一楼。"]],
                [Q("___ straight for 200 metres.", ["Going", "Go", "Goes", "Gone"], 1, "祈使句用动词原形。"),
                 Q("Turn ___ at the second corner.", ["left", "the left", "to left", "leftly"], 0, "turn left 是固定搭配。")]),
              G("现在进行时：正在发生",
                "am / is / are + 动词-ing，表示此刻正在进行的动作。",
                "I am waiting for the 8:05 train.",
                [["The train is arriving now.", "列车正在进站。"], ["Are you going downtown?", "你正要进城吗？"]],
                [Q("She ___ for the bus right now.", ["wait", "waits", "is waiting", "waited"], 2, "right now 提示现在进行时。"),
                 Q("The sign says the line ___ closed today.", ["is", "are", "be", "being"], 0, "line 为单数，用 is。")])
            ],
            L("地铁站里的问答",
              [["Visitor", "Excuse me, how do I get to the museum?", "打扰一下，去博物馆怎么走？"],
               ["Staff", "Take Line 3 to Central Station, then transfer to Line 1.", "坐三号线到中央站，再换乘一号线。"],
               ["Visitor", "How long does it take?", "要多久？"],
               ["Staff", "About twenty-five minutes. Use exit B — the museum is right nearby.", "大约二十五分钟。走 B 出口，博物馆就在附近。"]],
              [Q("需要在哪站换乘？", ["Museum Station", "Central Station", "Line 1", "Exit B"], 1, "transfer to Line 1 at Central Station。"),
               Q("从哪个出口出站？", ["Exit A", "Exit B", "Exit C", "North entrance"], 1, "Use exit B。")]),
            [S("Excuse me, how do I get to the museum?", "", "打扰一下，请问去博物馆怎么走？", "Excuse me 语调平缓，how do I 可略连读。"),
             S("Take Line 3 and transfer at Central Station.", "", "坐三号线，在中央站换乘。", "transfer 重音在第二个音节。"),
             S("Is there a pharmacy nearby?", "", "附近有药店吗？", "nearby 重音在前。")]
          )
        ]
      },
      {
        id: "B1",
        title: "职场与观点",
        meta: "CEFR B1 · 进阶",
        brief: "开会、跟进、委婉建议、表达立场——说得体面又不失分寸。",
        units: [
          U("u1", "职场沟通", "Work Talk",
            "用完成时与委婉语气推进工作，而不是下命令。",
            [
              W("deadline", "/ˈdedlaɪn/", "n. 截止日期", "The deadline has been moved to Friday.", "截止日期改到了周五。"),
              W("agenda", "/əˈdʒendə/", "n. 议程", "Let's stick to the agenda.", "我们按议程来吧。"),
              W("feedback", "/ˈfiːdbæk/", "n. 反馈意见", "Could you give me feedback on the draft?", "你能就草稿给我一些反馈吗？"),
              W("negotiate", "/nɪˈɡəʊʃieɪt/", "v. 谈判；协商", "We need to negotiate the scope first.", "我们需要先协商范围。"),
              W("prioritize", "/praɪˈɒrətaɪz/", "v. 优先处理", "Please prioritize the client request.", "请优先处理客户的请求。"),
              W("follow-up", "/ˈfɒləʊ ʌp/", "n. 后续跟进", "I'll send a follow-up email tonight.", "我今晚会发一封跟进邮件。")
            ],
            [
              G("现在完成时 vs 一般过去时",
                "现在完成时（have / has + 过去分词）强调结果与现在的关联，常与 already / yet / just / so far 连用；一般过去时强调过去的时间点，需有明确时间。",
                "I have sent the file. / I sent it yesterday.",
                [["I have just finished the report, so you can review it now.", "我刚写完报告，你现在可以看了。"], ["We met the client last Tuesday.", "我们上周二见了客户。"]],
                [Q("I ___ the proposal — it's in your inbox.", ["sent", "have sent", "send", "am sending"], 1, "结果与现在有关，用现在完成时。"),
                 Q("We ___ the contract two days ago.", ["have signed", "signed", "sign", "are signing"], 1, "two days ago 是明确过去时间。")]),
              G("委婉建议：should / might / could",
                "should 表示“应该”，might 表示“也许可以”，could 表示“可以（更客气）”。组合使用能降低对抗感。",
                "You might want to check the numbers again.",
                [["You should flag this risk early.", "你应该尽早标出这个风险。"], ["We could split it into two phases.", "我们可以把它拆成两个阶段。"]],
                [Q("You ___ want to loop in legal before Friday.", ["should", "might", "must", "are"], 1, "might want to 是最委婉的建议说法。"),
                 Q("We ___ deliver a shorter version first.", ["should", "are", "do", "have"], 0, "should + 动词原形。")])
            ],
            L("项目同步会",
              [["PM", "Where are we on the launch deck?", "发布材料进展到哪了？"],
               ["Designer", "I've finished the visuals. I still need feedback on the flow.", "视觉部分完成了，流程图还需要反馈。"],
               ["PM", "Let's prioritize the flow today. Could you send a draft by four?", "今天优先流程图。四点前能发草稿吗？"],
               ["Designer", "I might need until five — I have a client call at three.", "可能要五点，我三点有个客户电话。"],
               ["PM", "Five works. I'll push the deadline and flag it in the notes.", "五点可以。我会把截止时间往后挪，并写进记录。"]],
              [Q("设计稿还缺什么？", ["Visuals", "Flow feedback", "Client approval", "Budget"], 1, "need feedback on the flow。"),
               Q("PM 如何处理时间冲突？", ["Canceled the call", "Pushed the deadline", "Added a designer", "Moved the meeting"], 1, "I'll push the deadline。")]),
            [S("I've finished the visuals, but I still need feedback on the flow.", "", "视觉部分我已完成，但流程图还需要反馈。", "have finished 轻读，still need 重读。"),
             S("You might want to flag this risk early.", "", "你也许该尽早标出这个风险。", "might want to 连读，语气放软。"),
             S("Could we split this into two phases?", "", "我们能把它拆成两个阶段吗？", "句尾上扬，表示协商。")]
          ),
          U("u2", "观点表达", "Opinions",
            "有条件地同意，有依据地反对。",
            [
              W("perspective", "/pəˈspektɪv/", "n. 视角；观点", "From my perspective, the risk is manageable.", "在我看来，这个风险可控。"),
              W("evidence", "/ˈevɪdəns/", "n. 证据", "There is little evidence for that claim.", "那个说法几乎没有证据。"),
              W("convince", "/kənˈvɪns/", "v. 说服；使信服", "The data convinced the team to wait.", "数据说服了团队再等等。"),
              W("compromise", "/ˈkɒmprəmaɪz/", "n. 折中方案；v. 妥协", "We found a compromise on pricing.", "我们在价格上找到了折中方案。"),
              W("arguably", "/ˈɑːɡjuəbli/", "adv. 可以说；大概", "This is arguably the hardest part.", "这可以说是最难的部分。"),
              W("nuance", "/ˈnjuːɑːns/", "n. 细微差别", "The translation loses some nuance.", "这个翻译丢失了一些细微差别。")
            ],
            [
              G("第一条件句与第二条件句",
                "第一条件句：if + 一般现在时，主句用 will（真实可能）；第二条件句：if + 一般过去时，主句用 would（假设、不真实）。",
                "If we cut the price, we will lose margin. / If I were you, I would wait.",
                [["If we launch now, we will miss the holiday traffic.", "如果现在上线，我们会错过假期流量。"], ["If I had more budget, I would test two versions.", "如果预算更多，我会测试两个版本。"]],
                [Q("If we ___ the scope, the team will burn out.", ["expand", "expands", "expanded", "expanding"], 0, "if 从句用一般现在时表将来。"),
                 Q("If I ___ you, I would ask for more evidence.", ["am", "was", "were", "be"], 2, "虚拟语气中 be 动词统一用 were。")]),
              G("让步与转折：although / while / that said",
                "although、while 引导让步从句；that said 用于句首，表示“话虽如此”，是口语与写作中自然的转折。",
                "Although the data is thin, the trend is clear.",
                [["While I agree with the goal, the timeline worries me.", "我同意目标，但时间线让我担心。"], ["That said, the sample size is small.", "话虽如此，样本量偏小。"]],
                [Q("___ the plan is solid, the budget is unclear.", ["Although", "Despite", "However", "Because of"], 0, "Although + 完整从句。"),
                 Q("___ said, we still need more data.", ["That", "This", "It", "As"], 0, "That said 为固定转折表达。")])
            ],
            L("两种立场的讨论",
              [["Iris", "I think we should ship the beta now.", "我认为我们应该现在就发布测试版。"],
               ["Sam", "While I agree with the goal, the onboarding is still rough.", "我同意目标，但新手引导还很粗糙。"],
               ["Iris", "If we wait, we'll miss the conference.", "如果等下去，会错过大会。"],
               ["Sam", "That said, a rough first impression is hard to undo.", "话虽如此，糟糕的第一印象很难挽回。"],
               ["Iris", "Fair. What if we ship to 200 users first?", "有道理。要不先开放给 200 个用户？"],
               ["Sam", "That's a compromise I can defend.", "这个折中方案我能接受。"]],
              [Q("Sam 的核心顾虑是什么？", ["Budget", "Onboarding quality", "Conference timing", "Pricing"], 1, "onboarding is still rough。"),
               Q("最终提出的方案是？", ["Ship to everyone", "Wait a year", "Limit to 200 users", "Cancel the beta"], 2, "先开放给 200 个用户。")]),
            [S("While I agree with the goal, the timeline worries me.", "", "我同意目标，但时间线让我担心。", "While 从句轻读，worries 重读。"),
             S("If we wait, we'll miss the conference.", "", "如果等下去，我们会错过大会。", "条件句降调，主句坚定。"),
             S("That said, a rough first impression is hard to undo.", "", "话虽如此，糟糕的第一印象很难挽回。", "That said 之后停半拍。")]
          )
        ]
      },
      {
        id: "B2",
        title: "论证与叙事",
        meta: "CEFR B2 · 高阶",
        brief: "读懂媒体的框架，写出有边界的论证。",
        units: [
          U("u1", "媒体与叙事", "Media & Narrative",
            "识别措辞如何塑造事实，并用强调句与虚拟语气回应。",
            [
              W("bias", "/ˈbaɪəs/", "n. 偏见；偏向", "The report shows a clear bias toward one side.", "这篇报道明显偏向一方。"),
              W("headline", "/ˈhedlaɪn/", "n. 新闻标题", "The headline oversimplifies a complex study.", "标题把复杂研究过度简化了。"),
              W("narrative", "/ˈnærətɪv/", "n. 叙事；说法", "A single narrative rarely tells the whole story.", "单一叙事很少能讲清全貌。"),
              W("credibility", "/ˌkredəˈbɪləti/", "n. 可信度", "Anonymous sources weaken credibility.", "匿名信源会削弱可信度。"),
              W("amplify", "/ˈæmplɪfaɪ/", "v. 放大；增强", "Platforms amplify what triggers emotions.", "平台会放大能引发情绪的内容。"),
              W("framing", "/ˈfreɪmɪŋ/", "n. 框架设定；措辞方式", "Framing shapes how readers interpret facts.", "框架设定影响读者如何解读事实。")
            ],
            [
              G("强调句与否定倒装",
                "It is … that … 用来强调句中某一成分；否定副词（Not only / Rarely / Little）置于句首时，主句要部分倒装。",
                "It is the framing that shapes perception. / Not only did they retract it, they apologized.",
                [["It was the headline, not the data, that spread fastest.", "传播最快的是标题，而不是数据。"], ["Rarely have readers questioned the source.", "读者很少质疑信息来源。"]],
                [Q("It was the editor ___ approved the cover.", ["who", "which", "what", "whose"], 0, "强调人用 who（或 that）。"),
                 Q("Not only ___ the claim false, it was repeated.", ["was", "it was", "was it", "it is"], 2, "Not only 置于句首要部分倒装。")]),
              G("虚拟语气：would have done",
                "对过去的假设：if 从句用 had + 过去分词，主句用 would have + 过去分词。省略 if 时把 had 提前。",
                "If they had checked, they would have caught the error.",
                [["If the fact-checker had been consulted, the piece would have run differently.", "如果当时咨询了事实核查员，这篇报道会完全不同。"], ["Had we known, we would have waited.", "早知道的话，我们就会等了。"]],
                [Q("If they ___ the source, they would have seen the conflict.", ["checked", "had checked", "check", "were checking"], 1, "与过去事实相反：had + 过去分词。"),
                 Q("Had she asked, we ___ have helped.", ["will", "would", "had", "did"], 1, "省略 if 的倒装条件句，主句用 would have。")])
            ],
            L("编辑部的争论",
              [["Editor", "The headline says the drug \"cures\" anxiety. That's too strong.", "标题写这药“治愈”焦虑，这太绝对了。"],
               ["Writer", "It's what the press release says.", "新闻稿就是这么写的。"],
               ["Editor", "If we had run a fact-check, we would have caught that. Change it to \"may ease\".", "如果做了事实核查，就会发现这个问题。改成“或可缓解”。"],
               ["Writer", "Fine. Should we add the sample size?", "好。要不要加上样本量？"],
               ["Editor", "Yes — framing matters more than the quote.", "要——措辞比引语更重要。"]],
              [Q("编辑要求如何修改标题？", ["删掉标题", "改为 may ease", "加上引号", "延后发布"], 1, "Change it to \"may ease\"。"),
               Q("编辑认为什么更重要？", ["引语", "样本", "措辞框架", "发布时间"], 2, "framing matters more than the quote。")]),
            [S("It was the headline, not the data, that spread fastest.", "", "传播最快的是标题，而不是数据。", "It was … that 结构，headline 与 data 对比重读。"),
             S("If they had checked the source, they would have caught it.", "", "如果当时核查了来源，他们就会发现。", "had checked 轻快，would have caught 收稳。"),
             S("Framing matters more than the quote.", "", "措辞比引语更重要。", "matters 重读，句尾降调。")]
          ),
          U("u2", "学术论证", "Academic Argument",
            "用名词化与限定语，把结论说得既有力又准确。",
            [
              W("hypothesis", "/haɪˈpɒθəsɪs/", "n. 假设", "The hypothesis was tested on 400 participants.", "该假设在 400 名参与者身上得到检验。"),
              W("correlation", "/ˌkɒrəˈleɪʃn/", "n. 相关性", "Correlation is not causation.", "相关不等于因果。"),
              W("empirical", "/ɪmˈpɪrɪkl/", "adj. 实证的；经验的", "We need empirical support, not intuition.", "我们需要实证支持，而不是直觉。"),
              W("replicate", "/ˈreplɪkeɪt/", "v. 复现；复制", "Two labs failed to replicate the result.", "两个实验室都没能复现该结果。"),
              W("caveat", "/ˈkæviæt/", "n. 注意事项；限定条件", "One caveat: the sample skewed young.", "需注意一点：样本偏年轻。"),
              W("synthesize", "/ˈsɪnθəsaɪz/", "v. 综合；整合", "The review synthesizes forty studies.", "该综述整合了四十项研究。")
            ],
            [
              G("名词化：让论证更紧凑",
                "把动词或形容词转成名词，可提高学术写作的信息密度：fail → failure，assume → assumption。",
                "The failure to replicate suggests publication bias.",
                [["Their reliance on self-reported data limits the conclusion.", "对自报数据的依赖限制了结论。"], ["The assumption of linearity is rarely tested.", "线性假设很少被检验。"]],
                [Q("Their ___ to replicate the study raised concerns.", ["fail", "failure", "failed", "failing"], 1, "需要名词作主语，用 failure。"),
                 Q("The ___ of the sample was not discussed.", ["skew", "skewed", "skews", "skewing"], 0, "the + 名词，用 skew。")]),
              G("限定语：albeit / insofar as / provided that",
                "albeit + 形容词或短语（虽然）；insofar as（就……而言）；provided that（只要）——给结论加上精确边界。",
                "The effect holds, albeit weakly, insofar as the sample is representative.",
                [["The result is robust, albeit limited to adults.", "结果稳健，尽管仅限于成年人。"], ["The model works, provided that inputs are clean.", "只要输入干净，模型就有效。"]],
                [Q("The finding is significant, ___ modest in size.", ["although", "albeit", "however", "despite"], 1, "albeit 直接接形容词。"),
                 Q("The method is valid ___ the data are unbiased.", ["provided that", "even if", "unless", "whereas"], 0, "provided that 表条件。")])
            ],
            L("研究汇报",
              [["Lead", "Our hypothesis was that sleep predicts retention.", "我们的假设是睡眠预测记忆保持。"],
               ["Reviewer", "And the correlation?", "相关性如何？"],
               ["Lead", "r equals .42, significant — but only in the younger group.", "r = .42，显著，但只出现在较年轻的组。"],
               ["Reviewer", "One caveat: did you control for study time?", "一个疑问：你控制学习时长了吗？"],
               ["Lead", "We did. Albeit weakly, the effect holds. Two labs replicated it.", "控制了。效应依然成立，虽然较弱。两个实验室复现了结果。"]],
              [Q("效应只在哪个群体显著？", ["All ages", "Younger group", "Older group", "Control group"], 1, "only in the younger group。"),
               Q("评审提出的关键问题是？", ["样本量", "是否控制学习时长", "统计方法", "发表期刊"], 1, "did you control for study time。")]),
            [S("The effect holds, albeit weakly, insofar as the sample is representative.", "", "该效应成立，虽然较弱，前提是样本具有代表性。", "albeit 后稍顿，insofar as 连读。"),
             S("Correlation is not causation — we need to replicate this.", "", "相关不等于因果，我们需要复现。", "破折号处停顿，replicate 重读。")]
          )
        ]
      }
    ]
  };
})();
