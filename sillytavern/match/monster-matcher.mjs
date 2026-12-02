import {
    areBodyFormsCompatible,
    BUCKET_BY_ID,
    normalizeBodyFormForType,
    normalizeElements,
    normalizeMonsterType,
    normalizeRoles,
    normalizeSize,
    normalizeText,
    resolveMonsterQuery,
} from './monster-taxonomy.mjs';

const COLOR_FAMILIES = [
    { key: '白', re: /白|雪|霜|银/ },
    { key: '黑', re: /黑|漆黑|暗黑|墨/ },
    { key: '灰', re: /灰|炭/ },
    { key: '红', re: /红|赤|猩|朱|绯|血红/ },
    { key: '蓝', re: /蓝|青|碧|靛|蔚/ },
    { key: '绿', re: /绿|翠|苔|橄榄/ },
    { key: '黄', re: /黄|金|琥珀/ },
    { key: '棕', re: /棕|褐|土黄|古铜|铜|黄铜/ },
    { key: '紫', re: /紫|绛/ },
    { key: '橙', re: /橙|橘/ },
    { key: '粉', re: /粉|桃/ },
];

const MATERIAL_FAMILIES = [
    { key: '毛皮', re: /毛|皮毛|鬃/ },
    { key: '鳞片', re: /鳞|甲片/ },
    { key: '羽毛', re: /羽|翎/ },
    { key: '骨骼', re: /骨|骸/ },
    { key: '金属', re: /金属|铁|钢|铜|黄铜|青铜|精金|重甲|板甲|铠甲|发条|机械/ },
    { key: '岩石', re: /岩|石|晶|水晶|土/ },
    { key: '黏液', re: /黏液|胶质|软泥|果冻|半透明|液体/ },
    { key: '植物', re: /木|藤|叶|花|苔|菌|蘑菇/ },
];

function toStringList(value) {
    return (Array.isArray(value) ? value : [value])
        .map(normalizeText)
        .filter(Boolean);
}

function extractColorAndMaterial(texts) {
    const joined = texts.join(' ');
    const colors = new Set();
    const materials = new Set();
    for (const { key, re } of COLOR_FAMILIES) {
        if (re.test(joined)) colors.add(key);
    }
    for (const { key, re } of MATERIAL_FAMILIES) {
        if (re.test(joined)) materials.add(key);
    }
    return { colors, materials };
}

function inferQuerySize(explicitSize, species, features) {
    const direct = normalizeSize(explicitSize);
    if (direct) return direct;
    const text = [...species, ...features].join(' ');
    if (/幼年|幼体|雏龙|幼龙|矮小|迷你|微型|娇小/.test(text)) return '小型';
    if (/巨型|庞大|巨大|硕大|庞然|古龙|泰坦/.test(text)) return '大型';
    return '';
}

function countSetOverlap(a, b) {
    let count = 0;
    for (const item of a) {
        if (b.has(item)) count++;
    }
    return count;
}

function countKeywordMatches(queryTerms, candidateKeywords, candidateJoined) {
    let matches = 0;
    for (const term of queryTerms) {
        if (candidateKeywords.has(term)) {
            matches++;
        } else if (term.length >= 2 && candidateJoined.includes(term)) {
            matches++;
        }
    }
    return matches;
}

export function isMonsterTags(tags) {
    if (!tags || typeof tags !== 'object' || Array.isArray(tags)) return false;
    const explicitType = normalizeText(tags.对象类型 ?? tags.类型);
    if (explicitType === '怪物' || explicitType === '魔物') return true;
    if (explicitType === '人形' || explicitType === '人形角色' || explicitType === '人类') return false;
    if (normalizeText(tags.外表种族)) return false;
    return Boolean(
        toStringList(tags.具体物种 ?? tags.物种).length
        || normalizeText(tags.怪物大类)
        || normalizeText(tags.身体形态),
    );
}

export function normalizeMonsterQuery(tags = {}) {
    const species = toStringList(tags.具体物种 ?? tags.物种);
    const category = normalizeText(tags.怪物大类);
    const bodyForm = normalizeText(tags.身体形态);
    const elements = normalizeElements(tags.属性元素);
    const roles = normalizeRoles(tags.战斗定位 ?? tags.职业定位);
    const temperament = normalizeText(tags.外表气质);
    const features = toStringList(tags.其他外貌);
    const size = inferQuerySize(tags.体型, species, features);

    if (!species.length && !category) return null;

    const { colors, materials } = extractColorAndMaterial([...features, ...species]);
    return {
        species,
        speciesSet: new Set(species),
        category,
        bodyForm,
        elements: new Set(elements),
        elementList: elements,
        roles: new Set(roles),
        size,
        temperament,
        features,
        colors,
        materials,
    };
}

function prepareEntry(entry) {
    const firstBucketDef = BUCKET_BY_ID.get(entry.buckets?.[0]);
    const monsterType = normalizeMonsterType(entry.monster_type)
        || firstBucketDef?.monsterType
        || normalizeMonsterType(entry.category)
        || '';
    const exactNames = new Set(toStringList([...(entry.exact_names ?? []), entry.name]));
    const elements = new Set(normalizeElements(entry.elements ?? []));
    const roles = new Set(normalizeRoles(entry.roles ?? []));
    const keywordsList = toStringList(entry.keywords ?? []);
    const keywords = new Set(keywordsList);
    const skinColor = normalizeText(entry.skin_color ?? '');
    const { colors, materials } = extractColorAndMaterial([skinColor, entry.name ?? '', ...keywordsList]);

    return {
        entry,
        monsterType,
        exactNames,
        elements,
        roles,
        keywords,
        joinedText: [entry.name ?? '', skinColor, ...keywordsList].join(' '),
        colors,
        materials,
        size: normalizeSize(entry.size) || null,
        temperament: normalizeText(entry.temperament ?? ''),
        bodyForm: normalizeBodyFormForType(monsterType, entry.body_form ?? ''),
    };
}

function scoreCandidate(query, candidate, normalizedQueryForm, usedKeys) {
    let visualScore = 0;
    const breakdown = [];

    // 1. 物种名贴合度
    let exactHit = false;
    const primarySpecies = query.species[0];
    if (primarySpecies) {
        if (candidate.exactNames.has(primarySpecies)) {
            visualScore += 30;
            exactHit = true;
            breakdown.push({ label: `精确物种(${primarySpecies})`, delta: 30 });
        } else {
            for (const name of candidate.exactNames) {
                if (name.length >= 2 && (primarySpecies.includes(name) || name.includes(primarySpecies))) {
                    visualScore += 18;
                    exactHit = true;
                    breakdown.push({ label: `近似物种(${name})`, delta: 18 });
                    break;
                }
            }
        }
    }
    if (!exactHit) {
        for (const sp of query.species.slice(1)) {
            if (candidate.exactNames.has(sp)) {
                visualScore += 6;
                breakdown.push({ label: `上位物种(${sp})`, delta: 6 });
                break;
            }
            // 对构装体/亡灵等复合怪（如「黄铜魔蛛像」+「蜘蛛」命中「蜘蛛魔像」），检查名称包含
            if (sp.length >= 2 && candidate.joinedText.includes(sp)) {
                visualScore += 15;
                breakdown.push({ label: `仿生形态词(${sp})`, delta: 15 });
                break;
            }
        }
    }

    // 2. 属性元素命中（+15 / 项）
    const elHits = countSetOverlap(query.elements, candidate.elements);
    if (elHits > 0) {
        const delta = elHits * 15;
        visualScore += delta;
        breakdown.push({ label: `属性元素×${elHits}`, delta });
    }

    // 3. 战斗定位命中（+12 / 项）
    const roleHits = countSetOverlap(query.roles, candidate.roles);
    if (roleHits > 0) {
        const delta = roleHits * 12;
        visualScore += delta;
        breakdown.push({ label: `战斗定位×${roleHits}`, delta });
    }

    // 4. 主色 / 体表材质命中（最高 +10）
    const colorHit = countSetOverlap(query.colors, candidate.colors) > 0;
    const materialHit = countSetOverlap(query.materials, candidate.materials) > 0;
    if (colorHit && materialHit) {
        visualScore += 10;
        breakdown.push({ label: '体色+材质', delta: 10 });
    } else if (colorHit) {
        visualScore += 7;
        breakdown.push({ label: '体色', delta: 7 });
    } else if (materialHit) {
        visualScore += 5;
        breakdown.push({ label: '材质', delta: 5 });
    }

    // 5. 体型软加分（方案 C：命中 +8，null 或不合绝不扣分、绝不过滤）
    if (query.size && candidate.size && query.size === candidate.size) {
        visualScore += 8;
        breakdown.push({ label: `体型(${candidate.size})`, delta: 8 });
    }

    // 6. 精确形态加分（用于龙类/元素跨形态兼容时优先精确形态）
    if (normalizedQueryForm && candidate.bodyForm === normalizedQueryForm) {
        visualScore += 4;
        breakdown.push({ label: `精确形态(${candidate.bodyForm})`, delta: 4 });
    }

    // 7. 外表气质一致（+6）
    if (query.temperament && query.temperament === candidate.temperament) {
        visualScore += 6;
        breakdown.push({ label: `气质(${candidate.temperament})`, delta: 6 });
    }

    // 8. 其他外貌 / keywords 重叠（+5 / 项，封顶 +25）
    const featureHits = countKeywordMatches(query.features, candidate.keywords, candidate.joinedText);
    if (featureHits > 0) {
        const delta = Math.min(featureHits * 5, 25);
        visualScore += delta;
        breakdown.push({ label: `外貌特征×${featureHits}`, delta });
    }

    // 9. 画质与来源微调（不计入松档及格线）
    let qualityBonus = 0;
    if (candidate.entry.transparent_bg) qualityBonus += 3;
    if (candidate.entry.source === 'pf2e' || candidate.entry.source === 'bestiary') qualityBonus += 2;
    if (qualityBonus > 0) breakdown.push({ label: '透明底/图源', delta: qualityBonus });

    // 10. 同回合杂兵去重惩罚
    const dedupKey = candidate.entry.url ?? candidate.entry.image;
    const duplicatePenalty = usedKeys?.has(dedupKey) ? 20 : 0;
    if (duplicatePenalty > 0) breakdown.push({ label: '同回合去重', delta: -duplicatePenalty });

    return {
        visualScore,
        totalScore: visualScore + qualityBonus - duplicatePenalty,
        exactHit,
        breakdown,
    };
}

export function createMonsterMatcher(entries) {
    const allPrepared = [];
    const typeIndex = new Map();

    for (const rawEntry of entries) {
        if (!rawEntry?.image && !rawEntry?.url) continue;
        const prepared = prepareEntry(rawEntry);
        allPrepared.push(prepared);

        if (prepared.monsterType) {
            const list = typeIndex.get(prepared.monsterType) ?? [];
            list.push(prepared);
            typeIndex.set(prepared.monsterType, list);
        }
    }

    function matchDetailed(requestedTags, options = {}) {
        const totalCount = allPrepared.length;
        const query = normalizeMonsterQuery(requestedTags);
        if (!query) {
            return {
                match: null,
                reason: '缺少有效怪物物种或大类标签',
                trace: { steps: [{ stage: 'total', label: '全量怪物库', count: totalCount }], topCandidates: [] },
            };
        }

        const resolved = resolveMonsterQuery({
            species: query.species,
            category: query.category,
            elements: query.elementList,
            features: query.features,
        });

        const steps = [{ stage: 'total', label: '全量怪物库', rule: '三库融合副本', count: totalCount }];

        if (!resolved) {
            const lockedType = normalizeMonsterType(query.category);
            if (lockedType) {
                const typePool = typeIndex.get(lockedType) ?? [];
                steps.push({ stage: 'type', label: '第1层·怪物类型', rule: lockedType, count: typePool.length });
                steps.push({ stage: 'bucket', label: '第3层·类型子桶', rule: `未命中「${lockedType}」下有效种属/状态，严档留空`, count: 0 });
            } else {
                steps.push({ stage: 'type', label: '第1层·怪物类型', rule: `未识别类型（${query.species.join('/') || query.category}）`, count: 0 });
            }
            return {
                match: null,
                reason: `未命中物种原型（${query.species.join('/') || query.category}），按严档留空`,
                trace: { query, steps, topCandidates: [] },
            };
        }

        const { monsterType, bucketId, tier, nearGroup, fromTypeFallback } = resolved;
        const normalizedQueryForm = normalizeBodyFormForType(monsterType, query.bodyForm, query.species.join(' '));

        // 第 1 层：严格锁定怪物类型（绝不跨界！）
        const typePool = typeIndex.get(monsterType) ?? [];
        steps.push({ stage: 'type', label: '第1层·怪物类型', rule: monsterType, count: typePool.length });

        // 第 2 层：身体形态过滤
        const formPool = typePool.filter(c => areBodyFormsCompatible(monsterType, bucketId, normalizedQueryForm, c.bodyForm));
        steps.push({
            stage: 'form',
            label: '第2层·身体形态',
            rule: normalizedQueryForm || '不限',
            count: formPool.length,
        });

        // 第 3 层：类型专属子桶（中档精确桶为空时，允许在同 monsterType + 同形态内回退 nearGroup）
        let bucketPool = formPool.filter(c => c.entry.buckets?.includes(bucketId));
        let usedNearFallback = false;

        if (!bucketPool.length && tier === 'medium' && nearGroup) {
            bucketPool = formPool.filter(c => c.entry.near_groups?.includes(nearGroup));
            usedNearFallback = bucketPool.length > 0;
        }

        const tierZh = tier === 'strict' ? '严' : tier === 'medium' ? '中' : '松';
        steps.push({
            stage: 'bucket',
            label: '第3层·类型子桶',
            rule: usedNearFallback ? `${bucketId} 为空 → 回退 ${nearGroup}` : `${bucketId}（${tierZh}）`,
            count: bucketPool.length,
            fallback: usedNearFallback,
        });

        if (!bucketPool.length) {
            return {
                match: null,
                monsterType,
                bucket: bucketId,
                tier,
                reason: `「${monsterType} → ${normalizedQueryForm || '不限'} → ${bucketId}」下无匹配立绘，留空`,
                trace: { query: { ...query, monsterType, normalizedBodyForm: normalizedQueryForm }, steps, topCandidates: [] },
            };
        }

        // 第 4 层：桶内软加分排序（含方案 C 体型）
        const scored = bucketPool
            .map(candidate => ({
                candidate,
                ...scoreCandidate(query, candidate, normalizedQueryForm, options.usedKeys),
            }))
            .sort((a, b) => b.totalScore - a.totalScore || b.visualScore - a.visualScore);

        const topCandidates = scored.slice(0, 5).map(({ candidate, totalScore, visualScore, breakdown }) => ({
            id: candidate.entry.id,
            name: candidate.entry.name,
            name_en: candidate.entry.name_en || '',
            image: candidate.entry.image,
            url: candidate.entry.url ?? null,
            source: candidate.entry.source,
            monster_type: candidate.monsterType,
            body_form: candidate.bodyForm,
            buckets: candidate.entry.buckets,
            size: candidate.size,
            skin_color: candidate.entry.skin_color || '',
            elements: candidate.entry.elements || [],
            roles: candidate.entry.roles || [],
            temperament: candidate.temperament,
            transparent_bg: Boolean(candidate.entry.transparent_bg),
            totalScore,
            visualScore,
            breakdown,
        }));

        const best = scored[0];
        if (fromTypeFallback && best.visualScore < 15) {
            steps.push({
                stage: 'rank',
                label: '第4层·软排序及格线',
                rule: `纯大类兜底视觉分 ${best.visualScore} < 15，留空`,
                count: 0,
            });
            return {
                match: null,
                monsterType,
                bucket: bucketId,
                tier,
                reason: `大类兜底「${bucketId}」视觉特征分仅 ${best.visualScore} (<15)，按宁缺毋滥留空`,
                trace: { query: { ...query, monsterType, normalizedBodyForm: normalizedQueryForm }, steps, topCandidates },
            };
        }

        const modeLabel = usedNearFallback
            ? `近亲兜底:${nearGroup}`
            : fromTypeFallback
                ? `大类兜底:${bucketId}`
                : `${tierZh}:${monsterType}→${bucketId}`;

        steps.push({
            stage: 'rank',
            label: '第4层·软排序取优',
            rule: `胜出「${best.candidate.entry.name}」(得分 ${best.totalScore})`,
            count: 1,
        });

        return {
            match: best.candidate.entry,
            score: best.totalScore,
            visualScore: best.visualScore,
            monsterType,
            bucket: bucketId,
            tier,
            usedNearFallback,
            fromTypeFallback,
            reason: `命中「${best.candidate.entry.name}」(${modeLabel}, 得分:${best.totalScore})`,
            trace: {
                query: { ...query, monsterType, normalizedBodyForm: normalizedQueryForm },
                steps,
                topCandidates,
            },
        };
    }

    const match = (requestedTags, options) => matchDetailed(requestedTags, options).match;
    match.detailed = matchDetailed;
    return match;
}
