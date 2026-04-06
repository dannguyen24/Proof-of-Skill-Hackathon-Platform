import { useState } from "react";
import { Link } from "wouter";
import { useListCompetitions, useListTeams, useCreateTeam, getListTeamsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Trophy, HeartPulse, Zap, Building, Server, LineChart, Calendar, Users, UserPlus, CheckCircle } from "lucide-react";

const IndustryConfig = {
  medical: { icon: HeartPulse, color: "text-rose-400", bg: "bg-rose-400/10" },
  electrical: { icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10" },
  civil: { icon: Building, color: "text-orange-400", bg: "bg-orange-400/10" },
  software: { icon: Server, color: "text-blue-400", bg: "bg-blue-400/10" },
  finance: { icon: LineChart, color: "text-emerald-400", bg: "bg-emerald-400/10" },
};

export default function OpenCompetitions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [industryFilter, setIndustryFilter] = useState("all");
  const [joinDialog, setJoinDialog] = useState<{ open: boolean; compId?: number; compTitle?: string }>({ open: false });
  const [teamName, setTeamName] = useState("");
  const createTeam = useCreateTeam();

  const params: Record<string, any> = { status: "active" };
  if (industryFilter !== "all") params.industry = industryFilter;

  const { data: competitions, isLoading } = useListCompetitions(params);
  const { data: allTeams } = useListTeams();
  const myTeams = allTeams?.filter(t => t.members.some(m => m.id === user?.id)) ?? [];

  const handleJoin = () => {
    if (!teamName.trim() || !joinDialog.compId) return;
    createTeam.mutate({ data: { name: teamName, competitionId: joinDialog.compId } }, {
      onSuccess: (team) => {
        queryClient.invalidateQueries({ queryKey: getListTeamsQueryKey() });
        toast({ title: "Team formed!", description: `Team #${team.id} created. Share your ID with teammates.` });
        setJoinDialog({ open: false });
        setTeamName("");
      },
      onError: () => toast({ title: "Error", description: "Failed to create team", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Open Competitions</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">ACTIVE CHALLENGES — DISCOVER & JOIN</p>
      </div>

      <div className="flex gap-3">
        <Select value={industryFilter} onValueChange={setIndustryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Industries" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Industries</SelectItem>
            <SelectItem value="medical">Medical</SelectItem>
            <SelectItem value="electrical">Electrical</SelectItem>
            <SelectItem value="civil">Civil</SelectItem>
            <SelectItem value="software">Software</SelectItem>
            <SelectItem value="finance">Finance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-44 w-full" />)}</div>
      ) : competitions?.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Trophy className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-mono">NO OPEN COMPETITIONS</p>
        </div>
      ) : (
        <div className="space-y-4">
          {competitions?.map((comp) => {
            const ind = IndustryConfig[comp.industry as keyof typeof IndustryConfig] || IndustryConfig.software;
            const Icon = ind.icon;
            const joined = myTeams.some(t => t.competitionId === comp.id);
            return (
              <Card key={comp.id} className="border-border/50 bg-card/50">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-md ${ind.bg} border border-border/30 shrink-0`}>
                      <Icon className={`h-5 w-5 ${ind.color}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <Link href={`/competitions/${comp.id}`}>
                          <h3 className="font-semibold text-lg hover:text-primary transition-colors">{comp.title}</h3>
                        </Link>
                        {joined ? (
                          <Badge variant="outline" className="border-emerald-400/30 text-emerald-400 text-xs shrink-0">
                            <CheckCircle className="h-3 w-3 mr-1" /> JOINED
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            className="gap-2 shrink-0"
                            onClick={() => setJoinDialog({ open: true, compId: comp.id, compTitle: comp.title })}
                          >
                            <UserPlus className="h-4 w-4" /> Join Challenge
                          </Button>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{comp.description}</p>
                      <div className="p-3 mt-3 rounded-md bg-secondary/40 border border-border/30 text-sm">
                        <p className="text-muted-foreground text-xs font-mono mb-1">PROBLEM STATEMENT</p>
                        <p className="text-xs line-clamp-2">{comp.problemStatement}</p>
                      </div>
                      <div className="flex items-center gap-5 mt-3 text-xs text-muted-foreground font-mono">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Ends {new Date(comp.endDate).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> Max {comp.maxTeamSize}/team</span>
                        {comp.prizeDescription && <span className="text-primary font-medium">{comp.prizeDescription}</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={joinDialog.open} onOpenChange={(open) => setJoinDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Join Challenge</DialogTitle>
            <DialogDescription>
              Create a team for <strong>{joinDialog.compTitle}</strong>. Share your Team ID with teammates to collaborate.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <label className="text-sm font-medium">Team Name</label>
            <Input
              placeholder="e.g. Quantum Coders"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="mt-1.5"
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setJoinDialog({ open: false })}>Cancel</Button>
            <Button onClick={handleJoin} disabled={createTeam.isPending || !teamName.trim()}>
              {createTeam.isPending ? "Creating..." : "Form Team & Join"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
