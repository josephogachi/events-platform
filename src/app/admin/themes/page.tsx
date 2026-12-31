import { desc, isNull } from "drizzle-orm";
import { Panel } from "@/components/panel";
import { db } from "@/db";
import { themes } from "@/db/store-schema";
import { requireAdmin } from "@/lib/admin";
import { categories } from "@/lib/templates";
import { saveTheme } from "@/server/template-admin-actions";
import { templates } from "@/templates";
import { github } from "better-auth";

export const instant = false;

function ThemeForm({ theme }: { theme?: typeof themes.$inferSelect }) {
  return (
    <form action={saveTheme.bind(null, theme?.id ?? null)} className="grid gap-3 md:grid-cols-4">
      <label>Name<input className="field" name="name" defaultValue={theme?.name} required /></label>
      <label>Event type<select className="field" name="category" defaultValue={theme?.category}>{Object.entries(categories).map(([key, c]) => <option key={key} value={key}>{c.name}</option>)}</select></label>
      <label>Template<select className="field capitalize" name="layout" defaultValue={theme?.layout}>{Object.keys(templates).map((key) => <option key={key} value={key}>{key}</option>)}</select></label>
      <label>Price in KSh, 0 is free<input className="field" type="number" name="price" min="0" defaultValue={theme?.price ?? 0} required /></label>
      <label>Background<input className="field h-10" type="color" name="bg" defaultValue={theme?.bg ?? "#fffaf0"} /></label>
      <label>Accent<input className="field h-10" type="color" name="accent" defaultValue={theme?.accent ?? "#a61e58"} /></label>
      <label className="md:col-span-2">Opening line<input className="field" name="intro" defaultValue={theme?.intro} required /></label>
      <label className="flex items-center gap-2"><input type="checkbox" name="hidden" defaultChecked={theme?.hidden} /> Hide from hosts</label>
      <div><button className="btn">{theme ? "Save changes" : "Publish theme"}</button></div>
    </form>
  );
}

export default async function AdminThemes() {
  await requireAdmin();
  // Private custom themes are managed under Requests
  const list = await db.select().from(themes).where(isNull(themes.eventId)).orderBy(desc(themes.createdAt));

  return (
    <main className="space-y-4">
      <h1 className="display">Themes</h1>
      <Panel title="Publish a theme"><ThemeForm /></Panel>
      <Panel title="Published themes">
        {list.map((t) => (
          <details key={t.id} className="border-b py-3">
            <summary className="cursor-pointer">{t.name} · <span className="capitalize">{t.category}</span> · {t.price ? `KSh ${t.price}` : "Free"}{t.hidden && " · Hidden"}</summary>
            <div className="pt-3"><ThemeForm theme={t} /></div>
          </details>
        ))}
        {list.length === 0 && <p>None yet.</p>}
      </Panel>
    </main>
  );
  gyeioalkjghpjep