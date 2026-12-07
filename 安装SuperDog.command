#!/bin/zsh
set -eu

export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
cd -- "${0:A:h}"

if ! command -v node >/dev/null; then
    print -ru2 -- '请先安装 Node.js 22 或更高版本。'
    exit 1
fi

exec node '安装SuperDog.mjs' "$@"
