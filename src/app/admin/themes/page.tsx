import { desc } from "drizzle-orm";
import { Panel } from "@/components/panel";
import { db } from "@/db";
import { themes } from "@/db/store-schema";
import { requireAdmin } from "@/lib/admin";
import { createTheme } from "@/server/theme-actions";

export const instant = false;

export default async function AdminThemes() {
  await requireAdmin();
  const list = await db.select().from(themes).orderBy(desc(themes.createdAt));

  return (
    <main className="space-y-4">
      <h1 className="display">Themes</h1>
      <Panel title="Publish a theme">
        <form action={createTheme} className="grid gap-3 md:grid-cols-4">
          <label>Name<input className="field" name="name" required /></label>
          <label>Category<select className="field" name="category"><option value="wedding">Wedding</option><option value="funeral">Funeral</option><option value="birthday">Birthday</option><option value="meeting">Meeting</option></select></label>
          <label>Layout<select className="field" name="layout"><option value="band">Banded</option><option value="arch">Arch</option><option value="editorial">Editorial</option></select></label>
          <label>Price in KSh, 0 is free<input className="field" type="number" name="price" min="0" defaultValue="0" required /></label>
          <label>Background<input className="field h-10" type="color" name="bg" defaultValue="#fffaf0" /></label>
          <label>Accent<input className="field h-10" type="color" name="accent" defaultValue="#a61e58" /></label>
          <label className="md:col-span-2">Opening line<input className="field" name="intro" placeholder="You are warmly invited" required /></label>
          <div><button className="btn">Publish theme</button></div>
        </form>
      </Panel>
      <Panel title="Published themes">
        <table className="w-full"><tbody>
          {list.map((t) => <tr key={t.id}><td>{t.name}</td><td className="capitalize">{t.category}</td><td>{t.price ? `KSh ${t.price}` : "Free"}</td></tr>)}
          {list.length === 0 && <tr><td>None yet.</td></tr>}
        </tbody></table>
      </Panel>
    </main>
  );
}