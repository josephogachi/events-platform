import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { contributions, expenses } from "@/db/schema";
import { getAccess } from "@/lib/access";
import { addExpense, removeExpense } from "@/server/expense-actions";

export const instant = false;

const ksh = (cents: number) => `KSh ${(cents / 100).toLocaleString("en-KE")}`;
const sum = (rows: { amount: number }[]) => rows.reduce((total, r) => total + r.amount, 0);

export default async function Budget({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await getAccess(id);
  if (!access || access.role === "secretary") notFound();

  const [received, spent] = await Promise.all([
    db.select().from(contributions).where(and(eq(contributions.eventId, id), eq(contributions.status, "confirmed"))).orderBy(asc(contributions.createdAt)),
    db.select().from(expenses).where(eq(expenses.eventId, id)).orderBy(asc(expenses.createdAt)),
  ]);
  const balance = sum(received) - sum(spent);

  const summary = [
    `*${access.event.title}*`,
    `Update: ${new Date().toLocaleDateString("en-KE", { dateStyle: "medium", timeZone: "Africa/Nairobi" })}`,
    "",
    ...received.slice(-50).map((c, i) => `${i + 1}. ${c.anonymous ? "Well-wisher" : c.name} - ${ksh(c.amount)}`),
    received.length > 50 ? `(latest 50 of ${received.length})` : "",
    `*Received: ${ksh(sum(received))}*`,
    `Spent: ${ksh(sum(spent))}`,
    `Balance: ${ksh(balance)}`,
  ].join("\n");

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={access.event.title} owner={access.role === "owner"} />
      <Panel title={`Balance: ${ksh(balance)}`}>
        <p>Received {ksh(sum(received))} · Spent {ksh(sum(spent))}</p>
        <a className="btn mt-3 inline-block" href={`https://wa.me/?text=${encodeURIComponent(summary)}`} target="_blank" rel="noreferrer">Share summary on WhatsApp</a>
      </Panel>
      <Panel title="Expenses">
        <form action={addExpense.bind(null, id)} className="mb-3 grid gap-3 sm:grid-cols-[1fr_12rem_auto]">
          <input className="field" name="description" placeholder="What was paid for" aria-label="Description" required />
          <input className="field" name="amount" type="number" min="1" step="0.01" placeholder="Amount (KSh)" aria-label="Amount" required />
          <button className="btn">Add expense</button>
        </form>
        <table className="w-full">
          <tbody>
            {spent.map((x) => (
              <tr key={x.id}>
                <td>{x.description}</td><td>{ksh(x.amount)}</td>
                <td><form action={removeExpense.bind(null, id, x.id)}><button className="text-red-700 underline">Remove</button></form></td>
              </tr>
            ))}
            {spent.length === 0 && <tr><td>No expenses yet.</td></tr>}
          </tbody>
        </table>
      </Panel>
    </main>
  );
}