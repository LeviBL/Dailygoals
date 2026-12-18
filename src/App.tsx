import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index, { LevelRound } from "./pages/Index";
import GoalLevels from "./pages/GoalLevels";
import Welcome from "./pages/Welcome";
import AboutGoals from "./pages/AboutGoals";
import GoalSignIn from "./pages/GoalSignIn";
import GoalArchive from "./pages/GoalArchive";
import GoalContact from "./pages/GoalContact";
import { HowToPlay, Guides, GoalFaq, StrategyGuide } from "./pages/GoalGuides";
import { GoalTerms, GoalPrivacy } from "./pages/GoalPolicies";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Welcome />} />
    <Route path="/play" element={<Index />} />
    <Route path="/levels" element={<GoalLevels />} />
    <Route path="/levels/:level" element={<LevelRound />} />
    <Route path="/about" element={<AboutGoals />} />
    <Route path="/sign-in" element={<GoalSignIn />} />
    <Route path="/how-to-play" element={<HowToPlay />} />
    <Route path="/guides" element={<Guides />} />
    <Route path="/archive" element={<GoalArchive />} />
    <Route path="/faq" element={<GoalFaq />} />
    <Route path="/strategy-guide" element={<StrategyGuide />} />
    <Route path="/contact" element={<GoalContact />} />
    <Route path="/terms" element={<GoalTerms />} />
    <Route path="/privacy" element={<GoalPrivacy />} />
    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes/>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
