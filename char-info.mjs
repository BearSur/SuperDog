function readCardFields(block, yaml) {
    const lines = block.split(/\r?\n/);
    const topLevel = lines.reduce((min, line) => {
        return /^\s*(?:#|$)/.test(line) ? min : Math.min(min, line.length - line.trimStart().length);
    }, Infinity);
    const fields = new Map();

    for (let index = 0; index < lines.length; index++) {
        const line = lines[index];
        if (line.length - line.trimStart().length !== topLevel) continue;
        const field = /^(姓名|名字|配图标签)[ \t]*[:：][ \t]*(.*)$/.exec(line.trimStart());
        if (!field) continue;

        let end = index + 1;
        while (end < lines.length && (/^\s*(?:#|$)/.test(lines[end]) || lines[end].length - lines[end].trimStart().length > topLevel)) end++;
        const fieldYaml = [`${field[1]}: ${field[2]}`, ...lines.slice(index + 1, end).map(value => value.slice(topLevel))].join('\n');
        try {
            fields.set(field[1], yaml.parse(fieldYaml, { maxAliasCount: 0 })?.[field[1]]);
        } catch {
            continue;
        }
        index = end - 1;
    }

    const name = fields.get('姓名') ?? fields.get('名字');
    const tags = fields.get('配图标签');
    return typeof name === 'string' && name.trim() && isRecord(tags) ? { name: name.trim(), tags } : null;
}

function isRecord(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
}

export function readPortraitRequests(text, yaml) {
    const lastThinkingEnd = Array.from(text.matchAll(/<\/think\s*>/gi)).at(-1);
    const reply = lastThinkingEnd ? text.slice(lastThinkingEnd.index + lastThinkingEnd[0].length) : text;
    if (/<think\b/i.test(reply)) return [];

    const storyStart = /<gametxt\b[^>]*>/i.exec(reply);
    const story = storyStart ? reply.slice(storyStart.index + storyStart[0].length) : reply;
    const body = story.split(/<\/gametxt\s*>/i, 1)[0];
    const requests = [];

    for (const [, block] of body.matchAll(/<char_info\s*>([\s\S]*?)<\/char_info\s*>/gi)) {
        const card = readCardFields(block, yaml);
        if (card) requests.push(card);
    }
    return requests;
}
