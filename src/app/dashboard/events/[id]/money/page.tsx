import { desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { channels, contributions } from "@/db/schema";
import { getAccess } from "@/lib/access";
import { addChannel, confirmContribution, removeChannel } from "@/server/money-actions";

export const instant = false;

const ksh = (cents: number) => `KSh ${(cents / 100).toLocaleString("en-KE")}`;

export default async function Money({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await getAccess(id);
  if (!access || access.role === "secretary") notFound();
  const owner = access.role === "owner";

  const list = await db.select().from(contributions).where(eq(contributions.eventId, id)).orderBy(desc(contributions.createdAt));
  const accounts = await db.select().from(channels).where(eq(channels.eventId, id));
  const total = list.filter((c) => c.status === "confirmed").reduce((sum, c) => sum + c.amount, 0);

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={access.event.title} owner={owner} />
      <Panel title="Where guests send money">
        {owner && <form action={addChannel.bind(null, id)} className="grid gap-3 md:grid-cols-5">
          <select className="field" name="type" aria-label="Type">
            <option value="phone">M-Pesa number</option>
            <option value="till">Till</option>
            <option value="paybill">Paybill</option>
          </select>
          <input className="field" name="accountNumber" placeholder="Number" aria-label="Number" required />
          <input className="field" name="accountName" placeholder="Registered name" aria-label="Registered name" required />
          <input className="field" name="reference" placeholder="Paybill account (optional)" aria-label="Paybill account" />
          <button className="btn">Add</button>
        </form>}
        <ul className="mt-3 divide-y">
          {accounts.map((a) => (
            <li key={a.id} className="flex justify-between gap-3 py-2">
              <span>{a.accountNumber} · {a.accountName}</span>
              {owner && <form action={removeChannel.bind(null, id, a.id)}><button className="text-red-700 underline">Remove</button></form>}
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={`Contributions: ${ksh(total)} confirmed`}>
        <p className="mb-3 text-slate-500">Check each code against the M-Pesa messages before confirming.</p>
        <table className="w-full">
          <thead><tr><th>Name</th><th>Amount</th><th>Code</th><th>Status</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{ksh(c.amount)}</td>
                <td>{c.transactionCode}</td>
                <td>
                  {c.status === "confirmed" ? <span className="text-emerald-700">Confirmed</span> : (
                    <form action={confirmContribution.bind(null, id, c.id)}><button className="underline">Confirm</button></form>
                  )}
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={4}>No contributions yet.</td></tr>}
          </tbody>
        </table>
      </Panel>
    </main>
  );
}