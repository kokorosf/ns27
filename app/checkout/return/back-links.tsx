"use client";

import Link from "next/link";
import { useLastCall } from "@/lib/ui/session";

/** Back to the call the user was unlocking (remembered in this tab), plus a refresh while payment is processing. */
export function BackLinks({ paid }: { paid: boolean }) {
  const lastCall = useLastCall();
  return (
    <div className="flex flex-wrap items-center gap-3">
      {!paid && (
        <button onClick={() => window.location.reload()} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:border-zinc-900">
          Refresh
        </button>
      )}
      {lastCall ? (
        <Link href={lastCall} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Back to your call{paid ? " and unlock it" : ""}
        </Link>
      ) : (
        <Link href="/" className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Back to your calls
        </Link>
      )}
      <Link href="/credits" className="text-sm text-zinc-600 underline">
        See your usage
      </Link>
    </div>
  );
}
