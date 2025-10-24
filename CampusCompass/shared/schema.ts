import { sql } from "drizzle-orm";
import {
  sqliteTable,
  text,
  integer,
  blob,
  real,
} from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table (expanded)
export const users = sqliteTable("users", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("student"),
  created_at: text("created_at").default(sql`(datetime('now'))`).notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  name: true,
  email: true,
  password: true,
  role: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Syllabi table
export const syllabi = sqliteTable("syllabi", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  title: text("title").notNull(),
  description: text("description"),
  file_url: text("file_url"),
  faculty_id: text("faculty_id").notNull(),
  updated_at: text("updated_at").default(sql`(datetime('now'))`).notNull(),
});

export const insertSyllabusSchema = createInsertSchema(syllabi).pick({
  title: true,
  description: true,
  file_url: true,
  faculty_id: true,
});

export type InsertSyllabus = z.infer<typeof insertSyllabusSchema>;
export type Syllabus = typeof syllabi.$inferSelect;

// Notifications table
export const notifications = sqliteTable("notifications", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  user_id: text("user_id"), // nullable: null => broadcast/group
  type: text("type").notNull(),
  message: text("message").notNull(),
  metadata: text("metadata"), // JSON stored as text in SQLite
  read: integer("read", { mode: "boolean" }).notNull().default(false),
  created_at: text("created_at").default(sql`(datetime('now'))`).notNull(),
});

export const insertNotificationSchema = createInsertSchema(notifications).pick({
  user_id: true,
  type: true,
  message: true,
  metadata: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Holidays table
export const holidays = sqliteTable("holidays", {
  id: text("id").primaryKey().default(sql`(lower(hex(randomblob(16))))`),
  title: text("title").notNull(),
  date: text("date").notNull(), // Date stored as text in SQLite (ISO format)
  description: text("description"),
  created_by: text("created_by").notNull(),
  created_at: text("created_at").default(sql`(datetime('now'))`).notNull(),
});

export const insertHolidaySchema = createInsertSchema(holidays).pick({
  title: true,
  date: true,
  description: true,
  created_by: true,
});

export type InsertHoliday = z.infer<typeof insertHolidaySchema>;
export type Holiday = typeof holidays.$inferSelect;
