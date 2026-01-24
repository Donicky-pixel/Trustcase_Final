import { Link } from 'react-router-dom';
import { 
  Plus, 
  FileText, 
  Users, 
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Briefcase,
  DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/contexts/UserContext';
import { mockJobs, statusLabels } from '@/lib/mockData';

const statusConfig = {
  draft: { bg: 'bg-status-draft-bg', text: 'text-status-draft' },
  open: { bg: 'bg-status-funded-bg', text: 'text-status-funded' },
  in_progress: { bg: 'bg-status-submitted-bg', text: 'text-status-submitted' },
  completed: { bg: 'bg-status-released-bg', text: 'text-status-released' },
};

export function ClientDashboard() {
  const { currentUser } = useUser();

  const myJobs = mockJobs.filter(job => job.clientId === 'client-1');
  const stats = {
    activeJobs: myJobs.filter(j => j.status === 'open' || j.status === 'in_progress').length,
    totalSpent: 450000,
    pendingActions: 2,
  };

  const actionItems = [
    {
      id: 1,
      type: 'review',
      title: '有新的提案待審核',
      description: '「電商網站全面改版」收到 3 個新提案',
      time: '2 小時前',
    },
    {
      id: 2,
      type: 'approve',
      title: '里程碑待確認撥款',
      description: '「後台管理系統開發」前端開發已提交',
      time: '1 天前',
    },
  ];

  return (
    <div className="min-h-screen bg-secondary/20 py-8">
      <div className="container-main">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">歡迎回來，{currentUser.name}</h1>
            <p className="text-muted-foreground">管理您的專案與合作進度</p>
          </div>
          <Link to="/post-job">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              發布新專案
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.activeJobs}</div>
                  <div className="text-sm text-muted-foreground">進行中專案</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">NT$ {stats.totalSpent.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">總投資金額</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-status-pending-bg flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-status-pending" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.pendingActions}</div>
                  <div className="text-sm text-muted-foreground">待處理事項</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* My Jobs */}
          <div className="lg:col-span-2">
            <Card className="shadow-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    我的專案
                  </CardTitle>
                  <Button variant="ghost" size="sm" className="gap-1">
                    查看全部 <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myJobs.map((job) => {
                    const config = statusConfig[job.status];
                    return (
                      <Link 
                        key={job.id}
                        to={job.status === 'in_progress' ? '/contracts/contract-1' : '#'}
                        className="block"
                      >
                        <div className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-medium truncate">{job.title}</h3>
                                <Badge className={`${config.bg} ${config.text} border-0`}>
                                  {statusLabels[job.status]}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                                {job.description}
                              </p>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <DollarSign className="w-4 h-4" />
                                  NT$ {job.budget.toLocaleString()}
                                </span>
                                {job.proposals !== undefined && (
                                  <span className="flex items-center gap-1">
                                    <Users className="w-4 h-4" />
                                    {job.proposals} 提案
                                  </span>
                                )}
                              </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Items */}
          <div>
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-status-pending" />
                  待處理事項
                </CardTitle>
                <CardDescription>需要您注意的項目</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {actionItems.map((item) => (
                    <div 
                      key={item.id}
                      className="p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-status-pending-bg flex items-center justify-center flex-shrink-0">
                          {item.type === 'review' ? (
                            <Users className="w-4 h-4 text-status-pending" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-status-pending" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{item.title}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">{item.description}</div>
                          <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {item.time}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
