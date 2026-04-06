import { useRoute, Link } from "wouter";
import { useGetCompetition, useGetCompetitionLeaderboard, useListTeams, useListSubmissions, useUpdateCompetition, getGetCompetitionQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { HeartPulse, Zap, Building, Server, LineChart, Trophy, Users, Code, ArrowLeft, Medal } from "lucide-react";

const IndustryConfig = {
  medical: { icon: HeartPulse, color: "text-rose-400", bg: "bg-rose-400/10" },
  electrical: { icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10" },
  civil: { icon: Building, color: "text-orange-400", bg: "bg-orange-400/10" },
  software: { icon: Server, color: "text-blue-400", bg: "bg-blue-400/10" },
  finance: { icon: LineChart, color: "text-emerald-400", bg: "bg-emerald-400/10" },
};

const StatusConfig = {
  draft: "border-muted-foreground/30 text-muted-foreground",
  active: "border-emerald-400/30 text-emerald-400",
  closed: "border-red-400/30 text-red-400",
  archived: "border-muted-foreground/20 text-muted-foreground/60",
};

const submissionStatusColor: Record<string, string> = {
  pending: "text-muted-foreground",
  running: "text-yellow-400",
  passed: "text-emerald-400",
  failed: "text-red-400",
  error: "text-rose-400",
};

export default function CompetitionDetail() {
  const [, params] = useRoute("/competitions/:id");
  const id = Number(params?.id);
  const queryClient = useQueryClient();

  const { data: competition, isLoading } = useGetCompetition(id, { query: { enabled: !!id, queryKey: getGetCompetitionQueryKey(id) } });
  const { data: leaderboard } = useGetCompetitionLeaderboard(id, { query: { enabled: !!id } });
  const { data: teams } = useListTeams({ competitionId: id });
  const { data: submissions } = useListSubmissions({ competitionId: id });
  const updateCompetition = useUpdateCompetition();

  if (isLoading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}</div>;
  if (!competition) return <div className="text-center py-16 text-muted-foreground font-mono">COMPETITION NOT FOUND</div>;

  const industry = IndustryConfig[competition.industry as keyof typeof IndustryConfig] || IndustryConfig.software;
  const Icon = industry.icon;

  const handleStatusChange = (status: string) => {
    updateCompetition.mutate({ competitionId: id, data: { status: status as any } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCompetitionQueryKey(id) }),
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/competitions">
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      {/* Header */}
      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className={`p-4 rounded-md ${industry.bg} border border-border/30`}>
              <Icon className={`h-7 w-7 ${industry.color}`} />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold">{competition.title}</h1>
                  <p className="text-muted-foreground mt-1">{competition.description}</p>
                </div>
                <div className="flex gap-2 items-center shrink-0">
                  <Badge variant="outline" className={`font-mono text-xs ${StatusConfig[competition.status as keyof typeof StatusConfig]}`}>
                    {competition.status.toUpperCase()}
                  </Badge>
                  <Select value={competition.status} onValueChange={handleStatusChange}>
                    <SelectTrigger className="w-32 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Scoring weights */}
              <div className="mt-4 p-3 rounded-md bg-secondary/50 border border-border/30 font-mono text-xs">
                <p className="text-muted-foreground mb-2">SCORING FORMULA: S = w_t·T + w_i·I + w_c·C</p>
                <div className="flex gap-6">
                  <div><span className="text-primary">{(competition.weightTechnical * 100).toFixed(0)}%</span> <span className="text-muted-foreground">Technical</span></div>
                  <div><span className="text-primary">{(competition.weightIntangible * 100).toFixed(0)}%</span> <span className="text-muted-foreground">Intangible</span></div>
                  <div><span className="text-primary">{(competition.weightCompliance * 100).toFixed(0)}%</span> <span className="text-muted-foreground">Compliance</span></div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
                <span>Start: <span className="text-foreground">{new Date(competition.startDate).toLocaleDateString()}</span></span>
                <span>End: <span className="text-foreground">{new Date(competition.endDate).toLocaleDateString()}</span></span>
                <span>Max team: <span className="text-foreground">{competition.maxTeamSize}</span></span>
                {competition.prizeDescription && <span className="text-primary font-medium">{competition.prizeDescription}</span>}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Problem Statement */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-mono text-muted-foreground">PROBLEM STATEMENT</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{competition.problemStatement}</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leaderboard */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader className="pb-2 border-b border-border/30 mb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leaderboard?.length === 0 ? (
              <p className="text-center text-muted-foreground font-mono text-sm py-6">NO SUBMISSIONS YET</p>
            ) : (
              <div className="space-y-2">
                {leaderboard?.slice(0, 8).map((entry) => (
                  <div key={entry.teamId} className="flex items-center gap-3 p-2 rounded-sm hover:bg-secondary/50 transition-colors" data-testid={`leaderboard-entry-${entry.teamId}`}>
                    <div className={`w-8 text-center font-bold font-mono text-sm ${entry.rank === 1 ? "text-yellow-400" : entry.rank === 2 ? "text-slate-400" : entry.rank === 3 ? "text-amber-700" : "text-muted-foreground"}`}>
                      {entry.rank === 1 ? "1st" : entry.rank === 2 ? "2nd" : entry.rank === 3 ? "3rd" : `#${entry.rank}`}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{entry.teamName}</p>
                      <p className="text-xs text-muted-foreground font-mono">T:{entry.technicalScore?.toFixed(0)} I:{entry.intangibleScore?.toFixed(0)} C:{entry.complianceScore?.toFixed(0)}</p>
                    </div>
                    <div className="font-mono font-bold text-primary">{entry.totalScore.toFixed(1)}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-3 pt-3 border-t border-border/30">
              <Link href={`/competitions/${id}/leaderboard`}>
                <Button variant="outline" size="sm" className="w-full gap-1 text-xs">
                  <Medal className="h-3 w-3" />
                  Full Leaderboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Recent Submissions */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader className="pb-2 border-b border-border/30 mb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Code className="h-4 w-4 text-primary" />
              Submissions ({submissions?.length ?? 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {submissions?.length === 0 ? (
              <p className="text-center text-muted-foreground font-mono text-sm py-6">NO SUBMISSIONS YET</p>
            ) : (
              <div className="space-y-2">
                {submissions?.slice(0, 6).map((sub) => (
                  <Link key={sub.id} href={`/submissions/${sub.id}`}>
                    <div className="flex items-center justify-between p-2 rounded-sm hover:bg-secondary/50 transition-colors cursor-pointer" data-testid={`submission-item-${sub.id}`}>
                      <div>
                        <p className="text-sm font-medium">Team #{sub.teamId}</p>
                        <p className="text-xs text-muted-foreground font-mono">{new Date(sub.submittedAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-xs font-mono font-bold ${submissionStatusColor[sub.status]}`}>{sub.status.toUpperCase()}</p>
                        {sub.totalScore !== null && <p className="font-mono text-sm text-primary">{sub.totalScore.toFixed(1)}</p>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            <div className="mt-3 pt-3 border-t border-border/30">
              <Link href={`/submissions/new`}>
                <Button variant="outline" size="sm" className="w-full text-xs">New Submission</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
