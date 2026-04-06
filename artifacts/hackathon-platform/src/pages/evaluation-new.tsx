import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateEvaluation, useListSubmissions, useListUsers, getListEvaluationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  submissionId: z.number().min(1, "Submission required"),
  reviewerId: z.number().min(1, "Reviewer required"),
  technicalScore: z.number().min(0).max(100),
  intangibleScore: z.number().min(0).max(100),
  complianceScore: z.number().min(0).max(100),
  comments: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function EvaluationNew() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createEvaluation = useCreateEvaluation();
  const { data: submissions } = useListSubmissions();
  const { data: users } = useListUsers();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { submissionId: 0, reviewerId: 0, technicalScore: 70, intangibleScore: 70, complianceScore: 70, comments: "" },
  });

  const wt = form.watch("technicalScore");
  const wi = form.watch("intangibleScore");
  const wc = form.watch("complianceScore");
  const avg = ((wt + wi + wc) / 3).toFixed(1);

  const onSubmit = (values: FormValues) => {
    createEvaluation.mutate({ data: { ...values, comments: values.comments || undefined } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEvaluationsQueryKey() });
        toast({ title: "Review submitted", description: `Average score: ${avg}` });
        setLocation("/evaluations");
      },
      onError: () => toast({ title: "Error", description: "Failed to submit review", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Peer Review</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">EVALUATE A SUBMISSION</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle className="text-base font-mono text-muted-foreground">REVIEW TARGET</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="submissionId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Submission</FormLabel>
                  <Select value={field.value.toString()} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger data-testid="select-submission"><SelectValue placeholder="Select submission" /></SelectTrigger>
                    <SelectContent>
                      {submissions?.map((s) => (
                        <SelectItem key={s.id} value={s.id.toString()}>
                          #{s.id} — Team #{s.teamId} ({s.status})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="reviewerId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Reviewer</FormLabel>
                  <Select value={field.value.toString()} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger data-testid="select-reviewer"><SelectValue placeholder="Select reviewer" /></SelectTrigger>
                    <SelectContent>
                      {users?.map((u) => (
                        <SelectItem key={u.id} value={u.id.toString()}>{u.name} ({u.role})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle className="text-base font-mono text-muted-foreground flex items-center justify-between">
                SCORING
                <span className="text-primary font-bold">Avg: {avg}/100</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField control={form.control} name="technicalScore" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex justify-between">
                    <span>Technical Score (T)</span>
                    <span className="font-mono text-blue-400 font-bold">{field.value}</span>
                  </FormLabel>
                  <FormControl>
                    <Slider value={[field.value]} onValueChange={([v]) => field.onChange(v)} min={0} max={100} step={1} data-testid="slider-technical" />
                  </FormControl>
                </FormItem>
              )} />
              <FormField control={form.control} name="intangibleScore" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex justify-between">
                    <span>Intangible Score (I)</span>
                    <span className="font-mono text-purple-400 font-bold">{field.value}</span>
                  </FormLabel>
                  <FormControl>
                    <Slider value={[field.value]} onValueChange={([v]) => field.onChange(v)} min={0} max={100} step={1} data-testid="slider-intangible" />
                  </FormControl>
                </FormItem>
              )} />
              <FormField control={form.control} name="complianceScore" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex justify-between">
                    <span>Compliance Score (C)</span>
                    <span className="font-mono text-emerald-400 font-bold">{field.value}</span>
                  </FormLabel>
                  <FormControl>
                    <Slider value={[field.value]} onValueChange={([v]) => field.onChange(v)} min={0} max={100} step={1} data-testid="slider-compliance" />
                  </FormControl>
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50">
            <CardContent className="pt-5">
              <FormField control={form.control} name="comments" render={({ field }) => (
                <FormItem>
                  <FormLabel>Comments (optional)</FormLabel>
                  <FormControl><Textarea placeholder="Detailed feedback..." rows={4} {...field} data-testid="input-comments" /></FormControl>
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={createEvaluation.isPending} data-testid="button-submit-review">
              {createEvaluation.isPending ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
