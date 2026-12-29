import Link from "next/link";
import { signOut } from "@/server/actions";

export function Shell({ title, links, children }: { title: string; links: [string, string][]; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100 md:grid md:grid-cols-[15rem_1fr]">
      <aside className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-(--ink) p-4 text-white md:sticky md:top-0 md:h-screen md:flex-col md:items-stretch md:p-6">
        <p className="display mr-auto text-2xl md:mr-0 md:mb-6">{title}</p>
        <nav className="order-last flex w-full gap-2 overflow-x-auto md:order-none md:flex-col">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 hover:bg-white/10">{label}</Link>
          ))}
        </nav>
        <form action={signOut} className="md:mt-auto"><button className="rounded-lg px-3 py-2 text-white/70 hover:bg-white/10">Sign out</button></form>
      </aside>
      <div className="min-w-0 p-4 md:p-10">{children}</div>
    </div>
  );
}

export function Stats({ items }: { items: [string, string | number][] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-2xl bg-white p-5 shadow-sm">
          <dt className="text-sm text-slate-500">{label}</dt>
          <dd className="display mt-2 text-3xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}