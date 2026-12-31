"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { events, orders } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { startPayment } from "@/lib/paystack";
import { listThemes } from "@/lib/themes";

export async function buyTheme(eventId: string, themeId: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.ownerId, user.id)));
  if (!event) return;
  const theme = (await listThemes(event.type, eventId)).find((t) => t.id === themeId);
  if (!theme || theme.price <= 0) return;

  // The price always comes from our database, never from the browser
  const [order] = await db.insert(orders)
    .values({ userId: user.id, eventId, product: `theme:${themeId}`, amount: theme.price * 100, currency: "KES" })
    .returning();
  let url = `/dashboard/events/${eventId}/design?payment=error`;
  try {
    url = await startPayment(order, user.email);
  } catch (error) {
    console.error(error);
  }
  redirect(url);
}