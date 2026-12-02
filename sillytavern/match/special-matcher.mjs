function toStringList(value) {
    return (Array.isArray(value) ? value : [value])
        .flat(Infinity)
        .map(item => (typeof item === 'string' ? item.trim().normalize('NFKC') : ''))
        .filter(Boolean);
}

/**
 * 归一化特殊角色名/作品名：
 * - 去括号备注（如「五条悟（高专）」->「五条悟」）
 * - 去间隔号、空格、连字符、下划线、点号等分隔符
 * - 英文转小写
 */
export function normalizeSpecialKey(value) {
    if (typeof value !== 'string') return '';
    return value
        .normalize('NFKC')
        .replace(/[（(][^）)]*[）)]/g, '')
        .replace(/[\s·•・\-_'’.,，。:：/\\]+/g, '')
        .trim()
        .toLowerCase();
}

export function isSpecialTags(tags) {
    if (!tags || typeof tags !== 'object' || Array.isArray(tags)) return false;
    const rawType = typeof (tags.对象类型 ?? tags.类型) === 'string'
        ? (tags.对象类型 ?? tags.类型).trim().normalize('NFKC').toLowerCase()
        : '';
    return rawType === 'special' || rawType === '特殊' || rawType === '特殊角色';
}

function prepareImages(entry) {
    if (Array.isArray(entry.images) && entry.images.length) {
        return entry.images
            .filter(img => img && (img.url || img.file || img.image))
            .map(img => ({
                url: img.url ?? null,
                file: img.file ?? img.image ?? '',
                hints: toStringList(img.hints),
            }));
    }
    if (entry.url || entry.image || entry.file) {
        return [{
            url: entry.url ?? null,
            file: entry.file ?? entry.image ?? '',
            hints: toStringList(entry.hints),
        }];
    }
    return [];
}

function pickBestImage(prepared, queryHintsText) {
    const images = prepared.images;
    if (!images.length) return null;
    if (images.length === 1 || !queryHintsText) return images[0];

    let best = images[0];
    let bestScore = -1;
    for (const img of images) {
        let score = 0;
        for (const hint of img.hints) {
            if (hint && queryHintsText.includes(hint)) score++;
        }
        if (score > bestScore) {
            bestScore = score;
            best = img;
        }
    }
    return best;
}

export function createSpecialMatcher(entries = []) {
    const byWorkAndAlias = new Map();
    const byAlias = new Map();

    for (const raw of entries) {
        if (!raw || typeof raw !== 'object') continue;
        const images = prepareImages(raw);
        if (!images.length) continue;

        const name = typeof raw.name === 'string' ? raw.name.trim() : '';
        const work = typeof raw.work === 'string' ? raw.work.trim() : '';
        const aliases = toStringList([name, ...(raw.aliases ?? [])]);
        const workAliases = toStringList([work, ...(raw.work_aliases ?? [])]);
        if (!aliases.length) continue;

        const prepared = {
            entry: raw,
            id: raw.id || name,
            name: name || aliases[0],
            work,
            workKeys: [...new Set(workAliases.map(normalizeSpecialKey).filter(Boolean))],
            images,
        };

        for (const alias of aliases) {
            const aliasKey = normalizeSpecialKey(alias);
            if (!aliasKey) continue;

            const globalSet = byAlias.get(aliasKey) ?? new Set();
            globalSet.add(prepared);
            byAlias.set(aliasKey, globalSet);

            for (const workKey of prepared.workKeys) {
                const pairKey = `${workKey}::${aliasKey}`;
                const pairSet = byWorkAndAlias.get(pairKey) ?? new Set();
                pairSet.add(prepared);
                byWorkAndAlias.set(pairKey, pairSet);
            }
        }
    }

    function matchDetailed(tags = {}, fallbackName = '') {
        const nameCandidates = toStringList([
            ...(Array.isArray(tags?.标准名) ? tags.标准名 : [tags?.标准名]),
            tags?.角色名,
            tags?.特殊角色,
            fallbackName,
        ]);
        if (!nameCandidates.length) {
            return { match: null, reason: '缺少标准名或角色名，special 留空' };
        }

        const workRaw = toStringList([tags?.原作, tags?.作品])[0] ?? '';
        const workKey = normalizeSpecialKey(workRaw);
        const queryHintsText = toStringList([
            tags?.其他外貌,
            tags?.衣服着装,
            tags?.外表年龄,
            tags?.外表气质,
            tags?.状态,
        ]).join(' ');

        // 1. 优先查「原作 + 标准名/别名」精确命中
        if (workKey) {
            for (const rawName of nameCandidates) {
                const nameKey = normalizeSpecialKey(rawName);
                if (!nameKey) continue;
                const pairHits = byWorkAndAlias.get(`${workKey}::${nameKey}`);
                if (pairHits?.size) {
                    const chosen = [...pairHits][0];
                    const image = pickBestImage(chosen, queryHintsText);
                    return {
                        match: { ...chosen.entry, url: image.url, image: image.file || chosen.entry.image },
                        character: chosen.name,
                        work: chosen.work,
                        reason: `命中 special「${chosen.name}」(${chosen.work || '原作精确匹配'})`,
                    };
                }
            }
        }

        // 2. 再查全局「标准名/别名」（若多作品重名且未消歧则留空）
        for (const rawName of nameCandidates) {
            const nameKey = normalizeSpecialKey(rawName);
            if (!nameKey) continue;
            const hits = byAlias.get(nameKey);
            if (!hits?.size) continue;

            if (hits.size === 1) {
                const chosen = [...hits][0];
                // 如果请求明确给了原作，但库里该角色的原作完全不同，不强行错配
                if (workKey && chosen.workKeys.length && !chosen.workKeys.some(k => k.includes(workKey) || workKey.includes(k))) {
                    continue;
                }
                const image = pickBestImage(chosen, queryHintsText);
                return {
                    match: { ...chosen.entry, url: image.url, image: image.file || chosen.entry.image },
                    character: chosen.name,
                    work: chosen.work,
                    reason: `命中 special「${chosen.name}」(别名:${rawName})`,
                };
            }

            // 同名跨多部作品：尝试用原作做包含消歧，消歧失败直接留空
            if (workKey) {
                const narrowed = [...hits].filter(c => c.workKeys.some(k => k.includes(workKey) || workKey.includes(k)));
                if (narrowed.length === 1) {
                    const chosen = narrowed[0];
                    const image = pickBestImage(chosen, queryHintsText);
                    return {
                        match: { ...chosen.entry, url: image.url, image: image.file || chosen.entry.image },
                        character: chosen.name,
                        work: chosen.work,
                        reason: `命中 special「${chosen.name}」(原作消歧:${chosen.work})`,
                    };
                }
            }

            return {
                match: null,
                reason: `special 别名「${rawName}」对应多部作品，无法消歧，留空`,
            };
        }

        return {
            match: null,
            reason: `未在 special 清单中找到「${nameCandidates[0]}」${workRaw ? `(${workRaw})` : ''}，留空`,
        };
    }

    const match = (tags, fallbackName) => matchDetailed(tags, fallbackName).match;
    match.detailed = matchDetailed;
    return match;
}
