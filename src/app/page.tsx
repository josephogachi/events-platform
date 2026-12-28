import Link from "next/link";

const features = [
  { title: "An invitation page", text: "Your own link with the date, venue, directions and your message." },
  { title: "Guests and replies", text: "Send personal links on WhatsApp and see who is coming." },
  { title: "Contributions", text: "Show where to send money and keep a clear record of what has arrived." },
];

export default function Home() {
  return (
    <main>
      <div className="pindo" />
      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="display text-5xl md:text-7xl">Gather your people.</h1>
        <p className="mx-auto mt-6 max-w-xl text-lg">
          Invitations, replies and contributions for weddings and farewells, all in one link.
        </p>
        <Link href="/login" className="btn mt-10 inline-block max-w-xs">Create your event</Link>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-20 md:grid-cols-3">
        {features.map((f) => (
          <article key={f.title} className="rounded-2xl border bg-white p-6">
            <h2 className="display text-2xl">{f.title}</h2>
            <p className="mt-3">{f.text}</p>
          </article>
        ))}
      </section>
      <div className="pindo" />
    </main>
  );
}