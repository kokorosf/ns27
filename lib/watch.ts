import { getDb } from "@/lib/db";
import { KNOWN_CALLS } from "@/lib/data/live/known-calls";
import { createMonitor, listMonitors, monitorResults, monitorVersions, type KeenableMonitor } from "@/lib/keenable";
import type { WatchResponse, WatchUpdate } from "@/lib/types";

// "Watch this call" with Keenable Monitors. Two monitors per call, created once and reused:
//   page   — the funder's call page, checked daily, told only about meaningful changes
//            (deadline moved, rules changed, call opened or closed, budget changed)
//   search — new pages on the funder's site about the next edition of this call
// Keenable keeps the monitors; we find ours again by metadata.call_id.

interface CallRef { id: string; title: string; url: string }

function callRef(callId: string): CallRef | null {
  const k = KNOWN_CALLS.find((c) => c.id === callId);
  if (k) return { id: k.id, title: k.title, url: k.url };
  const row = getDb().prepare("SELECT id, title, url FROM calls WHERE id = ?").get(callId) as CallRef | undefined;
  return row ?? null;
}

const ours = (m: KeenableMonitor, callId: string) => m.metadata?.app === "grant-verdict" && m.metadata?.call_id === callId;

export async function watchCall(callId: string): Promise<WatchResponse> {
  const call = callRef(callId);
  if (!call) throw new Error(`Unknown call id: ${callId}. Run a scan first.`);
  const domain = new URL(call.url).hostname.replace(/^www\./, "");
  const title = call.title.replace(/\b20\d\d\b/g, "").replace(/\s+/g, " ").trim();

  const existing = (await listMonitors()).filter((m) => ours(m, callId) && m.status !== "disabled");
  const metadata = { app: "grant-verdict", call_id: callId };
  const schedule = { type: "interval", value: "1d" };

  if (!existing.some((m) => m.type === "page")) {
    existing.push(
      await createMonitor(
        {
          type: "page",
          name: `Grant Verdict: ${title} (call page)`,
          page: {
            url: call.url,
            watch_for: "deadline changes, new or changed eligibility rules, the call opening or closing, budget changes",
            sensitivity: "meaningful",
          },
          schedule,
          metadata,
        },
        `gv-page-${callId}`,
      ),
    );
  }
  if (!existing.some((m) => m.type === "search")) {
    existing.push(
      await createMonitor(
        {
          type: "search",
          name: `Grant Verdict: ${title} (next edition)`,
          search: { query: `${title}: new call for proposals or call opening announced`, include_domains: [domain] },
          schedule,
          metadata,
        },
        `gv-search-${callId}`,
      ),
    );
  }
  return statusFor(callId, existing);
}

export async function watchStatus(callId: string): Promise<WatchResponse> {
  const mine = (await listMonitors()).filter((m) => ours(m, callId) && m.status !== "disabled");
  return statusFor(callId, mine);
}

async function statusFor(callId: string, monitors: KeenableMonitor[]): Promise<WatchResponse> {
  const updates: WatchUpdate[] = [];
  await Promise.all(
    monitors.map(async (m) => {
      try {
        if (m.type === "page") {
          for (const v of await monitorVersions(m.id, 5)) {
            if (v.version > 1 && v.notified) updates.push({ kind: "page", title: v.summary ?? "The call page changed", url: m.page?.url ?? null, at: v.at });
          }
        } else {
          for (const r of await monitorResults(m.id, 5)) updates.push({ kind: "search", title: r.title || r.url, url: r.url, at: r.foundAt });
        }
      } catch {
        // a brand-new monitor may have nothing to list yet
      }
    }),
  );
  updates.sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
  return {
    callId,
    watching: monitors.length > 0,
    monitors: monitors.map((m) => ({
      id: m.id,
      kind: m.type,
      status: m.status,
      what: m.type === "page" ? "Changes to the call page: deadline, rules, opening, budget (checked daily)" : "New pages on the funder's site about the next edition (checked daily)",
    })),
    updates,
  };
}
