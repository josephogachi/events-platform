import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const { db } = await import("./index");
  const { users, events } = await import("./schema");
  const [user] = await db.insert(users).values({ name: "Demo Host", email: "demo@example.com" }).returning();
  await db.insert(events).values({ ownerId: user.id, type: "wedding", title: "Amina & Brian", subdomain: "amina", status: "live" });
  process.exit(0);
}
main();
