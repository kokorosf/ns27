#!/usr/bin/env bash
# Fresh demo wallet on the hosted app, for the pitch: sets a new DEMO_USER_ID on the server, so the app uses a new
# CREEM credit account (balance 0, empty usage history) and every verdict is locked again. Nothing is deleted:
# earlier wallets stay in CREEM, and `./deploy/reset-demo.sh demo` switches back to the original one.
#   ./deploy/reset-demo.sh              # new id pitch-<HHMM>
#   ./deploy/reset-demo.sh rehearsal-1  # any id: lowercase letters, digits and dashes
set -euo pipefail
HOST="${HOST:-root@95.216.229.241}"
URL="${APP_URL:-https://95-216-229-241.sslip.io}"
ID="${1:-pitch-$(date +%H%M)}"
[[ "$ID" =~ ^[a-z0-9-]+$ ]] || { echo "id must be lowercase letters, digits and dashes" >&2; exit 1; }
ssh "$HOST" "cd /root/ns27 && grep -v '^DEMO_USER_ID=' .env.local > .env.tmp && echo 'DEMO_USER_ID=$ID' >> .env.tmp && mv .env.tmp .env.local && chmod 600 .env.local && pm2 restart grant-verdict --update-env >/dev/null"
curl -s --retry 15 --retry-delay 2 --retry-all-errors -f -o /dev/null "$URL/"
echo "demo user: $ID, balance: $(curl -s "$URL/api/credits" | sed -E 's/.*"balance":([0-9-]+).*/\1/')"
