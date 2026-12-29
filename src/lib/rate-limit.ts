import { sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { rateLimits } from "@/db/limits-schema";

export async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

// Counts an attempt and returns false once there are more than `max` in 10 minutes
export async function allow(key: string, max: number) {
  const later = sql`now() + interval '10 minutes'`;
  const [row] = await db.insert(rateLimits).values({ key, count: 1, resetAt: later })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.resetAt} < now() then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${rateLimits.resetAt} < now() then ${later} else ${rateLimits.resetAt} end`,
      },
    })
    .returning();
  return row.count <= max;
}