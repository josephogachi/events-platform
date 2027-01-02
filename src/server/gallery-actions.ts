"use server";

import { and, count, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { photos } from "@/db/media-schema";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { isPremium } from "@/lib/premium";

async function ownEvent(id: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) throw new Error("Not allowed");
  return event;
}

export async function addPhoto(eventId: string, form: FormData) {
  const event = await ownEvent(eventId);
  const file = form.get("photo");
  if (!(await isPremium(event)) || !(file instanceof File) || file.size > 900_000) return;
  const [{ total }] = await db.select({ total: count() }).from(photos).where(eq(photos.eventId, eventId));
  const bytes = Buffer.from(await file.arrayBuffer());
  if (total >= 6 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return;
  await db.insert(photos).values({ eventId, data: bytes.toString("base64") });
  refresh();
}

export async function removePhoto(eventId: string, photoId: string) {
  await ownEvent(eventId);
  await db.delete(photos).where(and(eq(photos.id, photoId), eq(photos.eventId, eventId)));
  refresh();
}