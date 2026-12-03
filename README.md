# Grant Verdict

**Eligibility tells you if you can apply. Past winners tell you if you should.**

A grant consultant pastes a startup's website and gets a free list of funding calls that fit, open now or expected to reopen. One CREEM credit opens the verdict card for one call, with a source for every claim. A check costs €5 on its own, €4 in the 10-pack and €3 in the 50-pack.

Built at the Arctic Express Ground Hack on 3 December 2026 by Alex ([@AleksandrPolitov](https://github.com/AleksandrPolitov)), Koko ([@kokorosf](https://github.com/kokorosf)) and Oliver ([@oliraff](https://github.com/oliraff)).

## Try it

The live demo is at **https://95-216-229-241.sslip.io**. CREEM runs in test mode, so no real money moves, and everyone who opens the demo shares one test wallet.

1. Paste the sample company's website, `https://kokorosf.github.io/kaukovahti/`, and click **Check grants**. [Kaukovahti](https://kokorosf.github.io/kaukovahti/) is fictional, made for this demo, and its results open at once from a cache.
2. Open a call and click **Unlock for 1 credit**. If the wallet is empty, buy a pack: CREEM's test checkout takes the card `4111 1111 1111 1111` with any future expiry date and any CVC, then brings you back to the open verdict.
3. Paste any other startup's website. It's read live: a scan takes about half a minute and a verdict up to about a minute. The demo allows 30 live scans and 15 live verdicts an hour.
4. See what it would have said on a past date: pick 15 April 2026 in the date box next to **Check grants** and paste `https://carbonaide.com/`. The EIC Accelerator is among its calls; Carbonaide won it in the round announced on 16 November 2026. Everything is read from Keenable Time Machine copies captured before that day.
5. Connect an AI agent to the same tools: `claude mcp add --transport http grant-verdict https://95-216-229-241.sslip.io/api/mcp` (see [Agent access](#agent-access)).

## What the verdict card shows

- **Verdict:** apply, apply with fixes, or don't apply yet.
- **Rules:** each eligibility rule quoted word for word from the funder's page and marked pass, fail or unclear for this company. Each rule links to its source.
- **Ask your client:** for every rule the website can't settle, the question to ask. The answers update the verdict live. A written answer is checked against the rule's own words, and the card keeps showing what the verdict was before the answers.
- **Odds:** last round's funnel (applied → interviewed → funded).
- **Winners like you:** the closest past winners, with sources.
- **Effort:** the estimated hours with the working shown, the effective deadline and the expected € per hour of writing.
- **What changed** since the call's previous edition.

Paid fields never leave the server before a credit is taken. Every claim in a verdict carries a source URL, or it's marked unclear. If a verdict can't be verified against the funder's pages, the credit is refunded automatically.

## Who pays, and why

The first customers are small grant consultancies, then incubators. A consultancy screens every startup before taking it on, and that screening is unpaid or sold cheaply: a free first consultation is common, and one consultancy sells a quick pre-study for €490 to €990. A €5 check is about 2.5 minutes of a consultant billing €120 an hour. We sell only the check, never the application writing, so consultants don't feed a competitor. The evidence behind these figures is in [`FINAL_PLAN.md`](FINAL_PLAN.md), section 2.

## Does it hold up?

| Question | Result | Report |
|---|---|---|
| Are the odds right? | Before each of 9 past EIC and DUT rounds, the odds the card would have shown were on average 2.3 percentage points from the actual result (largest gap 4.4). | [`backtest-odds.md`](research/backtest-odds.md) |
| Does it stop winners? EIC Accelerator, read as of 15 April 2026 with Keenable Time Machine | It stopped none of 28 later winners and 9 of 13 companies that shouldn't qualify. None of the 45 pages it read was captured after that date. | [`backtest-eic-2026.md`](research/backtest-eic-2026.md) |
| Does it work for another funder? EIT Urban Mobility, pages as captured on 20 November 2025 | It blocked 0 of 6 winners, 10 of 10 of the previous year's winners (the call excludes them), 2 of 2 large companies and 1 of 2 companies outside the EU. | [`backtest-eit-2026.md`](research/backtest-eit-2026.md) |
| What about near misses? EIC Seal of Excellence companies | They look to the card the same as the winners did. The card screens eligibility and shows the real odds; it doesn't predict the jury. | [`backtest-seal.md`](research/backtest-seal.md) |
| Are the quotes real? The 33 rules on the 5 cached demo verdicts | 33 of 33 quotes are word for word on the funder's page. An independent model agreed with 31 of 33 pass, fail or unclear calls. | [`audit-rules.md`](research/audit-rules.md) |
| Is it consistent? | Run again, the recommendation matched for 6 of 6 company and call pairs, and 34 of 37 rules kept their status. | [`consistency.md`](research/consistency.md) |
| Can the written-answer check be trusted? | 19 of 19 written client answers were judged as expected, including 3 traps. | [`opus-answer-check-eval.md`](research/opus-answer-check-eval.md) |

## How it works

| Step | What happens | Sponsor tools |
|---|---|---|
| Scan (free) | Reads the company's website, then searches funders' own pages for matching calls, including each country's official grant registries. Calls whose rules exclude the company are dropped. | Keenable search and fetch, Claude |
| Company pages (free) | The front page lists the companies the workspace added. Each has a page with its calls and what changed since the last check, and it's checked again by itself when the list is more than a day old. | Keenable, Claude |
| Time Machine (optional date) | Pick a past date next to **Check grants**, and everything is read from Keenable Time Machine copies captured before that day: the website, the registries, the funders' pages and the paid verdict. A dated check is kept apart from today's, with its own company page, unlocks and refunds. It needs a Keenable key with Time Machine switched on. | Keenable Time Machine |
| Verdict (1 credit) | Takes one credit, then reads the call's rules, last round's results and past winners. It checks every quote against the page it links to and refunds the credit if the verdict can't be verified. It also checks company registers, public financials and news for facts like headcount, revenue and earlier funding, each with its link and date. Past winners' profiles come from a table built ahead with Keenable SELECT (`scripts/winners-table.ts`). | CREEM Customer Credits (debit, reverse); Keenable search, fetch and Time Machine; Claude |
| Client answers (free on a paid card) | Claude Opus reads a written client answer against the rule's quoted words and marks the rule pass, fail or unclear. The same answer twice gets the first judgement. | Claude |
| Buy credits | Packs through CREEM's hosted checkout. See [Payments](#payments). | CREEM checkouts, webhooks, refunds and customer portal |
| Usage page | Balance and history, read live from CREEM's credit ledger. | CREEM Customer Credits |
| Workspace | The agency's credits are one CREEM credit account. Consultants get optional monthly limits, and every paid verdict is logged against the person who opened it. Only the manager changes limits, adds consultants or buys credits. There's no login: the page picks who you act as. | CREEM Customer Credits |
| Watch this call | A daily monitor on the call page, plus a search monitor for the call's next edition. | Keenable Monitors |
| Agent access | An MCP server for AI agents. See [Agent access](#agent-access). | CREEM (Customer Credits, Agentic Marketplace), Keenable |
| Hosting | A Verda CPU instance with Caddy (HTTPS) and pm2. See [`deploy/README.md`](deploy/README.md). | Verda |

### Payments

- Packs of 1, 10 or 50 checks cost €5, €40 and €150, VAT included, through a CREEM hosted checkout.
- The signed `checkout.completed` webhook adds the credits once. The return page is a fallback that works without the webhook and never adds them twice.
- With no credits, "Buy and unlock" brings the buyer back to the call and opens the verdict.
- A pack refunded or charged back at CREEM (`refund.created`, `dispute.created`) has its unspent credits taken back.
- "Invoices and receipts" on the usage page opens the buyer's CREEM customer portal, only from the browser that paid.
- Every webhook's signature is checked, and each event is processed once.

### Agent access

- `/api/mcp` is an MCP server with the tools `find_calls` (free), `get_verdict` (1 credit), `buy_credits`, `watch_call` and `get_balance`. Agents pay through the same paywall as the web app: credit first, verdict second, refund if the verdict can't be verified.
- Locally: `claude mcp add --transport http grant-verdict http://localhost:3000/api/mcp`. Add `--header "x-api-key: $AGENT_API_KEY"` when `AGENT_API_KEY` is set. Such an agent acts as the workspace's AI agent member and spends the workspace's credits.
- Built for CREEM's Agentic Marketplace: an agent that buys the 10-check pack there gets its own key and wallet, buying again tops it up, and a full refund switches the key off. It's built and tested; it goes live once CREEM switches on the Marketplace, which is invitation-only, for our store. See [`deploy/marketplace.md`](deploy/marketplace.md).

## Run it locally

```sh
npm install                            # Node 22
cp .env.example .env.local             # fill in the keys you have
npm run dev                            # http://localhost:3000
npm test                               # vitest: credit ledger, paywall, webhook, refunds (fake CREEM, in-memory database)
npx next typegen && npx tsc --noEmit   # type check
```

Where the data comes from:

| Setting | What runs | Needs |
|---|---|---|
| `DATA_MODE=mock` (the default) | Built-in mock data | Nothing |
| `DEMO_OFFLINE=1` (same as `DATA_MODE=offline`) | Replays the cached results for the sample company from `data/cache/` | Nothing, not even a network |
| `DATA_MODE=hybrid` (the live demo) | Replays the sample company from the cache and reads any other website live, capped per hour by `LIVE_SCANS_PER_HOUR` (default 30) and `LIVE_VERDICTS_PER_HOUR` (default 15) | The same as live |
| `DATA_MODE=live` | Reads the web live | `KEENABLE_API_KEY`, and either `ANTHROPIC_API_KEY` or a local Claude CLI |

- Claude: `LLM_BACKEND=cli` uses the Claude Code CLI you're signed in to (development), and `LLM_BACKEND=api` uses `ANTHROPIC_API_KEY` (hosting). Left empty, it's `api` when the key is set, otherwise `cli`.
- Payments need the CREEM test-mode keys and product ids listed in `.env.example`. To receive webhooks on localhost, run `creem listen --forward-to http://localhost:3000/api/webhooks/creem`.
- Without a connection to CREEM (bad wifi), `CREEM_OFFLINE=1` switches unlocks to an offline demo ledger in SQLite, with 10 credits per wallet. Buying is paused and nothing is synced to CREEM.
- For a fresh wallet, set a new `DEMO_USER_ID`. It's a new CREEM credit account, with balance 0, an empty history and every verdict locked.
- [`.env.example`](.env.example) lists every setting, with its default.

### Scripts

Run each with `npx tsx --env-file=.env.local scripts/<name>.ts`. The backtests need Keenable Time Machine.

| Script | What it does | Results in |
|---|---|---|
| `npm run cache:demo -- <website> [callId ...]` | Runs the live scan and verdicts for a company and saves them for the offline demo | `data/cache/` |
| `winners-table.ts <callId>` | Profiles a call's past winners from their own sites with Keenable SELECT (about a minute per call) | `data/winners/` |
| `backtest-odds.ts` | The odds shown before each past round against the actual result | `research/backtest-odds.md` |
| `backtest.ts` | EIC winners against companies that shouldn't qualify, read as of 15 April 2026 | `research/backtest-eic-2026.md` |
| `backtest-eit.ts` | The same on a second funder, EIT Urban Mobility | `research/backtest-eit-2026.md` |
| `backtest-seal.ts` | Near misses: companies with the EIC Seal of Excellence | `research/backtest-seal.md` |
| `audit-rules.ts` | Re-reads every quoted rule on the cached verdicts and has an independent model check its status | `research/audit-rules.md` |
| `consistency.ts` | Runs the same verdicts again and compares them | `research/consistency.md` |
| `eval-answer-judge.ts` | Checks the written-answer judge on real rules (about 19 Claude Opus calls) | `research/opus-answer-check-eval.md` |
| `marketplace-review.ts <server>` | CREEM's Agentic Marketplace review test, run against one of our servers | [`deploy/marketplace.md`](deploy/marketplace.md) |

### API

| Route | What it does |
|---|---|
| `POST /api/scan` | The free scan: the calls that fit a website. An optional `asOf` date (`YYYY-MM-DD`) runs it on Time Machine copies |
| `GET /api/projects`, `GET /api/projects/<id>` | The workspace's companies; one company and its calls |
| `GET /api/calls/<id>/verdict` | The verdict if it's paid for, otherwise `locked`. Never takes a credit |
| `POST /api/calls/<id>/verdict` | Unlocks: takes one credit (402 without one), unless this call and company are already paid for |
| `POST /api/calls/<id>/answer` | Checks a written client answer against a rule, on a paid verdict, for free |
| `GET`, `POST /api/calls/<id>/watch` | Starts watching a call with Keenable Monitors, and returns the monitors and any updates |
| `POST /api/checkout`, `GET /api/checkout/confirm` | Starts a CREEM checkout; the return page, which grants the credits once even without the webhook |
| `GET /api/credits`, `GET /api/credits/invoices` | Balance and history from CREEM's ledger; the buyer's CREEM customer portal |
| `POST /api/webhooks/creem` | CREEM's webhooks, including the Agentic Marketplace's grant requests |
| `GET /api/workspace`, `POST /api/workspace/members`, `PATCH /api/workspace/members/<id>`, `POST /api/workspace/acting-as` | Members, monthly limits and usage, and who you act as |
| `/api/mcp` | The MCP server for agents |
| `GET /api/agent/me`, `GET /api/agent/balance` | A marketplace agent's key check and balance |

## What's in this repository

| Path | What's there |
|---|---|
| `app/` | Pages and API routes (Next.js App Router) |
| `components/` | The interface |
| `lib/` | Shared types (`lib/types.ts`), the data pipeline (`lib/data/`), credits and the paywall (`lib/credits/`), the CREEM and Keenable clients, agent keys and the workspace |
| `data/cache/`, `data/winners/` | The sample company's cached results; past-winner tables |
| `tests/` | vitest suites, run against a fake CREEM |
| `scripts/` | The cache script, backtests and checks listed above |
| `deploy/` | Hosting on Verda (also our Verda challenge write-up), deploy scripts, the Agentic Marketplace listing |
| `research/` | Evidence: backtests, audits, sources, a competitor check, the judges' Q&A and the video script |
| `FINAL_PLAN.md` | The team's build plan, written at 11:40 on the day |
| `PITCH.md` | The 90-second pitch and the stage checklist |
| `alexidea.md`, `kokoideas.md`, `oliverplan.md` | The morning's idea files, merged into the plan |
| `CLAUDE.md`, `AGENTS.md` | Instructions for coding agents |

## Credits

**Sponsor APIs:**
- [Keenable](https://keenable.ai): search, fetch, SELECT, Time Machine and Monitors.
- [CREEM](https://creem.io): checkouts, webhooks, the customer portal and the Customer Credits API, in test mode. Agent access is built for its Agentic Marketplace.
- [Verda](https://verda.com): CPU instance hosting.

**Model:** [Claude](https://www.anthropic.com/claude) by Anthropic, through the Anthropic API (`@anthropic-ai/sdk`) or the Claude Code CLI. The default model is `claude-sonnet-5-5` (`ANTHROPIC_MODEL`); the cached verdicts the hosted demo serves were made with it through the Claude Code CLI, and the hosted demo reads other websites live with `claude-opus-5-5`. Written client answers are judged by `claude-opus-5-5` (`ANTHROPIC_JUDGE_MODEL`).

**Open-source libraries:** [Next.js](https://nextjs.org), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com), [Base UI](https://base-ui.com), [Lucide](https://lucide.dev), [class-variance-authority](https://github.com/joe-bell/cva), [tw-animate-css](https://github.com/Wombosvideo/tw-animate-css), [cn](https://github.com/shadcn-ui/cn), [better-sqlite3](https://github.com/WiseLibs/better-sqlite3), [Zod](https://zod.dev), [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk), [tsx](https://tsx.is), [Vitest](https://vitest.dev), [TypeScript](https://www.typescriptlang.org) and [ESLint](https://eslint.org).

**Fonts:** [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), both under the SIL Open Font License, loaded through `next/font`.

**On the server:** [Caddy](https://caddyserver.com), [pm2](https://pm2.keymetrics.io) and [sslip.io](https://sslip.io).

**Data:** funders' public web pages (for example the EIC, Business Finland, CETP and DUT), read through Keenable. Each claim links to the page it came from. Grant Verdict is guidance, not legal advice: the official call documents prevail.
