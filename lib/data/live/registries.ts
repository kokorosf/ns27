// Where a country's public grants are published: the official registries and the main national funders. The scan
// searches each of them for the company's topics with Keenable (search restricted to the registry's site), so a
// company anywhere is checked against its own country's grants, plus the supranational programmes that cover it.
// Funders that aren't listed here still come from the funders Claude names for the company and the open web search.

export interface Registry {
  name: string;
  domain: string;
  /** Search in the country's own language (the registry is mostly not in English). */
  local?: boolean;
}

const EU_WIDE: Registry[] = [{ name: "EU Funding & Tenders portal, EIC and EU agencies", domain: "ec.europa.eu" }];

// EU member states, EEA and Horizon Europe associated countries: EU programmes fund companies there.
const EU_COVERED = [
  "austria", "belgium", "bulgaria", "croatia", "cyprus", "czech", "denmark", "estonia", "finland", "france", "germany",
  "greece", "hungary", "ireland", "italy", "latvia", "lithuania", "luxembourg", "malta", "netherlands", "poland",
  "portugal", "romania", "slovakia", "slovenia", "spain", "sweden", "norway", "iceland", "liechtenstein",
  "united kingdom", "england", "scotland", "wales", "northern ireland", "britain", "switzerland", "israel", "turkey",
  "türkiye", "ukraine", "moldova", "georgia", "armenia", "serbia", "albania", "bosnia", "montenegro", "macedonia",
  "kosovo", "tunisia", "faroe", "new zealand", "canada", "korea", "japan", "egypt", "morocco",
];

const BY_COUNTRY: [RegExp, Registry[]][] = [
  [/united states|^usa?$|^u\.s\.|america/, [
    { name: "Grants.gov (all US federal grants)", domain: "grants.gov" },
    { name: "SBIR / STTR", domain: "sbir.gov" },
  ]],
  [/united kingdom|^uk$|england|scotland|wales|northern ireland|britain/, [
    { name: "Innovate UK competitions", domain: "apply-for-innovation-funding.service.gov.uk" },
    { name: "UK Find a Grant", domain: "find-government-grants.service.gov.uk" },
    { name: "UKRI funding finder", domain: "ukri.org" },
  ]],
  [/germany|deutschland/, [{ name: "Förderdatenbank des Bundes", domain: "foerderdatenbank.de", local: true }]],
  [/france/, [
    { name: "Bpifrance", domain: "bpifrance.fr", local: true },
    { name: "Aides-entreprises.fr", domain: "aides-entreprises.fr", local: true },
  ]],
  [/spain|españa/, [{ name: "CDTI", domain: "cdti.es", local: true }]],
  [/italy|italia/, [{ name: "Incentivi.gov.it", domain: "incentivi.gov.it", local: true }]],
  [/netherlands|holland/, [{ name: "RVO", domain: "rvo.nl", local: true }]],
  [/belgium/, [{ name: "VLAIO", domain: "vlaio.be", local: true }]],
  [/sweden/, [
    { name: "Vinnova", domain: "vinnova.se" },
    { name: "Swedish Energy Agency", domain: "energimyndigheten.se", local: true },
  ]],
  [/norway/, [
    { name: "Research Council of Norway", domain: "forskningsradet.no" },
    { name: "Innovation Norway", domain: "innovasjonnorge.no" },
  ]],
  [/denmark/, [{ name: "Innovation Fund Denmark", domain: "innovationsfonden.dk" }]],
  [/finland/, [{ name: "Business Finland", domain: "businessfinland.fi" }]],
  [/austria/, [{ name: "FFG", domain: "ffg.at" }]],
  [/switzerland/, [{ name: "Innosuisse", domain: "innosuisse.admin.ch" }]],
  [/ireland/, [{ name: "Enterprise Ireland", domain: "enterprise-ireland.com" }]],
  [/poland/, [
    { name: "PARP", domain: "parp.gov.pl", local: true },
    { name: "NCBR", domain: "ncbr.gov.pl", local: true },
  ]],
  [/australia/, [
    { name: "business.gov.au grants and programs", domain: "business.gov.au" },
    { name: "GrantConnect", domain: "grants.gov.au" },
  ]],
  [/canada/, [
    { name: "NRC IRAP", domain: "nrc-cnrc.gc.ca" },
    { name: "Innovation, Science and Economic Development Canada", domain: "ised-isde.canada.ca" },
  ]],
  [/new zealand/, [{ name: "Callaghan Innovation", domain: "callaghaninnovation.govt.nz" }]],
  [/singapore/, [{ name: "Enterprise Singapore", domain: "enterprisesg.gov.sg" }]],
  [/india/, [
    { name: "Startup India", domain: "startupindia.gov.in" },
    { name: "BIRAC", domain: "birac.nic.in" },
  ]],
  [/israel/, [{ name: "Israel Innovation Authority", domain: "innovationisrael.org.il" }]],
  [/japan/, [{ name: "NEDO", domain: "nedo.go.jp" }]],
];

/** The registries to search for a company based in this country: its own country's first, then supranational ones. */
export function registriesFor(country: string | null): Registry[] {
  const c = (country ?? "").toLowerCase().trim();
  if (!c) return [];
  const national = BY_COUNTRY.filter(([re]) => re.test(c)).flatMap(([, rs]) => rs);
  const eu = EU_COVERED.some((x) => c.includes(x)) ? EU_WIDE : [];
  return [...national, ...eu];
}
