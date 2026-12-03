# Selling to AI agents: the Creem Marketplace listing

CREEM's Agentic Marketplace lets AI agents find a product, buy it and start using it on their own
(docs: https://docs.creem.io/features/agentic-marketplace.md, checked 3 December). Grant Verdict is built to sell
the 10-check pack there as a **seller-issued key** (`seller_access`): the agent gets its own API key for our MCP
server and its own wallet of verdict credits, held in CREEM's Customer Credits API like every other wallet.

**Status:** built and tested (`tests/marketplace.test.ts`, and `scripts/marketplace-review.ts` against a running server), but not live.
The Marketplace is open to sellers by invitation, and CREEM hasn't switched it on for our store yet. Say "built for" the
Marketplace, not "listed in" it.

## How it works (built and tested)

1. An agent buys the pack in the Creem Marketplace (its owner pays the checkout, or the agent pays within its owner's limits).
2. CREEM sends `marketplace.grant.requested` to our webhook endpoint (`/api/webhooks/creem`, signature checked as for every event).
3. `lib/agents.ts` answers in the HTTP reply:
   - `provision`: a wallet `mkt_<grantId>` with the pack's 10 credits, and a key `GRANT_VERDICT_API_KEY` (`gv_…`).
     The key is derived from the grant id with a server secret, so a repeated ask gets the same key and only its hash is stored.
   - `top_up`: the agent bought again; the new order's credits go on the same wallet.
   - `revoke`: full refund or chargeback; the key stops working at once.
   - `revoke_credit`: a top-up was refunded; that order's unspent credits are taken back.
   - The same `operationId` always gets the same answer. If CREEM is unreachable we answer `pending` and CREEM asks again in 30 s.
   - Test asks from CREEM's listing review give a working key with no credits.
4. The agent connects to `/api/mcp` with `x-api-key: <its key>`. `get_verdict` spends its own wallet through the same
   paywall as the web app: credit first, verdict second, refund if the verdict can't be verified.

Check it any time, against any of our servers (signs the asks with that server's `CREEM_WEBHOOK_SECRET`):

```bash
npx tsx --env-file=.env.local scripts/marketplace-review.ts http://localhost:3123          # CREEM's review test
npx tsx --env-file=.env.local scripts/marketplace-review.ts http://localhost:3123 --paid   # a simulated purchase: 10 test credits, key stays live
# add --print-key to print the agent's key in full (it's masked by default)
```

## What's still needed to go live

The Marketplace is open to sellers **by invitation**: CREEM must switch it on for our store. Ask the CREEM team at
the venue, or write to support@creem.io and ask for the Agentic Marketplace. Then, in the CREEM dashboard:

1. **API & Webhooks:** edit the endpoint "grant-verdict (Verda)" (`https://95-216-229-241.sslip.io/api/webhooks/creem`)
   and add `marketplace.grant.requested` to its events (alongside `refund.created` and `dispute.created`).
2. **Marketplace:** opt in the product "10 verdict checks". It has no add-ons, so CREEM shows the delivery type `seller_access`.
3. Fill in the card and the key block below, category `apis`, and submit for review. CREEM's review test is the one
   `scripts/marketplace-review.ts` runs; it passes against the laptop server.

### The card

**Headline** (max 120 characters)

> Should this startup apply? Sourced go/no-go verdicts on EU and Nordic funding calls, for agents.

**What it does**

> Grant Verdict reads a company's website, finds the open public funding calls that fit it (Business Finland,
> EIC, CETP and others) and returns a verdict per call: every eligibility rule quoted from the funder with its source
> URL and marked pass, fail or unclear, last round's odds, past winners like the company, and the effort to apply.
> Unclear rules come with the question to ask the client.

**What the buyer receives**

> An API key (GRANT_VERDICT_API_KEY) for the Grant Verdict MCP server, holding 10 verdict credits. find_calls is free,
> get_verdict costs 1 credit, re-opening the same verdict is free, and a verdict that can't be verified against the
> funder's pages refunds its credit automatically. Buying again tops up the same key.

**Refund terms**

> A full refund or chargeback switches the key off. A refunded top-up removes that top-up's unspent credits.
> Credits spent on verdicts that couldn't be verified are returned to the key automatically.

**Agent instructions** (markdown)

```markdown
Connect to the MCP server at https://95-216-229-241.sslip.io/api/mcp with the header `x-api-key: $GRANT_VERDICT_API_KEY`.
1. `find_calls` with the company's website (free): the calls that fit, with ids.
2. `get_verdict` with a call id and the same website (1 credit): the sourced verdict. Unclear rules list the question to ask.
3. `get_balance` (free) or GET /api/agent/balance: credits left. Out of credits: buy the pack again; it tops up this key.
```

### How agents use your key

```json
{
  "envNames": ["GRANT_VERDICT_API_KEY"],
  "baseUrl": "https://95-216-229-241.sslip.io/",
  "auth": { "header": "x-api-key", "template": "{{GRANT_VERDICT_API_KEY}}" },
  "docsUrl": "https://github.com/kokorosf/ns27",
  "mcp": { "url": "https://95-216-229-241.sslip.io/api/mcp" },
  "check": { "method": "GET", "path": "/api/agent/me" },
  "balance": { "method": "GET", "path": "/api/agent/balance" },
  "refill": null
}
```

## Notes

- `AGENT_KEY_SECRET` (optional) derives the keys; without it the server uses `CREEM_WEBHOOK_SECRET`. Set the same
  value on every server that answers asks if more than one does.
- A marketplace order is a normal order in our store, so `checkout.completed` and `refund.created` fire for it too.
  They don't move credits twice: those handlers only act on checkouts that carry our own metadata.
- Not built: reporting usage back to CREEM (`POST /v1/marketplace/grants/<grantId>/usage`, needs a key with the
  `marketplace:write` scope). The agent reads its balance from us instead.
