import { desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Stats } from "@/components/shell";
import { db } from "@/db";
import { contributions, events, guests } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { createEvent } from "@/server/actions";
import { setStatus } from "@/server/event-actions";

export const instant = false;

const root = process.env.ROOT_DOMAIN ?? "localhost:3000";
const protocol = root.startsWith("localhost") ? "http" : "https";
const action = "rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-slate-50";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const { error } = await searchParams;

  const [mine, [people], [money]] = await Promise.all([
    db.select().from(events).where(eq(events.ownerId, user.id)).orderBy(desc(events.createdAt)),
    db.select({
      invited: sql<number>`count(*)::int`,
      coming: sql<number>`coalesce(sum(${guests.partySize}) filter (where ${guests.rsvp} = 'yes'), 0)::int`,
    }).from(guests).innerJoin(events, eq(guests.eventId, events.id)).where(eq(events.ownerId, user.id)),
    db.select({ total: sql<string>`coalesce(sum(${contributions.amount}) filter (where ${contributions.status} = 'confirmed'), 0)` })
      .from(contributions).innerJoin(events, eq(contributions.eventId, events.id)).where(eq(events.ownerId, user.id)),
  ]);

  return (
    <main className="mx-auto max-w-5xl space-y-8">
      <h1 className="display text-3xl md:text-4xl">Hello, {user.name}</h1>
      <Stats items={[["Events", mine.length], ["Invited", people.invited], ["Coming", people.coming], ["Confirmed", `KSh ${(Number(money.total) / 100).toLocaleString("en-KE")}`]]} />

      <ul className="grid gap-4 lg:grid-cols-2">
        {mine.map((e) => (
          <li key={e.id} className="rounded-2xl bg-white p-5 shadow-sm">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${e.status === "live" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200"}`}>{e.status === "live" ? "Live" : "Offline"}</span>
            <h2 className="display mt-3 text-2xl">{e.title}</h2>
            <p className="break-all text-sm text-slate-500">{e.type} · {e.subdomain}.{root}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link className={action} href={`/dashboard/events/${e.id}`}>Edit</Link>
              <Link className={action} href={`/dashboard/events/${e.id}/guests`}>Guests</Link>
              <Link className={action} href={`/dashboard/events/${e.id}/money`}>Contributions</Link>
              {e.status === "live" && <a className={action} href={`${protocol}://${e.subdomain}.${root}`}>View</a>}
              <form action={setStatus.bind(null, e.id, e.status === "live" ? "draft" : "live")}>
                <button className={action}>{e.status === "live" ? "Take offline" : "Publish"}</button>
              </form>
            </div>
          </li>
        ))}
      </ul>

      <form id="new" action={createEvent} className="grid gap-3 rounded-2xl bg-white p-5 shadow-sm md:grid-cols-3">
        <h2 className="display text-2xl md:col-span-3">New event</h2>
        {error && <p role="alert" className="text-red-700 md:col-span-3">{error}</p>}
        <select className="field" name="type" aria-label="Event type">
          <option value="wedding">Wedding</option>
          <option value="funeral">Funeral</option>
        </select>
        <input className="field" name="title" placeholder="Title, e.g. Amina & Brian" required />
        <input className="field" name="subdomain" placeholder="Link name, e.g. amina-weds" required />
        <button className="btn md:col-span-3">Create event</button>
      </form>
    </main>
  );
}