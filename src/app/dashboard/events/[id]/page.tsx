import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import type { Details } from "@/lib/templates";
import { updateEvent } from "@/server/update-event";

export const instant = false;

const input = "w-full rounded border p-3";

export default async function EditEvent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const { saved } = await searchParams;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();

  const details = event.content as Details;
  const local = event.startsAt ? new Date(event.startsAt.getTime() + 3 * 3600_000).toISOString().slice(0, 16) : "";

   return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <Link className="underline" href="/dashboard">Back to my events</Link>
      {saved && <p role="status" className="text-emerald-700">Saved.</p>}
      <form action={updateEvent.bind(null, event.id)} className="space-y-3">
        <input className={input} name="title" defaultValue={event.title} required />
        <label className="block">Date and time<input className={input} type="datetime-local" name="startsAt" defaultValue={local} /></label>
        <input className={input} name="venue" placeholder="Venue" defaultValue={details.venue} />
        <input className={input} name="mapUrl" type="url" placeholder="Google Maps link (https://...)" defaultValue={details.mapUrl} />
        <textarea className={input} name="message" rows={5} placeholder="Message to guests" defaultValue={details.message} />
        <button className="w-full rounded bg-emerald-700 p-3 text-white">Save</button>
      </form>
    </main>
  );
  );
}