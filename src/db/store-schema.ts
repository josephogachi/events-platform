import { boolean, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Layout } from "../lib/templates";
import { events, users } from "./schema";

export const themes = pgTable("themes", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  category: text().notNull(),
  price: integer().notNull().default(0), // shillings; 0 means free
  layout: text().$type<Layout>().notNull(), // which code template to use
  hidden: boolean().notNull().default(false),
  bg: text().notNull(),
  accent: text().notNull(),
  intro: text().notNull(),
  eventId: uuid().references(() => events.id, { onDelete: "cascade" }), // set for private custom themes
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const themeRatings = pgTable("theme_ratings", {
  themeId: text().notNull(),
  userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
  stars: integer().notNull(),
}, (t) => [primaryKey({ columns: [t.themeId, t.userId] })]);

export const themeRequests = pgTable("theme_requests", {
  id: uuid().primaryKey().defaultRandom(),
  eventId: uuid().notNull().references(() => events.id, { onDelete: "cascade" }),
  brief: text().notNull(),
  themeId: uuid().references(() => themes.id),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});