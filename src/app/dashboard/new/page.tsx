import { createEvent } from "@/server/actions";

export default function NewEvent() {
  return (
    <main className="mx-auto max-w-lg">
      <form action={createEvent} className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <h1 className="display text-3xl">What are we planning?</h1>
        <label className="block">Event type
          <select className="field" name="type"><option value="wedding">Wedding</option><option value="funeral">Funeral</option></select>
        </label>
        <label className="block">Title<input className="field" name="title" placeholder="Amina & Brian" required /></label>
        <label className="block">Link name<input className="field" name="subdomain" placeholder="amina-weds" required /></label>
        <button className="btn">Create event</button>
      </form>
    </main>
  );
}