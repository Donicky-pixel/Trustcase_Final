import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VerifyEmail from "./pages/auth/VerifyEmail";
import ExploreProjects from "./pages/explore/Projects";
import ExploreTalents from "./pages/explore/Talents";
import ExploreLobby from "./pages/explore/Lobby";
import Pricing from "./pages/Pricing";
import Terms from "./pages/rules/Terms";
import Privacy from "./pages/rules/Privacy";
import EscrowPolicy from "./pages/rules/EscrowPolicy";
import AntiCheat from "./pages/rules/AntiCheat";
import LeaderboardOverall from "./pages/leaderboard/Overall";
import LeaderboardRoles from "./pages/leaderboard/Roles";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          
          {/* Dashboard (Protected) */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Auth Routes */}
          <Route path="/auth/register" element={<Register />} />
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/verify-email" element={<VerifyEmail />} />
          
          {/* Explore Routes */}
          <Route path="/explore" element={<Navigate to="/explore/projects" replace />} />
          <Route path="/explore/projects" element={<ExploreProjects />} />
          <Route path="/explore/talents" element={<ExploreTalents />} />
          <Route path="/explore/lobby" element={<ExploreLobby />} />
          <Route path="/projects" element={<Navigate to="/explore/projects" replace />} />
          <Route path="/talents" element={<Navigate to="/explore/talents" replace />} />
          <Route path="/raid-lobby" element={<Navigate to="/explore/lobby" replace />} />
          
          {/* Static Pages */}
          <Route path="/pricing" element={<Pricing />} />
          
          {/* Rules/Policy Pages */}
          <Route path="/rules" element={<Navigate to="/rules/terms" replace />} />
          <Route path="/rules/terms" element={<Terms />} />
          <Route path="/rules/privacy" element={<Privacy />} />
          <Route path="/rules/escrow-policy" element={<EscrowPolicy />} />
          <Route path="/rules/anti-cheat" element={<AntiCheat />} />
          
          {/* Leaderboard Routes */}
          <Route path="/leaderboard" element={<Navigate to="/leaderboard/overall" replace />} />
          <Route path="/leaderboard/overall" element={<LeaderboardOverall />} />
          <Route path="/leaderboard/roles" element={<LeaderboardRoles />} />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
