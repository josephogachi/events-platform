import { desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { events, users } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { adminSetStatus } from "@/server/admin-actions";

export const instant = false;

export default async function AdminEvents({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const { q = "" } = await searchParams;
  const list = await db.select({ id: events.id, title: events.title, subdomain: events.subdomain, status: events.status, owner: users.email })
    .from(events).innerJoin(users, eq(events.ownerId, users.id))
    .where(q ? or(ilike(events.title, `%${q}%`), ilike(users.email, `%${q}%`)) : undefined)
    .orderBy(desc(events.createdAt)).limit(50);

  return (
    <main className="mx-auto max-w-6xl space-y-4">
      <h1 className="display text-3xl md:text-4xl">Events</h1>
      <form><input className="field" name="q" defaultValue={q} placeholder="Search title or owner email, then press Enter" aria-label="Search events" /></form>
      <ul className="divide-y rounded-3xl bg-white px-6 shadow-sm">
        {list.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="min-w-0 break-all">
              <p className="font-semibold">{e.title}</p>
              <p className="text-sm text-slate-500">{e.subdomain} · {e.owner} · {e.status === "ended" ? "Suspended" : e.status === "live" ? "Live" : "Offline"}</p>
            </div>
            <form action={adminSetStatus.bind(null, e.id, e.status === "ended" ? "draft" : "ended")}>
              <button className={`rounded-lg border px-4 py-2 text-sm font-semibold ${e.status === "ended" ? "" : "text-red-700"}`}>{e.status === "ended" ? "Lift suspension" : "Suspend"}</button>
            </form>
          </li>
        ))}
        {list.length === 0 && <li className="py-4">No events match.</li>}
      </ul>
    </main>
  );
}