// STUB (Task 0). Track B, task B3 replaces this: verify the creem-signature header
// against the raw body, store the event id, and grant credits once per checkout.
export async function POST(req: Request) {
  await req.text();
  return Response.json({ received: true });
}
