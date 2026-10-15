#!/usr/bin/env bash
# Public-preview production server on :3000 (preview DB, PREVIEW_MODE, checkout off, fake outbox) + background sender.
# Build first into a separate dir, e.g.: NEXT_DIST_DIR=.next-build2 ALLOWED_ORIGINS='*.trycloudflare.com' npx next build
cd "$(dirname "$0")/.."
# GEMINI_API_KEY is inherited from the caller's environment; never write it here.
DIST=${DIST:-.next-build}
export FLAG_PRIORITIES=1 FLAG_COPILOT=1 FLAG_VOICE=1 LLM_PROVIDER=gemini LLM_MODEL=gemini-flash-latest PREVIEW_MODE=1 NEXT_PUBLIC_CHECKOUT_ENABLED=false DB_FILE=data/preview.db NODE_ENV=production NEXT_DIST_DIR=$DIST ALLOWED_ORIGINS='*.trycloudflare.com'
# Stop whatever listens on :3000 (next renames itself "next-server", so match the port, not the command line).
for pid in $(ss -ltnpH 'sport = :3000' | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do kill "$pid"; done
pkill -f "scripts/sender.mjs"
for i in $(seq 1 20); do ss -ltn | grep -q ':3000 ' || break; sleep 0.25; done
setsid nohup node_modules/.bin/next start -p 3000 > preview.log 2>&1 < /dev/null &
# Verify the new server (not a stale one) owns :3000
for i in $(seq 1 40); do sleep 0.25; P=$(ss -ltnpH 'sport = :3000' | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2); [ -n "$P" ] && tr '\\0' '\\n' < /proc/$P/environ 2>/dev/null | grep -qx "NEXT_DIST_DIR=$DIST" && { echo "preview up: pid $P dist $DIST"; break; }; done
setsid nohup node scripts/sender.mjs > sender.log 2>&1 < /dev/null &
