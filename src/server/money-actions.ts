"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { channels, contributions, events } from "@/db/schema";
import { requireUser } from "@/lib/auth";

const field = (f: FormData, key: string) => String(f.get(key) ?? "").trim().slice(0, 100);

async function ownEvent(eventId: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.ownerId, user.id)));
  if (!event) throw new Error("Not allowed");
  return user;
}

export async function addChannel(eventId: string, form: FormData) {
  await ownEvent(eventId);
  const type = field(form, "type") as "phone" | "till" | "paybill";
  const accountName = field(form, "accountName");
  const accountNumber = field(form, "accountNumber");
  if (!["phone", "till", "paybill"].includes(type) || !accountName || !accountNumber) return;
  await db.insert(channels).values({ eventId, type, accountName, accountNumber, reference: field(form, "reference") });
  refresh();
}

export async function removeChannel(eventId: string, id: string) {
  await ownEvent(eventId);
  await db.delete(channels).where(and(eq(channels.id, id), eq(channels.eventId, eventId)));
  refresh();
}

// Public: a guest records what they sent. It stays "reported" until the host confirms it.
export async function reportContribution(eventId: string, form: FormData) {
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.status, "live")));
  const name = field(form, "name");
  const amount = Math.round(Number(form.get("amount")) * 100);
  const transactionCode = field(form, "code").toUpperCase();
  if (!event || !name || !transactionCode || !(amount > 0 && amount <= 100_000_000)) return;
  await db.insert(contributions).values({ eventId, name, amount, transactionCode, status: "reported" }).onConflictDoNothing();
  refresh();
}

export async function confirmContribution(eventId: string, id: string) {
  const user = await ownEvent(eventId);
  await db.update(contributions).set({ status: "confirmed", confirmedBy: user.id }).where(and(eq(contributions.id, id), eq(contributions.eventId, eventId)));
  refresh();
}