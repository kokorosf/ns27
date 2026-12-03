#!/usr/bin/env bash
# Fresh demo wallet for the pitch: sets a new DEMO_USER_ID, so the app uses a new CREEM credit account
# (balance 0, empty usage history) and every verdict is locked again. Nothing is deleted: earlier wallets stay in
# CREEM, and passing `demo` as the id switches back to the original one.
#   ./deploy/reset-demo.sh                      # hosted app, new id pitch-<HHMM>
#   ./deploy/reset-demo.sh rehearsal-1          # hosted app, any id: lowercase letters, digits and dashes
#   ./deploy/reset-demo.sh --local [id]         # this laptop: edits .env.local, then restart the local server
set -euo pipefail
LOCAL=0
if [ "${1:-}" = "--local" ]; then LOCAL=1; shift; fi
ID="${1:-pitch-$(date +%H%M)}"
[[ "$ID" =~ ^[a-z0-9-]+$ ]] || { echo "id must be lowercase letters, digits and dashes" >&2; exit 1; }

if [ "$LOCAL" = 1 ]; then
  cd "$(dirname "$0")/.."
  grep -v '^DEMO_USER_ID=' .env.local > .env.local.tmp && echo "DEMO_USER_ID=$ID" >> .env.local.tmp
  mv .env.local.tmp .env.local && chmod 600 .env.local
  echo "demo user in .env.local: $ID. npm run dev picks it up by itself; restart npm start."
  exit 0
fi

HOST="${HOST:-root@95.216.229.241}"
URL="${APP_URL:-https://95-216-229-241.sslip.io}"
ssh "$HOST" "cd /root/ns27 && grep -v '^DEMO_USER_ID=' .env.local > .env.tmp && echo 'DEMO_USER_ID=$ID' >> .env.tmp && mv .env.tmp .env.local && chmod 600 .env.local && pm2 restart grant-verdict --update-env >/dev/null"
curl -s --retry 15 --retry-delay 2 --retry-all-errors -f -o /dev/null "$URL/"
echo "demo user: $ID, balance: $(curl -s "$URL/api/credits" | sed -E 's/.*"balance":([0-9-]+).*/\1/')"
