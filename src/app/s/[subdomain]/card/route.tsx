import { and, eq } from "drizzle-orm";
import { ImageResponse } from "next/og";
import { cards, isCard } from "@/cards";
import { db } from "@/db";
import { cardDesigns } from "@/db/card-schema";
import { covers } from "@/db/media-schema";
import { events, guests, orders } from "@/db/schema";
import { isPremium } from "@/lib/premium";
import { designFor, type Details } from "@/lib/templates";

export async function GET(req: Request, { params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!event) return new Response("Not found", { status: 404 });

  const query = new URL(req.url).searchParams;
  const token = query.get("g");
  const [guest] = token ? await db.select().from(guests).where(and(eq(guests.token, token), eq(guests.eventId, event.id))) : [];

  const preview = query.get("style");
  const key = preview ?? (event.theme as { card?: string }).card ?? "framed";
  const [custom] = /^[0-9a-f-]{36}$/.test(key)
    ? await db.select().from(cardDesigns).where(and(eq(cardDesigns.id, key), eq(cardDesigns.category, event.type)))
    : [];

  const layout = custom?.layout ?? key;
  let card = cards[isCard(layout) ? layout : "framed"];
  if (!custom && card.premium && !(await isPremium(event))) card = cards.framed;

  // Unpaid premium cards are shown with a watermark
  let locked = false;
  if (custom && custom.price > 0) {
    const [paid] = await db.select().from(orders)
      .where(and(eq(orders.eventId, event.id), eq(orders.product, `card:${custom.id}`), eq(orders.status, "paid"))).limit(1);
    locked = !paid;
  }
  const [cover] = layout === "photo" ? await db.select().from(covers).where(eq(covers.eventId, event.id)) : [];

  const details = event.content as Details;
  const design = custom ?? designFor(event);
  const { Card } = card;

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", position: "relative" }}>
      <Card
        title={event.title}
        intro={design.intro}
        bg={design.bg}
        accent={design.accent}
        guest={guest?.name}
        venue={details.venue}
        when={event.startsAt?.toLocaleString("en-KE", { dateStyle: "full", timeStyle: "short", timeZone: event.timezone })}
        photo={cover && `data:image/jpeg;base64,${cover.data}`}
      />
      {locked && <div style={{ display: "flex", position: "absolute", top: 600, left: 0, width: 1080, justifyContent: "center", fontSize: 150, background: "#000a", color: "#fff" }}>PREVIEW</div>}
    </div>,
    { width: 1080, height: 1350, headers: { "Content-Disposition": `attachment; filename="${subdomain}-invitation.png"`, "Cache-Control": "no-store" } },
  );
}