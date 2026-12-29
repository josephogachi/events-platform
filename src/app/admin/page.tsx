import { count, desc, eq, ilike } from "drizzle-orm";
import { Shell, Stats } from "@/components/shell";
import { db } from "@/db";
import { contributions, events, guests, users } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { adminSetStatus } from "@/server/admin-actions";

export const instant = false;

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const { q = "" } = await searchParams;

  const [[u], [e], [g], [c], found, newest] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(events),
    db.select({ n: count() }).from(guests),
    db.select({ n: count() }).from(contributions),
    db.select({ id: events.id, title: events.title, subdomain: events.subdomain, status: events.status, owner: users.email })
      .from(events).innerJoin(users, eq(events.ownerId, users.id))
      .where(q ? ilike(events.title, `%${q}%`) : undefined).orderBy(desc(events.createdAt)).limit(20),
    db.select({ id: users.id, name: users.name, email: users.email }).from(users).orderBy(desc(users.createdAt)).limit(10),
  ]);

  return (
    <Shell title="Admin" links={[["/admin", "Overview"], ["/admin#events", "Events"], ["/admin#users", "Users"], ["/dashboard", "My events"]]}>
      <main className="mx-auto max-w-5xl space-y-8">
        <h1 className="display text-3xl md:text-4xl">Overview</h1>
        <Stats items={[["Users", u.n], ["Events", e.n], ["Guests", g.n], ["Contributions", c.n]]} />

        <section id="events" className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="display text-2xl">Events</h2>
          <form className="mt-3"><input className="field" name="q" defaultValue={q} placeholder="Search by title, then press Enter" aria-label="Search events" /></form>
          <ul className="divide-y">
            {found.map((ev) => (
              <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="min-w-0 break-all"><strong>{ev.title}</strong> · {ev.subdomain} · {ev.owner}</span>
                <form action={adminSetStatus.bind(null, ev.id, ev.status === "live" ? "draft" : "live")}>
                  <button className="font-semibold underline">{ev.status === "live" ? "Take offline" : "Restore"}</button>
                </form>
              </li>
            ))}
          </ul>
        </section>

        <section id="users" className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="display text-2xl">Newest users</h2>
          <ul className="divide-y">
            {newest.map((x) => <li key={x.id} className="break-all py-3"><strong>{x.name}</strong> · {x.email}</li>)}
          </ul>
        </section>
      </main>
    </Shell>
  );
}git