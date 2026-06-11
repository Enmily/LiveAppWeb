#!/bin/sh
command_exists () {
  command -v "$1" >/dev/null 2>&1
}

# Workaround for Windows 10, Git Bash and Pnpm
if command_exists winpty && test -t 1; then
  exec < /dev/tty
fi

if [ -f ".nvmrc" ]; then
  NODE_VERSION="$(tr -d '[:space:]' < .nvmrc)"
  NODE_BIN="$HOME/.nvm/versions/node/$NODE_VERSION/bin"
  [ -d "$NODE_BIN" ] && PATH="$NODE_BIN:$PATH"
fi

PATH="$HOME/Library/pnpm/bin:/usr/local/bin:/opt/homebrew/bin:$PATH"
