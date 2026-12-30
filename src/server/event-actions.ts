"use server";

import { and, eq, ne } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export async function setStatus(id: string, status: "live" | "draft") {
  const user = await requireUser();
  if (status !== "live" && status !== "draft") return;
  await db.update(events).set({ status }).where(and(eq(events.id, id), eq(events.ownerId, user.id), ne(events.status, "ended")));
  refresh();
}

export async function setGoal(id: string, form: FormData) {
  const user = await requireUser();
  const goal = Math.round(Number(form.get("goal")));
  if (!(goal >= 0 && goal <= 100_000_000)) return;
  await db.update(events).set({ theme: { goal } }).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  refresh();
}