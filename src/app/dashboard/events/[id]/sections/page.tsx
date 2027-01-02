import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { peopleHeading, sectionNames, type ThemeExtras } from "@/lib/extras";
import { saveSections } from "@/server/section-actions";

export const instant = false;

export default async function Sections({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();
  const { extras = {}, hidden = [] } = event.theme as ThemeExtras;

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={event.title} />
      <form action={saveSections.bind(null, id)} key={JSON.stringify([extras, hidden])} className="space-y-4">
        <Panel title="Extra content">
          <div className="grid gap-4">
            <label>{peopleHeading[event.type]}, one per line<textarea className="field" name="people" rows={5} maxLength={2000} placeholder="Jane Wanjiku - Maid of honour" defaultValue={extras.people} /></label>
            <label>Dress code<input className="field" name="dressCode" maxLength={300} defaultValue={extras.dressCode} /></label>
            <label>Gift ideas, one per line<textarea className="field" name="gifts" rows={4} maxLength={2000} defaultValue={extras.gifts} /></label>
          </div>
        </Panel>
        <Panel title="Show on the event page">
          <div className="flex flex-wrap gap-4">
            {Object.entries(sectionNames).map(([key, name]) => (
              <label key={key} className="flex items-center gap-2"><input type="checkbox" name={`show-${key}`} defaultChecked={!hidden.includes(key)} /> {name}</label>
            ))}
          </div>
        </Panel>
        <button className="btn">Save sections</button>
      </form>
    </main>
  );
}