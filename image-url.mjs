const pf2eOrigin = 'https://portraits.superdogg.workers.dev';
const localImagePath = /^\/(?:portraits|monsters|special)\/[a-f0-9]{64}\.[a-z]+$/;

export function pf2ePortraitUrl(path) {
    if (typeof path !== 'string' || !path.startsWith('token2/portraits/') || !path.endsWith('.webp')) return null;
    const parts = path.split('/');
    if (parts.some(part => !part || part === '.' || part === '..' || /[\\\x00-\x1f\x7f]/.test(part))) return null;
    return `${pf2eOrigin}/${parts.map(encodeURIComponent).join('/')}`;
}

export function resolveMatchImageUrl(value, serviceOrigin) {
    if (typeof value !== 'string') return null;
    if (localImagePath.test(value)) return new URL(value, serviceOrigin).href;

    try {
        const url = new URL(value);
        if (url.origin !== pf2eOrigin || url.username || url.password || url.search || url.hash) return null;
        const parts = url.pathname.slice(1).split('/').map(decodeURIComponent);
        if (parts.some(part => part.includes('/'))) return null;
        return pf2ePortraitUrl(parts.join('/')) === value ? value : null;
    } catch {
        return null;
    }
}
