#!/usr/bin/env bash
# Run the pitch demo on this laptop: a production build (faster, no Next.js dev badge) on PORT (default 3123),
# with the local Claude Code CLI for live calls and CREEM webhooks forwarded by `creem listen`.
#   ./deploy/local-demo.sh             # check .env.local, build, start on 3123 (stops a dev server on that port)
#   ./deploy/local-demo.sh --fresh     # first a fresh demo wallet: balance 0, every verdict locked
#   ./deploy/local-demo.sh --offline   # no network at the venue: cached data (DEMO_OFFLINE=1) and the offline demo
#                                      # ledger (CREEM_OFFLINE=1, OFFLINE_START_CREDITS demo credits, default 10); buying
#                                      # is paused. Reuses the last build (a build fetches fonts from the network).
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-3123}"
FRESH=0
OFFLINE=0
for a in "$@"; do
  case "$a" in
    --fresh) FRESH=1 ;;
    --offline) OFFLINE=1 ;;
    *) echo "unknown option: $a (use --fresh and/or --offline)"; exit 2 ;;
  esac
done
env_val() { grep "^$1=" .env.local | tail -1 | cut -d= -f2- || true; }

if [ "$FRESH" = 1 ]; then ./deploy/reset-demo.sh --local; fi
[ "$(env_val APP_URL)" = "http://localhost:$PORT" ] || echo "! APP_URL in .env.local should be http://localhost:$PORT (CREEM sends the buyer back there)"
[ "$(env_val LLM_BACKEND)" = "cli" ] || echo "! LLM_BACKEND is not cli: live calls would use the Anthropic API"

if [ "$OFFLINE" = 1 ]; then
  export DEMO_OFFLINE=1 CREEM_OFFLINE=1 # real environment variables win over .env.local
  echo "OFFLINE demo: cached data, offline demo ledger with ${OFFLINE_START_CREDITS:-10} credits per wallet, buying paused. demo user: $(env_val DEMO_USER_ID)"
  if [ -f .next/BUILD_ID ]; then echo "using the existing production build"; else npm run build; fi
else
  echo "data: DATA_MODE=$(env_val DATA_MODE) DEMO_OFFLINE=$(env_val DEMO_OFFLINE), demo user: $(env_val DEMO_USER_ID)"
  npm run build
fi

if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "stopping the server on port $PORT"
  kill $(lsof -nP -t -iTCP:"$PORT" -sTCP:LISTEN) || true
  for _ in 1 2 3 4 5; do lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1 || break; sleep 1; done
fi
if [ "$OFFLINE" = 0 ]; then
  pgrep -f "creem listen --forward-to http://localhost:$PORT/api/webhooks/creem" >/dev/null ||
    echo "! no 'creem listen' for port $PORT. Purchases still credit through the return page. For webhooks: creem listen --forward-to http://localhost:$PORT/api/webhooks/creem (and put its secret in CREEM_WEBHOOK_SECRET)"
fi
exec npx next start -p "$PORT"
