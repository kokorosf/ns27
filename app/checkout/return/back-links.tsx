"use client";

import Link from "next/link";
import { useLastCall } from "@/lib/ui/session";

/** Back to the call the user was unlocking (remembered in this tab), plus a refresh while payment is processing. */
export function BackLinks({ paid, checkoutId }: { paid: boolean; checkoutId?: string | null }) {
  const lastCall = useLastCall();
  // Refresh asks CREEM about this checkout again (the confirm route), not just this page: that adds the credits once
  // the payment completes and, for "buy and unlock", goes back to the call.
  // A full page load on purpose: the confirm route is an API route that answers with a redirect, not a page to push.
  const refresh = () => {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- an API route that redirects, not a page
    if (checkoutId) window.location.href = `/api/checkout/confirm?checkout_id=${encodeURIComponent(checkoutId)}`;
    else window.location.reload();
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      {!paid && (
        <button onClick={refresh} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:border-zinc-900">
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
