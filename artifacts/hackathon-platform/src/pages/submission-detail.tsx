import { useRoute, Link } from "wouter";
import { useGetSubmission, useEvaluateSubmission, useListEvaluations, getGetSubmissionQueryKey, getListEvaluationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Play, ExternalLink, Terminal, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const statusConfig: Record<string, { className: string }> = {
  pending: { className: "border-muted-foreground/30 text-muted-foreground" },
  running: { className: "border-yellow-400/30 text-yellow-400" },
  passed: { className: "border-emerald-400/30 text-emerald-400" },
  failed: { className: "border-red-400/30 text-red-400" },
  error: { className: "border-rose-400/30 text-rose-400" },
};

function ScoreBar({ value, max = 100, label, color = "bg-primary" }: { value: number; max?: number; label: string; color?: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div>
      <div className="flex justify-between text-xs font-mono mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground font-bold">{value.toFixed(1)}/100</span>
      </div>
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function SubmissionDetail() {
  const [, params] = useRoute("/submissions/:id");
  const id = Number(params?.id);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const evaluate = useEvaluateSubmission();

  const { data: submission, isLoading } = useGetSubmission(id, { query: { enabled: !!id, queryKey: getGetSubmissionQueryKey(id) } });
  const { data: evaluations } = useListEvaluations({ submissionId: id });

  if (isLoading) return <div className="space-y-4">{[...Array(2)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}</div>;
  if (!submission) return <div className="text-center py-16 text-muted-foreground font-mono">SUBMISSION NOT FOUND</div>;

  const status = statusConfig[submission.status] || statusConfig.pending;

  const handleEvaluate = () => {
    evaluate.mutate({ submissionId: id }, {
      onSuccess: (result) => {
        queryClient.invalidateQueries({ queryKey: getGetSubmissionQueryKey(id) });
        toast({ title: `Evaluation complete`, description: `Score: ${result.totalScore.toFixed(1)} — ${result.status.toUpperCase()}` });
      },
      onError: () => toast({ title: "Evaluation failed", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/submissions">
          <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Submission #{submission.id}</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">Team #{submission.teamId} · Competition #{submission.competitionId}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className={`font-mono ${status.className}`}>{submission.status.toUpperCase()}</Badge>
          {(submission.status === "pending" || submission.status === "failed") && (
            <Button size="sm" onClick={handleEvaluate} disabled={evaluate.isPending} className="gap-2" data-testid="button-evaluate">
              <Play className="h-3 w-3" />
              {evaluate.isPending ? "Running..." : "Run Evaluation"}
            </Button>
          )}
        </div>
      </div>

      {/* Scores */}
      {submission.totalScore !== null && submission.totalScore !== undefined && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-mono text-muted-foreground flex items-center justify-between">
              SCORE BREAKDOWN
              <span className="text-3xl font-bold text-primary font-sans">{submission.totalScore.toFixed(1)}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ScoreBar value={submission.technicalScore ?? 0} label="Technical (T)" color="bg-blue-500" />
            <ScoreBar value={submission.intangibleScore ?? 0} label="Intangible (I)" color="bg-purple-500" />
            <ScoreBar value={submission.complianceScore ?? 0} label="Compliance (C)" color="bg-emerald-500" />
          </CardContent>
        </Card>
      )}

      {/* Info */}
      <Card className="border-border/50 bg-card/50">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
            <a href={submission.repoUrl} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline font-mono">{submission.repoUrl}</a>
          </div>
          {submission.notes && <p className="text-sm text-muted-foreground">{submission.notes}</p>}
          <div className="flex gap-6 text-xs text-muted-foreground font-mono">
            <span>Submitted: {new Date(submission.submittedAt).toLocaleString()}</span>
            {submission.evaluatedAt && <span>Evaluated: {new Date(submission.evaluatedAt).toLocaleString()}</span>}
          </div>
        </CardContent>
      </Card>

      {/* Evaluation Log */}
      {submission.evaluationLog && (
        <Card className="border-border/50 bg-card/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary" />
              Evaluation Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs font-mono text-muted-foreground leading-relaxed whitespace-pre-wrap bg-secondary/50 rounded-md p-4 border border-border/30" data-testid="evaluation-log">
              {submission.evaluationLog}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Peer Evaluations */}
      <Card className="border-border/50 bg-card/50">
        <CardHeader className="pb-2 border-b border-border/30 mb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Star className="h-4 w-4 text-primary" />
            Peer Reviews ({evaluations?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {evaluations?.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              <p className="font-mono text-sm">NO PEER REVIEWS YET</p>
              <Link href="/evaluations/new">
                <Button variant="outline" size="sm" className="mt-3 text-xs">Add Review</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {evaluations?.map((ev) => (
                <div key={ev.id} className="p-3 rounded-md bg-secondary/50 border border-border/30" data-testid={`evaluation-${ev.id}`}>
                  <div className="flex justify-between mb-2">
                    <p className="text-xs font-mono text-muted-foreground">Reviewer #{ev.reviewerId}</p>
                    <p className="text-xs font-mono text-primary font-bold">
                      T:{ev.technicalScore.toFixed(0)} I:{ev.intangibleScore.toFixed(0)} C:{ev.complianceScore.toFixed(0)}
                    </p>
                  </div>
                  {ev.comments && <p className="text-sm text-muted-foreground">{ev.comments}</p>}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
