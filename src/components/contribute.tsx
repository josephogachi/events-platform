import { eq } from "drizzle-orm";
import { ContributionForm } from "@/components/contribution-form";
import { db } from "@/db";
import { channels } from "@/db/schema";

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
      <ContributionForm eventId={eventId} />
    </section>
  );
}