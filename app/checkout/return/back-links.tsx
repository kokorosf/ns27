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
        <button onClick={refresh} className="min-h-12 rounded-lg border-[1.5px] border-ink px-5 text-[17px] font-semibold hover:bg-wash">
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
