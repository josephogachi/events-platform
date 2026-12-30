import { and, eq, ne } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { eventMembers, users } from "@/db/schema";
import { getAccess } from "@/lib/access";
import { addMember, removeMember } from "@/server/team-actions";

export const instant = false;

export default async function Team({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const { error } = await searchParams;
  const access = await getAccess(id);
  if (access?.role !== "owner") notFound();
  const members = await db.select({ id: users.id, name: users.name, email: users.email, role: eventMembers.role })
    .from(eventMembers).innerJoin(users, eq(eventMembers.userId, users.id))
    .where(and(eq(eventMembers.eventId, id), ne(eventMembers.role, "owner")));

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={access.event.title} />
      <Panel title="Add a committee member">
        {error && <p role="alert" className="mb-3 text-red-700">Ask them to create an account first, then use that email.</p>}
        <form action={addMember.bind(null, id)} className="grid gap-3 sm:grid-cols-[1fr_12rem_auto]">
          <input className="field" type="email" name="email" placeholder="Their account email" aria-label="Email" required />
          <select className="field" name="role" aria-label="Role"><option value="treasurer">Treasurer</option><option value="chair">Chair</option></select>
          <button className="btn">Add</button>
        </form>
      </Panel>
      <Panel title="Committee">
        <table className="w-full">
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td><td>{m.email}</td><td className="capitalize">{m.role}</td>
                <td><form action={removeMember.bind(null, id, m.id)}><button className="text-red-700 underline">Remove</button></form></td>
              </tr>
            ))}
            {members.length === 0 && <tr><td>No members yet.</td></tr>}
          </tbody>
        </table>
      </Panel>
    </main>
  );
}