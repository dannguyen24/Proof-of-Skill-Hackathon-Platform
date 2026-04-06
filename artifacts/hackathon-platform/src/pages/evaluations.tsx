import { Link } from "wouter";
import { useListEvaluations } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ClipboardList, Plus, Star } from "lucide-react";

function ScoreDot({ value }: { value: number }) {
  const color = value >= 80 ? "bg-emerald-400" : value >= 60 ? "bg-yellow-400" : "bg-red-400";
  return <span className={`inline-block w-2 h-2 rounded-full ${color}`} />;
}

export default function Evaluations() {
  const { data: evaluations, isLoading } = useListEvaluations();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Evaluations</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">PEER REVIEW MANAGEMENT</p>
        </div>
        <Link href="/evaluations/new">
          <Button className="gap-2" data-testid="button-new-evaluation">
            <Plus className="h-4 w-4" />
            New Review
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : (
        <Card className="border-border/50 bg-card/50">
          {evaluations?.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">NO EVALUATIONS YET</p>
              <Link href="/evaluations/new">
                <Button variant="outline" className="mt-4 text-sm">Add First Review</Button>
              </Link>
            </div>
          ) : (
            <div>
              {evaluations?.map((ev, idx) => (
                <div
                  key={ev.id}
                  className={`flex items-center gap-4 p-4 hover:bg-secondary/30 transition-colors ${idx < (evaluations?.length ?? 0) - 1 ? "border-b border-border/20" : ""}`}
                  data-testid={`evaluation-row-${ev.id}`}
                >
                  <Star className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">Review #{ev.id}</span>
                      <span className="text-muted-foreground">·</span>
                      <Link href={`/submissions/${ev.submissionId}`}>
                        <span className="text-primary hover:underline font-mono text-xs">Sub #{ev.submissionId}</span>
                      </Link>
                      <span className="text-muted-foreground">by Reviewer #{ev.reviewerId}</span>
                    </div>
                    {ev.comments && <p className="text-xs text-muted-foreground mt-1 truncate">{ev.comments}</p>}
                  </div>
                  <div className="flex gap-4 text-sm font-mono shrink-0">
                    <div className="flex items-center gap-1 text-center">
                      <ScoreDot value={ev.technicalScore} />
                      <span>{ev.technicalScore.toFixed(0)}</span>
                      <span className="text-muted-foreground text-xs">T</span>
                    </div>
                    <div className="flex items-center gap-1 text-center">
                      <ScoreDot value={ev.intangibleScore} />
                      <span>{ev.intangibleScore.toFixed(0)}</span>
                      <span className="text-muted-foreground text-xs">I</span>
                    </div>
                    <div className="flex items-center gap-1 text-center">
                      <ScoreDot value={ev.complianceScore} />
                      <span>{ev.complianceScore.toFixed(0)}</span>
                      <span className="text-muted-foreground text-xs">C</span>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono shrink-0">{new Date(ev.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
