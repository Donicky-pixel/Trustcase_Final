import { Link } from 'react-router-dom';
import { 
  Shield, 
  CheckCircle2, 
  ArrowRight, 
  Wallet, 
  FileCheck, 
  Users,
  Star,
  TrendingUp,
  Lock,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function LandingPage() {
  const features = [
    {
      icon: Wallet,
      title: '里程碑託管',
      description: '資金安全託管在第三方，確保雙方權益。只有在交付物驗收通過後，才會撥款給接案者。',
    },
    {
      icon: FileCheck,
      title: '透明交付流程',
      description: '每個里程碑都有清晰的交付物定義、截止日期和驗收標準。進度一目瞭然。',
    },
    {
      icon: Lock,
      title: '智能合約保障',
      description: '所有交易都有完整的數位合約記錄，發生爭議時有據可查。',
    },
    {
      icon: Users,
      title: '優質人才庫',
      description: '嚴格審核的接案者，每位工程師都經過技術能力認證。',
    },
  ];

  const stats = [
    { value: 'NT$ 2.5億+', label: '平台總交易額' },
    { value: '15,000+', label: '成功完成專案' },
    { value: '98%', label: '客戶滿意度' },
    { value: '5,000+', label: '認證工程師' },
  ];

  const testimonials = [
    {
      content: '透過 TrustCase 找到了非常專業的團隊，里程碑付款機制讓我很放心。專案如期完成，品質超出預期！',
      author: '陳經理',
      role: '電商公司 CTO',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    },
    {
      content: '終於找到一個真正保護接案者的平台！不用擔心做完拿不到錢，每個里程碑完成就能收到款項。',
      author: '王工程師',
      role: '資深後端開發者',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    },
    {
      content: '平台的爭議處理機制很公正，遇到問題時客服也很專業。現在所有外包專案都在這裡進行。',
      author: '林總監',
      role: '新創公司創辦人',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative hero-gradient overflow-hidden">
        <div className="container-main py-20 lg:py-32">
          <div className="max-w-3xl mx-auto text-center animate-slide-up">
            <Badge variant="secondary" className="mb-6 px-4 py-1.5 text-sm">
              <Shield className="w-4 h-4 mr-2" />
              台灣最受信賴的軟體外包平台
            </Badge>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              安心發案，放心接案
              <span className="block text-gradient mt-2">里程碑託管保障雙方</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              TrustCase 透過創新的里程碑託管機制，確保每一筆交易都安全透明。
              無論您是尋找優秀開發者，還是承接專案，都能獲得最完善的保障。
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/post-job">
                <Button size="lg" className="w-full sm:w-auto gap-2 h-12 px-8">
                  我要發案
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/find-work">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8">
                  我要接案
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </section>

      {/* Stats Section */}
      <section className="py-12 border-b border-border bg-background">
        <div className="container-main">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 lg:py-28">
        <div className="container-main">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">運作流程</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">簡單三步驟，安全完成交易</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              我們的里程碑託管機制，讓每一個專案都有完整的保障
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: '發布專案',
                description: '詳細描述您的需求，設定預算和里程碑。系統會自動配對合適的接案者。',
                icon: FileCheck,
              },
              {
                step: '02',
                title: '資金託管',
                description: '開始專案前，將各里程碑的款項存入託管帳戶。資金安全有保障。',
                icon: Wallet,
              },
              {
                step: '03',
                title: '驗收撥款',
                description: '每完成一個里程碑，驗收通過後系統自動撥款給接案者。',
                icon: CheckCircle2,
              },
            ].map((item, index) => (
              <Card key={item.step} className="relative overflow-hidden group hover:shadow-card-hover transition-all duration-300">
                <CardContent className="p-8">
                  <div className="text-6xl font-bold text-primary/10 absolute top-4 right-4">
                    {item.step}
                  </div>
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                    <item.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 lg:py-28 bg-secondary/30">
        <div className="container-main">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">平台特色</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">為什麼選擇 TrustCase？</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              我們致力於打造最安全、最透明的軟體外包生態系統
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="hover:shadow-card-hover transition-all duration-300">
                <CardContent className="p-6 flex gap-5">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 lg:py-28">
        <div className="container-main">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">用戶評價</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">他們都在使用 TrustCase</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="hover:shadow-card-hover transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6">"{testimonial.content}"</p>
                  <div className="flex items-center gap-3">
                    <img 
                      src={testimonial.avatar} 
                      alt={testimonial.author}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-medium text-sm">{testimonial.author}</div>
                      <div className="text-xs text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-28 bg-primary text-primary-foreground">
        <div className="container-main text-center">
          <div className="max-w-2xl mx-auto">
            <Zap className="w-12 h-12 mx-auto mb-6 opacity-80" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              準備好開始了嗎？
            </h2>
            <p className="text-primary-foreground/80 mb-8 text-lg">
              立即加入 TrustCase，體驗最安全的軟體外包服務
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/post-job">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto gap-2 h-12 px-8">
                  免費發布專案
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/find-work">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="w-full sm:w-auto h-12 px-8 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                >
                  瀏覽接案機會
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
