import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, competitionsTable, teamsTable, submissionsTable, teamMembersTable, usersTable } from "@workspace/db";
import {
  ListCompetitionsQueryParams,
  ListCompetitionsResponse,
  CreateCompetitionBody,
  GetCompetitionParams,
  GetCompetitionResponse,
  UpdateCompetitionParams,
  UpdateCompetitionBody,
  UpdateCompetitionResponse,
  DeleteCompetitionParams,
  GetCompetitionLeaderboardParams,
  GetCompetitionLeaderboardResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/competitions", async (req, res): Promise<void> => {
  const query = ListCompetitionsQueryParams.safeParse(req.query);
  const conditions = [];
  if (query.success) {
    if (query.data.industry) conditions.push(eq(competitionsTable.industry, query.data.industry as any));
    if (query.data.status) conditions.push(eq(competitionsTable.status, query.data.status as any));
  }
  const recruiterId = req.query.recruiterId ? Number(req.query.recruiterId) : undefined;
  if (recruiterId && !isNaN(recruiterId)) {
    conditions.push(eq(competitionsTable.recruiterId, recruiterId));
  }
  const competitions = conditions.length > 0
    ? await db.select().from(competitionsTable).where(and(...conditions)).orderBy(competitionsTable.createdAt)
    : await db.select().from(competitionsTable).orderBy(competitionsTable.createdAt);
  res.json(ListCompetitionsResponse.parse(competitions));
});

router.post("/competitions", async (req, res): Promise<void> => {
  const parsed = CreateCompetitionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [competition] = await db.insert(competitionsTable).values({
    title: parsed.data.title,
    description: parsed.data.description,
    industry: parsed.data.industry as any,
    status: "draft",
    problemStatement: parsed.data.problemStatement,
    templateRepo: parsed.data.templateRepo ?? null,
    weightTechnical: parsed.data.weightTechnical,
    weightIntangible: parsed.data.weightIntangible,
    weightCompliance: parsed.data.weightCompliance,
    startDate: new Date(parsed.data.startDate),
    endDate: new Date(parsed.data.endDate),
    recruiterId: parsed.data.recruiterId,
    maxTeamSize: parsed.data.maxTeamSize,
    prizeDescription: parsed.data.prizeDescription ?? null,
  }).returning();
  res.status(201).json(GetCompetitionResponse.parse(competition));
});

router.get("/competitions/:competitionId", async (req, res): Promise<void> => {
  const params = GetCompetitionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [competition] = await db.select().from(competitionsTable).where(eq(competitionsTable.id, params.data.competitionId));
  if (!competition) {
    res.status(404).json({ error: "Competition not found" });
    return;
  }
  res.json(GetCompetitionResponse.parse(competition));
});

router.patch("/competitions/:competitionId", async (req, res): Promise<void> => {
  const params = UpdateCompetitionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCompetitionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updates: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) updates.title = parsed.data.title;
  if (parsed.data.description !== undefined) updates.description = parsed.data.description;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.problemStatement !== undefined) updates.problemStatement = parsed.data.problemStatement;
  if (parsed.data.weightTechnical !== undefined) updates.weightTechnical = parsed.data.weightTechnical;
  if (parsed.data.weightIntangible !== undefined) updates.weightIntangible = parsed.data.weightIntangible;
  if (parsed.data.weightCompliance !== undefined) updates.weightCompliance = parsed.data.weightCompliance;
  if (parsed.data.startDate !== undefined) updates.startDate = new Date(parsed.data.startDate);
  if (parsed.data.endDate !== undefined) updates.endDate = new Date(parsed.data.endDate);
  if (parsed.data.maxTeamSize !== undefined) updates.maxTeamSize = parsed.data.maxTeamSize;
  if (parsed.data.prizeDescription !== undefined) updates.prizeDescription = parsed.data.prizeDescription;

  const [competition] = await db.update(competitionsTable).set(updates).where(eq(competitionsTable.id, params.data.competitionId)).returning();
  if (!competition) {
    res.status(404).json({ error: "Competition not found" });
    return;
  }
  res.json(UpdateCompetitionResponse.parse(competition));
});

router.delete("/competitions/:competitionId", async (req, res): Promise<void> => {
  const params = DeleteCompetitionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [competition] = await db.delete(competitionsTable).where(eq(competitionsTable.id, params.data.competitionId)).returning();
  if (!competition) {
    res.status(404).json({ error: "Competition not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/competitions/:competitionId/leaderboard", async (req, res): Promise<void> => {
  const params = GetCompetitionLeaderboardParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const teams = await db.select().from(teamsTable).where(eq(teamsTable.competitionId, params.data.competitionId));
  const entries = [];

  for (const team of teams) {
    const teamSubmissions = await db.select().from(submissionsTable)
      .where(and(eq(submissionsTable.teamId, team.id), eq(submissionsTable.competitionId, params.data.competitionId)));

    const bestSubmission = teamSubmissions
      .filter(s => s.totalScore !== null)
      .sort((a, b) => (b.totalScore ?? 0) - (a.totalScore ?? 0))[0];

    const lastSubmission = teamSubmissions.sort((a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    )[0];

    entries.push({
      rank: team.rank ?? 0,
      teamId: team.id,
      teamName: team.name,
      totalScore: bestSubmission?.totalScore ?? 0,
      technicalScore: bestSubmission?.technicalScore ?? 0,
      intangibleScore: bestSubmission?.intangibleScore ?? 0,
      complianceScore: bestSubmission?.complianceScore ?? 0,
      submissionCount: teamSubmissions.length,
      lastSubmittedAt: lastSubmission?.submittedAt ?? null,
    });
  }

  entries.sort((a, b) => b.totalScore - a.totalScore);
  entries.forEach((entry, idx) => { entry.rank = idx + 1; });

  res.json(GetCompetitionLeaderboardResponse.parse(entries));
});

export default router;
