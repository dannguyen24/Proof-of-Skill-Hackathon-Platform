import { pgTable, text, serial, timestamp, pgEnum, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const industryEnum = pgEnum("industry", ["medical", "electrical", "civil", "software", "finance"]);
export const competitionStatusEnum = pgEnum("competition_status", ["draft", "active", "closed", "archived"]);

export const competitionsTable = pgTable("competitions", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  industry: industryEnum("industry").notNull(),
  status: competitionStatusEnum("status").notNull().default("draft"),
  problemStatement: text("problem_statement").notNull(),
  templateRepo: text("template_repo"),
  weightTechnical: real("weight_technical").notNull().default(0.5),
  weightIntangible: real("weight_intangible").notNull().default(0.3),
  weightCompliance: real("weight_compliance").notNull().default(0.2),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }).notNull(),
  recruiterId: integer("recruiter_id").notNull().references(() => usersTable.id),
  maxTeamSize: integer("max_team_size").notNull().default(4),
  prizeDescription: text("prize_description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCompetitionSchema = createInsertSchema(competitionsTable).omit({ id: true, createdAt: true });
export type InsertCompetition = z.infer<typeof insertCompetitionSchema>;
export type Competition = typeof competitionsTable.$inferSelect;
