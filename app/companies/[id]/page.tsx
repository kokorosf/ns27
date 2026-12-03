import { SiteHeader } from "@/components/site-header";
import { CompanyView } from "./company-view";

// One company the workspace added: its profile and the calls that fit. /companies/<id>, id made from the website.
export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="relative min-h-full bg-ground text-ink">
      <SiteHeader />
      <main className="relative mx-auto flex max-w-[1120px] flex-col gap-8 px-5 pt-6 pb-20 sm:px-8">
        <CompanyView id={decodeURIComponent(id)} />
      </main>
    </div>
  );
}
