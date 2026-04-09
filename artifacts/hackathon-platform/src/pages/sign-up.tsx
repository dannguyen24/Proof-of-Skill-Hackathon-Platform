import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/context/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Hammer, AlertCircle, Building2, UserSquare, X } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Minimum 6 characters"),
  role: z.enum(["recruiter", "applicant"]),
  company: z.string().optional(),
  bio: z.string().optional(),
  skillInput: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function SignUp() {
  const [, setLocation] = useLocation();
  const { signUp } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "", role: "applicant", company: "", bio: "", skillInput: "" },
  });

  const watchedRole = form.watch("role");

  const addSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = (e.target as HTMLInputElement).value.trim();
      if (val && !skills.includes(val)) {
        setSkills([...skills, val]);
        form.setValue("skillInput", "");
      }
    }
  };

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    setError(null);
    try {
      await signUp({
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        company: values.company || undefined,
        bio: values.bio || undefined,
        skills,
      });
      setLocation("/");
    } catch (e: any) {
      setError(e.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2.5 mb-3">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
              <Hammer className="h-5 w-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-foreground tracking-tight">BuildProof</span>
          </div>
          <p className="text-muted-foreground text-sm">Join builders from top companies</p>
        </div>

        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Create your account</CardTitle>
            <CardDescription>Choose your role and get started</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Role Selector */}
                <FormField control={form.control} name="role" render={({ field }) => (
                  <FormItem>
                    <FormLabel>I am a...</FormLabel>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: "applicant", label: "Applicant", desc: "Compete & build", icon: UserSquare },
                        { value: "recruiter", label: "Recruiter", desc: "Create & evaluate", icon: Building2 },
                      ].map(({ value, label, desc, icon: Icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => field.onChange(value)}
                          className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                            field.value === value
                              ? "border-primary bg-primary/5"
                              : "border-border bg-secondary/30 hover:border-primary/30"
                          }`}
                          data-testid={`role-${value}`}
                        >
                          <Icon className={`h-6 w-6 ${field.value === value ? "text-primary" : "text-muted-foreground"}`} />
                          <div>
                            <p className={`font-semibold text-sm ${field.value === value ? "text-primary" : ""}`}>{label}</p>
                            <p className="text-xs text-muted-foreground">{desc}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </FormItem>
                )} />

                <div className="grid grid-cols-2 gap-3">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl><Input placeholder="Jane Smith" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl><Input type="email" placeholder="jane@acme.com" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl><Input type="password" placeholder="6+ characters" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {watchedRole === "recruiter" && (
                  <FormField control={form.control} name="company" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company</FormLabel>
                      <FormControl><Input placeholder="Acme Corp" {...field} /></FormControl>
                    </FormItem>
                  )} />
                )}

                {watchedRole === "applicant" && (
                  <>
                    <FormField control={form.control} name="bio" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bio (optional)</FormLabel>
                        <FormControl><Textarea placeholder="Tell us about yourself..." rows={2} {...field} /></FormControl>
                      </FormItem>
                    )} />
                    <div>
                      <label className="text-sm font-medium leading-none">Skills (press Enter to add)</label>
                      <Input
                        placeholder="Python, AWS, React..."
                        onKeyDown={addSkill}
                        {...form.register("skillInput")}
                        className="mt-1.5"
                      />
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {skills.map((s) => (
                            <Badge key={s} variant="secondary" className="gap-1 pr-1">
                              {s}
                              <button type="button" onClick={() => setSkills(skills.filter(x => x !== s))} className="hover:text-destructive">
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}

                <Button type="submit" className="w-full" disabled={loading} data-testid="button-signup">
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            </Form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link href="/sign-in" className="text-primary font-medium hover:underline">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
