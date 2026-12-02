import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createMonsterMatcher, isMonsterTags } from '../sillytavern/match/monster-matcher.mjs';
import { resolveMonsterQueryBucket } from '../sillytavern/match/monster-taxonomy.mjs';

const realEntries = readFileSync(new URL('../collections/monsters/怪物融合索引.jsonl', import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map(JSON.parse);
const matchReal = createMonsterMatcher(realEntries);

test('准确区分人类标签与怪物标签', () => {
    assert.equal(isMonsterTags({ 外表种族: '人类', 外表性别: '男性', 外表年龄: '青年' }), false);
    assert.equal(isMonsterTags({ 具体物种: ['哥布林'], 怪物大类: '亚人怪物', 身体形态: '人形' }), true);
    assert.equal(isMonsterTags({ 对象类型: '怪物', 怪物大类: '异怪', 身体形态: '畸变触手' }), true);
});

test('中文后缀中心语解析：霜原白狼王归狼犬，哥布林犬归狼犬不误判哥布林', () => {
    const wolf = resolveMonsterQueryBucket({ species: ['霜原白狼王'], category: '魔兽' });
    assert.equal(wolf.bucketId, '动物:狼犬');
    assert.equal(wolf.tier, 'strict');

    const goblinDog = resolveMonsterQueryBucket({ species: ['哥布林犬'], category: '魔兽' });
    assert.equal(goblinDog.bucketId, '动物:狼犬');
    assert.equal(goblinDog.tier, 'strict');

    const goblinPyro = resolveMonsterQueryBucket({ species: ['哥布林纵火犯'], category: '亚人怪物' });
    assert.equal(goblinPyro.bucketId, '亚人:哥布林');
    assert.equal(goblinPyro.tier, 'medium');
    assert.equal(goblinPyro.nearGroup, '近亲:矮小洞穴怪');

    // 回归：狗头人潜伏者不得因为尾词「潜伏者」被误判为异怪
    const koboldSkulker = resolveMonsterQueryBucket({ species: ['狗头人潜伏者', '狗头人'], category: '亚人怪物' });
    assert.equal(koboldSkulker.bucketId, '亚人:狗头人');
    const koboldResult = matchReal.detailed({
        具体物种: ['狗头人潜伏者', '狗头人'],
        怪物大类: '亚人怪物',
        身体形态: '人形',
        属性元素: ['剧毒'],
        战斗定位: ['刺客'],
        外表气质: '狡诈',
        其他外貌: ['灰褐短毛', '缺角左耳', '兽皮软甲', '骨刃'],
    });
    assert.ok(koboldResult.match);
    assert.ok(koboldResult.match.buckets.includes('亚人:狗头人'));
});

test('第一档（严）：动物不串种，库里没有的动物直接留空', () => {
    const wolf = matchReal.detailed({
        具体物种: ['霜原白狼王', '狼'],
        怪物大类: '魔兽',
        身体形态: '兽形',
        属性元素: ['寒冰'],
        其他外貌: ['白毛', '獠牙'],
    });
    assert.ok(wolf.match, wolf.reason);
    assert.ok(wolf.match.buckets.includes('动物:狼犬'));
    assert.equal(wolf.match.body_form, '兽形');

    const bear = matchReal.detailed({
        具体物种: ['黑熊'],
        怪物大类: '野兽',
        身体形态: '兽形',
    });
    assert.ok(bear.match, bear.reason);
    assert.ok(bear.match.buckets.includes('动物:熊'));

    // 严档没有的动物（长颈鹿）必须留空，绝不硬凑鹿或马
    const giraffe = matchReal.detailed({
        具体物种: ['发条长颈鹿', '长颈鹿'],
        怪物大类: '魔兽',
        身体形态: '兽形',
    });
    assert.equal(giraffe.match, null);
});

test('第一档（严）：亡灵三态互不替代，且形态过滤防止人形骷髅配出四足骷髅鳄鱼', () => {
    const skel = matchReal.detailed({
        具体物种: ['骷髅骑士', '骷髅'],
        怪物大类: '亡灵',
        身体形态: '人形',
        战斗定位: ['骑士'],
        其他外貌: ['重甲', '长剑'],
    });
    assert.ok(skel.match, skel.reason);
    assert.ok(skel.match.buckets.includes('亡灵:骷髅'));
    assert.equal(skel.match.body_form, '人形');

    const ghoul = matchReal.detailed({
        具体物种: ['腐沼食尸鬼', '食尸鬼'],
        怪物大类: '亡灵',
        身体形态: '人形',
    });
    assert.ok(ghoul.match, ghoul.reason);
    assert.ok(ghoul.match.buckets.includes('亡灵:腐尸'));

    // 合成只含骷髅的迷你图库，查询腐尸时绝不能拿骷髅顶替
    const onlySkeletonMatcher = createMonsterMatcher([
        {
            name: '骷髅战士',
            image: 'skel.webp',
            tier: 'strict',
            buckets: ['亡灵:骷髅'],
            near_groups: ['近亲:骸骨亡灵'],
            body_form: '人形',
            exact_names: ['骷髅战士', '骷髅'],
            elements: [],
            roles: ['战士'],
            keywords: ['白骨'],
        },
    ]);
    assert.equal(onlySkeletonMatcher({ 具体物种: ['食尸鬼'], 怪物大类: '亡灵', 身体形态: '人形' }), null);
});

test('第一档（严）：纯元素按属性拆死，火元素绝不配水元素', () => {
    const onlyWater = createMonsterMatcher([
        {
            name: '水元素',
            image: 'water.webp',
            tier: 'strict',
            buckets: ['元素:水生'],
            near_groups: [],
            body_form: '无定形',
            exact_names: ['水元素'],
            elements: ['水生'],
            roles: [],
            keywords: ['水流'],
        },
    ]);
    assert.equal(onlyWater({ 具体物种: ['火元素'], 怪物大类: '元素', 身体形态: '无定形', 属性元素: ['火焰'] }), null);
    assert.ok(onlyWater({ 具体物种: ['海啸元素'], 怪物大类: '元素', 身体形态: '无定形', 属性元素: ['水生'] }));
});

test('第二档（中）：哥布林精确优先，缺图时允许回退近亲矮小洞穴怪圈', () => {
    const goblinHit = matchReal.detailed({
        具体物种: ['哥布林纵火犯', '哥布林'],
        怪物大类: '亚人怪物',
        身体形态: '人形',
        属性元素: ['火焰'],
        战斗定位: ['法师'],
    });
    assert.ok(goblinHit.match, goblinHit.reason);
    assert.ok(goblinHit.match.buckets.includes('亚人:哥布林'));
    assert.equal(goblinHit.usedNearFallback, false);

    // 模拟库里只有狗头人、没有哥布林：中档允许近亲兜底
    const koboldOnly = createMonsterMatcher([
        {
            name: '狗头人斥候',
            image: 'kobold.webp',
            tier: 'medium',
            buckets: ['亚人:狗头人'],
            near_groups: ['近亲:矮小洞穴怪'],
            body_form: '人形',
            exact_names: ['狗头人'],
            elements: [],
            roles: ['盗贼刺客'],
            keywords: ['尖耳', '短刃'],
        },
    ]);
    const fallback = koboldOnly.detailed({
        具体物种: ['哥布林'],
        怪物大类: '亚人怪物',
        身体形态: '人形',
    });
    assert.equal(fallback.match?.image, 'kobold.webp');
    assert.equal(fallback.usedNearFallback, true);
});

test('第三档（松）：龙类跨形态宽容，纯大类原创怪过特征及格线才出图、否则留空', () => {
    const redDragon = matchReal.detailed({
        具体物种: ['红龙', '巨龙'],
        怪物大类: '龙类',
        身体形态: '有翼飞行',
        属性元素: ['火焰'],
        其他外貌: ['红鳞'],
    });
    assert.ok(redDragon.match, redDragon.reason);
    assert.ok(redDragon.match.buckets.includes('龙类'));

    // 纯原创异怪：带明显视觉词 -> 过及格线出图
    const eldritchWithFeatures = matchReal.detailed({
        具体物种: ['虚空凝视者'],
        怪物大类: '异怪',
        身体形态: '畸变触手',
        属性元素: ['暗影'],
        其他外貌: ['触手', '多眼', '尖牙'],
    });
    assert.ok(eldritchWithFeatures.match, eldritchWithFeatures.reason);

    // 纯原创异怪：什么特征都没给 -> 未过 15 分及格线，留空
    const eldritchEmpty = matchReal.detailed({
        具体物种: ['无名虚空体'],
        怪物大类: '异怪',
        身体形态: '畸变触手',
    });
    assert.equal(eldritchEmpty.match, null);
});

test('同回合多只同类杂兵自动轮换不同图片，避免重复贴脸', () => {
    const usedKeys = new Set();
    const first = matchReal({ 具体物种: ['哥布林'], 怪物大类: '亚人怪物', 身体形态: '人形' }, { usedKeys });
    assert.ok(first);
    usedKeys.add(first.image);

    const second = matchReal({ 具体物种: ['哥布林'], 怪物大类: '亚人怪物', 身体形态: '人形' }, { usedKeys });
    assert.ok(second);
    assert.notEqual(second.image, first.image);
});
