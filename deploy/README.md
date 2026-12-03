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
5. 13:45: the hosted demo passed a full browser run, including a real CREEM test-card purchase. The signed webhook reached Verda, the return page fired too, and the pack was credited once.
6. 14:00: the live pitch moved to a laptop running the local Claude Code CLI. The Verda instance stays the **public demo and backup**: anyone can try the sample company, unlock verdicts and pay with a test card, and CREEM's webhook confirms each purchase on Verda. It replays cached data (`DEMO_OFFLINE=1`), so visitors cause no LLM calls.
7. Afternoon: the webhook handler also takes back a refunded or charged-back pack's credits (`refund.created`, `dispute.created`; subscribe the endpoint to them, step 5), and "Invoices and receipts" opens the buyer's CREEM customer portal. Each deploy is one command (`./deploy/push.sh`).

**What runs on Verda:** the whole app on one on-demand CPU instance: Next.js (pm2), SQLite (credit labels, unlocks, processed webhook ids), the CREEM webhook and the paywalled verdict API, behind Caddy's automatic HTTPS. **Why CPU and not GPU:** we host no model; the verdict's language model is called over an API, so the server only needs to be always on, at a public HTTPS address.

## Steps

1. Verda console → Instances → Deploy Instance → **CPU**, **on-demand**, Ubuntu, add your SSH key.
2. `ssh root@<ip>` (Verda's Ubuntu image logs in as root), then `curl -fsSL https://raw.githubusercontent.com/kokorosf/ns27/main/deploy/setup.sh | bash`. This prints the `https://<ip-with-dashes>.sslip.io` URL.
3. From your laptop: `scp .env.local root@<ip>:/root/ns27/.env.local`, then edit it on the server: `APP_URL=https://<host>`, `LLM_BACKEND=api`, and `ANTHROPIC_API_KEY` (the server has no local Claude CLI).
4. `bash ~/ns27/deploy/start.sh`.
5. CREEM dashboard (Test Mode) → Developers → Webhooks → add `https://<host>/api/webhooks/creem` with the events `checkout.completed`, `refund.created` and `dispute.created` (a refunded or charged-back pack's unspent credits are taken back). Copy that endpoint's secret into the server's `CREEM_WEBHOOK_SECRET` and run `pm2 restart grant-verdict`.
6. Buy p1 with test card `4111 1111 1111 1111` on the hosted URL and check that the balance goes up.
7. Later deploys: `./deploy/push.sh` from the repo root ships the committed code (HEAD), rebuilds and restarts. The app returns 502 for a few seconds while it restarts.

## Before the pitch

`./deploy/reset-demo.sh` gives the hosted app a fresh demo wallet: a new `DEMO_USER_ID`, so a new CREEM credit account with balance 0, an empty usage history and every verdict locked again. `./deploy/reset-demo.sh --local` does the same for the laptop (it edits `.env.local`; `npm run dev` picks it up by itself). Nothing is deleted; passing `demo` as the id switches back to the original wallet.

**Running the demo on a laptop with the local Claude Code CLI** (no API key used): in `.env.local` set `LLM_BACKEND=cli`, `DATA_MODE=hybrid`, `SAMPLE_COMPANY_URL` and `APP_URL=http://localhost:<port>`, run `npm run dev -- -p <port>`, and forward CREEM's webhooks with `creem listen --forward-to http://localhost:<port>/api/webhooks/creem`. The sample company comes from the cache; any other website runs live on the developer's Claude Code login.

**On pitch day:** `./deploy/local-demo.sh --fresh` gives a fresh wallet (balance 0, every verdict locked), checks `.env.local`, builds, stops the dev server on the port and starts the production server (faster, no Next.js dev badge). Keep `creem listen` running in another terminal.

**If the venue network fails:** `./deploy/local-demo.sh --offline` (add `--fresh` for a new wallet). It serves the cached sample company (`DEMO_OFFLINE=1`) and switches unlocks to the offline demo ledger (`CREEM_OFFLINE=1`): a SQLite stand-in for CREEM's credits API with the same idempotency and refunds, starting at 10 demo credits per wallet. Buying is paused, the usage page says so, and nothing is synced to CREEM. It reuses the last production build, because a build fetches fonts from the network, so run `./deploy/local-demo.sh` once while you still have wifi. Without `--offline`, every unlock needs CREEM: if CREEM's test API is down, unlocks fail even for the cached company.
