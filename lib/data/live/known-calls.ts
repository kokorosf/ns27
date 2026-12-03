// Calls we have already researched by hand (3 December 2026), with the pages that hold
// their rules, past-round numbers and winners. The live scan always offers the ones that
// fit; the live verdict reads these pages first instead of searching for them.
// Every URL here was opened or returned by Keenable today. Keep ids stable: the UI and
// the offline cache use them.

export interface KnownCall {
  id: string;
  title: string;
  funder: string;
  url: string; // the call's own page
  deadline: string | null; // YYYY-MM-DD
  amountEur: number | null; // max per applicant, when stated
  summary: string; // one line, used by the scan to decide fit
  rulesUrls: string[]; // pages quoted for eligibility rules (first = main)
  resultsUrls: string[]; // past-round numbers (applications, interviews, funded)
  winnersUrls: string[]; // past-round winners
  roundLabel: string | null; // which past round the numbers describe
  roundYear: number | null;
  note?: string; // shown in the verdict when relevant (e.g. "closed, reopens June 2027")
}

export const KNOWN_CALLS: KnownCall[] = [
  {
    id: "eic-accelerator",
    title: "EIC Accelerator",
    funder: "European Innovation Council",
    url: "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en",
    deadline: "2027-01-20",
    amountEur: 2_500_000,
    summary: "EU grant up to €2.5M plus equity for single deep-tech SMEs scaling a breakthrough innovation.",
    rulesUrls: [
      "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/HORIZON-EIC-2027-ACCELERATOR-01",
      "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en",
    ],
    resultsUrls: [
      "https://eic.ec.europa.eu/news/european-innovation-council-selects-35-deep-tech-companies-its-accelerator-support-2026-11-16_en",
    ],
    winnersUrls: [
      "https://eic.ec.europa.eu/document/download/b9e5675e-940d-4ad4-acfb-2019912077d2_en?filename=EIC%20Accelerator-May-July%202026%20Cut%20Off.pdf",
    ],
    roundLabel: "May–July 2026 cut-offs (results 16 November 2026)",
    roundYear: 2026,
  },
  {
    id: "eic-challenge-smart-cities",
    title: "EIC Accelerator Challenge 2027: Climate-Neutral and Smart Cities",
    funder: "European Innovation Council",
    url: "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator/eic-accelerator-challenges-2027/climate-neutral-and-smart-cities_en",
    deadline: "2027-01-20",
    amountEur: 2_500_000,
    summary:
      "EIC Accelerator challenge for city climate tech: building retrofits, district energy, waste heat, smart thermal networks, smart grids.",
    rulesUrls: [
      "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator/eic-accelerator-challenges-2027/climate-neutral-and-smart-cities_en",
      "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/HORIZON-EIC-2027-ACCELERATOR-01",
    ],
    resultsUrls: [
      "https://eic.ec.europa.eu/news/european-innovation-council-selects-35-deep-tech-companies-its-accelerator-support-2026-11-16_en",
    ],
    winnersUrls: [
      "https://eic.ec.europa.eu/document/download/b9e5675e-940d-4ad4-acfb-2019912077d2_en?filename=EIC%20Accelerator-May-July%202026%20Cut%20Off.pdf",
    ],
    roundLabel: "EIC Accelerator May–July 2026 cut-offs, all topics (results 16 November 2026)",
    roundYear: 2026,
  },
  {
    id: "cetp",
    title: "Clean Energy Transition Partnership (CETP) joint call",
    funder: "CETPartnership, with Business Finland funding Finnish partners",
    url: "https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026",
    deadline: null,
    amountEur: null,
    summary:
      "Transnational consortia for clean energy technologies, including heating and cooling. Yearly call; the 2026 call closed 8 October 2026.",
    rulesUrls: ["https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026"],
    resultsUrls: ["https://cetpartnership.eu/news/cetpartnership-selects-projects-for-funding-under-joint-call-2025"],
    winnersUrls: ["https://cetpartnership.eu/news/cetpartnership-selects-projects-for-funding-under-joint-call-2025"],
    roundLabel: "Joint Call 2025",
    roundYear: 2025,
    note: "The 2026 call closed on 8 October 2026. The call has opened every June, so expect the next one around June 2027.",
  },
  {
    id: "dut",
    title: "Driving Urban Transitions (DUT) partnership call",
    funder: "DUT Partnership, with Business Finland funding Finnish partners",
    url: "https://businessfinland.fi/en/services/funding/calls/2026/dut-funding-call-2026",
    deadline: null,
    amountEur: null,
    summary: "Transnational projects on urban transitions: positive energy districts, urban energy, mobility, circular cities.",
    rulesUrls: ["https://businessfinland.fi/en/services/funding/calls/2026/dut-funding-call-2026"],
    resultsUrls: ["https://dutpartnership.eu/news/39-projects-suggested-funding-dut-call-2025"],
    winnersUrls: ["https://dutpartnership.eu/news/39-projects-suggested-funding-dut-call-2025"],
    roundLabel: "DUT Call 2025",
    roundYear: 2025,
  },
  {
    id: "bf-creative-rd",
    title: "R&D funding call for creative industries and companies that utilize creative know-how",
    funder: "Business Finland",
    url: "https://businessfinland.fi/en/services/funding/calls/2026/rd-funding-call-for-creative-industries-and-companies-that-utilize-creative-know-how",
    deadline: "2027-03-01",
    amountEur: null,
    summary: "Finnish SMEs and mid-caps in creative industries, or using creative know-how for at least 40% of project costs. €9M for 2027.",
    rulesUrls: [
      "https://businessfinland.fi/en/services/funding/calls/2026/rd-funding-call-for-creative-industries-and-companies-that-utilize-creative-know-how",
    ],
    resultsUrls: [
      "https://y-lehti.fi/business-finland-pienilla-luovien-alojen-yrityksilla-havaittavissa-kunnianhimon-kasvua-tutkimus-ja-kehitystyon-saralla",
      "https://www.businessfinland.fi/ajankohtaista/tiedotteet/2025/luovien-alojen-rahoitus",
    ],
    winnersUrls: [],
    roundLabel: "2026 round",
    roundYear: 2026,
  },
];

export function knownCall(id: string): KnownCall | undefined {
  return KNOWN_CALLS.find((c) => c.id === id);
}
