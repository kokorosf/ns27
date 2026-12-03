import { SiteHeader } from "@/components/site-header";
import { CallView } from "./call-view";

// C3: one call's verdict card, locked until a credit is spent. /calls/<id>?company=<website>[&unlock=1 after "buy and unlock"]
export default async function CallPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ company?: string; unlock?: string }>;
}) {
  const { id } = await params;
  const { company, unlock } = await searchParams;
  return (
    <div className="min-h-full bg-zinc-50 text-zinc-900">
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <CallView callId={decodeURIComponent(id)} companyUrl={company ?? ""} autoUnlock={unlock === "1"} />
      </main>
    </div>
  );
}
