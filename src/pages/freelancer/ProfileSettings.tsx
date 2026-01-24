import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Github, X, Plus, Link2, User, Sparkles, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Layout } from '@/components/layout/Layout';
import { toast } from 'sonner';

const suggestedSkills = [
  'React', 'TypeScript', 'Node.js', 'Python', 'UI/UX 設計',
  'Vue.js', 'Next.js', 'Go', 'AWS', 'Docker',
  'iOS 開發', 'Android 開發', 'Flutter', 'PostgreSQL', 'MongoDB'
];

const ProfileSettings = () => {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [githubConnected, setGithubConnected] = useState(false);

  const addSkill = (skill: string) => {
    const trimmedSkill = skill.trim();
    if (trimmedSkill && !skills.includes(trimmedSkill) && skills.length < 10) {
      setSkills([...skills, trimmedSkill]);
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const handleConnectGithub = () => {
    // Mock GitHub connection
    setGithubConnected(true);
    toast.success('GitHub 帳號已連結', {
      description: '您的開源專案將會顯示在個人檔案中',
    });
  };

  const handleSubmit = () => {
    if (!displayName.trim()) {
      toast.error('請輸入顯示名稱');
      return;
    }
    if (skills.length === 0) {
      toast.error('請至少新增一項專業技能');
      return;
    }

    toast.success('檔案設定完成', {
      description: '歡迎加入 TrustCase！開始探索優質案件',
    });
    navigate('/find-work');
  };

  const completeness = () => {
    let score = 0;
    if (displayName.trim()) score += 30;
    if (skills.length > 0) score += 30;
    if (githubConnected) score += 20;
    if (portfolioUrl.trim()) score += 20;
    return score;
  };

  return (
    <Layout showFooter={false}>
      <div className="min-h-[calc(100vh-80px)] bg-gradient-to-b from-secondary/30 to-background py-12 px-4">
        <div className="container-main max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">建立您的專業形象</span>
            </div>
            <h1 className="text-3xl font-bold mb-3">建立您的接案檔案</h1>
            <p className="text-muted-foreground text-lg">
              完善您的個人資料，讓提案者更容易找到您
            </p>
          </div>

          {/* Progress Indicator */}
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">檔案完成度</span>
                <span className="text-sm font-bold text-primary">{completeness()}%</span>
              </div>
              <div className="w-full h-2 bg-primary/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${completeness()}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Form Card */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                基本資料
              </CardTitle>
              <CardDescription>
                這些資訊將顯示在您的公開檔案上
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Display Name */}
              <div className="space-y-2">
                <Label htmlFor="displayName">
                  顯示名稱 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="displayName"
                  placeholder="例如：王小明"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={50}
                />
                <p className="text-xs text-muted-foreground">
                  這是提案者看到的名稱
                </p>
              </div>

              {/* Skills */}
              <div className="space-y-3">
                <Label>
                  專業技能 <span className="text-destructive">*</span>
                </Label>
                
                {/* Selected Skills */}
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {skills.map((skill) => (
                      <Badge 
                        key={skill} 
                        variant="secondary"
                        className="gap-1 px-3 py-1.5 text-sm"
                      >
                        {skill}
                        <button
                          onClick={() => removeSkill(skill)}
                          className="ml-1 hover:text-destructive transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Skill Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="輸入技能後按 Enter 新增"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    maxLength={30}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="icon"
                    onClick={() => addSkill(skillInput)}
                    disabled={!skillInput.trim()}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Suggested Skills */}
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">熱門技能：</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedSkills
                      .filter(skill => !skills.includes(skill))
                      .slice(0, 8)
                      .map((skill) => (
                        <Badge 
                          key={skill}
                          variant="outline"
                          className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                          onClick={() => addSkill(skill)}
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          {skill}
                        </Badge>
                      ))}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  最多可新增 10 項技能 ({skills.length}/10)
                </p>
              </div>

              {/* GitHub Connection */}
              <div className="space-y-2">
                <Label>連結 GitHub</Label>
                {githubConnected ? (
                  <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <Github className="w-6 h-6 text-primary" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">GitHub 已連結</p>
                      <p className="text-xs text-muted-foreground">您的開源專案將展示在檔案中</p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                ) : (
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="w-full gap-2 h-12"
                    onClick={handleConnectGithub}
                  >
                    <Github className="w-5 h-5" />
                    連結 GitHub 帳號
                  </Button>
                )}
                <p className="text-xs text-muted-foreground">
                  連結後可展示您的開源貢獻與專案
                </p>
              </div>

              {/* Portfolio URL */}
              <div className="space-y-2">
                <Label htmlFor="portfolio">作品集連結</Label>
                <div className="relative">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="portfolio"
                    placeholder="https://your-portfolio.com"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  個人網站、Behance、Dribbble 等作品展示連結
                </p>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <Button 
                  size="lg" 
                  className="w-full gap-2"
                  onClick={handleSubmit}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  完成設定，開始接案
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default ProfileSettings;
