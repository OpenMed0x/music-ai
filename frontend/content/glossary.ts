import type { Term } from "./types";

export const terms: Term[] = [
  // 通用
  { term: "织体", en: "Texture", domain: "general", definition: "各声部在密度与层次上的组合方式，分为单声、复调、主调与音簇四类。", related: ["复调", "音簇"] },
  { term: "曲式", en: "Form", domain: "general", definition: "作品在时间上的分段与回归逻辑，是可被听众追踪的路线图。", related: ["奏鸣曲式", "AABA"] },
  { term: "音色", en: "Timbre", domain: "general", definition: "由泛音结构决定的音质特征，二十世纪后成为独立的结构参数。", related: ["频谱音乐", "音簇"] },
  { term: "律动", en: "Groove", domain: "general", definition: "重复节奏型在听觉中形成的前推力，来自音高材料与时间网格的相互作用。", related: ["摇摆感", "Riff"] },
  { term: "母带", en: "Mastering", domain: "general", definition: "混音完成后的最终处理环节，统一响度、动态与频响，决定发行版本。", related: ["响度战争", "LUFS"] },
  { term: "LUFS", en: "Loudness Units Full Scale", domain: "general", definition: "感知响度的计量标准，流媒体以其为目标值进行回放归一化。", related: ["响度战争", "母带"] },
  { term: "分轨", en: "Stem", domain: "general", definition: "把混音拆成若干可独立处理的音频组，便于再混音、同步授权与二次创作。", related: ["母带"] },

  // 古典
  { term: "复调", en: "Polyphony", domain: "classical", definition: "多个独立旋律线同时进行且各自成立的织体，欧洲艺术音乐的技术核心。", related: ["对位", "模仿复调"] },
  { term: "对位", en: "Counterpoint", domain: "classical", definition: "研究声部之间纵向协和与横向独立性的技术体系，以规则约束组合可能性。" },
  { term: "模仿复调", en: "Imitative Counterpoint", domain: "classical", definition: "同一动机在各声部先后出现并交织，文艺复兴至巴洛克的主要织体手法。", related: ["赋格", "卡农"] },
  { term: "赋格", en: "Fugue", domain: "classical", definition: "以单一主题在多个声部依次进入并展开的对位体裁，结构由主题的可变性支撑。" },
  { term: "卡农", en: "Canon", domain: "classical", definition: "同一旋律在不同声部按固定时间差重复叠合，是最严格的模仿形式。" },
  { term: "通奏低音", en: "Basso Continuo", domain: "classical", definition: "低音线加数字标记指定和声，演奏者据以补全内声部，巴洛克的实际作曲界面。" },
  { term: "功能和声", en: "Functional Harmony", domain: "classical", definition: "以主、下属、属三功能组织和弦进行，用张力与解决解释和声运动。" },
  { term: "奏鸣曲式", en: "Sonata Form", domain: "classical", definition: "以调性对比组织呈示、发展、再现的结构协议，古典大型器乐的默认形式。" },
  { term: "主导动机", en: "Leitmotif", domain: "classical", definition: "与人物或观念绑定的短动机，通过变形承担叙事标识功能。" },
  { term: "半音化", en: "Chromaticism", domain: "classical", definition: "大量使用调外音削弱调性中心，是浪漫主义晚期走向无调性的过渡状态。", related: ["无调性"] },
  { term: "无调性", en: "Atonality", domain: "classical", definition: "取消主音中心与功能和声等级的音高组织，二十世纪初的语法断裂。" },
  { term: "十二音技法", en: "Twelve-tone Technique", domain: "classical", definition: "以十二音序列的原形、逆行、倒影、逆行倒影组织全部音高，替代调性中心。", related: ["整体序列"] },
  { term: "整体序列", en: "Integral Serialism", domain: "classical", definition: "把序列原则扩展到节奏、力度、音色等参数，战后先锋派的核心方法。" },
  { term: "音簇", en: "Tone Cluster", domain: "classical", definition: "相邻音高同时发声形成的块状音响，以密度替代和声功能。", related: ["音群"] },
  { term: "音群", en: "Sound Mass", domain: "classical", definition: "以密集织体与连续音色变化取代旋律主题的作曲取向，利盖蒂为代表。" },
  { term: "开放形式", en: "Open Form", domain: "classical", definition: "段落顺序不固定的作品结构，演奏者或随机程序参与决定，文本成为可能性集合。" },
  { term: "微分音", en: "Microtonal", domain: "classical", definition: "小于半音的音高划分，用于扩展音高资源或贴合自然泛音。" },
  { term: "固定乐思", en: "Idée Fixe", domain: "classical", definition: "柏辽兹提出的贯穿性主题，以变形方式在乐章间承担叙事连续。" },
  { term: "标题音乐", en: "Program Music", domain: "classical", definition: "借助文字标题或情节提示组织器乐的作品类型，浪漫主义的重要分支。" },

  // 爵士
  { term: "拉格泰姆", en: "Ragtime", domain: "jazz", definition: "以切分旋律配稳定低音的钢琴风格，把「摇摆」第一次写进出版乐谱。" },
  { term: "蓝调音", en: "Blue Note", domain: "jazz", definition: "大三度与降三度之间的游移音高，靠推弦与滑音实现，布鲁斯的听觉指纹。" },
  { term: "摇摆感", en: "Swing Feel", domain: "jazz", definition: "把等分八分音符奏成前长后短的分组方式，是节奏感而非速度问题。", related: ["律动"] },
  { term: "Riff", en: "Riff", domain: "jazz", definition: "短小重复的音型，以层叠方式驱动乐队与舞池，摇摆与放克的共同单元。" },
  { term: "Comping", en: "Comping", domain: "jazz", definition: "节奏组以短促和弦与切分留白支撑独奏，核心是时机判断而非音量。" },
  { term: "行走低音", en: "Walking Bass", domain: "jazz", definition: "以四分音符连续行进勾勒和声路径的低音奏法，同时承担时间与和声功能。" },
  { term: "呼应", en: "Call and Response", domain: "jazz", definition: "一问一答的句法结构，源自非洲音乐传统，是爵士互动的语法基础。" },
  { term: "曲目库", en: "Standards", domain: "jazz", definition: "跨代共享的曲目集合，使不同世代乐手无需排练即可同台。" },
  { term: "Rhythm Changes", en: "Rhythm Changes", domain: "jazz", definition: "源自格什温《I Got Rhythm》的和声进行，是比波普最常见的创作模板。" },
  { term: "II–V–I", en: "Two-Five-One", domain: "jazz", definition: "爵士最常用的终止式，可在任意调平移，构成跨曲目的通用句法。" },
  { term: "比波普", en: "Bebop", domain: "jazz", definition: "1940 年代形成的高速、高和声密度风格，把爵士从舞曲市场转向听众艺术。" },
  { term: "调式即兴", en: "Modal Improvisation", domain: "jazz", definition: "以音阶而非和弦为组织单位，用时间、音区与密度制造张力。" },
  { term: "第三潮流", en: "Third Stream", domain: "jazz", definition: "舒勒 1957 年提出的路径：爵士即兴与欧洲艺术音乐写作互为结构而非装饰。它的关键后果是制度性的——演出场所、资助来源与训练体系一并从夜总会转入音乐厅与音乐学院。", related: ["冷爵士", "室内乐"] },
  { term: "自由爵士", en: "Free Jazz", domain: "jazz", definition: "取消预设和声与固定节拍，以集体互动即时生成结构的取向。" },
  { term: "融合爵士", en: "Fusion", domain: "jazz", definition: "把电声、放克律动与摇滚音量引入爵士，1970 年代的主要转向。" },
  { term: "四小节交换", en: "Trading Fours", domain: "jazz", definition: "独奏者与鼓手以四小节为单位交替即兴，是现场张力的常见手段。" },
  { term: "声部配置", en: "Voicing", domain: "jazz", definition: "和弦中各音的音区与排列方式，直接决定音色与张力，是编曲的核心技术。" },

  // 流行
  { term: "Hook", en: "Hook", domain: "pop", definition: "三秒内可被记住并复述的短音乐单元，通常位于人声最易辨识的音区。" },
  { term: "AABA", en: "AABA Form", domain: "pop", definition: "三十二小节标准曲式，出自乐谱时代，以记忆—偏离—回归组织。" },
  { term: "主副歌形式", en: "Verse–Chorus Form", domain: "pop", definition: "以叙事段与记忆段交替推进的流行主流结构，副歌承担情感与商业重心。" },
  { term: "副歌前置", en: "Front-loaded Chorus", domain: "pop", definition: "把副歌提前至 30 秒内出现，以对抗流媒体的跳过行为。" },
  { term: "Drop", en: "Drop", domain: "pop", definition: "电子舞曲中蓄势后释放的段落，以低频与空间突变制造身体反应。" },
  { term: "采样", en: "Sampling", domain: "pop", definition: "截取既有录音作为素材，把音乐史本身变成可引用的文本。" },
  { term: "Auto-Tune", en: "Auto-Tune", domain: "pop", definition: "音高修正工具，被极端化使用后成为独立音色与美学标记。" },
  { term: "响度战争", en: "Loudness War", domain: "pop", definition: "通过极限压缩提高平均响度以争夺注意力，代价是动态范围损失。", related: ["LUFS"] },
  { term: "歌单逻辑", en: "Playlist Logic", domain: "pop", definition: "以场景与情绪而非艺术家为单位组织收听，反向影响歌曲的开头设计。" },
  { term: "同步授权", en: "Sync Licensing", domain: "pop", definition: "把音乐授权给影视、广告与游戏使用，是流媒体时代重要的收入来源。" },
  { term: "Stem 分离", en: "Stem Separation", domain: "pop", definition: "用算法从成品混音中提取人声、鼓、贝斯等分轨，支撑再混音与二次创作。" },

  // 创新
  { term: "具体音乐", en: "Musique Concrète", domain: "innovation", definition: "以录制下来的现实声音为素材，通过剪辑、变速、倒放构成作品。" },
  { term: "电子音乐", en: "Elektronische Musik", domain: "innovation", definition: "以振荡器生成的纯音为材料、按参数精确控制的早期电子音乐路径。" },
  { term: "偶然操作", en: "Chance Operations", domain: "innovation", definition: "用随机程序决定音乐局部，把作者意图从决定项变为规则项。" },
  { term: "过程音乐", en: "Process Music", domain: "innovation", definition: "作品由可执行过程定义，如相位偏移与音型置换，听感是过程的副产品。" },
  { term: "相位音乐", en: "Phase Music", domain: "innovation", definition: "相同音型以微小速度差叠加，产生逐渐漂移的复调效果，赖希的代表方法。" },
  { term: "实地录音", en: "Field Recording", domain: "innovation", definition: "在具体场所录制声音，既是素材采集也是一种听觉民族志。" },
  { term: "频谱音乐", en: "Spectral Music", domain: "innovation", definition: "以声音的泛音结构作为作曲依据，使和声与配器合并为同一件事。" },
  { term: "算法作曲", en: "Algorithmic Composition", domain: "innovation", definition: "以规则、语法或概率模型生成音乐结构，作曲家转而设计生成空间。" },
  { term: "潜在空间", en: "Latent Space", domain: "innovation", definition: "生成模型内部的高维表征空间，风格的插值与混合在此完成。" },
  { term: "空间音频", en: "Spatial Audio", domain: "innovation", definition: "以多声道或双耳渲染还绕听者定位的声音格式，把「在哪里听」变成创作变量。" },
  { term: "环境音乐", en: "Ambient Music", domain: "innovation", definition: "为场所而非专注聆听设计的音乐，以可忽略性为美学目标。" },
];

export const termCountByDomain = terms.reduce<Record<string, number>>((acc, t) => {
  acc[t.domain] = (acc[t.domain] ?? 0) + 1;
  return acc;
}, {});
