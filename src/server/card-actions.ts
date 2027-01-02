"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { cards, isCard } from "@/cards";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { isPremium } from "@/lib/premium";

export async function chooseCard(eventId: string, key: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.ownerId, user.id)));
  if (!event || !isCard(key) || (cards[key].premium && !(await isPremium(event)))) return;
  await db.update(events).set({ theme: sql`${events.theme} || ${JSON.stringify({ card: key })}::jsonb` }).where(eq(events.id, eventId));
  refresh();
}