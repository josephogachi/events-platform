import { Body, When, type TemplateProps } from "./sections";

// Full-screen photo with the title over it
export function Showcase(p: TemplateProps) {
  return (
    <main className="min-h-screen text-center" style={{ background: p.design.bg }}>
      <header className="flex min-h-[85vh] flex-col items-center justify-end bg-cover bg-center px-6 pb-16 text-white"
        style={{ backgroundColor: p.design.accent, backgroundImage: p.cover && `linear-gradient(transparent 30%, #000c), url("${p.cover}")` }}>
        <p className="text-lg">{p.design.intro}</p>
        <h1 className="display mt-4 text-5xl md:text-8xl">{p.event.title}</h1>
      </header>
      <div className="mx-auto max-w-2xl px-6 pb-16">
        <When {...p} />
        <Body {...p} />
      </div>
    </main>
  );
}