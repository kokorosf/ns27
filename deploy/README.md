# Hosting on Verda (Track B, B5): also our Verda challenge write-up

## Why Verda, and which product

- **Verda CPU instance (on-demand)** runs the whole app: the Next.js server, SQLite, the CREEM webhook and the paywalled verdict API. We need a **public HTTPS URL**, because CREEM delivers its `checkout.completed` webhook to one, and a laptop behind hackathon wifi can't receive it. An EU-hosted instance also suits a product that reads EU and Nordic funders' pages for European consultants.
- We chose **on-demand, not spot**: spot instances "can be evicted by Verda at any point without warning" (Verda docs), and a webhook endpoint that disappears mid-demo loses payments.
- *(Optional, if time allows)* **Verda Inference** speaks the Anthropic Messages API (`https://inference.verda.com`), so the verdict extraction could run on an open-weight model by changing three env vars.

## From idea to prototype

1. Morning: three idea files, then one merged plan (`FINAL_PLAN.md`).
2. Track B tested CREEM's Customer Credits API with curl in test mode, then built the credit wallet, the paywall, checkout and webhook, with tests against a fake CREEM.
3. On localhost, `creem listen` forwarded real signed webhooks. A test-card purchase credited the account through the webhook, and the return-page fallback didn't double-count.
4. For the hosted demo: this folder sets up a Verda instance with Caddy (automatic HTTPS on an `sslip.io` hostname), Node 22 and pm2. The CREEM dashboard webhook points at `https://<host>/api/webhooks/creem`.

## Steps

1. Verda console → Instances → Deploy Instance → **CPU**, **on-demand**, Ubuntu, add your SSH key.
2. `ssh ubuntu@<ip>`, then `curl -fsSL https://raw.githubusercontent.com/kokorosf/ns27/main/deploy/setup.sh | bash`. This prints the `https://<ip-with-dashes>.sslip.io` URL.
3. From your laptop: `scp .env.local ubuntu@<ip>:~/ns27/.env.local`, then edit it on the server: `APP_URL=https://<host>`, `LLM_BACKEND=api`, and `ANTHROPIC_API_KEY` (the server has no local Claude CLI).
4. `bash ~/ns27/deploy/start.sh`.
5. CREEM dashboard (Test Mode) → Developers → Webhooks → add `https://<host>/api/webhooks/creem` with event `checkout.completed`. Copy that endpoint's secret into the server's `CREEM_WEBHOOK_SECRET` and run `pm2 restart grant-verdict`.
6. Buy p1 with test card `4111 1111 1111 1111` on the hosted URL and check that the balance goes up.
