import { NextResponse, type NextRequest } from "next/server";
import { BUYER_COOKIE, invoicePortalLink } from "@/lib/creem";
import { DEMO_USER_ID } from "@/lib/types";

// GET → redirect to the buyer's CREEM customer portal: invoices and receipts for the credit packs (Track B).
// Only from the browser that paid (BUYER_COOKIE, set by the return page).
export async function GET(req: NextRequest) {
  const text = (body: string, status: number) => new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8" } });
  try {
    const link = await invoicePortalLink(DEMO_USER_ID, req.cookies.get(BUYER_COOKIE)?.value);
    if (link) return NextResponse.redirect(link);
    return text("Invoices open from the browser that bought the pack. CREEM also emailed the buyer a link to them.", 404);
  } catch (err) {
    const reason = err instanceof Error ? err.message : "CREEM unavailable";
    return text(`Invoices are not available right now (${reason}). Try again in a moment.`, 503);
  }
}
