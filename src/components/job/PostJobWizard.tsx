import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowRight, 
  FileText, 
  Target, 
  DollarSign, 
  CheckCircle,
  Briefcase,
  Clock,
  Users,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { categories, durationLabels, experienceLevelLabels } from '@/lib/mockData';

type BudgetType = 'hourly' | 'fixed';
type Duration = 'small' | 'medium' | 'large';
type ExperienceLevel = 'entry' | 'intermediate' | 'expert';

interface JobFormData {
  title: string;
  category: string;
  description: string;
  duration: Duration;
  experienceLevel: ExperienceLevel;
  budgetType: BudgetType;
  budget: string;
}

const steps = [
  { id: 1, title: '基本資訊', icon: FileText },
  { id: 2, title: '專案範圍', icon: Target },
  { id: 3, title: '預算設定', icon: DollarSign },
  { id: 4, title: '確認發布', icon: CheckCircle },
];

export function PostJobWizard() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<JobFormData>({
    title: '',
    category: '',
    description: '',
    duration: 'medium',
    experienceLevel: 'intermediate',
    budgetType: 'fixed',
    budget: '',
  });

  const progress = (currentStep / steps.length) * 100;

  const updateFormData = (field: keyof JobFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    // Navigate to AI Spec Review page with form data
    navigate('/spec-review', { state: { formData } });
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.title && formData.category && formData.description;
      case 2:
        return formData.duration && formData.experienceLevel;
      case 3:
        return formData.budget && parseFloat(formData.budget) > 0;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-secondary/20 py-8">
      <div className="container-main max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-2">
            <ArrowLeft className="w-4 h-4" />
            返回
          </Button>
          <h1 className="text-3xl font-bold mb-2">發布新專案</h1>
          <p className="text-muted-foreground">填寫專案資訊，尋找最適合的接案者</p>
        </div>

        {/* Progress Stepper */}
        <div className="mb-8">
          <div className="flex justify-between mb-4">
            {steps.map((step) => (
              <div 
                key={step.id}
                className={`flex items-center gap-2 ${
                  step.id === currentStep 
                    ? 'text-primary' 
                    : step.id < currentStep 
                    ? 'text-primary/60' 
                    : 'text-muted-foreground'
                }`}
              >
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all
                  ${step.id === currentStep 
                    ? 'bg-primary text-primary-foreground' 
                    : step.id < currentStep 
                    ? 'bg-primary/20 text-primary' 
                    : 'bg-muted text-muted-foreground'
                  }
                `}>
                  {step.id < currentStep ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span className="hidden sm:inline text-sm font-medium">{step.title}</span>
              </div>
            ))}
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {(() => {
                const StepIcon = steps[currentStep - 1].icon;
                return StepIcon ? <StepIcon className="w-5 h-5 text-primary" /> : null;
              })()}
              {steps[currentStep - 1].title}
            </CardTitle>
            <CardDescription>
              {currentStep === 1 && '請輸入專案的基本資訊'}
              {currentStep === 2 && '定義專案的規模與所需經驗'}
              {currentStep === 3 && '設定專案預算'}
              {currentStep === 4 && '確認專案資訊後發布'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1: Basics */}
            {currentStep === 1 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="title">專案名稱 *</Label>
                  <Input
                    id="title"
                    placeholder="例如：電商網站全面改版"
                    value={formData.title}
                    onChange={(e) => updateFormData('title', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">專案類型 *</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => updateFormData('category', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="選擇專案類型" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">專案描述 *</Label>
                  <Textarea
                    id="description"
                    placeholder="詳細描述您的專案需求、期望的功能、技術要求等..."
                    className="min-h-[150px]"
                    value={formData.description}
                    onChange={(e) => updateFormData('description', e.target.value)}
                  />
                </div>
              </>
            )}

            {/* Step 2: Scope */}
            {currentStep === 2 && (
              <>
                <div className="space-y-4">
                  <Label>專案規模</Label>
                  <RadioGroup 
                    value={formData.duration}
                    onValueChange={(value) => updateFormData('duration', value as Duration)}
                    className="grid gap-4"
                  >
                    {(Object.entries(durationLabels) as [Duration, string][]).map(([key, label]) => (
                      <div key={key} className="relative">
                        <RadioGroupItem value={key} id={key} className="peer sr-only" />
                        <Label
                          htmlFor={key}
                          className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-muted/50"
                        >
                          <Clock className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{label}</div>
                            <div className="text-sm text-muted-foreground">
                              {key === 'small' && '適合小型功能開發或修復'}
                              {key === 'medium' && '適合中型模組或子系統開發'}
                              {key === 'large' && '適合完整系統或產品開發'}
                            </div>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="space-y-4">
                  <Label>所需經驗等級</Label>
                  <RadioGroup 
                    value={formData.experienceLevel}
                    onValueChange={(value) => updateFormData('experienceLevel', value as ExperienceLevel)}
                    className="grid gap-4"
                  >
                    {(Object.entries(experienceLevelLabels) as [ExperienceLevel, string][]).map(([key, label]) => (
                      <div key={key} className="relative">
                        <RadioGroupItem value={key} id={`exp-${key}`} className="peer sr-only" />
                        <Label
                          htmlFor={`exp-${key}`}
                          className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-muted/50"
                        >
                          <Users className="w-5 h-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium">{label}</div>
                            <div className="text-sm text-muted-foreground">
                              {key === 'entry' && '1-2年經驗，適合簡單任務'}
                              {key === 'intermediate' && '3-5年經驗，能獨立作業'}
                              {key === 'expert' && '5年以上經驗，精通專業領域'}
                            </div>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </>
            )}

            {/* Step 3: Budget */}
            {currentStep === 3 && (
              <>
                <div className="space-y-4">
                  <Label>計費方式</Label>
                  <RadioGroup 
                    value={formData.budgetType}
                    onValueChange={(value) => updateFormData('budgetType', value as BudgetType)}
                    className="grid grid-cols-2 gap-4"
                  >
                    <div className="relative">
                      <RadioGroupItem value="fixed" id="fixed" className="peer sr-only" />
                      <Label
                        htmlFor="fixed"
                        className="flex flex-col items-center gap-2 p-6 border rounded-lg cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-muted/50"
                      >
                        <Briefcase className="w-8 h-8 text-primary" />
                        <div className="font-medium">固定價格</div>
                        <div className="text-xs text-muted-foreground text-center">適合需求明確的專案</div>
                      </Label>
                    </div>
                    <div className="relative">
                      <RadioGroupItem value="hourly" id="hourly" className="peer sr-only" />
                      <Label
                        htmlFor="hourly"
                        className="flex flex-col items-center gap-2 p-6 border rounded-lg cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-muted/50"
                      >
                        <Clock className="w-8 h-8 text-primary" />
                        <div className="font-medium">時薪計費</div>
                        <div className="text-xs text-muted-foreground text-center">適合持續性工作</div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">
                    {formData.budgetType === 'fixed' ? '專案總預算' : '每小時費率'} (新台幣) *
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">NT$</span>
                    <Input
                      id="budget"
                      type="number"
                      placeholder={formData.budgetType === 'fixed' ? '150000' : '1500'}
                      className="pl-14"
                      value={formData.budget}
                      onChange={(e) => updateFormData('budget', e.target.value)}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formData.budgetType === 'fixed' 
                      ? '建議根據專案規模設定合理預算'
                      : '台灣工程師平均時薪約 NT$ 800-2,000'}
                  </p>
                </div>
              </>
            )}

            {/* Step 4: Review */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="bg-secondary/50 rounded-lg p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold">{formData.title || '未命名專案'}</h3>
                      <Badge variant="secondary" className="mt-2">{formData.category || '未分類'}</Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        NT$ {parseInt(formData.budget || '0').toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formData.budgetType === 'fixed' ? '固定價格' : '每小時'}
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-muted-foreground">{formData.description || '無描述'}</p>
                  
                  <div className="flex gap-6 pt-4 border-t border-border">
                    <div>
                      <div className="text-sm text-muted-foreground">專案規模</div>
                      <div className="font-medium">{durationLabels[formData.duration]}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">經驗要求</div>
                      <div className="font-medium">{experienceLevelLabels[formData.experienceLevel]}</div>
                    </div>
                  </div>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <div className="font-medium">發布後會發生什麼？</div>
                      <p className="text-sm text-muted-foreground mt-1">
                        專案將立即上線並開放接案者投標。您可以在儀表板中查看所有投標提案，
                        選擇最適合的接案者開始合作。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6 border-t border-border">
              <Button 
                variant="outline" 
                onClick={prevStep}
                disabled={currentStep === 1}
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                上一步
              </Button>
              
              {currentStep < steps.length ? (
                <Button 
                  onClick={nextStep}
                  disabled={!canProceed()}
                  className="gap-2"
                >
                  下一步
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit}
                  className="gap-2"
                >
                  生成 AI 規格書
                  <Sparkles className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
