import { signIn, signUp } from "@/server/actions";

export const instant = false;

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="flex flex-col justify-between bg-(--ink) text-white">
        <div className="pindo" />
        <div className="p-8 md:p-16">
          <h1 className="display text-4xl md:text-6xl">Gather your people.</h1>
          <p className="mt-4 max-w-md text-lg text-white/80">Invitations and event pages for weddings and farewells, ready to share on WhatsApp.</p>
        </div>
        <div className="pindo" />
      </section>

      <section className="mx-auto w-full max-w-sm self-center p-8">
        {error && <p role="alert" className="mb-6 rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
        <form action={signIn} className="space-y-3">
          <h2 className="display text-3xl">Sign in</h2>
          <input className="field" name="email" type="email" placeholder="Email" required />
          <input className="field" name="password" type="password" placeholder="Password" required />
          <button className="btn">Sign in</button>
        </form>
        <details className="mt-8">
          <summary className="cursor-pointer font-semibold text-(--berry)">New here? Create an account</summary>
          <form action={signUp} className="mt-4 space-y-3">
            <input className="field" name="name" placeholder="Your name" required />
            <input className="field" name="email" type="email" placeholder="Email" required />
            <input className="field" name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
            <button className="btn">Create account</button>
          </form>
        </details>
      </section>
    </main>
  );
}