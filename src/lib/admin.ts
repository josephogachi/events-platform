import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth";

export async function isAdmin(userId: string) {
  const [user] = await db.select({ role: users.staffRole }).from(users).where(eq(users.id, userId));
  return user?.role === "admin";
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!(await isAdmin(user.id))) notFound();
  return user;
}