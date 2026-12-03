import { NextResponse, type NextRequest } from "next/server";

// STUB (Task 0). Track B, task B4 replaces this: look the checkout up at CREEM and grant credits once.
export async function GET(req: NextRequest) {
  return NextResponse.redirect(new URL("/checkout/return?ok=1", req.nextUrl.origin));
}
