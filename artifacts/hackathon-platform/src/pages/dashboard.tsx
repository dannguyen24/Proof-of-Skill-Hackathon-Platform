import { useGetDashboardStats, useGetCompetitionsSummary, useGetRecentActivity, useGetTopTeams, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, Trophy, Users, Code, ActivitySquare, HeartPulse, Zap, Building, Server, LineChart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

const IndustryIcons = {
  medical: HeartPulse,
  electrical: Zap,
  civil: Building,
  software: Server,
  finance: LineChart,
};

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: summary, isLoading: summaryLoading } = useGetCompetitionsSummary();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: topTeams, isLoading: topTeamsLoading } = useGetTopTeams();

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">SYSTEM OVERVIEW & METRICS</p>
        </div>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Competitions" value={stats?.activeCompetitions} icon={Trophy} loading={statsLoading} />
        <StatCard title="Total Teams" value={stats?.totalTeams} icon={Users} loading={statsLoading} />
        <StatCard title="Submissions" value={stats?.totalSubmissions} icon={Code} loading={statsLoading} />
        <StatCard title="Pending Evals" value={stats?.pendingEvaluations} icon={ActivitySquare} loading={statsLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Industry Summary */}
        <Card className="lg:col-span-2 border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-3 border-b border-border/50 mb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Industry telemetry
            </CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : (
              <div className="space-y-4">
                {summary?.map((item) => {
                  const Icon = IndustryIcons[item.industry as keyof typeof IndustryIcons] || Trophy;
                  return (
                    <div key={`${item.industry}-${item.status}`} className="flex items-center justify-between p-3 rounded-sm bg-secondary/50 border border-border/50">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-sm bg-background border border-border">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium capitalize">{item.industry}</p>
                          <p className="text-xs text-muted-foreground font-mono">{item.status.toUpperCase()} STATUS</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-right">
                        <div>
                          <p className="text-xl font-bold">{item.count}</p>
                          <p className="text-xs text-muted-foreground font-mono">COMPS</p>
                        </div>
                        <div>
                          <p className="text-xl font-bold">{item.totalSubmissions}</p>
                          <p className="text-xs text-muted-foreground font-mono">SUBS</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Teams */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-3 border-b border-border/50 mb-3">
            <CardTitle className="text-lg">Elite Squads</CardTitle>
            <CardDescription>Highest scoring teams globally</CardDescription>
          </CardHeader>
          <CardContent>
            {topTeamsLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : (
              <div className="space-y-3">
                {topTeams?.map((team) => (
                  <Link key={team.teamId} href={`/teams/${team.teamId}`}>
                    <div className="flex items-center justify-between p-2 rounded-sm hover:bg-secondary/80 transition-colors border border-transparent hover:border-border cursor-pointer group">
                      <div>
                        <p className="font-medium group-hover:text-primary transition-colors">{team.teamName}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[150px]">{team.competitionTitle}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-primary">{team.totalScore.toFixed(1)}</p>
                        <p className="text-[10px] text-muted-foreground font-mono tracking-widest">SCORE</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Feed */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-3 border-b border-border/50 mb-3">
          <CardTitle className="text-lg">Live Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : (
            <div className="space-y-1">
              {activity?.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-2 text-sm font-mono border-b border-border/30 last:border-0">
                  <span className="text-muted-foreground w-32 whitespace-nowrap">
                    {new Date(item.occurredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-secondary text-[10px] uppercase w-24 text-center">
                    {item.type.replace('_', ' ')}
                  </span>
                  <span className="text-foreground/80">{item.description}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, loading }: { title: string, value?: number, icon: any, loading: boolean }) {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Icon className="h-16 w-16" />
      </div>
      <CardHeader className="pb-2 relative z-10">
        <CardDescription className="font-mono text-xs tracking-widest uppercase">{title}</CardDescription>
      </CardHeader>
      <CardContent className="relative z-10">
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="text-3xl font-bold font-mono tracking-tight">{value?.toLocaleString() || 0}</div>
        )}
      </CardContent>
    </Card>
  );
}