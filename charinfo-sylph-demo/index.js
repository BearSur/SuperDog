const SYLPH_PORTRAIT_URL = 'https://iili.io/np945v9.png';

function asRecord(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function readCharacterName(characterYaml, yaml) {
    try {
        const character = asRecord(yaml.parse(characterYaml, { maxAliasCount: 0 }));
        return character.姓名 ?? character.名字;
    } catch {
        // CharInfo repairs some malformed descriptions. A broken skill field
        // should not stop us from reading a valid top-level name.
        const lines = characterYaml.split(/\r?\n/).filter(line => !/^\s*(?:#|$)/.test(line));
        const indentation = lines.reduce((min, line) => Math.min(min, line.length - line.trimStart().length), Infinity);
        const fields = new Map();

        for (const line of lines) {
            if (line.length - line.trimStart().length !== indentation) continue;
            const field = /^(姓名|名字)[ \t]*[:：][ \t]*(.+)$/.exec(line.trimStart());
            if (!field) continue;

            try {
                fields.set(field[1], asRecord(yaml.parse(`姓名: ${field[2]}`, { maxAliasCount: 0 })).姓名);
            } catch {
                continue;
            }
        }
        return fields.get('姓名') ?? fields.get('名字');
    }
}

function readCharacterNames(text, yaml) {
    const lastThinkingEnd = Array.from(text.matchAll(/<\/think\s*>/gi)).at(-1);
    const reply = lastThinkingEnd ? text.slice(lastThinkingEnd.index + lastThinkingEnd[0].length) : text;
    if (/<think\b/i.test(reply)) return [];

    const storyStart = /<gametxt\b[^>]*>/i.exec(reply);
    const story = storyStart ? reply.slice(storyStart.index + storyStart[0].length) : reply;
    const body = story.split(/<\/gametxt\s*>/i, 1)[0];
    const names = new Set();

    for (const [, characterYaml] of body.matchAll(/<char_info\s*>([\s\S]*?)<\/char_info\s*>/gi)) {
        const name = readCharacterName(characterYaml, yaml);
        if (typeof name === 'string' && name.trim()) names.add(name.trim());
    }

    return names;
}

function setPortraits(messageId) {
    // Get the active chat at event time. The extension stays loaded when chats change.
    const { chat, chatMetadata, saveMetadataDebounced } = SillyTavern.getContext();
    const message = chat[messageId];
    const yaml = globalThis.YAML;
    if (!yaml || !message || message.is_user || message.is_system || typeof message.mes !== 'string') return;

    const variables = asRecord(chatMetadata.variables);
    const charInfo = asRecord(variables.char_info);
    const profiles = asRecord(charInfo.profiles);
    const changes = [];

    for (const name of readCharacterNames(message.mes, yaml)) {
        const stored = Object.hasOwn(profiles, name) ? profiles[name] : undefined;
        const profile = asRecord(stored);
        if (profile.url === SYLPH_PORTRAIT_URL) continue;

        const updated = { schema_version: 2, ...profile, url: SYLPH_PORTRAIT_URL };
        const previousUrl = typeof stored === 'string' ? stored : profile.url;
        if (typeof previousUrl === 'string' && previousUrl && previousUrl !== SYLPH_PORTRAIT_URL) {
            const gallery = Array.isArray(profile.gallery) ? profile.gallery : [];
            updated.gallery = [{ title: '原主立绘', sources: [previousUrl] }, ...gallery];
        }
        changes.push([name, updated]);
    }

    if (!changes.length) return;
    chatMetadata.variables = {
        ...variables,
        char_info: { ...charInfo, profiles: { ...profiles, ...Object.fromEntries(changes) } },
    };
    saveMetadataDebounced();
}

const { eventSource, eventTypes } = SillyTavern.getContext();
// Run before CharInfo creates the inline card so its first render sees the link.
eventSource.makeFirst(eventTypes.MESSAGE_RECEIVED, setPortraits);
