#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(pwd)"

if [ -d "$ROOT_DIR/server" ]; then
  cd "$ROOT_DIR/server"
  npm install
fi

if [ -d "$ROOT_DIR/client" ]; then
  cd "$ROOT_DIR/client"
  npm install
fi
