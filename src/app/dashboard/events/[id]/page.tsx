import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import type { Details } from "@/lib/templates";
import { updateEvent } from "@/server/update-event";

export const instant = false;

const input = "w-full rounded border p-3";

export default async function EditEvent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const { saved } = await searchParams;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();

  const details = event.content as Details;
  const local = event.startsAt ? new Date(event.startsAt.getTime() + 3 * 3600_000).toISOString().slice(0, 16) : "";

  return (
    
  );
}