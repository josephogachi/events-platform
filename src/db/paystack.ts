import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

async function paystack(path: string, body?: object) {
  const res = await fetch(`https://api.paystack.co${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok || !json.status) throw new Error(`Paystack: ${json.message}`);
  return json.data;
}

export async function startPayment(order: { id: string; amount: number; currency: string }, email: string) {
  const data = await paystack("/transaction/initialize", {
    email,
    amount: order.amount, // already in cents
    currency: order.currency,
    reference: order.id,
    callback_url: `${process.env.BETTER_AUTH_URL}/api/paystack/callback`,
  });
  return data.authorization_url as string;
}

// The only place an order becomes paid: we always ask Paystack directly
export async function confirmPayment(reference: string) {
  if (!/^[0-9a-f-]{36}$/.test(reference)) return null;
  const [order] = await db.select().from(orders).where(eq(orders.id, reference));
  if (!order || order.status === "paid") return order ?? null;

  const data = await paystack(`/transaction/verify/${reference}`);
  if (data.status !== "success" || data.amount !== order.amount || data.currency !== order.currency) return order;

  await db.update(orders).set({ status: "paid", providerRef: reference }).where(eq(orders.id, order.id));
  return { ...order, status: "paid" as const };
}