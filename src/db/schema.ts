import { pgTable as table, uuid, text, timestamp, integer, boolean, jsonb, unique, index, primaryKey } from "drizzle-orm/pg-core";

const id = () => uuid().primaryKey().defaultRandom();
const at = () => timestamp({ withTimezone: true });
const stamps = { createdAt: at().notNull().defaultNow(), updatedAt: at().notNull().defaultNow().$onUpdate(() => new Date()) };

export const users = table("users", { id: id(), name: text().notNull(), phone: text().unique(), email: text().notNull().unique(), emailVerified: boolean().notNull().default(false), image: text(), locale: text().notNull().default("en"), staffRole: text(), ...stamps });

export const templates = table("templates", { id: id(), eventType: text().notNull(), kind: text({ enum: ["site", "card"] }).notNull(), name: text().notNull(), tier: text({ enum: ["free", "premium"] }).notNull().default("free"), version: integer().notNull().default(1), definition: jsonb().notNull(), ...stamps });

export const events = table("events", { id: id(), ownerId: uuid().notNull().references(() => users.id), type: text({ enum: ["wedding", "funeral", "birthday", "meeting"] }).notNull(), title: text().notNull(), subdomain: text().notNull().unique(), status: text({ enum: ["draft", "live", "ended"] }).notNull().default("draft"), startsAt: at(), timezone: text().notNull().default("Africa/Nairobi"), currency: text().notNull().default("KES"), templateId: uuid().references(() => templates.id), cardTemplateId: uuid().references(() => templates.id), theme: jsonb().notNull().default({}), content: jsonb().notNull().default({}), ...stamps });

const eventId = () => uuid().notNull().references(() => events.id, { onDelete: "cascade" });

export const eventMembers = table("event_members", { eventId: eventId(), userId: uuid().notNull().references(() => users.id), role: text({ enum: ["owner", "chair", "treasurer", "secretary"] }).notNull() }, (t) => [primaryKey({ columns: [t.eventId, t.userId] })]);

export const guests = table("guests", { id: id(), eventId: eventId(), name: text().notNull(), phone: text(), token: text().notNull().unique(), rsvp: text({ enum: ["pending", "yes", "no"] }).notNull().default("pending"), partySize: integer().notNull().default(1), ...stamps }, (t) => [index().on(t.eventId)]);

export const channels = table("contribution_channels", { id: id(), eventId: eventId(), type: text({ enum: ["phone", "till", "paybill", "bank"] }).notNull(), accountName: text().notNull(), accountNumber: text().notNull(), reference: text(), ...stamps }, (t) => [index().on(t.eventId)]);

// Amounts are integers in minor units (cents).
export const contributions = table("contributions", { id: id(), eventId: eventId(), guestId: uuid().references(() => guests.id), name: text().notNull(), amount: integer().notNull(), status: text({ enum: ["pledged", "reported", "confirmed"] }).notNull(), transactionCode: text(), anonymous: boolean().notNull().default(false), confirmedBy: uuid().references(() => users.id), ...stamps }, (t) => [index().on(t.eventId), unique().on(t.eventId, t.transactionCode)]);

export const expenses = table("expenses", { id: id(), eventId: eventId(), description: text().notNull(), amount: integer().notNull(), ...stamps }, (t) => [index().on(t.eventId)]);

export const orders = table("orders", { id: id(), userId: uuid().notNull().references(() => users.id), eventId: uuid().references(() => events.id), product: text().notNull(), amount: integer().notNull(), currency: text().notNull(), status: text({ enum: ["pending", "paid", "failed", "refunded"] }).notNull().default("pending"), providerRef: text().unique(), ...stamps });

// Sign-in tables used by Better Auth
const userId = () => uuid().notNull().references(() => users.id, { onDelete: "cascade" });

export const sessions = table("sessions", { id: id(), userId: userId(), token: text().notNull().unique(), expiresAt: at().notNull(), ipAddress: text(), userAgent: text(), ...stamps });

export const accounts = table("accounts", { id: id(), userId: userId(), accountId: text().notNull(), providerId: text().notNull(), accessToken: text(), refreshToken: text(), idToken: text(), accessTokenExpiresAt: at(), refreshTokenExpiresAt: at(), scope: text(), password: text(), ...stamps });

export const verifications = table("verifications", { id: id(), identifier: text().notNull(), value: text().notNull(), expiresAt: at().notNull(), ...stamps });