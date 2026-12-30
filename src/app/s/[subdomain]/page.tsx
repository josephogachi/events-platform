import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Contribute } from "@/components/contribute";
import { db } from "@/db";
import { covers } from "@/db/media-schema";
import { events, guests } from "@/db/schema";
import { designFor, type Details } from "@/lib/templates";
import { rsvp } from "@/server/guest-actions";

export const instant = false;

export default async function EventPage({ params, searchParams }: { params: Promise<{ subdomain: string }>; searchParams: Promise<{ g?: string }> }) {
  const { subdomain } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!event) notFound();

  const { g } = await searchParams;
  const [guest] = g ? await db.select().from(guests).where(and(eq(guests.token, g), eq(guests.eventId, event.id))) : [];

  const design = designFor(event);
  const [cover] = await db.select({ updatedAt: covers.updatedAt }).from(covers).where(eq(covers.eventId, event.id));
  const details = event.content as Details;
  const when = event.startsAt?.toLocaleString("en-KE", { dateStyle: "full", timeStyle: "short", timeZone: event.timezone });

  const band = design.layout === "band";
  const editorial = design.layout === "editorial";

  return (
    <main className={`flex min-h-screen flex-col ${editorial ? "text-left" : "text-center"} ${event.type === "funeral" ? "memorial" : ""}`} style={{ background: design.bg }}>
      {band && <div className="pindo" />}
      <div className={`mx-auto w-full max-w-2xl flex-1 px-6 py-16 ${design.layout === "arch" ? "my-8 rounded-t-full border-2 pt-40" : ""}`} style={{ borderColor: design.accent }}>
        {cover && <img className="mb-10 max-h-112 w-full rounded-2xl object-cover" src={`/cover?v=${cover.updatedAt.getTime()}`} alt={event.title} />}
        <p className="text-lg">{design.intro}</p>
        <h1 className={`display mt-4 text-5xl md:text-7xl ${editorial ? "border-l-8 pl-5" : ""}`} style={{ color: design.accent, borderColor: design.accent }}>{event.title}</h1>
        {(when || details.venue) && (
          <div className="mt-10 border-y border-current/20 py-6">
            {when && <p className="display text-2xl">{when}</p>}
            {details.venue && <p className="mt-2">{details.venue}</p>}
          </div>
        )}
        {details.message && <p className="mt-8 whitespace-pre-line text-lg leading-relaxed">{details.message}</p>}
        {details.story && (
          <section className="mt-12">
            <h2 className="display text-2xl">{event.type === "funeral" ? "Obituary" : "Our story"}</h2>
            <p className="mt-4 whitespace-pre-line leading-relaxed">{details.story}</p>
          </section>
        )}
        {details.programme && (
          <section className="mt-12">
            <h2 className="display text-2xl">Programme</h2>
            <ol className="mt-4 divide-y divide-current/20">
              {details.programme.split("\n").filter((line) => line.trim()).map((line, i) => <li key={i} className="py-3">{line}</li>)}
            </ol>
          </section>
        )}
        {details.mapUrl && <a className="btn mt-10 inline-block max-w-xs" href={details.mapUrl}>Get directions</a>}
        <p className="mt-6"><a className="underline" href={guest ? `/card?g=${guest.token}` : "/card"} download>Download invitation card</a></p>

        {guest && (
          <form action={rsvp.bind(null, guest.token)} className="mx-auto mt-12 max-w-sm space-y-3">
            <h2 className="display text-2xl">{guest.name}, will you join us?</h2>
            {guest.rsvp !== "pending" && <p role="status">Your reply: {guest.rsvp === "yes" ? `coming (${guest.partySize})` : "not coming"}. You can change it.</p>}
            <label className="block">How many people?<input className="field" type="number" name="partySize" min={1} max={10} defaultValue={guest.partySize} /></label>
            <button className="btn" name="answer" value="yes">Yes, I will attend</button>
            <button className="underline" name="answer" value="no">Sorry, I cannot attend</button>
          </form>
        )}

        <Contribute eventId={event.id} />
      </div>
      {band && <div className="pindo" />}
    </main>
  );
}