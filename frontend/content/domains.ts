import type { Domain } from "./types";

export const domains: Domain[] = [
  {
    slug: "classical",
    name: "古典音乐",
    en: "Classical Music",
    tagline: "记谱文明里的一千年工程学",
    span: "约 900 — 至今",
    summary:
      "古典音乐不是一种风格，而是一套以记谱为核心的知识生产制度：作品被写成文本，可以脱离创作者与听众独立存在，因而能被反复分析、修订与再演绎。这套制度让音乐第一次拥有了「版本」概念，也让解释权在作曲家、演奏家与学者之间长期分配。本智库关注的不是名曲清单，而是形式规范如何变成听觉契约、调性为何在 1908 年前后失效、以及录音技术如何反过来改写演奏美学。",
    thesis:
      "把「作品」当作可执行的文本而非审美对象，才能解释古典音乐内部的形式演化为何呈现工程学特征。",
    metrics: [
      { label: "跨度", value: "≈1100 年", note: "从圣咏记谱到当代室内歌剧" },
      { label: "核心载体", value: "乐谱", note: "作品与演奏的分离是制度基础" },
      { label: "分析单位", value: "动机 / 和声功能", note: "可迁移至跨域比较的最小语法" },
      { label: "关键断裂", value: "1908", note: "调性中心开始失去约束力" },
    ],
    periods: [
      {
        name: "中世纪与圣咏",
        range: "900 — 1400",
        desc: "纽姆谱把口传圣咏固定为可复制的线条，奥尔加农让「同时唱两个音」成为可计算的问题，圣母院乐派的节奏模式则第一次把时间量化。复调不是装饰，而是欧洲音乐工程化的起点。",
      },
      {
        name: "文艺复兴复调",
        range: "1400 — 1600",
        desc: "模仿复调与卡农技术趋于完备，弥撒套曲成为大型结构试验场；牧歌把世俗文本推入精密的声部对话。此期确立了「对位合法性」：每个声部独立成立，合起来仍服从整体。",
      },
      {
        name: "巴洛克与通奏低音",
        range: "1600 — 1750",
        desc: "低音线加数字标记构成和声骨架，上方声部自由展开；歌剧诞生、协奏曲定型、赋格成为可穷尽的技术命题。巴赫《赋格的艺术》把单一主题的可能性推到体系边界。",
      },
      {
        name: "古典主义与奏鸣曲式",
        range: "1750 — 1820",
        desc: "奏鸣曲式提供了一套可复用的叙事模板：呈示—发展—再现。它以调性对立驱动张力，使大型器乐无需文本也能被听懂。交响曲与弦乐四重奏在此成为公共音乐生活的标准单位。",
      },
      {
        name: "浪漫主义与和声扩张",
        range: "1820 — 1900",
        desc: "半音化持续加压，远关系转调与不协和和弦的解决被不断推迟；标题音乐与主导动机把叙事外部化。瓦格纳《特里斯坦》把调性张力推到崩溃边缘，为二十世纪的语法革命埋下引线。",
      },
      {
        name: "现代主义与战后实验",
        range: "1900 — 至今",
        desc: "无调性、十二音、整体序列依次登场，随后又被偶然音乐、音群、频谱与极简反向冲击。记谱的权威被 open form 与电子媒介削弱，作曲家开始把「声音本身」当作材料而非符号。",
      },
    ],
    concepts: [
      { name: "格里高利圣咏", en: "Gregorian Chant", desc: "单声部、无固定节拍的礼仪歌曲，是欧洲记谱与调式理论的共同源头。" },
      { name: "模仿复调", en: "Imitative Counterpoint", desc: "同一动机在各声部先后出现并交织，构成文艺复兴至巴洛克的核心织体技术。" },
      { name: "通奏低音", en: "Basso Continuo", desc: "以低音线加数字标记指定和声，演奏者据以即兴补全内声部，是巴洛克的实际作曲界面。" },
      { name: "奏鸣曲式", en: "Sonata Form", desc: "以调性对比组织呈示、发展、再现的三段结构，是古典器乐大型作品的默认协议。" },
      { name: "主导动机", en: "Leitmotif", desc: "与人物或观念绑定的短小动机，在瓦格纳乐剧中承担叙事标识与变形发展的双重功能。" },
      { name: "十二音技法", en: "Twelve-tone Technique", desc: "把八度内十二个音排成序列，以原形、逆行、倒影、逆行倒影四种形态组织全部音高。" },
      { name: "音群", en: "Sound Mass", desc: "以密集音簇与织体运动取代旋律主题，利盖蒂、潘德列茨基是代表实践者。" },
      { name: "开放形式", en: "Open Form", desc: "作品结构不预先固定，由演奏者或偶然程序决定段落顺序，记谱文本因此变成可能性集合。" },
    ],
    canon: [
      { title: "《赋格的艺术》", creator: "J. S. 巴赫", year: "约 1740—1750", note: "单一主题的穷尽式工程，未完成于最后三重赋格。" },
      { title: "《费加罗的婚礼》", creator: "莫扎特", year: "1786", note: " ensemble 写作把多重人物意图叠进同一时间轴。" },
      { title: "第九交响曲", creator: "贝多芬", year: "1824", note: "器乐体裁吞并人声与合唱，把交响曲推向公共仪式。" },
      { title: "《幻想交响曲》", creator: "柏辽兹", year: "1830", note: "固定乐思与标题叙事结合，浪漫主义配器学的宣言。" },
      { title: "《特里斯坦与伊索尔德》", creator: "瓦格纳", year: "1865 首演", note: "半音和声与无限旋律把调性张力推向临界。" },
      { title: "《前奏曲集》第一册", creator: "德彪西", year: "1910", note: "以音色与踏板取代功能进行，听觉重心从和声转向共鸣。" },
      { title: "《春之祭》", creator: "斯特拉文斯基", year: "1913", note: "不规则重音与块状和声重新定义节奏的政治性。" },
      { title: "《钢琴组曲》Op. 25", creator: "勋伯格", year: "1921—1923", note: "第一部完整的十二音作品，序列技法的制度起点。" },
      { title: "《大气》", creator: "利盖蒂", year: "1961", note: "取消旋律与和声，用微复调制造连续的音色云。" },
      { title: "《广岛受难者挽歌》", creator: "潘德列茨基", year: "1960", note: "音簇与微分音滑奏构成的声音块纪念碑。" },
    ],
    listen: [
      {
        title: "从旋律到结构",
        audience: "想听懂「为什么听起来很复杂」的听众",
        steps: [
          { work: "维瓦尔第《四季》·春", why: "先建立清晰的主题—插部轮廓，作为后续结构的参照系。" },
          { work: "贝多芬第五交响曲 第一乐章", why: "听四音动机如何被拆解、移位、重组，这是奏鸣曲式的发展逻辑。" },
          { work: "勃拉姆斯第四交响曲 第四乐章", why: "巴洛克恰空形式被塞进交响曲，历史意识本身成为结构材料。" },
        ],
      },
      {
        title: "调性的解体",
        audience: "对二十世纪现代主义好奇但被劝退的人",
        steps: [
          { work: "瓦格纳《特里斯坦》前奏曲", why: "注意「解决迟迟不来」的生理感受，这是调性失效的体感入口。" },
          { work: "勋伯格《升华之夜》", why: "仍在调性内，但和声已开始自由游移，可听见过渡状态。" },
          { work: "勋伯格《月迷彼埃罗》", why: "说唱式人声与无调性并置，语义与音高的绑定被拆开。" },
        ],
      },
      {
        title: "声音作为材料",
        audience: "偏好氛围、电影感音色的听众",
        steps: [
          { work: "德彪西《沉没的大教堂》", why: "共鸣与泛音成为主角，旋律退为暗示。" },
          { work: "利盖蒂《大气》", why: "放弃主题，听整体密度的呼吸与色块推移。" },
          { work: "赖希《钢琴相位》", why: "以过程替代叙事，听觉注意力从「事件」转向「变化率」。" },
        ],
      },
    ],
    questions: [
      "当作品不再以乐谱为唯一载体，古典音乐的「文本权威」该如何重建？",
      "奏鸣曲式的听觉契约在流媒体碎片化收听中还成立吗？",
      "录音版本的大量堆积，是扩大了诠释空间，还是把规范固化成审美平均值？",
    ],
  },
  {
    slug: "jazz",
    name: "爵士音乐",
    en: "Jazz",
    tagline: "把即兴写成可传承的方法论",
    span: "约 1890 — 至今",
    summary:
      "爵士的独特之处不在于「自由」，而在于它把即兴变成了可教学、可考核、可跨代传递的方法体系：和声网格、节奏语汇、曲目库（standards）与一套关于「何时该打破规则」的默契。它同时是非洲裔美国人社群的表达史与录音工业的商业史，两者互相塑造。本智库把爵士视为「口头传统如何制度化」的最佳样本，关注其语法演进、劳动分工与全球在地化。",
    thesis:
      "即兴不是缺少计划，而是把计划压缩进和声网格与节奏语汇，让创造发生在演奏的毫秒之间。",
    metrics: [
      { label: "核心机制", value: "和声网格", note: "以和弦序列约束即兴的可能性空间" },
      { label: "最小语法", value: "II–V–I", note: "可跨越风格与世代的通用句法" },
      { label: "知识载体", value: "曲目库", note: "standards 构成跨代共享的文本层" },
      { label: "关键转向", value: "1959", note: "调式爵士把和声密度换成时间尺度" },
    ],
    periods: [
      {
        name: "布鲁斯与拉格泰姆根源",
        range: "1890 — 1915",
        desc: "田野呼喊、劳动歌与布鲁斯音阶提供了音高与音色的原始语汇；拉格泰姆把切分节奏写进钢琴谱，使「摇摆」第一次可被出版。两者共同构成后来一切爵士的语法底座。",
      },
      {
        name: "新奥尔良与芝加哥",
        range: "1900 — 1929",
        desc: "集体即兴的铜管乐队在葬礼与舞厅中成形，短号领奏加节奏组的分工逐渐稳定。路易斯·阿姆斯特朗把独奏从合奏中解放出来，确立「独奏家」这一职业角色。",
      },
      {
        name: "摇摆大乐队",
        range: "1930 — 1945",
        desc: "编曲（arranging）成为独立工种，乐队按声部编制，riff 层叠驱动舞池。艾灵顿把乐队当作作曲媒介，证明爵士可以承载复杂形式而不牺牲舞曲功能。",
      },
      {
        name: "比波普",
        range: "1940 — 1955",
        desc: "速度、和声替换与不对称乐句把爵士从舞曲市场剥离，转向听众席艺术。即兴以和弦为坐标展开，形成一套可练习的「语言」：lick、包围音、上层结构。",
      },
      {
        name: "调式、自由与融合",
        range: "1959 — 1979",
        desc: "调式爵士以少量和弦换取长时间即兴；自由爵士取消预设和声与节拍；融合把电声、放克律动与摇滚音量带入。三条路径共同把「即兴的边界」变成核心议题。",
      },
      {
        name: "当代与全球在地化",
        range: "1980 — 至今",
        desc: "新波普回归曲目库，欧洲爵士强调音色与空间，嘻哈采样把爵士变成素材库。当代场景的关键词是「场景交叉」：俱乐部、美术馆、流媒体与学院同时在生产爵士。",
      },
    ],
    concepts: [
      { name: "蓝调音", en: "Blue Note", desc: "大三度与降三度之间的游移音高，靠推弦与滑音实现，是布鲁斯语汇的听觉指纹。" },
      { name: "摇摆感", en: "Swing Feel", desc: "把等分八分音符奏成前长后短的比例感，它不是速度而是分组方式。" },
      { name: "和声网格", en: "Chord Grid", desc: "以每小节若干和弦构成的坐标系统，即兴在其上选择路径与密度。" },
      { name: "Comping", en: "Accompaniment Comping", desc: "节奏组以短促和弦与切分留白支撑独奏，核心是「不抢话」的时机判断。" },
      { name: "II–V–I", en: "Two-Five-One", desc: "爵士最常用的终止式，可在任意调上平移，构成跨曲目的通用句法。" },
      { name: "曲目库", en: "Standards", desc: "跨代共享的曲目集合，使不同世代的乐手无需排练即可同台。" },
      { name: "Head-Solos-Head", en: "Head-Solos-Head", desc: "主题—若干独奏—主题再现的标准流程，把即兴嵌入可预期的框架。" },
      { name: "调式即兴", en: "Modal Improvisation", desc: "以音阶而非和弦为组织单位，用时间与音区制造张力，而非频繁换和声。" },
    ],
    canon: [
      { title: "“Black Bottom Stomp”", creator: "Jelly Roll Morton", year: "1926", note: "编曲与集体即兴的早期范本，段落切换清晰。" },
      { title: "“West End Blues”", creator: "Louis Armstrong", year: "1928", note: "开场小号独奏确立独奏家的表达主权。" },
      { title: "“Mood Indigo”", creator: "Duke Ellington", year: "1930", note: "以非常规声部配置制造独特音色，编曲即作曲。" },
      { title: "“One O'Clock Jump”", creator: "Count Basie", year: "1937", note: "riff 层叠与节奏组的克制，摇摆乐队的效率样本。" },
      { title: "“Ko-Ko”", creator: "Charlie Parker", year: "1945", note: "比波普语法的高密度演示：快 tempo、替代和声、不对称乐句。" },
      { title: "“'Round Midnight”", creator: "Thelonious Monk", year: "1947", note: "和声留白与不规则重音，把钢琴当作节奏乐器使用。" },
      { title: "Kind of Blue", creator: "Miles Davis", year: "1959", note: "调式爵士的里程碑，以少量和声换取广阔的时间感。" },
      { title: "Free Jazz", creator: "Ornette Coleman", year: "1960", note: "双四重奏同时演奏，取消预设和声与固定节拍。" },
      { title: "A Love Supreme", creator: "John Coltrane", year: "1965", note: "四段式灵性组曲，把动机循环与自由即兴结合。" },
      { title: "Head Hunters", creator: "Herbie Hancock", year: "1973", note: "合成器、放克律动与爵士和声的融合范式。" },
      { title: "The Köln Concert", creator: "Keith Jarrett", year: "1975", note: "整场自由即兴，证明独奏钢琴可以撑起大型结构。" },
      { title: "The Epic", creator: "Kamasi Washington", year: "2015", note: "当代大编制爵士对历史语汇的重新编排。" },
    ],
    listen: [
      {
        title: "听见摇摆",
        audience: "觉得爵士「听不懂」的入门者",
        steps: [
          { work: "Count Basie “One O'Clock Jump”", why: "先跟着脚步感受分组，而不是数拍子。" },
          { work: "Duke Ellington “Mood Indigo”", why: "听声部音色的混合，理解爵士的音色即结构。" },
          { work: "Louis Armstrong “West End Blues”", why: "把注意力放在独奏的呼吸与停顿上。" },
        ],
      },
      {
        title: "听懂即兴",
        audience: "想理解乐手「在想什么」的进阶听众",
        steps: [
          { work: "Miles Davis “So What”", why: "两个调式交替，独奏的张力来自时间与音区而非换和弦。" },
          { work: "Charlie Parker “Confirmation”", why: "在快速 II–V 进行上辨认乐句的重复与变体。" },
          { work: "John Coltrane “Giant Steps”", why: "极密集的调性移动，是即兴难度的参照坐标。" },
        ],
      },
      {
        title: "爵士之后",
        audience: "关心当代与跨界的听众",
        steps: [
          { work: "Herbie Hancock “Chameleon”", why: "低音 riff 与合成器音色如何接管结构。" },
          { work: "Kamasi Washington “The Rhythm Changes”", why: "大编制与流行制作美学的并置。" },
          { work: "Esperanza Spalding “Good Lava”", why: "人声、贝斯与摇滚织体的当代组合方式。" },
        ],
      },
    ],
    questions: [
      "当 AI 能即时生成符合 II–V–I 语法的独奏，即兴的价值还锚定在哪里？",
      "曲目库的萎缩会削弱跨代同台能力，还是促成新的场景化创作？",
      "爵士学院化提高了技术下限，是否也抬高了美学平均线之上的同质化风险？",
    ],
  },
  {
    slug: "pop",
    name: "流行音乐",
    en: "Popular Music",
    tagline: "被媒介与资本反复改写的听觉工业",
    span: "约 1880 — 至今",
    summary:
      "流行音乐是唯一从诞生起就把复制与流通写进基因的音乐门类：先有乐谱出版，再有唱片、电台、电视、流媒体。每一代载体都重写了歌曲长度、段落结构、母带响度与成功标准。研究流行音乐，本质上是研究「形式如何被媒介定价」。本智库把它当作产业—技术—听觉三者耦合的实验室，而非明星与榜单的陈列馆。",
    thesis:
      "流行歌曲的形式不是审美选择，而是媒介时长、分发逻辑与制作成本共同解出的最优解。",
    metrics: [
      { label: "标准时长", value: "2′30″—3′30″", note: "源自 10 英寸唱片的物理容量" },
      { label: "结构默认值", value: "Verse–Chorus", note: "副歌前置是流媒体时代的结构性调整" },
      { label: "关键指标", value: "Hook 到达时间", note: "前 15 秒决定跳过率" },
      { label: "技术拐点", value: "1999 / 2008", note: "Napster 与流媒体计费重写产业模型" },
    ],
    periods: [
      {
        name: "乐谱工业与锡盘巷",
        range: "1880 — 1920",
        desc: "歌曲以乐谱形式销售，钢琴是家庭播放器。AABA 三十二小节成为标准曲式，因为它在两页纸内可完整排版，且便于业余演唱。",
      },
      {
        name: "电台、唱片与明星制",
        range: "1920 — 1950",
        desc: "广播让歌曲跨越地域，唱片让演唱者而非作者成为品牌。麦克风催生低吟唱法（crooning），人声从「投射」转向「亲密」。",
      },
      {
        name: "摇滚与专辑时代",
        range: "1950 — 1979",
        desc: "45 转单曲服务青少年市场，LP 则让音乐人把十四个曲目组织成作品。概念专辑证明流行乐可以承载「作者性」，制作人开始进入创作核心。",
      },
      {
        name: "MTV、合成器与全球化",
        range: "1980 — 1999",
        desc: "视觉成为分发入口，歌曲必须提供「可拍摄」的段落；鼓机、采样与 MIDI 降低了制作门槛，也确立了音色即身份的审美。CD 容量把专辑推到 70 分钟。",
      },
      {
        name: "流媒体与算法",
        range: "2000 — 2015",
        desc: "下载与流媒体把收入从「拥有」改为「播放」，跳过率成为核心指标。副歌前置、缩短前奏、增加段落密度，都是对计费模型的直接响应。",
      },
      {
        name: "短视频、粉丝工程与生成式",
        range: "2015 — 至今",
        desc: "15 秒片段成为最小传播单位，歌曲被设计成「可循环的声音模因」；粉丝社群承担分发；生成式工具把 demo 成本压到接近零，稀缺性从制作转向身份与现场。",
      },
    ],
    concepts: [
      { name: "Hook", en: "Hook", desc: "可在三秒内被记住并复述的短音乐单元，通常位于人声最高辨识度的音区。" },
      { name: "AABA", en: "AABA Form", desc: "三十二小节标准曲式，出自乐谱时代，以「记忆—偏离—回归」组织。" },
      { name: "副歌前置", en: "Front-loaded Chorus", desc: "把副歌提前至 30 秒内出现，以对抗流媒体的跳过行为。" },
      { name: "Drop", en: "Drop", desc: "电子舞曲中蓄势后释放的段落，以低频与空间突变制造身体反应。" },
      { name: "响度战争", en: "Loudness War", desc: "通过极限压缩提高平均响度以在电台与歌单中更「抓耳」，代价是动态范围。" },
      { name: "Auto-Tune", en: "Auto-Tune", desc: "音高修正工具，被主动极端化使用后成为一种独立音色与美学标记。" },
      { name: "采样", en: "Sampling", desc: "直接截取既有录音作为素材，把音乐史本身变成可引用的文本。" },
      { name: "歌单逻辑", en: "Playlist Logic", desc: "以场景与情绪而非艺术家为单位组织收听，反向影响歌曲的开头与结尾设计。" },
    ],
    canon: [
      { title: "“After the Ball”", creator: "Charles K. Harris", year: "1892", note: "乐谱时代最畅销叙事歌曲，验证了「歌可以被买回家」。" },
      { title: "“Strange Fruit”", creator: "Billie Holiday", year: "1939", note: "把流行歌曲变成政治证词，证明亲密音色可以承载暴烈内容。" },
      { title: "“Heartbreak Hotel”", creator: "Elvis Presley", year: "1956", note: "回声、留白与跨界身份，白人与黑人市场的第一次大规模重叠。" },
      { title: "Sgt. Pepper's Lonely Hearts Club Band", creator: "The Beatles", year: "1967", note: "把录音室当作乐器，专辑成为完整艺术作品。" },
      { title: "Thriller", creator: "Michael Jackson", year: "1982", note: "制作、影像与跨市场发行的工业化顶点。" },
      { title: "《淡淡幽情》", creator: "邓丽君", year: "1983", note: "宋词入流行歌曲，华语流行对古典文本的一次系统性调用。" },
      { title: "Nevermind", creator: "Nirvana", year: "1991", note: "低制作价值美学反向冲击高预算工业。" },
      { title: "OK Computer", creator: "Radiohead", year: "1997", note: "吉他摇滚与电子质感并置，专辑叙事重新获得重量。" },
      { title: "《范特西》", creator: "周杰伦", year: "2001", note: "节奏型说唱与五声音阶旋律的混合，确立华语流行的新语法。" },
      { title: "Lemonade", creator: "Beyoncé", year: "2016", note: "视觉专辑与多类型拼接，把个人叙事做成公共文本。" },
      { title: "“Dynamite”", creator: "BTS", year: "2020", note: "英文单曲加粉丝分发，展示 K-pop 的工业化输出能力。" },
      { title: "Un Verano Sin Ti", creator: "Bad Bunny", year: "2022", note: "拉丁节奏与全球流媒体算法的高度耦合。" },
    ],
    listen: [
      {
        title: "形式解剖",
        audience: "想理解「为什么这首歌好听」的听众",
        steps: [
          { work: "The Beatles “Yesterday”", why: "数清段落与和弦走向，建立 AABA 的听觉模板。" },
          { work: "Michael Jackson “Billie Jean”", why: "听低音 riff 如何同时承担律动与记忆点。" },
          { work: "Beyoncé “Crazy in Love”", why: "铜管采样与鼓组如何把两个时代缝在一起。" },
        ],
      },
      {
        title: "媒介如何改歌",
        audience: "关心产业与技术的读者",
        steps: [
          { work: "“After the Ball” 早期录音", why: "乐谱时代的演唱方式：投射、少气声、段落完整。" },
          { work: "Frank Sinatra 1950 年代录音", why: "麦克风与低吟唱法如何把「亲密」变成商品。" },
          { work: "当代榜单前十任选一首", why: "计时前 15 秒，观察副歌是否已经出现。" },
        ],
      },
      {
        title: "华语流行脉络",
        audience: "中文语境下的听众",
        steps: [
          { work: "周璇《夜上海》", why: "上海时代曲：爵士编制加民族旋律的第一次融合。" },
          { work: "邓丽君《月亮代表我的心》", why: "气声与简洁编曲，东亚抒情曲的标准化样本。" },
          { work: "周杰伦《以父之名》", why: "编曲密度与叙事结构的华语实验。" },
        ],
      },
    ],
    questions: [
      "当生成式工具把制作成本压到零，流行音乐的稀缺性将来自哪里：现场、人格还是社群？",
      "副歌前置是听觉进化还是注意力退化的产物？",
      "华语流行能否在不依赖短视频模因的情况下重建专辑级叙事？",
    ],
  },
  {
    slug: "innovation",
    name: "创新音乐",
    en: "Innovative Music",
    tagline: "把声音本身当作可编程的材料",
    span: "约 1910 — 至今",
    summary:
      "创新音乐是一个工作定义：指那些把音乐的「材料、媒介或生成机制」本身当作研究对象的实践。它包括二十世纪的前卫实验、电子与磁带音乐、极简与过程音乐、声音艺术，以及当下的算法与生成式系统。它不按风格划界，而按「是否对音乐的存在方式提出质疑」划界。本智库关注技术如何改变创作主体、听众人数与作品同一性三个基本问题。",
    thesis:
      "每一次生成机制的改变，都会重新回答三个问题：谁在创作、作品在哪里、听众是谁。",
    metrics: [
      { label: "起点", value: "1913", note: "《噪音的艺术》把噪音纳入材料清单" },
      { label: "媒介跃迁", value: "磁带 → 算法", note: "从剪辑时间到采样概率分布" },
      { label: "作品同一性", value: "可执行", note: "过程与规则取代固定文本" },
      { label: "当代拐点", value: "2023", note: "生成式音频进入大众创作流程" },
    ],
    periods: [
      {
        name: "未来主义与音色实验",
        range: "1910 — 1940",
        desc: "噪音被宣告为音乐材料，录音与无线电把「声音的复制」带入审美视野。瓦雷兹提出以音响体（sound-mass）组织音乐，作曲单位从音高扩展到音色与空间。",
      },
      {
        name: "磁带与电子工作室",
        range: "1945 — 1960",
        desc: "具体音乐以录音为素材进行剪辑与倒放；电子音乐在科隆以纯合成波形构建。二者争论的实质是：音乐的组织单位应是可辨识的现实声音，还是可计算的参数。",
      },
      {
        name: "偶然、极简与过程",
        range: "1955 — 1975",
        desc: "凯奇以偶然操作移除作曲家的意图中心；极简主义用重复与相位把注意力从事件转向过程。作品从「结果」变成「可执行的规则」。",
      },
      {
        name: "声音艺术与空间",
        range: "1970 — 1995",
        desc: "实地录音、声音漫步与装置把聆听从音乐厅移到具体场所。声音不再是作品，而是场所关系的揭示方式。",
      },
      {
        name: "采样、算法与网络",
        range: "1990 — 2015",
        desc: "采样器把音乐史变成数据库；算法作曲以规则与概率生成材料；网络让作品成为可远程协作的开放进程。作者性被分布式系统稀释。",
      },
      {
        name: "生成式与沉浸",
        range: "2016 — 至今",
        desc: "神经网络把「风格」变成可采样的参数空间，生成音频进入商业流程；空间音频与实时渲染把「在哪里听」重新变成创作变量。核心争论转向训练数据的伦理与作者身份。",
      },
    ],
    concepts: [
      { name: "具体音乐", en: "Musique Concrète", desc: "以录制下来的现实声音为素材，通过剪辑、变速、倒放构成作品。" },
      { name: "电子音乐", en: "Elektronische Musik", desc: "以振荡器生成的纯音为材料，按序列参数精确控制，与具体音乐路径相左。" },
      { name: "偶然操作", en: "Chance Operations", desc: "用投币、易经或随机程序决定音乐局部，把作者意图从决定项变为规则项。" },
      { name: "过程音乐", en: "Process Music", desc: "作品由可执行的过程定义，如相位偏移与音型置换，听感即过程的副产品。" },
      { name: "实地录音", en: "Field Recording", desc: "在具体场所录制声音，既是素材采集也是一种听觉民族志。" },
      { name: "频谱音乐", en: "Spectral Music", desc: "以声音的泛音结构作为作曲依据，让和声与音色成为同一件事。" },
      { name: "算法作曲", en: "Algorithmic Composition", desc: "以规则、语法或概率模型生成音乐结构，作曲家转而设计生成空间。" },
      { name: "潜在空间", en: "Latent Space", desc: "生成模型内部的高维表征空间，风格的插值与混合在此完成。" },
    ],
    canon: [
      { title: "《噪音的艺术》", creator: "Luigi Russolo", year: "1913", note: "宣言式文本，把工业噪音列入音乐材料清单。" },
      { title: "《4′33″》", creator: "John Cage", year: "1952", note: "取消有意声音，把聆听环境本身变成作品。" },
      { title: "《Poème électronique》", creator: "Edgard Varèse", year: "1958", note: "为建筑空间设计的磁带音乐，声音沿路径运动。" },
      { title: "《青年之歌》", creator: "Karlheinz Stockhausen", year: "1956", note: "人声与电子音的融合，首次系统处理语音的音色维度。" },
      { title: "“Come Out”", creator: "Steve Reich", year: "1966", note: "磁带相位过程，把一句话的重复变成结构。" },
      { title: "Music for Airports", creator: "Brian Eno", year: "1978", note: "为场所而非听众设计的音乐，环境音乐的定义性作品。" },
      { title: "Selected Ambient Works Volume II", creator: "Aphex Twin", year: "1994", note: "无节拍的音色织体，电子音乐向听觉空间扩张。" },
      { title: "Medúlla", creator: "Björk", year: "2004", note: "几乎全部由人声构建，把人声当作采样库使用。" },
      { title: "PROTO", creator: "Holly Herndon", year: "2019", note: "与人声克隆模型共同创作，公开讨论作者与同意问题。" },
      { title: "生成式音乐系统（商用）", creator: "Suno / Udio 等", year: "2023—", note: "文本到音频的端到端生成，把制作流程压缩为提示词。" },
    ],
    listen: [
      {
        title: "从噪音到空间",
        audience: "对实验音乐好奇但不知从何入耳的人",
        steps: [
          { work: "Russolo 噪音器录音（复原版）", why: "先接受「噪音也是材料」，再谈结构。" },
          { work: "Varèse《Poème électronique》", why: "听声音如何在空间中移动而非停在谱面上。" },
          { work: "Brian Eno “1/1”", why: "体会「可被忽略的音乐」这一设计意图。" },
        ],
      },
      {
        title: "过程与规则",
        audience: "喜欢逻辑与系统美感的听众",
        steps: [
          { work: "Reich “Come Out”", why: "两盘磁带的速度差如何生成全部结构。" },
          { work: "Reich “Piano Phase”", why: "相位过程的可听化，注意力转向变化率。" },
          { work: "Cage《4′33″》现场录音", why: "检验自己能否把环境声当作作品内容。" },
        ],
      },
      {
        title: "生成式现场",
        audience: "关心 AI 与音乐关系的读者",
        steps: [
          { work: "Holly Herndon “Frontier”", why: "人声模型与合唱团共演，作者性被显式讨论。" },
          { work: "Holly Herndon “Eternal”", why: "训练数据与生成结果的边界被故意模糊。" },
          { work: "任一商用生成模型输出", why: "听「平均化的风格」：它擅长什么、缺什么。" },
        ],
      },
    ],
    questions: [
      "生成模型的「风格」是统计平均还是可辨识的作者意图？",
      "训练数据的授权问题会催生新的音乐版权形态吗？",
      "当作品由规则定义，音乐史该如何书写「同一性」？",
    ],
  },
];

export const getDomain = (slug: string) => domains.find((d) => d.slug === slug);
