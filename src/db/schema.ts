import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";

// Community "looks" – editor settings (no media) that people publish so others can apply them.
export const presets = pgTable("presets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  author: text("author").notNull().default("Anonymous"),
  category: text("category").notNull().default("Community"),
  emoji: text("emoji").notNull().default("✨"),
  settings: jsonb("settings").notNull(),
  likes: integer("likes").notNull().default(0),
  uses: integer("uses").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type PresetRow = typeof presets.$inferSelect;
