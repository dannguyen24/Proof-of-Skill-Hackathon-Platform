import { Router, type IRouter } from "express";
import { eq, inArray } from "drizzle-orm";
import { db, teamsTable, teamMembersTable, usersTable } from "@workspace/db";
import {
  ListTeamsQueryParams,
  ListTeamsResponse,
  CreateTeamBody,
  GetTeamParams,
  GetTeamResponse,
  UpdateTeamParams,
  UpdateTeamBody,
  UpdateTeamResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getTeamWithMembers(teamId: number) {
  const [team] = await db.select().from(teamsTable).where(eq(teamsTable.id, teamId));
  if (!team) return null;

  const memberLinks = await db.select().from(teamMembersTable).where(eq(teamMembersTable.teamId, teamId));
  const memberIds = memberLinks.map(m => m.userId);
  const members = memberIds.length > 0
    ? await db.select().from(usersTable).where(inArray(usersTable.id, memberIds))
    : [];

  return { ...team, members };
}

router.get("/teams", async (req, res): Promise<void> => {
  const query = ListTeamsQueryParams.safeParse(req.query);
  let teams;
  if (query.success && query.data.competitionId) {
    teams = await db.select().from(teamsTable).where(eq(teamsTable.competitionId, query.data.competitionId));
  } else {
    teams = await db.select().from(teamsTable).orderBy(teamsTable.createdAt);
  }

  const teamsWithMembers = await Promise.all(teams.map(async (team) => {
    const memberLinks = await db.select().from(teamMembersTable).where(eq(teamMembersTable.teamId, team.id));
    const memberIds = memberLinks.map(m => m.userId);
    const members = memberIds.length > 0
      ? await db.select().from(usersTable).where(inArray(usersTable.id, memberIds))
      : [];
    return { ...team, members };
  }));

  res.json(ListTeamsResponse.parse(teamsWithMembers));
});

router.post("/teams", async (req, res): Promise<void> => {
  const parsed = CreateTeamBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [team] = await db.insert(teamsTable).values({
    name: parsed.data.name,
    competitionId: parsed.data.competitionId,
  }).returning();

  if (parsed.data.memberIds && parsed.data.memberIds.length > 0) {
    await db.insert(teamMembersTable).values(
      parsed.data.memberIds.map(userId => ({ teamId: team.id, userId }))
    );
  }

  const teamWithMembers = await getTeamWithMembers(team.id);
  res.status(201).json(GetTeamResponse.parse(teamWithMembers));
});

router.get("/teams/:teamId", async (req, res): Promise<void> => {
  const params = GetTeamParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const team = await getTeamWithMembers(params.data.teamId);
  if (!team) {
    res.status(404).json({ error: "Team not found" });
    return;
  }
  res.json(GetTeamResponse.parse(team));
});

router.patch("/teams/:teamId", async (req, res): Promise<void> => {
  const params = UpdateTeamParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateTeamBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;

  const [team] = await db.update(teamsTable).set(updates).where(eq(teamsTable.id, params.data.teamId)).returning();
  if (!team) {
    res.status(404).json({ error: "Team not found" });
    return;
  }

  if (parsed.data.memberIds !== undefined) {
    await db.delete(teamMembersTable).where(eq(teamMembersTable.teamId, params.data.teamId));
    if (parsed.data.memberIds.length > 0) {
      await db.insert(teamMembersTable).values(
        parsed.data.memberIds.map(userId => ({ teamId: params.data.teamId, userId }))
      );
    }
  }

  const teamWithMembers = await getTeamWithMembers(params.data.teamId);
  res.json(UpdateTeamResponse.parse(teamWithMembers));
});

export default router;
