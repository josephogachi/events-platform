import { boolean, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const cardDesigns = pgTable("card_designs", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  category: text().notNull(),
  layout: text().notNull(), // which coded card to use
  price: integer().notNull().default(0), // shillings
  bg: text().notNull(),
  accent: text().notNull(),
  intro: text().notNull(),
  hidden: boolean().notNull().default(false),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});