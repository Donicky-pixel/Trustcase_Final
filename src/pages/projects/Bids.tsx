import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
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
import { getProjectQuotesAPI, updateQuoteStatusAPI } from "@/api/quotes.api";

type SortOption = "newest" | "price_low" | "price_high" | "rating";

export default function ProjectBids() {
  const { id } = useParams<{ id: string }>();
  const { getToken } = useClerkAuth();
  const { toast } = useToast();
  const [bids, setBids] = useState<Bid[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<BidStatus | "all">("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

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
