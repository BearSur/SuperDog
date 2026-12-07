import { spawnSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { cp, mkdir } from 'node:fs/promises';
import { get } from 'node:https';
import { homedir } from 'node:os';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startPortraitService } from './sillytavern/server.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const extension = resolve(root, 'sillytavern/superdog-portraits');
const certificate = resolve(root, 'local/.superdog-tls');
const worldBook = 'SuperDog-配图标签世界书-含怪物.json';

function isDirectory(path) {
    return statSync(path, { throwIfNoEntry: false })?.isDirectory() ?? false;
}

function chooseExtensionsDirectory() {
    const explicit = process.argv[2] || process.env.SUPERDOG_TAVERN_EXTENSIONS_DIR;
    if (explicit) {
        const location = resolve(explicit);
        if (isDirectory(location) || (basename(location) === 'extensions' && isDirectory(dirname(location)))) return location;
        throw new Error(`找不到酒馆扩展目录 ${location}`);
    }

    const candidates = ['Tavern/SillyTavern', 'SillyTavern'].flatMap(path =>
        ['docker/data', 'data'].map(data => resolve(homedir(), path, data, 'default-user/extensions')));
    const installed = candidates.filter(isDirectory);
    if (installed.length === 1) return installed[0];
    throw new Error('请指定酒馆用户的扩展目录，例如 node 安装SuperDog.mjs "SillyTavern/data/default-user/extensions"');
}

function run(command, args) {
    const result = spawnSync(command, args, { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`${command} 执行失败`);
}

async function prepareCertificate() {
    const key = resolve(certificate, 'key.pem');
    const cert = resolve(certificate, 'cert.pem');
    if ([key, cert].every(path => (statSync(path, { throwIfNoEntry: false })?.size ?? 0) > 0)) return;

    console.log('正在准备本机 HTTPS 证书。系统可能要求授权安装证书。');
    try {
        run('mkcert', ['-install']);
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        if (process.platform !== 'darwin' || spawnSync('brew', ['--version'], { stdio: 'ignore' }).status !== 0) {
            throw new Error('请安装 mkcert，并确保终端能运行 mkcert -version，再执行安装。');
        }
        run('brew', ['install', 'mkcert']);
        run('mkcert', ['-install']);
    }
    await mkdir(certificate, { recursive: true });
    run('mkcert', ['-key-file', key, '-cert-file', cert, '127.0.0.1']);
}

function serviceIsRunning() {
    return new Promise(resolve => {
        const request = get('https://127.0.0.1:8787/catalog.json', { rejectUnauthorized: false }, response => {
            response.resume();
            resolve(response.statusCode === 200 && response.headers['content-type']?.startsWith('application/json'));
        });
        request.on('error', () => resolve(false));
        request.setTimeout(1000, () => request.destroy());
    });
}

async function install() {
    if (Number(process.versions.node.split('.')[0]) < 22 || typeof URL.parse !== 'function') {
        throw new Error('请安装 Node.js 22 或更高版本。');
    }
    const hasLocalCatalog = isDirectory(resolve(root, 'collections/portraits/头像库'))
        && existsSync(resolve(root, 'collections/portraits/头像索引.jsonl'));
    const hasPf2e = existsSync(resolve(root, 'collections/pf2e-token-pack/PF2E识图索引.jsonl'));
    if ((!hasLocalCatalog && !hasPf2e) || !existsSync(resolve(extension, 'manifest.json'))) {
        throw new Error('请完整解压 SuperDog 发布目录。');
    }
    const extensionsDirectory = chooseExtensionsDirectory();
    if (!(await serviceIsRunning())) await prepareCertificate();

    const destination = resolve(extensionsDirectory, 'superdog-portraits');
    await mkdir(destination, { recursive: true });
    await cp(extension, destination, { recursive: true });
    console.log(`扩展已安装到 ${destination}`);
    const bundledBook = resolve(root, worldBook);
    const bookToImport = existsSync(bundledBook) ? bundledBook : resolve(root, 'examples', worldBook);
    console.log(`在酒馆导入世界书 ${bookToImport}，并在要使用的聊天中启用。`);
    console.log('刷新酒馆，启用 SuperDog 自动配图、酒馆助手和角色管理库。');
    if (isDirectory(resolve(extensionsDirectory, 'charinfo-sylph-demo'))) {
        console.log('请在扩展列表停用旧的「CharInfo 希尔芙立绘示例」。');
    }
    if (await serviceIsRunning()) {
        console.log('本机配图服务已在运行。');
        return;
    }
    console.log('请保留此终端窗口，关闭窗口会停止配图服务。');
    await startPortraitService();
}

try {
    await install();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
