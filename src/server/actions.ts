"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { eventMembers, events } from "@/db/schema";
import { auth, requireUser } from "@/lib/auth";
import { allow, clientIp } from "@/lib/rate-limit";
import { categories, type Category } from "@/lib/templates";

const field = (f: FormData, key: string) => String(f.get(key) ?? "").trim();
const fail = (path: string, message: string): never => redirect(`${path}?error=${encodeURIComponent(message)}`);

export async function signUp(form: FormData) {
  if (!(await allow(`signup:${await clientIp()}`, 5))) fail("/login", "Too many attempts. Try again in 10 minutes.");

  try {
    await auth.api.signUpEmail({ body: { name: field(form, "name"), email: field(form, "email"), password: String(form.get("password")) } });
  } catch {
    fail("/login", "Could not create the account. The email may already be registered.");
  }
  redirect("/dashboard");
}

export async function signIn(form: FormData) {
  const ip = await clientIp();
  const email = field(form, "email").toLowerCase();
  if (!(await allow(`signin:${ip}`, 30)) || !(await allow(`signin:${ip}:${email}`, 5)))
    fail("/login", "Too many attempts. Try again in 10 minutes.");

  try {
    await auth.api.signInEmail({ body: { email: field(form, "email"), password: String(form.get("password")) } });
  } catch {
    fail("/login", "Wrong email or password.");
  }
  redirect("/dashboard");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

const RESERVED = ["www", "api", "admin", "app", "mail", "help", "support", "login", "dashboard"];

export async function createEvent(form: FormData) {
  const user = await requireUser();
  const title = field(form, "title");
  const subdomain = field(form, "subdomain").toLowerCase();
  const type = field(form, "type");

  if (!title || title.length > 100) fail("/dashboard", "Enter a title of up to 100 characters.");
  if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(subdomain) || RESERVED.includes(subdomain))
    fail("/dashboard", "Choose a link of 3 to 30 letters, numbers or hyphens.");
  if (!Object.hasOwn(categories, type)) fail("/dashboard", "Choose an event type.");

  try {
    await db.transaction(async (tx) => {
      const [event] = await tx.insert(events).values({ ownerId: user.id, title, subdomain, type: type as Category, status: "live" }).returning();
      await tx.insert(eventMembers).values({ eventId: event.id, userId: user.id, role: "owner" });
    });
  } catch {
    fail("/dashboard", "That link is already taken.");
  }
  redirect("/dashboard");
}