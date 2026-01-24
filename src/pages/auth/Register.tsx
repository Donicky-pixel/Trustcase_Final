import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Code, ArrowRight, CheckCircle2, Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/layout/Layout';

type RoleOption = 'client' | 'freelancer' | null;

const Register = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<RoleOption>(null);

  const handleContinue = () => {
    if (selectedRole === 'client') {
      navigate('/post-job');
    } else if (selectedRole === 'freelancer') {
      navigate('/freelancer/settings');
    }
  };

  return (
    <Layout showFooter={false}>
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-gradient-to-b from-secondary/30 to-background py-12 px-4">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-6">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">安全可信賴的接案平台</span>
            </div>
            <h1 className="text-3xl font-bold mb-3">註冊 TrustCase 帳號</h1>
            <p className="text-muted-foreground text-lg">
              選擇您的身份，開始您的接案或發案旅程
            </p>
          </div>

          {/* Role Selection Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Client Option */}
            <Card 
              className={`cursor-pointer transition-all duration-300 hover:shadow-lg border-2 ${
                selectedRole === 'client' 
                  ? 'border-primary bg-primary/5 shadow-lg' 
                  : 'border-border hover:border-primary/50'
              }`}
              onClick={() => setSelectedRole('client')}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Briefcase className="w-7 h-7 text-primary" />
                  </div>
                  {selectedRole === 'client' && (
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                  )}
                </div>
                <h3 className="text-xl font-semibold mb-2">我是提案者</h3>
                <p className="text-muted-foreground mb-4">
                  我要發布需求，尋找人才
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    發布專案需求
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    AI 智能規格書生成
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    安全資金託管保障
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Freelancer Option */}
            <Card 
              className={`cursor-pointer transition-all duration-300 hover:shadow-lg border-2 ${
                selectedRole === 'freelancer' 
                  ? 'border-primary bg-primary/5 shadow-lg' 
                  : 'border-border hover:border-primary/50'
              }`}
              onClick={() => setSelectedRole('freelancer')}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Code className="w-7 h-7 text-primary" />
                  </div>
                  {selectedRole === 'freelancer' && (
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                  )}
                </div>
                <h3 className="text-xl font-semibold mb-2">我是接案者</h3>
                <p className="text-muted-foreground mb-4">
                  我要尋找案件，發揮專長
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    瀏覽優質案件
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    建立專業檔案
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    即時款項撥付
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Continue Button */}
          <div className="text-center">
            <Button 
              size="lg" 
              className="gap-2 px-8"
              disabled={!selectedRole}
              onClick={handleContinue}
            >
              繼續
              <ArrowRight className="w-4 h-4" />
            </Button>
            <p className="text-sm text-muted-foreground mt-4">
              已有帳號？{' '}
              <a href="/login" className="text-primary hover:underline font-medium">
                立即登入
              </a>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Register;
