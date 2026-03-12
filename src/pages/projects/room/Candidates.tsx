import { useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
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
import { Clock, CheckCircle, Star, MessageSquare, Eye, UserCheck, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Project, Bid, RankTier } from "@/types/projects";
import { useQuoteMutation } from "@/hooks/useQuoteMutation";
import { getProjectQuotesAPI } from "@/api/quotes.api";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export default function RoomCandidates() {
  const { project } = useOutletContext<{ project: Project }>();
  const [bids, setBids] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<"all" | "solo" | "team">("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [selectedBid, setSelectedBid] = useState<any | null>(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const { updateStatus, isUpdating } = useQuoteMutation(project.id);
  const { getToken } = useClerkAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    let isMounted = true;
    const fetchQuotes = async () => {
      try {
        const token = await getToken();
        const data = await getProjectQuotesAPI(project.id, token);
        if (isMounted) setBids(data || []);
      } catch (err) {
        console.error("Failed to load quotes:", err);
        if (isMounted) toast({ title: "無法載入投標資料", variant: "destructive" });
      }
    };
    if (project?.id) fetchQuotes();
    return () => { isMounted = false; };
  }, [project?.id, getToken, toast]);

  // Filter bids
  const filteredBids = bids.filter((bid) => {
    // 隱藏已撤回的投標
    if (bid.status === 'withdrawn') return false;
    if (filterType === "all") return true;
    // Fallbacks if freelancer metadata is missing
    const completed = bid.freelancer?.completed_projects || 0;
    const isTeam = completed > 50;
    return filterType === "team" ? isTeam : !isTeam;
  });

  const handleSelectBid = (bid: any) => {
    setSelectedBid(bid);
    setConfirmModalOpen(true);
  };

  const handleRejectBid = async (bid: any) => {
    const success = await updateStatus(bid.id, 'rejected');
    if (success) {
      setBids(prev => prev.map(b => b.id === bid.id ? { ...b, status: 'rejected' } : b));
    }
  };

  const handleConfirmSelect = async () => {
    if (!selectedBid) return;
    const success = await updateStatus(selectedBid.id, 'shortlisted');
    if (success) {
      setBids(prev => prev.map(b => b.id === selectedBid.id ? { ...b, status: 'shortlisted' } : b));
      setConfirmModalOpen(false);
    }
  };

  const handleAcceptBid = (bid: any) => {
    setSelectedBid(bid);
    setAcceptModalOpen(true);
  };

  const handleConfirmAccept = async () => {
    if (!selectedBid) return;
    const success = await updateStatus(selectedBid.id, 'accepted');
    if (success) {
      setBids(prev => prev.map(b => b.id === selectedBid.id ? { ...b, status: 'accepted' } : b));
      setAcceptModalOpen(false);
    }
  };

  const handleCancelShortlist = async (bid: any) => {
    const success = await updateStatus(bid.id, 'viewed');
    if (success) {
      setBids(prev => prev.map(b => b.id === bid.id ? { ...b, status: 'viewed' } : b));
      toast({ title: "已取消選定" });
    }
  };

  const handleViewDetails = async (bid: any) => {
    if (bid.status === 'submitted' || bid.status === 'pending') {
      const success = await updateStatus(bid.id, 'viewed', { showMessage: false });
      if (success) {
        setBids(prev => prev.map(b => b.id === bid.id ? { ...b, status: 'viewed' } : b));
      }
    }
    // TO DO: show details modal
    setSelectedBid(bid);
    setDetailModalOpen(true);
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
                    <AvatarImage src={bid.freelancer?.avatar_url} />
                    <AvatarFallback className="bg-primary-100 text-primary-600">
                      {bid.freelancer?.display_name?.[0] || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-gray-900">
                        {bid.freelancer?.display_name || "未知接案者"}
                      </span>
                      <RankBadge rank={bid.freelancer?.rank_tier || "iron"} />
                      {(bid.freelancer?.completed_projects || 0) > 50 && (
                        <Badge variant="outline" className="text-xs">Team</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {bid.cover_letter}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        準時率 {bid.freelancer?.on_time_rate || 100}%
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        完成專案 {bid.freelancer?.completed_projects || 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bid Details */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 lg:w-48">
                  <div className="text-right">
                    <p className="text-lg font-semibold text-primary-600">
                      NT$ {bid.full_project_amount?.toLocaleString() || 0}
                    </p>
                    <p className="text-sm text-gray-500">
                      工期 {Math.ceil((bid.full_project_duration_days || 0) / 7)} 週
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleViewDetails(bid)}>
                      <Eye className="w-4 h-4 mr-1" />
                      詳情
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => navigate(`/projects/${project.id}/room/messages`)}>
                      <MessageSquare className="w-4 h-4 mr-1" />
                      訊息
                    </Button>

                    {bid.status !== 'rejected' && bid.status !== 'shortlisted' && bid.status !== 'accepted' && bid.status !== 'withdrawn' && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                        onClick={() => handleRejectBid(bid)}
                        disabled={isUpdating}
                      >
                        拒絕報價
                      </Button>
                    )}

                    {bid.status !== 'shortlisted' && bid.status !== 'accepted' && bid.status !== 'rejected' && bid.status !== 'withdrawn' && (
                      <Button size="sm" onClick={() => handleSelectBid(bid)} disabled={isUpdating}>
                        <UserCheck className="w-4 h-4 mr-1" />
                        選定
                      </Button>
                    )}

                    {bid.status === 'shortlisted' && (
                      <>
                        <Badge variant="secondary" className="bg-primary-50 text-primary-700 hover:bg-primary-50">已選定</Badge>
                        <Button size="sm" variant="outline" onClick={() => handleCancelShortlist(bid)} disabled={isUpdating}>
                          <Undo2 className="w-4 h-4 mr-1" />
                          取消選定
                        </Button>
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => handleAcceptBid(bid)} disabled={isUpdating}>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          接受投標
                        </Button>
                      </>
                    )}
                    {bid.status === 'accepted' && (
                      <Badge variant="secondary" className="bg-green-50 text-green-700 hover:bg-green-50">已接受</Badge>
                    )}
                    {bid.status === 'rejected' && (
                      <Badge variant="secondary" className="bg-red-50 text-red-700 hover:bg-red-50">已拒絕</Badge>
                    )}
                    {bid.status === 'withdrawn' && (
                      <Badge variant="secondary" className="bg-gray-100 text-gray-500 hover:bg-gray-100">已撤回</Badge>
                    )}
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
                      {bid.freelancer?.display_name || "未知"}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-2 px-3 text-gray-500">報價</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3 font-medium">
                      ${bid.full_project_amount?.toLocaleString() || 0}
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-3 text-gray-500">工期</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3">
                      {Math.ceil((bid.full_project_duration_days || 0) / 7)} 週
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-3 text-gray-500">牌位</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3">
                      <RankBadge rank={bid.freelancer?.rank_tier || "iron"} size="sm" />
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="py-2 px-3 text-gray-500">準時率</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3">
                      {bid.freelancer?.on_time_rate || 100}%
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-3 text-gray-500">完成專案</td>
                  {filteredBids.slice(0, 3).map((bid) => (
                    <td key={bid.id} className="text-center py-2 px-3">
                      {bid.freelancer?.completed_projects || 0}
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
                    {selectedBid.freelancer?.display_name?.[0] || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedBid.freelancer?.display_name || "未知"}</p>
                  <p className="text-sm text-gray-500">
                    NT$ {selectedBid.full_project_amount?.toLocaleString()} / {Math.ceil((selectedBid.full_project_duration_days || 0) / 7)} 週
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                選定後將進入合約簽署階段，請確認您已與接案者溝通清楚專案細節。
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmModalOpen(false)} disabled={isUpdating}>
              取消
            </Button>
            <Button onClick={handleConfirmSelect} disabled={isUpdating}>
              {isUpdating ? "處理中..." : "確認選定"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Accept Modal */}
      <Dialog open={acceptModalOpen} onOpenChange={setAcceptModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>確認接受此投標？</DialogTitle>
          </DialogHeader>
          {selectedBid && (
            <div className="py-4">
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary-100 text-primary-600">
                    {selectedBid.freelancer?.display_name?.[0] || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedBid.freelancer?.display_name || "未知"}</p>
                  <p className="text-sm text-gray-500">
                    NT$ {selectedBid.full_project_amount?.toLocaleString()} / {Math.ceil((selectedBid.full_project_duration_days || 0) / 7)} 週
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                接受後專案將正式啟動，報價金額 <span className="font-semibold">NT$ {selectedBid.full_project_amount?.toLocaleString()}</span> 將設為專案總額，此操作無法撤銷。
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAcceptModalOpen(false)} disabled={isUpdating}>
              取消
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleConfirmAccept} disabled={isUpdating}>
              {isUpdating ? "處理中..." : "確認接受"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bid Detail Modal */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>投標詳情</DialogTitle>
          </DialogHeader>
          {selectedBid && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">投標者</p>
                  <p className="font-medium">{selectedBid.freelancer?.display_name || selectedBid.freelancer_name || "匿名"}</p>
                </div>
                <div>
                  <p className="text-gray-500">狀態</p>
                  <p className="font-medium">{selectedBid.status}</p>
                </div>
                <div>
                  <p className="text-gray-500">報價金額</p>
                  <p className="font-medium text-primary-600">NT$ {selectedBid.full_project_amount?.toLocaleString() || "-"}</p>
                </div>
                <div>
                  <p className="text-gray-500">預計工期</p>
                  <p className="font-medium">{selectedBid.full_project_duration_days ? `${Math.ceil(selectedBid.full_project_duration_days / 7)} 週` : "-"}</p>
                </div>
              </div>
              {selectedBid.cover_letter && (
                <div>
                  <p className="text-gray-500 text-sm mb-1">自我介紹 / 提案說明</p>
                  <div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {selectedBid.cover_letter}
                  </div>
                </div>
              )}
              {selectedBid.summary && (
                <div>
                  <p className="text-gray-500 text-sm mb-1">摘要</p>
                  <div className="p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap">
                    {selectedBid.summary}
                  </div>
                </div>
              )}
              <p className="text-xs text-gray-400">投標時間：{selectedBid.created_at ? new Date(selectedBid.created_at).toLocaleString("zh-TW") : "-"}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailModalOpen(false)}>關閉</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
