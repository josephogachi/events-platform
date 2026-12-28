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
  const funeral = event.type === "funeral";

  return (
    <main className={`flex min-h-screen flex-col text-center ${funeral ? "memorial" : ""}`}>
      <div className="pindo" />
      <div className="mx-auto w-full max-w-2xl flex-1 px-6 py-16">
        <p className="text-lg">{look.intro}</p>
        <h1 className={`display mt-4 text-5xl md:text-7xl ${funeral ? "" : "text-(--berry)"}`}>{event.title}</h1>
        {(when || details.venue) && (
          <div className="mt-10 border-y border-current/20 py-6">
            {when && <p className="display text-2xl">{when}</p>}
            {details.venue && <p className="mt-2">{details.venue}</p>}
          </div>
        )}
        {details.message && <p className="mt-8 whitespace-pre-line text-lg leading-relaxed">{details.message}</p>}
        {details.mapUrl && <a className="btn mt-10 inline-block max-w-xs" href={details.mapUrl}>Get directions</a>}
      </div>
      <div className="pindo" />
    </main>
  );
}