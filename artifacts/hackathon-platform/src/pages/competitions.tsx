import { useState } from "react";
import { Link } from "wouter";
import { useListCompetitions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Plus, HeartPulse, Zap, Building, Server, LineChart, Calendar, Users } from "lucide-react";

const IndustryConfig = {
  medical: { icon: HeartPulse, color: "text-rose-400", bg: "bg-rose-400/10", badge: "border-rose-400/30 text-rose-400" },
  electrical: { icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10", badge: "border-yellow-400/30 text-yellow-400" },
  civil: { icon: Building, color: "text-orange-400", bg: "bg-orange-400/10", badge: "border-orange-400/30 text-orange-400" },
  software: { icon: Server, color: "text-blue-400", bg: "bg-blue-400/10", badge: "border-blue-400/30 text-blue-400" },
  finance: { icon: LineChart, color: "text-emerald-400", bg: "bg-emerald-400/10", badge: "border-emerald-400/30 text-emerald-400" },
};

const StatusConfig = {
  draft: "border-muted-foreground/30 text-muted-foreground",
  active: "border-emerald-400/30 text-emerald-400",
  closed: "border-red-400/30 text-red-400",
  archived: "border-muted-foreground/20 text-muted-foreground/60",
};

export default function Competitions() {
  const [industryFilter, setIndustryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const params: Record<string, string> = {};
  if (industryFilter !== "all") params.industry = industryFilter;
  if (statusFilter !== "all") params.status = statusFilter;

  const { data: competitions, isLoading } = useListCompetitions(
    Object.keys(params).length > 0 ? params : undefined
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Competitions</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">CHALLENGE REGISTRY</p>
        </div>
        <Link href="/competitions/new">
          <Button data-testid="button-create-competition" className="gap-2">
            <Plus className="h-4 w-4" />
            New Competition
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <Select value={industryFilter} onValueChange={setIndustryFilter}>
          <SelectTrigger className="w-48" data-testid="select-industry-filter">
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
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40" data-testid="select-status-filter">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      ) : (
        <div className="grid gap-4">
          {competitions?.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Trophy className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">NO COMPETITIONS FOUND</p>
            </div>
          )}
          {competitions?.map((comp) => {
            const industry = IndustryConfig[comp.industry as keyof typeof IndustryConfig] || IndustryConfig.software;
            const Icon = industry.icon;
            return (
              <Link key={comp.id} href={`/competitions/${comp.id}`}>
                <Card className="border-border/50 bg-card/50 hover:border-primary/30 transition-all cursor-pointer group" data-testid={`card-competition-${comp.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-md ${industry.bg} border border-border/30 shrink-0`}>
                        <Icon className={`h-5 w-5 ${industry.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors truncate">{comp.title}</h3>
                          <div className="flex gap-2 shrink-0">
                            <Badge variant="outline" className={`font-mono text-xs ${industry.badge}`}>
                              {comp.industry.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className={`font-mono text-xs ${StatusConfig[comp.status as keyof typeof StatusConfig]}`}>
                              {comp.status.toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{comp.description}</p>
                        <div className="flex items-center gap-6 mt-3 text-xs text-muted-foreground font-mono">
                          <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(comp.startDate).toLocaleDateString()} – {new Date(comp.endDate).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><Users className="h-3 w-3" /> MAX {comp.maxTeamSize}/TEAM</span>
                          <span>T:{(comp.weightTechnical * 100).toFixed(0)}% I:{(comp.weightIntangible * 100).toFixed(0)}% C:{(comp.weightCompliance * 100).toFixed(0)}%</span>
                        </div>
                        {comp.prizeDescription && (
                          <p className="text-xs text-primary mt-2 font-medium">{comp.prizeDescription}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
