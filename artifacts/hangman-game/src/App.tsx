import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import { GamePage } from "@/pages/GamePage";
import { DashboardPage } from "@/pages/DashboardPage";
import { PlayersPage } from "@/pages/PlayersPage";
import { PythonCodePage } from "@/pages/PythonCodePage";
import { AchievementsPage } from "@/pages/AchievementsPage";
import { LoginPage } from "@/pages/LoginPage";
import { GameProvider } from "@/context/GameContext";

const queryClient = new QueryClient();

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={DashboardPage} />
        <Route path="/play" component={GamePage} />
        <Route path="/players" component={PlayersPage} />
        <Route path="/achievements" component={AchievementsPage} />
        <Route path="/python" component={PythonCodePage} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  const [loggedIn, setLoggedIn] = useState<boolean>(
    () => !!localStorage.getItem("hangman_player_id")
  );

  const handleLogin = () => setLoggedIn(true);
  const handleLogout = () => {
    localStorage.removeItem("hangman_player_id");
    setLoggedIn(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <GameProvider>
          {loggedIn ? (
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
              <LogoutButton onLogout={handleLogout} />
            </WouterRouter>
          ) : (
            <LoginPage onLogin={handleLogin} />
          )}
        </GameProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function LogoutButton({ onLogout }: { onLogout: () => void }) {
  return (
    <button
      onClick={onLogout}
      title="Log out"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2 rounded-xl glass-card border border-white/10 text-muted-foreground hover:text-destructive hover:border-destructive/30 transition-all text-sm font-medium shadow-lg"
    >
      <span>🚪</span> Log out
    </button>
  );
}

export default App;
