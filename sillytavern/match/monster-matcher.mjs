import {
    areBodyFormsCompatible,
    normalizeElements,
    normalizeRoles,
    normalizeText,
    resolveMonsterQueryBucket,
} from './monster-taxonomy.mjs';

const COLOR_FAMILIES = [
    { key: '白', re: /白|雪|霜|银/ },
    { key: '黑', re: /黑|漆黑|暗黑|墨/ },
    { key: '灰', re: /灰|炭/ },
    { key: '红', re: /红|赤|猩|朱|绯|血红/ },
    { key: '蓝', re: /蓝|青|碧|靛|蔚/ },
    { key: '绿', re: /绿|翠|苔|橄榄/ },
    { key: '黄', re: /黄|金|琥珀/ },
    { key: '棕', re: /棕|褐|土黄|古铜|铜/ },
    { key: '紫', re: /紫|绛/ },
    { key: '橙', re: /橙|橘/ },
    { key: '粉', re: /粉|桃/ },
];

const MATERIAL_FAMILIES = [
    { key: '毛皮', re: /毛|皮毛|鬃/ },
    { key: '鳞片', re: /鳞|甲片/ },
    { key: '羽毛', re: /羽|翎/ },
    { key: '骨骼', re: /骨|骸/ },
    { key: '金属', re: /金属|铁|钢|铜|精金|重甲|板甲|铠甲/ },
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
        toStringList(tags.具体物种).length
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

    // 至少要有具体物种或怪物大类，否则无法判断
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
        temperament,
        features,
        colors,
        materials,
    };
}

function prepareEntry(entry) {
    const exactNames = new Set(toStringList([...(entry.exact_names ?? []), entry.name]));
    const elements = new Set(normalizeElements(entry.elements ?? []));
    const roles = new Set(normalizeRoles(entry.roles ?? []));
    const keywordsList = toStringList(entry.keywords ?? []);
    const keywords = new Set(keywordsList);
    const skinColor = normalizeText(entry.skin_color ?? '');
    const { colors, materials } = extractColorAndMaterial([skinColor, ...keywordsList]);

    return {
        entry,
        exactNames,
        elements,
        roles,
        keywords,
        joinedText: [entry.name ?? '', skinColor, ...keywordsList].join(' '),
        colors,
        materials,
        temperament: normalizeText(entry.temperament ?? ''),
        bodyForm: normalizeText(entry.body_form ?? ''),
    };
}

function scoreCandidate(query, candidate, usedKeys) {
    let visualScore = 0;

    // 1. 物种名贴合度：主物种名（第一项）精确命中 +30、包含关系 +18；上位词（后续项）仅给 +6，避免泛名压过更匹配的变体
    let exactHit = false;
    const primarySpecies = query.species[0];
    if (primarySpecies) {
        if (candidate.exactNames.has(primarySpecies)) {
            visualScore += 30;
            exactHit = true;
        } else {
            for (const name of candidate.exactNames) {
                if (name.length >= 2 && (primarySpecies.includes(name) || name.includes(primarySpecies))) {
                    visualScore += 18;
                    exactHit = true;
                    break;
                }
            }
        }
    }
    if (!exactHit) {
        for (const sp of query.species.slice(1)) {
            if (candidate.exactNames.has(sp)) {
                visualScore += 6;
                break;
            }
        }
    }

    // 2. 属性元素命中（+15 / 项）
    visualScore += countSetOverlap(query.elements, candidate.elements) * 15;

    // 3. 战斗定位命中（+12 / 项）
    visualScore += countSetOverlap(query.roles, candidate.roles) * 12;

    // 4. 主色 / 体表材质命中（合计最高 +10）
    const colorHit = countSetOverlap(query.colors, candidate.colors) > 0;
    const materialHit = countSetOverlap(query.materials, candidate.materials) > 0;
    if (colorHit && materialHit) visualScore += 10;
    else if (colorHit) visualScore += 7;
    else if (materialHit) visualScore += 5;

    // 5. 外表气质一致（+6）
    if (query.temperament && query.temperament === candidate.temperament) {
        visualScore += 6;
    }

    // 6. 其他外貌 / keywords 重叠（+5 / 项，封顶 +25）
    const featureHits = countKeywordMatches(query.features, candidate.keywords, candidate.joinedText);
    visualScore += Math.min(featureHits * 5, 25);

    // 7. 画质与来源平局微调（不计入松档及格线 visualScore）
    let qualityBonus = 0;
    if (candidate.entry.transparent_bg) qualityBonus += 3;
    if (candidate.entry.source === 'pf2e' || candidate.entry.source === 'bestiary') qualityBonus += 2;

    // 8. 同回合杂兵去重惩罚
    const dedupKey = candidate.entry.url ?? candidate.entry.image;
    const duplicatePenalty = usedKeys?.has(dedupKey) ? 20 : 0;

    return {
        visualScore,
        totalScore: visualScore + qualityBonus - duplicatePenalty,
        exactHit,
    };
}

export function createMonsterMatcher(entries) {
    const bucketIndex = new Map();
    const nearGroupIndex = new Map();

    for (const rawEntry of entries) {
        if (!rawEntry?.image && !rawEntry?.url) continue;
        const prepared = prepareEntry(rawEntry);

        for (const bucketId of rawEntry.buckets ?? []) {
            const list = bucketIndex.get(bucketId) ?? [];
            list.push(prepared);
            bucketIndex.set(bucketId, list);
        }
        for (const nearGroup of rawEntry.near_groups ?? []) {
            const list = nearGroupIndex.get(nearGroup) ?? [];
            list.push(prepared);
            nearGroupIndex.set(nearGroup, list);
        }
    }

    function pickBest(query, pool, usedKeys) {
        let best = null;
        let bestScores = null;
        for (const candidate of pool) {
            const scores = scoreCandidate(query, candidate, usedKeys);
            if (!best || scores.totalScore > bestScores.totalScore) {
                best = candidate;
                bestScores = scores;
            }
        }
        return best ? { candidate: best, ...bestScores } : null;
    }

    function matchDetailed(requestedTags, options = {}) {
        const query = normalizeMonsterQuery(requestedTags);
        if (!query) return { match: null, reason: '缺少有效怪物物种或大类标签' };

        const resolved = resolveMonsterQueryBucket({
            species: query.species,
            category: query.category,
            elements: query.elementList,
        });
        if (!resolved) {
            return { match: null, reason: `未命中物种原型（${query.species.join('/') || query.category}），按严档留空` };
        }

        const { bucketId, tier, nearGroup, fromCategoryFallback } = resolved;
        let pool = (bucketIndex.get(bucketId) ?? []).filter(c => areBodyFormsCompatible(bucketId, query.bodyForm, c.bodyForm));
        let usedNearFallback = false;

        // 中档精确桶为空时，允许回退到同生态近亲圈
        if (!pool.length && tier === 'medium' && nearGroup) {
            pool = (nearGroupIndex.get(nearGroup) ?? []).filter(c => areBodyFormsCompatible(bucketId, query.bodyForm, c.bodyForm));
            usedNearFallback = pool.length > 0;
        }

        if (!pool.length) {
            return {
                match: null,
                reason: `桶「${bucketId}」下无匹配形态（${query.bodyForm || '不限'}）的立绘，留空`,
            };
        }

        const picked = pickBest(query, pool, options.usedKeys);
        if (!picked) return { match: null, reason: '无候选立绘' };

        // 纯松档大类兜底（未命中具体物种词）必须过视觉特征及格线（≥ 15 分）
        if (fromCategoryFallback && picked.visualScore < 15) {
            return {
                match: null,
                reason: `大类兜底「${bucketId}」视觉特征分仅 ${picked.visualScore} (<15)，按宁缺毋滥留空`,
            };
        }

        const modeLabel = usedNearFallback
            ? `近亲兜底:${nearGroup}`
            : fromCategoryFallback
                ? `大类兜底:${bucketId}`
                : `${tier}:${bucketId}`;

        return {
            match: picked.candidate.entry,
            score: picked.totalScore,
            visualScore: picked.visualScore,
            bucket: bucketId,
            tier,
            usedNearFallback,
            fromCategoryFallback,
            reason: `命中「${picked.candidate.entry.name}」(${modeLabel}, 得分:${picked.totalScore})`,
        };
    }

    const match = (requestedTags, options) => matchDetailed(requestedTags, options).match;
    match.detailed = matchDetailed;
    return match;
}
