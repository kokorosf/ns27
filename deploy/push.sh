#!/usr/bin/env bash
# Ship the committed code (HEAD) to the Verda server and restart it. Run from the repo root on a laptop.
# Uses git archive, so only committed files go: .env.local and data/ stay where they are.
# Works whether the GitHub repo is public or private (the server needs no GitHub access).
set -euo pipefail
HOST="${1:-root@95.216.229.241}"
# The source folders are cleared first, so a file deleted in git is deleted on the server too (a stale route broke a build).
git archive --format=tar HEAD | ssh "$HOST" 'mkdir -p /root/ns27 && cd /root/ns27 && rm -rf app lib components public scripts tests && tar -x -C /root/ns27'
ssh "$HOST" 'cd /root/ns27 && npm ci --no-audit --no-fund >/dev/null && npm run build >/root/build.log 2>&1 && (pm2 restart grant-verdict --update-env || pm2 start npm --name grant-verdict -- start) && pm2 save >/dev/null && echo deployed'
