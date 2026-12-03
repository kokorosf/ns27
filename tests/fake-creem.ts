// In-memory stand-in for CREEM's test API (customers, credit accounts, checkouts), shaped like the
// responses recorded in the B1 spike on 3 December. Install with vi.stubGlobal("fetch", fakeCreem().fetch).

type Txn = { id: string; account: string; side: "credit" | "debit"; amount: number; reversalOf: string | null };

export function fakeCreem() {
  let n = 0;
  const id = (p: string) => `${p}_${++n}`;
  const customers: { id: string; email: string }[] = [];
  const accounts: { id: string; customer_id: string; name: string }[] = [];
  const txns: Txn[] = [];
  const idem = new Map<string, { body: string; res: unknown }>();
  const reversals = new Map<string, unknown>();
  const checkouts = new Map<string, Record<string, unknown>>();
  const calls: { method: string; path: string; body: unknown }[] = [];
  let reverseFailures = 0;

  const bal = (acc: string) => txns.filter((t) => t.account === acc).reduce((s, t) => s + (t.side === "credit" ? t.amount : -t.amount), 0);
  const ok = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const err = (status: number, code: string) => ok({ error: { type: "invalid_request_error", code, message: code } }, status);
  const txnRes = (t: Txn) => ({ id: t.id, reversal_of: t.reversalOf, entries: [{ id: `cce_${t.id}`, transaction_id: t.id, account_id: t.account, side: t.side, amount: String(t.amount) }] });

  async function fetchImpl(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const url = new URL(typeof input === "string" ? input : input.toString());
    const method = (init?.method ?? "GET").toUpperCase();
    const raw = typeof init?.body === "string" ? init.body : "";
    const body = raw ? JSON.parse(raw) : undefined;
    const path = url.pathname;
    calls.push({ method, path: path + url.search, body });
    const headers = new Headers(init?.headers);
    if (!headers.get("x-api-key")) return err(401, "unauthorized");

    if (method === "POST" && path === "/v1/customers") {
      if (customers.some((c) => c.email === body.email)) return err(409, "customer_exists");
      const c = { id: id("cust"), email: body.email };
      customers.push(c);
      return ok(c);
    }
    if (method === "GET" && path === "/v1/customers/list") return ok({ items: customers });
    if (method === "POST" && path === "/v1/customer-credits/accounts") {
      const a = { id: id("cca"), customer_id: body.customer_id, name: body.name };
      accounts.push(a);
      return ok(a, 201);
    }
    if (method === "GET" && path === "/v1/customer-credits/accounts") {
      return ok({ data: accounts.filter((a) => a.customer_id === url.searchParams.get("customer_id")) });
    }
    const m = path.match(/^\/v1\/customer-credits\/accounts\/([^/]+)\/(credit|debit|reverse|balance|entries)$/);
    if (m) {
      const [, acc, op] = m;
      if (!accounts.some((a) => a.id === acc)) return err(404, "not_found");
      if (op === "balance") return ok({ balance: String(bal(acc)) });
      if (op === "entries") return ok({ object: "list", data: txns.filter((t) => t.account === acc).map((t) => ({ ...txnRes(t).entries[0], id: `cce_${t.id}`, created_at: new Date().toISOString() })) });
      if (op === "reverse") {
        if (reverseFailures > 0) {
          reverseFailures--;
          return err(503, "service_unavailable");
        }
        const prev = reversals.get(body.transaction_id);
        if (prev) return ok(prev, 201);
        const orig = txns.find((t) => t.id === body.transaction_id);
        if (!orig) return err(404, "not_found");
        const t: Txn = { id: id("cct"), account: acc, side: orig.side === "debit" ? "credit" : "debit", amount: orig.amount, reversalOf: orig.id };
        txns.push(t);
        const res = txnRes(t);
        reversals.set(orig.id, res);
        return ok(res, 201);
      }
      const key = `${acc}:${body.idempotency_key}`;
      const seen = idem.get(key);
      if (seen) return seen.body === raw ? ok(seen.res, 201) : err(409, "idempotency_conflict");
      const amount = Number(body.amount);
      if (op === "debit" && bal(acc) < amount) return err(422, "insufficient_balance");
      const t: Txn = { id: id("cct"), account: acc, side: op as "credit" | "debit", amount, reversalOf: null };
      txns.push(t);
      const res = txnRes(t);
      idem.set(key, { body: raw, res });
      return ok(res, 201);
    }
    if (method === "POST" && path === "/v1/checkouts") {
      const c = { id: id("ch"), status: "pending", checkout_url: `https://creem.io/test/checkout/x`, metadata: body.metadata, product: body.product_id };
      checkouts.set(c.id, c);
      return ok(c);
    }
    if (method === "POST" && path === "/v1/customers/billing") {
      return ok({ customer_portal_link: `https://creem.io/test/portal/${body.customer_id}?token=t` });
    }
    if (method === "GET" && path === "/v1/checkouts") {
      const c = checkouts.get(url.searchParams.get("checkout_id") ?? "");
      return c ? ok(c) : err(404, "not_found");
    }
    return err(404, `no fake for ${method} ${path}`);
  }

  return {
    fetch: fetchImpl,
    calls,
    checkouts,
    /** The next n reverse calls fail with 503, like a CREEM outage. */
    failReverse(n: number) {
      reverseFailures = n;
    },
    complete(checkoutId: string) {
      const c = checkouts.get(checkoutId);
      if (c) Object.assign(c, { status: "completed", customer: { id: "cust_buyer" }, order: { id: "ord_1", customer: "cust_buyer" } });
    },
  };
}
