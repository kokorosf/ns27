import { expect, test } from "vitest";
import { POST } from "@/app/api/scan/route";
import { PAID_KEYS } from "@/lib/types";

const scan = (body: unknown) =>
  POST(new Request("http://localhost/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }));

test("rejects invalid url", async () => {
  for (const url of ["not a url", "ftp://x.y", ""]) {
    const res = await scan({ url });
    expect(res.status).toBe(400);
    expect(await res.json()).toHaveProperty("error");
  }
});

test("rejects a body that isn't JSON", async () => {
  const res = await POST(new Request("http://localhost/api/scan", { method: "POST", body: "url=https://x" }));
  expect(res.status).toBe(400);
});

test("no paid keys in the free scan", async () => {
  const res = await scan({ url: "https://sample.example" });
  expect(res.status).toBe(200);
  const text = await res.text();
  for (const k of PAID_KEYS) expect(text).not.toContain(`"${k}"`);
});
