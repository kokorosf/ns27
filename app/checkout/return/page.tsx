import { SiteHeader } from "@/components/site-header";
import { BackLinks } from "./back-links";

// Return page after a CREEM checkout. /api/checkout/confirm redirects here with ?ok=1 (credits added) or ?ok=0 (not completed yet).
export default async function CheckoutReturn({ searchParams }: { searchParams: Promise<{ ok?: string; checkout_id?: string }> }) {
  const { ok, checkout_id: checkoutId } = await searchParams;
  const paid = ok === "1";
  return (
    <div className="min-h-full bg-ground text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
        <div className="animate-rise space-y-5 rounded-xl border-2 border-ink bg-white px-7 py-8 shadow-[0_24px_48px_-32px_rgb(0_0_0/0.35)]">
          <div className={`label-caps inline-block animate-pop [animation-delay:200ms] ${paid ? "text-pass" : "text-unclear"}`}>
            {paid ? "✓ Payment complete" : "… Waiting for CREEM"}
          </div>
          <h1 className="font-display text-[40px] leading-none font-extrabold tracking-tight">{paid ? "Credits added" : "Payment still processing"}</h1>
          <p className="text-lg text-ink-2">
            {paid
              ? "Your credits are on your account. Go back and unlock the verdict."
              : "We haven't seen the payment complete yet. If you paid, refresh in a few seconds."}
          </p>
          <BackLinks paid={paid} checkoutId={typeof checkoutId === "string" ? checkoutId : null} />
        </div>
      </main>
    </div>
  );
}
