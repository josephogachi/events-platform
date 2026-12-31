"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { themes } from "@/db/store-schema";
import { requireAdmin } from "@/lib/admin";
import { categories, type Layout } from "@/lib/templates";
import { templates } from "@/templates";

// Creates a theme, or updates it when an id is given
export async function saveTheme(id: string | null, form: FormData) {
  await requireAdmin();
  const text = (key: string) => String(form.get(key) ?? "").trim().slice(0, 80);
  const [name, category, layout, bg, accent, intro] = ["name", "category", "layout", "bg", "accent", "intro"].map(text);
  const price = Math.round(Number(form.get("price")));
  const colour = /^#[0-9a-f]{6}$/i;
  if (!name || !intro || !Object.hasOwn(categories, category) || !Object.hasOwn(templates, layout)) return;
  if (!colour.test(bg) || !colour.test(accent) || !(price >= 0 && price <= 100_000)) return;

  const values = { name, category, layout: layout as Layout, bg, accent, intro, price, hidden: form.get("hidden") === "on" };
  if (id) await db.update(themes).set(values).where(eq(themes.id, id));
  else await db.insert(themes).values(values);
  refresh();
}