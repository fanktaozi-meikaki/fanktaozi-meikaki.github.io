/* 英检 3 级常见词，不跟某一篇课文走。课文里的词在各篇数据文件的 words 里。 */
(function (root) {
  root.YUKI_VOCAB_REF = [
    { theme: "学校", words: [
      { w: "school", ipa: "/skuːl/", pos: "n.", zh: "学校", ex: "I go to school by bus.", exzh: "我坐公共汽车去上学。" },
      { w: "teacher", ipa: "/ˈtiːtʃə/", pos: "n.", zh: "老师", ex: "Our teacher is very kind.", exzh: "我们的老师很和蔼。" },
      { w: "student", ipa: "/ˈstjuːdənt/", pos: "n.", zh: "学生", ex: "She is a student at my school.", exzh: "她是我们学校的学生。" },
      { w: "classroom", ipa: "/ˈklɑːsruːm/", pos: "n.", zh: "教室", ex: "The classroom is clean.", exzh: "教室很干净。" },
      { w: "homework", ipa: "/ˈhəʊmwɜːk/", pos: "n.", zh: "家庭作业", ex: "I do my homework after dinner.", exzh: "我晚饭后做作业。" },
      { w: "subject", ipa: "/ˈsʌbdʒɪkt/", pos: "n.", zh: "科目", ex: "English is my favourite subject.", exzh: "英语是我最喜欢的科目。" },
      { w: "test", ipa: "/test/", pos: "n.", zh: "测验", ex: "We have an English test tomorrow.", exzh: "我们明天有英语测验。" },
      { w: "library", ipa: "/ˈlaɪbrəri/", pos: "n.", zh: "图书馆", ex: "I sometimes study in the library.", exzh: "我有时在图书馆学习。" }
    ]},
    { theme: "家人", words: [
      { w: "family", ipa: "/ˈfæməli/", pos: "n.", zh: "家；家庭", ex: "There are four people in my family.", exzh: "我家有四口人。" },
      { w: "father", ipa: "/ˈfɑːðə/", pos: "n.", zh: "父亲", ex: "My father cooks dinner.", exzh: "我爸爸做晚饭。" },
      { w: "mother", ipa: "/ˈmʌðə/", pos: "n.", zh: "母亲", ex: "My mother is a teacher.", exzh: "我妈妈是老师。" },
      { w: "parents", ipa: "/ˈpeərənts/", pos: "n.", zh: "父母", ex: "My parents are kind.", exzh: "我的父母很和蔼。" },
      { w: "brother", ipa: "/ˈbrʌðə/", pos: "n.", zh: "兄弟", ex: "I have one brother.", exzh: "我有一个兄弟。" },
      { w: "sister", ipa: "/ˈsɪstə/", pos: "n.", zh: "姐妹", ex: "My sister likes music.", exzh: "我姐姐喜欢音乐。" },
      { w: "grandfather", ipa: "/ˈɡrænfɑːðə/", pos: "n.", zh: "祖父；外祖父", ex: "My grandfather tells good stories.", exzh: "我爷爷会讲好听的故事。" },
      { w: "grandmother", ipa: "/ˈɡrænmʌðə/", pos: "n.", zh: "祖母；外祖母", ex: "My grandmother makes cake.", exzh: "我奶奶会做蛋糕。" }
    ]},
    { theme: "爱好", words: [
      { w: "hobby", ipa: "/ˈhɒbi/", pos: "n.", zh: "爱好", ex: "My hobby is reading.", exzh: "我的爱好是读书。" },
      { w: "sport", ipa: "/spɔːt/", pos: "n.", zh: "运动", ex: "Soccer is a popular sport.", exzh: "足球是一项受欢迎的运动。" },
      { w: "soccer", ipa: "/ˈsɒkə/", pos: "n.", zh: "足球", ex: "We play soccer after school.", exzh: "我们放学后踢足球。" },
      { w: "music", ipa: "/ˈmjuːzɪk/", pos: "n.", zh: "音乐", ex: "I listen to music every day.", exzh: "我每天听音乐。" },
      { w: "piano", ipa: "/piˈænəʊ/", pos: "n.", zh: "钢琴", ex: "She can play the piano.", exzh: "她会弹钢琴。" },
      { w: "movie", ipa: "/ˈmuːvi/", pos: "n.", zh: "电影", ex: "We watched a movie on Sunday.", exzh: "我们星期天看了一部电影。" },
      { w: "draw", ipa: "/drɔː/", pos: "v.", zh: "画", ex: "I like to draw pictures.", exzh: "我喜欢画画。" },
      { w: "swim", ipa: "/swɪm/", pos: "v.", zh: "游泳", ex: "I swim in the sea in summer.", exzh: "我夏天在海里游泳。" }
    ]},
    { theme: "食物", words: [
      { w: "breakfast", ipa: "/ˈbrekfəst/", pos: "n.", zh: "早餐", ex: "I eat breakfast at seven.", exzh: "我七点吃早餐。" },
      { w: "lunch", ipa: "/lʌntʃ/", pos: "n.", zh: "午餐", ex: "We have lunch at school.", exzh: "我们在学校吃午饭。" },
      { w: "dinner", ipa: "/ˈdɪnə/", pos: "n.", zh: "晚餐", ex: "Dinner is ready.", exzh: "晚饭好了。" },
      { w: "bread", ipa: "/bred/", pos: "n.", zh: "面包", ex: "I eat bread for breakfast.", exzh: "我早餐吃面包。" },
      { w: "rice", ipa: "/raɪs/", pos: "n.", zh: "米饭", ex: "I eat rice for dinner.", exzh: "我晚饭吃米饭。" },
      { w: "vegetable", ipa: "/ˈvedʒtəbl/", pos: "n.", zh: "蔬菜", ex: "Vegetables are good for you.", exzh: "蔬菜对你有好处。" },
      { w: "fruit", ipa: "/fruːt/", pos: "n.", zh: "水果", ex: "Apples are my favourite fruit.", exzh: "苹果是我最喜欢的水果。" },
      { w: "delicious", ipa: "/dɪˈlɪʃəs/", pos: "adj.", zh: "好吃的", ex: "This cake is delicious.", exzh: "这个蛋糕很好吃。" }
    ]},
    { theme: "出行", words: [
      { w: "station", ipa: "/ˈsteɪʃn/", pos: "n.", zh: "车站", ex: "The station is near my house.", exzh: "车站离我家很近。" },
      { w: "train", ipa: "/treɪn/", pos: "n.", zh: "火车", ex: "I take the train to school.", exzh: "我坐火车去上学。" },
      { w: "bus", ipa: "/bʌs/", pos: "n.", zh: "公共汽车", ex: "This bus goes to the park.", exzh: "这路公共汽车去公园。" },
      { w: "ticket", ipa: "/ˈtɪkɪt/", pos: "n.", zh: "票", ex: "I bought a ticket at the station.", exzh: "我在车站买了一张票。" },
      { w: "map", ipa: "/mæp/", pos: "n.", zh: "地图", ex: "We used a map on the trip.", exzh: "旅行时我们用了地图。" },
      { w: "hotel", ipa: "/həʊˈtel/", pos: "n.", zh: "旅馆", ex: "The hotel is by the sea.", exzh: "旅馆在海边。" },
      { w: "trip", ipa: "/trɪp/", pos: "n.", zh: "旅行", ex: "Our school trip was fun.", exzh: "我们的学校旅行很有趣。" },
      { w: "arrive", ipa: "/əˈraɪv/", pos: "v.", zh: "到达", ex: "We arrived at the station at noon.", exzh: "我们中午到了车站。" }
    ]},
    { theme: "时间与天气", words: [
      { w: "morning", ipa: "/ˈmɔːnɪŋ/", pos: "n.", zh: "早晨", ex: "I get up at seven in the morning.", exzh: "我早上七点起床。" },
      { w: "afternoon", ipa: "/ˌɑːftəˈnuːn/", pos: "n.", zh: "下午", ex: "We play soccer in the afternoon.", exzh: "我们下午踢足球。" },
      { w: "yesterday", ipa: "/ˈjestədeɪ/", pos: "adv.", zh: "昨天", ex: "I was tired yesterday.", exzh: "我昨天很累。" },
      { w: "tomorrow", ipa: "/təˈmɒrəʊ/", pos: "adv.", zh: "明天", ex: "I will see you tomorrow.", exzh: "我明天见你。" },
      { w: "weather", ipa: "/ˈweðə/", pos: "n.", zh: "天气", ex: "The weather is nice today.", exzh: "今天天气很好。" },
      { w: "sunny", ipa: "/ˈsʌni/", pos: "adj.", zh: "晴朗的", ex: "It is sunny today.", exzh: "今天是晴天。" },
      { w: "rainy", ipa: "/ˈreɪni/", pos: "adj.", zh: "下雨的", ex: "It was rainy yesterday.", exzh: "昨天下雨了。" },
      { w: "cold", ipa: "/kəʊld/", pos: "adj.", zh: "冷的", ex: "It is cold in January.", exzh: "一月很冷。" }
    ]},
    { theme: "心情", words: [
      { w: "happy", ipa: "/ˈhæpi/", pos: "adj.", zh: "高兴的", ex: "I am happy to see you.", exzh: "见到你我很高兴。" },
      { w: "sad", ipa: "/sæd/", pos: "adj.", zh: "伤心的", ex: "She looks sad.", exzh: "她看起来很伤心。" },
      { w: "angry", ipa: "/ˈæŋɡri/", pos: "adj.", zh: "生气的", ex: "He was angry with me.", exzh: "他生我的气。" },
      { w: "tired", ipa: "/ˈtaɪəd/", pos: "adj.", zh: "累的", ex: "I am tired after the game.", exzh: "比赛后我很累。" },
      { w: "excited", ipa: "/ɪkˈsaɪtɪd/", pos: "adj.", zh: "兴奋的", ex: "We are excited about the trip.", exzh: "我们为这次旅行感到兴奋。" },
      { w: "worried", ipa: "/ˈwʌrid/", pos: "adj.", zh: "担心的", ex: "She is worried about the test.", exzh: "她担心这次测验。" },
      { w: "surprised", ipa: "/səˈpraɪzd/", pos: "adj.", zh: "惊讶的", ex: "I was surprised at the news.", exzh: "我听到这个消息很惊讶。" },
      { w: "afraid", ipa: "/əˈfreɪd/", pos: "adj.", zh: "害怕的", ex: "I am afraid of dogs.", exzh: "我害怕狗。" }
    ]},
    { theme: "常用动词", words: [
      { w: "go", ipa: "/ɡəʊ/", pos: "v.", zh: "去", ex: "I go to the library on Saturday.", exzh: "我星期六去图书馆。" },
      { w: "come", ipa: "/kʌm/", pos: "v.", zh: "来", ex: "Please come to my house.", exzh: "请来我家。" },
      { w: "see", ipa: "/siː/", pos: "v.", zh: "看见", ex: "I can see the sea.", exzh: "我能看见海。" },
      { w: "listen", ipa: "/ˈlɪsn/", pos: "v.", zh: "听", ex: "Listen to the teacher.", exzh: "听老师讲。" },
      { w: "speak", ipa: "/spiːk/", pos: "v.", zh: "说", ex: "She speaks English well.", exzh: "她英语说得好。" },
      { w: "ask", ipa: "/ɑːsk/", pos: "v.", zh: "问", ex: "May I ask a question?", exzh: "我可以问一个问题吗？" },
      { w: "think", ipa: "/θɪŋk/", pos: "v.", zh: "想；认为", ex: "I think this book is interesting.", exzh: "我觉得这本书有趣。" },
      { w: "want", ipa: "/wɒnt/", pos: "v.", zh: "想要", ex: "I want to be a teacher.", exzh: "我想当老师。" },
      { w: "help", ipa: "/help/", pos: "v.", zh: "帮助", ex: "Can you help me?", exzh: "你能帮我吗？" },
      { w: "make", ipa: "/meɪk/", pos: "v.", zh: "做；制作", ex: "My mother makes breakfast.", exzh: "我妈妈做早餐。" }
    ]},
    { theme: "常用形容词", words: [
      { w: "big", ipa: "/bɪɡ/", pos: "adj.", zh: "大的", ex: "This is a big park.", exzh: "这是一个大公园。" },
      { w: "small", ipa: "/smɔːl/", pos: "adj.", zh: "小的", ex: "I have a small bag.", exzh: "我有一个小包。" },
      { w: "new", ipa: "/njuː/", pos: "adj.", zh: "新的", ex: "I have a new dictionary.", exzh: "我有一本新词典。" },
      { w: "old", ipa: "/əʊld/", pos: "adj.", zh: "旧的；年老的", ex: "This is an old photo.", exzh: "这是一张旧照片。" },
      { w: "easy", ipa: "/ˈiːzi/", pos: "adj.", zh: "容易的", ex: "This question is easy.", exzh: "这道题很容易。" },
      { w: "difficult", ipa: "/ˈdɪfɪkəlt/", pos: "adj.", zh: "困难的", ex: "The test was difficult.", exzh: "测验很难。" },
      { w: "important", ipa: "/ɪmˈpɔːtnt/", pos: "adj.", zh: "重要的", ex: "Breakfast is important.", exzh: "早餐很重要。" },
      { w: "interesting", ipa: "/ˈɪntrəstɪŋ/", pos: "adj.", zh: "有趣的", ex: "The story is interesting.", exzh: "这个故事很有趣。" }
    ]},
    { theme: "场所", words: [
      { w: "park", ipa: "/pɑːk/", pos: "n.", zh: "公园", ex: "We walk in the park.", exzh: "我们在公园散步。" },
      { w: "hospital", ipa: "/ˈhɒspɪtl/", pos: "n.", zh: "医院", ex: "The hospital is near the station.", exzh: "医院在车站附近。" },
      { w: "restaurant", ipa: "/ˈrestrɒnt/", pos: "n.", zh: "餐馆", ex: "We had dinner at a restaurant.", exzh: "我们在餐馆吃了晚饭。" },
      { w: "museum", ipa: "/mjuˈziːəm/", pos: "n.", zh: "博物馆", ex: "The museum opens at nine.", exzh: "博物馆九点开门。" },
      { w: "zoo", ipa: "/zuː/", pos: "n.", zh: "动物园", ex: "I saw elephants at the zoo.", exzh: "我在动物园看到了大象。" },
      { w: "shop", ipa: "/ʃɒp/", pos: "n.", zh: "商店", ex: "I bought milk at the shop.", exzh: "我在商店买了牛奶。" },
      { w: "beach", ipa: "/biːtʃ/", pos: "n.", zh: "海滩", ex: "We swam at the beach.", exzh: "我们在海滩游泳了。" },
      { w: "town", ipa: "/taʊn/", pos: "n.", zh: "城镇", ex: "I live in a small town.", exzh: "我住在一个小镇。" }
    ]}
  ];
})(typeof window !== "undefined" ? window : globalThis);
