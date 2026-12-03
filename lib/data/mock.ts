import { MOCK_SOURCE_URL, type CallSummary, type ScanResponse, type Verdict } from "@/lib/types";
import { effectiveDeadlineFor } from "./deadline";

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
    id: "eic-challenge-smart-cities",
    title: "EIC Accelerator Challenge 2027: Climate-Neutral and Smart Cities",
    funder: "European Innovation Council",
    url: "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator/eic-accelerator-challenges-2027/climate-neutral-and-smart-cities_en",
    deadline: "2027-01-20",
    amountEur: 2_500_000,
    fitReason: "The challenge names smart thermal networks and waste heat for districts, which is what the company builds.",
    recurring: null,
  },
  {
    id: "cetp",
    title: "Clean Energy Transition Partnership (CETP) joint call",
    funder: "CETPartnership, with Business Finland funding Finnish partners",
    url: "https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026",
    deadline: null,
    amountEur: null,
    fitReason: "Heating and cooling is one of the call's modules; the 2026 call closed, the next is expected around June 2027.",
    recurring: {
      pastOpenings: ["2022-09-14", "2023-09-20", "2024-09-19", "2025-06-11", "2026-06-08"],
      nextExpected: "2027-06",
      source: { url: "https://cetpartnership.eu/calls/joint-call-2026", title: "CETPartnership joint calls" },
    },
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
    checked: 12,
    excluded: 9,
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

  if (callId === "eic-challenge-smart-cities") {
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
          unclearKind: "fact",
          why: "A patent application is filed, but no public evidence of novelty was found.",
          source: { url: MOCK_SOURCE_URL, title: "Mock source", quote: "Mock quote: not taken from the funder's page." },
          ask: {
            id: "q1",
            question: "What technology readiness level has the product reached in the pilots?",
            input: { kind: "number", unit: "TRL", min: 1, max: 9, op: ">=", threshold: 6 },
          },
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
      effectiveDeadline: effectiveDeadlineFor(callId),
    };
  }

  if (callId === "cetp") {
    return {
      callId,
      companyUrl,
      recommendation: "dont_apply",
      headline: "The 2026 call closed on 8 October 2026. Don't apply alone: join a research-institute-led consortium and start partner talks now.",
      rules: [
        {
          text: "Finnish parties join a joint transnational project",
          status: "fail",
          why: "The website names no partners in other countries.",
          ask: { id: "q1", question: "Do you already have partners in at least two other participating countries?", input: { kind: "yesno", passIf: true } },
          source: {
            url: "https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026",
            quote: "Finnish parties can apply for funding from Innovation Funding Agency Business Finland to participate in a joint project.",
          },
        },
        {
          text: "SME project budget of at least €100,000",
          status: "pass",
          why: "Mock: the planned pilot exceeds this.",
          source: { url: "https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026", quote: "for SMEs, at least EUR 100,000" },
        },
        {
          text: "Total financing secured for the whole project",
          status: "unclear",
          unclearKind: "condition",
          why: "The website says nothing about the company's financing.",
          ask: {
            id: "q2",
            question: "How is the company's share of the project financed?",
            input: {
              kind: "choice",
              options: [
                { label: "Equity already raised covers it", status: "pass" },
                { label: "Round in progress, not closed", status: "unclear" },
                { label: "Not financed yet", status: "fail" },
              ],
            },
          },
          source: {
            url: "https://businessfinland.fi/en/services/funding/calls/2026/cetp-funding-call-2026",
            quote: "has secured total financing for the duration of the project",
          },
        },
      ],
      odds: {
        round: "Joint Call 2025",
        stages: [
          { label: "Applied", count: 378 },
          { label: "Invited", count: 121 },
          { label: "Eligible", count: 109 },
          { label: "Funded", count: 50 },
        ],
        successRate: 50 / 378,
        source: { url: "https://cetpartnership.eu/news/cetpartnership-selects-projects-for-funding-under-joint-call-2025" },
      },
      winners: [],
      lookalikes: {
        summary: "Mock: funded district-heating projects were led by research institutes with partners in three countries.",
        closest: [],
      },
      effort: { hours: 200, drivers: ["Pre-proposal, max 10 pages", "Full proposal with IPR, data management, gender and risk", "Consortium building"] },
      eurPerHour: null,
      createdAt,
      effectiveDeadline: null,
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
