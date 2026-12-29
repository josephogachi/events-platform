import { Nav } from "@/components/nav";
import { signOut } from "@/server/actions";

export function Shell({ title, links, user, children }: { title: string; links: [string, string][]; user?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f7f4f2] md:grid md:grid-cols-[15rem_1fr]">
      <aside className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-(--ink) p-4 text-white md:sticky md:top-0 md:h-screen md:flex-col md:items-stretch md:p-5">
        <p className="display mr-auto text-2xl md:mr-0 md:mb-6">{title}</p>
        <Nav links={links} />
        <div className="flex items-center gap-3 md:mt-auto">
          {user && <span className="hidden h-10 w-10 items-center justify-center rounded-full bg-(--berry) font-semibold md:flex">{user[0].toUpperCase()}</span>}
          <div>
            {user && <p className="hidden text-sm md:block">{user}</p>}
            <form action={signOut}><button className="text-sm text-white/70 underline">Sign out</button></form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 p-4 md:p-8">{children}</div>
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