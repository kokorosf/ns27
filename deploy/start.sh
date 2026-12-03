#!/usr/bin/env bash
# Build and (re)start the app under pm2. Run after every `git pull` on the server.
set -euo pipefail
cd ~/ns27
[ -d .git ] && git pull --ff-only || true  # while the repo is private the code arrives via deploy/push.sh
npm ci
npm run build
pm2 delete grant-verdict >/dev/null 2>&1 || true
pm2 start npm --name grant-verdict -- start
pm2 save
echo "Running. Logs: pm2 logs grant-verdict"
