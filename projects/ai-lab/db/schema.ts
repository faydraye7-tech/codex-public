import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const portfolio = sqliteTable("portfolio", {
  id: integer("id").primaryKey(),
  content: text("content").notNull(),
  revision: integer("revision").notNull().default(1),
});
