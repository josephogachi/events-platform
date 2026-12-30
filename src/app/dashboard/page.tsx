import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/db";
import { channels, contributions, events, guests } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import type { Details } from "@/lib/templates";
import { setGoal, setStatus } from "@/server/event-actions";

export const instant = false;

const root = process.env.ROOT_DOMAIN ?? "localhost:3000";
const protocol = root.startsWith("localhost") ? "http" : "https";
const ksh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;
const icons = {
  edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
  view: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 100 6 3 3 0 000-6z",
  guests: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-6 14-6 14 0M17 11a3 3 0 000-6M18 15c3 0 4 2 4 6",
  money: "M3 6h18v12H3zM12 9a3 3 0 100 6 3 3 0 000-6z",
  share: "M4 12v8h16v-8M12 3v13M7 8l5-5 5 5",
  card: "M5 3h14v18H5zM8 8h8M8 12h8M8 16h5",
};

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white">
      <h2 className="display border-b px-4 py-2">{title}</h2>
      <div className="p-4">{children}</div>
    </section>
  );
}

function Tool({ href, icon, label }: { href: string; icon: keyof typeof icons; label: string }) {
  return (
    <a href={href} className="flex items-center gap-3 rounded-sm p-2 hover:bg-slate-100">
      <svg viewBox="0 0 24 24" className="h-8 w-8 shrink-0 text-orange-600" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d={icons[icon]} /></svg>
      <span>{label}</span>
    </a>
  );
}

const daysUntil = (date: Date) => Math.ceil((date.getTime() - Date.now()) / 86_400_000);

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ e?: string; error?: string }> }) {
  await connection();
  const user = await requireUser();
  const { e, error } = await searchParams;
  const mine = await db.select().from(events).where(eq(events.ownerId, user.id)).orderBy(desc(events.createdAt));
  const event = mine.find((x) => x.id === e) ?? mine[0];
  const alert = error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error} <Link className="underline" href="/dashboard/new">Try again</Link></p>;

  if (!event) return (
    <main className="mx-auto max-w-lg space-y-4 rounded-2xl bg-white p-6 text-center">
      {alert}
      <h1 className="display text-3xl">Let’s plan your first event</h1>
      <Link className="btn inline-block" href="/dashboard/new">Create an event</Link>
    </main>
  );

  const [people, gifts, accounts] = await Promise.all([
    db.select().from(guests).where(eq(guests.eventId, event.id)).orderBy(desc(guests.updatedAt)),
    db.select().from(contributions).where(eq(contributions.eventId, event.id)).orderBy(desc(contributions.createdAt)),
    db.select().from(channels).where(eq(channels.eventId, event.id)),
  ]);

  const url = `${protocol}://${event.subdomain}.${root}`;
  const base = `/dashboard/events/${event.id}`;
  const goal = (event.theme as { goal?: number }).goal ?? 0;
  const raised = gifts.filter((c) => c.status === "confirmed").reduce((s, c) => s + c.amount, 0) / 100;
  const waiting = gifts.filter((c) => c.status === "reported").length;
  const yes = people.filter((g) => g.rsvp === "yes").length;
  const no = people.filter((g) => g.rsvp === "no").length;
  const days = event.startsAt ? daysUntil(event.startsAt) : null;
  const steps: [boolean, string, string][] = [
    [Boolean(event.startsAt && (event.content as Details).venue), "Add the date and venue", base],
    [people.length > 0, "Add your guests", `${base}/guests`],
    [accounts.length > 0, "Add payment details", `${base}/money`],
    [event.status === "live", "Publish your page", "/dashboard"],
  ];
  const activity = [
    ...gifts.slice(0, 5).map((c) => ({ id: c.id, at: c.createdAt, text: `${c.name} recorded ${ksh(c.amount / 100)}` })),
    ...people.filter((g) => g.rsvp !== "pending").slice(0, 5).map((g) => ({ id: g.id, at: g.updatedAt, text: `${g.name} ${g.rsvp === "yes" ? "is coming" : "cannot come"}` })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 5);

  const info: [string, React.ReactNode][] = [
    ["Status", event.status === "live" ? "Live" : event.status === "ended" ? "Suspended" : "Offline"],
    ["Address", <span key="a" className="break-all">{event.subdomain}.{root}</span>],
    ["Date", event.startsAt?.toLocaleDateString("en-KE", { dateStyle: "medium", timeZone: event.timezone }) ?? "Not set"],
    ["Days to go", days !== null && days >= 0 ? days : "-"],
    ["Guests", people.length],
    ["Coming / not / waiting", `${yes} / ${no} / ${people.length - yes - no}`],
    ["Received", goal ? `${ksh(raised)} of ${ksh(goal)}` : ksh(raised)],
    ["To confirm", waiting],
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-4">
      {alert}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display">{event.title}</h1>
        {mine.length > 1 && (
          <form className="flex gap-2">
            <select className="field" name="e" defaultValue={event.id} aria-label="Choose event">{mine.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select>
            <button className="rounded-sm border bg-white px-3">Open</button>
          </form>
        )}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <Panel title="Event page">
            <div className="grid gap-2 sm:grid-cols-3">
              <Tool href={base} icon="edit" label="Edit details" />
              {event.status === "live" && <>
                <Tool href={url} icon="view" label="View page" />
                <Tool href={`${url}/card`} icon="card" label="Invitation card" />
              </>}
            </div>
          </Panel>
          <Panel title="Guests and money">
            <div className="grid gap-2 sm:grid-cols-3">
              <Tool href={`${base}/guests`} icon="guests" label="Guest list" />
              <Tool href={`${base}/money`} icon="money" label="Contributions" />
              {event.status === "live" && <Tool href={`https://wa.me/?text=${encodeURIComponent(`${event.title} ${url}`)}`} icon="share" label="Share on WhatsApp" />}
            </div>
          </Panel>
          <Panel title="Recent activity">
            <table className="w-full"><tbody className="divide-y">
              {activity.map((a) => (
                <tr key={a.id}><td className="py-2">{a.text}</td><td className="py-2 text-right text-slate-500">{a.at.toLocaleDateString("en-KE", { dateStyle: "medium" })}</td></tr>
              ))}
              {activity.length === 0 && <tr><td className="py-2 text-slate-500">Nothing yet.</td></tr>}
            </tbody></table>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="General information">
            <dl className="divide-y">
              {info.map(([label, value]) => <div key={label} className="flex justify-between gap-3 py-2"><dt className="text-slate-500">{label}</dt><dd className="text-right font-medium">{value}</dd></div>)}
            </dl>
            <form action={setStatus.bind(null, event.id, event.status === "live" ? "draft" : "live")} className="mt-3">
              {event.status !== "ended" && <button className="underline">{event.status === "live" ? "Take offline" : "Publish page"}</button>}
            </form>
          </Panel>
          <Panel title="Contribution goal">
            {goal > 0 && <progress className="mb-3 h-2 w-full accent-orange-600" value={raised} max={goal} />}
            <form action={setGoal.bind(null, event.id)} className="flex gap-2">
              <input className="field" type="number" name="goal" min="0" defaultValue={goal || ""} placeholder="Goal (KSh)" aria-label="Goal in shillings" />
              <button className="rounded-sm border px-3">Save</button>
            </form>
          </Panel>
          {steps.some(([done]) => !done) && (
            <Panel title="Still to do">
              <ul className="space-y-2">{steps.filter(([done]) => !done).map(([, label, href]) => <li key={label}><Link className="underline" href={href}>{label}</Link></li>)}</ul>
            </Panel>
          )}
        </div>
      </div>
    </main>
  );
}