import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    classifyMonsterRecord,
    inferBodyFormFromVisual,
    inferElementsFromText,
    inferRolesFromText,
    inferTemperamentFromText,
    normalizeElements,
    normalizeRoles,
    normalizeText,
} from '../../sillytavern/match/monster-taxonomy.mjs';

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

function uniqueStrings(list) {
    const out = [];
    const seen = new Set();
    for (const raw of list) {
        const value = normalizeText(raw);
        if (!value || seen.has(value)) continue;
        seen.add(value);
        out.push(value);
    }
    return out;
}

function extractColorMaterialFromText(text) {
    const patterns = [
        /(?:暗绿|灰绿|深绿|黄绿|浅绿|绿色|绿皮|苍白|灰白|灰黑|深灰|深红|红褐|暗红|红色|红皮|赤红|金黄|金色|银白|银色|纯白|白色|雪白|黑色|漆黑|深蓝|青蓝|蓝色|蓝皮|深紫|紫色|粉红|粉色|橙红|橙色|棕褐|灰褐|深褐|褐色|浅棕|暗褐|黄褐|青铜|黑铁|金属|白骨|骨骼|灰白骨骼|半透明)[^\s，。、；]{0,4}/,
    ];
    for (const re of patterns) {
        const m = re.exec(text);
        if (m) return m[0];
    }
    return '';
}

function buildPf2eEntries() {
    const stage1List = readJsonl('collections/pf2e-token-pack/PF2E视觉档案.jsonl');
    const stage2List = readJsonl('collections/pf2e-token-pack/PF2E识图索引.jsonl');
    const stage2ById = new Map(stage2List.map(item => [item.id, item]));

    const entries = [];
    for (const raw of stage1List) {
        const merged = stage2ById.get(raw.id) ?? raw;
        const subjectType = merged.subject_type ?? merged.subject_hint;
        if (subjectType !== '怪物' || merged.usable !== '单体立绘') continue;

        const tags = merged.tags && typeof merged.tags === 'object' ? merged.tags : null;
        const names = uniqueStrings([
            ...(tags?.具体物种 ?? []),
            merged.name_zh,
        ]);
        const visualText = [
            merged.name_zh,
            merged.visual?.['主体与身份'],
            merged.visual?.['头面与神情'],
            merged.visual?.['体表与着装'],
            merged.visual?.['武器道具与特效'],
            ...(merged.keywords ?? []),
            merged.description,
        ].filter(Boolean).join(' ');

        const rawElements = tags?.属性元素?.length
            ? normalizeElements(tags.属性元素)
            : inferElementsFromText(`${merged.visual?.['武器道具与特效'] ?? ''} ${merged.visual?.['体表与着装'] ?? ''} ${(merged.keywords ?? []).join(' ')}`);

        const classified = classifyMonsterRecord({
            names,
            nameEn: merged.name_en,
            category: tags?.怪物大类 ?? '',
            elements: rawElements,
            keywords: merged.keywords ?? [],
            visualIdentity: merged.visual?.['主体与身份'] ?? '',
            description: merged.description ?? '',
        });
        if (!classified.buckets.length) continue;

        const bodyForm = tags?.身体形态 || inferBodyFormFromVisual({
            keywords: merged.keywords ?? [],
            visual: merged.visual ?? {},
            description: merged.description ?? '',
            buckets: classified.buckets,
        });
        const roles = merged.role_tags?.length
            ? normalizeRoles(merged.role_tags)
            : inferRolesFromText(`${merged.name_zh ?? ''} ${merged.visual?.['主体与身份'] ?? ''} ${(merged.keywords ?? []).join(' ')}`);
        const temperament = tags?.外表气质 || inferTemperamentFromText(`${merged.visual?.['头面与神情'] ?? ''} ${(merged.keywords ?? []).join(' ')} ${merged.description ?? ''}`);
        const keywords = uniqueStrings([
            ...(tags?.其他外貌 ?? []),
            ...(merged.keywords ?? []),
        ]);

        entries.push({
            id: `pf2e:${merged.id}`,
            source: 'pf2e',
            name: merged.name_zh || names[0] || merged.name_en,
            name_en: merged.name_en || '',
            image: merged.image,
            sha256: merged.sha256,
            transparent_bg: merged.transparent_bg !== false,
            tier: classified.tier,
            buckets: classified.buckets,
            near_groups: classified.nearGroups,
            body_form: bodyForm,
            category: tags?.怪物大类 ?? '',
            exact_names: names,
            elements: rawElements,
            roles,
            skin_color: normalizeText(merged.skin_color || ''),
            temperament,
            keywords,
        });
    }
    return entries;
}

function buildBestiaryEntries() {
    const list = readJsonl('collections/bestiary/魔兽图鉴索引.jsonl');
    const entries = [];
    for (const item of list) {
        if (item.usable !== '单体立绘') continue;
        // 跳过严重图文不符或严重崩坏标记的图
        const flags = item.review_flags ?? [];
        if (flags.includes('图文不符') || flags.includes('肢体畸形')) continue;

        const tags = item.tags ?? {};
        const names = uniqueStrings([item.name, ...(tags.具体物种 ?? [])]);
        const elements = normalizeElements(tags.属性元素 ?? []);
        const keywords = uniqueStrings(tags.其他外貌 ?? []);
        const classified = classifyMonsterRecord({
            names,
            category: tags.怪物大类 ?? '',
            elements,
            keywords,
            description: item.description ?? '',
        });
        if (!classified.buckets.length) continue;

        const roles = inferRolesFromText(`${item.name ?? ''} ${item.source_category ?? ''} ${keywords.join(' ')} ${item.description ?? ''}`);

        entries.push({
            id: `bestiary:${item.entry_id}`,
            source: 'bestiary',
            name: item.name,
            name_en: '',
            image: `collections/bestiary/${item.image}`,
            sha256: item.sha256,
            transparent_bg: !flags.includes('背景杂乱'),
            tier: classified.tier,
            buckets: classified.buckets,
            near_groups: classified.nearGroups,
            body_form: tags.身体形态 || '兽形',
            category: tags.怪物大类 ?? '',
            exact_names: names,
            elements,
            roles,
            skin_color: extractColorMaterialFromText(`${keywords.join(' ')} ${item.description ?? ''}`),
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
        const classified = classifyMonsterRecord({
            names,
            nameEn: basename(item.image || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
            category: tags.怪物大类 ?? '',
            elements,
            keywords,
            description: item.description ?? '',
        });
        if (!classified.buckets.length) continue;

        // 优先使用本地透明版 v2，不存在时回退到原图
        const baseName = basename(item.image);
        const transparentRel = `collections/pathfinder-fr/Pathfinder-FR 怪物透明版 v2/${baseName}.png`;
        const transparentAbs = resolve(repoRoot, transparentRel);
        const useTransparent = existsSync(transparentAbs);
        const image = useTransparent ? transparentRel : `collections/pathfinder-fr/${item.image}`;
        const sha256 = useTransparent ? sha256File(transparentAbs) : item.sha256;
        const roles = inferRolesFromText(`${names.join(' ')} ${keywords.join(' ')} ${item.description ?? ''}`);

        entries.push({
            id: `pffr:${baseName}`,
            source: 'pathfinder-fr',
            name: names[0] || baseName,
            name_en: '',
            image,
            sha256,
            transparent_bg: useTransparent,
            tier: classified.tier,
            buckets: classified.buckets,
            near_groups: classified.nearGroups,
            body_form: tags.身体形态 || '兽形',
            category: tags.怪物大类 ?? '',
            exact_names: names,
            elements,
            roles,
            skin_color: extractColorMaterialFromText(`${keywords.join(' ')} ${item.description ?? ''}`),
            temperament: tags.外表气质 || '凶恶',
            keywords,
        });
    }
    return entries;
}

export function buildMonsterCatalog() {
    const combined = [
        ...buildPf2eEntries(),
        ...buildBestiaryEntries(),
        ...buildPathfinderFrEntries(),
    ];

    // 按 sha256 去重（保留优先顺序：PF2E > 魔兽图鉴 > Pathfinder-FR）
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
    writeFileSync(outPath, `${entries.map(e => JSON.stringify(e)).join('\n')}\n`, 'utf8');

    const bySource = {};
    const byTier = {};
    const byBucket = {};
    for (const e of entries) {
        bySource[e.source] = (bySource[e.source] || 0) + 1;
        byTier[e.tier] = (byTier[e.tier] || 0) + 1;
        for (const b of e.buckets) byBucket[b] = (byBucket[b] || 0) + 1;
    }

    console.log(`已生成独立怪物融合索引副本：${outPath}`);
    console.log(`总计：${entries.length} 条`, bySource, byTier);
    console.log('各桶分布：');
    for (const [bucket, count] of Object.entries(byBucket).sort((a, b) => b[1] - a[1])) {
        console.log(`  ${bucket}: ${count}`);
    }
}
