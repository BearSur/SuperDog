import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createMonsterMatcher, isMonsterTags } from '../sillytavern/match/monster-matcher.mjs';
import { resolveMonsterQuery } from '../sillytavern/match/monster-taxonomy.mjs';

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

test('第1层红线：构装体绝不串进血肉动物，黄铜魔蛛像精准命中多足金属构装体', () => {
    const spiderConstruct = matchReal.detailed({
        具体物种: ['黄铜魔蛛像', '蜘蛛'],
        怪物大类: '构装体',
        身体形态: '节肢多足',
        属性元素: ['金属'],
        其他外貌: ['黄铜金属', '齿轮'],
    });
    assert.ok(spiderConstruct.match, spiderConstruct.reason);
    assert.equal(spiderConstruct.match.monster_type, '构装体');
    assert.equal(spiderConstruct.match.body_form, '节肢多足');
    assert.ok(spiderConstruct.trace.steps.length >= 4);
    assert.ok(spiderConstruct.trace.topCandidates.length >= 1);
});

test('第1层红线 + 中文尾词解析：灰牙斥候（狗头人潜伏者）锁定亚人狗头人，哥布林犬归狼犬', () => {
    const wolf = resolveMonsterQuery({ species: ['霜原白狼王'], category: '魔兽' });
    assert.equal(wolf.monsterType, '野兽魔兽');
    assert.equal(wolf.bucketId, '动物:狼犬');
    assert.equal(wolf.tier, 'strict');

    const goblinDog = resolveMonsterQuery({ species: ['哥布林犬'], category: '魔兽' });
    assert.equal(goblinDog.monsterType, '野兽魔兽');
    assert.equal(goblinDog.bucketId, '动物:狼犬');

    const koboldResult = matchReal.detailed({
        具体物种: ['狗头人潜伏者', '狗头人'],
        怪物大类: '亚人怪物',
        身体形态: '人形',
        属性元素: ['剧毒'],
        战斗定位: ['刺客'],
        外表气质: '狡诈',
        其他外貌: ['灰褐短毛', '缺角左耳', '兽皮软甲', '骨刃'],
    });
    assert.ok(koboldResult.match, koboldResult.reason);
    assert.equal(koboldResult.match.monster_type, '亚人怪物');
    assert.ok(koboldResult.match.buckets.includes('亚人:狗头人'));
});

test('龙类不再使用蛇虫长条形态，且红龙/游龙均能准确匹配', () => {
    const dragons = realEntries.filter(e => e.monster_type === '龙类');
    assert.ok(dragons.length > 100);
    assert.equal(dragons.some(e => e.body_form === '蛇虫长条'), false);

    const redDragon = matchReal.detailed({
        具体物种: ['红龙', '巨龙'],
        怪物大类: '龙类',
        身体形态: '有翼飞行',
        属性元素: ['火焰'],
        其他外貌: ['红鳞'],
    });
    assert.ok(redDragon.match, redDragon.reason);
    assert.equal(redDragon.match.monster_type, '龙类');
    assert.equal(redDragon.match.body_form, '有翼龙');
});

test('方案 C 体型只做第4层软加分：命中加分、缺失或不匹配绝不删图', () => {
    const matcher = createMonsterMatcher([
        {
            id: 'small-wolf',
            name: '幼狼',
            image: 'small.webp',
            monster_type: '野兽魔兽',
            tier: 'strict',
            buckets: ['动物:狼犬'],
            near_groups: [],
            body_form: '兽形',
            size: '小型',
            exact_names: ['狼'],
            elements: [],
            roles: [],
            keywords: ['灰毛'],
        },
        {
            id: 'large-wolf',
            name: '巨狼',
            image: 'large.webp',
            monster_type: '野兽魔兽',
            tier: 'strict',
            buckets: ['动物:狼犬'],
            near_groups: [],
            body_form: '兽形',
            size: '大型',
            exact_names: ['狼'],
            elements: [],
            roles: [],
            keywords: ['灰毛'],
        },
    ]);

    assert.equal(matcher({ 具体物种: ['狼'], 怪物大类: '野兽', 身体形态: '兽形', 体型: '小型' }).id, 'small-wolf');
    assert.equal(matcher({ 具体物种: ['狼'], 怪物大类: '野兽', 身体形态: '兽形', 体型: '大型' }).id, 'large-wolf');
    // 查询中型时两张图都不匹配体型，但绝不留空
    assert.ok(matcher({ 具体物种: ['狼'], 怪物大类: '野兽', 身体形态: '兽形', 体型: '中型' }));
});

test('第一档（严）：动物不串种、亡灵三态互不替代、纯元素按属性拆死、缺种留空', () => {
    const giraffe = matchReal.detailed({
        具体物种: ['发条长颈鹿', '长颈鹿'],
        怪物大类: '魔兽',
        身体形态: '兽形',
    });
    assert.equal(giraffe.match, null);

    const onlySkeleton = createMonsterMatcher([
        {
            name: '骷髅战士',
            image: 'skel.webp',
            monster_type: '亡灵',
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
    assert.equal(onlySkeleton({ 具体物种: ['食尸鬼'], 怪物大类: '亡灵', 身体形态: '人形' }), null);

    const onlyWater = createMonsterMatcher([
        {
            name: '水元素',
            image: 'water.webp',
            monster_type: '元素',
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

test('第二档（中）：亚人精确优先，缺图时允许回退同生态近亲圈', () => {
    const koboldOnly = createMonsterMatcher([
        {
            name: '狗头人斥候',
            image: 'kobold.webp',
            monster_type: '亚人怪物',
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

test('第三档（松）：纯原创异怪过视觉特征及格线才出图、否则留空，同回合杂兵去重', () => {
    const eldritchHit = matchReal.detailed({
        具体物种: ['虚空凝视者'],
        怪物大类: '异怪',
        身体形态: '畸变触手',
        属性元素: ['暗影'],
        其他外貌: ['触手', '多眼', '尖牙'],
    });
    assert.ok(eldritchHit.match, eldritchHit.reason);

    const eldritchMiss = matchReal.detailed({
        具体物种: ['无名虚空体'],
        怪物大类: '异怪',
        身体形态: '畸变触手',
    });
    assert.equal(eldritchMiss.match, null);

    const usedKeys = new Set();
    const first = matchReal({ 具体物种: ['哥布林'], 怪物大类: '亚人怪物', 身体形态: '人形' }, { usedKeys });
    usedKeys.add(first.image);
    const second = matchReal({ 具体物种: ['哥布林'], 怪物大类: '亚人怪物', 身体形态: '人形' }, { usedKeys });
    assert.notEqual(second.image, first.image);
});
