"use client";

import Link from "next/link";
import { useLastCall } from "@/lib/ui/session";

/** Back to the call the user was unlocking (remembered in this tab), plus a refresh while payment is processing. */
export function BackLinks({ paid }: { paid: boolean }) {
  const lastCall = useLastCall();
  return (
    <div className="flex flex-wrap items-center gap-3">
      {!paid && (
        <button onClick={() => window.location.reload()} className="min-h-12 rounded-lg border-[1.5px] border-ink px-5 text-[17px] font-semibold hover:bg-wash">
          Refresh
        </button>
      )}
      {lastCall ? (
        <Link href={lastCall} className="inline-flex min-h-12 items-center rounded-lg bg-brand px-5 text-[17px] font-semibold text-white hover:bg-brand-dark">
          Back to your call{paid ? " and unlock it" : ""}
        </Link>
      ) : (
        <Link href="/" className="inline-flex min-h-12 items-center rounded-lg bg-ink px-5 text-[17px] font-semibold text-white hover:bg-ink-2">
          Back to your calls
        </Link>
      )}
      <Link href="/credits" className="min-h-11 content-center px-2 text-base font-semibold text-brand underline underline-offset-2">
        See your usage
      </Link>
    </div>
  );
}
