import { useRoute, Link } from "wouter";
import { useGetCompetition, useGetCompetitionLeaderboard, getGetCompetitionLeaderboardQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Trophy, Medal } from "lucide-react";

export default function CompetitionLeaderboard() {
  const [, params] = useRoute("/competitions/:id/leaderboard");
  const id = Number(params?.id);

  const { data: competition } = useGetCompetition(id, { query: { enabled: !!id } });
  const { data: leaderboard, isLoading } = useGetCompetitionLeaderboard(id, {
    query: { enabled: !!id, queryKey: getGetCompetitionLeaderboardQueryKey(id) }
  });

  const RankBadge = ({ rank }: { rank: number }) => {
    if (rank === 1) return <span className="text-yellow-400 font-bold font-mono text-lg">1st</span>;
    if (rank === 2) return <span className="text-slate-400 font-bold font-mono text-lg">2nd</span>;
    if (rank === 3) return <span className="text-amber-700 font-bold font-mono text-lg">3rd</span>;
    return <span className="text-muted-foreground font-mono text-base">#{rank}</span>;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href={`/competitions/${id}`}>
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Competition
          </Button>
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Trophy className="h-7 w-7 text-primary" />
            Leaderboard
          </h1>
          {competition && <p className="text-muted-foreground font-mono text-sm mt-1">{competition.title.toUpperCase()}</p>}
        </div>
      </div>

      {/* Score formula reminder */}
      {competition && (
        <div className="p-3 rounded-md bg-secondary/50 border border-border/30 font-mono text-xs text-muted-foreground">
          S = {(competition.weightTechnical * 100).toFixed(0)}%·T + {(competition.weightIntangible * 100).toFixed(0)}%·I + {(competition.weightCompliance * 100).toFixed(0)}%·C
        </div>
      )}

      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2 border-b border-border/30">
          <CardTitle className="font-mono text-sm text-muted-foreground">RANK — TEAM — SCORES — TOTAL</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-4">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : leaderboard?.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Medal className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">NO SCORES YET</p>
            </div>
          ) : (
            <div>
              {leaderboard?.map((entry, idx) => (
                <div
                  key={entry.teamId}
                  className={`flex items-center gap-6 p-4 border-b border-border/20 last:border-0 hover:bg-secondary/30 transition-colors ${idx === 0 ? "bg-yellow-400/5" : ""}`}
                  data-testid={`leaderboard-row-${entry.teamId}`}
                >
                  <div className="w-16 text-center shrink-0">
                    <RankBadge rank={entry.rank} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{entry.teamName}</p>
                    <p className="text-xs text-muted-foreground font-mono">{entry.submissionCount} submission{entry.submissionCount !== 1 ? "s" : ""}</p>
                  </div>
                  <div className="flex gap-6 text-sm font-mono shrink-0">
                    <div className="text-center">
                      <p className="text-foreground font-medium">{entry.technicalScore.toFixed(1)}</p>
                      <p className="text-xs text-muted-foreground">TECH</p>
                    </div>
                    <div className="text-center">
                      <p className="text-foreground font-medium">{entry.intangibleScore.toFixed(1)}</p>
                      <p className="text-xs text-muted-foreground">INT</p>
                    </div>
                    <div className="text-center">
                      <p className="text-foreground font-medium">{entry.complianceScore.toFixed(1)}</p>
                      <p className="text-xs text-muted-foreground">COMP</p>
                    </div>
                    <div className="text-center min-w-[60px]">
                      <p className="text-primary font-bold text-lg">{entry.totalScore.toFixed(1)}</p>
                      <p className="text-xs text-muted-foreground">TOTAL</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
