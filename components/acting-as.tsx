"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { WorkspaceResponse } from "@/lib/types";

/** Header control: who you act as in the workspace (no login in the demo), linking to the workspace page. */
export function ActingAs() {
  const [ws, setWs] = useState<WorkspaceResponse | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/workspace", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && setWs(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!ws) return null;
  const me = ws.members.find((m) => m.id === ws.actingAs);

  async function pick(id: string) {
    await fetch("/api/workspace/acting-as", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ memberId: id }) });
    window.location.reload();
  }

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5 text-[15px] sm:flex-none">
      <label className="hidden text-ink-3 sm:inline" htmlFor="acting-as">
        Acting as
      </label>
      <select
        id="acting-as"
        value={ws.actingAs}
        onChange={(e) => pick(e.target.value)}
        className="h-10 min-w-0 flex-1 rounded-lg border border-line-strong bg-white px-2.5 font-medium text-ink hover:border-ink sm:max-w-44 sm:flex-none"
        title={me ? `${me.usedThisMonth} used this month${me.monthlyLimit !== null ? ` of ${me.monthlyLimit}` : ""}` : undefined}
      >
        {ws.members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      <Link href="/workspace" className="inline-flex h-10 shrink-0 items-center rounded-lg border border-line-strong px-3.5 text-ink hover:border-ink">
        Workspace
      </Link>
    </div>
  );
}
