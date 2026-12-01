#!/bin/zsh
set -eu

export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
cd -- "${0:A:h}"

port=8788
url="http://127.0.0.1:$port/"
if page=$(curl --noproxy 127.0.0.1 -fsS --max-time 1 "$url" 2>/dev/null) && [[ "$page" == *'<title>颜值筛选器 · SuperDog</title>'* ]]; then
    print -r -- "颜值筛选器已在运行（端口 $port）。访问地址 $url"
    exec open "$url"
fi
if [[ "$page" == *'<title>头像筛选器 · SuperDog</title>'* ]]; then
    print -ru2 -- '旧版头像筛选器仍在运行，请先停止旧服务，再启动颜值筛选器。'
    exit 1
fi

if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)'; then
    print -ru2 -- '请安装 Node.js 22 或更高版本，再打开颜值筛选器。'
    exit 1
fi

print -r -- "正在启动颜值筛选器（端口 $port）。访问地址 $url"
print -r -- '筛选时请保留这个终端窗口。'
exec node portrait-review/server.mjs --open
