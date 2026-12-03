import { connection } from "next/server";

// STUB (Task 0). Track B, task B2 replaces this with the real balance from the ledger.
export async function GET() {
  await connection(); // always answer at request time, never from a build-time copy
  return Response.json({ balance: 99 });
}
