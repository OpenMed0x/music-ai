import type { Genre } from "./types";

export const genres: Genre[] = [
  // 纪元 0：记谱与复调
  { id: "chant", name: "格里高利圣咏", en: "Gregorian Chant", domain: "classical", era: 0, parents: [], desc: "单声部、无固定节拍的礼仪歌曲。它是欧洲记谱、调式理论与后来一切复调的共同母体。", signature: "单声部 · 调式 · 口传转文本" },
  { id: "polyphony", name: "复调弥撒", en: "Polyphonic Mass", domain: "classical", era: 0, parents: ["chant"], desc: "把圣咏旋律嵌入多声部结构，形成统一的套曲。大型结构意识由此诞生。", signature: "模仿 · 卡农 · 声部对等" },
  { id: "fugue", name: "赋格", en: "Fugue", domain: "classical", era: 0, parents: ["polyphony"], desc: "单一主题在多声部依次进入并被穷尽变形，对位技术的最严密形态。", signature: "主题进入 · 答题 · 密接和应" },
  { id: "baroque-concerto", name: "巴洛克协奏曲", en: "Baroque Concerto", domain: "classical", era: 0, parents: ["polyphony"], desc: "独奏组与合奏组对话，通奏低音提供和声底盘，快慢快三乐章成为标准。", signature: "通奏低音 · 利都奈罗 · 独奏对比" },

  // 纪元 1：古典与浪漫
  { id: "sonata", name: "古典奏鸣曲", en: "Classical Sonata", domain: "classical", era: 1, parents: ["baroque-concerto"], desc: "以调性对立组织呈示、发展、再现，器乐获得无需文本的叙事能力。", signature: "调性对立 · 主题发展 · 归属" },
  { id: "symphony", name: "交响曲", en: "Symphony", domain: "classical", era: 1, parents: ["sonata"], desc: "把奏鸣曲式扩展到管弦乐编制，成为公共音乐生活的标准单位。", signature: "四乐章 · 编制层级 · 公共仪式" },
  { id: "romantic-opera", name: "浪漫主义歌剧", en: "Romantic Opera", domain: "classical", era: 1, parents: ["sonata"], desc: "以主导动机与无限旋律把戏剧张力写进和声，人声与乐队争夺叙事主导。", signature: "主导动机 · 半音化 · 无终旋律" },
  { id: "lied", name: "艺术歌曲", en: "Lied", domain: "classical", era: 1, parents: ["sonata"], desc: "人声与钢琴的紧密结合，诗歌结构决定音乐分句，室内性的亲密体裁。", signature: "诗乐一体 · 钢琴前奏后奏 · 分句" },
  { id: "nationalism", name: "民族乐派", en: "National School", domain: "classical", era: 1, parents: ["romantic-opera"], desc: "以民歌调式与地方节奏构建民族身份，把「地域音色」变成作曲资源。", signature: "民歌调式 · 舞曲节奏 · 标题" },
  { id: "ragtime", name: "拉格泰姆", en: "Ragtime", domain: "jazz", era: 1, parents: [], desc: "切分旋律配稳定低音，把「摇摆」第一次写进出版乐谱。", signature: "切分 · 左手进行 · 钢琴" },

  // 纪元 2：断裂与流行工业
  { id: "impressionism", name: "印象主义", en: "Impressionism", domain: "classical", era: 2, parents: ["romantic-opera"], desc: "以音色与共鸣取代功能进行，和声成为色彩而非路径。", signature: "全音阶 · 平行和弦 · 踏板声场" },
  { id: "expressionism", name: "表现主义 / 十二音", en: "Expressionism", domain: "classical", era: 2, parents: ["romantic-opera"], desc: "取消调性中心，以序列组织音高，把和声张力换成音程张力。", signature: "无调性 · 序列 · 极短曲式" },
  { id: "neoclassic", name: "新古典主义", en: "Neoclassicism", domain: "classical", era: 2, parents: ["sonata"], desc: "回到十八世纪的形式清晰度，但用二十世纪的节奏与和声填充。", signature: "清晰织体 · 不规则重音 · 拼贴" },
  { id: "blues", name: "布鲁斯", en: "Blues", domain: "jazz", era: 2, parents: ["ragtime"], desc: "以蓝调音、十二小节循环与呼应句法构成爵士的语法底座。", signature: "蓝调音 · 十二小节 · 呼应" },
  { id: "neworleans", name: "新奥尔良爵士", en: "New Orleans Jazz", domain: "jazz", era: 2, parents: ["blues", "ragtime"], desc: "铜管乐队集体即兴，短号领奏加节奏组分工逐渐稳定。", signature: "集体即兴 · 前排领奏 · 二拍感" },
  { id: "tinpanalley", name: "锡盘巷流行", en: "Tin Pan Alley Pop", domain: "pop", era: 2, parents: ["ragtime"], desc: "以乐谱销售为核心的歌曲工业，AABA 三十二小节成为标准容器。", signature: "AABA · 32 小节 · 可业余演唱" },

  // 纪元 3：媒介与即兴
  { id: "swing", name: "摇摆大乐队", en: "Swing Big Band", domain: "jazz", era: 3, parents: ["neworleans"], desc: "编曲成为独立工种，riff 层叠驱动舞池，音乐成为完整工业组织。", signature: "五声部编制 · riff 层叠 · 舞池" },
  { id: "bebop", name: "比波普", en: "Bebop", domain: "jazz", era: 3, parents: ["swing"], desc: "高速、高和声密度、不对称乐句，爵士从舞曲市场转向听众艺术。", signature: "II–V–I · 替代和声 · 快速 tempo" },
  { id: "cool", name: "冷爵士", en: "Cool Jazz", domain: "jazz", era: 3, parents: ["bebop"], desc: "降低音量与颤音，强调编曲色彩与克制，把爵士推向室内乐质感。", signature: "轻音量 · 编曲色彩 · 克制" },
  { id: "third-stream", name: "第三潮流", en: "Third Stream", domain: "jazz", era: 3, parents: ["cool", "neoclassic"], desc: "舒勒 1957 年提出：把爵士即兴与欧洲室内乐写作放进同一部作品，乐手按谱分声部、在音乐厅演出。与冷爵士的差别不在音量或编制，而在资助来源与训练体系——它把爵士从夜总会合同带进了基金会与音乐学院。", signature: "室内乐编制 · 作曲与即兴双轨 · 音乐厅资助" },
  { id: "serialism", name: "整体序列", en: "Integral Serialism", domain: "classical", era: 3, parents: ["expressionism"], desc: "把序列扩展到节奏、力度与音色，参数化作曲的极端形态。", signature: "参数序列 · 点描织体 · 预定性" },
  { id: "concrete", name: "具体音乐", en: "Musique Concrète", domain: "innovation", era: 3, parents: [], desc: "以录制的声音为材料，通过剪辑与变速构成作品，磁带成为乐器。", signature: "磁带剪辑 · 现实声音 · 拼贴" },
  { id: "electronic", name: "电子音乐", en: "Elektronische Musik", domain: "innovation", era: 3, parents: ["serialism"], desc: "以振荡器生成纯音，按参数精确控制，与具体音乐路径相左。", signature: "合成波形 · 参数控制 · 无演奏者" },
  { id: "rock", name: "摇滚乐", en: "Rock and Roll", domain: "pop", era: 3, parents: ["tinpanalley", "blues"], desc: "布鲁斯与乡村音乐在电声放大下合并，青少年市场成为独立产业单元。", signature: "电吉他 · 反拍 · 45 转单曲" },
  { id: "chanson", name: "歌手—词曲传统", en: "Singer-Songwriter", domain: "pop", era: 3, parents: ["tinpanalley"], desc: "以个人文本与嗓音为中心，把作者身份重新绑回演唱者。", signature: "自传文本 · 简化编制 · 嗓音人格" },

  // 纪元 4：实验与融合
  { id: "modal", name: "调式爵士", en: "Modal Jazz", domain: "jazz", era: 4, parents: ["bebop", "cool"], desc: "以少量和弦换取长时间即兴，张力来自音区、密度与重复。", signature: "音阶场域 · 慢和声节奏 · 长独奏" },
  { id: "freejazz", name: "自由爵士", en: "Free Jazz", domain: "jazz", era: 4, parents: ["modal"], desc: "取消预设和声与节拍，结构由集体互动即时生成。", signature: "无网格 · 集体互动 · 音色扩张" },
  { id: "fusion", name: "融合爵士", en: "Jazz Fusion", domain: "jazz", era: 4, parents: ["modal", "rock"], desc: "电声、放克律动与摇滚音量进入爵士，低音 riff 接管结构。", signature: "合成器 · 放克律动 · 大音量" },
  { id: "minimal", name: "极简主义", en: "Minimalism", domain: "innovation", era: 4, parents: ["serialism"], desc: "以重复与相位偏移构成过程，注意力从事件转向变化率。", signature: "重复 · 相位 · 过程" },
  { id: "soundmass", name: "音群 / 频谱", en: "Sound Mass & Spectral", domain: "classical", era: 4, parents: ["impressionism", "serialism"], desc: "以密集织体与泛音结构取代旋律主题，音色成为和声的生成器。", signature: "微复调 · 音簇 · 泛音分析" },
  { id: "soul", name: "灵魂与放克", en: "Soul & Funk", domain: "pop", era: 4, parents: ["rock"], desc: "把福音嗓音与舞池律动结合，节奏组的前推力成为作品核心。", signature: "反拍低音 · 铜管 riff · 呼喊" },
  { id: "disco", name: "迪斯科", en: "Disco", domain: "pop", era: 4, parents: ["soul"], desc: "为连续舞池设计，四拍低鼓与长段落结构服务 DJ 衔接。", signature: "四拍低鼓 · 长前奏 · 混编" },
  { id: "hiphop", name: "嘻哈", en: "Hip Hop", domain: "pop", era: 4, parents: ["soul", "disco"], desc: "采样与说唱把既有录音变成素材库，音乐史成为可引用的文本。", signature: "采样 · 鼓机 · 说唱 flow" },
  { id: "punk", name: "朋克", en: "Punk", domain: "pop", era: 4, parents: ["rock"], desc: "以低制作门槛与高能量回应产业膨胀，DIY 生产链成为美学。", signature: "快速 · 失真 · 三和弦" },
  { id: "ambient", name: "环境音乐", en: "Ambient", domain: "innovation", era: 4, parents: ["minimal", "concrete"], desc: "为场所而非专注聆听设计，以可忽略性与空间感为目标。", signature: "无节拍 · 长混响 · 循环" },

  // 纪元 5：算法与全球
  { id: "postminimal", name: "后极简", en: "Post-minimalism", domain: "innovation", era: 5, parents: ["minimal"], desc: "保留重复语法但恢复和声与情感表达，把过程音乐重新接入调性。", signature: "重复 + 调性 · 织体层次 · 情感回归" },
  { id: "soundart", name: "声音艺术", en: "Sound Art", domain: "innovation", era: 5, parents: ["ambient", "concrete"], desc: "以装置、空间与场所关系为媒介，声音从作品变为关系的揭示。", signature: "装置 · 空间 · 场所性" },
  { id: "algorithmic", name: "算法音乐", en: "Algorithmic Music", domain: "innovation", era: 5, parents: ["minimal", "electronic"], desc: "以规则与概率生成结构，作曲家设计生成空间而非具体音符。", signature: "规则系统 · 概率 · 实时生成" },
  { id: "generative", name: "生成式音频", en: "Generative Audio", domain: "innovation", era: 5, parents: ["algorithmic"], desc: "神经网络学习风格分布，提示词成为新的作曲界面。", signature: "潜在空间 · 提示词 · 风格采样" },
  { id: "contemporary-jazz", name: "当代爵士", en: "Contemporary Jazz", domain: "jazz", era: 5, parents: ["freejazz", "hiphop"], desc: "场景交叉：俱乐部、美术馆与流媒体同时生产爵士，历史语汇被重新编排。", signature: "大编制 · 跨界制作 · 历史引用" },
  { id: "globalpop", name: "全球流行", en: "Global Pop", domain: "pop", era: 5, parents: ["hiphop", "disco"], desc: "以算法分发为基础设施，语言与地域混合成为默认状态。", signature: "多语种 · 类型拼贴 · 歌单优化" },
  { id: "edm", name: "电子舞曲", en: "EDM", domain: "pop", era: 5, parents: ["disco"], desc: "以 Drop 与音色设计为核心的节庆音乐，制作即作曲。", signature: "Drop · 侧链压缩 · 音色设计" },
  { id: "bedroom", name: "卧室流行", en: "Bedroom Pop", domain: "pop", era: 5, parents: ["globalpop", "ambient"], desc: "家庭录音室完成的低预算制作，私密音色与低保真质感成为美学标记。", signature: "低保真 · 家庭录音 · 私密人声" },
];

export const getGenre = (id: string) => genres.find((g) => g.id === id);

export const genreCount = genres.length;
