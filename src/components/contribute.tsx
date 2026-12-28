import { eq } from "drizzle-orm";
import { db } from "@/db";
import { channels } from "@/db/schema";
import { reportContribution } from "@/server/money-actions";

const labels = { phone: "M-Pesa number", till: "Till number", paybill: "Paybill", bank: "Bank account" };

export async function Contribute({ eventId }: { eventId: string }) {
  const list = await db.select().from(channels).where(eq(channels.eventId, eventId));
  if (list.length === 0) return null;

  return (
    <section className="mx-auto mt-12 max-w-sm space-y-4">
      <h2 className="display text-2xl">Send your contribution</h2>
      {list.map((c) => (
        <p key={c.id} className="rounded-xl border bg-white p-4">
          {labels[c.type]}: <strong className="text-xl">{c.accountNumber}</strong><br />
          {c.accountName}{c.reference && `, account ${c.reference}`}
        </p>
      ))}
      <form action={reportContribution.bind(null, eventId)} className="space-y-3">
        <p>After sending, tell the family:</p>
        <input className="field" name="name" placeholder="Your name" required />
        <input className="field" name="amount" type="number" min="1" max="1000000" placeholder="Amount (KSh)" required />
        <input className="field" name="code" placeholder="M-Pesa transaction code" required />
        <button className="btn">Record my contribution</button>
      </form>
    </section>
  );
}