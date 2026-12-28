import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { createEvent, signOut } from "@/server/actions";

export const instant = false;

const input = "w-full rounded border p-3";
const root = process.env.ROOT_DOMAIN ?? "localhost:3000";
const protocol = root.startsWith("localhost") ? "http" : "https";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser();
  const { error } = await searchParams;
  const mine = await db.select().from(events).where(eq(events.ownerId, user.id)).orderBy(desc(events.createdAt));

  return (
    <main className="mx-auto max-w-xl space-y-8 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Hello, {user.name}</h1>
        <form action={signOut}><button className="underline">Sign out</button></form>
      </header>

      <ul className="space-y-2">
        {mine.map((e) => (
          <li key={e.id} className="rounded border p-3">
            {e.title} · <a className="underline" href={`${protocol}://${e.subdomain}.${root}`}>{e.subdomain}.{root}</a>
                        {" · "}<a className="underline" href={`/dashboard/events/${e.id}`}>Edit</a>
          </li>
        ))}
        {mine.length === 0 && <li>No events yet.</li>}
      </ul>

      <form action={createEvent} className="space-y-3">
        <h2 className="text-xl font-semibold">New event</h2>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <select className={input} name="type">
          <option value="wedding">Wedding</option>
          <option value="funeral">Funeral</option>
        </select>
        <input className={input} name="title" placeholder="Title, e.g. Amina & Brian" required />
        <input className={input} name="subdomain" placeholder="Link name, e.g. amina-weds" required />
        <button className="w-full rounded bg-emerald-700 p-3 text-white">Create event</button>
      </form>
    </main>
  );
}