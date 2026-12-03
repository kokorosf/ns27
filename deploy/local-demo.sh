#!/usr/bin/env bash
# Run the pitch demo on this laptop: a production build (faster, no Next.js dev badge) on PORT (default 3123),
# with the local Claude Code CLI for live calls and CREEM webhooks forwarded by `creem listen`.
#   ./deploy/local-demo.sh           # check .env.local, build, start on 3123 (stops a dev server on that port)
#   ./deploy/local-demo.sh --fresh   # first a fresh demo wallet: balance 0, every verdict locked
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-3123}"
env_val() { grep "^$1=" .env.local | tail -1 | cut -d= -f2- || true; }

if [ "${1:-}" = "--fresh" ]; then ./deploy/reset-demo.sh --local; fi
[ "$(env_val APP_URL)" = "http://localhost:$PORT" ] || echo "! APP_URL in .env.local should be http://localhost:$PORT (CREEM sends the buyer back there)"
[ "$(env_val LLM_BACKEND)" = "cli" ] || echo "! LLM_BACKEND is not cli: live calls would use the Anthropic API"
echo "data: DATA_MODE=$(env_val DATA_MODE) DEMO_OFFLINE=$(env_val DEMO_OFFLINE), demo user: $(env_val DEMO_USER_ID)"

npm run build

if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "stopping the server on port $PORT"
  kill $(lsof -nP -t -iTCP:"$PORT" -sTCP:LISTEN) || true
  for _ in 1 2 3 4 5; do lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1 || break; sleep 1; done
fi
pgrep -f "creem listen --forward-to http://localhost:$PORT/api/webhooks/creem" >/dev/null ||
  echo "! no 'creem listen' for port $PORT. Purchases still credit through the return page. For webhooks: creem listen --forward-to http://localhost:$PORT/api/webhooks/creem (and put its secret in CREEM_WEBHOOK_SECRET)"
exec npx next start -p "$PORT"
