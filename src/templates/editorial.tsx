import { Body, When, type TemplateProps } from "./sections";

export function Editorial(p: TemplateProps) {
  return (
    <main className="min-h-screen" style={{ background: p.design.bg }}>
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-lg">{p.design.intro}</p>
        <h1 className="display mt-4 border-l-8 pl-5 text-5xl md:text-7xl" style={{ color: p.design.accent, borderColor: p.design.accent }}>{p.event.title}</h1>
        {p.cover && <img className="mt-10 aspect-video w-full object-cover" src={p.cover} alt={p.event.title} />}
        <When {...p} />
        <Body {...p} />
      </div>
    </main>
  );
}