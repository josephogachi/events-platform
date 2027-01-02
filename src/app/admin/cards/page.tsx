import { desc } from "drizzle-orm";
import { cards } from "@/cards";
import { Panel } from "@/components/panel";
import { db } from "@/db";
import { cardDesigns } from "@/db/card-schema";
import { requireAdmin } from "@/lib/admin";
import { categories } from "@/lib/templates";
import { saveCard } from "@/server/card-actions";

export const instant = false;

function CardForm({ card }: { card?: typeof cardDesigns.$inferSelect }) {
  return (
    <form action={saveCard.bind(null, card?.id ?? null)} className="grid gap-3 md:grid-cols-4">
      <label>Name<input className="field" name="name" defaultValue={card?.name} required /></label>
      <label>Event type<select className="field" name="category" defaultValue={card?.category}>{Object.entries(categories).map(([key, c]) => <option key={key} value={key}>{c.name}</option>)}</select></label>
      <label>Card design<select className="field" name="layout" defaultValue={card?.layout}>{Object.entries(cards).map(([key, c]) => <option key={key} value={key}>{c.name}</option>)}</select></label>
      <label>Price in KSh, 0 is free<input className="field" type="number" name="price" min="0" defaultValue={card?.price ?? 0} required /></label>
      <label>Background<input className="field h-10" type="color" name="bg" defaultValue={card?.bg ?? "#fffaf0"} /></label>
      <label>Accent<input className="field h-10" type="color" name="accent" defaultValue={card?.accent ?? "#a61e58"} /></label>
      <label className="md:col-span-2">Opening line<input className="field" name="intro" defaultValue={card?.intro} required /></label>
      <label className="flex items-center gap-2"><input type="checkbox" name="hidden" defaultChecked={card?.hidden} /> Hide from hosts</label>
      <div><button className="btn">{card ? "Save changes" : "Publish card"}</button></div>
    </form>
  );
}

export default async function AdminCards() {
  await requireAdmin();
  const list = await db.select().from(cardDesigns).orderBy(desc(cardDesigns.createdAt));

  return (
    <main className="space-y-4">
      <h1 className="display">Invitation cards</h1>
      <Panel title="Publish a card"><CardForm /></Panel>
      <Panel title="Published cards">
        {list.map((c) => (
          <details key={c.id} className="border-b py-3">
            <summary className="cursor-pointer">{c.name} · {c.category} · {c.price ? `KSh ${c.price}` : "Free"}{c.hidden && " · Hidden"}</summary>
            <div className="pt-3"><CardForm card={c} /></div>
          </details>
        ))}
        {list.length === 0 && <p>None yet.</p>}
      </Panel>
    </main>
  );
}