export const VALID_BODY_FORMS = [
    '人形',
    '兽形',
    '有翼飞行',
    '蛇虫长条',
    '节肢多足',
    '畸变触手',
    '无定形',
];

export const VALID_ELEMENTS = [
    '火焰',
    '寒冰',
    '水生',
    '风',
    '雷电',
    '剧毒',
    '暗影',
    '死灵',
    '植物',
    '岩石',
    '金属',
    '神圣',
];

export const VALID_TEMPERAMENTS = [
    '凶恶',
    '邪异',
    '威严',
    '粗犷',
    '狡诈',
    '温和',
    '滑稽',
];

export const ELEMENT_SYNONYMS = new Map([
    ['火', '火焰'], ['火焰', '火焰'], ['烈焰', '火焰'], ['炎', '火焰'], ['熔岩', '火焰'], ['岩浆', '火焰'], ['灼热', '火焰'], ['炼狱火', '火焰'],
    ['冰', '寒冰'], ['寒冰', '寒冰'], ['冰霜', '寒冰'], ['霜', '寒冰'], ['冰雪', '寒冰'], ['霜冻', '寒冰'], ['雪', '寒冰'],
    ['水', '水生'], ['水生', '水生'], ['水流', '水生'], ['海洋', '水生'], ['深海', '水生'], ['潮汐', '水生'], ['海啸', '水生'], ['水栖', '水生'],
    ['风', '风'], ['气流', '风'], ['风暴', '风'], ['飓风', '风'], ['气', '风'], ['空气', '风'], ['云雾', '风'],
    ['雷', '雷电'], ['雷电', '雷电'], ['闪电', '雷电'], ['电', '雷电'], ['雷霆', '雷电'],
    ['毒', '剧毒'], ['剧毒', '剧毒'], ['毒液', '剧毒'], ['酸液', '剧毒'], ['腐蚀', '剧毒'], ['瘟疫', '剧毒'],
    ['暗', '暗影'], ['暗影', '暗影'], ['阴影', '暗影'], ['黑暗', '暗影'], ['虚空', '暗影'],
    ['死灵', '死灵'], ['亡灵', '死灵'], ['冥火', '死灵'], ['魂火', '死灵'], ['灵魂', '死灵'],
    ['植物', '植物'], ['木', '植物'], ['藤蔓', '植物'], ['自然', '植物'], ['森林', '植物'], ['草木', '植物'], ['孢子', '植物'],
    ['岩', '岩石'], ['岩石', '岩石'], ['大地', '岩石'], ['土', '岩石'], ['泥土', '岩石'], ['砂石', '岩石'], ['沙', '岩石'], ['晶石', '岩石'], ['水晶', '岩石'], ['石', '岩石'],
    ['金属', '金属'], ['铁', '金属'], ['钢铁', '金属'], ['青铜', '金属'], ['精金', '金属'], ['秘银', '金属'], ['发条', '金属'],
    ['神圣', '神圣'], ['圣光', '神圣'], ['光', '神圣'], ['光明', '神圣'], ['光芒', '神圣'], ['太阳', '神圣'],
]);

export const ROLE_SYNONYMS = new Map([
    ['战士', '战士'], ['斗士', '战士'], ['狂战士', '战士'], ['蛮兵', '战士'], ['杂兵', '战士'], ['突击兵', '战士'], ['武士', '战士'], ['剑士', '战士'], ['勇士', '战士'], ['步兵', '战士'],
    ['骑士', '骑士'], ['骑兵', '骑士'], ['圣骑士', '骑士'], ['死亡骑士', '骑士'], ['地狱骑士', '骑士'],
    ['法师', '法师'], ['施法者', '法师'], ['巫师', '法师'], ['术士', '法师'], ['魔导师', '法师'], ['纵火者', '法师'], ['纵火犯', '法师'], ['死灵法师', '法师'],
    ['牧师祭司', '牧师祭司'], ['牧师', '牧师祭司'], ['祭司', '牧师祭司'], ['神官', '牧师祭司'], ['教士', '牧师祭司'],
    ['盗贼刺客', '盗贼刺客'], ['盗贼', '盗贼刺客'], ['刺客', '盗贼刺客'], ['潜行者', '盗贼刺客'], ['斥候', '盗贼刺客'], ['侦察兵', '盗贼刺客'], ['劫匪', '盗贼刺客'],
    ['游侠射手', '游侠射手'], ['游侠', '游侠射手'], ['射手', '游侠射手'], ['弓箭手', '游侠射手'], ['弓手', '游侠射手'], ['猎手', '游侠射手'], ['猎人', '游侠射手'],
    ['武僧格斗', '武僧格斗'], ['武僧', '武僧格斗'], ['格斗家', '武僧格斗'], ['格斗', '武僧格斗'],
    ['吟游诗人', '吟游诗人'], ['战歌者', '吟游诗人'], ['舞者', '吟游诗人'], ['乐师', '吟游诗人'],
    ['士兵卫兵', '士兵卫兵'], ['士兵', '士兵卫兵'], ['卫兵', '士兵卫兵'], ['守卫', '士兵卫兵'], ['护卫', '士兵卫兵'], ['哨兵', '士兵卫兵'],
    ['邪教反派', '邪教反派'], ['邪教徒', '邪教反派'], ['教徒', '邪教反派'],
    ['萨满巫医', '萨满巫医'], ['萨满', '萨满巫医'], ['巫医', '萨满巫医'], ['德鲁伊', '萨满巫医'],
    ['首领Boss', '首领Boss'], ['首领', '首领Boss'], ['领主', '首领Boss'], ['头目', '首领Boss'], ['boss', '首领Boss'], ['Boss', '首领Boss'], ['BOSS', '首领Boss'], ['王', '首领Boss'], ['酋长', '首领Boss'], ['统领', '首领Boss'],
    ['坐骑伴宠', '坐骑伴宠'], ['坐骑', '坐骑伴宠'], ['战马', '坐骑伴宠'],
]);

/**
 * 三档松紧分类表：
 * - strict（严）：现实动物种属、亡灵三态、纯元素按属性拆死；绝不跨组，缺图直接留空。
 * - medium（中）：奇幻亚人怪与巫妖；优先匹配精确桶，池空时允许回退至同生态 nearGroup。
 * - loose（松）：纯奇幻大类（龙、恶魔、魔像、异怪三类、植物两类、精类）；形态+视觉特征对上即可。
 */
export const BUCKET_DEFINITIONS = [
    // ================= 第一档（严）：现实动物种属 =================
    {
        id: '动物:狼犬',
        tier: 'strict',
        aliases: ['狼', '犬', '狗', '狐', '豺', '座狼', '恐狼', '魔狼', '霜狼', '冰狼', '火狼', '血狼', '猎犬', '魔犬', '恶犬', '地狱犬', '三头犬', '地狱三头犬', '冥犬', '哥布林犬', '狼犬', '鬣狗', '狐狸', '妖狐', '九尾狐', '豺狼'],
        enPatterns: [/\bwolf\b/i, /\bwolves\b/i, /\bwarg\b/i, /\bhound\b/i, /\bdog\b/i, /\bfox\b/i, /\bhyena\b/i, /\bjackal\b/i, /\bcerberus\b/i, /\bbarghest\b/i, /\bshuck\b/i],
    },
    {
        id: '动物:猫科',
        tier: 'strict',
        aliases: ['狮', '狮子', '雄狮', '虎', '老虎', '剑齿虎', '白虎', '豹', '黑豹', '猎豹', '雪豹', '美洲狮', '山狮', '猞猁', '猫', '大猫', '魔猫', '野猫', '斯芬克斯', '狮身人面像', '曼提柯尔', '蝎尾狮', '狮身蝎尾兽', '奇美拉'],
        enPatterns: [/\blion\b/i, /\btiger\b/i, /\bleopard\b/i, /\bpanther\b/i, /\bcougar\b/i, /\bpuma\b/i, /\blynx\b/i, /\bcat\b/i, /\bsmilodon\b/i, /\bsphinx\b/i, /\bmanticore\b/i, /\bchimera\b/i],
    },
    {
        id: '动物:熊',
        tier: 'strict',
        aliases: ['熊', '黑熊', '棕熊', '灰熊', '白熊', '北极熊', '洞熊', '巨熊', '枭熊', '魔熊', '铁熊'],
        enPatterns: [/\bbear\b/i, /\bowlbear\b/i, /\bgrizzly\b/i],
    },
    {
        id: '动物:猿猩',
        tier: 'strict',
        aliases: ['猿', '猿形', '猿首', '猩猩', '大猩猩', '巨猿', '猴', '猴子', '狒狒', '雪人', '雪怪', '大脚怪', '魔猿'],
        enPatterns: [/\bape\b/i, /\bgorilla\b/i, /\bmonkey\b/i, /\bbaboon\b/i, /\byeti\b/i, /\bsasquatch\b/i, /\bgirallon\b/i],
    },
    {
        id: '动物:野猪',
        tier: 'strict',
        aliases: ['野猪', '猪', '巨猪', '疣猪', '恐猪', '魔猪', '山猪', '豪猪'],
        enPatterns: [/\bboar\b/i, /\bpig\b/i, /\bhog\b/i, /\bswine\b/i, /\bwarthog\b/i, /\bporcupine\b/i],
    },
    {
        id: '动物:獾鼬啮齿',
        tier: 'strict',
        aliases: ['獾', '钢鬃獾', '钢刺獾', '刺獾', '貂', '鼬', '黄鼠狼', '水獭', '狼獾', '鼠', '巨鼠', '老鼠', '仓鼠', '松鼠', '兔', '兔子', '野兔', '刺猬', '穿山甲', '鼹鼠', '海狸'],
        enPatterns: [/\bbadger\b/i, /\bwolverine\b/i, /\bweasel\b/i, /\botter\b/i, /\brat\b/i, /\bmouse\b/i, /\bmice\b/i, /\bsquirrel\b/i, /\brabbit\b/i, /\bhare\b/i, /\bhedgehog\b/i, /\bferret\b/i, /\bbeaver\b/i, /\bmole\b/i],
    },
    {
        id: '动物:鹿',
        tier: 'strict',
        aliases: ['鹿', '巨鹿', '雄鹿', '麋鹿', '驯鹿', '梅花鹿', '羚羊', '角鹿', '森冕巨鹿', '白鹿'],
        enPatterns: [/\bdeer\b/i, /\bstag\b/i, /\belk\b/i, /\bmoose\b/i, /\bantelope\b/i, /\bcaribou\b/i, /\breindeer\b/i],
    },
    {
        id: '动物:马',
        tier: 'strict',
        aliases: ['马', '战马', '野马', '天马', '飞马', '独角兽', '梦魇兽', '梦魇马', '驹', '驴', '骡', '斑马', '水马', '海马兽'],
        enPatterns: [/\bhorse\b/i, /\bsteed\b/i, /\bpegasus\b/i, /\bunicorn\b/i, /\bnightmare\b/i, /\bpony\b/i, /\bkelpie\b/i, /\bmustang\b/i],
    },
    {
        id: '动物:牛羊犀象',
        tier: 'strict',
        aliases: ['牛', '公牛', '野牛', '牦牛', '水牛', '蛮牛', '铁牛', '羊', '山羊', '绵羊', '公羊', '魔羊', '犀', '犀牛', '巨犀', '象', '象形', '大象', '猛犸', '猛犸象', '长毛象', '河马', '骆驼'],
        enPatterns: [/\bbull\b/i, /\box\b/i, /\bbison\b/i, /\bbuffalo\b/i, /\byak\b/i, /\bgoat\b/i, /\bram\b/i, /\bsheep\b/i, /\brhino/i, /\belephant\b/i, /\bmammoth\b/i, /\bmastodon\b/i, /\bhippo/i, /\bcamel\b/i, /\bgorgon\b/i, /\baurochs\b/i],
    },
    {
        id: '动物:猛禽飞鸟',
        tier: 'strict',
        aliases: ['鹰', '老鹰', '巨鹰', '雕', '金雕', '枭', '猫头鹰', '鹫', '秃鹫', '风鹫', '铁翼鹫', '鸦', '乌鸦', '渡鸦', '鸟', '巨鸟', '怪鸟', '猛禽', '凤凰', '不死鸟', '火鸟', '雷鸟', '鹏', '大鹏', '狮鹫', '骏鹰', '鹰马', '鹤', '天鹅', '鹅', '鸭', '鸡', '公鸡', '孔雀', '鹦鹉', '蜂鸟', '企鹅', '海鸥', '信天翁', '蝙蝠', '巨蝠', '吸血蝠', '鹰身女妖', '哈比', '翼龙'],
        enPatterns: [/\beagle\b/i, /\bowl\b/i, /\bhawk\b/i, /\bfalcon\b/i, /\braven\b/i, /\bcrow\b/i, /\bvulture\b/i, /\bbird\b/i, /\bphoenix\b/i, /\bgriffon\b/i, /\bgriffin\b/i, /\bhippogriff\b/i, /\broc\b/i, /\bbat\b/i, /\bharpy\b/i, /\bpenguin\b/i, /\bswan\b/i, /\bcrane\b/i, /\bpterosaur\b/i, /\bpteranodon\b/i, /\bthunderbird\b/i, /\bstirge\b/i],
    },
    {
        id: '动物:蛇蟒',
        tier: 'strict',
        aliases: ['蛇', '巨蛇', '毒蛇', '大蛇', '蟒', '蟒蛇', '巨蟒', '森蚺', '蚺', '蝮蛇', '眼镜蛇', '响尾蛇', '羽蛇', '双头蛇', '九头蛇', '多头蛇', '海蛇', '蛟'],
        enPatterns: [/\bsnake\b/i, /\bserpent\b/i, /\bpython\b/i, /\banaconda\b/i, /\bviper\b/i, /\bcobra\b/i, /\bboa\b/i, /\bcouatl\b/i, /\bhydra\b/i, /\bamphisbaena\b/i],
    },
    {
        id: '动物:蠕虫',
        tier: 'strict',
        aliases: ['蠕虫', '巨蠕虫', '沙虫', '紫虫', '地虫', '寄生虫', '水蛭', '蚂蟥', '巨蛭', '蛞蝓', '鼻涕虫', '蜗牛', '魔蜗'],
        enPatterns: [/\bworm\b/i, /\bleech\b/i, /\bslug\b/i, /\bsnail\b/i, /\bmaggot\b/i, /\bgrub\b/i, /\bflail snail\b/i],
    },
    {
        id: '动物:鳄龟',
        tier: 'strict',
        aliases: ['鳄', '鳄鱼', '巨鳄', '短吻鳄', '凯门鳄', '骸鳄', '龟', '乌龟', '巨龟', '海龟', '陆龟', '龙龟', '鳄龟', '鳖', '墓壳兽'],
        enPatterns: [/\bcrocodile\b/i, /\balligator\b/i, /\bcaiman\b/i, /\bturtle\b/i, /\btortoise\b/i, /\bdragon turtle\b/i, /\bsnapping turtle\b/i],
    },
    {
        id: '动物:蛙蜥恐龙',
        tier: 'strict',
        aliases: ['蛙', '青蛙', '巨蛙', '毒蛙', '蟾', '蟾蜍', '巨蟾', '蜥蜴', '巨蜥', '火蜥蜴', '石化蜥蜴', '蝾螈', '壁虎', '变色龙', '鸡蛇兽', '恐龙', '霸王龙', '暴龙', '迅猛龙', '三角龙', '剑龙', '甲龙', '梁龙', '棘龙', '禽龙'],
        enPatterns: [/\bfrog\b/i, /\btoad\b/i, /\blizard\b/i, /\bsalamander\b/i, /\bnewt\b/i, /\bgecko\b/i, /\bchameleon\b/i, /\bbasilisk\b/i, /\bcockatrice\b/i, /\bdinosaur\b/i, /\btyrannosaur/i, /\braptor\b/i, /\btriceratops\b/i, /\bstegosaur/i, /\bankylosaur/i, /\bbrontosaur/i, /\bmonitor\b/i, /\bslurk\b/i],
    },
    {
        id: '动物:蜘蛛',
        tier: 'strict',
        aliases: ['蜘蛛', '巨蜘蛛', '巨型蜘蛛', '毒蜘蛛', '蛛', '毒蛛', '黑寡妇', '狼蛛', '相移蜘蛛', '幽影蛛', '冰蛛', '火蛛', '蛛魔', '蛛化精灵'],
        enPatterns: [/\bspider\b/i, /\barachnid\b/i, /\btarantula\b/i, /\bdrider\b/i, /\bettercap\b/i, /\banadi\b/i],
    },
    {
        id: '动物:蝎蟹甲壳',
        tier: 'strict',
        aliases: ['蝎', '蝎形', '蝎子', '巨蝎', '毒蝎', '蟹', '蟹形', '螃蟹', '巨蟹', '魔蟹', '龙虾', '虾', '螯虾', '甲虫', '巨甲虫', '兜虫', '独角仙', '锹形虫', '圣甲虫', '金龟子', '螳螂', '巨螳螂', '蜈蚣', '巨蜈蚣', '马陆', '蝗虫', '蚱蜢', '蟋蟀', '蟑螂', '蚁', '蚂蚁', '巨蚁', '蚁狮', '白蚁', '虱', '跳蚤', '节肢虫'],
        enPatterns: [/\bscorpion\b/i, /\bcrab\b/i, /\blobster\b/i, /\bshrimp\b/i, /\bbeetle\b/i, /\bscarab\b/i, /\bmantis\b/i, /\bcentipede\b/i, /\bmillipede\b/i, /\blocust\b/i, /\bcockroach\b/i, /\bant\b/i, /\bantlion\b/i, /\btermite\b/i, /\bchuul\b/i, /\bankhrav\b/i, /\bremorhaz\b/i, /\bcrawler\b/i],
    },
    {
        id: '动物:蜂蝶飞虫',
        tier: 'strict',
        aliases: ['蜂', '蜜蜂', '黄蜂', '胡蜂', '马蜂', '花蜂', '巨蜂', '蜂群', '蝶', '蝴蝶', '霞翼蝶', '蛾', '飞蛾', '巨蛾', '蚊', '巨蚊', '蜻蜓', '苍蝇', '巨蝇', '蝉', '萤火虫'],
        enPatterns: [/\bbee\b/i, /\bwasp\b/i, /\bhornet\b/i, /\bbutterfly\b/i, /\bmoth\b/i, /\bmosquito\b/i, /\bdragonfly\b/i, /\bfly\b/i, /\bflies\b/i, /\bcicada\b/i, /\bfirefly\b/i],
    },
    {
        id: '动物:鱼鲨鲸',
        tier: 'strict',
        aliases: ['鱼', '巨鱼', '怪鱼', '食人鱼', '鲨', '鲨鱼', '巨齿鲨', '鲸', '鲸鱼', '虎鲸', '海豚', '海豹', '海象', '海狮', '海牛', '鳐', '鳐鱼', '蝠鲼', '鳗', '巨鳗', '电鳗', '海马', '灯笼鱼', '鮟鱇鱼'],
        enPatterns: [/\bfish\b/i, /\bshark\b/i, /\bwhale\b/i, /\borca\b/i, /\bdolphin\b/i, /\bseal\b/i, /\bwalrus\b/i, /\bmanatee\b/i, /\bmanta\b/i, /\bray\b/i, /\beel\b/i, /\bseahorse\b/i, /\bpiranha\b/i, /\bangler\b/i, /\bbarracuda\b/i],
    },
    {
        id: '动物:章鱼水母软体',
        tier: 'strict',
        aliases: ['章鱼', '巨章鱼', '八爪鱼', '乌贼', '鱿鱼', '巨型乌贼', '大王乌贼', '克拉肯', '海怪乌贼', '水母', '海葵', '巨蚌', '蛤', '蛤蜊', '海螺', '贝壳怪', '海星', '海胆'],
        enPatterns: [/\boctopus\b/i, /\bsquid\b/i, /\bkraken\b/i, /\bjellyfish\b/i, /\banemone\b/i, /\bclam\b/i, /\boyster\b/i, /\bnautilus\b/i, /\bstarfish\b/i, /\burchin\b/i],
    },

    // ================= 第一档（严）：亡灵三态 =================
    {
        id: '亡灵:骷髅',
        tier: 'strict',
        aliases: ['骷髅', '骸骨', '白骨', '骷髅兵', '骷髅战士', '骷髅骑士', '骷髅弓手', '骷髅法师', '骨兵', '骨骑', '骸骑', '无首骸骑', '骨犬', '骸犬', '骷髅犬', '骨龙', '亡灵龙', '骨兽', '骨魔', '骷髅鳄鱼', '万骨巨像', '半巫妖', '白骨守卫', '锈甲骷髅', '骨弓守卫'],
        enPatterns: [/\bskeleton\b/i, /\bskeletal\b/i, /\bbone\b/i, /\bskull\b/i, /\bdemilich\b/i, /\bgraveknight\b/i],
    },
    {
        id: '亡灵:腐尸',
        tier: 'strict',
        aliases: ['僵尸', '丧尸', '食尸鬼', '尸鬼', '腐尸', '木乃伊', '尸妖', '活尸', '行尸', '血尸', '尸魔', '腐烂死尸', '干尸', '缝合尸', '尸傀', '缚灵尸', '尸王'],
        enPatterns: [/\bzombie\b/i, /\bghoul\b/i, /\bghast\b/i, /\bmummy\b/i, /\bwight\b/i, /\bdraugr\b/i, /\bcorpse\b/i, /\bshambler\b/i, /\bhusk\b/i, /\bmohrg\b/i, /\brevenant\b/i],
    },
    {
        id: '亡灵:幽灵',
        tier: 'strict',
        aliases: ['幽灵', '怨灵', '鬼魂', '魂魄', '女妖', '报丧女妖', '灵体', '亡魂', '幽魂', '冤魂', '鬼火', '暗影灵', '阴影', '阴魂', '魂灵', '幽影', '虚灵', '恶灵', '缚灵', '死灵幽影', '暗影潜伏者'],
        enPatterns: [/\bghost\b/i, /\bwraith\b/i, /\bspecter\b/i, /\bspectre\b/i, /\bbanshee\b/i, /\bphantom\b/i, /\bpoltergeist\b/i, /\bshadow\b/i, /\bspirit\b/i, /\bshade\b/i, /\bhaunt\b/i, /\bwill-o'-wisp\b/i, /\ballip\b/i, /\bpolong\b/i],
    },
    {
        id: '亡灵:巫妖',
        tier: 'medium',
        nearGroup: '近亲:骸骨亡灵',
        aliases: ['巫妖', '死灵法师', '骸骨法师', '骨巫', '墓誓骨巫', '亡灵法师', '大巫妖'],
        enPatterns: [/\blich\b/i, /\bnecromancer\b/i],
    },

    // ================= 第一档（严）：纯元素按属性拆死 =================
    ...VALID_ELEMENTS.map(el => ({
        id: `元素:${el}`,
        tier: 'strict',
        elementKey: el,
        aliases: [
            `${el}元素`,
            `${el}元素灵`,
            `${el}巨灵`,
            ...(el === '火焰' ? ['火元素', '炎灵', '火灵', '火焰元素', '炉心炎灵', '熔岩元素', '熔脉元素', '伊夫利特', '火巨灵'] : []),
            ...(el === '寒冰' ? ['冰元素', '冰灵', '寒冰元素', '冰霜元素', '霜灵'] : []),
            ...(el === '水生' ? ['水元素', '水灵', '海洋元素', '海啸元素', '水巨灵', '玛利德'] : []),
            ...(el === '风' ? ['风元素', '气元素', '风灵', '风絮小灵', '气巨灵', '风暴元素', '灯神'] : []),
            ...(el === '雷电' ? ['雷元素', '电元素', '雷灵', '闪电元素', '雷霆元素'] : []),
            ...(el === '岩石' ? ['土元素', '岩元素', '地元素', '岩石元素', '山核巨灵', '土巨灵', '晶辉元素', '水晶元素', '沙元素'] : []),
            ...(el === '金属' ? ['金属元素', '铁元素', '金元素', '钢灵'] : []),
            ...(el === '暗影' ? ['暗元素', '暗影元素', '蚀光暗灵', '暗灵', '虚空元素'] : []),
            ...(el === '神圣' ? ['光元素', '圣光元素', '光灵', '辉光元素'] : []),
            ...(el === '植物' ? ['木元素', '自然元素', '木灵'] : []),
            ...(el === '剧毒' ? ['毒元素', '酸液元素', '剧毒元素'] : []),
            ...(el === '死灵' ? ['死灵元素', '负能量元素'] : []),
        ],
        enPatterns: [],
    })),

    // ================= 第二档（中）：奇幻亚人怪（精确优先，近亲圈可顶） =================
    {
        id: '亚人:哥布林',
        tier: 'medium',
        nearGroup: '近亲:矮小洞穴怪',
        aliases: ['哥布林', '地精', '大地精', '熊地精', '绿皮小鬼', '哥布林战士', '哥布林萨满', '哥布林射手', '哥布林王', '哥布林纵火者', '哥布林纵火犯', '哥布林突击兵'],
        enPatterns: [/\bgoblin\b/i, /\bhobgoblin\b/i, /\bbugbear\b/i],
    },
    {
        id: '亚人:狗头人',
        tier: 'medium',
        nearGroup: '近亲:矮小洞穴怪',
        aliases: ['狗头人', '狗头人战士', '狗头人萨满', '狗头人法师', '狗头人斥候', '龙裔狗头人'],
        enPatterns: [/\bkobold\b/i],
    },
    {
        id: '亚人:洞穴小怪',
        tier: 'medium',
        nearGroup: '近亲:矮小洞穴怪',
        aliases: ['小魔鬼', '格雷姆林', '小妖魔', '螨妖', '莫洛克', '扼喉怪', '洞穴小怪', '地底矮怪', '小恶魔', '鬼怪小兵', '卡利格尼', '暗潜怪'],
        enPatterns: [/\bgremlin\b/i, /\bmitflit\b/i, /\bpugwampi\b/i, /\bmorlock\b/i, /\bchoker\b/i, /\bcaligni\b/i, /\bdero\b/i, /\bspriggan\b/i, /\bimp\b/i, /\bquasit\b/i, /\bxvart\b/i],
    },
    {
        id: '亚人:巨魔',
        tier: 'medium',
        nearGroup: '近亲:高大重型亚人',
        aliases: ['巨魔', '山巨魔', '洞穴巨魔', '霜巨魔', '沼泽巨魔', '双头巨魔'],
        enPatterns: [/\btroll\b/i],
    },
    {
        id: '亚人:食人魔巨人',
        tier: 'medium',
        nearGroup: '近亲:高大重型亚人',
        aliases: ['食人魔', '巨人', '山巨人', '丘陵巨人', '霜巨人', '火巨人', '石巨人', '云巨人', '风暴巨人', '独眼巨人', '双头巨人', '泰坦', '巨灵战士'],
        enPatterns: [/\bogre\b/i, /\bgiant\b/i, /\bcyclops\b/i, /\bettin\b/i, /\btitan\b/i, /\bfomorian\b/i],
    },
    {
        id: '亚人:豺狼人兽人怪',
        tier: 'medium',
        nearGroup: '近亲:高大重型亚人',
        aliases: ['豺狼人', '兽人怪', '野蛮兽人', '牛头人', '米诺陶', '猪头人', '半兽人怪', '鼠人怪', '乌德凡', '恶鬼武士', '鬼族'],
        enPatterns: [/\bgnoll\b/i, /\bkholo\b/i, /\bminotaur\b/i, /\burdefhan\b/i, /\boni\b/i, /\bboggard\b/i, /\borc\b/i],
    },
    {
        id: '亚人:蜥蜴人蛇人',
        tier: 'medium',
        nearGroup: '近亲:鳞甲水生亚人',
        aliases: ['蜥蜴人', '蛇人', '蛇身怪', '蛇发怪', '穴居蜥蜴人', '苏尔加斯', '蜥蜴战士', '蛇妖', '娜迦', '拉米亚', '美杜莎', '蛇发女妖', '半蛇人'],
        enPatterns: [/\blizardfolk\b/i, /\biruxi\b/i, /\bxulgath\b/i, /\btroglodyte\b/i, /\bserpentfolk\b/i, /\bnaga\b/i, /\bmedusa\b/i, /\blamia\b/i, /\byuan-ti\b/i],
    },
    {
        id: '亚人:鱼人海怪',
        tier: 'medium',
        nearGroup: '近亲:鳞甲水生亚人',
        aliases: ['鱼人', '鱼人怪', '寇涛鱼人', '斯库姆', '蛙人', '深潜者', '沙华鱼人', '海妖', '人鱼怪', '海魔'],
        enPatterns: [/\bskum\b/i, /\bkuo-toa\b/i, /\bsahuagin\b/i, /\bdeep one\b/i, /\bmerfolk\b/i, /\btriton\b/i, /\bsea hag\b/i, /\bcecilia\b/i, /\bgrindylow\b/i],
    },

    // ================= 第三档（松）：高奇幻宽松大类 =================
    {
        id: '龙类',
        tier: 'loose',
        aliases: ['龙', '巨龙', '真龙', '红龙', '蓝龙', '绿龙', '黑龙', '白龙', '金龙', '银龙', '青铜龙', '赤铜龙', '黄铜龙', '黑曜龙', '森林龙', '海龙', '地龙', '土龙', '冰龙', '火龙', '雷龙', '毒龙', '暗影龙', '魔龙', '古龙', '雏龙', '幼龙', '飞龙', '双足飞龙', '火焰飞龙', '亚龙', '林诺姆', '伪龙', '妖精龙', '龙兽', '翼龙兽'],
        enPatterns: [/\bdragon\b/i, /\bwyvern\b/i, /\bdrake\b/i, /\blinnorm\b/i, /\bwyrm\b/i, /\bjabberwock\b/i],
    },
    {
        id: '恶魔魔鬼',
        tier: 'loose',
        aliases: ['恶魔', '魔鬼', '深渊恶魔', '炼狱魔鬼', '炎魔', '巴洛炎魔', '魅魔', '欲魔', '暗影欲魔', '魔魂', '锁链魔', '深渊领主', '炼狱领主', '罗刹', '修罗', '魔裔怪', '邪魔', '恶鬼', '魔神', '大魔鬼', '角魔', '骨魔', '冰魔', '火魔', '影魔', '翼魔', '魔怪'],
        enPatterns: [/demon\b/i, /devil\b/i, /daemon\b/i, /\bfiend\b/i, /\brak[cs]hasa\b/i, /\bqlippoth\b/i, /\bbalor\b/i, /\bsuccubus\b/i, /\basura\b/i, /\bvelstrac\b/i, /\bkyton\b/i, /\bmarilith\b/i, /\bvrock\b/i, /\bglabrezu\b/i, /\bpit fiend\b/i, /\berinyes\b/i, /\bhellcat\b/i],
    },
    {
        id: '魔像构装',
        tier: 'loose',
        aliases: ['魔像', '石魔像', '铁魔像', '精金魔像', '血肉魔像', '冰魔像', '黏土魔像', '木魔像', '水晶魔像', '傀儡', '机械傀儡', '机关傀儡', '发条傀儡', '发条士兵', '构装体', '构装', '石像', '活体雕像', '雕像', '石像鬼', '活化盔甲', '活化家具', '活化器物', '机械人', '铁人', '稻草人', '人造人', '炼金造物', '自动机'],
        enPatterns: [/\bgolem\b/i, /\bconstruct\b/i, /\bclockwork\b/i, /\bautomaton\b/i, /\banimated\b/i, /\bgargoyle\b/i, /\bhomunculus\b/i, /\bscarecrow\b/i, /\bstatue\b/i, /\bcolossus\b/i, /\bshield guardian\b/i, /\bsoulbound\b/i],
    },
    {
        id: '异怪:史莱姆',
        tier: 'loose',
        aliases: ['史莱姆', '黏液怪', '软泥怪', '软泥', '泥怪', '浆怪', '果冻怪', '凝胶怪', '胶质怪', '凝胶方块', '星砂史莱姆', '融衣黏胶史莱姆', '流铁浆怪', '黑布丁', '赭冻怪'],
        enPatterns: [/\bslime\b/i, /\booze\b/i, /\bjelly\b/i, /\bpudding\b/i, /\bplasm\b/i, /\bgelatinous\b/i],
    },
    {
        id: '异怪:宝箱拟态',
        tier: 'loose',
        aliases: ['宝箱怪', '拟态怪', '拟态宝箱怪', '吞陷拟态宝箱怪', '变形怪'],
        enPatterns: [/\bmimic\b/i],
    },
    {
        id: '异怪:触手多眼',
        tier: 'loose',
        aliases: ['触手怪', '异怪', '畸变体', '畸变怪', '克苏鲁怪', '多眼怪', '魔眼', '催眠魔眼', '眼魔', '眼球怪', '漂浮眼球', '大脑怪', '噬脑怪', '夺心魔', '絮语魔怪', '修格斯', '阿波利斯', '食腐兽', '披风怪', '绳魔', '触须怪', '肉团怪', '畸形怪', '深渊异形', '暗影异形'],
        enPatterns: [/\baberration\b/i, /\btentacle\b/i, /\bshoggoth\b/i, /\bgibbering\b/i, /\botyugh\b/i, /\baboleth\b/i, /\bbehir\b/i, /\broper\b/i, /\bcloaker\b/i, /\bflumph\b/i, /\bgug\b/i, /\bintellect devourer\b/i, /\bmind flayer\b/i, /\bdarkmantle\b/i, /\bdestrachan\b/i, /\bdrakauthix\b/i, /\bfaceless\b/i],
    },
    {
        id: '植物:树藤花妖',
        tier: 'loose',
        aliases: ['树精', '树人', '古树精', '树妖', '莱西', '花妖', '食人花', '藤蔓怪', '藤怪', '荆棘怪', '曼德拉草', '蔓生怪', '沼泽蔓怪', '植物怪', '捕蝇草怪', '荆棘兽', '枯木怪'],
        enPatterns: [/\btreant\b/i, /\beleshy\b/i, /\bleshy\b/i, /\bplant\b/i, /\bvine\b/i, /\bdryad\b/i, /\bmandragora\b/i, /\bshambling mound\b/i, /\bthorny\b/i, /\bbramble\b/i, /\bflytrap\b/i, /\bweed\b/i, /\bsprigjack\b/i, /\barboreal\b/i],
    },
    {
        id: '植物:蘑菇菌类',
        tier: 'loose',
        aliases: ['蘑菇怪', '蘑菇人', '蘑菇', '真菌怪', '菌人', '菌丝怪', '孢子怪', '毒菇怪', '紫蕈'],
        enPatterns: [/\bfungus\b/i, /\bfungal\b/i, /\bmushroom\b/i, /\bmyceloid\b/i, /\bspore\b/i, /\bviolet fungus\b/i, /\bbasidirond\b/i, /\bphycomid\b/i],
    },
    {
        id: '妖精精类',
        tier: 'loose',
        aliases: ['妖精', '精类', '小精灵', '小妖精', '仙女', '水精', '树仙', '皮克精', '红帽精', '鬼婆', '夜巫', '沼泽女巫', '半羊人', '萨提尔', '自然精灵', '天使', '神裔', '圣灵', '圣使', '神使', '风精'],
        enPatterns: [/\bfey\b/i, /\bfairy\b/i, /\bpixie\b/i, /\bsprite\b/i, /\bnymph\b/i, /\bredcap\b/i, /\bhag\b/i, /\bsatyr\b/i, /\bbrownie\b/i, /\barchon\b/i, /\bangel\b/i, /\bazata\b/i, /\baeon\b/i, /\bagathion\b/i, /\bcelestial\b/i, /\bvalkyrie\b/i, /\bkelpie\b/i],
    },
];

export const BUCKET_BY_ID = new Map(BUCKET_DEFINITIONS.map(def => [def.id, def]));

/**
 * 仅允许松档大类在没有命中具体物种词时，回退到默认松档桶。
 * 严档（野兽、魔兽、亡灵、元素）与中档（亚人怪物，除非给出明确物种）不做盲目大类兜底。
 */
export const LOOSE_CATEGORY_FALLBACK = new Map([
    ['龙类', '龙类'],
    ['恶魔魔鬼', '恶魔魔鬼'],
    ['构装体', '魔像构装'],
    ['异怪', '异怪:触手多眼'],
    ['植物菌类', '植物:树藤花妖'],
    ['精类', '妖精精类'],
]);

/**
 * 形态宽容规则：仅针对极少数视觉上天然横跨两种形态的桶放宽，防误杀。
 */
export const COMPATIBLE_FORM_GROUPS = new Map([
    ['龙类', [new Set(['有翼飞行', '兽形', '蛇虫长条'])]],
    ['亡灵:幽灵', [new Set(['人形', '无定形'])]],
    ...VALID_ELEMENTS.map(el => [`元素:${el}`, [new Set(['人形', '无定形', '兽形'])]]),
]);

export function areBodyFormsCompatible(bucketId, queryForm, entryForm) {
    if (!queryForm || !entryForm) return true;
    if (queryForm === entryForm) return true;
    const groups = COMPATIBLE_FORM_GROUPS.get(bucketId);
    if (!groups) return false;
    return groups.some(set => set.has(queryForm) && set.has(entryForm));
}

// 常见中文职业/头衔/强度后缀，剥离后再看结尾中心语
const STRIPPABLE_SUFFIXES = [
    '首领', '领主', '酋长', '统领', '头目', '精英', '冠军', '霸主', '主宰',
    '战士', '骑士', '法师', '萨满', '祭司', '牧师', '射手', '弓手', '弓箭手',
    '刺客', '盗贼', '斥候', '侦察兵', '潜伏者', '潜行者', '伏击者', '暗杀者', '猎手', '猎人', '游侠', '掠夺者', '折磨者',
    '卫兵', '守卫', '护卫', '哨兵', '士兵', '突击兵',
    '纵火者', '纵火犯', '战歌者', '巫医', '术士', '巫师', '拾荒者', '教徒', '鞭手', '佣兵',
    '幼体', '幼崽', '雏体', '成年体', '成体', '古体', '巨兽', '魔兽', '魔物', '怪物', '王', '后', '怪', '兽', '魔',
].sort((a, b) => b.length - a.length);

// 构建别名精确查找表与后缀词根表（按长度降序，优先最长词根）
const EXACT_ALIAS_MAP = new Map();
const SUFFIX_ROOTS = [];

for (const def of BUCKET_DEFINITIONS) {
    for (const rawAlias of def.aliases) {
        const alias = normalizeText(rawAlias);
        if (!alias) continue;
        if (!EXACT_ALIAS_MAP.has(alias)) {
            EXACT_ALIAS_MAP.set(alias, def);
        }
        SUFFIX_ROOTS.push({ root: alias, def });
    }
}
SUFFIX_ROOTS.sort((a, b) => b.root.length - a.root.length);

export function normalizeText(value) {
    return typeof value === 'string' ? value.trim().normalize('NFKC') : '';
}

export function normalizeElement(value) {
    const text = normalizeText(value);
    if (!text) return '';
    return ELEMENT_SYNONYMS.get(text) ?? '';
}

export function normalizeElements(values) {
    const list = Array.isArray(values) ? values : [values];
    const out = new Set();
    for (const item of list) {
        const mapped = normalizeElement(item);
        if (mapped) out.add(mapped);
    }
    return [...out];
}

export function normalizeRole(value) {
    const text = normalizeText(value);
    if (!text) return '';
    return ROLE_SYNONYMS.get(text) ?? '';
}

export function normalizeRoles(values) {
    const list = Array.isArray(values) ? values : [values];
    const out = new Set();
    for (const item of list) {
        const mapped = normalizeRole(item);
        if (mapped) out.add(mapped);
    }
    return [...out];
}

function stripTrailingModifiers(term) {
    let current = term;
    for (let pass = 0; pass < 3; pass++) {
        let changed = false;
        for (const suffix of STRIPPABLE_SUFFIXES) {
            if (current.length > suffix.length && current.endsWith(suffix)) {
                const candidate = current.slice(0, -suffix.length);
                // 防止把“哥布林王”以外如“宝箱怪”本身在词典里已存在的词剥坏
                if (EXACT_ALIAS_MAP.has(current)) return current;
                if (candidate.length >= 1) {
                    current = candidate;
                    changed = true;
                    break;
                }
            }
        }
        if (!changed) break;
    }
    return current;
}

// 中文里末尾字碰巧撞上其他动物词根的独立物种，禁止做单字尾词误匹配
const SUFFIX_FALSE_FRIENDS = [
    '长颈鹿', '袋鼠', '熊猫', '大熊猫', '小熊猫', '浣熊', '水豚', '羊驼', '树懒', '考拉', '鸭嘴兽', '食蚁兽',
];

function matchSingleSpeciesTerm(rawTerm) {
    const term = normalizeText(rawTerm);
    if (!term) return null;

    // 1. 整词精确查表（如“哥布林犬”直接命中“动物:狼犬”，“宝箱怪”命中“异怪:宝箱拟态”）
    const exact = EXACT_ALIAS_MAP.get(term);
    if (exact) return { def: exact, matchedBy: 'exact', term };

    // 2. 剥离职业/头衔后缀后再次整词查表（如“哥布林纵火犯” -> “哥布林”）
    const stripped = stripTrailingModifiers(term);
    if (stripped !== term) {
        const afterStrip = EXACT_ALIAS_MAP.get(stripped);
        if (afterStrip) return { def: afterStrip, matchedBy: 'stripped', term: stripped };
    }

    // 防止「长颈鹿→鹿」「熊猫→猫」「袋鼠→鼠」「浣熊→熊」这类中文假朋友词误匹配
    for (const bad of SUFFIX_FALSE_FRIENDS) {
        if (term.endsWith(bad) || stripped.endsWith(bad)) return null;
    }

    // 3. 中文尾词中心语匹配（如“霜原白狼王” -> “霜原白狼” -> 尾词“狼” -> “动物:狼犬”）
    //    先在剥离后的词尾匹配，再在原词尾匹配
    for (const target of (stripped !== term ? [stripped, term] : [term])) {
        for (const { root, def } of SUFFIX_ROOTS) {
            if (target.length > root.length && target.endsWith(root)) {
                return { def, matchedBy: 'suffix', term: root };
            }
        }
    }

    return null;
}

/**
 * 解析查询条件对应的目标桶（用于运行时匹配）：
 * 返回 { bucketId, tier, nearGroup, fromCategoryFallback, matchedTerm } 或 null（表示严档无匹配，应留空）
 */
export function resolveMonsterQueryBucket({ species = [], category = '', elements = [] }) {
    const speciesList = (Array.isArray(species) ? species : [species])
        .map(normalizeText)
        .filter(Boolean);
    const normCategory = normalizeText(category);
    const normElements = normalizeElements(elements);

    // A. 若显式为纯元素且给出了明确属性元素，优先锁定严档元素桶（例如「火焰元素」或「炉心炎灵」+「火焰」）
    const looksElemental = normCategory === '元素' || speciesList.some(s => /元素|炎灵|水灵|风灵|岩灵|暗灵|光灵|巨灵/.test(s));
    if (looksElemental) {
        // 先看物种名里有没有精确命中某元素桶
        for (const term of speciesList) {
            const hit = matchSingleSpeciesTerm(term);
            if (hit && hit.def.id.startsWith('元素:')) {
                return {
                    bucketId: hit.def.id,
                    tier: hit.def.tier,
                    nearGroup: null,
                    fromCategoryFallback: false,
                    matchedTerm: hit.term,
                };
            }
        }
        // 再看属性元素字段
        if (normElements.length > 0) {
            const bucketId = `元素:${normElements[0]}`;
            const def = BUCKET_BY_ID.get(bucketId);
            if (def) {
                return {
                    bucketId: def.id,
                    tier: def.tier,
                    nearGroup: null,
                    fromCategoryFallback: false,
                    matchedTerm: normElements[0],
                };
            }
        }
        return null; // 纯元素但连属性都没说清，严档留空
    }

    // B. 先对全部物种词做精确/剥后缀匹配，再做尾词匹配（防止泛后缀抢占后面更准确的物种大名）
    const hits = speciesList
        .map(term => ({ term, hit: matchSingleSpeciesTerm(term) }))
        .filter(item => item.hit);
    const chosen = hits.find(item => item.hit.matchedBy === 'exact' || item.hit.matchedBy === 'stripped') ?? hits[0];
    if (chosen) {
        const { term, hit } = chosen;
        // 如果物种同时带亡灵特征词 + 动物词（如“骷髅鳄鱼”），先判死灵外壳再判动物
        if (normCategory === '亡灵' && !hit.def.id.startsWith('亡灵:')) {
            if (/骷髅|骸骨|白骨|骨/.test(term)) {
                const skel = BUCKET_BY_ID.get('亡灵:骷髅');
                return { bucketId: skel.id, tier: skel.tier, nearGroup: null, fromCategoryFallback: false, matchedTerm: term };
            }
            if (/僵尸|丧尸|食尸鬼|腐尸|尸/.test(term)) {
                const rot = BUCKET_BY_ID.get('亡灵:腐尸');
                return { bucketId: rot.id, tier: rot.tier, nearGroup: null, fromCategoryFallback: false, matchedTerm: term };
            }
            if (/幽灵|怨灵|魂|灵体|女妖/.test(term)) {
                const ghost = BUCKET_BY_ID.get('亡灵:幽灵');
                return { bucketId: ghost.id, tier: ghost.tier, nearGroup: null, fromCategoryFallback: false, matchedTerm: term };
            }
        }
        return {
            bucketId: hit.def.id,
            tier: hit.def.tier,
            nearGroup: hit.def.nearGroup ?? null,
            fromCategoryFallback: false,
            matchedTerm: hit.term,
        };
    }

    // C. 物种词全部未命中：只允许第三档（松）的大类回退，第一/二档直接留空
    const looseBucketId = LOOSE_CATEGORY_FALLBACK.get(normCategory);
    if (looseBucketId) {
        const def = BUCKET_BY_ID.get(looseBucketId);
        return {
            bucketId: def.id,
            tier: def.tier,
            nearGroup: null,
            fromCategoryFallback: true,
            matchedTerm: normCategory,
        };
    }

    return null;
}

/**
 * 为图库中的一条怪物记录归类（允许复合怪挂 1~2 个桶，如骨龙 -> ["亡灵:骷髅", "龙类"]）
 */
export function classifyMonsterRecord({
    names = [],
    nameEn = '',
    category = '',
    elements = [],
    keywords = [],
    visualIdentity = '',
    description = '',
}) {
    const foundBuckets = new Set();
    const normCategory = normalizeText(category);
    const normElements = normalizeElements(elements);
    const cleanNames = names.map(normalizeText).filter(Boolean);
    const enText = normalizeText(nameEn);
    const combinedText = [cleanNames.join(' '), visualIdentity, keywords.join(' '), description].join(' ');

    // 1. 元素类优先按属性分严档桶
    const isElemental = normCategory === '元素'
        || /\belemental\b|\bmephit\b|\bgenie\b|\befreet|\bdjinn|\bshaitan|\bmarid/i.test(enText)
        || cleanNames.some(n => /元素|炎灵|水灵|风灵|岩灵|暗灵|光灵|巨灵/.test(n));
    if (isElemental) {
        for (const el of normElements) {
            if (BUCKET_BY_ID.has(`元素:${el}`)) foundBuckets.add(`元素:${el}`);
        }
        if (foundBuckets.size === 0) {
            for (const name of cleanNames) {
                const hit = matchSingleSpeciesTerm(name);
                if (hit && hit.def.id.startsWith('元素:')) foundBuckets.add(hit.def.id);
            }
        }
        if (foundBuckets.size === 0) {
            // 从英文名或描述推断元素属性
            if (/\bfire\b|\bmagma\b|\bflame\b|\befreet|火|炎|熔岩/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:火焰');
            else if (/\bice\b|\bfrost\b|\bcold\b|冰|霜/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:寒冰');
            else if (/\bwater\b|\bbrine\b|\bwave\b|\btsunami\b|\bmarid|水|海浪|潮汐/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:水生');
            else if (/\bair\b|\bwind\b|\bstorm\b|\bdjinn|\bcloud\b|风|气旋|风暴/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:风');
            else if (/\blightning\b|\bthunder\b|\bspark\b|雷|电/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:雷电');
            else if (/\bearth\b|\brock\b|\bstone\b|\bsand\b|\bshaitan|\bcrystal\b|岩|土|石|砂|晶/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:岩石');
            else if (/\bmetal\b|\biron\b|\bsteel\b|\bmercury\b|金属|铁|钢/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:金属');
            else if (/\bshadow\b|\bdark\b|\bvoid\b|暗影|阴影|蚀光/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:暗影');
            else if (/\blight\b|\bholy\b|\bsun\b|圣光|光能/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:神圣');
            else if (/\bwood\b|\bplant\b|木|植物/i.test(`${enText} ${combinedText}`)) foundBuckets.add('元素:植物');
        }
    }

    // 2. 从中文名精确/尾词提取主桶
    for (const name of cleanNames) {
        const hit = matchSingleSpeciesTerm(name);
        if (hit && !(isElemental && !hit.def.id.startsWith('元素:'))) {
            foundBuckets.add(hit.def.id);
        }
    }

    // 3. 英文官方名正则辅助（PF2E 极高准确度，且能识别复合怪）
    if (enText) {
        for (const def of BUCKET_DEFINITIONS) {
            if (def.enPatterns?.some(re => re.test(enText))) {
                // 避免 Goblin Dog 同时挂进 亚人:哥布林
                if (def.id === '亚人:哥布林' && /\bgoblin dog\b/i.test(enText)) continue;
                // 避免 Dragon Turtle 挂进 龙类（更偏 鳄龟）
                if (def.id === '龙类' && /\bdragon turtle\b/i.test(enText)) continue;
                foundBuckets.add(def.id);
            }
        }
    }

    // 4. 亡灵外观前缀补充（如“骷髅鳄鱼”“葬沼骨龙”同时挂亡灵态与本体）
    const undeadHint = normCategory === '亡灵' || /亡灵|骷髅|骸骨|僵尸|食尸鬼|幽灵|怨灵|木乃伊|巫妖|腐皮|腐朽皮肤/.test(combinedText);
    if (undeadHint) {
        if (/骷髅|骸骨|白骨|骨骼|骨龙|骨犬|骸犬|骸骑|骸鳄|半巫妖/.test(combinedText)) foundBuckets.add('亡灵:骷髅');
        if (/僵尸|丧尸|食尸鬼|尸鬼|腐尸|木乃伊|尸妖|腐烂|腐皮|腐朽/.test(combinedText)) foundBuckets.add('亡灵:腐尸');
        if (/幽灵|怨灵|女妖|灵体|鬼魂|魂魄|虚影|半透明|火焰亡灵|灵火/.test(combinedText) && !foundBuckets.has('亡灵:骷髅') && !foundBuckets.has('亡灵:腐尸')) {
            foundBuckets.add('亡灵:幽灵');
        }
        if (/巫妖|死灵法师|骨巫/.test(combinedText)) foundBuckets.add('亡灵:巫妖');
    }

    // 5. 若仍未命中任何桶，从关键词和主体描述里做一次低优先级识别（仅查高置信关键词）
    if (foundBuckets.size === 0) {
        for (const kw of keywords) {
            const hit = matchSingleSpeciesTerm(kw);
            if (hit) {
                foundBuckets.add(hit.def.id);
                if (foundBuckets.size >= 2) break;
            }
        }
    }

    // 6. 松档大类兜底（如冷门异怪/恶魔/构装体/植物/精类）
    if (foundBuckets.size === 0) {
        const loose = LOOSE_CATEGORY_FALLBACK.get(normCategory);
        if (loose) foundBuckets.add(loose);
        else if (/黏液|软泥|胶质|树液怪/.test(combinedText)) foundBuckets.add('异怪:史莱姆');
        else if (/异怪|触手|触须|多眼|肉团|畸变/.test(combinedText)) foundBuckets.add('异怪:触手多眼');
        else if (/构装|魔像|傀儡|发条|机关|雕像|活化/.test(combinedText)) foundBuckets.add('魔像构装');
        else if (/恶魔|魔鬼|炼狱|深渊|魔相/.test(combinedText)) foundBuckets.add('恶魔魔鬼');
        else if (/龙类|巨龙|飞龙|龙形/.test(combinedText)) foundBuckets.add('龙类');
        else if (/蘑菇|真菌|孢子/.test(combinedText)) foundBuckets.add('植物:蘑菇菌类');
        else if (/植物|树精|藤蔓|花妖|木质/.test(combinedText)) foundBuckets.add('植物:树藤花妖');
        else if (/精类|妖精|仙女|鬼婆/.test(combinedText)) foundBuckets.add('妖精精类');
        else if (normCategory === '亚人怪物' || /人形怪物|亚人怪物|教徒|绿皮人/.test(combinedText)) foundBuckets.add('亚人:洞穴小怪');
    }

    // 限制每条最多保留 2 个最有代表性的桶
    const buckets = [...foundBuckets].slice(0, 2);
    const nearGroups = new Set();
    let tier = 'loose';
    const tierRank = { strict: 3, medium: 2, loose: 1 };
    let maxRank = 0;

    for (const id of buckets) {
        const def = BUCKET_BY_ID.get(id);
        if (!def) continue;
        if (tierRank[def.tier] > maxRank) {
            maxRank = tierRank[def.tier];
            tier = def.tier;
        }
        if (def.nearGroup) nearGroups.add(def.nearGroup);
        // 骷髅也进入「近亲:骸骨亡灵」，使巫妖缺图时可平稳回退到骷髅法师/骷髅
        if (id === '亡灵:骷髅') nearGroups.add('近亲:骸骨亡灵');
    }

    return {
        buckets,
        tier: buckets.length ? tier : null,
        nearGroups: [...nearGroups],
    };
}

/**
 * 供 PF2E Stage 1 视觉档案推导身体形态（7选1）
 */
export function inferBodyFormFromVisual({ keywords = [], visual = {}, description = '', buckets = [] }) {
    const kwText = keywords.join(' ');
    const identity = visual['主体与身份'] ?? '';
    const pose = visual['姿态与画面'] ?? '';
    const text = `${identity} ${kwText} ${description} ${pose}`;

    // 若明确有标准形态词
    for (const form of VALID_BODY_FORMS) {
        if (keywords.includes(form)) return form;
    }

    if (buckets.includes('异怪:史莱姆') || buckets.includes('异怪:宝箱拟态') || /无定形|雾气|液态|液体|软泥|果冻|胶质|漂浮光球|水团|火焰团|水母|海啸/.test(text)) {
        return '无定形';
    }
    if (/触手|触须|多眼.*肉团|章鱼|乌贼|克拉肯/.test(identity) || (buckets.includes('异怪:触手多眼') && /触手|触须/.test(text))) {
        return '畸变触手';
    }
    if (buckets.includes('动物:蜘蛛') || buckets.includes('动物:蝎蟹甲壳') || /节肢|多足|六足|八足|蜘蛛|蝎子|螃蟹|甲虫|螳螂|蜈蚣|昆虫/.test(identity)) {
        return '节肢多足';
    }
    if (buckets.includes('动物:蛇蟒') || buckets.includes('动物:蠕虫') || /蛇形|蛇身|蠕虫|无足|细长.*盘绕|鳗|鲸|海豚|海龙|林诺姆/.test(identity)) {
        return '蛇虫长条';
    }
    if (/有翼|双翼|羽翼|蝠翼|膜翼|蝶翼|展翼|飞行|飞禽|猛禽|飞龙|鹰|枭|鸟|凤凰|狮鹫|蝙蝠/.test(identity)
        || (buckets.includes('龙类') && /翼|飞/.test(text))
        || buckets.includes('动物:猛禽飞鸟')
        || buckets.includes('动物:蜂蝶飞虫')) {
        // 如果明确是双足人形长翅膀的恶魔/天使，优先按是否核心飞行轮廓判断：人形恶魔归人形，龙/鸟归有翼飞行
        if (/人形|双足直立|男性|女性/.test(identity) && !buckets.includes('龙类') && !buckets.includes('动物:猛禽飞鸟')) {
            return '人形';
        }
        return '有翼飞行';
    }
    if (/人形|双足|直立|亚人|熊地精|哥布林|狗头人|巨魔|食人魔|巨人|巨灵|男性|女性|战士|法师|骑士|教徒|骷髅骑士|骷髅战士|僵尸|食尸鬼|巫妖|魔像|树人/.test(identity)
        && !/四足|兽形|蛇身|蛇形|多足/.test(identity)) {
        return '人形';
    }
    if (/四足|兽形|趴伏|狼|虎|狮|豹|熊|野猪|獾|鹿|马|犀|象|鳄|龟|蛙|恐龙|犬/.test(identity)) {
        return '兽形';
    }
    if (/人形|双足|直立|巨灵|战士|法师|骑士|教徒|哥布林|狗头人|巨魔|食人魔|巨人|骷髅|僵尸|食尸鬼|幽灵|巫妖|魔像|树人/.test(text)) {
        return '人形';
    }
    if (/半透明|灵体|漂浮|悬浮|虚化/.test(text)) {
        return '无定形';
    }
    return '兽形';
}

export function inferElementsFromText(text) {
    const found = new Set();
    if (/火焰|烈焰|喷火|熔岩|岩浆|燃烧|炉火|火光|火球|燃火|炎/.test(text)) found.add('火焰');
    if (/寒冰|冰霜|冰晶|冰雪|冰刺|冰柱|霜冻|雪地|极寒/.test(text)) found.add('寒冰');
    if (/水流|浪花|海啸|水体|海洋|深海|水生|水栖|泡泡|鱼鳍/.test(text)) found.add('水生');
    if (/气旋|风暴|飓风|风涡|旋风|狂风/.test(text)) found.add('风');
    if (/雷电|闪电|电弧|雷霆|电流/.test(text)) found.add('雷电');
    if (/毒液|剧毒|酸液|毒雾|毒刺|腐蚀/.test(text)) found.add('剧毒');
    if (/暗影|阴影|黑雾|黑烟|虚空|暗紫光/.test(text)) found.add('暗影');
    if (/死灵|幽绿.*光|冥火|魂火|亡灵|白骨|腐朽/.test(text)) found.add('死灵');
    if (/藤蔓|树枝|叶片|苔藓|花瓣|木质|孢子|蘑菇/.test(text)) found.add('植物');
    if (/岩石|石块|碎石|石质|泥土|水晶|晶石/.test(text)) found.add('岩石');
    if (/黑铁|金属|钢铁|铁甲|青铜|锁链|发条|机械/.test(text)) found.add('金属');
    if (/圣光|神圣|金光|光环|纯白光辉/.test(text)) found.add('神圣');
    return [...found].slice(0, 3);
}

export function inferRolesFromText(text) {
    const found = new Set();
    for (const [alias, canonical] of ROLE_SYNONYMS.entries()) {
        if (alias.length >= 2 && text.includes(alias)) {
            found.add(canonical);
            if (found.size >= 2) break;
        }
    }
    return [...found];
}

export function inferTemperamentFromText(text) {
    for (const t of VALID_TEMPERAMENTS) {
        if (text.includes(t)) return t;
    }
    if (/狰狞|凶狠|咆哮|扑击|血盆大口|嗜血/.test(text)) return '凶恶';
    if (/诡异|阴森|邪魅|扭曲|腐烂|恐怖/.test(text)) return '邪异';
    if (/庄重|压迫|庞大|神圣|王者|高贵/.test(text)) return '威严';
    if (/狡黠|阴险|奸诈|偷窥/.test(text)) return '狡诈';
    if (/搞笑|滑稽|憨态|圆润/.test(text)) return '滑稽';
    if (/温和|温顺|友善|平静|安静/.test(text)) return '温和';
    if (/野性|强壮|粗壮|厚重/.test(text)) return '粗犷';
    return '凶恶';
}
