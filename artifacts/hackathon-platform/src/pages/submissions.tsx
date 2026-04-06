import { useState } from "react";
import { Link } from "wouter";
import { useListSubmissions, useListCompetitions } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Code, Plus, ExternalLink } from "lucide-react";

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: "PENDING", className: "border-muted-foreground/30 text-muted-foreground" },
  running: { label: "RUNNING", className: "border-yellow-400/30 text-yellow-400" },
  passed: { label: "PASSED", className: "border-emerald-400/30 text-emerald-400" },
  failed: { label: "FAILED", className: "border-red-400/30 text-red-400" },
  error: { label: "ERROR", className: "border-rose-400/30 text-rose-400" },
};

export default function Submissions() {
  const [competitionFilter, setCompetitionFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data: competitions } = useListCompetitions();

  const params: Record<string, any> = {};
  if (competitionFilter !== "all") params.competitionId = Number(competitionFilter);
  if (statusFilter !== "all") params.status = statusFilter;

  const { data: submissions, isLoading } = useListSubmissions(Object.keys(params).length > 0 ? params : undefined);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Submissions</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">SUBMISSION LOG</p>
        </div>
        <Link href="/submissions/new">
          <Button className="gap-2" data-testid="button-new-submission">
            <Plus className="h-4 w-4" />
            New Submission
          </Button>
        </Link>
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
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40" data-testid="select-status-filter">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="passed">Passed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="error">Error</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : (
        <Card className="border-border/50 bg-card/50">
          {submissions?.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Code className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">NO SUBMISSIONS FOUND</p>
            </div>
          ) : (
            <div>
              {submissions?.map((sub, idx) => {
                const status = statusConfig[sub.status] || statusConfig.pending;
                return (
                  <Link key={sub.id} href={`/submissions/${sub.id}`}>
                    <div className={`flex items-center gap-4 p-4 hover:bg-secondary/30 transition-colors cursor-pointer ${idx < (submissions?.length ?? 0) - 1 ? "border-b border-border/20" : ""}`} data-testid={`submission-row-${sub.id}`}>
                      <div className="font-mono text-muted-foreground text-sm w-8">#{sub.id}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">Team #{sub.teamId}</p>
                          <p className="text-muted-foreground text-xs">· Competition #{sub.competitionId}</p>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono truncate mt-0.5">{sub.repoUrl}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-4">
                        <Badge variant="outline" className={`font-mono text-xs ${status.className}`}>{status.label}</Badge>
                        <div className="text-right min-w-[60px]">
                          {sub.totalScore !== null && sub.totalScore !== undefined ? (
                            <span className="font-mono font-bold text-primary">{sub.totalScore.toFixed(1)}</span>
                          ) : (
                            <span className="text-muted-foreground font-mono text-xs">—</span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground font-mono w-24 text-right">{new Date(sub.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
