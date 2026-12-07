import { createHash } from 'node:crypto';
import { createReadStream, existsSync } from 'node:fs';
import { appendFile, mkdir, readFile, realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:https';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createMonsterMatcher, isMonsterTags } from './match/monster-matcher.mjs';
import { buildPf2eMonsterEntries } from './match/pf2e-monsters.mjs';
import { createSpecialMatcher, isSpecialTags } from './match/special-matcher.mjs';
import { pf2ePortraitUrl } from './superdog-portraits/image-url.mjs';
import { createPortraitMatcher } from './superdog-portraits/matcher.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const portraitDirectory = fileURLToPath(new URL('../collections/portraits/', import.meta.url));
const defaultMonsterIndex = fileURLToPath(new URL('../collections/monsters/怪物融合索引.jsonl', import.meta.url));
const defaultSpecialDirectory = fileURLToPath(new URL('../collections/special/', import.meta.url));
const defaultInspectorHtml = fileURLToPath(new URL('../collections/monsters/怪物索引透视.html', import.meta.url));
const defaultLogFile = fileURLToPath(new URL('../local/superdog-match.log', import.meta.url));
const mimeTypes = new Map([
    ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp'],
    ['.gif', 'image/gif'], ['.avif', 'image/avif'],
]);

function isInsideRoot(root, file) {
    const rel = relative(root, file);
    return Boolean(rel && rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
}

export async function loadCatalog(directory = portraitDirectory, { allowEmpty = false } = {}) {
    const imageRoot = resolve(directory, '头像库');
    const indexPath = resolve(directory, '头像索引.jsonl');
    const entries = [];
    const files = new Map();
    if (allowEmpty && (!existsSync(imageRoot) || !existsSync(indexPath))) return { entries, files };
    const root = await realpath(imageRoot);
    const lines = (await readFile(indexPath, 'utf8')).split(/\r?\n/);

    for (const line of lines.filter(line => line.trim())) {
        const entry = JSON.parse(line);
        const extension = extname(entry.image).toLowerCase();
        if (!mimeTypes.has(extension) || !/^[a-f0-9]{64}$/.test(entry.sha256)) continue;

        let file;
        try {
            file = await realpath(resolve(directory, entry.image));
        } catch (error) {
            if (error.code === 'ENOENT') continue;
            throw error;
        }
        if (!isInsideRoot(root, file)) continue;
        if (!(await stat(file)).isFile()) continue;

        const url = `/portraits/${entry.sha256}${extension}`;
        if (!files.has(url)) files.set(url, { path: file, contentType: mimeTypes.get(extension) });
        entries.push({ ...entry, url });
    }

    if (!allowEmpty && !entries.length) throw new Error('头像索引中没有可提供的本地图片');
    return { entries, files };
}

export async function loadPf2eCatalog(indexPath = resolve(repoRoot, 'collections/pf2e-token-pack/PF2E识图索引.jsonl')) {
    const humans = [];
    const monsters = [];
    const publishedIds = new Set();
    if (!indexPath || !existsSync(indexPath)) return { humans, monsters, publishedIds };

    const monsterRows = [];
    const monsterUrls = new Map();
    for (const line of (await readFile(indexPath, 'utf8')).split(/\r?\n/)) {
        if (!line.trim()) continue;
        const row = JSON.parse(line);
        const url = pf2ePortraitUrl(row.image);
        if (!row.id || !url || !/^[a-f0-9]{64}$/.test(row.sha256)) continue;

        const id = `pf2e:${row.id}`;
        publishedIds.add(id);
        if (row.usable !== '单体立绘' || !row.tags) continue;
        if (row.subject_type === '怪物') {
            monsterRows.push(row);
            monsterUrls.set(id, url);
        } else if (row.subject_type === '人形角色'
            && ['外表种族', '外表性别', '外表年龄'].every(key => typeof row.tags[key] === 'string' && row.tags[key].trim())) {
            humans.push({ id, image: row.image, tags: row.tags, url });
        }
    }

    for (const entry of buildPf2eMonsterEntries(monsterRows)) {
        monsters.push({ ...entry, url: monsterUrls.get(entry.id) });
    }
    return { humans, monsters, publishedIds };
}

export async function loadMonsterCatalog(indexPath = defaultMonsterIndex, rootDir = repoRoot) {
    if (!indexPath || !existsSync(indexPath)) {
        return { entries: [], files: new Map() };
    }

    const allowedRootCandidates = [
        resolve(rootDir, 'collections'),
        resolve(rootDir, 'token2/portraits'),
        resolve(rootDir, 'pf2e-token-pack/portraits'),
    ];
    const allowedRoots = [];
    for (const candidate of allowedRootCandidates) {
        if (!existsSync(candidate)) continue;
        allowedRoots.push(await realpath(candidate));
    }

    const lines = (await readFile(indexPath, 'utf8')).split(/\r?\n/);
    const entries = [];
    const files = new Map();

    for (const line of lines.filter(line => line.trim())) {
        const entry = JSON.parse(line);
        const extension = extname(entry.image || '').toLowerCase();
        if (!mimeTypes.has(extension) || !/^[a-f0-9]{64}$/.test(entry.sha256 || '')) continue;

        let file;
        try {
            file = await realpath(resolve(rootDir, entry.image));
        } catch (error) {
            if (error.code === 'ENOENT') continue;
            throw error;
        }
        if (!allowedRoots.some(root => isInsideRoot(root, file))) continue;
        if (!(await stat(file)).isFile()) continue;

        const url = `/monsters/${entry.sha256}${extension}`;
        if (!files.has(url)) files.set(url, { path: file, contentType: mimeTypes.get(extension) });
        entries.push({ ...entry, url });
    }

    return { entries, files };
}

export async function loadSpecialCatalog(directory = defaultSpecialDirectory) {
    const manifestPath = resolve(directory, '特殊角色索引.json');
    if (!existsSync(manifestPath)) {
        return { entries: [], files: new Map() };
    }

    const root = await realpath(directory);
    const rawList = JSON.parse(await readFile(manifestPath, 'utf8'));
    if (!Array.isArray(rawList)) return { entries: [], files: new Map() };

    const entries = [];
    const files = new Map();

    async function registerImage(relPath) {
        if (typeof relPath !== 'string' || !relPath.trim()) return null;
        const extension = extname(relPath).toLowerCase();
        if (!mimeTypes.has(extension)) return null;

        let file;
        try {
            file = await realpath(resolve(directory, relPath));
        } catch (error) {
            if (error.code === 'ENOENT') return null;
            throw error;
        }
        if (!isInsideRoot(root, file)) return null;
        if (!(await stat(file)).isFile()) return null;

        const hash = createHash('sha256').update(await readFile(file)).digest('hex');
        const url = `/special/${hash}${extension}`;
        if (!files.has(url)) files.set(url, { path: file, contentType: mimeTypes.get(extension) });
        return url;
    }

    for (const item of rawList) {
        if (!item || typeof item !== 'object') continue;
        const rawImages = Array.isArray(item.images) && item.images.length
            ? item.images
            : (item.image || item.file ? [{ file: item.image ?? item.file, hints: item.hints }] : []);

        const resolvedImages = [];
        for (const img of rawImages) {
            const relPath = typeof img === 'string' ? img : (img?.file ?? img?.image);
            const url = await registerImage(relPath);
            if (!url) continue;
            resolvedImages.push({
                file: relPath,
                url,
                hints: Array.isArray(img?.hints) ? img.hints : [],
            });
        }
        if (!resolvedImages.length) continue;

        entries.push({
            ...item,
            url: resolvedImages[0].url,
            images: resolvedImages,
        });
    }

    return { entries, files };
}

export function createBatchMatcher({ humanEntries = [], monsterEntries = [], specialEntries = [], logger = console }) {
    const matchSpecial = createSpecialMatcher(specialEntries);
    const matchHuman = createPortraitMatcher(humanEntries);
    const matchMonster = createMonsterMatcher(monsterEntries);

    return (requests = [], options = {}) => {
        const includeTrace = Boolean(options.includeTrace);
        const usedMonsterUrls = new Set();
        const results = [];

        for (const item of Array.isArray(requests) ? requests : []) {
            const name = typeof item?.name === 'string' ? item.name.trim() : '';
            const tags = item?.tags;
            if (!name || !tags || typeof tags !== 'object' || Array.isArray(tags)) continue;

            if (isSpecialTags(tags)) {
                const detail = matchSpecial.detailed(tags, name);
                const url = detail.match?.url ?? null;
                if (!includeTrace) {
                    logger?.log?.(`[SuperDog][special${url ? '命中' : '留空'}] ${name} -> ${detail.reason}`);
                }
                results.push({ name, kind: 'special', url, reason: detail.reason });
            } else if (isMonsterTags(tags)) {
                const detail = matchMonster.detailed(tags, { usedKeys: usedMonsterUrls });
                const url = detail.match?.url ?? null;
                if (url) usedMonsterUrls.add(url);
                if (!includeTrace) {
                    logger?.log?.(`[SuperDog][怪物${url ? '命中' : '留空'}] ${name} -> ${detail.reason}`);
                }
                const entry = { name, kind: 'monster', url, reason: detail.reason };
                if (includeTrace) entry.trace = detail.trace;
                results.push(entry);
            } else {
                const matched = matchHuman(tags);
                const url = matched?.url ?? null;
                const reason = url ? `命中人类立绘(${matched.image})` : '未找到满足种族/性别/年龄的人类立绘，留空';
                if (!includeTrace) {
                    logger?.log?.(`[SuperDog][人类${url ? '命中' : '留空'}] ${name} -> ${reason}`);
                }
                results.push({ name, kind: 'human', url, reason });
            }
        }

        return results;
    };
}

function allowLocalOrigin(request, response) {
    const origin = request.headers.origin;
    if (!origin) return;
    const parsed = URL.parse(origin);
    if (!parsed || !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)) return;

    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
    response.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (request.headers['access-control-request-private-network'] === 'true') {
        response.setHeader('Access-Control-Allow-Private-Network', 'true');
    }
}

async function readJsonBody(request, maxBytes = 256 * 1024) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        if (size > maxBytes) {
            const error = new Error('Request body too large');
            error.statusCode = 413;
            throw error;
        }
        chunks.push(chunk);
    }
    const raw = Buffer.concat(chunks).toString('utf8');
    return JSON.parse(raw || '{}');
}

export async function servePortraitImage(request, response, image) {
    try {
        const { size } = await stat(image.path);
        response.writeHead(200, {
            'Content-Type': image.contentType,
            'Content-Length': size,
            'Cache-Control': 'public, max-age=86400',
        });
        if (request.method === 'HEAD') return response.end();
        const stream = createReadStream(image.path);
        stream.on('error', () => response.destroy());
        response.on('close', () => stream.destroy());
        stream.pipe(response);
    } catch (error) {
        response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
    }
}

export async function createPortraitServer({
    directory,
    monsterIndexPath = defaultMonsterIndex,
    specialDirectory = defaultSpecialDirectory,
    rootDir = repoRoot,
    pf2eIndexPath = resolve(rootDir, 'collections/pf2e-token-pack/PF2E识图索引.jsonl'),
    tls,
    logger = console,
}) {
    const [pf2eCatalog, monsterCatalog, specialCatalog] = await Promise.all([
        loadPf2eCatalog(pf2eIndexPath),
        loadMonsterCatalog(monsterIndexPath, rootDir),
        loadSpecialCatalog(specialDirectory),
    ]);
    const humanCatalog = await loadCatalog(directory, { allowEmpty: pf2eCatalog.humans.length > 0 });
    const humanEntries = [...humanCatalog.entries, ...pf2eCatalog.humans];
    const cloudHashes = new Set(pf2eCatalog.monsters.map(entry => entry.sha256));
    const monsterEntries = [
        ...pf2eCatalog.monsters,
        ...monsterCatalog.entries.filter(entry => !pf2eCatalog.publishedIds.has(entry.id) && !cloudHashes.has(entry.sha256)),
    ];
    // 已写入聊天的本地旧 URL 仍由原来的路径提供。
    const files = new Map([...humanCatalog.files, ...monsterCatalog.files, ...specialCatalog.files]);
    const catalog = JSON.stringify(humanEntries.map(({ url, tags }) => ({ image: url, tags })));
    const monsterCatalogJson = JSON.stringify({ entries: monsterEntries });
    const matchBatch = createBatchMatcher({
        humanEntries,
        monsterEntries,
        specialEntries: specialCatalog.entries,
        logger,
    });

    const server = createServer(tls, async (request, response) => {
        allowLocalOrigin(request, response);
        if (request.method === 'OPTIONS') return response.writeHead(204).end();

        const [path, rawQuery = ''] = request.url.split('?', 2);
        const searchParams = new URLSearchParams(rawQuery);

        if (path === '/match') {
            if (request.method !== 'POST') return response.writeHead(405).end();
            try {
                const payload = await readJsonBody(request);
                const includeTrace = searchParams.get('trace') === '1' || payload?.trace === true;
                const results = matchBatch(payload?.requests, { includeTrace });
                response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
                return response.end(JSON.stringify({ results }));
            } catch (error) {
                const statusCode = error?.statusCode === 413 ? 413 : 400;
                response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
                return response.end(JSON.stringify({ error: 'Invalid match request' }));
            }
        }

        if (request.method !== 'GET' && request.method !== 'HEAD') return response.writeHead(405).end();

        if (path === '/catalog.json') {
            response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
            return response.end(request.method === 'HEAD' ? undefined : catalog);
        }

        if (path === '/api/monster-index') {
            response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
            return response.end(request.method === 'HEAD' ? undefined : monsterCatalogJson);
        }

        if (path === '/inspector' || path === '/inspector/') {
            try {
                const html = await readFile(defaultInspectorHtml, 'utf8');
                response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
                return response.end(request.method === 'HEAD' ? undefined : html);
            } catch {
                return response.writeHead(404).end();
            }
        }

        const image = files.get(path);
        if (!image) return response.writeHead(404).end();

        await servePortraitImage(request, response, image);
    });

    server.superdogStats = {
        humans: humanEntries.length,
        monsters: monsterEntries.length,
        specials: specialCatalog.entries.length,
        pf2eHumans: pf2eCatalog.humans.length,
        pf2eMonsters: pf2eCatalog.monsters.length,
    };
    return server;
}

function createFileLogger(logPath) {
    return {
        log(message) {
            console.log(message);
            if (!logPath) return;
            const line = `[${new Date().toISOString()}] ${message}\n`;
            mkdir(dirname(logPath), { recursive: true })
                .then(() => appendFile(logPath, line, 'utf8'))
                .catch(() => {});
        },
    };
}

export async function startPortraitService() {
    const directory = fileURLToPath(new URL('../local/.superdog-tls/', import.meta.url));
    const [key, cert] = await Promise.all(['key.pem', 'cert.pem'].map(name => readFile(resolve(directory, name))));
    const server = await createPortraitServer({ tls: { key, cert }, logger: createFileLogger(defaultLogFile) });
    await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(8787, '127.0.0.1', () => {
            server.off('error', reject);
            resolve();
        });
    });
    const { humans, monsters, specials, pf2eHumans, pf2eMonsters } = server.superdogStats;
    console.log(`SuperDog 自动配图服务已启动：https://127.0.0.1:8787 (人类 ${humans} 张，怪物 ${monsters} 张，特殊角色 ${specials} 名)`);
    if (pf2eHumans || pf2eMonsters) console.log(`PF2E 云端图库已加载：人形 ${pf2eHumans} 张，怪物 ${pf2eMonsters} 张`);
    if (existsSync(defaultInspectorHtml)) console.log('怪物索引透视页：https://127.0.0.1:8787/inspector');
    console.log(`匹配日志同步写入：${defaultLogFile}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    await startPortraitService();
}
