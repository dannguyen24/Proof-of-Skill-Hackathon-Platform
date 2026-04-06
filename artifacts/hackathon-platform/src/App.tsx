import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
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

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/competitions/new" component={CompetitionNew} />
        <Route path="/competitions/:id/leaderboard" component={CompetitionLeaderboard} />
        <Route path="/competitions/:id" component={CompetitionDetail} />
        <Route path="/competitions" component={Competitions} />
        <Route path="/teams/:id" component={TeamDetail} />
        <Route path="/teams" component={Teams} />
        <Route path="/submissions/new" component={SubmissionNew} />
        <Route path="/submissions/:id" component={SubmissionDetail} />
        <Route path="/submissions" component={Submissions} />
        <Route path="/evaluations/new" component={EvaluationNew} />
        <Route path="/evaluations" component={Evaluations} />
        <Route path="/applicants" component={Applicants} />
        <Route path="/recruiters" component={Recruiters} />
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
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
