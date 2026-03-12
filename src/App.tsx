import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ClerkProvider } from "@clerk/clerk-react";

// 基礎與 Auth 頁面
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VerifyEmail from "./pages/auth/VerifyEmail";
import RoleSelection from "./pages/auth/RoleSelection"; // 身分選擇頁面

// Explore Routes
import ExploreProjects from "./pages/explore/Projects";
import ExploreTalents from "./pages/explore/Talents";

// Talents Module
import TalentsIndex from "./pages/talents/Index";
import TalentDetail from "./pages/talents/Detail";

// Lobby Module
import LobbyBrowse from "./pages/lobby/Browse";
import LobbyDetail from "./pages/lobby/Detail";
import LobbyCreate from "./pages/lobby/Create";

// Teams Module
import TeamsIndex from "./pages/teams/Index";
import TeamsManage from "./pages/teams/Manage";

// Messages Module
import MessagesInbox from "./pages/messages/Inbox";
import MessagesNotifications from "./pages/messages/Notifications";
import MessagesThreads from "./pages/messages/Threads";
import MessagesSettings from "./pages/messages/Settings";

// 其他頁面
import Pricing from "./pages/Pricing";
import Terms from "./pages/rules/Terms";
import Privacy from "./pages/rules/Privacy";
import EscrowPolicy from "./pages/rules/EscrowPolicy";
import AntiCheat from "./pages/rules/AntiCheat";

// Leaderboard Module
import LeaderboardOverall from "./pages/leaderboard/Overall";
import LeaderboardRoles from "./pages/leaderboard/Roles";

// Projects Module
import ProjectsBrowse from "./pages/projects/Browse";
import ProjectDetail from "./pages/projects/Detail";
import ProjectsMine from "./pages/projects/Mine";
import ProjectCreate from "./pages/projects/Create";
import ProjectCreateMode from "./pages/projects/CreateMode";
import ProjectCreateAI from "./pages/projects/CreateAI";
import ProjectEdit from "./pages/projects/Edit";
import ProjectBids from "./pages/projects/Bids";
import ProjectRoom from "./pages/projects/Room";
import RoomOverview from "./pages/projects/room/Overview";
import RoomCandidates from "./pages/projects/room/Candidates";
import RoomContract from "./pages/projects/room/Contract";
import RoomMilestones from "./pages/projects/room/Milestones";
import RoomMessages from "./pages/projects/room/Messages";
import RoomChanges from "./pages/projects/room/Changes";
import RoomDispute from "./pages/projects/room/Dispute";
import RoomSettings from "./pages/projects/room/Settings";

// === 核心修改：匯入媒體庫組件 ===
import MediaLibrary from "./pages/projects/room/MediaLibrary"; 

// Finance Module
import FinanceOverview from "./pages/finance/Overview";
import FinanceTransactions from "./pages/finance/Transactions";
import FinanceAccounts from "./pages/finance/Accounts";
import FinanceReports from "./pages/finance/Reports";

// Profile Module
import ProfileEdit from "./pages/profile/Edit";
import ProfileKyc from "./pages/profile/Kyc";
import ProfileStats from "./pages/profile/Stats";
import ProfileLeaderboard from "./pages/profile/Leaderboard";
import ProfileSettings from "./pages/profile/Settings";

// Community Module
import CommunityMbti from "./pages/community/Mbti";
import CommunityLearning from "./pages/community/Learning";
import CommunitySocial from "./pages/community/Social";
import CommunityKnowledge from "./pages/community/Knowledge";

const queryClient = new QueryClient();

// 從環境變數讀取 Clerk Key
const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!CLERK_PUBLISHABLE_KEY) {
  console.warn("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY}>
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
            <Route path="/auth/register/*" element={<Register />} />
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/login/*" element={<Login />} />
            <Route path="/auth/forgot-password" element={<ForgotPassword />} />
            <Route path="/auth/verify-email" element={<VerifyEmail />} />

            {/* 身分選擇頁面路徑 */}
            <Route path="/auth/role-selection" element={<RoleSelection />} />

            {/* Explore Routes (Public) */}
            <Route path="/explore" element={<Navigate to="/explore/projects" replace />} />
            <Route path="/explore/projects" element={<ExploreProjects />} />
            <Route path="/explore/talents" element={<ExploreTalents />} />

            {/* Talents Module */}
            <Route path="/talents" element={<TalentsIndex />} />
            <Route path="/talents/:id" element={<TalentDetail />} />

            {/* Lobby Module */}
            <Route path="/lobby" element={<Navigate to="/lobby/browse" replace />} />
            <Route path="/lobby/browse" element={<LobbyBrowse />} />
            <Route path="/lobby/create" element={<LobbyCreate />} />
            <Route path="/lobby/:id" element={<LobbyDetail />} />

            {/* Teams Module */}
            <Route path="/teams" element={<TeamsIndex />} />
            <Route path="/teams/:id/manage" element={<TeamsManage />} />

            {/* Messages Module */}
            <Route path="/messages" element={<Navigate to="/messages/inbox" replace />} />
            <Route path="/messages/inbox" element={<MessagesInbox />} />
            <Route path="/messages/notifications" element={<MessagesNotifications />} />
            <Route path="/messages/threads" element={<MessagesThreads />} />
            <Route path="/messages/settings" element={<MessagesSettings />} />
            {/* Projects Module */}
            <Route path="/projects" element={<Navigate to="/projects/browse" replace />} />
            <Route path="/projects/browse" element={<ProjectsBrowse />} />
            <Route path="/projects/mine" element={<ProjectsMine />} />
            <Route path="/projects/create" element={<ProjectCreateMode />} />
            <Route path="/projects/create/manual" element={<ProjectCreate />} />
            <Route path="/projects/create/ai" element={<ProjectCreateAI />} />
            <Route path="/projects/edit/:id" element={<ProjectEdit />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/projects/:id/bids" element={<ProjectBids />} />
            
            {/* 專案房間與子路由 */}
            <Route path="/projects/:id/room" element={<ProjectRoom />}>
              <Route index element={<RoomOverview />} />
              <Route path="candidates" element={<RoomCandidates />} />
              <Route path="contract" element={<RoomContract />} />
              <Route path="milestones" element={<RoomMilestones />} />
              <Route path="messages" element={<RoomMessages />} />
              
              {/* === 新增媒體庫路由 === */}
              <Route path="media" element={<MediaLibrary />} />
              
              <Route path="changes" element={<RoomChanges />} />
              <Route path="dispute" element={<RoomDispute />} />
              <Route path="settings" element={<RoomSettings />} />
            </Route>

            {/* Static Pages */}
            <Route path="/pricing" element={<Pricing />} />

            {/* Finance Module */}
            <Route path="/finance" element={<Navigate to="/finance/overview" replace />} />
            <Route path="/finance/overview" element={<FinanceOverview />} />
            <Route path="/finance/transactions" element={<FinanceTransactions />} />
            <Route path="/finance/accounts" element={<FinanceAccounts />} />
            <Route path="/finance/reports" element={<FinanceReports />} />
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
            {/* Profile Module */}
            <Route path="/profile" element={<Navigate to="/profile/edit" replace />} />
            <Route path="/profile/edit" element={<ProfileEdit />} />
            <Route path="/profile/kyc" element={<ProfileKyc />} />
            <Route path="/profile/performance" element={<ProfileStats />} />
            <Route path="/profile/ranking" element={<ProfileLeaderboard />} />
            <Route path="/profile/settings" element={<ProfileSettings />} />

            {/* Community Module */}
            <Route path="/community" element={<Navigate to="/community/mbti" replace />} />
            <Route path="/community/mbti" element={<CommunityMbti />} />
            <Route path="/community/learning" element={<CommunityLearning />} />
            <Route path="/community/social" element={<CommunitySocial />} />
            <Route path="/community/knowledge" element={<CommunityKnowledge />} />
            {/* Legacy redirects */}
            <Route path="/raid-lobby" element={<Navigate to="/lobby/browse" replace />} />
            <Route path="/explore/lobby" element={<Navigate to="/lobby/browse" replace />} />
            <Route path="/dashboard/profile" element={<Navigate to="/profile/edit" replace />} />
            <Route path="/dashboard/settings" element={<Navigate to="/profile/settings" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ClerkProvider>
  </QueryClientProvider>
);

export default App;