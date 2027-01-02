import { Contribute } from "@/components/contribute";
import { peopleHeading, type ThemeExtras } from "@/lib/extras";
import { categories } from "@/lib/templates";
import { rsvp } from "@/server/guest-actions";
import { Countdown } from "./countdown";
import type { TemplateProps } from "./sections";

const serif = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const script = { fontFamily: "'Great Vibes', cursive" };
const dark = "#1c1428";
const lines = (text = "") => text.split("\n").map((l) => l.trim()).filter(Boolean);

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <header className="mb-10 text-center">
      <h2 className="text-4xl md:text-5xl" style={serif}>{children}</h2>
      <p aria-hidden="true" className="mt-3 opacity-50">──── ❖ ────</p>
    </header>
  );
}

export function Royal({ event, guest, details, design, when, cover, video, gallery }: TemplateProps) {
  const { extras = {}, hidden = [] } = event.theme as ThemeExtras;
  const show = (key: string) => !hidden.includes(key);
  const story = show("story") ? lines(details.story) : [];
  const programme = show("programme") ? lines(details.programme) : [];
  const people = show("people") ? lines(extras.people) : [];
  const photos = show("gallery") ? gallery : [];
  const names = event.title.split(/\s+(?:&|and|weds)\s+/i);
  const links = [["story", "Story", story.length], ["day", "The day", programme.length], ["gallery", "Gallery", photos.length], ["rsvp", "RSVP", 1]] as const;
  const section = "px-6 py-20";

  return (
    <main style={{ background: design.bg, color: dark }} className="text-center text-lg">
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Great+Vibes&display=swap" />

      <nav className="sticky top-0 z-10 flex justify-center gap-6 bg-white/90 py-3 text-sm uppercase tracking-widest backdrop-blur">
        {links.filter(([, , count]) => count).map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>

      <header className="flex min-h-[90vh] flex-col items-center justify-end bg-cover bg-center px-6 pb-20 text-white"
        style={{ backgroundColor: design.accent, backgroundImage: cover && `linear-gradient(transparent 35%, #000b), url("${cover}")` }}>
        <p className="uppercase tracking-[0.4em]">{design.intro}</p>
        <h1 className="my-4 text-6xl leading-tight md:text-8xl" style={script}>
          {names.length === 2 ? <>{names[0]}<span className="block text-4xl">&amp;</span>{names[1]}</> : event.title}
        </h1>
        {when && <p style={serif} className="text-2xl">{when}</p>}
        {details.venue && <p>{details.venue}</p>}
      </header>

      {event.startsAt && (
        <section className="px-6 py-12 text-white" style={{ background: dark }}>
          <p className="mb-5 uppercase tracking-[0.3em]">Counting down</p>
          <Countdown to={event.startsAt.getTime()} />
        </section>
      )}

      {details.message && <section className={section}><p className="mx-auto max-w-2xl whitespace-pre-line text-2xl leading-relaxed" style={serif}>{details.message}</p></section>}

      {story.length > 0 && (
        <section id="story" className={`${section} bg-white`}>
          <Heading>{categories[event.type].about}</Heading>
          <ol className="mx-auto max-w-3xl space-y-10 border-l-2 pl-8 text-left" style={{ borderColor: design.accent }}>
            {story.map((text, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[41px] top-2 h-4 w-4 rounded-full" style={{ background: design.accent }} />
                {text}
              </li>
            ))}
          </ol>
        </section>
      )}

      {people.length > 0 && (
        <section className={section}>
          <Heading>{peopleHeading[event.type]}</Heading>
          <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-4">
            {people.map((p, i) => <li key={i} className="w-56 bg-white p-6 shadow-sm" style={serif}>{p}</li>)}
          </ul>
        </section>
      )}

      {programme.length > 0 && (
        <section id="day" className={`${section} bg-white`}>
          <Heading>The day</Heading>
          <ol className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 md:grid-cols-3">
            {programme.map((item, i) => <li key={i} className="border-t-4 p-6 shadow-md" style={{ borderColor: design.accent }}>{item}</li>)}
          </ol>
          {show("dressCode") && extras.dressCode && <p className="mt-8"><strong>Dress code:</strong> {extras.dressCode}</p>}
        </section>
      )}

      {photos.length > 0 && (
        <section id="gallery" className={`${section} text-white`} style={{ background: dark }}>
          <Heading>Moments</Heading>
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-3">
            {photos.map((src, i) => <img key={src} src={src} alt={`Photo ${i + 1}`} loading="lazy" className="aspect-4/3 w-full object-cover" />)}
          </div>
        </section>
      )}

      {show("video") && video && <section className={section}><iframe className="mx-auto aspect-video w-full max-w-3xl" src={`https://www.youtube-nocookie.com/embed/${video}`} title="Event video" allow="fullscreen" /></section>}

      <section id="rsvp" className={`${section} text-white`} style={{ background: design.accent }}>
        <Heading>Kindly respond</Heading>
        {guest ? (
          <form action={rsvp.bind(null, guest.token)} className="mx-auto max-w-md space-y-4 bg-white p-8" style={{ color: dark }}>
            <p style={serif} className="text-2xl">{guest.name}, will you join us?</p>
            {guest.rsvp !== "pending" && <p role="status">Your reply: {guest.rsvp === "yes" ? `coming (${guest.partySize})` : "not coming"}.</p>}
            <label className="block">How many people?<input className="field" type="number" name="partySize" min={1} max={10} defaultValue={guest.partySize} /></label>
            <button className="btn" name="answer" value="yes">Yes, with pleasure</button>
            <button className="underline" name="answer" value="no">Sorry, I cannot attend</button>
          </form>
        ) : <p>Please use your personal invitation link to reply.</p>}
        <p className="mt-8"><a className="underline" href={guest ? `/card?g=${guest.token}` : "/card"} download>Download invitation card</a></p>
      </section>

      <section className={section}>
        {details.mapUrl && <a className="btn inline-block max-w-xs" href={details.mapUrl}>Get directions</a>}
        {show("gifts") && lines(extras.gifts).length > 0 && (
          <div className="mt-12"><Heading>Gift ideas</Heading><ul>{lines(extras.gifts).map((g, i) => <li key={i}>{g}</li>)}</ul></div>
        )}
        {show("contributions") && <Contribute eventId={event.id} />}
      </section>

      <footer className="py-10 text-3xl text-white" style={{ background: dark, ...script }}>{event.title}</footer>
    </main>
  );
}