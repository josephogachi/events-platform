"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";

export async function adminSetStatus(id: string, status: "ended" | "draft") {
  await requireAdmin();
  if (status !== "ended" && status !== "draft") return;
  await db.update(events).set({ status }).where(eq(events.id, id));
  refresh();
}