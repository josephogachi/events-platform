import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { events, guests } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { addGuest, importGuests, removeGuest } from "@/server/guest-actions";

export const instant = false;

const root = process.env.ROOT_DOMAIN ?? "localhost:3000";
const protocol = root.startsWith("localhost") ? "http" : "https";
const labels = { pending: "No reply yet", yes: "Coming", no: "Not coming" };

export default async function Guests({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();

  const list = await db.select().from(guests).where(eq(guests.eventId, id)).orderBy(asc(guests.name));
  const coming = list.filter((g) => g.rsvp === "yes").reduce((sum, g) => sum + g.partySize, 0);

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={event.title} />
      <Panel title="Add a guest">
        <form action={addGuest.bind(null, id)} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input className="field" name="name" placeholder="Guest name" aria-label="Guest name" required />
          <input className="field" name="phone" placeholder="Phone, e.g. 0712 345678" aria-label="Phone" />
          <button className="btn">Add guest</button>
        </form>
      </Panel>
      <Panel title="Add many at once">
        <form action={importGuests.bind(null, id)} className="space-y-3">
          <textarea className="field" name="list" rows={5} maxLength={30000} aria-label="Guest list" placeholder={"Jane Wanjiku, 0712345678\nPeter Otieno, 0723456789"} required />
          <button className="btn">Import guests</button>
        </form>
      </Panel>
      <Panel title={`${list.length} invitations, ${coming} people coming`}>
        <table className="w-full">
          <thead><tr><th>Name</th><th>Phone</th><th>Reply</th><th>Actions</th></tr></thead>
          <tbody>
            {list.map((g) => {
              const link = `${protocol}://${event.subdomain}.${root}/?g=${g.token}`;
              const text = encodeURIComponent(`Hello ${g.name}, you are invited: ${event.title}. ${link}`);
              return (
                <tr key={g.id}>
                  <td>{g.name}</td>
                  <td>{g.phone}</td>
                  <td>{labels[g.rsvp]}</td>
                  <td>
                    <div className="flex flex-wrap gap-4">
                      <a className="underline" href={link}>Guest link</a>
                      <a className="underline" href={`https://wa.me/${(g.phone ?? "").replace(/^0/, "254")}?text=${text}`} target="_blank" rel="noreferrer">WhatsApp</a>
                      <form action={removeGuest.bind(null, id, g.id)}><button className="text-red-700 underline">Remove</button></form>
                    </div>
                  </td>
                </tr>
              );
            })}
            {list.length === 0 && <tr><td colSpan={4}>No guests yet.</td></tr>}
          </tbody>
        </table>
      </Panel>
    </main>
  );
}