import { Nav } from "@/components/nav";
import { signOut } from "@/server/actions";

export function Shell({ title, links, user, children }: { title: string; links: [string, string][]; user?: string; children: React.ReactNode }) {
  return (
    <div className="panel-ui flex min-h-screen flex-col">
      <header className="flex items-center justify-between gap-4 border-b bg-white px-4 py-3">
        <p className="text-lg font-bold">{title}</p>
        <div className="flex items-center gap-4">
          <span className="truncate text-slate-500">{user}</span>
          <form action={signOut}><button className="rounded-sm border px-3 py-1 hover:bg-slate-50">Sign out</button></form>
        </div>
      </header>
      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="bg-[#2b3643] md:w-52 md:shrink-0"><Nav links={links} /></aside>
        <div className="min-w-0 flex-1 p-4 md:p-6">{children}</div>
      </div>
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