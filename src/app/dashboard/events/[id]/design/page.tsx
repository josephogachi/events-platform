import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { CoverUpload } from "@/components/cover-upload";
import { EventHeader, Panel } from "@/components/panel";
import { db } from "@/db";
import { covers } from "@/db/media-schema";
import { events, orders } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { listThemes } from "@/lib/themes";
import { buyTheme } from "@/server/payment-actions";
import { applyTheme, rateTheme } from "@/server/theme-actions";

export const instant = false;

export default async function Design({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ show?: string; payment?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.ownerId, user.id)));
  if (!event) notFound();
  const current = (event.theme as { design?: string }).design;
  const { show = "all", payment } = await searchParams;
  const paid = await db.select({ product: orders.product }).from(orders).where(and(eq(orders.eventId, id), eq(orders.status, "paid")));
  const owned = new Set(paid.map((o) => o.product));
  const themes = (await listThemes(event.type)).filter((t) => show === "all" || (show === "free" ? t.price === 0 : t.price > 0));
  const [cover] = await db.select().from(covers).where(eq(covers.eventId, id));

  return (
    <main className="space-y-4">
      <EventHeader id={id} title={event.title} />
      {payment === "done" && <p role="status" className="text-emerald-700">Payment received. You can now use the theme.</p>}
      {payment === "pending" && <p role="status">Payment not confirmed yet. Refresh in a moment.</p>}
      {payment === "error" && <p role="alert" className="text-red-700">Could not start the payment. Please try again.</p>}
      <Panel title="Cover photo">
        {cover && <img className="mb-3 h-40 rounded-sm object-cover" src={`data:image/jpeg;base64,${cover.data}`} alt="Current cover" />}
        <CoverUpload eventId={id} />
      </Panel>
      <Panel title="Theme library">
        <nav aria-label="Filter themes" className="mb-4 flex gap-4">
          {["all", "free", "premium"].map((f) => <a key={f} href={`?show=${f}`} className={`capitalize ${show === f ? "font-bold underline" : ""}`}>{f}</a>)}
        </nav>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((t) => (
            <li key={t.id} className="space-y-2 rounded-2xl p-3">
              <div aria-hidden="true" className={`flex h-56 flex-col justify-center p-5 ${t.layout === "editorial" ? "text-left" : "text-center"} ${t.layout === "arch" ? "rounded-t-full border-2" : ""} ${t.layout === "band" ? "border-y-8" : ""}`} style={{ background: t.bg, borderColor: t.accent }}>
                <span className="text-xs">{t.intro}</span>
                <span className="mt-2 font-serif text-2xl" style={{ color: t.accent }}>{event.title}</span>
              </div>
              <p className="flex justify-between"><strong>{t.name}</strong><span>{t.price ? `KSh ${t.price.toLocaleString("en-KE")}` : "Free"}</span></p>
              <p className="text-slate-500">{t.votes ? `★ ${t.average.toFixed(1)} (${t.votes})` : "Not rated yet"} · used by {t.uses}</p>
              <div className="flex flex-wrap items-center gap-2">
                {t.price > 0 && !owned.has(`theme:${t.id}`) ? (
                  <form action={buyTheme.bind(null, id, t.id)}><button className="btn">Buy theme</button></form>
                ) : (
                  <form action={applyTheme.bind(null, id, t.id)}>
                    <button className="btn" disabled={t.id === current}>{t.id === current ? "Selected" : "Use this"}</button>
                  </form>
                )}
                {t.id === current && (
                  <form action={rateTheme.bind(null, t.id)} className="flex gap-2">
                    <select className="field" name="stars" aria-label="Your rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}</select>
                    <button className="underline">Rate</button>
                  </form>
                )}
              </div>
            </li>
          ))}
          {themes.length === 0 && <li>No themes here yet.</li>}
        </ul>
      </Panel>
    </main>
  );
}