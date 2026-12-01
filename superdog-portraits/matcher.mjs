function label(value) {
    return typeof value === 'string' ? value.trim().normalize('NFKC') : '';
}

function labelSet(value) {
    return new Set((Array.isArray(value) ? value : [value]).map(label).filter(Boolean));
}

function normalizeTags(tags = {}) {
    const required = [label(tags?.外表种族), label(tags?.外表性别), label(tags?.外表年龄)];
    if (!required.every(Boolean)) return null;

    return {
        group: JSON.stringify(required),
        temperament: label(tags.外表气质),
        hairstyle: labelSet(tags.发型),
        hairColor: label(tags.发色),
        clothing: labelSet(tags.衣服着装),
        features: labelSet(tags.其他外貌),
    };
}

function countMatches(requested, available) {
    let matches = 0;
    for (const tag of requested) {
        if (available.has(tag)) matches++;
    }
    return matches;
}

function score(query, candidate) {
    return [
        Number(Boolean(query.temperament) && query.temperament === candidate.temperament),
        countMatches(query.hairstyle, candidate.hairstyle),
        Number(Boolean(query.hairColor) && query.hairColor === candidate.hairColor),
        countMatches(query.clothing, candidate.clothing),
        countMatches(query.features, candidate.features),
    ];
}

function ranksHigher(candidate, best) {
    const firstDifference = candidate.findIndex((field, index) => field !== best[index]);
    return firstDifference >= 0 && candidate[firstDifference] > best[firstDifference];
}

export function createPortraitMatcher(entries) {
    const groups = new Map();
    for (const entry of entries) {
        const tags = normalizeTags(entry.tags);
        if (!tags || !entry.image) continue;
        const group = groups.get(tags.group) ?? [];
        group.push({ entry, tags });
        groups.set(tags.group, group);
    }

    return (requestedTags) => {
        const query = normalizeTags(requestedTags);
        const candidates = query && groups.get(query.group);
        if (!candidates?.length) return null;

        let best = candidates[0];
        let bestScore = score(query, best.tags);
        for (const candidate of candidates.slice(1)) {
            const candidateScore = score(query, candidate.tags);
            if (ranksHigher(candidateScore, bestScore)) {
                best = candidate;
                bestScore = candidateScore;
            }
        }
        return best.entry;
    };
}
