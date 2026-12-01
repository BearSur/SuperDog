import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadCatalog, servePortraitImage } from '../sillytavern/server.mjs';
import { multipleTagOptions, singleTagOptions } from './tag-options.mjs';

const localDirectory = fileURLToPath(new URL('../local/', import.meta.url));
const host = '127.0.0.1';
const port = 8788;
const ratings = ['high', 'medium', 'low'];
const assets = [
    ['/', 'index.html', 'text/html'],
    ['/style.css', 'style.css', 'text/css'],
    ['/app.js', 'app.js', 'text/javascript'],
    ['/tag-options.mjs', 'tag-options.mjs', 'text/javascript'],
];

function sendJson(response, status, payload) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(payload));
}

async function loadResults(path) {
    try {
        const saved = JSON.parse(await readFile(path, 'utf8'));
        if (!Array.isArray(saved) || saved.some(entry =>
            !/^[a-f0-9]{64}$/.test(entry?.sha256) || typeof entry.image !== 'string' ||
            !entry.tags || typeof entry.tags !== 'object' || Array.isArray(entry.tags) ||
            (entry.rating !== null && !ratings.includes(entry.rating) &&
                !(entry.rating === undefined && typeof entry.accepted === 'boolean')))) {
            throw new Error('需要包含 sha256、image、rating 和 tags 的记录数组');
        }
        return new Map(saved.map(({ sha256, image, rating, tags }) => [sha256, { sha256, image, rating: rating ?? null, tags }]));
    } catch (error) {
        if (error.code === 'ENOENT') return new Map();
        throw new Error(`无法读取筛选结果 ${path}：${error.message}`, { cause: error });
    }
}

async function readSubmission(request) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        size += chunk.length;
        if (size > 32 * 1024) {
            request.resume();
            return null;
        }
        chunks.push(chunk);
    }
    try {
        return JSON.parse(Buffer.concat(chunks));
    } catch {
        return null;
    }
}

function validTags(tags) {
    if (!tags || typeof tags !== 'object' || Array.isArray(tags)) return false;
    return Object.entries(singleTagOptions).every(([field, options]) => tags[field] === null || options.includes(tags[field])) &&
        Object.entries(multipleTagOptions).every(([field, options]) => Array.isArray(tags[field]) &&
            tags[field].every(tag => options.includes(tag)) && new Set(tags[field]).size === tags[field].length) &&
        Array.isArray(tags.其他外貌) && tags.其他外貌.every(tag => typeof tag === 'string') &&
        Object.keys(tags).length === Object.keys(singleTagOptions).length + Object.keys(multipleTagOptions).length + 1;
}

export async function createReviewServer({
    directory,
    resultPath = resolve(directory ?? localDirectory, '头像筛选结果.json'),
} = {}) {
    const [{ entries, files }, results, staticFiles] = await Promise.all([
        loadCatalog(directory),
        loadResults(resultPath),
        Promise.all(assets.map(async ([url, file, type]) =>
            [url, { body: await readFile(new URL(file, import.meta.url)), type }])),
    ]);
    const staticRoutes = new Map(staticFiles);
    const portraits = new Map();
    for (const entry of entries) {
        if (!portraits.has(entry.sha256)) portraits.set(entry.sha256, entry);
    }

    let pendingWrite = Promise.resolve();
    function saveResult(entry) {
        const write = pendingWrite.then(async () => {
            const updated = new Map(results);
            updated.set(entry.sha256, entry);
            const temporaryPath = `${resultPath}.${randomUUID()}.tmp`;
            try {
                await mkdir(dirname(resultPath), { recursive: true });
                await writeFile(temporaryPath, `${JSON.stringify([...updated.values()], null, 2)}\n`, { flag: 'wx', mode: 0o600 });
                await rename(temporaryPath, resultPath);
            } catch (error) {
                await rm(temporaryPath, { force: true }).catch(() => {});
                throw error;
            }
            results.set(entry.sha256, entry);
        });
        pendingWrite = write.catch(() => {});
        return write;
    }

    return createServer(async (request, response) => {
        const authority = `${host}:${request.socket.localPort}`;
        if (request.headers.host !== authority) return response.writeHead(403).end();
        const path = request.url.split('?', 1)[0];

        if (request.method === 'GET' && path === '/api/portraits') {
            return sendJson(response, 200, [...portraits.values()].map(entry => {
                const result = results.get(entry.sha256);
                return { ...entry, tags: result?.tags ?? entry.tags, rating: result?.rating ?? null };
            }));
        }

        if (request.method === 'PUT' && path === '/api/review') {
            if (request.headers.origin !== `http://${authority}`) return response.writeHead(403).end();
            if (request.headers['content-type']?.split(';', 1)[0] !== 'application/json') {
                return sendJson(response, 415, { error: '需要 JSON 筛选记录' });
            }
            try {
                const submission = await readSubmission(request);
                const original = portraits.get(submission?.sha256);
                if (!original || !ratings.includes(submission.rating) || !validTags(submission.tags)) {
                    return sendJson(response, 400, { error: '图片、评级或标签格式无效' });
                }
                const record = { sha256: original.sha256, image: original.image, rating: submission.rating, tags: submission.tags };
                await saveResult(record);
                return sendJson(response, 200, record);
            } catch (error) {
                console.error('保存头像筛选结果失败', error);
                return sendJson(response, 500, { error: '无法写入头像筛选结果，请查看服务终端后重试' });
            }
        }

        if (request.method !== 'GET' && request.method !== 'HEAD') return response.writeHead(405).end();

        const asset = staticRoutes.get(path);
        if (asset) {
            response.writeHead(200, { 'Content-Type': `${asset.type}; charset=utf-8`, 'Cache-Control': 'no-cache' });
            return response.end(request.method === 'HEAD' ? undefined : asset.body);
        }
        const image = files.get(path);
        if (image) return servePortraitImage(request, response, image);
        response.writeHead(404).end();
    });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const server = await createReviewServer();
    const url = `http://${host}:${port}/`;
    server.listen(port, host, () => {
        console.log(`颜值筛选器 ${url}`);
        if (process.argv.includes('--open')) {
            execFile('open', [url], error => {
                if (error) console.error(`未能自动打开浏览器，请手动访问 ${url}`);
            });
        }
    });
}
