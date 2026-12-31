import { Body, When, type TemplateProps } from "./sections";

export function Arch(p: TemplateProps) {
  return (
    <main className="min-h-screen px-4 py-10 text-center" style={{ background: p.design.bg }}>
      <div className="mx-auto max-w-xl rounded-t-full border-2 px-6 pb-16" style={{ borderColor: p.design.accent }}>
        {p.cover
          ? <img className="mx-auto mt-4 aspect-3/4 w-full rounded-t-full object-cover" src={p.cover} alt={p.event.title} />
          : <div className="h-40" />}
        <p className="mt-10 text-lg">{p.design.intro}</p>
        <h1 className="display mt-4 text-5xl md:text-6xl" style={{ color: p.design.accent }}>{p.event.title}</h1>
        <When {...p} />
        <Body {...p} />
      </div>
    </main>
  );
}