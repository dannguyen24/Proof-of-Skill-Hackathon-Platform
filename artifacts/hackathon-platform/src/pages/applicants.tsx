import { useListUsers } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UserSquare } from "lucide-react";

export default function Applicants() {
  const { data: applicants, isLoading } = useListUsers({ role: "applicant" });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Applicants</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">TALENT REGISTRY</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {applicants?.length === 0 && (
            <div className="col-span-2 text-center py-16 text-muted-foreground">
              <UserSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">NO APPLICANTS FOUND</p>
            </div>
          )}
          {applicants?.map((user) => (
            <Card key={user.id} className="border-border/50 bg-card/50" data-testid={`applicant-card-${user.id}`}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-sm bg-primary/10 border border-primary/20 flex items-center justify-center font-mono text-sm text-primary font-bold shrink-0">
                    {user.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{user.email}</p>
                    {user.bio && <p className="text-sm text-muted-foreground mt-2">{user.bio}</p>}
                    <div className="mt-3 flex flex-wrap gap-1">
                      {user.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
