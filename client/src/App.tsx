import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/common/theme-provider";
import { StartupScreen } from "@/components/common/startup-screen";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import Dashboard from "@/pages/dashboard";
import Upload from "@/pages/upload";
import Chat from "@/pages/chat";
import Flashcards from "@/pages/flashcards";
import StudyPlans from "@/pages/study-plans";
import MindMaps from "@/pages/mind-maps";
import Progress from "@/pages/progress";
import NotFound from "@/pages/not-found";
import { useState, useEffect } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/upload" component={Upload} />
      <Route path="/chat" component={Chat} />
      <Route path="/flashcards" component={Flashcards} />
      <Route path="/study-plans" component={StudyPlans} />
      <Route path="/mind-maps" component={MindMaps} />
      <Route path="/progress" component={Progress} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [showStartup, setShowStartup] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowStartup(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          {showStartup ? (
            <StartupScreen />
          ) : (
            <div className="min-h-screen bg-gradient-to-br from-primary-50 to-purple-50 dark:from-gray-900 dark:to-purple-900">
              <Sidebar />
              <div className="lg:ml-64">
                <Header />
                <main className="pt-16 p-6">
                  <Router />
                </main>
              </div>
            </div>
          )}
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
