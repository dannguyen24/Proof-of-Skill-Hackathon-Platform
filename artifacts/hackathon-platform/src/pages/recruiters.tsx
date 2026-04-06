import { useListUsers, useListCompetitions } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Trophy } from "lucide-react";

export default function Recruiters() {
  const { data: recruiters, isLoading } = useListUsers({ role: "recruiter" });
  const { data: competitions } = useListCompetitions();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Recruiters</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">COMPANY REPRESENTATIVES</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recruiters?.length === 0 && (
            <div className="col-span-2 text-center py-16 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">NO RECRUITERS FOUND</p>
            </div>
          )}
          {recruiters?.map((user) => {
            const myCompetitions = competitions?.filter(c => c.recruiterId === user.id) ?? [];
            return (
              <Card key={user.id} className="border-border/50 bg-card/50" data-testid={`recruiter-card-${user.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-sm bg-blue-400/10 border border-blue-400/20 flex items-center justify-center font-mono text-sm text-blue-400 font-bold shrink-0">
                      {user.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">{user.name}</p>
                      {user.company && <p className="text-xs text-muted-foreground">{user.company}</p>}
                      <p className="text-xs text-muted-foreground font-mono">{user.email}</p>
                      {user.bio && <p className="text-sm text-muted-foreground mt-2">{user.bio}</p>}
                      {myCompetitions.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs text-muted-foreground font-mono mb-1 flex items-center gap-1">
                            <Trophy className="h-3 w-3" /> {myCompetitions.length} COMPETITION{myCompetitions.length !== 1 ? "S" : ""}
                          </p>
                          <div className="space-y-1">
                            {myCompetitions.map((c) => (
                              <Badge key={c.id} variant="outline" className="text-xs mr-1 capitalize">{c.industry}: {c.title}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
