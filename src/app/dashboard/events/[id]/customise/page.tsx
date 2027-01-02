import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { isPremium } from "@/lib/premium";
import { designFor } from "@/lib/templates";
import { saveColours, saveVideo } from "@/server/custom-actions";

export const instant = false;

export default async function Customise({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();
  const design = designFor(event);
  const video = (event.theme as { video?: string }).video;
  const premium = await isPremium(event);

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={event.title} />
      <Panel title="Colours">
        <form action={saveColours.bind(null, id)} key={design.bg + design.accent} className="flex flex-wrap items-end gap-4">
          <label>Background<input className="field h-10 w-32" type="color" name="bg" defaultValue={design.bg} /></label>
          <label>Accent<input className="field h-10 w-32" type="color" name="accent" defaultValue={design.accent} /></label>
          <button className="btn">Save colours</button>
          <button className="underline" name="reset" value="1">Use theme colours</button>
        </form>
        <p className="mt-2 text-slate-500">Keep the background light so the text stays readable.</p>
      </Panel>
      <Panel title="Video">
        {premium ? (
          <form action={saveVideo.bind(null, id)} className="flex flex-wrap gap-3">
            <input className="field max-w-md" name="video" aria-label="YouTube link" placeholder="YouTube link" defaultValue={video ? `https://youtu.be/${video}` : ""} />
            <button className="btn">Save video</button>
          </form>
        ) : <p>Video is available with premium and custom themes.</p>}
      </Panel>
    </main>
  );
}