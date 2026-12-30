import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { events } from "./schema";

export const covers = pgTable("covers", {
  eventId: uuid().primaryKey().references(() => events.id, { onDelete: "cascade" }),
  data: text().notNull(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});GIT