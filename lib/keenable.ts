import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

// Keenable: web search and page fetch for agents. Docs: https://docs.keenable.ai/llms.txt
// Base URL https://api.keenable.ai, header X-API-Key. SELECT is MCP-only at select.keenable.ai.

const BASE = "https://api.keenable.ai";
const SELECT_MCP_URL = "https://select.keenable.ai/mcp";

export class FeatureNotEnabled extends Error {
  constructor(feature: string) {
    super(`Keenable ${feature} is not enabled for this organization`);
    this.name = "FeatureNotEnabled";
  }
}

function apiKey(): string {
  const key = process.env.KEENABLE_API_KEY;
  if (!key) throw new Error("KEENABLE_API_KEY is not set. Add it to .env.local.");
  return key;
}

async function post<T>(path: string, body: unknown, timeoutMs = 60_000): Promise<T> {
  let res: Response;
  // On 429 Keenable says to wait the Retry-After seconds and retry (https://docs.keenable.ai/errors.md).
  for (let attempt = 0; ; attempt++) {
    res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": apiKey() },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.status !== 429 || attempt >= 3) break;
    const wait = Math.min(10, Number(res.headers.get("retry-after")) || 1 + attempt);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
  if (res.status === 403 && path.startsWith("/v1/time-machine")) throw new FeatureNotEnabled("Time Machine");
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Keenable ${path} failed: HTTP ${res.status} ${text.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

async function get<T>(path: string, timeoutMs = 30_000): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: { "X-API-Key": apiKey() }, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Keenable ${path} failed: HTTP ${res.status} ${text.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

// ---------- Search ----------

export interface SearchResult { url: string; title: string; snippet: string; publishedAt: string | null }

export interface SearchOptions {
  maxResults?: number; // 1-50, default 10
  site?: string; // limit to one domain, e.g. "businessfinland.fi"
  publishedAfter?: string; // YYYY-MM-DD
  snippetMaxLength?: number; // 180-10000
}

export async function search(query: string, opts: SearchOptions = {}): Promise<SearchResult[]> {
  const body: Record<string, unknown> = {
    query,
    max_results: opts.maxResults ?? 10,
    snippet_max_length: opts.snippetMaxLength ?? 400,
  };
  if (opts.site) body.site = opts.site;
  if (opts.publishedAfter) body.published_after = opts.publishedAfter;
  const data = await post<{ results?: Array<{ url: string; title?: string; snippet?: string; published_at?: string | null }> }>(
    "/v1/search",
    body,
    30_000,
  );
  return (data.results ?? []).map((r) => ({
    url: r.url,
    title: r.title ?? "",
    snippet: r.snippet ?? "",
    publishedAt: r.published_at ?? null,
  }));
}

// ---------- Fetch ----------

export interface FetchedPage {
  url: string; // the URL we asked for
  finalUrl: string; // the URL Keenable reports (may add www. or follow a redirect)
  title: string | null;
  content: string; // markdown; "" when the page failed
  publishedAt: string | null;
  truncated: boolean;
  error: string | null;
}

export interface FetchOptions {
  /** Ask Keenable to answer a question about each page instead of returning the page text. */
  prompt?: string;
  maxChars?: number;
  /** Re-fetch the page if Keenable's copy is older than this. */
  maxAgeHours?: number;
}

// Funders' pages don't change during a demo, so plain page fetches are kept in memory for an hour.
const PAGE_TTL_MS = 60 * 60 * 1000;
const pageCache = new Map<string, { at: number; page: FetchedPage }>();

/** Fetches up to 20 URLs in one call. Results come back in the same order as `urls`. */
export async function fetchPages(urls: string[], opts: FetchOptions = {}): Promise<FetchedPage[]> {
  if (urls.length === 0) return [];
  if (urls.length > 20) throw new Error("Keenable fetch takes at most 20 URLs per call");
  if (opts.prompt || opts.maxAgeHours !== undefined) return fetchPagesUncached(urls, opts);

  const key = (u: string) => `${opts.maxChars ?? 15_000}|${u}`;
  const now = Date.now();
  const fresh = (u: string) => {
    const hit = pageCache.get(key(u));
    return hit && now - hit.at < PAGE_TTL_MS ? hit.page : undefined;
  };
  const missing = urls.filter((u) => !fresh(u));
  if (missing.length > 0) {
    const got = await fetchPagesUncached(missing, opts);
    for (const p of got) if (!p.error) pageCache.set(key(p.url), { at: now, page: p });
    return urls.map((u) => fresh(u) ?? got[missing.indexOf(u)]);
  }
  return urls.map((u) => fresh(u)!);
}

async function fetchPagesUncached(urls: string[], opts: FetchOptions): Promise<FetchedPage[]> {
  const content: Record<string, unknown> = { max_chars: opts.maxChars ?? 15_000 };
  if (opts.prompt) content.prompt = opts.prompt;
  const body: Record<string, unknown> = { urls, content };
  if (opts.maxAgeHours !== undefined) body.retrieval = { max_age_hours: opts.maxAgeHours };

  const data = await post<{
    results?: Array<{ url?: string; title?: string | null; content?: string | null; published_at?: string | null; truncated?: boolean; error?: unknown }>;
  }>("/v1/fetch", body, 90_000);

  const results = data.results ?? [];
  return urls.map((url, i) => {
    const r = results[i] ?? {};
    const error = r.error ? (typeof r.error === "string" ? r.error : JSON.stringify(r.error)) : null;
    return {
      url,
      finalUrl: r.url ?? url,
      title: r.title ?? null,
      content: r.content ?? "",
      publishedAt: r.published_at ?? null,
      truncated: Boolean(r.truncated),
      error: error ?? (r.content ? null : "empty page"),
    };
  });
}

// ---------- SELECT (MCP only) ----------

/**
 * Runs one SELECT query (DuckDB dialect with WEB_SEARCH / WEB_FETCH / SEM_EXTRACT).
 * Returns the tool's text answer: a result set id, row count and rows in Keenable's text format.
 * Slow (seconds to minutes) and $0.10 per query, so use it for precomputing, not in a live request.
 */
export async function select(sql: string, showPreview = false): Promise<string> {
  const client = new Client({ name: "ns27-grant-verdict", version: "0.1.0" });
  const transport = new StreamableHTTPClientTransport(new URL(SELECT_MCP_URL), {
    requestInit: { headers: { "X-API-Key": apiKey() } },
  });
  await client.connect(transport);
  try {
    const result = await client.callTool(
      { name: "select", arguments: { query: sql, show_preview: showPreview } },
      undefined,
      { timeout: 300_000 },
    );
    const blocks = (result.content ?? []) as Array<{ type: string; text?: string }>;
    const text = blocks.filter((b) => b.type === "text").map((b) => b.text ?? "").join("\n");
    if (result.isError) throw new Error(`Keenable SELECT failed: ${text.slice(0, 500)}`);
    return text;
  } finally {
    await client.close();
  }
}

// ---------- Time Machine (early access; 403 until Keenable enables it) ----------

export async function timeMachineVersions(url: string, collapse: "day" | "month" | "year" = "month"): Promise<{ acquiredAt: string }[]> {
  const data = await post<{ versions?: Array<{ acquired_at: string }> }>("/v1/time-machine/versions", { url, collapse, limit: 100 });
  return (data.versions ?? []).map((v) => ({ acquiredAt: v.acquired_at }));
}

export interface TimeMachineResult { url: string; title: string; snippet: string; acquiredAt: string | null }

/** Searches the web as Keenable captured it at `asOf` (RFC 3339, e.g. 2025-12-03T00:00:00Z). One domain at most. */
export async function timeMachineSearch(
  query: string,
  asOf: string,
  opts: { domain?: string; maxResults?: number } = {},
): Promise<TimeMachineResult[]> {
  const body: Record<string, unknown> = { query, as_of: asOf, max_results: opts.maxResults ?? 5, snippet_max_length: 400 };
  if (opts.domain) body.include_domains = [opts.domain];
  const data = await post<{ results?: Array<{ url: string; title?: string; snippet?: string; acquired_at?: string }> }>(
    "/v1/time-machine/search",
    body,
    30_000,
  );
  return (data.results ?? []).map((r) => ({ url: r.url, title: r.title ?? "", snippet: r.snippet ?? "", acquiredAt: r.acquired_at ?? null }));
}

export interface TimeMachinePage { url: string; content: string | null; acquiredAt: string | null; title: string | null }

/** Reads up to 10 pages as they were at `asOf` (RFC 3339). content is null when no copy was captured by then. */
export async function timeMachineFetch(urls: string[], asOf: string, maxChars = 15_000): Promise<TimeMachinePage[]> {
  const data = await post<{
    results?: Array<{ url: string; status?: string; content?: string | null; acquired_at?: string | null; title?: string | null }>;
  }>("/v1/time-machine/fetch", { urls: urls.slice(0, 10), as_of: asOf, content: { max_chars: maxChars } });
  return (data.results ?? []).map((r) => ({
    url: r.url,
    content: r.status === "ok" ? (r.content ?? null) : null,
    acquiredAt: r.acquired_at ?? null,
    title: r.title ?? null,
  }));
}

// ---------- Monitors (free for now; 100 active per organization) ----------
// Docs: https://docs.keenable.ai/products/monitors.md

export interface KeenableMonitor {
  id: string;
  type: "search" | "page";
  status: string;
  name?: string | null;
  search?: { query: string; include_domains?: string[] | null } | null;
  page?: { url: string; watch_for?: string | null } | null;
  metadata?: Record<string, string> | null;
  created_at?: string | null;
}

export async function listMonitors(): Promise<KeenableMonitor[]> {
  const all: KeenableMonitor[] = [];
  let cursor: string | null = null;
  for (let i = 0; i < 5; i++) {
    const q: string = cursor ? `?limit=100&cursor=${encodeURIComponent(cursor)}` : "?limit=100";
    const page: { data?: KeenableMonitor[]; next_cursor?: string | null; has_more?: boolean } = await get(`/v1/monitors${q}`);
    all.push(...(page.data ?? []));
    if (!page.has_more || !page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return all;
}

export async function createMonitor(body: Record<string, unknown>, idempotencyKey: string): Promise<KeenableMonitor> {
  const res = await fetch(`${BASE}/v1/monitors`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-Key": apiKey(), "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Keenable monitor create failed: HTTP ${res.status} ${(await res.text().catch(() => "")).slice(0, 300)}`);
  return (await res.json()) as KeenableMonitor;
}

export interface MonitorResult { title: string; url: string; importance: number | null; foundAt: string | null; summary: string | null }

export async function monitorResults(id: string, limit = 5): Promise<MonitorResult[]> {
  const page = await get<{ data?: Array<Record<string, unknown>> }>(`/v1/monitors/${encodeURIComponent(id)}/results?limit=${limit}`);
  return (page.data ?? []).map((r) => ({
    title: String(r.title ?? ""),
    url: String(r.url ?? ""),
    importance: typeof r.importance === "number" ? r.importance : null,
    foundAt: (r.found_at ?? r.created_at ?? null) as string | null,
    summary: (r.summary ?? null) as string | null,
  }));
}

export interface MonitorVersion { version: number; at: string | null; notified: boolean; summary: string | null }

export async function monitorVersions(id: string, limit = 5): Promise<MonitorVersion[]> {
  const page = await get<{ data?: Array<Record<string, unknown>> }>(`/v1/monitors/${encodeURIComponent(id)}/versions?limit=${limit}`);
  return (page.data ?? []).map((v) => ({
    version: Number(v.version ?? 0),
    at: (v.created_at ?? v.checked_at ?? null) as string | null,
    notified: Boolean(v.notified),
    summary: (v.summary ?? null) as string | null,
  }));
}
