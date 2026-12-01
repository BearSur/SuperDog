#!/bin/zsh
set -eu

export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
cd -- "${0:A:h}"

extensions_dir=${SUPERDOG_TAVERN_EXTENSIONS_DIR:-"$HOME/Tavern/SillyTavern/docker/data/default-user/extensions"}
destination="$extensions_dir/superdog-portraits"
portraits_dir=collections/portraits
extension_dir=sillytavern/superdog-portraits
tls_dir=local/.superdog-tls

fail() {
    print -ru2 -- "$1"
    exit 1
}

[[ -d "$extensions_dir" ]] || fail "找不到酒馆扩展目录 $extensions_dir"
[[ -d "$portraits_dir/头像库" && -s "$portraits_dir/头像索引.jsonl" && -f "$extension_dir/manifest.json" && -f sillytavern/server.mjs ]] || fail '请把安装脚本放在完整的 SuperDog 项目根目录。'
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 && typeof URL.parse === "function" ? 0 : 1)'; then
    fail '请安装 Node.js 22 LTS 或更高版本，再双击这个脚本。'
fi

if [[ ! -s "$tls_dir/key.pem" || ! -s "$tls_dir/cert.pem" ]]; then
    if ! command -v mkcert >/dev/null; then
        command -v brew >/dev/null || fail '请先安装 Homebrew 或 mkcert，再双击这个脚本。'
        print -r -- '正在安装本地证书工具 mkcert…'
        brew install mkcert
    fi

    print -r -- '正在准备本地 HTTPS 证书。首次运行时，macOS 可能要求输入管理员密码。'
    mkcert -install
    mkdir -p "$tls_dir"
    mkcert -key-file "$tls_dir/key.pem" -cert-file "$tls_dir/cert.pem" 127.0.0.1
fi

mkdir -p -- "$destination"
cp -R -- "$extension_dir/." "$destination/"
print -r -- "扩展已同步到 $destination"
print -r -- '刷新酒馆页面，确认「SuperDog 自动配图」已启用。'
if [[ -d "$extensions_dir/charinfo-sylph-demo" ]]; then
    print -r -- '请在酒馆扩展列表停用旧的「CharInfo 希尔芙立绘示例」。'
fi

if curl --noproxy 127.0.0.1 -fsS --max-time 1 https://127.0.0.1:8787/catalog.json >/dev/null 2>&1; then
    print -r -- '头像服务已在运行。'
    exit 0
fi
print -r -- '正在启动头像服务。使用自动配图时请保留此终端窗口。'
exec node sillytavern/server.mjs
