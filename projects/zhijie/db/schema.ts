import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const days=sqliteTable('study_days',{
  key:text('record_key').primaryKey(),
  owner:text('owner').notNull(),
  content:text('content').notNull(),
  version:integer('revision').notNull()
})
export const cases=sqliteTable('study_cases',{
  key:text('case_id').primaryKey(),
  owner:text('owner').notNull(),
  content:text('content').notNull()
})
