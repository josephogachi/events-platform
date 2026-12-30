import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { CoverUpload } from "@/components/cover-upload";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { covers } from "@/db/media-schema";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { designFor, designs } from "@/lib/templates";
import { setDesign } from "@/server/event-actions";

export const instant = false;

export default async function Design({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();
  const current = designFor(event).id;
  const [cover] = await db.select().from(covers).where(eq(covers.eventId, id));

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={event.title} />
      <Panel title="Cover photo">
        {cover && <img className="mb-3 h-40 rounded-sm object-cover" src={`data:image/jpeg;base64,${cover.data}`} alt="Current cover" />}
        <CoverUpload eventId={id} />
      </Panel>
      <Panel title="Choose a design">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {designs.filter((d) => d.type === event.type).map((d) => (
            <li key={d.id} className="space-y-2 rounded-2xl p-3">
              <div aria-hidden="true" className={`flex h-64 flex-col justify-center p-5 ${d.layout === "editorial" ? "text-left" : "text-center"} ${d.layout === "arch" ? "rounded-t-full border-2" : ""} ${d.layout === "band" ? "border-y-8" : ""}`} style={{ background: d.bg, borderColor: d.accent }}>
                <span className="text-xs">{d.intro}</span>
                <span className="mt-2 font-serif text-2xl" style={{ color: d.accent }}>{event.title}</span>
              </div>
              <form action={setDesign.bind(null, id, d.id)} className="flex items-center justify-between">
                <strong>{d.name}</strong>
                <button className="btn" disabled={d.id === current}>{d.id === current ? "Selected" : "Use this"}</button>
              </form>
            </li>
          ))}
        </ul>
      </Panel>
    </main>
  );
}