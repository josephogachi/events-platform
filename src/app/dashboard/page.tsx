import { signIn, signUp } from "@/server/actions";

export const instant = false;

const input = "w-full rounded border p-3";
const button = "w-full rounded bg-emerald-700 p-3 text-white";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto max-w-sm space-y-8 p-6">
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <form action={signIn} className="space-y-3">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <input className={input} name="email" type="email" placeholder="Email" required />
        <input className={input} name="password" type="password" placeholder="Password" required />
        <button className={button}>Sign in</button>
      </form>
      <form action={signUp} className="space-y-3">
        <h2 className="text-2xl font-semibold">Create an account</h2>
        <input className={input} name="name" placeholder="Your name" required />
        <input className={input} name="email" type="email" placeholder="Email" required />
        <input className={input} name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
        <button className={button}>Create account</button>
      </form>
    </main>
  );
}