import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorBoundary } from "@/components/error-boundary";
import OnboardingPage from "@/pages/onboarding";
import DashboardPage from "@/pages/dashboard";
import VerificationsPage from "@/pages/verifications";
import SettingsPage from "@/pages/settings";
import NewCustomerPage from "@/pages/new-customer";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Switch>
        <Route path="/" component={DashboardPage} />
        <Route path="/dashboard" component={DashboardPage} />
        <Route path="/onboarding" component={OnboardingPage} />
        <Route path="/verifications" component={VerificationsPage} />
        <Route path="/settings" component={SettingsPage} />
        <Route path="/new-customer" component={NewCustomerPage} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
