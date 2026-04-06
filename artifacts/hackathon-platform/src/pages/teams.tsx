import { useState } from "react";
import { Link } from "wouter";
import { useListTeams, useListCompetitions } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Plus } from "lucide-react";

export default function Teams() {
  const [competitionFilter, setCompetitionFilter] = useState<string>("all");
  const { data: competitions } = useListCompetitions();
  const params = competitionFilter !== "all" ? { competitionId: Number(competitionFilter) } : undefined;
  const { data: teams, isLoading } = useListTeams(params);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">SQUAD REGISTRY</p>
        </div>
      </div>

      <div className="flex gap-3">
        <Select value={competitionFilter} onValueChange={setCompetitionFilter}>
          <SelectTrigger className="w-64" data-testid="select-competition-filter">
            <SelectValue placeholder="All Competitions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Competitions</SelectItem>
            {competitions?.map((c) => (
              <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teams?.length === 0 && (
            <div className="col-span-2 text-center py-16 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">NO TEAMS FOUND</p>
            </div>
          )}
          {teams?.map((team) => {
            const comp = competitions?.find(c => c.id === team.competitionId);
            return (
              <Link key={team.id} href={`/teams/${team.id}`}>
                <Card className="border-border/50 bg-card/50 hover:border-primary/30 transition-all cursor-pointer group" data-testid={`card-team-${team.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{team.name}</h3>
                        {comp && <p className="text-xs text-muted-foreground mt-1">{comp.title}</p>}
                      </div>
                      {team.totalScore !== null && team.totalScore !== undefined && (
                        <div className="text-right">
                          <div className="font-mono font-bold text-xl text-primary">{team.totalScore.toFixed(1)}</div>
                          <p className="text-xs text-muted-foreground font-mono">SCORE</p>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {team.members.map((m) => (
                        <Badge key={m.id} variant="outline" className="text-xs">{m.name}</Badge>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground font-mono">
                      <span>{team.members.length} MEMBER{team.members.length !== 1 ? "S" : ""}</span>
                      {team.rank && <span>RANK #{team.rank}</span>}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
