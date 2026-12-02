import assert from 'node:assert/strict';
import test from 'node:test';
import { createSpecialMatcher, isSpecialTags, normalizeSpecialKey } from '../sillytavern/match/special-matcher.mjs';

const sampleEntries = [
    {
        id: 'gojo',
        name: '五条悟',
        work: '咒术回战',
        work_aliases: ['咒术', 'Jujutsu Kaisen'],
        aliases: ['五条悟', '五条', '五条老师', 'Satoru Gojo'],
        images: [
            { file: '图片/五条悟-眼罩.png', url: '/special/111.png', hints: ['眼罩', '墨镜', '黑衣'] },
            { file: '图片/五条悟-六眼.png', url: '/special/222.png', hints: ['六眼', '蓝眼', '摘眼罩'] },
        ],
    },
    {
        id: 'levi',
        name: '利威尔',
        work: '进击的巨人',
        work_aliases: ['巨人'],
        aliases: ['利威尔', '利威尔阿卡曼', '利威尔兵长', '兵长', 'Levi Ackerman'],
        image: '图片/利威尔.webp',
        url: '/special/333.webp',
    },
    {
        id: 'arthur-fate',
        name: '阿尔托莉雅',
        work: 'Fate',
        aliases: ['亚瑟', '亚瑟王', '阿尔托莉雅'],
        image: '图片/saber.png',
        url: '/special/444.png',
    },
    {
        id: 'arthur-rdr',
        name: '亚瑟·摩根',
        work: '荒野大镖客',
        aliases: ['亚瑟', '亚瑟摩根'],
        image: '图片/arthur.png',
        url: '/special/555.png',
    },
];

const matchSpecial = createSpecialMatcher(sampleEntries);

test('准确识别显式 special 标签，且不影响普通人类与怪物标签', () => {
    assert.equal(isSpecialTags({ 对象类型: 'special', 标准名: '五条悟' }), true);
    assert.equal(isSpecialTags({ 类型: 'Special', 标准名: '利威尔' }), true);
    assert.equal(isSpecialTags({ 外表种族: '人类', 外表性别: '男性', 外表年龄: '青年' }), false);
    assert.equal(isSpecialTags({ 具体物种: ['哥布林'], 怪物大类: '亚人怪物', 身体形态: '人形' }), false);
});

test('名字归一化自动处理间隔号、空格、括号备注与英文大小写', () => {
    assert.equal(normalizeSpecialKey('利威尔·阿卡曼'), '利威尔阿卡曼');
    assert.equal(normalizeSpecialKey('五条悟（高专）'), '五条悟');
    assert.equal(normalizeSpecialKey('Satoru Gojo'), 'satorugojo');
});

test('别名与标准名精确命中：五条/五条悟 -> 五条悟，利威尔/利威尔·阿卡曼 -> 利威尔', () => {
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '五条' })?.url, '/special/111.png');
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '五条悟（涉谷）', 其他外貌: ['六眼', '蓝眼'] })?.url, '/special/222.png');
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '利威尔·阿卡曼', 原作: '进击的巨人' })?.url, '/special/333.webp');
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '利威尔' })?.url, '/special/333.webp');
});

test('跨作品同名角色靠原作消歧，未提供原作时宁可留空', () => {
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '亚瑟', 原作: 'Fate' })?.url, '/special/444.png');
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '亚瑟', 原作: '荒野大镖客' })?.url, '/special/555.png');
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '亚瑟' }), null);
});

test('未收录角色直接留空，原作冲突也不错配', () => {
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '艾伦·耶格尔', 原作: '进击的巨人' }), null);
    assert.equal(matchSpecial({ 对象类型: 'special', 标准名: '五条悟', 原作: '火影忍者' }), null);
});
