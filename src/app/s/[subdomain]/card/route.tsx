import { and, eq } from "drizzle-orm";
import { ImageResponse } from "next/og";
import { db } from "@/db";
import { events, guests } from "@/db/schema";
import { designFor, type Details } from "@/lib/templates";

export async function GET(req: Request, { params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!event) return new Response("Not found", { status: 404 });

  const token = new URL(req.url).searchParams.get("g");
  const [guest] = token ? await db.select().from(guests).where(and(eq(guests.token, token), eq(guests.eventId, event.id))) : [];

  const details = event.content as Details;
  const when = event.startsAt?.toLocaleString("en-KE", { dateStyle: "full", timeStyle: "short", timeZone: event.timezone });
  const design = designFor(event);
  const { accent } = design;
  const left = design.layout === "editorial";
  const band = <div style={{ display: "flex", height: 48, width: "100%", backgroundImage: `linear-gradient(90deg, ${accent}, ${event.type === "funeral" ? "#8d93a5" : "#f2a922"})` }} />;

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: design.bg, color: "#16233f" }}>
        {design.layout === "band" && band}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, alignItems: left ? "flex-start" : "center", justifyContent: "center", textAlign: left ? "left" : "center", padding: 80, gap: 40, ...(design.layout === "arch" ? { margin: 50, border: `4px solid ${accent}`, borderRadius: "480px 480px 0 0" } : {}) }}>
          {guest && <div style={{ display: "flex", fontSize: 40 }}>Dear {guest.name},</div>}
          <div style={{ display: "flex", fontSize: 40 }}>{design.intro}</div>
          <div style={{ display: "flex", fontSize: 100, color: accent, lineHeight: 1.1 }}>{event.title}</div>
          {when && <div style={{ display: "flex", fontSize: 44 }}>{when}</div>}
          {details.venue && <div style={{ display: "flex", fontSize: 40 }}>{details.venue}</div>}
        </div>
        {design.layout === "band" && band}
      </div>
    ),
    { width: 1080, height: 1350, headers: { "Content-Disposition": `attachment; filename="${subdomain}-invitation.png"`, "Cache-Control": "no-store" } },
  );
}