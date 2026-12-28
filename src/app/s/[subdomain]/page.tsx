import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { events } from "@/db/schema";

export const instant = false;

export default async function EventPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!event) notFound();

  return (
    <main className="mx-auto max-w-xl p-6 text-center">
      <p className="uppercase tracking-widest">{event.type}</p>
      <h1 className="mt-4 text-4xl">{event.title}</h1>
    </main>
  );
}
