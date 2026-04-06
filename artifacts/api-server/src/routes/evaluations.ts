import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, evaluationsTable } from "@workspace/db";
import {
  ListEvaluationsQueryParams,
  ListEvaluationsResponse,
  CreateEvaluationBody,
  GetEvaluationParams,
  GetEvaluationResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/evaluations", async (req, res): Promise<void> => {
  const query = ListEvaluationsQueryParams.safeParse(req.query);
  const conditions = [];
  if (query.success) {
    if (query.data.submissionId) conditions.push(eq(evaluationsTable.submissionId, query.data.submissionId));
    if (query.data.reviewerId) conditions.push(eq(evaluationsTable.reviewerId, query.data.reviewerId));
  }
  const evaluations = conditions.length > 0
    ? await db.select().from(evaluationsTable).where(and(...conditions)).orderBy(evaluationsTable.createdAt)
    : await db.select().from(evaluationsTable).orderBy(evaluationsTable.createdAt);
  res.json(ListEvaluationsResponse.parse(evaluations));
});

router.post("/evaluations", async (req, res): Promise<void> => {
  const parsed = CreateEvaluationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [evaluation] = await db.insert(evaluationsTable).values({
    submissionId: parsed.data.submissionId,
    reviewerId: parsed.data.reviewerId,
    technicalScore: parsed.data.technicalScore,
    intangibleScore: parsed.data.intangibleScore,
    complianceScore: parsed.data.complianceScore,
    comments: parsed.data.comments ?? null,
  }).returning();
  res.status(201).json(GetEvaluationResponse.parse(evaluation));
});

router.get("/evaluations/:evaluationId", async (req, res): Promise<void> => {
  const params = GetEvaluationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [evaluation] = await db.select().from(evaluationsTable).where(eq(evaluationsTable.id, params.data.evaluationId));
  if (!evaluation) {
    res.status(404).json({ error: "Evaluation not found" });
    return;
  }
  res.json(GetEvaluationResponse.parse(evaluation));
});

export default router;
