#!/usr/bin/env bash
# One-shot setup for a fresh Verda CPU instance (Ubuntu). Run as a sudo-capable user:
#   curl -fsSL https://raw.githubusercontent.com/kokorosf/ns27/main/deploy/setup.sh | bash
# Then copy .env.local to ~/ns27/.env.local (scp, never git) and run deploy/start.sh.
set -euo pipefail

sudo apt-get update -y
sudo apt-get install -y git curl build-essential python3 ufw debian-keyring debian-archive-keyring apt-transport-https

# Node 22 (NodeSource) + pm2
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2

# Caddy (automatic HTTPS) from its official apt repo
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt-get update -y && sudo apt-get install -y caddy

# Firewall: SSH + HTTP(S) only (Verda's docs recommend ufw)
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw --force enable

# App
[ -d ~/ns27 ] || git clone https://github.com/kokorosf/ns27.git ~/ns27
cd ~/ns27 && npm ci

# HTTPS hostname from the public IP: 1.2.3.4 → 1-2-3-4.sslip.io
IP=$(curl -fsS https://api.ipify.org)
HOST="${IP//./-}.sslip.io"
sudo tee /etc/caddy/Caddyfile >/dev/null <<CADDY
$HOST {
  reverse_proxy localhost:3000
}
CADDY
sudo systemctl reload caddy || sudo systemctl restart caddy
echo
echo "Done. Public URL: https://$HOST"
echo "Next: scp .env.local here (APP_URL=https://$HOST, LLM_BACKEND=api, ANTHROPIC_API_KEY set), then run: bash ~/ns27/deploy/start.sh"
