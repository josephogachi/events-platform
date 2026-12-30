"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { events } from "@/db/schema";
import { themeRatings, themes } from "@/db/store-schema";
import { requireAdmin } from "@/lib/admin";
import { requireUser } from "@/lib/auth";
import { listThemes } from "@/lib/themes";

export async function applyTheme(eventId: string, themeId: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(and(eq(events.id, eventId), eq(events.ownerId, user.id)));
  if (!event) return;
  const theme = (await listThemes(event.type)).find((t) => t.id === themeId);
  if (!theme || theme.price > 0) return; // premium waits for payments
  const { layout, bg, accent, intro } = theme;
  const patch = JSON.stringify({ design: themeId, look: { layout, bg, accent, intro } });
  await db.update(events).set({ theme: sql`${events.theme} || ${patch}::jsonb` }).where(eq(events.id, eventId));
  refresh();
}

// People may only rate a theme that one of their events is using
export async function rateTheme(themeId: string, form: FormData) {
  const user = await requireUser();
  const stars = Number(form.get("stars"));
  const [used] = await db.select({ id: events.id }).from(events)
    .where(and(eq(events.ownerId, user.id), sql`${events.theme}->>'design' = ${themeId}`)).limit(1);
  if (!used || ![1, 2, 3, 4, 5].includes(stars)) return;
  await db.insert(themeRatings).values({ themeId, userId: user.id, stars })
    .onConflictDoUpdate({ target: [themeRatings.themeId, themeRatings.userId], set: { stars } });
  refresh();
}

export async function createTheme(form: FormData) {
  await requireAdmin();
  const text = (key: string) => String(form.get(key) ?? "").trim().slice(0, 80);
  const [name, category, layout, bg, accent, intro] = ["name", "category", "layout", "bg", "accent", "intro"].map(text);
  const price = Math.round(Number(form.get("price")));
  const colour = /^#[0-9a-f]{6}$/i;
  if (!name || !intro || !["wedding", "funeral", "birthday", "meeting"].includes(category)) return;
  if (layout !== "band" && layout !== "arch" && layout !== "editorial") return;
  if (!colour.test(bg) || !colour.test(accent) || !(price >= 0 && price <= 100_000)) return;
  await db.insert(themes).values({ name, category, layout, bg, accent, intro, price });
  refresh();
}