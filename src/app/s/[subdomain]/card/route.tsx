import { and, eq } from "drizzle-orm";
import { ImageResponse } from "next/og";
import { db } from "@/db";
import { events, guests } from "@/db/schema";
import { looks, type Details } from "@/lib/templates";

export async function GET(req: Request, { params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!event) return new Response("Not found", { status: 404 });

  const token = new URL(req.url).searchParams.get("g");
  const [guest] = token ? await db.select().from(guests).where(and(eq(guests.token, token), eq(guests.eventId, event.id))) : [];

  const details = event.content as Details;
  const when = event.startsAt?.toLocaleString("en-KE", { dateStyle: "full", timeStyle: "short", timeZone: event.timezone });
  const funeral = event.type === "funeral";
  const accent = funeral ? "#16233f" : "#a61e58";
  const band = <div style={{ display: "flex", height: 48, width: "100%", backgroundImage: `linear-gradient(90deg, ${accent}, ${funeral ? "#8d93a5" : "#f2a922"})` }} />;

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#fbfbf8", color: "#16233f" }}>
        {band}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, alignItems: "center", justifyContent: "center", textAlign: "center", padding: 80, gap: 40 }}>
          {guest && <div style={{ display: "flex", fontSize: 40 }}>Dear {guest.name},</div>}
          <div style={{ display: "flex", fontSize: 40 }}>{looks[event.type].intro}</div>
          <div style={{ display: "flex", fontSize: 100, color: accent, lineHeight: 1.1 }}>{event.title}</div>
          {when && <div style={{ display: "flex", fontSize: 44 }}>{when}</div>}
          {details.venue && <div style={{ display: "flex", fontSize: 40 }}>{details.venue}</div>}
        </div>
        {band}
      </div>
    ),
    { width: 1080, height: 1350, headers: { "Content-Disposition": `attachment; filename="${subdomain}-invitation.png"`, "Cache-Control": "no-store" } },
  );
}