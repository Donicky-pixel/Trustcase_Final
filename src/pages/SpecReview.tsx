import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  CheckCircle, 
  Loader2, 
  FileText, 
  Target, 
  Clock, 
  DollarSign,
  Users,
  Sparkles,
  Edit3
} from 'lucide-react';
import { toast } from 'sonner';
import { durationLabels, experienceLevelLabels } from '@/lib/mockData';

interface JobFormData {
  title: string;
  category: string;
  description: string;
  duration: 'small' | 'medium' | 'large';
  experienceLevel: 'entry' | 'intermediate' | 'expert';
  budgetType: 'hourly' | 'fixed';
  budget: string;
}

// Mock AI-generated specifications
const generateAISpec = (formData: JobFormData) => ({
  deliverables: [
    '完整的前端介面設計與開發',
    '響應式網頁設計 (RWD)',
    '與後端 API 整合',
    '基本 SEO 優化',
    '瀏覽器相容性測試',
  ],
  techStack: ['React', 'TypeScript', 'Tailwind CSS', 'REST API'],
  timeline: formData.duration === 'small' ? '2-4 週' : formData.duration === 'medium' ? '1-2 個月' : '3-6 個月',
  milestones: [
    { phase: '需求確認與設計', percentage: 20 },
    { phase: '核心功能開發', percentage: 40 },
    { phase: '整合測試與修正', percentage: 30 },
    { phase: '上線部署與驗收', percentage: 10 },
  ],
  requirements: [
    `${experienceLevelLabels[formData.experienceLevel]}程度的開發者`,
    '具備相關專案經驗',
    '良好的溝通能力',
    '能夠獨立完成任務',
  ],
});

const SpecReview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  
  // Get form data from navigation state or use mock data
  const formData: JobFormData = location.state?.formData || {
    title: '電商網站全面改版',
    category: '網站開發',
    description: '需要將現有的電商網站進行全面改版，包含前端介面重新設計、使用者體驗優化、以及後端效能提升。',
    duration: 'medium',
    experienceLevel: 'intermediate',
    budgetType: 'fixed',
    budget: '150000',
  };

  const aiSpec = generateAISpec(formData);

  // Simulate AI processing
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handlePublish = async () => {
    setIsPublishing(true);
    
    // Simulate publishing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast.success('專案發布成功！', {
      description: '正在等待接案者提案中',
    });
    
    navigate('/dashboard');
  };

  const handleEdit = () => {
    navigate('/post-job', { state: { formData } });
  };

  if (isLoading) {
    return (
      <Layout showFooter={false}>
        <div className="min-h-screen bg-secondary/20 flex items-center justify-center">
          <Card className="w-full max-w-md shadow-card">
            <CardContent className="pt-8 pb-8">
              <div className="flex flex-col items-center gap-6 text-center">
                <div className="relative">
                  <Sparkles className="w-16 h-16 text-primary animate-pulse" />
                  <Loader2 className="w-8 h-8 text-primary absolute -bottom-1 -right-1 animate-spin" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold mb-2">AI 正在分析您的專案需求</h2>
                  <p className="text-muted-foreground">
                    正在生成專業規格書，預計需要幾秒鐘...
                  </p>
                </div>
                <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                  <div className="bg-primary h-full rounded-full animate-[loading_2s_ease-in-out]" 
                       style={{ animation: 'loading 2s ease-in-out forwards' }} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <style>{`
          @keyframes loading {
            0% { width: 0%; }
            100% { width: 100%; }
          }
        `}</style>
      </Layout>
    );
  }

  return (
    <Layout showFooter={false}>
      <div className="min-h-screen bg-secondary/20 py-8">
        <div className="container-main max-w-4xl">
          {/* Header */}
          <div className="mb-8">
            <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-2">
              <ArrowLeft className="w-4 h-4" />
              返回編輯
            </Button>
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold">AI 規格書審核</h1>
            </div>
            <p className="text-muted-foreground">
              請檢視 AI 為您生成的專案規格書，確認無誤後即可發布
            </p>
          </div>

          {/* Project Summary */}
          <Card className="shadow-card mb-6">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl">{formData.title}</CardTitle>
                  <CardDescription className="mt-2">
                    <Badge variant="secondary">{formData.category}</Badge>
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">
                    NT$ {parseInt(formData.budget).toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {formData.budgetType === 'fixed' ? '固定價格' : '每小時'}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{formData.description}</p>
              <div className="flex gap-6 mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{durationLabels[formData.duration]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{experienceLevelLabels[formData.experienceLevel]}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Generated Spec */}
          <Card className="shadow-card mb-6 border-primary/20">
            <CardHeader className="bg-primary/5">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                AI 生成規格書
              </CardTitle>
              <CardDescription>
                以下內容由 AI 根據您的專案描述自動生成
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Deliverables */}
              <div>
                <h3 className="font-semibold flex items-center gap-2 mb-3">
                  <Target className="w-4 h-4 text-primary" />
                  交付項目
                </h3>
                <ul className="space-y-2">
                  {aiSpec.deliverables.map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Separator />

              {/* Tech Stack */}
              <div>
                <h3 className="font-semibold flex items-center gap-2 mb-3">
                  <FileText className="w-4 h-4 text-primary" />
                  技術需求
                </h3>
                <div className="flex flex-wrap gap-2">
                  {aiSpec.techStack.map((tech, index) => (
                    <Badge key={index} variant="outline">{tech}</Badge>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Timeline & Milestones */}
              <div>
                <h3 className="font-semibold flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-primary" />
                  預估時程：{aiSpec.timeline}
                </h3>
                <div className="space-y-3">
                  {aiSpec.milestones.map((milestone, index) => (
                    <div key={index} className="flex items-center justify-between bg-muted/50 rounded-lg p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center font-medium">
                          {index + 1}
                        </div>
                        <span className="text-sm">{milestone.phase}</span>
                      </div>
                      <Badge variant="secondary">{milestone.percentage}%</Badge>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Requirements */}
              <div>
                <h3 className="font-semibold flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4 text-primary" />
                  人才要求
                </h3>
                <ul className="space-y-2">
                  {aiSpec.requirements.map((req, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Info Box */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <div className="font-medium">發布後會發生什麼？</div>
                <p className="text-sm text-muted-foreground mt-1">
                  專案將立即上線並開放接案者投標。AI 規格書將幫助接案者更準確理解您的需求，
                  提高提案品質。您可以在儀表板中查看所有投標提案。
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={handleEdit} className="gap-2">
              <Edit3 className="w-4 h-4" />
              修改內容
            </Button>
            <Button onClick={handlePublish} disabled={isPublishing} className="gap-2">
              {isPublishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  發布中...
                </>
              ) : (
                <>
                  確認並發布
                  <CheckCircle className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SpecReview;
