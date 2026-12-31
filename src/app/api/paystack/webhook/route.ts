import { confirmPayment } from "@/lib/paystack";

// Nothing in the request is trusted: the reference is checked with Paystack before anything changes
export async function POST(req: Request) {
  const event = await req.json().catch(() => null);
  if (event?.event === "charge.success") await confirmPayment(String(event.data?.reference ?? ""));
  return new Response("ok");
}