import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, submissionsTable, competitionsTable } from "@workspace/db";
import {
  ListSubmissionsQueryParams,
  ListSubmissionsResponse,
  CreateSubmissionBody,
  GetSubmissionParams,
  GetSubmissionResponse,
  EvaluateSubmissionParams,
  EvaluateSubmissionResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/submissions", async (req, res): Promise<void> => {
  const query = ListSubmissionsQueryParams.safeParse(req.query);
  const conditions = [];
  if (query.success) {
    if (query.data.competitionId) conditions.push(eq(submissionsTable.competitionId, query.data.competitionId));
    if (query.data.teamId) conditions.push(eq(submissionsTable.teamId, query.data.teamId));
    if (query.data.status) conditions.push(eq(submissionsTable.status, query.data.status as any));
  }
  const submissions = conditions.length > 0
    ? await db.select().from(submissionsTable).where(and(...conditions)).orderBy(submissionsTable.submittedAt)
    : await db.select().from(submissionsTable).orderBy(submissionsTable.submittedAt);
  res.json(ListSubmissionsResponse.parse(submissions));
});

router.post("/submissions", async (req, res): Promise<void> => {
  const parsed = CreateSubmissionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [submission] = await db.insert(submissionsTable).values({
    teamId: parsed.data.teamId,
    competitionId: parsed.data.competitionId,
    repoUrl: parsed.data.repoUrl,
    notes: parsed.data.notes ?? null,
    status: "pending",
  }).returning();
  res.status(201).json(GetSubmissionResponse.parse(submission));
});

router.get("/submissions/:submissionId", async (req, res): Promise<void> => {
  const params = GetSubmissionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [submission] = await db.select().from(submissionsTable).where(eq(submissionsTable.id, params.data.submissionId));
  if (!submission) {
    res.status(404).json({ error: "Submission not found" });
    return;
  }
  res.json(GetSubmissionResponse.parse(submission));
});

router.post("/submissions/:submissionId/evaluate", async (req, res): Promise<void> => {
  const params = EvaluateSubmissionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [submission] = await db.select().from(submissionsTable).where(eq(submissionsTable.id, params.data.submissionId));
  if (!submission) {
    res.status(404).json({ error: "Submission not found" });
    return;
  }

  const [competition] = await db.select().from(competitionsTable).where(eq(competitionsTable.id, submission.competitionId));
  if (!competition) {
    res.status(404).json({ error: "Competition not found" });
    return;
  }

  // Simulate evaluation with industry-specific scoring
  const technicalScore = Math.round((60 + Math.random() * 40) * 10) / 10;
  const intangibleScore = Math.round((55 + Math.random() * 45) * 10) / 10;
  const complianceScore = Math.round((50 + Math.random() * 50) * 10) / 10;

  const totalScore = Math.round(
    (competition.weightTechnical * technicalScore +
     competition.weightIntangible * intangibleScore +
     competition.weightCompliance * complianceScore) * 10
  ) / 10;

  const status = totalScore >= 60 ? "passed" : "failed";

  const industryLog: Record<string, string> = {
    medical: "Running HIPAA compliance checks... Data privacy validation passed. Edge case diagnostics: 3/4 passed.",
    electrical: "Circuit simulation complete. Power efficiency: 87%. Safety checks: all passed. Load balancing: optimal.",
    civil: "Structural analysis complete. Load bearing: within tolerance. Cost estimate: $1.2M (under budget). Safety margin: 2.1x",
    software: "Test suite: 142/150 passed. Code coverage: 84%. Performance benchmarks: within SLA. Security scan: no critical issues.",
    finance: "Risk assessment complete. Regulatory compliance: passed. Portfolio stress test: 3/4 scenarios handled. Sharpe ratio: 1.8",
  };

  const log = `[${new Date().toISOString()}] Evaluation started for submission #${submission.id}\n` +
    `Industry: ${competition.industry.toUpperCase()}\n` +
    `${industryLog[competition.industry] ?? "Evaluation complete."}\n` +
    `Technical Score: ${technicalScore}/100 (weight: ${competition.weightTechnical})\n` +
    `Intangible Score: ${intangibleScore}/100 (weight: ${competition.weightIntangible})\n` +
    `Compliance Score: ${complianceScore}/100 (weight: ${competition.weightCompliance})\n` +
    `Total Score: ${totalScore}/100\n` +
    `Status: ${status.toUpperCase()}`;

  await db.update(submissionsTable).set({
    status: status as any,
    technicalScore,
    intangibleScore,
    complianceScore,
    totalScore,
    evaluationLog: log,
    evaluatedAt: new Date(),
  }).where(eq(submissionsTable.id, params.data.submissionId));

  const result = {
    submissionId: params.data.submissionId,
    technicalScore,
    intangibleScore,
    complianceScore,
    totalScore,
    log,
    status,
  };

  res.json(EvaluateSubmissionResponse.parse(result));
});

export default router;
