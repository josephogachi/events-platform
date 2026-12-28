import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { events } from "@/db/schema";
import { looks, type Details } from "@/lib/templates";

export const instant = false;

export default async function EventPage({ params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!event) notFound();

  const look = looks[event.type];
  const details = event.content as Details;
  const when = event.startsAt?.toLocaleString("en-KE", { dateStyle: "full", timeStyle: "short", timeZone: event.timezone });

  return (
    <main className={`min-h-screen px-6 py-16 text-center ${look.page}`}>
      <div className="mx-auto max-w-xl space-y-6">
        <p className="uppercase tracking-widest">{look.intro}</p>
        <h1 className={look.heading}>{event.title}</h1>
        {when && <p className="text-lg">{when}</p>}
        {details.venue && <p>{details.venue}</p>}
        {details.mapUrl && <a className="underline" href={details.mapUrl}>Get directions</a>}
        {details.message && <p className="whitespace-pre-line">{details.message}</p>}
      </div>
    </main>
  );
}