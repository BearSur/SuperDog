import {
    classifyMonsterRecord,
    inferBodyFormFromVisual,
    inferElementsFromText,
    inferRolesFromText,
    inferSizeSchemeC,
    inferTemperamentFromText,
    normalizeBodyFormForType,
    normalizeElements,
    normalizeRoles,
    normalizeText,
} from './monster-taxonomy.mjs';

export function uniqueStrings(list) {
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

export function buildPf2eMonsterEntries(stage1List, stage2List = []) {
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
        const skinColor = normalizeText(merged.skin_color || '');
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
            skinColor,
        });
        if (!classified.monsterType || !classified.buckets.length) continue;

        const rawBodyForm = tags?.身体形态 || inferBodyFormFromVisual({
            monsterType: classified.monsterType,
            keywords: merged.keywords ?? [],
            visual: merged.visual ?? {},
            description: merged.description ?? '',
            buckets: classified.buckets,
        });
        const bodyForm = normalizeBodyFormForType(
            classified.monsterType,
            rawBodyForm,
            `${names.join(' ')} ${merged.visual?.['主体与身份'] ?? ''} ${merged.description ?? ''}`,
        );
        const roles = merged.role_tags?.length
            ? normalizeRoles(merged.role_tags)
            : inferRolesFromText(`${merged.name_zh ?? ''} ${merged.visual?.['主体与身份'] ?? ''} ${(merged.keywords ?? []).join(' ')}`);
        const temperament = tags?.外表气质 || inferTemperamentFromText(`${merged.visual?.['头面与神情'] ?? ''} ${(merged.keywords ?? []).join(' ')} ${merged.description ?? ''}`);
        const keywords = uniqueStrings([
            ...(tags?.其他外貌 ?? []),
            ...(merged.keywords ?? []),
        ]);
        const size = inferSizeSchemeC({
            text: `${merged.name_zh ?? ''} ${merged.visual?.['主体与身份'] ?? ''} ${merged.description ?? ''}`,
            nameEn: merged.name_en ?? '',
            monsterType: classified.monsterType,
            buckets: classified.buckets,
        });

        entries.push({
            id: `pf2e:${merged.id}`,
            source: 'pf2e',
            name: merged.name_zh || names[0] || merged.name_en,
            name_en: merged.name_en || '',
            image: merged.image,
            sha256: merged.sha256,
            transparent_bg: merged.transparent_bg !== false,
            monster_type: classified.monsterType,
            tier: classified.tier,
            buckets: classified.buckets,
            near_groups: classified.nearGroups,
            body_form: bodyForm,
            size,
            category: tags?.怪物大类 ?? classified.monsterType,
            exact_names: names,
            elements: rawElements,
            roles,
            skin_color: skinColor,
            temperament,
            keywords,
        });
    }
    return entries;
}
