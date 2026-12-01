import { createReadStream } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:https';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const portraitDirectory = fileURLToPath(new URL('../collections/portraits/', import.meta.url));
const mimeTypes = new Map([
    ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.webp', 'image/webp'],
    ['.gif', 'image/gif'], ['.avif', 'image/avif'],
]);

export async function loadCatalog(directory = portraitDirectory) {
    const root = await realpath(resolve(directory, '头像库'));
    const lines = (await readFile(resolve(directory, '头像索引.jsonl'), 'utf8')).split(/\r?\n/);
    const entries = [];
    const files = new Map();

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
        const pathInLibrary = relative(root, file);
        if (!pathInLibrary || pathInLibrary === '..' || pathInLibrary.startsWith(`..${sep}`) || isAbsolute(pathInLibrary)) continue;
        if (!(await stat(file)).isFile()) continue;

        const url = `/portraits/${entry.sha256}${extension}`;
        if (!files.has(url)) files.set(url, { path: file, contentType: mimeTypes.get(extension) });
        entries.push({ ...entry, url });
    }

    if (!entries.length) throw new Error('头像索引中没有可提供的本地图片');
    return { entries, files };
}

function allowLocalOrigin(request, response) {
    const origin = request.headers.origin;
    if (!origin) return;
    const parsed = URL.parse(origin);
    if (!parsed || !['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)) return;

    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
    response.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    if (request.headers['access-control-request-private-network'] === 'true') {
        response.setHeader('Access-Control-Allow-Private-Network', 'true');
    }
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

export async function createPortraitServer({ directory, tls }) {
    const { entries, files } = await loadCatalog(directory);
    const catalog = JSON.stringify(entries.map(({ url, tags }) => ({ image: url, tags })));

    return createServer(tls, async (request, response) => {
        allowLocalOrigin(request, response);
        if (request.method === 'OPTIONS') return response.writeHead(204).end();
        if (request.method !== 'GET' && request.method !== 'HEAD') return response.writeHead(405).end();

        const path = request.url.split('?', 1)[0];
        if (path === '/catalog.json') {
            response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
            return response.end(request.method === 'HEAD' ? undefined : catalog);
        }

        const image = files.get(path);
        if (!image) return response.writeHead(404).end();

        await servePortraitImage(request, response, image);
    });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    const directory = fileURLToPath(new URL('../local/.superdog-tls/', import.meta.url));
    const [key, cert] = await Promise.all(['key.pem', 'cert.pem'].map(name => readFile(resolve(directory, name))));
    const server = await createPortraitServer({ tls: { key, cert } });
    server.listen(8787, '127.0.0.1', () => console.log('SuperDog 头像库 https://127.0.0.1:8787/catalog.json'));
}
