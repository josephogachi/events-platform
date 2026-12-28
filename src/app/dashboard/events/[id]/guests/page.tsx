import { and, asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { events, guests } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { addGuest, removeGuest } from "@/server/guest-actions";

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
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <Link className="underline" href="/dashboard">Back to my events</Link>
      <h1 className="display text-4xl">{event.title}</h1>
      <p className="text-lg">{coming} people coming, from {list.length} invitations.</p>

      <form action={addGuest.bind(null, event.id)} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input className="field" name="name" placeholder="Guest name" required />
        <input className="field" name="phone" placeholder="Phone, e.g. 0712 345678" />
        <button className="btn">Add guest</button>
      </form>

      <ul className="divide-y">
        {list.map((g) => {
          const link = `${protocol}://${event.subdomain}.${root}/?g=${g.token}`;
          const number = (g.phone ?? "").replace(/^0/, "254");
          const text = encodeURIComponent(`Hello ${g.name}, you are invited: ${event.title}. ${link}`);
          return (
            <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span><strong>{g.name}</strong> · {labels[g.rsvp]}</span>
              <span className="flex gap-4">
                <a className="underline" href={link}>Guest link</a>
                <a className="font-semibold text-(--leaf)" href={`https://wa.me/${number}?text=${text}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>
                <form action={removeGuest.bind(null, event.id, g.id)}><button className="text-red-700 underline">Remove</button></form>
              </span>
            </li>
          );
        })}
      </ul>
    </main>
  );
}