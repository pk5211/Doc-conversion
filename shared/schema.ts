import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const conversions = pgTable("conversions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalFilename: text("original_filename").notNull(),
  originalFormat: text("original_format").notNull(),
  targetFormat: text("target_format").notNull(),
  originalSize: text("original_size").notNull(),
  convertedSize: text("converted_size"),
  status: text("status").notNull().default("pending"),
  convertedContent: text("converted_content"),
  filePath: text("file_path"),
  convertedFilePath: text("converted_file_path"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertConversionSchema = createInsertSchema(conversions).omit({
  id: true,
  createdAt: true,
});

export type InsertConversion = z.infer<typeof insertConversionSchema>;
export type Conversion = typeof conversions.$inferSelect;

export const supportedFormats = {
  pdf: ["txt", "docx"],
  docx: ["pdf", "txt"],
  xlsx: ["csv", "txt"],
  jpg: ["png", "pdf"],
  png: ["jpg", "pdf"],
  txt: ["pdf", "docx"],
} as const;

export type SupportedFormat = keyof typeof supportedFormats;
