/* 英检 3 级常考语法，不跟某一篇课文走。课文里出现的点写在各篇数据文件的 grammar 里。 */
(function (root) {
  function ex(en, zh) { return { en: en, zh: zh }; }
  function choice(q, choices, answer) { return { type: "choice", q: q, choices: choices, answer: answer }; }
  function reveal(q, answer) { return { type: "reveal", q: q, answer: answer }; }
  root.YUKI_GRAMMAR_REF = [
    {
      id: "present-simple",
      title: "一般现在时",
      explain: "说习惯、经常做的事，或一直如此的事实，用一般现在时。I、you、we、they 后面用动词原形。he、she、it 后面，多数动词加 -s；以 s、x、ch、sh、o 结尾加 -es。",
      examples: [
        ex("I play tennis on Sunday.", "我星期天打网球。"),
        ex("She walks to school.", "她走路去上学。"),
        ex("The shop opens at nine.", "商店九点开门。")
      ],
      quiz: [
        choice("He ___ TV every evening.", ["watches", "watch", "watched"], 0),
        reveal("My sister ___ (study) English every day.", "studies")
      ]
    },
    {
      id: "present-continuous",
      title: "现在进行时",
      explain: "说现在正在做的事，用 am / is / are + 动词 -ing。I 用 am，he / she / it 用 is，you / we / they 用 are。",
      examples: [
        ex("I am reading a book now.", "我现在正在看书。"),
        ex("She is playing the piano.", "她正在弹钢琴。"),
        ex("They are eating lunch.", "他们正在吃午饭。")
      ],
      quiz: [
        choice("Look! The boys ___ soccer.", ["are playing", "plays", "played"], 0),
        reveal("She ___ (play) the piano now.", "is playing")
      ]
    },
    {
      id: "past-simple",
      title: "一般过去时",
      explain: "说过去发生、已经结束的事，用一般过去时。很多动词加 -ed。go、see、eat 要记自己的过去式：went、saw、ate。",
      examples: [
        ex("I visited my grandmother yesterday.", "我昨天去看了奶奶。"),
        ex("She watched a movie last night.", "她昨晚看了一部电影。"),
        ex("We went to the zoo on Sunday.", "我们星期天去了动物园。")
      ],
      quiz: [
        choice("They ___ to the park yesterday.", ["went", "go", "goes"], 0),
        reveal("I ___ (see) a rainbow yesterday.", "saw")
      ]
    },
    {
      id: "past-continuous",
      title: "过去进行时",
      explain: "说过去某个时刻正在做的事，用 was / were + 动词 -ing。I、he、she、it 用 was，you、we、they 用 were。",
      examples: [
        ex("I was doing my homework at eight.", "八点时我正在做作业。"),
        ex("She was reading when I called.", "我打电话时她正在看书。"),
        ex("They were playing soccer then.", "那时他们正在踢足球。")
      ],
      quiz: [
        choice("I ___ TV at seven last night.", ["was watching", "watch", "am watching"], 0),
        reveal("They ___ (play) soccer then.", "were playing")
      ]
    },
    {
      id: "future",
      title: "一般将来时",
      explain: "说以后要做的事，可以用 will + 动词原形，也可以用 be going to + 动词原形。will 常表示临时决定或预测。be going to 常表示已经有的打算。",
      examples: [
        ex("I will call you tomorrow.", "我明天会给你打电话。"),
        ex("It will be sunny tomorrow.", "明天会是晴天。"),
        ex("I am going to visit the museum.", "我打算去参观博物馆。")
      ],
      quiz: [
        choice("She ___ a doctor.", ["is going to be", "is going be", "going to be"], 0),
        reveal("I ___ (help) you tomorrow.", "will help（也可以说 am going to help）")
      ]
    },
    {
      id: "present-perfect",
      title: "现在完成时",
      explain: "现在完成时是 have / has + 过去分词。I、you、we、they 用 have，he、she、it 用 has。它常用来表示刚刚做完（just）、已经做了（already）、还没做（yet），或到现在为止的经历（ever / never）。",
      examples: [
        ex("I have just finished my homework.", "我刚刚做完作业。"),
        ex("She has never been to Kyoto.", "她从没去过京都。"),
        ex("Have you eaten lunch yet?", "你吃过午饭了吗？")
      ],
      quiz: [
        choice("He ___ the letter already.", ["has written", "have wrote", "has wrote"], 0),
        reveal("I ___ just ___ (finish) my homework.", "have just finished")
      ]
    },
    {
      id: "comparison",
      title: "比较级和最高级",
      explain: "短的形容词，比较级一般加 -er，最高级加 -est，最高级前面加 the。长的形容词用 more 和 the most。比两个用比较级，三个或更多用最高级。",
      examples: [
        ex("This bag is bigger than that one.", "这个包比那个大。"),
        ex("She is the tallest in her class.", "她是班上最高的。"),
        ex("This book is more interesting than that one.", "这本书比那本有趣。")
      ],
      quiz: [
        choice("Tom is ___ than Ken.", ["taller", "tallest", "more tall"], 0),
        reveal("This is ___ story in the book. (interesting)", "the most interesting")
      ]
    },
    {
      id: "infinitive",
      title: "不定式 to + 动词",
      explain: "to + 动词原形叫不定式。want to、hope to、decide to 后面常用它。它也可以表示目的，意思是「为了做某事」。",
      examples: [
        ex("I want to be a teacher.", "我想当老师。"),
        ex("She decided to study English.", "她决定学英语。"),
        ex("He went to the library to read.", "他去图书馆是为了看书。")
      ],
      quiz: [
        choice("I hope ___ you soon.", ["to see", "seeing", "see"], 0),
        reveal("She went to the shop ___ (buy) milk.", "to buy")
      ]
    },
    {
      id: "gerund",
      title: "动名词 -ing",
      explain: "动词 -ing 放在 enjoy、finish 这类词后面，或放在句首当主语时，叫动名词。它看起来像进行时，但这里是把一件事当成名词。",
      examples: [
        ex("I enjoy swimming.", "我喜欢游泳。"),
        ex("She finished reading the book.", "她读完了那本书。"),
        ex("Playing soccer is fun.", "踢足球很有趣。")
      ],
      quiz: [
        choice("He enjoys ___ pictures.", ["drawing", "to draw", "draw"], 0),
        reveal("___ (read) is my hobby.", "Reading")
      ]
    },
    {
      id: "passive",
      title: "被动语态",
      explain: "想说「某件事被做了」，而不强调是谁做的，用被动语态：be + 过去分词。说现在用 is / are，说过去用 was / were。做这件事的人可以用 by 引出来。",
      examples: [
        ex("English is spoken in many countries.", "许多国家说英语。"),
        ex("This picture was drawn by my sister.", "这幅画是我姐姐画的。"),
        ex("The windows are cleaned every day.", "窗户每天都有人擦。")
      ],
      quiz: [
        choice("This song ___ by many people.", ["is loved", "loves", "loved"], 0),
        reveal("The letter ___ (write) yesterday.", "was written")
      ]
    },
    {
      id: "modal",
      title: "情态动词",
      explain: "can、must、should、may 后面直接加动词原形，不加 -s，也不加 to。can 是「能、可以」，must 是「必须」，should 是「应该」，may 是「可以、也许」。have to 也表示「必须」，但 have 要跟着人称变。",
      examples: [
        ex("I can swim.", "我会游泳。"),
        ex("You must do your homework.", "你必须做作业。"),
        ex("You should see a doctor.", "你应该去看医生。")
      ],
      quiz: [
        choice("She ___ speak English.", ["can", "cans", "can to"], 0),
        reveal("You ___ finish your homework. (必须)", "must finish")
      ]
    },
    {
      id: "there-is",
      title: "There is / There are",
      explain: "说某个地方有某样东西，一个用 There is，两个或更多用 There are。先说东西，再说地点。",
      examples: [
        ex("There is a library near the station.", "车站附近有一个图书馆。"),
        ex("There are two parks in our town.", "我们镇上有两个公园。"),
        ex("There is some water in the bottle.", "瓶子里有一些水。")
      ],
      quiz: [
        choice("___ three students in the classroom.", ["There are", "There is", "They are"], 0),
        reveal("___ a hospital near my house.", "There is")
      ]
    },
    {
      id: "conjunction",
      title: "when / if / because",
      explain: "when 是「当……的时候」，if 是「如果」，because 是「因为」。它们把前后两小句连起来。if 说到将来可能发生的事时，if 这一边用一般现在时，另一边用 will。",
      examples: [
        ex("I was reading when she called.", "她打电话来时我正在看书。"),
        ex("If it is sunny tomorrow, we will go to the park.", "如果明天晴天，我们就去公园。"),
        ex("I stayed home because I was tired.", "我因为累，所以待在家里。")
      ],
      quiz: [
        choice("I like this book ___ it is interesting.", ["because", "but", "or"], 0),
        reveal("If it ___ (rain) tomorrow, I will stay home.", "rains")
      ]
    },
    {
      id: "relative",
      title: "who / which / that",
      explain: "用 who、which、that 把人或物说得更清楚。who 指人，which 指物，that 人和物都可以。它紧跟在要说明的那个词后面。",
      examples: [
        ex("The boy who is running is my brother.", "正在跑的那个男孩是我弟弟。"),
        ex("This is the book which I bought yesterday.", "这是我昨天买的那本书。"),
        ex("She is a teacher that everyone likes.", "她是一个人人都喜欢的老师。")
      ],
      quiz: [
        choice("The girl ___ plays the piano is my friend.", ["who", "which", "where"], 0),
        reveal("This is the bag ___ I want. (用 which)", "which")
      ]
    }
  ];
})(typeof window !== "undefined" ? window : globalThis);
