import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { cards } from "@/cards";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { isPremium } from "@/lib/premium";
import { chooseCard } from "@/server/card-actions";

export const instant = false;

const root = process.env.ROOT_DOMAIN ?? "localhost:3000";
const protocol = root.startsWith("localhost") ? "http" : "https";

export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();
  const current = (event.theme as { card?: string }).card ?? "framed";
  const premium = await isPremium(event);

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={event.title} />
      <Panel title="Invitation card">
        {event.status !== "live" && <p className="mb-3">Publish the event to see previews.</p>}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(cards).map(([key, card]) => (
            <li key={key} className="space-y-2">
              {event.status === "live" && (!card.premium || premium) && (
                <img className="w-full border" src={`${protocol}://${event.subdomain}.${root}/card?style=${key}`} alt={`${card.name} card`} />
              )}
              <form action={chooseCard.bind(null, id, key)} className="flex items-center justify-between gap-2">
                <strong>{card.name}</strong>
                {card.premium && !premium
                  ? <span className="text-slate-500">Premium themes only</span>
                  : <button className="btn" disabled={current === key}>{current === key ? "Selected" : "Use this"}</button>}
              </form>
            </li>
          ))}
        </ul>
      </Panel>
    </main>
  );
}