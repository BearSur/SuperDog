import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import test from 'node:test';
import { createBatchMatcher, createPortraitServer, loadCatalog, loadMonsterCatalog, loadPf2eCatalog, loadSpecialCatalog } from '../sillytavern/server.mjs';
import { readPortraitRequests } from '../sillytavern/superdog-portraits/char-info.mjs';
import { pf2ePortraitUrl, resolveMatchImageUrl } from '../sillytavern/superdog-portraits/image-url.mjs';
import { createPortraitMatcher } from '../sillytavern/superdog-portraits/matcher.mjs';
import { applyPortraits } from '../sillytavern/superdog-portraits/profiles.mjs';

const appearance = { 外表种族: '人类', 外表性别: '男性', 外表年龄: '青年' };
const query = { ...appearance, 外表气质: '冷峻', 发型: ['短发'], 发色: '黑色', 衣服着装: ['重甲'] };
const monsterQuery = { 具体物种: ['哥布林战士', '哥布林'], 怪物大类: '亚人怪物', 身体形态: '人形', 战斗定位: ['战士'] };
const specialQuery = { 对象类型: 'special', 原作: '咒术回战', 标准名: '五条悟' };
const existingUrl = 'https://example.test/existing.png';
const imagePath = `/portraits/${'a'.repeat(64)}.png`;
const monsterPath = `/monsters/${'b'.repeat(64)}.webp`;
const specialPath = `/special/${'c'.repeat(64)}.png`;
const imageUrl = `https://127.0.0.1:8787${imagePath}`;
const monsterUrl = `https://127.0.0.1:8787${monsterPath}`;
const specialUrl = `https://127.0.0.1:8787${specialPath}`;
const dragonImage = 'token2/portraits/bestiary/bestiary-1/Red-Dragon-Adult.webp';
const dragonUrl = `https://portraits.superdogg.workers.dev/${dragonImage}`;

test('配图结果仅接收本地服务路径和已发布的 PF2E 静态路径', () => {
    const origin = new URL('https://127.0.0.1:8787');
    assert.equal(resolveMatchImageUrl(imagePath, origin), imageUrl);
    assert.equal(resolveMatchImageUrl(dragonUrl, origin), dragonUrl);
    const encoded = pf2ePortraitUrl('token2/portraits/测试文件/空 格.webp');
    assert.equal(resolveMatchImageUrl(encoded, origin), encoded);
    for (const url of [
        'https://example.test/' + dragonImage,
        'http://portraits.superdogg.workers.dev/' + dragonImage,
        'https://portraits.superdogg.workers.dev.example.test/' + dragonImage,
        'https://user@portraits.superdogg.workers.dev/' + dragonImage,
        'https://portraits.superdogg.workers.dev/check.txt',
        'https://portraits.superdogg.workers.dev/token2/portraits/a%2Fb.webp',
        'https://portraits.superdogg.workers.dev/token2/portraits/../bestiary/a.webp',
        dragonUrl + '?redirect=a',
    ]) assert.equal(resolveMatchImageUrl(url, origin), null, url);
    assert.equal(pf2ePortraitUrl('token2/portraits/../a.webp'), null);
});

test('外表种族、性别和年龄各自都是硬条件', () => {
    const match = createPortraitMatcher([{ image: 'one.png', tags: query }]);
    for (const field of Object.keys(appearance)) {
        assert.equal(match({ ...query, [field]: '不同' }), null, field);
        assert.equal(match({ ...query, [field]: null }), null, field);
    }
    assert.equal(match(appearance).image, 'one.png');
});

test('图库里的短发轻甲优先于长发重甲', () => {
    const lines = readFileSync(new URL('../collections/portraits/头像索引.jsonl', import.meta.url), 'utf8').trim().split('\n');
    const entries = lines.map(JSON.parse);
    const short = entries.find(entry => entry.image === "头像库/Garion's Portrait Pack - Final Version-92-1-1-1631727502/0024/Medium.png");
    const long = entries.find(entry => entry.image === '头像库/PW/PWMal43/Medium.png');
    assert.ok(short.tags.发型.includes('短发') && short.tags.衣服着装.includes('轻甲'));
    assert.ok(long.tags.发型.includes('长发') && long.tags.衣服着装.includes('重甲'));
    assert.equal(createPortraitMatcher([long, short])(query), short);
});

test('其他外貌接受自由标签，只在前面的分类打平时决定结果', () => {
    const features = ['左眼角有火焰状疤痕', '右耳挂一枚衔尾蛇铜环'];
    const first = { image: 'first.png', tags: { ...query, 其他外貌: ['左眼角有火焰状疤痕'] } };
    const second = { image: 'second.png', tags: { ...query, 其他外貌: features } };
    const match = createPortraitMatcher([first, second]);
    assert.equal(match({ ...query, 其他外貌: features }), second);
    assert.equal(match(query), first);

    const exactClothes = { ...first, tags: { ...first.tags, 衣服着装: ['轻甲'] } };
    const compare = createPortraitMatcher([second, exactClothes]);
    assert.equal(compare({ ...query, 衣服着装: ['轻甲'], 其他外貌: features }), exactClothes);
});

test('已有主图、相册、远程图库或头像的角色继续使用已有配置', () => {
    const profiles = {
        旧格式: existingUrl,
        主图: { url: existingUrl },
        封面: { cover_url: existingUrl },
        图库: { gallery: [{ sources: [existingUrl] }] },
        远程图库: { gallery_pack_url: 'https://example.test/gallery.json' },
        只有资料: { metadata: { race: '人类' } },
    };
    const variables = {
        other: 42,
        char_info: { profiles },
        status: {
            externalAvatars: { partners: { 小头像: { url: existingUrl }, 旧头像: existingUrl } },
            externalGalleries: { partners: { 状态栏相册: { images: [{ url: existingUrl }] } } },
        },
    };
    const requests = [...Object.keys(profiles), '小头像', '旧头像', '状态栏相册', '新角色'].map(name => ({ name, tags: query }));
    let matches = 0;
    const updated = applyPortraits(variables, requests, () => { matches++; return imageUrl; });
    assert.equal(matches, 2);
    for (const name of ['旧格式', '主图', '封面', '图库', '远程图库']) assert.equal(updated.char_info.profiles[name], profiles[name]);
    assert.equal(updated.char_info.profiles.只有资料.metadata.race, '人类');
    assert.equal(updated.char_info.profiles.新角色.url, imageUrl);
    assert.equal(updated.status.externalAvatars.partners.小头像.url, existingUrl);
    assert.equal(updated.status.externalAvatars.partners.旧头像, existingUrl);
    assert.equal(updated.status.externalAvatars.partners.新角色.url, imageUrl);
    assert.equal(updated.other, 42);
    assert.equal(applyPortraits(updated, requests, () => assert.fail('已配图角色再次触发匹配')), updated);
});

// These integration fixtures use YAML's inline JSON notation. The addon uses Tavern Helper's YAML parser.
const yaml = { parse(source) {
    const separator = source.indexOf(':');
    return { [source.slice(0, separator)]: JSON.parse(source.slice(separator + 1)) };
} };

function card(name, tags = query) {
    return `<char_info>\n姓名: ${JSON.stringify(name)}\n配图标签: ${JSON.stringify(tags)}\n技能: 本段: 无效 YAML\n</char_info>`;
}

test('单独读取姓名和标签，跳过思考、嵌套字段和正文外的面板', () => {
    const nested = `<char_info>\n姓名: "嵌套"\n技能:\n  配图标签: ${JSON.stringify(query)}\n</char_info>`;
    const text = `<think>${card('思考')}</think><gametxt>${card('正常')}${nested}</gametxt>${card('正文外')}`;
    assert.deepEqual(readPortraitRequests(text, yaml), [{ name: '正常', tags: query }]);
});

test('切换聊天不串写，同一回复可同时配人类和怪物且保护已有图', async t => {
    const pendingFetches = [];
    let reply;
    let saves = 0;
    let current = { id: '旧聊天', chat: [{ mes: card('旧角色') }], metadata: {} };
    t.mock.method(globalThis, 'fetch', (url, init) => {
        assert.equal(String(url), 'https://127.0.0.1:8787/match');
        assert.equal(init.method, 'POST');
        const body = JSON.parse(init.body);
        return new Promise(resolve => { pendingFetches.push({ body, resolve }); });
    });
    globalThis.YAML = yaml;
    globalThis.SillyTavern = { getContext: () => ({
        getCurrentChatId: () => current.id,
        chat: current.chat,
        chatMetadata: current.metadata,
        saveMetadataDebounced: () => saves++,
        eventTypes: { MESSAGE_RECEIVED: 'received' },
        eventSource: { makeFirst(event, callback) { assert.equal(event, 'received'); reply = callback; } },
    }) };
    t.after(() => { delete globalThis.YAML; delete globalThis.SillyTavern; });

    await import('../sillytavern/superdog-portraits/index.js');
    const old = current;
    const pendingOld = reply(0);
    const existing = {
        char_info: { profiles: { 已有图: { url: existingUrl } } },
    };
    current = {
        id: '新聊天',
        chat: [{ mes: [
            card('甲'),
            card('哥布林杂兵', monsterQuery),
            card('云端红龙', monsterQuery),
            card('匹配期间已配图'),
            card('非许可域名'),
            card('最强咒术师', specialQuery),
            card('已有图'),
            card('缺匹配', { ...query, 外表年龄: '老年' }),
        ].join('\n') }],
        metadata: { variables: existing },
    };
    assert.equal(pendingFetches.length, 1);
    pendingFetches.shift().resolve({
        ok: true,
        json: async () => ({ results: [{ name: '旧角色', kind: 'human', url: imagePath }] }),
    });
    await pendingOld;
    assert.deepEqual(old.metadata, {});
    assert.equal(current.metadata.variables, existing);

    const pendingNew = reply(0);
    assert.equal(pendingFetches.length, 1);
    const sent = pendingFetches.shift();
    assert.deepEqual(sent.body.requests.map(r => r.name), [
        '甲', '哥布林杂兵', '云端红龙', '匹配期间已配图', '非许可域名', '最强咒术师', '缺匹配',
    ]);
    current.metadata.variables = {
        char_info: { profiles: { ...existing.char_info.profiles, 匹配期间已配图: { cover_url: existingUrl } } },
    };
    sent.resolve({
        ok: true,
        json: async () => ({
            results: [
                { name: '甲', kind: 'human', url: imagePath },
                { name: '哥布林杂兵', kind: 'monster', url: monsterPath },
                { name: '云端红龙', kind: 'monster', url: dragonUrl },
                { name: '匹配期间已配图', kind: 'human', url: dragonUrl },
                { name: '非许可域名', kind: 'human', url: 'https://example.test/' + dragonImage },
                { name: '最强咒术师', kind: 'special', url: specialPath },
                { name: '缺匹配', kind: 'human', url: null },
            ],
        }),
    });
    await pendingNew;

    // 再次触发同一回复时，只有「缺匹配」仍无图；已有图的甲/哥布林杂兵/最强咒术师不再重复请求
    const pendingAgain = reply(0);
    assert.equal(pendingFetches.length, 1);
    const sentAgain = pendingFetches.shift();
    assert.deepEqual(sentAgain.body.requests.map(r => r.name), ['非许可域名', '缺匹配']);
    sentAgain.resolve({ ok: true, json: async () => ({ results: [{ name: '缺匹配', kind: 'human', url: null }] }) });
    await pendingAgain;

    assert.equal(saves, 1);
    const { char_info, status } = current.metadata.variables;
    assert.deepEqual(Object.keys(char_info.profiles).sort(), ['甲', '哥布林杂兵', '云端红龙', '匹配期间已配图', '最强咒术师', '已有图'].sort());
    assert.equal(char_info.profiles.甲.url, imageUrl);
    assert.equal(status.externalAvatars.partners.甲.url, imageUrl);
    assert.equal(char_info.profiles.哥布林杂兵.url, monsterUrl);
    assert.equal(status.externalAvatars.partners.哥布林杂兵.url, monsterUrl);
    assert.equal(char_info.profiles.云端红龙.url, dragonUrl);
    assert.equal(status.externalAvatars.partners.云端红龙.url, dragonUrl);
    assert.deepEqual(char_info.profiles.匹配期间已配图, { cover_url: existingUrl });
    assert.equal(status.externalAvatars.partners.匹配期间已配图, undefined);
    assert.equal(char_info.profiles.最强咒术师.url, specialUrl);
    assert.equal(status.externalAvatars.partners.最强咒术师.url, specialUrl);
    assert.equal(char_info.profiles.已有图.url, existingUrl);
});

test('服务器用新版 PF2E 索引配云端人形和怪物，旧怪物 URL 继续可访问', async () => {
    const pf2e = await loadPf2eCatalog();
    assert.ok(pf2e.humans.length > 0);
    assert.ok(pf2e.monsters.length > 1000);
    assert.equal(pf2e.monsters.find(entry => entry.image === dragonImage).url, dragonUrl);

    const server = await createPortraitServer({ tls: {}, logger: null });
    function request(path, method, payload) {
        const input = Readable.from(payload ? [Buffer.from(JSON.stringify(payload))] : []);
        Object.assign(input, { url: path, method, headers: {} });
        return new Promise(resolve => {
            const output = {
                writeHead(status) { this.status = status; return this; },
                end(body) { resolve({ status: this.status, body }); },
            };
            server.emit('request', input, output);
        });
    }

    const dragonTags = { 具体物种: ['成年红龙', '红龙'], 怪物大类: '龙类', 身体形态: '有翼飞行' };
    const response = await request('/match', 'POST', { requests: [{ name: '测试红龙', tags: dragonTags }] });
    assert.equal(response.status, 200);
    assert.equal(JSON.parse(response.body).results[0].url, dragonUrl);

    const monster = pf2e.monsters.find(entry => entry.image === dragonImage);
    const legacy = await request(`/monsters/${monster.sha256}.webp`, 'HEAD');
    assert.equal(legacy.status, 200);

    const catalog = await request('/catalog.json', 'GET');
    assert.ok(JSON.parse(catalog.body).some(entry => entry.image === pf2e.humans[0].url));
    const matchOnlyPf2e = createBatchMatcher({ humanEntries: pf2e.humans, logger: null });
    const [humanMatch] = matchOnlyPf2e([{ name: '测试角色', tags: pf2e.humans[0].tags }]);
    assert.ok(pf2e.humans.some(entry => entry.url === humanMatch.url));
});

test('服务端批量匹配能同时加载本机人类库、怪物库与 special 库，并正确分流与留空', async () => {
    const [humanCatalog, monsterCatalog, specialCatalog] = await Promise.all([
        loadCatalog(),
        loadMonsterCatalog(),
        loadSpecialCatalog(),
    ]);
    assert.ok(humanCatalog.entries.length > 0);
    assert.ok(monsterCatalog.entries.length > 1000);
    assert.ok(Array.isArray(specialCatalog.entries));

    const logs = [];
    const matchBatch = createBatchMatcher({
        humanEntries: humanCatalog.entries,
        monsterEntries: monsterCatalog.entries,
        specialEntries: [
            { id: 'gojo', name: '五条悟', work: '咒术回战', aliases: ['五条', '五条悟'], url: specialPath, image: '图片/五条悟.png' },
        ],
        logger: { log: msg => logs.push(msg) },
    });

    const results = matchBatch([
        { name: '伊莱', tags: query },
        { name: '哥布林甲', tags: monsterQuery },
        { name: '哥布林乙', tags: monsterQuery },
        { name: '发条长颈鹿', tags: { 具体物种: ['发条长颈鹿', '长颈鹿'], 怪物大类: '魔兽', 身体形态: '兽形' } },
        { name: '五条', tags: { 对象类型: 'special', 标准名: '五条' } },
        { name: '艾伦', tags: { 对象类型: 'special', 原作: '进击的巨人', 标准名: '艾伦·耶格尔', ...query } },
    ]);

    assert.equal(results.length, 6);
    assert.equal(results[0].kind, 'human');
    assert.match(results[0].url, /^\/portraits\/[a-f0-9]{64}\.[a-z]+$/);
    assert.equal(results[1].kind, 'monster');
    assert.match(results[1].url, /^\/monsters\/[a-f0-9]{64}\.[a-z]+$/);
    assert.equal(results[2].kind, 'monster');
    assert.match(results[2].url, /^\/monsters\/[a-f0-9]{64}\.[a-z]+$/);
    assert.notEqual(results[1].url, results[2].url);
    assert.equal(results[3].kind, 'monster');
    assert.equal(results[3].url, null);
    assert.equal(results[4].kind, 'special');
    assert.equal(results[4].url, specialPath);
    // special 未收录时直接留空，即使附带人类标签也绝不回退到人类库
    assert.equal(results[5].kind, 'special');
    assert.equal(results[5].url, null);
    assert.equal(logs.length, 6);

    // 开启 includeTrace 时返回完整四步漏斗明细，且不刷屏写日志
    const traced = matchBatch([
        { name: '黄铜魔蛛像', tags: { 具体物种: ['黄铜魔蛛像', '蜘蛛'], 怪物大类: '构装体', 身体形态: '节肢多足', 属性元素: ['金属'] } },
    ], { includeTrace: true });
    assert.equal(traced.length, 1);
    assert.match(traced[0].url, /^\/monsters\/[a-f0-9]{64}\.[a-z]+$/);
    assert.ok(traced[0].trace.steps.length >= 4);
    assert.ok(traced[0].trace.topCandidates.length >= 1);
    assert.equal(logs.length, 6);
});
