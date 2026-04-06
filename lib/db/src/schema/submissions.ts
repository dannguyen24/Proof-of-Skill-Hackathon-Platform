import { pgTable, text, serial, timestamp, integer, real, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { teamsTable } from "./teams";
import { competitionsTable } from "./competitions";

export const submissionStatusEnum = pgEnum("submission_status", ["pending", "running", "passed", "failed", "error"]);

export const submissionsTable = pgTable("submissions", {
  id: serial("id").primaryKey(),
  teamId: integer("team_id").notNull().references(() => teamsTable.id),
  competitionId: integer("competition_id").notNull().references(() => competitionsTable.id),
  repoUrl: text("repo_url").notNull(),
  notes: text("notes"),
  status: submissionStatusEnum("status").notNull().default("pending"),
  technicalScore: real("technical_score"),
  intangibleScore: real("intangible_score"),
  complianceScore: real("compliance_score"),
  totalScore: real("total_score"),
  evaluationLog: text("evaluation_log"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  evaluatedAt: timestamp("evaluated_at", { withTimezone: true }),
});

export const insertSubmissionSchema = createInsertSchema(submissionsTable).omit({ id: true, submittedAt: true });
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type Submission = typeof submissionsTable.$inferSelect;
