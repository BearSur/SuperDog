function own(record, name) {
    return record && Object.hasOwn(record, name) ? record[name] : undefined;
}

function isWebUrl(value) {
    if (typeof value !== 'string') return false;
    try {
        const { protocol } = new URL(value.trim());
        return protocol === 'http:' || protocol === 'https:';
    } catch {
        return false;
    }
}

function hasGalleryImage(gallery) {
    const entries = typeof gallery === 'string' ? gallery.split(/\r?\n/) : gallery;
    return Array.isArray(entries) && entries.some(entry => (
        isWebUrl(entry) || isWebUrl(entry?.url) || isWebUrl(entry?.thumbnail)
        || (Array.isArray(entry?.sources) && entry.sources.some(isWebUrl))
    ));
}

export function hasConfiguredImage(variables, name) {
    const profile = own(variables?.char_info?.profiles, name);
    const avatar = own(variables?.status?.externalAvatars?.partners, name);
    const statusGallery = own(variables?.status?.externalGalleries?.partners, name);
    return [profile, profile?.url, profile?.cover_url, profile?.gallery_pack_url, avatar, avatar?.url].some(isWebUrl)
        || hasGalleryImage(profile?.gallery) || hasGalleryImage(statusGallery?.images);
}

export function applyPortraits(variables, requests, matchImage) {
    const profiles = variables?.char_info?.profiles;
    const partners = variables?.status?.externalAvatars?.partners;
    const updatedProfiles = new Map();
    const updatedAvatars = new Map();

    for (const { name, tags } of requests) {
        if (updatedProfiles.has(name) || hasConfiguredImage(variables, name)) continue;
        const url = matchImage(tags, name);
        if (!url) continue;

        updatedProfiles.set(name, { schema_version: 2, ...own(profiles, name), url });
        updatedAvatars.set(name, { ...own(partners, name), url });
    }

    if (!updatedProfiles.size) return variables;
    return {
        ...variables,
        char_info: {
            ...variables?.char_info,
            profiles: { ...profiles, ...Object.fromEntries(updatedProfiles) },
        },
        status: {
            ...variables?.status,
            externalAvatars: {
                ...variables?.status?.externalAvatars,
                partners: { ...partners, ...Object.fromEntries(updatedAvatars) },
            },
        },
    };
}
