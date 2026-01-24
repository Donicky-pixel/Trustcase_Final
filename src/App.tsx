import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { UserProvider } from "@/contexts/UserContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/auth/Register";
import PostJob from "./pages/PostJob";
import SpecReview from "./pages/SpecReview";
import Dashboard from "./pages/Dashboard";
import FindWork from "./pages/FindWork";
import ContractDetail from "./pages/ContractDetail";
import Profile from "./pages/Profile";
import ProfileSettings from "./pages/freelancer/ProfileSettings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
<QueryClientProvider client={queryClient}>
    <UserProvider>
      <NotificationProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/post-job" element={<PostJob />} />
              <Route path="/spec-review" element={<SpecReview />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/find-work" element={<FindWork />} />
              <Route path="/contracts/:id" element={<ContractDetail />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/freelancer/settings" element={<ProfileSettings />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </NotificationProvider>
    </UserProvider>
  </QueryClientProvider>
);

export default App;
