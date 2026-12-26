/* 词根拆解。颜色与《词根地图》一致：蓝前缀、红词根、绿后缀、紫其他成分。real=1 表示有真实可拆的部分。 */
window.AFFIX = {
"amassed":{real:1,blocks:[
 {w:"amass + -ed",p:[["pre","a-","向"],["root","mass","一团"],["suf","-ed","过去式"]],lit:"把东西收到一块儿，攒成一团",src:"法语 amasser：à（向）+ masse（团块）。不是 a + massed 的随意切开。"}
]},
"welshman":{real:1,blocks:[
 {w:"Welshman",p:[["other","Welsh","威尔士"],["other","man","人"]],lit:"威尔士人（男子）",src:"日耳曼语复合词，不是拉丁前缀+词根。woman 的对应词是 Welshwoman。"}
]},
"shipping":{real:1,blocks:[
 {w:"shipping",p:[["root","ship","船"],["suf","-ing","名词：行业、行为"]],lit:"用船运；航运业",src:"古英语 scip。ship 是词干，-ing 决定它在这里是名词。"}
]},
"mining":{real:1,blocks:[
 {w:"mining",p:[["root","mine","矿"],["suf","-ing","名词：行业"]],lit:"开矿；采矿业",src:"和法语 mine、拉丁 mina 同源。页边写的 industry 是另一个词。"}
]},
"industries":{real:0,blocks:[
 {w:"industries",note:"industry 的复数，词尾 -es 只表示“多个”。它来自拉丁语 industria（勤奋），后来才指“产业”。英语拼写里看不出干净的“前缀+词根”，不要拆成 in + dust + ries。"}
]},
"inheritance":{real:1,blocks:[
 {w:"inheritance",p:[["pre","in-","进入"],["root","herit","继承人"],["suf","-ance","名词"]],lit:"进入继承人的位置 → 继承到的财产",src:"拉丁 heres / heredis（继承人）→ inherit → inheritance。"}
]},
"religious-upbringing":{real:1,blocks:[
 {w:"religious",p:[["root","relig","敬奉、约束"],["suf","-ous","形容词"]],lit:"和宗教、敬奉有关的",src:"拉丁 religio。词源有争议，不要把 re- 当成“再”。"},
 {w:"upbringing",p:[["pre","up","向上"],["root","bring","带、养"],["suf","-ing","名词"]],lit:"把孩子带大的方式 → 教养",src:"短语动词 bring up 的名词。up 是方向，不是拉丁前缀。"}
]},
"rural":{real:1,blocks:[
 {w:"rural",p:[["root","rur","乡村"],["suf","-al","形容词"]],lit:"乡村的",src:"拉丁 rus / ruris（乡下）→ ruralis。"}
]},
"philanthropic":{real:1,blocks:[
 {w:"philanthropic",p:[["root","phil","爱"],["root","anthrop","人"],["suf","-ic","形容词"]],lit:"爱人的 → 慈善的",src:"希腊语 philos（爱）+ anthropos（人）。两个都是词根，不是前缀。"}
]},
"rigorously-geared":{real:1,blocks:[
 {w:"rigorously",p:[["root","rigor","严厉、僵硬"],["suf","-ous","形容词"],["suf","-ly","副词"]],lit:"严格地",src:"拉丁 rigor（僵硬、严苛）。"},
 {w:"geared",p:[["other","gear","齿轮、装置"],["suf","-ed","过去分词"]],lit:"被调到某个方向",src:"gear 是整词（日耳曼语），geared toward = 对准。不要拆成 g + ear。"}
]},
"pursuits":{real:1,blocks:[
 {w:"pursuit",p:[["pre","pur-","向前（pro-）"],["root","suit","跟随"],["suf","-s","复数"]],lit:"往前追 → 追求；从事的事",src:"拉丁 prosequi：pro-（向前）+ sequi（跟随）。pursuit 是 pursue 的名词。"}
]},
"extensively":{real:1,blocks:[
 {w:"extensively",p:[["pre","ex-","向外"],["root","tens","伸展"],["suf","-ive","形容词"],["suf","-ly","副词"]],lit:"伸得很开 → 广泛地",src:"拉丁 extendere（向外伸）。extensive 是去掉 -ly 的形容词。"}
]},
"governess":{real:1,blocks:[
 {w:"governess",p:[["root","govern","掌管、掌舵"],["suf","-ess","女性"]],lit:"负责管教的女性 → 家庭女教师",src:"拉丁 gubernare（掌舵）。-ess 决定指女性；govern 本身不再硬拆。"}
]},
"galleries":{real:0,blocks:[
 {w:"galleries",note:"gallery 的复数，-es 只表示多个。gallery 来自意大利语 galleria（走廊、画廊），英语里没有能分开的前缀和词根。"}
]},
"extensive":{real:1,blocks:[
 {w:"extensive",p:[["pre","ex-","向外"],["root","tens","伸展"],["suf","-ive","形容词"]],lit:"铺得很开的 → 大量的、详细的",src:"和 extensively 是同一个词干，少了副词 -ly。"}
]},
"regular":{real:1,blocks:[
 {w:"regular",p:[["root","regul","规则、尺子"],["suf","-ar","形容词"]],lit:"按尺子来的 → 有规律的、经常的",src:"拉丁 regula（尺子、规则），和 rex（国王）同源。"}
]},
"purchases":{real:1,blocks:[
 {w:"purchase",p:[["pre","pur-","向前"],["root","chase","追"],["suf","-s","复数"]],lit:"追上去拿到 → 购买",src:"古法语 purchacier：pur-（pro-，向前）+ chacier（追）。"}
]},
"roughly-coincided":{real:1,blocks:[
 {w:"roughly",p:[["other","rough","粗略"],["suf","-ly","副词"]],lit:"粗略地、大约",src:"rough 是日耳曼语整词。"},
 {w:"coincided",p:[["pre","co-","一起"],["root","incid","碰上"],["suf","-ed","过去式"]],lit:"落在同一点上 → 时间重合",src:"拉丁 coincidere：co- + incidere（in- 进入 + cadere 落下）。"}
]},
"dates":{real:0,blocks:[
 {w:"dates",note:"date 来自拉丁语 data，“给定的（那一天）”，词根和 dare（给）有关。英语拼写 date 里看不出前缀；-s 只是复数。"}
]},
"various":{real:1,blocks:[
 {w:"various",p:[["root","vari","变化"],["suf","-ous","形容词"]],lit:"有很多变化的 → 各种各样的",src:"拉丁 varius（多变的）。variety 是同一词干的名词。"}
]},
"assumed":{real:1,blocks:[
 {w:"assumed",p:[["pre","as-","朝向（ad-）"],["root","sume","拿"],["suf","-ed","过去式"]],lit:"拿过来当成真的 → 假定",src:"拉丁 assumere：ad- + sumere（拿）。as- 是 ad- 在 s 前的写法。"}
]},
"journals-reveal":{real:1,blocks:[
 {w:"journal",p:[["root","journ","一天"],["suf","-al","名词"]],lit:"按天记的东西 → 日记",src:"拉丁 diurnalis，来自 dies（一天）。这里不是学术期刊。"},
 {w:"reveal",p:[["pre","re-","向回、揭开"],["root","veal","遮盖、面纱"]],lit:"把盖着的东西揭开 → 显示",src:"拉丁 revelare：re- + velare（velum 面纱）。"}
]},
"preference":{real:1,blocks:[
 {w:"preference",p:[["pre","pre-","在前"],["root","fer","携带"],["suf","-ence","名词"]],lit:"把一个带到另一个前面 → 更喜欢",src:"拉丁 praeferre：prae-（在前）+ ferre（带）。"}
]},
"attempts":{real:1,blocks:[
 {w:"attempt",p:[["pre","at-","朝向（ad-）"],["root","tempt","试"],["suf","-s","复数"]],lit:"朝着一件事去试 → 尝试",src:"拉丁 attemptare：ad- + temptare（试）。"}
]},
"initially":{real:1,blocks:[
 {w:"initially",p:[["pre","in-","进入"],["root","it","走"],["suf","-ial","形容词"],["suf","-ly","副词"]],lit:"刚走入 → 起初",src:"拉丁 initium（开始）来自 inire：in- + ire（走）。"}
]},
"income":{real:1,blocks:[
 {w:"income",p:[["pre","in","进来"],["root","come","来"]],lit:"进来的东西 → 收入",src:"古英语复合词，不是拉丁词缀。重音在 in 上。"}
]},
"compared":{real:1,blocks:[
 {w:"compared",p:[["pre","com-","一起"],["root","par","相等"],["suf","-ed","过去分词"]],lit:"放到一起看是否相等 → 比较",src:"拉丁 comparare：com- + par（相等）。"}
]},
"beyond":{real:1,blocks:[
 {w:"beyond",p:[["pre","be-","在"],["root","yond","更远的那边"]],lit:"在更远的一边 → 超出",src:"古英语 begeondan：be- + geondan。不是拉丁词。"}
]},
"means":{real:0,blocks:[
 {w:"means",note:"名词 means（财力、办法）单复数同形，来自“居中的办法”（拉丁 medianus → 法语 meien）。不要拆成 me + ans。"}
]},
"variety":{real:1,blocks:[
 {w:"variety",p:[["root","vari","变化"],["suf","-ety","名词"]],lit:"变化出来的一种 → 种类",src:"拉丁 varietas。文中 safe variety 是“安全的那一类”，不是“多种多样”。"}
]},
"champion":{real:0,blocks:[
 {w:"champion",note:"来自拉丁 campus（战场）→ 战场上的人。这里是“倡导者”，不是“冠军”。不要拆成 champ + ion。"}
]},
"contemporary":{real:1,blocks:[
 {w:"contemporary",p:[["pre","con-","一起"],["root","tempor","时间"],["suf","-ary","形容词"]],lit:"处在同一时间的 → 当代的；同代的",src:"拉丁 contemporarius：con- + tempus（时间）。"}
]},
"had-a-hand-in":{real:0,blocks:[
 {w:"had a hand in",note:"固定说法：hand 引申为“一份作用”。had / a / hand / in 都不是词缀，不要拆。hand 是古英语整词。"}
]},
"precise":{real:1,blocks:[
 {w:"precise",p:[["pre","pre-","在前"],["root","cis","切"]],lit:"预先切整齐 → 确切的",src:"拉丁 praecisus：prae- + caedere（切）。"}
]},
"scenes":{real:0,blocks:[
 {w:"scenes",note:"scene 来自希腊语 skēnē（舞台、帐篷）。英语里是一个整词；-s 只是复数。不要拆成 sc + enes。"}
]},
"venice":{real:0,blocks:[
 {w:"Venice",note:"地名，来自拉丁语 Venetia（威尼托人的地区）。形容词是 Venetian。不要拆成 Ven + ice。"}
]},
"bulk":{real:0,blocks:[
 {w:"bulk",note:"来自古诺斯语 bulki（货堆、货物）。the bulk of = 大部分。英语里没有前后缀可拆。"}
]},
"played-a-part-in":{real:0,blocks:[
 {w:"played a part in",note:"固定搭配，意思是“起了一份作用”。part 来自拉丁 pars（一份），但整个短语不要拆成词缀。"}
]},
"effort":{real:1,blocks:[
 {w:"effort",p:[["pre","ef-","向外（ex-）"],["root","fort","力量"]],lit:"把力量使出去 → 努力",src:"古法语 esforz，拉丁 ex- + fortis（强）。ef- 是 ex- 在 f 前的写法。"}
]},
"finance":{real:1,blocks:[
 {w:"finance",p:[["root","fin","了结、结清"],["suf","-ance","名词，这里用作动词"]],lit:"把账结清 → 出钱",src:"拉丁 finis（尽头、结束）→ 法语 finer（结清）→ finance。"}
]},
"occupied":{real:1,blocks:[
 {w:"occupied",p:[["pre","oc-","对着（ob-）"],["root","cup","抓住"],["suf","-ied","过去分词"]],lit:"把地方抓住 → 占领",src:"拉丁 occupare：ob- + capere（拿）。oc- 是 ob- 在 c 前的写法。"}
]},
"humanitarian":{real:1,blocks:[
 {w:"humanitarian",p:[["root","human","人"],["suf","-itarian","与……相关的；从事……的"]],lit:"为了人的 → 人道主义的",src:"human 来自拉丁 humanus。-itarian 是英语构词后缀（比较 unitarian）。"}
]},
"establishing":{real:1,blocks:[
 {w:"establishing",p:[["other","e-","法语词首，不是“向外”"],["root","stabl","稳固"],["suf","-ish","动词"],["suf","-ing","现在分词"]],lit:"使站稳 → 建立",src:"拉丁 stabilis（稳固的），来自 stare（站）。开头的 e- 是法语带进来的，不要当成 ex-。"}
]},
"vibrant":{real:1,blocks:[
 {w:"vibrant",p:[["root","vibr","振动"],["suf","-ant","形容词"]],lit:"在振动的 → 有活力的",src:"拉丁 vibrare（摇动、振动）。"}
]},
"community":{real:1,blocks:[
 {w:"community",p:[["pre","com-","一起"],["root","mun","义务、共享"],["suf","-ity","名词"]],lit:"一起分担的一群人 → 社区",src:"拉丁 communitas：com- + munus（义务、礼物）。"}
]},
"conflict":{real:1,blocks:[
 {w:"conflict",p:[["pre","con-","一起"],["root","flict","打击"]],lit:"撞到一起打 → 冲突、战争",src:"拉丁 confligere：con- + fligere（打击）。作名词时重音在前。"}
]},
"canteen":{real:0,blocks:[
 {w:"canteen",note:"来自意大利语 cantina（地窖，后来指食堂），经法语 cantine 进入英语。不要拆成 can + teen。"}
]},
"troops":{real:0,blocks:[
 {w:"troops",note:"troop 来自法语 troupe（一队）。-s 表示士兵们、部队。不要拆成 tr + oops。"}
]},
"tedious":{real:1,blocks:[
 {w:"tedious",p:[["root","tedi","厌倦"],["suf","-ous","形容词"]],lit:"令人厌倦的",src:"拉丁 taedium（厌倦）。名词是 tedium。"}
]},
"distressing":{real:1,blocks:[
 {w:"distressing",p:[["pre","dis-","分开"],["root","stress","拉紧"],["suf","-ing","形容词"]],lit:"被拉开、绷紧 → 令人痛苦的",src:"拉丁 distringere：dis- + stringere（拉紧）。"}
]},
"permanent":{real:1,blocks:[
 {w:"permanent",p:[["pre","per-","一直、贯穿"],["root","man","停留"],["suf","-ent","形容词"]],lit:"一直停着 → 永久的",src:"拉丁 permanere：per- + manere（停留）。"}
]},
"numerous":{real:1,blocks:[
 {w:"numerous",p:[["root","numer","数目"],["suf","-ous","形容词"]],lit:"数目很多的",src:"拉丁 numerus（数）→ numerosus。英式读 /ˈnjuː-/。"}
]},
"gallery":{real:0,blocks:[
 {w:"gallery",note:"和 galleries 相同，来自意大利语 galleria。Bernheim-Jeune Gallery 是专名，public gallery 是公立美术馆。没有可拆的前后缀。"}
]},
"acquired":{real:1,blocks:[
 {w:"acquired",p:[["pre","ac-","朝向（ad-）"],["root","quir","寻求"],["suf","-ed","过去式"]],lit:"去寻来 → 获得、购得",src:"拉丁 acquirere：ad- + quaerere（寻找）。"}
]},
"pioneer":{real:0,blocks:[
 {w:"pioneer",note:"来自法语“步兵”（拉丁 pes“脚”→ 走在前面的人）。词尾看起来像 -eer，但 pion 不是一个独立的英语词根，不要硬拆。"}
]},
"isolation":{real:1,blocks:[
 {w:"isolation",p:[["root","isol","岛"],["suf","-ation","名词"]],lit:"变成一座岛 → 与世隔绝",src:"拉丁 insula（岛）→ 法语 isoler → isolation。"}
]},
"obliged":{real:1,blocks:[
 {w:"obliged",p:[["pre","ob-","对着"],["root","lig","捆绑"],["suf","-ed","过去分词"]],lit:"被绑在义务上 → 觉得必须",src:"拉丁 obligare：ob- + ligare（绑）。feel obliged to = 觉得非做不可。"}
]},
"tastes":{real:0,blocks:[
 {w:"tastes",note:"taste 来自“触摸、试一试”（拉丁 taxare）。这里是“品味”的复数。英语拼写里没有前后缀；-s 只表示复数。"}
]},
"pursue":{real:1,blocks:[
 {w:"pursue",p:[["pre","pur-","向前（pro-）"],["root","sue","跟随"]],lit:"往前跟 → 追求",src:"和 pursuit 同源：拉丁 prosequi。"}
]},
"relied":{real:1,blocks:[
 {w:"relied",p:[["pre","re-","再、回"],["root","ly","绑"],["suf","-ed","过去式"]],lit:"重新绑上 → 依靠",src:"拉丁 religare：re- + ligare（绑）。rely on 是固定搭配。"}
]},
"frequent":{real:0,blocks:[
 {w:"frequent",note:"拉丁 frequens 的意思是“拥挤的、常来的”。英语 frequent 是一个整词，不要拆成 fre + quent。副词是 frequently。"}
]},
"regularly":{real:1,blocks:[
 {w:"regularly",p:[["root","regul","规则"],["suf","-ar","形容词"],["suf","-ly","副词"]],lit:"按规则地 → 经常地",src:"regular 再加副词后缀 -ly。词根和 regular 相同。"}
]},
"consideration":{real:1,blocks:[
 {w:"consideration",p:[["pre","con-","一起、仔细"],["root","sider","观察"],["suf","-ation","名词"]],lit:"仔细察看 → 考虑",src:"拉丁 considerare。词源上和 sidus（星）有关，原意是仔细观察。"}
]},
"poverty":{real:1,blocks:[
 {w:"poverty",p:[["root","pover","贫穷"],["suf","-ty","名词"]],lit:"贫穷的状态",src:"拉丁 pauper（穷）→ paupertas → 法语 poverte。"}
]},
"upheaval":{real:1,blocks:[
 {w:"upheaval",p:[["pre","up","向上"],["root","heav","掀"],["suf","-al","名词"]],lit:"从下面掀起来 → 动荡、剧变",src:"heave 是日耳曼语“举起”。up 表示方向。"}
]},
"philanthropic-pursuits":{real:1,blocks:[
 {w:"philanthropic",p:[["root","phil","爱"],["root","anthrop","人"],["suf","-ic","形容词"]],lit:"慈善的",src:"见 philanthropic。"},
 {w:"pursuits",p:[["pre","pur-","向前"],["root","suit","跟随"],["suf","-s","复数"]],lit:"追求、从事的事",src:"见 pursuits。合在一起是“慈善方面的事务”。"}
]},
"exclusively":{real:1,blocks:[
 {w:"exclusively",p:[["pre","ex-","向外"],["root","clus","关闭"],["suf","-ive","形容词"],["suf","-ly","副词"]],lit:"把别的关在外面 → 仅仅",src:"拉丁 excludere：ex- + claudere（关）。"}
]},
"causes":{real:0,blocks:[
 {w:"causes",note:"cause 来自拉丁 causa（原因、事情）。这里 social causes 是“社会事业”，不是“原因”。-s 是复数，不要再拆 cause。"}
]},
"venue":{real:1,blocks:[
 {w:"venue",p:[["root","ven","来"],["suf","-ue","法语词尾"]],lit:"人们来到的地方 → 场地",src:"法语 venir（来）的过去分词 venue，拉丁 venire。"}
]},
"poetry":{real:1,blocks:[
 {w:"poetry",p:[["root","poet","诗人、做诗"],["suf","-ry","总称"]],lit:"诗的总称",src:"希腊语 poiētēs（制作者、诗人）→ 古法语 poetrie。文中是艺术节名称里的 Poetry。"}
]},
"acquiring":{real:1,blocks:[
 {w:"acquiring",p:[["pre","ac-","朝向（ad-）"],["root","quir","寻求"],["suf","-ing","现在分词"]],lit:"正在寻来 → 购置",src:"和 acquired 同一词干，-ing 表示动作正在进行。"}
]},
"scale":{real:0,blocks:[
 {w:"scale",note:"来自拉丁 scala（梯子），引申为等级、规模。on a small scale = 小规模。英语 scale 不再拆开。"}
]},
"routinely-ignored":{real:1,blocks:[
 {w:"routinely",p:[["root","rout(e)","路"],["suf","-ine","形容词"],["suf","-ly","副词"]],lit:"沿着老路做 → 惯常地",src:"法语 route（路）→ routine。"},
 {w:"ignored",p:[["pre","i(n)-","不"],["root","gnor","知道"],["suf","-ed","过去分词"]],lit:"不去知道 → 忽视",src:"拉丁 ignorare：in-（不）+ gnarus（知道）。"}
]},
"individuals":{real:1,blocks:[
 {w:"individual",p:[["pre","in-","不"],["root","divid","分开"],["suf","-ual","形容词"],["suf","-s","复数"]],lit:"不能再分开的一个 → 个人",src:"拉丁 individuus：in- + dividere（分开）。"}
]},
"institutions":{real:1,blocks:[
 {w:"institution",p:[["pre","in-","向里、着手"],["root","stitut","设立"],["suf","-ion","名词"],["suf","-s","复数"]],lit:"设立起来的组织 → 机构",src:"拉丁 instituere：in- + statuere（设立）。"}
]},
"donated":{real:1,blocks:[
 {w:"donated",p:[["root","don","礼物"],["suf","-ate","动词"],["suf","-ed","过去式"]],lit:"当作礼物给出 → 捐赠",src:"拉丁 donum（礼物）→ donare。"}
]},
"respectively":{real:1,blocks:[
 {w:"respectively",p:[["pre","re-","回"],["root","spect","看"],["suf","-ive","形容词"],["suf","-ly","副词"]],lit:"各自回头看自己的那一份 → 分别地",src:"拉丁 respicere：re- + specere（看）。respective 再加 -ly。"}
]},
"legacy":{real:1,blocks:[
 {w:"legacy",p:[["root","leg","遗赠"],["suf","-acy","名词"]],lit:"按遗嘱留下的东西 → 遗产、影响",src:"拉丁 legare（遗赠）。这里主要指文化上留下的东西，不一定是钱。"}
]},
"commentators":{real:1,blocks:[
 {w:"commentator",p:[["root","comment","评论"],["suf","-ator","做这件事的人"]],lit:"做评论的人 → 评论者",src:"拉丁 commentari（思考、作注）→ comment。-ator 表示“做这件事的人”。不要把 comment 再拆成 com- + -ment：那个拼写不是“结果”后缀。"}
]}
};
