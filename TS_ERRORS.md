# TypeScript 編譯錯誤報告

> 產生日期：2026-03-05
> 指令：`npx tsc --noEmit --project tsconfig.app.json`
> 總計：**203 個錯誤**，橫跨 **95 個檔案**

---

## 錯誤總覽

| 錯誤碼 | 數量 | 說明 | 嚴重度 |
|--------|------|------|--------|
| TS6133 | 123 | 宣告了但未使用的變數/import | 低 |
| TS1484 | 69 | type import 應使用 `import type` | 低 |
| TS2322 | 5 | 型別不相容 | 中 |
| TS6196 | 2 | 宣告了但未使用的 type import | 低 |
| TS6192 | 2 | 整個 import 語句都沒用到 | 低 |
| TS7053 | 1 | 隱式 `any` 型別索引存取 | 中 |
| TS2739 | 1 | 缺少必要屬性 | 中 |

---

## A. TS1484 — Type import 須用 `import type`（69 個）

| # | 檔案 | 行 | 未用 type-only import 的符號 |
|---|------|---|---|
| 1 | `src/components/auth/AuthLayout.tsx` | 1 | `ReactNode` |
| 2 | `src/components/community/CommunityLayout.tsx` | 1 | `ReactNode` |
| 3 | `src/components/explore/ExploreLayout.tsx` | 1 | `ReactNode` |
| 4 | `src/components/finance/FinanceLayout.tsx` | 1 | `ReactNode` |
| 5 | `src/components/finance/StatCard.tsx` | 1 | `ReactNode` |
| 6 | `src/components/leaderboard/LeaderboardLayout.tsx` | 1 | `ReactNode` |
| 7 | `src/components/leaderboard/LeaderboardTable.tsx` | 3 | `RankTier` |
| 8 | `src/components/leaderboard/TopPodium.tsx` | 2 | `RankTier` |
| 9 | `src/components/lobby/ApplyModal.tsx` | 15 | `FreelancerRole` |
| 10 | `src/components/lobby/ApplyModal.tsx` | 17 | `RankTier` |
| 11 | `src/components/lobby/ReadyCheckPanel.tsx` | 5 | `LobbyRoomMember` |
| 12 | `src/components/lobby/RoleSlot.tsx` | 3 | `FreelancerRole` |
| 13 | `src/components/lobby/RoleSlot.tsx` | 7 | `LobbyRoomMember` |
| 14 | `src/components/lobby/RoomCard.tsx` | 8 | `LobbyRoom` |
| 15 | `src/components/lobby/RoomStatusBadge.tsx` | 3 | `LobbyRoomStatus` |
| 16 | `src/components/lobby/TeamCard.tsx` | 8 | `LobbyRoom` |
| 17 | `src/components/lobby/TeamCard.tsx` | 9 | `LobbyRoomMember` |
| 18 | `src/components/lobby/TeamCard.tsx` | 10 | `LobbyRoomRole` |
| 19 | `src/components/lobby/TeamCard.tsx` | 11 | `FreelancerRole` |
| 20 | `src/components/lobby/TeamCard.tsx` | 12 | `RankTier` |
| 21 | `src/components/messages/ConversationView.tsx` | 4 | `Message` |
| 22 | `src/components/messages/ConversationView.tsx` | 5 | `Conversation` |
| 23 | `src/components/messages/MessagesLayout.tsx` | 1 | `ReactNode` |
| 24 | `src/components/messages/MessagesSidebar.tsx` | 5 | `Conversation` |
| 25 | `src/components/messages/NotificationList.tsx` | 4 | `Notification` |
| 26 | `src/components/messages/NotificationList.tsx` | 5 | `NotificationType` |
| 27 | `src/components/messages/NotificationSettingsForm.tsx` | 4 | `NotificationSettings` |
| 28 | `src/components/messages/ThreadList.tsx` | 4 | `Thread` |
| 29 | `src/components/NavLink.tsx` | 1 | `ReactNode` |
| 30 | `src/components/profile/edit/BasicInfoTab.tsx` | 11 | `UserProfile` |
| 31 | `src/components/profile/edit/PortfolioTab.tsx` | 10 | `PortfolioItem` |
| 32 | `src/components/profile/edit/ServiceInfoTab.tsx` | 10 | `UserProfile` |
| 33 | `src/components/profile/ProfileLayout.tsx` | 1 | `ReactNode` |
| 34 | `src/components/profile/ProfileLayoutAuth.tsx` | 5 | `UserProfile` |
| 35 | `src/components/projects/BidCard.tsx` | 3 | `Bid` |
| 36 | `src/components/projects/MilestoneCard.tsx` | 4 | `Milestone` |
| 37 | `src/components/projects/ProjectCard.tsx` | 3 | `Project` |
| 38 | `src/components/projects/ProjectFilterBar.tsx` | 8 | `ProjectType` |
| 39 | `src/components/projects/room/EscrowCard.tsx` | 3 | `Milestone` |
| 40 | `src/components/projects/room/EscrowCard.tsx` | 4 | `EscrowInfo` |
| 41 | `src/components/projects/room/HealthIndicators.tsx` | 3 | `Project` |
| 42 | `src/components/projects/room/MilestoneTimeline.tsx` | 4 | `Milestone` |
| 43 | `src/components/projects/room/ReviewModal.tsx` | 3 | `Milestone` |
| 44 | `src/components/projects/room/RoomSidebar.tsx` | 4 | `Project` |
| 45 | `src/components/rules/InfoBox.tsx` | 1 | `ReactNode` |
| 46 | `src/components/rules/RulesLayout.tsx` | 1 | `ReactNode` |
| 47 | `src/components/rules/RulesLayout.tsx` | 3 | `ReactNode` |
| 48 | `src/components/rules/TableOfContents.tsx` | 1 | `ReactNode` |
| 49 | `src/components/rules/WarningBox.tsx` | 1 | `ReactNode` |
| 50 | `src/components/talents/InviteBidModal.tsx` | 3 | `TalentProfile` |
| 51 | `src/components/talents/TalentCardAuth.tsx` | 5 | `TalentProfile` |
| 52 | `src/components/ui/form.tsx` | 8 | `ControllerProps`, `FieldPath`, `FieldValues` |
| 53 | `src/components/ui/pagination.tsx` | 1 | `ComponentProps` |
| 54 | `src/components/ui/sidebar.tsx` | 1 | `ComponentProps` |
| 55 | `src/hooks/useAuth.ts` | 8 | `UserProfile` |
| 56 | `src/pages/community/Knowledge.tsx` | 3 | `KnowledgeArticle` |
| 57 | `src/pages/community/Learning.tsx` | 5 | `LearningResource` |
| 58 | `src/pages/community/Social.tsx` | 3 | `CommunityEvent` |
| 59 | `src/pages/lobby/Browse.tsx` | 11 | `LobbyRoom` |
| 60 | `src/pages/lobby/Browse.tsx` | 12 | `FreelancerRole` |
| 61 | `src/pages/lobby/Browse.tsx` | 12 | `RankTier` |
| 62 | `src/pages/lobby/Create.tsx` | 9 | `FreelancerRole` |
| 63 | `src/pages/lobby/Create.tsx` | 10 | `RankTier` |
| 64 | `src/pages/lobby/Detail.tsx` | 10 | `LobbyRoom` |
| 65 | `src/pages/lobby/Detail.tsx` | 11 | `LobbyRoomMember` |
| 66 | `src/pages/lobby/Detail.tsx` | 12 | `FreelancerRole` |
| 67 | `src/pages/lobby/Detail.tsx` | 13 | `RankTier` |
| 68 | `src/pages/profile/Leaderboard.tsx` | 9 | `LeaderboardEntry` |
| 69 | `src/pages/profile/Leaderboard.tsx` | 10 | `RankTier` |
| 70 | `src/pages/teams/Index.tsx` | 15 | `LobbyRoom` |
| 71 | `src/pages/teams/Index.tsx` | 16 | `LobbyRoomMember` |
| 72 | `src/pages/teams/Index.tsx` | 17 | `LobbyRoomRole` |
| 73 | `src/pages/teams/Index.tsx` | 18 | `FreelancerRole` |
| 74 | `src/pages/teams/Index.tsx` | 19 | `RankTier` |
| 75 | `src/pages/teams/Manage.tsx` | 50 | `LobbyRoom` |
| 76 | `src/pages/teams/Manage.tsx` | 51 | `LobbyRoomMember` |
| 77 | `src/pages/teams/Manage.tsx` | 52 | `FreelancerRole` |
| 78 | `src/pages/teams/Manage.tsx` | 53 | `RankTier` |
| 79 | `src/types/lobby.ts` | 1 | `Database` |

---

## B. TS6133 — 宣告但未使用的變數/import（123 個）

| # | 檔案 | 行 | 未使用的符號 |
|---|------|---|---|
| 1 | `src/components/auth/SocialAuthButtons.tsx` | 2 | `cn` |
| 2 | `src/components/dashboard/DashboardSidebar.tsx` | 11 | `User` |
| 3 | `src/components/dashboard/TodoList.tsx` | 4 | `FileSignature` |
| 4 | `src/components/dashboard/TodoList.tsx` | 7 | `AlertTriangle` |
| 5 | `src/components/dashboard/TodoList.tsx` | 8 | `Target` |
| 6 | `src/components/dashboard/TodoList.tsx` | 9 | `Send` |
| 7 | `src/components/explore/FilterBar.tsx` | 21 | `cn` |
| 8 | `src/components/explore/ProjectCard.tsx` | 2 | `Clock` |
| 9 | `src/components/explore/TalentCard.tsx` | 47 | `userId` |
| 10 | `src/components/home/ValueProposition.tsx` | 1 | `useState` |
| 11 | `src/components/home/ValueProposition.tsx` | 4 | `cn` |
| 12 | `src/components/layout/Header.tsx` | 7 | `UserButton` |
| 13 | `src/components/layout/UserMenu.tsx` | 13 | `User` |
| 14 | `src/components/lobby/ApplyModal.tsx` | 73 | `allMet` |
| 15 | `src/components/lobby/LobbyRoomLayout.tsx` | 19 | `roomName` |
| 16 | `src/components/lobby/RoomCard.tsx` | 2 | `Clock` |
| 17 | `src/components/messages/MessagesLayoutAuth.tsx` | 4 | `useNavigate` |
| 18 | `src/components/messages/MessagesLayoutAuth.tsx` | 5 | `useLocation` |
| 19 | `src/components/messages/MessagesLayoutAuth.tsx` | 14 | `Separator` |
| 20 | `src/components/messages/MessagesLayoutAuth.tsx` | 16 | `Inbox` |
| 21 | `src/components/profile/edit/BasicInfoTab.tsx` | 6 | `Textarea` |
| 22 | `src/components/profile/edit/BasicInfoTab.tsx` | 8 | `Save` |
| 23 | `src/components/profile/edit/BasicInfoTab.tsx` | 9 | `Upload` |
| 24 | `src/components/profile/ProfileLayoutAuth.tsx` | 6 | `useNavigate` |
| 25 | `src/components/profile/ProfileLayoutAuth.tsx` | 7 | `useLocation` |
| 26 | `src/components/profile/ProfileLayoutAuth.tsx` | 16 | `Separator` |
| 27 | `src/components/profile/ProfileLayoutAuth.tsx` | 21 | `Camera` |
| 28 | `src/components/projects/room/EscrowCard.tsx` | 5 | `useAuth` |
| 29 | `src/components/projects/room/RoomSidebar.tsx` | 5 | `Milestone` |
| 30 | `src/components/projects/room/RoomSidebar.tsx` | 7 | `EscrowInfo` |
| 31 | `src/components/projects/room/RoomSidebar.tsx` | 14 | `FileText` |
| 32 | `src/components/projects/room/RoomSidebar.tsx` | 20 | `Progress` |
| 33 | `src/pages/auth/VerifyEmail.tsx` | 5 | `ArrowLeft` |
| 34 | `src/pages/community/Knowledge.tsx` | 7 | `MessageSquare` |
| 35 | `src/pages/community/Social.tsx` | 4 | `MapPin` |
| 36 | `src/pages/explore/Projects.tsx` | 4 | `Loader2` |
| 37 | `src/pages/explore/Projects.tsx` | 9 | `cn` |
| 38 | `src/pages/explore/Talents.tsx` | 4 | `Loader2` |
| 39 | `src/pages/finance/Transactions.tsx` | 8 | `ArrowUpRight` |
| 40 | `src/pages/leaderboard/Overall.tsx` | 9 | `cn` |
| 41 | `src/pages/leaderboard/Roles.tsx` | 3 | `Users` |
| 42 | `src/pages/leaderboard/Roles.tsx` | 11 | `cn` |
| 43 | `src/pages/lobby/Browse.tsx` | 4 | `Search` |
| 44 | `src/pages/lobby/Browse.tsx` | 5 | `Filter` |
| 45 | `src/pages/lobby/Browse.tsx` | 8 | `CardContent` |
| 46 | `src/pages/lobby/Browse.tsx` | 13 | `Separator` |
| 47 | `src/pages/lobby/Create.tsx` | 4 | `Trash2` |
| 48 | `src/pages/lobby/Detail.tsx` | 5 | `ArrowLeft` |
| 49 | `src/pages/lobby/Detail.tsx` | 9 | `Separator` |
| 50 | `src/pages/messages/Inbox.tsx` | 5 | `Search` |
| 51 | `src/pages/messages/Inbox.tsx` | 6 | `Filter` |
| 52 | `src/pages/messages/Inbox.tsx` | 9 | `Separator` |
| 53 | `src/pages/messages/Notifications.tsx` | 5 | `Filter` |
| 54 | `src/pages/messages/Notifications.tsx` | 7 | `Separator` |
| 55 | `src/pages/messages/Settings.tsx` | 4 | `Separator` |
| 56 | `src/pages/messages/Threads.tsx` | 5 | `Search` |
| 57 | `src/pages/messages/Threads.tsx` | 7 | `Separator` |
| 58 | `src/pages/profile/Edit.tsx` | 11 | `Settings` |
| 59 | `src/pages/profile/Edit.tsx` | 12 | `Eye` |
| 60 | `src/pages/profile/Edit.tsx` | 14 | `Palette` |
| 61 | `src/pages/profile/Edit.tsx` | 16 | `Separator` |
| 62 | `src/pages/profile/Edit.tsx` | 19 | `cn` |
| 63 | `src/pages/profile/Kyc.tsx` | 5 | `AlertTriangle` |
| 64 | `src/pages/profile/Kyc.tsx` | 7 | `Clock` |
| 65 | `src/pages/profile/Kyc.tsx` | 12 | `Separator` |
| 66 | `src/pages/profile/Leaderboard.tsx` | 4 | `Filter` |
| 67 | `src/pages/profile/Leaderboard.tsx` | 5 | `Search` |
| 68 | `src/pages/profile/Leaderboard.tsx` | 7 | `Separator` |
| 69 | `src/pages/profile/Leaderboard.tsx` | 12 | `cn` |
| 70 | `src/pages/profile/Settings.tsx` | 7 | `Eye` |
| 71 | `src/pages/profile/Settings.tsx` | 10 | `Separator` |
| 72 | `src/pages/profile/Stats.tsx` | 5 | `Separator` |
| 73 | `src/pages/projects/Bids.tsx` | 7 | `Separator` |
| 74 | `src/pages/projects/Bids.tsx` | 12 | `cn` |
| 75 | `src/pages/projects/CreateAI.tsx` | 4 | `ArrowLeft` |
| 76 | `src/pages/projects/CreateAI.tsx` | 6 | `Loader2` |
| 77 | `src/pages/projects/CreateAI.tsx` | 10 | `Separator` |
| 78 | `src/pages/projects/Detail.tsx` | 5 | `Separator` |
| 79 | `src/pages/projects/Detail.tsx` | 10 | `cn` |
| 80 | `src/pages/projects/Room.tsx` | 10 | `cn` |
| 81 | `src/pages/projects/room/Candidates.tsx` | 4 | `Search` |
| 82 | `src/pages/projects/room/Candidates.tsx` | 5 | `Filter` |
| 83 | `src/pages/projects/room/Candidates.tsx` | 6 | `UserCheck` |
| 84 | `src/pages/projects/room/Candidates.tsx` | 7 | `UserX` |
| 85 | `src/pages/projects/room/Candidates.tsx` | 9 | `MessageSquare` |
| 86 | `src/pages/projects/room/Candidates.tsx` | 12 | `Separator` |
| 87 | `src/pages/projects/room/Candidates.tsx` | 14 | `Progress` |
| 88 | `src/pages/projects/room/Candidates.tsx` | 61 | `project` |
| 89 | `src/pages/projects/room/Contract.tsx` | 4 | `Download` |
| 90 | `src/pages/projects/room/Contract.tsx` | 7 | `Separator` |
| 91 | `src/pages/projects/room/Contract.tsx` | 12 | `cn` |
| 92 | `src/pages/projects/room/Dispute.tsx` | 5 | `AlertTriangle` |
| 93 | `src/pages/projects/room/Dispute.tsx` | 8 | `Separator` |
| 94 | `src/pages/projects/room/Dispute.tsx` | 14 | `cn` |
| 95 | `src/pages/projects/room/MediaLibrary.tsx` | 6 | `Trash2` |
| 96 | `src/pages/projects/room/Messages.tsx` | 5 | `CardContent` |
| 97 | `src/pages/projects/room/Overview.tsx` | 6 | `Progress` |
| 98 | `src/pages/projects/room/Overview.tsx` | 13 | `FileText` |
| 99 | `src/pages/projects/room/Overview.tsx` | 14 | `MessageSquare` |
| 100 | `src/pages/projects/room/Overview.tsx` | 15 | `AlertTriangle` |
| 101 | `src/pages/projects/room/Overview.tsx` | 18 | `Package` |
| 102 | `src/pages/projects/room/Overview.tsx` | 20 | `format` |
| 103 | `src/pages/projects/room/Overview.tsx` | 22 | `projectStatusLabels` |
| 104 | `src/pages/projects/room/Overview.tsx` | 23 | `MilestoneTimeline` |
| 105 | `src/pages/projects/room/Overview.tsx` | 24 | `HealthIndicators` |
| 106 | `src/pages/projects/room/Overview.tsx` | 25 | `EscrowCard` |
| 107 | `src/pages/projects/room/Overview.tsx` | 120 | `project` |
| 108 | `src/pages/projects/room/Overview.tsx` | 132 | `daysRemaining` |
| 109 | `src/pages/projects/room/Overview.tsx` | 137 | `isFreelancer` |
| 110 | `src/pages/projects/room/Settings.tsx` | 68 | `project` |
| 111 | `src/pages/projects/room/Settings.tsx` | 69 | `setMembers` |
| 112 | `src/pages/teams/Index.tsx` | 7 | `TabsContent` |
| 113 | `src/pages/teams/Manage.tsx` | 20 | `Separator` |
| 114 | `src/pages/teams/Manage.tsx` | 51 | `LobbyRoomMember` |
| 115 | `src/pages/teams/Manage.tsx` | 110 | `id` |
| 116 | `src/pages/teams/Manage.tsx` | 123 | `allReady` |

---

## C. TS6192 — 整個 import 語句都沒用到（2 個）

| # | 檔案 | 行 | 說明 |
|---|------|---|---|
| 1 | `src/pages/projects/room/Overview.tsx` | 8 | 整行 import 全未使用 |
| 2 | `src/components/ui/calendar.tsx` | — | 整行 import 全未使用 |

---

## D. TS6196 — 宣告但未使用的 type import（2 個）

| # | 檔案 | 行 | 符號 |
|---|------|---|---|
| 1 | `src/pages/projects/room/Milestones.tsx` | 8 | `Project` |
| 2 | `src/pages/projects/room/Overview.tsx` | 21 | `MilestoneStatus` |

---

## E. 真正的型別錯誤（7 個）

### E1. TS7053 — 隱式 `any` 索引存取

| # | 檔案 | 行 | 說明 |
|---|------|---|---|
| 1 | `src/pages/talents/Detail.tsx` | 109 | `any` 型別的表達式無法索引 `Record<"available" \| "busy" \| "unavailable", string>`，需要先做型別斷言或守衛 |

### E2. TS2322 — 型別不相容

| # | 檔案 | 行 | 說明 |
|---|------|---|---|
| 2 | `src/pages/talents/Index.tsx` | 180 | `role: string \| null` 不能賦值給 `role: string`（`null` 不相容） |
| 3 | `src/components/ui/form.tsx` | 132 | `ControllerProps` render prop 型別衝突（3 處，同一行） |
| 4 | `src/components/ui/form.tsx` | 132 | 同上 |
| 5 | `src/components/ui/form.tsx` | 132 | 同上 |
| 6 | `src/components/ui/calendar.tsx` | — | `DayPicker` 元件 props 型別不相容 |

### E3. TS2739 — 缺少必要屬性

| # | 檔案 | 行 | 說明 |
|---|------|---|---|
| 7 | `src/hooks/useTalents.ts` | — | 回傳物件缺少 type 定義中的必要屬性 |
