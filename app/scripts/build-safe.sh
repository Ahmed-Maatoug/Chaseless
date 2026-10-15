#!/usr/bin/env bash
# Isolated production build: unique temp copy + unique distDir, cleaned up afterwards. Never touches this folder's .next*.
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d -t chaseless-build-XXXXXX)"
DIST=".next-build-$(basename "$TMP")"
trap 'rm -rf "$TMP"' EXIT
tar -C "$SRC" --exclude='./.next*' --exclude=./data --exclude='./*.log' -cf - . | tar -C "$TMP" -xf -
cd "$TMP"
NODE_ENV=production NEXT_DIST_DIR="$DIST" node_modules/.bin/next build
echo "build:safe OK ($TMP/$DIST, removed on exit)"
