import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import type { Details } from "@/lib/templates";
import { updateEvent } from "@/server/update-event";

export const instant = false;

export default async function EditEvent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const { saved } = await searchParams;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();

  const details = event.content as Details;
  const local = event.startsAt ? new Date(event.startsAt.getTime() + 3 * 3600_000).toISOString().slice(0, 16) : "";

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={event.title} />
      {saved && <p role="status" className="text-emerald-700">Saved.</p>}
      <Panel title="Event details">
        <form action={updateEvent.bind(null, event.id)} className="grid gap-4 md:grid-cols-2">
          <label>Title<input className="field" name="title" defaultValue={event.title} required /></label>
          <label>Date and time<input className="field" type="datetime-local" name="startsAt" defaultValue={local} /></label>
          <label>Venue<input className="field" name="venue" defaultValue={details.venue} /></label>
          <label>Google Maps link<input className="field" name="mapUrl" type="url" placeholder="https://..." defaultValue={details.mapUrl} /></label>
          <label className="md:col-span-2">Message to guests<textarea className="field" name="message" rows={5} defaultValue={details.message} /></label>
          <label className="md:col-span-2">{event.type === "funeral" ? "Obituary" : "Our story"}<textarea className="field" name="story" rows={8} maxLength={5000} defaultValue={details.story} /></label>
          <label className="md:col-span-2">Programme, one item per line<textarea className="field" name="programme" rows={6} maxLength={2000} placeholder={"10:00 Ceremony\n12:30 Lunch"} defaultValue={details.programme} /></label>
          <div><button className="btn">Save changes</button></div>
        </form>
      </Panel>
    </main>
  );
}