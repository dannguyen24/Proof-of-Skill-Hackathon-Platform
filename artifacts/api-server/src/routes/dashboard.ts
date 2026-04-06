import { Router, type IRouter } from "express";
import { eq, sql, count, avg } from "drizzle-orm";
import { db, usersTable, competitionsTable, teamsTable, submissionsTable, evaluationsTable } from "@workspace/db";
import {
  GetDashboardStatsResponse,
  GetCompetitionsSummaryResponse,
  GetRecentActivityResponse,
  GetTopTeamsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [totalCompetitionsRow] = await db.select({ count: count() }).from(competitionsTable);
  const [activeCompetitionsRow] = await db.select({ count: count() }).from(competitionsTable).where(eq(competitionsTable.status, "active"));
  const [totalApplicantsRow] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "applicant"));
  const [totalTeamsRow] = await db.select({ count: count() }).from(teamsTable);
  const [totalSubmissionsRow] = await db.select({ count: count() }).from(submissionsTable);
  const [pendingEvaluationsRow] = await db.select({ count: count() }).from(submissionsTable).where(eq(submissionsTable.status, "pending"));
  const [avgScoreRow] = await db.select({ avg: avg(submissionsTable.totalScore) }).from(submissionsTable);

  const stats = {
    totalCompetitions: Number(totalCompetitionsRow?.count ?? 0),
    activeCompetitions: Number(activeCompetitionsRow?.count ?? 0),
    totalApplicants: Number(totalApplicantsRow?.count ?? 0),
    totalTeams: Number(totalTeamsRow?.count ?? 0),
    totalSubmissions: Number(totalSubmissionsRow?.count ?? 0),
    pendingEvaluations: Number(pendingEvaluationsRow?.count ?? 0),
    avgScore: Math.round(Number(avgScoreRow?.avg ?? 0) * 10) / 10,
  };

  res.json(GetDashboardStatsResponse.parse(stats));
});

router.get("/dashboard/competitions/summary", async (_req, res): Promise<void> => {
  const competitions = await db.select().from(competitionsTable);
  const grouped: Record<string, Record<string, { count: number; totalSubmissions: number; scores: number[] }>> = {};

  for (const comp of competitions) {
    if (!grouped[comp.industry]) grouped[comp.industry] = {};
    if (!grouped[comp.industry][comp.status]) grouped[comp.industry][comp.status] = { count: 0, totalSubmissions: 0, scores: [] };
    grouped[comp.industry][comp.status].count++;

    const subs = await db.select().from(submissionsTable).where(eq(submissionsTable.competitionId, comp.id));
    grouped[comp.industry][comp.status].totalSubmissions += subs.length;
    subs.filter(s => s.totalScore !== null).forEach(s => grouped[comp.industry][comp.status].scores.push(s.totalScore!));
  }

  const summary = [];
  for (const [industry, statuses] of Object.entries(grouped)) {
    for (const [status, data] of Object.entries(statuses)) {
      summary.push({
        industry,
        status,
        count: data.count,
        totalSubmissions: data.totalSubmissions,
        avgScore: data.scores.length > 0 ? Math.round((data.scores.reduce((a, b) => a + b, 0) / data.scores.length) * 10) / 10 : null,
      });
    }
  }

  res.json(GetCompetitionsSummaryResponse.parse(summary));
});

router.get("/dashboard/recent-activity", async (_req, res): Promise<void> => {
  const activity = [];
  let idCounter = 1;

  const recentSubmissions = await db.select().from(submissionsTable).orderBy(sql`${submissionsTable.submittedAt} DESC`).limit(5);
  for (const sub of recentSubmissions) {
    activity.push({
      id: idCounter++,
      type: "submission" as const,
      description: `New submission for team #${sub.teamId} in competition #${sub.competitionId}`,
      entityId: sub.id,
      entityType: "submission",
      occurredAt: sub.submittedAt,
    });
  }

  const recentCompetitions = await db.select().from(competitionsTable).orderBy(sql`${competitionsTable.createdAt} DESC`).limit(3);
  for (const comp of recentCompetitions) {
    activity.push({
      id: idCounter++,
      type: "competition_created" as const,
      description: `Competition "${comp.title}" created (${comp.industry})`,
      entityId: comp.id,
      entityType: "competition",
      occurredAt: comp.createdAt,
    });
  }

  const recentTeams = await db.select().from(teamsTable).orderBy(sql`${teamsTable.createdAt} DESC`).limit(3);
  for (const team of recentTeams) {
    activity.push({
      id: idCounter++,
      type: "team_formed" as const,
      description: `Team "${team.name}" formed`,
      entityId: team.id,
      entityType: "team",
      occurredAt: team.createdAt,
    });
  }

  activity.sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());

  res.json(GetRecentActivityResponse.parse(activity.slice(0, 10)));
});

router.get("/dashboard/top-teams", async (_req, res): Promise<void> => {
  const teams = await db.select().from(teamsTable).orderBy(sql`${teamsTable.totalScore} DESC NULLS LAST`).limit(10);

  const result = await Promise.all(teams.map(async (team, idx) => {
    const [competition] = await db.select().from(competitionsTable).where(eq(competitionsTable.id, team.competitionId));
    return {
      teamId: team.id,
      teamName: team.name,
      competitionTitle: competition?.title ?? "Unknown Competition",
      industry: competition?.industry ?? "software",
      totalScore: team.totalScore ?? 0,
      rank: idx + 1,
    };
  }));

  res.json(GetTopTeamsResponse.parse(result));
});

export default router;
