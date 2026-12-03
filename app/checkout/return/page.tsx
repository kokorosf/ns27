import { SiteHeader } from "@/components/site-header";
import { BackLinks } from "./back-links";

// Return page after a CREEM checkout. /api/checkout/confirm redirects here with ?ok=1 (credits added) or ?ok=0 (not completed yet).
export default async function CheckoutReturn({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const paid = ok === "1";
  return (
    <div className="min-h-full bg-zinc-50 text-zinc-900">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-10">
        <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
          <h1 className="text-2xl font-semibold">{paid ? "Credits added" : "Payment still processing"}</h1>
          <p className="text-zinc-600">
            {paid
              ? "Your credits are on your account. Go back and unlock the verdict."
              : "We haven't seen the payment complete yet. If you paid, refresh in a few seconds."}
          </p>
          <BackLinks paid={paid} />
        </div>
      </main>
    </div>
  );
}
