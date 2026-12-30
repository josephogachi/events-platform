"use server";

import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { events, guests } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export async function addGuest(eventId: string, form: FormData) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.ownerId, user.id)));
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  const phone = String(form.get("phone") ?? "").replace(/\D/g, "").slice(0, 15);
  if (!event || !name) return;
  await db.insert(guests).values({ eventId, name, phone, token: randomBytes(9).toString("base64url") });
  refresh();
}

// One guest per line: name, then an optional phone number after a comma or tab
export async function importGuests(eventId: string, form: FormData) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.ownerId, user.id)));
  if (!event) return;

  const rows = String(form.get("list") ?? "").slice(0, 30_000).split("\n").map((line) => {
    const [name = "", phone = ""] = line.split(/[,\t;]/);
    return { eventId, name: name.trim().slice(0, 100), phone: phone.replace(/\D/g, "").slice(0, 15), token: randomBytes(9).toString("base64url") };
  }).filter((row) => row.name).slice(0, 500);

  if (rows.length) await db.insert(guests).values(rows);
  refresh();
}

export async function removeGuest(eventId: string, guestId: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.ownerId, user.id)));
  if (!event) return;
  await db.delete(guests).where(and(eq(guests.id, guestId), eq(guests.eventId, eventId)));
  refresh();
}

export async function rsvp(token: string, form: FormData) {
  const answer = form.get("answer") === "yes" ? "yes" : "no";
  const partySize = Math.min(Math.max(Math.trunc(Number(form.get("partySize"))) || 1, 1), 10);
  await db.update(guests).set({ rsvp: answer, partySize }).where(eq(guests.token, token));
  refresh();
}