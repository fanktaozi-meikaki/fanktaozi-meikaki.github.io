/* 连读标记。find 是原文里相邻的两段（含词条花括号）；put 把中间的空格换成 {#id}。关标记时 {#id} 变回一个空格。 */
window.LINKS = [
{id:"l01",si:0,find:"Davies {amassed}",put:"Davies{#l01}{amassed}",type:"cv",title:"辅音连元音",say:"Davies amassed",sound:"/ˈdeɪvɪz‿əˈmæst/",zh:"Davies 以 /z/ 结尾，amassed 以元音开头。/z/ 直接滑进后面的元音，听起来像一个词。"},
{id:"l02",si:0,find:"one of",put:"one{#l02}of",type:"cv",title:"辅音连元音",say:"one of",sound:"/wʌn‿əv/",zh:"one 的 /n/ 连到 of 的弱读 /ə/ 上。of 在这里几乎只剩 /əv/。"},
{id:"l03",si:0,find:"collections of",put:"collections{#l03}of",type:"cv",title:"辅音连元音",say:"collections of",sound:"/kəˈlekʃənz‿əv/",zh:"复数 -s 读 /z/，后面 of 以元音开头，所以 /z/ 和 /ə/ 连在一起。"},
{id:"l04",si:0,find:"and early",put:"and{#l04}early",type:"cv",title:"辅音连元音",say:"and early",sound:"/ənd‿ˈɜːli/",zh:"and 的 /d/ 后面是元音，/d/ 会连到 early 上。and 本身常弱读成 /ənd/。"},
{id:"l05",si:0,find:"paintings in",put:"paintings{#l05}in",type:"cv",title:"辅音连元音",say:"paintings in",sound:"/ˈpeɪntɪŋz‿ɪn/",zh:"paintings 的 /z/ 连到 in 的 /ɪ/。"},

{id:"l06",si:1,find:"who {amassed}",put:"who{#l06}{amassed}",type:"w",title:"加音 /w/",say:"who amassed",sound:"/huː‿wəˈmæst/",zh:"who 以 /uː/ 结尾，amassed 以元音开头。中间会自然添一个轻 /w/，否则两个元音会断开。"},
{id:"l07",si:1,find:"fortune in",put:"fortune{#l07}in",type:"cv",title:"辅音连元音",say:"fortune in",sound:"/ˈfɔːtʃuːn‿ɪn/",zh:"fortune 的 /n/ 连到 in 的 /ɪ/。"},
{id:"l08",si:1,find:"{shipping} and",put:"{shipping}{#l08}and",type:"cv",title:"辅音连元音",say:"shipping and",sound:"/ˈʃɪpɪŋ‿ənd/",zh:"shipping 的 /ŋ/ 连到 and 的弱读元音 /ə/。"},
{id:"l09",si:1,find:"and {mining}",put:"and{#l09}{mining}",type:"elision",title:"省音：and 的 /d/",say:"and mining",sound:"/ən ˈmaɪnɪŋ/",zh:"and 后面是辅音 /m/ 时，/d/ 常常不读，只剩下 /ən/。"},
{id:"l10",si:1,find:"{mining} {industries}",put:"{mining}{#l10}{industries}",type:"cv",title:"辅音连元音",say:"mining industries",sound:"/ˈmaɪnɪŋ‿ˈɪndəstriz/",zh:"mining 的 /ŋ/ 连到 industries 的 /ɪ/。"},

{id:"l11",si:2,find:"came into",put:"came{#l11}into",type:"cv",title:"辅音连元音",say:"came into",sound:"/keɪm‿ˈɪntuː/",zh:"came 的 /m/ 连到 into 的 /ɪ/。"},
{id:"l12",si:2,find:"her {inheritance}",put:"her{#l12}{inheritance}",type:"r",title:"连读 /r/",say:"her inheritance",sound:"/hɜːr‿ɪnˈherɪtəns/",zh:"英音里 her 单独说不带 /r/。后面 inheritance 以元音开头，词尾的 r 就要读出来，把两个词连上。"},
{id:"l13",si:2,find:"said to",put:"said{#l13}to",type:"elision",title:"省音：/d/ 碰到 /t/",say:"said to",sound:"/ˈsed tə/",zh:"said 的 /d/ 和 to 的 /t/ 是同一部位，口语里 /d/ 常常被吞掉，to 弱读成 /tə/。"},
{id:"l14",si:2,find:"wealthiest unmarried",put:"wealthiest{#l14}unmarried",type:"cv",title:"辅音连元音",say:"wealthiest unmarried",sound:"/ˈwelθiɪst‿ʌnˈmærid/",zh:"wealthiest 的 /t/ 连到 unmarried 的 /ʌ/。"},
{id:"l15",si:2,find:"women in",put:"women{#l15}in",type:"cv",title:"辅音连元音",say:"women in",sound:"/ˈwɪmɪn‿ɪn/",zh:"women 的 /n/ 连到 in 的 /ɪ/。"},

{id:"l17",si:3,find:"{religious-upbringing} in",put:"{religious-upbringing}{#l17}in",type:"cv",title:"辅音连元音",say:"upbringing in",sound:"/ˈʌpbrɪŋɪŋ‿ɪn/",zh:"upbringing 的 /ŋ/ 连到 in。"},
{id:"l18",si:3,find:"sense of",put:"sense{#l18}of",type:"cv",title:"辅音连元音",say:"sense of",sound:"/sens‿əv/",zh:"sense 的 /s/ 连到 of 的 /ə/。"},
{id:"l19",si:3,find:"and they",put:"and{#l19}they",type:"elision",title:"省音：and 的 /d/",say:"and they",sound:"/ən ðeɪ/",zh:"they 以辅音开头，and 的 /d/ 通常不读。"},
{id:"l20",si:3,find:"their inheritance",put:"their{#l20}inheritance",type:"r",title:"连读 /r/",say:"their inheritance",sound:"/ðeər‿ɪnˈherɪtəns/",zh:"their 的 r 在元音前读出。"},
{id:"l22",si:3,find:"cultural and",put:"cultural{#l22}and",type:"cv",title:"辅音连元音",say:"cultural and",sound:"/ˈkʌltʃərəl‿ənd/",zh:"cultural 的 /l/ 连到 and 的弱读元音。"},

{id:"l23",si:4,find:"of art",put:"of{#l23}art",type:"cv",title:"辅音连元音",say:"of art",sound:"/əv‿ɑːt/",zh:"of 弱读成 /əv/，/v/ 连到 art 的 /ɑː/。"},
{id:"l24",si:4,find:"sisters’ education",put:"sisters’{#l24}education",type:"cv",title:"辅音连元音",say:"sisters' education",sound:"/ˈsɪstəz‿ˌedʒuˈkeɪʃən/",zh:"sisters’ 的 ’s 读 /z/，连到 education 的元音。"},

{id:"l25",si:5,find:"than academic",put:"than{#l25}academic",type:"cv",title:"辅音连元音",say:"than academic",sound:"/ðən‿ˌækəˈdemɪk/",zh:"than 常弱读 /ðən/，/n/ 连到 academic。"},
{id:"l26",si:5,find:"travelled {extensively}",put:"travelled{#l26}{extensively}",type:"cv",title:"辅音连元音",say:"travelled extensively",sound:"/ˈtrævəld‿ɪkˈstensɪvli/",zh:"travelled 的 /d/ 连到 extensively 的 /ɪ/。"},
{id:"l28",si:5,find:"visiting art",put:"visiting{#l28}art",type:"cv",title:"辅音连元音",say:"visiting art",sound:"/ˈvɪzɪtɪŋ‿ɑːt/",zh:"visiting 的 /ŋ/ 连到 art。"},
{id:"l29",si:5,find:"and making",put:"and{#l29}making",type:"elision",title:"省音：and 的 /d/",say:"and making",sound:"/ən ˈmeɪkɪŋ/",zh:"making 以辅音开头，and 的 /d/ 脱落。"},

{id:"l30",si:6,find:"{dates} of",put:"{dates}{#l30}of",type:"cv",title:"辅音连元音",say:"dates of",sound:"/deɪts‿əv/",zh:"dates 的 /s/ 连到 of 的 /ə/。"},
{id:"l31",si:6,find:"their inheritance",put:"their{#l31}inheritance",type:"r",title:"连读 /r/",say:"their inheritance",sound:"/ðeər‿ɪnˈherɪtəns/",zh:"和上一处一样：their 的 r 在元音前读出。"},

{id:"l32",si:7,find:"took advice",put:"took{#l32}advice",type:"cv",title:"辅音连元音",say:"took advice",sound:"/tʊk‿ədˈvaɪs/",zh:"took 的 /k/ 连到 advice 的 /ə/。"},
{id:"l33",si:7,find:"the art",put:"the{#l33}art",type:"j",title:"加音 /j/",say:"the art",sound:"/ði‿jɑːt/",zh:"the 在元音前读 /ðiː/，不是 /ðə/。/iː/ 和后面的元音之间会添一个轻 /j/。"},
{id:"l34",si:7,find:"brother of",put:"brother{#l34}of",type:"r",title:"连读 /r/",say:"brother of",sound:"/ˈbrʌðər‿əv/",zh:"brother 的 r 在 of 前读出。"},
{id:"l36",si:7,find:"was also",put:"was{#l36}also",type:"cv",title:"辅音连元音",say:"was also",sound:"/wəz‿ˈɔːlsəʊ/",zh:"was 的 /z/ 连到 also 的元音。"},
{id:"l37",si:7,find:"an art",put:"an{#l37}art",type:"cv",title:"辅音连元音",say:"an art",sound:"/ən‿ɑːt/",zh:"an 专门用在元音前，/n/ 连到 art。"},
{id:"l38",si:7,find:"and David",put:"and{#l38}David",type:"elision",title:"省音：and 的 /d/",say:"and David",sound:"/ən ˈdeɪvɪd/",zh:"David 以辅音开头，and 的 /d/ 不读。"},

{id:"l39",si:8,find:"long {assumed}",put:"long{#l39}{assumed}",type:"cv",title:"辅音连元音",say:"long assumed",sound:"/lɒŋ‿əˈsjuːmd/",zh:"long 的 /ŋ/ 连到 assumed。"},
{id:"l40",si:8,find:"nature of",put:"nature{#l40}of",type:"r",title:"连读 /r/",say:"nature of",sound:"/ˈneɪtʃər‿əv/",zh:"nature 的 r 在 of 前读出。"},
{id:"l41",si:8,find:"it has",put:"it{#l41}has",type:"elision",title:"省音：has 的 /h/",say:"it has",sound:"/ɪt‿əz/",zh:"has 在这里不重读，/h/ 常常脱落，只剩 /əz/，前面的 /t/ 就连到这个元音上。"},
{id:"l42",si:8,find:"been accepted",put:"been{#l42}accepted",type:"cv",title:"辅音连元音",say:"been accepted",sound:"/biːn‿əkˈseptɪd/",zh:"been 的 /n/ 连到 accepted 的 /ə/。"},
{id:"l43",si:8,find:"and Margaret",put:"and{#l43}Margaret",type:"elision",title:"省音：and 的 /d/",say:"and Margaret",sound:"/ən ˈmɑːɡrɪt/",zh:"Margaret 以辅音开头，and 的 /d/ 脱落。"},

{id:"l45",si:9,find:"for Old",put:"for{#l45}Old",type:"r",title:"连读 /r/",say:"for Old",sound:"/fər‿əʊld/",zh:"Old 以元音开头，for 的 r 要读。"},

{id:"l46",si:10,find:"they {initially}",put:"they{#l46}{initially}",type:"j",title:"加音 /j/",say:"they initially",sound:"/ðeɪ‿jɪˈnɪʃəli/",zh:"they 以 /eɪ/ 结尾，initially 以元音开头，中间加 /j/。"},
{id:"l47",si:10,find:"few {attempts}",put:"few{#l47}{attempts}",type:"w",title:"加音 /w/",say:"few attempts",sound:"/fjuː‿wəˈtempts/",zh:"few 以 /uː/ 结尾，attempts 以元音开头，中间加 /w/。"},
{id:"l48",si:10,find:"secure any",put:"secure{#l48}any",type:"r",title:"连读 /r/",say:"secure any",sound:"/sɪˈkjʊər‿eni/",zh:"secure 的 r 在 any 前读出。"},

{id:"l50",si:11,find:"their {income}",put:"their{#l50}{income}",type:"r",title:"连读 /r/",say:"their income",sound:"/ðeər‿ˈɪnkʌm/",zh:"their 的 r 连到 income。"},
{id:"l51",si:11,find:"{compared} to",put:"{compared}{#l51}to",type:"assim",title:"同化：/d/ 碰到 /t/",say:"compared to",sound:"/kəmˈpeəd tə/",zh:"compared 的 /d/ 和 to 的 /t/ 部位相同，口语里合成一次舌尖动作，to 弱读 /tə/。"},
{id:"l52",si:11,find:"fortunes of",put:"fortunes{#l52}of",type:"cv",title:"辅音连元音",say:"fortunes of",sound:"/ˈfɔːtʃuːnz‿əv/",zh:"fortunes 的 /z/ 连到 of。"},
{id:"l53",si:11,find:"of American",put:"of{#l53}American",type:"cv",title:"辅音连元音",say:"of American",sound:"/əv‿əˈmerɪkən/",zh:"of 的 /v/ 连到 American 的 /ə/。"},
{id:"l54",si:11,find:"such as",put:"such{#l54}as",type:"cv",title:"辅音连元音",say:"such as",sound:"/sʌtʃ‿əz/",zh:"as 常弱读 /əz/。such 的 /tʃ/ 连到这个元音上。"},


{id:"l56",si:13,find:"their early",put:"their{#l56}early",type:"r",title:"连读 /r/",say:"their early",sound:"/ðeər‿ˈɜːli/",zh:"their 的 r 连到 early。"},
{id:"l57",si:13,find:"were of",put:"were{#l57}of",type:"r",title:"连读 /r/",say:"were of",sound:"/wər‿əv/",zh:"were 的 r 在 of 前读出。"},
{id:"l58",si:13,find:"and included",put:"and{#l58}included",type:"elision",title:"省音后连读",say:"and included",sound:"/ən‿ɪnˈkluːdɪd/",zh:"and 的 /d/ 先脱落，剩下的 /n/ 再连到 included 的元音上。"},
{id:"l59",si:13,find:"for example",put:"for{#l59}example",type:"r",title:"连读 /r/",say:"for example",sound:"/fər‿ɪɡˈzɑːmpl/",zh:"example 以元音开头，for 的 r 要读。这是很常见的一块连读。"},

{id:"l60",si:14,find:"was only",put:"was{#l60}only",type:"cv",title:"辅音连元音",say:"was only",sound:"/wəz‿ˈəʊnli/",zh:"was 的 /z/ 连到 only。"},
{id:"l62",si:14,find:"took a",put:"took{#l62}a",type:"cv",title:"辅音连元音",say:"took a",sound:"/tʊk‿ə/",zh:"took 的 /k/ 连到 a 的 /ə/。"},
{id:"l63",si:14,find:"and they",put:"and{#l63}they",type:"elision",title:"省音：and 的 /d/",say:"and they",sound:"/ən ðeɪ/",zh:"they 以辅音开头，and 的 /d/ 不读。"},
{id:"l64",si:14,find:"turned to",put:"turned{#l64}to",type:"assim",title:"同化：/d/ 碰到 /t/",say:"turned to",sound:"/tɜːnd tə/",zh:"turned 的 /d/ 和 to 的 /t/ 并在一起，to 弱读。"},
{id:"l65",si:14,find:"work of",put:"work{#l65}of",type:"cv",title:"辅音连元音",say:"work of",sound:"/wɜːk‿əv/",zh:"work 的 /k/ 连到 of。英音 work 本身不带 /r/。"},
{id:"l66",si:14,find:"French Impressionists",put:"French{#l66}Impressionists",type:"cv",title:"辅音连元音",say:"French Impressionists",sound:"/frentʃ‿ɪmˈpreʃənɪsts/",zh:"French 的 /tʃ/ 连到 Impressionists 的 /ɪ/。"},

{id:"l67",si:15,find:"as a",put:"as{#l67}a",type:"cv",title:"辅音连元音",say:"as a",sound:"/əz‿ə/",zh:"as 和 a 都弱读，/z/ 把两个 /ə/ 连起来。"},
{id:"l69",si:15,find:"and we",put:"and{#l69}we",type:"elision",title:"省音：and 的 /d/",say:"and we",sound:"/ən wiː/",zh:"we 以辅音开头，and 的 /d/ 脱落。"},
{id:"l70",si:15,find:"know also",put:"know{#l70}also",type:"w",title:"加音 /w/",say:"know also",sound:"/nəʊ‿wˈɔːlsəʊ/",zh:"know 以 /əʊ/ 结尾，also 以元音开头，中间加 /w/。"},
{id:"l71",si:15,find:"seen examples",put:"seen{#l71}examples",type:"cv",title:"辅音连元音",say:"seen examples",sound:"/siːn‿ɪɡˈzɑːmplz/",zh:"seen 的 /n/ 连到 examples。"},

{id:"l74",si:16,find:"of Impressionist",put:"of{#l74}Impressionist",type:"cv",title:"辅音连元音",say:"of Impressionist",sound:"/əv‿ɪmˈpreʃənɪst/",zh:"of 的 /v/ 连到 Impressionist。"},
{id:"l75",si:16,find:"made in",put:"made{#l75}in",type:"cv",title:"辅音连元音",say:"made in",sound:"/meɪd‿ɪn/",zh:"made 的 /d/ 连到 in。"},
{id:"l76",si:16,find:"{scenes} of",put:"{scenes}{#l76}of",type:"cv",title:"辅音连元音",say:"scenes of",sound:"/siːnz‿əv/",zh:"scenes 的 /z/ 连到 of。"},

{id:"l77",si:17,find:"sisters amassed",put:"sisters{#l77}amassed",type:"cv",title:"辅音连元音",say:"sisters amassed",sound:"/ˈsɪstəz‿əˈmæst/",zh:"sisters 的 /z/ 连到 amassed。注意这一处的 amassed 不是划线词。"},
{id:"l78",si:17,find:"their Impressionist",put:"their{#l78}Impressionist",type:"r",title:"连读 /r/",say:"their Impressionist",sound:"/ðeər‿ɪmˈpreʃənɪst/",zh:"their 的 r 在 Impressionist 前读出。"},

{id:"l79",si:18,find:"development of",put:"development{#l79}of",type:"cv",title:"辅音连元音",say:"development of",sound:"/dɪˈveləpmənt‿əv/",zh:"development 的 /t/ 连到 of。played a part 是一个划线短语，里面不再插连读符号。"},

{id:"l80",si:19,find:"Their initial",put:"Their{#l80}initial",type:"r",title:"连读 /r/",say:"Their initial",sound:"/ðeər‿ɪˈnɪʃəl/",zh:"Their 的 r 连到 initial。"},
{id:"l81",si:19,find:"war {effort}",put:"war{#l81}{effort}",type:"r",title:"连读 /r/",say:"war effort",sound:"/wɔːr‿ˈefət/",zh:"war 单独说不带 /r/。effort 以元音开头，r 就要读出来。这是很典型的英音连读。"},
{id:"l82",si:19,find:"of artists",put:"of{#l82}artists",type:"cv",title:"辅音连元音",say:"of artists",sound:"/əv‿ˈɑːtɪsts/",zh:"of 的 /v/ 连到 artists。"},
{id:"l83",si:19,find:"from {occupied}",put:"from{#l83}{occupied}",type:"cv",title:"辅音连元音",say:"from occupied",sound:"/frəm‿ˈɒkjupaɪd/",zh:"from 的 /m/ 连到 occupied。"},
{id:"l84",si:19,find:"as a",put:"as{#l84}a",type:"cv",title:"辅音连元音",say:"as a",sound:"/əz‿ə/",zh:"as a 两个弱读词连在一起。"},
{id:"l85",si:19,find:"but also",put:"but{#l85}also",type:"cv",title:"辅音连元音",say:"but also",sound:"/bət‿ˈɔːlsəʊ/",zh:"but 的 /t/ 连到 also 的元音。"},
{id:"l86",si:19,find:"hope of",put:"hope{#l86}of",type:"cv",title:"辅音连元音",say:"hope of",sound:"/həʊp‿əv/",zh:"hope 的 /p/ 连到 of。"},
{id:"l87",si:19,find:"of {establishing}",put:"of{#l87}{establishing}",type:"cv",title:"辅音连元音",say:"of establishing",sound:"/əv‿ɪˈstæblɪʃɪŋ/",zh:"of 的 /v/ 连到 establishing。"},
{id:"l88",si:19,find:"the area",put:"the{#l88}area",type:"j",title:"加音 /j/",say:"the area",sound:"/ði‿ˈjeəriə/",zh:"the 在元音前读 /ði/，和 area 之间加 /j/。"},

{id:"l89",si:20,find:"Later in",put:"Later{#l89}in",type:"r",title:"连读 /r/",say:"Later in",sound:"/ˈleɪtər‿ɪn/",zh:"Later 的 r 在 in 前读出。"},
{id:"l90",si:20,find:"decided to",put:"decided{#l90}to",type:"assim",title:"同化：/d/ 碰到 /t/",say:"decided to",sound:"/dɪˈsaɪdɪd tə/",zh:"decided 的 /d/ 和 to 的 /t/ 并读，to 弱读成 /tə/。"},
{id:"l91",si:20,find:"at a",put:"at{#l91}a",type:"cv",title:"辅音连元音",say:"at a",sound:"/ət‿ə/",zh:"at 的 /t/ 连到 a。at a canteen 三个词会贴在一起。"},
{id:"l92",si:20,find:"Gwendoline in",put:"Gwendoline{#l92}in",type:"cv",title:"辅音连元音",say:"Gwendoline in",sound:"/ˈɡwendəliːn‿ɪn/",zh:"Gwendoline 的 /n/ 连到 in。"},

{id:"l93",si:21,find:"and {distressing}",put:"and{#l93}{distressing}",type:"elision",title:"省音：and 的 /d/",say:"and distressing",sound:"/ən dɪˈstresɪŋ/",zh:"distressing 以辅音开头，and 的 /d/ 不读。"},
{id:"l94",si:21,find:"have a",put:"have{#l94}a",type:"cv",title:"辅音连元音",say:"have a",sound:"/hæv‿ə/",zh:"have 的 /v/ 连到 a。"},
{id:"l95",si:21,find:"{permanent} effect",put:"{permanent}{#l95}effect",type:"cv",title:"辅音连元音",say:"permanent effect",sound:"/ˈpɜːmənənt‿ɪˈfekt/",zh:"permanent 的 /t/ 连到 effect 的 /ɪ/。"},

{id:"l96",si:22,find:"one of",put:"one{#l96}of",type:"cv",title:"辅音连元音",say:"one of",sound:"/wʌn‿əv/",zh:"one 的 /n/ 连到 of。"},

{id:"l97",si:23,find:"she {acquired}",put:"she{#l97}{acquired}",type:"j",title:"加音 /j/",say:"she acquired",sound:"/ʃiː‿jəˈkwaɪəd/",zh:"she 以 /iː/ 结尾，acquired 以元音开头，中间加 /j/。"},

{id:"l99",si:24,find:"in a",put:"in{#l99}a",type:"cv",title:"辅音连元音",say:"in a",sound:"/ɪn‿ə/",zh:"in 的 /n/ 连到 a。in a public gallery 会连得很紧。"},

{id:"l100",si:25,find:"have often",put:"have{#l100}often",type:"cv",title:"辅音连元音",say:"have often",sound:"/həv‿ˈɒfən/",zh:"have 的 /v/ 连到 often。often 的 t 在英音里通常不读。"},
{id:"l101",si:25,find:"as unlikely",put:"as{#l101}unlikely",type:"cv",title:"辅音连元音",say:"as unlikely",sound:"/əz‿ʌnˈlaɪkli/",zh:"as 的 /z/ 连到 unlikely。"},

{id:"l102",si:26,find:"made of",put:"made{#l102}of",type:"cv",title:"辅音连元音",say:"made of",sound:"/meɪd‿əv/",zh:"made 的 /d/ 连到 of。Much is made of 这一串都会连。"},
{id:"l103",si:26,find:"their {isolation}",put:"their{#l103}{isolation}",type:"r",title:"连读 /r/",say:"their isolation",sound:"/ðeər‿ˌaɪsəˈleɪʃən/",zh:"their 的 r 在 isolation 前读出。"},
{id:"l104",si:26,find:"with artists",put:"with{#l104}artists",type:"cv",title:"辅音连元音",say:"with artists",sound:"/wɪð‿ˈɑːtɪsts/",zh:"with 的 /ð/ 连到 artists。"},

{id:"l106",si:27,find:"feel {obliged}",put:"feel{#l106}{obliged}",type:"cv",title:"辅音连元音",say:"feel obliged",sound:"/fiːl‿əˈblaɪdʒd/",zh:"feel 的 /l/ 连到 obliged 的 /ə/。"},
{id:"l107",si:27,find:"and were",put:"and{#l107}were",type:"elision",title:"省音：and 的 /d/",say:"and were",sound:"/ən wɜː/",zh:"were 以辅音开头，and 的 /d/ 不读。"},
{id:"l108",si:27,find:"their own",put:"their{#l108}own",type:"r",title:"连读 /r/",say:"their own",sound:"/ðeər‿əʊn/",zh:"their 的 r 连到 own。"},

{id:"l110",si:28,find:"on a trusted",put:"on{#l110}a trusted",type:"cv",title:"辅音连元音",say:"on a",sound:"/ɒn‿ə/",zh:"on 的 /n/ 连到 a。"},
{id:"l111",si:28,find:"of advisers",put:"of{#l111}advisers",type:"cv",title:"辅音连元音",say:"of advisers",sound:"/əv‿ədˈvaɪzəz/",zh:"of 的 /v/ 连到 advisers。"},
{id:"l112",si:28,find:"had paintings",put:"had{#l112}paintings",type:"elision",title:"省音：/d/ 在 /p/ 前",say:"had paintings",sound:"/hæd ˈpeɪntɪŋz/",zh:"had 的 /d/ 在 /p/ 前常常只做口型、不爆破，听起来像直接接到 paintings。"},
{id:"l113",si:28,find:"sent to",put:"sent{#l113}to",type:"elision",title:"省音：sent to",say:"sent to",sound:"/sen tə/",zh:"sent 的 /t/ 和 to 的 /t/ 叠成一次，听起来像 /sen tə/。"},

{id:"l116",si:29,find:"felt increasingly",put:"felt{#l116}increasingly",type:"cv",title:"辅音连元音",say:"felt increasingly",sound:"/felt‿ɪnˈkriːsɪŋli/",zh:"felt 的 /t/ 连到 increasingly。"},
{id:"l117",si:29,find:"buying art",put:"buying{#l117}art",type:"cv",title:"辅音连元音",say:"buying art",sound:"/ˈbaɪɪŋ‿ɑːt/",zh:"buying 的 /ŋ/ 连到 art。"},
{id:"l118",si:29,find:"{poverty} and",put:"{poverty}{#l118}and",type:"j",title:"加音 /j/",say:"poverty and",sound:"/ˈpɒvəti‿jənd/",zh:"poverty 以 /i/ 结尾，and 以元音开头，中间加 /j/。"},
{id:"l119",si:29,find:"social {upheaval}",put:"social{#l119}{upheaval}",type:"cv",title:"辅音连元音",say:"social upheaval",sound:"/ˈsəʊʃəl‿ʌpˈhiːvəl/",zh:"social 的 /l/ 连到 upheaval 的 /ʌ/。"},

{id:"l120",si:30,find:"almost {exclusively}",put:"almost{#l120}{exclusively}",type:"cv",title:"辅音连元音",say:"almost exclusively",sound:"/ˈɔːlməʊst‿ɪkˈskluːsɪvli/",zh:"almost 的 /t/ 连到 exclusively。"},
{id:"l121",si:30,find:"development of",put:"development{#l121}of",type:"cv",title:"辅音连元音",say:"development of",sound:"/dɪˈveləpmənt‿əv/",zh:"development 的 /t/ 连到 of。"},
{id:"l122",si:30,find:"into a",put:"into{#l122}a",type:"w",title:"加音 /w/",say:"into a",sound:"/ˈɪntʊ‿wə/",zh:"into 在元音前常读 /ˈɪntuː/，和 a 之间加 /w/。"},
{id:"l123",si:30,find:"and {venue}",put:"and{#l123}{venue}",type:"elision",title:"省音：and 的 /d/",say:"and venue",sound:"/ən ˈvenjuː/",zh:"venue 以辅音开头，and 的 /d/ 不读。"},
{id:"l124",si:30,find:"and {poetry|Poetry}",put:"and{#l124}{poetry|Poetry}",type:"elision",title:"省音：and 的 /d/",say:"and Poetry",sound:"/ən ˈpəʊətri/",zh:"Poetry 以辅音开头，and 的 /d/ 不读。"},

{id:"l125",si:31,find:"made her",put:"made{#l125}her",type:"elision",title:"省音：her 的 /h/",say:"made her",sound:"/ˈmeɪd‿ə/",zh:"her 不重读时 /h/ 常脱落，made 的 /d/ 就连到剩下的 /ə/。"},
{id:"l126",si:31,find:"final art",put:"final{#l126}art",type:"cv",title:"辅音连元音",say:"final art",sound:"/ˈfaɪnəl‿ɑːt/",zh:"final 的 /l/ 连到 art。"},

{id:"l127",si:32,find:"stopped collecting",put:"stopped{#l127}collecting",type:"elision",title:"省音：/t/ 在 /k/ 前",say:"stopped collecting",sound:"/stɒp ˈkɒlektɪŋ/",zh:"stopped 的 /t/ 在 /k/ 前常常不爆破，听起来像直接从 /p/ 接到 collecting。"},
{id:"l128",si:32,find:"again in",put:"again{#l128}in",type:"cv",title:"辅音连元音",say:"again in",sound:"/əˈɡen‿ɪn/",zh:"again 的 /n/ 连到 in。英音 again 常读 /əˈɡen/。"},
{id:"l129",si:32,find:"1930s {acquiring}",put:"1930s{#l129}{acquiring}",type:"cv",title:"辅音连元音",say:"thirties acquiring",sound:"/ˈθɜːtiz‿əˈkwaɪərɪŋ/",zh:"1930s 读 thirties，以 /z/ 结尾，连到 acquiring。"},
{id:"l130",si:32,find:"on a",put:"on{#l130}a",type:"cv",title:"辅音连元音",say:"on a",sound:"/ɒn‿ə/",zh:"on 的 /n/ 连到 a。on a relatively small scale 开头这一下很紧。"},
{id:"l131",si:32,find:"British artists",put:"British{#l131}artists",type:"cv",title:"辅音连元音",say:"British artists",sound:"/ˈbrɪtɪʃ‿ˈɑːtɪsts/",zh:"British 的 /ʃ/ 连到 artists。"},

{id:"l132",si:33,find:"at a",put:"at{#l132}a",type:"cv",title:"辅音连元音",say:"at a",sound:"/ət‿ə/",zh:"at a time 里 /t/ 连到 a。"},
{id:"l133",si:33,find:"such art",put:"such{#l133}art",type:"cv",title:"辅音连元音",say:"such art",sound:"/sʌtʃ‿ɑːt/",zh:"such 的 /tʃ/ 连到 art。"},
{id:"l134",si:33,find:"and {institutions}",put:"and{#l134}{institutions}",type:"elision",title:"省音后连读",say:"and institutions",sound:"/ən‿ˌɪnstɪˈtjuːʃənz/",zh:"and 的 /d/ 脱落后，/n/ 连到 institutions 的元音。"},
{id:"l135",si:33,find:"{institutions} alike",put:"{institutions}{#l135}alike",type:"cv",title:"辅音连元音",say:"institutions alike",sound:"/ˌɪnstɪˈtjuːʃənz‿əˈlaɪk/",zh:"institutions 的 /z/ 连到 alike。"},

{id:"l136",si:34,find:"{donated} in",put:"{donated}{#l136}in",type:"cv",title:"辅音连元音",say:"donated in",sound:"/dəʊˈneɪtɪd‿ɪn/",zh:"donated 的 /d/ 连到 in。"},
{id:"l137",si:34,find:"and 1963",put:"and{#l137}1963",type:"elision",title:"省音：and 的 /d/",say:"and nineteen sixty-three",sound:"/ən ˌnaɪnˈtiːn/",zh:"1963 以辅音 /n/ 开头，and 的 /d/ 不读。"},
{id:"l138",si:34,find:"examples of",put:"examples{#l138}of",type:"cv",title:"辅音连元音",say:"examples of",sound:"/ɪɡˈzɑːmplz‿əv/",zh:"examples 的 /z/ 连到 of。"},

];
