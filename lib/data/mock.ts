import { MOCK_SOURCE_URL, type CallSummary, type ScanResponse, type Verdict } from "@/lib/types";

// Mock data for building screens and payments before the live data track is ready.
// Real, checked values carry their real source URL. Everything else points at
// MOCK_SOURCE_URL so it cannot be mistaken for real data.

const EIC_RESULTS_URL =
  "https://eic.ec.europa.eu/news/european-innovation-council-selects-35-deep-tech-companies-its-accelerator-support-2026-11-16_en";
const EIC_WINNERS_PDF =
  "https://eic.ec.europa.eu/document/download/b9e5675e-940d-4ad4-acfb-2019912077d2_en?filename=EIC%20Accelerator-May-July%202026%20Cut%20Off.pdf";
const EIC_TOPIC_URL =
  "https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/topic-details/HORIZON-EIC-2027-ACCELERATOR-01";

const CALLS: CallSummary[] = [
  {
    id: "eic-accelerator",
    title: "EIC Accelerator",
    funder: "European Innovation Council",
    url: "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en",
    deadline: "2027-01-20",
    amountEur: 2_500_000,
    fitReason: "Single deep-tech SME with a piloted product looking for a large grant to scale.",
    recurring: null,
  },
  {
    id: "bf-sprint-grant",
    title: "Sprint Grant for small companies seeking rapid international growth",
    funder: "Business Finland",
    url: "https://www.businessfinland.fi/en/services/funding/calls/2026/ongoing-sprint-grant-funding",
    deadline: null,
    amountEur: null,
    fitReason: "Small Finnish company preparing to grow abroad (mock reason, not yet checked).",
    recurring: null,
  },
];

export async function mockScan(url: string): Promise<ScanResponse> {
  return {
    company: {
      url,
      name: "Sample company (name to be chosen)",
      country: "Finland",
      stage: "seed",
      sector: "AI for district heating networks",
      teamSize: 8,
      trl: 6,
      summary:
        "Fictional Espoo startup, founded 2025. Predicts failures in district heating networks; pilots with two municipal utilities.",
    },
    calls: CALLS,
  };
}

export async function mockVerdict(callId: string, companyUrl: string): Promise<Verdict> {
  const createdAt = new Date().toISOString();

  if (callId === "eic-accelerator") {
    const successRate = 35 / 453;
    const hours = 120;
    return {
      callId,
      companyUrl,
      recommendation: "apply_with_fixes",
      headline: "Apply, but strengthen the novelty case first.",
      rules: [
        {
          text: "A single SME established in an EU Member State or an Associated Country",
          status: "pass",
          why: "Finnish limited company with 8 employees.",
          source: {
            url: EIC_TOPIC_URL,
            title: "EU Funding & Tenders Portal: HORIZON-EIC-2027-ACCELERATOR-01",
            quote: "a single company classified as a SME, and established within a Member State or an Associated Country",
          },
        },
        {
          text: "Technology validated in a relevant environment (mock rule)",
          status: "pass",
          why: "Pilots with two municipal utilities (TRL 6).",
          source: { url: MOCK_SOURCE_URL, title: "Mock source", quote: "Mock quote: not taken from the funder's page." },
        },
        {
          text: "Breakthrough innovation beyond the state of the art (mock rule)",
          status: "unclear",
          why: "A patent application is filed, but no public evidence of novelty was found.",
          source: { url: MOCK_SOURCE_URL, title: "Mock source", quote: "Mock quote: not taken from the funder's page." },
        },
      ],
      odds: {
        round: "November 2026",
        stages: [
          { label: "Applied", count: 453 },
          { label: "Interviewed", count: 88 },
          { label: "Funded", count: 35 },
        ],
        successRate,
        source: { url: EIC_RESULTS_URL, title: "EIC selects 35 deep tech companies (16 November 2026)" },
      },
      winners: [
        { company: "Carbonaide Oy", country: "Finland", year: 2026, amountEur: null, source: { url: EIC_WINNERS_PDF } },
        { company: "Modvion AB", country: "Sweden", year: 2026, amountEur: null, source: { url: EIC_WINNERS_PDF } },
        { company: "Nordic Salt Cycle ApS", country: "Denmark", year: 2026, amountEur: null, source: { url: EIC_WINNERS_PDF } },
        { company: "Unbound Potential", country: "Switzerland", year: 2026, amountEur: null, source: { url: EIC_WINNERS_PDF } },
      ],
      lookalikes: {
        summary: "6 of 35 winners were Nordic, and about 15 worked on climate, energy or circular technology (our own grouping).",
        closest: [
          {
            company: "Carbonaide Oy", country: "Finland", year: 2026, amountEur: null,
            source: { url: EIC_WINNERS_PDF }, whySimilar: "Finnish cleantech company.",
          },
          {
            company: "Unbound Potential", country: "Switzerland", year: 2026, amountEur: null,
            source: { url: EIC_WINNERS_PDF }, whySimilar: "Energy storage for renewable grids.",
          },
          {
            company: "Modvion AB", country: "Sweden", year: 2026, amountEur: null,
            source: { url: EIC_WINNERS_PDF }, whySimilar: "Nordic energy hardware.",
          },
        ],
      },
      effort: {
        hours,
        drivers: ["Short proposal", "Full proposal with pitch deck and financials", "3-minute video", "Jury interview"],
      },
      eurPerHour: Math.round((2_500_000 * successRate) / hours),
      createdAt,
    };
  }

  if (callId === "bf-sprint-grant") {
    return {
      callId,
      companyUrl,
      recommendation: "apply",
      headline: "Strong fit: a small Finnish company with a tested product (mock verdict).",
      rules: [
        {
          text: "Company registered in Finland (mock rule)",
          status: "pass",
          why: "Registered in Espoo.",
          source: { url: MOCK_SOURCE_URL, title: "Mock source", quote: "Mock quote: not taken from the funder's page." },
        },
        {
          text: "Small company aiming for international growth (mock rule)",
          status: "pass",
          why: "8 employees and pilots that can be repeated in other countries.",
          source: { url: MOCK_SOURCE_URL, title: "Mock source", quote: "Mock quote: not taken from the funder's page." },
        },
      ],
      odds: null,
      winners: [],
      lookalikes: null,
      effort: { hours: 30, drivers: ["Online application", "Growth plan"] },
      eurPerHour: null,
      createdAt,
    };
  }

  throw new Error(`Unknown call id: ${callId}`);
}
