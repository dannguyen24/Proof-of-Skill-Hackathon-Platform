import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateCompetition, useListUsers, getListCompetitionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { HeartPulse, Zap, Building, Server, LineChart } from "lucide-react";

const IndustryDescriptions = {
  medical: { icon: HeartPulse, color: "text-rose-400", description: "Injects HIPAA compliance validation and diagnostic edge-case testing" },
  electrical: { icon: Zap, color: "text-yellow-400", description: "Provides circuit simulation API for power efficiency and safety checks" },
  civil: { icon: Building, color: "text-orange-400", description: "Applies ASCE 7 load standards and structural integrity analysis" },
  software: { icon: Server, color: "text-blue-400", description: "Runs automated test suites, code coverage, and security scanning" },
  finance: { icon: LineChart, color: "text-emerald-400", description: "Applies risk assessment, regulatory compliance, and stress testing" },
};

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  industry: z.enum(["medical", "electrical", "civil", "software", "finance"]),
  problemStatement: z.string().min(1, "Problem statement is required"),
  templateRepo: z.string().optional(),
  weightTechnical: z.number().min(0).max(1),
  weightIntangible: z.number().min(0).max(1),
  weightCompliance: z.number().min(0).max(1),
  startDate: z.string().min(1, "Start date required"),
  endDate: z.string().min(1, "End date required"),
  recruiterId: z.number().min(1, "Recruiter is required"),
  maxTeamSize: z.number().min(1).max(10),
  prizeDescription: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function CompetitionNew() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createCompetition = useCreateCompetition();
  const { data: users } = useListUsers({ role: "recruiter" });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      industry: "software",
      problemStatement: "",
      templateRepo: "",
      weightTechnical: 0.5,
      weightIntangible: 0.3,
      weightCompliance: 0.2,
      startDate: "",
      endDate: "",
      recruiterId: 0,
      maxTeamSize: 4,
      prizeDescription: "",
    },
  });

  const watchedIndustry = form.watch("industry");
  const wt = form.watch("weightTechnical");
  const wi = form.watch("weightIntangible");
  const wc = form.watch("weightCompliance");
  const total = Math.round((wt + wi + wc) * 100);
  const industryInfo = IndustryDescriptions[watchedIndustry];
  const IndustryIcon = industryInfo?.icon ?? Server;

  const onSubmit = (values: FormValues) => {
    createCompetition.mutate({
      data: {
        ...values,
        startDate: new Date(values.startDate).toISOString(),
        endDate: new Date(values.endDate).toISOString(),
        templateRepo: values.templateRepo || undefined,
        prizeDescription: values.prizeDescription || undefined,
      }
    }, {
      onSuccess: (comp) => {
        queryClient.invalidateQueries({ queryKey: getListCompetitionsQueryKey() });
        toast({ title: "Competition created", description: comp.title });
        setLocation(`/competitions/${comp.id}`);
      },
      onError: () => toast({ title: "Error", description: "Failed to create competition", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Competition</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">CHALLENGE CONFIGURATION</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle className="text-base font-mono text-muted-foreground">BASIC INFO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g. MediScan AI Challenge" {...field} data-testid="input-title" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Brief overview..." rows={2} {...field} data-testid="input-description" /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="problemStatement" render={({ field }) => (
                <FormItem><FormLabel>Problem Statement</FormLabel><FormControl><Textarea placeholder="Detailed technical challenge..." rows={4} {...field} data-testid="input-problem-statement" /></FormControl><FormMessage /></FormItem>
              )} />
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle className="text-base font-mono text-muted-foreground">INDUSTRY TEMPLATE</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="industry" render={({ field }) => (
                <FormItem>
                  <FormLabel>Industry</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger data-testid="select-industry">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(IndustryDescriptions).map(([key, val]) => {
                        const Icon = val.icon;
                        return (
                          <SelectItem key={key} value={key}>
                            <div className="flex items-center gap-2">
                              <Icon className={`h-4 w-4 ${val.color}`} />
                              <span className="capitalize">{key}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {industryInfo && (
                    <div className="flex items-start gap-2 p-3 rounded-md bg-secondary/50 border border-border/30 text-xs text-muted-foreground mt-2">
                      <IndustryIcon className={`h-4 w-4 ${industryInfo.color} shrink-0 mt-0.5`} />
                      {industryInfo.description}
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle className="text-base font-mono text-muted-foreground">SCORING WEIGHTS</CardTitle>
              <div className={`text-xs font-mono mt-1 ${Math.abs(total - 100) < 2 ? "text-emerald-400" : "text-red-400"}`}>
                Total: {total}% {Math.abs(total - 100) < 2 ? "(valid)" : "(must equal 100%)"}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField control={form.control} name="weightTechnical" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex justify-between">
                    <span>Technical (T)</span>
                    <span className="font-mono text-primary">{(field.value * 100).toFixed(0)}%</span>
                  </FormLabel>
                  <FormControl>
                    <Slider value={[field.value * 100]} onValueChange={([v]) => field.onChange(v / 100)} min={0} max={100} step={5} data-testid="slider-technical" />
                  </FormControl>
                </FormItem>
              )} />
              <FormField control={form.control} name="weightIntangible" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex justify-between">
                    <span>Intangible (I)</span>
                    <span className="font-mono text-primary">{(field.value * 100).toFixed(0)}%</span>
                  </FormLabel>
                  <FormControl>
                    <Slider value={[field.value * 100]} onValueChange={([v]) => field.onChange(v / 100)} min={0} max={100} step={5} data-testid="slider-intangible" />
                  </FormControl>
                </FormItem>
              )} />
              <FormField control={form.control} name="weightCompliance" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex justify-between">
                    <span>Compliance (C)</span>
                    <span className="font-mono text-primary">{(field.value * 100).toFixed(0)}%</span>
                  </FormLabel>
                  <FormControl>
                    <Slider value={[field.value * 100]} onValueChange={([v]) => field.onChange(v / 100)} min={0} max={100} step={5} data-testid="slider-compliance" />
                  </FormControl>
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle className="text-base font-mono text-muted-foreground">LOGISTICS</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="startDate" render={({ field }) => (
                  <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input type="date" {...field} data-testid="input-start-date" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="endDate" render={({ field }) => (
                  <FormItem><FormLabel>End Date</FormLabel><FormControl><Input type="date" {...field} data-testid="input-end-date" /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="maxTeamSize" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex justify-between"><span>Max Team Size</span><span className="font-mono text-primary">{field.value}</span></FormLabel>
                  <FormControl>
                    <Slider value={[field.value]} onValueChange={([v]) => field.onChange(v)} min={1} max={10} step={1} data-testid="slider-team-size" />
                  </FormControl>
                </FormItem>
              )} />
              <FormField control={form.control} name="recruiterId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Recruiter</FormLabel>
                  <Select value={field.value.toString()} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger data-testid="select-recruiter"><SelectValue placeholder="Select recruiter" /></SelectTrigger>
                    <SelectContent>
                      {users?.map((u) => (
                        <SelectItem key={u.id} value={u.id.toString()}>{u.name} {u.company ? `— ${u.company}` : ""}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="prizeDescription" render={({ field }) => (
                <FormItem><FormLabel>Prize Description (optional)</FormLabel><FormControl><Input placeholder="e.g. $10,000 + job offer" {...field} data-testid="input-prize" /></FormControl></FormItem>
              )} />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button type="submit" disabled={createCompetition.isPending} data-testid="button-submit-competition">
              {createCompetition.isPending ? "Creating..." : "Create Competition"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
