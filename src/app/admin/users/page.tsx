import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { events, users } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";

export const instant = false;

export default async function AdminUsers() {
  await requireAdmin();
  const list = await db.select({ id: users.id, name: users.name, email: users.email, joined: users.createdAt, events: count(events.id) })
    .from(users).leftJoin(events, eq(events.ownerId, users.id)).groupBy(users.id).orderBy(desc(users.createdAt)).limit(50);

  return (
    <main className="mx-auto max-w-6xl space-y-4">
      <h1 className="display text-3xl md:text-4xl">Users</h1>
      <ul className="divide-y rounded-3xl bg-white px-6 shadow-sm">
        {list.map((u) => (
          <li key={u.id} className="flex flex-wrap justify-between gap-2 py-4">
            <div className="min-w-0 break-all"><p className="font-semibold">{u.name}</p><p className="text-sm text-slate-500">{u.email}</p></div>
            <p className="text-sm text-slate-500">{u.events} events · joined {u.joined.toLocaleDateString("en-KE")}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}