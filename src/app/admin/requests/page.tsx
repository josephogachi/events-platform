import { asc, eq, isNull } from "drizzle-orm";
import { Panel } from "@/components/panel";
import { db } from "@/db";
import { events, users } from "@/db/schema";
import { themeRequests } from "@/db/store-schema";
import { requireAdmin } from "@/lib/admin";
import { createTheme } from "@/server/theme-actions";

export const instant = false;

export default async function Requests() {
  await requireAdmin();
  const list = await db.select({ id: themeRequests.id, brief: themeRequests.brief, title: events.title, type: events.type, email: users.email })
    .from(themeRequests).innerJoin(events, eq(themeRequests.eventId, events.id)).innerJoin(users, eq(events.ownerId, users.id))
    .where(isNull(themeRequests.themeId)).orderBy(asc(themeRequests.createdAt));

  return (
    <main className="space-y-4">
      <h1 className="display">Theme requests</h1>
      {list.length === 0 && <p>No open requests.</p>}
      {list.map((r) => (
        <Panel key={r.id} title={`${r.title} · ${r.email}`}>
          <p className="mb-4 whitespace-pre-line">{r.brief}</p>
          <form action={createTheme} className="grid gap-3 md:grid-cols-3">
            <input type="hidden" name="requestId" value={r.id} />
            <input type="hidden" name="category" value={r.type} />
            <input type="hidden" name="price" value="0" />
            <label>Theme name<input className="field" name="name" required /></label>
            <label>Layout<select className="field" name="layout"><option value="band">Banded</option><option value="arch">Arch</option><option value="editorial">Editorial</option></select></label>
            <label>Opening line<input className="field" name="intro" required /></label>
            <label>Background<input className="field h-10" type="color" name="bg" defaultValue="#fffaf0" /></label>
            <label>Accent<input className="field h-10" type="color" name="accent" defaultValue="#a61e58" /></label>
            <div className="self-end"><button className="btn">Publish for this event</button></div>
          </form>
        </Panel>
      ))}
    </main>
  );
}