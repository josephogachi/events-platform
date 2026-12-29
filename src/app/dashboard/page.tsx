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
const card = "rounded-3xl bg-white p-6 shadow-sm";
const ksh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;
const daysUntil = (date: Date) => Math.ceil((date.getTime() - Date.now()) / 86_400_000);

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ e?: string; error?: string }> }) {
  await connection();
  const user = await requireUser();
  const { e, error } = await searchParams;
  const mine = await db.select().from(events).where(eq(events.ownerId, user.id)).orderBy(desc(events.createdAt));
  const event = mine.find((x) => x.id === e) ?? mine[0];
  const alert = error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error} <Link className="underline" href="/dashboard/new">Try again</Link></p>;

  if (!event) return (
    <main className={`${card} mx-auto max-w-lg space-y-4 text-center`}>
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
  const yesEnd = people.length ? (yes / people.length) * 100 : 0;
  const noEnd = people.length ? yesEnd + (no / people.length) * 100 : 0;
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

  return (
    <main className="mx-auto max-w-6xl space-y-6">
      {alert}
      {mine.length > 1 && (
        <nav aria-label="Your events" className="flex gap-2 overflow-x-auto">
          {mine.map((x) => <Link key={x.id} href={`/dashboard?e=${x.id}`} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${x.id === event.id ? "bg-(--ink) text-white" : "bg-white"}`}>{x.title}</Link>)}
        </nav>
      )}

      <section className={`overflow-hidden rounded-3xl text-white ${event.type === "wedding" ? "bg-linear-to-br from-(--berry) to-[#5b1747]" : "bg-linear-to-br from-slate-600 to-(--ink)"}`}>
        <div className="flex flex-wrap items-end justify-between gap-6 p-6 md:p-10">
          <div>
            <p className="text-white/80">{event.status === "live" ? "Live" : "Offline"} · {event.startsAt?.toLocaleDateString("en-KE", { dateStyle: "full", timeZone: event.timezone }) ?? "Date not set"}</p>
            <h1 className="display mt-2 text-4xl md:text-6xl">{event.title}</h1>
          </div>
          {days !== null && days >= 0 && <p className="text-center"><span className="display block text-6xl text-(--sun)">{days}</span>days to go</p>}
        </div>
        <div className="flex flex-wrap gap-3 bg-black/20 px-6 py-4 text-sm font-semibold md:px-10">
          {event.status === "live" && <>
            <a className="rounded-full bg-(--sun) px-5 py-2 text-(--ink)" href={`https://wa.me/?text=${encodeURIComponent(`${event.title} ${url}`)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a>
            <a className="rounded-full border px-5 py-2" href={url}>View page</a>
          </>}
          <Link className="rounded-full border px-5 py-2" href={base}>Edit details</Link>
          <form action={setStatus.bind(null, event.id, event.status === "live" ? "draft" : "live")} className="ml-auto">
            <button className="py-2 text-white/70 underline">{event.status === "live" ? "Take offline" : "Publish"}</button>
          </form>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="display text-2xl">Contributions</h2>
          <p className="display mt-4 text-4xl text-(--leaf)">{ksh(raised)}</p>
          {goal > 0 && <>
            <progress className="mt-3 h-3 w-full accent-(--leaf)" value={raised} max={goal} />
            <p className="text-sm text-slate-500">of {ksh(goal)} goal</p>
          </>}
          <form action={setGoal.bind(null, event.id)} className="mt-4 flex gap-2">
            <input className="field" type="number" name="goal" min="0" defaultValue={goal || ""} placeholder="Set a goal (KSh)" aria-label="Goal in shillings" />
            <button className="rounded-xl border px-4 font-semibold">Save</button>
          </form>
          <Link className="mt-4 inline-block font-semibold text-(--berry)" href={`${base}/money`}>{waiting ? `${waiting} waiting for confirmation` : "Manage contributions"}</Link>
        </section>

        <section className={card}>
          <h2 className="display text-2xl">Replies</h2>
          <div className="mt-4 flex items-center gap-6">
            <div aria-hidden="true" className="h-32 w-32 shrink-0 rounded-full p-4" style={{ background: `conic-gradient(var(--leaf) 0 ${yesEnd}%, var(--berry) 0 ${noEnd}%, #e2e8f0 0)` }}><div className="h-full rounded-full bg-white" /></div>
            <ul className="space-y-1">
              <li><strong>{yes}</strong> coming</li>
              <li><strong>{no}</strong> not coming</li>
              <li><strong>{people.length - yes - no}</strong> no reply</li>
            </ul>
          </div>
          <Link className="mt-4 inline-block font-semibold text-(--berry)" href={`${base}/guests`}>{people.length ? "Manage guests" : "Add your first guests"}</Link>
        </section>

        <section className={card}>
          <h2 className="display text-2xl">Get ready</h2>
          <ul className="mt-3 divide-y">
            {steps.map(([done, label, href]) => (
              <li key={label} className="py-3"><Link href={href} className={done ? "text-slate-400 line-through" : "font-semibold"}>{done ? "✓" : "○"} {label}</Link></li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <h2 className="display text-2xl">Recent activity</h2>
          <ul className="mt-3 divide-y">
            {activity.map((a) => <li key={a.id} className="py-3">{a.text}</li>)}
            {activity.length === 0 && <li className="py-3 text-slate-500">Replies and contributions will appear here.</li>}
          </ul>
        </section>
      </div>
    </main>
  );
}add
