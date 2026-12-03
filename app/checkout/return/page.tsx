import Link from "next/link";

// Minimal return page after a CREEM checkout (Track B placeholder; Track C restyles it).
// /api/checkout/confirm redirects here with ?ok=1 (credits added) or ?ok=0 (payment not completed yet).
export default async function CheckoutReturn({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams;
  const paid = ok === "1";
  return (
    <main className="mx-auto max-w-xl p-8 space-y-4">
      <h1 className="text-2xl font-semibold">{paid ? "Credits added" : "Payment still processing"}</h1>
      <p className="text-muted-foreground">
        {paid
          ? "Your credits are on your account. Go back and unlock the verdict."
          : "We haven't seen the payment complete yet. If you paid, refresh in a few seconds."}
      </p>
      <Link className="underline" href="/">
        Back to your calls
      </Link>
    </main>
  );
}
