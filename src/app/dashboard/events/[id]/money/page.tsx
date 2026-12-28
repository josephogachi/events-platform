import { and, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { channels, contributions, events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { addChannel, confirmContribution, removeChannel } from "@/server/money-actions";

export const instant = false;

const ksh = (cents: number) => `KSh ${(cents / 100).toLocaleString("en-KE")}`;

export default async function Money({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();

  const list = await db.select().from(contributions).where(eq(contributions.eventId, id)).orderBy(desc(contributions.createdAt));
  const total = list.filter((c) => c.status === "confirmed").reduce((sum, c) => sum + c.amount, 0);
  const accounts = await db.select().from(channels).where(eq(channels.eventId, id));

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <Link className="underline" href="/dashboard">Back to my events</Link>
      <h1 className="display text-4xl">{ksh(total)} confirmed</h1>

      <form action={addChannel.bind(null, event.id)} className="space-y-3">
        <h2 className="display text-2xl">Add where guests send money</h2>
        <select className="field" name="type" aria-label="Type">
          <option value="phone">M-Pesa number</option>
          <option value="till">Till</option>
          <option value="paybill">Paybill</option>
        </select>
        <input className="field" name="accountNumber" placeholder="Number" required />
        <input className="field" name="accountName" placeholder="Registered name" required />
        <input className="field" name="reference" placeholder="Paybill account (optional)" />
        <button className="btn">Add payment details</button>
      </form>

      <ul className="divide-y">
        {accounts.map((a) => (
          <li key={a.id} className="flex justify-between gap-3 py-3">
            <span>{a.accountNumber} · {a.accountName}</span>
            <form action={removeChannel.bind(null, event.id, a.id)}><button className="text-red-700 underline">Remove</button></form>
          </li>
        ))}
      </ul>

      <p>Check each code against your M-Pesa messages before confirming.</p>
      <ul className="divide-y">
        {list.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span><strong>{c.name}</strong> · {ksh(c.amount)} · {c.transactionCode}</span>
            {c.status === "confirmed" ? <span className="text-(--leaf)">Confirmed</span> : (
              <form action={confirmContribution.bind(null, event.id, c.id)}><button className="font-semibold underline">Confirm</button></form>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}