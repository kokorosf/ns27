import { connection } from "next/server";
import { balance } from "@/lib/credits/ledger";
import { DEMO_USER_ID, type WorkspaceResponse } from "@/lib/types";
import { listMembers, memberFromRequest, usageLog } from "@/lib/workspace";

// GET → the workspace: members with this month's usage and limits, the usage log, the pooled balance, who you act as.
export async function GET(req: Request) {
  await connection();
  const ws = DEMO_USER_ID;
  const bal = await balance(ws).catch(() => null);
  return Response.json({
    workspaceId: ws,
    balance: bal,
    actingAs: memberFromRequest(req, ws),
    members: listMembers(ws),
    usage: usageLog(ws, 50),
  } satisfies WorkspaceResponse);
}
