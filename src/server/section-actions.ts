"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { sectionNames } from "@/lib/extras";

export async function saveSections(id: string, form: FormData) {
  const user = await requireUser();
  const field = (key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);
  const patch = {
    extras: { people: field("people", 2000), dressCode: field("dressCode", 300), gifts: field("gifts", 2000) },
    hidden: Object.keys(sectionNames).filter((key) => form.get(`show-${key}`) !== "on"),
  };
  await db.update(events).set({ theme: sql`${events.theme} || ${JSON.stringify(patch)}::jsonb` })
    .where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  refresh();
}