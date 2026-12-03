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
    <div className="flex shrink-0 items-center gap-2 text-sm">
      <label className="hidden text-zinc-500 sm:inline" htmlFor="acting-as">
        Acting as
      </label>
      <select
        id="acting-as"
        value={ws.actingAs}
        onChange={(e) => pick(e.target.value)}
        className="max-w-40 rounded-full border border-zinc-200 bg-white px-2 py-1"
        title={me ? `${me.usedThisMonth} used this month${me.monthlyLimit !== null ? ` of ${me.monthlyLimit}` : ""}` : undefined}
      >
        {ws.members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      <Link href="/workspace" className="rounded-full border border-zinc-200 px-3 py-1 hover:border-zinc-900">
        Workspace
      </Link>
    </div>
  );
}
