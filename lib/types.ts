// Shared contract for all three tracks. Import these names exactly; change them only with the team.

export type RuleStatus = "pass" | "fail" | "unclear";
export interface Source { url: string; title?: string; quote?: string }

export interface CompanyProfile {
  url: string; name: string; country: string | null; stage: string | null;
  sector: string | null; teamSize: number | null; trl: number | null; summary: string;
}

/** Free: shown in the call list before any credit is spent. */
export interface CallSummary {
  id: string; title: string; funder: string; url: string;
  deadline: string | null; amountEur: number | null; fitReason: string;
  recurring: RecurringInfo | null; // filled only if Time Machine works
}
export interface RecurringInfo { pastOpenings: string[]; nextExpected: string | null; source: Source }
export interface ScanResponse {
  company: CompanyProfile; calls: CallSummary[];
  checked?: number; // calls looked at (known calls + search results), real count
  excluded?: number; // checked minus the calls shown
  projectId?: string; // the company page: /companies/<projectId>
  scannedAt?: string; // when this list was made (ISO); stored scans are re-checked when older than a day
  stale?: boolean; // a stored scan older than a day
  sinceLastCheck?: ScanChanges | null; // what changed since the previous check of the same website
  asOf?: string; // Time Machine run: YYYY-MM-DD; everything was read from copies captured before this day
  asOfNote?: string; // Time Machine run that read the company's earlier website (e.g. lovable.dev for lovable.app)
}

/** Calls that appeared or went away since the previous check (titles). Removed = closed or no longer found. */
export interface ScanChanges { since: string; added: string[]; removed: string[] }

/** A company the workspace added (GET /api/projects); its page is /companies/<id>. */
export interface ScanHistoryRow { id: string; url: string; name: string; country: string | null; sector: string | null; calls: number; scannedAt: string; stale: boolean; asOf: string | null }

/** source.quote holds the funder's own words. */
export interface Rule {
  text: string; status: RuleStatus; why: string; source: Source;
  ask?: ClientQuestion | null; // optional: a question for the client that settles this rule (fail/unclear rules)
  /** unclear rules only: "fact" = a fact about the company one question settles (size, country, TRL);
   *  "condition" = something the company must arrange or do (partners, a required letter of intent, financing). */
  unclearKind?: "fact" | "condition" | null;
}

/** The badge in plain words, from the rules: e.g. "Eligible if 3 facts check out". See verdictSummary() in lib/data/score.ts. */
export interface VerdictSummary { label: string; blockers: number; factsToConfirm: number; openConditions: number }

/**
 * A question the consultant asks the client to settle a rule. The input decides how the screen shows it, and how
 * an answer changes the rule's status (see lib/data/answers.ts, which also recomputes the recommendation):
 *   yesno  -> yes/no buttons; the answer equal to passIf passes, the other fails
 *   number -> a number box (min and max, when set, bound it); passes when `value op threshold` holds
 *   choice -> one option per button or dropdown entry; each option carries the status it leads to
 *   text   -> a written answer; Claude Opus reads it against the funder's words and re-marks the rule (answers.ts, judge-answer.ts)
 */
export type ClientInput =
  | { kind: "yesno"; passIf: boolean }
  | { kind: "number"; unit: string | null; min: number | null; max: number | null; op: "<" | "<=" | ">" | ">=" | "=="; threshold: number }
  | { kind: "choice"; options: { label: string; status: RuleStatus }[] }
  | { kind: "text"; placeholder: string | null };
export interface ClientQuestion { id: string; question: string; input: ClientInput }
/** One answer per question id: boolean for yesno, number for number, the option label for choice, a string for text. */
export type ClientAnswers = Record<string, boolean | number | string | null>;
/** Claude Opus's reading of a written client answer against the rule's quoted words (POST /api/calls/[id]/answer). */
export interface AnswerJudgement { status: RuleStatus; why: string; followUp: string | null; model: string }
export type JudgeAnswerResponse = { judgement: AnswerJudgement } | { error: string };
export interface OddsStage { label: "Applied" | "Interviewed" | "Funded" | string; count: number }
export interface Odds { round: string; stages: OddsStage[]; successRate: number; source: Source }
export interface Winner {
  company: string; country: string | null; year: number; amountEur: number | null; source: Source;
  whySimilar?: string;
}
/** A past winner profiled from its own website with Keenable SELECT (precomputed per call; see scripts/winners-table.ts). */
export interface WinnerProfile {
  company: string; country: string | null; website: string | null;
  product: string | null; customers: string | null; stage: string | null;
  evidence: { field: string; quote: string }[]; // verbatim quotes SELECT checked against the page
  sourceUrl: string;
}
/** summary reads like "3 of 35 were Nordic seed-stage cleantech". */
export interface Lookalikes { summary: string; closest: Winner[] }
export interface Effort { hours: number; drivers: string[] }
export type Recommendation = "apply" | "apply_with_fixes" | "dont_apply";

/** Official register data and public financials, when the company can be found (Finland only for now). */
export interface CompanyFacts {
  name: string; businessId: string; registered: string | null; legalForm: string | null;
  industry: string | null; city: string | null; active: boolean; flags: string[];
  revenueEur: number | null; resultEur: number | null; employees: number | null; financialYear: string | null;
  source: Source; // the register entry
  financialsSource: Source | null; // where the revenue / result / staff figures were read
}

/** The deadline that actually binds once preparation steps are counted (e.g. EIC short-proposal GO first). Always derived. */
export interface EffectiveDeadline { date: string; why: string; source: Source }

/** What changed since the previous edition, read with Keenable Time Machine. Each quote was checked against its page. */
export interface RoundChanges {
  previousUrl: string; previousCapturedAt: string | null;
  items: { kind: "new" | "removed" | "changed"; text: string; quoteNow: string | null; quoteBefore: string | null }[];
}

/** Paid: never leaves the server unless a credit was debited. */
export interface Verdict {
  callId: string; companyUrl: string; recommendation: Recommendation; headline: string;
  rules: Rule[]; odds: Odds | null; winners: Winner[]; lookalikes: Lookalikes | null;
  effort: Effort; eurPerHour: number | null; createdAt: string;
  companyFacts?: CompanyFacts | null; // optional: absent in mocks and for companies outside the Finnish register
  effectiveDeadline?: EffectiveDeadline | null; // optional: only where we can derive it (EIC)
  winnersTable?: WinnerProfile[] | null; // optional: past winners profiled from their own sites (SELECT), where precomputed
  changes?: RoundChanges | null; // optional: rule changes since the previous edition (Time Machine)
}
export const PAID_KEYS = ["recommendation", "headline", "rules", "odds", "winners", "lookalikes", "effort", "eurPerHour", "companyFacts", "effectiveDeadline", "winnersTable", "changes"] as const;

// API responses
export type VerdictResponse =
  | { status: "unlocked"; verdict: Verdict; balance: number }
  | { status: "insufficient_credits"; balance: number } // HTTP 402
  | { status: "refunded"; reason: string; balance: number } // HTTP 200
  | { status: "error"; reason: string; balance: number } // HTTP 503
  | { status: "limit_reached"; balance: number; member: string; used: number; limit: number }; // HTTP 403: this consultant's monthly limit
// GET /api/calls/[id]/verdict?companyUrl=…: read-only, never takes a credit. Paid fields only if this user already paid.
export type VerdictCheckResponse = { status: "unlocked"; verdict: Verdict; balance: number } | { status: "locked"; balance: number };

export type Pack = "p1" | "p10" | "p50";
// CREEM test mode's card for a successful payment, with any future date and any CVC (docs.creem.io/getting-started/test-mode.md, checked 3 Dec).
export const CREEM_TEST_CARD = "4111 1111 1111 1111";
export const PACKS: Record<Pack, { credits: number; priceEur: number }> = {
  p1: { credits: 1, priceEur: 5 },
  p10: { credits: 10, priceEur: 40 },
  p50: { credits: 50, priceEur: 150 },
};
// The one demo user. Set DEMO_USER_ID on the server for a fresh wallet (deploy/reset-demo.sh). Server-side only.
export const DEMO_USER_ID = process.env.DEMO_USER_ID || "demo";

/** One line on the usage page: CREEM's credit entry, labelled with what it was for. Newest first. */
export interface CreditEntry {
  id: string; transactionId: string;
  kind: "grant" | "debit" | "refund" | "credit" | "clawback"; // grant = pack bought, debit = verdict unlocked, refund = debit reversed, clawback = a refunded pack's credits taken back
  side: "credit" | "debit"; amount: number; reference: string | null; createdAt: string;
  label?: string; // for people: the pack ("10 checks (€40)") or the call's title; reference stays the raw id
}
/** GET /api/credits */
export interface CreditsResponse { balance: number; entries: CreditEntry[]; invoices?: boolean; offline?: boolean } // invoices: this browser paid, so /api/credits/invoices opens its CREEM portal; offline: the offline demo ledger is on (CREEM_OFFLINE=1)

/** Marks mock values that nobody has verified, so they cannot be mistaken for real data. */
export const MOCK_SOURCE_URL = "https://example.invalid/mock";

/** "Watch this call": Keenable Monitors on the funder's call page and on the funder's site for the next edition. */
export interface WatchedMonitor {
  id: string; kind: "page" | "search"; status: string;
  what: string; // plain-words description, e.g. "Changes to the call page (deadline, rules, opening)"
}
export interface WatchUpdate { kind: "page" | "search"; title: string; url: string | null; at: string | null }
export interface WatchResponse {
  callId: string; watching: boolean; monitors: WatchedMonitor[];
  updates: WatchUpdate[]; // newest first: page changes and new pages found; empty until Keenable's first runs
}

/** Workspace (lean): the agency's pooled CREEM credits, named members, optional monthly limits per member. No login. */
export type MemberRole = "manager" | "consultant" | "agent";
export interface WorkspaceMember {
  id: string; name: string; role: MemberRole;
  monthlyLimit: number | null; // null = no limit
  usedThisMonth: number; // verdicts opened this calendar month (UTC), refunds not counted
}
export interface UsageRow {
  memberId: string; memberName: string; callId: string; callTitle: string | null; companyUrl: string;
  at: string; refunded: boolean;
}
export interface WorkspaceResponse {
  workspaceId: string; balance: number | null; actingAs: string; // member id
  members: WorkspaceMember[]; usage: UsageRow[]; // newest first
}
