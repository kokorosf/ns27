import { afterEach, beforeEach, expect, test, vi } from "vitest";

// hybrid mode (the public demo server): the sample company replays data/cache, any other website runs live within an hourly cap.

const live = vi.hoisted(() => ({ scans: [] as string[], verdicts: [] as string[] }));
vi.mock("@/lib/data/live/scan", () => ({
  scanCompanyLive: async (url: string) => {
    live.scans.push(url);
    return { company: { name: "Live Co", url }, calls: [] };
  },
}));
vi.mock("@/lib/data/live/verdict", () => ({
  buildVerdictLive: async (callId: string, companyUrl: string) => {
    live.verdicts.push(`${callId} ${companyUrl}`);
    return { callId, companyUrl, rules: [] };
  },
}));

import { buildVerdict, dataMode, isSampleCompany, LiveLimitReached, resetLiveUsageForTests, SampleOnly, scanCompany } from "@/lib/data";
import { POST as scanPOST } from "@/app/api/scan/route";

const SAMPLE = "https://kokorosf.github.io/kaukovahti/";

beforeEach(() => {
  vi.stubEnv("DATA_MODE", "hybrid");
  vi.stubEnv("DEMO_OFFLINE", "");
  vi.stubEnv("SAMPLE_COMPANY_URL", SAMPLE);
  vi.stubEnv("APP_URL", "https://demo.example.com");
  live.scans = [];
  live.verdicts = [];
  resetLiveUsageForTests();
});
afterEach(() => vi.unstubAllEnvs());

test("DEMO_OFFLINE=1 still forces offline over hybrid", () => {
  expect(dataMode()).toBe("hybrid");
  vi.stubEnv("DEMO_OFFLINE", "1");
  expect(dataMode()).toBe("offline");
});

test("the sample company matches with or without www, a trailing slash, index.html or capitals; the app's backup copy too", () => {
  for (const u of [SAMPLE, "https://kokorosf.github.io/kaukovahti", "http://www.Kokorosf.github.io/kaukovahti/index.html"]) {
    expect(isSampleCompany(u)).toBe(true);
  }
  expect(isSampleCompany("https://demo.example.com/sample-company/index.html")).toBe(true);
  expect(isSampleCompany("http://localhost:3000/sample-company/")).toBe(true);
  expect(isSampleCompany("https://kokorosf.github.io/other/")).toBe(false);
  expect(isSampleCompany("https://someone-else.example/sample-company/")).toBe(false);
  expect(isSampleCompany("not a url")).toBe(false);
});

test("sample company: scan and cached verdicts come from data/cache and never call the live APIs", async () => {
  const scan = await scanCompany(SAMPLE);
  expect(scan.company.name).toBe("Kaukovahti");
  const callId = scan.calls[0].id;
  const v = await buildVerdict(callId, SAMPLE);
  expect(v.callId).toBe(callId);
  expect(live.scans).toEqual([]);
  expect(live.verdicts).toEqual([]);
});

test("sample company with a call that has no cached verdict: built live", async () => {
  await buildVerdict("no-such-cached-call", SAMPLE);
  expect(live.verdicts).toEqual([`no-such-cached-call ${SAMPLE}`]);
});

test("any other website runs live", async () => {
  const scan = await scanCompany("https://startup.example");
  expect(scan.company.name).toBe("Live Co");
  await buildVerdict("cetp", "https://startup.example");
  expect(live.scans).toEqual(["https://startup.example"]);
  expect(live.verdicts).toEqual(["cetp https://startup.example"]);
});

test("hourly cap: live scans past the limit are refused, the sample company still works, the route answers 429", async () => {
  vi.stubEnv("LIVE_SCANS_PER_HOUR", "2");
  await scanCompany("https://a.example");
  await scanCompany("https://b.example");
  await expect(scanCompany("https://c.example")).rejects.toBeInstanceOf(LiveLimitReached);
  expect(live.scans.length).toBe(2);
  expect((await scanCompany(SAMPLE)).company.name).toBe("Kaukovahti");
  const res = await scanPOST(new Request("http://localhost/api/scan", { method: "POST", body: JSON.stringify({ url: "https://d.example" }) }));
  expect(res.status).toBe(429);
  expect((await res.json()).error).toContain("sample company");
});

test("hourly cap on live verdicts", async () => {
  vi.stubEnv("LIVE_VERDICTS_PER_HOUR", "1");
  await buildVerdict("cetp", "https://a.example");
  await expect(buildVerdict("cetp", "https://b.example")).rejects.toBeInstanceOf(LiveLimitReached);
});

test("offline (DEMO_OFFLINE=1): another website gets a clear answer, not the sample company's results as its own", async () => {
  vi.stubEnv("DEMO_OFFLINE", "1");
  vi.stubEnv("SAMPLE_COMPANY_URL", ""); // the cache knows its own company
  expect((await scanCompany(SAMPLE)).company.url).toBe(SAMPLE);
  expect((await scanCompany("https://www.kokorosf.github.io/kaukovahti/index.html")).company.url).toBe(SAMPLE);
  await expect(scanCompany("https://www.carbonaide.com/")).rejects.toBeInstanceOf(SampleOnly);
  await expect(buildVerdict("cetp", "https://www.carbonaide.com/")).rejects.toThrow(/sample company/);
  expect((await buildVerdict("cetp", SAMPLE)).callId).toBe("cetp");
  const res = await scanPOST(new Request("http://localhost/api/scan", { method: "POST", body: JSON.stringify({ url: "https://www.carbonaide.com/" }) }));
  expect(res.status).toBe(422);
  expect((await res.json()).error).toBe(
    `This demo server replays one cached sample company, so it can't read www.carbonaide.com right now. Try the sample company: ${SAMPLE}`,
  );
  expect(live.scans).toEqual([]);
});
