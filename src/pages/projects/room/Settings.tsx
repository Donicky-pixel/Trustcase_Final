import { useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import { cancelProjectAPI } from "@/components/projects/projects.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  Users, 
  Bell, 
  Download, 
  Archive, 
  XCircle, 
  Plus, 
  Mail 
} from "lucide-react"; // 已移除 Trash2
import type { Project } from "@/types/projects";

interface ProjectMember {
  id: string;
  display_name: string;
  avatar_url?: string;
  role: "owner" | "executor" | "collaborator";
  email: string;
}

// 專案成員（未來串接後端 API）
const EMPTY_MEMBERS: ProjectMember[] = [];

const roleLabels = {
  owner: "管理者",
  executor: "執行者",
  collaborator: "協作者",
};

export default function RoomSettings() {
  const { project } = useOutletContext<{ project: Project }>();
  const [members, setMembers] = useState(EMPTY_MEMBERS);
  const [isCancelling, setIsCancelling] = useState(false);
  const { getToken } = useClerkAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState({
    milestone_status: true,
    new_message: true,
    payment: true,
    deadline_reminder: true,
  });
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  // 已移除 handleRemoveMember 函式

  const handleCancelProject = async () => {
    setIsCancelling(true);
    try {
      const token = await getToken();
      await cancelProjectAPI(project.id, token);
      setCancelDialogOpen(false);
      navigate("/projects/mine");
    } catch (err: any) {
      console.error("取消專案失敗", err);
      alert(err?.response?.data?.detail || "取消專案失敗，請重試");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleInvite = () => {
    if (!inviteEmail.trim()) return;
    // Mock invite
    setInviteModalOpen(false);
    setInviteEmail("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">專案設定</h2>
        <p className="text-sm text-gray-500">管理成員、通知與專案操作</p>
      </div>

      {/* Member Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4" />
              成員管理
            </CardTitle>
            <Button size="sm" onClick={() => setInviteModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1" />
              邀請協作者
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={member.avatar_url} />
                    <AvatarFallback className="bg-primary-100 text-primary-600">
                      {member.display_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-gray-900">{member.display_name}</p>
                    <p className="text-xs text-gray-500">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">
                    {roleLabels[member.role]}
                  </span>
                  {/* ✅ 已移除 member.role !== "owner" 的垃圾桶按鈕 */}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="w-4 h-4" />
            通知設定
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="notify-milestone" className="flex flex-col">
              <span>里程碑狀態變更</span>
              <span className="text-xs text-gray-500 font-normal">
                當里程碑狀態更新時通知
              </span>
            </Label>
            <Switch
              id="notify-milestone"
              checked={notifications.milestone_status}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, milestone_status: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <Label htmlFor="notify-message" className="flex flex-col">
              <span>收到新訊息</span>
              <span className="text-xs text-gray-500 font-normal">
                當專案討論區有新訊息時通知
              </span>
            </Label>
            <Switch
              id="notify-message"
              checked={notifications.new_message}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, new_message: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <Label htmlFor="notify-payment" className="flex flex-col">
              <span>付款/收款通知</span>
              <span className="text-xs text-gray-500 font-normal">
                當有付款或收款時通知
              </span>
            </Label>
            <Switch
              id="notify-payment"
              checked={notifications.payment}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, payment: checked })
              }
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <Label htmlFor="notify-deadline" className="flex flex-col">
              <span>即將到期提醒</span>
              <span className="text-xs text-gray-500 font-normal">
                截止日前 3 天發送提醒
              </span>
            </Label>
            <Switch
              id="notify-deadline"
              checked={notifications.deadline_reminder}
              onCheckedChange={(checked) =>
                setNotifications({ ...notifications, deadline_reminder: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Project Operations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">專案操作</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Download className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">匯出專案資料</p>
                <p className="text-xs text-gray-500">下載專案所有資料與檔案</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              匯出
            </Button>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Archive className="w-5 h-5 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">封存專案</p>
                <p className="text-xs text-gray-500">將專案移至封存區（可恢復）</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              封存
            </Button>
          </div>

          <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
            <div className="flex items-center gap-3">
              <XCircle className="w-5 h-5 text-red-400" />
              <div>
                <p className="font-medium text-gray-900">取消專案</p>
                <p className="text-xs text-gray-500">
                  申請取消專案（需雙方同意或進入爭議流程）
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 border-red-200 hover:bg-red-100"
              onClick={() => setCancelDialogOpen(true)}
            >
              申請取消
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Invite Collaborator Modal */}
      <Dialog open={inviteModalOpen} onOpenChange={setInviteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>邀請協作者</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-gray-600">
              輸入對方的電子郵件地址，發送邀請加入專案。
            </p>
            <div>
              <Label className="mb-2 block">電子郵件</Label>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="example@email.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleInvite} disabled={!inviteEmail.trim()}>
              <Mail className="w-4 h-4 mr-1" />
              發送邀請
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Project Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>確定要申請取消專案嗎？</AlertDialogTitle>
            <AlertDialogHeader>
              <AlertDialogDescription>
                取消專案需要對方同意，若對方不同意將進入爭議處理流程。
                已完成的里程碑款項將正常放款，未完成部分將依協議處理。
              </AlertDialogDescription>
            </AlertDialogHeader>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>返回</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={handleCancelProject} disabled={isCancelling}>
              {isCancelling ? "處理中..." : "確認申請取消"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}