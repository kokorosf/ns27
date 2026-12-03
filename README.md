# Grant Verdict

**Eligibility tells you if you can apply. Past winners tell you if you should.**

A grant consultant pastes a startup's website and gets a free list of funding calls that fit, open now or expected to reopen. One CREEM credit (about €5) opens the **verdict card** for one call:

- **Verdict:** apply, apply with fixes, or don't apply yet.
- **Rules:** each eligibility rule quoted word for word from the funder's page and marked pass, fail or unclear for this company. Each rule links to its source.
- **Ask your client:** for every rule the website can't settle, the question to ask. The answers update the verdict live.
- **Odds:** last round's funnel (applied → interviewed → funded).
- **Winners like you:** the closest past winners, with sources.
- **Effort:** the estimated hours with the working shown, the effective deadline and the expected € per hour of writing.
- **What changed** since the call's previous edition.

**Does it hold up?** Before each of 9 past EIC and DUT rounds, the odds the card would have shown were on average 2.3 percentage points from the actual result. Checked as of April 2026 with Keenable Time Machine, the card never stopped a later EIC winner, and it stopped most companies that couldn't qualify. See [`research/backtest-odds.md`](research/backtest-odds.md) and [`research/backtest-eic-2026.md`](research/backtest-eic-2026.md).

If a verdict can't be verified against the funder's pages, the credit is refunded automatically. An AI agent can find calls, buy credits and open verdicts through the same API.

Built at the Arctic Express Ground Hack on 3 December 2026 by Alex ([@AleksandrPolitov](https://github.com/AleksandrPolitov)), Koko ([@kokorosf](https://github.com/kokorosf)) and Oliver ([@oliraff](https://github.com/oliraff)).

- **Live demo:** https://95-216-229-241.sslip.io. The sample company opens at once from a cache; any other startup's website is read live, up to 30 scans and 15 verdicts an hour. CREEM runs in test mode: pay with test card `4111 1111 1111 1111`, any future expiry date and any CVC.
- **Sample company:** [Kaukovahti](https://kokorosf.github.io/kaukovahti/). It's fictional, made for this demo.

## How it works

| Step | What happens | Sponsor tools |
|---|---|---|
| Scan (free) | Reads the company website, searches funders' own pages for matching calls, and drops calls whose rules exclude the company | Keenable search and fetch, Claude |
| Verdict (1 credit) | Takes one credit, then reads the call's rules, last round's results and past winners. It checks every quote against the page it links to and refunds the credit if the verdict can't be verified | CREEM Customer Credits (debit, reverse), Keenable search, fetch and Time Machine, Claude. Past winners' profiles come from a table built ahead with Keenable SELECT (`scripts/winners-table.ts`) |
| Buy credits | Packs of 1, 10 or 50 checks (€5, €40, €150, VAT included) through a CREEM hosted checkout. The signed `checkout.completed` webhook adds the credits once; the return page is a fallback that never adds them twice. With no credits, "Buy and unlock" brings the buyer back to the call and opens the verdict. A pack refunded or charged back at CREEM (`refund.created`, `dispute.created`) has its unspent credits taken back. "Invoices and receipts" on the usage page opens the buyer's CREEM customer portal, only from the browser that paid. | CREEM checkouts, webhooks, refunds and customer portal |
| Usage page | Balance and history, read live from CREEM's credit ledger | CREEM Customer Credits |
| Watch this call | A daily monitor on the call page, plus a search monitor for the call's next edition | Keenable Monitors |
| Agent access | An MCP server at `/api/mcp` with the tools `find_calls`, `get_verdict` (1 credit), `buy_credits`, `watch_call` and `get_balance`. Agents that buy the pack in the Creem Marketplace get their own key and wallet ([deploy/marketplace.md](deploy/marketplace.md)) | CREEM (Customer Credits, Agentic Marketplace), Keenable |
| Hosting | A Verda CPU instance with Caddy (HTTPS) and pm2. See [`deploy/README.md`](deploy/README.md) | Verda |

Paid fields never leave the server before a credit is taken. Every claim in a verdict carries a source URL, or it's marked unclear.

## Run it locally

```sh
npm install                     # Node 22
cp .env.example .env.local      # fill in the keys you have
npm run dev                     # http://localhost:3000
npm test                        # vitest: credit ledger, paywall, webhook, refunds
```

- `DATA_MODE=mock` (the default) runs on built-in mock data, with no keys.
- `DEMO_OFFLINE=1` replays the cached results for the sample company from `data/cache/`, with no network.
- `DATA_MODE=hybrid` (the live demo) replays the sample company from the cache and reads any other website live, capped per hour by `LIVE_SCANS_PER_HOUR` and `LIVE_VERDICTS_PER_HOUR`.
- `DATA_MODE=live` reads the web live. It needs `KEENABLE_API_KEY` and either `ANTHROPIC_API_KEY` or a local Claude CLI.
- Payments need the CREEM test-mode keys and product ids listed in `.env.example`. To receive webhooks on localhost, run `creem listen --forward-to http://localhost:3000/api/webhooks/creem`.

## Credits

**Sponsor APIs:**
- [Keenable](https://keenable.ai): search, fetch, SELECT, Time Machine and Monitors.
- [CREEM](https://creem.io): checkouts, webhooks and the Customer Credits API, in test mode.
- [Verda](https://verda.com): CPU instance hosting.

**Model:** [Claude](https://www.anthropic.com/claude) by Anthropic, through the Anthropic API (`@anthropic-ai/sdk`) or the Claude Code CLI. The default model is `claude-sonnet-5-5` (`ANTHROPIC_MODEL`); the cached verdicts the hosted demo serves were made with it through the Claude Code CLI, and the hosted demo reads other websites live with `claude-opus-5-5`.

**Open-source libraries:** [Next.js](https://nextjs.org), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com), [Base UI](https://base-ui.com), [Lucide](https://lucide.dev), [class-variance-authority](https://github.com/joe-bell/cva), [tw-animate-css](https://github.com/Wombosvideo/tw-animate-css), [cn](https://github.com/shadcn-ui/cn), [better-sqlite3](https://github.com/WiseLibs/better-sqlite3), [Zod](https://zod.dev), [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk), [tsx](https://tsx.is), [Vitest](https://vitest.dev), [TypeScript](https://www.typescriptlang.org) and [ESLint](https://eslint.org).

**Fonts:** [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), both under the SIL Open Font License, loaded through `next/font`.

**On the server:** [Caddy](https://caddyserver.com), [pm2](https://pm2.keymetrics.io) and [sslip.io](https://sslip.io).

**Data:** funders' public web pages (for example the EIC, Business Finland, CETP and DUT), read through Keenable. Each claim links to the page it came from. Grant Verdict is guidance, not legal advice: the official call documents prevail.
