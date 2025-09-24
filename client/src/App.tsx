import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Encryption from "@/pages/encryption";
import Messages from "@/pages/messages";
import Protocols from "@/pages/protocols";
import Preferences from "@/pages/preferences";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>; // Or a proper spinner component
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <>
          <Route path="/login" component={LoginPage} />
          <Route path="/register" component={RegisterPage} />
          {/* Redirect any other path to login */}
          <Redirect to="/login" />
        </>
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/encryption" component={Encryption} />
          <Route path="/messages" component={Messages} />
          <Route path="/protocols" component={Protocols} />
          <Route path="/preferences" component={Preferences} />
          {/* Redirect from login/register to dashboard if authenticated */}
          <Route path="/login">
            <Redirect to="/dashboard" />
          </Route>
          <Route path="/register">
            <Redirect to="/dashboard" />
          </Route>
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;