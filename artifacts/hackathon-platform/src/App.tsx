import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { AuthProvider, useAuth } from "@/context/auth";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";

import SignIn from "@/pages/sign-in";
import SignUp from "@/pages/sign-up";
import RecruiterDashboard from "@/pages/recruiter-dashboard";
import ApplicantDashboard from "@/pages/applicant-dashboard";
import OpenCompetitions from "@/pages/open-competitions";
import Competitions from "@/pages/competitions";
import CompetitionDetail from "@/pages/competition-detail";
import CompetitionLeaderboard from "@/pages/competition-leaderboard";
import CompetitionNew from "@/pages/competition-new";
import Teams from "@/pages/teams";
import TeamDetail from "@/pages/team-detail";
import Submissions from "@/pages/submissions";
import SubmissionDetail from "@/pages/submission-detail";
import SubmissionNew from "@/pages/submission-new";
import Evaluations from "@/pages/evaluations";
import EvaluationNew from "@/pages/evaluation-new";
import Applicants from "@/pages/applicants";
import Recruiters from "@/pages/recruiters";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function Dashboard() {
  const { user } = useAuth();
  if (user?.role === "recruiter") return <RecruiterDashboard />;
  return <ApplicantDashboard />;
}

function ProtectedRouter() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground font-mono text-sm animate-pulse">AUTHENTICATING...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/sign-in" component={SignIn} />
        <Route path="/sign-up" component={SignUp} />
        <Route><Redirect to="/sign-in" /></Route>
      </Switch>
    );
  }

  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/open-competitions" component={OpenCompetitions} />
        <Route path="/competitions/new">
          {user.role === "recruiter" ? <CompetitionNew /> : <Redirect to="/" />}
        </Route>
        <Route path="/competitions/:id/leaderboard" component={CompetitionLeaderboard} />
        <Route path="/competitions/:id" component={CompetitionDetail} />
        <Route path="/competitions" component={Competitions} />
        <Route path="/teams/:id" component={TeamDetail} />
        <Route path="/teams" component={Teams} />
        <Route path="/submissions/new" component={SubmissionNew} />
        <Route path="/submissions/:id" component={SubmissionDetail} />
        <Route path="/submissions" component={Submissions} />
        <Route path="/evaluations/new">
          {user.role === "recruiter" ? <EvaluationNew /> : <Redirect to="/evaluations" />}
        </Route>
        <Route path="/evaluations" component={Evaluations} />
        <Route path="/applicants" component={Applicants} />
        <Route path="/recruiters">
          {user.role === "recruiter" ? <Recruiters /> : <Redirect to="/" />}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <ProtectedRouter />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
