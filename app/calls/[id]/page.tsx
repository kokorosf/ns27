import { TimeMachineBanner } from "@/components/company-calls";
import { SiteHeader } from "@/components/site-header";
import { splitAsOf } from "@/lib/as-of";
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
  const { asOf } = splitAsOf(company ?? ""); // a Time Machine run: the verdict is built from copies before that day
  return (
    <div className="min-h-full bg-ground text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-[1240px] px-5 pt-6 pb-20 sm:px-8">
        {asOf && (
          <div className="mb-6">
            <TimeMachineBanner asOf={asOf} />
          </div>
        )}
        <CallView callId={decodeURIComponent(id)} companyUrl={company ?? ""} autoUnlock={unlock === "1"} />
      </main>
    </div>
  );
}
