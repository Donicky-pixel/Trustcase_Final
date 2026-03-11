import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
<<<<<<< HEAD
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
=======
>>>>>>> origin/trustcase_dev_v2
import { ProjectsLayout } from "@/components/projects/ProjectsLayout";
import { BidCard } from "@/components/projects/BidCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChevronRight,
  ArrowLeft,
  Filter,
  Users,
} from "lucide-react";
import type { Bid, BidStatus } from "@/types/projects";
import { bidStatusLabels } from "@/types/projects";
import { useToast } from "@/hooks/use-toast";
<<<<<<< HEAD
import { getProjectQuotesAPI, updateQuoteStatusAPI } from "@/api/quotes.api";
=======

// Mock data
const mockBids: Bid[] = [
  {
    id: "b1",
    project_id: "1",
    freelancer_id: "f1",
    proposed_amount: 95000,
    proposed_duration_weeks: 5,
    proposal_summary:
      "我有超過 5 年的電商系統開發經驗，曾為多家中大型企業建構後台管理系統。熟悉 React + Node.js 技術棧，能確保程式碼品質與系統穩定性。我會按照里程碑進度定期回報，並提供完整的技術文件。",
    portfolio_links: ["https://portfolio.example.com/project1"],
    status: "pending",
    viewed_at: null,
    created_at: "2026-01-29T10:00:00Z",
    updated_at: "2026-01-29T10:00:00Z",
    freelancer: {
      display_name: "Alex Chen",
      avatar_url: null,
      rank_tier: "gold",
      on_time_rate: 0.95,
      completed_projects: 28,
    },
  },
  {
    id: "b2",
    project_id: "1",
    freelancer_id: "f2",
    proposed_amount: 110000,
    proposed_duration_weeks: 6,
    proposal_summary:
      "專精於企業級電商解決方案，具備完整的前後端開發能力。過去參與過數十個電商專案，包含庫存管理、訂單處理、多語系等功能。我的優勢是能快速理解需求並提供最佳技術方案。",
    portfolio_links: ["https://github.com/example/demo"],
    status: "shortlisted",
    viewed_at: "2026-01-30T09:00:00Z",
    created_at: "2026-01-29T14:00:00Z",
    updated_at: "2026-01-30T09:00:00Z",
    freelancer: {
      display_name: "Sarah Lin",
      avatar_url: null,
      rank_tier: "platinum",
      on_time_rate: 0.98,
      completed_projects: 45,
    },
  },
  {
    id: "b3",
    project_id: "1",
    freelancer_id: "f3",
    proposed_amount: 85000,
    proposed_duration_weeks: 7,
    proposal_summary:
      "雖然報價較低，但我保證會以高品質交付。我是全端開發者，擅長 React 和 PostgreSQL。會根據需求文件制定詳細的開發計畫，並確保每個里程碑按時完成。",
    portfolio_links: null,
    status: "pending",
    viewed_at: "2026-01-30T10:00:00Z",
    created_at: "2026-01-30T08:00:00Z",
    updated_at: "2026-01-30T08:00:00Z",
    freelancer: {
      display_name: "Mike Wang",
      avatar_url: null,
      rank_tier: "silver",
      on_time_rate: 0.88,
      completed_projects: 12,
    },
  },
  {
    id: "b4",
    project_id: "1",
    freelancer_id: "f4",
    proposed_amount: 100000,
    proposed_duration_weeks: 6,
    proposal_summary:
      "我是資深全端工程師，專注於 React 生態系與現代化後端架構。我會提供詳細的技術規格文件、完整的測試覆蓋率，以及清晰的程式碼註解。期待與您合作！",
    portfolio_links: ["https://portfolio.example.com/ecommerce"],
    status: "rejected",
    viewed_at: "2026-01-29T16:00:00Z",
    created_at: "2026-01-29T11:00:00Z",
    updated_at: "2026-01-29T18:00:00Z",
    freelancer: {
      display_name: "Emily Huang",
      avatar_url: null,
      rank_tier: "gold",
      on_time_rate: 0.92,
      completed_projects: 22,
    },
  },
  {
    id: "b5",
    project_id: "1",
    freelancer_id: "f5",
    proposed_amount: 115000,
    proposed_duration_weeks: 5,
    proposal_summary:
      "我帶領一個小型開發團隊，可以同時處理前端、後端和 DevOps 工作。我們有豐富的電商後台經驗，能在 5 週內高品質交付。報價包含後續一個月的維護服務。",
    portfolio_links: ["https://team-portfolio.example.com"],
    status: "pending",
    viewed_at: null,
    created_at: "2026-01-30T12:00:00Z",
    updated_at: "2026-01-30T12:00:00Z",
    freelancer: {
      display_name: "David Liu",
      avatar_url: null,
      rank_tier: "diamond",
      on_time_rate: 0.99,
      completed_projects: 67,
    },
  },
];

const projectTitle = "電商後台管理系統開發";
>>>>>>> origin/trustcase_dev_v2

type SortOption = "newest" | "price_low" | "price_high" | "rating";

export default function ProjectBids() {
  const { id } = useParams<{ id: string }>();
<<<<<<< HEAD
  const { getToken } = useClerkAuth();
=======
>>>>>>> origin/trustcase_dev_v2
  const { toast } = useToast();
  const [bids, setBids] = useState<Bid[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<BidStatus | "all">("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

<<<<<<< HEAD
  const fetchBids = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const token = await getToken();
      const data = await getProjectQuotesAPI(id, token);
      const mapped: Bid[] = (data || []).map((q: any) => ({
        id: q.id,
        project_id: q.project_id,
        freelancer_id: q.freelancer_id,
        proposed_amount: q.full_project_amount,
        proposed_duration_weeks: Math.round((q.full_project_duration_days || 0) / 7),
        proposal_summary: q.cover_letter || "",
        portfolio_links: null,
        status: q.status as BidStatus,
        viewed_at: q.viewed_at || null,
        created_at: q.created_at,
        updated_at: q.updated_at || q.created_at,
        freelancer: q.freelancer ? {
          display_name: q.freelancer.display_name,
          avatar_url: q.freelancer.avatar_url,
        } : undefined,
      }));
      setBids(mapped);
    } catch (err: any) {
      console.error("Failed to fetch bids:", err);
      toast({ title: "載入投標失敗", description: err?.response?.data?.detail || "請稍後再試", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    document.title = `投標列表 - TrustCase`;
    fetchBids();
  }, [id]);

  const handleStatusUpdate = async (bidId: string, status: string, successMsg: string) => {
    if (!id) return;
    try {
      const token = await getToken();
      await updateQuoteStatusAPI(id, bidId, status, token);
      setBids((prev) =>
        prev.map((b) =>
          b.id === bidId ? { ...b, status: status as BidStatus } : b
        )
      );
      toast({ title: successMsg });
    } catch (err: any) {
      console.error(`Update quote status failed (${status}):`, err);
      toast({ title: "操作失敗", description: err?.response?.data?.detail || "請稍後再試", variant: "destructive" });
    }
  };

  const handleAccept = (bidId: string) => handleStatusUpdate(bidId, "accepted", "已接受投標！將進入簽約流程");
  const handleReject = (bidId: string) => handleStatusUpdate(bidId, "rejected", "已拒絕投標");
  const handleShortlist = (bidId: string) => handleStatusUpdate(bidId, "shortlisted", "已加入候選名單");
=======
  useEffect(() => {
    document.title = `投標列表 - ${projectTitle} - TrustCase`;

    const timer = setTimeout(() => {
      setBids(mockBids);
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [id]);

  const handleAccept = (bidId: string) => {
    setBids((prev) =>
      prev.map((b) =>
        b.id === bidId ? { ...b, status: "accepted" as BidStatus } : b
      )
    );
    toast({ title: "已接受投標！將進入簽約流程" });
  };

  const handleReject = (bidId: string) => {
    setBids((prev) =>
      prev.map((b) =>
        b.id === bidId ? { ...b, status: "rejected" as BidStatus } : b
      )
    );
    toast({ title: "已拒絕投標" });
  };

  const handleShortlist = (bidId: string) => {
    setBids((prev) =>
      prev.map((b) =>
        b.id === bidId ? { ...b, status: "shortlisted" as BidStatus } : b
      )
    );
    toast({ title: "已加入候選名單" });
  };
>>>>>>> origin/trustcase_dev_v2

  // Filter and sort
  const filteredBids = bids
    .filter((b) => statusFilter === "all" || b.status === statusFilter)
    .sort((a, b) => {
      switch (sortBy) {
        case "price_low":
          return a.proposed_amount - b.proposed_amount;
        case "price_high":
          return b.proposed_amount - a.proposed_amount;
        case "rating":
          return (
            (b.freelancer?.completed_projects || 0) -
            (a.freelancer?.completed_projects || 0)
          );
        case "newest":
        default:
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
      }
    });

  const pendingCount = bids.filter((b) => b.status === "pending").length;
  const shortlistedCount = bids.filter((b) => b.status === "shortlisted").length;

  return (
    <ProjectsLayout>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/projects/mine" className="hover:text-primary-600">
          我的案件
        </Link>
        <ChevronRight className="w-4 h-4" />
        <Link to={`/projects/${id}`} className="hover:text-primary-600 truncate max-w-[150px]">
          {projectTitle}
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-900">投標列表</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to={`/projects/${id}`}
              className="text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">投標列表</h1>
          </div>
          <p className="text-gray-500 text-sm ml-7">
            共 {bids.length} 個投標 · {pendingCount} 個待審核 · {shortlistedCount} 個入選
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
          >
            <SelectTrigger className="w-32">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="狀態" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部狀態</SelectItem>
              {Object.entries(bidStatusLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as SortOption)}
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="排序" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">最新投標</SelectItem>
              <SelectItem value="price_low">報價低到高</SelectItem>
              <SelectItem value="price_high">報價高到低</SelectItem>
              <SelectItem value="rating">評價最高</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bid List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-border rounded-lg p-5">
              <div className="flex items-start gap-4">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-5 w-32 mb-2" />
                  <Skeleton className="h-4 w-48 mb-3" />
                  <Skeleton className="h-16 w-full mb-3" />
                  <div className="flex gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredBids.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-lg">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">
            {statusFilter === "all"
              ? "還沒有人投標此案件"
              : `沒有${bidStatusLabels[statusFilter as BidStatus]}的投標`}
          </p>
          <p className="text-sm text-gray-400">
            案件發布後，有興趣的接案者會在這裡提交投標
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBids.map((bid) => (
            <BidCard
              key={bid.id}
              bid={bid}
              isClientView={true}
              onAccept={() => handleAccept(bid.id)}
              onReject={() => handleReject(bid.id)}
              onShortlist={() => handleShortlist(bid.id)}
            />
          ))}
        </div>
      )}
    </ProjectsLayout>
  );
}
