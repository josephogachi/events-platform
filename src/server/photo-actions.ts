"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { covers } from "@/db/media-schema";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export async function saveCover(eventId: string, form: FormData) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.ownerId, user.id)));
  const file = form.get("photo");
  if (!event || !(file instanceof File) || file.size > 900_000) return;

  const bytes = Buffer.from(await file.arrayBuffer());
  // Accept only real JPEG files (the browser converts photos to JPEG)
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return;

  const row = { data: bytes.toString("base64"), updatedAt: new Date() };
  await db.insert(covers).values({ eventId, ...row }).onConflictDoUpdate({ target: covers.eventId, set: row });
  refresh();
}