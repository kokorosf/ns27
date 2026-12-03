// Finnish Trade Register (PRH / YTJ) open data: free, no key.
// API docs: https://avoindata.prh.fi/en/ytj/swagger-ui
// We find the company by the name in its web address and accept a match only when
// the register lists the same website, or the only result's name contains that word.

import { search } from "@/lib/keenable";

const PRH = "https://avoindata.prh.fi/opendata-ytj-api/v3/companies";

export interface RegistryFacts {
  name: string;
  businessId: string;
  registered: string | null; // YYYY-MM-DD
  legalForm: string | null;
  industry: string | null;
  city: string | null;
  active: boolean;
  situations: string[]; // liquidation, bankruptcy, restructuring... empty when none
  sourceUrl: string; // public YTJ page for the company
}

export interface PublicFinancials {
  snippets: Array<{ url: string; title: string; text: string }>;
}

interface PrhDescription { languageCode?: string; description?: string }
interface PrhCompany {
  businessId: { value: string; registrationDate?: string };
  names?: Array<{ name: string; endDate?: string | null }>;
  companyForms?: Array<{ endDate?: string | null; descriptions?: PrhDescription[] }>;
  mainBusinessLine?: { type?: string; descriptions?: PrhDescription[] };
  website?: { url?: string } | null;
  addresses?: Array<{ type?: number; postOffices?: Array<{ city?: string; languageCode?: string }> }>;
  status?: string;
  companySituations?: Array<{ type?: string; descriptions?: PrhDescription[] }>;
}

function cityOf(c: PrhCompany): string | null {
  const offices = (c.addresses?.find((a) => a.type === 1) ?? c.addresses?.[0])?.postOffices ?? [];
  const city = offices.find((o) => o.languageCode === "1")?.city ?? offices[0]?.city;
  return city ? city.charAt(0) + city.slice(1).toLowerCase() : null;
}

const english = (ds?: PrhDescription[]) => ds?.find((d) => d.languageCode === "3")?.description ?? ds?.[0]?.description ?? null;

function hostOf(url: string): string {
  try {
    return new URL(url.startsWith("http") ? url : `https://${url}`).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

/**
 * Finds the company behind a website in the Finnish Trade Register, or returns null.
 * nameHint (e.g. the site's page title) is tried when the web address alone finds nothing.
 */
export async function lookupFinnishCompany(companyUrl: string, nameHint?: string | null): Promise<RegistryFacts | null> {
  const host = hostOf(companyUrl);
  const word = host.split(".")[0];
  if (!word || word.length < 3) return null;
  const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const currentName = (c: PrhCompany) => c.names?.find((n) => !n.endDate)?.name ?? c.names?.[0]?.name ?? "";

  const hint = nameHint?.split(/\s[|–—-]\s|[|:]/)[0]?.trim();
  const queries = [...new Set([word, hint].filter((q): q is string => Boolean(q && q.length >= 3)))];
  let c: PrhCompany | undefined;
  for (const q of queries) {
    const res = await fetch(`${PRH}?name=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(15_000) }).catch(() => null);
    if (!res?.ok) continue;
    const companies = ((await res.json()) as { companies?: PrhCompany[] }).companies ?? [];
    // 1) the register lists this exact website; 2) otherwise exactly one company is named after the address
    // ("carbonaide" -> "Carbonaide Oy", "polarnightenergy" -> "Polar Night Energy Oy"). Anything else is no match:
    // a wrong company is worse than none.
    const bySite = companies.find((x) => x.website?.url && hostOf(x.website.url) === host);
    const named = companies.filter((x) => {
      const name = currentName(x);
      const firstWord = squash(name.split(/\s+/)[0] ?? "");
      const withoutForm = squash(name.replace(/\b(oy|oyj|ab|ky|tmi|ltd|gmbh|as)\b\.?$/i, ""));
      return firstWord === squash(word) || withoutForm === squash(word);
    });
    c = bySite ?? (named.length === 1 ? named[0] : undefined);
    if (c) break;
  }
  if (!c) return null;

  const id = c.businessId.value;
  return {
    name: currentName(c),
    businessId: id,
    registered: c.businessId.registrationDate ?? null,
    legalForm: english(c.companyForms?.find((f) => !f.endDate)?.descriptions),
    industry: english(c.mainBusinessLine?.descriptions),
    city: cityOf(c),
    active: c.status === "2" && (c.companySituations ?? []).length === 0,
    situations: (c.companySituations ?? []).map((s) => english(s.descriptions) ?? s.type ?? "unknown"),
    sourceUrl: `https://tietopalvelu.ytj.fi/yritys/${id}`,
  };
}

/** Public revenue, result and headcount figures for a Finnish company, from company-information sites. */
export async function findPublicFinancials(facts: RegistryFacts): Promise<PublicFinancials> {
  const results = await search(`${facts.name} ${facts.businessId} liikevaihto tulos henkilöstö`, { maxResults: 5, snippetMaxLength: 500 }).catch(
    () => [],
  );
  const id = facts.businessId.replace("-", "");
  const relevant = results.filter((r) => r.url.includes(facts.businessId) || r.url.includes(id) || r.snippet.includes(facts.name));
  return { snippets: relevant.slice(0, 3).map((r) => ({ url: r.url, title: r.title, text: r.snippet.replace(/\s+/g, " ") })) };
}
