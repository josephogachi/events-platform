"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export async function updateEvent(id: string, form: FormData) {
  const user = await requireUser();
  const field = (key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);
  const title = field("title", 100);
  const date = field("startsAt", 16);
  const mapUrl = field("mapUrl", 500);

  if (title) {
    await db.update(events).set({
      title,
      // Times are entered in East Africa Time
      startsAt: date ? new Date(`${date}:00+03:00`) : null,
      content: { message: field("message", 1000), venue: field("venue", 200), story: field("story", 5000), programme: field("programme", 2000), mapUrl: mapUrl.startsWith("https://") ? mapUrl : "" },
    }).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  }
  redirect(`/dashboard/events/${id}?saved=1`);
}