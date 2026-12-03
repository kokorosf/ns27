import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import * as z from "zod/v4";
import { PACKS, type ScanResponse, type Verdict, type VerdictResponse } from "@/lib/types";

// Agent access (track B6): an MCP server any AI assistant can connect to.
//   find_calls   free     the call list for a company website
//   get_verdict  1 credit the sourced verdict; same paywall and refunds as the web app
//   buy_credits  free     a CREEM checkout link the agent hands to its human owner
//   get_balance  free     remaining credits
// The tools call the app's own API routes, so payment rules live in one place (the verdict route).
//
// Connect: claude mcp add --transport http grant-verdict http://localhost:3000/api/mcp --header "x-api-key: $AGENT_API_KEY"
// AGENT_API_KEY in .env.local protects the endpoint; without it the endpoint is open (local development only).

export const maxDuration = 120;

function authorized(req: Request): boolean {
  const key = process.env.AGENT_API_KEY;
  if (!key) return true;
  const given = req.headers.get("x-api-key") ?? req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  return given === key;
}

async function api<T>(origin: string, path: string, body?: unknown): Promise<{ status: number; data: T }> {
  const res = await fetch(`${origin}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(110_000),
  });
  return { status: res.status, data: (await res.json()) as T };
}

const text = (t: string, structured?: Record<string, unknown>) => ({
  content: [{ type: "text" as const, text: t }],
  ...(structured ? { structuredContent: structured } : {}),
});

function buildServer(origin: string): McpServer {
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
      const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
      const { status, data } = await api<ScanResponse & { error?: string }>(origin, "/api/scan", { url });
      if (status !== 200) return { ...text(`Scan failed: ${data.error ?? status}`), isError: true };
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
      const companyUrl = /^https?:\/\//i.test(website) ? website : `https://${website}`;
      const { data } = await api<VerdictResponse>(origin, `/api/calls/${encodeURIComponent(call_id)}/verdict`, { companyUrl });

      if (data.status === "unlocked") {
        return text(formatVerdict(data.verdict, data.balance), { verdict: data.verdict, balance: data.balance });
      }
      if (data.status === "insufficient_credits") {
        const { data: co } = await api<{ checkoutUrl?: string; error?: string }>(origin, "/api/checkout", { pack: "p10" });
        return text(
          `Payment required: no credits left (balance ${data.balance}). Ask your owner to buy credits` +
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
      return { ...text(`Verdict failed: ${data.reason}. No credit was used (balance ${data.balance}).`), isError: true };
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
      const { status, data } = await api<{ checkoutUrl?: string; error?: string }>(origin, "/api/checkout", { pack });
      if (status !== 200 || !data.checkoutUrl) return { ...text(`Checkout failed: ${data.error ?? status}`), isError: true };
      const p = PACKS[pack];
      return text(`Ask your owner to pay here: ${data.checkoutUrl}\n${p.credits} credit${p.credits > 1 ? "s" : ""} for €${p.priceEur}.`, {
        checkoutUrl: data.checkoutUrl,
        pack,
      });
    },
  );

  server.registerTool(
    "get_balance",
    { title: "Credit balance", description: "Free. Returns how many verdict credits are left." },
    async () => {
      const { data } = await api<{ balance: number }>(origin, "/api/credits");
      return text(`Balance: ${data.balance} credit${data.balance === 1 ? "" : "s"}.`, { balance: data.balance });
    },
  );

  return server;
}

function formatVerdict(v: Verdict, balance: number): string {
  const rec = { apply: "APPLY", apply_with_fixes: "APPLY, WITH FIXES", dont_apply: "DON'T APPLY YET" }[v.recommendation];
  const out = [`${rec}: ${v.headline}`];
  if (v.effectiveDeadline) out.push(`Effective deadline (derived): ${v.effectiveDeadline.date}. ${v.effectiveDeadline.why}`);
  out.push("", "Rules (quoted from the funder):");
  for (const r of v.rules) {
    out.push(`- [${r.status}] ${r.text}: "${r.source.quote ?? ""}" (${r.source.url})`, `  ${r.why}`);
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
  out.push("", `Credits left: ${balance}.`);
  return out.join("\n");
}

async function handle(req: Request): Promise<Response> {
  if (!authorized(req)) return Response.json({ error: "Missing or wrong x-api-key" }, { status: 401 });
  // Stateless: a fresh server and transport per request.
  const server = buildServer(new URL(req.url).origin);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  return transport.handleRequest(req);
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;
