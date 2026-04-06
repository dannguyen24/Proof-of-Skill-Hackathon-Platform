import { Link } from "wouter";
import { useListCompetitions, useListSubmissions, useGetDashboardStats, useGetTopTeams } from "@workspace/api-client-react";
import { useAuth } from "@/context/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Code, Users, Plus, HeartPulse, Zap, Building, Server, LineChart, ArrowRight } from "lucide-react";

const IndustryIcons = {
  medical: { icon: HeartPulse, color: "text-rose-400", bg: "bg-rose-400/10" },
  electrical: { icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10" },
  civil: { icon: Building, color: "text-orange-400", bg: "bg-orange-400/10" },
  software: { icon: Server, color: "text-blue-400", bg: "bg-blue-400/10" },
  finance: { icon: LineChart, color: "text-emerald-400", bg: "bg-emerald-400/10" },
};

const StatusBadge = ({ status }: { status: string }) => {
  const cls = status === "active" ? "border-emerald-400/30 text-emerald-400" : status === "draft" ? "border-muted-foreground/30 text-muted-foreground" : "border-red-400/30 text-red-400";
  return <Badge variant="outline" className={`font-mono text-xs ${cls}`}>{status.toUpperCase()}</Badge>;
};

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: allCompetitions, isLoading: compsLoading } = useListCompetitions();
  const competitions = allCompetitions?.filter(c => c.recruiterId === user?.id);
  const { data: topTeams } = useGetTopTeams();

  const myCompIds = competitions?.map(c => c.id) ?? [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Recruiter Dashboard</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">
            WELCOME BACK, {user?.name?.toUpperCase()} · {user?.company?.toUpperCase() ?? "NEXUS PLATFORM"}
          </p>
        </div>
        <Link href="/competitions/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Challenge
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "My Competitions", value: competitions?.length, icon: Trophy, loading: compsLoading },
          { label: "Active Challenges", value: competitions?.filter(c => c.status === "active").length, icon: Trophy, loading: compsLoading },
          { label: "Total Submissions", value: stats?.totalSubmissions, icon: Code, loading: statsLoading },
          { label: "Total Teams", value: stats?.totalTeams, icon: Users, loading: statsLoading },
        ].map((item) => (
          <Card key={item.label} className="border-border/50 bg-card/50">
            <CardHeader className="pb-2">
              <CardDescription className="font-mono text-xs tracking-widest uppercase">{item.label}</CardDescription>
            </CardHeader>
            <CardContent>
              {item.loading ? <Skeleton className="h-8 w-16" /> : (
                <div className="text-3xl font-bold font-mono">{item.value ?? 0}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Competitions */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">My Challenges</h2>
            <Link href="/competitions">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground">
                View all <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          {compsLoading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
          ) : competitions?.length === 0 ? (
            <Card className="border-border/50 bg-card/50">
              <CardContent className="p-8 text-center text-muted-foreground">
                <Trophy className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="font-mono text-sm">NO CHALLENGES CREATED YET</p>
                <Link href="/competitions/new">
                  <Button className="mt-4 gap-2" size="sm"><Plus className="h-4 w-4" />Create your first challenge</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            competitions?.map((comp) => {
              const ind = IndustryIcons[comp.industry as keyof typeof IndustryIcons] || IndustryIcons.software;
              const Icon = ind.icon;
              return (
                <Card key={comp.id} className="border-border/50 bg-card/50 hover:border-primary/30 transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-md ${ind.bg} border border-border/30 shrink-0`}>
                        <Icon className={`h-4 w-4 ${ind.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <Link href={`/competitions/${comp.id}`}>
                            <p className="font-medium hover:text-primary transition-colors truncate">{comp.title}</p>
                          </Link>
                          <StatusBadge status={comp.status} />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{comp.description}</p>
                        <div className="flex gap-3 mt-2">
                          <Link href={`/competitions/${comp.id}/leaderboard`}>
                            <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                              <Trophy className="h-3 w-3" /> Leaderboard
                            </Button>
                          </Link>
                          <Link href={`/submissions?competitionId=${comp.id}`}>
                            <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                              <Code className="h-3 w-3" /> Submissions
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Top Teams */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader className="pb-2 border-b border-border/30 mb-3">
            <CardTitle className="text-base">Top Performing Teams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {topTeams?.slice(0, 6).map((team, idx) => (
                <Link key={team.teamId} href={`/teams/${team.teamId}`}>
                  <div className="flex items-center justify-between p-2 rounded-sm hover:bg-secondary/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground w-5">#{idx + 1}</span>
                      <div>
                        <p className="text-sm font-medium">{team.teamName}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[120px]">{team.competitionTitle}</p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-primary text-sm">{team.totalScore.toFixed(1)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
