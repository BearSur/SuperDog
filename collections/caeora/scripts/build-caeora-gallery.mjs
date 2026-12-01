import { readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subtypeFor } from './caeora-subtypes.mjs';

const collection = fileURLToPath(new URL('../', import.meta.url));
const library = join(collection, 'Caeora 免费 Token 素材');
const compareNames = new Intl.Collator('en', { numeric: true }).compare;
const imageExtension = /\.(png|jpe?g|gif)$/i;
const stemOf = path => path.slice(0, path.length - extname(path).length);

async function listImages(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    const images = [];
    for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;
        const path = join(directory, entry.name);
        if (entry.isDirectory()) images.push(...await listImages(path));
        else if (entry.isFile() && imageExtension.test(entry.name)) images.push(path);
    }
    return images.sort((a, b) => compareNames(stemOf(a), stemOf(b)) || compareNames(a, b));
}

function variantFor(filename, folders) {
    if (extname(filename).toLowerCase() !== '.png' || /display/i.test(filename)) return 'display';
    if (folders.some(folder => /^circles?$/i.test(folder))) return 'circle';
    if (folders.some(folder => /shadow/i.test(folder) && !/^without/i.test(folder))) return 'shadow';
    return 'plain';
}

function subtypeGroups(folder, groups) {
    const membership = new Map();
    let imageIndex = 0;
    for (const [kind, directory, files] of groups) {
        const folders = directory.split('/').slice(2);
        for (const filename of files) {
            const subtype = kind === 'display' ? undefined : subtypeFor(folder, folders, stemOf(filename));
            if (subtype !== undefined) {
                const key = `${kind}/${subtype}`;
                if (!membership.has(key)) membership.set(key, []);
                membership.get(key).push(imageIndex);
            }
            imageIndex++;
        }
    }
    return [...membership.values()].filter(members => members.length > 1);
}

const source = await readFile(join(collection, '来源.txt'), 'utf8');
const packs = new Map();
for (const match of source.matchAll(/^(.+?) · ([^\n]+)\.zip · \d+ 张 PNG\r?\n  官网：(https:\/\/www\.caeora\.com\/product-page\/[^\s]+)$/gm)) {
    const [, name, folder, url] = match;
    packs.set(folder, { name, url, groups: new Map() });
}
if (!packs.size) throw new Error('来源.txt 中没有找到素材包。');

const roots = ['PNG', '其他图片'];
for (const root of roots) {
    const directory = join(library, root);
    for (const path of await listImages(directory)) {
        const [folder, ...parts] = relative(directory, path).split(sep);
        const filename = parts.pop();
        const pack = packs.get(folder);
        if (!pack || !filename) throw new Error(`来源.txt 中没有此图片的素材包：${path}`);
        const kind = variantFor(filename, parts);
        const imageDirectory = [root, folder, ...parts].join('/');
        const key = `${kind}/${imageDirectory}`;
        if (!pack.groups.has(key)) pack.groups.set(key, [kind, imageDirectory, []]);
        pack.groups.get(key)[2].push(filename);
    }
}

const catalog = [];
for (const [folder, { name, url, groups }] of packs) {
    if (!groups.size) throw new Error(`找不到素材包的图片：${name}`);
    const imageGroups = [...groups.values()];
    const subtypes = subtypeGroups(folder, imageGroups);
    catalog.push({ name, url, groups: imageGroups, ...(subtypes.length ? { subtypes } : {}) });
}

const output = join(collection, 'Caeora 素材索引.js');
const records = catalog.map(pack => `    ${JSON.stringify(pack)}`);
await writeFile(output, `// 由 scripts/build-caeora-gallery.mjs 生成。\nwindow.caeoraGallery = [\n${records.join(',\n')}\n];\n`);
const fileCount = catalog.reduce((count, pack) => count + pack.groups.reduce((sum, [, , files]) => sum + files.length, 0), 0);
console.log(`已索引 ${catalog.length} 个素材包、${fileCount} 个图片文件。`);
