"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { isPremium } from "@/lib/premium";

async function ownEvent(id: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) throw new Error("Not allowed");
  return event;
}

const merge = (id: string, patch: object) =>
  db.update(events).set({ theme: sql`${events.theme} || ${JSON.stringify(patch)}::jsonb` }).where(eq(events.id, id));

export async function saveColours(id: string, form: FormData) {
  await ownEvent(id);
  const bg = String(form.get("bg"));
  const accent = String(form.get("accent"));
  const colour = /^#[0-9a-f]{6}$/i;
  if (form.get("reset")) await merge(id, { colors: null });
  else if (colour.test(bg) && colour.test(accent)) await merge(id, { colors: { bg, accent } });
  refresh();
}

export async function saveVideo(id: string, form: FormData) {
  const event = await ownEvent(id);
  if (!(await isPremium(event))) return;
  const link = String(form.get("video") ?? "").trim();
  // Keep only the YouTube video ID, never the pasted address
  const match = link.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|live\/))([\w-]{11})/);
  if (link && !match) return;
  await merge(id, { video: match?.[1] ?? null });
  refresh();
}