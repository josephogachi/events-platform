import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { covers } from "@/db/media-schema";
import { events } from "@/db/schema";

export async function GET(_req: Request, { params }: { params: Promise<{ subdomain: string }> }) {
  const { subdomain } = await params;
  const [row] = await db.select({ data: covers.data }).from(covers)
    .innerJoin(events, eq(covers.eventId, events.id))
    .where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(row.data, "base64"), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=60" } });
}