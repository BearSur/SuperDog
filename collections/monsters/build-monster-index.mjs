import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    classifyMonsterRecord,
    inferRolesFromText,
    inferSizeSchemeC,
    normalizeBodyFormForType,
    normalizeElements,
    normalizeText,
} from '../../sillytavern/match/monster-taxonomy.mjs';
import { buildPf2eMonsterEntries, uniqueStrings } from '../../sillytavern/match/pf2e-monsters.mjs';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

function readJsonl(relativePath) {
    const fullPath = resolve(repoRoot, relativePath);
    if (!existsSync(fullPath)) return [];
    return readFileSync(fullPath, 'utf8')
        .split(/\r?\n/)
        .filter(line => line.trim())
        .map(line => JSON.parse(line));
}

function sha256File(fullPath) {
    return createHash('sha256').update(readFileSync(fullPath)).digest('hex');
}

function extractColorMaterialFromText(text) {
    const patterns = [
        /(?:暗绿|灰绿|深绿|黄绿|浅绿|绿色|绿皮|苍白|灰白|灰黑|深灰|深红|红褐|暗红|红色|红皮|赤红|金黄|金色|银白|银色|纯白|白色|雪白|黑色|漆黑|深蓝|青蓝|蓝色|蓝皮|深紫|紫色|粉红|粉色|橙红|橙色|棕褐|灰褐|深褐|褐色|浅棕|暗褐|黄褐|黄铜|青铜|黑铁|金属|白骨|骨骼|灰白骨骼|半透明)[^\s，。、；]{0,4}/,
    ];
    for (const re of patterns) {
        const m = re.exec(text);
        if (m) return m[0];
    }
    return '';
}

function buildBestiaryEntries() {
    const list = readJsonl('collections/bestiary/魔兽图鉴索引.jsonl');
    const entries = [];
    for (const item of list) {
        if (item.usable !== '单体立绘') continue;
        const flags = item.review_flags ?? [];
        if (flags.includes('图文不符') || flags.includes('肢体畸形')) continue;

        const tags = item.tags ?? {};
        const names = uniqueStrings([item.name, ...(tags.具体物种 ?? [])]);
        const elements = normalizeElements(tags.属性元素 ?? []);
        const keywords = uniqueStrings(tags.其他外貌 ?? []);
        const skinColor = extractColorMaterialFromText(`${keywords.join(' ')} ${item.description ?? ''}`);
        const classified = classifyMonsterRecord({
            names,
            category: tags.怪物大类 ?? '',
            elements,
            keywords,
            description: item.description ?? '',
            skinColor,
        });
        if (!classified.monsterType || !classified.buckets.length) continue;

        const bodyForm = normalizeBodyFormForType(
            classified.monsterType,
            tags.身体形态 || '兽形',
            `${names.join(' ')} ${item.description ?? ''}`,
        );
        const roles = inferRolesFromText(`${item.name ?? ''} ${item.source_category ?? ''} ${keywords.join(' ')} ${item.description ?? ''}`);
        const size = inferSizeSchemeC({
            text: `${item.name ?? ''} ${item.description ?? ''} ${keywords.join(' ')}`,
            monsterType: classified.monsterType,
            buckets: classified.buckets,
        });

        entries.push({
            id: `bestiary:${item.entry_id}`,
            source: 'bestiary',
            name: item.name,
            name_en: '',
            image: `collections/bestiary/${item.image}`,
            sha256: item.sha256,
            transparent_bg: !flags.includes('背景杂乱'),
            monster_type: classified.monsterType,
            tier: classified.tier,
            buckets: classified.buckets,
            near_groups: classified.nearGroups,
            body_form: bodyForm,
            size,
            category: tags.怪物大类 ?? classified.monsterType,
            exact_names: names,
            elements,
            roles,
            skin_color: skinColor,
            temperament: tags.外表气质 || '凶恶',
            keywords,
        });
    }
    return entries;
}

function buildPathfinderFrEntries() {
    const list = readJsonl('collections/pathfinder-fr/怪物索引.jsonl');
    const entries = [];
    for (const item of list) {
        if (item.usable !== '单体立绘') continue;
        const tags = item.tags ?? {};
        const names = uniqueStrings(tags.具体物种 ?? []);
        const elements = normalizeElements(tags.属性元素 ?? []);
        const keywords = uniqueStrings(tags.其他外貌 ?? []);
        const skinColor = extractColorMaterialFromText(`${keywords.join(' ')} ${item.description ?? ''}`);
        const nameEn = basename(item.image || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        const classified = classifyMonsterRecord({
            names,
            nameEn,
            category: tags.怪物大类 ?? '',
            elements,
            keywords,
            description: item.description ?? '',
            skinColor,
        });
        if (!classified.monsterType || !classified.buckets.length) continue;

        const baseName = basename(item.image);
        const transparentRel = `collections/pathfinder-fr/Pathfinder-FR 怪物透明版 v2/${baseName}.png`;
        const transparentAbs = resolve(repoRoot, transparentRel);
        const useTransparent = existsSync(transparentAbs);
        const image = useTransparent ? transparentRel : `collections/pathfinder-fr/${item.image}`;
        const sha256 = useTransparent ? sha256File(transparentAbs) : item.sha256;
        const bodyForm = normalizeBodyFormForType(
            classified.monsterType,
            tags.身体形态 || '兽形',
            `${names.join(' ')} ${item.description ?? ''}`,
        );
        const roles = inferRolesFromText(`${names.join(' ')} ${keywords.join(' ')} ${item.description ?? ''}`);
        const size = inferSizeSchemeC({
            text: `${names.join(' ')} ${item.description ?? ''} ${keywords.join(' ')}`,
            nameEn,
            monsterType: classified.monsterType,
            buckets: classified.buckets,
        });

        entries.push({
            id: `pffr:${baseName}`,
            source: 'pathfinder-fr',
            name: names[0] || baseName,
            name_en: '',
            image,
            sha256,
            transparent_bg: useTransparent,
            monster_type: classified.monsterType,
            tier: classified.tier,
            buckets: classified.buckets,
            near_groups: classified.nearGroups,
            body_form: bodyForm,
            size,
            category: tags.怪物大类 ?? classified.monsterType,
            exact_names: names,
            elements,
            roles,
            skin_color: skinColor,
            temperament: tags.外表气质 || '凶恶',
            keywords,
        });
    }
    return entries;
}

export function buildMonsterCatalog() {
    const pf2eVisual = readJsonl('collections/pf2e-token-pack/PF2E视觉档案.jsonl');
    const pf2eTagged = readJsonl('collections/pf2e-token-pack/PF2E识图索引.jsonl');
    const combined = [
        ...buildPf2eMonsterEntries(pf2eVisual, pf2eTagged),
        ...buildBestiaryEntries(),
        ...buildPathfinderFrEntries(),
    ];

    const deduped = [];
    const seen = new Set();
    for (const entry of combined) {
        if (!entry.sha256 || seen.has(entry.sha256)) continue;
        seen.add(entry.sha256);
        deduped.push(entry);
    }
    return deduped;
}

if (import.meta.url === `file://${process.argv[1]}`) {
    const entries = buildMonsterCatalog();
    const outPath = resolve(repoRoot, 'collections/monsters/怪物融合索引.jsonl');
    const jsOutPath = resolve(repoRoot, 'collections/monsters/怪物融合索引.js');
    writeFileSync(outPath, `${entries.map(e => JSON.stringify(e)).join('\n')}\n`, 'utf8');
    writeFileSync(jsOutPath, `window.SUPERDOG_MONSTER_CATALOG = ${JSON.stringify(entries)};\n`, 'utf8');

    const byType = {};
    const bySize = { 小型: 0, 中型: 0, 大型: 0, 未标: 0 };
    const dragonForms = {};
    for (const e of entries) {
        byType[e.monster_type] = (byType[e.monster_type] || 0) + 1;
        bySize[e.size ?? '未标']++;
        if (e.monster_type === '龙类') dragonForms[e.body_form] = (dragonForms[e.body_form] || 0) + 1;
    }

    console.log(`已生成独立怪物融合索引副本：${outPath}`);
    console.log(`已生成离线透视数据文件：${jsOutPath}`);
    console.log(`总计：${entries.length} 条`);
    console.log('第 1 层怪物类型分布：', byType);
    console.log('龙类形态分布（无蛇虫长条）：', dragonForms);
    console.log('方案 C 体型分布：', bySize);
}
