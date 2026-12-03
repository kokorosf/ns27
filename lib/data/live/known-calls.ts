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
  /** Rules the verdict must always check when the pages state them (keeps the deciding rule from going missing). */
  keyRules?: string[];
  /** Past openings, for the "not open yet, expected …" badge. nextExpected is our derivation. */
  openings?: { dates: string[]; nextExpected: string | null; sourceUrl: string };
  note?: string; // shown in the verdict when relevant (e.g. "closed, reopens June 2027")
  /** Pages that list the call's cut-off dates when its own page doesn't (the scan reads them for the next deadline). */
  deadlineUrls?: string[];
}

export const KNOWN_CALLS: KnownCall[] = [
  {
    id: "eic-accelerator",
    title: "EIC Accelerator",
    funder: "European Innovation Council",
    url: "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en",
    // The overview page gives no dates; the EIC's calls page lists the cut-offs (read as of the day in a Time Machine run).
    deadlineUrls: ["https://eic.ec.europa.eu/eic-funding-opportunities/calls-proposals_en"],
    keyRules: ["who may apply: a single SME (or small mid-cap) established in an EU Member State or Associated Country", "technology maturity (TRL)"],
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
      "https://eiceu.com/countries/finland", // all-time Finnish EIC winners (63), unofficial tracker
    ],
    roundLabel: "May–July 2026 cut-offs (results 16 November 2026)",
    roundYear: 2026,
  },
  {
    id: "eic-challenge-smart-cities",
    title: "EIC Accelerator Challenge 2027: Climate-Neutral and Smart Cities",
    funder: "European Innovation Council",
    url: "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator/eic-accelerator-challenges-2027/climate-neutral-and-smart-cities_en",
    keyRules: ["who may apply: a single SME established in an EU Member State or Associated Country", "fit with the challenge priorities (energy and buildings, district energy, waste heat)", "the Mission-city letter of intent"],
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
      "https://eiceu.com/countries/finland", // all-time Finnish EIC winners (63), unofficial tracker
    ],
    roundLabel: "EIC Accelerator May–July 2026 cut-offs, all topics (results 16 November 2026)",
    roundYear: 2026,
  },
  {
    id: "cetp",
    title: "Clean Energy Transition Partnership (CETP) joint call",
    funder: "CETPartnership, with Business Finland funding Finnish partners",
    url: "https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026",
    keyRules: ["the transnational consortium: at least three funded partners from three different countries", "the Finnish SME project budget of at least EUR 100,000", "secured total financing for the project"],
    deadline: null,
    amountEur: null,
    summary:
      "Transnational consortia for clean energy technologies, including heating and cooling. Yearly call; the 2026 call closed 8 October 2026.",
    rulesUrls: [
      "https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026",
      // Call text: the consortium rule ("at least three Beneficiary Partners ... from at least three different countries")
      // sits about 27,300 characters in (research/rule-quotes-verified.md), inside the verdict's 32,000-character read.
      "https://cetpartnership.eu/wp-content/uploads/2026/06/CETP_Joint-Call-2026-CallText_v20260612_FINAL.pdf",
    ],
    resultsUrls: ["https://cetpartnership.eu/news/cetpartnership-selects-projects-for-funding-under-joint-call-2025"],
    // Funded district-heating projects and the path of the company most like ours (research/cetp-district-heating-winners.md)
    winnersUrls: [
      "https://cetpartnership.eu/projects/thermal-energy-storing-and-digitalization-in-district-heating-to-enable-transition-to-renewable-and-resource-efficient-energy-systems",
      "https://cetpartnership.eu/projects/refurbishing-buildings-into-systemic-leverage-points-for-clean-energy-transition",
      "https://cetpartnership.eu/projects/highly-flexible-and-modular-pcm-based-thermal-energy-storage-system-for-efficient-heating-applications-in-the-built-environment",
      "https://utilifeed.com/blog/utilifeed-partners-with-leading-european-entities-in-the-training-project-for-advanced-district-heating-solutions",
      "https://vinnova.se/en/p/digitalisation-of-analytical-functions-for-district-heating-utilities",
    ],
    roundLabel: "Joint Call 2025",
    roundYear: 2025,
    openings: {
      dates: ["2022-09-14", "2023-09-20", "2024-09-19", "2025-06-11", "2026-06-08"],
      nextExpected: "2027-06",
      sourceUrl: "https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026",
    },
    note: "The 2026 call closed on 8 October 2026. It opens every year; since 2025 in June, so expect the next one around June 2027.",
  },
  {
    id: "dut",
    title: "Driving Urban Transitions (DUT) partnership call",
    funder: "DUT Partnership, with Business Finland funding Finnish partners",
    url: "https://businessfinland.fi/en/services/funding/calls/2026/dut-funding-call-2026",
    keyRules: ["the transnational consortium: at least three funded partners from three countries", "the Finnish applicant rules (Business Finland)"],
    deadline: null,
    amountEur: null,
    summary: "Transnational projects on urban transitions: positive energy districts, urban energy, mobility, circular cities.",
    rulesUrls: ["https://businessfinland.fi/en/services/funding/calls/2026/dut-funding-call-2026", "https://dutpartnership.eu/calls/dut-call-2026"],
    resultsUrls: ["https://dutpartnership.eu/news/39-projects-suggested-funding-dut-call-2025"],
    winnersUrls: ["https://dutpartnership.eu/news/39-projects-suggested-funding-dut-call-2025", "https://dutpartnership.eu/projects/pedpower"],
    roundLabel: "DUT Call 2025",
    roundYear: 2025,
    openings: {
      dates: ["2025-09-01", "2026-09-01"],
      nextExpected: "2027-09",
      sourceUrl: "https://dutpartnership.eu/calls/dut-call-2026",
    },
    note: "The 2026 call closed to new applicants on 17 November 2026; expect the next one around September 2027.",
  },
  {
    id: "bf-sprint-grant",
    title: "Sprint Grant for small companies seeking rapid international growth",
    funder: "Business Finland",
    url: "https://businessfinland.fi/en/services/funding/calls/2026/ongoing-sprint-grant-funding",
    keyRules: ["small company: fewer than 50 staff and turnover or balance sheet up to EUR 10 million", "at least EUR 50,000 of equity financing on the balance sheet", "companies five or more years old need a significant innovation-based change of direction"],
    deadline: null,
    amountEur: 100_000,
    summary:
      "Continuous Business Finland grant (since 1 Sep 2026) for small Finnish companies: 75% of a €100,000–133,334 R&D project for international growth, so €75,000–100,000.",
    rulesUrls: ["https://businessfinland.fi/en/services/funding/calls/2026/ongoing-sprint-grant-funding"],
    // No per-call statistics exist. The news page gives Business Finland's overall approval share (no counts, so no funnel);
    // the case page shows a past recipient's path (Polar Night Energy, Tempo funding first).
    resultsUrls: ["https://businessfinland.fi/ajankohtaista/uutiset/2026/tutkimus--ja-kehitystoiminnan-rahoituksen-kysynta-on-ennatysvilkasta"],
    winnersUrls: [
      "https://businessfinland.fi/en/services/Advice-and-market-information/data-bank/cases/2025/energy-stored-in-sand-polar-night-energy-builds-the-future",
    ],
    roundLabel: "Business Finland R&D funding overall (no per-call figures published)",
    roundYear: 2026,
    note: "Continuous call. Register in My Business Finland and meet a Business Finland expert before applying.",
  },
  {
    id: "if26-sme",
    title: "Innovation Fund SME call (IF26)",
    funder: "European Commission (Innovation Fund)",
    url: "https://climate.ec.europa.eu/areas-action/eu-funding-climate-action/innovation-fund/calls-proposals/if26-sme-call_en",
    keyRules: ["capital expenditure of the project between EUR 2.5 million and EUR 20 million", "all consortium members must be SMEs"],
    deadline: null,
    amountEur: null,
    summary:
      "First Innovation Fund call only for SMEs, €200M in total, for small-scale clean-tech projects with capital expenditure between €2.5M and €20M.",
    rulesUrls: [
      "https://climate.ec.europa.eu/areas-action/eu-funding-climate-action/innovation-fund/calls-proposals/if26-sme-call_en",
      "https://transition-pathways.europa.eu/adv-man/news/smes-can-start-preparing-first-innovation-fund-call-reserved-them",
    ],
    resultsUrls: [],
    winnersUrls: [],
    roundLabel: null,
    roundYear: null,
    note: "Published 3 December 2026. Two rounds: deadlines at the end of March 2027 and the end of September 2027. First edition, so no past odds or winners.",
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
