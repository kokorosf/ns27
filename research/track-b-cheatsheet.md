# Track B cheat sheet: CREEM + Verda (from the docs, 3 December 2026)

For the track B session. Everything here was read today in CREEM's and Verda's own docs (via Keenable, plus CREEM's installed `creem-api` skill files); lines marked *(our approach)* are suggestions, not from the docs. Not yet run against the live APIs: the B1 curl spike confirms them.

---

## CREEM

**Basics:** test base URL `https://test-api.creem.io` (paths start `/v1/…`), header `x-api-key: <test key>`. Test and live keys are different; toggle **Test Mode** at the bottom of the dashboard sidebar to see the test key under Developers. Docs: https://docs.creem.io/getting-started/test-mode.md

### 1. Checkout

`POST /v1/checkouts`
```json
{ "product_id": "prod_…", "request_id": "demo:p10:<timestamp>",
  "success_url": "https://<app>/api/checkout/confirm",
  "metadata": { "userId": "demo", "pack": "p10" } }
```
Response has `id` (`ch_…`) and **`checkout_url`**: redirect the browser there. Look one up later with `GET /v1/checkouts?checkout_id=ch_…` (full object, `status: "completed"` once paid).

### 2. Return URL (works without the webhook)

After payment CREEM redirects to `success_url` with:
`?checkout_id=ch_xxx&order_id=ord_xxx&customer_id=cust_xxx&product_id=prod_xxx&request_id=…&signature=…`
(`subscription_id` only for subscriptions.) Source: https://docs.creem.io/features/checkout/checkout-api.md

**Verify the signature:** "a SHA-256 hex digest of the redirect parameters joined with `|`, with `salt={apiKey}` appended at the end. Parameters appear in the order they arrive in the redirect URL (not alphabetically sorted), and null or empty values are excluded."
```
canonical = "checkout_id=…|order_id=…|customer_id=…|product_id=…|request_id=…|salt=<CREEM_API_KEY>"
signature == sha256_hex(canonical)
```
(Leave `signature` itself out of the canonical string.) If verifying is fiddly, the fallback is `GET /v1/checkouts?checkout_id=…` and check `status === "completed"`.

### 3. Webhook `checkout.completed`

- Header **`creem-signature`** = HMAC-SHA256 **hex** of the **raw body** with the webhook secret; compare with `crypto.timingSafeEqual` (check lengths first; it throws on mismatch). Read the body with `await req.text()` before `JSON.parse`.
- Fields you need:
  - event id for de-duplication: top-level **`id`** (`evt_…`)
  - checkout id: **`object.id`** (`ch_…`) → use in the credit idempotency key
  - **customer id: `object.customer.id`** (also `object.order.customer`) → needed to create the credit account
  - your metadata: **`object.metadata`** (`userId`, `pack`)
  - product: `object.product.id`; amount: `object.order.amount_paid` (minor units, incl. tax)
- Test-mode events go to the **test** webhook URL set in the test dashboard. CREEM has **no static IPs**; the endpoint must be public HTTPS, and bot protection must not challenge it.
- Credit events also exist: `credits.granted`, `credits.consumed`.

### 4. Customer Credits (CREEM holds the balance)

Docs: https://docs.creem.io/features/customer-credits/introduction.md, `/accounts.md`, `/transactions.md`

| Call | Body | Notes |
|---|---|---|
| `POST /v1/customer-credits/accounts` | `{ "customer_id": "cust_…", "name": "verdicts", "unit_label": "credits" }` | → `{ "id": "cca_…" }`. `name` unique per customer. Store `userId → cust_…, cca_…` |
| `POST /v1/customer-credits/accounts/{cca}/credit` | `{ "amount": "10", "reference": "ch_…", "idempotency_key": "grant:ch_…" }` | All three fields required; **amount is a string** |
| `POST /v1/customer-credits/accounts/{cca}/debit` | `{ "amount": "1", "reference": "<callId>", "idempotency_key": "unlock:demo:<callId>:<companyUrl>" }` | Below zero → **`insufficient_balance`** (422) |
| `POST /v1/customer-credits/accounts/{cca}/reverse` | `{ "transaction_id": "cct_…" }` | Refund a debit; idempotent |
| `GET /v1/customer-credits/accounts/{cca}/balance` | | → `{ "balance": "9" }` |
| `GET /v1/customer-credits/accounts/{cca}/entries?limit=50` | | Usage page: `side` credit/debit, `amount`, `transaction_id` |

Idempotency: same key + same body → original result with header `X-Idempotent-Replay: true`; **same key + different body → 409**. So the webhook and the return page must send the **identical** body for one checkout.

*(our approach)* Flow: webhook or return page → find-or-create the credit account for `customer_id` → `credit` `PACKS[pack].credits` with key `grant:<checkoutId>`. Before the first purchase the demo user has no CREEM customer, so `balance` = 0 → 402. A CREEM customer is "one per store and email address".

### 5. Test cards

| Card | Result |
|---|---|
| `4111 1111 1111 1111` | Successful payment |
| `4507 9900 0000 0028` | Card declined |
| `4507 9900 0000 0010` | Insufficient funds |
| `4507 9900 0000 0044` | Incorrect CVC |

### 6. Agentic Marketplace (optional, invitation only)

Ask CREEM staff or support@creem.io to switch it on. A one-time product with the **customer credits add-on** delivers credits to the buyer's CREEM credit account; agents buying on their own can only buy one-time products. https://docs.creem.io/features/agentic-marketplace.md

---

## Verda

### 1. CPU instance (hosting)

From https://docs.verda.com/instances/create-an-instance/index.md:
1. Console (https://console.verda.com/) → **Instances** → **Deploy Instance**.
2. Pick **on-demand** (Pay As You Go, "billing calculated in pre-paid 10-minute increments"; unused time refunded when terminated). Avoid **spot**: "can be evicted by Verda at any point without warning".
3. Choose a **CPU** model and size → location → **Ubuntu** image → add your SSH key → deploy ("around thirty seconds").
4. Credits: redeem the hackathon code in the console (https://docs.verda.com/account/billing/how-to-redeem-credits/index.md).

Firewall (https://docs.verda.com/instances/secure-your-instance/index.md): `sudo apt install ufw fail2ban && sudo ufw allow ssh && sudo ufw enable`. *(our approach)* also `sudo ufw allow 80 && sudo ufw allow 443` for Caddy. Docs warn "ufw with default settings will not block traffic to Docker".

*(our approach)* HTTPS for the CREEM webhook: Caddy with `<ip-with-dashes>.sslip.io { reverse_proxy localhost:3000 }` gets a certificate automatically; Node 22 + `npm run build && npm start` under pm2.

### 2. Verda Inference: a near-free Verda-challenge upgrade

Verda Inference "speaks the Anthropic Messages API". Docs: https://docs.verda.com/inference/anthropic-compatibility/index.md
- **Base URL `https://inference.verda.com`** (no `/v1`; the SDK adds it); key in `x-api-key`.
- "If you set `ANTHROPIC_BASE_URL` and `ANTHROPIC_API_KEY` in your environment, the SDKs pick them up without code changes."
- Endpoints: `POST /v1/messages` (with streaming), `POST /v1/messages/count_tokens`, `GET /v1/models`. Batches return 404.
- Example model id: **`kimi-k3-1-pro`** (also listed: DeepSeek V4.1 Flash, GLM 5.4). Kimi "reasons before it answers, at `max` effort by default", so expect slower answers; leave room in `max_tokens`.
- Setup (https://docs.verda.com/inference/quickstart/index.md): project balance of at least $1 (minimum top-up $20); Console → **Inference > Models** → **Enable** → copy the API key ("shown only once").

*(our approach)* Our app already uses `@anthropic-ai/sdk` with `ANTHROPIC_MODEL`. A "Verda mode" is three env vars: `ANTHROPIC_BASE_URL=https://inference.verda.com`, `ANTHROPIC_API_KEY=<Verda inference key>`, `ANTHROPIC_MODEL=kimi-k3-1-pro`. Run the extraction on an open-weight model hosted by Verda. Test JSON output quality before switching the demo; keep Claude as default if it's worse.

### 3. Verda challenge requirements (from the hackathon brief)

- "At least one Verda service runs your solution, not only a side feature" (hosting covers this; inference makes it stronger).
- "Document your process: show how you went from first idea to working prototype and why you chose each Verda product."
- "Post a link to [the summary] in our Discord channel."
