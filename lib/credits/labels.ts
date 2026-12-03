import { getDb } from "@/lib/db";
import { scanOffline } from "@/lib/data/offline";
import { PACKS, type CreditEntry, type Pack } from "@/lib/types";

/**
 * Human labels for the usage table: the pack bought ("10 checks (€40)") and the call unlocked (its title, from the
 * calls table or the cached scan). Entries without one keep only their raw reference.
 */
export async function withLabels(list: CreditEntry[]): Promise<CreditEntry[]> {
  const db = getDb();
  const packOf = db.prepare("SELECT pack FROM grants WHERE checkout_id = ?");
  const titleOf = db.prepare("SELECT title FROM calls WHERE id = ?");
  const cached = await scanOffline()
    .then((s) => new Map(s.calls.map((c) => [c.id, c.title])))
    .catch(() => new Map<string, string>());
  const packLabel = (checkoutId: string) => {
    const p = PACKS[(packOf.get(checkoutId) as { pack: Pack } | undefined)?.pack as Pack];
    return p ? `${p.credits} ${p.credits === 1 ? "check" : "checks"} (€${p.priceEur})` : undefined;
  };
  const callLabel = (id: string) => (titleOf.get(id) as { title: string | null } | undefined)?.title || cached.get(id) || undefined;
  return list.map((e) => {
    const ref = e.reference ?? "";
    const label =
      e.kind === "grant"
        ? packLabel(ref)
        : e.kind === "clawback"
          ? packLabel(ref.replace(/^(refund|dispute):/, ""))
          : e.kind === "debit" || e.kind === "refund"
            ? callLabel(ref.replace(/^(unlock|refund):/, ""))
            : undefined;
    return label ? { ...e, label } : e;
  });
}
