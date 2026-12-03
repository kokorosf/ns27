import { DEMO_USER_ID } from "@/lib/types";
import { getMember, MEMBER_COOKIE } from "@/lib/workspace";

// POST {memberId} → act as this member (a cookie). Demo only: there is no login.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { memberId?: unknown };
  const id = typeof body.memberId === "string" ? body.memberId : "";
  const m = getMember(DEMO_USER_ID, id);
  if (!m) return Response.json({ error: "No such member" }, { status: 400 });
  return new Response(JSON.stringify(m), {
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": `${MEMBER_COOKIE}=${encodeURIComponent(m.id)}; Path=/; SameSite=Lax; Max-Age=2592000`,
    },
  });
}
