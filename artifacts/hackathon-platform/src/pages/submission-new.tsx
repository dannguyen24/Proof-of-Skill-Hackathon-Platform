import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateSubmission, useListCompetitions, useListTeams, getListSubmissionsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  teamId: z.number().min(1, "Team required"),
  competitionId: z.number().min(1, "Competition required"),
  repoUrl: z.string().url("Must be a valid URL"),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function SubmissionNew() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createSubmission = useCreateSubmission();
  const { data: competitions } = useListCompetitions();
  const { data: teams } = useListTeams();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { teamId: 0, competitionId: 0, repoUrl: "", notes: "" },
  });

  const onSubmit = (values: FormValues) => {
    createSubmission.mutate({ data: { ...values, notes: values.notes || undefined } }, {
      onSuccess: (sub) => {
        queryClient.invalidateQueries({ queryKey: getListSubmissionsQueryKey() });
        toast({ title: "Submission created", description: `Submission #${sub.id} queued for evaluation` });
        setLocation(`/submissions/${sub.id}`);
      },
      onError: () => toast({ title: "Error", description: "Failed to create submission", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Submission</h1>
        <p className="text-muted-foreground font-mono text-sm mt-1">SUBMIT YOUR SOLUTION</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="border-border/50 bg-card/50">
            <CardHeader><CardTitle className="text-base font-mono text-muted-foreground">SUBMISSION DETAILS</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="competitionId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Competition</FormLabel>
                  <Select value={field.value.toString()} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger data-testid="select-competition"><SelectValue placeholder="Select competition" /></SelectTrigger>
                    <SelectContent>
                      {competitions?.map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="teamId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Team</FormLabel>
                  <Select value={field.value.toString()} onValueChange={(v) => field.onChange(Number(v))}>
                    <SelectTrigger data-testid="select-team"><SelectValue placeholder="Select team" /></SelectTrigger>
                    <SelectContent>
                      {teams?.map((t) => (
                        <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="repoUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Repository URL</FormLabel>
                  <FormControl><Input placeholder="https://github.com/team/repo" {...field} data-testid="input-repo-url" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
                  <FormControl><Textarea placeholder="Brief notes about your approach..." rows={3} {...field} data-testid="input-notes" /></FormControl>
                </FormItem>
              )} />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={createSubmission.isPending} data-testid="button-submit">
              {createSubmission.isPending ? "Submitting..." : "Submit Solution"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
