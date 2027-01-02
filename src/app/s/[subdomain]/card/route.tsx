import { and, eq } from "drizzle-orm";
import { ImageResponse } from "next/og";
import { cards, isCard } from "@/cards";
import { db } from "@/db";
import { covers } from "@/db/media-schema";
import { events, guests } from "@/db/schema";
import { isPremium } from "@/lib/premium";
import { designFor, type Details } from "@/lib/templates";

export async function GET(req: Request, { params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!event) return new Response("Not found", { status: 404 });

  const query = new URL(req.url).searchParams;
  const token = query.get("g");
  const [guest] = token ? await db.select().from(guests).where(and(eq(guests.token, token), eq(guests.eventId, event.id))) : [];

  const asked = query.get("style") ?? (event.theme as { card?: string }).card;
  let card = cards[isCard(asked) ? asked : "framed"];
  if (card.premium && !(await isPremium(event))) card = cards.framed;
  const [cover] = card.premium ? await db.select().from(covers).where(eq(covers.eventId, event.id)) : [];

  const details = event.content as Details;
  const design = designFor(event);
  const { Card } = card;

  return new ImageResponse(
    <Card
      title={event.title}
      intro={design.intro}
      bg={design.bg}
      accent={design.accent}
      guest={guest?.name}
      venue={details.venue}
      when={event.startsAt?.toLocaleString("en-KE", { dateStyle: "full", timeStyle: "short", timeZone: event.timezone })}
      photo={cover && `data:image/jpeg;base64,${cover.data}`}
    />,
    { width: 1080, height: 1350, headers: { "Content-Disposition": `attachment; filename="${subdomain}-invitation.png"`, "Cache-Control": "no-store" } },
  );
}