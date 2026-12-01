#!/bin/zsh
set -eu

export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
cd -- "${0:A:h}"

url=http://127.0.0.1:8788/
if page=$(curl --noproxy 127.0.0.1 -fsS --max-time 1 "$url" 2>/dev/null) && [[ "$page" == *'<title>头像筛选器 · SuperDog</title>'* ]]; then
    exec open "$url"
fi

if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)'; then
    print -ru2 -- '请安装 Node.js 22 或更高版本，再打开头像筛选器。'
    exit 1
fi

print -r -- '正在启动头像筛选器。筛选时请保留这个终端窗口。'
exec node portrait-review/server.mjs --open
