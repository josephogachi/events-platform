import { eq } from "drizzle-orm";
import { db } from "@/db";
import { themes } from "@/db/store-schema";

// Premium means a paid theme or a custom-made one. Built-in themes are free.
export async function isPremium(event: { theme: unknown }) {
  const id = (event.theme as { design?: string }).design ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id)) return false;
  const [theme] = await db.select().from(themes).where(eq(themes.id, id));
  return Boolean(theme && (theme.price > 0 || theme.eventId));
}