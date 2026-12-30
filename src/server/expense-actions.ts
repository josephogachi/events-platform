"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { expenses } from "@/db/schema";
import { getAccess } from "@/lib/access";

async function canSpend(eventId: string) {
  const access = await getAccess(eventId);
  if (!access || access.role === "secretary") throw new Error("Not allowed");
}

export async function addExpense(eventId: string, form: FormData) {
  await canSpend(eventId);
  const description = String(form.get("description") ?? "").trim().slice(0, 150);
  const amount = Math.round(Number(form.get("amount")) * 100);
  if (!description || !(amount > 0 && amount <= 1_000_000_000)) return;
  await db.insert(expenses).values({ eventId, description, amount });
  refresh();
}

export async function removeExpense(eventId: string, id: string) {
  await canSpend(eventId);
  await db.delete(expenses).where(and(eq(expenses.id, id), eq(expenses.eventId, eventId)));
  refresh();
}