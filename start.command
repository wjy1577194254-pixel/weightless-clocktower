#!/bin/zsh
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
if ! command -v node >/dev/null; then
  echo '这台电脑需要 Node.js 20 或更新版本。'
  read -k 1 '?按任意键退出…'
  exit 1
fi
exec node './post/relay.cjs' --open
