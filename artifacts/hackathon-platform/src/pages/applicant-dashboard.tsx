import { useState } from "react";
import { Link } from "wouter";
import { useListCompetitions, useListTeams, useListSubmissions, useCreateTeam, useGetDashboardStats, getListTeamsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Trophy, Code, Users, Plus, HeartPulse, Zap, Building, Server, LineChart, ArrowRight, Rocket, UserPlus, CheckCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const IndustryIcons = {
  medical: { icon: HeartPulse, color: "text-rose-400", bg: "bg-rose-400/10" },
  electrical: { icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10" },
  civil: { icon: Building, color: "text-orange-400", bg: "bg-orange-400/10" },
  software: { icon: Server, color: "text-blue-400", bg: "bg-blue-400/10" },
  finance: { icon: LineChart, color: "text-emerald-400", bg: "bg-emerald-400/10" },
};

export default function ApplicantDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [joinDialog, setJoinDialog] = useState<{ open: boolean; compId?: number; compTitle?: string }>({ open: false });
  const [teamName, setTeamName] = useState("");
  const [selectedComp, setSelectedComp] = useState<string>("");

  const { data: stats } = useGetDashboardStats();
  const { data: openComps, isLoading: compsLoading } = useListCompetitions({ status: "active" });
  const { data: allTeams } = useListTeams();
  const { data: mySubmissions } = useListSubmissions();
  const createTeam = useCreateTeam();

  const myTeams = allTeams?.filter(t => t.members.some(m => m.id === user?.id)) ?? [];

  const handleCreateTeam = async () => {
    const compId = Number(selectedComp || joinDialog.compId);
    if (!teamName.trim() || !compId) return;
    createTeam.mutate({ data: { name: teamName, competitionId: compId } }, {
      onSuccess: (team) => {
        queryClient.invalidateQueries({ queryKey: getListTeamsQueryKey() });
        toast({ title: "Team created!", description: `${team.name} is ready. Share your Team ID: #${team.id}` });
        setJoinDialog({ open: false });
        setTeamName("");
      },
      onError: () => toast({ title: "Error", description: "Failed to create team", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Applicant Dashboard</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">
          WELCOME, {user?.name?.toUpperCase()} · OPERATIVE STATUS: ACTIVE
        </p>
        {user?.skills && user.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {user.skills.map((s) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Open Competitions", value: openComps?.length, icon: Trophy },
          { label: "My Teams", value: myTeams.length, icon: Users },
          { label: "My Submissions", value: mySubmissions?.length, icon: Code },
        ].map((item) => (
          <Card key={item.label} className="border-border/50 bg-card/50">
            <CardHeader className="pb-2">
              <CardDescription className="font-mono text-xs tracking-widest">{item.label.toUpperCase()}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono">{item.value ?? 0}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Open Competitions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">Open Competitions</h2>
            <Link href="/open-competitions">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-muted-foreground">
                All competitions <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
          {compsLoading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}</div>
          ) : openComps?.length === 0 ? (
            <Card className="border-border/50 bg-card/50">
              <CardContent className="p-8 text-center text-muted-foreground">
                <Trophy className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="font-mono text-sm">NO OPEN COMPETITIONS</p>
              </CardContent>
            </Card>
          ) : (
            openComps?.slice(0, 4).map((comp) => {
              const ind = IndustryIcons[comp.industry as keyof typeof IndustryIcons] || IndustryIcons.software;
              const Icon = ind.icon;
              const alreadyJoined = myTeams.some(t => t.competitionId === comp.id);
              return (
                <Card key={comp.id} className="border-border/50 bg-card/50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-md ${ind.bg} border border-border/30 shrink-0`}>
                        <Icon className={`h-4 w-4 ${ind.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link href={`/competitions/${comp.id}`}>
                            <p className="font-medium hover:text-primary transition-colors">{comp.title}</p>
                          </Link>
                          {alreadyJoined && (
                            <Badge variant="outline" className="border-emerald-400/30 text-emerald-400 text-xs shrink-0">
                              <CheckCircle className="h-3 w-3 mr-1" /> JOINED
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{comp.description}</p>
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-xs text-muted-foreground font-mono">
                            Ends {new Date(comp.endDate).toLocaleDateString()} · Max {comp.maxTeamSize}/team
                          </p>
                          {!alreadyJoined && (
                            <Button
                              size="sm"
                              className="h-7 text-xs gap-1"
                              onClick={() => setJoinDialog({ open: true, compId: comp.id, compTitle: comp.title })}
                            >
                              <UserPlus className="h-3 w-3" /> Join
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* My Teams */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">My Teams</h2>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 text-xs text-muted-foreground"
              onClick={() => setJoinDialog({ open: true })}
            >
              <Plus className="h-3 w-3" /> New
            </Button>
          </div>

          {myTeams.length === 0 ? (
            <Card className="border-border/50 bg-card/50">
              <CardContent className="p-6 text-center text-muted-foreground">
                <Users className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="font-mono text-xs">NO TEAMS YET</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3 text-xs gap-1"
                  onClick={() => setJoinDialog({ open: true })}
                >
                  <Plus className="h-3 w-3" /> Form a Team
                </Button>
              </CardContent>
            </Card>
          ) : (
            myTeams.map((team) => (
              <Link key={team.id} href={`/teams/${team.id}`}>
                <Card className="border-border/50 bg-card/50 hover:border-primary/30 transition-all cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{team.name}</p>
                      {team.totalScore !== null && team.totalScore !== undefined && (
                        <span className="font-mono font-bold text-primary">{team.totalScore.toFixed(1)}</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground font-mono mt-1">{team.members.length} members</p>
                    <div className="flex items-center justify-between mt-3">
                      <Link href={`/submissions/new`}>
                        <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                          <Rocket className="h-3 w-3" /> Submit
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Create Team Dialog */}
      <Dialog open={joinDialog.open} onOpenChange={(open) => setJoinDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Form a Team</DialogTitle>
            <DialogDescription>Create a new team for a competition and share your Team ID with teammates.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {!joinDialog.compId && (
              <div>
                <label className="text-sm font-medium">Competition</label>
                <Select value={selectedComp} onValueChange={setSelectedComp}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select competition" />
                  </SelectTrigger>
                  <SelectContent>
                    {openComps?.map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {joinDialog.compTitle && (
              <p className="text-sm text-muted-foreground">Competition: <span className="text-foreground font-medium">{joinDialog.compTitle}</span></p>
            )}
            <div>
              <label className="text-sm font-medium">Team Name</label>
              <Input
                placeholder="e.g. Team Nexus"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="mt-1.5"
                data-testid="input-team-name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setJoinDialog({ open: false })}>Cancel</Button>
            <Button onClick={handleCreateTeam} disabled={createTeam.isPending || !teamName.trim()}>
              {createTeam.isPending ? "Creating..." : "Create Team"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
