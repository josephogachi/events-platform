import { Panel } from "@/components/panel";
import { categories } from "@/lib/templates";
import { createEvent } from "@/server/actions";

export default function NewEvent() {
  return (
    <main className="space-y-4">
      <h1 className="display">New event</h1>
      <Panel title="Event setup">
        <form action={createEvent} className="grid gap-4 md:grid-cols-3">
          <label>Event type<select className="field" name="type">{Object.entries(categories).map(([key, c]) => <option key={key} value={key}>{c.name}</option>)}</select></label>
          <label>Title<input className="field" name="title" placeholder="Amina & Brian" required /></label>
          <label>Link name<input className="field" name="subdomain" placeholder="amina-weds" required /></label>
          <div><button className="btn">Create event</button></div>
        </form>
      </Panel>
    </main>
  );
}