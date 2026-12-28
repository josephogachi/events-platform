import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { createEvent, signOut } from "@/server/actions";
import { setStatus } from "@/server/event-actions";

export const instant = false;

const root = process.env.ROOT_DOMAIN ?? "localhost:3000";
const protocol = root.startsWith("localhost") ? "http" : "https";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const { error } = await searchParams;
  const mine = await db.select().from(events).where(eq(events.ownerId, user.id)).orderBy(desc(events.createdAt));

  return (
    <>
      <div className="pindo" />
      <main className="mx-auto max-w-5xl p-6">
        <header className="flex items-center justify-between gap-4 py-6">
          <h1 className="display text-4xl">Hello, {user.name}</h1>
          <form action={signOut}><button className="underline">Sign out</button></form>
        </header>

        <div className="grid gap-10 md:grid-cols-[1fr_20rem]">
          <ul className="space-y-4">
            {mine.map((e) => (
              <li key={e.id} className={`rounded-2xl border border-l-8 bg-white p-5 ${e.type === "wedding" ? "border-l-(--berry)" : "border-l-slate-500"}`}>
                <h2 className="display text-2xl">{e.title}</h2>
                <p className="text-sm text-slate-600">{e.subdomain}.{root}</p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
                  <Link href={`/dashboard/events/${e.id}`}>Edit details</Link>
                  <Link href={`/dashboard/events/${e.id}/guests`}>Guests</Link>
                  <Link href={`/dashboard/events/${e.id}/money`}>Contributions</Link>
                  {e.status === "live" && <a className="text-(--leaf)" href={`${protocol}://${e.subdomain}.${root}`}>View page</a>}
                  <form action={setStatus.bind(null, e.id, e.status === "live" ? "draft" : "live")}>
                    <button className="underline">{e.status === "live" ? "Take offline" : "Publish"}</button>
                  </form>
                </div>
              </li>
            ))}
            {mine.length === 0 && <li className="rounded-2xl border-2 border-dashed p-10 text-center">Create your first event to get your invitation link.</li>}
          </ul>

          <form action={createEvent} className="space-y-3 self-start">
            <h2 className="display text-2xl">New event</h2>
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <select className="field" name="type" aria-label="Event type">
              <option value="wedding">Wedding</option>
              <option value="funeral">Funeral</option>
            </select>
            <input className="field" name="title" placeholder="Title, e.g. Amina & Brian" required />
            <input className="field" name="subdomain" placeholder="Link name, e.g. amina-weds" required />
            <button className="btn">Create event</button>
          </form>
        </div>
      </main>
    </>
  );
}