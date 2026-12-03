# Grant verdict: project context

Arctic Express Ground Hack, Thursday 3 December 2026, Helsinki time.

This file sums up the team's decisions so far, for any coding agent working on the repo. If it disagrees with the code or the team, ask the team.

## Hackathon constraints

- **Main track:** CREEM and Keenable must both be central to the product. Only the main track counts toward the top 40.
- **Judging (20 points each):** technical execution, CREEM + Keenable integration, business logic (would someone pay, does the pricing make sense), creativity, demo (does it run).
- **Submit by 18:00:** a 2-minute demo video on YouTube, a short description and a public GitHub repo. Round 1 pitches start at 18:15: 1:30 for pitch and demo, then 1:30 of Q&A.
- **Rules:**
  - Build everything during the event, with no commits from before it.
  - Credit open-source libraries, APIs and models.
  - Use sponsor APIs according to their terms.
  - Never use data without consent.
- **Optional Verda challenge:**
  - A Verda service must run part of the solution.
  - Document how we went from idea to prototype, and why we picked each Verda product.
  - Post a link to that summary in Verda's Discord channel.

## Product (current plan)

The user pastes a startup's website and gets a free list of open funding calls that fit. Opening one call gives a paid verdict with sources.

**Free:** the list of matching calls, each with title, funder, deadline and a one-line reason it fits.

**Paid, one credit:** the verdict card for one call, which shows:

- Each eligibility rule, quoted from the funder's own page with a link, and marked pass, fail or unclear for this company.
- The odds from past rounds, such as winners against applicants where that is published.
- Who won last time: company, country, amount, year and source link.
- The effort needed, in estimated hours, based on page limits, annexes and whether a consortium is required.
- Optional: expected value per hour, calculated as amount × odds ÷ effort hours.

## Why it's different

- The rules say who may apply; past winners show who actually gets picked.
- **Correction (3 December, about 11:10):** GrantMatcher (https://grantmatcher.eu) already shows past winners and odds for **EU programmes**, with a €149/month consultant plan. It does **not** cover national calls outside Spain, Portugal, France and Germany, and gives no odds for national calls. See the competitor section in `oliverplan.md`. Don't claim "nobody shows past winners".
- Competitors sell subscriptions, while we sell one check at a time. Granter's Grants Radar costs €100 a month, stops at 3 users and 3 projects, and names no sources.
- Past-winner data only exists for the US so far: Instrumentl's peer prospecting, GrantWatch's recipient search and Granted's past-winner data all cover US nonprofits or US federal grants.
- Matching, deadline alerts and AI drafting are standard everywhere, so don't lead with them.
- A free Finnish government AI agent (from the Elinvoimakeskus regional business centres) already answers "what funding exists", so discovery alone is not the pitch.

**Pitch line:** "Eligibility tells you if you can apply. Past winners tell you if you should."

## Customer

Grant consultants who work on success fees come first, then incubators. Every client a consultant takes on is unpaid work unless the grant is won, so they pay about €5 to test the bet before committing.

## Sponsor tools

### Keenable (data)

- It reads the company site (fetch), finds calls on funders' own pages (search), and extracts rules, past results and winners.
- The team tested it: it returned all 11 winners of one EU call in about 2 seconds.
- **SELECT:** turns a question into a table built from many pages, with every row linked to its source page. Use it for rules and winners. It is **MCP only** at `https://select.keenable.ai/mcp` (tool `select`, a read-only DuckDB-style query using `WEB_SEARCH(...)`, `WEB_FETCH(...)` and `SEM_EXTRACT...` functions; auth with `X-API-Key`). There is no plain REST endpoint with an API key, so the app must call it as an MCP client. About $0.10 per query. Docs: https://docs.keenable.ai/select.md
- **Time Machine:** reads pages as Keenable captured them at a past moment. **Early Access: it returns 403 "Feature not enabled" until Keenable turns it on for our organization** (ask at the 11:30 workshop, or email support@keenable.ai with the `request_id` from the 403). Endpoints: `POST /v1/time-machine/search`, `/v1/time-machine/fetch` (up to 10 URLs) and `/v1/time-machine/versions` (lists captured versions of a URL); time parameter `as_of` as a full RFC 3339 timestamp, e.g. `2025-03-01T00:00:00Z`. Planned uses: show that a call recurs every year, and what changed since last round. If it isn't enabled by about 13:00, pitch these as next steps. Docs: https://docs.keenable.ai/api-reference/time-machine.md
- **Not Time Machine:** normal `/v1/search` takes `query_time`, which only hides pages Keenable found after that date. It does not return old versions of pages. `/v1/fetch` has no date parameter.
- **API:** base URL `https://api.keenable.ai`, header `X-API-Key`, endpoints `/v1/search` and `/v1/fetch`, MCP endpoint `https://api.keenable.ai/mcp`. Docs are at https://docs.keenable.ai (add `.md` to any page for markdown). Check these details against the docs before relying on them.

### CREEM (payments)

- Customers buy prepaid credits at a hosted checkout. One verdict check costs one credit, about €5.
- The credit is refunded automatically if we can't verify the verdict, for example when no source is found for the rules.
- An AI assistant can call the same check through the API or an MCP tool and pay with the same credits.
- **Credits (corrected 3 December, about 11:20, after reading the docs):** CREEM **does** have a REST Customer Credits API, so **CREEM holds the credit balance** (an earlier note here said it didn't; that was wrong). Docs: https://docs.creem.io/features/customer-credits/introduction.md, `/accounts.md`, `/transactions.md`. Test mode base URL `https://test-api.creem.io`.
  - `POST /v1/customer-credits/accounts` `{customer_id, name?, unit_label?, initial_balance?}` → `{id: "cca_…"}`. Needs a CREEM `customer_id` (from the first `checkout.completed`).
  - `POST /v1/customer-credits/accounts/{id}/credit` and `/debit` `{amount: "1", reference, idempotency_key}` (all three required; amount is a string). A debit below zero returns `insufficient_balance`. Same key + same body = original result (`X-Idempotent-Replay: true`); same key + different body = 409.
  - `POST /v1/customer-credits/accounts/{id}/reverse` `{transaction_id}`: refund a debit. Idempotent.
  - `GET /v1/customer-credits/accounts/{id}/balance` → `{balance: "300"}`; `GET …/entries?limit=50` gives the history for a usage page.
  - Webhooks `credits.granted` and `credits.consumed` exist.
- **Agentic Marketplace** (https://docs.creem.io/features/agentic-marketplace.md): AI agents find and buy products; **invitation only** (ask CREEM staff or support@creem.io). A one-time credit-pack product with the **customer credits add-on** delivers credits to the buyer's CREEM credit account, and our API debits them. Agents buying on their own can only buy one-time products.
- Use test keys in CREEM's test mode (sandbox) for checkout and webhooks. Docs are at https://docs.creem.io, with an index at `/llms.txt`. Check these details against the docs before relying on them.
- **Webhook:** verify the signature, process each event only once (store event ids), and add credits when a checkout succeeds.
- **Server rule:** deduct the credit before returning paid fields. Paid fields never leave the server unpaid.

### Verda (optional challenge)

- Host the app on a Verda CPU instance. That gives the CREEM webhook a public URL, so no tunnel is needed.
- Run extraction and scoring on an open-weight model through Verda's Inference API, which uses the OpenAI-style `/chat/completions` endpoint. Check https://docs.verda.com for the base URL and the available models.

## Past-winner data sources

- Business Finland publishes its funding decisions: grants made from 2010 to 2026, at project level, updated on the 15th of each month.
- CORDIS lists EU-funded projects and their participants.
- EIC beneficiary lists and funders' news releases can be pulled in with Keenable SELECT.

### Demo call candidates (checked 3 December)

- **EIC Accelerator** is the best first demo call. The November 2026 round published every stage: 453 full applications, 88 interviews, 35 funded (about 7.7%), up to €2.5M each. The EIC also publishes the selected companies. Source: https://eic.ec.europa.eu/news (round announcements).
- **Business Finland** publishes funding at company and project level, so it's good for "who won" but has no per-call odds. Source: https://www.businessfinland.fi/en/About-Us/Strategy-and-effectiveness/Results-and-impact/funding-information/

### Demo company (decided 3 December)

- A **fictional sample company** with a one-page site built in Lovable. We do not use a real company and do not claim any sponsor affiliation. The site footer says it's a sample made for a hackathon demo.
- Proposed profile: Finnish startup in Espoo, founded 2025, 8 people, seed (€1.2M), AI that predicts failures in district heating networks, pilot with two municipal utilities (TRL 6), Finnish patent application filed. Name to be chosen and checked so it isn't a real company.
- Planned verdicts: **EIC Accelerator** = "Apply, but strengthen novelty first" (one rule unclear); **Business Finland** = strong fit with Finnish past winners.
- The calls, rules, odds and winners on the card are real and sourced. Only the company is invented.

## Feature cut (decided 3 December)

- **Build:** the verdict card with odds at each stage (applied → interviewed → funded), plus **Winners like you**: compare the company with the call's past winners ("3 of 35 were Nordic seed-stage cleantech; closest is X").
- **Build only if Keenable enables Time Machine by about 13:00:** **Calls that aren't open yet** (read a call's page as it looked in past years to show it recurs). Otherwise pitch it as a next step.
- **Pitch only, don't build:** checking a consultant's whole client list at once (ranked by € per hour of writing), and credit packs (1 for €5, 10 for €40, 50 for €150).
- **Cut:** what changed since last round.

## Demo (must work end to end)

1. Paste a startup URL.
2. See the list of calls.
3. Open one call.
4. See the verdict card.
5. Pay with a CREEM test card: the credit is deducted and the verdict unlocks.

Keep a cached result for one URL and one call as a fallback in case the live APIs or the wifi fail.

## Suggested build (adapt to what's already in the repo)

- **Stack:** Next.js (App Router), SQLite and TypeScript. No real login: use one hardcoded demo user.
- **Tables:**
  - `calls(id, title, funder, url UNIQUE, deadline, amount, summary)`
  - `verdicts(id, call_id, company_url, rules_json, odds, winners_json, effort_hours, sources_json, created_at)`
  - `winners(id, call_id, company, country, year, amount, source_url)`
  - `webhook_events(id, processed_at)`
- **Endpoints:**
  - `POST /api/scan {url}`: returns matching calls (free).
  - `POST /api/calls/:id/verdict`: deducts 1 credit and returns the verdict, refunding the credit if the verdict can't be verified.
  - `POST /api/checkout`: returns a CREEM checkout URL for a credit pack.
  - `POST /api/webhooks/creem`
  - `GET /api/credits`
  - Agent access: the verdict endpoint with an API key, or the same check exposed as an MCP tool.

## Team split

- **A, data:**
  - Keenable scan from the startup URL and extraction of the calls.
  - The verdict: rules quoted, winners, odds and effort.
  - Precomputed winners for 2–3 demo calls.
- **B, payments and hosting:**
  - CREEM credit checkout, the webhook, deducting and refunding credits, and agent access.
  - Hosting on Verda.
- **C, frontend and pitch:**
  - The URL input, the call list, the verdict card (locked and unlocked) and the payment flow.
  - The cached fallback and the 2-minute video.

## Timeline (Helsinki time)

- **Now:** agree on the shared schema and endpoints, then build in parallel against mock data.
- **11:30:** Keenable workshop. Ask them to enable Time Machine and confirm SELECT works through the API.
- **11:00–13:00:** lunch, in shifts.
- **13:30:** the whole flow works end to end.
- **16:00:** stop adding features and record the video. Dinner is 16:30–17:30.
- **17:45:** submit.
- **18:15:** Round 1 pitch.

## Open to-dos

- Ask Keenable to enable Time Machine for us.
- Ask CREEM about their Agentic Marketplace.
- Ask a mentor or grant consultant whether they would pay €5 for this.

## Dropped ideas (don't build)

- Subscription tiers (Free and Pro per month, per-client watchlists): replaced by per-check credits.
- A written company profile: replaced by pasting the website.
- The New, Interested and Applied pipeline, and AI application drafting: cut, because drafting is standard (Granter does it).
- boat VMs: not used.
- Leading with "every claim has a source" or the Nordic focus: these stay as basics, not the pitch.
