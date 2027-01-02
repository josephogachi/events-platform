import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { covers, photos } from "@/db/media-schema";
import { events, guests } from "@/db/schema";
import { isPremium } from "@/lib/premium";
import { designFor, type Details } from "@/lib/templates";
import { templates } from "@/templates";

export const instant = false;

export default async function EventPage({ params, searchParams }: { params: Promise<{ subdomain: string }>; searchParams: Promise<{ g?: string }> }) {
  const { subdomain } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.subdomain, subdomain), eq(events.status, "live")));
  if (!event) notFound();

  const { g } = await searchParams;
  const [guest] = g ? await db.select().from(guests).where(and(eq(guests.token, g), eq(guests.eventId, event.id))) : [];
  const [cover] = await db.select({ updatedAt: covers.updatedAt }).from(covers).where(eq(covers.eventId, event.id));

  const design = designFor(event);
  const Template = templates[design.layout] ?? templates.band;
  const premium = await isPremium(event);
  const video = premium ? (event.theme as { video?: string }).video : undefined;
  const shots = premium ? await db.select({ id: photos.id }).from(photos).where(eq(photos.eventId, event.id)).orderBy(photos.createdAt) : [];

  return (
    <Template
      event={event}
      guest={guest}
      video={video}
      gallery={shots.map((p) => `/photo/${p.id}`)}
      design={design}
      details={event.content as Details}
      when={event.startsAt?.toLocaleString("en-KE", { dateStyle: "full", timeStyle: "short", timeZone: event.timezone })}
      cover={cover && `/cover?v=${cover.updatedAt.getTime()}`}
    />
  );
}