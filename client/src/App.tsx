import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch } from "wouter";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import AdminPanel from "./pages/AdminPanel";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";

const App = () => (
  <AuthProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Switch>
        <Route path="/" component={Index} />
        <Route path="/auth" component={Auth} />
        <Route path="/admin">
          {() => <ProtectedRoute component={AdminPanel} />}
        </Route>
        <Route path="/privacidade" component={Privacy} />
        <Route>
          <NotFound />
        </Route>
      </Switch>
    </TooltipProvider>
  </AuthProvider>
);

export default App;
