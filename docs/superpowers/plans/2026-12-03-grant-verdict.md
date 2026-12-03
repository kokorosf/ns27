# Grant Verdict Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Paste a startup's website, get a free list of matching grant calls, and pay one CREEM credit to unlock a sourced verdict card (rules, odds by stage, winners like you, effort, € per hour) for one call.

**Architecture:** One Next.js app. Task 0 lays down a shared contract (types, endpoints, mock data) so three people build in parallel: A swaps the mocks in `lib/data/` for real Keenable + Claude calls, B owns the credit wrapper around CREEM's Customer Credits API, CREEM checkout and webhook and Verda hosting, and C builds the screens against the mocks. CREEM holds the credit balance; SQLite holds calls, verdicts, unlocks, the CREEM account mapping and webhook events.

**Tech Stack:** Next.js (App Router) + TypeScript, better-sqlite3, Tailwind + shadcn/ui, vitest, `@modelcontextprotocol/sdk` (Keenable SELECT), `@anthropic-ai/sdk`, CREEM REST API (test mode), Verda CPU instance + Caddy.

**Spec:** `FINAL_PLAN.md` (the merged plan: product, card, demo script, scope, owners, decisions), then `PROJECT_CONTEXT.md`. Rules for agents: `CLAUDE.md`.

## Changes from the merge (3 December, about 11:40)

`FINAL_PLAN.md` merged Alex's, Oliver's and Koko's ideas. What changed in this plan:

1. **Task 0 is done** on `origin/alex-branch` (commit `7e74108`, Next.js 16.5). Merge it into `main`; nobody redoes Task 0.
2. **Demo calls (ids from Alex's `combinedplan.md`):** `eic-challenge-smart-cities` (EIC Accelerator Challenge: Climate-Neutral and Smart Cities, replacing `eic-accelerator`) and `cetp` (CETPartnership Heating & cooling). `bf-sprint-grant` stays as a real third call (research round 13), plus `if26-sme`. Rename and add them in the mocks and `tests/contract.test.ts`. The recommendation never appears in the free list.
3. **Contract additions (additive only, so nothing breaks):** `Verdict.effectiveDeadline?` (added to `PAID_KEYS`), `ScanResponse.checked?` and `excluded?`, and `CreditsResponse` with CREEM ledger entries. The effort range and per-document working go in `effort.drivers` (no type change). `RecurringInfo` is now filled from published call pages, not only Time Machine.
4. **Track A:** new Task A1 seeds calls, odds, openings, documents and winners from `research/`; A3 adds the word-for-word quote check; A4 adds the effective deadline and effort with the working shown; A6 builds the recurring badge from published pages, with Time Machine as an extra.
5. **Track B:** `GET /api/credits` also returns CREEM `entries` for the usage page; B1 decides by 12:00 whether to fall back to a SQLite ledger.
6. **Track C:** adds the usage page (C4) and the EUnita side-by-side slide (C6).
7. **Owners and clock** start from 11:40 (table below). Packs and prices are unchanged.

## Owners and clock (Helsinki time)

| Time | A: data | B: payments + hosting | C: frontend + pitch |
|---|---|---|---|
| Owner (proposed) | Oliver | Alex | Koko |
| 11:25 | | Task 0 done on `alex-branch` | |
| 11:30 | Keenable workshop: Time Machine + SELECT questions | | |
| 11:40–12:00 | pull merged `main` | merge `alex-branch` → `main`; B1 spike | Lovable sample site (Task C1) |
| 12:00–13:30 | A1, A2, A3 | B2, B3, B4 | C2, C3 |
| 13:30 | **Checkpoint: full flow works on one laptop with real data** | | |
| 13:30–16:00 | A4, A5, A6 | B5 (Verda), B6 | C4, C5 |
| 16:00 | **Feature freeze.** Fixes only | | C6 video |
| 17:45 | **Submit** (C) | | |

## Global Constraints

- Paid fields (`rules`, `odds`, `winners`, `lookalikes`, `effort`, `eurPerHour`, `recommendation`, `headline`) never leave the server unless a credit was debited for that (user, call, company URL) or was debited earlier for the same triple.
- Deduct before returning. If the verdict isn't verified (any rule without a source URL, or zero rules), refund and return no paid fields.
- One credit per verdict. Packs: `p1` = 1 credit €5, `p10` = 10 credits €40, `p50` = 50 credits €150.
- CREEM test mode only: base URL `https://test-api.creem.io`, header `x-api-key`. Webhook signature: header `creem-signature`, HMAC-SHA256 hex of the raw body with `CREEM_WEBHOOK_SECRET`, compared with `timingSafeEqual`.
- Every rule, odds figure and winner carries a source URL. With no source, the status is `unclear`. Never invent data.
- One hardcoded user: `DEMO_USER_ID = "demo"`. No login.
- Secrets only in `.env.local`. Keep `.env.example` complete with names and no values.
- `DEMO_OFFLINE=1` makes scan and verdict read `data/cache/` only (wifi fallback).
- Credit every library, API and model in `README.md`.

## Review Focus

1. **The same webhook arrives twice, or the webhook and the return page both fire for one checkout.** Expected: credits are added once. Pinned in B3 (`grant is idempotent on checkout id`) and B4 (`confirm after webhook adds nothing`).
2. **The user double-clicks "Unlock" or reloads an unlocked verdict.** Expected: one debit, and the same verdict comes back free. Pinned in B2 (`second unlock of same triple is free`).
3. **Keenable or Claude errors or times out mid-verdict.** Expected: credit refunded, 503, the UI offers a retry, and the balance is unchanged. Pinned in B2 (`buildVerdict throws → refund`).
4. **A 402 or refund response accidentally includes paid fields, or the free scan leaks them.** Expected: those bodies contain none of the paid keys. Pinned in B2 and A2 (`no paid keys`).
5. **A bad URL is pasted (no scheme, not http(s), unreachable).** Expected: 400 with a readable message, no crash. Pinned in A2 (`rejects invalid url`).

## Credits live in CREEM (corrected about 11:20)

CREEM has a REST Customer Credits API (exact calls in `PROJECT_CONTEXT.md` under CREEM). **CREEM's credit account is the source of truth for the balance.** `lib/credits/ledger.ts` is a thin wrapper over it. SQLite only maps our user to the CREEM customer and credit account, and records which verdicts were unlocked. Idempotency comes from CREEM's required `idempotency_key`; refunds use CREEM's `reverse`.

## File structure

```
app/
  page.tsx                          C  URL input + call list
  calls/[id]/page.tsx               C  verdict card (locked/unlocked)
  credits/page.tsx                  C  buy packs + usage table
  checkout/return/page.tsx          C  shown after CREEM redirect
  api/scan/route.ts                 A  POST {url} → ScanResponse
  api/calls/[id]/verdict/route.ts   B  POST {companyUrl} → paywall + buildVerdict
  api/checkout/route.ts             B  POST {pack} → {checkoutUrl}
  api/checkout/confirm/route.ts     B  GET ?checkout_id= → grant if completed → redirect
  api/webhooks/creem/route.ts       B  POST webhook
  api/credits/route.ts              B  GET → CreditsResponse {balance, entries}
components/verdict/                 C  VerdictCard, RulesList, OddsFunnel, Lookalikes, EffortBox, Paywall
lib/types.ts                        0  shared contract (below)
lib/db.ts                           0  SQLite open + schema
lib/data/index.ts                   0  scanCompany / buildVerdict: switches mock | live | offline
lib/data/mock.ts                    0  mock implementations
lib/data/live/scan.ts               A  real scan
lib/data/live/verdict.ts            A  real verdict
lib/data/score.ts                   0/A  isVerified (Task 0), eurPerHour + recommendationFor (A)
lib/keenable.ts                     A  search, fetchPages, select (MCP), timeMachine*
lib/llm.ts                          A  Claude JSON extraction helper
lib/credits/ledger.ts               B  balance, grant, debit, refund (wraps CREEM Customer Credits API)
lib/creem.ts                        B  createCheckout, getCheckout, verifySignature
data/seed/                          A  calls, odds, openings, documents, winners from research/
data/cache/                         A  offline JSON for the sample company
tests/                              all vitest
deploy/Caddyfile, deploy/README.md  B  Verda deploy
```

---

### Task 0: Shared contract, skeleton and mocks (one person, about 30 minutes, then everyone pulls)

**Files:**
- Create: the Next.js app, `lib/types.ts`, `lib/db.ts`, `lib/data/index.ts`, `lib/data/mock.ts`, `lib/data/score.ts` (only `isVerified(v: Verdict): boolean`: true when there is at least one rule and every rule has a non-empty `source.url`), stub API routes that return mocks, `.env.example`, `vitest.config.ts`
- Test: `tests/contract.test.ts`

**Interfaces:**
- Produces: everything below. Other tasks import these names exactly.

```ts
// lib/types.ts
export type RuleStatus = "pass" | "fail" | "unclear";
export interface Source { url: string; title?: string; quote?: string }
export interface CompanyProfile {
  url: string; name: string; country: string | null; stage: string | null;
  sector: string | null; teamSize: number | null; trl: number | null; summary: string;
}
export interface CallSummary {               // free
  id: string; title: string; funder: string; url: string;
  deadline: string | null; amountEur: number | null; fitReason: string;
  recurring: RecurringInfo | null;          // filled only if Time Machine works
}
export interface RecurringInfo { pastOpenings: string[]; nextExpected: string | null; source: Source }  // from published call pages; Time Machine adds proof if enabled
export interface ScanResponse { company: CompanyProfile; calls: CallSummary[]; checked?: number; excluded?: number }  // "N calls checked, M excluded by rules": real scan numbers only

export interface Rule { text: string; status: RuleStatus; why: string; source: Source }  // source.quote = funder's words
export interface OddsStage { label: "Applied" | "Interviewed" | "Funded" | string; count: number }
export interface Odds { round: string; stages: OddsStage[]; successRate: number; source: Source }
export interface Winner {
  company: string; country: string | null; year: number; amountEur: number | null; source: Source;
  whySimilar?: string;
}
export interface Lookalikes { summary: string; closest: Winner[] }   // "3 of 35 were Nordic seed-stage cleantech"
export interface Effort { hours: number; drivers: string[] }  // hours = midpoint; drivers carry the published range and one line per document
export interface EffectiveDeadline { date: string; why: string; source: Source }  // always shown as "(derived)"
export type Recommendation = "apply" | "apply_with_fixes" | "dont_apply";
export interface Verdict {                    // paid
  callId: string; companyUrl: string; recommendation: Recommendation; headline: string;
  rules: Rule[]; odds: Odds | null; winners: Winner[]; lookalikes: Lookalikes | null;
  effort: Effort; eurPerHour: number | null; effectiveDeadline?: EffectiveDeadline | null; createdAt: string;
}
export const PAID_KEYS = ["recommendation","headline","rules","odds","winners","lookalikes","effort","eurPerHour","effectiveDeadline"] as const;

// API responses
export type VerdictResponse =
  | { status: "unlocked"; verdict: Verdict; balance: number }
  | { status: "insufficient_credits"; balance: number }            // HTTP 402
  | { status: "refunded"; reason: string; balance: number }        // HTTP 200
  | { status: "error"; reason: string; balance: number };          // HTTP 503
export type Pack = "p1" | "p10" | "p50";
export const PACKS: Record<Pack, { credits: number; priceEur: number }> =
  { p1: { credits: 1, priceEur: 5 }, p10: { credits: 10, priceEur: 40 }, p50: { credits: 50, priceEur: 150 } };
export const DEMO_USER_ID = "demo";
export interface CreditEntry { id: string; type: "credit" | "debit" | "reverse" | string; amount: number; reference: string; createdAt: string }
export interface CreditsResponse { balance: number; entries: CreditEntry[] }   // GET /api/credits, from CREEM balance + entries
```

```ts
// lib/data/index.ts
export function scanCompany(url: string): Promise<ScanResponse>;
export function buildVerdict(callId: string, companyUrl: string): Promise<Verdict>;
// DATA_MODE env: "mock" (default) | "live" | "offline" (also when DEMO_OFFLINE=1)
```

SQLite schema in `lib/db.ts` (`DB_PATH` env, default `data/app.db`):
```sql
CREATE TABLE IF NOT EXISTS calls(id TEXT PRIMARY KEY, title TEXT, funder TEXT, url TEXT UNIQUE, deadline TEXT, amount_eur INTEGER, summary TEXT);
CREATE TABLE IF NOT EXISTS verdicts(id INTEGER PRIMARY KEY, call_id TEXT, company_url TEXT, json TEXT, created_at TEXT, UNIQUE(call_id, company_url));
CREATE TABLE IF NOT EXISTS winners(id INTEGER PRIMARY KEY, call_id TEXT, company TEXT, country TEXT, year INTEGER, amount_eur INTEGER, source_url TEXT);
CREATE TABLE IF NOT EXISTS creem_accounts(user_id TEXT PRIMARY KEY, creem_customer_id TEXT, creem_account_id TEXT);
CREATE TABLE IF NOT EXISTS unlocks(user_id TEXT, call_id TEXT, company_url TEXT, debit_txn_id TEXT, created_at TEXT, PRIMARY KEY(user_id, call_id, company_url));
CREATE TABLE IF NOT EXISTS webhook_events(id TEXT PRIMARY KEY, processed_at TEXT);
```

`.env.example`: `DATA_MODE`, `DEMO_OFFLINE`, `DB_PATH`, `APP_URL`, `KEENABLE_API_KEY`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`), `CREEM_API_KEY`, `CREEM_API_BASE` (`https://test-api.creem.io`), `CREEM_WEBHOOK_SECRET`, `CREEM_PRODUCT_P1`, `CREEM_PRODUCT_P10`, `CREEM_PRODUCT_P50`, `SAMPLE_COMPANY_URL`.

Mock data (`lib/data/mock.ts`): one sample company and two calls, **EIC Accelerator Challenge: Climate-Neutral and Smart Cities** (`id: "eic-challenge-smart-cities"`, odds stages Applied 453 → Interviewed 88 → Funded 35, round "May–July 2026 cut-off (whole Accelerator, not the Challenge alone)", amountEur 2_500_000, recommendation `apply_with_fixes`, one rule `unclear` on the Mission-city letter of intent) and **CETPartnership Heating & cooling** (`id: "cetp"`, stages 378 → 121 → 109 → 50, recommendation `dont_apply` because the consortium rule fails, `recurring` filled with the 2022–2026 openings). *Merge note: Alex's Task 0 used `eic-accelerator` and `bf-sprint-grant`; A renames them in A1.* Mark every mock value that isn't verified with `source.url: "https://example.invalid/mock"` so it can't be mistaken for real data.

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*"` (keep existing files), then `npm i better-sqlite3 @anthropic-ai/sdk @modelcontextprotocol/sdk zod` and `npm i -D vitest @types/better-sqlite3`; `npx shadcn@latest init -d`. Add `"test": "vitest run"` to `package.json`.
- [ ] **Step 2: Write the failing test** `tests/contract.test.ts`:
```ts
test("mock scan returns calls without paid keys", async () => {
  const r = await scanCompany("https://sample.example");
  expect(r.calls.length).toBeGreaterThanOrEqual(2);
  for (const k of PAID_KEYS) expect(JSON.stringify(r)).not.toContain(`"${k}"`);
});
test("mock verdict for eic-accelerator has stage odds", async () => {
  const v = await buildVerdict("eic-accelerator", "https://sample.example");
  expect(v.odds?.stages.map(s => s.count)).toEqual([453, 88, 35]);
  expect(isVerified(v)).toBe(true);
  expect(isVerified({ ...v, rules: [] })).toBe(false);
  expect(isVerified({ ...v, rules: [{ ...v.rules[0], source: { url: "" } }] })).toBe(false);
});
```
- [ ] **Step 3:** Run `npm test`. Expected: FAIL (module not found).
- [ ] **Step 4:** Write `lib/types.ts`, `lib/db.ts`, `lib/data/index.ts` and `lib/data/mock.ts`, plus stub routes that return mock data in the response shapes above (the verdict stub returns `{status:"unlocked", verdict, balance: 99}`).
- [ ] **Step 5:** Run `npm test`. Expected: PASS. `npm run dev` and `curl -XPOST localhost:3000/api/scan -d '{"url":"https://sample.example"}'` return two calls.
- [ ] **Step 6:** Commit and push: `git add -A && git commit -m "feat: shared contract, skeleton and mocks" && git push`. Tell the team to pull.

---

## Track A: data (Keenable + Claude)

### Task A1: Seed data from today's research (about 30 minutes)

Most demo data was already found and checked (see `research/` and `FINAL_PLAN.md` section 3). Turn it into seed files instead of searching again.

- [ ] `data/seed/calls.json`: five real calls (`FINAL_PLAN.md` section 7, must-have 2): EIC Smart Cities, CETP Heating & cooling, Business Finland Sprint Grant (`bf-sprint-grant`, keep Alex's id), EU Innovation Fund SME call IF26 (`if26-sme`), and DUT 2026 (closed), each with funder, rules-page URL, deadline (or `null`), amount, and `openings` (CETP 2022–2026 from `research/cetp-district-heating-winners.md`).
- [ ] `data/seed/odds.json`: EIC 453 → 88 → 35 and CETP 378 → 121 → 109 → 50, each with its source URL.
- [ ] `data/seed/winners.json`: the 35 EIC winners (from the PDF text in `research/eic-accelerator-winners-2026-nov.md`; mark the four `consumers-protection.org` websites as unverified), the CETP district-heating projects, and the Nordic national winners. Every row keeps `source_url`.
- [ ] `data/seed/documents.json`: the documents each call needs (EIC short and full proposal, interview; CETP pre-proposal and full proposal) with their sources, for the effort estimate.
- [ ] Rename the EIC mock to `eic-challenge-smart-cities`, add `cetp`, and keep `bf-sprint-grant` (now a real call) in `lib/data/mock.ts`. Update `tests/contract.test.ts`, which calls `buildVerdict("eic-accelerator", …)`. If Alex has already pushed `lib/data/live/known-calls.ts`, put the seed there instead of new files.
- [ ] At the **11:30 Keenable workshop**, ask them to enable Time Machine for our org (the 403 `request_id` helps) and confirm SELECT is called over MCP at `https://select.keenable.ai/mcp` with `X-API-Key`.
- [ ] Commit: `feat(data): seed calls, odds, winners from research`.

### Task A2: Keenable client + live scan

**Files:** Create `lib/keenable.ts`, `lib/llm.ts`, `lib/data/live/scan.ts`, `app/api/scan/route.ts` (replace stub). Test: `tests/scan.test.ts`

**Interfaces:**
- Consumes: `CompanyProfile`, `CallSummary`, `ScanResponse`, `PAID_KEYS` from Task 0.
- Produces:
```ts
// lib/keenable.ts
search(query: string, opts?: { maxResults?: number }): Promise<{ url: string; title: string; snippet: string }[]>
fetchPages(urls: string[]): Promise<{ url: string; content: string }[]>      // POST /v1/fetch
select(sql: string): Promise<Record<string, unknown>[]>                       // MCP tool "select"
timeMachineVersions(url: string): Promise<{ acquiredAt: string }[]>           // throws FeatureNotEnabled on 403
timeMachineFetch(urls: string[], asOf: string): Promise<{ url: string; content: string | null }[]>
// lib/llm.ts
extractJson<T>(prompt: string, schema: z.ZodType<T>): Promise<T>             // Claude, JSON only, validated
```

- [ ] **Step 1: Write the failing tests** in `tests/scan.test.ts`:
  - `rejects invalid url`: POST `/api/scan` with `{url:"not a url"}` and with `{url:"ftp://x.y"}` → 400, body `{error}`.
  - `no paid keys`: with `DATA_MODE=mock`, response JSON contains none of `PAID_KEYS`.
- [ ] **Step 2:** Run `npm test tests/scan.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. Base URL `https://api.keenable.ai`, header `X-API-Key`. Scan = `fetchPages([url])` → `extractJson` into `CompanyProfile` → `search` funder sites for matching calls (EU + Finland queries built from the profile) → `extractJson` into `CallSummary[]` with a one-line `fitReason`. Upsert each call into the `calls` table (id = a slug of funder + title); `buildVerdictLive` looks the call up there by id. Check request bodies against https://docs.keenable.ai/llms.txt.
- [ ] **Step 4:** Run tests (PASS). With `DATA_MODE=live`, `curl` the sample company URL and check that EIC Accelerator appears.
- [ ] **Step 5:** Commit: `feat(data): keenable client and live scan`.

### Task A3: Live verdict: rules, odds, winners

**Files:** Create `lib/data/live/verdict.ts`, `lib/data/score.ts`. Test: `tests/score.test.ts`

**Interfaces:**
- Consumes: `isVerified` from Task 0; the `calls` table filled by A2.
- Produces: `buildVerdictLive(callId: string, companyUrl: string): Promise<Verdict>`; in `score.ts`: `eurPerHour(amountEur: number | null, successRate: number | null, hours: number): number | null`.

- [ ] **Step 1: Write the failing tests** in `tests/score.test.ts`:
```ts
expect(eurPerHour(2_500_000, 35/453, 120)).toBe(1610);   // rounded to whole euros
expect(eurPerHour(null, 0.1, 100)).toBeNull();
expect(eurPerHour(100_000, null, 100)).toBeNull();
```
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement `score.ts`. Then `buildVerdictLive`: `fetchPages([rulesUrl])` + `extractJson` for the rules (SELECT is optional here), each rule with `source.quote` = the funder's exact words and a pass/fail/unclear status for this company. **Quote check** (Alex mentions `lib/data/verify.ts`; reuse it if pushed): `quoteInPage(quote, pageText)` compares after collapsing whitespace and lower-casing; a rule whose quote isn't on the page is dropped. Odds and winners come from `data/seed/` (A1); SELECT over the EIC PDF and CETP project pages replaces the seed if it works (should-have). Save each verdict in the `verdicts` table and winners in `winners`.
- [ ] Add to `tests/score.test.ts`: `quoteInPage` ignores whitespace and case differences, and rejects a quote that isn't in the page.
- [ ] **Step 4:** Run tests (PASS). Run live for `eic-challenge-smart-cities` with the sample company and check every rule has a real URL.
- [ ] **Step 5:** Commit: `feat(data): live verdict with rules, odds, winners`.

### Task A4: Winners like you + effort + recommendation

**Files:** Modify `lib/data/live/verdict.ts`. Test: extend `tests/score.test.ts`

- [ ] **Step 1: Failing test:** `recommendationFor(rules)` returns `dont_apply` if any rule is `fail`, `apply_with_fixes` if any is `unclear`, otherwise `apply`.
- [ ] **Step 2:** Implement `recommendationFor(rules: Rule[]): Recommendation` in `score.ts`. Run (PASS).
- [ ] **Step 3:** Lookalikes: one `extractJson` call comparing `CompanyProfile` with the winners list → `Lookalikes` with `summary` ("N of M were …", plus the pattern as advice, e.g. "all joined a research-institute-led consortium after a small national grant") and up to 3 `closest`, each keeping its `source`. Effort: from `data/seed/documents.json` with an hours rate per document type and a consortium multiplier → `Effort.hours` (midpoint) and one `drivers` line per document plus the range; the rates are our assumption and the card says so. For EIC, show the published estimates (120–500 h, unverified blog sources) as the range. Effective deadline (EIC): from the monthly short-proposal batches and the 4–6-week reply → `effectiveDeadline: { date: "2027-03-17", why, source }` (stated 20 Jan 2027 is out of reach as of 3 December). Headline is one sentence built from the recommendation and the weakest rule.
- [ ] **Step 4:** Live run on both demo calls. Commit: `feat(data): winners like you, effort, recommendation`.

### Task A5: Offline cache

- [ ] Run live scan + both verdicts for `SAMPLE_COMPANY_URL` and write them to `data/cache/scan.json`, `data/cache/verdict-eic-challenge-smart-cities.json` and `data/cache/verdict-cetp.json` (script: `npm run cache:demo`, `scripts/cache-demo.ts`).
- [ ] Check that `DEMO_OFFLINE=1 npm run dev` with wifi off still runs the whole flow. Commit: `feat(data): offline demo cache`.

### Task A6: calls that aren't open yet

- [ ] Fill `RecurringInfo` from the seeded `openings` (CETP has published call pages for 2022–2026), with `nextExpected` marked as derived. Show it on the call list ("Opened every year since 2022, next ~June 2027").
- [ ] Only if Time Machine is enabled by 13:00: `timeMachineVersions(call.url)` → `timeMachineFetch` for 1–2 past captures as extra proof. On `FeatureNotEnabled`, keep the seeded version.
- [ ] Commit: `feat(data): recurring calls via time machine`.

---

## Track B: payments + hosting (CREEM + Verda)

### Task B1: CREEM spike (15 minutes max)

- [ ] In the CREEM test dashboard, create products `p1` (€5), `p10` (€40) and `p50` (€150) as one-time payments, and put their ids in `.env.local`. Create the webhook endpoint later (B5) and keep the test webhook secret.
- [ ] With the test key, create a credit account for a test customer, `credit` 1, `debit` 1, `reverse` the debit, and read `balance` and `entries` with curl, to confirm the calls in `PROJECT_CONTEXT.md`. **If this doesn't work by 12:00**, implement the same `ledger.ts` functions over a SQLite `ledger` table instead and tell the team; checkout and webhook stay on CREEM. Check whether a product can carry the **customer credits add-on** (then CREEM grants credits on purchase by itself). Ask CREEM staff to switch on the **Agentic Marketplace** for the test store.

### Task B2: CREEM credits wrapper + paywalled verdict route

**Files:** Create `lib/credits/ledger.ts`, `app/api/calls/[id]/verdict/route.ts` (replace stub), `app/api/credits/route.ts`. Test: `tests/ledger.test.ts`, `tests/verdict-route.test.ts`

**Interfaces:**
- Consumes: `buildVerdict` from `lib/data/index.ts`, `isVerified` from `lib/data/score.ts`, `VerdictResponse`, `PAID_KEYS`.
- Produces:
```ts
// all async; CREEM base CREEM_API_BASE, header x-api-key; amounts are strings ("1")
ensureAccount(userId: string, creemCustomerId: string): Promise<string>        // creates the CREEM credit account once, stores it in creem_accounts
balance(userId: string): Promise<number>                                        // 0 when the user has no CREEM account yet
grant(userId: string, credits: number, idemKey: string, reference: string): Promise<void>   // POST …/credit
debit(userId: string, idemKey: string, reference: string): Promise<{ txnId: string }>        // POST …/debit; insufficient_balance → throws InsufficientCredits
refund(userId: string, txnId: string): Promise<void>                            // POST …/reverse {transaction_id}; idempotent in CREEM
```
The verdict route body is `{ companyUrl: string }`. Debit key: `unlock:${userId}:${callId}:${companyUrl}`.

- [ ] **Step 1: Write the failing tests:**
  - ledger (mock `fetch`): `grant sends idempotency_key and amount as string`; `debit maps insufficient_balance to InsufficientCredits`; `refund calls reverse with the debit's transaction id`; `balance is 0 without an account`.
  - route (mock `buildVerdict`): `balance 0 → 402 insufficient_credits, no paid keys`; `balance 1 + verified → 200 unlocked, balance 0`; `second unlock of same triple is free` (balance stays 0, same verdict returned from the `verdicts` table); `unverified verdict → 200 refunded, balance 1, no paid keys`; `buildVerdict throws → 503 error, balance 1`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Order inside the route: already in `unlocks` → return the stored verdict; else `debit` (idemKey = the debit key above, so a double click is one debit in CREEM) → `buildVerdict` (timeout 60 s) → if `!isVerified` → `refund(txnId)` and return `refunded`; else insert into `unlocks` with `debit_txn_id` and return `unlocked`. Any throw after the debit → `refund(txnId)` and return 503.
- [ ] **Step 4:** Run (PASS). Commit: `feat(payments): creem credits and paywalled verdict`.

### Task B3: Checkout + webhook

**Files:** Create `lib/creem.ts`, `app/api/checkout/route.ts`, `app/api/webhooks/creem/route.ts`. Test: `tests/webhook.test.ts`

**Interfaces:**
```ts
createCheckout(pack: Pack, userId: string): Promise<{ checkoutUrl: string; checkoutId: string }>
  // POST {CREEM_API_BASE}/v1/checkouts {product_id, request_id: `${userId}:${pack}:${Date.now()}`,
  //   success_url: `${APP_URL}/api/checkout/confirm`, metadata: { userId, pack }} → response.checkout_url
getCheckout(checkoutId: string): Promise<{ status: string; metadata: { userId: string; pack: Pack } }>
  // GET {CREEM_API_BASE}/v1/checkouts?checkout_id=...
verifySignature(rawBody: string, signature: string | null, secret: string): boolean
grantForCheckout(checkoutId: string, userId: string, pack: Pack): { applied: boolean }
  // ensureAccount(userId, event.object.order.customer) then grant(userId, PACKS[pack].credits, `grant:${checkoutId}`, checkoutId)
  // (skip the grant if B1 found that the product's customer-credits add-on already grants them)
```

- [ ] **Step 1: Write the failing tests:** `bad signature → 401, balance unchanged`; `checkout.completed with metadata {userId:"demo", pack:"p10"} → 200, balance +10`; `same event id twice → balance +10 once` (`webhook_events`); `grant is idempotent on checkout id` (a new event id for the same checkout adds nothing); `other event types → 200, no change`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Read the raw body with `await req.text()` before parsing. Checkout id is `event.object.id`, metadata is `event.object.metadata`.
- [ ] **Step 4:** Run (PASS). Commit: `feat(payments): creem checkout and webhook`.

### Task B4: Return-page fallback (works without the webhook)

**Files:** Create `app/api/checkout/confirm/route.ts`. Test: extend `tests/webhook.test.ts`

- [ ] **Step 1: Failing tests** (mock `getCheckout`): `completed checkout → grant, redirect to /checkout/return?ok=1`; `pending → no grant, redirect ?ok=0`; `confirm after webhook adds nothing`.
- [ ] **Step 2:** Implement: read `checkout_id` from the query string (check in the CREEM test flow that this is the parameter name CREEM appends to `success_url`), `getCheckout`, and if `status === "completed"` call `grantForCheckout`. Run (PASS).
- [ ] **Step 3:** Test with a real CREEM test card on localhost: buy `p1`, return, balance shows 1. Commit: `feat(payments): confirm checkout on return`.

### Task B5: Host on Verda (target 14:00)

**Files:** Create `deploy/Caddyfile`, `deploy/README.md`

- [ ] Create a Verda CPU instance (Ubuntu). Install Node 22, git and Caddy. Clone the repo, `npm ci && npm run build`, and run `npm start` with pm2 on port 3000.
- [ ] HTTPS for the webhook: `deploy/Caddyfile` = `<public-ip-with-dashes>.sslip.io { reverse_proxy localhost:3000 }`, which gets an automatic certificate. Set `APP_URL` to that https URL.
- [ ] In the CREEM test dashboard, set the webhook URL to `https://…/api/webhooks/creem`. Buy `p1` with a test card on the hosted app, and check the balance goes up via the webhook (`webhook_events` has the row).
- [ ] Write `deploy/README.md`: steps, and why Verda (public URL for the CREEM webhook, EU-hosted). This becomes the Verda challenge summary. Commit: `chore(deploy): verda hosting`.

### Task B6 (stretch, after 14:30): agent access

- [ ] Only if everything above works: `POST /api/v1/verdict` with header `x-api-key: <demo agent key>`, which debits the same CREEM credit account. If CREEM switched on the Agentic Marketplace, list the credit pack there (category `credits`) so agents can buy credits themselves. Otherwise keep it as a pitch line.

---

## Track C: frontend + pitch

### Task C1: Sample company site (Lovable, about 15 minutes)

- [ ] Pick a name and check that no real company uses it. Paste the Lovable prompt (from the team chat), publish, and put the URL in `.env.local` as `SAMPLE_COMPANY_URL` and in `PROJECT_CONTEXT.md`. The footer must say it's a sample company made for a hackathon demo.

### Task C2: Scan screen

**Files:** `app/page.tsx`. Consumes `POST /api/scan` → `ScanResponse`.

- [ ] URL input with a "Check grants" button and a loading state (scans can take 10–30 s, so show progress text such as "Reading website… Searching funders…"). Show the company profile (name, country, stage, sector) and a list of `CallSummary` (title, funder, deadline, amount, `fitReason`, plus a "recurring" badge if present). Each item links to `/calls/[id]?company=<url>`. A 400 shows the error message inline.
- [ ] Check in the browser against mocks. Commit: `feat(ui): scan screen`.

### Task C3: Verdict card, locked and unlocked

**Files:** `app/calls/[id]/page.tsx`, `components/verdict/*`. Consumes `POST /api/calls/[id]/verdict` → `VerdictResponse` and `GET /api/credits`.

- [ ] Locked: call title, funder, deadline, a list of what's inside (rules, odds, winners like you, effort), the balance, and an "Unlock for 1 credit" button. 402 → "Buy credits" link to `/credits`. `refunded` → "We couldn't verify this verdict, your credit was refunded". `error` → retry button.
- [ ] Unlocked, top to bottom: recommendation badge + headline + € per hour; `RulesList` (✓ / ✗ / ? with the quote and source link); `OddsFunnel` (Applied → Interviewed → Funded with numbers and rate); `Lookalikes` (summary + closest winners with links); `EffortBox` (hours + drivers). Every source opens in a new tab.
- [ ] Disable the unlock button while the request is in flight (Review Focus 2). Commit: `feat(ui): verdict card`.

### Task C4: Credits page + return page

- [ ] `/credits`: three packs from `PACKS` (show "€4 per check" on `p10` and "€3 per check" on `p50`), the line "Can't verify it? Your credit comes back.", and the **usage table** below: balance and every CREEM entry (credit, debit, reverse) from `GET /api/credits` → `CreditsResponse`. Clicking one → `POST /api/checkout` → `window.location = checkoutUrl`. `/checkout/return?ok=1|0`: success or "payment still processing" with a refresh button, plus a link back to the last call.
- [ ] Commit: `feat(ui): credits and return pages`.

### Task C5: Integration pass (13:30, with A and B)

- [ ] With `DATA_MODE=live`, run the whole demo: paste the sample URL → calls → EIC Accelerator → unlock (402) → buy `p10` with a test card → return → unlock → card. Fix what breaks. Then repeat with `DEMO_OFFLINE=1`.

### Task C6: Submission (from 16:00)

- [ ] 2-minute video (screen recording of the demo flow, voice-over with the pitch line "Eligibility tells you if you can apply. Past winners tell you if you should."). Upload to YouTube.
- [ ] `README.md`: what it does, how to run it (`npm i`, `.env.local`, `npm run dev`, `DEMO_OFFLINE=1`), the sponsor tools used, and credits for libraries, APIs and models.
- [ ] Submit by **17:45**: video link, short description, repo link. Post the Verda summary (`deploy/README.md`) in Verda's Discord channel.
- [ ] Pitch (1:30): follow the demo script in `FINAL_PLAN.md` section 6. Add the EUnita side-by-side slide (screenshot `research/eunita-check/11-matcher-report-part1.jpg` against our EIC card). Prepare for Q&A: data sources, what happens when no source is found, agent access.
