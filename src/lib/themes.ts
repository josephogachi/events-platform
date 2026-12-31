import { and, eq, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { events } from "@/db/schema";
import { themeRatings, themes } from "@/db/store-schema";
import { designs } from "@/lib/templates";

// Built-in and published themes for one category, most used first
export async function listThemes(category: string, eventId?: string) {
  const [published, ratings, uses] = await Promise.all([
    db.select().from(themes).where(and(eq(themes.category, category), eq(themes.hidden, false),
      or(isNull(themes.eventId), eventId ? eq(themes.eventId, eventId) : undefined))),
    db.select({ id: themeRatings.themeId, average: sql<number>`avg(${themeRatings.stars})::float`, votes: sql<number>`count(*)::int` })
      .from(themeRatings).groupBy(themeRatings.themeId),
    db.select({ id: sql<string>`${events.theme}->>'design'`, total: sql<number>`count(*)::int` }).from(events).groupBy(sql`1`),
  ]);
  const all = [...designs.filter((d) => d.type === category).map((d) => ({ ...d, price: 0 })), ...published];
  return all.map((t) => {
    const rating = ratings.find((r) => r.id === t.id);
    return { ...t, average: rating?.average ?? 0, votes: rating?.votes ?? 0, uses: uses.find((u) => u.id === t.id)?.total ?? 0 };
  }).sort((a, b) => b.uses - a.uses);
}