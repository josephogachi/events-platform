import { and, eq, ne } from "drizzle-orm";
import Link from "next/link";
import { Panel } from "@/components/panel";
import { db } from "@/db";
import { eventMembers, events } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export const instant = false;

export default async function Shared() {
  const user = await requireUser();
  const list = await db.select({ id: events.id, title: events.title, role: eventMembers.role })
    .from(eventMembers).innerJoin(events, eq(eventMembers.eventId, events.id))
    .where(and(eq(eventMembers.userId, user.id), ne(events.ownerId, user.id)));

  return (
    <main className="space-y-4">
      <h1 className="display">Shared with me</h1>
      <Panel title="Events you help run">
        <ul className="divide-y">
          {list.map((e) => <li key={e.id} className="py-2"><Link className="underline" href={`/dashboard/events/${e.id}/money`}>{e.title}</Link> · <span className="capitalize">{e.role}</span></li>)}
          {list.length === 0 && <li>Nothing has been shared with you.</li>}
        </ul>
      </Panel>
    </main>
  );
}