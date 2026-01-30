import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { RankBadge } from "@/components/leaderboard/RankBadge";
import { Clock, CheckCircle, Star, MessageSquare, Eye, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Project, Bid, RankTier } from "@/types/projects";

// Mock bids data
const mockBids: (Bid & { freelancer: NonNullable<Bid["freelancer"]> })[] = [
  {
    id: "1",
    project_id: "1",
    freelancer_id: "f1",
    proposed_amount: 85000,
    proposed_duration_weeks: 6,
    proposal_summary: "我有 3 年電商後台開發經驗，熟悉 React、Node.js 技術棧。曾為知名電商平台開發後台系統，能確保專案品質與時程。",
    portfolio_links: ["https://github.com/example"],
    status: "pending",
    viewed_at: null,
    created_at: "2026-01-20T10:00:00Z",
    updated_at: "2026-01-20T10:00:00Z",
    freelancer: {
      display_name: "王小明",
      avatar_url: undefined,
      rank_tier: "diamond" as RankTier,
      on_time_rate: 97,
      completed_projects: 45,
    },
  },
  {
    id: "2",
    project_id: "1",
    freelancer_id: "f2",
    proposed_amount: 120000,
    proposed_duration_weeks: 5,
    proposal_summary: "我們是專業的全端開發團隊，擁有豐富的電商系統開發經驗。團隊配置完整，能快速交付高品質成果。",
    portfolio_links: [],
    status: "pending",
    viewed_at: "2026-01-21T09:00:00Z",
    created_at: "2026-01-20T14:00:00Z",
    updated_at: "2026-01-20T14:00:00Z",
    freelancer: {
      display_name: "數位工坊",
      avatar_url: undefined,
      rank_tier: "diamond" as RankTier,
      on_time_rate: 98,
      completed_projects: 128,
    },
  },
  {
    id: "3",
    project_id: "1",
    freelancer_id: "f3",
    proposed_amount: 78000,
    proposed_duration_weeks: 7,
    proposal_summary: "具備 5 年前端開發經驗，專注於使用者體驗優化。雖然報價較低，但保證品質不打折。",
    portfolio_links: [],
    status: "pending",
    viewed_at: null,
    created_at: "2026-01-21T08:00:00Z",
    updated_at: "2026-01-21T08:00:00Z",
    freelancer: {
      display_name: "李小華",
      avatar_url: undefined,
      rank_tier: "platinum" as RankTier,
      on_time_rate: 94,
      completed_projects: 23,
    },
  },
];

export default function RoomCandidates() {
  const { project } = useOutletContext<{ project: Project }>();
  const [bids] = useState(mockBids);
  const [filterType, setFilterType] = useState<"all" | "solo" | "team">("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [selectedBid, setSelectedBid] = useState<typeof mockBids[0] | null>(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  // Filter bids
  const filteredBids = bids.filter((bid) => {
    if (filterType === "all") return true;
    // For demo, assume team if completed_projects > 50
    const isTeam = (bid.freelancer.completed_projects || 0) > 50;
    return filterType === "team" ? isTeam : !isTeam;
  });

  const handleSelectBid = (bid: typeof mockBids[0]) => {
    setSelectedBid(bid);
    setConfirmModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">收到的投標</h2>
          <p className="text-sm text-gray-500">共 {bids.length} 個投標</p>
        </div>
        <div className="flex items-center gap-3">
          <Tabs value={filterType} onValueChange={(v) => setFilterType(v as any)}>
            <TabsList>
              <TabsTrigger value="all">全部</TabsTrigger>
              <TabsTrigger value="solo">Solo</TabsTrigger>
              <TabsTrigger value="team">Team</TabsTrigger>
            </TabsList>
          </Tabs>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">推薦度</SelectItem>
              <SelectItem value="price_low">價格低→高</SelectItem>
              <SelectItem value="price_high">價格高→低</SelectItem>
              <SelectItem value="rank">牌位</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bid List */}
      <div className="space-y-4">
        {filteredBids.map((bid) => (
          <Card key={bid.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                {/* Freelancer Info */}
                <div className="flex items-start gap-3 flex-1">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={bid.freelancer.avatar_url} />
                    <AvatarFallback className="bg-primary-100 text-primary-600">
                      {bid.freelancer.display_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-gray-900">
                        {bid.freelancer.display_name}
                      </span>
                      <RankBadge rank={bid.freelancer.rank_tier || "iron"} />
                      {(bid.freelancer.completed_projects || 0) > 50 && (
                        <Badge variant="outline" className="text-xs">Team</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {bid.proposal_summary}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        準時率 {bid.freelancer.on_time_rate}%
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        完成專案 {bid.freelancer.completed_projects}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bid Details */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 lg:w-48">
                  <div className="text-right">
                    <p className="text-lg font-semibold text-primary-600">
                      NT$ {bid.proposed_amount.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">
                      工期 {bid.proposed_duration_weeks} 週
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      詳情
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="w-4 h-4 mr-1" />
                      訊息
                    </Button>
                    <Button size="sm" onClick={() => handleSelectBid(bid)}>
                      <UserCheck className="w-4 h-4 mr-1" />
                      選定
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">投標比較</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-3 font-medium text-gray-500"></th>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <th key={bid.id} className="text-center py-2 px-3 font-medium text-gray-900">
                      {bid.freelancer.display_name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-2 px-3 text-gray-500">報價</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3 font-medium">
                      ${bid.proposed_amount.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-3 text-gray-500">工期</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3">
                      {bid.proposed_duration_weeks} 週
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-3 text-gray-500">牌位</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3">
                      <RankBadge rank={bid.freelancer.rank_tier || "iron"} size="sm" />
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-3 text-gray-500">準時率</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3">
                      {bid.freelancer.on_time_rate}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-3 text-gray-500">完成專案</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3">
                      {bid.freelancer.completed_projects}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Confirm Selection Modal */}
      <Dialog open={confirmModalOpen} onOpenChange={setConfirmModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>確認選定此投標？</DialogTitle>
          </DialogHeader>
          {selectedBid && (
            <div className="py-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary-100 text-primary-600">
                    {selectedBid.freelancer.display_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedBid.freelancer.display_name}</p>
                  <p className="text-sm text-gray-500">
                    NT$ {selectedBid.proposed_amount.toLocaleString()} / {selectedBid.proposed_duration_weeks} 週
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                選定後將進入合約簽署階段，請確認您已與接案者溝通清楚專案細節。
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmModalOpen(false)}>
              取消
            </Button>
            <Button onClick={() => setConfirmModalOpen(false)}>
              確認選定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
