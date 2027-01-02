// Building blocks shared by every template
import { Contribute } from "@/components/contribute";
import type { events, guests } from "@/db/schema";
import { peopleHeading, type ThemeExtras } from "@/lib/extras";
import { categories, type Details } from "@/lib/templates";
import { rsvp } from "@/server/guest-actions";

export type TemplateProps = {
  event: typeof events.$inferSelect;
  guest?: typeof guests.$inferSelect;
  details: Details;
  design: { bg: string; accent: string; intro: string };
  when?: string;
  cover?: string;
  video?: string;
  gallery: string[];
};

export function When({ when, details }: TemplateProps) {
  if (!when && !details.venue) return null;
  return (
    <div className="mt-10 border-y border-current/20 py-6">
      {when && <p className="display text-2xl">{when}</p>}
      {details.venue && <p className="mt-2">{details.venue}</p>}
    </div>
  );
}

function List({ title, text }: { title: string; text: string }) {
  return (
    <section className="mt-12">
      <h2 className="display text-2xl">{title}</h2>
      <ul className="mt-4 divide-y divide-current/20">
        {text.split("\n").filter((line) => line.trim()).map((line, i) => <li key={i} className="py-3">{line}</li>)}
      </ul>
    </section>
  );
}

export function Body({ event, guest, details, video, gallery }: TemplateProps) {
  const { extras = {}, hidden = [] } = event.theme as ThemeExtras;
  const show = (key: string) => !hidden.includes(key);

  return (
    <>
      {details.message && <p className="mt-8 whitespace-pre-line text-lg leading-relaxed">{details.message}</p>}
      {show("story") && details.story && (
        <section className="mt-12">
          <h2 className="display text-2xl">{categories[event.type].about}</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed">{details.story}</p>
        </section>
      )}
      {show("people") && extras.people && <List title={peopleHeading[event.type]} text={extras.people} />}
      {show("gallery") && gallery.length > 0 && (
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {gallery.map((src, i) => <img key={src} className="aspect-square w-full rounded-xl object-cover" src={src} alt={`${event.title}, photo ${i + 1}`} loading="lazy" />)}
        </div>
      )}
      {show("video") && video && (
        <iframe className="mt-12 aspect-video w-full rounded-2xl" src={`https://www.youtube-nocookie.com/embed/${video}`} title="Event video" allow="encrypted-media; picture-in-picture; fullscreen" />
      )}
      {show("programme") && details.programme && <List title="Programme" text={details.programme} />}
      {show("dressCode") && extras.dressCode && <p className="mt-12"><strong>Dress code:</strong> {extras.dressCode}</p>}
      {show("gifts") && extras.gifts && <List title="Gift ideas" text={extras.gifts} />}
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
      {show("contributions") && <Contribute eventId={event.id} />}
    </>
  );
}