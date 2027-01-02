import { redirect } from "next/navigation";
import { confirmPayment } from "@/lib/paystack";

export async function GET(req: Request) {
  const reference = new URL(req.url).searchParams.get("reference") ?? "";
  const order = await confirmPayment(reference).catch(() => null);
  if (!order?.eventId) redirect("/dashboard");
  redirect(`/dashboard/events/${order.eventId}/${order.product.startsWith("card:") ? "card" : "design"}?payment=${order.status === "paid" ? "done" : "pending"}`);
}