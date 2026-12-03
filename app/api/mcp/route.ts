import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import * as z from "zod/v4";
import { createCheckout } from "@/lib/creem";
import { balance } from "@/lib/credits/ledger";
import { unlockVerdict } from "@/lib/credits/unlock";
import { scanCompany } from "@/lib/data";
import { PACKS, type Verdict } from "@/lib/types";
import { watchCall } from "@/lib/watch";
import { agentId } from "@/lib/workspace";
import { mcpCaller } from "@/lib/agents";
import { verdictSummary } from "@/lib/data/score";

// Agent access (track B6): an MCP server any AI assistant can connect to.
//   find_calls   free     the call list for a company website
//   get_verdict  1 credit the sourced verdict; same paywall and refunds as the web app
//   buy_credits  free     a CREEM checkout link the agent hands to its human owner
//   get_balance  free     remaining credits
// get_verdict calls unlockVerdict (lib/credits/unlock.ts), the same function as the web route, so the money rules
// (free re-open, 402, refund when unverified or on error) can't drift. The agent spends the demo user's credits, or, with
// a key bought in the Creem Marketplace (x-api-key: gv_…, lib/agents.ts), its own wallet.
//
// Connect: claude mcp add --transport http grant-verdict http://localhost:3000/api/mcp --header "x-api-key: $AGENT_API_KEY"
// AGENT_API_KEY in .env.local protects the endpoint; without it the endpoint is open (local development only).

export const maxDuration = 150;

/** Who the tools act for: the demo workspace's AI agent member, or a marketplace agent with its own wallet. */
type Caller = { userId: string; marketplace: boolean };

const text = (t: string, structured?: Record<string, unknown>) => ({
  content: [{ type: "text" as const, text: t }],
  ...(structured ? { structuredContent: structured } : {}),
});

function buildServer(c: Caller): McpServer {
  const server = new McpServer({ name: "grant-verdict", version: "0.1.0" });

  server.registerTool(
    "find_calls",
    {
      title: "Find funding calls for a company",
      description:
        "Free. Reads a company's website and returns open (or soon reopening) public funding calls that fit it, with ids to pass to get_verdict.",
      inputSchema: { website: z.string().describe("The company's website, e.g. https://example.com") },
    },
    async ({ website }) => {
      const url = normaliseUrl(website);
      if (!url) return { ...text("That doesn't look like a web address. Include the domain, e.g. example.com."), isError: true };
      let data;
      try {
        data = await scanCompany(url);
      } catch (err) {
        return { ...text(`Couldn't read that website: ${err instanceof Error ? err.message : "unknown error"}`), isError: true };
      }
      const lines = data.calls.map(
        (c) =>
          `- ${c.id}: ${c.title} (${c.funder})${c.deadline ? `, deadline ${c.deadline}` : ""}${
            c.amountEur ? `, up to €${c.amountEur.toLocaleString("en")}` : ""
          }${c.recurring?.nextExpected ? `, not open now, expected ${c.recurring.nextExpected}` : ""}. ${c.fitReason}`,
      );
      return text(
        `${data.company.name} (${[data.company.country, data.company.sector].filter(Boolean).join(", ")})\n` +
          `${data.calls.length} calls fit${data.checked != null ? ` (${data.checked} checked)` : ""}:\n${lines.join("\n")}\n\n` +
          `Each verdict costs 1 credit (refunded if it can't be verified). Call get_verdict with a call id and the same website.`,
        { company: data.company, calls: data.calls },
      );
    },
  );

  server.registerTool(
    "get_verdict",
    {
      title: "Get the sourced verdict for one call",
      description:
        "Costs 1 credit. Should this company apply to this call? Returns each eligibility rule quoted from the funder with pass/fail/unclear, last round's odds, past winners like this company and the effort. If the verdict can't be verified against the funder's pages, the credit is refunded. Opening the same call for the same company again is free.",
      inputSchema: {
        call_id: z.string().describe("A call id from find_calls"),
        website: z.string().describe("The same company website used in find_calls"),
      },
    },
    async ({ call_id, website }) => {
      const companyUrl = normaliseUrl(website);
      if (!companyUrl) return { ...text("That doesn't look like a web address."), isError: true };
      const { body: data } = await unlockVerdict(c.userId, call_id, companyUrl, c.marketplace ? undefined : agentId(c.userId));

      if (data.status === "unlocked") {
        return text(formatVerdict(data.verdict, data.balance), { verdict: data.verdict, balance: data.balance });
      }
      if (data.status === "insufficient_credits") {
        const co = await createCheckout("p10", c.userId).catch(() => ({ checkoutUrl: undefined }));
        return text(
          `Payment required: no credits left (balance ${data.balance}). ` +
            (c.marketplace ? "Buy another pack in the Creem Marketplace (it tops up this key), or ask your owner to pay" : "Ask your workspace manager to buy credits") +
            (co.checkoutUrl ? ` here: ${co.checkoutUrl} (10 credits for €${PACKS.p10.priceEur}, paid through CREEM)` : " with buy_credits") +
            `, then call get_verdict again.`,
          { status: "payment_required", balance: data.balance, checkoutUrl: co.checkoutUrl ?? null },
        );
      }
      if (data.status === "refunded") {
        return text(`No verdict: it couldn't be verified against the funder's pages, so the credit was refunded (balance ${data.balance}). ${data.reason}`, {
          status: "refunded",
          balance: data.balance,
        });
      }
      if (data.status === "limit_reached") {
        return text(
          `Monthly limit reached for ${data.member}: ${data.used} of ${data.limit} verdicts used this month. Ask the workspace manager to raise the limit.`,
          { status: "limit_reached", used: data.used, limit: data.limit },
        );
      }
      // The reason says what happened to the credit (none taken, refunded, or a refund still pending): don't claim more.
      return { ...text(`Verdict failed: ${data.reason} (balance ${data.balance}).`), isError: true };
    },
  );

  server.registerTool(
    "buy_credits",
    {
      title: "Get a checkout link for credits",
      description: "Returns a CREEM checkout link for a credit pack. A human pays it; the credits then work for both the web app and this agent.",
      inputSchema: { pack: z.enum(["p1", "p10", "p50"]).describe("p1: 1 credit €5, p10: 10 credits €40, p50: 50 credits €150") },
    },
    async ({ pack }) => {
      let data: { checkoutUrl: string };
      try {
        data = await createCheckout(pack, c.userId);
      } catch (err) {
        return { ...text(`Checkout failed: ${err instanceof Error ? err.message : "CREEM unavailable"}`), isError: true };
      }
      const p = PACKS[pack];
      return text(`${c.marketplace ? "Your owner pays this link; the credits go on your key" : "Only the workspace manager can pay. Send them this link"}: ${data.checkoutUrl}\n${p.credits} credit${p.credits > 1 ? "s" : ""} for €${p.priceEur}.`, {
        checkoutUrl: data.checkoutUrl,
        pack,
      });
    },
  );

  server.registerTool(
    "watch_call",
    {
      title: "Watch a call for changes and its next edition",
      description:
        "Free. Starts Keenable monitors on a call: its page (deadline moved, rules changed, opening or closing) and the funder's site (the next edition). Returns what is watched and any updates so far.",
      inputSchema: { call_id: z.string().describe("A call id from find_calls") },
    },
    async ({ call_id }) => {
      try {
        const w = await watchCall(call_id);
        const lines = w.monitors.map((m) => `- ${m.what} (${m.status})`);
        const ups = w.updates.slice(0, 5).map((u) => `- ${u.at?.slice(0, 10) ?? ""} ${u.title}${u.url ? ` (${u.url})` : ""}`);
        return text(`Watching ${call_id}:\n${lines.join("\n")}\n${ups.length ? `Updates:\n${ups.join("\n")}` : "No updates yet; checked daily."}`, {
          watch: w,
        });
      } catch (err) {
        return { ...text(`Couldn't start watching: ${err instanceof Error ? err.message : "Keenable unavailable"}`), isError: true };
      }
    },
  );

  server.registerTool(
    "get_balance",
    { title: "Credit balance", description: "Free. Returns how many verdict credits are left." },
    async () => {
      try {
        const b = await balance(c.userId);
        return text(`Balance: ${b} credit${b === 1 ? "" : "s"}.`, { balance: b });
      } catch (err) {
        return { ...text(`Couldn't read the balance: ${err instanceof Error ? err.message : "CREEM unavailable"}`), isError: true };
      }
    },
  );

  return server;
}

function normaliseUrl(website: string): string | null {
  const raw = website.trim();
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return u.hostname.includes(".") ? u.toString() : null;
  } catch {
    return null;
  }
}

function formatVerdict(v: Verdict, credits: number): string {
  const rec = { apply: "APPLY", apply_with_fixes: "APPLY, WITH FIXES", dont_apply: "DON'T APPLY YET" }[v.recommendation];
  const out = [`${rec} (${verdictSummary(v.rules).label}): ${v.headline}`];
  if (v.effectiveDeadline) out.push(`Effective deadline (derived): ${v.effectiveDeadline.date}. ${v.effectiveDeadline.why}`);
  out.push("", "Rules (quoted from the funder):");
  for (const r of v.rules) {
    out.push(`- [${r.status}] ${r.text}: "${r.source.quote ?? ""}" (${r.source.url})`, `  ${r.why}`);
  }
  const asks = v.rules.filter((r) => r.ask);
  if (asks.length) {
    out.push("", "Ask the client (each answer settles one rule):");
    for (const r of asks) {
      const i = r.ask!.input;
      const how =
        i.kind === "yesno"
          ? `yes/no, passes if ${i.passIf ? "yes" : "no"}`
          : i.kind === "number"
            ? `number${i.unit ? ` (${i.unit})` : ""}, passes if ${i.op} ${i.threshold}`
            : i.kind === "choice"
              ? i.options.map((o) => `"${o.label}" → ${o.status}`).join("; ")
              : "free text";
      out.push(`- ${r.ask!.question} [${how}]`);
    }
  }
  if (v.changes?.items.length) {
    out.push("", `Changed since the previous edition (Keenable Time Machine copy from ${v.changes.previousCapturedAt?.slice(0, 10) ?? "last year"}):`);
    for (const c of v.changes.items) out.push(`- [${c.kind}] ${c.text}`);
  }
  if (v.odds) {
    out.push(
      "",
      `Odds, ${v.odds.round}: ${v.odds.stages.map((s) => `${s.label} ${s.count}`).join(" → ")} (${(v.odds.successRate * 100).toFixed(1)}% funded; past-round base rate, not a prediction) (${v.odds.source.url})`,
    );
  }
  if (v.lookalikes) {
    out.push("", `Winners like you: ${v.lookalikes.summary}`);
    for (const w of v.lookalikes.closest) out.push(`- ${w.company}${w.country ? ` (${w.country})` : ""}, ${w.year} (${w.source.url})`);
  }
  out.push("", `Effort: about ${v.effort.hours} h (estimate). ${v.effort.drivers.join("; ")}.`);
  if (v.eurPerHour != null) out.push(`Expected value: about €${v.eurPerHour} per hour of writing (upper bound).`);
  out.push("", `Credits left: ${credits}.`);
  return out.join("\n");
}

async function handle(req: Request): Promise<Response> {
  const c = mcpCaller(req);
  if (!c) return Response.json({ error: "Missing, wrong or revoked x-api-key" }, { status: 401 });
  // Stateless: a fresh server and transport per request.
  const server = buildServer(c);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;
