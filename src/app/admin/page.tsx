import { count, eq, gt, sql, sum } from "drizzle-orm";
import { connection } from "next/server";
import { Stats } from "@/components/shell";
import { db } from "@/db";
import { contributions, events, users } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";

export const instant = false;

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

export default async function Overview() {
  await connection();
  await requireAdmin();
  const day = sql<string>`to_char(${users.createdAt} at time zone 'Africa/Nairobi', 'YYYY-MM-DD')`;

  const [[u], [e], [live], [money], signups] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(events),
    db.select({ n: count() }).from(events).where(eq(events.status, "live")),
    db.select({ total: sum(contributions.amount) }).from(contributions).where(eq(contributions.status, "confirmed")),
    db.select({ day, n: count() }).from(users).where(gt(users.createdAt, daysAgo(14))).groupBy(sql`1`),
  ]);

  const chart = Array.from({ length: 14 }, (_, i) => {
    const key = daysAgo(13 - i).toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
    return { key, n: signups.find((s) => s.day === key)?.n ?? 0 };
  });
  const top = Math.max(1, ...chart.map((d) => d.n));

  return (
    <main className="mx-auto max-w-6xl space-y-6">
      <h1 className="display text-3xl md:text-4xl">Overview</h1>
      <Stats items={[["Users", u.n], ["Events", e.n], ["Live events", live.n], ["Recorded by hosts", `KSh ${(Number(money.total ?? 0) / 100).toLocaleString("en-KE")}`]]} />
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="display text-2xl">New users, last 14 days</h2>
        <ol className="mt-6 flex h-48 items-end gap-1 md:gap-3">
          {chart.map((d) => (
            <li key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs" aria-label={`${d.key}: ${d.n}`}>
              <span>{d.n || ""}</span>
              <div className="w-full rounded-t-lg bg-(--berry)" style={{ height: `${(d.n / top) * 80}%`, minHeight: 3 }} />
              <span className="text-slate-500">{d.key.slice(8)}</span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}