"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { cards, isCard } from "@/cards";
import { db } from "@/db";
import { cardDesigns } from "@/db/card-schema";
import { events, orders } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { requireUser } from "@/lib/auth";
import { startPayment } from "@/lib/paystack";
import { isPremium } from "@/lib/premium";
import { categories } from "@/lib/templates";

async function ownEvent(id: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) throw new Error("Not allowed");
  return { user, event };
}

async function published(id: string, category: string) {
  const [card] = await db.select().from(cardDesigns)
    .where(and(eq(cardDesigns.id, id), eq(cardDesigns.category, category), eq(cardDesigns.hidden, false)));
  return card;
}

export async function chooseCard(eventId: string, key: string) {
  const { event } = await ownEvent(eventId);
  if (isCard(key)) {
    if (cards[key].premium && !(await isPremium(event))) return;
  } else {
    const card = await published(key, event.type);
    if (!card) return;
    const [paid] = await db.select().from(orders)
      .where(and(eq(orders.eventId, eventId), eq(orders.product, `card:${key}`), eq(orders.status, "paid"))).limit(1);
    if (card.price > 0 && !paid) return;
  }
  await db.update(events).set({ theme: sql`${events.theme} || ${JSON.stringify({ card: key })}::jsonb` }).where(eq(events.id, eventId));
  refresh();
}

export async function buyCard(eventId: string, cardId: string) {
  const { user, event } = await ownEvent(eventId);
  const card = await published(cardId, event.type);
  if (!card || card.price <= 0) return;
  const [order] = await db.insert(orders)
    .values({ userId: user.id, eventId, product: `card:${cardId}`, amount: card.price * 100, currency: "KES" })
    .returning();
  let url = `/dashboard/events/${eventId}/card?payment=error`;
  try {
    url = await startPayment(order, user.email);
  } catch (error) {
    console.error(error);
  }
  redirect(url);
}

export async function saveCard(id: string | null, form: FormData) {
  await requireAdmin();
  const text = (key: string) => String(form.get(key) ?? "").trim().slice(0, 80);
  const [name, category, layout, bg, accent, intro] = ["name", "category", "layout", "bg", "accent", "intro"].map(text);
  const price = Math.round(Number(form.get("price")));
  const colour = /^#[0-9a-f]{6}$/i;
  if (!name || !intro || !Object.hasOwn(categories, category) || !isCard(layout)) return;
  if (!colour.test(bg) || !colour.test(accent) || !(price >= 0 && price <= 100_000)) return;
  const values = { name, category, layout, bg, accent, intro, price, hidden: form.get("hidden") === "on" };
  if (id) await db.update(cardDesigns).set(values).where(eq(cardDesigns.id, id));
  else await db.insert(cardDesigns).values(values);
  refresh();
}