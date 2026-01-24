import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Clock,
  DollarSign,
  Briefcase,
  Bookmark,
  BookmarkCheck,
  Star,
  ChevronDown,
  ArrowRight,
  Users,
  TrendingUp,
  Shield,
  Sparkles,
  User,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { mockJobs, mockFreelancer, durationLabels, experienceLevelLabels } from '@/lib/mockData';
import { formatDistanceToNow } from 'date-fns';
import { zhTW } from 'date-fns/locale';

// Extended job type with additional properties
interface ExtendedJob {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  budgetType: 'hourly' | 'fixed';
  duration: 'small' | 'medium' | 'large';
  experienceLevel: 'entry' | 'intermediate' | 'expert';
  status: string;
  postedAt: string;
  clientId: string;
  proposals?: number;
  verifiedPayment?: boolean;
  aiSpecReady?: boolean;
}

// Extend mock jobs with new properties
const extendedJobs: ExtendedJob[] = mockJobs.map((job, index) => ({
  ...job,
  verifiedPayment: index % 2 === 0,
  aiSpecReady: index % 3 === 0,
}));

const jobCategories = [
  { value: 'all', label: '全部類型' },
  { value: 'web', label: '網站開發' },
  { value: 'mobile', label: '行動應用' },
  { value: 'ai', label: 'AI / 機器學習' },
  { value: 'design', label: 'UI/UX 設計' },
  { value: 'backend', label: '後端開發' },
];

export function FindWorkPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [budgetRange, setBudgetRange] = useState([0, 300000]);
  const [isFilterOpen, setIsFilterOpen] = useState(true);
  const [savedJobs, setSavedJobs] = useState<string[]>(['job-1']);

  const openJobs = extendedJobs.filter(job => job.status === 'open');

  const filteredJobs = openJobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
                           job.category.includes(selectedCategory === 'web' ? '網站' : 
                                                 selectedCategory === 'mobile' ? '行動' :
                                                 selectedCategory === 'ai' ? 'AI' :
                                                 selectedCategory === 'design' ? '設計' :
                                                 selectedCategory === 'backend' ? '後端' : '');
    const matchesBudget = job.budget >= budgetRange[0] && job.budget <= budgetRange[1];
    return matchesSearch && matchesCategory && matchesBudget;
  });

  const toggleSaveJob = (jobId: string) => {
    setSavedJobs(prev => 
      prev.includes(jobId) 
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    );
  };

  const getRelativeTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true, locale: zhTW });
    } catch {
      return dateString;
    }
  };

  const stats = {
    totalJobs: openJobs.length,
    avgBudget: Math.round(openJobs.reduce((sum, j) => sum + j.budget, 0) / openJobs.length),
    newToday: 2,
  };

  const profileCompleteness = 85;
  const savedJobsList = extendedJobs.filter(job => savedJobs.includes(job.id));

  return (
    <div className="min-h-screen bg-secondary/20 py-8">
      <div className="container-main">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">接案大廳</h1>
          <p className="text-muted-foreground">探索最新的軟體開發專案機會</p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="shadow-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-xl font-bold">{stats.totalJobs}</div>
                <div className="text-xs text-muted-foreground">開放中專案</div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-xl font-bold">NT$ {stats.avgBudget.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">平均預算</div>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-status-funded-bg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-status-funded" />
              </div>
              <div>
                <div className="text-xl font-bold">{stats.newToday}</div>
                <div className="text-xs text-muted-foreground">今日新增</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="搜尋專案名稱、描述或技術..."
              className="pl-10 h-11"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[160px] h-11">
              <SelectValue placeholder="專案類型" />
            </SelectTrigger>
            <SelectContent>
              {jobCategories.map(cat => (
                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-3 bg-card border rounded-lg px-4 h-11 min-w-[280px]">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              NT$ {budgetRange[0].toLocaleString()} - {budgetRange[1].toLocaleString()}
            </span>
            <Slider
              value={budgetRange}
              onValueChange={setBudgetRange}
              min={0}
              max={300000}
              step={10000}
              className="w-32"
            />
          </div>
        </div>

        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <Card className="shadow-card sticky top-24">
              <CardHeader className="pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  進階篩選
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Experience Level */}
                <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                  <CollapsibleTrigger className="flex items-center justify-between w-full text-sm font-medium">
                    經驗等級
                    <ChevronDown className={`w-4 h-4 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pt-3 space-y-2">
                    {Object.entries(experienceLevelLabels).map(([key, label]) => (
                      <div key={key} className="flex items-center gap-2">
                        <Checkbox id={key} />
                        <Label htmlFor={key} className="text-sm cursor-pointer">
                          {label}
                        </Label>
                      </div>
                    ))}
                  </CollapsibleContent>
                </Collapsible>

                {/* Job Badges */}
                <div className="space-y-2">
                  <div className="text-sm font-medium mb-3">特殊標籤</div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="verified" />
                    <Label htmlFor="verified" className="text-sm cursor-pointer flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-blue-500" />
                      已驗證付款
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="ai-spec" />
                    <Label htmlFor="ai-spec" className="text-sm cursor-pointer flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-green-500" />
                      AI 規格書
                    </Label>
                  </div>
                </div>

                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setSelectedCategory('all');
                    setBudgetRange([0, 300000]);
                    setSearchQuery('');
                  }}
                  className="w-full"
                >
                  清除所有篩選
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Job List */}
          <div className="flex-1 space-y-4">
            <div className="text-sm text-muted-foreground mb-2">
              找到 {filteredJobs.length} 個專案
            </div>
            
            {filteredJobs.length === 0 ? (
              <Card className="shadow-card">
                <CardContent className="p-12 text-center">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">找不到符合條件的專案</h3>
                  <p className="text-muted-foreground">試著調整搜尋條件或篩選項目</p>
                </CardContent>
              </Card>
            ) : (
              filteredJobs.map((job) => (
                <Card 
                  key={job.id} 
                  className="shadow-card hover:shadow-card-hover transition-all duration-200 cursor-pointer group"
                  onClick={() => navigate(`/jobs/${job.id}`)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                            {job.title}
                          </h3>
                          <Badge variant="secondary">{job.category}</Badge>
                          {job.verifiedPayment && (
                            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 gap-1">
                              <Shield className="w-3 h-3" />
                              已驗證付款
                            </Badge>
                          )}
                          {job.aiSpecReady && (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 gap-1">
                              <Sparkles className="w-3 h-3" />
                              AI 規格書
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {job.description}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1 font-medium text-foreground">
                            <DollarSign className="w-4 h-4" />
                            NT$ {job.budget.toLocaleString()}
                            {job.budgetType === 'hourly' ? ' /小時' : ' (固定)'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {getRelativeTime(job.postedAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {experienceLevelLabels[job.experienceLevel]}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="w-4 h-4" />
                            {job.proposals} 提案
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSaveJob(job.id);
                          }}
                        >
                          {savedJobs.includes(job.id) ? (
                            <BookmarkCheck className="w-5 h-5 text-primary" />
                          ) : (
                            <Bookmark className="w-5 h-5" />
                          )}
                        </Button>
                        <Button 
                          className="gap-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/jobs/${job.id}`);
                          }}
                        >
                          查看詳情
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Right Sidebar - User Profile & Saved Jobs */}
          <div className="hidden xl:block w-72 flex-shrink-0">
            <div className="sticky top-24 space-y-4">
              {/* User Profile Summary */}
              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">我的檔案</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={mockFreelancer.avatar} alt={mockFreelancer.name} />
                      <AvatarFallback>
                        <User className="w-6 h-6" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{mockFreelancer.name}</div>
                      <div className="text-sm text-muted-foreground truncate">{mockFreelancer.title}</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">檔案完成度</span>
                      <span className="font-medium">{profileCompleteness}%</span>
                    </div>
                    <Progress value={profileCompleteness} className="h-2" />
                    {profileCompleteness < 100 && (
                      <p className="text-xs text-muted-foreground">
                        完成檔案可提高接案成功率
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="text-center p-2 bg-secondary/50 rounded-lg">
                      <div className="text-lg font-bold text-primary">{mockFreelancer.successRate}%</div>
                      <div className="text-xs text-muted-foreground">成功率</div>
                    </div>
                    <div className="text-center p-2 bg-secondary/50 rounded-lg">
                      <div className="text-lg font-bold text-primary">{mockFreelancer.completedJobs}</div>
                      <div className="text-xs text-muted-foreground">完成案件</div>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full gap-2" size="sm">
                    <ExternalLink className="w-4 h-4" />
                    編輯個人檔案
                  </Button>
                </CardContent>
              </Card>

              {/* Saved Jobs */}
              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bookmark className="w-4 h-4" />
                    已儲存專案
                    <Badge variant="secondary" className="ml-auto">{savedJobsList.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {savedJobsList.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      尚未儲存任何專案
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {savedJobsList.slice(0, 3).map(job => (
                        <div 
                          key={job.id} 
                          className="p-3 bg-secondary/30 rounded-lg cursor-pointer hover:bg-secondary/50 transition-colors"
                          onClick={() => navigate(`/jobs/${job.id}`)}
                        >
                          <div className="font-medium text-sm line-clamp-1 mb-1">{job.title}</div>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>NT$ {job.budget.toLocaleString()}</span>
                            <span>{job.proposals} 提案</span>
                          </div>
                        </div>
                      ))}
                      {savedJobsList.length > 3 && (
                        <Button variant="ghost" size="sm" className="w-full text-xs">
                          查看全部 ({savedJobsList.length})
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
