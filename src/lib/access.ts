import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { eventMembers, events } from "@/db/schema";
import { requireUser } from "@/lib/auth";

// The signed-in person's role on an event, or null if they have no access
export async function getAccess(eventId: string) {
  const user = await requireUser();
  const [event] = await db.select().from(events).where(eq(events.id, eventId));
  if (!event) return null;
  if (event.ownerId === user.id) return { user, event, role: "owner" as const };
  const [member] = await db.select().from(eventMembers).where(and(eq(eventMembers.eventId, eventId), eq(eventMembers.userId, user.id)));
  return member ? { user, event, role: member.role } : null;
}