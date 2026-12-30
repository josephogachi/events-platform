"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { eventMembers, users } from "@/db/schema";
import { getAccess } from "@/lib/access";

export async function addMember(eventId: string, form: FormData) {
  const access = await getAccess(eventId);
  if (access?.role !== "owner") return;
  const role = form.get("role") === "chair" ? "chair" : "treasurer";
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const [user] = await db.select().from(users).where(eq(users.email, email));
  const path = `/dashboard/events/${eventId}/team`;
  if (!user || user.id === access.user.id) redirect(`${path}?error=1`);
  await db.insert(eventMembers).values({ eventId, userId: user.id, role })
    .onConflictDoUpdate({ target: [eventMembers.eventId, eventMembers.userId], set: { role } });
  redirect(path);
}

export async function removeMember(eventId: string, userId: string) {
  const access = await getAccess(eventId);
  if (access?.role !== "owner" || userId === access.user.id) return;
  await db.delete(eventMembers).where(and(eq(eventMembers.eventId, eventId), eq(eventMembers.userId, userId)));
  redirect(`/dashboard/events/${eventId}/team`);
}