import { useRoute, Link } from "wouter";
import { useGetTeam, useListSubmissions, getGetTeamQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Users, Code, TrendingUp } from "lucide-react";

const submissionStatusColor: Record<string, string> = {
  pending: "border-muted-foreground/30 text-muted-foreground",
  running: "border-yellow-400/30 text-yellow-400",
  passed: "border-emerald-400/30 text-emerald-400",
  failed: "border-red-400/30 text-red-400",
  error: "border-rose-400/30 text-rose-400",
};

export default function TeamDetail() {
  const [, params] = useRoute("/teams/:id");
  const id = Number(params?.id);

  const { data: team, isLoading } = useGetTeam(id, { query: { enabled: !!id, queryKey: getGetTeamQueryKey(id) } });
  const { data: submissions } = useListSubmissions({ teamId: id });

  if (isLoading) return <div className="space-y-4">{[...Array(2)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}</div>;
  if (!team) return <div className="text-center py-16 text-muted-foreground font-mono">TEAM NOT FOUND</div>;

  const bestScore = submissions?.filter(s => s.totalScore !== null).sort((a, b) => (b.totalScore ?? 0) - (a.totalScore ?? 0))[0];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/teams">
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{team.name}</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">Competition #{team.competitionId}</p>
        </div>
        <div className="text-right">
          {team.totalScore !== null && team.totalScore !== undefined && (
            <div>
              <div className="text-4xl font-bold font-mono text-primary">{team.totalScore.toFixed(1)}</div>
              <p className="text-xs text-muted-foreground font-mono">BEST SCORE</p>
            </div>
          )}
          {team.rank && <p className="text-sm text-muted-foreground font-mono mt-1">RANK #{team.rank}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Members */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader className="pb-2 border-b border-border/30 mb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              Team Members ({team.members.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {team.members.map((member) => (
                <div key={member.id} className="flex items-center gap-3 p-2 rounded-md bg-secondary/50 border border-border/30" data-testid={`member-${member.id}`}>
                  <div className="h-9 w-9 rounded-sm bg-primary/10 border border-primary/20 flex items-center justify-center font-mono text-xs text-primary font-bold">
                    {member.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{member.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                  </div>
                  <Badge variant="outline" className="text-xs font-mono shrink-0">{member.role.toUpperCase()}</Badge>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-1">
              {[...new Set(team.members.flatMap(m => m.skills))].slice(0, 10).map((skill) => (
                <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Submission History */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader className="pb-2 border-b border-border/30 mb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Code className="h-4 w-4 text-primary" />
              Submissions ({submissions?.length ?? 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {submissions?.length === 0 ? (
              <p className="text-center text-muted-foreground font-mono text-sm py-6">NO SUBMISSIONS</p>
            ) : (
              <div className="space-y-2">
                {submissions?.map((sub) => (
                  <Link key={sub.id} href={`/submissions/${sub.id}`}>
                    <div className="flex items-center justify-between p-2 rounded-sm hover:bg-secondary/50 transition-colors cursor-pointer border border-transparent hover:border-border" data-testid={`submission-${sub.id}`}>
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={`text-xs font-mono ${submissionStatusColor[sub.status]}`}>{sub.status.toUpperCase()}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono mt-1">{new Date(sub.submittedAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        {sub.totalScore !== null && sub.totalScore !== undefined ? (
                          <div>
                            <p className="font-mono font-bold text-primary">{sub.totalScore.toFixed(1)}</p>
                            <p className="text-xs text-muted-foreground font-mono">T:{sub.technicalScore?.toFixed(0)} I:{sub.intangibleScore?.toFixed(0)} C:{sub.complianceScore?.toFixed(0)}</p>
                          </div>
                        ) : (
                          <p className="text-muted-foreground text-xs font-mono">PENDING</p>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {bestScore && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Best Performance</p>
                <p className="text-sm text-muted-foreground">T:{bestScore.technicalScore?.toFixed(1)} · I:{bestScore.intangibleScore?.toFixed(1)} · C:{bestScore.complianceScore?.toFixed(1)} = <span className="text-primary font-bold">{bestScore.totalScore?.toFixed(1)}</span></p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
