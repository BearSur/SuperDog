import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const library = join(project, 'Caeora 免费 Token 素材');
const compareNames = new Intl.Collator('en', { numeric: true }).compare;
const imageExtension = /\.(png|jpe?g|gif)$/i;

async function listImages(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    const images = [];
    for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;
        const path = join(directory, entry.name);
        if (entry.isDirectory()) images.push(...await listImages(path));
        else if (entry.isFile() && imageExtension.test(entry.name)) images.push(path);
    }
    return images.sort(compareNames);
}

function variantFor(filename, folders) {
    if (extname(filename).toLowerCase() !== '.png' || /display/i.test(filename)) return 'display';
    if (folders.some(folder => /^circles?$/i.test(folder))) return 'circle';
    if (folders.some(folder => /shadow/i.test(folder) && !/^without/i.test(folder))) return 'shadow';
    return 'plain';
}

const source = await readFile(join(library, '来源.txt'), 'utf8');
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
for (const { name, url, groups } of packs.values()) {
    if (!groups.size) throw new Error(`找不到素材包的图片：${name}`);
    catalog.push({ name, url, groups: [...groups.values()] });
}

const output = join(project, 'Caeora 素材索引.js');
const records = catalog.map(pack => `    ${JSON.stringify(pack)}`);
await writeFile(output, `// 由 scripts/build-caeora-gallery.mjs 生成。\nwindow.caeoraGallery = [\n${records.join(',\n')}\n];\n`);
const fileCount = catalog.reduce((count, pack) => count + pack.groups.reduce((sum, [, , files]) => sum + files.length, 0), 0);
console.log(`已索引 ${catalog.length} 个素材包、${fileCount} 个图片文件。`);
