import Link from "next/link";

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white">
      <h2 className="display border-b px-4 py-2">{title}</h2>
      <div className="overflow-x-auto p-4">{children}</div>
    </section>
  );
}

export function EventHeader({ id, title }: { id: string; title: string }) {
  const base = `/dashboard/events/${id}`;
  return (
    <header className="space-y-3">
      <h1 className="display">{title}</h1>
      <nav aria-label="Event sections" className="flex gap-6 border-b pb-2">
        <Link href={base}>Details</Link>
        <Link href={`${base}/design`}>Design</Link>
        <Link href={`${base}/guests`}>Guests</Link>
        <Link href={`${base}/money`}>Contributions</Link>
      </nav>
    </header>
  );
}