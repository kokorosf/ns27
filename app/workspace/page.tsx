"use client";

import { useCallback, useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import type { WorkspaceMember, WorkspaceResponse } from "@/lib/types";

// Workspace manager page: pooled credits, each consultant's use this month against their limit, and who opened what.

export default function WorkspacePage() {
  const [ws, setWs] = useState<WorkspaceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [limit, setLimit] = useState("5");

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/workspace", { cache: "no-store" });
      if (!r.ok) throw new Error("Couldn't load the workspace");
      setWs(await r.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load the workspace");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load once on mount
    load();
  }, [load]);

  async function saveLimit(m: WorkspaceMember, value: string) {
    await fetch(`/api/workspace/members/${encodeURIComponent(m.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        monthlyLimit: value.trim() === "" ? null : Number(value),
      }),
    });
    load();
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const r = await fetch("/api/workspace/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        monthlyLimit: limit.trim() === "" ? null : Number(limit),
      }),
    });
    if (!r.ok)
      setError((await r.json()).error ?? "Couldn't add the consultant");
    setName("");
    load();
  }

  const used = ws?.members.reduce((n, m) => n + m.usedThisMonth, 0) ?? 0;
  const manager =
    ws?.members.find((m) => m.id === ws.actingAs)?.role === "manager";

  return (
    <div className="min-h-full bg-zinc-50 text-zinc-900">
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <section className="rounded-xl border border-zinc-200 bg-white p-4">
          <h1 className="text-xl font-semibold">Workspace</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Credits are shared by the whole agency
            {ws?.balance != null ? `: ${ws.balance} left` : ""}. {used} verdicts
            opened this month. Each consultant can have a monthly limit;
            reaching it stops new verdicts, never takes a credit.
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Demo: no login. Pick who you act as in the header.{" "}
            {ws &&
              !manager &&
              "Only the workspace manager can change limits, add consultants or buy credits."}
          </p>
        </section>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}

        <section className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-left text-zinc-500">
              <tr>
                <th className="px-4 py-2 font-medium">Member</th>
                <th className="px-4 py-2 font-medium">This month</th>
                <th className="px-4 py-2 font-medium">Monthly limit</th>
              </tr>
            </thead>
            <tbody>
              {ws?.members.map((m) => (
                <MemberRow
                  key={m.id}
                  m={m}
                  actingAs={ws.actingAs === m.id}
                  canEdit={manager}
                  onSave={saveLimit}
                />
              ))}
            </tbody>
          </table>
        </section>

        {manager && (
          <form
            onSubmit={add}
            className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-end"
          >
            <label className="flex min-w-0 flex-1 flex-col text-sm">
              <span className="text-zinc-500">Add a consultant</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="mt-1 rounded-lg border border-zinc-300 px-3 py-2"
              />
            </label>
            <label className="flex flex-col text-sm sm:w-36">
              <span className="text-zinc-500">Limit / month</span>
              <input
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                inputMode="numeric"
                placeholder="none"
                className="mt-1 rounded-lg border border-zinc-300 px-3 py-2"
              />
            </label>
            <button className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
              Add
            </button>
          </form>
        )}

        <section className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <h2 className="px-4 pt-4 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Who opened what
          </h2>
          {ws && ws.usage.length === 0 && (
            <p className="px-4 py-4 text-sm text-zinc-500">
              No verdicts opened yet.
            </p>
          )}
          {ws && ws.usage.length > 0 && (
            <table className="mt-2 w-full text-sm">
              <thead className="text-left text-zinc-500">
                <tr>
                  <th className="px-4 py-2 font-medium">When</th>
                  <th className="px-4 py-2 font-medium">Who</th>
                  <th className="px-4 py-2 font-medium">Call</th>
                  <th className="px-4 py-2 font-medium">Client</th>
                  <th className="px-4 py-2 font-medium">Credit</th>
                </tr>
              </thead>
              <tbody>
                {ws.usage.map((u, i) => (
                  <tr key={i} className="border-t border-zinc-100">
                    <td className="whitespace-nowrap px-4 py-2 text-zinc-500">
                      {new Date(u.at).toLocaleString("en-GB", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-2">{u.memberName}</td>
                    <td className="px-4 py-2">{u.callTitle ?? u.callId}</td>
                    <td className="px-4 py-2 text-zinc-600">
                      {host(u.companyUrl)}
                    </td>
                    <td className="px-4 py-2">
                      {u.refunded ? (
                        <span className="text-sky-700">refunded</span>
                      ) : (
                        "1"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}

function MemberRow({
  m,
  actingAs,
  canEdit,
  onSave,
}: {
  m: WorkspaceMember;
  actingAs: boolean;
  canEdit: boolean;
  onSave: (m: WorkspaceMember, v: string) => void;
}) {
  const [value, setValue] = useState(
    m.monthlyLimit === null ? "" : String(m.monthlyLimit),
  );
  const pct = m.monthlyLimit
    ? Math.min(100, (m.usedThisMonth / m.monthlyLimit) * 100)
    : 0;
  const full = m.monthlyLimit !== null && m.usedThisMonth >= m.monthlyLimit;
  return (
    <tr className="border-t border-zinc-100">
      <td className="px-4 py-2">
        <div className="font-medium">{m.name}</div>
        <div className="text-xs text-zinc-500">
          {m.role}
          {actingAs ? " · you are acting as this member" : ""}
        </div>
      </td>
      <td className="px-4 py-2">
        <div className={full ? "font-semibold text-amber-800" : ""}>
          {m.usedThisMonth}
          {m.monthlyLimit !== null ? ` of ${m.monthlyLimit}` : ""}
        </div>
        {m.monthlyLimit !== null && (
          <div className="mt-1 h-1.5 w-32 rounded bg-zinc-100">
            <div
              className={`h-1.5 rounded ${full ? "bg-amber-500" : "bg-zinc-800"}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </td>
      <td className="px-4 py-2">
        {!canEdit ? (
          <span className="text-zinc-600">
            {m.monthlyLimit === null ? "no limit" : m.monthlyLimit}
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              inputMode="numeric"
              placeholder="no limit"
              className="w-24 rounded-lg border border-zinc-300 px-2 py-1"
              aria-label={`Monthly limit for ${m.name}`}
            />
            <button
              onClick={() => onSave(m, value)}
              className="rounded-lg border border-zinc-300 px-2 py-1 hover:border-zinc-900"
            >
              Save
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}

function host(u: string): string {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
}
