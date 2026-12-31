import { and, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { events } from "@/db/schema";
import { themeRequests, themes } from "@/db/store-schema";
import { requireUser } from "@/lib/auth";
import { applyTheme, requestTheme } from "@/server/theme-actions";

export const instant = false;

export default async function Custom({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();
  const list = await db.select({ id: themeRequests.id, brief: themeRequests.brief, themeId: themes.id, name: themes.name })
    .from(themeRequests).leftJoin(themes, eq(themeRequests.themeId, themes.id))
    .where(eq(themeRequests.eventId, id)).orderBy(desc(themeRequests.createdAt));
  const current = (event.theme as { design?: string }).design;

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={event.title} />
      {!list.some((r) => !r.themeId) && (
        <Panel title="Request a custom theme">
          <form action={requestTheme.bind(null, id)} className="space-y-3">
            <textarea className="field" name="brief" rows={6} minLength={20} maxLength={3000} aria-label="What you want" placeholder="Colours, style, opening words, anything you have seen and liked..." required />
            <button className="btn">Send request</button>
          </form>
        </Panel>
      )}
      <Panel title="Your requests">
        <ul className="divide-y">
          {list.map((r) => (
            <li key={r.id} className="space-y-2 py-3">
              <p className="whitespace-pre-line">{r.brief}</p>
              {r.themeId ? (
                <form action={applyTheme.bind(null, id, r.themeId)}>
                  <button className="btn" disabled={current === r.themeId}>{current === r.themeId ? `Using ${r.name}` : `Use ${r.name}`}</button>
                </form>
              ) : <p className="text-slate-500">Being worked on.</p>}
            </li>
          ))}
          {list.length === 0 && <li>No requests yet.</li>}
        </ul>
      </Panel>
    </main>
  );
}