import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  CheckCircle2,
  Clock,
  Upload,
  MessageSquare,
  AlertCircle,
  FileCheck,
  X,
  Shield,
  Wallet
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useNotifications } from '@/contexts/NotificationContext';
import { mockContract, mockClient, mockFreelancer, Milestone } from '@/lib/mockData';
import { ChatRoom } from '@/components/messages/ChatRoom';
import { toast } from 'sonner';

const statusConfig = {
  pending: {
    bg: 'bg-status-pending-bg',
    text: 'text-status-pending',
    label: '待入金',
  },
  funded: {
    bg: 'bg-status-funded-bg',
    text: 'text-status-funded',
    label: '已託管',
  },
  submitted: {
    bg: 'bg-status-submitted-bg',
    text: 'text-status-submitted',
    label: '驗收中',
  },
  released: {
    bg: 'bg-status-released-bg',
    text: 'text-status-released',
    label: '已撥款',
  },
};

// Initial milestones with all status examples for testing
const initialMilestones: Milestone[] = [
  {
    id: 'milestone-1',
    description: 'UI/UX 設計稿交付',
    dueDate: '2024-02-05',
    amount: 30000,
    status: 'released',
  },
  {
    id: 'milestone-2',
    description: '前端開發完成',
    dueDate: '2024-02-20',
    amount: 50000,
    status: 'submitted',
  },
  {
    id: 'milestone-3',
    description: '後端 API 開發完成',
    dueDate: '2024-03-05',
    amount: 45000,
    status: 'funded',
  },
  {
    id: 'milestone-4',
    description: '系統整合與上線',
    dueDate: '2024-03-15',
    amount: 25000,
    status: 'pending',
  },
];

export function ContractRoom() {
  const navigate = useNavigate();
  const { triggerMilestoneNotification } = useNotifications();
  
  // Test toggle for switching between client and freelancer view
  const [viewAsClient, setViewAsClient] = useState(true);
  const currentRole = viewAsClient ? 'client' : 'freelancer';
  
  const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [fundDialogOpen, setFundDialogOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [deliveryNote, setDeliveryNote] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  
  const completedAmount = milestones
    .filter(m => m.status === 'released')
    .reduce((sum, m) => sum + m.amount, 0);
  
  const progressPercent = (completedAmount / mockContract.totalBudget) * 100;

  const handleSubmitWork = () => {
    if (selectedMilestone) {
      setMilestones(prev => prev.map(m => 
        m.id === selectedMilestone.id ? { ...m, status: 'submitted' as const } : m
      ));
      triggerMilestoneNotification(selectedMilestone.description, 'submitted');
      toast.success('交付檔案已上傳', {
        description: `「${selectedMilestone.description}」已提交，等待雇主驗收`,
      });
      setSubmitDialogOpen(false);
      setSelectedMilestone(null);
      setDeliveryNote('');
    }
  };

  const handleApproveRelease = () => {
    if (selectedMilestone) {
      setMilestones(prev => prev.map(m => 
        m.id === selectedMilestone.id ? { ...m, status: 'released' as const } : m
      ));
      triggerMilestoneNotification(selectedMilestone.description, 'released');
      toast.success('款項已撥付', {
        description: `「${selectedMilestone.description}」款項已成功撥付給接案者`,
      });
      setApproveDialogOpen(false);
      setSelectedMilestone(null);
    }
  };

  const handleFundMilestone = () => {
    if (selectedMilestone) {
      setMilestones(prev => prev.map(m => 
        m.id === selectedMilestone.id ? { ...m, status: 'funded' as const } : m
      ));
      triggerMilestoneNotification(selectedMilestone.description, 'funded');
      toast.success('資金已託管', {
        description: `「${selectedMilestone.description}」款項已安全託管至平台`,
      });
      setFundDialogOpen(false);
      setSelectedMilestone(null);
    }
  };

  const otherParty = currentRole === 'client' ? mockFreelancer : mockClient;

  // Helper function to render action based on role and status
  const renderMilestoneAction = (milestone: Milestone) => {
    const isClient = currentRole === 'client';
    const isFreelancer = currentRole === 'freelancer';

    // Client actions
    if (isClient) {
      if (milestone.status === 'pending') {
        return (
          <Dialog open={fundDialogOpen && selectedMilestone?.id === milestone.id} onOpenChange={setFundDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="sm" 
                onClick={() => setSelectedMilestone(milestone)}
                className="gap-2"
              >
                <Wallet className="w-4 h-4" />
                立即託管入金
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>確認託管入金</DialogTitle>
                <DialogDescription>
                  為「{milestone.description}」進行資金託管
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <span>託管金額</span>
                  <span className="text-xl font-bold text-primary">
                    NT$ {milestone.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-status-funded-bg rounded-lg">
                  <Shield className="w-4 h-4 text-status-funded" />
                  <span className="text-sm text-status-funded">
                    資金將安全託管於平台，待驗收通過後撥付
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setFundDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleFundMilestone} className="gap-2">
                  <Wallet className="w-4 h-4" />
                  確認託管
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        );
      }
      
      if (milestone.status === 'funded') {
        return (
          <Badge variant="outline" className="gap-1 bg-status-funded-bg text-status-funded border-status-funded/30">
            <Shield className="w-3 h-3" />
            資金安全託管中
          </Badge>
        );
      }
      
      if (milestone.status === 'submitted') {
        return (
          <Dialog open={approveDialogOpen && selectedMilestone?.id === milestone.id} onOpenChange={setApproveDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="sm" 
                onClick={() => setSelectedMilestone(milestone)}
                className="gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                驗收並撥款
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>確認驗收並撥款</DialogTitle>
                <DialogDescription>
                  請確認您已驗收「{milestone.description}」的交付成果
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <span>撥款金額</span>
                  <span className="text-xl font-bold text-primary">
                    NT$ {milestone.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-status-released-bg rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-status-released" />
                  <span className="text-sm text-status-released">
                    確認後款項將立即撥付給接案者
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setApproveDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleApproveRelease} className="gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  確認撥款
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        );
      }
      
      if (milestone.status === 'released') {
        return (
          <span className="text-sm text-muted-foreground flex items-center gap-1 justify-end">
            <CheckCircle2 className="w-4 h-4 text-status-released" />
            已完成
          </span>
        );
      }
    }

    // Freelancer actions
    if (isFreelancer) {
      if (milestone.status === 'pending') {
        return (
          <Button size="sm" variant="outline" disabled className="gap-2">
            <Clock className="w-4 h-4" />
            等待雇主入金
          </Button>
        );
      }
      
      if (milestone.status === 'funded') {
        return (
          <Dialog open={submitDialogOpen && selectedMilestone?.id === milestone.id} onOpenChange={setSubmitDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="sm" 
                onClick={() => setSelectedMilestone(milestone)}
                className="gap-2"
              >
                <Upload className="w-4 h-4" />
                上傳交付檔案
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>上傳交付檔案</DialogTitle>
                <DialogDescription>
                  {milestone.description}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>交付說明</Label>
                  <Textarea 
                    placeholder="描述您完成的工作內容、交付物連結等..."
                    className="min-h-[100px]"
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                  <AlertCircle className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    提交後，雇主將審核您的交付成果
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSubmitDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleSubmitWork} className="gap-2">
                  <Upload className="w-4 h-4" />
                  確認提交
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        );
      }
      
      if (milestone.status === 'submitted') {
        return (
          <Badge variant="outline" className="gap-1 bg-status-submitted-bg text-status-submitted border-status-submitted/30">
            <Clock className="w-3 h-3" />
            等待雇主驗收
          </Badge>
        );
      }
      
      if (milestone.status === 'released') {
        return (
          <Badge variant="outline" className="gap-1 bg-status-released-bg text-status-released border-status-released/30">
            <CheckCircle2 className="w-3 h-3" />
            款項已入帳
          </Badge>
        );
      }
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-secondary/20 py-8">
      <div className="container-main max-w-5xl">
        {/* Role Toggle for Testing */}
        <Card className="mb-6 border-dashed border-2 border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">測試模式：切換檢視角色</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-sm font-medium ${!viewAsClient ? 'text-primary' : 'text-muted-foreground'}`}>
                  接案者
                </span>
                <Switch 
                  checked={viewAsClient} 
                  onCheckedChange={setViewAsClient}
                />
                <span className={`text-sm font-medium ${viewAsClient ? 'text-primary' : 'text-muted-foreground'}`}>
                  提案者
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Header */}
        <div className="mb-6">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-2">
            <ArrowLeft className="w-4 h-4" />
            返回
          </Button>
        </div>

        {/* Contract Header Card */}
        <Card className="mb-6 shadow-card">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">執行中</Badge>
                  <span className="text-sm text-muted-foreground">合約編號: {mockContract.id}</span>
                </div>
                <h1 className="text-2xl font-bold mb-1">{mockContract.jobTitle}</h1>
                <p className="text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  開始日期: {mockContract.startDate}
                </p>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">專案總預算</div>
                  <div className="text-3xl font-bold text-primary">
                    NT$ {mockContract.totalBudget.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Other Party Info */}
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={otherParty.avatar} alt={otherParty.name} />
                    <AvatarFallback>{otherParty.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{otherParty.name}</div>
                    <div className="text-sm text-muted-foreground">{otherParty.title}</div>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="gap-2"
                  onClick={() => setChatOpen(true)}
                >
                  <MessageSquare className="w-4 h-4" />
                  傳送訊息
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Progress Overview */}
        <Card className="mb-6 shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm text-muted-foreground">專案進度</div>
                <div className="text-xl font-semibold">
                  已完成 {milestones.filter(m => m.status === 'released').length} / {milestones.length} 個里程碑
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">已撥款金額</div>
                <div className="text-xl font-semibold text-primary">
                  NT$ {completedAmount.toLocaleString()}
                </div>
              </div>
            </div>
            <Progress value={progressPercent} className="h-3" />
          </CardContent>
        </Card>

        {/* Milestones Table */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-primary" />
              里程碑與金流
            </CardTitle>
            <CardDescription>
              追蹤每個里程碑的交付狀態與付款進度
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">交付項目</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">截止日期</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">金額</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">狀態</th>
                    <th className="text-right py-3 px-4 font-medium text-muted-foreground">操作</th>
                  </tr>
                </thead>
                <tbody>
                {milestones.map((milestone, index) => {
                    const config = statusConfig[milestone.status];
                    
                    return (
                      <tr 
                        key={milestone.id} 
                        className={`border-b border-border last:border-0 ${
                          milestone.status === 'released' ? 'bg-muted/30' : ''
                        }`}
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className={`
                              w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                              ${milestone.status === 'released' 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-muted text-muted-foreground'
                              }
                            `}>
                              {milestone.status === 'released' ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                index + 1
                              )}
                            </div>
                            <span className="font-medium">{milestone.description}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            {milestone.dueDate}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1 font-medium">
                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                            NT$ {milestone.amount.toLocaleString()}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex justify-center">
                            <Badge className={`${config.bg} ${config.text} border-0`}>
                              {config.label}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex justify-end">
                            {renderMilestoneAction(milestone)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chat Sidebar */}
      <div 
        className={`fixed inset-y-0 right-0 w-full sm:w-96 bg-background border-l border-border shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          chatOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <span className="font-semibold">專案訊息</span>
            <Button variant="ghost" size="icon" onClick={() => setChatOpen(false)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatRoom contractId={mockContract.id} />
          </div>
        </div>
      </div>

      {/* Overlay when chat is open */}
      {chatOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 sm:block"
          onClick={() => setChatOpen(false)}
        />
      )}
    </div>
  );
}
