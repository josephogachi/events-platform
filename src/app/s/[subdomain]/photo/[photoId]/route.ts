import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/media-schema";
import { events } from "@/db/schema";

export async function GET(_req: Request, { params }: { params: Promise<{ subdomain: string; photoId: string }> }) {
  const { subdomain, photoId } = await params;
  if (!/^[0-9a-f-]{36}$/.test(photoId)) return new Response("Not found", { status: 404 });
  const [row] = await db.select({ data: photos.data }).from(photos)
    .innerJoin(events, eq(photos.eventId, events.id))
    .where(and(eq(photos.id, photoId), eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(row.data, "base64"), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" } });
}