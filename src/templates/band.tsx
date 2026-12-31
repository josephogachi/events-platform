import { Body, When, type TemplateProps } from "./sections";

export function Band(p: TemplateProps) {
  return (
    <main className={`min-h-screen text-center ${p.event.type === "funeral" ? "memorial" : ""}`} style={{ background: p.design.bg }}>
      <div className="pindo" />
      <div className="mx-auto max-w-2xl px-6 py-16">
        {p.cover && <img className="mb-10 w-full rounded-2xl object-cover" src={p.cover} alt={p.event.title} />}
        <p className="text-lg">{p.design.intro}</p>
        <h1 className="display mt-4 text-5xl md:text-7xl" style={{ color: p.design.accent }}>{p.event.title}</h1>
        <When {...p} />
        <Body {...p} />
      </div>
      <div className="pindo" />
    </main>
  );
}